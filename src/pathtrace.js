// Progressive analytic path tracing. Scene code is part of the trusted renderer.
const quad = `#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
const shared = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D accum;
uniform bool encoded;
uniform float samples;
uniform vec2 size;
vec3 decode(vec3 c){return encoded?c*c*8.:c;}
uint seed;
float rand(){
 seed=seed*747796405u+2891336453u;
 uint word=((seed>>((seed>>28u)+4u))^seed)*277803737u;
 return float((word>>22u)^word)/4294967296.;
}
const float TAU=6.283185307;
`;
const kernels = `
uniform highp sampler3D noiseVolume;
uniform vec3 eye, sun, target, sunColor;
uniform float tanFov, radius;
uniform int depth;
uniform uint frame;
layout(location=0) out vec4 result;
layout(location=1) out vec4 guide;
struct Hit{float t;vec3 n;int id;};
struct Surface{vec3 albedo;float metal;float rough;};
const float EPS=.0006;
float noise3(vec3 p){return textureLod(noiseVolume,p/64.,0.).r;}
float fbm(vec3 p){return dot(vec4(noise3(p),noise3(p*2.13),noise3(p*4.27),noise3(p*8.71)),vec4(.55,.26,.13,.06));}
void update(inout Hit h,float t,vec3 n,int id){
 if(t>EPS&&t<h.t)h=Hit(t,n,id);
}
void sphere(inout Hit h,vec3 o,vec3 d,vec3 c,float r,int id){
 vec3 p=o-c;float b=dot(p,d),disc=b*b-dot(p,p)+r*r;
 if(disc<0.)return;
 float t=-b-sqrt(disc);
 if(t<EPS)t=-b+sqrt(disc);
 update(h,t,(p+t*d)/r,id);
}
void box(inout Hit h,vec3 o,vec3 d,vec3 c,vec3 s,int id){
 vec3 inv=1./(d+vec3(1.e-12));
 vec3 q=(c-o)*inv,k=abs(inv)*s;
 vec3 a=q-k,b=q+k;
 float t=max(max(a.x,a.y),a.z);
 if(t<=min(min(b.x,b.y),b.z))update(h,t,-sign(d)*step(a.yzx,a)*step(a.zxy,a),id);
}
// A finite hollow cylinder around an arbitrary unit axis.
void tube(inout Hit h,vec3 o,vec3 d,vec3 c,vec3 axis,float outer,float inner,float halfLen,int id){
 vec3 p=o-c;
 float dz=dot(d,axis),z=dot(p,axis);
 vec3 q=p-axis*z,v=d-axis*dz;
 float a=dot(v,v),b=dot(q,v),m=dot(q,q);
 float t=(sign(-dz)*halfLen-z)/(dz+1.e-12);
 vec3 pp=q+t*v;
 float l=dot(pp,pp);
 if(l<=outer*outer&&l>=inner*inner)update(h,t,axis*sign(-dz),id);
 for(int j=0;j<2;j++){
  float r=j==0?outer:inner;
  float disc=b*b-a*(m-r*r);
  if(r<=0.||disc<0.||a<1.e-10)continue;
  t=(-b+(j==0?-1.:1.)*sqrt(disc))/a;
  if(abs(z+t*dz)<halfLen)update(h,t,(q+t*v)*(j==0?1.:-1.)/r,id);
 }
}
vec3 orient(vec3 n,vec2 u){
 vec3 t=normalize(cross(n,abs(n.y)>.99?vec3(1,0,0):vec3(0,1,0)));
 return t*u.x+cross(n,t)*u.y;
}
vec2 disk(){
 float a=TAU*rand();return vec2(cos(a),sin(a))*sqrt(rand());
}
`;
const integrate = `
void main(){
 ivec2 pix=ivec2(gl_FragCoord.xy);
 seed=(uint(pix.x)+uint(pix.y)*65537u)^((frame+1u)*2246822519u);
 vec2 uv=(2.*(gl_FragCoord.xy+vec2(rand(),rand())-.5)-size)/size.y;
 vec3 f=normalize(target-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 d=normalize(f+(r*uv.x+u*uv.y)*tanFov),o=eye,weight=vec3(1),L=vec3(0);
 guide=vec4(0);
 for(int i=0;i<6;i++){
  if(i>=depth)break;
  Hit h=scene(o,d);
  if(h.id==0){L+=weight*environment(d);break;}
  vec3 p=o+h.t*d;
  vec3 n=normalize(h.n);
  if(dot(n,d)>0.)n=-n;
  Surface s=material(h.id,p,n);
  n=normalize(n);
  if(i==0)guide=vec4(n*.5+.5,float(h.id)/255.);
  o=p+normalize(h.n)*sign(-dot(h.n,d))*.0016;
  vec2 xi=disk();
  vec3 l=normalize(sun+radius*orient(sun,xi));
  float ndl=max(dot(n,l),0.);
  if(ndl>0.&&scene(o,l).id==0){
   vec3 halfV=normalize(l-d);
   float gloss=2./max(s.rough*s.rough,.0005);
   vec3 spec=mix(vec3(.03),s.albedo,s.metal)*(.125*gloss+.25)*pow(max(0.,dot(n,halfV)),gloss);
   L+=weight*sunColor*ndl*(s.albedo*(1.-s.metal)+min(spec,vec3(4.)));
  }
  if(i+1>=depth)break;
  if(s.metal>0.&&rand()<s.metal){
    vec3 m=reflect(d,n);
    d=normalize(m+s.rough*orient(m,disk()));
    if(dot(d,n)<=0.)break;
    weight*=mix(s.metal<1.?vec3(.86):s.albedo,vec3(1),pow(1.-abs(dot(n,m)),5.));
  }else{
    xi=disk();
    d=orient(n,xi)+n*sqrt(max(0.,1.-dot(xi,xi)));
    weight*=s.albedo;
  }
 }
 vec3 prior=decode(texelFetch(accum,pix,0).rgb);
 vec3 avg=mix(prior,min(L,vec3(18.)),1./(samples+1.));
 result=vec4(encoded?sqrt(avg/8.)+(rand()-.5)/255.:avg,1.);
}`;
const display =
  shared +
  `
uniform sampler2D normals;
uniform float exposure;
out vec4 color;
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 ivec2 xy=ivec2(gl_FragCoord.xy);
 vec4 g=texelFetch(normals,xy,0);
 vec3 c=decode(texelFetch(accum,xy,0).rgb);
 if(g.w>.001&&samples<250.){
  float total=1.;vec3 sum=c;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
   if(x==0&&y==0)continue;
   ivec2 p=clamp(xy+ivec2(x,y),ivec2(0),ivec2(size)-1);
   vec4 b=texelFetch(normals,p,0);
   vec3 d=decode(texelFetch(accum,p,0).rgb);
   vec3 diff=(d-c)/(c+d+vec3(.18));
   float w=exp(-float(x*x+y*y)*.22-42.*dot(g.xyz-b.xyz,g.xyz-b.xyz)-(.7+.08*samples)*dot(diff,diff))*float(g.w==b.w);
   sum+=d*w;total+=w;
  }
  c=sum/total;
 }
 vec2 uv=gl_FragCoord.xy/size-.5;
 c=tone(c*exposure*(1.06-.82*dot(uv,uv)));
 color=vec4(pow(c,vec3(.45455)),1.);
}`;

export function traceOptions({
  eye,
  target,
  sun,
  fov = 1,
  depth = 4,
  radius = 0.035,
  exposure = 1,
  sunColor = [2.8, 2.2, 1.65],
}) {
  if (
    ![eye, target, sun, sunColor].every(
      (v) => v?.length === 3 && [...v].every(Number.isFinite),
    ) ||
    !(fov > 0 && fov < 3.14) ||
    !Number.isInteger(depth) ||
    depth < 1 ||
    depth > 6 ||
    !(exposure > 0 && Number.isFinite(exposure)) ||
    !(radius >= 0 && radius <= 1)
  )
    throw RangeError("Invalid path tracing parameters");
  const len = Math.hypot(...sun);
  if (len < 1e-8 || Math.hypot(target[0] - eye[0], target[2] - eye[2]) < 1e-8)
    throw RangeError("Degenerate direction");
  return {
    eye,
    target,
    sun: Array.from(sun, (x) => x / len),
    sunColor,
    fov,
    depth,
    radius,
    exposure,
  };
}

export function createPathTracer(canvas, sceneSource) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) throw Error("WebGL 2 required");
  const encoded = !gl.getExtension("EXT_color_buffer_float");
  const resources = [];
  function program(fragment) {
    const p = gl.createProgram();
    resources.push(() => gl.deleteProgram(p));
    for (const [type, source] of [
      [gl.VERTEX_SHADER, quad],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    const uniforms = {};
    for (const name of [
      "accum",
      "encoded",
      "samples",
      "size",
      "eye",
      "target",
      "sun",
      "tanFov",
      "radius",
      "depth",
      "sunColor",
      "frame",
      "noiseVolume",
      "normals",
      "exposure",
    ])
      uniforms[name] = gl.getUniformLocation(p, name);
    return { p, ...uniforms };
  }
  const trace = program(shared + kernels + sceneSource + integrate),
    present = program(display);
  function texture() {
    const t = gl.createTexture();
    resources.push(() => gl.deleteTexture(t));
    return t;
  }
  const noise = texture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_3D, noise);
  let seed = 831;
  const data = Uint8Array.from({ length: 64 ** 3 }, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed >>> 24;
  });
  gl.texImage3D(
    gl.TEXTURE_3D,
    0,
    gl.R8,
    64,
    64,
    64,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    data,
  );
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  const targets = Array.from({ length: 2 }, () => {
    const fb = gl.createFramebuffer();
    resources.push(() => gl.deleteFramebuffer(fb));
    return { fb, image: texture(), guide: texture() };
  });
  let w = 0,
    h = 0,
    count = 0,
    key = "",
    disposed = false;
  function resize() {
    w = canvas.width;
    h = canvas.height;
    if (!w || !h) throw RangeError("Empty render target");
    for (const { fb, image, guide } of targets) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      for (const [i, t] of [image, guide].entries()) {
        const fp = !encoded && i === 0;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          fp ? gl.RGBA16F : gl.RGBA8,
          w,
          h,
          0,
          gl.RGBA,
          fp ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          null,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0 + i,
          gl.TEXTURE_2D,
          t,
          0,
        );
      }
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error("Unsupported framebuffer");
    }
    gl.viewport(0, 0, w, h);
    count = 0;
  }
  function use(p, fb, t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(p.accum, 0);
    gl.uniform1i(p.encoded, encoded);
    gl.uniform1f(p.samples, count);
    gl.uniform2f(p.size, w, h);
  }
  function draw(options, steps = 1) {
    if (disposed) throw Error("Path tracer disposed");
    if (!Number.isInteger(steps) || steps < 0 || steps > 256)
      throw RangeError("Invalid sample count");
    const args = traceOptions(options);
    if (w !== canvas.width || h !== canvas.height) resize();
    const { eye, target, sun, sunColor, depth, radius, fov, exposure } = args;
    const hash = [
      ...eye,
      ...target,
      ...sun,
      ...sunColor,
      depth,
      radius,
      fov,
    ].join(",");
    if (key !== hash) {
      key = hash;
      count = 0;
    }
    const end = Math.min(512, count + Math.max(steps, count ? 0 : 1));
    while (count < end) {
      use(trace, targets[(count + 1) % 2].fb, targets[count % 2].image);
      gl.uniform3fv(trace.eye, eye);
      gl.uniform3fv(trace.target, target);
      gl.uniform3fv(trace.sun, sun);
      gl.uniform3fv(trace.sunColor, sunColor);
      gl.uniform1f(trace.tanFov, Math.tan(fov * 0.5));
      gl.uniform1f(trace.radius, radius);
      gl.uniform1i(trace.depth, depth);
      gl.uniform1ui(trace.frame, count);
      gl.uniform1i(trace.noiseVolume, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      count++;
    }
    const t = targets[count % 2];
    use(present, null, t.image);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, t.guide);
    gl.uniform1i(present.normals, 1);
    gl.uniform1f(present.exposure, exposure);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
    return { samples: count, format: encoded ? "RGBA8" : "RGBA16F" };
  }
  draw.dispose = () => {
    if (!disposed) for (const free of resources) free();
    disposed = true;
  };
  return draw;
}
