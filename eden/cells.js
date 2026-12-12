import { stormCells, encounter } from "./challenge.js";

// The perimeter tracks the exact radius in the scoring plane. The rotating
// crystal and spiked core leave most of the ring open to see the next gate.
const vertex = `#version 300 es
precision highp float;
precision highp int;
uniform mat3 view;
uniform vec2 fov;
uniform vec3 eye;
uniform vec4 target;
uniform float clock;
uniform int kind;
out vec3 point;
flat out int band;
const float turn=6.2831853;
vec3 radial(float a){return vec3(cos(a),sin(a),0);}
float spark(float a){
 return .052*sin(13.*a+clock*3.)+.046*cos(21.*a-clock*5.)+.029*sin(39.*a+clock*6.);
}
void main(){
 int id=gl_VertexID;
 vec3 p;
 if(id<60){
  band=0;
  int face=id/3;
  int corner=id%3;
  int k=face%10+corner;
  float side=face<10?1.:-1.;
  float a=turn*float(k)/10.+clock*(kind==0?-.64:.92);
  float r=kind==0?(k%2==0?.75:.34):.49;
  p=corner==2?vec3(0.,side*(kind==0?.54:.86),0.):vec3(cos(a)*r,side*.10,sin(a)*r);
  if(kind==0)p.xy=mat2(.82,.57,-.57,.82)*p.xy;
 }else{
  int n=id-60;
  band=1+n/576;
  int i=n%576;
  int c=i%6;
  float a=turn*float(i/6+((c==1||c==2||c==4)?1:0))/96.;
  float signEdge=(c==2||c==4||c==5)?1.:-1.;
  float r=1.+signEdge*.037;
  if(band==2)r=kind==0?.74+spark(a)+signEdge*.025:.77+signEdge*.018;
  p=radial(a)*r;
  if(band==2&&kind==1){
   p.yz=mat2(.42,.908,-.908,.42)*p.yz;
   float b=.89*clock;
   p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
  }
 }
 point=p;
 vec3 q=(target.xyz+p*target.w-eye)*view;
 gl_Position=vec4(q.xy/fov,q.z*1.00024-.10,q.z);
}`;
const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform int kind;
uniform float clock,opacity;
in vec3 point;
flat in int band;
out vec4 color;
void main(){
 vec3 hue=kind==0?vec3(3.1,.093,.026):vec3(.019,2.0,2.85);
 vec3 c;
 if(band==0){
  vec3 N=normalize(cross(dFdx(point),dFdy(point)));
  float shine=pow(abs(dot(N,normalize(vec3(.52,.65,.54)))),9.);
  c=hue*(.22+abs(N.y)*.8+.48*abs(N.z))+vec3(4.)*shine;
 }else{
  float a=atan(point.y,point.x);
  float trace=pow(.5+.5*cos(a*4.-clock*3.),6.);
  c=hue*(1.+trace)+vec3(.7)*trace;
 }
 color=vec4(sqrt(c*.125),opacity);
}`;

export function stormRenderer(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  const u = Object.fromEntries(
    ["view", "eye", "clock", "fov", "target", "kind", "opacity"].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  return (s, mat, fov) => {
    const cell = stormCells[s.cursor];
    if (!cell || s.failed || s.won) return;
    const distance = s.eye[2] - cell.z;
    if (distance <= 0 || distance > 62) return;
    gl.useProgram(program);
    gl.uniform3fv(u.eye, s.eye);
    gl.uniformMatrix3fv(u.view, false, mat);
    gl.uniform2fv(u.fov, fov);
    gl.uniform1f(u.clock, still.matches ? 0 : s.time);
    gl.uniform1f(
      u.opacity,
      Math.min(1, Math.max(0.12, distance / 7), (62 - distance) / 6),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const pair = encounter(cell, s.time);
    for (let i = 0; i < pair.length; i++) {
      gl.uniform4fv(u.target, pair[i]);
      gl.uniform1i(u.kind, i);
      gl.drawArrays(gl.TRIANGLES, 0, 60 + 2 * 576);
    }
    gl.disable(gl.BLEND);
  };
}
