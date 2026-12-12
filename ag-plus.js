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
var AGPlus=(()=>{var De=Object.defineProperty;var Mt=Object.getOwnPropertyDescriptor;var Nt=Object.getOwnPropertyNames;var Ut=Object.prototype.hasOwnProperty;var Ze=(r,o)=>{for(var e in o)De(r,e,{get:o[e],enumerable:!0})},It=(r,o,e,t)=>{if(o&&typeof o=="object"||typeof o=="function")for(let i of Nt(o))!Ut.call(r,i)&&i!==e&&De(r,i,{get:()=>o[i],enumerable:!(t=Mt(o,i))||t.enumerable});return r};var St=r=>It(De({},"__esModule",{value:!0}),r);var cr={};Ze(cr,{AnimationClip:()=>Ae,Clock:()=>Te,Cluster:()=>ae,Instances:()=>be,Resolution:()=>we,Simulation:()=>ye,Skeleton:()=>Re,TileStream:()=>Fe,basis:()=>ee,biomeGLSL:()=>Ft,biomeTexture:()=>At,blendPoses:()=>vt,createMeshRenderer:()=>ft,createOrbitalRenderer:()=>ut,createPathTracer:()=>bt,createRenderer:()=>sr,decodeGLB:()=>ke,depthPages:()=>Rt,radianceGLSL:()=>wt,random:()=>ge,raycast:()=>st,screenRay:()=>at,selectTiles:()=>Et,skinPositions:()=>gt,spring:()=>it,spriteBatch:()=>yt,stats:()=>ct,streamGLB:()=>dt,surfaceBuffer:()=>Tt,sweepSphere:()=>nt});var ae=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(o,e,t,i=0){let s=[o,e,t];for(let n=0;n<3;n++)this.lo[n]=Math.min(this.lo[n],s[n]),this.hi[n]=Math.max(this.hi[n],s[n]);return this.v.push(o,e,t,i),this.v.length/4-1}quad(o,e,t,i){this.i.push(o,e,t,o,t,i)}finish(){let o=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:o,extent:o.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...o.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function ee(r,o){let e=Math.sin(r),t=Math.cos(r),i=Math.sin(o),s=Math.cos(o);return[t,0,-e,-e*i,s,-t*i,e*s,i,t*s]}function ge(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function xe(r,o,e){let t=r.slice(6),i=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let s of[-1,1])i.push([...t.map((n,a)=>n*o+s*r[a]),0],[...t.map((n,a)=>n*e+s*r[a+3]),0]);return i}function se(r,o,e,t){let i=r.center,s=r.extent,n=i[0]-o[0],a=t*i[1]-o[1],u=i[2]-o[2];for(let c of e)if(c[0]*n+c[1]*a+c[2]*u+c[3]+Math.abs(c[0])*s[0]+Math.abs(c[1])*s[1]+Math.abs(c[2])*s[2]<-1e-4)return!1;return!0}function Je(r,o){if(r.length!==o)return!1;for(let e=0;e<o;e++)if(!Number.isFinite(r[e])||!Number.isFinite(Math.fround(r[e])))return!1;return!0}var be=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(o=64){if(!Number.isSafeInteger(o)||o<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,i=this.data,s=(a,u,c,d,h,l,m)=>{let p=i[h+d]+i[h+3]*(a*e[0]+u*e[1]+c*e[2]),f=i[h+3]*(Math.abs(a)*t[0]+Math.abs(u)*t[1]+Math.abs(c)*t[2])+.001;l[d]=Math.min(l[d],p-f),m[d]=Math.max(m[d],p+f)},n=[];for(let a=0;a<this.count;a+=o){let u=Math.min(this.count,a+o),c=[1/0,1/0,1/0],d=[-1/0,-1/0,-1/0];for(let h=12*a;h<12*u;h+=12){let l=i[h+4],m=i[h+5],p=i[h+6],f=i[h+7];s(1-2*(m*m+p*p),2*(l*m-f*p),2*(l*p+f*m),0,h,c,d),s(2*(l*m+f*p),1-2*(l*l+p*p),2*(m*p-f*l),1,h,c,d),s(2*(l*p-f*m),2*(m*p+f*l),1-2*(l*l+m*m),2,h,c,d)}n.push({start:a,count:u-a,center:c.map((h,l)=>(h+d[l])*.5),extent:c.map((h,l)=>(d[l]-h)*.5)})}return this.pages=n,this}constructor(o,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=o,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(o,e=1,t=[0,0,0,1],i=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let n=Math.hypot(...t);if(!Je(o,3)||!Je(i,4)||t.length!==4||!(n>0)||!Number.isFinite(n)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(o,s),this.data[s+3]=e;for(let a=0;a<4;a++)this.data[s+4+a]=t[a]/n;return this.data.set(i,s+8),this.count++,this}};function Qe(r,o){let e=r.createVertexArray();r.bindVertexArray(e);function t(c,d,h){let l=r.createBuffer();return r.bindBuffer(c,l),r.bufferData(c,d,h),l}let i=t(r.ARRAY_BUFFER,o.mesh.vertices,r.STATIC_DRAW),s=t(r.ELEMENT_ARRAY_BUFFER,o.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let n=t(r.ARRAY_BUFFER,o.data.byteLength,r.DYNAMIC_DRAW);for(let c=1;c<=3;c++)r.enableVertexAttribArray(c),r.vertexAttribDivisor(c,1);r.bindVertexArray(null);let a=null,u=-1;return{upload(c=!0){return c&&o.pages&&o.pages===a?0:(r.bindBuffer(r.ARRAY_BUFFER,n),r.bufferSubData(r.ARRAY_BUFFER,0,o.data,0,o.count*12),a=o.pages,o.count*48)},draw(c,d,h,l){r.bindVertexArray(e),r.bindBuffer(r.ARRAY_BUFFER,n);function m(g,v){if(u!==g){for(let x=1;x<=3;x++)r.vertexAttribPointer(x,4,r.FLOAT,!1,48,g*48+(x-1)*16);u=g}r.drawElementsInstanced(r.TRIANGLES,o.mesh.indices.length,r.UNSIGNED_INT,0,v),l.calls++,l.submitted+=v,l.triangles+=v*o.mesh.indices.length/3}if(!o.pages||!d){m(0,o.count);return}let p=0,f=0;for(let g of o.pages)se(g,c,d,h)?(f||(p=g.start),f+=g.count):f&&(m(p,f),f=0);f&&m(p,f)},dispose(){r.deleteVertexArray(e);for(let c of[i,s,n])r.deleteBuffer(c)}}}var $e=`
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
}`;function tt(r,o,e){let t=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let i=[],s=!1;function n(_,Z){let C=t.createProgram();for(let[O,$]of[[t.VERTEX_SHADER,_],[t.FRAGMENT_SHADER,Z]]){let j=t.createShader(O);if(t.shaderSource(j,e.header+$),t.compileShader(j),!t.getShaderParameter(j,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(j));t.attachShader(C,j),t.deleteShader(j)}if(t.linkProgram(C),!t.getProgramParameter(C,t.LINK_STATUS))throw Error(t.getProgramInfoLog(C));let te={};for(let O of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])te[O]=t.getUniformLocation(C,O);return{p:C,...te}}let a=e.particleVertex&&n(e.particleVertex,e.particleFragment),u=new Float32Array(16),c=new Float32Array(12),d=new Float32Array(24),h=new Float32Array(24),l=new Float32Array(24),m=n(e.screen,e.sky),p=n(e.mesh,e.rock),f=n(e.waterVertex,e.sea),g=n(e.screen,e.composite),v=ge(34),x=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,x),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>v()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function E(_=!0,Z=!1){let C=t.createTexture(),te=t.createFramebuffer(),O=Z?t.createTexture():_?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,C),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let $ of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,$,t.CLAMP_TO_EDGE);return{t:C,fb:te,depth:O,dispose(){t.deleteTexture(C),t.deleteFramebuffer(te),Z?t.deleteTexture(O):_&&t.deleteRenderbuffer(O)},size($,j){if(t.bindTexture(t.TEXTURE_2D,C),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,$,j,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,te),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,C,0),Z){t.bindTexture(t.TEXTURE_2D,O),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,$,j,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Me of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Me,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,O,0)}else _&&(t.bindRenderbuffer(t.RENDERBUFFER,O),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,$,j),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,O));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let w=E(),y=E(!0,!!a),T,A,F=t.createVertexArray();t.bindVertexArray(F);let M=0,N=0,H=o.map(_=>{let Z={center:_.center,extent:_.extent,radius:_.radius,count:_.indices.length,start:M*4};return M+=_.indices.length,N+=_.vertices.length,Z}),q=new Float32Array(N),K=new Uint32Array(M),I=0,V=0;for(let _ of o){q.set(_.vertices,I);for(let Z of _.indices)K[V++]=Z+I/4;I+=_.vertices.length}function B(_,Z){let C=t.createBuffer();i.push(C),t.bindBuffer(_,C),t.bufferData(_,Z,t.STATIC_DRAW)}B(t.ARRAY_BUFFER,q),B(t.ELEMENT_ARRAY_BUFFER,K),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let S=t.getExtension("WEBGL_multi_draw"),z=new Int32Array(H.length),R=new Int32Array(H.length),D=null,L=null,W=0,P=0,Y=!1,re=new Map,_e;function de({eye:_,yaw:Z,pitch:C,fov:te,time:O,night:$,cull:j=!0,cache:Me=!0,effects:qe=!1,impacts:Ge=[],instances:Ne=[],instancePaging:Ve=!0,lights:oe=[]}){if(s)throw Error("Renderer disposed");let X=r.width,k=r.height,he=ee(Z,C),ie=Math.tan(te*.5),Oe=ie*X/k;(T!==X||A!==k)&&(w.size(X>>1,k>>1),y.size(X,k),T=X,A=k);let Xe=0,ce=0,He=0;if(oe.length>4)throw RangeError("At most four point lights");for(let b=0;b<oe.length;b++){let{position:U,radius:G,color:ze}=oe[b];if(!(G>0)||!Number.isFinite(G)||U.length!==3||ze.length!==3||!U.every(Number.isFinite)||!ze.every(Number.isFinite))throw RangeError("Invalid point light");u.set(U,4*b),u[4*b+3]=1/(G*G),c.set(ze,3*b)}let le=0,me=qe&&a?Math.min(6,Ge.length):0;for(let b=0;b<me;b++){let U=Ge[b];d.set(U.point,4*b),d[4*b+3]=O-U.start,l.set(U.normal,4*b),l[4*b+3]=U.kind,U.kind===0&&(h.set(U.point,4*le),h[4*le+3]=O-U.start,le++)}function pe(b,U){t.useProgram(b.p),b.lampCount&&(t.uniform1i(b.lampCount,oe.length),oe.length&&(t.uniform4fv(b.lamps,u),t.uniform3fv(b.radiance,c))),b===f?(t.uniform1i(b.impactCount,le),le&&t.uniform4fv(b.sources,h)):b===a&&me&&(t.uniform4fv(b.sources,d),t.uniform4fv(b.normals,l)),t.uniform1i(b.noiseMap,1),t.uniform1i(b.tex,0),t.uniform3fv(b.eye,_),t.uniformMatrix3fv(b.basis,!1,he),t.uniform2f(b.lens,Oe,ie),t.uniform1f(b.flip,U),t.uniform1f(b.time,O),t.uniform1f(b.phase,$)}function Ue(b,U){pe(b,U),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),ce++}let We=[..._,Z,C,te,$,X,k,j].join(",");for(let[b,U]of re)Ne.includes(b)||(U.dispose(),re.delete(b));let ne={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ve=0;for(let b of Ne)b.count&&(_e??=n($e,e.instanceFragment??et),re.has(b)||re.set(b,Qe(t,b)),ne.uploadedBytes+=re.get(b).upload(Ve),ne.possible+=2*b.count,ve+=b.mesh.indices.length/3*b.count);let fe=!ve&&!oe.length&&Me&&D===We;D=ve||oe.length?null:We;let Ie=xe(he,Oe,ie),Ye=Math.max(1,Math.min(k>>1,Math.ceil((.5-.5*Math.tan(C)/ie+.133)*(k>>1))+2)),Se=Ie.slice(),_t=ie*(2*Ye/(k>>1)-1);if(Se[3]=[...he.slice(6).map((b,U)=>b*_t-he[U+3]),1e-4],!fe)for(let b of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,b<0?w.fb:y.fb),t.viewport(0,0,b<0?X>>1:X,b<0?k>>1:k),j&&b<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X>>1,Ye)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(F),pe(p,b),t.enable(t.CULL_FACE),t.frontFace(b>0?t.CCW:t.CW);let U=0;for(let G of H)j&&!se(G,_,b<0?Se:Ie,b)||(He++,Xe+=G.count/3,U&&z[U-1]+R[U-1]*4===G.start?R[U-1]+=G.count:(z[U]=G.start,R[U++]=G.count));if(U&&S)S.multiDrawElementsWEBGL(t.TRIANGLES,R,0,t.UNSIGNED_INT,z,0,U),ce++;else for(let G=0;G<U;G++)t.drawElements(t.TRIANGLES,R[G],t.UNSIGNED_INT,z[G]),ce++;if(t.disable(t.CULL_FACE),ve){pe(_e,b);for(let G of Ne)G.count&&re.get(G).draw(_,j&&Ve?b<0?Se:Ie:null,b,ne)}t.depthFunc(t.LEQUAL),Ue(m,b),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}fe&&(t.bindFramebuffer(t.FRAMEBUFFER,y.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,w.t),Ue(f,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,y.t),t.useProgram(g.p),t.uniform2f(g.px,1/X,1/k);let je=Math.max(0,Math.min(k,Math.ceil(k*(.5-.5*Math.tan(C)/ie))+19));fe||(Y=!1);let Ke=fe&&je<k*.78;Ke&&(L||(L=E(!1)),(W!==X||P!==k)&&(L.size(X,k),W=X,P=k),t.bindFramebuffer(t.FRAMEBUFFER,L.fb),t.bindTexture(t.TEXTURE_2D,y.t),Y&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X,je))),Ue(g,1),Ke&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,X,k,0,0,X,k,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),Y=!0);let Pe=0;return qe&&a&&(pe(a,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,y.depth),t.uniform1i(a.surfaceDepth,2),t.uniform1f(a.viewportHeight,k),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Pe=3072+me*1024,t.drawArrays(t.POINTS,0,Pe),ce++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Pe,active:me,cached:fe,dynamicTriangles:ne.triangles,instanceStats:ne,triangles:Xe,batches:ce+ne.calls,visible:He,available:H.length*2,fullTriangles:M*2/3,multidraw:!!S}}return de.releaseInstances=()=>{for(let _ of re.values())_.dispose();re.clear()},de.dispose=()=>{if(!s){s=!0,de.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(F);for(let _ of i)t.deleteBuffer(_);for(let _ of[y,w,L])_?.dispose();for(let _ of[a,_e,p,f,m,g])_&&t.deleteProgram(_.p);t.deleteTexture(x)}},de}var Be={};Ze(Be,{composite:()=>Gt,header:()=>zt,mesh:()=>Lt,particleFragment:()=>ot,particleVertex:()=>rt,ray:()=>Ee,rock:()=>kt,screen:()=>Dt,sea:()=>qt,sky:()=>Bt,waterVertex:()=>Ct});var rt=`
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
}`;var zt=`#version 300 es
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
`,Dt=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,Ee=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Bt=Ee+`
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
}`,Lt=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,kt=`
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
}`,Ct=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,qt=Ee+`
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
}`,Gt=Ee+`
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
}`;var ye=class{tick=0;pending=0;dropped=0;constructor(o,{hz:e=60,capacity:t=3600,playback:i=null}={}){if(typeof o!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==t||i.includes(-128)))throw TypeError("Invalid replay");this.step=o,this.hz=e,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(o,e=0){if(!Number.isFinite(o)||o<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(o,.25);this.dropped+=o-t,this.pending+=t*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function it(r,o,e,t,i){let s=r-e,n=o+t*s,a=Math.exp(-t*i);return[e+(s+i*n)*a,(o-t*i*n)*a]}function nt(r,o,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let i=o[0]-r[0],s=o[1]-r[1],n=o[2]-r[2],a=r[0]-e[0],u=r[1]-e[1],c=r[2]-e[2],d=i*i+s*s+n*n,h=i*a+s*u+n*c,l=a*a+u*u+c*c-t*t;if(l<=0)return 0;let m=s*c-n*u,p=n*a-i*c,f=i*u-s*a,g=d*t*t-(m*m+p*p+f*f);if(h>=0||g<0)return null;let v=l/(-h+Math.sqrt(g));return v<=1?v:null}function at({yaw:r,pitch:o,fov:e},t,i,s){let n=ee(r,o),a=Math.tan(e*.5),u=(2*i-1)*a*t,c=(1-2*s)*a,d=Math.hypot(u,c,1);return[0,1,2].map(h=>(n[h]*u+n[h+3]*c+n[h+6])/d)}function Vt({center:r,extent:o},e,t,i){let s=0,n=i;for(let a=0;a<3;a++){let u=r[a]-e[a];if(Math.abs(t[a])<1e-10){if(Math.abs(u)>o[a]+1e-5)return!1;continue}let c=(u-o[a]-1e-5)/t[a],d=(u+o[a]+1e-5)/t[a];if(s=Math.max(s,Math.min(c,d)),n=Math.min(n,Math.max(c,d)),n<s)return!1}return!0}function st(r,o,e,t=450){let i=null,s=Math.hypot(e[0],e[1],e[2]);if(!(s>0)||!Number.isFinite(s))return null;let n=e[0]/s,a=e[1]/s,u=e[2]/s,c=[n,a,u];for(let d of r){if(!Vt(d,o,c,t))continue;let{vertices:h,indices:l}=d;for(let m=0;m<l.length;m+=3){let p=4*l[m],f=4*l[m+1],g=4*l[m+2],v=h[f]-h[p],x=h[f+1]-h[p+1],E=h[f+2]-h[p+2],w=h[g]-h[p],y=h[g+1]-h[p+1],T=h[g+2]-h[p+2],A=a*T-u*y,F=u*w-n*T,M=n*y-a*w,N=v*A+x*F+E*M,H=Math.abs(v*A)+Math.abs(x*F)+Math.abs(E*M);if(Math.abs(N)<=8*Number.EPSILON*H)continue;let q=o[0]-h[p],K=o[1]-h[p+1],I=o[2]-h[p+2],V=(A*q+F*K+M*I)/N;if(V<0||V>1)continue;let B=K*E-I*x,S=I*v-q*E,z=q*x-K*v,R=(n*B+a*S+u*z)/N;if(R<0||V+R>1)continue;let D=(w*B+y*S+T*z)/N;if(D<.08||D>=t)continue;let L=[x*T-E*y,E*w-v*T,v*y-x*w],W=Math.hypot(...L)*Math.sign(N);t=D,i={distance:D,normal:L.map(P=>P/W),material:h[p+3],point:c.map((P,Y)=>o[Y]+D*P)}}}return i}function ct(r){if(!r.length)return null;let o=[...r].sort((t,i)=>t-i),e=r.reduce((t,i)=>t+i,0)/r.length;return{frames:r.length,fps:1e3/e,meanMs:e,p95Ms:o[Math.ceil(o.length*.95)-1]}}var we=class{scale=1;fast=0;adjust(o){return this.fast=o<17.6?this.fast+1:0,o>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Te=class{remainder=0;advance(o,e){let t=.016666666666666666;for(this.remainder+=Math.min(.1,o);this.remainder>=t;)e(t),this.remainder-=t}};var Ot=`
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
}`;function Le(r){return r?.length===3&&[0,1,2].every(o=>Number.isFinite(r[o])&&Number.isFinite(Math.fround(r[o])))}function lt(r,...o){return{arrayStride:16*o.length,stepMode:r,attributes:o.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function ft(r){let o=globalThis.navigator?.gpu,e=await o?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=r.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let i=await e.requestDevice(),s=o.getPreferredCanvasFormat(),n="depth24plus",a;try{let x=i.createShaderModule({label:"AG+ mesh shader",code:Ot});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:x,entryPoint:"vertex",buffers:[lt("vertex",0),lt("instance",1,2,3)]},fragment:{module:x,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:n,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:i,format:s,alphaMode:"opaque"})}catch(x){throw i.destroy(),x}let u=new Float32Array(48),c=i.createBuffer({size:u.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),d=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:c}}]}),h=new Map,l,m=!1,p=!1;i.lost.then(()=>{p=!0});function f(x,E,w){let y=i.createBuffer({size:x,usage:E|GPUBufferUsage.COPY_DST});return w&&i.queue.writeBuffer(y,0,w),y}function g(x){let{vertices:E,indices:w}=x.mesh,y=f(E.byteLength,GPUBufferUsage.VERTEX,E),T=f(w.byteLength,GPUBufferUsage.INDEX,w),A=f(x.data.byteLength,GPUBufferUsage.VERTEX);return{points:y,ids:T,records:A,pages:null,destroy(){y.destroy(),T.destroy(),A.destroy()}}}function v({eye:x,yaw:E=0,pitch:w=0,fov:y=1,instances:T=[],lights:A=[],cull:F=!0}){if(m||p)throw Error(m?"Renderer disposed":"WebGPU device lost");let{width:M,height:N}=r;if(!M||!N||Math.max(M,N)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Le(x)||!Number.isFinite(E)||!Number.isFinite(w)||!Number.isFinite(y)||!(y>0&&y<Math.PI))throw RangeError("Invalid camera");if(A.length>4)throw RangeError("At most four point lights");let H=ee(E,w),q=Math.tan(y*.5),K=q*M/N;if(!Number.isFinite(Math.fround(1/K))||!Number.isFinite(Math.fround(1/q)))throw RangeError("Invalid field of view");let I=xe(H,K,q);u.set(x),u[3]=A.length;for(let R=0;R<3;R++)u.set(H.slice(R*3,R*3+3),4+R*4);u[7]=1/K,u[11]=1/q;for(let R=0;R<A.length;R++){let{position:D,radius:L,color:W}=A[R]??{};if(!Le(D)||!Le(W)||!Number.isFinite(L)||L<=0||!Number.isFinite(Math.fround(1/(L*L))))throw RangeError("Invalid point light");let P=16+R*8;u.set(D,P),u[P+3]=1/(L*L),u.set(W,P+4)}i.queue.writeBuffer(c,0,u),(l?.width!==M||l?.height!==N)&&(l?.destroy(),l=i.createTexture({size:[M,N],format:n,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let V=new Set(T);for(let[R,D]of h)V.has(R)||(D.destroy(),h.delete(R));let B=i.createCommandEncoder(),S=B.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:l.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});S.setPipeline(a),S.setBindGroup(0,d);let z={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let R of T){let L=function(W,P){S.drawIndexed(R.mesh.indices.length,P,0,0,W),z.calls++,z.submitted+=P,z.triangles+=P*R.mesh.indices.length/3};if(!R.count||!R.mesh.indices.length)continue;z.possible+=R.count,h.has(R)||h.set(R,g(R));let D=h.get(R);if((!R.pages||R.pages!==D.pages)&&(i.queue.writeBuffer(D.records,0,R.data,0,R.count*12),D.pages=R.pages,z.uploadedBytes+=R.count*48),S.setVertexBuffer(0,D.points),S.setVertexBuffer(1,D.records),S.setIndexBuffer(D.ids,"uint32"),F&&R.pages){let W=0,P=0;for(let Y of R.pages)se(Y,x,I,1)?(P||(W=Y.start),P+=Y.count):P&&(L(W,P),P=0);P&&L(W,P)}else L(0,R.count)}return S.end(),i.queue.submit([B.finish()]),z}return v.lost=i.lost,v.dispose=()=>{if(!m){m=!0;for(let x of h.values())x.destroy();h.clear(),c.destroy(),l?.destroy(),t.unconfigure(),i.destroy()}},v}function Xt({eye:r,yaw:o=0,pitch:e=0,fov:t=1,time:i=0,exposure:s=1,near:n=.08,far:a=450,cull:u=!0,count:c},d,h,l){let m=c??l;if(!Number.isInteger(m)||m<1||m>l||!(d>0&&h>0&&n>0&&a>n&&s>0&&t>0&&t<Math.PI)||r?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=ee(o,e),f=Math.tan(t/2),g=Float32Array.of(...r,i,...p.slice(0,3),f*d/h,...p.slice(3,6),f,...p.slice(6),h,n,a,s,m,u?1:0,0,0,0);if(!g.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return g}var Ht=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Wt=Ht+`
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
}`,Yt=`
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
}`,jt=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Kt(r,o,e,t){let i=await e.requestDevice(),s=!1,n=null,a,u=!1,c=null;i.lost.then(d=>{s||t?.(d.message)});try{let m=function(I,V){return i.createBuffer({size:I,usage:V})},E=function(I){return i.createShaderModule({code:I})},F=function(I,V){return i.createBindGroup({layout:I.getBindGroupLayout(0),entries:V.map((B,S)=>({binding:S,resource:B}))})},d=navigator.gpu.getPreferredCanvasFormat(),h=o.length/16,l=GPUBufferUsage;i.pushErrorScope("validation");let p=m(o.byteLength,l.STORAGE|l.COPY_DST),f=m(h*32,l.STORAGE),g=m(16,l.INDIRECT|l.STORAGE|l.COPY_DST|l.COPY_SRC),v=m(96,l.UNIFORM|l.COPY_DST),x=m(16,l.COPY_DST|l.MAP_READ);i.queue.writeBuffer(p,0,o),i.queue.writeBuffer(g,0,Uint32Array.of(4,0,0,0));let w={srcFactor:"one",dstFactor:"one",operation:"add"},[y,T,A]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:E(Wt),entryPoint:"simulate"}}),...[[Yt,"sprite","shade",{format:"rgba16float",blend:{color:w,alpha:w}}],[jt,"screen","film",{format:d}]].map(([I,V,B,S])=>{let z=E(I);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:z,entryPoint:V},fragment:{module:z,entryPoint:B,targets:[S]},primitive:{topology:"triangle-strip"}})})]),M=F(y,[v,p,f,g].map(I=>({buffer:I}))),N=F(T,[{buffer:f}]),H=await i.popErrorScope();if(H)throw Error(H.message);let q=r.getContext("webgpu");if(!q)throw Error("Cannot initialize WebGPU canvas");return q.configure({device:i,format:d,alphaMode:"opaque"}),{backend:"WebGPU",draw:(I,V)=>{(!n||n.width!==r.width||n.height!==r.height)&&(n?.destroy(),n=i.createTexture({size:[r.width,r.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=F(A,[n.createView()])),i.queue.writeBuffer(v,0,I);let B=i.createCommandEncoder();B.clearBuffer(g,4,4);let S=B.beginComputePass();S.setPipeline(y),S.setBindGroup(0,M),S.dispatchWorkgroups(Math.ceil(I[19]/128)),S.end();function z(D,L,W,P){let Y=B.beginRenderPass({colorAttachments:[{view:D,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});Y.setPipeline(L),Y.setBindGroup(0,W),P?Y.drawIndirect(g,0):Y.draw(3),Y.end()}z(n.createView(),T,N,!0),z(q.getCurrentTexture().createView(),A,a,!1);let R=V&&!u;if(R&&B.copyBufferToBuffer(g,0,x,0,16),i.queue.submit([B.finish()]),R)return u=!0,x.mapAsync(GPUMapMode.READ).then(()=>(c=new Uint32Array(x.getMappedRange())[1],x.unmap(),c)).finally(()=>{u=!1})},visible:()=>c,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){s=!0,q.unconfigure(),n?.destroy(),i.destroy()}}}catch(d){throw s=!0,i.destroy(),d}}function Zt(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),i=[];function s(f,g){let v=e.createProgram();for(let[x,E]of[[e.VERTEX_SHADER,f],[e.FRAGMENT_SHADER,g]]){let w=e.createShader(x);if(e.shaderSource(w,`#version 300 es
precision highp float;
`+E),e.compileShader(w),!e.getShaderParameter(w,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(w));e.attachShader(v,w),e.deleteShader(w)}if(e.linkProgram(v),!e.getProgramParameter(v,e.LINK_STATUS))throw Error(e.getProgramInfoLog(v));return i.push(v),v}let n=s(`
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
 }`),a=s(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),u=e.createVertexArray(),c=e.createBuffer(),d=e.createFramebuffer(),h=e.createTexture(),l=e.getUniformLocation(n,"f[0]");e.bindVertexArray(u),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,o,e.STATIC_DRAW);for(let f=0;f<4;f++)e.enableVertexAttribArray(f),e.vertexAttribPointer(f,4,e.FLOAT,!1,64,16*f),e.vertexAttribDivisor(f,0);e.bindVertexArray(null);let m,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(f){if(e.bindFramebuffer(e.FRAMEBUFFER,d),(m!==r.width||p!==r.height)&&(m=r.width,p=r.height,e.bindTexture(e.TEXTURE_2D,h),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,h,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,m,p),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(n),e.bindVertexArray(u),e.uniform4fv(l,f),e.drawArrays(e.POINTS,0,f[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,h),e.useProgram(a),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let f of i)e.deleteProgram(f);e.deleteBuffer(c),e.deleteVertexArray(u),e.deleteFramebuffer(d),e.deleteTexture(h)}}}async function ut(r,o,{backend:e="auto",onLost:t}={}){if(!(o instanceof Float32Array)||o.length<16||o.length%16||o.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let i,s=null,n=!1;if(e!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await Kt(r,o,a,t)}catch(a){if(e==="webgpu")throw a;s=a.message}return i??=Zt(r,o),{backend:i.backend,fallbackReason:s,visible:i.visible,idle:i.idle,draw(a,u=!1){if(n)throw Error("Renderer disposed");let c=Xt(a,r.width,r.height,o.length/16);return i.draw(c,u)},dispose(){n||(n=!0,i.dispose())}}}var J=r=>{throw new Error("GLB: "+r)};function Q(r){return(!Number.isSafeInteger(r)||r<0)&&J("invalid integer"),r}function ke(r,{mesh:o=0,primitive:e=0,material:t=5}={}){(!(r instanceof ArrayBuffer)||r.byteLength<28||r.byteLength>128*1024**2)&&J("invalid file size");let i=new DataView(r),s=g=>i.getUint32(g,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==i.byteLength)&&J("expected glTF 2.0");let n=s(12),a=28+n;(s(16)!==1313821514||n%4||a>r.byteLength||n>8*1024**2)&&J("JSON chunk"),(s(a-4)!==5130562||a+s(a-8)!==r.byteLength)&&J("binary chunk");let u=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,n)));(u.asset?.version!=="2.0"||u.extensionsRequired?.length||u.buffers?.length!==1||u.buffers[0].uri!==void 0)&&J("expected embedded uncompressed data");let c=Q(u.buffers[0].byteLength);c>s(a-8)&&J("truncated buffer");let d=u.meshes?.[Q(o)]?.primitives?.[Q(e)];(!d||(d.mode??4)!==4)&&J("expected a triangle primitive");function h(g,v,x){let E=u.accessors?.[Q(g)];(!E||E.type!==v||E.normalized||E.sparse||!Q(E.count)||E.count>x)&&J("unsupported accessor");let w=u.bufferViews?.[Q(E.bufferView)];(!w||w.buffer!==0)&&J("invalid buffer view");let y=Q(w.byteOffset??0),T=Q(E.byteOffset??0),A=Q(w.byteLength),F=v==="VEC3"?E.componentType===5126?12:0:{5121:1,5123:2,5125:4}[E.componentType]||0,M=Q(w.byteStride??F);return(!F||M<F||M>252||y+A>c||T+M*(E.count-1)+F>A)&&J("accessor out of bounds"),{at:a+y+T,stride:M,width:F,count:E.count}}let l=h(d.attributes?.POSITION,"VEC3",1e6),m=d.indices===void 0?null:h(d.indices,"SCALAR",3e6),p=m?.count??l.count;p%3&&J("incomplete triangle");let f=new ae;for(let g=0;g<l.count;g++){let v=l.at+g*l.stride,x=i.getFloat32(v,!0),E=i.getFloat32(v+4,!0),w=i.getFloat32(v+8,!0);Number.isFinite(x+E+w)||J("non-finite position"),f.point(x,E,w,t)}for(let g=0;g<p;g++){let v=m?m.at+g*m.stride:0,x=m?m.width===1?i.getUint8(v):m.width===2?i.getUint16(v,!0):s(v):g;x>=l.count&&J("invalid index"),f.i.push(x)}return f.finish()}async function*dt(r,{signal:o,onProgress:e,limit:t=64*1024**2,fetcher:i=fetch,...s}={}){if(!Array.isArray(r)||!r.length||!Q(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let n=0;for(let[a,u]of r.entries()){o?.throwIfAborted();let c=await i(u,{signal:o});if(!c.ok||!c.body)throw Error("Asset request failed ("+c.status+")");let d=c.body.getReader(),h=[],l=0,m=!1;try{for(;;){o?.throwIfAborted();let{done:g,value:v}=await d.read();if(g){m=!0;break}if(n+=v.byteLength,l+=v.byteLength,n>t)throw RangeError("Asset budget exceeded");h.push(v),e?.({level:a,loaded:n,size:l})}}finally{m||await d.cancel().catch(()=>{}),d.releaseLock()}o?.throwIfAborted();let p=new Uint8Array(l),f=0;for(let g of h)p.set(g,f),f+=g.length;yield{level:a,loaded:n,mesh:ke(p.buffer,s)}}}var Ce=(r,o)=>r&&r.length===o&&Array.from(r).every(Number.isFinite);function ue(r){for(let o=0;o<r.length;o++)if(!Number.isFinite(r[o]))throw RangeError("Pose exceeds numeric range");return r}function mt(r){if(!Ce(r,4))throw TypeError("Expected XYZW rotation");let o=Math.hypot(...r);if(!(o>0&&Number.isFinite(o)))throw RangeError("Invalid rotation");return Array.from(r,e=>e/o)}function pt(r,o,e,t,i,s,n){let a=0;for(let m=0;m<4;m++)a+=e[t+m]*i[s+m];let u=a<0?-1:1;a=Math.abs(a);let c=1-n,d=n;if(a<.9995){let m=Math.acos(a),p=Math.sin(m);c=Math.sin((1-n)*m)/p,d=Math.sin(n*m)/p}let h=0;for(let m=0;m<4;m++){let p=c*e[t+m]+u*d*i[s+m];r[o+m]=p,h+=p*p}if(!(h>0))throw RangeError("Invalid quaternion");let l=1/Math.sqrt(h);for(let m=0;m<4;m++)r[o+m]*=l}function vt(r,o,e,t=new Float32Array(r.length)){if(r.length!==o.length||r.length%7||t.length!==r.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<r.length;i+=7){for(let s=i;s<i+3;s++)t[s]=r[s]*(1-e)+o[s]*e;pt(t,i+3,r,i+3,o,i+3,e)}return ue(t)}function Jt(r,o,e){let t=o[e+3],i=o[e+4],s=o[e+5],n=o[e+6],a=2/(t*t+i*i+s*s+n*n);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");r[0]=1-(i*i+s*s)*a,r[1]=(t*i+n*s)*a,r[2]=(t*s-n*i)*a,r[4]=(t*i-n*s)*a,r[5]=1-(t*t+s*s)*a,r[6]=(i*s+n*t)*a,r[8]=(t*s+n*i)*a,r[9]=(i*s-n*t)*a,r[10]=1-(t*t+i*i)*a,r[12]=o[e],r[13]=o[e+1],r[14]=o[e+2],r[15]=1}function ht(r,o,e,t,i,s){for(let n=0;n<16;n+=4){let a=i[s+n],u=i[s+n+1],c=i[s+n+2],d=i[s+n+3];for(let h=0;h<4;h++)r[o+n+h]=e[t+h]*a+e[t+h+4]*u+e[t+h+8]*c+e[t+h+12]*d}}function Qt(r,o,e){for(let t=0;t<3;t++)for(let i=0;i<3;i++)r[e+4*t+i]=o[e+4*i+t];for(let t=0;t<3;t++)r[e+12+t]=-(r[e+t]*o[e+12]+r[e+t+4]*o[e+13]+r[e+t+8]*o[e+14]);r[e+15]=1}var Re=class{constructor(o){if(!Array.isArray(o)||!o.length)throw TypeError("Empty skeleton");this.count=o.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),o.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:i=[0,0,0,1]},s)=>{if(!Number.isInteger(e)||e<-1||e>=s)throw RangeError("Parents must precede children");if(!Ce(t,3))throw TypeError("Invalid translation");this.parents[s]=e,this.bindPose.set(t,7*s),this.bindPose.set(mt(i),7*s+3)}),this.update(ue(this.bindPose));for(let e=0;e<this.world.length;e+=16)Qt(this.inverseBind,this.world,e);this.update(this.bindPose)}update(o){if(o.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:i,palette:s,inverseBind:n}=this;for(let a=0;a<e.length;a++){Jt(i,o,7*a);let u=16*a;e[a]===-1?t.set(i,u):ht(t,u,t,e[a]*16,i,0),ht(s,u,t,u,n,u)}return ue(s)}},Ae=class{constructor(o,e,{loop:t=!0}={}){this.loop=t,this.bind=o.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=e.map(({joint:s,times:n,translations:a,rotations:u})=>{if(!Number.isInteger(s)||s<0||s>=o.count||i.has(s))throw RangeError("Invalid or duplicate joint");if(i.add(s),!n?.length||!a&&!u)throw TypeError("Empty track");let c=n.length,d=a?new Float32Array(c*3):null,h=u?new Float32Array(c*4):null;if(d&&a.length!==c||h&&u.length!==c)throw RangeError("Key count");for(let l=0;l<c;l++){if(!Number.isFinite(n[l])||n[l]<0||l&&n[l]<=n[l-1])throw RangeError("Key times must increase");if(d){if(!Ce(a[l],3))throw TypeError("Invalid translation");d.set(a[l],l*3)}h&&h.set(mt(u[l]),l*4)}return d&&ue(d),this.duration=Math.max(this.duration,n[c-1]),{offset:7*s,times:Float64Array.from(n),p:d,q:h}})}sample(o,e=new Float32Array(this.bind.length)){if(!Number.isFinite(o)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,i=this.loop&&t?(o%t+t)%t:o;e.set(this.bind);for(let{offset:s,times:n,p:a,q:u}of this.tracks){let c=0,d=n.length-1;for(;d-c>1;){let l=c+d>>1;i<n[l]?d=l:c=l}let h=c===d?0:Math.max(0,Math.min(1,(i-n[c])/(n[d]-n[c])));if(a)for(let l=0;l<3;l++)e[s+l]=(1-h)*a[3*c+l]+h*a[3*d+l];u&&pt(e,s+3,u,4*c,u,4*d,h)}return e}};function gt(r,o,e,t,i=new Float32Array(r.length)){if(r.length%3||i.length!==r.length||o.length!==r.length/3*4||o.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let s=0,n=0;s<r.length;s+=3,n+=4){let a=r[s],u=r[s+1],c=r[s+2],d=0,h=0,l=0,m=0;for(let p=n;p<n+4;p++){let f=e[p],g=o[p];if(!Number.isFinite(f)||f<0||!Number.isInteger(g)||g<0||g>=t.length/16)throw RangeError("Invalid joint or weight");let v=g*16;d+=f,h+=f*(a*t[v]+u*t[v+4]+c*t[v+8]+t[v+12]),l+=f*(a*t[v+1]+u*t[v+5]+c*t[v+9]+t[v+13]),m+=f*(a*t[v+2]+u*t[v+6]+c*t[v+10]+t[v+14])}if(!(d>0))throw RangeError("Missing influences");i[s]=h/d,i[s+1]=l/d,i[s+2]=m/d}return ue(i)}var $t=`#version 300 es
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
`,er=`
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
`,tr=`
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
}`,rr=xt+`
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
}`;function or({eye:r,target:o,sun:e,fov:t=1,depth:i=4,radius:s=.035,exposure:n=1,sunColor:a=[2.8,2.2,1.65]}){if(![r,o,e,a].every(c=>c?.length===3&&[...c].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(i)||i<1||i>6||!(n>0&&Number.isFinite(n))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let u=Math.hypot(...e);if(u<1e-8||Math.hypot(o[0]-r[0],o[2]-r[2])<1e-8)throw RangeError("Degenerate direction");return{eye:r,target:o,sun:Array.from(e,c=>c/u),sunColor:a,fov:t,depth:i,radius:s,exposure:n}}function bt(r,o){let e=r.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),i=[];function s(y){let T=e.createProgram();i.push(()=>e.deleteProgram(T));for(let[F,M]of[[e.VERTEX_SHADER,$t],[e.FRAGMENT_SHADER,y]]){let N=e.createShader(F);if(e.shaderSource(N,M),e.compileShader(N),!e.getShaderParameter(N,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(N));e.attachShader(T,N),e.deleteShader(N)}if(e.linkProgram(T),!e.getProgramParameter(T,e.LINK_STATUS))throw Error(e.getProgramInfoLog(T));let A={};for(let F of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])A[F]=e.getUniformLocation(T,F);return{p:T,...A}}let n=s(xt+er+o+tr),a=s(rr);function u(){let y=e.createTexture();return i.push(()=>e.deleteTexture(y)),y}let c=u();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,c);let d=831,h=Uint8Array.from({length:64**3},()=>(d=Math.imul(1664525,d)+1013904223>>>0,d>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,h),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let l=Array.from({length:2},()=>{let y=e.createFramebuffer();return i.push(()=>e.deleteFramebuffer(y)),{fb:y,image:u(),guide:u()}}),m=0,p=0,f=0,g="",v=!1;function x(){if(m=r.width,p=r.height,!m||!p)throw RangeError("Empty render target");for(let{fb:y,image:T,guide:A}of l){e.bindFramebuffer(e.FRAMEBUFFER,y);for(let[F,M]of[T,A].entries()){let N=!t&&F===0;e.bindTexture(e.TEXTURE_2D,M),e.texImage2D(e.TEXTURE_2D,0,N?e.RGBA16F:e.RGBA8,m,p,0,e.RGBA,N?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+F,e.TEXTURE_2D,M,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,m,p),f=0}function E(y,T,A){e.bindFramebuffer(e.FRAMEBUFFER,T),e.useProgram(y.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A),e.uniform1i(y.accum,0),e.uniform1i(y.encoded,t),e.uniform1f(y.samples,f),e.uniform2f(y.size,m,p)}function w(y,T=1){if(v)throw Error("Path tracer disposed");if(!Number.isInteger(T)||T<0||T>256)throw RangeError("Invalid sample count");let A=or(y);(m!==r.width||p!==r.height)&&x();let{eye:F,target:M,sun:N,sunColor:H,depth:q,radius:K,fov:I,exposure:V}=A,B=[...F,...M,...N,...H,q,K,I].join(",");g!==B&&(g=B,f=0);let S=Math.min(512,f+Math.max(T,f?0:1));for(;f<S;)E(n,l[(f+1)%2].fb,l[f%2].image),e.uniform3fv(n.eye,F),e.uniform3fv(n.target,M),e.uniform3fv(n.sun,N),e.uniform3fv(n.sunColor,H),e.uniform1f(n.tanFov,Math.tan(I*.5)),e.uniform1f(n.radius,K),e.uniform1i(n.depth,q),e.uniform1ui(n.frame,f),e.uniform1i(n.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),f++;let z=l[f%2];return E(a,null,z.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,z.guide),e.uniform1i(a.normals,1),e.uniform1f(a.exposure,V),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:f,format:t?"RGBA8":"RGBA16F"}}return w.dispose=()=>{if(!v)for(let y of i)y();v=!0},w}function Et({eye:r,size:o,altitude:e=0,maxLevel:t=8,budget:i=121,detail:s=1.2,origin:n=[-o/2,-o/2]}){if(!r||r.length!==2||n.length!==2||![...r,...n,o,s,e].every(Number.isFinite)||o<=0||s<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(l,m,p){let f=o/2**l,g=n[0]+m*f,v=n[1]+p*f,x=Math.hypot(e,Math.max(0,Math.abs(r[0]-g-f/2)-f/2),Math.max(0,Math.abs(r[1]-v-f/2)-f/2)),E=f/(.05*o/2**t+x+f*.01);return{key:l+"/"+m+"/"+p,level:l,x:m,z:p,left:g,top:v,span:f,error:E,children:null}}let u=a(0,0,0),c=[u],d=[];function h(l){if(l.level>=t||l.error*s<=1)return;let m=d.length;for(;m>0;){let p=m-1>>1;if(d[p].error>=l.error)break;d[m]=d[p],m=p}d[m]=l}for(h(u);d.length&&c.length+4<=i;){let l=d[0],m=d.pop();if(d.length){let p=0;for(;p*2+1<d.length;){let f=p*2+1;if(f+1<d.length&&d[f+1].error>d[f].error&&f++,d[f].error<=m.error)break;d[p]=d[f],p=f}d[p]=m}l.children=[];for(let p=0;p<2;p++)for(let f=0;f<2;f++){let g=a(l.level+1,l.x*2+f,l.z*2+p);c.push(g),l.children.push(g),h(g)}}return{root:u,pages:c}}var Fe=class{constructor({load:o,release:e=()=>{},capacity:t=144,concurrency:i=3,onError:s=()=>{}}){if(typeof o!="function"||![t,i].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:o,release:e,capacity:t,concurrency:i,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:o,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(o.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(o.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let i=this.cache.get(t);this.cache.delete(t),this.cache.set(t,i)}this.queue=o.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,i)=>i.level-t.level||t.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let o=this.queue.pop(),e=o.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(o,t.signal)).then(i=>{if(!this.wanted.has(e)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[s,n]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(n),this.evicted++;break}}this.cache.set(e,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(i,o))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let o=[],e=t=>{t.children&&t.children.every(i=>this.cache.has(i.key))?t.children.forEach(e):this.cache.has(t.key)&&o.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),o}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let o of this.jobs.values())o.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let o of this.cache.values())this.release(o);this.cache.clear(),this.root=null}}};function ir(r){let o=new Float32Array(r.length*8);return r.forEach(({x:e,y:t,w:i,h:s,color:n=[1,1,1,1]},a)=>{if(!(i>0&&s>0)||n.length!==4||![e,t,i,s,...n].every(Number.isFinite))throw RangeError("Invalid sprite");o.set([e,t,i,s,...n],8*a)}),o}function nr(r,o,e,t,i,s){let n=0;for(let a=0;a<r.length;a+=8){if(Math.abs(r[a]-e)>i+r[a+2]*.5||Math.abs(r[a+1]-t)>s+r[a+3]*.5)continue;let u=a/2;o[n++]=u,o[n++]=u+1,o[n++]=u+2,o[n++]=u+2,o[n++]=u+1,o[n++]=u+3}return n/6}function yt(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=ir(o),i=e.createProgram();function s(f,g){let v=e.createShader(f);if(e.shaderSource(v,`#version 300 es
`+g),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(v));e.attachShader(i,v),e.deleteShader(v)}if(s(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error(e.getProgramInfoLog(i));let n=e.getUniformLocation(i,"view"),a=e.createVertexArray();e.bindVertexArray(a);let u=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,u);let c=new Float32Array(o.length*4*6),d=o.length<16384?Uint16Array:Uint32Array,h=new d(o.length*6);for(let f=0;f<o.length;f++)for(let g=0;g<4;g++){let v=f*24+g*6;c[v]=t[f*8]+((g&1)-.5)*t[f*8+2],c[v+1]=t[f*8+1]+((g>>1)-.5)*t[f*8+3],c.set(t.subarray(f*8+4,f*8+8),v+2)}e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW);for(let f=0;f<2;f++)e.enableVertexAttribArray(f),e.vertexAttribPointer(f,f?4:2,e.FLOAT,!1,24,f*8);let l=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,l),e.bufferData(e.ELEMENT_ARRAY_BUFFER,h.byteLength,e.DYNAMIC_DRAW),o.some(f=>f.color&&f.color[3]<1)?(e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1);let p=!1;return{draw(f,g,v,x,E=!0){e.viewport(0,0,r.width,r.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(i),e.bindVertexArray(a),e.uniform4f(n,f,g,1/v,1/x);let w=o.length;return(E||!p)&&(w=nr(t,h,f,g,E?v:1/0,E?x:1/0),w&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,h,0,w*6),p=w===o.length),w&&e.drawElements(e.TRIANGLES,w*6,d===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),w},destroy(){e.deleteBuffer(l),e.deleteBuffer(u),e.deleteVertexArray(a),e.deleteProgram(i)}}}var wt=`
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
}`;function Tt(){let r=new Float32Array(38016),o=0;function e(i,s,n,a){if(o+33>r.length){let c=new Float32Array(r.length*2);c.set(r),r=c}if(!Number.isSafeInteger(a)||a<0||a>65535)throw RangeError("Invalid surface ID");let u=o;for(let c of[i,s,n]){if(!c||c.length<9)throw o=u,RangeError("Missing vertex data");for(let d=0;d<9;d++)r[o++]=c[d];r[o++]=c[9]??0,r[o++]=a}for(let c=u;c<o;c++)if(!Number.isFinite(r[c]))throw o=u,RangeError("Invalid vertex")}function t({vertices:i,indices:s},n,a=[.5,.5,.5]){if(i.length%4||s.length%3||a.length!==3)throw RangeError("Invalid mesh layout");let u=o;try{for(let c=0;c<s.length;c+=3){let d=4*s[c],h=4*s[c+1],l=4*s[c+2],m=i[h]-i[d],p=i[h+1]-i[d+1],f=i[h+2]-i[d+2],g=i[l]-i[d],v=i[l+1]-i[d+1],x=i[l+2]-i[d+2],E=p*x-f*v,w=f*g-m*x,y=m*v-p*g,T=Math.hypot(E,w,y);if(T===0)continue;let A=F=>[i[F],i[F+1],i[F+2],E/T,w/T,y/T,...a];e(A(d),A(h),A(l),n)}}catch(c){throw o=u,c}}return{tri:e,mesh:t,finish:()=>r.subarray(0,o)}}function Rt(r,o=40){if(r.length%33||!Number.isFinite(o)||o<=0)throw RangeError("Invalid page boundaries");let e=new Map;for(let n=0;n<r.length;n+=33){let a=r[n+2],u=r[n+13],c=r[n+24],d=Math.min(a,u,c),h=Math.max(a,u,c),l=Math.floor(d/o);if(!Number.isFinite(d+h))throw RangeError("Invalid depth");e.has(l)||e.set(l,{lo:d,hi:h,indices:[]});let m=e.get(l);m.hi=Math.max(m.hi,h),m.lo=Math.min(m.lo,d),m.indices.push(n)}let t=new Float32Array(r.length),i=[],s=0;for(let{lo:n,hi:a,indices:u}of[...e.values()].sort((c,d)=>d.hi-c.hi)){i.push({lo:n,hi:a,first:s/11,count:u.length*3});for(let c of u)t.set(r.subarray(c,c+33),s),s+=33}return{data:t,pages:i}}function ar(r){let o=new Float32Array(65536),e=318753;for(let n=0;n<o.length;n++)e=Math.imul(e,1664525)+1013904223>>>0,o[n]=e/4294967296;let t=(n,a,u)=>{let c=n*u,d=a*u,h=Math.floor(c),l=Math.floor(d),m=c-h,p=d-l,f=u-1,g=h&f,v=h+1&f,x=(l&f)<<8,E=(l+1&f)<<8,w=m*m*(3-2*m),y=p*p*(3-2*p);return(1-y)*(o[g+x]+w*(o[v+x]-o[g+x]))+y*(o[g+E]+w*(o[v+E]-o[g+E]))},i=new Uint8ClampedArray(r*r*4),s=new Float32Array(r*r);for(let n=0,a=0;n<r;n++)for(let u=0;u<r;u++,a++){let c=u/r,d=n/r,h=t(c,d,8),l=t(c+.322,d+.139,16),m=t(c,d,128),p=c+.048*h+.012*l+.0019*m,f=d+.047*l+.009*h,g=t(p,f,8),v=t(p,f,32),x=t(p,f,64),E=t(c,d,256),w=Math.max(0,1-17*Math.abs(g+.21*v+.04*x-.61)),y=Math.max(0,1-10*Math.abs(v+.14*x-.55)),T=.57*g+.24*v+.12*x+.07*E,A=w*.42+y*.12;s[a]=T-A*.49+.065*m+.031*E,i[4*a+2]=255*(.58+1.04*(T-.5)-A+.2*(m-.5)),i[4*a+3]=255*(.45*h+.25*l+.16*m+.14*E)}for(let n=0,a=0;n<r;n++)for(let u=0;u<r;u++,a++){let c=r-1;i[a*4]=128+676*(s[n*r+(u+1&c)]-s[n*r+(u-1&c)]),i[a*4+1]=128+676*(s[(n+1&c)*r+u]-s[(n-1&c)*r+u])}return new Uint8Array(i.buffer)}function At(r){let o=r.getParameter(r.TEXTURE_BINDING_2D),e=r.createTexture();if(!e)throw Error("Cannot allocate biome texture");try{return r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,512,512,0,r.RGBA,r.UNSIGNED_BYTE,ar(512)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT),r.generateMipmap(r.TEXTURE_2D),e}catch(t){throw r.deleteTexture(e),t}finally{r.bindTexture(r.TEXTURE_2D,o)}}var Ft=`
uniform sampler2D biome;
// Blend slopes in world space, then project onto the geometric tangent plane.
void detail(int m, vec3 p, inout vec3 N, inout vec3 albedo, inout float rough) {
  bool leaf=m==2, bark=m==1, cliff=m==18, gold=m==5;
  if(!(leaf||bark||cliff||gold||m==0||m==4||m==15||m==19))return;
  vec3 scale=vec3(.44);
  if(m==0)scale=vec3(.62);
  if(bark)scale=vec3(.81,.14,.81);
  if(leaf)scale=vec3(1.48,.75,1.48);
  if(cliff)scale=vec3(.048,.122,.048);
  if(gold)scale=vec3(1.72);
  if(m==19)scale=vec3(.44,.027,.44);
  vec3 q=scale*p;
  vec3 w=N*N;w*=w;w/=max(.0001,w.x+w.y+w.z);
  vec4 tx=texture(biome,q.zy),ty=texture(biome,q.xz),tz=texture(biome,q.xy);
  vec2 maps=tx.ba*w.x+ty.ba*w.y+tz.ba*w.z;
  vec3 slope=vec3(0.,tx.g,tx.r)*w.x+vec3(ty.r,0.,ty.g)*w.y+vec3(tz.rg,0.)*w.z;
  slope-=(1.-w)*.50196;
  slope*=scale/max(scale.x,scale.y);
  float mottling=texture(biome,(q.xz+vec2(.63,-.74)*q.y)*.24).a;
  float relief=maps.x-.54;
  float damp=1.-smoothstep(.0,1.8,p.y);
  if(leaf){
    // Fine broadleaf ribs fade as the camera footprint spans a vein.
    float rib=dot(p,vec3(8.24,17.6,5.45))+.39*mottling+.2*maps.y;
    float blur=clamp(fwidth(rib)*1.5,0.,1.);
    float veins=(1.-smoothstep(.01,.115+blur*.08,abs(fract(rib)-.5)))*(1.-blur);
    float flecks=smoothstep(.65,.84,maps.y);
    albedo*=mix(vec3(.57,.77,.94),vec3(1.74,1.25,.66),mottling);
    albedo*=1.+.91*relief+.35*flecks+vec3(.48,.28,.16)*veins;
    rough=.275+.22*maps.y-.09*damp;
    slope*=.32;
  } else if(gold){
    float patina=(1.-smoothstep(.13,.39,maps.x))*smoothstep(.35,.7,mottling);
    albedo=mix(albedo*(1.+.38*relief),vec3(.024,.078,.075),patina);
    rough=.18+.14*maps.y+.28*patina;
    slope*=.23;
  } else if(m==19){
    albedo*=.93+relief;
    slope*=.35;
    rough=.21;
  } else {
    if (bark) {
      // Deep fissures run up the grain, crossing the low-frequency knots.
      vec2 axis=vec2(q.x+q.z,q.y);
      vec4 grain=texture(biome,axis*vec2(2.71,1.31)+.043*maps);
      float split=(1.-smoothstep(.12,.46,grain.b));
      albedo*=1.11-.63*split;
      slope+=vec3(1.,0.,1.)*.47*(grain.r-.502);
    }
    if (cliff) {
      // Weathered sediment with uneven bedding and erosion channels.
      float layer=p.y*.56+.32*maps.x+.43*mottling+.024*p.z;
      float blur=clamp(fwidth(layer),.0,1.);
      float ledge=1.-smoothstep(.04,.21,abs(fract(layer)-.5));
      albedo*=1.+(.18-.65*ledge)*(1.-blur);
      slope.y+=.24*(.22-ledge)*(1.-blur);
    }
    float moss=smoothstep(.54,.73,maps.y*.51+mottling*.49+.097*N.y+.04*damp);
    if(m==4||m==15)moss*=.25;
    float wet=clamp(damp*.74+.24+.31*(mottling-.5)-.32*relief,0.,1.);
    albedo=mix(albedo,vec3(.082,.143,.038),moss*.79);
    albedo*=clamp(1.+1.52*relief+.66*(mottling-.5),.17,1.95)*(1.-.35*wet);
    rough=clamp(.69-.42*wet+.16*moss+.17*relief,.19,.89);
    slope*=bark?.96:.74;
  }
  N=normalize(N-(slope-N*dot(N,slope)));
}
`;function sr(r,o=[]){return tt(r,o,Be)}return St(cr);})();
