import { indices, side } from "./terrain.js";
import { basis, random, planes, visibleBox } from "../src/landscape.js";
const common = `#version 300 es
precision highp float;
uniform mat3 view;
uniform vec3 eye;
uniform vec2 lens,resolution;
uniform sampler2D noiseMap;
uniform float flip,time,night;
float noise2(vec2 p){return texture(noiseMap,(p+.5)/256.).r;}
float fbm(vec2 q){
 float v=noise2(q)*.51;
 mat2 r=mat2(1.66,1.21,-1.21,1.66);
 q=r*q;v+=noise2(q)*.26;q=r*q;v+=noise2(q)*.13;q=r*q;v+=noise2(q)*.065;q=r*q;v+=noise2(q)*.035;
 return v;
}
const vec3 sun=vec3(.318,.312,.895);
vec3 mist(vec3 ray){
 float glow=pow(max(0.,dot(ray,sun)),6.);
 return mix(mix(vec3(.43,.62,.75),vec3(1.,.676,.44),glow),vec3(.073,.179,.274)+glow*.07,night);
}
vec3 sky(vec3 ray){
 float h=max(.0,ray.y);
 if(night>.5){
   vec3 c=mix(mist(ray),vec3(.006,.012,.052),smoothstep(0.,.65,h));
   vec2 p=ray.xy/(.07+abs(ray.z));
   vec2 stars=p*340.;
   float sparkle=noise2(floor(stars));
   c+=smoothstep(.986,1.,sparkle)*exp(-38.*dot(fract(stars)-.5,fract(stars)-.5))*smoothstep(.04,.3,h);
   float a=length(ray-normalize(vec3(.29,.278,.85)));
   c+=vec3(.72,.84,1.)*(.007/(.014+a*a)+.92*(1.-smoothstep(.032,.034,a)));
   // Model tilted luminous curtains in angular space.
   float wave=p.x+.11*sin(p.x*9.+time*.17)+.025*sin(21.*p.x+time*.4);
   float crest=.26+.14*sin(wave*5.+time*.27)+.04*noise2(vec2(p.x*42.,time*.19));
   float y=p.y-crest;
   float ribbon=(.4+.6*noise2(vec2(wave*220.+time*.85,time*.22)))*exp(-abs(y)*mix(43.,6.,smoothstep(-.03,.0,y)));
   c+=mix(vec3(.01,.79,.54),vec3(.56,.11,.78),smoothstep(0.,.23,y))*ribbon*smoothstep(.02,.2,h);
   return c;
 }
 float a=distance(ray,sun);
 vec3 c=mix(mist(ray),vec3(.018,.162,.34),1.-exp(-2.48*h));
 vec2 uv=ray.xz/(h+.031);
 float cloud=fbm(uv*vec2(1.85,4.)+vec2(time*.018,3.));
 float streak=fbm(uv*vec2(2.4,12.)+time*.021);
 c=mix(c,mix(vec3(.53,.6,.71),vec3(1.05,.9,.73),smoothstep(.37,.7,cloud)),smoothstep(.4,.72,.65*cloud+.35*streak)*smoothstep(.07,.24,h)*.93);
 c+=vec3(1.,.58,.26)*(.032/(a+.02)+.22*exp(-a*8.));
 c+=vec3(1.65,1.25,1.)*(1.-smoothstep(.018,.021,a));
 return c;
}
vec4 grade(vec3 c){
 c=clamp(c,vec3(0.),vec3(1.));
 c=mix(c,c*c*(3.-2.*c),.32);
 return vec4(c+.009*(noise2(gl_FragCoord.xy)-.5),1.);
}
`;
const terrainV = `
layout(location=0) in vec3 point;
layout(location=1) in vec4 normalShadow;
out vec3 P;
out vec4 S;
void main(){
 P=point;S=normalShadow;
 vec3 q=transpose(view)*(point*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,1.00016668*q.z-2.00016668,q.z);
}`;
const terrainF = `
uniform highp sampler2DArray atlas;
uniform vec4 page;
in vec3 P;
in vec4 S;
out vec4 outColor;
void main(){
 if(P.y<0.)discard;
 vec3 V=P-eye*vec3(1.,flip,1.);
 float dist=length(V);
 V/=dist;
 vec2 uv=((P.xz-page.xy)*page.z*${(side - 1).toFixed(1)}+.5)/${side.toFixed(1)};
 vec4 map=texture(atlas,vec3(uv,page.w));
 vec2 slope=(map.rg*255.-128.)/127.;
 vec3 relief=vec3(slope.x,sqrt(max(0.,1.-dot(slope,slope))),slope.y);
 vec3 N=normalize(mix(normalize(S.xyz),relief,.7));
 vec2 st=vec2(P.x+.52*P.z,P.z*.25+P.y*1.35);
 float macro=fbm(st*.032);
 float grit=fbm(st*.33);
 float bands=fbm(vec2(P.x*.02+P.z*.013,P.y*.12+P.z*.043+2.*macro));
 float block=fbm(st*.008+macro);
 float m=macro*.6+grit*.4;
 vec3 normal=normalize(N+vec3((macro-.5)*.52,(bands-.52)*.38,(grit-.5)*.75));
 float sunlit=max(0.,dot(normal,sun))*(1.-smoothstep(.02,1.,S.w));
 float snow=smoothstep(388.,680.,P.y+420.*(block-.48)+290.*(macro-.47))*smoothstep(.29,.66,normal.y+.52*(macro-.5)+.24*(bands-.5));
 vec3 rock=mix(vec3(.056,.064,.079),vec3(.405,.325,.264),smoothstep(.18,.86,.32*macro+.54*bands+.14*grit));
 float grass=(1.-smoothstep(194.,540.,P.y+block*80.))*smoothstep(.52,.79,normal.y+.29*(grit-.5));
 vec3 ground=mix(rock,mix(vec3(.014,.071,.064),vec3(.27,.298,.123),smoothstep(.34,.76,block+.55*(grit-.48))),grass);
 vec3 base=mix(ground,vec3(.89,.945,1.)*(.92+.18*grit),snow);
 sunlit+=.47*smoothstep(.47,.96,normal.x+.35*normal.y)*smoothstep(390.,940.,P.y);
 vec3 indirect=vec3(.31,.47,.67)*(.52+.5*normal.y);
 vec3 c=base*(indirect+vec3(1.82,.92,.46)*sunlit);
 c+=.036*vec3(1.,.71,.45)*pow(1.-max(.0,dot(normal,-V)),3.);
 c*=.92+.17*m;
 c*=mix(1.17,.64,map.b)*mix(.78,1.21,map.a);
 c+=vec3(.15,.19,.23)*snow*pow(max(.0,dot(reflect(V,normal),sun)),26.);
 if(night>.5)c=base*(vec3(.19,.31,.51)+vec3(.25,.42,.55)*sunlit)+vec3(.01,.015,.035);
 float fog=1.-exp(-dist*.000216*exp(-P.y*.00065));
 float valley=exp(-abs(P.y-174.)*.005)*smoothstep(525.,3000.,dist);
 c=mix(c,mist(V),min(.96,fog+.27*valley));
 c+=(1.-night)*vec3(1.,.54,.23)*.019/(distance(V,sun)+.06);
 outColor=grade(c);
}`;
const firV = `
layout(location=0) in vec4 tree;
layout(location=1) in float shade;
out vec2 branch;
out vec4 tint;
out float altitude;
void main(){
 float edge=float(gl_VertexID&1)*2.-1., y=float((gl_VertexID>>1)&1);
 branch=vec2(edge,y);
 vec3 D=tree.xyz-eye*vec3(1.,flip,1.);
 vec3 side=normalize(vec3(D.z,0.,-D.x));
 float seed=fract(tree.x*.43+tree.z*.35);
 vec3 p=tree.xyz+tree.w*(side*(edge*.285+.024*y*y*sin(time*1.2+seed*9.))+vec3(0.,1.16*y-.16,0.));
 vec3 q=transpose(view)*(p*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,1.00016668*q.z-2.00016668,q.z);
 altitude=p.y;
 tint=vec4(length(D),seed,shade,dot(side,vec3(.318,.312,.895)));
}`;
const firF = `
in vec2 branch;
in vec4 tint;
in float altitude;
out vec4 outColor;
void main(){
 float y=branch.y,x=branch.x;
 float twigs=noise2(vec2(tint.y*128.+x*4.,y*58.));
 float width=(1.-y)*(.62+.38*fract(y*11.+tint.y)+.45*(twigs-.4));
 if(abs(x)>max(.022,width*smoothstep(.11,.32,y)))discard;
 vec3 ray=normalize(view*vec3((gl_FragCoord.xy/resolution*2.-1.)*lens,1.))*vec3(1.,flip,1.);
 vec3 c=mix(vec3(.009,.037,.049),vec3(.085,.182,.135),y*(twigs+.4));
 c+=vec3(.43,.276,.073)*(1.-tint.z)*max(0.,.28+x*tint.w)*y;
 c*=.55+tint.y*.75;
 c*=1.-.65*night;
 float fog=1.-exp(-tint.x*.000216*exp(-altitude*.00065));
 float valley=exp(-abs(altitude-174.)*.005)*smoothstep(525.,3000.,tint.x);
 c=mix(c,mist(ray),min(.96,fog+.27*valley));
 c+=(1.-night)*vec3(1.,.54,.23)*.019/(distance(ray,sun)+.06);
 outColor=grade(c);
}`;
const screen = `
out vec2 uv;
void main(){
 uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 gl_Position=vec4(uv*2.-1.,1.,1.);
}`;
const ocean = `
uniform sampler2D mirror;
in vec2 uv;
out vec4 outColor;
void main(){
 vec3 ray=normalize(view*vec3((uv*2.-1.)*lens,1.));
 if(flip<0.||ray.y>=-.001){
 outColor=grade(sky(ray*vec3(1.,flip,1.)));return;
 }
 vec3 p=eye-ray*(eye.y/ray.y);
 vec2 q=p.xz*vec2(.054,.38);
 vec2 rip=vec2(fbm(q+time*.51),fbm(q*.59-time*.21))-.5;
 vec3 r=texture(mirror,uv+rip*vec2(.009,.034)*smoothstep(.01,.16,-ray.y)).rgb;
 vec3 c=mix(vec3(.004,.365,.39)+rip.y*.11,r,.14+.68*pow(1.+ray.y,2.));
 if(night>.5)c=mix(vec3(.006,.096,.147),r,.77);
 c+=(1.-night)*vec3(1.,.81,.56)*1.8*pow(max(0.,dot(normalize(ray*vec3(1.,-1.,1.)+vec3(rip.x*.07,rip.y*.32,0.)),sun)),1400.);
 outColor=grade(c);
}`;
export function createView(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) throw Error("WebGL 2 is required");
  function pipeline(v, f) {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(
        s,
        (type === gl.VERTEX_SHADER ? common.split("float noise2")[0] : common) +
          source,
      );
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    const u = { p };
    for (const name of [
      "eye",
      "view",
      "lens",
      "resolution",
      "time",
      "flip",
      "noiseMap",
      "mirror",
      "page",
      "atlas",
      "night",
    ])
      u[name] = gl.getUniformLocation(p, name);
    return u;
  }
  const land = pipeline(terrainV, terrainF),
    fir = pipeline(firV, firF),
    water = pipeline(screen, ocean),
    ids = indices(),
    ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ids, gl.STATIC_DRAW);
  // Submit a single indexed batch per grove even on software rasterizers.
  const firIndices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, firIndices);
  const quads = new Uint16Array(4096 * 6);
  for (let i = 0; i < 4096; i++) {
    const k = i * 4;
    quads.set([k, k + 1, k + 2, k + 2, k + 1, k + 3], 6 * i);
  }
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, quads, gl.STATIC_DRAW);
  const rng = random(841);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    256,
    256,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    Uint8Array.from({ length: 65536 }, () => rng() * 256),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  const reflection = gl.createTexture(),
    fb = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  let width = 0,
    height = 0;
  function resize(w, h) {
    width = w;
    height = h;
    gl.bindTexture(gl.TEXTURE_2D, reflection);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      w,
      h,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      reflection,
      0,
    );
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      depth,
    );
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error("Reflection target unavailable");
  }
  return {
    upload(page, { vertices, min, max, trees }) {
      const vao = gl.createVertexArray(),
        b = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
      gl.bindVertexArray(null);
      const r = page.span / 2;
      const forest = gl.createVertexArray(),
        instances = gl.createBuffer();
      gl.bindVertexArray(forest);
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      const batch = new Float32Array(trees.length * 4);
      for (let i = 0; i < trees.length; i += 5) {
        const data = trees.subarray(i, i + 5);
        for (let j = 0; j < 4; j++) batch.set(data, 4 * i + 5 * j);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, firIndices);
      gl.bufferData(gl.ARRAY_BUFFER, batch, gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, i ? 1 : 4, gl.FLOAT, false, 20, 16 * i);
      }
      gl.bindVertexArray(null);
      if (trees.length) max += 36;
      return {
        vao,
        b,
        bytes: vertices.byteLength,
        forest,
        instances,
        count: trees.length / 5,
        treeBytes: batch.byteLength,
        center: [page.left + r, (min + max) / 2, page.top + r],
        extent: [r, (max - min) / 2, r],
      };
    },
    release({ vao, b, forest, instances }) {
      gl.deleteVertexArray(forest);
      gl.deleteBuffer(instances);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(b);
    },
    draw(tiles, { eye, yaw, pitch, time, night, zoom }, texture) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.activeTexture(gl.TEXTURE0);
      const w = canvas.width,
        h = canvas.height;
      if (width !== w >> 1 || height !== h >> 1) resize(w >> 1, h >> 1);
      const m = basis(yaw, pitch),
        ty = Math.max(0.45, (0.415 * h) / w) / zoom,
        tx = (ty * w) / h,
        cut = planes(m, tx, ty);
      cut[0][3] = -1;
      cut[1][3] = 12000;
      let calls = 0,
        trees = 0;
      gl.enable(gl.DEPTH_TEST);
      for (const flip of [-1, 1]) {
        const use = (u) => {
          gl.useProgram(u.p);
          gl.uniform1i(u.noiseMap, 1);
          gl.uniform1i(u.atlas, 2);
          gl.uniform1f(u.night, night);
          gl.uniform1i(u.mirror, 0);
          gl.uniformMatrix3fv(u.view, false, m);
          gl.uniform2f(u.lens, tx, ty);
          gl.uniform2f(
            u.resolution,
            flip < 0 ? width : w,
            flip < 0 ? height : h,
          );
          gl.uniform3fv(u.eye, eye);
          gl.uniform1f(u.time, time);
          gl.uniform1f(u.flip, flip);
        };
        gl.bindFramebuffer(gl.FRAMEBUFFER, flip < 0 ? fb : null);
        gl.bindTexture(gl.TEXTURE_2D, flip < 0 ? null : reflection);
        gl.viewport(0, 0, flip < 0 ? width : w, flip < 0 ? height : h);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.depthFunc(gl.LESS);
        use(land);
        for (const { data } of tiles)
          if (visibleBox(data.mesh, eye, cut, flip)) {
            gl.uniform4fv(land.page, data.uv);
            gl.bindVertexArray(data.mesh.vao);
            gl.drawElements(gl.TRIANGLES, ids.length, gl.UNSIGNED_SHORT, 0);
            calls++;
          }
        use(fir);
        for (const {
          data: { mesh },
        } of tiles)
          if (mesh.count && visibleBox(mesh, eye, cut, flip)) {
            gl.bindVertexArray(mesh.forest);
            gl.drawElements(gl.TRIANGLES, mesh.count * 6, gl.UNSIGNED_SHORT, 0);
            if (flip > 0) trees += mesh.count;
          }
        gl.depthFunc(gl.LEQUAL);
        use(water);
        gl.bindVertexArray(null);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      return { calls, trees, triangles: (calls * ids.length) / 3 };
    },
  };
}
