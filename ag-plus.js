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
var AGPlus=(()=>{var De=Object.defineProperty;var Tt=Object.getOwnPropertyDescriptor;var Rt=Object.getOwnPropertyNames;var At=Object.prototype.hasOwnProperty;var Ze=(o,r)=>{for(var e in r)De(o,e,{get:r[e],enumerable:!0})},Ft=(o,r,e,t)=>{if(r&&typeof r=="object"||typeof r=="function")for(let i of Rt(r))!At.call(o,i)&&i!==e&&De(o,i,{get:()=>r[i],enumerable:!(t=Tt(r,i))||t.enumerable});return o};var _t=o=>Ft(De({},"__esModule",{value:!0}),o);var rr={};Ze(rr,{AnimationClip:()=>Ae,Clock:()=>Te,Cluster:()=>ae,Instances:()=>be,Resolution:()=>we,Simulation:()=>ye,Skeleton:()=>Re,TileStream:()=>Fe,basis:()=>ee,blendPoses:()=>vt,createMeshRenderer:()=>ft,createOrbitalRenderer:()=>ut,createPathTracer:()=>bt,createRenderer:()=>tr,decodeGLB:()=>Ce,random:()=>ge,raycast:()=>st,screenRay:()=>at,selectTiles:()=>Et,skinPositions:()=>gt,spring:()=>it,spriteBatch:()=>yt,stats:()=>ct,streamGLB:()=>dt,sweepSphere:()=>nt});var ae=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(r,e,t,i=0){let a=[r,e,t];for(let n=0;n<3;n++)this.lo[n]=Math.min(this.lo[n],a[n]),this.hi[n]=Math.max(this.hi[n],a[n]);return this.v.push(r,e,t,i),this.v.length/4-1}quad(r,e,t,i){this.i.push(r,e,t,r,t,i)}finish(){let r=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:r,extent:r.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...r.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function ee(o,r){let e=Math.sin(o),t=Math.cos(o),i=Math.sin(r),a=Math.cos(r);return[t,0,-e,-e*i,a,-t*i,e*a,i,t*a]}function ge(o){return()=>(o=Math.imul(o,1664525)+1013904223>>>0,o/4294967296)}function xe(o,r,e){let t=o.slice(6),i=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let a of[-1,1])i.push([...t.map((n,s)=>n*r+a*o[s]),0],[...t.map((n,s)=>n*e+a*o[s+3]),0]);return i}function se(o,r,e,t){let i=o.center,a=o.extent,n=i[0]-r[0],s=t*i[1]-r[1],u=i[2]-r[2];for(let f of e)if(f[0]*n+f[1]*s+f[2]*u+f[3]+Math.abs(f[0])*a[0]+Math.abs(f[1])*a[1]+Math.abs(f[2])*a[2]<-1e-4)return!1;return!0}function Je(o,r){if(o.length!==r)return!1;for(let e=0;e<r;e++)if(!Number.isFinite(o[e])||!Number.isFinite(Math.fround(o[e])))return!1;return!0}var be=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(r=64){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,i=this.data,a=(s,u,f,h,d,l,m)=>{let p=i[d+h]+i[d+3]*(s*e[0]+u*e[1]+f*e[2]),c=i[d+3]*(Math.abs(s)*t[0]+Math.abs(u)*t[1]+Math.abs(f)*t[2])+.001;l[h]=Math.min(l[h],p-c),m[h]=Math.max(m[h],p+c)},n=[];for(let s=0;s<this.count;s+=r){let u=Math.min(this.count,s+r),f=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0];for(let d=12*s;d<12*u;d+=12){let l=i[d+4],m=i[d+5],p=i[d+6],c=i[d+7];a(1-2*(m*m+p*p),2*(l*m-c*p),2*(l*p+c*m),0,d,f,h),a(2*(l*m+c*p),1-2*(l*l+p*p),2*(m*p-c*l),1,d,f,h),a(2*(l*p-c*m),2*(m*p+c*l),1-2*(l*l+m*m),2,d,f,h)}n.push({start:s,count:u-s,center:f.map((d,l)=>(d+h[l])*.5),extent:f.map((d,l)=>(h[l]-d)*.5)})}return this.pages=n,this}constructor(r,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=r,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(r,e=1,t=[0,0,0,1],i=[1,1,1,1]){let a=this.count*12;if(a>=this.data.length)throw RangeError("Instance batch full");let n=Math.hypot(...t);if(!Je(r,3)||!Je(i,4)||t.length!==4||!(n>0)||!Number.isFinite(n)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(r,a),this.data[a+3]=e;for(let s=0;s<4;s++)this.data[a+4+s]=t[s]/n;return this.data.set(i,a+8),this.count++,this}};function Qe(o,r){let e=o.createVertexArray();o.bindVertexArray(e);function t(f,h,d){let l=o.createBuffer();return o.bindBuffer(f,l),o.bufferData(f,h,d),l}let i=t(o.ARRAY_BUFFER,r.mesh.vertices,o.STATIC_DRAW),a=t(o.ELEMENT_ARRAY_BUFFER,r.mesh.indices,o.STATIC_DRAW);o.enableVertexAttribArray(0),o.vertexAttribPointer(0,4,o.FLOAT,!1,16,0);let n=t(o.ARRAY_BUFFER,r.data.byteLength,o.DYNAMIC_DRAW);for(let f=1;f<=3;f++)o.enableVertexAttribArray(f),o.vertexAttribDivisor(f,1);o.bindVertexArray(null);let s=null,u=-1;return{upload(f=!0){return f&&r.pages&&r.pages===s?0:(o.bindBuffer(o.ARRAY_BUFFER,n),o.bufferSubData(o.ARRAY_BUFFER,0,r.data,0,r.count*12),s=r.pages,r.count*48)},draw(f,h,d,l){o.bindVertexArray(e),o.bindBuffer(o.ARRAY_BUFFER,n);function m(g,v){if(u!==g){for(let b=1;b<=3;b++)o.vertexAttribPointer(b,4,o.FLOAT,!1,48,g*48+(b-1)*16);u=g}o.drawElementsInstanced(o.TRIANGLES,r.mesh.indices.length,o.UNSIGNED_INT,0,v),l.calls++,l.submitted+=v,l.triangles+=v*r.mesh.indices.length/3}if(!r.pages||!h){m(0,r.count);return}let p=0,c=0;for(let g of r.pages)se(g,f,h,d)?(c||(p=g.start),c+=g.count):c&&(m(p,c),c=0);c&&m(p,c)},dispose(){o.deleteVertexArray(e);for(let f of[i,a,n])o.deleteBuffer(f)}}}var $e=`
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
}`,et=`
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
}`;function tt(o,r,e){let t=o.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let i=[],a=!1;function n(A,Z){let k=t.createProgram();for(let[O,$]of[[t.VERTEX_SHADER,A],[t.FRAGMENT_SHADER,Z]]){let j=t.createShader(O);if(t.shaderSource(j,e.header+$),t.compileShader(j),!t.getShaderParameter(j,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(j));t.attachShader(k,j),t.deleteShader(j)}if(t.linkProgram(k),!t.getProgramParameter(k,t.LINK_STATUS))throw Error(t.getProgramInfoLog(k));let te={};for(let O of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])te[O]=t.getUniformLocation(k,O);return{p:k,...te}}let s=e.particleVertex&&n(e.particleVertex,e.particleFragment),u=new Float32Array(16),f=new Float32Array(12),h=new Float32Array(24),d=new Float32Array(24),l=new Float32Array(24),m=n(e.screen,e.sky),p=n(e.mesh,e.rock),c=n(e.waterVertex,e.sea),g=n(e.screen,e.composite),v=ge(34),b=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,b),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>v()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function w(A=!0,Z=!1){let k=t.createTexture(),te=t.createFramebuffer(),O=Z?t.createTexture():A?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,k),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let $ of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,$,t.CLAMP_TO_EDGE);return{t:k,fb:te,depth:O,dispose(){t.deleteTexture(k),t.deleteFramebuffer(te),Z?t.deleteTexture(O):A&&t.deleteRenderbuffer(O)},size($,j){if(t.bindTexture(t.TEXTURE_2D,k),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,$,j,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,te),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,k,0),Z){t.bindTexture(t.TEXTURE_2D,O),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,$,j,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Me of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Me,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,O,0)}else A&&(t.bindRenderbuffer(t.RENDERBUFFER,O),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,$,j),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,O));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=w(),E=w(!0,!!s),R,_,F=t.createVertexArray();t.bindVertexArray(F);let M=0,N=0,H=r.map(A=>{let Z={center:A.center,extent:A.extent,radius:A.radius,count:A.indices.length,start:M*4};return M+=A.indices.length,N+=A.vertices.length,Z}),q=new Float32Array(N),K=new Uint32Array(M),U=0,V=0;for(let A of r){q.set(A.vertices,U);for(let Z of A.indices)K[V++]=Z+U/4;U+=A.vertices.length}function B(A,Z){let k=t.createBuffer();i.push(k),t.bindBuffer(A,k),t.bufferData(A,Z,t.STATIC_DRAW)}B(t.ARRAY_BUFFER,q),B(t.ELEMENT_ARRAY_BUFFER,K),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let z=t.getExtension("WEBGL_multi_draw"),P=new Int32Array(H.length),T=new Int32Array(H.length),D=null,L=null,W=0,I=0,Y=!1,re=new Map,_e;function de({eye:A,yaw:Z,pitch:k,fov:te,time:O,night:$,cull:j=!0,cache:Me=!0,effects:qe=!1,impacts:Ge=[],instances:Ne=[],instancePaging:Ve=!0,lights:oe=[]}){if(a)throw Error("Renderer disposed");let X=o.width,C=o.height,he=ee(Z,k),ie=Math.tan(te*.5),Oe=ie*X/C;(R!==X||_!==C)&&(y.size(X>>1,C>>1),E.size(X,C),R=X,_=C);let Xe=0,ce=0,He=0;if(oe.length>4)throw RangeError("At most four point lights");for(let x=0;x<oe.length;x++){let{position:S,radius:G,color:Pe}=oe[x];if(!(G>0)||!Number.isFinite(G)||S.length!==3||Pe.length!==3||!S.every(Number.isFinite)||!Pe.every(Number.isFinite))throw RangeError("Invalid point light");u.set(S,4*x),u[4*x+3]=1/(G*G),f.set(Pe,3*x)}let le=0,me=qe&&s?Math.min(6,Ge.length):0;for(let x=0;x<me;x++){let S=Ge[x];h.set(S.point,4*x),h[4*x+3]=O-S.start,l.set(S.normal,4*x),l[4*x+3]=S.kind,S.kind===0&&(d.set(S.point,4*le),d[4*le+3]=O-S.start,le++)}function pe(x,S){t.useProgram(x.p),x.lampCount&&(t.uniform1i(x.lampCount,oe.length),oe.length&&(t.uniform4fv(x.lamps,u),t.uniform3fv(x.radiance,f))),x===c?(t.uniform1i(x.impactCount,le),le&&t.uniform4fv(x.sources,d)):x===s&&me&&(t.uniform4fv(x.sources,h),t.uniform4fv(x.normals,l)),t.uniform1i(x.noiseMap,1),t.uniform1i(x.tex,0),t.uniform3fv(x.eye,A),t.uniformMatrix3fv(x.basis,!1,he),t.uniform2f(x.lens,Oe,ie),t.uniform1f(x.flip,S),t.uniform1f(x.time,O),t.uniform1f(x.phase,$)}function Se(x,S){pe(x,S),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),ce++}let We=[...A,Z,k,te,$,X,C,j].join(",");for(let[x,S]of re)Ne.includes(x)||(S.dispose(),re.delete(x));let ne={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ve=0;for(let x of Ne)x.count&&(_e??=n($e,e.instanceFragment??et),re.has(x)||re.set(x,Qe(t,x)),ne.uploadedBytes+=re.get(x).upload(Ve),ne.possible+=2*x.count,ve+=x.mesh.indices.length/3*x.count);let fe=!ve&&!oe.length&&Me&&D===We;D=ve||oe.length?null:We;let Ue=xe(he,Oe,ie),Ye=Math.max(1,Math.min(C>>1,Math.ceil((.5-.5*Math.tan(k)/ie+.133)*(C>>1))+2)),ze=Ue.slice(),wt=ie*(2*Ye/(C>>1)-1);if(ze[3]=[...he.slice(6).map((x,S)=>x*wt-he[S+3]),1e-4],!fe)for(let x of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,x<0?y.fb:E.fb),t.viewport(0,0,x<0?X>>1:X,x<0?C>>1:C),j&&x<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X>>1,Ye)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(F),pe(p,x),t.enable(t.CULL_FACE),t.frontFace(x>0?t.CCW:t.CW);let S=0;for(let G of H)j&&!se(G,A,x<0?ze:Ue,x)||(He++,Xe+=G.count/3,S&&P[S-1]+T[S-1]*4===G.start?T[S-1]+=G.count:(P[S]=G.start,T[S++]=G.count));if(S&&z)z.multiDrawElementsWEBGL(t.TRIANGLES,T,0,t.UNSIGNED_INT,P,0,S),ce++;else for(let G=0;G<S;G++)t.drawElements(t.TRIANGLES,T[G],t.UNSIGNED_INT,P[G]),ce++;if(t.disable(t.CULL_FACE),ve){pe(_e,x);for(let G of Ne)G.count&&re.get(G).draw(A,j&&Ve?x<0?ze:Ue:null,x,ne)}t.depthFunc(t.LEQUAL),Se(m,x),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}fe&&(t.bindFramebuffer(t.FRAMEBUFFER,E.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Se(c,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,E.t),t.useProgram(g.p),t.uniform2f(g.px,1/X,1/C);let je=Math.max(0,Math.min(C,Math.ceil(C*(.5-.5*Math.tan(k)/ie))+19));fe||(Y=!1);let Ke=fe&&je<C*.78;Ke&&(L||(L=w(!1)),(W!==X||I!==C)&&(L.size(X,C),W=X,I=C),t.bindFramebuffer(t.FRAMEBUFFER,L.fb),t.bindTexture(t.TEXTURE_2D,E.t),Y&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X,je))),Se(g,1),Ke&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,X,C,0,0,X,C,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),Y=!0);let Ie=0;return qe&&s&&(pe(s,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,E.depth),t.uniform1i(s.surfaceDepth,2),t.uniform1f(s.viewportHeight,C),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Ie=3072+me*1024,t.drawArrays(t.POINTS,0,Ie),ce++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Ie,active:me,cached:fe,dynamicTriangles:ne.triangles,instanceStats:ne,triangles:Xe,batches:ce+ne.calls,visible:He,available:H.length*2,fullTriangles:M*2/3,multidraw:!!z}}return de.releaseInstances=()=>{for(let A of re.values())A.dispose();re.clear()},de.dispose=()=>{if(!a){a=!0,de.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(F);for(let A of i)t.deleteBuffer(A);for(let A of[E,y,L])A?.dispose();for(let A of[s,_e,p,c,m,g])A&&t.deleteProgram(A.p);t.deleteTexture(b)}},de}var Be={};Ze(Be,{composite:()=>Bt,header:()=>Nt,mesh:()=>zt,particleFragment:()=>ot,particleVertex:()=>rt,ray:()=>Ee,rock:()=>It,screen:()=>St,sea:()=>Dt,sky:()=>Ut,waterVertex:()=>Pt});var rt=`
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
}`,ot=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var Nt=`#version 300 es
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
`,St=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,Ee=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Ut=Ee+`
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
}`,zt=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,It=`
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
}`,Pt=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Dt=Ee+`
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
}`,Bt=Ee+`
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
}`;var ye=class{tick=0;pending=0;dropped=0;constructor(r,{hz:e=60,capacity:t=3600,playback:i=null}={}){if(typeof r!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==t||i.includes(-128)))throw TypeError("Invalid replay");this.step=r,this.hz=e,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(r,e=0){if(!Number.isFinite(r)||r<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(r,.25);this.dropped+=r-t,this.pending+=t*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let a=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(a))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,a))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function it(o,r,e,t,i){let a=o-e,n=r+t*a,s=Math.exp(-t*i);return[e+(a+i*n)*s,(r-t*i*n)*s]}function nt(o,r,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let i=r[0]-o[0],a=r[1]-o[1],n=r[2]-o[2],s=o[0]-e[0],u=o[1]-e[1],f=o[2]-e[2],h=i*i+a*a+n*n,d=i*s+a*u+n*f,l=s*s+u*u+f*f-t*t;if(l<=0)return 0;let m=a*f-n*u,p=n*s-i*f,c=i*u-a*s,g=h*t*t-(m*m+p*p+c*c);if(d>=0||g<0)return null;let v=l/(-d+Math.sqrt(g));return v<=1?v:null}function at({yaw:o,pitch:r,fov:e},t,i,a){let n=ee(o,r),s=Math.tan(e*.5),u=(2*i-1)*s*t,f=(1-2*a)*s,h=Math.hypot(u,f,1);return[0,1,2].map(d=>(n[d]*u+n[d+3]*f+n[d+6])/h)}function Lt({center:o,extent:r},e,t,i){let a=0,n=i;for(let s=0;s<3;s++){let u=o[s]-e[s];if(Math.abs(t[s])<1e-10){if(Math.abs(u)>r[s]+1e-5)return!1;continue}let f=(u-r[s]-1e-5)/t[s],h=(u+r[s]+1e-5)/t[s];if(a=Math.max(a,Math.min(f,h)),n=Math.min(n,Math.max(f,h)),n<a)return!1}return!0}function st(o,r,e,t=450){let i=null,a=Math.hypot(e[0],e[1],e[2]);if(!(a>0)||!Number.isFinite(a))return null;let n=e[0]/a,s=e[1]/a,u=e[2]/a,f=[n,s,u];for(let h of o){if(!Lt(h,r,f,t))continue;let{vertices:d,indices:l}=h;for(let m=0;m<l.length;m+=3){let p=4*l[m],c=4*l[m+1],g=4*l[m+2],v=d[c]-d[p],b=d[c+1]-d[p+1],w=d[c+2]-d[p+2],y=d[g]-d[p],E=d[g+1]-d[p+1],R=d[g+2]-d[p+2],_=s*R-u*E,F=u*y-n*R,M=n*E-s*y,N=v*_+b*F+w*M,H=Math.abs(v*_)+Math.abs(b*F)+Math.abs(w*M);if(Math.abs(N)<=8*Number.EPSILON*H)continue;let q=r[0]-d[p],K=r[1]-d[p+1],U=r[2]-d[p+2],V=(_*q+F*K+M*U)/N;if(V<0||V>1)continue;let B=K*w-U*b,z=U*v-q*w,P=q*b-K*v,T=(n*B+s*z+u*P)/N;if(T<0||V+T>1)continue;let D=(y*B+E*z+R*P)/N;if(D<.08||D>=t)continue;let L=[b*R-w*E,w*y-v*R,v*E-b*y],W=Math.hypot(...L)*Math.sign(N);t=D,i={distance:D,normal:L.map(I=>I/W),material:d[p+3],point:f.map((I,Y)=>r[Y]+D*I)}}}return i}function ct(o){if(!o.length)return null;let r=[...o].sort((t,i)=>t-i),e=o.reduce((t,i)=>t+i,0)/o.length;return{frames:o.length,fps:1e3/e,meanMs:e,p95Ms:r[Math.ceil(r.length*.95)-1]}}var we=class{scale=1;fast=0;adjust(r){return this.fast=r<17.6?this.fast+1:0,r>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Te=class{remainder=0;advance(r,e){let t=.016666666666666666;for(this.remainder+=Math.min(.1,r);this.remainder>=t;)e(t),this.remainder-=t}};var Ct=`
struct Lamp { center: vec4f, color: vec4f }
struct Scene {
 eye: vec4f, right: vec4f, up: vec4f, forward: vec4f,
 lamps: array<Lamp,4>
}
@group(0) @binding(0) var<uniform> scene:Scene;
struct Surface {
 @builtin(position) clip:vec4f,
 @location(0) pos:vec3f,
 @location(1) @interpolate(flat) tint:vec4f,
 @location(2) @interpolate(flat) material:f32
}
@vertex fn vertex(
 @location(0) point:vec4f,
 @location(1) tr:vec4f,
 @location(2) q:vec4f,
 @location(3) tint:vec4f
)->Surface {
 let v=point.xyz*tr.w;
 let p=tr.xyz+v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);
 let rel=p-scene.eye.xyz;
 let z=dot(scene.forward.xyz,rel);
 // WebGPU maps the near and far planes to 0 and 1.
 let clip=vec4f(dot(scene.right.xyz,rel)*scene.right.w,
 dot(scene.up.xyz,rel)*scene.up.w,(z-.08)*450./449.92,z);
 return Surface(clip,p,tint,point.w);
}
fn tone(x:vec3f)->vec3f{
 let mapped=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 return pow(clamp(mapped,vec3f(0.),vec3f(1.)),vec3f(.454545));
}
fn illuminate(n:vec3f,v:vec3f,l:vec3f,albedo:vec3f)->vec3f {
 let diffuse=max(dot(n,l),0.);
 let halfVector=(l+v)*inverseSqrt(max(1e-8,dot(l+v,l+v)));
 let highlight=pow(clamp(dot(n,halfVector),0.,1.),48.);
 return diffuse*(albedo+.82*highlight);
}
@fragment fn fragment(s:Surface)->@location(0) vec4f {
 let v=normalize(scene.eye.xyz-s.pos);
 let n0=normalize(cross(dpdx(s.pos),dpdy(s.pos)));
 let n=select(n0,-n0,dot(n0,v)<0.);
 let rim=pow(max(0.,1.-dot(n,v)),3.);
 let tinted=max(s.tint.rgb*s.tint.a,vec3f(0.));
 var base=tinted;
 switch u32(s.material) {
 case 0u:{base=vec3f(.035,.055,.092);}
 case 1u:{base=vec3f(.8,.84,.93);}
 case 2u:{return vec4f(tone(tinted),1.);}
 case 3u:{base=vec3f(.99,.086,.01);}
 case 4u:{base=vec3f(.024,.15,.26);}
 default:{}
 }
 let sky=vec3f(.075,.15,.3);
 let key=normalize(vec3f(-.45,.78,-.42));
 var color=base*(sky*(.7+.5*n.y)+.04)+rim*sky;
 color+=vec3f(1.1,.9,.76)*illuminate(n,v,key,base);
 for(var i=0u;i<u32(scene.eye.w);i++){
  let lamp=scene.lamps[i];
  let d=lamp.center.xyz-s.pos;
  let square=dot(d,d);
  let fall=saturate(1.-square*lamp.center.w);
  let l=d*inverseSqrt(max(.00001,square));
  color+=lamp.color.xyz*fall*fall*illuminate(n,v,l,base);
 }
 let fog=1.-exp(-.00025*distance(s.pos,scene.eye.xyz)*distance(s.pos,scene.eye.xyz));
 return vec4f(mix(tone(color),vec3f(.026,.04,.08),fog),1.);
}`;function Le(o){return o?.length===3&&[0,1,2].every(r=>Number.isFinite(o[r])&&Number.isFinite(Math.fround(o[r])))}function lt(o,...r){return{arrayStride:16*r.length,stepMode:o,attributes:r.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function ft(o){let r=globalThis.navigator?.gpu,e=await r?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=o.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let i=await e.requestDevice(),a=r.getPreferredCanvasFormat(),n="depth24plus",s;try{let b=i.createShaderModule({label:"AG+ mesh shader",code:Ct});s=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:b,entryPoint:"vertex",buffers:[lt("vertex",0),lt("instance",1,2,3)]},fragment:{module:b,entryPoint:"fragment",targets:[{format:a}]},depthStencil:{format:n,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:i,format:a,alphaMode:"opaque"})}catch(b){throw i.destroy(),b}let u=new Float32Array(48),f=i.createBuffer({size:u.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),h=i.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:f}}]}),d=new Map,l,m=!1,p=!1;i.lost.then(()=>{p=!0});function c(b,w,y){let E=i.createBuffer({size:b,usage:w|GPUBufferUsage.COPY_DST});return y&&i.queue.writeBuffer(E,0,y),E}function g(b){let{vertices:w,indices:y}=b.mesh,E=c(w.byteLength,GPUBufferUsage.VERTEX,w),R=c(y.byteLength,GPUBufferUsage.INDEX,y),_=c(b.data.byteLength,GPUBufferUsage.VERTEX);return{points:E,ids:R,records:_,pages:null,destroy(){E.destroy(),R.destroy(),_.destroy()}}}function v({eye:b,yaw:w=0,pitch:y=0,fov:E=1,instances:R=[],lights:_=[],cull:F=!0}){if(m||p)throw Error(m?"Renderer disposed":"WebGPU device lost");let{width:M,height:N}=o;if(!M||!N||Math.max(M,N)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Le(b)||!Number.isFinite(w)||!Number.isFinite(y)||!Number.isFinite(E)||!(E>0&&E<Math.PI))throw RangeError("Invalid camera");if(_.length>4)throw RangeError("At most four point lights");let H=ee(w,y),q=Math.tan(E*.5),K=q*M/N;if(!Number.isFinite(Math.fround(1/K))||!Number.isFinite(Math.fround(1/q)))throw RangeError("Invalid field of view");let U=xe(H,K,q);u.set(b),u[3]=_.length;for(let T=0;T<3;T++)u.set(H.slice(T*3,T*3+3),4+T*4);u[7]=1/K,u[11]=1/q;for(let T=0;T<_.length;T++){let{position:D,radius:L,color:W}=_[T]??{};if(!Le(D)||!Le(W)||!Number.isFinite(L)||L<=0||!Number.isFinite(Math.fround(1/(L*L))))throw RangeError("Invalid point light");let I=16+T*8;u.set(D,I),u[I+3]=1/(L*L),u.set(W,I+4)}i.queue.writeBuffer(f,0,u),(l?.width!==M||l?.height!==N)&&(l?.destroy(),l=i.createTexture({size:[M,N],format:n,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let V=new Set(R);for(let[T,D]of d)V.has(T)||(D.destroy(),d.delete(T));let B=i.createCommandEncoder(),z=B.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:l.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});z.setPipeline(s),z.setBindGroup(0,h);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let T of R){let L=function(W,I){z.drawIndexed(T.mesh.indices.length,I,0,0,W),P.calls++,P.submitted+=I,P.triangles+=I*T.mesh.indices.length/3};if(!T.count||!T.mesh.indices.length)continue;P.possible+=T.count,d.has(T)||d.set(T,g(T));let D=d.get(T);if((!T.pages||T.pages!==D.pages)&&(i.queue.writeBuffer(D.records,0,T.data,0,T.count*12),D.pages=T.pages,P.uploadedBytes+=T.count*48),z.setVertexBuffer(0,D.points),z.setVertexBuffer(1,D.records),z.setIndexBuffer(D.ids,"uint32"),F&&T.pages){let W=0,I=0;for(let Y of T.pages)se(Y,b,U,1)?(I||(W=Y.start),I+=Y.count):I&&(L(W,I),I=0);I&&L(W,I)}else L(0,T.count)}return z.end(),i.queue.submit([B.finish()]),P}return v.lost=i.lost,v.dispose=()=>{if(!m){m=!0;for(let b of d.values())b.destroy();d.clear(),f.destroy(),l?.destroy(),t.unconfigure(),i.destroy()}},v}function kt({eye:o,yaw:r=0,pitch:e=0,fov:t=1,time:i=0,exposure:a=1,near:n=.08,far:s=450,cull:u=!0,count:f},h,d,l){let m=f??l;if(!Number.isInteger(m)||m<1||m>l||!(h>0&&d>0&&n>0&&s>n&&a>0&&t>0&&t<Math.PI)||o?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=ee(r,e),c=Math.tan(t/2),g=Float32Array.of(...o,i,...p.slice(0,3),c*h/d,...p.slice(3,6),c,...p.slice(6),d,n,s,a,m,u?1:0,0,0,0);if(!g.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return g}var qt=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Gt=qt+`
struct Args { vertices:u32, total:atomic<u32>, first:u32, base:u32 }
@group(0) @binding(1) var<storage,read> field:array<Particle>;
@group(0) @binding(2) var<storage,read_write> compact:array<Projected>;
@group(0) @binding(3) var<storage,read_write> args:Args;
@compute @workgroup_size(128)
fn simulate(@builtin(global_invocation_id) id:vec3u){
 if(id.x>=u32(f.limits.w)){return;}
 let p=field[id.x];
 let a=p.local.w*f.eye.w;
 let c=cos(a);
 let k=p.axis.xyz;
 let v=p.local.xyz;
 let w=p.center.xyz-f.eye.xyz+v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);
 let z=dot(w,f.forward.xyz);
 if(z<f.limits.x||z>f.limits.y){return;}
 let lens=vec2f(f.right.w,f.up.w);
 let xy=vec2f(dot(w,f.right.xyz),dot(w,f.up.xyz))/(lens*z);
 let r=clamp(p.axis.w*f.forward.w/(2.*lens.y*z),1.45,f.forward.w*.55);
 let halfSize=r*2.*f.up.w/(f.forward.w*lens);
 if(f.options.x>0.&&any(abs(xy)>1.+halfSize)){return;}
 let slot=atomicAdd(&args.total,1u);
 compact[slot]=Projected(vec4f(xy,halfSize),vec4f(p.tint.rgb*p.tint.a*f.limits.z,p.center.w));
}`,Vt=`
struct Projected {box:vec4f, light:vec4f}
struct Out {@builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) light:vec4f}
@group(0) @binding(0) var<storage,read> compact:array<Projected>;
@vertex fn sprite(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->Out {
 let p=compact[j];
 let q=vec2f(f32(i&1u),f32(i>>1u))*2.-1.;
 return Out(vec4f(p.box.xy+p.box.zw*q,0.,1.),q,p.light);
}
@fragment fn shade(s:Out)->@location(0) vec4f{
 let v=abs(s.uv);
 let r2=dot(v,v);
 let spike=exp(-min(v.x,v.y)*85.)*exp(-max(v.x,v.y)*4.);
 let glow=exp(-r2*16.)+.14*exp(-r2*4.)+s.light.w*(spike+3.*exp(-r2*130.));
 return vec4f(s.light.rgb*glow*max(0.,1.-r2),0.);
}`,Ot=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Xt(o,r,e,t){let i=await e.requestDevice(),a=!1,n=null,s,u=!1,f=null;i.lost.then(h=>{a||t?.(h.message)});try{let m=function(U,V){return i.createBuffer({size:U,usage:V})},w=function(U){return i.createShaderModule({code:U})},F=function(U,V){return i.createBindGroup({layout:U.getBindGroupLayout(0),entries:V.map((B,z)=>({binding:z,resource:B}))})},h=navigator.gpu.getPreferredCanvasFormat(),d=r.length/16,l=GPUBufferUsage;i.pushErrorScope("validation");let p=m(r.byteLength,l.STORAGE|l.COPY_DST),c=m(d*32,l.STORAGE),g=m(16,l.INDIRECT|l.STORAGE|l.COPY_DST|l.COPY_SRC),v=m(96,l.UNIFORM|l.COPY_DST),b=m(16,l.COPY_DST|l.MAP_READ);i.queue.writeBuffer(p,0,r),i.queue.writeBuffer(g,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[E,R,_]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:w(Gt),entryPoint:"simulate"}}),...[[Vt,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[Ot,"screen","film",{format:h}]].map(([U,V,B,z])=>{let P=w(U);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:V},fragment:{module:P,entryPoint:B,targets:[z]},primitive:{topology:"triangle-strip"}})})]),M=F(E,[v,p,c,g].map(U=>({buffer:U}))),N=F(R,[{buffer:c}]),H=await i.popErrorScope();if(H)throw Error(H.message);let q=o.getContext("webgpu");if(!q)throw Error("Cannot initialize WebGPU canvas");return q.configure({device:i,format:h,alphaMode:"opaque"}),{backend:"WebGPU",draw:(U,V)=>{(!n||n.width!==o.width||n.height!==o.height)&&(n?.destroy(),n=i.createTexture({size:[o.width,o.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),s=F(_,[n.createView()])),i.queue.writeBuffer(v,0,U);let B=i.createCommandEncoder();B.clearBuffer(g,4,4);let z=B.beginComputePass();z.setPipeline(E),z.setBindGroup(0,M),z.dispatchWorkgroups(Math.ceil(U[19]/128)),z.end();function P(D,L,W,I){let Y=B.beginRenderPass({colorAttachments:[{view:D,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});Y.setPipeline(L),Y.setBindGroup(0,W),I?Y.drawIndirect(g,0):Y.draw(3),Y.end()}P(n.createView(),R,N,!0),P(q.getCurrentTexture().createView(),_,s,!1);let T=V&&!u;if(T&&B.copyBufferToBuffer(g,0,b,0,16),i.queue.submit([B.finish()]),T)return u=!0,b.mapAsync(GPUMapMode.READ).then(()=>(f=new Uint32Array(b.getMappedRange())[1],b.unmap(),f)).finally(()=>{u=!1})},visible:()=>f,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){a=!0,q.unconfigure(),n?.destroy(),i.destroy()}}}catch(h){throw a=!0,i.destroy(),h}}function Ht(o,r){let e=o.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),i=[];function a(c,g){let v=e.createProgram();for(let[b,w]of[[e.VERTEX_SHADER,c],[e.FRAGMENT_SHADER,g]]){let y=e.createShader(b);if(e.shaderSource(y,`#version 300 es
precision highp float;
`+w),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(v,y),e.deleteShader(y)}if(e.linkProgram(v),!e.getProgramParameter(v,e.LINK_STATUS))throw Error(e.getProgramInfoLog(v));return i.push(v),v}let n=a(`
 layout(location=0) in vec4 center;
 layout(location=1) in vec4 local;
 layout(location=2) in vec4 axis;
 layout(location=3) in vec4 tint;
 uniform vec4 f[6];
 out vec4 light;
 void main(){
 float a=local.w*f[0].w,c=cos(a);
 vec3 k=axis.xyz,v=local.xyz;
 vec3 w=center.xyz-f[0].xyz+v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);
 float z=dot(w,f[3].xyz);
 vec2 lens=vec2(f[1].w,f[2].w);
 vec2 xy=vec2(dot(w,f[1].xyz),dot(w,f[2].xyz))/(lens*max(.0001,z));
 float r=clamp(axis.w*f[3].w/(2.*lens.y*max(.0001,z)),1.45,f[3].w*.55);
 vec2 halfSize=r*2.*f[2].w/(f[3].w*lens);
 gl_PointSize=2.*r;
 light=vec4(tint.rgb*tint.a*f[4].z,center.w);
 gl_Position=vec4(xy,0.,1.);
 if(z<f[4].x||z>f[4].y)gl_Position=vec4(2.,2.,0.,1.);
 }`,`
 in vec4 light;
 out vec4 result;
 void main(){
 vec2 v=abs(gl_PointCoord*2.-1.);
 float r2=dot(v,v);
 float spike=exp(-min(v.x,v.y)*85.)*exp(-max(v.x,v.y)*4.);
 float glow=exp(-r2*16.)+.14*exp(-r2*4.)+light.w*(spike+3.*exp(-r2*130.));
 result=vec4(light.rgb*glow*max(0.,1.-r2),0.);
 }`),s=a(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),u=e.createVertexArray(),f=e.createBuffer(),h=e.createFramebuffer(),d=e.createTexture(),l=e.getUniformLocation(n,"f[0]");e.bindVertexArray(u),e.bindBuffer(e.ARRAY_BUFFER,f),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW);for(let c=0;c<4;c++)e.enableVertexAttribArray(c),e.vertexAttribPointer(c,4,e.FLOAT,!1,64,16*c),e.vertexAttribDivisor(c,0);e.bindVertexArray(null);let m,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(c){if(e.bindFramebuffer(e.FRAMEBUFFER,h),(m!==o.width||p!==o.height)&&(m=o.width,p=o.height,e.bindTexture(e.TEXTURE_2D,d),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,m,p),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(n),e.bindVertexArray(u),e.uniform4fv(l,c),e.drawArrays(e.POINTS,0,c[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,d),e.useProgram(s),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let c of i)e.deleteProgram(c);e.deleteBuffer(f),e.deleteVertexArray(u),e.deleteFramebuffer(h),e.deleteTexture(d)}}}async function ut(o,r,{backend:e="auto",onLost:t}={}){if(!(r instanceof Float32Array)||r.length<16||r.length%16||r.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let i,a=null,n=!1;if(e!=="webgl2")try{let s=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!s)throw Error("WebGPU adapter unavailable");i=await Xt(o,r,s,t)}catch(s){if(e==="webgpu")throw s;a=s.message}return i??=Ht(o,r),{backend:i.backend,fallbackReason:a,visible:i.visible,idle:i.idle,draw(s,u=!1){if(n)throw Error("Renderer disposed");let f=kt(s,o.width,o.height,r.length/16);return i.draw(f,u)},dispose(){n||(n=!0,i.dispose())}}}var J=o=>{throw new Error("GLB: "+o)};function Q(o){return(!Number.isSafeInteger(o)||o<0)&&J("invalid integer"),o}function Ce(o,{mesh:r=0,primitive:e=0,material:t=5}={}){(!(o instanceof ArrayBuffer)||o.byteLength<28||o.byteLength>128*1024**2)&&J("invalid file size");let i=new DataView(o),a=g=>i.getUint32(g,!0);(a(0)!==1179937895||a(4)!==2||a(8)!==i.byteLength)&&J("expected glTF 2.0");let n=a(12),s=28+n;(a(16)!==1313821514||n%4||s>o.byteLength||n>8*1024**2)&&J("JSON chunk"),(a(s-4)!==5130562||s+a(s-8)!==o.byteLength)&&J("binary chunk");let u=JSON.parse(new TextDecoder().decode(new Uint8Array(o,20,n)));(u.asset?.version!=="2.0"||u.extensionsRequired?.length||u.buffers?.length!==1||u.buffers[0].uri!==void 0)&&J("expected embedded uncompressed data");let f=Q(u.buffers[0].byteLength);f>a(s-8)&&J("truncated buffer");let h=u.meshes?.[Q(r)]?.primitives?.[Q(e)];(!h||(h.mode??4)!==4)&&J("expected a triangle primitive");function d(g,v,b){let w=u.accessors?.[Q(g)];(!w||w.type!==v||w.normalized||w.sparse||!Q(w.count)||w.count>b)&&J("unsupported accessor");let y=u.bufferViews?.[Q(w.bufferView)];(!y||y.buffer!==0)&&J("invalid buffer view");let E=Q(y.byteOffset??0),R=Q(w.byteOffset??0),_=Q(y.byteLength),F=v==="VEC3"?w.componentType===5126?12:0:{5121:1,5123:2,5125:4}[w.componentType]||0,M=Q(y.byteStride??F);return(!F||M<F||M>252||E+_>f||R+M*(w.count-1)+F>_)&&J("accessor out of bounds"),{at:s+E+R,stride:M,width:F,count:w.count}}let l=d(h.attributes?.POSITION,"VEC3",1e6),m=h.indices===void 0?null:d(h.indices,"SCALAR",3e6),p=m?.count??l.count;p%3&&J("incomplete triangle");let c=new ae;for(let g=0;g<l.count;g++){let v=l.at+g*l.stride,b=i.getFloat32(v,!0),w=i.getFloat32(v+4,!0),y=i.getFloat32(v+8,!0);Number.isFinite(b+w+y)||J("non-finite position"),c.point(b,w,y,t)}for(let g=0;g<p;g++){let v=m?m.at+g*m.stride:0,b=m?m.width===1?i.getUint8(v):m.width===2?i.getUint16(v,!0):a(v):g;b>=l.count&&J("invalid index"),c.i.push(b)}return c.finish()}async function*dt(o,{signal:r,onProgress:e,limit:t=64*1024**2,fetcher:i=fetch,...a}={}){if(!Array.isArray(o)||!o.length||!Q(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let n=0;for(let[s,u]of o.entries()){r?.throwIfAborted();let f=await i(u,{signal:r});if(!f.ok||!f.body)throw Error("Asset request failed ("+f.status+")");let h=f.body.getReader(),d=[],l=0,m=!1;try{for(;;){r?.throwIfAborted();let{done:g,value:v}=await h.read();if(g){m=!0;break}if(n+=v.byteLength,l+=v.byteLength,n>t)throw RangeError("Asset budget exceeded");d.push(v),e?.({level:s,loaded:n,size:l})}}finally{m||await h.cancel().catch(()=>{}),h.releaseLock()}r?.throwIfAborted();let p=new Uint8Array(l),c=0;for(let g of d)p.set(g,c),c+=g.length;yield{level:s,loaded:n,mesh:Ce(p.buffer,a)}}}var ke=(o,r)=>o&&o.length===r&&Array.from(o).every(Number.isFinite);function ue(o){for(let r=0;r<o.length;r++)if(!Number.isFinite(o[r]))throw RangeError("Pose exceeds numeric range");return o}function mt(o){if(!ke(o,4))throw TypeError("Expected XYZW rotation");let r=Math.hypot(...o);if(!(r>0&&Number.isFinite(r)))throw RangeError("Invalid rotation");return Array.from(o,e=>e/r)}function pt(o,r,e,t,i,a,n){let s=0;for(let m=0;m<4;m++)s+=e[t+m]*i[a+m];let u=s<0?-1:1;s=Math.abs(s);let f=1-n,h=n;if(s<.9995){let m=Math.acos(s),p=Math.sin(m);f=Math.sin((1-n)*m)/p,h=Math.sin(n*m)/p}let d=0;for(let m=0;m<4;m++){let p=f*e[t+m]+u*h*i[a+m];o[r+m]=p,d+=p*p}if(!(d>0))throw RangeError("Invalid quaternion");let l=1/Math.sqrt(d);for(let m=0;m<4;m++)o[r+m]*=l}function vt(o,r,e,t=new Float32Array(o.length)){if(o.length!==r.length||o.length%7||t.length!==o.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<o.length;i+=7){for(let a=i;a<i+3;a++)t[a]=o[a]*(1-e)+r[a]*e;pt(t,i+3,o,i+3,r,i+3,e)}return ue(t)}function Wt(o,r,e){let t=r[e+3],i=r[e+4],a=r[e+5],n=r[e+6],s=2/(t*t+i*i+a*a+n*n);if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid joint rotation");o[0]=1-(i*i+a*a)*s,o[1]=(t*i+n*a)*s,o[2]=(t*a-n*i)*s,o[4]=(t*i-n*a)*s,o[5]=1-(t*t+a*a)*s,o[6]=(i*a+n*t)*s,o[8]=(t*a+n*i)*s,o[9]=(i*a-n*t)*s,o[10]=1-(t*t+i*i)*s,o[12]=r[e],o[13]=r[e+1],o[14]=r[e+2],o[15]=1}function ht(o,r,e,t,i,a){for(let n=0;n<16;n+=4){let s=i[a+n],u=i[a+n+1],f=i[a+n+2],h=i[a+n+3];for(let d=0;d<4;d++)o[r+n+d]=e[t+d]*s+e[t+d+4]*u+e[t+d+8]*f+e[t+d+12]*h}}function Yt(o,r,e){for(let t=0;t<3;t++)for(let i=0;i<3;i++)o[e+4*t+i]=r[e+4*i+t];for(let t=0;t<3;t++)o[e+12+t]=-(o[e+t]*r[e+12]+o[e+t+4]*r[e+13]+o[e+t+8]*r[e+14]);o[e+15]=1}var Re=class{constructor(r){if(!Array.isArray(r)||!r.length)throw TypeError("Empty skeleton");this.count=r.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),r.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:i=[0,0,0,1]},a)=>{if(!Number.isInteger(e)||e<-1||e>=a)throw RangeError("Parents must precede children");if(!ke(t,3))throw TypeError("Invalid translation");this.parents[a]=e,this.bindPose.set(t,7*a),this.bindPose.set(mt(i),7*a+3)}),this.update(ue(this.bindPose));for(let e=0;e<this.world.length;e+=16)Yt(this.inverseBind,this.world,e);this.update(this.bindPose)}update(r){if(r.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:i,palette:a,inverseBind:n}=this;for(let s=0;s<e.length;s++){Wt(i,r,7*s);let u=16*s;e[s]===-1?t.set(i,u):ht(t,u,t,e[s]*16,i,0),ht(a,u,t,u,n,u)}return ue(a)}},Ae=class{constructor(r,e,{loop:t=!0}={}){this.loop=t,this.bind=r.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=e.map(({joint:a,times:n,translations:s,rotations:u})=>{if(!Number.isInteger(a)||a<0||a>=r.count||i.has(a))throw RangeError("Invalid or duplicate joint");if(i.add(a),!n?.length||!s&&!u)throw TypeError("Empty track");let f=n.length,h=s?new Float32Array(f*3):null,d=u?new Float32Array(f*4):null;if(h&&s.length!==f||d&&u.length!==f)throw RangeError("Key count");for(let l=0;l<f;l++){if(!Number.isFinite(n[l])||n[l]<0||l&&n[l]<=n[l-1])throw RangeError("Key times must increase");if(h){if(!ke(s[l],3))throw TypeError("Invalid translation");h.set(s[l],l*3)}d&&d.set(mt(u[l]),l*4)}return h&&ue(h),this.duration=Math.max(this.duration,n[f-1]),{offset:7*a,times:Float64Array.from(n),p:h,q:d}})}sample(r,e=new Float32Array(this.bind.length)){if(!Number.isFinite(r)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,i=this.loop&&t?(r%t+t)%t:r;e.set(this.bind);for(let{offset:a,times:n,p:s,q:u}of this.tracks){let f=0,h=n.length-1;for(;h-f>1;){let l=f+h>>1;i<n[l]?h=l:f=l}let d=f===h?0:Math.max(0,Math.min(1,(i-n[f])/(n[h]-n[f])));if(s)for(let l=0;l<3;l++)e[a+l]=(1-d)*s[3*f+l]+d*s[3*h+l];u&&pt(e,a+3,u,4*f,u,4*h,d)}return e}};function gt(o,r,e,t,i=new Float32Array(o.length)){if(o.length%3||i.length!==o.length||r.length!==o.length/3*4||r.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let a=0,n=0;a<o.length;a+=3,n+=4){let s=o[a],u=o[a+1],f=o[a+2],h=0,d=0,l=0,m=0;for(let p=n;p<n+4;p++){let c=e[p],g=r[p];if(!Number.isFinite(c)||c<0||!Number.isInteger(g)||g<0||g>=t.length/16)throw RangeError("Invalid joint or weight");let v=g*16;h+=c,d+=c*(s*t[v]+u*t[v+4]+f*t[v+8]+t[v+12]),l+=c*(s*t[v+1]+u*t[v+5]+f*t[v+9]+t[v+13]),m+=c*(s*t[v+2]+u*t[v+6]+f*t[v+10]+t[v+14])}if(!(h>0))throw RangeError("Missing influences");i[a]=d/h,i[a+1]=l/h,i[a+2]=m/h}return ue(i)}var jt=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,xt=`#version 300 es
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
`,Kt=`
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
`,Zt=`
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
}`,Jt=xt+`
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
}`;function Qt({eye:o,target:r,sun:e,fov:t=1,depth:i=4,radius:a=.035,exposure:n=1,sunColor:s=[2.8,2.2,1.65]}){if(![o,r,e,s].every(f=>f?.length===3&&[...f].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(i)||i<1||i>6||!(n>0&&Number.isFinite(n))||!(a>=0&&a<=1))throw RangeError("Invalid path tracing parameters");let u=Math.hypot(...e);if(u<1e-8||Math.hypot(r[0]-o[0],r[2]-o[2])<1e-8)throw RangeError("Degenerate direction");return{eye:o,target:r,sun:Array.from(e,f=>f/u),sunColor:s,fov:t,depth:i,radius:a,exposure:n}}function bt(o,r){let e=o.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),i=[];function a(E){let R=e.createProgram();i.push(()=>e.deleteProgram(R));for(let[F,M]of[[e.VERTEX_SHADER,jt],[e.FRAGMENT_SHADER,E]]){let N=e.createShader(F);if(e.shaderSource(N,M),e.compileShader(N),!e.getShaderParameter(N,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(N));e.attachShader(R,N),e.deleteShader(N)}if(e.linkProgram(R),!e.getProgramParameter(R,e.LINK_STATUS))throw Error(e.getProgramInfoLog(R));let _={};for(let F of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])_[F]=e.getUniformLocation(R,F);return{p:R,..._}}let n=a(xt+Kt+r+Zt),s=a(Jt);function u(){let E=e.createTexture();return i.push(()=>e.deleteTexture(E)),E}let f=u();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,f);let h=831,d=Uint8Array.from({length:64**3},()=>(h=Math.imul(1664525,h)+1013904223>>>0,h>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,d),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let l=Array.from({length:2},()=>{let E=e.createFramebuffer();return i.push(()=>e.deleteFramebuffer(E)),{fb:E,image:u(),guide:u()}}),m=0,p=0,c=0,g="",v=!1;function b(){if(m=o.width,p=o.height,!m||!p)throw RangeError("Empty render target");for(let{fb:E,image:R,guide:_}of l){e.bindFramebuffer(e.FRAMEBUFFER,E);for(let[F,M]of[R,_].entries()){let N=!t&&F===0;e.bindTexture(e.TEXTURE_2D,M),e.texImage2D(e.TEXTURE_2D,0,N?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,N?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+F,e.TEXTURE_2D,M,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,m,p),c=0}function w(E,R,_){e.bindFramebuffer(e.FRAMEBUFFER,R),e.useProgram(E.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_),e.uniform1i(E.accum,0),e.uniform1i(E.encoded,t),e.uniform1f(E.samples,c),e.uniform2f(E.size,m,p)}function y(E,R=1){if(v)throw Error("Path tracer disposed");if(!Number.isInteger(R)||R<0||R>256)throw RangeError("Invalid sample count");let _=Qt(E);(m!==o.width||p!==o.height)&&b();let{eye:F,target:M,sun:N,sunColor:H,depth:q,radius:K,fov:U,exposure:V}=_,B=[...F,...M,...N,...H,q,K,U].join(",");g!==B&&(g=B,c=0);let z=Math.min(512,c+Math.max(R,c?0:1));for(;c<z;)w(n,l[(c+1)%2].fb,l[c%2].image),e.uniform3fv(n.eye,F),e.uniform3fv(n.target,M),e.uniform3fv(n.sun,N),e.uniform3fv(n.sunColor,H),e.uniform1f(n.tanFov,Math.tan(U*.5)),e.uniform1f(n.radius,K),e.uniform1i(n.depth,q),e.uniform1ui(n.frame,c),e.uniform1i(n.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),c++;let P=l[c%2];return w(s,null,P.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,P.guide),e.uniform1i(s.normals,1),e.uniform1f(s.exposure,V),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:c,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!v)for(let E of i)E();v=!0},y}function Et({eye:o,size:r,altitude:e=0,maxLevel:t=8,budget:i=121,detail:a=1.2,origin:n=[-r/2,-r/2]}){if(!o||o.length!==2||n.length!==2||![...o,...n,r,a,e].every(Number.isFinite)||r<=0||a<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function s(l,m,p){let c=r/2**l,g=n[0]+m*c,v=n[1]+p*c,b=Math.hypot(e,Math.max(0,Math.abs(o[0]-g-c/2)-c/2),Math.max(0,Math.abs(o[1]-v-c/2)-c/2)),w=c/(.05*r/2**t+b+c*.01);return{key:l+"/"+m+"/"+p,level:l,x:m,z:p,left:g,top:v,span:c,error:w,children:null}}let u=s(0,0,0),f=[u],h=[];function d(l){if(l.level>=t||l.error*a<=1)return;let m=h.length;for(;m>0;){let p=m-1>>1;if(h[p].error>=l.error)break;h[m]=h[p],m=p}h[m]=l}for(d(u);h.length&&f.length+4<=i;){let l=h[0],m=h.pop();if(h.length){let p=0;for(;p*2+1<h.length;){let c=p*2+1;if(c+1<h.length&&h[c+1].error>h[c].error&&c++,h[c].error<=m.error)break;h[p]=h[c],p=c}h[p]=m}l.children=[];for(let p=0;p<2;p++)for(let c=0;c<2;c++){let g=s(l.level+1,l.x*2+c,l.z*2+p);f.push(g),l.children.push(g),d(g)}}return{root:u,pages:f}}var Fe=class{constructor({load:r,release:e=()=>{},capacity:t=144,concurrency:i=3,onError:a=()=>{}}){if(typeof r!="function"||![t,i].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:r,release:e,capacity:t,concurrency:i,onError:a}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:r,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(r.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(r.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let i=this.cache.get(t);this.cache.delete(t),this.cache.set(t,i)}this.queue=r.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,i)=>i.level-t.level||t.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let r=this.queue.pop(),e=r.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(r,t.signal)).then(i=>{if(!this.wanted.has(e)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[a,n]of this.cache)if(!this.wanted.has(a)){this.cache.delete(a),this.release(n),this.evicted++;break}}this.cache.set(e,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(i,r))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let r=[],e=t=>{t.children&&t.children.every(i=>this.cache.has(i.key))?t.children.forEach(e):this.cache.has(t.key)&&r.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),r}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let r of this.jobs.values())r.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let r of this.cache.values())this.release(r);this.cache.clear(),this.root=null}}};function $t(o){let r=new Float32Array(o.length*8);return o.forEach(({x:e,y:t,w:i,h:a,color:n=[1,1,1,1]},s)=>{if(!(i>0&&a>0)||n.length!==4||![e,t,i,a,...n].every(Number.isFinite))throw RangeError("Invalid sprite");r.set([e,t,i,a,...n],8*s)}),r}function er(o,r,e,t,i,a){let n=0;for(let s=0;s<o.length;s+=8){if(Math.abs(o[s]-e)>i+o[s+2]*.5||Math.abs(o[s+1]-t)>a+o[s+3]*.5)continue;let u=s/2;r[n++]=u,r[n++]=u+1,r[n++]=u+2,r[n++]=u+2,r[n++]=u+1,r[n++]=u+3}return n/6}function yt(o,r){let e=o.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=$t(r),i=e.createProgram();function a(c,g){let v=e.createShader(c);if(e.shaderSource(v,`#version 300 es
`+g),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(v));e.attachShader(i,v),e.deleteShader(v)}if(a(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),a(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error(e.getProgramInfoLog(i));let n=e.getUniformLocation(i,"view"),s=e.createVertexArray();e.bindVertexArray(s);let u=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,u);let f=new Float32Array(r.length*4*6),h=r.length<16384?Uint16Array:Uint32Array,d=new h(r.length*6);for(let c=0;c<r.length;c++)for(let g=0;g<4;g++){let v=c*24+g*6;f[v]=t[c*8]+((g&1)-.5)*t[c*8+2],f[v+1]=t[c*8+1]+((g>>1)-.5)*t[c*8+3],f.set(t.subarray(c*8+4,c*8+8),v+2)}e.bufferData(e.ARRAY_BUFFER,f,e.STATIC_DRAW);for(let c=0;c<2;c++)e.enableVertexAttribArray(c),e.vertexAttribPointer(c,c?4:2,e.FLOAT,!1,24,c*8);let l=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,l),e.bufferData(e.ELEMENT_ARRAY_BUFFER,d.byteLength,e.DYNAMIC_DRAW),r.some(c=>c.color&&c.color[3]<1)?(e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1);let p=!1;return{draw(c,g,v,b,w=!0){e.viewport(0,0,o.width,o.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(i),e.bindVertexArray(s),e.uniform4f(n,c,g,1/v,1/b);let y=r.length;return(w||!p)&&(y=er(t,d,c,g,w?v:1/0,w?b:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,d,0,y*6),p=y===r.length),y&&e.drawElements(e.TRIANGLES,y*6,h===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(l),e.deleteBuffer(u),e.deleteVertexArray(s),e.deleteProgram(i)}}}function tr(o,r=[]){return tt(o,r,Be)}return _t(rr);})();
