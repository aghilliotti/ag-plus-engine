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
var AGPlus=(()=>{var _e=Object.defineProperty;var et=Object.getOwnPropertyDescriptor;var tt=Object.getOwnPropertyNames;var rt=Object.prototype.hasOwnProperty;var Xe=(r,t)=>{for(var i in t)_e(r,i,{get:t[i],enumerable:!0})},it=(r,t,i,e)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of tt(t))!rt.call(r,n)&&n!==i&&_e(r,n,{get:()=>t[n],enumerable:!(e=et(t,n))||e.enumerable});return r};var nt=r=>it(_e({},"__esModule",{value:!0}),r);var vt={};Xe(vt,{Clock:()=>ve,Cluster:()=>le,Instances:()=>me,Resolution:()=>pe,Simulation:()=>he,basis:()=>Z,createRenderer:()=>pt,random:()=>fe,raycast:()=>Qe,screenRay:()=>Ke,spring:()=>je,stats:()=>Je,sweepSphere:()=>Ze});var le=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,i,e,n=0){let l=[t,i,e];for(let c=0;c<3;c++)this.lo[c]=Math.min(this.lo[c],l[c]),this.hi[c]=Math.max(this.hi[c],l[c]);return this.v.push(t,i,e,n),this.v.length/4-1}quad(t,i,e,n){this.i.push(t,i,e,t,e,n)}finish(){let t=this.lo.map((i,e)=>(this.hi[e]+i)/2);return{center:t,extent:t.map((i,e)=>this.hi[e]-i),radius:Math.hypot(...t.map((i,e)=>this.hi[e]-i)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function Z(r,t){let i=Math.sin(r),e=Math.cos(r),n=Math.sin(t),l=Math.cos(t);return[e,0,-i,-i*n,l,-e*n,i*l,n,e*l]}function fe(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function ke(r,t,i){let e=r.slice(6),n=[[...e,-.08],[-e[0],-e[1],-e[2],450]];for(let l of[-1,1])n.push([...e.map((c,s)=>c*t+l*r[s]),0],[...e.map((c,s)=>c*i+l*r[s+3]),0]);return n}function ue(r,t,i,e){let n=r.center,l=r.extent,c=n[0]-t[0],s=e*n[1]-t[1],p=n[2]-t[2];for(let o of i)if(o[0]*c+o[1]*s+o[2]*p+o[3]+Math.abs(o[0])*l[0]+Math.abs(o[1])*l[1]+Math.abs(o[2])*l[2]<-1e-4)return!1;return!0}var me=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(t=64){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid page size");let{center:i,extent:e}=this.mesh,n=this.data,l=(s,p,o,m,f,u,x)=>{let g=n[f+m]+n[f+3]*(s*i[0]+p*i[1]+o*i[2]),v=n[f+3]*(Math.abs(s)*e[0]+Math.abs(p)*e[1]+Math.abs(o)*e[2])+.001;u[m]=Math.min(u[m],g-v),x[m]=Math.max(x[m],g+v)},c=[];for(let s=0;s<this.count;s+=t){let p=Math.min(this.count,s+t),o=[1/0,1/0,1/0],m=[-1/0,-1/0,-1/0];for(let f=12*s;f<12*p;f+=12){let u=n[f+4],x=n[f+5],g=n[f+6],v=n[f+7];l(1-2*(x*x+g*g),2*(u*x-v*g),2*(u*g+v*x),0,f,o,m),l(2*(u*x+v*g),1-2*(u*u+g*g),2*(x*g-v*u),1,f,o,m),l(2*(u*g-v*x),2*(x*g+v*u),1-2*(u*u+x*x),2,f,o,m)}c.push({start:s,count:p-s,center:o.map((f,u)=>(f+m[u])*.5),extent:o.map((f,u)=>(m[u]-f)*.5)})}return this.pages=c,this}constructor(t,i){if(!Number.isSafeInteger(i)||i<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(i*12)}clear(){return this.pages=null,this.count=0,this}add(t,i=1,e=[0,0,0,1],n=[1,1,1,1]){let l=this.count*12;if(l>=this.data.length)throw RangeError("Instance batch full");let c=Math.hypot(...e);if(t.length!==3||!t.every(Number.isFinite)||!n.every(Number.isFinite)||e.length!==4||n.length!==4||!(c>0)||!Number.isFinite(c)||!(i>0)||!Number.isFinite(i))throw RangeError("Invalid transform");this.pages=null,this.data.set(t,l),this.data[l+3]=i;for(let s=0;s<4;s++)this.data[l+4+s]=e[s]/c;return this.data.set(n,l+8),this.count++,this}};function qe(r,t){let i=r.createVertexArray();r.bindVertexArray(i);function e(o,m,f){let u=r.createBuffer();return r.bindBuffer(o,u),r.bufferData(o,m,f),u}let n=e(r.ARRAY_BUFFER,t.mesh.vertices,r.STATIC_DRAW),l=e(r.ELEMENT_ARRAY_BUFFER,t.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let c=e(r.ARRAY_BUFFER,t.data.byteLength,r.DYNAMIC_DRAW);for(let o=1;o<=3;o++)r.enableVertexAttribArray(o),r.vertexAttribDivisor(o,1);r.bindVertexArray(null);let s=null,p=-1;return{upload(o=!0){return o&&t.pages&&t.pages===s?0:(r.bindBuffer(r.ARRAY_BUFFER,c),r.bufferSubData(r.ARRAY_BUFFER,0,t.data,0,t.count*12),s=t.pages,t.count*48)},draw(o,m,f,u){r.bindVertexArray(i),r.bindBuffer(r.ARRAY_BUFFER,c);function x(y,M){if(p!==y){for(let w=1;w<=3;w++)r.vertexAttribPointer(w,4,r.FLOAT,!1,48,y*48+(w-1)*16);p=y}r.drawElementsInstanced(r.TRIANGLES,t.mesh.indices.length,r.UNSIGNED_INT,0,M),u.calls++,u.submitted+=M,u.triangles+=M*t.mesh.indices.length/3}if(!t.pages||!m){x(0,t.count);return}let g=0,v=0;for(let y of t.pages)ue(y,o,m,f)?(v||(g=y.start),v+=y.count):v&&(x(g,v),v=0);v&&x(g,v)},dispose(){r.deleteVertexArray(i);for(let o of[n,l,c])r.deleteBuffer(o)}}}var Oe=`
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
}`,Ge=`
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
}`;function He(r,t,i){let e=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!e)throw Error("WebGL2 unavailable");let n=[],l=!1;function c(d,_){let b=e.createProgram();for(let[R,D]of[[e.VERTEX_SHADER,d],[e.FRAGMENT_SHADER,_]]){let A=e.createShader(R);if(e.shaderSource(A,i.header+D),e.compileShader(A),!e.getShaderParameter(A,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(A));e.attachShader(b,A),e.deleteShader(A)}if(e.linkProgram(b),!e.getProgramParameter(b,e.LINK_STATUS))throw Error(e.getProgramInfoLog(b));let B={};for(let R of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])B[R]=e.getUniformLocation(b,R);return{p:b,...B}}let s=i.particleVertex&&c(i.particleVertex,i.particleFragment),p=new Float32Array(16),o=new Float32Array(12),m=new Float32Array(24),f=new Float32Array(24),u=new Float32Array(24),x=c(i.screen,i.sky),g=c(i.mesh,i.rock),v=c(i.waterVertex,i.sea),y=c(i.screen,i.composite),M=fe(34),w=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,w),e.texImage2D(e.TEXTURE_2D,0,e.RG8,256,256,0,e.RG,e.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>M()*256)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);function z(d=!0,_=!1){let b=e.createTexture(),B=e.createFramebuffer(),R=_?e.createTexture():d?e.createRenderbuffer():null;e.bindTexture(e.TEXTURE_2D,b),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);for(let D of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,D,e.CLAMP_TO_EDGE);return{t:b,fb:B,depth:R,dispose(){e.deleteTexture(b),e.deleteFramebuffer(B),_?e.deleteTexture(R):d&&e.deleteRenderbuffer(R)},size(D,A){if(e.bindTexture(e.TEXTURE_2D,b),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,D,A,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,B),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,b,0),_){e.bindTexture(e.TEXTURE_2D,R),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,D,A,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null);for(let Ee of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,Ee,e.NEAREST);e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,R,0)}else d&&(e.bindRenderbuffer(e.RENDERBUFFER,R),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,D,A),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,R));if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let N=z(),I=z(!0,!!s),K,Q,U=e.createVertexArray();e.bindVertexArray(U);let C=0,O=0,L=t.map(d=>{let _={center:d.center,extent:d.extent,radius:d.radius,count:d.indices.length,start:C*4};return C+=d.indices.length,O+=d.vertices.length,_}),G=new Float32Array(O),J=new Uint32Array(C),H=0,ie=0;for(let d of t){G.set(d.vertices,H);for(let _ of d.indices)J[ie++]=_+H/4;H+=d.vertices.length}function $(d,_){let b=e.createBuffer();n.push(b),e.bindBuffer(d,b),e.bufferData(d,_,e.STATIC_DRAW)}$(e.ARRAY_BUFFER,G),$(e.ELEMENT_ARRAY_BUFFER,J),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let S=e.getExtension("WEBGL_multi_draw"),V=new Int32Array(L.length),X=new Int32Array(L.length),W=null,k=null,Me=0,Ne=0,xe=!1,P=new Map,ge;function ne({eye:d,yaw:_,pitch:b,fov:B,time:R,night:D,cull:A=!0,cache:Ee=!0,effects:Ie=!1,impacts:De=[],instances:be=[],instancePaging:ze=!0,lights:q=[]}){if(l)throw Error("Renderer disposed");let F=r.width,E=r.height,oe=Z(_,b),Y=Math.tan(B*.5),Ue=Y*F/E;(K!==F||Q!==E)&&(N.size(F>>1,E>>1),I.size(F,E),K=F,Q=E);let Se=0,ee=0,Be=0;if(q.length>4)throw RangeError("At most four point lights");for(let a=0;a<q.length;a++){let{position:h,radius:T,color:Ae}=q[a];if(!(T>0)||!Number.isFinite(T)||h.length!==3||Ae.length!==3||!h.every(Number.isFinite)||!Ae.every(Number.isFinite))throw RangeError("Invalid point light");p.set(h,4*a),p[4*a+3]=1/(T*T),o.set(Ae,3*a)}let te=0,ae=Ie&&s?Math.min(6,De.length):0;for(let a=0;a<ae;a++){let h=De[a];m.set(h.point,4*a),m[4*a+3]=R-h.start,u.set(h.normal,4*a),u[4*a+3]=h.kind,h.kind===0&&(f.set(h.point,4*te),f[4*te+3]=R-h.start,te++)}function se(a,h){e.useProgram(a.p),a.lampCount&&(e.uniform1i(a.lampCount,q.length),q.length&&(e.uniform4fv(a.lamps,p),e.uniform3fv(a.radiance,o))),a===v?(e.uniform1i(a.impactCount,te),te&&e.uniform4fv(a.sources,f)):a===s&&ae&&(e.uniform4fv(a.sources,m),e.uniform4fv(a.normals,u)),e.uniform1i(a.noiseMap,1),e.uniform1i(a.tex,0),e.uniform3fv(a.eye,d),e.uniformMatrix3fv(a.basis,!1,oe),e.uniform2f(a.lens,Ue,Y),e.uniform1f(a.flip,h),e.uniform1f(a.time,R),e.uniform1f(a.phase,D)}function Te(a,h){se(a,h),e.bindVertexArray(null),e.drawArrays(e.TRIANGLES,0,3),ee++}let Ce=[...d,_,b,B,D,F,E,A].join(",");for(let[a,h]of P)be.includes(a)||(h.dispose(),P.delete(a));let j={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ce=0;for(let a of be)a.count&&(ge??=c(Oe,i.instanceFragment??Ge),P.has(a)||P.set(a,qe(e,a)),j.uploadedBytes+=P.get(a).upload(ze),j.possible+=2*a.count,ce+=a.mesh.indices.length/3*a.count);let re=!ce&&!q.length&&Ee&&W===Ce;W=ce||q.length?null:Ce;let ye=ke(oe,Ue,Y),Le=Math.max(1,Math.min(E>>1,Math.ceil((.5-.5*Math.tan(b)/Y+.133)*(E>>1))+2)),Re=ye.slice(),$e=Y*(2*Le/(E>>1)-1);if(Re[3]=[...oe.slice(6).map((a,h)=>a*$e-oe[h+3]),1e-4],!re)for(let a of[-1,1]){e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,a<0?N.fb:I.fb),e.viewport(0,0,a<0?F>>1:F,a<0?E>>1:E),A&&a<0&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,F>>1,Le)),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.bindVertexArray(U),se(g,a),e.enable(e.CULL_FACE),e.frontFace(a>0?e.CCW:e.CW);let h=0;for(let T of L)A&&!ue(T,d,a<0?Re:ye,a)||(Be++,Se+=T.count/3,h&&V[h-1]+X[h-1]*4===T.start?X[h-1]+=T.count:(V[h]=T.start,X[h++]=T.count));if(h&&S)S.multiDrawElementsWEBGL(e.TRIANGLES,X,0,e.UNSIGNED_INT,V,0,h),ee++;else for(let T=0;T<h;T++)e.drawElements(e.TRIANGLES,X[T],e.UNSIGNED_INT,V[T]),ee++;if(e.disable(e.CULL_FACE),ce){se(ge,a);for(let T of be)T.count&&P.get(T).draw(d,A&&ze?a<0?Re:ye:null,a,j)}e.depthFunc(e.LEQUAL),Te(x,a),e.depthFunc(e.LESS),e.disable(e.SCISSOR_TEST)}re&&(e.bindFramebuffer(e.FRAMEBUFFER,I.fb),e.enable(e.DEPTH_TEST)),e.depthMask(!1),e.bindTexture(e.TEXTURE_2D,N.t),Te(v,1),e.depthMask(!0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.DEPTH_TEST),e.bindTexture(e.TEXTURE_2D,I.t),e.useProgram(y.p),e.uniform2f(y.px,1/F,1/E);let Pe=Math.max(0,Math.min(E,Math.ceil(E*(.5-.5*Math.tan(b)/Y))+19));re||(xe=!1);let Ve=re&&Pe<E*.78;Ve&&(k||(k=z(!1)),(Me!==F||Ne!==E)&&(k.size(F,E),Me=F,Ne=E),e.bindFramebuffer(e.FRAMEBUFFER,k.fb),e.bindTexture(e.TEXTURE_2D,I.t),xe&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,F,Pe))),Te(y,1),Ve&&(e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,F,E,0,0,F,E,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),xe=!0);let Fe=0;return Ie&&s&&(se(s,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,I.depth),e.uniform1i(s.surfaceDepth,2),e.uniform1f(s.viewportHeight,E),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),Fe=3072+ae*1024,e.drawArrays(e.POINTS,0,Fe),ee++,e.disable(e.BLEND),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE0)),{points:Fe,active:ae,cached:re,dynamicTriangles:j.triangles,instanceStats:j,triangles:Se,batches:ee+j.calls,visible:Be,available:L.length*2,fullTriangles:C*2/3,multidraw:!!S}}return ne.releaseInstances=()=>{for(let d of P.values())d.dispose();P.clear()},ne.dispose=()=>{if(!l){l=!0,ne.releaseInstances(),e.useProgram(null),e.bindVertexArray(null),e.deleteVertexArray(U);for(let d of n)e.deleteBuffer(d);for(let d of[I,N,k])d?.dispose();for(let d of[s,ge,g,v,x,y])d&&e.deleteProgram(d.p);e.deleteTexture(w)}},ne}var we={};Xe(we,{composite:()=>dt,header:()=>at,mesh:()=>lt,particleFragment:()=>Ye,particleVertex:()=>We,ray:()=>de,rock:()=>ft,screen:()=>st,sea:()=>mt,sky:()=>ct,waterVertex:()=>ut});var We=`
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
}`,Ye=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var at=`#version 300 es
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
`,st=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,de=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,ct=de+`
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
}`,lt=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,ft=`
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
}`,ut=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,mt=de+`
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
}`,dt=de+`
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
}`;var he=class{tick=0;pending=0;dropped=0;constructor(t,{hz:i=60,capacity:e=3600,playback:n=null}={}){if(typeof t!="function"||!Number.isSafeInteger(i)||i<1||i>1e3||!Number.isSafeInteger(e)||e<1)throw RangeError("Invalid simulation settings");if(n!==null&&(!(n instanceof Int8Array)||n.length!==e||n.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=i,this.replaying=n!==null,this.tape=n?n.slice():new Int8Array(e)}get done(){return this.tick===this.tape.length}advance(t,i=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let e=Math.min(t,.25);this.dropped+=t-e,this.pending+=e*this.hz;let n=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let l=typeof i=="function"?i(this.tick):i;if(!Number.isFinite(l))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,l))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,n++,this.pending=Math.max(0,this.pending-1)}return n}recording(){return this.tape.slice(0,this.tick)}};function je(r,t,i,e,n){let l=r-i,c=t+e*l,s=Math.exp(-e*n);return[i+(l+n*c)*s,(t-e*n*c)*s]}function Ze(r,t,i,e){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid radius");let n=0,l=0,c=-e*e;for(let o=0;o<3;o++){let m=t[o]-r[o],f=r[o]-i[o];n+=m*m,l+=m*f,c+=f*f}if(c<=0)return 0;let s=l*l-n*c;if(l>=0||s<0)return null;let p=c/(-l+Math.sqrt(s));return p<=1?p:null}function Ke({yaw:r,pitch:t,fov:i},e,n,l){let c=Z(r,t),s=Math.tan(i*.5),p=(2*n-1)*s*e,o=(1-2*l)*s,m=Math.hypot(p,o,1);return[0,1,2].map(f=>(c[f]*p+c[f+3]*o+c[f+6])/m)}function ht({center:r,extent:t},i,e,n){let l=0,c=n;for(let s=0;s<3;s++){let p=r[s]-i[s];if(Math.abs(e[s])<1e-10){if(Math.abs(p)>t[s]+1e-5)return!1;continue}let o=(p-t[s]-1e-5)/e[s],m=(p+t[s]+1e-5)/e[s];if(l=Math.max(l,Math.min(o,m)),c=Math.min(c,Math.max(o,m)),c<l)return!1}return!0}function Qe(r,t,i,e=450){let n=null,[l,c,s]=i;for(let p of r){if(!ht(p,t,i,e))continue;let{vertices:o,indices:m}=p;for(let f=0;f<m.length;f+=3){let u=4*m[f],x=4*m[f+1],g=4*m[f+2],v=o[x]-o[u],y=o[x+1]-o[u+1],M=o[x+2]-o[u+2],w=o[g]-o[u],z=o[g+1]-o[u+1],N=o[g+2]-o[u+2],I=c*N-s*z,K=s*w-l*N,Q=l*z-c*w,U=v*I+y*K+M*Q;if(Math.abs(U)<1e-9)continue;let C=t[0]-o[u],O=t[1]-o[u+1],L=t[2]-o[u+2],G=(I*C+K*O+Q*L)/U;if(G<0||G>1)continue;let J=O*M-L*y,H=L*v-C*M,ie=C*y-O*v,$=(l*J+c*H+s*ie)/U;if($<0||G+$>1)continue;let S=(w*J+z*H+N*ie)/U;if(S<.08||S>=e)continue;let V=[y*N-M*z,M*w-v*N,v*z-y*w],X=Math.hypot(...V)*Math.sign(U);e=S,n={distance:S,normal:V.map(W=>W/X),material:o[u+3],point:t.map((W,k)=>W+S*i[k])}}}return n}function Je(r){if(!r.length)return null;let t=[...r].sort((e,n)=>e-n),i=r.reduce((e,n)=>e+n,0)/r.length;return{frames:r.length,fps:1e3/i,meanMs:i,p95Ms:t[Math.ceil(t.length*.95)-1]}}var pe=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},ve=class{remainder=0;advance(t,i){let e=.016666666666666666;for(this.remainder+=Math.min(.1,t);this.remainder>=e;)i(e),this.remainder-=e}};function pt(r,t=[]){return He(r,t,we)}return nt(vt);})();
