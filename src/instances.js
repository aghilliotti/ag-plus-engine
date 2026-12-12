// Each instance stores translation, uniform scale, rotation and RGBA tint.
export class Instances {
  count = 0;
  constructor(mesh, capacity) {
    if (!Number.isSafeInteger(capacity) || capacity < 1)
      throw RangeError("Expected positive instance capacity");
    this.mesh = mesh;
    this.data = new Float32Array(capacity * 12);
  }
  clear() {
    this.count = 0;
    return this;
  }
  add(position, scale = 1, rotation = [0, 0, 0, 1], tint = [1, 1, 1, 1]) {
    const i = this.count * 12;
    if (i >= this.data.length) throw RangeError("Instance batch full");
    const len = Math.hypot(...rotation);
    if (
      position.length !== 3 ||
      !position.every(Number.isFinite) ||
      !tint.every(Number.isFinite) ||
      rotation.length !== 4 ||
      tint.length !== 4 ||
      !(len > 0) ||
      !Number.isFinite(len) ||
      !(scale > 0) ||
      !Number.isFinite(scale)
    )
      throw RangeError("Invalid transform");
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
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return {
    upload() {
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, batch.data, 0, batch.count * 12);
    },
    draw() {
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        batch.mesh.indices.length,
        gl.UNSIGNED_INT,
        0,
        batch.count,
      );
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
