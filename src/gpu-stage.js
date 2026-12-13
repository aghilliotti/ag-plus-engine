import { createTimestampTimer, timestampBytes } from "./gpu-timing.js";
import {
  prepareAtmosphere,
  checkVolume,
  atmosphereWGSL,
  volumeWGSL,
} from "./illumination.js";
import {
  prepareReflection,
  reflectCamera,
  reflectionSize,
  reflectionWGSL,
} from "./reflection.js";
import { reflectionCache } from "./reflection-cache.js";
import { gpuPose } from "./scene.js";
import { prepareLightData } from "./lights.js";
import { view, lightMatrix, projectBox, reflectionTest } from "./stage.js";
import {
  environmentWGSL,
  gpuEnvironmentBytes,
  createGPUEnvironment,
} from "./gpu-environment.js";
import { createGPUPost, gpuHDRSettings } from "./gpu-post.js";

// Transpose the combined matrix to get clip half-spaces in local coordinates.
// The support function of the local box works even under reflection and shear.
const shared = (extension = "") => `
struct Frame {
  camera:mat4x4f, eye:vec3f, count:u32, sun:vec3f, ambient:f32${extension}
}
struct Item {
  color:vec4f, emission:vec4f,
  center:vec3f, batch:u32, extent:vec3f, start:u32,
  sign:f32, flatNormal:f32, twoSided:f32, coverage:f32
}
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var<storage,read> items:array<Item>;
@group(0) @binding(4) var<storage,read> models:array<mat4x4f>;
`;
// The visibility list is empty before culling. Reuse its allocation to
// scatter compact transform patches, then overwrite it with survivor IDs.
const scatter = `
@group(0) @binding(0) var<storage,read> edits:array<u32>;
@group(0) @binding(1) var<storage,read_write> models:array<mat4x4f>;
fn column(i:u32)->vec4f {
  return bitcast<vec4f>(vec4u(edits[i],edits[i+1u],edits[i+2u],edits[i+3u]));
}
@compute @workgroup_size(64)
fn scatterModels(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=edits[0]){return;}
  let p=id.x*17u+1u;
  models[edits[p]]=mat4x4f(column(p+1u),column(p+5u),column(p+9u),column(p+13u));
}`;
// Each level can receive every instance of the batch. Its reserved ID
// range and command are adjacent to the preceding level's.
const chooseLOD = `
struct Detail { medium:f32, coarse:f32, capacity:u32, pad:u32 }
@group(0) @binding(5) var<storage,read> details:array<Detail>;
fn levelFor(item:Item, clip:mat4x4f, detail:Detail)->u32 {
  if(detail.medium<=0.){return 0u;}
  var lo=vec2f(3e38);
  var hi=-lo;
  for(var i=0u;i<8u;i++){
    let positive=(vec3u(i)&vec3u(1u,2u,4u))!=vec3u(0u);
    let corner=item.center+select(-item.extent,item.extent,positive);
    let p=clip*vec4f(corner,1.);
    // Near-plane intersections always retain the finest triangle list.
    if(p.w<=0. || p.z<=-p.w){return 0u;}
    let xy=p.xy/p.w;
    lo=min(lo,xy);
    hi=max(hi,xy);
  }
  let pixels=(hi-lo)*.5*frame.viewport;
  let size=max(pixels.x,pixels.y);
  if(size<=detail.coarse){return 2u;}
  return select(0u,1u,size<=detail.medium);
}`;
const compute = (lods) =>
  shared(lods ? ", reserved:vec2f, viewport:vec2f" : "") +
  (lods ? chooseLOD : "") +
  `
struct Command { indices:u32, count:atomic<u32>, first:u32, base:i32, firstInstance:u32 }
@group(0) @binding(2) var<storage,read_write> commands:array<Command>;
@group(0) @binding(3) var<storage,read_write> ids:array<u32>;
fn outside(p:vec4f, center:vec3f, extent:vec3f)->bool {
  let radius = dot(abs(p.xyz), extent);
  let distance = dot(p.xyz, center) + p.w;
  let tolerance = 1e-5 * (1. + abs(p.w) + dot(abs(p.xyz), abs(center)) + radius);
  return distance + radius < -tolerance;
}
@compute @workgroup_size(64)
fn cull(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=frame.count){return;}
  let item=items[id.x];
  let clip=frame.camera*models[id.x];
  let m=transpose(clip);
  for(var i=0;i<3;i++){
    if(outside(m[3]+m[i],item.center,item.extent) ||
       outside(m[3]-m[i],item.center,item.extent)){return;}
  }
  ${
    lods
      ? `let detail=details[item.batch];
  let level=levelFor(item,clip,detail);
  let slot=item.start+detail.capacity*level;
  ids[slot+atomicAdd(&commands[item.batch+level].count,1u)]=id.x;`
      : "ids[item.start+atomicAdd(&commands[item.batch].count,1u)]=id.x;"
  }
}`;
// A mip texel integrates a rectangle of at most 3x3 input texels. Include
// the partial edge texels of odd-sized maps. sRGB views perform decode on
// load and encode on store, leaving alpha and data channels linear.
const downsample = `
@group(0) @binding(0) var inputMap:texture_2d<f32>;
@vertex fn triangle(@builtin(vertex_index) id:u32)->@builtin(position) vec4f {
  let p=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
  return vec4f(p[id],0.,1.);
}
@fragment fn average(@builtin(position) p:vec4f)->@location(0) vec4f {
  let size=textureDimensions(inputMap);
  let scale=vec2f(size)/vec2f(max(size/2u,vec2u(1u)));
  let low=floor(p.xy)*scale;
  let high=min(low+scale,vec2f(size));
  var sum=vec4f();
  for(var y=i32(low.y);y<i32(ceil(high.y));y++){
    for(var x=i32(low.x);x<i32(ceil(high.x));x++){
      let q=vec2f(f32(x),f32(y));
      let w=min(high,q+1.)-max(low,q);
      sum+=textureLoad(inputMap,vec2i(x,y),0)*w.x*w.y;
    }
  }
  return sum/(scale.x*scale.y);
}`;
async function mipPipelines(device) {
  const module = device.createShaderModule({ code: downsample });
  const formats = ["rgba8unorm", "rgba8unorm-srgb"];
  return new Map(
    await Promise.all(
      formats.map(async (format) => [
        format,
        await device.createRenderPipelineAsync({
          layout: "auto",
          vertex: { module, entryPoint: "triangle" },
          fragment: { module, entryPoint: "average", targets: [{ format }] },
        }),
      ]),
    ),
  );
}
function generateMips(device, encoder, texture, pipeline) {
  const view = (baseMipLevel) =>
    texture.createView({ baseMipLevel, mipLevelCount: 1 });
  let source = view(0);
  for (let level = 1; level < texture.mipLevelCount; level++) {
    const target = view(level);
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: target,
          loadOp: "clear",
          storeOp: "store",
          clearValue: [0, 0, 0, 0],
        },
      ],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(
      0,
      device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: source }],
      }),
    );
    pass.draw(3);
    pass.end();
    source = target;
  }
}
function releaseImages(current, keep) {
  for (const [source, variants] of current)
    for (const [format, entry] of variants)
      if (!keep.get(source)?.has(format)) entry.texture?.destroy();
}

const mapKeys = [
  "baseColorTexture",
  "metallicRoughnessTexture",
  "normalTexture",
  "occlusionTexture",
  "emissiveTexture",
];
const mapping = `
struct Maps {
  mask:u32, scale:f32, strength:f32, opacity:f32, cutoff:f32
}
@group(1) @binding(0) var<uniform> maps:Maps;
@group(1) @binding(1) var linearRepeat:sampler;
@group(1) @binding(2) var baseMap:texture_2d<f32>;
@group(1) @binding(3) var mrMap:texture_2d<f32>;
@group(1) @binding(4) var normalMap:texture_2d<f32>;
@group(1) @binding(5) var aoMap:texture_2d<f32>;
@group(1) @binding(6) var emissiveMap:texture_2d<f32>;

fn mappedNormal(s:Surface,n:vec3f,back:bool)->vec3f {
  let dx=dpdx(s.pos);
  let dy=dpdy(s.pos);
  let a=dpdx(s.uv);
  let b=dpdy(s.uv);
  let det=a.x*b.y-b.x*a.y;
  let sample=textureSampleGrad(normalMap,linearRepeat,s.uv,a,b).xyz*2.-1.;
  let m=vec3f(sample.xy*maps.scale,sample.z);
  if(dot(m,m)<1e-12){return n;}
  var t=s.tangent.xyz;
  var hand=sign(s.tangent.w);
  if(hand==0.){
    if(abs(det)<=1e-6*length(a)*length(b)){return n;}
    t=(dx*b.y-dy*a.y)*sign(det);
    hand=sign(dot(cross(n,t),(dy*a.x-dx*b.x)*sign(det)));
  }
  t-=n*dot(n,t);
  if(hand==0. || dot(t,t)<1e-30){return n;}
  t=normalize(t);
  let world=t*m.x+cross(n,t)*hand*m.y+n*m.z;
  return normalize(select(world,-world,back));
}`;
const sampleMaps = (blend) => `
  if((maps.mask&1u)!=0u){
    let rgba=textureSampleGrad(baseMap,linearRepeat,s.uv,uvX,uvY);
    base*=rgba.rgb;
    ${blend ? "opacity*=rgba.a;" : "if(rgba.a*maps.opacity<maps.cutoff){discard;}"}
  }
  if((maps.mask&2u)!=0u){
    let mr=textureSampleGrad(mrMap,linearRepeat,s.uv,uvX,uvY);
    metal*=mr.b;
    rough*=mr.g;
  }
  if((maps.mask&4u)!=0u){n=mappedNormal(s,select(n,-n,back),back);}
  if((maps.mask&8u)!=0u){
    ao=mix(1.,textureSampleGrad(aoMap,linearRepeat,s.uv,uvX,uvY).r,maps.strength);
  }
  if((maps.mask&16u)!=0u){
    emission*=textureSampleGrad(emissiveMap,linearRepeat,s.uv,uvX,uvY).rgb;
  }`;

const deformation = `
  var blend=mat4x4f();
  for(var i=0;i<4;i++){
    if(weight[i]>0.){blend+=weight[i]*palette[joint[i]];}
  }
  p=(blend*vec4f(p,1.)).xyz;
  let basis=mat3x3f(blend[0].xyz,blend[1].xyz,blend[2].xyz);
  let cof=mat3x3f(cross(basis[1],basis[2]),cross(basis[2],basis[0]),cross(basis[0],basis[1]));
  let hand=select(1.,-1.,determinant(basis)<0.);
  let bent=cof*normal;
  if(dot(bent,bent)>0.){normal=hand*normalize(bent);}
`;
const tangentPose = `
  let axis=basis*tangent.xyz;
  if(dot(axis,axis)>0.){tangent=vec4f(normalize(axis),tangent.w);}
  tangent.w*=hand;
`;
const extraLights = `
  for(var i=0u;i<frame.lightCount;i++){
    let source=frame.lights[i*3u];
    let axis=frame.lights[i*3u+1u];
    let energy=frame.lights[i*3u+2u];
    var l=-axis.xyz;
    var attenuation=1.;
    if(source.w>=0.){
      let delta=source.xyz-s.pos;
      let d2=dot(delta,delta);
      if(d2<=0.){continue;}
      let d=sqrt(d2);
      l=delta/d;
      if(source.w>0.){
        if(d>=source.w){continue;}
        let q=d/source.w;
        attenuation=1.-q*q*q*q;
      }
      attenuation/=max(d2,.0001);
      if(energy.w>0.){
        let chord=axis.xyz+l;
        attenuation*=1.-smoothstep(axis.w,energy.w,dot(chord,chord));
      }
    }
    if(attenuation>0. && dot(n,l)>0.){
      direct+=brdf(base,metal,rough,n,v,l)*energy.rgb*attenuation;
    }
  }
`;

const visibility = `
@group(0) @binding(10) var shadowMap:texture_depth_2d;
@group(0) @binding(11) var shadowSampler:sampler_comparison;
fn visibility(p:vec3f,n:vec3f)->f32 {
  let q=(lightVP*vec4f(p,1.)).xyz*vec3f(.5,-.5,.5)+.5;
  let z=q.z-.00018-.0011*(1.-saturate(dot(n,frame.sun)));
  let h=.55/vec2f(textureDimensions(shadowMap));
  let e=vec2f(h.x,-h.y);
  return .25*(textureSampleCompareLevel(shadowMap,shadowSampler,q.xy+h,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy-h,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy+e,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy-e,z));
}`;
function render(
  mapped,
  skinned,
  lighting,
  hdr,
  env,
  shadows,
  caster,
  blend,
  fog,
  volume,
  reflection,
  capture,
) {
  const motion = hdr?.taa && !caster && !capture;
  const receiver = reflection && !capture && !caster && !blend;
  return (
    shared(
      lighting
        ? ", sunIntensity:f32, lightCount:u32, lights:array<vec4f,48>"
        : "",
    ) +
    `
${
  motion
    ? `
struct History { camera:mat4x4f, pixel:vec2f, jitter:vec2f }
@group(0) @binding(12) var<uniform> history:History;
@group(0) @binding(13) var<storage,read> priorModels:array<mat4x4f>;
${skinned ? "@group(1) @binding(8) var<storage,read> priorPalette:array<mat4x4f>;" : ""}
`
    : ""
}
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) pos:vec3f,
  @location(1) normal:vec3f,
  @location(2) color:vec4f,
  @location(3) emission:vec4f,
  @location(4) flags:vec4f
  ${motion ? ", @location(7) prior:vec4f" : ""}
  ${mapped ? ", @location(5) uv:vec2f, @location(6) tangent:vec4f" : ""}
}
${shadows ? "@group(0) @binding(9) var<uniform> lightVP:mat4x4f;" : ""}
${shadows && !caster ? visibility : ""}
${env ? environmentWGSL : ""}
${
  fog && !caster
    ? `
@group(0) @binding(14) var<uniform> agFog:array<vec4f,3>;
${atmosphereWGSL(shadows, motion)}`
    : ""
}
${
  volume && !caster
    ? `
@group(0) @binding(15) var<uniform> agGrid:array<vec4f,2>;
@group(0) @binding(16) var agField:texture_3d<f32>;
@group(0) @binding(17) var agSampler:sampler;
${volumeWGSL}`
    : ""
}
${
  reflection && !caster
    ? `
struct MirrorUniform { vp:mat4x4f, settings:vec4f, details:vec4f }
@group(0) @binding(18) var<uniform> mirror:MirrorUniform;
`
    : ""
}
${
  receiver
    ? `
@group(0) @binding(19) var mirrorMap:texture_2d<f32>;
@group(0) @binding(20) var mirrorSampler:sampler;
${reflectionWGSL}`
    : ""
}
${mapped ? mapping : ""}
${skinned ? "@group(1) @binding(7) var<storage,read> palette:array<mat4x4f>;" : ""}
@vertex fn vertex(@location(0) position:vec3f,@location(1) direction:vec3f,@location(2) id:u32
  ${mapped ? ", @location(3) uv:vec2f, @location(4) axisIn:vec4f" : ""}
  ${skinned ? ", @location(5) joint:vec4u, @location(6) weight:vec4f" : ""})->Surface {
  var p=position;
  var normal=direction;
  ${mapped ? "var tangent=axisIn;" : ""}
  ${skinned ? deformation : ""}
  ${skinned && mapped ? tangentPose : ""}
  let item=items[id];
  let model=models[id];
  let world=model*vec4f(p,1.);
  ${
    motion
      ? `
  var oldPosition=vec4f(position,1.);
  ${
    skinned
      ? `
  var oldBlend=mat4x4f();
  for(var i=0;i<4;i++){
    if(weight[i]>0.){oldBlend+=weight[i]*priorPalette[joint[i]];}
  }
  oldPosition=oldBlend*oldPosition;`
      : ""
  }
  let prior=history.camera*(priorModels[id]*oldPosition);`
      : ""
  }
  let clip=${caster ? "lightVP" : "frame.camera"}*world;
  let a=model[0].xyz;
  let b=model[1].xyz;
  let c=model[2].xyz;
  let cofactor=mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  return Surface(vec4f(clip.xy,.5*(clip.z+clip.w),clip.w),world.xyz,
    item.sign*(cofactor*normal),item.color,item.emission,
    vec4f(item.sign,item.flatNormal,item.twoSided,item.coverage)
    ${motion ? ", prior" : ""}
    ${mapped ? ", uv, vec4f(mat3x3f(a,b,c)*tangent.xyz,tangent.w*item.sign)" : ""});
}
` +
    (caster
      ? `
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool) {
  ${
    mapped
      ? `let alpha=textureSample(baseMap,linearRepeat,s.uv).a;
  if((maps.mask&1u)!=0u && alpha*maps.opacity<maps.cutoff){discard;}`
      : ""
  }
  if((front==(s.flags.x<0.) && s.flags.z==0.) || s.flags.w>0.){discard;}
}`
      : `
fn brdf(base:vec3f,metal:f32,rough:f32,n:vec3f,v:vec3f,l:vec3f)->vec3f {
  let h=normalize(v+l+vec3f(.000001));
  let nl=max(dot(n,l),0.);
  let nv=max(dot(n,v),.0001);
  let nh=saturate(dot(n,h));
  let vh=saturate(dot(v,h));
  let a2=pow(max(.065,rough),4.);
  let d=nh*nh*(a2-1.)+1.;
  let distribution=a2/(3.14159265*d*d);
  let g=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  let f0=mix(vec3f(.04),base,metal);
  let f=mix(f0,vec3f(1.),pow(1.-vh,5.));
  return nl*((1.-f)*(1.-metal)*base*.318309886+f*distribution*g);
}
fn shade(s:Surface,front:bool)->vec4f {
  ${mapped ? "let uvX=dpdx(s.uv); let uvY=dpdy(s.uv);" : ""}
  let face=${capture ? "-" : ""}cross(dpdy(s.pos),dpdx(s.pos));
  let back=front==(s.flags.x<0.);
  if((back && s.flags.z==0.) || s.flags.w>0.){discard;}
  ${capture ? "if(s.pos.y<=mirror.settings.x+mirror.details.y){discard;}" : ""}
  var n=normalize(select(select(s.normal,-s.normal,back),face,s.flags.y>0.));
  let v=normalize(frame.eye-s.pos);

  var base=s.color.rgb;
  var metal=s.color.a;
  var rough=s.emission.a;
  var emission=s.emission.rgb;
  var ao=1.;
  var opacity=${blend ? "-s.flags.w" : "1."};
  ${mapped ? sampleMaps(blend) : ""}
  let nv=max(dot(n,v),.0001);
  let f0=mix(vec3f(.04),base,metal);
  var direct=brdf(base,metal,rough,n,v,frame.sun)*vec3f(3.9,3.75,3.55);
  ${shadows && !caster ? "direct*=visibility(s.pos,n);" : ""}
  ${lighting ? "direct*=frame.sunIntensity;" + extraLights : ""}
  let sky=mix(vec3f(.32,.28,.26),vec3f(.89,.95,1.),.5+.5*n.y);
  let spec=mix(f0,vec3f(1.),pow(1.-saturate(nv),5.))*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  ${volume || fog || receiver ? "var" : "let"} c=clamp(emission+direct+
      frame.ambient*ao*${env ? "agEnvironment(n,v,base,metal,rough)" : "(sky*base*(1.-metal)+spec)"},vec3f(0.),vec3f(16384.));
  ${volume ? "c+=ao*base*(1.-metal)*agBounce(s.pos,n);" : ""}
  ${receiver ? "c=agMirror(c,s.pos,n,v,rough);" : ""}
  ${fog ? `c=agScatter(c,s.pos,${capture ? "mix(frame.eye,s.pos,clamp((mirror.settings.x-frame.eye.y)/max(.0001,s.pos.y-frame.eye.y),0.,1.))" : "frame.eye"},frame.sun,${lighting ? "frame.sunIntensity" : "1."},s.clip.xy);` : ""}
  ${
    hdr
      ? "return vec4f(c,opacity);"
      : `
  let x=saturate(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
  return vec4f(select(12.92*x,1.055*pow(x,vec3f(1./2.4))-.055,x>=vec3f(.0031308)),opacity);`
  }
}
${
  motion
    ? `
struct Output { @location(0) color:vec4f, @location(1) velocity:vec4f }
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->Output {
  let color=shade(s,front);
  let depth=min(65504.,1./s.clip.w);
  if(${!!blend} || s.prior.w<=0.) { return Output(color,vec4f(0,0,-1,${blend ? "-1." : "depth"})); }
  let prev=s.prior.xy/s.prior.w*vec2f(.5,-.5)+.5;
  let delta=s.clip.xy*history.pixel-history.jitter-prev;
  return Output(color,vec4f(clamp(delta,vec2f(-2),vec2f(2)),min(65504.,s.prior.w),depth));
}`
    : `
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->@location(0) vec4f {
  return shade(s,front);
}`
}`)
  );
}
const stride = 144,
  attributes = 80;
const aligned = (n) => 4 * Math.ceil(n / 4);
function finite(x) {
  if (!Number.isFinite(x) || !Number.isFinite(Math.fround(x)))
    throw RangeError("Expected finite float32");
  return x;
}
function triple(v, name) {
  if (!v || v.length !== 3 || (!Array.isArray(v) && !ArrayBuffer.isView(v)))
    throw TypeError(name + " requires three components");
  return Array.from(v, finite);
}
function display(x) {
  if (x < 0) throw RangeError("Negative background");
  x = Math.min(x, 16384);
  const y = Math.min(
    1,
    (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14),
  );
  return y < 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055;
}
// Reuse the edit scratch arrays between scene refreshes. The capture draws
// a stable visible prefix of each opaque batch. Keep the remaining IDs in
// the suffix so even a simultaneous shadow update sees every caster.
function partitionCapture(storage, batches, accepts) {
  const { edited: order, changed: ids, records } = storage;
  const box = new Float64Array(6);
  let dirty = storage.captureDirty;
  for (const batch of batches) {
    const { geometry, casterStart, count } = batch;
    const end = casterStart + count;
    let front = casterStart,
      back = end;
    for (let i = casterStart; i < end; i++) {
      const id = order[i];
      // Never reject a deformed GPU pose using its source mesh bounds.
      if (!geometry.skin) projectBox(box, records[id].matrix, geometry.box);
      const slot = geometry.skin || accepts(box) ? front++ : --back;
      if (ids[slot] !== id) {
        dirty = true;
        ids[slot] = id;
      }
    }
    batch.captureCount = front - casterStart;
  }
  return dirty;
}

function bounds(positions) {
  const result = [];
  for (let i = 0; i < 3; i++) {
    let lo = Infinity,
      hi = -Infinity;
    for (let j = i; j < positions.length; j += 3) {
      lo = Math.min(lo, positions[j]);
      hi = Math.max(hi, positions[j]);
    }
    result[i] = finite((lo + hi) / 2);
    result[i + 3] = finite((hi - lo) / 2);
  }
  return result;
}
function pack(data, words, index, { matrix: m, material, mesh }, batch) {
  const d =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (!Math.fround(finite(d))) throw RangeError("Singular world transform");
  const i = index * (attributes / 4);
  data.set(material.color ?? [0.8, 0.8, 0.8], i);
  data[i + 3] = material.metallic ?? 0;
  data.set(material.emissive ?? [0, 0, 0], i + 4);
  data[i + 7] = material.roughness ?? 0.5;
  for (let k = 0; k < 3; k++) {
    data[i + 8 + k] = batch.geometry.box[k];
    data[i + 12 + k] = batch.geometry.box[k + 3];
  }
  words[i + 11] = batch.index;
  words[i + 15] = batch.start;
  data[i + 16] = Math.sign(d);
  data[i + 17] = mesh.normals ? 0 : 1;
  data[i + 18] = material.doubleSided ? 1 : 0;
  // Positive coverage marks rejected masks. BLEND stores negated opacity.
  data[i + 19] =
    material.alphaMode === "BLEND"
      ? -(material.opacity ?? 1)
      : material.alphaMode === "MASK" &&
          (material.opacity ?? 1) < (material.alphaCutoff ?? 0.5)
        ? 1
        : 0;
}

function prepareLODs(input) {
  if (input === undefined) return null;
  if (!(input instanceof Map)) throw TypeError("Expected LOD map");
  const result = new Map();
  for (const [mesh, levels] of input) {
    if (
      !(mesh?.positions instanceof Float32Array) ||
      !Array.isArray(levels) ||
      !levels.length ||
      levels.length > 2
    )
      throw RangeError("Expected one or two LODs per geometry");
    let previous = Infinity;
    const entries = [];
    for (const level of levels) {
      const maxPixels = Math.fround(finite(level?.maxPixels));
      if (maxPixels <= 0 || maxPixels >= previous)
        throw RangeError("Expected decreasing positive LOD thresholds");
      const { indices } = level;
      if (
        !(indices instanceof Uint16Array || indices instanceof Uint32Array) ||
        !indices.length ||
        indices.length % 3
      )
        throw RangeError("Expected indexed LOD triangles");
      for (const index of indices)
        if (index >= mesh.positions.length / 3)
          throw RangeError("LOD index outside vertex buffer");
      entries.push({ maxPixels, indices });
      previous = maxPixels;
    }
    result.set(mesh, entries);
  }
  return result.size ? result : null;
}

export async function createGPUStage(
  canvas,
  {
    background = [0.02, 0.025, 0.035],
    sun = [0.45, 0.85, 0.4],
    ambient = 0.3,
    shadows = false,
    shadowSize = 1024,
    reflection,
    atmosphere,
    irradiance,
    lights,
    environment,
    sunIntensity = 1,
    skinning = "gpu",
    hdr,
    lods: detailLevels,
    timestamps = false,
    maxBytes = 256 * 1024 ** 2,
  } = {},
) {
  if (typeof canvas?.getContext !== "function")
    throw TypeError("Expected canvas");
  if (environment != null) {
    const { size, levels, data } = environment;
    environment = { size, levels, data };
  }
  if (typeof timestamps !== "boolean") throw TypeError("Invalid timestamps");
  const probe = gpuEnvironmentBytes(environment);
  const highRange = gpuHDRSettings(hdr);
  if (skinning !== "gpu" && skinning !== "cpu")
    throw RangeError("Expected gpu or cpu skinning");
  if (finite(sunIntensity) < 0) throw RangeError("Negative sunIntensity");
  const lods = prepareLODs(detailLevels);
  const lighting = lights !== undefined || sunIntensity !== 1;
  const collect = lighting ? prepareLightData(lights) : null;
  if (typeof shadows !== "boolean") throw RangeError("Invalid shadows");
  if (![512, 1024, 2048, 4096].includes(shadowSize))
    throw RangeError("Invalid shadowSize");
  const shadowCost = shadows ? shadowSize * shadowSize * 4 + 64 : 0;
  const mirror = prepareReflection(reflection);
  if (mirror && !highRange) throw RangeError("Reflection requires HDR");
  const fog = prepareAtmosphere(atmosphere, shadows);
  const volume = checkVolume(irradiance);
  const dimensions = volume && [...volume.size];
  const illuminationBytes =
    (fog?.byteLength ?? 0) +
    (volume ? volume.data.byteLength + volume.uniforms.byteLength : 0);
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0)
    throw RangeError("Invalid maxBytes");
  if (probe + illuminationBytes + shadowCost + (mirror ? 96 : 0) > maxBytes)
    throw RangeError("WebGPU stage maxBytes exceeded");
  const clearValue = [
    ...triple(background, "background").map((x) => {
      if (x < 0) throw RangeError("Negative background");
      return highRange ? Math.min(x, 16384) : display(x);
    }),
    1,
  ];
  const direction = triple(sun, "sun"),
    length = Math.hypot(...direction);
  if (!length || finite(ambient) < 0)
    throw RangeError("Invalid sun or ambient");
  const gpu = globalThis.navigator?.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) throw Error("WebGPU adapter unavailable");
  const timed = timestamps && adapter.features.has("timestamp-query");
  const device = await adapter.requestDevice(
    timed ? { requiredFeatures: ["timestamp-query"] } : undefined,
  );
  try {
    if (dimensions?.some((x) => x > device.limits.maxTextureDimension3D))
      throw RangeError("Irradiance exceeds WebGPU texture limits");
    const format = gpu.getPreferredCanvasFormat();
    function renderPipeline(
      mapped,
      skinned,
      caster = false,
      blend = false,
      capture = false,
    ) {
      const locations = mapped ? [0, 1, 2, 3, 4] : [0, 1, 2];
      if (skinned) locations.push(5, 6);
      const module = device.createShaderModule({
        code: render(
          mapped,
          skinned,
          lighting,
          highRange,
          probe,
          shadows,
          caster,
          blend,
          fog,
          volume,
          mirror,
          capture,
        ),
      });
      const descriptor = {
        layout: "auto",
        primitive: { frontFace: capture ? "cw" : "ccw" },
        vertex: {
          module,
          entryPoint: "vertex",
          buffers: locations.map((i) => ({
            arrayStride: [12, 12, 4, 8, 16, 8, 16][i],
            stepMode: i === 2 ? "instance" : "vertex",
            attributes: [
              {
                shaderLocation: i,
                offset: 0,
                format: [
                  "float32x3",
                  "float32x3",
                  "uint32",
                  "float32x2",
                  "float32x4",
                  "uint16x4",
                  "float32x4",
                ][i],
              },
            ],
          })),
        },
        fragment: {
          module,
          entryPoint: "fragment",
          targets: caster
            ? []
            : [
                {
                  format: highRange ? "rgba16float" : format,
                  blend: blend
                    ? {
                        color: {
                          srcFactor: "src-alpha",
                          dstFactor: "one-minus-src-alpha",
                        },
                        alpha: {
                          srcFactor: "one",
                          dstFactor: "one-minus-src-alpha",
                        },
                      }
                    : undefined,
                },
                ...(highRange?.taa && !capture
                  ? [{ format: "rgba16float" }]
                  : []),
              ],
        },
        depthStencil: {
          format: "depth24plus",
          depthWriteEnabled: !blend,
          depthCompare: "less",
        },
      };
      return blend
        ? device.createRenderPipeline(descriptor)
        : device.createRenderPipelineAsync(descriptor);
    }
    const [post, mips, patch, filter, ...pipelines] = await Promise.all([
      createGPUPost(device, format, highRange ?? false),
      mipPipelines(device),
      device.createComputePipelineAsync({
        layout: "auto",
        compute: {
          module: device.createShaderModule({ code: scatter }),
          entryPoint: "scatterModels",
        },
      }),
      device.createComputePipelineAsync({
        layout: "auto",
        compute: {
          module: device.createShaderModule({ code: compute(lods) }),
          entryPoint: "cull",
        },
      }),
      ...variants(),
      ...(shadows ? variants(true) : []),
      ...(mirror ? variants(false, true) : []),
    ]);
    function variants(caster = false, capture = false) {
      return Array.from({ length: skinning === "gpu" ? 4 : 2 }, (_, i) =>
        renderPipeline(!!(i & 1), i >= 2, caster, false, capture),
      );
    }
    const captures = mirror
      ? pipelines.splice(skinning === "gpu" ? -4 : -2)
      : null;
    const casters = shadows ? pipelines.splice(pipelines.length / 2) : null;
    const env = probe ? createGPUEnvironment(device, environment) : null;
    if ((env?.bytes ?? 0) !== probe)
      throw RangeError("Environment changed during setup");
    const context = canvas.getContext("webgpu");
    if (!context) throw Error("WebGPU canvas unavailable");
    context.configure({ device, format, alphaMode: "opaque" });
    const frame = new Float32Array(lighting ? 28 + 16 * 12 : lods ? 28 : 24);
    if (lighting) frame[24] = sunIntensity;
    frame.set(
      direction.map((x) => x / length),
      20,
    );
    frame[23] = ambient;
    return stage(
      canvas,
      context,
      device,
      patch,
      filter,
      pipelines,
      renderPipeline,
      mips,
      lods,
      skinning,
      collect,
      frame,
      clearValue,
      maxBytes,
      post,
      env,
      casters,
      {
        fog,
        volume,
        dimensions,
        illuminationBytes,
        shadowSize,
        shadowCost,
        timed,
        mirror,
        captures,
      },
    );
  } catch (error) {
    device.destroy();
    throw error;
  }
}

function stage(
  canvas,
  context,
  device,
  patch,
  filter,
  pipelines,
  renderPipeline,
  mips,
  lods,
  skinning,
  collect,
  frame,
  clearValue,
  maxBytes,
  post,
  env,
  casters,
  {
    fog,
    volume,
    dimensions,
    illuminationBytes,
    shadowSize,
    shadowCost,
    timed,
    mirror,
    captures,
  },
) {
  const { limits, queue } = device,
    U = GPUBufferUsage;
  const buffer = (size, usage) =>
    device.createBuffer({ size, usage: usage | U.COPY_DST });
  if (timed && timestampBytes > maxBytes) throw RangeError("WebGPU stage maxBytes exceeded");
  const timer = timed ? createTimestampTimer(device) : null;
  const uniform = buffer(frame.byteLength, U.UNIFORM);
  const cache = mirror?.cache ? reflectionCache() : null;
  const temporal = post?.taa && buffer(80, U.UNIFORM);
  const fullDetail = casters || captures;
  const mirrorData = mirror && new Float32Array(24);
  const mirrorUniform = mirror && buffer(96, U.UNIFORM);
  const mirrorFrame = mirror && buffer(frame.byteLength, U.UNIFORM);
  const mirrorSampler =
    mirror &&
    device.createSampler({ minFilter: "linear", magFilter: "linear" });
  let mirrorColor, mirrorDepth, mirrorView;
  function resizeMirror({ width, height }) {
    if (mirrorColor?.width === width && mirrorColor.height === height) return;
    mirrorColor?.destroy();
    mirrorDepth?.destroy();
    mirrorColor = device.createTexture({
      size: [width, height],
      format: "rgba16float",
      usage:
        GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
    });
    mirrorDepth = device.createTexture({
      size: [width, height],
      format: "depth24plus",
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });
    mirrorView = mirrorColor.createView();
    if (storage) storage.renderGroups = pipelines.map(storage.bindRender);
  }
  const shadowMap =
    casters &&
    device.createTexture({
      size: [shadowSize, shadowSize],
      format: "depth24plus",
      usage:
        GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
    });
  const shadowView = shadowMap?.createView();
  const light = casters && buffer(64, U.UNIFORM);
  const extras = [...(env?.entries ?? [])];
  if (casters)
    extras.push(
      { binding: 9, resource: { buffer: light } },
      { binding: 10, resource: shadowView },
      {
        binding: 11,
        resource: device.createSampler({
          compare: "less-equal",
          minFilter: "linear",
          magFilter: "linear",
        }),
      },
    );
  const fogBuffer = fog && buffer(fog.byteLength, U.UNIFORM);
  if (fog) {
    extras.push({ binding: 14, resource: { buffer: fogBuffer } });
    queue.writeBuffer(fogBuffer, 0, fog);
  }
  const grid = volume && buffer(32, U.UNIFORM);
  const field =
    volume &&
    device.createTexture({
      dimension: "3d",
      size: dimensions,
      format: "rgba8unorm",
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
  if (volume)
    extras.push(
      { binding: 15, resource: { buffer: grid } },
      { binding: 16, resource: field.createView() },
      {
        binding: 17,
        resource: device.createSampler({
          minFilter: "linear",
          magFilter: "linear",
        }),
      },
    );
  let fieldRevision;
  const whenLost = device.lost.then(() => {
    cache?.reset();
    timer?.dispose();
    lost = true;
  });
  let initial = (env?.payloadBytes ?? 0) + (fog?.byteLength ?? 0);
  let lost = false,
    dead = false,
    pendingBytes = 0,
    depth,
    storage,
    previous,
    revision,
    uploaded,
    paletteBytes = 0,
    gpuSkins = 0,
    frameReady = false;
  let meshes = new Map(),
    batches = [],
    transparent = [],
    transparentDrawCalls = 0,
    images = new Map();
  const sampler = device.createSampler({
    addressModeU: "repeat",
    addressModeV: "repeat",
    minFilter: "linear",
    mipmapFilter: "linear",
    magFilter: "linear",
  });
  let imageID = 0;
  function uploadImage(entry) {
    const { source, width, height } = entry;
    const size = [width, height];
    const texture = device.createTexture({
      size,
      format: entry.format,
      mipLevelCount: entry.levels,
      usage:
        GPUTextureUsage.TEXTURE_BINDING |
        GPUTextureUsage.COPY_DST |
        GPUTextureUsage.RENDER_ATTACHMENT,
    });
    entry.texture = texture;
    if (typeof ImageData !== "undefined" && source instanceof ImageData) {
      if (!(source.data instanceof Uint8ClampedArray))
        throw TypeError("Expected RGBA8 ImageData");
      queue.writeTexture(
        { texture },
        source.data,
        { bytesPerRow: 4 * width },
        size,
      );
    } else
      queue.copyExternalImageToTexture(
        { source },
        { texture, premultipliedAlpha: false },
        size,
      );
    entry.view = texture.createView();
    uploaded += 4 * width * height;
  }
  function bindMaterial(batch) {
    const { maps, settings, geometry, variant } = batch;
    const entries = [];
    if (maps) {
      batch.params = buffer(settings.byteLength, U.UNIFORM);
      write(batch.params, settings);
      // All slots must be bound. The shader skips absent maps via the mask.
      const fallback = maps.find(Boolean);
      entries.push(
        { binding: 0, resource: { buffer: batch.params } },
        { binding: 1, resource: sampler },
        ...maps.map((image, i) => ({
          binding: i + 2,
          resource: (image ?? fallback).view,
        })),
      );
    }
    if (geometry.skin) {
      entries.push({ binding: 7, resource: { buffer: geometry.palette } });
      if (temporal)
        entries.push({
          binding: 8,
          resource: { buffer: geometry.priorPalette },
        });
    }
    if (captures && !batch.blend)
      batch.captureGroup = device.createBindGroup({
        layout: captures[variant].getBindGroupLayout(1),
        entries: entries.filter((e) => e.binding !== 8),
      });
    if (casters && !batch.blend)
      batch.casterGroup = device.createBindGroup({
        layout: casters[variant].getBindGroupLayout(1),
        entries: entries.filter((e) => e.binding <= 2 || e.binding === 7),
      });
    batch.group = device.createBindGroup({
      layout: pipelines[variant].getBindGroupLayout(1),
      entries,
    });
  }
  function uploadSkin(geometry) {
    const { skin } = geometry,
      pose = skin.gpuPalette;
    if (!geometry.palette) {
      const joints = new Uint16Array(skin.indices);
      const weights = new Float32Array(skin.weights);
      geometry.joints = buffer(joints.byteLength, U.VERTEX);
      geometry.weights = buffer(weights.byteLength, U.VERTEX);
      geometry.palette = buffer(
        pose.byteLength,
        U.STORAGE | (temporal ? U.COPY_SRC : 0),
      );
      if (temporal) geometry.priorPalette = buffer(pose.byteLength, U.STORAGE);
      geometry.lastPose = new Float32Array(pose.length);
      write(geometry.joints, joints);
      write(geometry.weights, weights);
      write(geometry.palette, pose);
      paletteBytes += pose.byteLength;
      geometry.lastPose.set(pose);
    } else if (geometry.changed) {
      // Cover changed joints with one contiguous queue write.
      const previous = geometry.lastPose;
      let start = 0,
        end = pose.length;
      while (start < end && pose[start] === previous[start]) start++;
      if (start === end) return;
      while (pose[end - 1] === previous[end - 1]) end--;
      const offset = Math.floor(start / 16) * 64;
      const size = Math.ceil(end / 16) * 64 - offset;
      queue.writeBuffer(geometry.palette, offset, pose.buffer, offset, size);
      paletteBytes += size;
      uploaded += size;
      previous.set(pose);
    }
  }
  function ready() {
    if (dead || lost)
      throw Error(dead ? "WebGPU stage disposed" : "WebGPU device lost");
  }
  function check(size) {
    if (size > maxBytes) throw RangeError("WebGPU stage maxBytes exceeded");
  }
  function write(target, data) {
    queue.writeBuffer(target, 0, data);
    uploaded += data.byteLength;
  }
  function destroy(mesh) {
    mesh.palette?.destroy();
    mesh.priorPalette?.destroy();
    mesh.joints?.destroy();
    mesh.weights?.destroy();
    mesh.position.destroy();
    mesh.normal?.destroy();
    mesh.uv?.destroy();
    mesh.tangent?.destroy();
    for (const level of mesh.levels) level.buffer.destroy();
  }
  function resize(count, n, capacity) {
    if (
      storage?.count === count &&
      storage?.n === n &&
      storage.capacity === capacity
    )
      return;
    post?.reset();
    storage?.details?.destroy();
    storage?.models.destroy();
    storage?.priorModels?.destroy();
    storage?.objects.destroy();
    storage?.casterIDs?.destroy();
    storage?.ids.destroy();
    storage?.args.destroy();
    storage = null;
    if (!count) return;
    const objects = buffer(count * attributes, U.STORAGE);
    const models = buffer(count * 64, U.STORAGE | (temporal ? U.COPY_SRC : 0));
    const priorModels = temporal ? buffer(count * 64, U.STORAGE) : null;
    const ids = buffer(capacity * 4, U.STORAGE | U.VERTEX);
    const args = buffer(n * 20, U.STORAGE | U.INDIRECT | U.COPY_SRC);
    const details = lods ? buffer(n * 16, U.STORAGE) : null;
    function bind(pass, buffers, extras = []) {
      return device.createBindGroup({
        layout: pass.getBindGroupLayout(0),
        entries: [
          ...extras,
          ...buffers.map(([binding, buffer]) => ({
            binding,
            resource: { buffer },
          })),
        ],
      });
    }
    // The capture pass must never bind its own color attachment for sampling.
    const captureExtras = mirror
      ? [...extras, { binding: 18, resource: { buffer: mirrorUniform } }]
      : extras;
    const bindRender = (pipeline, variant) =>
      (!mirror || mirrorView) &&
      bind(
        pipeline,
        [
          [0, uniform],
          [1, objects],
          [4, models],
          ...(temporal
            ? [
                [12, temporal],
                [13, priorModels],
              ]
            : []),
        ],
        mirror && variant < 4
          ? [
              ...captureExtras,
              { binding: 19, resource: mirrorView },
              { binding: 20, resource: mirrorSampler },
            ]
          : extras,
      );
    storage = {
      objects,
      details,
      capacity,
      detailData: lods ? new Float32Array(n * 4) : null,
      ids,
      args,
      count,
      n,
      models,
      priorModels,
      matrices: new Float32Array(count * 16),
      patches: new Uint32Array(count),
      edited: new Uint32Array(count),
      changed: new Uint32Array(count),
      data: new Float32Array((count * attributes) / 4),
      records: new Array(count),
      commands: new Uint32Array(n * 5),
      patchGroup: bind(patch, [
        [0, ids],
        [1, models],
      ]),
      computeGroup: bind(filter, [
        [0, uniform],
        [1, objects],
        [2, args],
        [3, ids],
        [4, models],
        ...(details ? [[5, details]] : []),
      ]),
      captureGroups: captures?.map((pipeline) =>
        bind(
          pipeline,
          [
            [0, mirrorFrame],
            [1, objects],
            [4, models],
          ],
          captureExtras,
        ),
      ),
      casterIDs: fullDetail && buffer(count * 4, U.VERTEX),
      casterGroups: casters?.map((pipeline) =>
        bind(pipeline, [
          [1, objects],
          [4, models],
          [9, light],
        ]),
      ),
      bindRender,
      renderGroups: pipelines.map(bindRender),
    };
  }
  function uploadRanges(target, data, bytes, slots, count) {
    // Consecutive edits share one write. Bound queue overhead for fragmented edits.
    let start = 0,
      calls = 0;
    for (let i = 1; i <= count; i++) {
      if (i < count && (slots[i] === slots[i - 1] + 1 || calls >= 63)) continue;
      const offset = slots[start] * bytes,
        size = (slots[i - 1] + 1) * bytes - offset;
      queue.writeBuffer(target, offset, data.buffer, offset, size);
      uploaded += size;
      start = i;
      calls++;
    }
  }
  let scattered = 0;
  function prepare(items, base) {
    const count = items.length;
    if (
      count * stride >
        Math.min(limits.maxStorageBufferBindingSize, limits.maxBufferSize) ||
      Math.ceil(count / 64) > limits.maxComputeWorkgroupsPerDimension
    )
      throw RangeError("WebGPU instance limit exceeded");
    let bytes =
      base + count * (stride + (temporal ? 64 : 0) + (fullDetail ? 8 : 4));
    check(bytes);
    const next = new Map(),
      groups = [],
      sorted = [],
      sources = new Map(),
      layouts = new Map(),
      slots = [];
    function image(source, color) {
      if (!source) return null;
      const format = color ? "rgba8unorm-srgb" : "rgba8unorm";
      let variants = sources.get(source);
      if (!variants) sources.set(source, (variants = new Map()));
      if (variants.has(format)) return variants.get(format);
      const width = source.naturalWidth ?? source.videoWidth ?? source.width,
        height = source.naturalHeight ?? source.videoHeight ?? source.height;
      if (
        ![width, height].every(
          (x) =>
            Number.isInteger(x) && x > 0 && x <= limits.maxTextureDimension2D,
        )
      )
        throw RangeError("Invalid material texture dimensions");
      const levels = 1 + Math.floor(Math.log2(Math.max(width, height)));
      for (let level = 0; level < levels; level++)
        bytes += 4 * Math.max(1, width >> level) * Math.max(1, height >> level);
      check(bytes);
      const entry = images.get(source)?.get(format) ?? {
        levels,
        format,
        source,
        width,
        height,
        id: ++imageID,
      };
      variants.set(format, entry);
      return entry;
    }
    let skins = 0;
    for (const item of items) {
      const { material } = item;
      const skin = skinning === "gpu" ? item.skin : null;
      const mesh = skin?.source ?? item.mesh;
      const identity = skin ?? mesh;
      if (skin) {
        if (!skin.gpuReady)
          throw RangeError(
            "Unsupported WebGPU skin palette or bounds; use cpu skinning",
          );
        skins++;
      }
      const blend = material.alphaMode === "BLEND";
      let geometry = next.get(identity);
      const old = meshes.get(identity);
      if (!geometry) {
        const { positions, normals, indices } = mesh;
        const levels =
          old?.levels ??
          [{ indices }, ...(lods?.get(item.skin?.source ?? mesh) ?? [])].map(
            ({ indices, maxPixels }) => ({ indices, maxPixels }),
          );
        for (const level of levels) {
          const size = aligned(level.indices.byteLength);
          if (size > limits.maxBufferSize)
            throw RangeError("WebGPU index buffer limit exceeded");
          bytes += size;
        }
        if (positions.byteLength > limits.maxBufferSize)
          throw RangeError("WebGPU geometry limit exceeded");
        bytes += positions.byteLength + (normals?.byteLength ?? 0);
        check(bytes);
        if (skin) {
          if (
            skin.weights.length * 4 > limits.maxBufferSize ||
            skin.gpuPalette.byteLength > limits.maxStorageBufferBindingSize
          )
            throw RangeError("WebGPU skin buffer limit exceeded");
          bytes +=
            skin.vertices * 24 +
            skin.gpuPalette.byteLength * (temporal ? 2 : 1);
          check(bytes);
        }
        const version = skin?.gpuRevision ?? mesh.revision;
        const changed = !old || old.version !== version;
        geometry = {
          ...old,
          mesh,
          changed,
          levels,
          version,
          skin,
          box: skin ? skin.gpuBounds : changed ? bounds(positions) : old.box,
          groups: new Map(),
          mapped: false,
        };
        next.set(identity, geometry);
      }
      let key = "",
        maps,
        settings;
      if (
        material.baseColorTexture ||
        material.normalTexture ||
        material.metallicRoughnessTexture ||
        material.occlusionTexture ||
        material.emissiveTexture
      ) {
        if (!mesh.uvs) throw TypeError("WebGPU material textures require UV0");
        if (!geometry.mapped) {
          const tangentSize = mesh.uvs.length * 8;
          if (tangentSize > limits.maxBufferSize)
            throw RangeError("WebGPU tangent buffer limit exceeded");
          bytes += mesh.uvs.byteLength + tangentSize;
          check(bytes);
          geometry.mapped = true;
        }
        let layout = layouts.get(material);
        if (!layout) {
          maps = mapKeys.map((k, i) => image(material[k], i === 0 || i === 4));
          settings = new Float32Array(8);
          settings.set([
            0,
            material.normalScale ?? 1,
            material.occlusionStrength ?? 1,
            blend ? 1 : (material.opacity ?? 1),
            material.alphaMode === "MASK" ? (material.alphaCutoff ?? 0.5) : 0,
          ]);
          new Uint32Array(settings.buffer)[0] = maps.reduce(
            (mask, m, i) => (m ? mask | (1 << i) : mask),
            0,
          );
          key =
            maps.map((m) => m?.id).join(",") +
            "/" +
            settings.subarray(1, 5).join(",");
          layout = { key, maps, settings };
          layouts.set(material, layout);
        } else ({ key, maps, settings } = layout);
      }
      if (blend) key = "blend/" + key;
      let batch = geometry.groups.get(key);
      if (!batch) {
        bytes += settings?.byteLength ?? 0;
        check(bytes);
        const prior = old?.groups.get(key);
        batch = {
          geometry,
          maps,
          settings,
          blend,
          variant: (maps ? 1 : 0) + (skin ? 2 : 0) + (blend ? 4 : 0),
          index: 0,
          count: 0,
          params: prior?.params,
          group: prior?.group,
          casterGroup: prior?.casterGroup,
          captureGroup: prior?.captureGroup,
        };
        geometry.groups.set(key, batch);
      }
      // Atomic append order cannot preserve depth order. Give each blended
      // instance its own indirect commands but share geometry and bindings.
      if (blend) {
        const box = new Float32Array(6);
        projectBox(box, item.matrix, geometry.box);
        batch = {
          geometry,
          maps,
          variant: batch.variant,
          binding: batch,
          box,
          count: 0,
        };
        sorted.push(batch);
      }
      if (!batch.count) {
        bytes += geometry.levels.length * (lods ? 56 : 40);
        check(bytes);
        groups.push(batch);
      }
      bytes += (geometry.levels.length - 1) * 4;
      batch.count++;
      slots.push(batch);
    }
    let casterOffset = 0;
    let start = 0,
      draws = 0;
    for (const batch of groups) {
      batch.index = draws;
      batch.start = start;
      batch.casterStart = casterOffset;
      casterOffset += batch.count;
      batch.cursor = batch.casterStart;
      draws += batch.geometry.levels.length;
      start += batch.count * batch.geometry.levels.length;
    }
    check(bytes + Math.max(0, pendingBytes - 20 * draws));
    // A failed refresh must never permit a stale scene cache hit.
    previous = null;
    frameReady = false;
    resize(count, draws, start);
    if (count) {
      const {
        data,
        records,
        objects,
        matrices,
        models,
        patches,
        edited,
        changed,
      } = storage;
      if (casters) {
        const boxes = items.map((item, i) => {
          const batch = slots[i];
          if (batch.box) return batch;
          const box = new Float32Array(6);
          projectBox(box, item.matrix, batch.geometry.box);
          return { box };
        });
        write(light, lightMatrix(frame.subarray(20, 23), [{ items: boxes }]));
      }
      const words = new Uint32Array(data.buffer);
      // A record retains its identity until a transform or material edit.
      // Batch offsets and geometry bounds can change independently.
      let edits = 0,
        updates = 0,
        runs = 0;
      for (let i = 0; i < count; i++) {
        const item = items[i],
          old = records[i],
          batch = slots[i],
          offset = i * (attributes / 4);
        const stable =
          !batch.geometry.changed &&
          words[offset + 15] === batch.start &&
          words[offset + 11] === batch.index;
        if (stable && old === item) continue;
        // Previous GPU matrices are indexed by render slot. Reject topology
        // changes and CPU deformations with no previous vertex stream.
        if (
          temporal &&
          (old?.id !== item.id ||
            old?.mesh !== item.mesh ||
            old?.material !== item.material ||
            (batch.geometry.changed && !batch.geometry.skin))
        )
          post.reset();
        const sign = data[i * (attributes / 4) + 16];
        pack(data, words, i, item, batch);
        if (
          !stable ||
          old?.mesh !== item.mesh ||
          old.material !== item.material ||
          data[i * (attributes / 4) + 16] !== sign
        )
          changed[updates++] = i;
        if (old?.matrix !== item.matrix) {
          matrices.set(item.matrix, i * 16);
          if (!edits || edited[edits - 1] !== i - 1) runs++;
          edited[edits++] = i;
        }
        records[i] = item;
      }
      uploadRanges(objects, data, attributes, changed, updates);
      const size = 1 + edits * 17;
      if (runs > 16 && size <= patches.length) {
        patches[0] = scattered = edits;
        const raw = new Uint32Array(matrices.buffer);
        for (let k = 0; k < edits; k++) {
          const i = edited[k],
            offset = 1 + k * 17;
          patches[offset] = i;
          for (let j = 0; j < 16; j++)
            patches[offset + 1 + j] = raw[i * 16 + j];
        }
        write(storage.ids, patches.subarray(0, size));
      } else uploadRanges(models, matrices, 64, edited, edits);
      if (fullDetail) {
        // The two scratch arrays are now free until the next prepare().
        for (let i = 0; i < count; i++) edited[slots[i].cursor++] = i;
        if (mirror) storage.captureDirty = true;
        else write(storage.casterIDs, edited);
      }
    }
    // Copy sources after validating all transforms. Invalid or
    // cross-origin sources may throw synchronously.
    try {
      let encoder;
      for (const variants of sources.values())
        for (const entry of variants.values()) {
          if (entry.texture) continue;
          uploadImage(entry);
          if (entry.levels > 1) {
            encoder ??= device.createCommandEncoder();
            generateMips(
              device,
              encoder,
              entry.texture,
              mips.get(entry.format),
            );
          }
        }
      if (encoder) queue.submit([encoder.finish()]);
    } catch (error) {
      releaseImages(sources, images);
      throw error;
    }
    releaseImages(images, sources);
    images = sources;
    for (const [mesh, geometry] of meshes) {
      const current = next.get(mesh);
      for (const [key, batch] of geometry.groups)
        if (!current?.groups.has(key)) batch.params?.destroy();
      if (!current) destroy(geometry);
    }
    let detailChanged = false;
    const metadata = storage?.detailData;
    const fields = metadata && new Uint32Array(metadata.buffer);
    for (const batch of groups) {
      const levels = batch.geometry.levels;
      for (let j = 0; j < levels.length; j++)
        storage.commands[5 * (batch.index + j)] = levels[j].indices.length;
      if (metadata) {
        const p = batch.index * 4;
        const medium = levels[1]?.maxPixels ?? -1,
          coarse = levels[2]?.maxPixels ?? -1;
        if (
          metadata[p] !== medium ||
          metadata[p + 1] !== coarse ||
          fields[p + 2] !== batch.count
        ) {
          metadata[p] = medium;
          metadata[p + 1] = coarse;
          fields[p + 2] = batch.count;
          detailChanged = true;
        }
      }
    }
    if (detailChanged) write(storage.details, metadata);
    for (const batch of next.values()) {
      const { mesh, skin } = batch;
      if (skin) uploadSkin(batch);
      const { positions, normals } = mesh;
      if (batch.mapped) {
        if (!batch.uv) {
          batch.uv = buffer(mesh.uvs.byteLength, U.VERTEX);
          write(batch.uv, mesh.uvs);
          // A zero-initialized tangent selects the derivative fallback.
          batch.tangent = buffer(mesh.uvs.length * 8, U.VERTEX);
          if (mesh.tangents) write(batch.tangent, mesh.tangents);
        } else if (!skin && batch.changed && mesh.tangents)
          write(batch.tangent, mesh.tangents);
      } else if (batch.uv) {
        batch.uv.destroy();
        batch.tangent.destroy();
        batch.uv = batch.tangent = null;
      }
      if (!batch.position) {
        batch.position = buffer(positions.byteLength, U.VERTEX);
        if (normals) batch.normal = buffer(normals.byteLength, U.VERTEX);
        for (const level of batch.levels) {
          const { indices } = level;
          const size = aligned(indices.byteLength);
          level.buffer = buffer(size, U.INDEX);
          if (size === indices.byteLength) write(level.buffer, indices);
          else {
            const padded = new Uint16Array(indices.length + 1);
            padded.set(indices);
            write(level.buffer, padded);
          }
        }
      }
      if (skin ? !meshes.has(skin) : batch.changed) {
        write(batch.position, positions);
        if (normals) write(batch.normal, normals);
      }
    }
    let blended = 0;
    for (const batch of groups) {
      const binding = batch.binding ?? batch;
      const variant = binding.variant;
      if (binding.blend) {
        blended += batch.geometry.levels.length;
        // Compile on first use so opaque scenes retain their startup cost.
        if (!pipelines[variant]) {
          pipelines[variant] = renderPipeline(
            !!batch.maps,
            !!batch.geometry.skin,
            false,
            true,
          );
          storage.renderGroups[variant] = storage.bindRender(
            pipelines[variant],
            variant,
          );
        }
      }
      if ((binding.maps || binding.geometry.skin) && !binding.group)
        bindMaterial(binding);
      if (batch.binding) batch.group = binding.group;
    }
    transparent = sorted;
    transparentDrawCalls = blended;
    gpuSkins = skins;
    meshes = next;
    batches = sorted.length ? groups.filter((batch) => !batch.binding) : groups;
    return bytes - base;
  }
  function submit(pass, mode, list = batches) {
    const shadow = mode === "shadow",
      capture = mode === "capture";
    const direct = shadow || capture;
    const programs = shadow ? casters : capture ? captures : pipelines;
    const groups = shadow
      ? storage.casterGroups
      : capture
        ? storage.captureGroups
        : storage.renderGroups;
    let active;
    for (const batch of list) {
      const count = capture ? batch.captureCount : batch.count;
      if (!count) continue;
      const geometry = batch.geometry;
      const selected = programs[batch.variant];
      if (active !== selected) {
        pass.setPipeline(selected);
        pass.setBindGroup(0, groups[batch.variant]);
        active = selected;
      }
      if (batch.group)
        pass.setBindGroup(
          1,
          shadow
            ? batch.casterGroup
            : capture
              ? batch.captureGroup
              : batch.group,
        );
      if (geometry.skin) {
        const slot = batch.maps ? 5 : 3;
        pass.setVertexBuffer(slot, geometry.joints);
        pass.setVertexBuffer(slot + 1, geometry.weights);
      }
      if (batch.maps) {
        pass.setVertexBuffer(3, geometry.uv);
        pass.setVertexBuffer(4, geometry.tangent);
      }
      pass.setVertexBuffer(0, geometry.position);
      pass.setVertexBuffer(1, geometry.normal ?? geometry.position);
      for (let j = 0; j < (direct ? 1 : geometry.levels.length); j++) {
        const level = geometry.levels[j];
        pass.setVertexBuffer(
          2,
          direct ? storage.casterIDs : storage.ids,
          (direct ? batch.casterStart : batch.start + j * batch.count) * 4,
          batch.count * 4,
        );
        pass.setIndexBuffer(
          level.buffer,
          level.indices instanceof Uint16Array ? "uint16" : "uint32",
        );
        if (capture) {
          reflectionDrawCalls++;
          reflectionTriangles += (level.indices.length * count) / 3;
        }
        if (direct) pass.drawIndexed(level.indices.length, count);
        else pass.drawIndexedIndirect(storage.args, (batch.index + j) * 20);
      }
    }
  }
  let reflectionDrawCalls = 0,
    reflectionTriangles = 0,
    resident = 0,
    shadowDirty = false;
  function draw(scene, camera = {}) {
    ready();
    // Only a successfully submitted draw can leave a reusable capture.
    const valid = cache?.reset();
    const { width, height } = canvas;
    if (
      ![width, height].every(
        (x) =>
          Number.isInteger(x) && x > 0 && x <= limits.maxTextureDimension2D,
      )
    )
      throw RangeError("Invalid canvas dimensions");
    if (volume) {
      checkVolume(volume);
      if (dimensions.some((x, i) => x !== volume.size[i]))
        throw RangeError("Irradiance dimensions changed");
    }
    const colorBytes = post?.bytes(width, height) ?? 0;
    const target = mirror && reflectionSize(mirror, width, height);
    const reflectionBytes = mirror ? target.bytes + 96 + frame.byteLength : 0;
    const base =
      (timer ? timestampBytes : 0) +
      illuminationBytes +
      shadowCost +
      reflectionBytes +
      width * height * 4 +
      frame.byteLength +
      (temporal ? 80 : 0) +
      colorBytes +
      (env?.bytes ?? 0);
    check(base);
    const { m, eye } = view(camera, width / height);
    const items = skinning === "gpu" ? scene[gpuPose]() : scene.update();
    const packed = collect?.(scene);
    if (packed) {
      frame.set(packed, 28);
      new Uint32Array(frame.buffer)[25] = packed.length / 12;
    }
    uploaded = scattered = paletteBytes = 0;
    reflectionDrawCalls = reflectionTriangles = 0;
    if (previous !== scene) post?.reset();
    let refresh = previous !== scene || revision !== scene.revision;
    if (!refresh)
      for (const [mesh, batch] of meshes)
        if ((batch.skin?.gpuRevision ?? mesh.revision) !== batch.version) {
          refresh = true;
          break;
        }
    if (refresh) {
      try {
        resident = prepare(items, base);
        shadowDirty = !!casters;
      } catch (error) {
        if (storage) storage.records.fill(undefined);
        previous = null;
        frameReady = false;
        throw error;
      }
      previous = scene;
      revision = scene.revision;
    } else
      check(
        base + resident + Math.max(0, pendingBytes - 20 * (storage?.n ?? 0)),
      );
    if (depth?.width !== width || depth.height !== height) {
      depth?.destroy();
      depth = device.createTexture({
        size: [width, height],
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
    }
    if (lods) {
      frame[26] = width;
      frame[27] = height;
    }
    let irradianceBytes = 0;
    if (volume && fieldRevision !== volume.revision) {
      write(grid, volume.uniforms);
      queue.writeTexture(
        { texture: field },
        volume.data,
        { bytesPerRow: dimensions[0] * 4, rowsPerImage: dimensions[1] },
        dimensions,
      );
      irradianceBytes = volume.data.byteLength;
      uploaded += irradianceBytes;
      fieldRevision = volume.revision;
      post?.reset();
    }
    if (mirror) resizeMirror(target);
    const sceneView = post?.begin(width, height);
    // Scene, mesh and pose edits already drive prepare(). Compare the
    // unjittered camera and packed lights independently of TAA history.
    const reflectionReused =
      !!valid &&
      !refresh &&
      !shadowDirty &&
      !irradianceBytes &&
      cache.matches(width, height, m, eye, packed);
    frame.set(temporal ? post.project(m, width, height, write, temporal) : m);
    frame.set(eye, 16);
    new Uint32Array(frame.buffer)[19] = items.length;
    write(uniform, frame);
    if (mirror && !reflectionReused) {
      // Use an unjittered capture and the same VP for projective lookup.
      const reflected = reflectCamera(m, eye, mirror.height);
      if (
        storage &&
        (storage.captureDirty ||
          reflected.m.some((x, i) => x !== mirrorData[i]))
      ) {
        const accepts = reflectionTest(reflected.m, mirror);
        if (partitionCapture(storage, batches, accepts))
          write(storage.casterIDs, storage.changed);
        storage.captureDirty = false;
      }
      mirrorData.set(reflected.m);
      mirrorData.set(
        [
          mirror.height,
          mirror.strength,
          mirror.roughness,
          mirror.distortion,
          mirror.tolerance,
          mirror.clipBias,
        ],
        16,
      );
      write(mirrorUniform, mirrorData);
      frame.set(reflected.m);
      frame.set(reflected.eye, 16);
      write(mirrorFrame, frame);
    }
    const encoder = device.createCommandEncoder();
    // Time the first compute or scene pass through the last output pass.
    // A full readback ring skips just this sample, never the draw.
    const sample = timer?.next();
    if (storage) {
      write(storage.args, storage.commands);
      if (scattered) {
        const update = encoder.beginComputePass(
          sample && { timestampWrites: sample.first },
        );
        update.setPipeline(patch);
        update.setBindGroup(0, storage.patchGroup);
        update.dispatchWorkgroups(Math.ceil(scattered / 64));
        update.end();
      }
      const pass = encoder.beginComputePass(
        sample && !scattered ? { timestampWrites: sample.first } : undefined,
      );
      pass.setPipeline(filter);
      pass.setBindGroup(0, storage.computeGroup);
      pass.dispatchWorkgroups(Math.ceil(items.length / 64));
      pass.end();
    }
    const updateShadow = storage && shadowDirty;
    if (updateShadow) {
      const shadowPass = encoder.beginRenderPass({
        colorAttachments: [],
        depthStencilAttachment: {
          view: shadowView,
          depthLoadOp: "clear",
          depthClearValue: 1,
          depthStoreOp: "store",
        },
      });
      submit(shadowPass, "shadow");
      shadowPass.end();
    }
    if (mirror && storage && !reflectionReused) {
      const capture = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: mirrorView,
            loadOp: "clear",
            clearValue,
            storeOp: "store",
          },
        ],
        depthStencilAttachment: {
          view: mirrorDepth.createView(),
          depthLoadOp: "clear",
          depthClearValue: 1,
          depthStoreOp: "discard",
        },
      });
      submit(capture, "capture");
      capture.end();
    }
    const output = context.getCurrentTexture().createView();
    const pass = encoder.beginRenderPass({
      timestampWrites: storage
        ? post ? undefined : sample?.last
        : post ? sample?.first : sample?.both,
      colorAttachments: [
        {
          view: sceneView ?? output,
          loadOp: "clear",
          clearValue,
          storeOp: "store",
        },
        ...(temporal
          ? [{ view: post.motion, loadOp: "clear", storeOp: "store" }]
          : []),
      ],
      depthStencilAttachment: {
        view: depth.createView(),
        depthLoadOp: "clear",
        depthClearValue: 1,
        depthStoreOp: "discard",
      },
    });
    if (storage) submit(pass, "main");
    if (transparent.length) {
      for (const batch of transparent) {
        const b = batch.box;
        batch.depth = m[3] * b[0] + m[7] * b[1] + m[11] * b[2] + m[15];
      }
      transparent.sort((a, b) => b.depth - a.depth || a.index - b.index);
      submit(pass, "main", transparent);
    }
    pass.end();
    if (temporal && storage) {
      // Copy after scatter and rasterization so edits before the next draw
      // cannot overwrite the previous pose.
      encoder.copyBufferToBuffer(
        storage.models,
        0,
        storage.priorModels,
        0,
        storage.models.size,
      );
      for (const mesh of meshes.values())
        if (mesh.palette)
          encoder.copyBufferToBuffer(
            mesh.palette,
            0,
            mesh.priorPalette,
            0,
            mesh.palette.size,
          );
    }
    const postDrawCalls = post?.end(encoder, output, sample?.last) ?? 0;
    sample?.encode(encoder);
    queue.submit([encoder.finish()]);
    if (storage) cache?.commit(width, height, m, eye, packed);
    shadowDirty = false;
    uploaded += initial;
    initial = 0;
    frameReady = true;
    const shadowTriangles = updateShadow
      ? batches.reduce(
          (n, b) => n + (b.geometry.levels[0].indices.length * b.count) / 3,
          0,
        )
      : 0;
    const stats = {
      instances: items.length,
      batches: storage?.n ?? 0,
      transparentDrawCalls,
      meshes: meshes.size,
      textures: images.size,
      uploadedBytes: uploaded,
      irradianceBytes,
      shadowBytes: casters ? shadowCost + items.length * 4 : 0,
      shadowDrawCalls: updateShadow ? batches.length : 0,
      shadowTriangles,
      reflectionReused,
      reflectionDrawCalls,
      reflectionTriangles,
      reflectionBytes: target?.bytes ?? 0,
      environmentBytes: env?.bytes ?? 0,
      hdrBytes: post ? width * height * 4 + colorBytes : 0,
      postDrawCalls,
      temporalSamples: post?.commit(m) ?? 0,
      gpuSkins,
      paletteBytes,
    };
    if (sample)
      Object.defineProperty(stats, "gpuTime", { value: sample.read() });
    return stats;
  }
  async function readCounts(perDraw) {
    ready();
    if (pendingBytes) throw Error("Visibility readback already pending");
    if (!frameReady) throw Error("Draw a frame before reading visibility");
    if (!storage) return perDraw ? [] : 0;
    const size = storage.args.size;
    const copy = device.createBuffer({ size, usage: U.MAP_READ | U.COPY_DST });
    pendingBytes = size;
    try {
      const encoder = device.createCommandEncoder();
      encoder.copyBufferToBuffer(storage.args, 0, copy, 0, size);
      queue.submit([encoder.finish()]);
      await copy.mapAsync(GPUMapMode.READ);
      ready();
      const data = new Uint32Array(copy.getMappedRange());
      if (perDraw)
        return Array.from(
          { length: data.length / 5 },
          (_, i) => data[i * 5 + 1],
        );
      let sum = 0;
      for (let i = 1; i < data.length; i += 5) sum += data[i];
      return sum;
    } finally {
      copy.destroy();
      pendingBytes = 0;
    }
  }
  return {
    draw,
    resetHistory() {
      cache?.reset();
      post?.reset();
    },
    timestamps: !!timer,
    visibleCount: () => readCounts(false),
    visibleCounts: () => readCounts(true),
    whenLost,
    get lost() {
      return lost;
    },
    dispose() {
      if (dead) return;
      dead = true;
      timer?.dispose();
      cache?.reset();
      previous = null;
      batches = [];
      transparent = [];
      meshes.clear();
      images.clear();
      storage = null;
      mirrorColor?.destroy();
      mirrorDepth?.destroy();
      mirrorUniform?.destroy();
      mirrorFrame?.destroy();
      shadowMap?.destroy();
      light?.destroy();
      fogBuffer?.destroy();
      grid?.destroy();
      field?.destroy();
      env?.dispose();
      post?.dispose();
      context.unconfigure();
      device.destroy();
    },
  };
}
