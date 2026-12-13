import { motionIdentity, syncMotion } from "./motion-history.js";
import { reflectionCache } from "./reflection-cache.js";
import { radianceGLSL } from "./radiance.js";

import {
  prepareReflection,
  reflectCamera,
  reflectionSize,
  reflectionGLSL,
} from "./reflection.js";
import { postProcess, hdrSettings } from "./post.js";
import { gpuPose } from "./scene.js";
import { lightGLSL, prepareLights } from "./lights.js";
import { environmentGLSL, bindEnvironment } from "./environment.js";
import {
  prepareAtmosphere,
  checkVolume,
  atmosphereGLSL,
  volumeGLSL,
} from "./illumination.js";

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 model;
layout(location=7) in vec4 tangent;
layout(location=8) in vec4 joint;
layout(location=9) in vec4 weight;
uniform bool skinned;
uniform highp sampler2D bones;
uniform mat4 camera;
out vec4 T;
#ifdef TEMPORAL
layout(location=10) in mat4 priorModel;
uniform mat4 priorCamera;
uniform highp sampler2D priorBones;
uniform bool movingBones;
out vec4 priorClip;
#endif
mat4 pose(highp sampler2D atlas,int j) {
  return mat4(texelFetch(atlas,ivec2(0,j),0), texelFetch(atlas,ivec2(1,j),0),
              texelFetch(atlas,ivec2(2,j),0), texelFetch(atlas,ivec2(3,j),0));
}
out vec3 P,N;
out vec2 UV;
void main(){
  vec3 p=position,n=normal,t=tangent.xyz;
  float hand=tangent.w;
  if(skinned){
    mat4 m=mat4(0.);
    for(int i=0;i<4;i++) if(weight[i]>0.) m+=weight[i]*pose(bones,int(joint[i]));
    p=(m*vec4(p,1.)).xyz;
    mat3 b=mat3(m);
    mat3 cof=mat3(cross(b[1],b[2]),cross(b[2],b[0]),cross(b[0],b[1]));
    float s=determinant(b)<0.?-1.:1.;
    vec3 bent=cof*n;
    if(dot(bent,bent)>0.)n=s*normalize(bent);
    vec3 axis=b*t;
    if(dot(axis,axis)>0.)t=normalize(axis);
    hand*=s;
  }
  vec4 world=model*vec4(p,1.);
  gl_Position=camera*world;
  #ifdef TEMPORAL
  vec3 last=p;
  if(movingBones){
    mat4 old=mat4(0.);
    for(int i=0;i<4;i++) if(weight[i]>0.) old+=weight[i]*pose(priorBones,int(joint[i]));
    last=(old*vec4(position,1.)).xyz;
  }
  priorClip=priorCamera*priorModel*vec4(last,1.);
  #endif
  P=world.xyz;
  // Inverse transpose also handles shear from nested nonuniform TRS.
  N=transpose(inverse(mat3(model)))*n;
  T=vec4(mat3(model)*t,hand*(determinant(mat3(model))<0.?-1.:1.));
  UV=uv;
}`;

// Texture unit order also assigns the low five bits of the shader mask.
const maps = [
  ["baseColorTexture", "baseMap", true],
  ["metallicRoughnessTexture", "mrMap", false],
  ["normalTexture", "normalMap", false],
  ["occlusionTexture", "aoMap", false],
  ["emissiveTexture", "emissiveMap", true],
];

const displayGLSL = `
vec3 displayColor(vec3 c){
  // ACES fit, then the piecewise sRGB output transfer.
  c=clamp(c,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}`;

// With no alpha test or shader discard, hardware can reject hidden
// fragments before shading. Rigid solids need only positions and transforms.
const solidVertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=3) in mat4 model;
uniform mat4 camera;
void main(){
  vec4 world=model*vec4(position,1.);
  gl_Position=camera*world;
}`;
const solidFragment = `#version 300 es
precision highp float;
uniform vec3 emission;
layout(location=0) out vec4 pixel;
${displayGLSL}
void main(){pixel=vec4(displayColor(emission),1.);}`;

const fragment = `#version 300 es
precision highp float;
in vec3 P,N;
in vec4 T;
uniform bool authoredTangent;
uniform int mode;
uniform float opacity,cutoff;
in vec2 UV;
uniform vec3 eye,sun,baseColor,emission;
uniform float ambient,rough,metal,sunIntensity;
uniform bool flatNormal;
uniform int mapMask;
uniform float normalScale,occlusionStrength;
uniform highp sampler2D baseMap,mrMap,normalMap,aoMap,emissiveMap;
// Recover the UV basis from the deformed surface. Keep both signs for
// mirrored islands, negative object scales and top-left image coordinates.
vec3 mappedNormal(vec3 n){
  vec3 m=texture(normalMap,UV).xyz*2.-1.;
  m.xy*=normalScale;
  float side=gl_FrontFacing?1.:-1.;
  if(authoredTangent) {
    vec3 axis=T.xyz-n*dot(n,T.xyz);
    if(dot(axis,axis)<1e-20 || dot(m,m)<1e-12)return n;
    axis=normalize(axis);
    return normalize(side*axis*m.x + cross(n,axis)*sign(T.w)*m.y + n*m.z);
  }
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec2 a=dFdx(UV),b=dFdy(UV);
  float det=a.x*b.y-b.x*a.y;
  if(abs(det)<=1e-6*length(a)*length(b) || dot(m,m)<1e-12)return n;
  vec3 t=(dx*b.y-dy*a.y)*sign(det);
  vec3 v=(dy*a.x-dx*b.x)*sign(det);
  t-=n*dot(t,n);
  if(dot(t,t)<1e-30)return n;
  t=normalize(t);
  vec3 bitangent=cross(n,t);
  float handedness=sign(dot(bitangent,v));
  if(handedness==0.)return n;
  return normalize(side*(t*m.x+bitangent*handedness*m.y)+n*m.z);
}
#ifdef SHADOW
uniform highp sampler2DShadow depthMap;
uniform mat4 lightVP;
float visibility(vec3 n){
  vec3 q=(lightVP*vec4(P,1.)).xyz*.5+.5;
  float slope=1.-clamp(dot(n,sun),0.,1.);
  q.z-=.00018+.0011*slope;
  vec2 h=.55/vec2(textureSize(depthMap,0));
  return .25*(texture(depthMap,q+vec3(h,0.))+texture(depthMap,q-vec3(h,0.))
             +texture(depthMap,q+vec3(h.x,-h.y,0.))+texture(depthMap,q+vec3(-h.x,h.y,0.)));
}
#endif
layout(location=0) out vec4 pixel;
#ifdef TEMPORAL
layout(location=1) out vec4 velocity;
in vec4 priorClip;
uniform vec2 pixelSize,jitterOffset;
uniform bool deforming;
#endif
${displayGLSL}
${radianceGLSL}
#ifdef LIGHTS
${lightGLSL}
#endif
#ifdef ENVIRONMENT
${environmentGLSL}
#endif
#ifdef IRRADIANCE
${volumeGLSL}
#endif
#ifdef ATMOSPHERE
${atmosphereGLSL}
#endif
#ifdef REFLECTION
${reflectionGLSL}
#endif
void main(){
  vec3 n=flatNormal?normalize(cross(dFdx(P),dFdy(P))):normalize(N);
  #ifdef REFLECTION
  // Reflection reverses screen-space orientation, including derivative normals.
  if(mirrorPass && flatNormal)n=-n;
  #endif
  if(!flatNormal && !gl_FrontFacing)n=-n;
  vec3 v=normalize(eye-P);
  vec3 color=baseColor;
  float metallic=metal,roughness=rough,ao=1.;
  vec3 emissive=emission;
  float alpha=opacity;
  #ifndef SIMPLE_SURFACE
  if((mapMask&1)!=0){
    vec4 albedo=texture(baseMap,UV);
    color*=albedo.rgb;
    alpha*=albedo.a;
  }
  if((mapMask&2)!=0){
    vec2 mr=texture(mrMap,UV).bg;
    metallic*=mr.x;
    roughness*=mr.y;
  }
  if((mapMask&4)!=0)n=mappedNormal(n);
  if((mapMask&8)!=0)ao=mix(1.,texture(aoMap,UV).r,occlusionStrength);
  if((mapMask&16)!=0)emissive*=texture(emissiveMap,UV).rgb;
  #endif
  #ifdef EMISSION_ONLY
  vec3 c=emissive;
  #else
  float light=1.;
  #ifdef SHADOW
  light=visibility(n);
  #endif
  vec3 direct=agDirect(color,metallic,roughness,n,v,sun)*vec3(3.9,3.75,3.55)*light*sunIntensity;
  #ifdef LIGHTS
  direct+=agLights(P,n,v,color,metallic,roughness);
  #endif
  #ifdef ENVIRONMENT
  vec3 c=emissive+direct+ambient*ao*agEnvironment(n,v,color,metallic,roughness);
  #else
  // Analytic sky and ground approximation for surfaces outside direct light.
  vec3 sky=mix(vec3(.32,.28,.26),vec3(.89,.95,1.),.5+.5*n.y);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),5.);
  vec3 f=mix(vec3(.04),color,metallic);
  vec3 spec=mix(f,vec3(1.),edge)*(1.-.53*roughness)*(.81+.48*reflect(-v,n).y);
  vec3 c=emissive+direct+ambient*ao*(sky*color*(1.-metallic)+spec);
  #endif
  #endif
  #ifndef SIMPLE_SURFACE
  if((mode==1 && alpha<cutoff) || (mode==2 && alpha<=0.))discard;
  #endif
  #ifdef IRRADIANCE
  c+=ao*color*(1.-metallic)*agBounce(P,n);
  #endif
  #ifdef REFLECTION
  if(mirrorPass){
    // Bias the clip plane to keep shallow receiver ripples out of the capture.
    if(P.y<=mirrorSettings.x+mirrorDetails.y)discard;
  }else if(mode!=2){
    c=agMirror(c,P,n,v,roughness);
  }
  #endif
  #ifdef ATMOSPHERE
  vec3 fogEye=eye;
  #ifdef REFLECTION
  // The main view integrates the eye-to-plane segment. Start the return ray
  // at its intersection with the water to avoid integrating that segment twice.
  if(mirrorPass)fogEye=mix(eye,P,clamp((mirrorSettings.x-eye.y)/max(.0001,P.y-eye.y),0.,1.));
  #endif
  c=agScatter(c,P,fogEye,sun,sunIntensity);
  #endif
  #ifdef TEMPORAL
  if(mode==2 || priorClip.w<=0. || deforming) {
    velocity=vec4(0.,0.,-1.,mode==2?1.:min(1./gl_FragCoord.w,65504.));
  } else {
    vec2 delta=gl_FragCoord.xy*pixelSize-jitterOffset-(priorClip.xy/priorClip.w*.5+.5);
    velocity=vec4(clamp(delta,-2.,2.),min(priorClip.w,65504.),min(1./gl_FragCoord.w,65504.));
  }
  #endif
  #ifdef HDR
  pixel=vec4(clamp(c,0.,16384.),mode==2?alpha:1.);
  #else
  pixel=vec4(displayColor(c),mode==2?alpha:1.);
  #endif
}`;

const depthFragment = `#version 300 es
precision highp float;
in vec2 UV;
uniform highp sampler2D baseMap;
uniform bool textured;
uniform float opacity,cutoff;
void main(){
  if(cutoff>0. && opacity*(textured ? texture(baseMap,UV).a : 1.)<cutoff)discard;
}`;

function finite(x, label) {
  if (!Number.isFinite(x) || !Number.isFinite(Math.fround(x)))
    throw RangeError(label + " must be finite");
  return x;
}
function triple(v, label, positive = false) {
  if (!v || v.length !== 3 || (!Array.isArray(v) && !ArrayBuffer.isView(v)))
    throw TypeError(label + " must be a 3-vector");
  const result = [v[0], v[1], v[2]];
  for (const x of result)
    if (finite(x, label) < 0 && positive)
      throw RangeError(label + " must be non-negative");
  return result;
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function unit(v, label) {
  const size = Math.hypot(...v);
  if (!size) throw RangeError(label + " must have a nonzero direction");
  return v.map((x) => x / size);
}
// Shared with project validation, outside the public native barrel.
export function view(
  {
    eye = [0, 2, 6],
    target = [0, 0, 0],
    up = [0, 1, 0],
    fov = Math.PI / 3,
    near = 0.05,
    far = 1000,
  },
  aspect = 1,
) {
  eye = triple(eye, "eye");
  target = triple(target, "target");
  const z = unit(
    eye.map((x, i) => x - target[i]),
    "eye - target",
  );
  const x = unit(cross(triple(up, "up"), z), "up cross direction");
  const y = cross(z, x);
  if (!(
    finite(fov, "fov") > 0 &&
    fov < Math.PI &&
    finite(near, "near") > 0 &&
    finite(far, "far") > near
  ))
    throw RangeError("Expected 0 < fov < pi, 0 < near < far");
  const sy = 1 / Math.tan(fov * 0.5),
    sx = sy / aspect,
    sz = (near + far) / (near - far);
  const m = new Float32Array(16);
  for (let j = 0; j < 3; j++) {
    m[4 * j] = sx * x[j];
    m[4 * j + 1] = sy * y[j];
    m[4 * j + 2] = sz * z[j];
    m[4 * j + 3] = -z[j];
  }
  m[12] = -sx * dot(x, eye);
  m[13] = -sy * dot(y, eye);
  m[14] = -sz * dot(z, eye) + (2 * near * far) / (near - far);
  m[15] = dot(z, eye);
  if (!m.every(Number.isFinite) || Math.fround(near) === 0)
    throw RangeError("Camera matrix overflow");
  return { eye, m };
}

function planes(m) {
  const result = [];
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) {
      const a = m[3] + s * m[i],
        b = m[7] + s * m[i + 4],
        c = m[11] + s * m[i + 8];
      result.push([
        a,
        b,
        c,
        m[15] + s * m[i + 12],
        Math.abs(a),
        Math.abs(b),
        Math.abs(c),
      ]);
    }
  return result;
}
function visible(bounds, frustum, threshold = 0) {
  for (let j = 0; j < frustum.length; j++) {
    const p = frustum[j];
    if (
      p[0] * bounds[0] +
        p[1] * bounds[1] +
        p[2] * bounds[2] +
        p[3] +
        p[4] * bounds[3] +
        p[5] * bounds[4] +
        p[6] * bounds[5] <
      threshold
    )
      return false;
  }
  return true;
}

// Reject a plane once for the entire batch if even its least favorable
// center is inside. The omitted half-extents in visible() are nonnegative.
// Build only after a stable frame to avoid scans on changing scenes.
function batchPlanes(g, frustum) {
  if (!g.centers) {
    const c = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const { box } of g.items)
      for (let i = 0; i < 3; i++) {
        c[i] = Math.min(c[i], box[i]);
        c[i + 3] = Math.max(c[i + 3], box[i]);
      }
    g.centers = c;
  }
  const c = g.centers;
  return frustum.filter(
    (p) =>
      p[0] * c[p[0] >= 0 ? 0 : 3] +
        p[1] * c[p[1] >= 0 ? 1 : 4] +
        p[2] * c[p[2] >= 0 ? 2 : 5] +
        p[3] <
      0,
  );
}

function meshBounds({
  positions: p,
  normals: n,
  uvs: u,
  indices: i,
  revision,
}) {
  if (revision !== undefined) checkRevision(revision);
  const vertices = p?.length / 3;
  if (
    !(p instanceof Float32Array) ||
    !Number.isInteger(vertices) ||
    !vertices ||
    !(i instanceof Uint16Array || i instanceof Uint32Array) ||
    !i.length ||
    i.length % 3
  )
    throw TypeError("Expected indexed triangle geometry");
  if (
    u !== undefined &&
    (!(u instanceof Float32Array) ||
      u.length !== 2 * vertices ||
      !u.every(Number.isFinite))
  )
    throw TypeError("Invalid UVs");
  for (const index of i)
    if (index >= vertices) throw RangeError("Index outside geometry");
  return positionBounds(p, n, new Float64Array(6));
}
function checkRevision(revision) {
  if (!Number.isSafeInteger(revision) || revision < 0)
    throw RangeError("Invalid geometry revision");
}
function positionBounds(p, n, out) {
  if (
    n !== undefined &&
    (!(n instanceof Float32Array) || n.length !== p.length)
  )
    throw TypeError("Invalid normals");

  // Avoid a callback per component in the per-pose validation pass.
  if (n)
    for (let k = 0; k < n.length; k += 3)
      if (!Number.isFinite(n[k] + n[k + 1] + n[k + 2]))
        throw TypeError("Invalid normals");
  for (let j = 0; j < 3; j++) {
    let lo = Infinity,
      hi = -Infinity;
    for (let k = j; k < p.length; k += 3) {
      lo = Math.min(lo, p[k]);
      hi = Math.max(hi, p[k]);
    }
    out[j] = finite((hi + lo) / 2, "Mesh center");
    out[j + 3] = finite((hi - lo) / 2, "Mesh extent");
  }
  return out;
}
export function projectBox(out, m, b) {
  for (let j = 0; j < 3; j++) {
    out[j] = finite(
      m[j] * b[0] + m[j + 4] * b[1] + m[j + 8] * b[2] + m[j + 12],
      "World center",
    );
    out[j + 3] = finite(
      Math.abs(m[j]) * b[3] +
        Math.abs(m[j + 4]) * b[4] +
        Math.abs(m[j + 8]) * b[5],
      "World extent",
    );
  }
}
function mirrored(m) {
  const d =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (!finite(d, "World determinant") || Math.fround(d) === 0)
    throw RangeError("Singular world transform");
  return d < 0;
}

// Fit the orthographic shadow pass to all scene-visible casters, including
// those just outside the camera. This keeps shadows stable during camera pans.
export function lightMatrix(sun, groups) {
  const x = unit(
    cross(Math.abs(sun[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], sun),
    "sun basis",
  );
  const axes = [x, cross(sun, x), sun];
  const result = new Float32Array(16);
  for (let j = 0; j < 3; j++) {
    const a = axes[j];
    let lo = Infinity,
      hi = -Infinity;
    for (const g of groups)
      for (const { box: b } of g.items) {
        const r =
            Math.abs(a[0]) * b[3] +
            Math.abs(a[1]) * b[4] +
            Math.abs(a[2]) * b[5],
          c = dot(a, b);
        lo = Math.min(lo, c - r);
        hi = Math.max(hi, c + r);
      }
    const scale = ((j === 2 ? -1 : 1) * 1.96) / Math.max(0.001, hi - lo);
    for (let i = 0; i < 3; i++) result[4 * i + j] = scale * a[i];
    result[12 + j] = -0.5 * (lo + hi) * scale;
  }
  result[15] = 1;
  return result;
}

// Bind allocations to the lifetime of their owning mesh, batch or pass.
function scope(gl) {
  const cleanup = [];
  return {
    make(type) {
      const handle = gl["create" + type]();
      if (!handle) throw Error("Unable to allocate WebGL " + type);
      cleanup.push(() => gl["delete" + type](handle));
      return handle;
    },
    free() {
      while (cleanup.length) cleanup.pop()();
    },
  };
}
function program(gl, owner, source, vertexSource = vertex) {
  const id = owner.make("Program");
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, source],
  ]) {
    const shader = gl.createShader(type);
    if (!shader) throw Error("Unable to allocate shader");
    try {
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error("Stage shader: " + gl.getShaderInfoLog(shader));
      gl.attachShader(id, shader);
    } finally {
      gl.deleteShader(shader);
    }
  }
  gl.linkProgram(id);
  if (!gl.getProgramParameter(id, gl.LINK_STATUS))
    throw Error("Stage link: " + gl.getProgramInfoLog(id));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(id, i);
    u[name] = gl.getUniformLocation(id, name);
  }
  return { id, u };
}
function shadowPass(gl, owner, shadowSize) {
  if (shadowSize > gl.getParameter(gl.MAX_TEXTURE_SIZE))
    throw RangeError("shadowSize exceeds WebGL texture limit");
  const pass = program(gl, owner, depthFragment);
  const texture = owner.make("Texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(
    gl.TEXTURE_2D,
    1,
    gl.DEPTH_COMPONENT24,
    shadowSize,
    shadowSize,
  );
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  const target = owner.make("Framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error("Shadow framebuffer incomplete");
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return { ...pass, texture, target };
}
// Keep the reflection target independent of post-processing history and budget.
// Unit 12 holds the irradiance volume.
const mirrorUnit = 13;
function mirrorTarget(gl, buffers, width, height) {
  const limit = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  );
  if (Math.max(width, height) > limit)
    throw RangeError("Reflection exceeds WebGL target size");
  const texture = buffers.make("Texture"),
    depth = buffers.make("Renderbuffer"),
    fbo = buffers.make("Framebuffer");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
  for (const param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.LINEAR);
  for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
  gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depth,
  );
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error("Incomplete reflection framebuffer");
  return { texture, fbo, width, height };
}
// Scene revisions cover material replacement. WebGL also reads uniforms
// directly from each material on every draw, including mutable RGB arrays.
function mirrorMaterialsChanged(groups) {
  let changed = false;
  let values, index;
  function check(value) {
    if (values[index] !== value) {
      values[index] = value;
      changed = true;
    }
    index++;
  }
  for (const g of groups) {
    if (!g.mirrorCount) continue;
    values = g.mirrorMaterial ??= [];
    index = 0;
    const m = g.material;
    for (let i = 0; i < 3; i++) {
      check(m.color?.[i]);
      check(m.emissive?.[i]);
    }
    check(m.metallic);
    check(m.roughness);
    check(m.normalScale);
    check(m.occlusionStrength);
    check(m.opacity);
    check(m.alphaMode);
    check(m.alphaCutoff);
    check(m.doubleSided);
  }
  return changed;
}
// Position-only shaders can share vertices across UV and normal seams.
// Keep the original order, winding and index width, and only process small
// static meshes repeated enough to amortize an extra index stream.
function positionIndex(gl, geometry, stats) {
  const { positions, indices } = geometry.mesh;
  if (
    geometry.revision !== undefined ||
    positions.length > 3 * 4096 ||
    indices.length > 32768
  )
    return geometry.index;
  const ids = new Map();
  const remap = new Uint32Array(positions.length / 3);
  for (let i = 0; i < remap.length; i++) {
    const j = i * 3;
    const key = positions[j] + "," + positions[j + 1] + "," + positions[j + 2];
    if (!ids.has(key)) ids.set(key, i);
    remap[i] = ids.get(key);
  }
  if (ids.size > remap.length * 0.8) return geometry.index;
  const Index = geometry.type === gl.UNSIGNED_SHORT ? Uint16Array : Uint32Array;
  const compact = new Index(indices.length);
  for (let i = 0; i < indices.length; i++) compact[i] = remap[indices[i]];
  const buffer = geometry.owner.make("Buffer");
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, compact, gl.STATIC_DRAW);
  stats.uploadedBytes += compact.byteLength;
  return buffer;
}

function uploadMesh(gl, m, stats) {
  const { positions, normals, uvs } = m.mesh;
  let { indices } = m.mesh;
  // WebGL 2 reserves the all-ones index for primitive restart.
  if (indices instanceof Uint16Array && indices.includes(65535))
    indices = new Uint32Array(indices);
  function upload(array, dynamic = false) {
    if (!array) return null;
    const buffer = m.owner.make("Buffer");
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      array,
      dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW,
    );
    stats.uploadedBytes += array.byteLength;
    return buffer;
  }
  const dynamic = !m.skin && m.revision !== undefined;
  m.attributes = [
    upload(positions, dynamic),
    upload(normals, dynamic),
    upload(uvs),
    upload(m.mesh.tangents, dynamic),
    upload(m.skin?.indices),
    upload(m.skin && new Float32Array(m.skin.weights)),
  ];
  if (m.skin) {
    m.bones = m.owner.make("Texture");
    gl.activeTexture(gl.TEXTURE0 + 6);
    gl.bindTexture(gl.TEXTURE_2D, m.bones);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, m.skin.joints.length);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    if (m.temporal) {
      m.priorBones = m.owner.make("Texture");
      gl.bindTexture(gl.TEXTURE_2D, m.priorBones);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, m.skin.joints.length);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    m.lastPose = new Float32Array(m.skin.gpuPalette.length);
    m.lastPose.fill(NaN);
  } else m.uploaded = m.revision;
  m.index = m.owner.make("Buffer");
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  stats.uploadedBytes += indices.byteLength;
  m.type = indices instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
}
// CPU bounds can advance while a mesh is culled. Defer the GPU update until
// a pass actually consumes it, then share the upload across all its batches.
function refreshMesh(gl, m, stats) {
  if (m.skin) {
    const pose = m.skin.gpuPalette,
      last = m.lastPose;
    // Restrict writes to the rows containing changed joints. Both passes
    // read this palette and neither needs a deformed CPU vertex stream.
    let lo = 0,
      hi = pose.length;
    while (lo < hi && pose[lo] === last[lo]) lo++;
    while (hi > lo && pose[hi - 1] === last[hi - 1]) hi--;
    if (lo < hi) {
      const first = lo >> 4,
        rows = Math.ceil(hi / 16) - first;
      gl.activeTexture(gl.TEXTURE0 + 6);
      gl.bindTexture(gl.TEXTURE_2D, m.bones);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        first,
        4,
        rows,
        gl.RGBA,
        gl.FLOAT,
        pose,
        first * 16,
      );
      stats.paletteBytes += rows * 64;
      stats.uploadedBytes += rows * 64;
      if (m.temporal && m.uploaded !== undefined) {
        gl.activeTexture(gl.TEXTURE0 + 11);
        gl.bindTexture(gl.TEXTURE_2D, m.priorBones);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          4,
          last.length / 16,
          gl.RGBA,
          gl.FLOAT,
          last,
        );
        stats.paletteBytes += last.byteLength;
        stats.uploadedBytes += last.byteLength;
        m.movingBones = true;
      }
      last.set(pose);
    }
    m.uploaded = m.revision;
    return;
  }
  const { positions, normals, tangents } = m.mesh;
  for (const [i, data] of [
    [0, positions],
    [1, normals],
    [3, tangents],
  ]) {
    if (!data) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.attributes[i]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    stats.uploadedBytes += data.byteLength;
  }
  m.uploaded = m.revision;
}
function setupGroup(gl, g, stats) {
  const m = g.geometry;
  g.vao = g.owner.make("VertexArray");
  gl.bindVertexArray(g.vao);
  if (!m.index) uploadMesh(gl, m, stats);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index);
  g.index = m.index;
  m.attributes.forEach((handle, i) => {
    if (!handle) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, handle);
    const location = i < 3 ? i : i + 4;
    const type =
      i === 4
        ? m.skin.indices instanceof Uint8Array
          ? gl.UNSIGNED_BYTE
          : gl.UNSIGNED_SHORT
        : gl.FLOAT;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(
      location,
      i < 2 ? 3 : i === 2 ? 2 : 4,
      type,
      false,
      0,
      0,
    );
  });
  if (m.temporal && !g.blend) {
    g.motion = g.owner.make("Buffer");
    gl.bindBuffer(gl.ARRAY_BUFFER, g.motion);
    gl.bufferData(gl.ARRAY_BUFFER, 64, gl.DYNAMIC_DRAW);
    g.motionRefs = [];
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(10 + i);
      gl.vertexAttribPointer(10 + i, 4, gl.FLOAT, false, 64, 16 * i);
      gl.vertexAttribDivisor(10 + i, 1);
    }
  }
  g.offset = 0;
  g.buffer = g.owner.make("Buffer");
  gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(3 + i);
    gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, 16 * i);
    gl.vertexAttribDivisor(3 + i, 1);
  }
  gl.bindVertexArray(null);
}
// Swap mismatched slots from opposite ends. A pan that loses one instance
// need not shift the entire stream. Return the boundary between the subsets.
function partition(order, front, back, test, match = true) {
  while (front < back) {
    if (test(order[front].box) === match) {
      front++;
      continue;
    }
    do {
      back--;
    } while (front < back && test(order[back].box) !== match);
    if (front === back) break;
    const tmp = order[front];
    order[front++] = order[back];
    order[back] = tmp;
  }
  return front;
}

// Both renderers supply the reflected VP before WebGPU depth remapping.
export function reflectionTest(matrix, reflection) {
  const frustum = planes(matrix);
  // Leave slack below the shader clip plane for floating-point error.
  const height = Math.fround(reflection.height);
  const bias = Math.fround(reflection.clipBias);
  const floor = height + bias - Math.min(0.005, bias * 0.5);
  // Bound clip-coordinate roundoff even when large world and camera
  // translations cancel. Use one conservative margin for all six planes.
  const scale = (i) =>
    1e-6 *
    Math.max(
      Math.abs(matrix[i]),
      Math.abs(matrix[i + 1]),
      Math.abs(matrix[i + 2]),
      Math.abs(matrix[i + 3]),
    );
  const x = scale(0),
    y = scale(4),
    z = scale(8),
    w = scale(12);
  return (box) => {
    const maxY = Math.abs(box[1]) + box[4];
    if (box[1] + box[4] < floor - 1e-6 * Math.max(1, maxY)) return false;
    const padding =
      w +
      x * (Math.abs(box[0]) + box[3]) +
      y * maxY +
      z * (Math.abs(box[2]) + box[5]);
    return visible(box, frustum, -padding);
  };
}

function syncGroup(gl, g, inView, inMirror, shadows, stats) {
  if (g.order.length !== g.items.length) g.order = g.items.slice();
  const order = g.order;
  g.visible = inView ? partition(order, 0, order.length, inView) : order.length;
  let count = g.visible;
  if (inMirror && !g.blend) {
    // Lay out [main only, both, mirror only, neither]. Each pass draws a
    // single contiguous range. Motion history still follows the main prefix.
    // Keep GPU-skinned draws conservative even for extreme palette poses.
    const skin = g.geometry.skin;
    g.mirrorOffset = skin ? 0 : partition(order, 0, g.visible, inMirror, false);
    count = skin
      ? order.length
      : partition(order, g.visible, order.length, inMirror);
    g.mirrorCount = count - g.mirrorOffset;
  }
  if (shadows && !g.blend) count = order.length;
  let capacity = g.data.length / 16;
  const oversized = capacity > Math.max(32, 4 * g.items.length);
  if (!count) {
    if (oversized) {
      g.owner.free();
      g.vao = g.buffer = null;
      g.motion = g.motionData = g.motionRefs = null;
      g.data = new Float32Array(0);
      g.previous.length = 0;
    }
    g.previous.length = Math.min(g.previous.length, g.items.length);
    return;
  }
  if (!g.vao) setupGroup(gl, g, stats);
  if (g.geometry.uploaded !== g.geometry.revision)
    refreshMesh(gl, g.geometry, stats);
  let bound = false;
  if (capacity < count || oversized) {
    capacity = 2 ** Math.ceil(Math.log2(count));
    g.data = new Float32Array(capacity * 16);
    g.previous.length = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
    bound = true;
    gl.bufferData(gl.ARRAY_BUFFER, g.data.byteLength, gl.DYNAMIC_DRAW);
  }
  // Coalesce neighbouring edits into one partial upload. An unchanged camera
  // or unchanged set of visible objects incurs no instance traffic.
  let first = -1,
    last = -1;
  function flush() {
    if (!bound) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
      bound = true;
    }
    const n = last - first + 1;
    gl.bufferSubData(gl.ARRAY_BUFFER, 64 * first, g.data, 16 * first, 16 * n);
    stats.uploadedBytes += 64 * n;
  }
  for (let i = 0; i < count; i++) {
    if (g.previous[i] === g.order[i].matrix) continue;
    if (first >= 0 && i - last > 8) {
      flush();
      first = -1;
    }
    if (first < 0) first = i;
    last = i;
    g.previous[i] = g.order[i].matrix;
    g.data.set(g.order[i].matrix, 16 * i);
  }
  if (first >= 0) flush();
  g.previous.length = Math.min(g.previous.length, g.items.length);
}
function image(gl, owner, source, srgb, stats) {
  const width = source.naturalWidth ?? source.videoWidth ?? source.width;
  const height = source.naturalHeight ?? source.videoHeight ?? source.height;
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0 ||
    width > max ||
    height > max
  )
    throw RangeError("Invalid material texture dimensions");
  const tex = owner.make("Texture");
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    source,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  stats.uploadedBytes += width * height * 4;
  return tex;
}
// Units 0–11 are reserved for materials, shadows, skinning, IBL and post.
function bindVolume(gl, owner, main, volume) {
  const target = gl.TEXTURE_3D;
  const limit = gl.getParameter(gl.MAX_3D_TEXTURE_SIZE);
  if (volume.size.some((n) => n > limit))
    throw RangeError("Irradiance volume exceeds WebGL 3D texture limit");
  gl.activeTexture(gl.TEXTURE0 + 12);
  gl.bindTexture(target, owner.make("Texture"));
  gl.texStorage3D(target, 1, gl.RGBA8, ...volume.size);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
  gl.uniform1i(main.u.agField, 12);
  const grid = gl.getUniformLocation(main.id, "agGrid[0]");
  let revision;
  return (stats) => {
    if (volume.revision === revision) return;
    gl.activeTexture(gl.TEXTURE0 + 12);
    gl.texSubImage3D(
      target,
      0,
      0,
      0,
      0,
      ...volume.size,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      volume.data,
    );
    gl.uniform4fv(grid, volume.uniforms);
    stats.irradianceBytes = volume.data.byteLength;
    stats.uploadedBytes += stats.irradianceBytes;
    revision = volume.revision;
  };
}
function empty(contextLost = false) {
  return {
    drawCalls: 0,
    triangles: 0,
    visible: 0,
    culled: 0,
    uploadedBytes: 0,
    hdrBytes: 0,
    postDrawCalls: 0,
    temporalSamples: 0,
    paletteBytes: 0,
    irradianceBytes: 0,
    gpuSkins: 0,
    transparentDrawCalls: 0,
    shadowDrawCalls: 0,
    shadowTriangles: 0,
    reflectionReused: false,
    reflectionDrawCalls: 0,
    reflectionTriangles: 0,
    reflectionBytes: 0,
    batches: 0,
    meshes: 0,
    textures: 0,
    instances: 0,
    contextLost,
  };
}
function renderer(gl, settings) {
  const {
    sun,
    background,
    ambient,
    shadows,
    shadowSize,
    reflection,
    skinning,
    environment,
    lights,
    bindLights,
    atmosphere,
    irradiance,
  } = settings;
  const temporal = !!settings.hdr?.taa;
  const transparent = [];
  const maxJoints = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const mirrorBuffers = reflection && scope(gl);
  const cache = reflection?.cache ? reflectionCache() : null;
  let mirror,
    uploadVolume,
    initialBytes = 0,
    post;
  const owner = scope(gl),
    meshes = new Map(),
    groups = new Set(),
    dynamic = new Set(),
    bindings = new Array(maps.length),
    colors = new Map(),
    data = new Map();
  let sceneRef, revision, projection, lightVP, main, shadow, solid;
  const rigidSlots = [];
  const emissionOnly =
    settings.sunIntensity === 0 &&
    ambient === 0 &&
    !lights &&
    !environment &&
    !shadows &&
    !reflection &&
    !irradiance &&
    !atmosphere;
  // No image maps or cutouts means depth rejection can precede expensive
  // lighting and fog. Blends with positive constant alpha still draw last.
  let simple, source;
  function simplePass() {
    if (simple) return simple;
    simple = program(
      gl,
      owner,
      source.replace(
        "#version 300 es",
        "#version 300 es\n#define SIMPLE_SURFACE",
      ),
    );
    gl.useProgram(simple.id);
    gl.uniform1i(simple.u.bones, 6);
    if (atmosphere)
      gl.uniform4fv(gl.getUniformLocation(simple.id, "agFog[0]"), atmosphere);
    return simple;
  }
  function mainPass() {
    if (
      !emissionOnly &&
      !settings.hdr &&
      !shadows &&
      !environment &&
      !irradiance &&
      groups.size
    ) {
      for (const g of groups)
        if (
          g.visible &&
          (g.mask ||
            g.material.alphaMode === "MASK" ||
            (g.blend && !((g.material.opacity ?? 1) > 1e-30)))
        )
          return main;
      return simplePass();
    }
    if (!emissionOnly || settings.hdr || transparent.length) return main;
    for (const g of groups)
      if (
        g.visible &&
        (g.mask || g.geometry.skin || g.material.alphaMode === "MASK")
      )
        return main;
    return (solid ??= program(gl, owner, solidFragment, solidVertex));
  }
  function clear() {
    // Failed uploads can interrupt a pass with the program still active.
    gl.useProgram(null);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    for (const group of groups) group.owner.free();
    for (const item of meshes.values()) item.owner.free();
    for (const item of colors.values()) item.owner.free();
    for (const item of data.values()) item.owner.free();
    groups.clear();
    meshes.clear();
    colors.clear();
    data.clear();
    dynamic.clear();
    bindings.fill(null);
    mirrorBuffers?.free();
    post?.dispose();
    owner.free();
    rigidSlots.length = 0;
    sceneRef = null;
  }
  try {
    const flags = [
      emissionOnly && "EMISSION_ONLY",
      settings.hdr && "HDR",
      temporal && "TEMPORAL",
      shadows && "SHADOW",
      reflection && "REFLECTION",
      environment && "ENVIRONMENT",
      lights && "LIGHTS",
      atmosphere && "ATMOSPHERE",
      irradiance && "IRRADIANCE",
    ].filter(Boolean);
    main = program(
      gl,
      owner,
      (source = fragment.replace(
        "#version 300 es",
        ["#version 300 es", ...flags.map((f) => "#define " + f)].join("\n"),
      )),
      temporal
        ? vertex.replace("#version 300 es", "#version 300 es\n#define TEMPORAL")
        : vertex,
    );
    if (settings.hdr)
      post = postProcess(gl, settings.hdr, owner, scope, program);
    gl.useProgram(main.id);
    maps.forEach(([, name], unit) => gl.uniform1i(main.u[name], unit));
    gl.uniform1i(main.u.bones, 6);
    if (temporal) gl.uniform1i(main.u.priorBones, 11);
    if (reflection) {
      const { height, strength, roughness, distortion, tolerance } = reflection;
      gl.uniform1i(main.u.mirrorMap, mirrorUnit);
      gl.uniform4f(
        main.u.mirrorSettings,
        height,
        strength,
        roughness,
        distortion,
      );
      gl.uniform2f(main.u.mirrorDetails, tolerance, reflection.clipBias);
    }
    if (environment)
      initialBytes = bindEnvironment(gl, main.id, environment, 7, owner);
    if (atmosphere)
      gl.uniform4fv(gl.getUniformLocation(main.id, "agFog[0]"), atmosphere);
    if (irradiance) uploadVolume = bindVolume(gl, owner, main, irradiance);
    if (shadows) {
      gl.uniform1i(main.u.depthMap, maps.length);
      gl.activeTexture(gl.TEXTURE0 + maps.length);
      shadow = shadowPass(gl, owner, shadowSize);
      gl.useProgram(shadow.id);
      gl.uniform1i(shadow.u.bones, 6);
      gl.uniform1i(shadow.u.baseMap, 0);
    }
    gl.useProgram(null);
  } catch (error) {
    clear();
    throw error;
  }
  // Once a rigid draw list has settled, a controller usually changes only
  // transforms. Keep the original scene order here, independent of the
  // per-pass visibility partitions. Any batch change falls through to a
  // complete sync, which rewrites every slot before the next draw.
  function syncRigid(items) {
    for (let i = 0; i < items.length; i++) {
      const item = items[i],
        slot = rigidSlots[i],
        g = slot.batch;
      if (
        item.mesh !== g.geometry.mesh ||
        item.material !== g.material ||
        item.skin
      )
        return false;
      if (slot.matrix === item.matrix) continue;
      if (Number(mirrored(item.matrix)) !== g.side) return false;
      projectBox(slot.box, item.matrix, g.geometry.box);
      slot.matrix = item.matrix;
    }
    return true;
  }
  function syncScene(items, scene) {
    if (
      sceneRef === scene &&
      rigidSlots.length === items.length &&
      items.length &&
      syncRigid(items)
    )
      return;
    rigidSlots.length = 0;
    let cacheRigid = !temporal && items.length >= 128;
    // Some mobile devices allow fewer than 4096 rows in one palette texture.
    if (
      skinning === "gpu" &&
      maxJoints < 4096 &&
      items.some(
        (item) => item.skin?.gpuReady && item.skin.joints.length > maxJoints,
      )
    )
      scene.update();
    for (const m of meshes.values()) m.used = false;
    for (const t of colors.values()) t.used = false;
    for (const t of data.values()) t.used = false;
    for (const g of groups) g.count = 0;
    for (const item of items) {
      const { material, matrix } = item;
      const skin =
        skinning === "gpu" &&
        item.skin?.gpuReady &&
        item.skin.joints.length <= maxJoints
          ? item.skin
          : null;
      const mesh = skin?.source ?? item.mesh;
      const key = skin ?? mesh;
      let geometry = meshes.get(key);
      if (!geometry) {
        geometry = {
          mesh,
          skin,
          temporal,
          box: skin ? skin.gpuBounds : meshBounds(mesh),
          revision: skin ? skin.gpuRevision : mesh.revision,
          length: mesh.positions.length,
          hasNormals: mesh.normals !== undefined,
          indices: mesh.indices,
          uvs: mesh.uvs,
          owner: scope(gl),
          sides: [new Map(), new Map()],
        };
        meshes.set(key, geometry);
        if (skin || mesh.revision !== undefined) dynamic.add(geometry);
      }
      geometry.used = true;
      const side = mirrored(matrix) ? 1 : 0;
      const table = geometry.sides[side];
      let g = table.get(material);
      if (!g) {
        g = {
          geometry,
          table,
          side,
          material,
          blend: material.alphaMode === "BLEND",
          owner: scope(gl),
          items: [],
          maps: [],
          mask: 0,
          count: 0,
          order: [],
          previous: [],
          data: new Float32Array(0),
        };
        table.set(material, g);
        groups.add(g);
        for (let unit = 0; unit < maps.length; unit++) {
          const [key, , srgb] = maps[unit];
          const source = material[key];
          if (!source) continue;
          const cache = srgb ? colors : data;
          if (!cache.has(source))
            cache.set(source, { owner: scope(gl), source, srgb });
          g.maps.push({ unit, entry: cache.get(source) });
          g.mask |= 1 << unit;
        }
      }
      if (!g.count) for (const binding of g.maps) binding.entry.used = true;
      let slot = g.items[g.count];
      if (!slot) {
        slot = { box: new Float64Array(6) };
        g.items.push(slot);
      }
      if (cacheRigid) {
        if (item.skin || mesh.revision !== undefined) {
          cacheRigid = false;
          rigidSlots.length = 0;
        } else {
          slot.batch = g;
          rigidSlots.push(slot);
        }
      }
      if (temporal && !g.blend) motionIdentity(g, slot, item.id);
      if (slot.matrix !== matrix) {
        slot.matrix = matrix;
        projectBox(slot.box, matrix, geometry.box);
      }
      g.count++;
    }
    for (const g of groups) {
      g.items.length = g.count;
      if (g.count) continue;
      g.owner.free();
      groups.delete(g);
      g.table.delete(g.material);
    }
    for (const map of [colors, data, meshes])
      for (const [key, value] of map) {
        if (value.used) continue;
        value.owner.free();
        if (map === meshes) dynamic.delete(value);
        map.delete(key);
      }
  }
  function updateBounds() {
    let changed = false;
    for (const m of dynamic) {
      if (m.skin) {
        if (m.skin.gpuRevision === m.revision) continue;
        m.box = m.skin.gpuBounds;
        m.revision = m.skin.gpuRevision;
        for (const table of m.sides)
          for (const g of table.values())
            for (const slot of g.items)
              projectBox(slot.box, slot.matrix, m.box);
        changed = true;
        continue;
      }
      const { revision, positions, normals, indices, uvs } = m.mesh;
      if (revision === m.revision) continue;
      checkRevision(revision);
      if (
        !(positions instanceof Float32Array) ||
        positions.length !== m.length ||
        (normals !== undefined) !== m.hasNormals ||
        indices !== m.indices ||
        uvs !== m.uvs
      )
        throw TypeError("Dynamic mesh layout changed");
      positionBounds(positions, normals, m.box);
      for (const table of m.sides)
        for (const g of table.values())
          for (const slot of g.items) projectBox(slot.box, slot.matrix, m.box);
      m.revision = revision;
      changed = true;
    }
    return changed;
  }
  function bindMaps(g, stats, depth = false) {
    for (const { unit, entry } of g.maps) {
      if ((depth && unit !== 0) || bindings[unit] === entry) continue;
      gl.activeTexture(gl.TEXTURE0 + unit);
      if (entry.tex) gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      else entry.tex = image(gl, entry.owner, entry.source, entry.srgb, stats);
      bindings[unit] = entry;
    }
  }
  function submit(g, count, stats, u, offset = 0, reflecting = false) {
    const geometry = g.geometry;
    const n = geometry.mesh.indices.length;
    gl.frontFace(g.side ^ reflecting ? gl.CW : gl.CCW);
    if (g.material.doubleSided) gl.disable(gl.CULL_FACE);
    else gl.enable(gl.CULL_FACE);
    gl.bindVertexArray(g.vao);
    let index = geometry.index;
    if (u === solid?.u && g.count >= 16) {
      geometry.solidIndex ??= positionIndex(gl, geometry, stats);
      index = geometry.solidIndex;
    }
    if (index !== g.index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      g.index = index;
    }
    if (u.skinned) gl.uniform1i(u.skinned, geometry.skin ? 1 : 0);
    if (geometry.skin) {
      gl.activeTexture(gl.TEXTURE0 + 6);
      gl.bindTexture(gl.TEXTURE_2D, geometry.bones);
    }
    if (temporal && u === main.u) {
      gl.uniform1i(u.movingBones, geometry.movingBones ? 1 : 0);
      gl.uniform1i(u.deforming, geometry.deforming ? 1 : 0);
      if (geometry.movingBones) {
        gl.activeTexture(gl.TEXTURE0 + 11);
        gl.bindTexture(gl.TEXTURE_2D, geometry.priorBones);
      }
    }
    if (offset !== g.offset) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
      for (let i = 0; i < 4; i++)
        gl.vertexAttribPointer(
          3 + i,
          4,
          gl.FLOAT,
          false,
          64,
          64 * offset + 16 * i,
        );
      g.offset = offset;
    }
    gl.drawElementsInstanced(gl.TRIANGLES, n, geometry.type, 0, count);
    stats.drawCalls++;
    stats.triangles += count * (n / 3);
  }
  function draw(scene, items, camera, valid) {
    const stats = empty();
    stats.uploadedBytes = initialBytes;
    initialBytes = 0;
    const sceneChanged =
      scene !== sceneRef ||
      scene.revision !== revision ||
      revision === undefined;
    if (temporal)
      for (const m of dynamic) {
        m.movingBones = false;
        m.deforming = !m.skin && m.mesh.revision !== m.revision;
      }
    if (sceneChanged) syncScene(items, scene);
    const changed = updateBounds() || sceneChanged;
    const reflected =
      reflection && reflectCamera(camera.m, camera.eye, reflection.height);
    if (
      changed ||
      !projection ||
      camera.m.some((x, i) => x !== projection[i])
    ) {
      const frustum = planes(camera.m);
      const inView = (box) => visible(box, frustum);
      const inMirror = reflected && reflectionTest(reflected.m, reflection);
      transparent.length = 0;
      for (const g of groups) {
        let accepts = inView;
        if (changed) g.centers = null;
        else if (g.count >= 128 && g.visible > g.count / 2) {
          const partial = batchPlanes(g, frustum);
          accepts = partial.length ? (box) => visible(box, partial) : null;
        }
        syncGroup(gl, g, accepts, inMirror, shadows, stats);
        if (temporal) syncMotion(gl, g, stats);
        if (!g.blend) continue;
        const m = camera.m;
        for (let i = 0; i < g.visible; i++) {
          const slot = g.order[i],
            b = slot.box;
          slot.depth = m[3] * b[0] + m[7] * b[1] + m[11] * b[2] + m[15];
          slot.offset = i;
          slot.group = g;
          transparent.push(slot);
        }
      }
      transparent.sort((a, b) => b.depth - a.depth);
      projection = camera.m;
    } else if (temporal) {
      for (const g of groups) if (g.settle) syncMotion(gl, g, stats);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.cullFace(gl.BACK);
    gl.colorMask(true, true, true, true);
    gl.clearDepth(1);
    bindings.fill(null);
    if (shadow && changed && groups.size) {
      lightVP = lightMatrix(sun, groups);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.target);
      gl.viewport(0, 0, shadowSize, shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadow.id);
      gl.uniformMatrix4fv(shadow.u.camera, false, lightVP);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.25, 1);
      for (const g of groups) {
        if (g.blend) continue;
        const masked = g.material.alphaMode === "MASK";
        if (masked) bindMaps(g, stats, true);
        gl.uniform1i(shadow.u.textured, masked && g.mask & 1 ? 1 : 0);
        gl.uniform1f(shadow.u.opacity, g.material.opacity ?? 1);
        gl.uniform1f(
          shadow.u.cutoff,
          masked ? (g.material.alphaCutoff ?? 0.5) : 0,
        );
        submit(g, g.count, stats, shadow.u);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      stats.shadowDrawCalls = stats.drawCalls;
      stats.shadowTriangles = stats.triangles;
    }
    if (uploadVolume) {
      gl.useProgram(main.id);
      uploadVolume(stats);
      if (stats.irradianceBytes) post?.reset();
    }
    const active = mainPass();
    const u = active.u;
    gl.useProgram(active.id);
    if (active !== solid) {
      gl.uniform3fv(u.sun, sun);
      gl.uniform1f(u.ambient, ambient);
      gl.uniform1f(u.sunIntensity, settings.sunIntensity);
    }
    const lightData = lights ? bindLights(gl, active.id, scene) : undefined;
    if (shadow && groups.size) {
      gl.activeTexture(gl.TEXTURE0 + maps.length);
      gl.bindTexture(gl.TEXTURE_2D, shadow.texture);
      gl.uniformMatrix4fv(u.lightVP, false, lightVP);
    }

    function shade(g, count, offset = 0, reflecting = false) {
      const {
        color = [0.8, 0.8, 0.8],
        metallic = 0,
        roughness = 0.5,
        emissive = [0, 0, 0],
        normalScale = 1,
        occlusionStrength = 1,
      } = g.material;
      bindMaps(g, stats);
      gl.uniform1i(
        u.mode,
        g.blend ? 2 : g.material.alphaMode === "MASK" ? 1 : 0,
      );
      gl.uniform1f(u.opacity, g.material.opacity ?? 1);
      gl.uniform1f(u.cutoff, g.material.alphaCutoff ?? 0.5);
      gl.uniform1i(u.authoredTangent, g.geometry.mesh.tangents ? 1 : 0);
      gl.uniform1i(u.mapMask, g.mask);
      if (g.mask & 4) gl.uniform1f(u.normalScale, normalScale);
      if (g.mask & 8) gl.uniform1f(u.occlusionStrength, occlusionStrength);
      gl.uniform1i(u.flatNormal, g.geometry.mesh.normals ? 0 : 1);
      gl.uniform3fv(u.baseColor, color);
      gl.uniform3fv(u.emission, emissive);
      gl.uniform1f(u.metal, metallic);
      gl.uniform1f(u.rough, roughness);
      submit(g, count, stats, u, offset, reflecting);
      if (!reflecting) {
        stats.visible += count;
        stats.batches++;
      }
    }
    if (reflection) {
      const { width, height, bytes } = reflectionSize(
        reflection,
        gl.drawingBufferWidth,
        gl.drawingBufferHeight,
      );
      stats.reflectionBytes = bytes;
      const materialChanged = cache && mirrorMaterialsChanged(groups);
      if (
        valid &&
        !materialChanged &&
        !changed &&
        !stats.irradianceBytes &&
        cache.matches(
          gl.drawingBufferWidth,
          gl.drawingBufferHeight,
          camera.m,
          camera.eye,
          lightData,
        )
      ) {
        stats.reflectionReused = true;
      } else {
        gl.activeTexture(gl.TEXTURE0 + mirrorUnit);
        if (mirror?.width !== width || mirror.height !== height) {
          mirrorBuffers.free();
          mirror = mirrorTarget(gl, mirrorBuffers, width, height);
        } else gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.fbo);
        // Sampling an attached texture is invalid even behind a uniform branch.
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.viewport(0, 0, width, height);
        gl.clearColor(...settings.linearBackground, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(u.camera, false, reflected.m);
        gl.uniform3fv(u.eye, reflected.eye);
        gl.uniform1i(u.mirrorPass, 1);
        if (temporal) {
          // The mirror is unjittered even before the first history frame.
          gl.uniform2f(u.pixelSize, 1 / width, 1 / height);
          gl.uniform2f(u.jitterOffset, 0, 0);
        }
        for (const g of groups)
          if (g.mirrorCount) shade(g, g.mirrorCount, g.mirrorOffset, true);
        stats.reflectionDrawCalls = stats.drawCalls - stats.shadowDrawCalls;
        stats.reflectionTriangles = stats.triangles - stats.shadowTriangles;
      }
      gl.uniform1i(u.mirrorPass, 0);
      gl.uniformMatrix4fv(u.mirrorVP, false, reflected.m);
      gl.activeTexture(gl.TEXTURE0 + mirrorUnit);
      gl.bindTexture(gl.TEXTURE_2D, mirror.texture);
    }
    let raster = camera.m;
    if (post)
      raster = post.begin(
        gl.drawingBufferWidth,
        gl.drawingBufferHeight,
        camera.m,
        sceneRef !== scene,
      );
    else gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(...(post ? settings.linearBackground : background), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    post?.prepare(u);
    gl.uniformMatrix4fv(u.camera, false, raster);
    if (active !== solid) gl.uniform3fv(u.eye, camera.eye);
    for (const g of groups) {
      if (g.geometry.skin) stats.gpuSkins += g.count;
      if (!g.visible || g.blend) continue;
      if (active === solid) {
        gl.uniform3fv(u.emission, g.material.emissive ?? [0, 0, 0]);
        submit(g, g.visible, stats, u);
        stats.visible += g.visible;
        stats.batches++;
      } else shade(g, g.visible);
    }
    if (transparent.length) {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
      gl.depthMask(false);
      // Consecutive back-to-front instances in one stream can still batch.
      for (let i = 0; i < transparent.length;) {
        const { group, offset } = transparent[i];
        let j = i + 1;
        while (
          j < transparent.length &&
          transparent[j].group === group &&
          transparent[j].offset === offset + j - i
        )
          j++;
        shade(group, j - i, offset);
        stats.transparentDrawCalls++;
        i = j;
      }
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    if (post) {
      post.end(stats);
      gl.bindVertexArray(null);
    }
    gl.useProgram(null);
    stats.instances = items.length;
    stats.culled = stats.instances - stats.visible;
    stats.meshes = meshes.size;
    stats.textures = colors.size + data.size;
    revision = scene.revision;
    sceneRef = scene;
    cache?.commit(
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      camera.m,
      camera.eye,
      lightData,
    );
    return stats;
  }
  function resetHistory() {
    cache?.reset();
    post?.reset();
  }
  return { draw, clear, resetHistory, cache };
}

/** A stage owns its canvas' WebGL 2 state. The caller controls size and timing. */
export function createStage(canvas, options = {}) {
  if (
    !canvas ||
    typeof canvas.getContext !== "function" ||
    typeof canvas.addEventListener !== "function" ||
    typeof canvas.removeEventListener !== "function"
  )
    throw TypeError("Expected a canvas");
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw TypeError("Expected stage options");
  const {
    background = [0.02, 0.025, 0.035],
    sun = [0.45, 0.85, 0.4],
    ambient = 0.3,
    sunIntensity = 1,
    shadows = false,
    shadowSize = 1024,
    antialias = true,
    skinning = "gpu",
    lights,
    environment,
  } = options;
  if (typeof antialias !== "boolean") throw TypeError("Invalid antialias");
  if (typeof shadows !== "boolean" || finite(ambient, "ambient") < 0)
    throw RangeError("Invalid shadows or ambient");
  if (skinning !== "gpu" && skinning !== "cpu")
    throw TypeError("Expected gpu or cpu skinning");
  if (finite(sunIntensity, "sunIntensity") < 0)
    throw RangeError("Negative sunIntensity");
  if (![512, 1024, 2048, 4096].includes(shadowSize))
    throw RangeError("Invalid shadowSize");
  const hdr = hdrSettings(options.hdr);
  const reflection = prepareReflection(options.reflection);
  if (reflection && !hdr) throw RangeError("Reflection requires HDR");
  const settings = {
    sunIntensity,
    hdr,
    reflection,
    shadowSize,
    linearBackground: triple(background, "background", true).map((x) =>
      Math.min(16384, x),
    ),
    skinning,
    lights,
    environment,
    bindLights: prepareLights(lights),
    atmosphere: prepareAtmosphere(options.atmosphere, shadows),
    irradiance: checkVolume(options.irradiance),
    sun: unit(triple(sun, "sun"), "sun"),
    ambient,
    shadows,
    background: triple(background, "background", true).map((x) => {
      const y = Math.min(x, 16384);
      const linear = Math.min(
        1,
        (y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14),
      );
      return linear < 0.0031308
        ? 12.92 * linear
        : 1.055 * linear ** (1 / 2.4) - 0.055;
    }),
  };
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias,
    depth: true,
  });
  if (!gl) throw Error("Stage requires WebGL 2");
  let gpu = null,
    dead = false,
    lost = gl.isContextLost();
  function onLost(e) {
    e.preventDefault();
    lost = true;
    gpu = null;
  }
  function onRestore() {
    lost = false;
    gpu = null;
  }
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestore);
  function draw(scene, camera = {}) {
    if (dead) throw Error("Stage disposed");
    const valid = gpu?.cache?.reset();
    if (lost || gl.isContextLost()) return empty(true);
    if (!scene || typeof scene.update !== "function")
      throw TypeError("Expected a Scene");
    if (!camera || typeof camera !== "object" || Array.isArray(camera))
      throw TypeError("Expected a camera");
    if (!(
      canvas.width > 0 &&
      canvas.height > 0 &&
      gl.drawingBufferWidth > 0 &&
      gl.drawingBufferHeight > 0
    ))
      throw RangeError("Empty stage dimensions");
    if (settings.irradiance) checkVolume(settings.irradiance);
    const projection = view(
      camera,
      gl.drawingBufferWidth / gl.drawingBufferHeight,
    );
    const items =
      skinning === "gpu" && scene[gpuPose] ? scene[gpuPose]() : scene.update();
    if (!Array.isArray(items)) throw TypeError("Expected scene render items");
    try {
      gpu ??= renderer(gl, settings);
      const stats = gpu.draw(scene, items, projection, valid);
      return gl.isContextLost() ? empty(true) : stats;
    } catch (error) {
      gpu?.clear();
      gpu = null;
      if (gl.isContextLost()) return empty(true);
      throw error;
    }
  }
  function dispose() {
    if (dead) return;
    dead = true;
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestore);
    gpu?.clear();
    gpu = null;
  }
  return { draw, dispose, resetHistory: () => gpu?.resetHistory() };
}
