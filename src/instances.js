import { visibleBox } from "./landscape.js";
// Array.every skips holes. Check each slot at GPU storage precision.
function finiteVector(v, size) {
  if (v.length !== size) return false;
  for (let i = 0; i < size; i++)
    if (!Number.isFinite(v[i]) || !Number.isFinite(Math.fround(v[i])))
      return false;
  return true;
}
// Each instance stores translation, uniform scale, rotation and RGBA tint.
export class Instances {
  count = 0;
  pages = null;
  // Preserve insertion order for exact depth ties. Group nearby items together
  // at construction time. Reseal after direct changes to the typed array.
  unseal() {
    this.pages = null;
    return this;
  }
  seal(size = 64) {
    if (!Number.isSafeInteger(size) || size < 1)
      throw RangeError("Invalid page size");
    const { center, extent } = this.mesh;
    const d = this.data;
    // Rotate the mesh bounds once. Each row projects a local box onto
    // one world axis, including meshes whose origin is outside the box.
    const axis = (a, b, c, j, i, lo, hi) => {
      const m =
        d[i + j] + d[i + 3] * (a * center[0] + b * center[1] + c * center[2]);
      const r =
        d[i + 3] *
          (Math.abs(a) * extent[0] +
            Math.abs(b) * extent[1] +
            Math.abs(c) * extent[2]) +
        0.001;
      lo[j] = Math.min(lo[j], m - r);
      hi[j] = Math.max(hi[j], m + r);
    };
    const pages = [];
    for (let start = 0; start < this.count; start += size) {
      const end = Math.min(this.count, start + size),
        lo = [Infinity, Infinity, Infinity],
        hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 12 * start; i < 12 * end; i += 12) {
        const x = d[i + 4],
          y = d[i + 5],
          z = d[i + 6],
          w = d[i + 7];
        axis(
          1 - 2 * (y * y + z * z),
          2 * (x * y - w * z),
          2 * (x * z + w * y),
          0,
          i,
          lo,
          hi,
        );
        axis(
          2 * (x * y + w * z),
          1 - 2 * (x * x + z * z),
          2 * (y * z - w * x),
          1,
          i,
          lo,
          hi,
        );
        axis(
          2 * (x * z - w * y),
          2 * (y * z + w * x),
          1 - 2 * (x * x + y * y),
          2,
          i,
          lo,
          hi,
        );
      }
      pages.push({
        start,
        count: end - start,
        center: lo.map((v, i) => (v + hi[i]) * 0.5),
        extent: lo.map((v, i) => (hi[i] - v) * 0.5),
      });
    }
    this.pages = pages;
    return this;
  }
  constructor(mesh, capacity) {
    if (!Number.isSafeInteger(capacity) || capacity < 1)
      throw RangeError("Expected positive instance capacity");
    this.mesh = mesh;
    this.data = new Float32Array(capacity * 12);
  }
  clear() {
    this.pages = null;
    this.count = 0;
    return this;
  }
  add(position, scale = 1, rotation = [0, 0, 0, 1], tint = [1, 1, 1, 1]) {
    const i = this.count * 12;
    if (i >= this.data.length) throw RangeError("Instance batch full");
    const len = Math.hypot(...rotation);
    if (
      !finiteVector(position, 3) ||
      !finiteVector(tint, 4) ||
      rotation.length !== 4 ||
      !(len > 0) ||
      !Number.isFinite(len) ||
      !Number.isFinite(scale) ||
      !(Math.fround(scale) > 0) ||
      !Number.isFinite(Math.fround(scale))
    )
      throw RangeError("Invalid transform");
    this.pages = null;
    this.data.set(position, i);
    this.data[i + 3] = scale;
    for (let j = 0; j < 4; j++) this.data[i + 4 + j] = rotation[j] / len;
    this.data.set(tint, i + 8);
    this.count++;
    return this;
  }
}

export function instanceBuffer(gl, batch) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  function buffer(target, data, usage) {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, usage);
    return b;
  }
  const vertices = buffer(gl.ARRAY_BUFFER, batch.mesh.vertices, gl.STATIC_DRAW);
  const indices = buffer(
    gl.ELEMENT_ARRAY_BUFFER,
    batch.mesh.indices,
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  const stream = buffer(
    gl.ARRAY_BUFFER,
    batch.data.byteLength,
    gl.DYNAMIC_DRAW,
  );
  for (let i = 1; i <= 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  let uploaded = null,
    offset = -1;
  return {
    upload(paging = true) {
      if (paging && batch.pages && batch.pages === uploaded) return 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, batch.data, 0, batch.count * 12);
      uploaded = batch.pages;
      return batch.count * 48;
    },
    draw(eye, planes, flip, metrics) {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      function range(start, count) {
        if (offset !== start) {
          for (let i = 1; i <= 3; i++)
            gl.vertexAttribPointer(
              i,
              4,
              gl.FLOAT,
              false,
              48,
              start * 48 + (i - 1) * 16,
            );
          offset = start;
        }
        gl.drawElementsInstanced(
          gl.TRIANGLES,
          batch.mesh.indices.length,
          gl.UNSIGNED_INT,
          0,
          count,
        );
        metrics.calls++;
        metrics.submitted += count;
        metrics.triangles += (count * batch.mesh.indices.length) / 3;
      }
      if (!batch.pages || !planes) {
        range(0, batch.count);
        return;
      }
      let start = 0,
        count = 0;
      for (const page of batch.pages) {
        if (visibleBox(page, eye, planes, flip)) {
          if (!count) start = page.start;
          count += page.count;
        } else if (count) {
          range(start, count);
          count = 0;
        }
      }
      if (count) range(start, count);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      for (const b of [vertices, indices, stream]) gl.deleteBuffer(b);
    },
  };
}
export const vertex = `
layout(location=0) in vec4 vertex;
layout(location=1) in vec4 transform;
layout(location=2) in vec4 rotation;
layout(location=3) in vec4 rgba;
out vec3 pos;
flat out vec4 tint;
flat out float material;
void main(){
 vec3 v=vertex.xyz*transform.w;
 pos=transform.xyz+v+2.*cross(rotation.xyz,cross(rotation.xyz,v)+rotation.w*v);
 tint=rgba;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`;
export const fragment = `
in vec3 pos;
flat in vec4 tint;
flat in float material;
out vec4 result;
void main(){
 vec3 V=normalize(eye*vec3(1.,flip,1.)-pos);
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.45,.78,-.42));
 float rim=pow(1.-abs(dot(V,N)),3.);
 float shine=pow(max(dot(N,normalize(V+L)),0.),28.);
 vec3 base=material<.5?vec3(.065,.095,.15):material<1.5?vec3(.85,.91,.97):material<2.5?tint.rgb:material<3.5?vec3(.98,.21,.04):vec3(.04,.29,.42);
 vec3 c=base*(.34+.72*max(dot(N,L),0.))+vec3(.3,.62,.92)*rim+.86*shine;
 if(material==5.)c=tint.rgb*(.18+.7*max(dot(N,L),0.)+.28*rim)*tint.a+shine*.5;
 c+=localLight(pos,N);
 if(material==2.)c=tint.rgb*tint.a;
 if(material==4.)c+=vec3(.07,.34,.48)*(.6+.4*N.y);
 result=vec4(c,1.);
}`;
