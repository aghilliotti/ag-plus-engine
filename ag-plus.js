/*!MIT License

Copyright (c) 2026 AG+ Engine contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
var AGPlus=(()=>{var ye=Object.defineProperty;var Je=Object.getOwnPropertyDescriptor;var $e=Object.getOwnPropertyNames;var et=Object.prototype.hasOwnProperty;var Be=(r,t)=>{for(var i in t)ye(r,i,{get:t[i],enumerable:!0})},tt=(r,t,i,e)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of $e(t))!et.call(r,n)&&n!==i&&ye(r,n,{get:()=>t[n],enumerable:!(e=Je(t,n))||e.enumerable});return r};var rt=r=>tt(ye({},"__esModule",{value:!0}),r);var ht={};Be(ht,{Clock:()=>he,Cluster:()=>le,Instances:()=>ce,Resolution:()=>de,Simulation:()=>ue,basis:()=>Z,createRenderer:()=>dt,random:()=>fe,raycast:()=>Ze,screenRay:()=>je,spring:()=>We,stats:()=>Ke,sweepSphere:()=>Ye});var ce=class{count=0;constructor(t,i){if(!Number.isSafeInteger(i)||i<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(i*12)}clear(){return this.count=0,this}add(t,i=1,e=[0,0,0,1],n=[1,1,1,1]){let c=this.count*12;if(c>=this.data.length)throw RangeError("Instance batch full");let s=Math.hypot(...e);if(t.length!==3||!t.every(Number.isFinite)||!n.every(Number.isFinite)||e.length!==4||n.length!==4||!(s>0)||!Number.isFinite(s)||!(i>0)||!Number.isFinite(i))throw RangeError("Invalid transform");this.data.set(t,c),this.data[c+3]=i;for(let a=0;a<4;a++)this.data[c+4+a]=e[a]/s;return this.data.set(n,c+8),this.count++,this}};function Pe(r,t){let i=r.createVertexArray();r.bindVertexArray(i);function e(a,d,l){let h=r.createBuffer();return r.bindBuffer(a,h),r.bufferData(a,d,l),h}let n=e(r.ARRAY_BUFFER,t.mesh.vertices,r.STATIC_DRAW),c=e(r.ELEMENT_ARRAY_BUFFER,t.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let s=e(r.ARRAY_BUFFER,t.data.byteLength,r.DYNAMIC_DRAW);for(let a=1;a<=3;a++)r.enableVertexAttribArray(a),r.vertexAttribPointer(a,4,r.FLOAT,!1,48,(a-1)*16),r.vertexAttribDivisor(a,1);return r.bindVertexArray(null),{upload(){r.bindBuffer(r.ARRAY_BUFFER,s),r.bufferSubData(r.ARRAY_BUFFER,0,t.data,0,t.count*12)},draw(){r.bindVertexArray(i),r.drawElementsInstanced(r.TRIANGLES,t.mesh.indices.length,r.UNSIGNED_INT,0,t.count)},dispose(){r.deleteVertexArray(i);for(let a of[n,c,s])r.deleteBuffer(a)}}}var Ve=`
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
}`,Xe=`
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
}`;var le=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,i,e,n=0){let c=[t,i,e];for(let s=0;s<3;s++)this.lo[s]=Math.min(this.lo[s],c[s]),this.hi[s]=Math.max(this.hi[s],c[s]);return this.v.push(t,i,e,n),this.v.length/4-1}quad(t,i,e,n){this.i.push(t,i,e,t,e,n)}finish(){let t=this.lo.map((i,e)=>(this.hi[e]+i)/2);return{center:t,extent:t.map((i,e)=>this.hi[e]-i),radius:Math.hypot(...t.map((i,e)=>this.hi[e]-i)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function Z(r,t){let i=Math.sin(r),e=Math.cos(r),n=Math.sin(t),c=Math.cos(t);return[e,0,-i,-i*n,c,-e*n,i*c,n,e*c]}function fe(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function ke(r,t,i){let e=r.slice(6),n=[[...e,-.08],[-e[0],-e[1],-e[2],450]];for(let c of[-1,1])n.push([...e.map((s,a)=>s*t+c*r[a]),0],[...e.map((s,a)=>s*i+c*r[a+3]),0]);return n}function qe(r,t,i,e){let n=r.center,c=r.extent,s=n[0]-t[0],a=e*n[1]-t[1],d=n[2]-t[2];for(let l of i)if(l[0]*s+l[1]*a+l[2]*d+l[3]+Math.abs(l[0])*c[0]+Math.abs(l[1])*c[1]+Math.abs(l[2])*c[2]<-1e-4)return!1;return!0}function Oe(r,t,i){let e=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!e)throw Error("WebGL2 unavailable");let n=[],c=!1;function s(f,T){let p=e.createProgram();for(let[g,_]of[[e.VERTEX_SHADER,f],[e.FRAGMENT_SHADER,T]]){let y=e.createShader(g);if(e.shaderSource(y,i.header+_),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(p,y),e.deleteShader(y)}if(e.linkProgram(p),!e.getProgramParameter(p,e.LINK_STATUS))throw Error(e.getProgramInfoLog(p));let z={};for(let g of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])z[g]=e.getUniformLocation(p,g);return{p,...z}}let a=i.particleVertex&&s(i.particleVertex,i.particleFragment),d=new Float32Array(16),l=new Float32Array(12),h=new Float32Array(24),x=new Float32Array(24),b=new Float32Array(24),k=s(i.screen,i.sky),q=s(i.mesh,i.rock),w=s(i.waterVertex,i.sea),R=s(i.screen,i.composite),L=fe(34),I=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,I),e.texImage2D(e.TEXTURE_2D,0,e.RG8,256,256,0,e.RG,e.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>L()*256)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);function M(f=!0,T=!1){let p=e.createTexture(),z=e.createFramebuffer(),g=T?e.createTexture():f?e.createRenderbuffer():null;e.bindTexture(e.TEXTURE_2D,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);for(let _ of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,_,e.CLAMP_TO_EDGE);return{t:p,fb:z,depth:g,dispose(){e.deleteTexture(p),e.deleteFramebuffer(z),T?e.deleteTexture(g):f&&e.deleteRenderbuffer(g)},size(_,y){if(e.bindTexture(e.TEXTURE_2D,p),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,_,y,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,z),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,p,0),T){e.bindTexture(e.TEXTURE_2D,g),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,_,y,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null);for(let xe of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,xe,e.NEAREST);e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,g,0)}else f&&(e.bindRenderbuffer(e.RENDERBUFFER,g),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,_,y),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,g));if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let F=M(),A=M(!0,!!a),K,Q,N=e.createVertexArray();e.bindVertexArray(N);let U=0,O=0,S=t.map(f=>{let T={center:f.center,extent:f.extent,radius:f.radius,count:f.indices.length,start:U*4};return U+=f.indices.length,O+=f.vertices.length,T}),G=new Float32Array(O),J=new Uint32Array(U),H=0,ie=0;for(let f of t){G.set(f.vertices,H);for(let T of f.indices)J[ie++]=T+H/4;H+=f.vertices.length}function $(f,T){let p=e.createBuffer();n.push(p),e.bindBuffer(f,p),e.bufferData(f,T,e.STATIC_DRAW)}$(e.ARRAY_BUFFER,G),$(e.ELEMENT_ARRAY_BUFFER,J),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let D=e.getExtension("WEBGL_multi_draw"),B=new Int32Array(S.length),P=new Int32Array(S.length),W=null,V=null,Fe=0,Ae=0,pe=!1,C=new Map,ve;function oe({eye:f,yaw:T,pitch:p,fov:z,time:g,night:_,cull:y=!0,cache:xe=!0,effects:_e=!1,impacts:we=[],instances:ge=[],lights:X=[]}){if(c)throw Error("Renderer disposed");let E=r.width,u=r.height,ne=Z(T,p),Y=Math.tan(z*.5),Me=Y*E/u;(K!==E||Q!==u)&&(F.size(E>>1,u>>1),A.size(E,u),K=E,Q=u);let Ne=0,j=0,De=0;if(X.length>4)throw RangeError("At most four point lights");for(let o=0;o<X.length;o++){let{position:m,radius:v,color:Te}=X[o];if(!(v>0)||!Number.isFinite(v)||m.length!==3||Te.length!==3||!m.every(Number.isFinite)||!Te.every(Number.isFinite))throw RangeError("Invalid point light");d.set(m,4*o),d[4*o+3]=1/(v*v),l.set(Te,3*o)}let ee=0,ae=_e&&a?Math.min(6,we.length):0;for(let o=0;o<ae;o++){let m=we[o];h.set(m.point,4*o),h[4*o+3]=g-m.start,b.set(m.normal,4*o),b[4*o+3]=m.kind,m.kind===0&&(x.set(m.point,4*ee),x[4*ee+3]=g-m.start,ee++)}function se(o,m){e.useProgram(o.p),o.lampCount&&(e.uniform1i(o.lampCount,X.length),X.length&&(e.uniform4fv(o.lamps,d),e.uniform3fv(o.radiance,l))),o===w?(e.uniform1i(o.impactCount,ee),ee&&e.uniform4fv(o.sources,x)):o===a&&ae&&(e.uniform4fv(o.sources,h),e.uniform4fv(o.normals,b)),e.uniform1i(o.noiseMap,1),e.uniform1i(o.tex,0),e.uniform3fv(o.eye,f),e.uniformMatrix3fv(o.basis,!1,ne),e.uniform2f(o.lens,Me,Y),e.uniform1f(o.flip,m),e.uniform1f(o.time,g),e.uniform1f(o.phase,_)}function Ee(o,m){se(o,m),e.bindVertexArray(null),e.drawArrays(e.TRIANGLES,0,3),j++}let ze=[...f,T,p,z,_,E,u,y].join(",");for(let[o,m]of C)ge.includes(o)||(m.dispose(),C.delete(o));let te=0;for(let o of ge)o.count&&(ve??=s(Ve,Xe),C.has(o)||C.set(o,Pe(e,o)),C.get(o).upload(),te+=o.mesh.indices.length/3*o.count);let re=!te&&!X.length&&xe&&W===ze;W=te||X.length?null:ze;let Ie=ke(ne,Me,Y),Ue=Math.max(1,Math.min(u>>1,Math.ceil((.5-.5*Math.tan(p)/Y+.133)*(u>>1))+2)),Se=Ie.slice(),Qe=Y*(2*Ue/(u>>1)-1);if(Se[3]=[...ne.slice(6).map((o,m)=>o*Qe-ne[m+3]),1e-4],!re)for(let o of[-1,1]){e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,o<0?F.fb:A.fb),e.viewport(0,0,o<0?E>>1:E,o<0?u>>1:u),y&&o<0&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,E>>1,Ue)),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.bindVertexArray(N),se(q,o),e.enable(e.CULL_FACE),e.frontFace(o>0?e.CCW:e.CW);let m=0;for(let v of S)y&&!qe(v,f,o<0?Se:Ie,o)||(De++,Ne+=v.count/3,m&&B[m-1]+P[m-1]*4===v.start?P[m-1]+=v.count:(B[m]=v.start,P[m++]=v.count));if(m&&D)D.multiDrawElementsWEBGL(e.TRIANGLES,P,0,e.UNSIGNED_INT,B,0,m),j++;else for(let v=0;v<m;v++)e.drawElements(e.TRIANGLES,P[v],e.UNSIGNED_INT,B[v]),j++;if(e.disable(e.CULL_FACE),te){se(ve,o);for(let v of ge)v.count&&(C.get(v).draw(),j++)}e.depthFunc(e.LEQUAL),Ee(k,o),e.depthFunc(e.LESS),e.disable(e.SCISSOR_TEST)}re&&(e.bindFramebuffer(e.FRAMEBUFFER,A.fb),e.enable(e.DEPTH_TEST)),e.depthMask(!1),e.bindTexture(e.TEXTURE_2D,F.t),Ee(w,1),e.depthMask(!0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.DEPTH_TEST),e.bindTexture(e.TEXTURE_2D,A.t),e.useProgram(R.p),e.uniform2f(R.px,1/E,1/u);let Ce=Math.max(0,Math.min(u,Math.ceil(u*(.5-.5*Math.tan(p)/Y))+19));re||(pe=!1);let Le=re&&Ce<u*.78;Le&&(V||(V=M(!1)),(Fe!==E||Ae!==u)&&(V.size(E,u),Fe=E,Ae=u),e.bindFramebuffer(e.FRAMEBUFFER,V.fb),e.bindTexture(e.TEXTURE_2D,A.t),pe&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,E,Ce))),Ee(R,1),Le&&(e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,E,u,0,0,E,u,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),pe=!0);let be=0;return _e&&a&&(se(a,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,A.depth),e.uniform1i(a.surfaceDepth,2),e.uniform1f(a.viewportHeight,u),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),be=3072+ae*1024,e.drawArrays(e.POINTS,0,be),j++,e.disable(e.BLEND),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE0)),{points:be,active:ae,cached:re,dynamicTriangles:2*te,triangles:Ne,batches:j,visible:De,available:S.length*2,fullTriangles:U*2/3,multidraw:!!D}}return oe.releaseInstances=()=>{for(let f of C.values())f.dispose();C.clear()},oe.dispose=()=>{if(!c){c=!0,oe.releaseInstances(),e.useProgram(null),e.bindVertexArray(null),e.deleteVertexArray(N);for(let f of n)e.deleteBuffer(f);for(let f of[A,F,V])f?.dispose();for(let f of[a,ve,q,w,k,R])f&&e.deleteProgram(f.p);e.deleteTexture(I)}},oe}var Re={};Be(Re,{composite:()=>mt,header:()=>ot,mesh:()=>st,particleFragment:()=>He,particleVertex:()=>Ge,ray:()=>me,rock:()=>ct,screen:()=>nt,sea:()=>ft,sky:()=>at,waterVertex:()=>lt});var Ge=`
uniform vec4 sources[6],normals[6];
uniform float viewportHeight;
out vec4 tint;
float hash(float x){
 uint n=uint(x);n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;n^=n>>16;
 return float(n)*2.3283064365386963e-10;
}
void main(){
 int id=gl_VertexID;
 float i=float(id<3072?id+1:3073+id%1024);
 float a=hash(i*7.),b=hash(i*7.+1.),c=hash(i*7.+2.),d=hash(i*7.+3.);
 float angle=a*6.283185;
 vec3 p;
 vec3 warm=vec3(1.,.51,.12),cool=vec3(.12,.72,1.);
 vec3 hue=mix(warm,cool,phase);
 float size,alpha;
 if(id<2048){
  // Vary orbital inclination and speed across several asymmetric streams.
  float theta=angle+time*(.18+.055*b);
  float r=11.6+1.6*sin(theta*3.+time*.45)+.42*(c-.5)+b*b*b*2.;
  p=vec3(r*cos(theta),10.+r*sin(theta),44.+3.5*sin(2.*theta+.55*time)+1.2*(d-.5));
  p.z+=.17*p.x;
  size=.10+.26*pow(d,6.);
  alpha=(.15+.79*pow(c,3.))*(.54+.46*sin(time*2.5+31.*b));
 }else if(id<3072){
  p=vec3((a-.5)*26.+sin(time*.43+b*8.),.3+b*b*10.+.28*sin(angle+time*.9),c*70.-3.);
  size=.024+.048*d;
  alpha=.6*pow(.5+.5*sin(d*29.+time*1.3),2.);
 }else{
  int k=(id-3072)/1024;
  vec4 e=sources[k];float kind=normals[k].w;
  float age=max(.0,e.w-.09*d);
  float life=.35+1.55*b;
  vec3 N=normalize(normals[k].xyz);
  vec3 T=normalize(cross(N,abs(N.y)>.9?vec3(1,0,0):vec3(0,1,0)));
  vec3 B=cross(N,T);
  vec3 radial=cos(angle)*T+sin(angle)*B;
  float speed=kind==0.?5.:kind==1.?8.:13.;
  vec3 velocity=speed*(radial*(.12+.74*b)+N*(.1+.93*c));
  if(kind==3.)velocity=radial*speed*(.4+.56*c)+N*speed*(b-.5);
  p=e.xyz+.035*N+velocity*age;
  p.y-=4.905*age*age;
  if(kind==2.&&id%4!=0){
    float arc=atan(e.y-10.,e.x)+(b-.5)*min(6.283,age*14.);
    float r=8.6+age*(c-.5)*6.;
    p=vec3(r*cos(arc),10.+r*sin(arc),44.+(d-.5)*age*10.);
    p.z+=.17*p.x;
  }
  hue=kind==0.?mix(vec3(.08,.73,1.),vec3(.8,.96,1.),b):mix(hue,vec3(1.,.95,.72),.4*c);
  size=(.05+.19*d)*(kind>=2.?1.6:kind==0.?.55:.76);
  alpha=(1.-smoothstep(.0,life,age))*(.55+.55*d)*(kind==0.?.48:1.);
 }
 vec3 q=transpose(basis)*(p-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
 gl_PointSize=clamp(viewportHeight*size/(lens.y*max(.25,q.z)),1.,54.);
 if(p.y<0.||q.z<.35||alpha<.018)gl_Position=vec4(2.,2.,2.,1.);
 tint=vec4(hue,alpha*smoothstep(.35,1.5,q.z));
}`,He=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var ot=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec4 lamps[4];
uniform vec3 radiance[4];
uniform highp int lampCount;
vec3 localLight(vec3 p,vec3 N){
 vec3 c=vec3(0.);
 for(int i=0;i<lampCount;i++){
  vec3 d=lamps[i].xyz-p;
  float r2=dot(d,d);
  float falloff=max(0.,1.-r2*lamps[i].w);
  c+=radiance[i]*falloff*falloff*max(0.,dot(d,N))*inversesqrt(max(.0001,r2));
 }
 return c;
}
uniform mat3 basis;
uniform vec2 lens;
uniform float flip,time,phase;
float night;
float otherSide(vec3 origin,vec3 dir,float limit){
 float den=dir.z-.17*dir.x;
 float hit=(44.-origin.z+.17*origin.x)/(abs(den)<.00001?.00001:den);
 vec2 local=origin.xy+dir.xy*hit-vec2(0.,10.);
 float inside=step(0.,hit)*step(hit,limit)*(1.-smoothstep(8.64,8.82,length(local)));
 return mix(phase,1.-phase,inside);
}
uniform sampler2D tex,noiseMap;
const float near=.08, far=450.;
float clipZ(float d){return ((far+near)*d-2.*far*near)/(far-near);}
float n(vec2 p){return texture(noiseMap,p/256.).r;}
float fbm(vec2 p){return n(p)*.54+n(p*2.17)*.26+n(p*4.55)*.14+n(p*9.1)*.06;}
vec3 sunDir(){return normalize(vec3(-.385,.161,1.));}
vec3 fog(){return mix(vec3(.91,.72,.55),vec3(.19,.33,.57),night);}
vec3 lightColor(){return mix(vec3(1.,.54,.22),vec3(.16,.66,1.),night);}
`,nt=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,me=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,at=me+`
void main(){
 vec3 rd=direction();rd.y*=flip;
 night=otherSide(eye*vec3(1.,flip,1.),rd,500.);
 float height=max(0.,rd.y);
 vec3 skyTop=mix(vec3(.062,.275,.43),vec3(.008,.018,.058),night);
 float sd=distance(rd,sunDir());
 vec3 c=mix(fog(),skyTop,1.-exp(-height*4.));
 vec2 coord=rd.xz/(height+.065);
 float cloud=fbm(coord*vec2(1.7,6.)+vec2(0.,44.));
 c=mix(c,mix(vec3(1.,.81,.69),vec3(.15,.23,.34),night),smoothstep(.44,.87,cloud)*.75);
 c+=lightColor()*(.11/(sd+.17)+.34*exp(-sd*6.));
 c+=vec3(1.,.87,.69)*(1.-night)*exp(-sd*17.)*.45;
 c+=vec3(1.,.98,.88)*(1.-smoothstep(.047,.049,sd));
 vec2 star=floor(rd.xy*710./max(.1,abs(rd.z)));
 c+=night*step(.997,n(star+.5))*smoothstep(.08,.25,height);
 float curtain=fbm(vec2(coord.x*.8,coord.y*.48));
 float wave=height-.45-.12*sin(coord.x*2.+curtain*4.);
 c+=night*vec3(.04,.59,.38)*exp(-abs(wave)*9.)*smoothstep(.36,.8,curtain);
 if(night>.001){
  vec2 st=vec2(atan(rd.x,rd.z),asin(clamp(rd.y,-1.,1.)));
  float mist=fbm(st*14.+vec2(71.,55.));
  vec3 deep=mix(vec3(.005,.013,.055),vec3(.27,.083,.47),smoothstep(.31,.87,mist));
  deep+=vec3(.04,.52,.8)*pow(1.-abs(sin(st.x*3.+st.y*8.+mist)),5.)*mist;
  deep+=step(.991,n(floor(st*540.)+.5))*.8;
  vec3 axis=normalize(vec3(.008,.203,1.));
  vec3 tangent=normalize(cross(vec3(0,1,0),axis));
  vec2 delta=vec2(dot(rd,tangent),dot(rd,cross(axis,tangent)))/.099;
  delta=mat2(.951,-.309,.309,.951)*delta;
  float r=length(delta);
  float ring=length(vec2(delta.x,delta.y*4.9));
  if(dot(rd,axis)>0.){
   deep+=vec3(.025,.36,.75)*exp(-abs(1.-r)*8.);
   if(r<=1.){
    vec3 norm=vec3(delta,sqrt(max(0.,1.-r*r)));
    float lat=norm.y+.16*norm.z+.11*norm.x;
    float storm=fbm(norm.xy*vec2(4.,25.)+vec2(norm.z*6.,lat*18.));
    float bands=.5+.5*sin(43.*lat+storm*5.);
    vec3 marble=mix(vec3(.06,.22,.43),vec3(.76,.9,.93),.24*bands+.64*storm);
    float lambert=max(0.,dot(norm,normalize(vec3(-.87,.6,.12))));
    deep=marble*(lambert*1.46+.085)+vec3(.19,.55,.9)*pow(r,12.);
   }
   if(ring>1.23&&ring<2.07&&(r>1.||delta.y<0.)){
    float dust=.51+.18*sin(65.*ring)+.14*sin(177.*ring);
    dust*=smoothstep(1.23,1.35,ring)*(1.-smoothstep(1.86,2.07,ring))*smoothstep(.009,.023,abs(ring-1.61));
    deep=mix(deep,vec3(.76,.93,1.),dust);
   }
  }
  c=mix(c,deep,night*smoothstep(.025,.155,height));
 }
 result=vec4(c,1.);
}`,st=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,ct=`
in vec3 pos;
flat in float material;
out vec4 result;
void main(){
 night=phase;
 vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));

 vec3 V=normalize(eye*vec3(1.,flip,1.)-pos);
 if(dot(normal,V)<0.)normal=-normal;
 vec3 L=sunDir();
 float d=distance(eye*vec3(1.,flip,1.),pos);
 if(material<1.5)night=otherSide(eye*vec3(1.,flip,1.),-V,d);
 vec2 stone=pos.xz+pos.y*vec2(.28,1.9);
 float grit=fbm(stone*4.);
 float coarse=fbm(stone*.53);
 float direct=max(0.,dot(normal,L));
 float occlusion=.36+.64*smoothstep(-1.,6.,pos.y);
 float rim=pow(max(0.,1.-abs(dot(normal,V))),4.);
 float spec=pow(max(0.,dot(normal,normalize(V+L))),42.);
 vec3 c;
 if(material<1.5){
 float snow=smoothstep(13.,21.,pos.y+coarse*9.-5.)*smoothstep(.12,.74,normal.y);
 vec3 base=mix(vec3(.065,.118,.164),vec3(.4,.45,.48),grit*coarse);
 base=mix(base,vec3(.76,.85,.92),snow);
 c=base*(.32+.55*max(0.,normal.y))*occlusion*(1.-night*.59);
 c+=lightColor()*direct*occlusion*(.23+snow*.55)*(.48+grit);
 c+=lightColor()*(.07*rim+spec*.6);
 }else{
 float lines=sin(pos.y*88.+pos.x*111.)*.014;
 c=vec3(.095,.13,.17)*(.47+max(normal.y,0.)*.76+grit*.48)+lines;
 c+=lightColor()*(.52*direct+spec+.15*rim);
 if(material==4.)c+=vec3(.12,.116,.099)*(.6+.55*normal.y);
 if(material==3.)c=mix(vec3(1.6,.86,.28),vec3(.24,1.15,1.6),night);
 }
 c+=localLight(pos,normal);
 float haze=1.-exp(-max(0.,d-19.)*.0105);
 if(night>.01 && material<1.5){
 vec3 crystal=vec3(.08,.6,.86)*smoothstep(.68,.94,grit)*smoothstep(.21,.76,coarse);
 c+=night*crystal*.64;
 }
 if(material>1.5)haze*=.23;
 vec3 air=mix(fog(),vec3(.39,.61,.72)*(1.-.71*night),smoothstep(3.,33.,pos.y));
 air+=lightColor()*pow(max(0.,dot(-V,L)),18.)*.46;
 c=mix(c,air,haze);
 if(night>.01&&material<1.5){
 float d2=distance(normalize(-V),normalize(vec3(.008,.203,1.)));
 c+=vec3(.05,.34,.58)*night*exp(-d2*9.)*smoothstep(48.,128.,d);
 }
 float radius=length(pos.xy-vec2(0.,10.));
 c+=lightColor()*.65*exp(-abs(radius-8.8)*1.6-abs(pos.z-44.-pos.x*.17)*.32);
 result=vec4(c,1.);
}`,lt=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,ft=me+`
uniform vec4 sources[6];
uniform int impactCount;
void main(){
 night=phase;vec3 rd=direction();

 float t=-eye.y/rd.y;
 vec3 p=eye+rd*t;

 vec2 q=p.xz*vec2(2.,13.);
 vec2 flow=vec2(time*.34,-time*1.3);
 vec2 rip=vec2(fbm(q+flow),fbm(q*1.78-flow+20.))-.5;
 rip+=.32*(texture(noiseMap,(q*5.+flow)*.00390625).rg-.5);
 float foam=0.;
 for(int j=0;j<impactCount;j++){
  vec2 delta=p.xz-sources[j].xz;
  float age=sources[j].w, r0=length(delta), wave=r0-age*3.5;
  if(abs(wave)>4.)continue;
  float env=exp(-abs(wave)*2.-age*1.35);
  rip+=delta/max(.01,r0)*sin(wave*14.)*env*.64;
  foam+=env*(.5+.5*cos(wave*14.));
 }
 if(impactCount>0)rip=clamp(rip,-.66,.66);
 vec2 offset=rip*vec2(.038,.16)*(.25+smoothstep(.01,.44,-rd.y));
 vec3 r=texture(tex,uv+offset).rgb;
 float fresnel=pow(1.+rd.y,3.);
 vec3 c=mix(vec3(.016,.126,.168)*(1.-night*.53),r,.32+.64*fresnel);
 vec3 R=normalize(vec3(rd.x+rip.x*.12,-rd.y+rip.y*.79,rd.z));
 c+=lightColor()*pow(max(0.,dot(R,sunDir())),1250.)*1.8;
 c+=.34*localLight(p,normalize(vec3(rip.x,1.,rip.y)));
 c+=foam*vec3(.33,.86,1.);
 c+=lightColor()*.2*exp(-abs(p.x)*.35-abs(p.z-44.)*.14);
 result=vec4(c,1.);
}`,mt=me+`
uniform vec2 px;
void main(){
 night=phase;vec3 c=texture(tex,uv).rgb;
 vec3 glow=vec3(0.);
 for(int i=0;i<12;i++){
 float a=float(i)*2.4;
 vec2 v=vec2(cos(a),sin(a))*(1.+float(i)*1.45);
 glow+=max(vec3(0.),texture(tex,uv+v*px).rgb-.69);
 }
 c+=glow*.078;
 float gate=eye.z-44.-eye.x*.17;
 float pulse=exp(-abs(gate)*.93)*exp(-.04*dot(eye.xy-vec2(0.,10.),eye.xy-vec2(0.,10.)));
 c+=pulse*lightColor()*(.23+dot(uv-.5,uv-.5)*1.4);
 c=(c-.35)*1.105+.35;
 c*=1.-.23*dot(uv-.5,uv-.5);
 c+=.018*(n(gl_FragCoord.xy)-.5);
 result=vec4(c,1.);
}`;var ue=class{tick=0;pending=0;dropped=0;constructor(t,{hz:i=60,capacity:e=3600,playback:n=null}={}){if(typeof t!="function"||!Number.isSafeInteger(i)||i<1||i>1e3||!Number.isSafeInteger(e)||e<1)throw RangeError("Invalid simulation settings");if(n!==null&&(!(n instanceof Int8Array)||n.length!==e||n.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=i,this.replaying=n!==null,this.tape=n?n.slice():new Int8Array(e)}get done(){return this.tick===this.tape.length}advance(t,i=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let e=Math.min(t,.25);this.dropped+=t-e,this.pending+=e*this.hz;let n=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let c=typeof i=="function"?i(this.tick):i;if(!Number.isFinite(c))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,c))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,n++,this.pending=Math.max(0,this.pending-1)}return n}recording(){return this.tape.slice(0,this.tick)}};function We(r,t,i,e,n){let c=r-i,s=t+e*c,a=Math.exp(-e*n);return[i+(c+n*s)*a,(t-e*n*s)*a]}function Ye(r,t,i,e){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid radius");let n=0,c=0,s=-e*e;for(let l=0;l<3;l++){let h=t[l]-r[l],x=r[l]-i[l];n+=h*h,c+=h*x,s+=x*x}if(s<=0)return 0;let a=c*c-n*s;if(c>=0||a<0)return null;let d=s/(-c+Math.sqrt(a));return d<=1?d:null}function je({yaw:r,pitch:t,fov:i},e,n,c){let s=Z(r,t),a=Math.tan(i*.5),d=(2*n-1)*a*e,l=(1-2*c)*a,h=Math.hypot(d,l,1);return[0,1,2].map(x=>(s[x]*d+s[x+3]*l+s[x+6])/h)}function ut({center:r,extent:t},i,e,n){let c=0,s=n;for(let a=0;a<3;a++){let d=r[a]-i[a];if(Math.abs(e[a])<1e-10){if(Math.abs(d)>t[a]+1e-5)return!1;continue}let l=(d-t[a]-1e-5)/e[a],h=(d+t[a]+1e-5)/e[a];if(c=Math.max(c,Math.min(l,h)),s=Math.min(s,Math.max(l,h)),s<c)return!1}return!0}function Ze(r,t,i,e=450){let n=null,[c,s,a]=i;for(let d of r){if(!ut(d,t,i,e))continue;let{vertices:l,indices:h}=d;for(let x=0;x<h.length;x+=3){let b=4*h[x],k=4*h[x+1],q=4*h[x+2],w=l[k]-l[b],R=l[k+1]-l[b+1],L=l[k+2]-l[b+2],I=l[q]-l[b],M=l[q+1]-l[b+1],F=l[q+2]-l[b+2],A=s*F-a*M,K=a*I-c*F,Q=c*M-s*I,N=w*A+R*K+L*Q;if(Math.abs(N)<1e-9)continue;let U=t[0]-l[b],O=t[1]-l[b+1],S=t[2]-l[b+2],G=(A*U+K*O+Q*S)/N;if(G<0||G>1)continue;let J=O*L-S*R,H=S*w-U*L,ie=U*R-O*w,$=(c*J+s*H+a*ie)/N;if($<0||G+$>1)continue;let D=(I*J+M*H+F*ie)/N;if(D<.08||D>=e)continue;let B=[R*F-L*M,L*I-w*F,w*M-R*I],P=Math.hypot(...B)*Math.sign(N);e=D,n={distance:D,normal:B.map(W=>W/P),material:l[b+3],point:t.map((W,V)=>W+D*i[V])}}}return n}function Ke(r){if(!r.length)return null;let t=[...r].sort((e,n)=>e-n),i=r.reduce((e,n)=>e+n,0)/r.length;return{frames:r.length,fps:1e3/i,meanMs:i,p95Ms:t[Math.ceil(t.length*.95)-1]}}var de=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},he=class{remainder=0;advance(t,i){let e=.016666666666666666;for(this.remainder+=Math.min(.1,t);this.remainder>=e;)i(e),this.remainder-=e}};function dt(r,t=[]){return Oe(r,t,Re)}return rt(ht);})();
