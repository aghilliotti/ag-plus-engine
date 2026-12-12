import { radianceGLSL } from "./radiance.js";

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 model;
uniform mat4 camera;
out vec3 P,N;
out vec2 UV;
void main(){
  vec4 world=model*vec4(position,1.);
  gl_Position=camera*world;
  P=world.xyz;
  // Inverse transpose also handles shear from nested nonuniform TRS.
  N=transpose(inverse(mat3(model)))*normal;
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

const fragment = `#version 300 es
precision highp float;
in vec3 P,N;
in vec2 UV;
uniform vec3 eye,sun,baseColor,emission;
uniform float ambient,rough,metal;
uniform bool flatNormal;
uniform int mapMask;
uniform float normalScale,occlusionStrength;
uniform highp sampler2D baseMap,mrMap,normalMap,aoMap,emissiveMap;
// Recover the UV basis from the deformed surface. Keep both signs for
// mirrored islands, negative object scales and top-left image coordinates.
vec3 mappedNormal(vec3 n){
  vec3 m=texture(normalMap,UV).xyz*2.-1.;
  m.xy*=normalScale;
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
  float side=gl_FrontFacing?1.:-1.;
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
out vec4 pixel;
${radianceGLSL}
void main(){
  vec3 n=flatNormal?normalize(cross(dFdx(P),dFdy(P))):normalize(N);
  if(!flatNormal && !gl_FrontFacing)n=-n;
  vec3 v=normalize(eye-P);
  vec3 color=baseColor;
  float metallic=metal,roughness=rough,ao=1.;
  vec3 emissive=emission;
  if((mapMask&1)!=0)color*=texture(baseMap,UV).rgb;
  if((mapMask&2)!=0){
    vec2 mr=texture(mrMap,UV).bg;
    metallic*=mr.x;
    roughness*=mr.y;
  }
  if((mapMask&4)!=0)n=mappedNormal(n);
  if((mapMask&8)!=0)ao=mix(1.,texture(aoMap,UV).r,occlusionStrength);
  if((mapMask&16)!=0)emissive*=texture(emissiveMap,UV).rgb;
  float light=1.;
  #ifdef SHADOW
  light=visibility(n);
  #endif
  vec3 direct=agDirect(color,metallic,roughness,n,v,sun)*vec3(3.9,3.75,3.55)*light;
  // Analytic sky and ground approximation for surfaces outside direct light.
  vec3 sky=mix(vec3(.32,.28,.26),vec3(.89,.95,1.),.5+.5*n.y);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),5.);
  vec3 f=mix(vec3(.04),color,metallic);
  vec3 spec=mix(f,vec3(1.),edge)*(1.-.53*roughness)*(.81+.48*reflect(-v,n).y);
  vec3 c=emissive+direct+ambient*ao*(sky*color*(1.-metallic)+spec);
  // ACES fit, then the piecewise sRGB output transfer.
  c=clamp(c,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  pixel=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`;

const depthFragment = `#version 300 es
precision highp float;
void main(){}`;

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
function visible(bounds, frustum) {
  for (let j = 0; j < 6; j++) {
    const p = frustum[j];
    if (
      p[0] * bounds[0] +
        p[1] * bounds[1] +
        p[2] * bounds[2] +
        p[3] +
        p[4] * bounds[3] +
        p[5] * bounds[4] +
        p[6] * bounds[5] <
      0
    )
      return false;
  }
  return true;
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
function projectBox(out, m, b) {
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
function lightMatrix(sun, groups) {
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
function program(gl, owner, source) {
  const id = owner.make("Program");
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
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
const shadowSize = 1024;
function shadowPass(gl, owner) {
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
  const dynamic = m.revision !== undefined;
  m.attributes = [
    upload(positions, dynamic),
    upload(normals, dynamic),
    upload(uvs),
  ];
  m.uploaded = m.revision;
  m.index = m.owner.make("Buffer");
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  stats.uploadedBytes += indices.byteLength;
  m.type = indices instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
}
// CPU bounds can advance while a mesh is culled. Defer the GPU update until
// a pass actually consumes it, then share the upload across all its batches.
function refreshMesh(gl, m, stats) {
  const { positions, normals } = m.mesh;
  for (let i = 0; i < 2; i++) {
    const data = i === 0 ? positions : normals;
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
  m.attributes.forEach((handle, i) => {
    if (!handle) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, handle);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 2 : 3, gl.FLOAT, false, 0, 0);
  });
  g.buffer = g.owner.make("Buffer");
  gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(3 + i);
    gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, 16 * i);
    gl.vertexAttribDivisor(3 + i, 1);
  }
  gl.bindVertexArray(null);
}
function syncGroup(gl, g, frustum, shadows, stats) {
  // The same transform stream serves both passes. Only the visible prefix is
  // consumed by the main draw, while the light pass consumes the whole stream.
  // Partition in place. A pan that loses a single object swaps at most
  // two slots rather than shifting every subsequent instance.
  if (g.order.length !== g.items.length) g.order = g.items.slice();
  let front = 0,
    back = g.order.length;
  while (front < back) {
    if (visible(g.order[front].box, frustum)) {
      front++;
      continue;
    }
    do {
      back--;
    } while (front < back && !visible(g.order[back].box, frustum));
    if (front === back) break;
    const tmp = g.order[front];
    g.order[front++] = g.order[back];
    g.order[back] = tmp;
  }
  g.visible = front;
  const count = shadows ? g.items.length : front;
  let capacity = g.data.length / 16;
  const oversized = capacity > Math.max(32, 4 * g.items.length);
  if (!count) {
    if (oversized) {
      g.owner.free();
      g.vao = g.buffer = null;
      g.data = new Float32Array(0);
      g.previous.length = 0;
    }
    g.previous.length = Math.min(g.previous.length, g.items.length);
    return;
  }
  if (!g.vao) setupGroup(gl, g, stats);
  if (g.geometry.uploaded !== g.geometry.revision)
    refreshMesh(gl, g.geometry, stats);
  if (capacity < count || oversized) {
    capacity = 2 ** Math.ceil(Math.log2(count));
    g.data = new Float32Array(capacity * 16);
    g.previous.length = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, g.data.byteLength, gl.DYNAMIC_DRAW);
  }
  // Coalesce neighbouring edits into one partial upload. An unchanged camera
  // or unchanged set of visible objects incurs no instance traffic.
  let first = -1,
    last = -1;
  function flush() {
    gl.bindBuffer(gl.ARRAY_BUFFER, g.buffer);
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
function empty(contextLost = false) {
  return {
    drawCalls: 0,
    triangles: 0,
    visible: 0,
    culled: 0,
    uploadedBytes: 0,
    shadowDrawCalls: 0,
    shadowTriangles: 0,
    batches: 0,
    meshes: 0,
    textures: 0,
    instances: 0,
    contextLost,
  };
}
function renderer(gl, settings) {
  const { sun, background, ambient, shadows } = settings;
  const owner = scope(gl),
    meshes = new Map(),
    groups = new Set(),
    dynamic = new Set(),
    bindings = new Array(maps.length),
    colors = new Map(),
    data = new Map();
  let sceneRef, revision, projection, lightVP, main, shadow;
  function clear() {
    // Failed uploads can interrupt a pass with the program still active.
    gl.useProgram(null);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.POLYGON_OFFSET_FILL);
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
    owner.free();
    sceneRef = null;
  }
  try {
    main = program(
      gl,
      owner,
      shadows
        ? fragment.replace("#version 300 es", "#version 300 es\n#define SHADOW")
        : fragment,
    );
    gl.useProgram(main.id);
    maps.forEach(([, name], unit) => gl.uniform1i(main.u[name], unit));
    if (shadows) gl.uniform1i(main.u.depthMap, maps.length);
    gl.useProgram(null);
    if (shadows) shadow = shadowPass(gl, owner);
  } catch (error) {
    clear();
    throw error;
  }
  function syncScene(items) {
    for (const m of meshes.values()) m.used = false;
    for (const t of colors.values()) t.used = false;
    for (const t of data.values()) t.used = false;
    for (const g of groups) g.count = 0;
    for (const { mesh, material, matrix } of items) {
      let geometry = meshes.get(mesh);
      if (!geometry) {
        geometry = {
          mesh,
          box: meshBounds(mesh),
          revision: mesh.revision,
          length: mesh.positions.length,
          hasNormals: mesh.normals !== undefined,
          indices: mesh.indices,
          uvs: mesh.uvs,
          owner: scope(gl),
          sides: [new Map(), new Map()],
        };
        meshes.set(mesh, geometry);
        if (mesh.revision !== undefined) dynamic.add(geometry);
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
  function submit(g, count, stats) {
    const geometry = g.geometry;
    const n = geometry.mesh.indices.length;
    gl.frontFace(g.side ? gl.CW : gl.CCW);
    if (g.material.doubleSided) gl.disable(gl.CULL_FACE);
    else gl.enable(gl.CULL_FACE);
    gl.bindVertexArray(g.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, n, geometry.type, 0, count);
    stats.drawCalls++;
    stats.triangles += count * (n / 3);
  }
  function draw(scene, items, camera) {
    const stats = empty();
    const sceneChanged =
      scene !== sceneRef ||
      scene.revision !== revision ||
      revision === undefined;
    if (sceneChanged) syncScene(items);
    const changed = updateBounds() || sceneChanged;
    if (
      changed ||
      !projection ||
      camera.m.some((x, i) => x !== projection[i])
    ) {
      const frustum = planes(camera.m);
      for (const g of groups) syncGroup(gl, g, frustum, shadows, stats);
      projection = camera.m;
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.cullFace(gl.BACK);
    gl.colorMask(true, true, true, true);
    gl.clearDepth(1);
    if (shadow && changed && groups.size) {
      lightVP = lightMatrix(sun, groups);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.target);
      gl.viewport(0, 0, shadowSize, shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadow.id);
      gl.uniformMatrix4fv(shadow.u.camera, false, lightVP);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.25, 1);
      for (const g of groups) submit(g, g.count, stats);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      stats.shadowDrawCalls = stats.drawCalls;
      stats.shadowTriangles = stats.triangles;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(...background, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = main.u;
    gl.useProgram(main.id);
    gl.uniformMatrix4fv(u.camera, false, camera.m);
    gl.uniform3fv(u.eye, camera.eye);
    gl.uniform3fv(u.sun, sun);
    gl.uniform1f(u.ambient, ambient);
    if (shadow && groups.size) {
      gl.activeTexture(gl.TEXTURE0 + maps.length);
      gl.bindTexture(gl.TEXTURE_2D, shadow.texture);
      gl.uniformMatrix4fv(u.lightVP, false, lightVP);
    }

    bindings.fill(null);
    for (const g of groups) {
      if (!g.visible) continue;
      const {
        color = [0.8, 0.8, 0.8],
        metallic = 0,
        roughness = 0.5,
        emissive = [0, 0, 0],
        normalScale = 1,
        occlusionStrength = 1,
      } = g.material;
      for (const { unit, entry } of g.maps) {
        if (bindings[unit] === entry) continue;
        gl.activeTexture(gl.TEXTURE0 + unit);
        if (entry.tex) gl.bindTexture(gl.TEXTURE_2D, entry.tex);
        else
          entry.tex = image(gl, entry.owner, entry.source, entry.srgb, stats);
        bindings[unit] = entry;
      }
      gl.uniform1i(u.mapMask, g.mask);
      if (g.mask & 4) gl.uniform1f(u.normalScale, normalScale);
      if (g.mask & 8) gl.uniform1f(u.occlusionStrength, occlusionStrength);
      gl.uniform1i(u.flatNormal, g.geometry.mesh.normals ? 0 : 1);
      gl.uniform3fv(u.baseColor, color);
      gl.uniform3fv(u.emission, emissive);
      gl.uniform1f(u.metal, metallic);
      gl.uniform1f(u.rough, roughness);
      submit(g, g.visible, stats);
      stats.visible += g.visible;
      stats.batches++;
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.useProgram(null);
    stats.instances = items.length;
    stats.culled = stats.instances - stats.visible;
    stats.meshes = meshes.size;
    stats.textures = colors.size + data.size;
    revision = scene.revision;
    sceneRef = scene;
    return stats;
  }
  return { draw, clear };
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
    shadows = false,
  } = options;
  if (typeof shadows !== "boolean" || finite(ambient, "ambient") < 0)
    throw RangeError("Invalid shadows or ambient");
  const settings = {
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
    antialias: true,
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
    const projection = view(
      camera,
      gl.drawingBufferWidth / gl.drawingBufferHeight,
    );
    const items = scene.update();
    if (!Array.isArray(items)) throw TypeError("Expected scene render items");
    try {
      gpu ??= renderer(gl, settings);
      const stats = gpu.draw(scene, items, projection);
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
  return { draw, dispose };
}
