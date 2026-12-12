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
var AGPlus=(()=>{var De=Object.defineProperty;var At=Object.getOwnPropertyDescriptor;var Ft=Object.getOwnPropertyNames;var _t=Object.prototype.hasOwnProperty;var Ze=(i,o)=>{for(var e in o)De(i,e,{get:o[e],enumerable:!0})},Mt=(i,o,e,t)=>{if(o&&typeof o=="object"||typeof o=="function")for(let r of Ft(o))!_t.call(i,r)&&r!==e&&De(i,r,{get:()=>o[r],enumerable:!(t=At(o,r))||t.enumerable});return i};var Nt=i=>Mt(De({},"__esModule",{value:!0}),i);var ir={};Ze(ir,{AnimationClip:()=>Ae,Clock:()=>Te,Cluster:()=>ae,Instances:()=>be,Resolution:()=>we,Simulation:()=>ye,Skeleton:()=>Re,TileStream:()=>Fe,basis:()=>ee,blendPoses:()=>vt,createMeshRenderer:()=>ft,createOrbitalRenderer:()=>ut,createPathTracer:()=>bt,createRenderer:()=>or,decodeGLB:()=>Ce,radianceGLSL:()=>wt,random:()=>ge,raycast:()=>st,screenRay:()=>at,selectTiles:()=>Et,skinPositions:()=>gt,spring:()=>it,spriteBatch:()=>yt,stats:()=>ct,streamGLB:()=>dt,surfaceBuffer:()=>Tt,sweepSphere:()=>nt});var ae=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(o,e,t,r=0){let a=[o,e,t];for(let n=0;n<3;n++)this.lo[n]=Math.min(this.lo[n],a[n]),this.hi[n]=Math.max(this.hi[n],a[n]);return this.v.push(o,e,t,r),this.v.length/4-1}quad(o,e,t,r){this.i.push(o,e,t,o,t,r)}finish(){let o=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:o,extent:o.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...o.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function ee(i,o){let e=Math.sin(i),t=Math.cos(i),r=Math.sin(o),a=Math.cos(o);return[t,0,-e,-e*r,a,-t*r,e*a,r,t*a]}function ge(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296)}function xe(i,o,e){let t=i.slice(6),r=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let a of[-1,1])r.push([...t.map((n,s)=>n*o+a*i[s]),0],[...t.map((n,s)=>n*e+a*i[s+3]),0]);return r}function se(i,o,e,t){let r=i.center,a=i.extent,n=r[0]-o[0],s=t*r[1]-o[1],d=r[2]-o[2];for(let c of e)if(c[0]*n+c[1]*s+c[2]*d+c[3]+Math.abs(c[0])*a[0]+Math.abs(c[1])*a[1]+Math.abs(c[2])*a[2]<-1e-4)return!1;return!0}function Je(i,o){if(i.length!==o)return!1;for(let e=0;e<o;e++)if(!Number.isFinite(i[e])||!Number.isFinite(Math.fround(i[e])))return!1;return!0}var be=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(o=64){if(!Number.isSafeInteger(o)||o<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,r=this.data,a=(s,d,c,u,h,f,m)=>{let p=r[h+u]+r[h+3]*(s*e[0]+d*e[1]+c*e[2]),l=r[h+3]*(Math.abs(s)*t[0]+Math.abs(d)*t[1]+Math.abs(c)*t[2])+.001;f[u]=Math.min(f[u],p-l),m[u]=Math.max(m[u],p+l)},n=[];for(let s=0;s<this.count;s+=o){let d=Math.min(this.count,s+o),c=[1/0,1/0,1/0],u=[-1/0,-1/0,-1/0];for(let h=12*s;h<12*d;h+=12){let f=r[h+4],m=r[h+5],p=r[h+6],l=r[h+7];a(1-2*(m*m+p*p),2*(f*m-l*p),2*(f*p+l*m),0,h,c,u),a(2*(f*m+l*p),1-2*(f*f+p*p),2*(m*p-l*f),1,h,c,u),a(2*(f*p-l*m),2*(m*p+l*f),1-2*(f*f+m*m),2,h,c,u)}n.push({start:s,count:d-s,center:c.map((h,f)=>(h+u[f])*.5),extent:c.map((h,f)=>(u[f]-h)*.5)})}return this.pages=n,this}constructor(o,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=o,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(o,e=1,t=[0,0,0,1],r=[1,1,1,1]){let a=this.count*12;if(a>=this.data.length)throw RangeError("Instance batch full");let n=Math.hypot(...t);if(!Je(o,3)||!Je(r,4)||t.length!==4||!(n>0)||!Number.isFinite(n)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(o,a),this.data[a+3]=e;for(let s=0;s<4;s++)this.data[a+4+s]=t[s]/n;return this.data.set(r,a+8),this.count++,this}};function Qe(i,o){let e=i.createVertexArray();i.bindVertexArray(e);function t(c,u,h){let f=i.createBuffer();return i.bindBuffer(c,f),i.bufferData(c,u,h),f}let r=t(i.ARRAY_BUFFER,o.mesh.vertices,i.STATIC_DRAW),a=t(i.ELEMENT_ARRAY_BUFFER,o.mesh.indices,i.STATIC_DRAW);i.enableVertexAttribArray(0),i.vertexAttribPointer(0,4,i.FLOAT,!1,16,0);let n=t(i.ARRAY_BUFFER,o.data.byteLength,i.DYNAMIC_DRAW);for(let c=1;c<=3;c++)i.enableVertexAttribArray(c),i.vertexAttribDivisor(c,1);i.bindVertexArray(null);let s=null,d=-1;return{upload(c=!0){return c&&o.pages&&o.pages===s?0:(i.bindBuffer(i.ARRAY_BUFFER,n),i.bufferSubData(i.ARRAY_BUFFER,0,o.data,0,o.count*12),s=o.pages,o.count*48)},draw(c,u,h,f){i.bindVertexArray(e),i.bindBuffer(i.ARRAY_BUFFER,n);function m(g,v){if(d!==g){for(let b=1;b<=3;b++)i.vertexAttribPointer(b,4,i.FLOAT,!1,48,g*48+(b-1)*16);d=g}i.drawElementsInstanced(i.TRIANGLES,o.mesh.indices.length,i.UNSIGNED_INT,0,v),f.calls++,f.submitted+=v,f.triangles+=v*o.mesh.indices.length/3}if(!o.pages||!u){m(0,o.count);return}let p=0,l=0;for(let g of o.pages)se(g,c,u,h)?(l||(p=g.start),l+=g.count):l&&(m(p,l),l=0);l&&m(p,l)},dispose(){i.deleteVertexArray(e);for(let c of[r,a,n])i.deleteBuffer(c)}}}var $e=`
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
}`;function tt(i,o,e){let t=i.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let r=[],a=!1;function n(_,Z){let k=t.createProgram();for(let[O,$]of[[t.VERTEX_SHADER,_],[t.FRAGMENT_SHADER,Z]]){let j=t.createShader(O);if(t.shaderSource(j,e.header+$),t.compileShader(j),!t.getShaderParameter(j,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(j));t.attachShader(k,j),t.deleteShader(j)}if(t.linkProgram(k),!t.getProgramParameter(k,t.LINK_STATUS))throw Error(t.getProgramInfoLog(k));let te={};for(let O of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])te[O]=t.getUniformLocation(k,O);return{p:k,...te}}let s=e.particleVertex&&n(e.particleVertex,e.particleFragment),d=new Float32Array(16),c=new Float32Array(12),u=new Float32Array(24),h=new Float32Array(24),f=new Float32Array(24),m=n(e.screen,e.sky),p=n(e.mesh,e.rock),l=n(e.waterVertex,e.sea),g=n(e.screen,e.composite),v=ge(34),b=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,b),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>v()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function w(_=!0,Z=!1){let k=t.createTexture(),te=t.createFramebuffer(),O=Z?t.createTexture():_?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,k),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let $ of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,$,t.CLAMP_TO_EDGE);return{t:k,fb:te,depth:O,dispose(){t.deleteTexture(k),t.deleteFramebuffer(te),Z?t.deleteTexture(O):_&&t.deleteRenderbuffer(O)},size($,j){if(t.bindTexture(t.TEXTURE_2D,k),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,$,j,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,te),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,k,0),Z){t.bindTexture(t.TEXTURE_2D,O),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,$,j,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Me of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Me,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,O,0)}else _&&(t.bindRenderbuffer(t.RENDERBUFFER,O),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,$,j),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,O));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=w(),E=w(!0,!!s),R,F,A=t.createVertexArray();t.bindVertexArray(A);let M=0,N=0,H=o.map(_=>{let Z={center:_.center,extent:_.extent,radius:_.radius,count:_.indices.length,start:M*4};return M+=_.indices.length,N+=_.vertices.length,Z}),q=new Float32Array(N),K=new Uint32Array(M),I=0,V=0;for(let _ of o){q.set(_.vertices,I);for(let Z of _.indices)K[V++]=Z+I/4;I+=_.vertices.length}function B(_,Z){let k=t.createBuffer();r.push(k),t.bindBuffer(_,k),t.bufferData(_,Z,t.STATIC_DRAW)}B(t.ARRAY_BUFFER,q),B(t.ELEMENT_ARRAY_BUFFER,K),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let z=t.getExtension("WEBGL_multi_draw"),P=new Int32Array(H.length),T=new Int32Array(H.length),D=null,L=null,W=0,U=0,Y=!1,re=new Map,_e;function de({eye:_,yaw:Z,pitch:k,fov:te,time:O,night:$,cull:j=!0,cache:Me=!0,effects:qe=!1,impacts:Ge=[],instances:Ne=[],instancePaging:Ve=!0,lights:oe=[]}){if(a)throw Error("Renderer disposed");let X=i.width,C=i.height,he=ee(Z,k),ie=Math.tan(te*.5),Oe=ie*X/C;(R!==X||F!==C)&&(y.size(X>>1,C>>1),E.size(X,C),R=X,F=C);let Xe=0,ce=0,He=0;if(oe.length>4)throw RangeError("At most four point lights");for(let x=0;x<oe.length;x++){let{position:S,radius:G,color:Pe}=oe[x];if(!(G>0)||!Number.isFinite(G)||S.length!==3||Pe.length!==3||!S.every(Number.isFinite)||!Pe.every(Number.isFinite))throw RangeError("Invalid point light");d.set(S,4*x),d[4*x+3]=1/(G*G),c.set(Pe,3*x)}let le=0,me=qe&&s?Math.min(6,Ge.length):0;for(let x=0;x<me;x++){let S=Ge[x];u.set(S.point,4*x),u[4*x+3]=O-S.start,f.set(S.normal,4*x),f[4*x+3]=S.kind,S.kind===0&&(h.set(S.point,4*le),h[4*le+3]=O-S.start,le++)}function pe(x,S){t.useProgram(x.p),x.lampCount&&(t.uniform1i(x.lampCount,oe.length),oe.length&&(t.uniform4fv(x.lamps,d),t.uniform3fv(x.radiance,c))),x===l?(t.uniform1i(x.impactCount,le),le&&t.uniform4fv(x.sources,h)):x===s&&me&&(t.uniform4fv(x.sources,u),t.uniform4fv(x.normals,f)),t.uniform1i(x.noiseMap,1),t.uniform1i(x.tex,0),t.uniform3fv(x.eye,_),t.uniformMatrix3fv(x.basis,!1,he),t.uniform2f(x.lens,Oe,ie),t.uniform1f(x.flip,S),t.uniform1f(x.time,O),t.uniform1f(x.phase,$)}function Se(x,S){pe(x,S),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),ce++}let We=[..._,Z,k,te,$,X,C,j].join(",");for(let[x,S]of re)Ne.includes(x)||(S.dispose(),re.delete(x));let ne={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ve=0;for(let x of Ne)x.count&&(_e??=n($e,e.instanceFragment??et),re.has(x)||re.set(x,Qe(t,x)),ne.uploadedBytes+=re.get(x).upload(Ve),ne.possible+=2*x.count,ve+=x.mesh.indices.length/3*x.count);let fe=!ve&&!oe.length&&Me&&D===We;D=ve||oe.length?null:We;let Ie=xe(he,Oe,ie),Ye=Math.max(1,Math.min(C>>1,Math.ceil((.5-.5*Math.tan(k)/ie+.133)*(C>>1))+2)),ze=Ie.slice(),Rt=ie*(2*Ye/(C>>1)-1);if(ze[3]=[...he.slice(6).map((x,S)=>x*Rt-he[S+3]),1e-4],!fe)for(let x of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,x<0?y.fb:E.fb),t.viewport(0,0,x<0?X>>1:X,x<0?C>>1:C),j&&x<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X>>1,Ye)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(A),pe(p,x),t.enable(t.CULL_FACE),t.frontFace(x>0?t.CCW:t.CW);let S=0;for(let G of H)j&&!se(G,_,x<0?ze:Ie,x)||(He++,Xe+=G.count/3,S&&P[S-1]+T[S-1]*4===G.start?T[S-1]+=G.count:(P[S]=G.start,T[S++]=G.count));if(S&&z)z.multiDrawElementsWEBGL(t.TRIANGLES,T,0,t.UNSIGNED_INT,P,0,S),ce++;else for(let G=0;G<S;G++)t.drawElements(t.TRIANGLES,T[G],t.UNSIGNED_INT,P[G]),ce++;if(t.disable(t.CULL_FACE),ve){pe(_e,x);for(let G of Ne)G.count&&re.get(G).draw(_,j&&Ve?x<0?ze:Ie:null,x,ne)}t.depthFunc(t.LEQUAL),Se(m,x),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}fe&&(t.bindFramebuffer(t.FRAMEBUFFER,E.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Se(l,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,E.t),t.useProgram(g.p),t.uniform2f(g.px,1/X,1/C);let je=Math.max(0,Math.min(C,Math.ceil(C*(.5-.5*Math.tan(k)/ie))+19));fe||(Y=!1);let Ke=fe&&je<C*.78;Ke&&(L||(L=w(!1)),(W!==X||U!==C)&&(L.size(X,C),W=X,U=C),t.bindFramebuffer(t.FRAMEBUFFER,L.fb),t.bindTexture(t.TEXTURE_2D,E.t),Y&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X,je))),Se(g,1),Ke&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,X,C,0,0,X,C,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),Y=!0);let Ue=0;return qe&&s&&(pe(s,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,E.depth),t.uniform1i(s.surfaceDepth,2),t.uniform1f(s.viewportHeight,C),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Ue=3072+me*1024,t.drawArrays(t.POINTS,0,Ue),ce++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Ue,active:me,cached:fe,dynamicTriangles:ne.triangles,instanceStats:ne,triangles:Xe,batches:ce+ne.calls,visible:He,available:H.length*2,fullTriangles:M*2/3,multidraw:!!z}}return de.releaseInstances=()=>{for(let _ of re.values())_.dispose();re.clear()},de.dispose=()=>{if(!a){a=!0,de.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(A);for(let _ of r)t.deleteBuffer(_);for(let _ of[E,y,L])_?.dispose();for(let _ of[s,_e,p,l,m,g])_&&t.deleteProgram(_.p);t.deleteTexture(b)}},de}var Be={};Ze(Be,{composite:()=>Ct,header:()=>It,mesh:()=>Pt,particleFragment:()=>ot,particleVertex:()=>rt,ray:()=>Ee,rock:()=>Dt,screen:()=>zt,sea:()=>Lt,sky:()=>Ut,waterVertex:()=>Bt});var rt=`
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
}`;var It=`#version 300 es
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
`,zt=`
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
}`,Pt=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Dt=`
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
}`,Bt=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Lt=Ee+`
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
}`,Ct=Ee+`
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
}`;var ye=class{tick=0;pending=0;dropped=0;constructor(o,{hz:e=60,capacity:t=3600,playback:r=null}={}){if(typeof o!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(r!==null&&(!(r instanceof Int8Array)||r.length!==t||r.includes(-128)))throw TypeError("Invalid replay");this.step=o,this.hz=e,this.replaying=r!==null,this.tape=r?r.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(o,e=0){if(!Number.isFinite(o)||o<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(o,.25);this.dropped+=o-t,this.pending+=t*this.hz;let r=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let a=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(a))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,a))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,r++,this.pending=Math.max(0,this.pending-1)}return r}recording(){return this.tape.slice(0,this.tick)}};function it(i,o,e,t,r){let a=i-e,n=o+t*a,s=Math.exp(-t*r);return[e+(a+r*n)*s,(o-t*r*n)*s]}function nt(i,o,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let r=o[0]-i[0],a=o[1]-i[1],n=o[2]-i[2],s=i[0]-e[0],d=i[1]-e[1],c=i[2]-e[2],u=r*r+a*a+n*n,h=r*s+a*d+n*c,f=s*s+d*d+c*c-t*t;if(f<=0)return 0;let m=a*c-n*d,p=n*s-r*c,l=r*d-a*s,g=u*t*t-(m*m+p*p+l*l);if(h>=0||g<0)return null;let v=f/(-h+Math.sqrt(g));return v<=1?v:null}function at({yaw:i,pitch:o,fov:e},t,r,a){let n=ee(i,o),s=Math.tan(e*.5),d=(2*r-1)*s*t,c=(1-2*a)*s,u=Math.hypot(d,c,1);return[0,1,2].map(h=>(n[h]*d+n[h+3]*c+n[h+6])/u)}function kt({center:i,extent:o},e,t,r){let a=0,n=r;for(let s=0;s<3;s++){let d=i[s]-e[s];if(Math.abs(t[s])<1e-10){if(Math.abs(d)>o[s]+1e-5)return!1;continue}let c=(d-o[s]-1e-5)/t[s],u=(d+o[s]+1e-5)/t[s];if(a=Math.max(a,Math.min(c,u)),n=Math.min(n,Math.max(c,u)),n<a)return!1}return!0}function st(i,o,e,t=450){let r=null,a=Math.hypot(e[0],e[1],e[2]);if(!(a>0)||!Number.isFinite(a))return null;let n=e[0]/a,s=e[1]/a,d=e[2]/a,c=[n,s,d];for(let u of i){if(!kt(u,o,c,t))continue;let{vertices:h,indices:f}=u;for(let m=0;m<f.length;m+=3){let p=4*f[m],l=4*f[m+1],g=4*f[m+2],v=h[l]-h[p],b=h[l+1]-h[p+1],w=h[l+2]-h[p+2],y=h[g]-h[p],E=h[g+1]-h[p+1],R=h[g+2]-h[p+2],F=s*R-d*E,A=d*y-n*R,M=n*E-s*y,N=v*F+b*A+w*M,H=Math.abs(v*F)+Math.abs(b*A)+Math.abs(w*M);if(Math.abs(N)<=8*Number.EPSILON*H)continue;let q=o[0]-h[p],K=o[1]-h[p+1],I=o[2]-h[p+2],V=(F*q+A*K+M*I)/N;if(V<0||V>1)continue;let B=K*w-I*b,z=I*v-q*w,P=q*b-K*v,T=(n*B+s*z+d*P)/N;if(T<0||V+T>1)continue;let D=(y*B+E*z+R*P)/N;if(D<.08||D>=t)continue;let L=[b*R-w*E,w*y-v*R,v*E-b*y],W=Math.hypot(...L)*Math.sign(N);t=D,r={distance:D,normal:L.map(U=>U/W),material:h[p+3],point:c.map((U,Y)=>o[Y]+D*U)}}}return r}function ct(i){if(!i.length)return null;let o=[...i].sort((t,r)=>t-r),e=i.reduce((t,r)=>t+r,0)/i.length;return{frames:i.length,fps:1e3/e,meanMs:e,p95Ms:o[Math.ceil(o.length*.95)-1]}}var we=class{scale=1;fast=0;adjust(o){return this.fast=o<17.6?this.fast+1:0,o>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Te=class{remainder=0;advance(o,e){let t=.016666666666666666;for(this.remainder+=Math.min(.1,o);this.remainder>=t;)e(t),this.remainder-=t}};var qt=`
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
}`;function Le(i){return i?.length===3&&[0,1,2].every(o=>Number.isFinite(i[o])&&Number.isFinite(Math.fround(i[o])))}function lt(i,...o){return{arrayStride:16*o.length,stepMode:i,attributes:o.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function ft(i){let o=globalThis.navigator?.gpu,e=await o?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=i.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let r=await e.requestDevice(),a=o.getPreferredCanvasFormat(),n="depth24plus",s;try{let b=r.createShaderModule({label:"AG+ mesh shader",code:qt});s=await r.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:b,entryPoint:"vertex",buffers:[lt("vertex",0),lt("instance",1,2,3)]},fragment:{module:b,entryPoint:"fragment",targets:[{format:a}]},depthStencil:{format:n,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:r,format:a,alphaMode:"opaque"})}catch(b){throw r.destroy(),b}let d=new Float32Array(48),c=r.createBuffer({size:d.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),u=r.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:c}}]}),h=new Map,f,m=!1,p=!1;r.lost.then(()=>{p=!0});function l(b,w,y){let E=r.createBuffer({size:b,usage:w|GPUBufferUsage.COPY_DST});return y&&r.queue.writeBuffer(E,0,y),E}function g(b){let{vertices:w,indices:y}=b.mesh,E=l(w.byteLength,GPUBufferUsage.VERTEX,w),R=l(y.byteLength,GPUBufferUsage.INDEX,y),F=l(b.data.byteLength,GPUBufferUsage.VERTEX);return{points:E,ids:R,records:F,pages:null,destroy(){E.destroy(),R.destroy(),F.destroy()}}}function v({eye:b,yaw:w=0,pitch:y=0,fov:E=1,instances:R=[],lights:F=[],cull:A=!0}){if(m||p)throw Error(m?"Renderer disposed":"WebGPU device lost");let{width:M,height:N}=i;if(!M||!N||Math.max(M,N)>r.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Le(b)||!Number.isFinite(w)||!Number.isFinite(y)||!Number.isFinite(E)||!(E>0&&E<Math.PI))throw RangeError("Invalid camera");if(F.length>4)throw RangeError("At most four point lights");let H=ee(w,y),q=Math.tan(E*.5),K=q*M/N;if(!Number.isFinite(Math.fround(1/K))||!Number.isFinite(Math.fround(1/q)))throw RangeError("Invalid field of view");let I=xe(H,K,q);d.set(b),d[3]=F.length;for(let T=0;T<3;T++)d.set(H.slice(T*3,T*3+3),4+T*4);d[7]=1/K,d[11]=1/q;for(let T=0;T<F.length;T++){let{position:D,radius:L,color:W}=F[T]??{};if(!Le(D)||!Le(W)||!Number.isFinite(L)||L<=0||!Number.isFinite(Math.fround(1/(L*L))))throw RangeError("Invalid point light");let U=16+T*8;d.set(D,U),d[U+3]=1/(L*L),d.set(W,U+4)}r.queue.writeBuffer(c,0,d),(f?.width!==M||f?.height!==N)&&(f?.destroy(),f=r.createTexture({size:[M,N],format:n,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let V=new Set(R);for(let[T,D]of h)V.has(T)||(D.destroy(),h.delete(T));let B=r.createCommandEncoder(),z=B.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:f.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});z.setPipeline(s),z.setBindGroup(0,u);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let T of R){let L=function(W,U){z.drawIndexed(T.mesh.indices.length,U,0,0,W),P.calls++,P.submitted+=U,P.triangles+=U*T.mesh.indices.length/3};if(!T.count||!T.mesh.indices.length)continue;P.possible+=T.count,h.has(T)||h.set(T,g(T));let D=h.get(T);if((!T.pages||T.pages!==D.pages)&&(r.queue.writeBuffer(D.records,0,T.data,0,T.count*12),D.pages=T.pages,P.uploadedBytes+=T.count*48),z.setVertexBuffer(0,D.points),z.setVertexBuffer(1,D.records),z.setIndexBuffer(D.ids,"uint32"),A&&T.pages){let W=0,U=0;for(let Y of T.pages)se(Y,b,I,1)?(U||(W=Y.start),U+=Y.count):U&&(L(W,U),U=0);U&&L(W,U)}else L(0,T.count)}return z.end(),r.queue.submit([B.finish()]),P}return v.lost=r.lost,v.dispose=()=>{if(!m){m=!0;for(let b of h.values())b.destroy();h.clear(),c.destroy(),f?.destroy(),t.unconfigure(),r.destroy()}},v}function Gt({eye:i,yaw:o=0,pitch:e=0,fov:t=1,time:r=0,exposure:a=1,near:n=.08,far:s=450,cull:d=!0,count:c},u,h,f){let m=c??f;if(!Number.isInteger(m)||m<1||m>f||!(u>0&&h>0&&n>0&&s>n&&a>0&&t>0&&t<Math.PI)||i?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=ee(o,e),l=Math.tan(t/2),g=Float32Array.of(...i,r,...p.slice(0,3),l*u/h,...p.slice(3,6),l,...p.slice(6),h,n,s,a,m,d?1:0,0,0,0);if(!g.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return g}var Vt=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Ot=Vt+`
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
}`,Xt=`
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
}`,Ht=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Wt(i,o,e,t){let r=await e.requestDevice(),a=!1,n=null,s,d=!1,c=null;r.lost.then(u=>{a||t?.(u.message)});try{let m=function(I,V){return r.createBuffer({size:I,usage:V})},w=function(I){return r.createShaderModule({code:I})},A=function(I,V){return r.createBindGroup({layout:I.getBindGroupLayout(0),entries:V.map((B,z)=>({binding:z,resource:B}))})},u=navigator.gpu.getPreferredCanvasFormat(),h=o.length/16,f=GPUBufferUsage;r.pushErrorScope("validation");let p=m(o.byteLength,f.STORAGE|f.COPY_DST),l=m(h*32,f.STORAGE),g=m(16,f.INDIRECT|f.STORAGE|f.COPY_DST|f.COPY_SRC),v=m(96,f.UNIFORM|f.COPY_DST),b=m(16,f.COPY_DST|f.MAP_READ);r.queue.writeBuffer(p,0,o),r.queue.writeBuffer(g,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[E,R,F]=await Promise.all([r.createComputePipelineAsync({layout:"auto",compute:{module:w(Ot),entryPoint:"simulate"}}),...[[Xt,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[Ht,"screen","film",{format:u}]].map(([I,V,B,z])=>{let P=w(I);return r.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:V},fragment:{module:P,entryPoint:B,targets:[z]},primitive:{topology:"triangle-strip"}})})]),M=A(E,[v,p,l,g].map(I=>({buffer:I}))),N=A(R,[{buffer:l}]),H=await r.popErrorScope();if(H)throw Error(H.message);let q=i.getContext("webgpu");if(!q)throw Error("Cannot initialize WebGPU canvas");return q.configure({device:r,format:u,alphaMode:"opaque"}),{backend:"WebGPU",draw:(I,V)=>{(!n||n.width!==i.width||n.height!==i.height)&&(n?.destroy(),n=r.createTexture({size:[i.width,i.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),s=A(F,[n.createView()])),r.queue.writeBuffer(v,0,I);let B=r.createCommandEncoder();B.clearBuffer(g,4,4);let z=B.beginComputePass();z.setPipeline(E),z.setBindGroup(0,M),z.dispatchWorkgroups(Math.ceil(I[19]/128)),z.end();function P(D,L,W,U){let Y=B.beginRenderPass({colorAttachments:[{view:D,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});Y.setPipeline(L),Y.setBindGroup(0,W),U?Y.drawIndirect(g,0):Y.draw(3),Y.end()}P(n.createView(),R,N,!0),P(q.getCurrentTexture().createView(),F,s,!1);let T=V&&!d;if(T&&B.copyBufferToBuffer(g,0,b,0,16),r.queue.submit([B.finish()]),T)return d=!0,b.mapAsync(GPUMapMode.READ).then(()=>(c=new Uint32Array(b.getMappedRange())[1],b.unmap(),c)).finally(()=>{d=!1})},visible:()=>c,idle:()=>r.queue.onSubmittedWorkDone(),dispose(){a=!0,q.unconfigure(),n?.destroy(),r.destroy()}}}catch(u){throw a=!0,r.destroy(),u}}function Yt(i,o){let e=i.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),r=[];function a(l,g){let v=e.createProgram();for(let[b,w]of[[e.VERTEX_SHADER,l],[e.FRAGMENT_SHADER,g]]){let y=e.createShader(b);if(e.shaderSource(y,`#version 300 es
precision highp float;
`+w),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(v,y),e.deleteShader(y)}if(e.linkProgram(v),!e.getProgramParameter(v,e.LINK_STATUS))throw Error(e.getProgramInfoLog(v));return r.push(v),v}let n=a(`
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
 }`),d=e.createVertexArray(),c=e.createBuffer(),u=e.createFramebuffer(),h=e.createTexture(),f=e.getUniformLocation(n,"f[0]");e.bindVertexArray(d),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,o,e.STATIC_DRAW);for(let l=0;l<4;l++)e.enableVertexAttribArray(l),e.vertexAttribPointer(l,4,e.FLOAT,!1,64,16*l),e.vertexAttribDivisor(l,0);e.bindVertexArray(null);let m,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(l){if(e.bindFramebuffer(e.FRAMEBUFFER,u),(m!==i.width||p!==i.height)&&(m=i.width,p=i.height,e.bindTexture(e.TEXTURE_2D,h),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,h,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,m,p),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(n),e.bindVertexArray(d),e.uniform4fv(f,l),e.drawArrays(e.POINTS,0,l[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,h),e.useProgram(s),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let l of r)e.deleteProgram(l);e.deleteBuffer(c),e.deleteVertexArray(d),e.deleteFramebuffer(u),e.deleteTexture(h)}}}async function ut(i,o,{backend:e="auto",onLost:t}={}){if(!(o instanceof Float32Array)||o.length<16||o.length%16||o.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let r,a=null,n=!1;if(e!=="webgl2")try{let s=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!s)throw Error("WebGPU adapter unavailable");r=await Wt(i,o,s,t)}catch(s){if(e==="webgpu")throw s;a=s.message}return r??=Yt(i,o),{backend:r.backend,fallbackReason:a,visible:r.visible,idle:r.idle,draw(s,d=!1){if(n)throw Error("Renderer disposed");let c=Gt(s,i.width,i.height,o.length/16);return r.draw(c,d)},dispose(){n||(n=!0,r.dispose())}}}var J=i=>{throw new Error("GLB: "+i)};function Q(i){return(!Number.isSafeInteger(i)||i<0)&&J("invalid integer"),i}function Ce(i,{mesh:o=0,primitive:e=0,material:t=5}={}){(!(i instanceof ArrayBuffer)||i.byteLength<28||i.byteLength>128*1024**2)&&J("invalid file size");let r=new DataView(i),a=g=>r.getUint32(g,!0);(a(0)!==1179937895||a(4)!==2||a(8)!==r.byteLength)&&J("expected glTF 2.0");let n=a(12),s=28+n;(a(16)!==1313821514||n%4||s>i.byteLength||n>8*1024**2)&&J("JSON chunk"),(a(s-4)!==5130562||s+a(s-8)!==i.byteLength)&&J("binary chunk");let d=JSON.parse(new TextDecoder().decode(new Uint8Array(i,20,n)));(d.asset?.version!=="2.0"||d.extensionsRequired?.length||d.buffers?.length!==1||d.buffers[0].uri!==void 0)&&J("expected embedded uncompressed data");let c=Q(d.buffers[0].byteLength);c>a(s-8)&&J("truncated buffer");let u=d.meshes?.[Q(o)]?.primitives?.[Q(e)];(!u||(u.mode??4)!==4)&&J("expected a triangle primitive");function h(g,v,b){let w=d.accessors?.[Q(g)];(!w||w.type!==v||w.normalized||w.sparse||!Q(w.count)||w.count>b)&&J("unsupported accessor");let y=d.bufferViews?.[Q(w.bufferView)];(!y||y.buffer!==0)&&J("invalid buffer view");let E=Q(y.byteOffset??0),R=Q(w.byteOffset??0),F=Q(y.byteLength),A=v==="VEC3"?w.componentType===5126?12:0:{5121:1,5123:2,5125:4}[w.componentType]||0,M=Q(y.byteStride??A);return(!A||M<A||M>252||E+F>c||R+M*(w.count-1)+A>F)&&J("accessor out of bounds"),{at:s+E+R,stride:M,width:A,count:w.count}}let f=h(u.attributes?.POSITION,"VEC3",1e6),m=u.indices===void 0?null:h(u.indices,"SCALAR",3e6),p=m?.count??f.count;p%3&&J("incomplete triangle");let l=new ae;for(let g=0;g<f.count;g++){let v=f.at+g*f.stride,b=r.getFloat32(v,!0),w=r.getFloat32(v+4,!0),y=r.getFloat32(v+8,!0);Number.isFinite(b+w+y)||J("non-finite position"),l.point(b,w,y,t)}for(let g=0;g<p;g++){let v=m?m.at+g*m.stride:0,b=m?m.width===1?r.getUint8(v):m.width===2?r.getUint16(v,!0):a(v):g;b>=f.count&&J("invalid index"),l.i.push(b)}return l.finish()}async function*dt(i,{signal:o,onProgress:e,limit:t=64*1024**2,fetcher:r=fetch,...a}={}){if(!Array.isArray(i)||!i.length||!Q(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let n=0;for(let[s,d]of i.entries()){o?.throwIfAborted();let c=await r(d,{signal:o});if(!c.ok||!c.body)throw Error("Asset request failed ("+c.status+")");let u=c.body.getReader(),h=[],f=0,m=!1;try{for(;;){o?.throwIfAborted();let{done:g,value:v}=await u.read();if(g){m=!0;break}if(n+=v.byteLength,f+=v.byteLength,n>t)throw RangeError("Asset budget exceeded");h.push(v),e?.({level:s,loaded:n,size:f})}}finally{m||await u.cancel().catch(()=>{}),u.releaseLock()}o?.throwIfAborted();let p=new Uint8Array(f),l=0;for(let g of h)p.set(g,l),l+=g.length;yield{level:s,loaded:n,mesh:Ce(p.buffer,a)}}}var ke=(i,o)=>i&&i.length===o&&Array.from(i).every(Number.isFinite);function ue(i){for(let o=0;o<i.length;o++)if(!Number.isFinite(i[o]))throw RangeError("Pose exceeds numeric range");return i}function mt(i){if(!ke(i,4))throw TypeError("Expected XYZW rotation");let o=Math.hypot(...i);if(!(o>0&&Number.isFinite(o)))throw RangeError("Invalid rotation");return Array.from(i,e=>e/o)}function pt(i,o,e,t,r,a,n){let s=0;for(let m=0;m<4;m++)s+=e[t+m]*r[a+m];let d=s<0?-1:1;s=Math.abs(s);let c=1-n,u=n;if(s<.9995){let m=Math.acos(s),p=Math.sin(m);c=Math.sin((1-n)*m)/p,u=Math.sin(n*m)/p}let h=0;for(let m=0;m<4;m++){let p=c*e[t+m]+d*u*r[a+m];i[o+m]=p,h+=p*p}if(!(h>0))throw RangeError("Invalid quaternion");let f=1/Math.sqrt(h);for(let m=0;m<4;m++)i[o+m]*=f}function vt(i,o,e,t=new Float32Array(i.length)){if(i.length!==o.length||i.length%7||t.length!==i.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let r=0;r<i.length;r+=7){for(let a=r;a<r+3;a++)t[a]=i[a]*(1-e)+o[a]*e;pt(t,r+3,i,r+3,o,r+3,e)}return ue(t)}function jt(i,o,e){let t=o[e+3],r=o[e+4],a=o[e+5],n=o[e+6],s=2/(t*t+r*r+a*a+n*n);if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid joint rotation");i[0]=1-(r*r+a*a)*s,i[1]=(t*r+n*a)*s,i[2]=(t*a-n*r)*s,i[4]=(t*r-n*a)*s,i[5]=1-(t*t+a*a)*s,i[6]=(r*a+n*t)*s,i[8]=(t*a+n*r)*s,i[9]=(r*a-n*t)*s,i[10]=1-(t*t+r*r)*s,i[12]=o[e],i[13]=o[e+1],i[14]=o[e+2],i[15]=1}function ht(i,o,e,t,r,a){for(let n=0;n<16;n+=4){let s=r[a+n],d=r[a+n+1],c=r[a+n+2],u=r[a+n+3];for(let h=0;h<4;h++)i[o+n+h]=e[t+h]*s+e[t+h+4]*d+e[t+h+8]*c+e[t+h+12]*u}}function Kt(i,o,e){for(let t=0;t<3;t++)for(let r=0;r<3;r++)i[e+4*t+r]=o[e+4*r+t];for(let t=0;t<3;t++)i[e+12+t]=-(i[e+t]*o[e+12]+i[e+t+4]*o[e+13]+i[e+t+8]*o[e+14]);i[e+15]=1}var Re=class{constructor(o){if(!Array.isArray(o)||!o.length)throw TypeError("Empty skeleton");this.count=o.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),o.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:r=[0,0,0,1]},a)=>{if(!Number.isInteger(e)||e<-1||e>=a)throw RangeError("Parents must precede children");if(!ke(t,3))throw TypeError("Invalid translation");this.parents[a]=e,this.bindPose.set(t,7*a),this.bindPose.set(mt(r),7*a+3)}),this.update(ue(this.bindPose));for(let e=0;e<this.world.length;e+=16)Kt(this.inverseBind,this.world,e);this.update(this.bindPose)}update(o){if(o.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:r,palette:a,inverseBind:n}=this;for(let s=0;s<e.length;s++){jt(r,o,7*s);let d=16*s;e[s]===-1?t.set(r,d):ht(t,d,t,e[s]*16,r,0),ht(a,d,t,d,n,d)}return ue(a)}},Ae=class{constructor(o,e,{loop:t=!0}={}){this.loop=t,this.bind=o.bindPose.slice(),this.duration=0;let r=new Set;this.tracks=e.map(({joint:a,times:n,translations:s,rotations:d})=>{if(!Number.isInteger(a)||a<0||a>=o.count||r.has(a))throw RangeError("Invalid or duplicate joint");if(r.add(a),!n?.length||!s&&!d)throw TypeError("Empty track");let c=n.length,u=s?new Float32Array(c*3):null,h=d?new Float32Array(c*4):null;if(u&&s.length!==c||h&&d.length!==c)throw RangeError("Key count");for(let f=0;f<c;f++){if(!Number.isFinite(n[f])||n[f]<0||f&&n[f]<=n[f-1])throw RangeError("Key times must increase");if(u){if(!ke(s[f],3))throw TypeError("Invalid translation");u.set(s[f],f*3)}h&&h.set(mt(d[f]),f*4)}return u&&ue(u),this.duration=Math.max(this.duration,n[c-1]),{offset:7*a,times:Float64Array.from(n),p:u,q:h}})}sample(o,e=new Float32Array(this.bind.length)){if(!Number.isFinite(o)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,r=this.loop&&t?(o%t+t)%t:o;e.set(this.bind);for(let{offset:a,times:n,p:s,q:d}of this.tracks){let c=0,u=n.length-1;for(;u-c>1;){let f=c+u>>1;r<n[f]?u=f:c=f}let h=c===u?0:Math.max(0,Math.min(1,(r-n[c])/(n[u]-n[c])));if(s)for(let f=0;f<3;f++)e[a+f]=(1-h)*s[3*c+f]+h*s[3*u+f];d&&pt(e,a+3,d,4*c,d,4*u,h)}return e}};function gt(i,o,e,t,r=new Float32Array(i.length)){if(i.length%3||r.length!==i.length||o.length!==i.length/3*4||o.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let a=0,n=0;a<i.length;a+=3,n+=4){let s=i[a],d=i[a+1],c=i[a+2],u=0,h=0,f=0,m=0;for(let p=n;p<n+4;p++){let l=e[p],g=o[p];if(!Number.isFinite(l)||l<0||!Number.isInteger(g)||g<0||g>=t.length/16)throw RangeError("Invalid joint or weight");let v=g*16;u+=l,h+=l*(s*t[v]+d*t[v+4]+c*t[v+8]+t[v+12]),f+=l*(s*t[v+1]+d*t[v+5]+c*t[v+9]+t[v+13]),m+=l*(s*t[v+2]+d*t[v+6]+c*t[v+10]+t[v+14])}if(!(u>0))throw RangeError("Missing influences");r[a]=h/u,r[a+1]=f/u,r[a+2]=m/u}return ue(r)}var Zt=`#version 300 es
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
`,Jt=`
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
`,Qt=`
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
}`,$t=xt+`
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
}`;function er({eye:i,target:o,sun:e,fov:t=1,depth:r=4,radius:a=.035,exposure:n=1,sunColor:s=[2.8,2.2,1.65]}){if(![i,o,e,s].every(c=>c?.length===3&&[...c].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(r)||r<1||r>6||!(n>0&&Number.isFinite(n))||!(a>=0&&a<=1))throw RangeError("Invalid path tracing parameters");let d=Math.hypot(...e);if(d<1e-8||Math.hypot(o[0]-i[0],o[2]-i[2])<1e-8)throw RangeError("Degenerate direction");return{eye:i,target:o,sun:Array.from(e,c=>c/d),sunColor:s,fov:t,depth:r,radius:a,exposure:n}}function bt(i,o){let e=i.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),r=[];function a(E){let R=e.createProgram();r.push(()=>e.deleteProgram(R));for(let[A,M]of[[e.VERTEX_SHADER,Zt],[e.FRAGMENT_SHADER,E]]){let N=e.createShader(A);if(e.shaderSource(N,M),e.compileShader(N),!e.getShaderParameter(N,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(N));e.attachShader(R,N),e.deleteShader(N)}if(e.linkProgram(R),!e.getProgramParameter(R,e.LINK_STATUS))throw Error(e.getProgramInfoLog(R));let F={};for(let A of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])F[A]=e.getUniformLocation(R,A);return{p:R,...F}}let n=a(xt+Jt+o+Qt),s=a($t);function d(){let E=e.createTexture();return r.push(()=>e.deleteTexture(E)),E}let c=d();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,c);let u=831,h=Uint8Array.from({length:64**3},()=>(u=Math.imul(1664525,u)+1013904223>>>0,u>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,h),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let f=Array.from({length:2},()=>{let E=e.createFramebuffer();return r.push(()=>e.deleteFramebuffer(E)),{fb:E,image:d(),guide:d()}}),m=0,p=0,l=0,g="",v=!1;function b(){if(m=i.width,p=i.height,!m||!p)throw RangeError("Empty render target");for(let{fb:E,image:R,guide:F}of f){e.bindFramebuffer(e.FRAMEBUFFER,E);for(let[A,M]of[R,F].entries()){let N=!t&&A===0;e.bindTexture(e.TEXTURE_2D,M),e.texImage2D(e.TEXTURE_2D,0,N?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,N?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+A,e.TEXTURE_2D,M,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,m,p),l=0}function w(E,R,F){e.bindFramebuffer(e.FRAMEBUFFER,R),e.useProgram(E.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,F),e.uniform1i(E.accum,0),e.uniform1i(E.encoded,t),e.uniform1f(E.samples,l),e.uniform2f(E.size,m,p)}function y(E,R=1){if(v)throw Error("Path tracer disposed");if(!Number.isInteger(R)||R<0||R>256)throw RangeError("Invalid sample count");let F=er(E);(m!==i.width||p!==i.height)&&b();let{eye:A,target:M,sun:N,sunColor:H,depth:q,radius:K,fov:I,exposure:V}=F,B=[...A,...M,...N,...H,q,K,I].join(",");g!==B&&(g=B,l=0);let z=Math.min(512,l+Math.max(R,l?0:1));for(;l<z;)w(n,f[(l+1)%2].fb,f[l%2].image),e.uniform3fv(n.eye,A),e.uniform3fv(n.target,M),e.uniform3fv(n.sun,N),e.uniform3fv(n.sunColor,H),e.uniform1f(n.tanFov,Math.tan(I*.5)),e.uniform1f(n.radius,K),e.uniform1i(n.depth,q),e.uniform1ui(n.frame,l),e.uniform1i(n.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),l++;let P=f[l%2];return w(s,null,P.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,P.guide),e.uniform1i(s.normals,1),e.uniform1f(s.exposure,V),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:l,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!v)for(let E of r)E();v=!0},y}function Et({eye:i,size:o,altitude:e=0,maxLevel:t=8,budget:r=121,detail:a=1.2,origin:n=[-o/2,-o/2]}){if(!i||i.length!==2||n.length!==2||![...i,...n,o,a,e].every(Number.isFinite)||o<=0||a<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(r)||r<1||r>1e6)throw RangeError("Invalid tile selection");function s(f,m,p){let l=o/2**f,g=n[0]+m*l,v=n[1]+p*l,b=Math.hypot(e,Math.max(0,Math.abs(i[0]-g-l/2)-l/2),Math.max(0,Math.abs(i[1]-v-l/2)-l/2)),w=l/(.05*o/2**t+b+l*.01);return{key:f+"/"+m+"/"+p,level:f,x:m,z:p,left:g,top:v,span:l,error:w,children:null}}let d=s(0,0,0),c=[d],u=[];function h(f){if(f.level>=t||f.error*a<=1)return;let m=u.length;for(;m>0;){let p=m-1>>1;if(u[p].error>=f.error)break;u[m]=u[p],m=p}u[m]=f}for(h(d);u.length&&c.length+4<=r;){let f=u[0],m=u.pop();if(u.length){let p=0;for(;p*2+1<u.length;){let l=p*2+1;if(l+1<u.length&&u[l+1].error>u[l].error&&l++,u[l].error<=m.error)break;u[p]=u[l],p=l}u[p]=m}f.children=[];for(let p=0;p<2;p++)for(let l=0;l<2;l++){let g=s(f.level+1,f.x*2+l,f.z*2+p);c.push(g),f.children.push(g),h(g)}}return{root:d,pages:c}}var Fe=class{constructor({load:o,release:e=()=>{},capacity:t=144,concurrency:r=3,onError:a=()=>{}}){if(typeof o!="function"||![t,r].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:o,release:e,capacity:t,concurrency:r,onError:a}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:o,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(o.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(o.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let r=this.cache.get(t);this.cache.delete(t),this.cache.set(t,r)}this.queue=o.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,r)=>r.level-t.level||t.error-r.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let o=this.queue.pop(),e=o.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(o,t.signal)).then(r=>{if(!this.wanted.has(e)||this.disposed){this.release(r);return}if(this.cache.size>=this.capacity){for(let[a,n]of this.cache)if(!this.wanted.has(a)){this.cache.delete(a),this.release(n),this.evicted++;break}}this.cache.set(e,r),this.loaded++}).catch(r=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(r,o))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let o=[],e=t=>{t.children&&t.children.every(r=>this.cache.has(r.key))?t.children.forEach(e):this.cache.has(t.key)&&o.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),o}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let o of this.jobs.values())o.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let o of this.cache.values())this.release(o);this.cache.clear(),this.root=null}}};function tr(i){let o=new Float32Array(i.length*8);return i.forEach(({x:e,y:t,w:r,h:a,color:n=[1,1,1,1]},s)=>{if(!(r>0&&a>0)||n.length!==4||![e,t,r,a,...n].every(Number.isFinite))throw RangeError("Invalid sprite");o.set([e,t,r,a,...n],8*s)}),o}function rr(i,o,e,t,r,a){let n=0;for(let s=0;s<i.length;s+=8){if(Math.abs(i[s]-e)>r+i[s+2]*.5||Math.abs(i[s+1]-t)>a+i[s+3]*.5)continue;let d=s/2;o[n++]=d,o[n++]=d+1,o[n++]=d+2,o[n++]=d+2,o[n++]=d+1,o[n++]=d+3}return n/6}function yt(i,o){let e=i.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=tr(o),r=e.createProgram();function a(l,g){let v=e.createShader(l);if(e.shaderSource(v,`#version 300 es
`+g),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(v));e.attachShader(r,v),e.deleteShader(v)}if(a(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),a(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let n=e.getUniformLocation(r,"view"),s=e.createVertexArray();e.bindVertexArray(s);let d=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,d);let c=new Float32Array(o.length*4*6),u=o.length<16384?Uint16Array:Uint32Array,h=new u(o.length*6);for(let l=0;l<o.length;l++)for(let g=0;g<4;g++){let v=l*24+g*6;c[v]=t[l*8]+((g&1)-.5)*t[l*8+2],c[v+1]=t[l*8+1]+((g>>1)-.5)*t[l*8+3],c.set(t.subarray(l*8+4,l*8+8),v+2)}e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW);for(let l=0;l<2;l++)e.enableVertexAttribArray(l),e.vertexAttribPointer(l,l?4:2,e.FLOAT,!1,24,l*8);let f=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,f),e.bufferData(e.ELEMENT_ARRAY_BUFFER,h.byteLength,e.DYNAMIC_DRAW),o.some(l=>l.color&&l.color[3]<1)?(e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1);let p=!1;return{draw(l,g,v,b,w=!0){e.viewport(0,0,i.width,i.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(r),e.bindVertexArray(s),e.uniform4f(n,l,g,1/v,1/b);let y=o.length;return(w||!p)&&(y=rr(t,h,l,g,w?v:1/0,w?b:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,h,0,y*6),p=y===o.length),y&&e.drawElements(e.TRIANGLES,y*6,u===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(f),e.deleteBuffer(d),e.deleteVertexArray(s),e.deleteProgram(r)}}}var wt=`
vec3 agDirect(vec3 base,float metal,float rough,vec3 N,vec3 V,vec3 L){
 float nl=max(dot(N,L),0.), nv=max(dot(N,V),.0001);
 vec3 h=normalize(V+L+vec3(.000001));
 float nh=clamp(dot(N,h),0.,1.),vh=clamp(dot(V,h),0.,1.);
 float a=clamp(rough,.065,1.); a*=a;
 float a2=a*a, d=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159265*d*d);
 float G=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 vec3 f0=mix(vec3(.04),base,metal);
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 return nl*((1.-F)*(1.-metal)*base*.318309886+F*D*G);
}
vec3 agDisplay(vec3 c){
 c=max(vec3(0.),c);
 return pow(clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));
}`;function Tt(){let i=new Float32Array(38016),o=0;function e(r,a,n,s){if(o+33>i.length){let c=new Float32Array(i.length*2);c.set(i),i=c}if(!Number.isSafeInteger(s)||s<0||s>65535)throw RangeError("Invalid surface ID");let d=o;for(let c of[r,a,n]){if(!c||c.length<9)throw o=d,RangeError("Missing vertex data");for(let u=0;u<9;u++)i[o++]=c[u];i[o++]=c[9]??0,i[o++]=s}for(let c=d;c<o;c++)if(!Number.isFinite(i[c]))throw o=d,RangeError("Invalid vertex")}function t({vertices:r,indices:a},n,s=[.5,.5,.5]){if(r.length%4||a.length%3||s.length!==3)throw RangeError("Invalid mesh layout");let d=o;try{for(let c=0;c<a.length;c+=3){let u=4*a[c],h=4*a[c+1],f=4*a[c+2],m=r[h]-r[u],p=r[h+1]-r[u+1],l=r[h+2]-r[u+2],g=r[f]-r[u],v=r[f+1]-r[u+1],b=r[f+2]-r[u+2],w=p*b-l*v,y=l*g-m*b,E=m*v-p*g,R=Math.hypot(w,y,E);if(R===0)continue;let F=A=>[r[A],r[A+1],r[A+2],w/R,y/R,E/R,...s];e(F(u),F(h),F(f),n)}}catch(c){throw o=d,c}}return{tri:e,mesh:t,finish:()=>i.subarray(0,o)}}function or(i,o=[]){return tt(i,o,Be)}return Nt(ir);})();
