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
var AGPlus=(()=>{var He=Object.defineProperty;var pr=Object.getOwnPropertyDescriptor;var mr=Object.getOwnPropertyNames;var gr=Object.prototype.hasOwnProperty;var mt=(r,n)=>{for(var e in n)He(r,e,{get:n[e],enumerable:!0})},vr=(r,n,e,t)=>{if(n&&typeof n=="object"||typeof n=="function")for(let o of mr(n))!gr.call(r,o)&&o!==e&&He(r,o,{get:()=>n[o],enumerable:!(t=pr(n,o))||t.enumerable});return r};var xr=r=>vr(He({},"__esModule",{value:!0}),r);var tn={};mt(tn,{AnimationClip:()=>Se,Clock:()=>Ie,Cluster:()=>ue,FrameBudget:()=>Pe,Instances:()=>Me,Resolution:()=>ze,Simulation:()=>_e,Skeleton:()=>Ne,TileStream:()=>de,VirtualSurface:()=>ke,basis:()=>re,biomeGLSL:()=>Vt,biomeTexture:()=>Xt,blendPoses:()=>kt,clusterScene:()=>Yt,createAdventure:()=>hr,createBlueprint:()=>or,createIndirectRenderer:()=>Jt,createMeshRenderer:()=>zt,createOrbitalRenderer:()=>It,createPathTracer:()=>Lt,createRenderer:()=>en,decodeGLB:()=>Ke,depthPages:()=>Ot,exampleAdventure:()=>ur,indexMesh:()=>jt,moveCircle:()=>De,radianceGLSL:()=>qt,random:()=>Re,raycast:()=>Mt,screenRay:()=>At,selectScreenTiles:()=>$t,selectTiles:()=>Ue,skinPositions:()=>Dt,solveBlueprint:()=>nr,spring:()=>Tt,spriteBatch:()=>Ct,stats:()=>Ft,streamGLB:()=>Nt,surfaceBuffer:()=>Gt,sweepCircleBox:()=>cr,sweepSphere:()=>Rt,validateAdventure:()=>Be,validateBlueprint:()=>tt,visibleRanges:()=>Zt});var ue=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(n,e,t,o=0){let s=[n,e,t];for(let a=0;a<3;a++)this.lo[a]=Math.min(this.lo[a],s[a]),this.hi[a]=Math.max(this.hi[a],s[a]);return this.v.push(n,e,t,o),this.v.length/4-1}quad(n,e,t,o){this.i.push(n,e,t,n,t,o)}finish(){let n=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:n,extent:n.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...n.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function re(r,n){let e=Math.sin(r),t=Math.cos(r),o=Math.sin(n),s=Math.cos(n);return[t,0,-e,-e*o,s,-t*o,e*s,o,t*s]}function Re(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function Ae(r,n,e){let t=r.slice(6),o=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let s of[-1,1])o.push([...t.map((a,l)=>a*n+s*r[l]),0],[...t.map((a,l)=>a*e+s*r[l+3]),0]);return o}function he(r,n,e,t){let o=r.center,s=r.extent,a=o[0]-n[0],l=t*o[1]-n[1],c=o[2]-n[2];for(let i of e)if(i[0]*a+i[1]*l+i[2]*c+i[3]+Math.abs(i[0])*s[0]+Math.abs(i[1])*s[1]+Math.abs(i[2])*s[2]<-1e-4)return!1;return!0}function gt(r,n){if(r.length!==n)return!1;for(let e=0;e<n;e++)if(!Number.isFinite(r[e])||!Number.isFinite(Math.fround(r[e])))return!1;return!0}var Me=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(n=64){if(!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,o=this.data,s=(l,c,i,f,d,u,p)=>{let m=o[d+f]+o[d+3]*(l*e[0]+c*e[1]+i*e[2]),h=o[d+3]*(Math.abs(l)*t[0]+Math.abs(c)*t[1]+Math.abs(i)*t[2])+.001;u[f]=Math.min(u[f],m-h),p[f]=Math.max(p[f],m+h)},a=[];for(let l=0;l<this.count;l+=n){let c=Math.min(this.count,l+n),i=[1/0,1/0,1/0],f=[-1/0,-1/0,-1/0];for(let d=12*l;d<12*c;d+=12){let u=o[d+4],p=o[d+5],m=o[d+6],h=o[d+7];s(1-2*(p*p+m*m),2*(u*p-h*m),2*(u*m+h*p),0,d,i,f),s(2*(u*p+h*m),1-2*(u*u+m*m),2*(p*m-h*u),1,d,i,f),s(2*(u*m-h*p),2*(p*m+h*u),1-2*(u*u+p*p),2,d,i,f)}a.push({start:l,count:c-l,center:i.map((d,u)=>(d+f[u])*.5),extent:i.map((d,u)=>(f[u]-d)*.5)})}return this.pages=a,this}constructor(n,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=n,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(n,e=1,t=[0,0,0,1],o=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let a=Math.hypot(...t);if(!gt(n,3)||!gt(o,4)||t.length!==4||!(a>0)||!Number.isFinite(a)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(n,s),this.data[s+3]=e;for(let l=0;l<4;l++)this.data[s+4+l]=t[l]/a;return this.data.set(o,s+8),this.count++,this}};function vt(r,n){let e=r.createVertexArray();r.bindVertexArray(e);function t(i,f,d){let u=r.createBuffer();return r.bindBuffer(i,u),r.bufferData(i,f,d),u}let o=t(r.ARRAY_BUFFER,n.mesh.vertices,r.STATIC_DRAW),s=t(r.ELEMENT_ARRAY_BUFFER,n.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let a=t(r.ARRAY_BUFFER,n.data.byteLength,r.DYNAMIC_DRAW);for(let i=1;i<=3;i++)r.enableVertexAttribArray(i),r.vertexAttribDivisor(i,1);r.bindVertexArray(null);let l=null,c=-1;return{upload(i=!0){return i&&n.pages&&n.pages===l?0:(r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferSubData(r.ARRAY_BUFFER,0,n.data,0,n.count*12),l=n.pages,n.count*48)},draw(i,f,d,u){r.bindVertexArray(e),r.bindBuffer(r.ARRAY_BUFFER,a);function p(v,x){if(c!==v){for(let g=1;g<=3;g++)r.vertexAttribPointer(g,4,r.FLOAT,!1,48,v*48+(g-1)*16);c=v}r.drawElementsInstanced(r.TRIANGLES,n.mesh.indices.length,r.UNSIGNED_INT,0,x),u.calls++,u.submitted+=x,u.triangles+=x*n.mesh.indices.length/3}if(!n.pages||!f){p(0,n.count);return}let m=0,h=0;for(let v of n.pages)he(v,i,f,d)?(h||(m=v.start),h+=v.count):h&&(p(m,h),h=0);h&&p(m,h)},dispose(){r.deleteVertexArray(e);for(let i of[o,s,a])r.deleteBuffer(i)}}}var xt=`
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
}`,bt=`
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
}`;function yt(r,n,e){let t=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let o=[],s=!1;function a(U,J){let j=t.createProgram();for(let[Y,te]of[[t.VERTEX_SHADER,U],[t.FRAGMENT_SHADER,J]]){let K=t.createShader(Y);if(t.shaderSource(K,e.header+te),t.compileShader(K),!t.getShaderParameter(K,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(K));t.attachShader(j,K),t.deleteShader(K)}if(t.linkProgram(j),!t.getProgramParameter(j,t.LINK_STATUS))throw Error(t.getProgramInfoLog(j));let ne={};for(let Y of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])ne[Y]=t.getUniformLocation(j,Y);return{p:j,...ne}}let l=e.particleVertex&&a(e.particleVertex,e.particleFragment),c=new Float32Array(16),i=new Float32Array(12),f=new Float32Array(24),d=new Float32Array(24),u=new Float32Array(24),p=a(e.screen,e.sky),m=a(e.mesh,e.rock),h=a(e.waterVertex,e.sea),v=a(e.screen,e.composite),x=Re(34),g=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,g),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function b(U=!0,J=!1){let j=t.createTexture(),ne=t.createFramebuffer(),Y=J?t.createTexture():U?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,j),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let te of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,te,t.CLAMP_TO_EDGE);return{t:j,fb:ne,depth:Y,dispose(){t.deleteTexture(j),t.deleteFramebuffer(ne),J?t.deleteTexture(Y):U&&t.deleteRenderbuffer(Y)},size(te,K){if(t.bindTexture(t.TEXTURE_2D,j),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,te,K,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,ne),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,j,0),J){t.bindTexture(t.TEXTURE_2D,Y),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,te,K,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Ce of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Ce,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,Y,0)}else U&&(t.bindRenderbuffer(t.RENDERBUFFER,Y),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,te,K),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,Y));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=b(),w=b(!0,!!l),E,T,A=t.createVertexArray();t.bindVertexArray(A);let F=0,z=0,O=n.map(U=>{let J={center:U.center,extent:U.extent,radius:U.radius,count:U.indices.length,start:F*4};return F+=U.indices.length,z+=U.vertices.length,J}),D=new Float32Array(z),V=new Uint32Array(F),P=0,I=0;for(let U of n){D.set(U.vertices,P);for(let J of U.indices)V[I++]=J+P/4;P+=U.vertices.length}function N(U,J){let j=t.createBuffer();o.push(j),t.bindBuffer(U,j),t.bufferData(U,J,t.STATIC_DRAW)}N(t.ARRAY_BUFFER,D),N(t.ELEMENT_ARRAY_BUFFER,V),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let _=t.getExtension("WEBGL_multi_draw"),S=new Int32Array(O.length),M=new Int32Array(O.length),B=null,C=null,G=0,q=0,H=!1,oe=new Map,Le;function be({eye:U,yaw:J,pitch:j,fov:ne,time:Y,night:te,cull:K=!0,cache:Ce=!0,effects:it=!1,impacts:at=[],instances:qe=[],instancePaging:st=!0,lights:ae=[]}){if(s)throw Error("Renderer disposed");let Z=r.width,X=r.height,ye=re(J,j),le=Math.tan(ne*.5),ct=le*Z/X;(E!==Z||T!==X)&&(y.size(Z>>1,X>>1),w.size(Z,X),E=Z,T=X);let lt=0,pe=0,ft=0;if(ae.length>4)throw RangeError("At most four point lights");for(let R=0;R<ae.length;R++){let{position:k,radius:W,color:je}=ae[R];if(!(W>0)||!Number.isFinite(W)||k.length!==3||je.length!==3||!k.every(Number.isFinite)||!je.every(Number.isFinite))throw RangeError("Invalid point light");c.set(k,4*R),c[4*R+3]=1/(W*W),i.set(je,3*R)}let me=0,we=it&&l?Math.min(6,at.length):0;for(let R=0;R<we;R++){let k=at[R];f.set(k.point,4*R),f[4*R+3]=Y-k.start,u.set(k.normal,4*R),u[4*R+3]=k.kind,k.kind===0&&(d.set(k.point,4*me),d[4*me+3]=Y-k.start,me++)}function Ee(R,k){t.useProgram(R.p),R.lampCount&&(t.uniform1i(R.lampCount,ae.length),ae.length&&(t.uniform4fv(R.lamps,c),t.uniform3fv(R.radiance,i))),R===h?(t.uniform1i(R.impactCount,me),me&&t.uniform4fv(R.sources,d)):R===l&&we&&(t.uniform4fv(R.sources,f),t.uniform4fv(R.normals,u)),t.uniform1i(R.noiseMap,1),t.uniform1i(R.tex,0),t.uniform3fv(R.eye,U),t.uniformMatrix3fv(R.basis,!1,ye),t.uniform2f(R.lens,ct,le),t.uniform1f(R.flip,k),t.uniform1f(R.time,Y),t.uniform1f(R.phase,te)}function Ge(R,k){Ee(R,k),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),pe++}let ut=[...U,J,j,ne,te,Z,X,K].join(",");for(let[R,k]of oe)qe.includes(R)||(k.dispose(),oe.delete(R));let fe={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},Te=0;for(let R of qe)R.count&&(Le??=a(xt,e.instanceFragment??bt),oe.has(R)||oe.set(R,vt(t,R)),fe.uploadedBytes+=oe.get(R).upload(st),fe.possible+=2*R.count,Te+=R.mesh.indices.length/3*R.count);let ge=!Te&&!ae.length&&Ce&&B===ut;B=Te||ae.length?null:ut;let Oe=Ae(ye,ct,le),ht=Math.max(1,Math.min(X>>1,Math.ceil((.5-.5*Math.tan(j)/le+.133)*(X>>1))+2)),Xe=Oe.slice(),dr=le*(2*ht/(X>>1)-1);if(Xe[3]=[...ye.slice(6).map((R,k)=>R*dr-ye[k+3]),1e-4],!ge)for(let R of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,R<0?y.fb:w.fb),t.viewport(0,0,R<0?Z>>1:Z,R<0?X>>1:X),K&&R<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Z>>1,ht)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(A),Ee(m,R),t.enable(t.CULL_FACE),t.frontFace(R>0?t.CCW:t.CW);let k=0;for(let W of O)K&&!he(W,U,R<0?Xe:Oe,R)||(ft++,lt+=W.count/3,k&&S[k-1]+M[k-1]*4===W.start?M[k-1]+=W.count:(S[k]=W.start,M[k++]=W.count));if(k&&_)_.multiDrawElementsWEBGL(t.TRIANGLES,M,0,t.UNSIGNED_INT,S,0,k),pe++;else for(let W=0;W<k;W++)t.drawElements(t.TRIANGLES,M[W],t.UNSIGNED_INT,S[W]),pe++;if(t.disable(t.CULL_FACE),Te){Ee(Le,R);for(let W of qe)W.count&&oe.get(W).draw(U,K&&st?R<0?Xe:Oe:null,R,fe)}t.depthFunc(t.LEQUAL),Ge(p,R),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}ge&&(t.bindFramebuffer(t.FRAMEBUFFER,w.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Ge(h,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,w.t),t.useProgram(v.p),t.uniform2f(v.px,1/Z,1/X);let dt=Math.max(0,Math.min(X,Math.ceil(X*(.5-.5*Math.tan(j)/le))+19));ge||(H=!1);let pt=ge&&dt<X*.78;pt&&(C||(C=b(!1)),(G!==Z||q!==X)&&(C.size(Z,X),G=Z,q=X),t.bindFramebuffer(t.FRAMEBUFFER,C.fb),t.bindTexture(t.TEXTURE_2D,w.t),H&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Z,dt))),Ge(v,1),pt&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,Z,X,0,0,Z,X,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),H=!0);let Ve=0;return it&&l&&(Ee(l,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,w.depth),t.uniform1i(l.surfaceDepth,2),t.uniform1f(l.viewportHeight,X),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Ve=3072+we*1024,t.drawArrays(t.POINTS,0,Ve),pe++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Ve,active:we,cached:ge,dynamicTriangles:fe.triangles,instanceStats:fe,triangles:lt,batches:pe+fe.calls,visible:ft,available:O.length*2,fullTriangles:F*2/3,multidraw:!!_}}return be.releaseInstances=()=>{for(let U of oe.values())U.dispose();oe.clear()},be.dispose=()=>{if(!s){s=!0,be.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(A);for(let U of o)t.deleteBuffer(U);for(let U of[w,y,C])U?.dispose();for(let U of[l,Le,m,h,p,v])U&&t.deleteProgram(U.p);t.deleteTexture(g)}},be}var We={};mt(We,{composite:()=>Fr,header:()=>yr,mesh:()=>Tr,particleFragment:()=>Et,particleVertex:()=>wt,ray:()=>Fe,rock:()=>Rr,screen:()=>wr,sea:()=>Mr,sky:()=>Er,waterVertex:()=>Ar});var wt=`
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
}`,Et=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var yr=`#version 300 es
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
`,wr=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,Fe=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Er=Fe+`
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
}`,Tr=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Rr=`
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
}`,Ar=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Mr=Fe+`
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
}`,Fr=Fe+`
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
}`;var _e=class{tick=0;pending=0;dropped=0;constructor(n,{hz:e=60,capacity:t=3600,playback:o=null}={}){if(typeof n!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(o!==null&&(!(o instanceof Int8Array)||o.length!==t||o.includes(-128)))throw TypeError("Invalid replay");this.step=n,this.hz=e,this.replaying=o!==null,this.tape=o?o.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(n,e=0){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(n,.25);this.dropped+=n-t,this.pending+=t*this.hz;let o=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,o++,this.pending=Math.max(0,this.pending-1)}return o}recording(){return this.tape.slice(0,this.tick)}};function Tt(r,n,e,t,o){let s=r-e,a=n+t*s,l=Math.exp(-t*o);return[e+(s+o*a)*l,(n-t*o*a)*l]}function Rt(r,n,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let o=n[0]-r[0],s=n[1]-r[1],a=n[2]-r[2],l=r[0]-e[0],c=r[1]-e[1],i=r[2]-e[2],f=o*o+s*s+a*a,d=o*l+s*c+a*i,u=l*l+c*c+i*i-t*t;if(u<=0)return 0;let p=s*i-a*c,m=a*l-o*i,h=o*c-s*l,v=f*t*t-(p*p+m*m+h*h);if(d>=0||v<0)return null;let x=u/(-d+Math.sqrt(v));return x<=1?x:null}function At({yaw:r,pitch:n,fov:e},t,o,s){let a=re(r,n),l=Math.tan(e*.5),c=(2*o-1)*l*t,i=(1-2*s)*l,f=Math.hypot(c,i,1);return[0,1,2].map(d=>(a[d]*c+a[d+3]*i+a[d+6])/f)}function _r({center:r,extent:n},e,t,o){let s=0,a=o;for(let l=0;l<3;l++){let c=r[l]-e[l];if(Math.abs(t[l])<1e-10){if(Math.abs(c)>n[l]+1e-5)return!1;continue}let i=(c-n[l]-1e-5)/t[l],f=(c+n[l]+1e-5)/t[l];if(s=Math.max(s,Math.min(i,f)),a=Math.min(a,Math.max(i,f)),a<s)return!1}return!0}function Mt(r,n,e,t=450){let o=null,s=Math.hypot(e[0],e[1],e[2]);if(!(s>0)||!Number.isFinite(s))return null;let a=e[0]/s,l=e[1]/s,c=e[2]/s,i=[a,l,c];for(let f of r){if(!_r(f,n,i,t))continue;let{vertices:d,indices:u}=f;for(let p=0;p<u.length;p+=3){let m=4*u[p],h=4*u[p+1],v=4*u[p+2],x=d[h]-d[m],g=d[h+1]-d[m+1],b=d[h+2]-d[m+2],y=d[v]-d[m],w=d[v+1]-d[m+1],E=d[v+2]-d[m+2],T=l*E-c*w,A=c*y-a*E,F=a*w-l*y,z=x*T+g*A+b*F,O=Math.abs(x*T)+Math.abs(g*A)+Math.abs(b*F);if(Math.abs(z)<=8*Number.EPSILON*O)continue;let D=n[0]-d[m],V=n[1]-d[m+1],P=n[2]-d[m+2],I=(T*D+A*V+F*P)/z;if(I<0||I>1)continue;let N=V*b-P*g,_=P*x-D*b,S=D*g-V*x,M=(a*N+l*_+c*S)/z;if(M<0||I+M>1)continue;let B=(y*N+w*_+E*S)/z;if(B<.08||B>=t)continue;let C=[g*E-b*w,b*y-x*E,x*w-g*y],G=Math.hypot(...C)*Math.sign(z);t=B,o={distance:B,normal:C.map(q=>q/G),material:d[m+3],point:i.map((q,H)=>n[H]+B*q)}}}return o}function Ft(r){if(!r.length)return null;let n=[...r].sort((t,o)=>t-o),e=r.reduce((t,o)=>t+o,0)/r.length;return{frames:r.length,fps:1e3/e,meanMs:e,p95Ms:n[Math.ceil(n.length*.95)-1]}}var ze=class{scale=1;fast=0;adjust(n){return this.fast=n<17.6?this.fast+1:0,n>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Ie=class{remainder=0;advance(n,e){if(!Number.isFinite(n)||n<=0)return;let t=1/60,o=1e-12;for(this.remainder+=Math.min(.1,n);this.remainder>=t-o;)e(t),this.remainder-=t,Math.abs(this.remainder)<o&&(this.remainder=0)}};var zr=`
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
}`;function Ye(r){return r?.length===3&&[0,1,2].every(n=>Number.isFinite(r[n])&&Number.isFinite(Math.fround(r[n])))}function _t(r,...n){return{arrayStride:16*n.length,stepMode:r,attributes:n.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function zt(r){let n=globalThis.navigator?.gpu,e=await n?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=r.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let o=await e.requestDevice(),s=n.getPreferredCanvasFormat(),a="depth24plus",l;try{let g=o.createShaderModule({label:"AG+ mesh shader",code:zr});l=await o.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[_t("vertex",0),_t("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:a,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:o,format:s,alphaMode:"opaque"})}catch(g){throw o.destroy(),g}let c=new Float32Array(48),i=o.createBuffer({size:c.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),f=o.createBindGroup({layout:l.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:i}}]}),d=new Map,u,p=!1,m=!1;o.lost.then(()=>{m=!0});function h(g,b,y){let w=o.createBuffer({size:g,usage:b|GPUBufferUsage.COPY_DST});return y&&o.queue.writeBuffer(w,0,y),w}function v(g){let{vertices:b,indices:y}=g.mesh,w=h(b.byteLength,GPUBufferUsage.VERTEX,b),E=h(y.byteLength,GPUBufferUsage.INDEX,y),T=h(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:w,ids:E,records:T,pages:null,destroy(){w.destroy(),E.destroy(),T.destroy()}}}function x({eye:g,yaw:b=0,pitch:y=0,fov:w=1,instances:E=[],lights:T=[],cull:A=!0}){if(p||m)throw Error(p?"Renderer disposed":"WebGPU device lost");let{width:F,height:z}=r;if(!F||!z||Math.max(F,z)>o.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Ye(g)||!Number.isFinite(b)||!Number.isFinite(y)||!Number.isFinite(w)||!(w>0&&w<Math.PI))throw RangeError("Invalid camera");if(T.length>4)throw RangeError("At most four point lights");let O=re(b,y),D=Math.tan(w*.5),V=D*F/z;if(!Number.isFinite(Math.fround(1/V))||!Number.isFinite(Math.fround(1/D)))throw RangeError("Invalid field of view");let P=Ae(O,V,D);c.set(g),c[3]=T.length;for(let M=0;M<3;M++)c.set(O.slice(M*3,M*3+3),4+M*4);c[7]=1/V,c[11]=1/D;for(let M=0;M<T.length;M++){let{position:B,radius:C,color:G}=T[M]??{};if(!Ye(B)||!Ye(G)||!Number.isFinite(C)||C<=0||!Number.isFinite(Math.fround(1/(C*C))))throw RangeError("Invalid point light");let q=16+M*8;c.set(B,q),c[q+3]=1/(C*C),c.set(G,q+4)}o.queue.writeBuffer(i,0,c),(u?.width!==F||u?.height!==z)&&(u?.destroy(),u=o.createTexture({size:[F,z],format:a,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let I=new Set(E);for(let[M,B]of d)I.has(M)||(B.destroy(),d.delete(M));let N=o.createCommandEncoder(),_=N.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:u.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});_.setPipeline(l),_.setBindGroup(0,f);let S={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let M of E){let C=function(G,q){_.drawIndexed(M.mesh.indices.length,q,0,0,G),S.calls++,S.submitted+=q,S.triangles+=q*M.mesh.indices.length/3};if(!M.count||!M.mesh.indices.length)continue;S.possible+=M.count,d.has(M)||d.set(M,v(M));let B=d.get(M);if((!M.pages||M.pages!==B.pages)&&(o.queue.writeBuffer(B.records,0,M.data,0,M.count*12),B.pages=M.pages,S.uploadedBytes+=M.count*48),_.setVertexBuffer(0,B.points),_.setVertexBuffer(1,B.records),_.setIndexBuffer(B.ids,"uint32"),A&&M.pages){let G=0,q=0;for(let H of M.pages)he(H,g,P,1)?(q||(G=H.start),q+=H.count):q&&(C(G,q),q=0);q&&C(G,q)}else C(0,M.count)}return _.end(),o.queue.submit([N.finish()]),S}return x.lost=o.lost,x.dispose=()=>{if(!p){p=!0;for(let g of d.values())g.destroy();d.clear(),i.destroy(),u?.destroy(),t.unconfigure(),o.destroy()}},x}function Ze({eye:r,yaw:n=0,pitch:e=0,fov:t=1,time:o=0,exposure:s=1,near:a=.08,far:l=450,cull:c=!0,count:i},f,d,u){let p=i??u;if(!Number.isInteger(p)||p<1||p>u||!(f>0&&d>0&&a>0&&l>a&&s>0&&t>0&&t<Math.PI)||r?.length!==3)throw RangeError("Invalid orbital camera or draw count");let m=re(n,e),h=Math.tan(t/2),v=Float32Array.of(...r,o,...m.slice(0,3),h*f/d,...m.slice(3,6),h,...m.slice(6),d,a,l,s,p,c?1:0,0,0,0);if(!v.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return v}var Ir=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Nr=Ir+`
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
}`,Sr=`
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
}`,Ur=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Pr(r,n,e,t){let o=await e.requestDevice(),s=!1,a=null,l,c=!1,i=null;o.lost.then(f=>{s||t?.(f.message)});try{let p=function(P,I){return o.createBuffer({size:P,usage:I})},b=function(P){return o.createShaderModule({code:P})},A=function(P,I){return o.createBindGroup({layout:P.getBindGroupLayout(0),entries:I.map((N,_)=>({binding:_,resource:N}))})},f=navigator.gpu.getPreferredCanvasFormat(),d=n.length/16,u=GPUBufferUsage;o.pushErrorScope("validation");let m=p(n.byteLength,u.STORAGE|u.COPY_DST),h=p(d*32,u.STORAGE),v=p(16,u.INDIRECT|u.STORAGE|u.COPY_DST|u.COPY_SRC),x=p(96,u.UNIFORM|u.COPY_DST),g=p(16,u.COPY_DST|u.MAP_READ);o.queue.writeBuffer(m,0,n),o.queue.writeBuffer(v,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[w,E,T]=await Promise.all([o.createComputePipelineAsync({layout:"auto",compute:{module:b(Nr),entryPoint:"simulate"}}),...[[Sr,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[Ur,"screen","film",{format:f}]].map(([P,I,N,_])=>{let S=b(P);return o.createRenderPipelineAsync({layout:"auto",vertex:{module:S,entryPoint:I},fragment:{module:S,entryPoint:N,targets:[_]},primitive:{topology:"triangle-strip"}})})]),F=A(w,[x,m,h,v].map(P=>({buffer:P}))),z=A(E,[{buffer:h}]),O=await o.popErrorScope();if(O)throw Error(O.message);let D=r.getContext("webgpu");if(!D)throw Error("Cannot initialize WebGPU canvas");return D.configure({device:o,format:f,alphaMode:"opaque"}),{backend:"WebGPU",draw:(P,I)=>{(!a||a.width!==r.width||a.height!==r.height)&&(a?.destroy(),a=o.createTexture({size:[r.width,r.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),l=A(T,[a.createView()])),o.queue.writeBuffer(x,0,P);let N=o.createCommandEncoder();N.clearBuffer(v,4,4);let _=N.beginComputePass();_.setPipeline(w),_.setBindGroup(0,F),_.dispatchWorkgroups(Math.ceil(P[19]/128)),_.end();function S(B,C,G,q){let H=N.beginRenderPass({colorAttachments:[{view:B,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});H.setPipeline(C),H.setBindGroup(0,G),q?H.drawIndirect(v,0):H.draw(3),H.end()}S(a.createView(),E,z,!0),S(D.getCurrentTexture().createView(),T,l,!1);let M=I&&!c;if(M&&N.copyBufferToBuffer(v,0,g,0,16),o.queue.submit([N.finish()]),M)return c=!0,g.mapAsync(GPUMapMode.READ).then(()=>(i=new Uint32Array(g.getMappedRange())[1],g.unmap(),i)).finally(()=>{c=!1})},visible:()=>i,idle:()=>o.queue.onSubmittedWorkDone(),dispose(){s=!0,D.unconfigure(),a?.destroy(),o.destroy()}}}catch(f){throw s=!0,o.destroy(),f}}function kr(r,n){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),o=[];function s(h,v){let x=e.createProgram();for(let[g,b]of[[e.VERTEX_SHADER,h],[e.FRAGMENT_SHADER,v]]){let y=e.createShader(g);if(e.shaderSource(y,`#version 300 es
precision highp float;
`+b),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(x,y),e.deleteShader(y)}if(e.linkProgram(x),!e.getProgramParameter(x,e.LINK_STATUS))throw Error(e.getProgramInfoLog(x));return o.push(x),x}let a=s(`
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
 }`),l=s(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),c=e.createVertexArray(),i=e.createBuffer(),f=e.createFramebuffer(),d=e.createTexture(),u=e.getUniformLocation(a,"f[0]");e.bindVertexArray(c),e.bindBuffer(e.ARRAY_BUFFER,i),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW);for(let h=0;h<4;h++)e.enableVertexAttribArray(h),e.vertexAttribPointer(h,4,e.FLOAT,!1,64,16*h),e.vertexAttribDivisor(h,0);e.bindVertexArray(null);let p,m;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(h){if(e.bindFramebuffer(e.FRAMEBUFFER,f),(p!==r.width||m!==r.height)&&(p=r.width,m=r.height,e.bindTexture(e.TEXTURE_2D,d),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,p,m,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,p,m),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(a),e.bindVertexArray(c),e.uniform4fv(u,h),e.drawArrays(e.POINTS,0,h[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,d),e.useProgram(l),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let h of o)e.deleteProgram(h);e.deleteBuffer(i),e.deleteVertexArray(c),e.deleteFramebuffer(f),e.deleteTexture(d)}}}async function It(r,n,{backend:e="auto",onLost:t}={}){if(!(n instanceof Float32Array)||n.length<16||n.length%16||n.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let o,s=null,a=!1;if(e!=="webgl2")try{let l=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!l)throw Error("WebGPU adapter unavailable");o=await Pr(r,n,l,t)}catch(l){if(e==="webgpu")throw l;s=l.message}return o??=kr(r,n),{backend:o.backend,fallbackReason:s,visible:o.visible,idle:o.idle,draw(l,c=!1){if(a)throw Error("Renderer disposed");let i=Ze(l,r.width,r.height,n.length/16);return o.draw(i,c)},dispose(){a||(a=!0,o.dispose())}}}var $=r=>{throw new Error("GLB: "+r)};function ee(r){return(!Number.isSafeInteger(r)||r<0)&&$("invalid integer"),r}function Ke(r,{mesh:n=0,primitive:e=0,material:t=5}={}){(!(r instanceof ArrayBuffer)||r.byteLength<28||r.byteLength>128*1024**2)&&$("invalid file size");let o=new DataView(r),s=v=>o.getUint32(v,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==o.byteLength)&&$("expected glTF 2.0");let a=s(12),l=28+a;(s(16)!==1313821514||a%4||l>r.byteLength||a>8*1024**2)&&$("JSON chunk"),(s(l-4)!==5130562||l+s(l-8)!==r.byteLength)&&$("binary chunk");let c=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,a)));(c.asset?.version!=="2.0"||c.extensionsRequired?.length||c.buffers?.length!==1||c.buffers[0].uri!==void 0)&&$("expected embedded uncompressed data");let i=ee(c.buffers[0].byteLength);i>s(l-8)&&$("truncated buffer");let f=c.meshes?.[ee(n)]?.primitives?.[ee(e)];(!f||(f.mode??4)!==4)&&$("expected a triangle primitive");function d(v,x,g){let b=c.accessors?.[ee(v)];(!b||b.type!==x||b.normalized||b.sparse||!ee(b.count)||b.count>g)&&$("unsupported accessor");let y=c.bufferViews?.[ee(b.bufferView)];(!y||y.buffer!==0)&&$("invalid buffer view");let w=ee(y.byteOffset??0),E=ee(b.byteOffset??0),T=ee(y.byteLength),A=x==="VEC3"?b.componentType===5126?12:0:{5121:1,5123:2,5125:4}[b.componentType]||0,F=ee(y.byteStride??A);return(!A||F<A||F>252||w+T>i||E+F*(b.count-1)+A>T)&&$("accessor out of bounds"),{at:l+w+E,stride:F,width:A,count:b.count}}let u=d(f.attributes?.POSITION,"VEC3",1e6),p=f.indices===void 0?null:d(f.indices,"SCALAR",3e6),m=p?.count??u.count;m%3&&$("incomplete triangle");let h=new ue;for(let v=0;v<u.count;v++){let x=u.at+v*u.stride,g=o.getFloat32(x,!0),b=o.getFloat32(x+4,!0),y=o.getFloat32(x+8,!0);Number.isFinite(g+b+y)||$("non-finite position"),h.point(g,b,y,t)}for(let v=0;v<m;v++){let x=p?p.at+v*p.stride:0,g=p?p.width===1?o.getUint8(x):p.width===2?o.getUint16(x,!0):s(x):v;g>=u.count&&$("invalid index"),h.i.push(g)}return h.finish()}async function*Nt(r,{signal:n,onProgress:e,limit:t=64*1024**2,fetcher:o=fetch,...s}={}){if(!Array.isArray(r)||!r.length||!ee(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let a=0;for(let[l,c]of r.entries()){n?.throwIfAborted();let i=await o(c,{signal:n});if(!i.ok||!i.body)throw Error("Asset request failed ("+i.status+")");let f=i.body.getReader(),d=[],u=0,p=!1;try{for(;;){n?.throwIfAborted();let{done:v,value:x}=await f.read();if(v){p=!0;break}if(a+=x.byteLength,u+=x.byteLength,a>t)throw RangeError("Asset budget exceeded");d.push(x),e?.({level:l,loaded:a,size:u})}}finally{p||await f.cancel().catch(()=>{}),f.releaseLock()}n?.throwIfAborted();let m=new Uint8Array(u),h=0;for(let v of d)m.set(v,h),h+=v.length;yield{level:l,loaded:a,mesh:Ke(m.buffer,s)}}}var Je=(r,n)=>r&&r.length===n&&Array.from(r).every(Number.isFinite);function ve(r){for(let n=0;n<r.length;n++)if(!Number.isFinite(r[n]))throw RangeError("Pose exceeds numeric range");return r}function Ut(r){if(!Je(r,4))throw TypeError("Expected XYZW rotation");let n=Math.hypot(...r);if(!(n>0&&Number.isFinite(n)))throw RangeError("Invalid rotation");return Array.from(r,e=>e/n)}function Pt(r,n,e,t,o,s,a){let l=0;for(let p=0;p<4;p++)l+=e[t+p]*o[s+p];let c=l<0?-1:1;l=Math.abs(l);let i=1-a,f=a;if(l<.9995){let p=Math.acos(l),m=Math.sin(p);i=Math.sin((1-a)*p)/m,f=Math.sin(a*p)/m}let d=0;for(let p=0;p<4;p++){let m=i*e[t+p]+c*f*o[s+p];r[n+p]=m,d+=m*m}if(!(d>0))throw RangeError("Invalid quaternion");let u=1/Math.sqrt(d);for(let p=0;p<4;p++)r[n+p]*=u}function kt(r,n,e,t=new Float32Array(r.length)){if(r.length!==n.length||r.length%7||t.length!==r.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let o=0;o<r.length;o+=7){for(let s=o;s<o+3;s++)t[s]=r[s]*(1-e)+n[s]*e;Pt(t,o+3,r,o+3,n,o+3,e)}return ve(t)}function Dr(r,n,e){let t=n[e+3],o=n[e+4],s=n[e+5],a=n[e+6],l=2/(t*t+o*o+s*s+a*a);if(!Number.isFinite(l)||l<=0)throw RangeError("Invalid joint rotation");r[0]=1-(o*o+s*s)*l,r[1]=(t*o+a*s)*l,r[2]=(t*s-a*o)*l,r[4]=(t*o-a*s)*l,r[5]=1-(t*t+s*s)*l,r[6]=(o*s+a*t)*l,r[8]=(t*s+a*o)*l,r[9]=(o*s-a*t)*l,r[10]=1-(t*t+o*o)*l,r[12]=n[e],r[13]=n[e+1],r[14]=n[e+2],r[15]=1}function St(r,n,e,t,o,s){for(let a=0;a<16;a+=4){let l=o[s+a],c=o[s+a+1],i=o[s+a+2],f=o[s+a+3];for(let d=0;d<4;d++)r[n+a+d]=e[t+d]*l+e[t+d+4]*c+e[t+d+8]*i+e[t+d+12]*f}}function Br(r,n,e){for(let t=0;t<3;t++)for(let o=0;o<3;o++)r[e+4*t+o]=n[e+4*o+t];for(let t=0;t<3;t++)r[e+12+t]=-(r[e+t]*n[e+12]+r[e+t+4]*n[e+13]+r[e+t+8]*n[e+14]);r[e+15]=1}var Ne=class{constructor(n){if(!Array.isArray(n)||!n.length)throw TypeError("Empty skeleton");this.count=n.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),n.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:o=[0,0,0,1]},s)=>{if(!Number.isInteger(e)||e<-1||e>=s)throw RangeError("Parents must precede children");if(!Je(t,3))throw TypeError("Invalid translation");this.parents[s]=e,this.bindPose.set(t,7*s),this.bindPose.set(Ut(o),7*s+3)}),this.update(ve(this.bindPose));for(let e=0;e<this.world.length;e+=16)Br(this.inverseBind,this.world,e);this.update(this.bindPose)}update(n){if(n.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:o,palette:s,inverseBind:a}=this;for(let l=0;l<e.length;l++){Dr(o,n,7*l);let c=16*l;e[l]===-1?t.set(o,c):St(t,c,t,e[l]*16,o,0),St(s,c,t,c,a,c)}return ve(s)}},Se=class{constructor(n,e,{loop:t=!0}={}){this.loop=t,this.bind=n.bindPose.slice(),this.duration=0;let o=new Set;this.tracks=e.map(({joint:s,times:a,translations:l,rotations:c})=>{if(!Number.isInteger(s)||s<0||s>=n.count||o.has(s))throw RangeError("Invalid or duplicate joint");if(o.add(s),!a?.length||!l&&!c)throw TypeError("Empty track");let i=a.length,f=l?new Float32Array(i*3):null,d=c?new Float32Array(i*4):null;if(f&&l.length!==i||d&&c.length!==i)throw RangeError("Key count");for(let u=0;u<i;u++){if(!Number.isFinite(a[u])||a[u]<0||u&&a[u]<=a[u-1])throw RangeError("Key times must increase");if(f){if(!Je(l[u],3))throw TypeError("Invalid translation");f.set(l[u],u*3)}d&&d.set(Ut(c[u]),u*4)}return f&&ve(f),this.duration=Math.max(this.duration,a[i-1]),{offset:7*s,times:Float64Array.from(a),p:f,q:d}})}sample(n,e=new Float32Array(this.bind.length)){if(!Number.isFinite(n)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,o=this.loop&&t?(n%t+t)%t:n;e.set(this.bind);for(let{offset:s,times:a,p:l,q:c}of this.tracks){let i=0,f=a.length-1;for(;f-i>1;){let u=i+f>>1;o<a[u]?f=u:i=u}let d=i===f?0:Math.max(0,Math.min(1,(o-a[i])/(a[f]-a[i])));if(l)for(let u=0;u<3;u++)e[s+u]=(1-d)*l[3*i+u]+d*l[3*f+u];c&&Pt(e,s+3,c,4*i,c,4*f,d)}return e}};function Dt(r,n,e,t,o=new Float32Array(r.length)){if(r.length%3||o.length!==r.length||n.length!==r.length/3*4||n.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let s=0,a=0;s<r.length;s+=3,a+=4){let l=r[s],c=r[s+1],i=r[s+2],f=0,d=0,u=0,p=0;for(let m=a;m<a+4;m++){let h=e[m],v=n[m];if(!Number.isFinite(h)||h<0||!Number.isInteger(v)||v<0||v>=t.length/16)throw RangeError("Invalid joint or weight");let x=v*16;f+=h,d+=h*(l*t[x]+c*t[x+4]+i*t[x+8]+t[x+12]),u+=h*(l*t[x+1]+c*t[x+5]+i*t[x+9]+t[x+13]),p+=h*(l*t[x+2]+c*t[x+6]+i*t[x+10]+t[x+14])}if(!(f>0))throw RangeError("Missing influences");o[s]=d/f,o[s+1]=u/f,o[s+2]=p/f}return ve(o)}var Lr=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,Bt=`#version 300 es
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
`,Cr=`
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
`,qr=`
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
}`,Gr=Bt+`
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
}`;function Or({eye:r,target:n,sun:e,fov:t=1,depth:o=4,radius:s=.035,exposure:a=1,sunColor:l=[2.8,2.2,1.65]}){if(![r,n,e,l].every(i=>i?.length===3&&[...i].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(o)||o<1||o>6||!(a>0&&Number.isFinite(a))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let c=Math.hypot(...e);if(c<1e-8||Math.hypot(n[0]-r[0],n[2]-r[2])<1e-8)throw RangeError("Degenerate direction");return{eye:r,target:n,sun:Array.from(e,i=>i/c),sunColor:l,fov:t,depth:o,radius:s,exposure:a}}function Lt(r,n){let e=r.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),o=[];function s(w){let E=e.createProgram();o.push(()=>e.deleteProgram(E));for(let[A,F]of[[e.VERTEX_SHADER,Lr],[e.FRAGMENT_SHADER,w]]){let z=e.createShader(A);if(e.shaderSource(z,F),e.compileShader(z),!e.getShaderParameter(z,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(z));e.attachShader(E,z),e.deleteShader(z)}if(e.linkProgram(E),!e.getProgramParameter(E,e.LINK_STATUS))throw Error(e.getProgramInfoLog(E));let T={};for(let A of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])T[A]=e.getUniformLocation(E,A);return{p:E,...T}}let a=s(Bt+Cr+n+qr),l=s(Gr);function c(){let w=e.createTexture();return o.push(()=>e.deleteTexture(w)),w}let i=c();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,i);let f=831,d=Uint8Array.from({length:64**3},()=>(f=Math.imul(1664525,f)+1013904223>>>0,f>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,d),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let u=Array.from({length:2},()=>{let w=e.createFramebuffer();return o.push(()=>e.deleteFramebuffer(w)),{fb:w,image:c(),guide:c()}}),p=0,m=0,h=0,v="",x=!1;function g(){if(p=r.width,m=r.height,!p||!m)throw RangeError("Empty render target");for(let{fb:w,image:E,guide:T}of u){e.bindFramebuffer(e.FRAMEBUFFER,w);for(let[A,F]of[E,T].entries()){let z=!t&&A===0;e.bindTexture(e.TEXTURE_2D,F),e.texImage2D(e.TEXTURE_2D,0,z?e.RGBA16F:e.RGBA8,p,m,0,e.RGBA,z?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+A,e.TEXTURE_2D,F,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,p,m),h=0}function b(w,E,T){e.bindFramebuffer(e.FRAMEBUFFER,E),e.useProgram(w.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,T),e.uniform1i(w.accum,0),e.uniform1i(w.encoded,t),e.uniform1f(w.samples,h),e.uniform2f(w.size,p,m)}function y(w,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let T=Or(w);(p!==r.width||m!==r.height)&&g();let{eye:A,target:F,sun:z,sunColor:O,depth:D,radius:V,fov:P,exposure:I}=T,N=[...A,...F,...z,...O,D,V,P].join(",");v!==N&&(v=N,h=0);let _=Math.min(512,h+Math.max(E,h?0:1));for(;h<_;)b(a,u[(h+1)%2].fb,u[h%2].image),e.uniform3fv(a.eye,A),e.uniform3fv(a.target,F),e.uniform3fv(a.sun,z),e.uniform3fv(a.sunColor,O),e.uniform1f(a.tanFov,Math.tan(P*.5)),e.uniform1f(a.radius,V),e.uniform1i(a.depth,D),e.uniform1ui(a.frame,h),e.uniform1i(a.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),h++;let S=u[h%2];return b(l,null,S.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,S.guide),e.uniform1i(l.normals,1),e.uniform1f(l.exposure,I),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:h,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!x)for(let w of o)w();x=!0},y}function Ue({eye:r,size:n,altitude:e=0,maxLevel:t=8,budget:o=121,detail:s=1.2,origin:a=[-n/2,-n/2]}){if(!r||r.length!==2||a.length!==2||![...r,...a,n,s,e].every(Number.isFinite)||n<=0||s<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(o)||o<1||o>1e6)throw RangeError("Invalid tile selection");function l(u,p,m){let h=n/2**u,v=a[0]+p*h,x=a[1]+m*h,g=Math.hypot(e,Math.max(0,Math.abs(r[0]-v-h/2)-h/2),Math.max(0,Math.abs(r[1]-x-h/2)-h/2)),b=h/(.05*n/2**t+g+h*.01);return{key:u+"/"+p+"/"+m,level:u,x:p,z:m,left:v,top:x,span:h,error:b,children:null}}let c=l(0,0,0),i=[c],f=[];function d(u){if(u.level>=t||u.error*s<=1)return;let p=f.length;for(;p>0;){let m=p-1>>1;if(f[m].error>=u.error)break;f[p]=f[m],p=m}f[p]=u}for(d(c);f.length&&i.length+4<=o;){let u=f[0],p=f.pop();if(f.length){let m=0;for(;m*2+1<f.length;){let h=m*2+1;if(h+1<f.length&&f[h+1].error>f[h].error&&h++,f[h].error<=p.error)break;f[m]=f[h],m=h}f[m]=p}u.children=[];for(let m=0;m<2;m++)for(let h=0;h<2;h++){let v=l(u.level+1,u.x*2+h,u.z*2+m);i.push(v),u.children.push(v),d(v)}}return{root:c,pages:i}}var de=class{constructor({load:n,release:e=()=>{},capacity:t=144,concurrency:o=3,onError:s=()=>{}}){if(typeof n!="function"||![t,o].every(a=>Number.isSafeInteger(a)&&a>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:n,release:e,capacity:t,concurrency:o,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:n,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(n.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(n.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let o=this.cache.get(t);this.cache.delete(t),this.cache.set(t,o)}this.queue=n.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,o)=>o.level-t.level||t.error-o.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let n=this.queue.pop(),e=n.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(n,t.signal)).then(o=>{if(!this.wanted.has(e)||this.disposed){this.release(o);return}if(this.cache.size>=this.capacity){for(let[s,a]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(a),this.evicted++;break}}this.cache.set(e,o),this.loaded++}).catch(o=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(o,n))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let n=[],e=t=>{t.children&&t.children.every(o=>this.cache.has(o.key))?t.children.forEach(e):this.cache.has(t.key)&&n.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),n}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let n of this.jobs.values())n.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let n of this.cache.values())this.release(n);this.cache.clear(),this.root=null}}};function Xr(r){let n=new Float32Array(r.length*8);return r.forEach(({x:e,y:t,w:o,h:s,color:a=[1,1,1,1]},l)=>{if(!(o>0&&s>0)||a.length!==4||![e,t,o,s,...a].every(Number.isFinite))throw RangeError("Invalid sprite");n.set([e,t,o,s,...a],8*l)}),n}function Vr(r,n,e,t,o,s){let a=0;for(let l=0;l<r.length;l+=8){if(Math.abs(r[l]-e)>o+r[l+2]*.5||Math.abs(r[l+1]-t)>s+r[l+3]*.5)continue;let c=l/2;n[a++]=c,n[a++]=c+1,n[a++]=c+2,n[a++]=c+2,n[a++]=c+1,n[a++]=c+3}return a/6}function Ct(r,n){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=Xr(n),o=e.createProgram();function s(h,v){let x=e.createShader(h);if(e.shaderSource(x,`#version 300 es
`+v),e.compileShader(x),!e.getShaderParameter(x,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(x));e.attachShader(o,x),e.deleteShader(x)}if(s(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getProgramInfoLog(o));let a=e.getUniformLocation(o,"view"),l=e.createVertexArray();e.bindVertexArray(l);let c=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,c);let i=new Float32Array(n.length*4*6),f=n.length<16384?Uint16Array:Uint32Array,d=new f(n.length*6);for(let h=0;h<n.length;h++)for(let v=0;v<4;v++){let x=h*24+v*6;i[x]=t[h*8]+((v&1)-.5)*t[h*8+2],i[x+1]=t[h*8+1]+((v>>1)-.5)*t[h*8+3],i.set(t.subarray(h*8+4,h*8+8),x+2)}e.bufferData(e.ARRAY_BUFFER,i,e.STATIC_DRAW);for(let h=0;h<2;h++)e.enableVertexAttribArray(h),e.vertexAttribPointer(h,h?4:2,e.FLOAT,!1,24,h*8);let u=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,u),e.bufferData(e.ELEMENT_ARRAY_BUFFER,d.byteLength,e.DYNAMIC_DRAW);let p=n.some(h=>h.color&&h.color[3]<1),m=!1;return{draw(h,v,x,g,b=!0){p?(e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1),e.viewport(0,0,r.width,r.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(o),e.bindVertexArray(l),e.uniform4f(a,h,v,1/x,1/g);let y=n.length;return(b||!m)&&(y=Vr(t,d,h,v,b?x:1/0,b?g:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,d,0,y*6),m=y===n.length),y&&e.drawElements(e.TRIANGLES,y*6,f===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(u),e.deleteBuffer(c),e.deleteVertexArray(l),e.deleteProgram(o)}}}var qt=`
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
}`;function Gt(){let r=new Float32Array(38016),n=0;function e(o,s,a,l){if(n+33>r.length){let i=new Float32Array(r.length*2);i.set(r),r=i}if(!Number.isSafeInteger(l)||l<0||l>65535)throw RangeError("Invalid surface ID");let c=n;for(let i of[o,s,a]){if(!i||i.length<9)throw n=c,RangeError("Missing vertex data");for(let f=0;f<9;f++)r[n++]=i[f];r[n++]=i[9]??0,r[n++]=l}for(let i=c;i<n;i++)if(!Number.isFinite(r[i]))throw n=c,RangeError("Invalid vertex")}function t({vertices:o,indices:s},a,l=[.5,.5,.5]){if(o.length%4||s.length%3||l.length!==3)throw RangeError("Invalid mesh layout");let c=n;try{for(let i=0;i<s.length;i+=3){let f=4*s[i],d=4*s[i+1],u=4*s[i+2],p=o[d]-o[f],m=o[d+1]-o[f+1],h=o[d+2]-o[f+2],v=o[u]-o[f],x=o[u+1]-o[f+1],g=o[u+2]-o[f+2],b=m*g-h*x,y=h*v-p*g,w=p*x-m*v,E=Math.hypot(b,y,w);if(E===0)continue;let T=A=>[o[A],o[A+1],o[A+2],b/E,y/E,w/E,...l];e(T(f),T(d),T(u),a)}}catch(i){throw n=c,i}}return{tri:e,mesh:t,finish:()=>r.subarray(0,n)}}function Ot(r,n=40){if(r.length%33||!Number.isFinite(n)||n<=0)throw RangeError("Invalid page boundaries");let e=new Map;for(let a=0;a<r.length;a+=33){let l=r[a+2],c=r[a+13],i=r[a+24],f=Math.min(l,c,i),d=Math.max(l,c,i),u=Math.floor(f/n);if(!Number.isFinite(f+d))throw RangeError("Invalid depth");e.has(u)||e.set(u,{lo:f,hi:d,indices:[]});let p=e.get(u);p.hi=Math.max(p.hi,d),p.lo=Math.min(p.lo,f),p.indices.push(a)}let t=new Float32Array(r.length),o=[],s=0;for(let{lo:a,hi:l,indices:c}of[...e.values()].sort((i,f)=>f.hi-i.hi)){o.push({lo:a,hi:l,first:s/11,count:c.length*3});for(let i of c)t.set(r.subarray(i,i+33),s),s+=33}return{data:t,pages:o}}function jr(r){let n=new Float32Array(65536),e=318753;for(let a=0;a<n.length;a++)e=Math.imul(e,1664525)+1013904223>>>0,n[a]=e/4294967296;let t=(a,l,c)=>{let i=a*c,f=l*c,d=Math.floor(i),u=Math.floor(f),p=i-d,m=f-u,h=c-1,v=d&h,x=d+1&h,g=(u&h)<<8,b=(u+1&h)<<8,y=p*p*(3-2*p),w=m*m*(3-2*m);return(1-w)*(n[v+g]+y*(n[x+g]-n[v+g]))+w*(n[v+b]+y*(n[x+b]-n[v+b]))},o=new Uint8ClampedArray(r*r*4),s=new Float32Array(r*r);for(let a=0,l=0;a<r;a++)for(let c=0;c<r;c++,l++){let i=c/r,f=a/r,d=t(i,f,8),u=t(i+.322,f+.139,16),p=t(i,f,128),m=i+.048*d+.012*u+.0019*p,h=f+.047*u+.009*d,v=t(m,h,8),x=t(m,h,32),g=t(m,h,64),b=t(i,f,256),y=Math.max(0,1-17*Math.abs(v+.21*x+.04*g-.61)),w=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*v+.24*x+.12*g+.07*b,T=y*.42+w*.12;s[l]=E-T*.49+.065*p+.031*b,o[4*l+2]=255*(.58+1.04*(E-.5)-T+.2*(p-.5)),o[4*l+3]=255*(.45*d+.25*u+.16*p+.14*b)}for(let a=0,l=0;a<r;a++)for(let c=0;c<r;c++,l++){let i=r-1;o[l*4]=128+676*(s[a*r+(c+1&i)]-s[a*r+(c-1&i)]),o[l*4+1]=128+676*(s[(a+1&i)*r+c]-s[(a-1&i)*r+c])}return new Uint8Array(o.buffer)}function Xt(r){let n=r.getParameter(r.TEXTURE_BINDING_2D),e=r.createTexture();if(!e)throw Error("Cannot allocate biome texture");try{return r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,512,512,0,r.RGBA,r.UNSIGNED_BYTE,jr(512)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT),r.generateMipmap(r.TEXTURE_2D),e}catch(t){throw r.deleteTexture(e),t}finally{r.bindTexture(r.TEXTURE_2D,n)}}var Vt=`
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
`;var $e={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},Pe=class{constructor(n="balanced"){this.select(n)}select(n){if(!Object.hasOwn($e,n))throw RangeError("Unknown graphics mode");this.mode=n,this.pixels=$e[n].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(n,e=1/0){if(!Number.isFinite(n)||n<=0)return!1;let t=$e[this.mode];if(this.frames++,this.seconds+=n,this.peak=Math.max(this.peak,n),n*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let o=(this.frames-1)/(this.seconds-this.peak);o>this.target*1.08&&this.target<t.hz&&(this.target=Math.min(t.hz,Math.round(o))),this.target>60&&o<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,o),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let s=Math.min(t.max,Math.max(1,e)),a=Math.min(t.min,s);return this.pixels=Math.min(this.pixels,s),o<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(a,Math.floor(this.pixels*Math.max(.5,o/this.target))),this.fast=0):o>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(s,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function jt(r,n=!1){if(!(r instanceof Float32Array)||r.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let e=r.length/11,t=1;for(;t<e*1.3;)t*=2;let o=new Uint32Array(t),s=new Uint32Array(e),a=new Uint32Array(r.buffer,r.byteOffset,r.length),l=n?a:new Uint32Array(a.length),c=0;for(let i=0;i<e;i++){let f=i*11,d=a[f];for(let p=1;p<11;p++)d=Math.imul(d^a[f+p],16777619);d=Math.imul(d^d>>>16,2146121005);let u=(d^d>>>15)&t-1;for(;o[u];){let p=(o[u]-1)*11,m=0;for(;m<11&&a[f+m]===l[p+m];)m++;if(m===11)break;u=u+1&t-1}if(!o[u]){o[u]=c+1;for(let p=0;p<11;p++)l[c*11+p]=a[f+p];c++}s[i]=o[u]-1}return{data:new Float32Array(l.buffer,l.byteOffset,c*11),indices:s}}function Ht(r){return r=r+16384&32767,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,(r|r<<1)&1431655765}function Wt(r){return r>=21&&r<=24||r===28?r:0}function Hr(r){return r===25?.2:r===19?.08:r>=21&&r<=24?.15:r>=7&&r<=9?.1:0}function Wr(r,n,e){return r===28||r===10?n!==7:r>=21?(e&1<<r-21)!==0:(n&1<<r-7)!==0}function Yt(r){if(r.length%33)throw RangeError("Incomplete EDEN triangle");let n=new Map,e=new Int32Array(r.length/33),t=1;for(let c=2;c<r.length;c+=11)if(Math.abs(r[c])>64){t=1/6;break}for(let c=0;c<r.length;c+=33){let i=r[c+10],f=i>=7&&i<=14?Math.min(i,10):0,d=Math.floor((r[c]+r[c+11]+r[c+22])*t/3),u=Math.floor((r[c+2]+r[c+13]+r[c+24])*t/3),p=f?-f:Ht(d)|Ht(u)<<1;e[c/33]=p;let m=n.get(p);m||(m={key:p,special:f,first:0,count:0,cursor:0},n.set(p,m)),m.count+=3}let o=[...n.values()].sort((c,i)=>c.key-i.key),s=new Float32Array(r.length),a=0;for(let c of o)c.first=a,c.cursor=a*11,a+=c.count;for(let c=0;c<r.length;c+=33){let i=n.get(e[c/33]);for(let f=0;f<33;f++)s[i.cursor+f]=r[c+f];i.cursor+=33}let l=[];for(let c of o){let i=c.first+c.count,f=c.special?c.count:96;for(let d=c.first;d<i;){let u=c.special||Wt(s[d*11+10]),p=Math.min(f,i-d);if(!c.special){for(let h=3;h<p;h+=3)if(Wt(s[(d+h)*11+10])!==u){p=h;break}}let m={special:u,first:d,count:p,x0:1/0,y0:1/0,z0:1/0,x1:-1/0,y1:-1/0,z1:-1/0,push:0};for(let h=d*11;h<(d+p)*11;h+=11){let v=s[h],x=s[h+1],g=s[h+2],b=Math.abs(s[h+9]),y=s[h+10],w=.96*b;y===2&&x<2.6&&(m.push=Math.max(m.push,Math.min(.7,b*10)));let E=y===20?Math.hypot(v,x-11):0,T=y===25?.15:0,A=Hr(y),F=y===20?0:v,z=y===20?11:x;m.x0=Math.min(m.x0,F-E-w-T),m.x1=Math.max(m.x1,F+E+w+T),m.y0=Math.min(m.y0,z-E-A),m.y1=Math.max(m.y1,z+E+A),m.z0=Math.min(m.z0,g-T),m.z1=Math.max(m.z1,g+T)}l.push(m),d+=p}}return{data:s,clusters:l}}function Zt(r,n,e,t,o,s,a,l=0,c=576){let i=[],f=[];for(let u=0;u<6;u++){let p=u<4?t[u>>1]:u===4?1:-1,m=u>=4?0:u&1?-1:1,h=u<2?0:3;i.push([p*e[6]+m*e[h],p*e[7]+m*e[h+1],p*e[8]+m*e[h+2],u===5?418:.002])}let d;e:for(let u of r){if(u.special&&Wr(u.special,a,l)){d=void 0;continue}if(u.special!==10){if(o<0&&u.y1<-.002)continue;let p=u.x0-n[0],m=u.x1-n[0],h=u.z0-n[2],v=u.z1-n[2],x=(o<0?-u.y1:u.y0)-n[1],g=(o<0?-Math.max(-.002,u.y0):u.y1)-n[1],b=Math.max(0,p,-m),y=Math.max(0,h,-v);if(s){let w=Math.max(0,x,-g);if(b*b+w*w+y*y>262.01**2)continue}else if(u.push){let w=u.push*Math.max(0,1.451-Math.sqrt(b*b+y*y));p-=w,m+=w,h-=w,v+=w}for(let w=0;w<6;w++){let E=i[w];if(E[0]*(E[0]>0?m:p)+E[1]*(E[1]>0?g:x)+E[2]*(E[2]>0?v:h)+E[3]<0)continue e}}d&&u.first-d.first-d.count<=c?d.count=u.first+u.count-d.first:f.push(d={first:u.first,count:u.count})}return f}var Qe=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,Yr=Qe+`
struct Command { indices:u32, count:atomic<u32>, first:u32, base:i32, instance:u32 }
@group(0) @binding(2) var<storage, read_write> nearIds:array<u32>;
@group(0) @binding(3) var<storage, read_write> farIds:array<u32>;
@group(0) @binding(4) var<storage, read_write> args:array<Command,2>;
@compute @workgroup_size(128)
fn filterScene(@builtin(global_invocation_id) gid:vec3u) {
 let id=gid.x;
 if(id>=u32(f.limits.w)){return;}
 let tr=objects[id].tr;
 let offset=tr.xyz-f.eye.xyz;
 let local=vec3f(dot(f.right.xyz,offset),dot(f.up.xyz,offset),dot(f.forward.xyz,offset));
 let lens=vec2f(f.right.w,f.up.w);
 let r=f.opts.y*tr.w+.0001;
 if(f.opts.x>0. && (local.z+r<f.limits.x || local.z-r>f.limits.y || any(abs(local.xy)>local.z*lens+r*sqrt(1.+lens*lens)))) {return;}
 if(r*f.forward.w < f.opts.z*f.up.w*max(local.z-r,0.)){
   farIds[atomicAdd(&args[1].count,1u)]=id;
 }else{
   nearIds[atomicAdd(&args[0].count,1u)]=id;
 }
}`,Zr=Qe+`
@group(0) @binding(2) var<storage,read> ids:array<u32>;
struct Surface { @builtin(position) clip:vec4f, @location(0) pos:vec3f, @location(1) color:vec4f }
@vertex fn vertex(@location(0) point:vec4f,@builtin(instance_index) index:u32)->Surface {
 let item=objects[ids[index]];
 let p=point.xyz*item.tr.w;
 let q=item.q;
 let rel=p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+item.tr.xyz-f.eye.xyz;
 let z=dot(f.forward.xyz,rel);
 let clip=vec4f(dot(f.right.xyz,rel)/f.right.w,dot(f.up.xyz,rel)/f.up.w,(z-f.limits.x)*f.limits.y/(f.limits.y-f.limits.x),z);
 return Surface(clip,rel,item.color);
}
@fragment fn fragment(s:Surface)->@location(0) vec4f {
 let v=normalize(-s.pos);
 let n0=normalize(cross(dpdx(s.pos),dpdy(s.pos)));
 let n=select(n0,-n0,dot(n0,v)<0.);
 let sun=normalize(vec3f(.46,.285,.86));
 let key=max(dot(n,sun),0.);
 let edge=pow(1.-saturate(dot(n,v)),3.);
 let glow=pow(saturate(dot(reflect(-sun,n),v)),8.);
 let fill=vec3f(.023,.047,.12)*(.8+.5*n.y);
 let tint=s.color.rgb*s.color.a;
 let c=(tint*(fill+key*vec3f(2.2,1.4,.73)) + vec3f(.35,.5,.79)*(.14*edge+.55*glow))*f.limits.z;
 return vec4f(sqrt(max(vec3f(0.),c)/(1.+c)),1.);
}`,Kr=Qe+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function Kt(r){let n=r?.vertices,e=r?.indices;if(!(n instanceof Float32Array)||!n.length||n.length%4||!(e instanceof Uint32Array)||!e.length||e.length%3||!e.every(o=>o<n.length/4)||!n.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let t=0;for(let o=0;o<n.length;o+=4)t=Math.max(t,Math.hypot(n[o],n[o+1],n[o+2]));return t}async function Jt(r,n,{coarse:e=n.mesh,background:t}={}){let{mesh:o,count:s,data:a}=n,l=Math.max(Kt(o),Kt(e));if(!Number.isInteger(s)||s<1||s>1048576||!(a instanceof Float32Array)||a.length<s*12||!a.subarray(0,s*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let d=0;d<s*12;d+=12)if(a[d+3]<=0||Math.abs(Math.hypot(...a.subarray(d+4,d+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let c=await globalThis.navigator?.gpu?.requestAdapter();if(!c)throw Error("WebGPU unavailable");let i=await c.requestDevice(),f=i.queue;try{let m=function(I,N,_){let S=i.createBuffer({size:I,usage:N|(_?p.COPY_DST:0)});return _&&f.writeBuffer(S,0,_),S},A=function(I,N){return i.createBindGroup({layout:I.getBindGroupLayout(0),entries:N.map((_,S)=>({binding:S,resource:{buffer:_}}))})},P=function({lodPixels:I=6,...N}){if(V)throw Error("Renderer unavailable");let{width:_,height:S}=r;if(!Number.isFinite(I)||I<0||Math.max(_,S)>i.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let M=Ze(N,_,S,s);if(M.set([l*1.001,I,_],21),!M.every(Number.isFinite)||M[7]<=0||M[11]<=0||M[17]<=M[16])throw RangeError("Invalid projection");f.writeBuffer(h,0,M),(D?.width!==_||D?.height!==S)&&(D?.destroy(),D=i.createTexture({size:[_,S],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let B=i.createCommandEncoder();B.clearBuffer(g,4,4),B.clearBuffer(g,24,4);let C=B.beginComputePass();C.setPipeline(y),C.setBindGroup(0,F),C.dispatchWorkgroups(Math.ceil(M[19]/128)),C.end();let G=B.beginRenderPass({colorAttachments:[{view:d.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:D.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});G.setPipeline(E);for(let[q,H]of O.entries())G.setBindGroup(0,H.group),G.setVertexBuffer(0,H.vertices),G.setIndexBuffer(H.indices,"uint32"),G.drawIndexedIndirect(g,q*20);T&&(G.setPipeline(T),G.setBindGroup(0,z),G.draw(3)),G.end(),f.submit([B.finish()])},d=r.getContext("webgpu"),u=navigator.gpu.getPreferredCanvasFormat(),p=GPUBufferUsage;d.configure({device:i,format:u,alphaMode:"opaque"});let h=m(96,p.UNIFORM|p.COPY_DST),v=m(s*48,p.STORAGE,a.subarray(0,s*12)),x=[0,1].map(()=>m(s*4,p.STORAGE)),g=m(40,p.STORAGE|p.INDIRECT|p.COPY_SRC,new Uint32Array([o.indices.length,0,0,0,0,e.indices.length,0,0,0,0])),b=I=>i.createShaderModule({code:I}),y=await i.createComputePipelineAsync({layout:"auto",compute:{module:b(Yr)}}),w=(I,N=!1)=>{let _=b(I);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:_,buffers:N?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:_,targets:[{format:u}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!N,depthCompare:N?"less-equal":"less"}})},E=await w(Zr),T=t?await w(Kr+t,!0):null,F=A(y,[h,v,...x,g]),z=T&&A(T,[h]),O=[o,e].map((I,N)=>({vertices:m(I.vertices.byteLength,p.VERTEX,I.vertices),indices:m(I.indices.byteLength,p.INDEX,I.indices),group:A(E,[h,v,x[N]])})),D,V=!1;return i.lost.then(()=>V=!0),P.inspect=async()=>{if(V)throw Error("Renderer unavailable");let I=m(40,p.MAP_READ|p.COPY_DST);try{let N=i.createCommandEncoder();N.copyBufferToBuffer(g,0,I,0,40),f.submit([N.finish()]),await I.mapAsync(GPUMapMode.READ);let _=new Uint32Array(I.getMappedRange());return{fine:_[1],coarse:_[6],submitted:_[1]+_[6],triangles:(_[1]*_[0]+_[6]*_[5])/3}}finally{I.destroy()}},P.dispose=()=>{V||(V=!0,d.unconfigure(),i.destroy())},P.lost=i.lost,P}catch(d){throw i.destroy(),d}}function $t({height:r,fovY:n,pixels:e=6,segments:t=32,...o}){if(![r,n,e,t].every(l=>Number.isFinite(l)&&l>0)||n>=Math.PI||!Number.isSafeInteger(t))throw RangeError("Invalid projection or tile resolution");let s=r/(2*Math.tan(n/2)),a=Ue({...o,detail:s/(t*e)});for(let l of a.pages)l.pixelError=l.error*s/t;return a}var ke=class extends de{constructor({gl:n,side:e,capacity:t=144,concurrency:o=3,load:s,upload:a,release:l=()=>{},onError:c}){let i=t+o;if(![e,t,o].every(m=>Number.isSafeInteger(m)&&m>0)||![s,a,l].every(m=>typeof m=="function")||i>n.getParameter(n.MAX_ARRAY_TEXTURE_LAYERS)||e>n.getParameter(n.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let f=n.TEXTURE_2D_ARRAY,d=n.createTexture();if(!d)throw Error("Surface texture unavailable");let u=Array.from({length:i},(m,h)=>i-1-h);function p(m){let h=n.getParameter(n.TEXTURE_BINDING_2D_ARRAY);n.bindTexture(f,d);try{m()}finally{n.bindTexture(f,h)}}p(()=>{n.texStorage3D(f,1,n.RGBA8,e,e,i);for(let m of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(f,m,n.LINEAR);for(let m of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(f,m,n.CLAMP_TO_EDGE)}),super({capacity:t,concurrency:o,onError:c,async load(m,h){let v=await s(m,h);if(h.aborted)throw Error("Surface disposed");if(!(v.pixels instanceof Uint8Array)||v.pixels.length!==e*e*4)throw RangeError("Expected one RGBA8 page");let x=u.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return p(()=>n.texSubImage3D(f,0,0,0,x,e,e,1,n.RGBA,n.UNSIGNED_BYTE,v.pixels)),{mesh:a(m,v),layer:x,uv:[m.left,m.top,1/m.span,x]}}catch(g){throw u.push(x),g}},release({mesh:m,layer:h}){u.push(h),l(m)}}),this.texture=d,this.gl=n,this.textureBytes=i*e*e*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var et={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function Qt(r,n,e){if(!r||Object.getPrototypeOf(r)!==Object.prototype)throw TypeError(e+" must be an object");for(let t of Object.keys(r))if(!n.includes(t))throw TypeError(e+"."+t+" is unknown")}function er(r,n){if(typeof r!="string"||!r.trim()||r.length>48||/[\x00-\x1f]/.test(r))throw TypeError(n+" must contain 1\u201348 printable characters")}function tt(r){if(Qt(r,["version","title","levels"],"game"),r.version!==1)throw TypeError("version must be 1");if(er(r.title,"title"),!Array.isArray(r.levels)||!r.levels.length||r.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[n,e]of r.levels.entries()){let t="levels["+n+"]";if(Qt(e,["name","color","map"],t),er(e.name,t+".name"),typeof e.color!="string"||!/^#[0-9a-f]{6}$/i.test(e.color))throw TypeError(t+".color needs #RRGGBB");let o=e.map;if(!Array.isArray(o)||o.length<3||o.length>12)throw RangeError(t+".map needs 3\u201312 rows");for(let[a,l]of o.entries())if(typeof l!="string"||l.length!==o[0].length||!/^[.#@*OX~E]{3,12}$/.test(l))throw TypeError(t+".map["+a+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let s=a=>o.join("").split(a).length-1;if(s("@")!==1||s("E")!==1)throw RangeError(t+" needs exactly one @ and one E");if(s("O")!==s("X")||s("O")>5)throw RangeError(t+" needs matching O and X counts, up to 5 pairs");if(s("*")>12)throw RangeError(t+" has more than 12 stars")}return r}function tr(r,n){let e=tt(r).levels[n];if(!Number.isInteger(n)||n<0||!e)throw RangeError("Invalid level number");let t=e.map.join(""),o=e.map[0].length,s=i=>Array.from({length:t.length},(f,d)=>d).filter(f=>t[f]===i),a={player:t.indexOf("@"),cubes:s("O"),stars:s("*")};function l(i){return i.stars.length===0&&i.cubes.every(f=>t[f]==="X")}function c(i,f){if(!Object.hasOwn(et,f))throw TypeError("Use U, D, L or R");if(t[i.player]==="E")return i;let[d,u]=et[f],p=g=>g+d+u*o,m=g=>g%o+d<0||g%o+d>=o||!t[p(g)]||t[p(g)]==="#",{player:h,stars:v,cubes:x}=i;do{let g=p(h);if(m(h)||t[g]==="E"&&!l({stars:v,cubes:x}))break;if(x.includes(g)){let b=p(g);if(m(g)||t[b]==="E"||x.includes(b))break;x=x.map(y=>y===g?b:y).sort((y,w)=>y-w)}h=g,v.includes(h)&&(v=v.filter(b=>b!==h))}while(t[h]==="~");return h===i.player?i:{player:h,stars:v,cubes:x}}return{initial:a,open:l,step:c,won:i=>t[i.player]==="E"}}function rr(r,n,e){if(!Number.isInteger(e)||e<1||e>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let t=a=>a.player+"|"+a.cubes.join(",")+"|"+a.stars.join(","),o=new Set([t(n)]),s=[{s:n,moves:""}];for(let a=0;a<s.length;a++){let{s:l,moves:c}=s[a];if(r.won(l))return{status:"solved",moves:c,visited:o.size};for(let i of Object.keys(et)){let f=r.step(l,i);if(l===f)continue;let d=t(f);if(!o.has(d)){if(o.size>=e)return{status:"budget",visited:o.size};o.add(d),s.push({s:f,moves:c+i})}}}return{status:"impossible",visited:o.size}}function nr(r,n=0,e=5e4){let t=tr(r,n);return rr(t,t.initial,e)}function or(r,n=0){let e=tr(r,n),t=[e.initial];function o(){let s=t.at(-1);return{player:s.player,cubes:[...s.cubes],stars:[...s.stars],moves:t.length-1,won:e.won(s),open:e.open(s)}}return{state:o,move(s){let a=t.at(-1),l=e.step(a,s);return a!==l&&t.push(l),o()},undo(){return t.length>1&&t.pop(),o()},reset(){return t.length=1,o()},hint(s=1e4){return rr(e,t.at(-1),s)}}}var ie=(r,n,e)=>Math.max(n,Math.min(e,r));function xe(r,n,e){if(!Array.isArray(r)||r.length!==n)throw new TypeError(e+" must have length "+n);for(let t of r)if(!Number.isFinite(t))throw new TypeError(e+" must be finite")}function ir(r,n,e){if(xe(r,2,"position"),xe(n,2,"delta"),!Number.isFinite(e)||e<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...n)))throw new RangeError("delta length overflow")}function ar(r){let{x:n,z:e,w:t,d:o}=r??{};xe([n,e,t,o],4,"box.x,z,w,d");let s=[n-t/2,e-o/2,n+t/2,e+o/2];if(xe(s,4,"box edges"),s[0]>=s[2]||s[1]>=s[3])throw new RangeError("box.w and box.d must be positive");return s}function rt(r,n,e,[t,o,s,a]){let l=r-ie(r,t,s),c=n-ie(n,o,a),i=Math.hypot(l,c);if(i)return[i-e,l/i,c/i];let f=Math.min(r-t,s-r,n-o,a-n);return f===r-t?[-f-e,-1,0]:f===s-r?[-f-e,1,0]:[-f-e,0,f===n-o?-1:1]}function sr(r,n,e,t,o,s){let[a,l,c,i]=s;if(Math.max(r,r+e)<a-o||Math.min(r,r+e)>c+o||Math.max(n,n+t)<l-o||Math.min(n,n+t)>i+o)return null;let f=Math.hypot(e,t),[d,u,p]=rt(r,n,o,s);if(d<=0)return d<-1e-11||e*u+t*p<-Number.EPSILON*8*f?{t:0,normal:[u,p]}:null;if(!f)return null;if(e){let v=((e>0?a-o:c+o)-r)/e,x=n+v*t;if(v>=0&&v<=1&&x>=l&&x<=i)return{t:v,normal:[e>0?-1:1,0]}}if(t){let v=((t>0?l-o:i+o)-n)/t,x=r+v*e;if(v>=0&&v<=1&&x>=a&&x<=c)return{t:v,normal:[0,t>0?-1:1]}}let m=e/f,h=t/f;for(let v of[-1,1])for(let x of[-1,1]){let g=(v<0?a:c)-r,b=(x<0?l:i)-n,y=m*b-h*g;if(Math.abs(y)>=o)continue;let w=Math.sqrt((o-Math.abs(y))*(o+Math.abs(y))),E=(m*g+h*b-w)/f;if(E<-1e-11/f||E>1)continue;let T=h*y-m*w,A=-m*y-h*w;if(T*v>=0&&A*x>=0)return{t:Math.max(0,E),normal:[T/o,A/o]}}return null}function cr(r,n,e,t){return ir(r,n,e),sr(...r,...n,e,ar(t))}function Jr(r,n,e,t,[o,s,a,l]){r=ie(r,o,a),n=ie(n,s,l);for(let c=0;c<16;c++){let i=!1;for(let f of t){let[d,u,p]=rt(r,n,e,f);if(d>=-1e-11)continue;let[m,h,v,x]=f,g=Math.sqrt(e*e-(n-ie(n,h,x))**2),b=Math.sqrt(e*e-(r-ie(r,m,v))**2),y=1/0,w=1/0,E;for(let[T,A]of[[r-d*u,n-d*p],[m-g,n],[v+g,n],[r,h-b],[r,x+b]]){if(T<o||T>a||A<s||A>l)continue;let F=Math.hypot(T-r,A-n),z=0;for(let O of t)rt(T,A,e,O)[0]<-1e-11&&z++;(z<y||z===y&&F<w)&&(y=z,w=F,E=[T,A])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[r,n]=E,i=!0}if(!i)return[r,n]}throw new RangeError("could not resolve initial wall overlap")}function De(r,n,e,t,o=[-12,-9,12,9]){if(ir(r,n,e),xe(o,4,"bounds"),!Array.isArray(t))throw new TypeError("boxes must be an array");let s=Array.from(t,ar),a=o[0]+e,l=o[1]+e,c=o[2]-e,i=o[3]-e;if(a>c||l>i)throw new RangeError("circle cannot fit in bounds");let[f,d]=Jr(...r,e,s,[a,l,c,i]),[u,p]=n;for(let m=0;m<12&&(u||p);m++){let h=1,v=0,x=0;if(u){let b=((u>0?c:a)-f)/u;b<h&&(h=b,v=u>0?-1:1)}if(p){let b=((p>0?i:l)-d)/p;b<h&&(h=b,v=0,x=p>0?-1:1)}for(let b of s){let y=sr(f,d,u,p,e,b);y&&y.t<h&&(h=y.t,[v,x]=y.normal)}if(f=ie(f+h*u,a,c),d=ie(d+h*p,l,i),h===1)break;let g=(p*v-u*x)*(1-h);u=-x*g,p=v*g}return[f,d]}var lr={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var ce=.34,se=60,fr=8*1024**2;function L(r,n,e){if(!r)throw Object.assign(new TypeError(n+": "+e),{path:n})}function nt(r,n,e){L(r&&typeof r=="object"&&!Array.isArray(r),n,"expected object");for(let t of e)L(Object.hasOwn(r,t),n+"."+t,"missing field");for(let t of Object.keys(r))L(e.includes(t),n+"."+t,"unknown field")}function Q(r,n,e,t){return L(Number.isFinite(r)&&r>=e&&r<=t,n,"expected number from "+e+" to "+t),r}function Qr(r){if(r===null)return null;L(typeof r=="string"&&r.length<=4*Math.ceil(fr/3)&&r.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(r),"model","expected base64 GLB up to 8 MiB");let n;try{let e=atob(r);if(e.length>fr||btoa(e)!==r)throw Error();let t=new Uint8Array(e.length);for(let c=0;c<e.length;c++)t[c]=e.charCodeAt(c);let o=new DataView(t.buffer),s=c=>o.getUint32(c,!0),a=20+s(12);if(s(0)!==1179937895||s(4)!==2||s(8)!==t.length||s(16)!==1313821514||a%4||s(a+4)!==5130562||s(a)%4||a+8+s(a)!==t.length)throw Error();n=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(t.subarray(20,a)));let l=n.buffers[0].byteLength;if(!Number.isSafeInteger(l)||l<=0||Math.ceil(l/4)*4!==s(a))throw Error()}catch{L(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return L(n.asset?.version==="2.0"&&Array.isArray(n.buffers)&&n.buffers.length===1&&n.buffers[0].uri===void 0&&!n.extensionsRequired?.length&&Array.isArray(n.meshes)&&n.meshes.length&&Array.isArray(n.images??[])&&(n.images??[]).every(e=>e?.uri===void 0&&Number.isInteger(e?.bufferView)&&n.bufferViews?.[e.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),r}function ot(r,n,e){Q(r.x,e+".x",-12+ce,12-ce),Q(r.z,e+".z",-9+ce,9-ce);for(let t of n)L(Math.hypot(Math.max(0,Math.abs(r.x-t.x)-t.w/2),Math.max(0,Math.abs(r.z-t.z)-t.d/2))>=ce-1e-12,e,"too close to wall "+t.id)}function Be(r){nt(r,"$",["format","title","objects","model"]);let{format:n,title:e,objects:t,model:o}=r;L(n==="ag-play-1","format","expected ag-play-1"),L(typeof e=="string"&&e.length<=80&&e.trim()&&!/[\x00-\x1f\x7f]/.test(e),"title","expected 1\u201380 printable characters"),L(Array.isArray(t)&&t.length<=128,"objects","expected array of up to 128 objects");let s=new Set,a=Array.from(t,(c,i)=>{let f="objects["+i+"]",d=c?.kind;L(["spawn","exit","wall","light","sentry"].includes(d),f+".kind","invalid object kind");let u=["id","kind","x","z"];return d==="wall"&&u.push("w","d"),d==="sentry"&&u.push("axis","range","speed"),nt(c,f,u),L(typeof c.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(c.id)&&!s.has(c.id),f+".id","invalid or duplicate ID"),s.add(c.id),Q(c.x,f+".x",-12,12),Q(c.z,f+".z",-9,9),d==="wall"&&(Q(c.w,f+".w",.2,24),Q(c.d,f+".d",.2,18),L(Math.abs(c.x)+c.w/2<=12&&Math.abs(c.z)+c.d/2<=9,f,"wall extends outside arena")),d==="sentry"&&(ot(c,[],f),L(["x","z"].includes(c.axis),f+".axis","expected x or z"),Q(c.range,f+".range",0,12),Q(c.speed,f+".speed",.1,6),L(Math.abs(c[c.axis])+c.range+ce<=(c.axis==="x"?12:9),f+".range","patrol leaves arena")),Object.fromEntries(u.map(p=>[p,c[p]]))}),l=a.filter(c=>c.kind==="wall");a.forEach((c,i)=>{c.kind!=="wall"&&c.kind!=="sentry"&&ot(c,l,"objects["+i+"]")});for(let c of["spawn","exit","light"]){let i=a.filter(f=>f.kind===c).length;L(c==="light"?i>=1&&i<=24:i===1,"objects",c==="light"?"expected 1\u201324 lights":"expected one "+c)}return{format:n,title:e,objects:a,model:Qr(o)}}function ur(){return Be(lr)}function hr(r){let{objects:n}=Be(r),e=g=>n.filter(b=>b.kind===g),[t]=e("spawn"),[o]=e("exit"),s=e("wall"),a=e("light"),l=e("sentry"),c=JSON.stringify(n),i;function f(){return i={x:t.x,z:t.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},u()}function d(g=i.tick){return l.map(({id:b,x:y,z:w,axis:E,range:T,speed:A})=>{let F={id:b,x:y,z:w};return F[E]+=Math.sin(g/se*A)*T,F})}function u(){let{held:g,...b}=i;return{...b,lights:[...i.lights],sentries:d(),dash:i.dash/se,cooldown:i.cooldown/se,grace:i.grace/se}}function p(g,b){return Math.hypot(g.x-i.x,g.z-i.z)<=b}function m(g,b){let y=d(i.tick-1);return d().some((w,E)=>{let T=g-y[E].x,A=b-y[E].z,F=i.x-w.x-T,z=i.z-w.z-A,O=F*F+z*z,D=O?Math.max(0,Math.min(1,-(T*F+A*z)/O)):0;return Math.hypot(T+D*F,A+D*z)<=.75})}function h({x:g=0,z:b=0,dash:y=!1}={}){if(i.won)return u();Q(g,"input.x",-1,1),Q(b,"input.z",-1,1),L(typeof y=="boolean","input.dash","expected boolean"),i.tick++,i.cooldown&&i.cooldown--,!i.dash&&(g||b)&&(i.yaw=Math.atan2(g,b)),y&&!i.held&&!i.cooldown&&(i.dash=12,i.cooldown=60),i.held=y;let w=5/se/Math.max(1,Math.hypot(g,b)),E=i.dash?[Math.sin(i.yaw)*15/se,Math.cos(i.yaw)*15/se]:[g*w,b*w],T=i.x,A=i.z;if([i.x,i.z]=De([i.x,i.z],E,ce,s),!i.dash&&!i.grace&&m(T,A)){let F=a.find(z=>z.id===i.lights.at(-1))??t;i.x=F.x,i.z=F.z,i.deaths++,i.grace=90,i.cooldown=0}else{i.dash&&i.dash--,i.grace&&i.grace--;for(let F of a)!i.lights.includes(F.id)&&p(F,.8)&&i.lights.push(F.id);i.won=i.lights.length===a.length&&p(o,1)}return u()}function v(){return{format:"ag-play-save-1",layout:c,...i,lights:[...i.lights]}}function x(g){nt(g,"snapshot",Object.keys(v())),L(g.format==="ag-play-save-1"&&g.layout===c,"snapshot.layout","different save format or level"),ot(g,s,"snapshot"),Q(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[y,w]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))Q(g[y],"snapshot."+y,0,w),L(Number.isSafeInteger(g[y]),"snapshot."+y,"expected integer");L(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),L(typeof g.held=="boolean","snapshot.held","expected boolean");let b=g.lights;if(L(Array.isArray(b)&&b.length<=a.length&&new Set(b).size===b.length&&Array.from(b).every(y=>a.some(w=>w.id===y)),"snapshot.lights","expected unique light IDs"),L(typeof g.won=="boolean"&&(!g.won||b.length===a.length&&Math.hypot(o.x-g.x,o.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&L(g.x===t.x&&g.z===t.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!b.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),L(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let y=60-g.cooldown;L(y<g.tick&&(y>0||g.held)&&(g.grace===0||y<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return i=Object.fromEntries(Object.keys(i).map(y=>[y,g[y]])),i.lights=[...b],u()}return f(),{step:h,state:u,reset:f,snapshot:v,restore:x}}function en(r,n=[]){return yt(r,n,We)}return xr(tn);})();
