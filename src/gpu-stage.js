import { view } from "./stage.js";

// Transpose the combined matrix to get clip half-spaces in local coordinates.
// The support function of the local box works even under reflection and shear.
const shared = `
struct Frame {
  camera:mat4x4f, eye:vec3f, count:u32, sun:vec3f, ambient:f32
}
struct Item {
  color:vec4f, emission:vec4f,
  center:vec3f, batch:u32, extent:vec3f, start:u32,
  sign:f32, flatNormal:f32, twoSided:f32, masked:f32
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
const compute =
  shared +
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
  let m=transpose(frame.camera*models[id.x]);
  for(var i=0;i<3;i++){
    if(outside(m[3]+m[i],item.center,item.extent) ||
       outside(m[3]-m[i],item.center,item.extent)){return;}
  }
  ids[item.start+atomicAdd(&commands[item.batch].count,1u)]=id.x;
}`;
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
  let sample=textureSampleLevel(normalMap,linearRepeat,s.uv,0.).xyz*2.-1.;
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
const sampleMaps = `
  if((maps.mask&1u)!=0u){
    let rgba=textureSampleLevel(baseMap,linearRepeat,s.uv,0.);
    base*=rgba.rgb;
    if(rgba.a*maps.opacity<maps.cutoff){discard;}
  }
  if((maps.mask&2u)!=0u){
    let mr=textureSampleLevel(mrMap,linearRepeat,s.uv,0.);
    metal*=mr.b;
    rough*=mr.g;
  }
  if((maps.mask&4u)!=0u){n=mappedNormal(s,select(n,-n,back),back);}
  if((maps.mask&8u)!=0u){
    ao=mix(1.,textureSampleLevel(aoMap,linearRepeat,s.uv,0.).r,maps.strength);
  }
  if((maps.mask&16u)!=0u){
    emission*=textureSampleLevel(emissiveMap,linearRepeat,s.uv,0.).rgb;
  }`;

function render(mapped) {
  return (
    shared +
    `
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) pos:vec3f,
  @location(1) normal:vec3f,
  @location(2) color:vec4f,
  @location(3) emission:vec4f,
  @location(4) flags:vec4f
  ${mapped ? ", @location(5) uv:vec2f, @location(6) tangent:vec4f" : ""}
}
${mapped ? mapping : ""}
@vertex fn vertex(@location(0) p:vec3f,@location(1) normal:vec3f,@location(2) id:u32
  ${mapped ? ", @location(3) uv:vec2f, @location(4) tangent:vec4f" : ""})->Surface {
  let item=items[id];
  let model=models[id];
  let world=model*vec4f(p,1.);
  let clip=frame.camera*world;
  let a=model[0].xyz;
  let b=model[1].xyz;
  let c=model[2].xyz;
  let cofactor=mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  return Surface(vec4f(clip.xy,.5*(clip.z+clip.w),clip.w),world.xyz,
    item.sign*(cofactor*normal),item.color,item.emission,
    vec4f(item.sign,item.flatNormal,item.twoSided,item.masked)
    ${mapped ? ", uv, vec4f(mat3x3f(a,b,c)*tangent.xyz,tangent.w*item.sign)" : ""});
}
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->@location(0) vec4f {
  let face=cross(dpdy(s.pos),dpdx(s.pos));
  let back=front==(s.flags.x<0.);
  if((back && s.flags.z==0.) || s.flags.w>0.){discard;}
  var n=normalize(select(select(s.normal,-s.normal,back),face,s.flags.y>0.));
  let v=normalize(frame.eye-s.pos);
  let l=frame.sun;
  let h=normalize(v+l+vec3f(.000001));
  var base=s.color.rgb;
  var metal=s.color.a;
  var rough=s.emission.a;
  var emission=s.emission.rgb;
  var ao=1.;
  ${mapped ? sampleMaps : ""}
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
  let direct=nl*((1.-f)*(1.-metal)*base*.318309886+f*distribution*g);
  let sky=mix(vec3f(.32,.28,.26),vec3f(.89,.95,1.),.5+.5*n.y);
  let spec=mix(f0,vec3f(1.),pow(1.-saturate(nv),5.))*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  let c=clamp(emission+direct*vec3f(3.9,3.75,3.55)+
      frame.ambient*ao*(sky*base*(1.-metal)+spec),vec3f(0.),vec3f(16384.));
  let x=saturate(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
  return vec4f(select(12.92*x,1.055*pow(x,vec3f(1./2.4))-.055,x>=vec3f(.0031308)),1.);
}`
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
  data[i + 19] =
    material.alphaMode === "MASK" &&
    (material.opacity ?? 1) < (material.alphaCutoff ?? 0.5)
      ? 1
      : 0;
}

export async function createGPUStage(
  canvas,
  {
    background = [0.02, 0.025, 0.035],
    sun = [0.45, 0.85, 0.4],
    ambient = 0.3,
    shadows = false,
    lights,
    environment,
    sunIntensity,
    skinning,
    hdr,
    maxBytes = 256 * 1024 ** 2,
  } = {},
) {
  if (typeof canvas?.getContext !== "function")
    throw TypeError("Expected canvas");
  if (
    lights !== undefined ||
    environment !== undefined ||
    sunIntensity !== undefined ||
    hdr !== undefined ||
    skinning !== undefined
  )
    throw RangeError(
      "WebGPU stage does not support lights, sunIntensity, environment, HDR or skinning options",
    );
  if (shadows !== false)
    throw RangeError("WebGPU stage does not support shadows");
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0)
    throw RangeError("Invalid maxBytes");
  const clearValue = [...triple(background, "background").map(display), 1];
  const direction = triple(sun, "sun"),
    length = Math.hypot(...direction);
  if (!length || finite(ambient) < 0)
    throw RangeError("Invalid sun or ambient");
  const gpu = globalThis.navigator?.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) throw Error("WebGPU adapter unavailable");
  const device = await adapter.requestDevice();
  try {
    const format = gpu.getPreferredCanvasFormat();
    function renderPipeline(mapped) {
      const module = device.createShaderModule({ code: render(mapped) });
      return device.createRenderPipelineAsync({
        layout: "auto",
        vertex: {
          module,
          entryPoint: "vertex",
          buffers: (mapped ? [0, 1, 2, 3, 4] : [0, 1, 2]).map((i) => ({
            arrayStride: [12, 12, 4, 8, 16][i],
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
                ][i],
              },
            ],
          })),
        },
        fragment: { module, entryPoint: "fragment", targets: [{ format }] },
        depthStencil: {
          format: "depth24plus",
          depthWriteEnabled: true,
          depthCompare: "less",
        },
      });
    }
    const [patch, filter, pipeline, textured] = await Promise.all([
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
          module: device.createShaderModule({ code: compute }),
          entryPoint: "cull",
        },
      }),
      renderPipeline(false),
      renderPipeline(true),
    ]);
    const context = canvas.getContext("webgpu");
    if (!context) throw Error("WebGPU canvas unavailable");
    context.configure({ device, format, alphaMode: "opaque" });
    const frame = new Float32Array(24);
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
      pipeline,
      textured,
      frame,
      clearValue,
      maxBytes,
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
  pipeline,
  textured,
  frame,
  clearValue,
  maxBytes,
) {
  const { limits, queue } = device,
    U = GPUBufferUsage;
  const buffer = (size, usage) =>
    device.createBuffer({ size, usage: usage | U.COPY_DST });
  const uniform = buffer(frame.byteLength, U.UNIFORM);
  const whenLost = device.lost.then(() => {
    lost = true;
  });
  let lost = false,
    dead = false,
    pendingBytes = 0,
    depth,
    storage,
    previous,
    revision,
    uploaded,
    frameReady = false;
  let meshes = new Map(),
    batches = [],
    images = new Map();
  const sampler = device.createSampler({
    addressModeU: "repeat",
    addressModeV: "repeat",
    minFilter: "linear",
    magFilter: "linear",
  });
  let imageID = 0;
  function uploadImage(entry) {
    const { source, width, height } = entry;
    const size = [width, height];
    const texture = device.createTexture({
      size,
      format: "rgba8unorm",
      viewFormats: ["rgba8unorm-srgb"],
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
    entry.views = [
      texture.createView(),
      texture.createView({ format: "rgba8unorm-srgb" }),
    ];
    uploaded += 4 * width * height;
  }
  function bindMaps(batch) {
    const { maps, settings } = batch;
    batch.params = buffer(settings.byteLength, U.UNIFORM);
    write(batch.params, settings);
    // All slots must be bound. The shader skips absent maps via the mask.
    const fallback = maps.find(Boolean);
    batch.group = device.createBindGroup({
      layout: textured.getBindGroupLayout(1),
      entries: [
        { binding: 0, resource: { buffer: batch.params } },
        { binding: 1, resource: sampler },
        ...maps.map((image, i) => ({
          binding: i + 2,
          resource: (image ?? fallback).views[i === 0 || i === 4 ? 1 : 0],
        })),
      ],
    });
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
    mesh.position.destroy();
    mesh.normal?.destroy();
    mesh.uv?.destroy();
    mesh.tangent?.destroy();
    mesh.indexBuffer.destroy();
  }
  function resize(count, n) {
    if (storage?.count === count && storage?.n === n) return;
    storage?.models.destroy();
    storage?.objects.destroy();
    storage?.ids.destroy();
    storage?.args.destroy();
    storage = null;
    if (!count) return;
    const objects = buffer(count * attributes, U.STORAGE);
    const models = buffer(count * 64, U.STORAGE);
    const ids = buffer(count * 4, U.STORAGE | U.VERTEX);
    const args = buffer(n * 20, U.STORAGE | U.INDIRECT | U.COPY_SRC);
    function bind(pass, buffers) {
      return device.createBindGroup({
        layout: pass.getBindGroupLayout(0),
        entries: buffers.map(([binding, buffer]) => ({
          binding,
          resource: { buffer },
        })),
      });
    }
    storage = {
      objects,
      ids,
      args,
      count,
      n,
      models,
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
      ]),
      texturedGroup: bind(textured, [
        [0, uniform],
        [1, objects],
        [4, models],
      ]),
      renderGroup: bind(pipeline, [
        [0, uniform],
        [1, objects],
        [4, models],
      ]),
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
    let bytes = base + count * (stride + 4);
    check(bytes);
    const next = new Map(),
      groups = [],
      sources = new Map(),
      layouts = new Map(),
      slots = [];
    function image(source) {
      if (!source) return null;
      if (sources.has(source)) return sources.get(source);
      const width = source.naturalWidth ?? source.videoWidth ?? source.width,
        height = source.naturalHeight ?? source.videoHeight ?? source.height;
      if (
        ![width, height].every(
          (x) =>
            Number.isInteger(x) && x > 0 && x <= limits.maxTextureDimension2D,
        )
      )
        throw RangeError("Invalid material texture dimensions");
      bytes += 4 * width * height;
      check(bytes);
      const entry = images.get(source) ?? {
        source,
        width,
        height,
        id: ++imageID,
      };
      sources.set(source, entry);
      return entry;
    }
    for (const { mesh, material } of items) {
      if (material.alphaMode === "BLEND")
        throw TypeError("WebGPU stage does not support BLEND");
      let geometry = next.get(mesh);
      const old = meshes.get(mesh);
      if (!geometry) {
        const { positions, normals, indices } = mesh;
        const indexSize = aligned(indices.byteLength);
        if (Math.max(indexSize, positions.byteLength) > limits.maxBufferSize)
          throw RangeError("WebGPU geometry limit exceeded");
        bytes += positions.byteLength + (normals?.byteLength ?? 0) + indexSize;
        check(bytes);
        const changed = !old || old.version !== mesh.revision;
        geometry = {
          ...old,
          mesh,
          changed,
          indexSize,
          version: mesh.revision,
          box: changed ? bounds(positions) : old.box,
          groups: new Map(),
          mapped: false,
        };
        next.set(mesh, geometry);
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
          maps = mapKeys.map((k) => image(material[k]));
          settings = new Float32Array(8);
          settings.set([
            0,
            material.normalScale ?? 1,
            material.occlusionStrength ?? 1,
            material.opacity ?? 1,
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
      let batch = geometry.groups.get(key);
      if (!batch) {
        bytes += 40 + (settings?.byteLength ?? 0);
        check(bytes);
        const prior = old?.groups.get(key);
        batch = {
          geometry,
          maps,
          settings,
          index: groups.length,
          count: 0,
          params: prior?.params,
          group: prior?.group,
        };
        geometry.groups.set(key, batch);
        groups.push(batch);
      }
      batch.count++;
      slots.push(batch);
    }
    check(bytes + Math.max(0, pendingBytes - 20 * groups.length));
    let start = 0;
    for (const batch of groups) {
      batch.start = start;
      start += batch.count;
    }
    // A failed refresh must never permit a stale scene cache hit.
    previous = null;
    frameReady = false;
    resize(count, groups.length);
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
    }
    // Copy sources after validating all transforms. Invalid or
    // cross-origin sources may throw synchronously.
    try {
      for (const entry of sources.values())
        if (!entry.texture) uploadImage(entry);
    } catch (error) {
      for (const [source, entry] of sources)
        if (!images.has(source)) entry.texture?.destroy();
      throw error;
    }
    for (const [source, entry] of images)
      if (!sources.has(source)) entry.texture.destroy();
    images = sources;
    for (const [mesh, geometry] of meshes) {
      const current = next.get(mesh);
      for (const [key, batch] of geometry.groups)
        if (!current?.groups.has(key)) batch.params?.destroy();
      if (!current) destroy(geometry);
    }
    for (const batch of groups) {
      storage.commands[5 * batch.index] = batch.geometry.mesh.indices.length;
      if (batch.maps && !batch.group) bindMaps(batch);
    }
    for (const [mesh, batch] of next) {
      const { positions, normals, indices } = mesh;
      if (batch.mapped) {
        if (!batch.uv) {
          batch.uv = buffer(mesh.uvs.byteLength, U.VERTEX);
          write(batch.uv, mesh.uvs);
          // A zero-initialized tangent selects the derivative fallback.
          batch.tangent = buffer(mesh.uvs.length * 8, U.VERTEX);
          if (mesh.tangents) write(batch.tangent, mesh.tangents);
        } else if (batch.changed && mesh.tangents)
          write(batch.tangent, mesh.tangents);
      } else if (batch.uv) {
        batch.uv.destroy();
        batch.tangent.destroy();
        batch.uv = batch.tangent = null;
      }
      if (!batch.position) {
        batch.position = buffer(positions.byteLength, U.VERTEX);
        if (normals) batch.normal = buffer(normals.byteLength, U.VERTEX);
        batch.indexBuffer = buffer(batch.indexSize, U.INDEX);
        if (batch.indexSize === indices.byteLength)
          write(batch.indexBuffer, indices);
        else {
          const padded = new Uint16Array(indices.length + 1);
          padded.set(indices);
          write(batch.indexBuffer, padded);
        }
      }
      if (batch.changed) {
        write(batch.position, positions);
        if (normals) write(batch.normal, normals);
      }
    }
    meshes = next;
    batches = groups;
    return bytes - base;
  }
  let resident = 0;
  function draw(scene, camera = {}) {
    ready();
    const { width, height } = canvas;
    if (
      ![width, height].every(
        (x) =>
          Number.isInteger(x) && x > 0 && x <= limits.maxTextureDimension2D,
      )
    )
      throw RangeError("Invalid canvas dimensions");
    const base = width * height * 4 + frame.byteLength;
    check(base);
    const { m, eye } = view(camera, width / height);
    const items = scene.update();
    uploaded = scattered = 0;
    let refresh = previous !== scene || revision !== scene.revision;
    if (!refresh)
      for (const [mesh, batch] of meshes)
        if (mesh.revision !== batch.version) {
          refresh = true;
          break;
        }
    if (refresh) {
      try {
        resident = prepare(items, base);
      } catch (error) {
        if (storage) storage.records.fill(undefined);
        previous = null;
        frameReady = false;
        throw error;
      }
      previous = scene;
      revision = scene.revision;
    } else
      check(base + resident + Math.max(0, pendingBytes - 20 * batches.length));
    if (depth?.width !== width || depth.height !== height) {
      depth?.destroy();
      depth = device.createTexture({
        size: [width, height],
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
    }
    frame.set(m);
    frame.set(eye, 16);
    new Uint32Array(frame.buffer)[19] = items.length;
    write(uniform, frame);
    const encoder = device.createCommandEncoder();
    if (storage) {
      write(storage.args, storage.commands);
      if (scattered) {
        const update = encoder.beginComputePass();
        update.setPipeline(patch);
        update.setBindGroup(0, storage.patchGroup);
        update.dispatchWorkgroups(Math.ceil(scattered / 64));
        update.end();
      }
      const pass = encoder.beginComputePass();
      pass.setPipeline(filter);
      pass.setBindGroup(0, storage.computeGroup);
      pass.dispatchWorkgroups(Math.ceil(items.length / 64));
      pass.end();
    }
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: "clear",
          clearValue,
          storeOp: "store",
        },
      ],
      depthStencilAttachment: {
        view: depth.createView(),
        depthLoadOp: "clear",
        depthClearValue: 1,
        depthStoreOp: "discard",
      },
    });
    if (storage) {
      let active;
      for (const batch of batches) {
        const geometry = batch.geometry,
          mesh = geometry.mesh;
        const selected = batch.group ? textured : pipeline;
        if (active !== selected) {
          pass.setPipeline(selected);
          pass.setBindGroup(
            0,
            batch.group ? storage.texturedGroup : storage.renderGroup,
          );
          active = selected;
        }
        if (batch.group) {
          pass.setBindGroup(1, batch.group);
          pass.setVertexBuffer(3, geometry.uv);
          pass.setVertexBuffer(4, geometry.tangent);
        }
        pass.setVertexBuffer(0, geometry.position);
        pass.setVertexBuffer(1, geometry.normal ?? geometry.position);
        pass.setVertexBuffer(2, storage.ids, batch.start * 4, batch.count * 4);
        pass.setIndexBuffer(
          geometry.indexBuffer,
          mesh.indices instanceof Uint16Array ? "uint16" : "uint32",
        );
        pass.drawIndexedIndirect(storage.args, batch.index * 20);
      }
    }
    pass.end();
    queue.submit([encoder.finish()]);
    frameReady = true;
    return {
      instances: items.length,
      batches: batches.length,
      meshes: meshes.size,
      textures: images.size,
      uploadedBytes: uploaded,
    };
  }
  async function visibleCount() {
    ready();
    if (pendingBytes) throw Error("Visibility readback already pending");
    if (!frameReady) throw Error("Draw a frame before reading visibility");
    if (!storage) return 0;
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
    visibleCount,
    whenLost,
    get lost() {
      return lost;
    },
    dispose() {
      if (dead) return;
      dead = true;
      previous = null;
      batches = [];
      meshes.clear();
      images.clear();
      storage = null;
      context.unconfigure();
      device.destroy();
    },
  };
}
