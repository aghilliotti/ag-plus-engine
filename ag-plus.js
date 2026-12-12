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
var AGPlus=(()=>{var He=Object.defineProperty;var hr=Object.getOwnPropertyDescriptor;var pr=Object.getOwnPropertyNames;var mr=Object.prototype.hasOwnProperty;var mt=(r,n)=>{for(var e in n)He(r,e,{get:n[e],enumerable:!0})},gr=(r,n,e,t)=>{if(n&&typeof n=="object"||typeof n=="function")for(let o of pr(n))!mr.call(r,o)&&o!==e&&He(r,o,{get:()=>n[o],enumerable:!(t=hr(n,o))||t.enumerable});return r};var vr=r=>gr(He({},"__esModule",{value:!0}),r);var $r={};mt($r,{AnimationClip:()=>Se,Clock:()=>Ie,Cluster:()=>ue,FrameBudget:()=>Pe,Instances:()=>Me,Resolution:()=>ze,Simulation:()=>_e,Skeleton:()=>Ne,TileStream:()=>he,VirtualSurface:()=>ke,basis:()=>re,biomeGLSL:()=>Vt,biomeTexture:()=>Xt,blendPoses:()=>kt,clusterScene:()=>Wt,createAdventure:()=>ur,createBlueprint:()=>nr,createIndirectRenderer:()=>Kt,createMeshRenderer:()=>zt,createOrbitalRenderer:()=>It,createPathTracer:()=>Lt,createRenderer:()=>Jr,decodeGLB:()=>Ke,depthPages:()=>Gt,exampleAdventure:()=>fr,indexMesh:()=>jt,moveCircle:()=>De,radianceGLSL:()=>qt,random:()=>Re,raycast:()=>Mt,screenRay:()=>At,selectScreenTiles:()=>Jt,selectTiles:()=>Ue,skinPositions:()=>Dt,solveBlueprint:()=>rr,spring:()=>Tt,spriteBatch:()=>Ct,stats:()=>Ft,streamGLB:()=>Nt,surfaceBuffer:()=>Ot,sweepCircleBox:()=>sr,sweepSphere:()=>Rt,validateAdventure:()=>Be,validateBlueprint:()=>tt,visibleRanges:()=>Yt});var ue=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(n,e,t,o=0){let s=[n,e,t];for(let a=0;a<3;a++)this.lo[a]=Math.min(this.lo[a],s[a]),this.hi[a]=Math.max(this.hi[a],s[a]);return this.v.push(n,e,t,o),this.v.length/4-1}quad(n,e,t,o){this.i.push(n,e,t,n,t,o)}finish(){let n=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:n,extent:n.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...n.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function re(r,n){let e=Math.sin(r),t=Math.cos(r),o=Math.sin(n),s=Math.cos(n);return[t,0,-e,-e*o,s,-t*o,e*s,o,t*s]}function Re(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function Ae(r,n,e){let t=r.slice(6),o=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let s of[-1,1])o.push([...t.map((a,c)=>a*n+s*r[c]),0],[...t.map((a,c)=>a*e+s*r[c+3]),0]);return o}function de(r,n,e,t){let o=r.center,s=r.extent,a=o[0]-n[0],c=t*o[1]-n[1],f=o[2]-n[2];for(let i of e)if(i[0]*a+i[1]*c+i[2]*f+i[3]+Math.abs(i[0])*s[0]+Math.abs(i[1])*s[1]+Math.abs(i[2])*s[2]<-1e-4)return!1;return!0}function gt(r,n){if(r.length!==n)return!1;for(let e=0;e<n;e++)if(!Number.isFinite(r[e])||!Number.isFinite(Math.fround(r[e])))return!1;return!0}var Me=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(n=64){if(!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,o=this.data,s=(c,f,i,l,h,d,u)=>{let m=o[h+l]+o[h+3]*(c*e[0]+f*e[1]+i*e[2]),p=o[h+3]*(Math.abs(c)*t[0]+Math.abs(f)*t[1]+Math.abs(i)*t[2])+.001;d[l]=Math.min(d[l],m-p),u[l]=Math.max(u[l],m+p)},a=[];for(let c=0;c<this.count;c+=n){let f=Math.min(this.count,c+n),i=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let h=12*c;h<12*f;h+=12){let d=o[h+4],u=o[h+5],m=o[h+6],p=o[h+7];s(1-2*(u*u+m*m),2*(d*u-p*m),2*(d*m+p*u),0,h,i,l),s(2*(d*u+p*m),1-2*(d*d+m*m),2*(u*m-p*d),1,h,i,l),s(2*(d*m-p*u),2*(u*m+p*d),1-2*(d*d+u*u),2,h,i,l)}a.push({start:c,count:f-c,center:i.map((h,d)=>(h+l[d])*.5),extent:i.map((h,d)=>(l[d]-h)*.5)})}return this.pages=a,this}constructor(n,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=n,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(n,e=1,t=[0,0,0,1],o=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let a=Math.hypot(...t);if(!gt(n,3)||!gt(o,4)||t.length!==4||!(a>0)||!Number.isFinite(a)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(n,s),this.data[s+3]=e;for(let c=0;c<4;c++)this.data[s+4+c]=t[c]/a;return this.data.set(o,s+8),this.count++,this}};function vt(r,n){let e=r.createVertexArray();r.bindVertexArray(e);function t(i,l,h){let d=r.createBuffer();return r.bindBuffer(i,d),r.bufferData(i,l,h),d}let o=t(r.ARRAY_BUFFER,n.mesh.vertices,r.STATIC_DRAW),s=t(r.ELEMENT_ARRAY_BUFFER,n.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let a=t(r.ARRAY_BUFFER,n.data.byteLength,r.DYNAMIC_DRAW);for(let i=1;i<=3;i++)r.enableVertexAttribArray(i),r.vertexAttribDivisor(i,1);r.bindVertexArray(null);let c=null,f=-1;return{upload(i=!0){return i&&n.pages&&n.pages===c?0:(r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferSubData(r.ARRAY_BUFFER,0,n.data,0,n.count*12),c=n.pages,n.count*48)},draw(i,l,h,d){r.bindVertexArray(e),r.bindBuffer(r.ARRAY_BUFFER,a);function u(v,x){if(f!==v){for(let g=1;g<=3;g++)r.vertexAttribPointer(g,4,r.FLOAT,!1,48,v*48+(g-1)*16);f=v}r.drawElementsInstanced(r.TRIANGLES,n.mesh.indices.length,r.UNSIGNED_INT,0,x),d.calls++,d.submitted+=x,d.triangles+=x*n.mesh.indices.length/3}if(!n.pages||!l){u(0,n.count);return}let m=0,p=0;for(let v of n.pages)de(v,i,l,h)?(p||(m=v.start),p+=v.count):p&&(u(m,p),p=0);p&&u(m,p)},dispose(){r.deleteVertexArray(e);for(let i of[o,s,a])r.deleteBuffer(i)}}}var xt=`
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
}`;function yt(r,n,e){let t=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let o=[],s=!1;function a(U,J){let j=t.createProgram();for(let[Y,te]of[[t.VERTEX_SHADER,U],[t.FRAGMENT_SHADER,J]]){let K=t.createShader(Y);if(t.shaderSource(K,e.header+te),t.compileShader(K),!t.getShaderParameter(K,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(K));t.attachShader(j,K),t.deleteShader(K)}if(t.linkProgram(j),!t.getProgramParameter(j,t.LINK_STATUS))throw Error(t.getProgramInfoLog(j));let ne={};for(let Y of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])ne[Y]=t.getUniformLocation(j,Y);return{p:j,...ne}}let c=e.particleVertex&&a(e.particleVertex,e.particleFragment),f=new Float32Array(16),i=new Float32Array(12),l=new Float32Array(24),h=new Float32Array(24),d=new Float32Array(24),u=a(e.screen,e.sky),m=a(e.mesh,e.rock),p=a(e.waterVertex,e.sea),v=a(e.screen,e.composite),x=Re(34),g=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,g),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function b(U=!0,J=!1){let j=t.createTexture(),ne=t.createFramebuffer(),Y=J?t.createTexture():U?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,j),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let te of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,te,t.CLAMP_TO_EDGE);return{t:j,fb:ne,depth:Y,dispose(){t.deleteTexture(j),t.deleteFramebuffer(ne),J?t.deleteTexture(Y):U&&t.deleteRenderbuffer(Y)},size(te,K){if(t.bindTexture(t.TEXTURE_2D,j),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,te,K,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,ne),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,j,0),J){t.bindTexture(t.TEXTURE_2D,Y),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,te,K,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Ce of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Ce,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,Y,0)}else U&&(t.bindRenderbuffer(t.RENDERBUFFER,Y),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,te,K),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,Y));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=b(),w=b(!0,!!c),E,R,A=t.createVertexArray();t.bindVertexArray(A);let F=0,z=0,G=n.map(U=>{let J={center:U.center,extent:U.extent,radius:U.radius,count:U.indices.length,start:F*4};return F+=U.indices.length,z+=U.vertices.length,J}),D=new Float32Array(z),V=new Uint32Array(F),P=0,I=0;for(let U of n){D.set(U.vertices,P);for(let J of U.indices)V[I++]=J+P/4;P+=U.vertices.length}function N(U,J){let j=t.createBuffer();o.push(j),t.bindBuffer(U,j),t.bufferData(U,J,t.STATIC_DRAW)}N(t.ARRAY_BUFFER,D),N(t.ELEMENT_ARRAY_BUFFER,V),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let _=t.getExtension("WEBGL_multi_draw"),S=new Int32Array(G.length),M=new Int32Array(G.length),B=null,C=null,O=0,q=0,H=!1,oe=new Map,Le;function be({eye:U,yaw:J,pitch:j,fov:ne,time:Y,night:te,cull:K=!0,cache:Ce=!0,effects:it=!1,impacts:at=[],instances:qe=[],instancePaging:st=!0,lights:ae=[]}){if(s)throw Error("Renderer disposed");let Z=r.width,X=r.height,ye=re(J,j),le=Math.tan(ne*.5),ct=le*Z/X;(E!==Z||R!==X)&&(y.size(Z>>1,X>>1),w.size(Z,X),E=Z,R=X);let lt=0,pe=0,ft=0;if(ae.length>4)throw RangeError("At most four point lights");for(let T=0;T<ae.length;T++){let{position:k,radius:W,color:je}=ae[T];if(!(W>0)||!Number.isFinite(W)||k.length!==3||je.length!==3||!k.every(Number.isFinite)||!je.every(Number.isFinite))throw RangeError("Invalid point light");f.set(k,4*T),f[4*T+3]=1/(W*W),i.set(je,3*T)}let me=0,we=it&&c?Math.min(6,at.length):0;for(let T=0;T<we;T++){let k=at[T];l.set(k.point,4*T),l[4*T+3]=Y-k.start,d.set(k.normal,4*T),d[4*T+3]=k.kind,k.kind===0&&(h.set(k.point,4*me),h[4*me+3]=Y-k.start,me++)}function Ee(T,k){t.useProgram(T.p),T.lampCount&&(t.uniform1i(T.lampCount,ae.length),ae.length&&(t.uniform4fv(T.lamps,f),t.uniform3fv(T.radiance,i))),T===p?(t.uniform1i(T.impactCount,me),me&&t.uniform4fv(T.sources,h)):T===c&&we&&(t.uniform4fv(T.sources,l),t.uniform4fv(T.normals,d)),t.uniform1i(T.noiseMap,1),t.uniform1i(T.tex,0),t.uniform3fv(T.eye,U),t.uniformMatrix3fv(T.basis,!1,ye),t.uniform2f(T.lens,ct,le),t.uniform1f(T.flip,k),t.uniform1f(T.time,Y),t.uniform1f(T.phase,te)}function Oe(T,k){Ee(T,k),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),pe++}let ut=[...U,J,j,ne,te,Z,X,K].join(",");for(let[T,k]of oe)qe.includes(T)||(k.dispose(),oe.delete(T));let fe={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},Te=0;for(let T of qe)T.count&&(Le??=a(xt,e.instanceFragment??bt),oe.has(T)||oe.set(T,vt(t,T)),fe.uploadedBytes+=oe.get(T).upload(st),fe.possible+=2*T.count,Te+=T.mesh.indices.length/3*T.count);let ge=!Te&&!ae.length&&Ce&&B===ut;B=Te||ae.length?null:ut;let Ge=Ae(ye,ct,le),dt=Math.max(1,Math.min(X>>1,Math.ceil((.5-.5*Math.tan(j)/le+.133)*(X>>1))+2)),Xe=Ge.slice(),dr=le*(2*dt/(X>>1)-1);if(Xe[3]=[...ye.slice(6).map((T,k)=>T*dr-ye[k+3]),1e-4],!ge)for(let T of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,T<0?y.fb:w.fb),t.viewport(0,0,T<0?Z>>1:Z,T<0?X>>1:X),K&&T<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Z>>1,dt)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(A),Ee(m,T),t.enable(t.CULL_FACE),t.frontFace(T>0?t.CCW:t.CW);let k=0;for(let W of G)K&&!de(W,U,T<0?Xe:Ge,T)||(ft++,lt+=W.count/3,k&&S[k-1]+M[k-1]*4===W.start?M[k-1]+=W.count:(S[k]=W.start,M[k++]=W.count));if(k&&_)_.multiDrawElementsWEBGL(t.TRIANGLES,M,0,t.UNSIGNED_INT,S,0,k),pe++;else for(let W=0;W<k;W++)t.drawElements(t.TRIANGLES,M[W],t.UNSIGNED_INT,S[W]),pe++;if(t.disable(t.CULL_FACE),Te){Ee(Le,T);for(let W of qe)W.count&&oe.get(W).draw(U,K&&st?T<0?Xe:Ge:null,T,fe)}t.depthFunc(t.LEQUAL),Oe(u,T),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}ge&&(t.bindFramebuffer(t.FRAMEBUFFER,w.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Oe(p,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,w.t),t.useProgram(v.p),t.uniform2f(v.px,1/Z,1/X);let ht=Math.max(0,Math.min(X,Math.ceil(X*(.5-.5*Math.tan(j)/le))+19));ge||(H=!1);let pt=ge&&ht<X*.78;pt&&(C||(C=b(!1)),(O!==Z||q!==X)&&(C.size(Z,X),O=Z,q=X),t.bindFramebuffer(t.FRAMEBUFFER,C.fb),t.bindTexture(t.TEXTURE_2D,w.t),H&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Z,ht))),Oe(v,1),pt&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,Z,X,0,0,Z,X,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),H=!0);let Ve=0;return it&&c&&(Ee(c,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,w.depth),t.uniform1i(c.surfaceDepth,2),t.uniform1f(c.viewportHeight,X),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Ve=3072+we*1024,t.drawArrays(t.POINTS,0,Ve),pe++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Ve,active:we,cached:ge,dynamicTriangles:fe.triangles,instanceStats:fe,triangles:lt,batches:pe+fe.calls,visible:ft,available:G.length*2,fullTriangles:F*2/3,multidraw:!!_}}return be.releaseInstances=()=>{for(let U of oe.values())U.dispose();oe.clear()},be.dispose=()=>{if(!s){s=!0,be.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(A);for(let U of o)t.deleteBuffer(U);for(let U of[w,y,C])U?.dispose();for(let U of[c,Le,m,p,u,v])U&&t.deleteProgram(U.p);t.deleteTexture(g)}},be}var We={};mt(We,{composite:()=>Mr,header:()=>br,mesh:()=>Er,particleFragment:()=>Et,particleVertex:()=>wt,ray:()=>Fe,rock:()=>Tr,screen:()=>yr,sea:()=>Ar,sky:()=>wr,waterVertex:()=>Rr});var wt=`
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
}`;var br=`#version 300 es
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
`,yr=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,Fe=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,wr=Fe+`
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
}`,Er=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Tr=`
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
}`,Rr=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Ar=Fe+`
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
}`,Mr=Fe+`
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
}`;var _e=class{tick=0;pending=0;dropped=0;constructor(n,{hz:e=60,capacity:t=3600,playback:o=null}={}){if(typeof n!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(o!==null&&(!(o instanceof Int8Array)||o.length!==t||o.includes(-128)))throw TypeError("Invalid replay");this.step=n,this.hz=e,this.replaying=o!==null,this.tape=o?o.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(n,e=0){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(n,.25);this.dropped+=n-t,this.pending+=t*this.hz;let o=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,o++,this.pending=Math.max(0,this.pending-1)}return o}recording(){return this.tape.slice(0,this.tick)}};function Tt(r,n,e,t,o){let s=r-e,a=n+t*s,c=Math.exp(-t*o);return[e+(s+o*a)*c,(n-t*o*a)*c]}function Rt(r,n,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let o=n[0]-r[0],s=n[1]-r[1],a=n[2]-r[2],c=r[0]-e[0],f=r[1]-e[1],i=r[2]-e[2],l=o*o+s*s+a*a,h=o*c+s*f+a*i,d=c*c+f*f+i*i-t*t;if(d<=0)return 0;let u=s*i-a*f,m=a*c-o*i,p=o*f-s*c,v=l*t*t-(u*u+m*m+p*p);if(h>=0||v<0)return null;let x=d/(-h+Math.sqrt(v));return x<=1?x:null}function At({yaw:r,pitch:n,fov:e},t,o,s){let a=re(r,n),c=Math.tan(e*.5),f=(2*o-1)*c*t,i=(1-2*s)*c,l=Math.hypot(f,i,1);return[0,1,2].map(h=>(a[h]*f+a[h+3]*i+a[h+6])/l)}function Fr({center:r,extent:n},e,t,o){let s=0,a=o;for(let c=0;c<3;c++){let f=r[c]-e[c];if(Math.abs(t[c])<1e-10){if(Math.abs(f)>n[c]+1e-5)return!1;continue}let i=(f-n[c]-1e-5)/t[c],l=(f+n[c]+1e-5)/t[c];if(s=Math.max(s,Math.min(i,l)),a=Math.min(a,Math.max(i,l)),a<s)return!1}return!0}function Mt(r,n,e,t=450){let o=null,s=Math.hypot(e[0],e[1],e[2]);if(!(s>0)||!Number.isFinite(s))return null;let a=e[0]/s,c=e[1]/s,f=e[2]/s,i=[a,c,f];for(let l of r){if(!Fr(l,n,i,t))continue;let{vertices:h,indices:d}=l;for(let u=0;u<d.length;u+=3){let m=4*d[u],p=4*d[u+1],v=4*d[u+2],x=h[p]-h[m],g=h[p+1]-h[m+1],b=h[p+2]-h[m+2],y=h[v]-h[m],w=h[v+1]-h[m+1],E=h[v+2]-h[m+2],R=c*E-f*w,A=f*y-a*E,F=a*w-c*y,z=x*R+g*A+b*F,G=Math.abs(x*R)+Math.abs(g*A)+Math.abs(b*F);if(Math.abs(z)<=8*Number.EPSILON*G)continue;let D=n[0]-h[m],V=n[1]-h[m+1],P=n[2]-h[m+2],I=(R*D+A*V+F*P)/z;if(I<0||I>1)continue;let N=V*b-P*g,_=P*x-D*b,S=D*g-V*x,M=(a*N+c*_+f*S)/z;if(M<0||I+M>1)continue;let B=(y*N+w*_+E*S)/z;if(B<.08||B>=t)continue;let C=[g*E-b*w,b*y-x*E,x*w-g*y],O=Math.hypot(...C)*Math.sign(z);t=B,o={distance:B,normal:C.map(q=>q/O),material:h[m+3],point:i.map((q,H)=>n[H]+B*q)}}}return o}function Ft(r){if(!r.length)return null;let n=[...r].sort((t,o)=>t-o),e=r.reduce((t,o)=>t+o,0)/r.length;return{frames:r.length,fps:1e3/e,meanMs:e,p95Ms:n[Math.ceil(n.length*.95)-1]}}var ze=class{scale=1;fast=0;adjust(n){return this.fast=n<17.6?this.fast+1:0,n>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Ie=class{remainder=0;advance(n,e){if(!Number.isFinite(n)||n<=0)return;let t=1/60,o=1e-12;for(this.remainder+=Math.min(.1,n);this.remainder>=t-o;)e(t),this.remainder-=t,Math.abs(this.remainder)<o&&(this.remainder=0)}};var _r=`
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
}`;function Ye(r){return r?.length===3&&[0,1,2].every(n=>Number.isFinite(r[n])&&Number.isFinite(Math.fround(r[n])))}function _t(r,...n){return{arrayStride:16*n.length,stepMode:r,attributes:n.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function zt(r){let n=globalThis.navigator?.gpu,e=await n?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=r.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let o=await e.requestDevice(),s=n.getPreferredCanvasFormat(),a="depth24plus",c;try{let g=o.createShaderModule({label:"AG+ mesh shader",code:_r});c=await o.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[_t("vertex",0),_t("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:a,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:o,format:s,alphaMode:"opaque"})}catch(g){throw o.destroy(),g}let f=new Float32Array(48),i=o.createBuffer({size:f.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=o.createBindGroup({layout:c.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:i}}]}),h=new Map,d,u=!1,m=!1;o.lost.then(()=>{m=!0});function p(g,b,y){let w=o.createBuffer({size:g,usage:b|GPUBufferUsage.COPY_DST});return y&&o.queue.writeBuffer(w,0,y),w}function v(g){let{vertices:b,indices:y}=g.mesh,w=p(b.byteLength,GPUBufferUsage.VERTEX,b),E=p(y.byteLength,GPUBufferUsage.INDEX,y),R=p(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:w,ids:E,records:R,pages:null,destroy(){w.destroy(),E.destroy(),R.destroy()}}}function x({eye:g,yaw:b=0,pitch:y=0,fov:w=1,instances:E=[],lights:R=[],cull:A=!0}){if(u||m)throw Error(u?"Renderer disposed":"WebGPU device lost");let{width:F,height:z}=r;if(!F||!z||Math.max(F,z)>o.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Ye(g)||!Number.isFinite(b)||!Number.isFinite(y)||!Number.isFinite(w)||!(w>0&&w<Math.PI))throw RangeError("Invalid camera");if(R.length>4)throw RangeError("At most four point lights");let G=re(b,y),D=Math.tan(w*.5),V=D*F/z;if(!Number.isFinite(Math.fround(1/V))||!Number.isFinite(Math.fround(1/D)))throw RangeError("Invalid field of view");let P=Ae(G,V,D);f.set(g),f[3]=R.length;for(let M=0;M<3;M++)f.set(G.slice(M*3,M*3+3),4+M*4);f[7]=1/V,f[11]=1/D;for(let M=0;M<R.length;M++){let{position:B,radius:C,color:O}=R[M]??{};if(!Ye(B)||!Ye(O)||!Number.isFinite(C)||C<=0||!Number.isFinite(Math.fround(1/(C*C))))throw RangeError("Invalid point light");let q=16+M*8;f.set(B,q),f[q+3]=1/(C*C),f.set(O,q+4)}o.queue.writeBuffer(i,0,f),(d?.width!==F||d?.height!==z)&&(d?.destroy(),d=o.createTexture({size:[F,z],format:a,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let I=new Set(E);for(let[M,B]of h)I.has(M)||(B.destroy(),h.delete(M));let N=o.createCommandEncoder(),_=N.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:d.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});_.setPipeline(c),_.setBindGroup(0,l);let S={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let M of E){let C=function(O,q){_.drawIndexed(M.mesh.indices.length,q,0,0,O),S.calls++,S.submitted+=q,S.triangles+=q*M.mesh.indices.length/3};if(!M.count||!M.mesh.indices.length)continue;S.possible+=M.count,h.has(M)||h.set(M,v(M));let B=h.get(M);if((!M.pages||M.pages!==B.pages)&&(o.queue.writeBuffer(B.records,0,M.data,0,M.count*12),B.pages=M.pages,S.uploadedBytes+=M.count*48),_.setVertexBuffer(0,B.points),_.setVertexBuffer(1,B.records),_.setIndexBuffer(B.ids,"uint32"),A&&M.pages){let O=0,q=0;for(let H of M.pages)de(H,g,P,1)?(q||(O=H.start),q+=H.count):q&&(C(O,q),q=0);q&&C(O,q)}else C(0,M.count)}return _.end(),o.queue.submit([N.finish()]),S}return x.lost=o.lost,x.dispose=()=>{if(!u){u=!0;for(let g of h.values())g.destroy();h.clear(),i.destroy(),d?.destroy(),t.unconfigure(),o.destroy()}},x}function Ze({eye:r,yaw:n=0,pitch:e=0,fov:t=1,time:o=0,exposure:s=1,near:a=.08,far:c=450,cull:f=!0,count:i},l,h,d){let u=i??d;if(!Number.isInteger(u)||u<1||u>d||!(l>0&&h>0&&a>0&&c>a&&s>0&&t>0&&t<Math.PI)||r?.length!==3)throw RangeError("Invalid orbital camera or draw count");let m=re(n,e),p=Math.tan(t/2),v=Float32Array.of(...r,o,...m.slice(0,3),p*l/h,...m.slice(3,6),p,...m.slice(6),h,a,c,s,u,f?1:0,0,0,0);if(!v.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return v}var zr=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Ir=zr+`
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
}`,Nr=`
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
}`,Sr=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Ur(r,n,e,t){let o=await e.requestDevice(),s=!1,a=null,c,f=!1,i=null;o.lost.then(l=>{s||t?.(l.message)});try{let u=function(P,I){return o.createBuffer({size:P,usage:I})},b=function(P){return o.createShaderModule({code:P})},A=function(P,I){return o.createBindGroup({layout:P.getBindGroupLayout(0),entries:I.map((N,_)=>({binding:_,resource:N}))})},l=navigator.gpu.getPreferredCanvasFormat(),h=n.length/16,d=GPUBufferUsage;o.pushErrorScope("validation");let m=u(n.byteLength,d.STORAGE|d.COPY_DST),p=u(h*32,d.STORAGE),v=u(16,d.INDIRECT|d.STORAGE|d.COPY_DST|d.COPY_SRC),x=u(96,d.UNIFORM|d.COPY_DST),g=u(16,d.COPY_DST|d.MAP_READ);o.queue.writeBuffer(m,0,n),o.queue.writeBuffer(v,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[w,E,R]=await Promise.all([o.createComputePipelineAsync({layout:"auto",compute:{module:b(Ir),entryPoint:"simulate"}}),...[[Nr,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[Sr,"screen","film",{format:l}]].map(([P,I,N,_])=>{let S=b(P);return o.createRenderPipelineAsync({layout:"auto",vertex:{module:S,entryPoint:I},fragment:{module:S,entryPoint:N,targets:[_]},primitive:{topology:"triangle-strip"}})})]),F=A(w,[x,m,p,v].map(P=>({buffer:P}))),z=A(E,[{buffer:p}]),G=await o.popErrorScope();if(G)throw Error(G.message);let D=r.getContext("webgpu");if(!D)throw Error("Cannot initialize WebGPU canvas");return D.configure({device:o,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(P,I)=>{(!a||a.width!==r.width||a.height!==r.height)&&(a?.destroy(),a=o.createTexture({size:[r.width,r.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),c=A(R,[a.createView()])),o.queue.writeBuffer(x,0,P);let N=o.createCommandEncoder();N.clearBuffer(v,4,4);let _=N.beginComputePass();_.setPipeline(w),_.setBindGroup(0,F),_.dispatchWorkgroups(Math.ceil(P[19]/128)),_.end();function S(B,C,O,q){let H=N.beginRenderPass({colorAttachments:[{view:B,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});H.setPipeline(C),H.setBindGroup(0,O),q?H.drawIndirect(v,0):H.draw(3),H.end()}S(a.createView(),E,z,!0),S(D.getCurrentTexture().createView(),R,c,!1);let M=I&&!f;if(M&&N.copyBufferToBuffer(v,0,g,0,16),o.queue.submit([N.finish()]),M)return f=!0,g.mapAsync(GPUMapMode.READ).then(()=>(i=new Uint32Array(g.getMappedRange())[1],g.unmap(),i)).finally(()=>{f=!1})},visible:()=>i,idle:()=>o.queue.onSubmittedWorkDone(),dispose(){s=!0,D.unconfigure(),a?.destroy(),o.destroy()}}}catch(l){throw s=!0,o.destroy(),l}}function Pr(r,n){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),o=[];function s(p,v){let x=e.createProgram();for(let[g,b]of[[e.VERTEX_SHADER,p],[e.FRAGMENT_SHADER,v]]){let y=e.createShader(g);if(e.shaderSource(y,`#version 300 es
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
 }`),c=s(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),f=e.createVertexArray(),i=e.createBuffer(),l=e.createFramebuffer(),h=e.createTexture(),d=e.getUniformLocation(a,"f[0]");e.bindVertexArray(f),e.bindBuffer(e.ARRAY_BUFFER,i),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW);for(let p=0;p<4;p++)e.enableVertexAttribArray(p),e.vertexAttribPointer(p,4,e.FLOAT,!1,64,16*p),e.vertexAttribDivisor(p,0);e.bindVertexArray(null);let u,m;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(p){if(e.bindFramebuffer(e.FRAMEBUFFER,l),(u!==r.width||m!==r.height)&&(u=r.width,m=r.height,e.bindTexture(e.TEXTURE_2D,h),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,u,m,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,h,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,u,m),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(a),e.bindVertexArray(f),e.uniform4fv(d,p),e.drawArrays(e.POINTS,0,p[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,h),e.useProgram(c),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let p of o)e.deleteProgram(p);e.deleteBuffer(i),e.deleteVertexArray(f),e.deleteFramebuffer(l),e.deleteTexture(h)}}}async function It(r,n,{backend:e="auto",onLost:t}={}){if(!(n instanceof Float32Array)||n.length<16||n.length%16||n.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let o,s=null,a=!1;if(e!=="webgl2")try{let c=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!c)throw Error("WebGPU adapter unavailable");o=await Ur(r,n,c,t)}catch(c){if(e==="webgpu")throw c;s=c.message}return o??=Pr(r,n),{backend:o.backend,fallbackReason:s,visible:o.visible,idle:o.idle,draw(c,f=!1){if(a)throw Error("Renderer disposed");let i=Ze(c,r.width,r.height,n.length/16);return o.draw(i,f)},dispose(){a||(a=!0,o.dispose())}}}var $=r=>{throw new Error("GLB: "+r)};function ee(r){return(!Number.isSafeInteger(r)||r<0)&&$("invalid integer"),r}function Ke(r,{mesh:n=0,primitive:e=0,material:t=5}={}){(!(r instanceof ArrayBuffer)||r.byteLength<28||r.byteLength>128*1024**2)&&$("invalid file size");let o=new DataView(r),s=v=>o.getUint32(v,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==o.byteLength)&&$("expected glTF 2.0");let a=s(12),c=28+a;(s(16)!==1313821514||a%4||c>r.byteLength||a>8*1024**2)&&$("JSON chunk"),(s(c-4)!==5130562||c+s(c-8)!==r.byteLength)&&$("binary chunk");let f=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,a)));(f.asset?.version!=="2.0"||f.extensionsRequired?.length||f.buffers?.length!==1||f.buffers[0].uri!==void 0)&&$("expected embedded uncompressed data");let i=ee(f.buffers[0].byteLength);i>s(c-8)&&$("truncated buffer");let l=f.meshes?.[ee(n)]?.primitives?.[ee(e)];(!l||(l.mode??4)!==4)&&$("expected a triangle primitive");function h(v,x,g){let b=f.accessors?.[ee(v)];(!b||b.type!==x||b.normalized||b.sparse||!ee(b.count)||b.count>g)&&$("unsupported accessor");let y=f.bufferViews?.[ee(b.bufferView)];(!y||y.buffer!==0)&&$("invalid buffer view");let w=ee(y.byteOffset??0),E=ee(b.byteOffset??0),R=ee(y.byteLength),A=x==="VEC3"?b.componentType===5126?12:0:{5121:1,5123:2,5125:4}[b.componentType]||0,F=ee(y.byteStride??A);return(!A||F<A||F>252||w+R>i||E+F*(b.count-1)+A>R)&&$("accessor out of bounds"),{at:c+w+E,stride:F,width:A,count:b.count}}let d=h(l.attributes?.POSITION,"VEC3",1e6),u=l.indices===void 0?null:h(l.indices,"SCALAR",3e6),m=u?.count??d.count;m%3&&$("incomplete triangle");let p=new ue;for(let v=0;v<d.count;v++){let x=d.at+v*d.stride,g=o.getFloat32(x,!0),b=o.getFloat32(x+4,!0),y=o.getFloat32(x+8,!0);Number.isFinite(g+b+y)||$("non-finite position"),p.point(g,b,y,t)}for(let v=0;v<m;v++){let x=u?u.at+v*u.stride:0,g=u?u.width===1?o.getUint8(x):u.width===2?o.getUint16(x,!0):s(x):v;g>=d.count&&$("invalid index"),p.i.push(g)}return p.finish()}async function*Nt(r,{signal:n,onProgress:e,limit:t=64*1024**2,fetcher:o=fetch,...s}={}){if(!Array.isArray(r)||!r.length||!ee(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let a=0;for(let[c,f]of r.entries()){n?.throwIfAborted();let i=await o(f,{signal:n});if(!i.ok||!i.body)throw Error("Asset request failed ("+i.status+")");let l=i.body.getReader(),h=[],d=0,u=!1;try{for(;;){n?.throwIfAborted();let{done:v,value:x}=await l.read();if(v){u=!0;break}if(a+=x.byteLength,d+=x.byteLength,a>t)throw RangeError("Asset budget exceeded");h.push(x),e?.({level:c,loaded:a,size:d})}}finally{u||await l.cancel().catch(()=>{}),l.releaseLock()}n?.throwIfAborted();let m=new Uint8Array(d),p=0;for(let v of h)m.set(v,p),p+=v.length;yield{level:c,loaded:a,mesh:Ke(m.buffer,s)}}}var Je=(r,n)=>r&&r.length===n&&Array.from(r).every(Number.isFinite);function ve(r){for(let n=0;n<r.length;n++)if(!Number.isFinite(r[n]))throw RangeError("Pose exceeds numeric range");return r}function Ut(r){if(!Je(r,4))throw TypeError("Expected XYZW rotation");let n=Math.hypot(...r);if(!(n>0&&Number.isFinite(n)))throw RangeError("Invalid rotation");return Array.from(r,e=>e/n)}function Pt(r,n,e,t,o,s,a){let c=0;for(let u=0;u<4;u++)c+=e[t+u]*o[s+u];let f=c<0?-1:1;c=Math.abs(c);let i=1-a,l=a;if(c<.9995){let u=Math.acos(c),m=Math.sin(u);i=Math.sin((1-a)*u)/m,l=Math.sin(a*u)/m}let h=0;for(let u=0;u<4;u++){let m=i*e[t+u]+f*l*o[s+u];r[n+u]=m,h+=m*m}if(!(h>0))throw RangeError("Invalid quaternion");let d=1/Math.sqrt(h);for(let u=0;u<4;u++)r[n+u]*=d}function kt(r,n,e,t=new Float32Array(r.length)){if(r.length!==n.length||r.length%7||t.length!==r.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let o=0;o<r.length;o+=7){for(let s=o;s<o+3;s++)t[s]=r[s]*(1-e)+n[s]*e;Pt(t,o+3,r,o+3,n,o+3,e)}return ve(t)}function kr(r,n,e){let t=n[e+3],o=n[e+4],s=n[e+5],a=n[e+6],c=2/(t*t+o*o+s*s+a*a);if(!Number.isFinite(c)||c<=0)throw RangeError("Invalid joint rotation");r[0]=1-(o*o+s*s)*c,r[1]=(t*o+a*s)*c,r[2]=(t*s-a*o)*c,r[4]=(t*o-a*s)*c,r[5]=1-(t*t+s*s)*c,r[6]=(o*s+a*t)*c,r[8]=(t*s+a*o)*c,r[9]=(o*s-a*t)*c,r[10]=1-(t*t+o*o)*c,r[12]=n[e],r[13]=n[e+1],r[14]=n[e+2],r[15]=1}function St(r,n,e,t,o,s){for(let a=0;a<16;a+=4){let c=o[s+a],f=o[s+a+1],i=o[s+a+2],l=o[s+a+3];for(let h=0;h<4;h++)r[n+a+h]=e[t+h]*c+e[t+h+4]*f+e[t+h+8]*i+e[t+h+12]*l}}function Dr(r,n,e){for(let t=0;t<3;t++)for(let o=0;o<3;o++)r[e+4*t+o]=n[e+4*o+t];for(let t=0;t<3;t++)r[e+12+t]=-(r[e+t]*n[e+12]+r[e+t+4]*n[e+13]+r[e+t+8]*n[e+14]);r[e+15]=1}var Ne=class{constructor(n){if(!Array.isArray(n)||!n.length)throw TypeError("Empty skeleton");this.count=n.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),n.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:o=[0,0,0,1]},s)=>{if(!Number.isInteger(e)||e<-1||e>=s)throw RangeError("Parents must precede children");if(!Je(t,3))throw TypeError("Invalid translation");this.parents[s]=e,this.bindPose.set(t,7*s),this.bindPose.set(Ut(o),7*s+3)}),this.update(ve(this.bindPose));for(let e=0;e<this.world.length;e+=16)Dr(this.inverseBind,this.world,e);this.update(this.bindPose)}update(n){if(n.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:o,palette:s,inverseBind:a}=this;for(let c=0;c<e.length;c++){kr(o,n,7*c);let f=16*c;e[c]===-1?t.set(o,f):St(t,f,t,e[c]*16,o,0),St(s,f,t,f,a,f)}return ve(s)}},Se=class{constructor(n,e,{loop:t=!0}={}){this.loop=t,this.bind=n.bindPose.slice(),this.duration=0;let o=new Set;this.tracks=e.map(({joint:s,times:a,translations:c,rotations:f})=>{if(!Number.isInteger(s)||s<0||s>=n.count||o.has(s))throw RangeError("Invalid or duplicate joint");if(o.add(s),!a?.length||!c&&!f)throw TypeError("Empty track");let i=a.length,l=c?new Float32Array(i*3):null,h=f?new Float32Array(i*4):null;if(l&&c.length!==i||h&&f.length!==i)throw RangeError("Key count");for(let d=0;d<i;d++){if(!Number.isFinite(a[d])||a[d]<0||d&&a[d]<=a[d-1])throw RangeError("Key times must increase");if(l){if(!Je(c[d],3))throw TypeError("Invalid translation");l.set(c[d],d*3)}h&&h.set(Ut(f[d]),d*4)}return l&&ve(l),this.duration=Math.max(this.duration,a[i-1]),{offset:7*s,times:Float64Array.from(a),p:l,q:h}})}sample(n,e=new Float32Array(this.bind.length)){if(!Number.isFinite(n)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,o=this.loop&&t?(n%t+t)%t:n;e.set(this.bind);for(let{offset:s,times:a,p:c,q:f}of this.tracks){let i=0,l=a.length-1;for(;l-i>1;){let d=i+l>>1;o<a[d]?l=d:i=d}let h=i===l?0:Math.max(0,Math.min(1,(o-a[i])/(a[l]-a[i])));if(c)for(let d=0;d<3;d++)e[s+d]=(1-h)*c[3*i+d]+h*c[3*l+d];f&&Pt(e,s+3,f,4*i,f,4*l,h)}return e}};function Dt(r,n,e,t,o=new Float32Array(r.length)){if(r.length%3||o.length!==r.length||n.length!==r.length/3*4||n.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let s=0,a=0;s<r.length;s+=3,a+=4){let c=r[s],f=r[s+1],i=r[s+2],l=0,h=0,d=0,u=0;for(let m=a;m<a+4;m++){let p=e[m],v=n[m];if(!Number.isFinite(p)||p<0||!Number.isInteger(v)||v<0||v>=t.length/16)throw RangeError("Invalid joint or weight");let x=v*16;l+=p,h+=p*(c*t[x]+f*t[x+4]+i*t[x+8]+t[x+12]),d+=p*(c*t[x+1]+f*t[x+5]+i*t[x+9]+t[x+13]),u+=p*(c*t[x+2]+f*t[x+6]+i*t[x+10]+t[x+14])}if(!(l>0))throw RangeError("Missing influences");o[s]=h/l,o[s+1]=d/l,o[s+2]=u/l}return ve(o)}var Br=`#version 300 es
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
`,Lr=`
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
`,Cr=`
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
}`,qr=Bt+`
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
}`;function Or({eye:r,target:n,sun:e,fov:t=1,depth:o=4,radius:s=.035,exposure:a=1,sunColor:c=[2.8,2.2,1.65]}){if(![r,n,e,c].every(i=>i?.length===3&&[...i].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(o)||o<1||o>6||!(a>0&&Number.isFinite(a))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let f=Math.hypot(...e);if(f<1e-8||Math.hypot(n[0]-r[0],n[2]-r[2])<1e-8)throw RangeError("Degenerate direction");return{eye:r,target:n,sun:Array.from(e,i=>i/f),sunColor:c,fov:t,depth:o,radius:s,exposure:a}}function Lt(r,n){let e=r.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),o=[];function s(w){let E=e.createProgram();o.push(()=>e.deleteProgram(E));for(let[A,F]of[[e.VERTEX_SHADER,Br],[e.FRAGMENT_SHADER,w]]){let z=e.createShader(A);if(e.shaderSource(z,F),e.compileShader(z),!e.getShaderParameter(z,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(z));e.attachShader(E,z),e.deleteShader(z)}if(e.linkProgram(E),!e.getProgramParameter(E,e.LINK_STATUS))throw Error(e.getProgramInfoLog(E));let R={};for(let A of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])R[A]=e.getUniformLocation(E,A);return{p:E,...R}}let a=s(Bt+Lr+n+Cr),c=s(qr);function f(){let w=e.createTexture();return o.push(()=>e.deleteTexture(w)),w}let i=f();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,i);let l=831,h=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,h),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let d=Array.from({length:2},()=>{let w=e.createFramebuffer();return o.push(()=>e.deleteFramebuffer(w)),{fb:w,image:f(),guide:f()}}),u=0,m=0,p=0,v="",x=!1;function g(){if(u=r.width,m=r.height,!u||!m)throw RangeError("Empty render target");for(let{fb:w,image:E,guide:R}of d){e.bindFramebuffer(e.FRAMEBUFFER,w);for(let[A,F]of[E,R].entries()){let z=!t&&A===0;e.bindTexture(e.TEXTURE_2D,F),e.texImage2D(e.TEXTURE_2D,0,z?e.RGBA16F:e.RGBA8,u,m,0,e.RGBA,z?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+A,e.TEXTURE_2D,F,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,u,m),p=0}function b(w,E,R){e.bindFramebuffer(e.FRAMEBUFFER,E),e.useProgram(w.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,R),e.uniform1i(w.accum,0),e.uniform1i(w.encoded,t),e.uniform1f(w.samples,p),e.uniform2f(w.size,u,m)}function y(w,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let R=Or(w);(u!==r.width||m!==r.height)&&g();let{eye:A,target:F,sun:z,sunColor:G,depth:D,radius:V,fov:P,exposure:I}=R,N=[...A,...F,...z,...G,D,V,P].join(",");v!==N&&(v=N,p=0);let _=Math.min(512,p+Math.max(E,p?0:1));for(;p<_;)b(a,d[(p+1)%2].fb,d[p%2].image),e.uniform3fv(a.eye,A),e.uniform3fv(a.target,F),e.uniform3fv(a.sun,z),e.uniform3fv(a.sunColor,G),e.uniform1f(a.tanFov,Math.tan(P*.5)),e.uniform1f(a.radius,V),e.uniform1i(a.depth,D),e.uniform1ui(a.frame,p),e.uniform1i(a.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),p++;let S=d[p%2];return b(c,null,S.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,S.guide),e.uniform1i(c.normals,1),e.uniform1f(c.exposure,I),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:p,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!x)for(let w of o)w();x=!0},y}function Ue({eye:r,size:n,altitude:e=0,maxLevel:t=8,budget:o=121,detail:s=1.2,origin:a=[-n/2,-n/2]}){if(!r||r.length!==2||a.length!==2||![...r,...a,n,s,e].every(Number.isFinite)||n<=0||s<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(o)||o<1||o>1e6)throw RangeError("Invalid tile selection");function c(d,u,m){let p=n/2**d,v=a[0]+u*p,x=a[1]+m*p,g=Math.hypot(e,Math.max(0,Math.abs(r[0]-v-p/2)-p/2),Math.max(0,Math.abs(r[1]-x-p/2)-p/2)),b=p/(.05*n/2**t+g+p*.01);return{key:d+"/"+u+"/"+m,level:d,x:u,z:m,left:v,top:x,span:p,error:b,children:null}}let f=c(0,0,0),i=[f],l=[];function h(d){if(d.level>=t||d.error*s<=1)return;let u=l.length;for(;u>0;){let m=u-1>>1;if(l[m].error>=d.error)break;l[u]=l[m],u=m}l[u]=d}for(h(f);l.length&&i.length+4<=o;){let d=l[0],u=l.pop();if(l.length){let m=0;for(;m*2+1<l.length;){let p=m*2+1;if(p+1<l.length&&l[p+1].error>l[p].error&&p++,l[p].error<=u.error)break;l[m]=l[p],m=p}l[m]=u}d.children=[];for(let m=0;m<2;m++)for(let p=0;p<2;p++){let v=c(d.level+1,d.x*2+p,d.z*2+m);i.push(v),d.children.push(v),h(v)}}return{root:f,pages:i}}var he=class{constructor({load:n,release:e=()=>{},capacity:t=144,concurrency:o=3,onError:s=()=>{}}){if(typeof n!="function"||![t,o].every(a=>Number.isSafeInteger(a)&&a>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:n,release:e,capacity:t,concurrency:o,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:n,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(n.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(n.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let o=this.cache.get(t);this.cache.delete(t),this.cache.set(t,o)}this.queue=n.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,o)=>o.level-t.level||t.error-o.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let n=this.queue.pop(),e=n.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(n,t.signal)).then(o=>{if(!this.wanted.has(e)||this.disposed){this.release(o);return}if(this.cache.size>=this.capacity){for(let[s,a]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(a),this.evicted++;break}}this.cache.set(e,o),this.loaded++}).catch(o=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(o,n))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let n=[],e=t=>{t.children&&t.children.every(o=>this.cache.has(o.key))?t.children.forEach(e):this.cache.has(t.key)&&n.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),n}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let n of this.jobs.values())n.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let n of this.cache.values())this.release(n);this.cache.clear(),this.root=null}}};function Gr(r){let n=new Float32Array(r.length*8);return r.forEach(({x:e,y:t,w:o,h:s,color:a=[1,1,1,1]},c)=>{if(!(o>0&&s>0)||a.length!==4||![e,t,o,s,...a].every(Number.isFinite))throw RangeError("Invalid sprite");n.set([e,t,o,s,...a],8*c)}),n}function Xr(r,n,e,t,o,s){let a=0;for(let c=0;c<r.length;c+=8){if(Math.abs(r[c]-e)>o+r[c+2]*.5||Math.abs(r[c+1]-t)>s+r[c+3]*.5)continue;let f=c/2;n[a++]=f,n[a++]=f+1,n[a++]=f+2,n[a++]=f+2,n[a++]=f+1,n[a++]=f+3}return a/6}function Ct(r,n){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=Gr(n),o=e.createProgram();function s(p,v){let x=e.createShader(p);if(e.shaderSource(x,`#version 300 es
`+v),e.compileShader(x),!e.getShaderParameter(x,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(x));e.attachShader(o,x),e.deleteShader(x)}if(s(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getProgramInfoLog(o));let a=e.getUniformLocation(o,"view"),c=e.createVertexArray();e.bindVertexArray(c);let f=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,f);let i=new Float32Array(n.length*4*6),l=n.length<16384?Uint16Array:Uint32Array,h=new l(n.length*6);for(let p=0;p<n.length;p++)for(let v=0;v<4;v++){let x=p*24+v*6;i[x]=t[p*8]+((v&1)-.5)*t[p*8+2],i[x+1]=t[p*8+1]+((v>>1)-.5)*t[p*8+3],i.set(t.subarray(p*8+4,p*8+8),x+2)}e.bufferData(e.ARRAY_BUFFER,i,e.STATIC_DRAW);for(let p=0;p<2;p++)e.enableVertexAttribArray(p),e.vertexAttribPointer(p,p?4:2,e.FLOAT,!1,24,p*8);let d=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,d),e.bufferData(e.ELEMENT_ARRAY_BUFFER,h.byteLength,e.DYNAMIC_DRAW);let u=n.some(p=>p.color&&p.color[3]<1),m=!1;return{draw(p,v,x,g,b=!0){u?(e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1),e.viewport(0,0,r.width,r.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(o),e.bindVertexArray(c),e.uniform4f(a,p,v,1/x,1/g);let y=n.length;return(b||!m)&&(y=Xr(t,h,p,v,b?x:1/0,b?g:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,h,0,y*6),m=y===n.length),y&&e.drawElements(e.TRIANGLES,y*6,l===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(d),e.deleteBuffer(f),e.deleteVertexArray(c),e.deleteProgram(o)}}}var qt=`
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
}`;function Ot(){let r=new Float32Array(38016),n=0;function e(o,s,a,c){if(n+33>r.length){let i=new Float32Array(r.length*2);i.set(r),r=i}if(!Number.isSafeInteger(c)||c<0||c>65535)throw RangeError("Invalid surface ID");let f=n;for(let i of[o,s,a]){if(!i||i.length<9)throw n=f,RangeError("Missing vertex data");for(let l=0;l<9;l++)r[n++]=i[l];r[n++]=i[9]??0,r[n++]=c}for(let i=f;i<n;i++)if(!Number.isFinite(r[i]))throw n=f,RangeError("Invalid vertex")}function t({vertices:o,indices:s},a,c=[.5,.5,.5]){if(o.length%4||s.length%3||c.length!==3)throw RangeError("Invalid mesh layout");let f=n;try{for(let i=0;i<s.length;i+=3){let l=4*s[i],h=4*s[i+1],d=4*s[i+2],u=o[h]-o[l],m=o[h+1]-o[l+1],p=o[h+2]-o[l+2],v=o[d]-o[l],x=o[d+1]-o[l+1],g=o[d+2]-o[l+2],b=m*g-p*x,y=p*v-u*g,w=u*x-m*v,E=Math.hypot(b,y,w);if(E===0)continue;let R=A=>[o[A],o[A+1],o[A+2],b/E,y/E,w/E,...c];e(R(l),R(h),R(d),a)}}catch(i){throw n=f,i}}return{tri:e,mesh:t,finish:()=>r.subarray(0,n)}}function Gt(r,n=40){if(r.length%33||!Number.isFinite(n)||n<=0)throw RangeError("Invalid page boundaries");let e=new Map;for(let a=0;a<r.length;a+=33){let c=r[a+2],f=r[a+13],i=r[a+24],l=Math.min(c,f,i),h=Math.max(c,f,i),d=Math.floor(l/n);if(!Number.isFinite(l+h))throw RangeError("Invalid depth");e.has(d)||e.set(d,{lo:l,hi:h,indices:[]});let u=e.get(d);u.hi=Math.max(u.hi,h),u.lo=Math.min(u.lo,l),u.indices.push(a)}let t=new Float32Array(r.length),o=[],s=0;for(let{lo:a,hi:c,indices:f}of[...e.values()].sort((i,l)=>l.hi-i.hi)){o.push({lo:a,hi:c,first:s/11,count:f.length*3});for(let i of f)t.set(r.subarray(i,i+33),s),s+=33}return{data:t,pages:o}}function Vr(r){let n=new Float32Array(65536),e=318753;for(let a=0;a<n.length;a++)e=Math.imul(e,1664525)+1013904223>>>0,n[a]=e/4294967296;let t=(a,c,f)=>{let i=a*f,l=c*f,h=Math.floor(i),d=Math.floor(l),u=i-h,m=l-d,p=f-1,v=h&p,x=h+1&p,g=(d&p)<<8,b=(d+1&p)<<8,y=u*u*(3-2*u),w=m*m*(3-2*m);return(1-w)*(n[v+g]+y*(n[x+g]-n[v+g]))+w*(n[v+b]+y*(n[x+b]-n[v+b]))},o=new Uint8ClampedArray(r*r*4),s=new Float32Array(r*r);for(let a=0,c=0;a<r;a++)for(let f=0;f<r;f++,c++){let i=f/r,l=a/r,h=t(i,l,8),d=t(i+.322,l+.139,16),u=t(i,l,128),m=i+.048*h+.012*d+.0019*u,p=l+.047*d+.009*h,v=t(m,p,8),x=t(m,p,32),g=t(m,p,64),b=t(i,l,256),y=Math.max(0,1-17*Math.abs(v+.21*x+.04*g-.61)),w=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*v+.24*x+.12*g+.07*b,R=y*.42+w*.12;s[c]=E-R*.49+.065*u+.031*b,o[4*c+2]=255*(.58+1.04*(E-.5)-R+.2*(u-.5)),o[4*c+3]=255*(.45*h+.25*d+.16*u+.14*b)}for(let a=0,c=0;a<r;a++)for(let f=0;f<r;f++,c++){let i=r-1;o[c*4]=128+676*(s[a*r+(f+1&i)]-s[a*r+(f-1&i)]),o[c*4+1]=128+676*(s[(a+1&i)*r+f]-s[(a-1&i)*r+f])}return new Uint8Array(o.buffer)}function Xt(r){let n=r.getParameter(r.TEXTURE_BINDING_2D),e=r.createTexture();if(!e)throw Error("Cannot allocate biome texture");try{return r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,512,512,0,r.RGBA,r.UNSIGNED_BYTE,Vr(512)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT),r.generateMipmap(r.TEXTURE_2D),e}catch(t){throw r.deleteTexture(e),t}finally{r.bindTexture(r.TEXTURE_2D,n)}}var Vt=`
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
`;var $e={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},Pe=class{constructor(n="balanced"){this.select(n)}select(n){if(!Object.hasOwn($e,n))throw RangeError("Unknown graphics mode");this.mode=n,this.pixels=$e[n].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(n,e=1/0){if(!Number.isFinite(n)||n<=0)return!1;let t=$e[this.mode];if(this.frames++,this.seconds+=n,this.peak=Math.max(this.peak,n),n*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let o=(this.frames-1)/(this.seconds-this.peak);o>this.target*1.08&&this.target<t.hz&&(this.target=Math.min(t.hz,Math.round(o))),this.target>60&&o<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,o),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let s=Math.min(t.max,Math.max(1,e)),a=Math.min(t.min,s);return this.pixels=Math.min(this.pixels,s),o<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(a,Math.floor(this.pixels*Math.max(.5,o/this.target))),this.fast=0):o>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(s,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function jt(r,n=!1){if(!(r instanceof Float32Array)||r.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let e=r.length/11,t=1;for(;t<e*1.3;)t*=2;let o=new Uint32Array(t),s=new Uint32Array(e),a=new Uint32Array(r.buffer,r.byteOffset,r.length),c=n?a:new Uint32Array(a.length),f=0;for(let i=0;i<e;i++){let l=i*11,h=a[l];for(let u=1;u<11;u++)h=Math.imul(h^a[l+u],16777619);h=Math.imul(h^h>>>16,2146121005);let d=(h^h>>>15)&t-1;for(;o[d];){let u=(o[d]-1)*11,m=0;for(;m<11&&a[l+m]===c[u+m];)m++;if(m===11)break;d=d+1&t-1}if(!o[d]){o[d]=f+1;for(let u=0;u<11;u++)c[f*11+u]=a[l+u];f++}s[i]=o[d]-1}return{data:new Float32Array(c.buffer,c.byteOffset,f*11),indices:s}}function Ht(r){return r=r+16384&32767,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,(r|r<<1)&1431655765}function Wt(r){if(r.length%33)throw RangeError("Incomplete EDEN triangle");let n=new Map,e=new Int32Array(r.length/33),t=1;for(let c=2;c<r.length;c+=11)if(Math.abs(r[c])>64){t=1/6;break}for(let c=0;c<r.length;c+=33){let f=r[c+10],i=f>=7&&f<=14?Math.min(f,10):0,l=Math.floor((r[c]+r[c+11]+r[c+22])*t/3),h=Math.floor((r[c+2]+r[c+13]+r[c+24])*t/3),d=i?-i:Ht(l)|Ht(h)<<1;e[c/33]=d;let u=n.get(d);u||(u={key:d,special:i,first:0,count:0,cursor:0,x0:1/0,y0:1/0,z0:1/0,x1:-1/0,y1:-1/0,z1:-1/0,push:0},n.set(d,u)),u.count+=3;for(let m=c;m<c+33;m+=11){let p=r[m],v=r[m+1],x=r[m+2],g=Math.abs(r[m+9]),b=g*.96,y=i?.1:0;f===2&&v<2.6&&(u.push=Math.max(u.push,Math.min(.7,g*10))),u.x0=Math.min(u.x0,p-b),u.x1=Math.max(u.x1,p+b),u.y0=Math.min(u.y0,v-y),u.y1=Math.max(u.y1,v+y),u.z0=Math.min(u.z0,x),u.z1=Math.max(u.z1,x)}}let o=[...n.values()].sort((c,f)=>c.key-f.key),s=new Float32Array(r.length),a=0;for(let c of o)c.first=a,c.cursor=a*11,a+=c.count;for(let c=0;c<r.length;c+=33){let f=n.get(e[c/33]);for(let i=0;i<33;i++)s[f.cursor+i]=r[c+i];f.cursor+=33}return{data:s,clusters:o}}function Yt(r,n,e,t,o,s,a){let c=[],f=[];for(let l=0;l<6;l++){let h=l<4?t[l>>1]:l===4?1:-1,d=l>=4?0:l&1?-1:1,u=l<2?0:3;c.push([h*e[6]+d*e[u],h*e[7]+d*e[u+1],h*e[8]+d*e[u+2],l===5?418:.002])}let i;e:for(let l of r){if(l.special===10){if(a!==7)continue}else{if(l.special&&a&1<<l.special-7){i=void 0;continue}if(o<0&&l.y1<-.002)continue;let h=l.x0-n[0],d=l.x1-n[0],u=l.z0-n[2],m=l.z1-n[2],p=(o<0?-l.y1:l.y0)-n[1],v=(o<0?-l.y0:l.y1)-n[1],x=Math.max(0,h,-d),g=Math.max(0,u,-m);if(s){let b=Math.max(0,p,-v);if(x*x+b*b+g*g>262.01**2)continue}else if(l.push){let b=l.push*Math.max(0,1.451-Math.sqrt(x*x+g*g));h-=b,d+=b,u-=b,m+=b}for(let b=0;b<6;b++){let y=c[b];if(y[0]*(y[0]>0?d:h)+y[1]*(y[1]>0?v:p)+y[2]*(y[2]>0?m:u)+y[3]<0)continue e}}i&&l.first-i.first-i.count<=384?i.count=l.first+l.count-i.first:f.push(i={first:l.first,count:l.count})}return f}var Qe=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,jr=Qe+`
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
}`,Hr=Qe+`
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
}`,Wr=Qe+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function Zt(r){let n=r?.vertices,e=r?.indices;if(!(n instanceof Float32Array)||!n.length||n.length%4||!(e instanceof Uint32Array)||!e.length||e.length%3||!e.every(o=>o<n.length/4)||!n.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let t=0;for(let o=0;o<n.length;o+=4)t=Math.max(t,Math.hypot(n[o],n[o+1],n[o+2]));return t}async function Kt(r,n,{coarse:e=n.mesh,background:t}={}){let{mesh:o,count:s,data:a}=n,c=Math.max(Zt(o),Zt(e));if(!Number.isInteger(s)||s<1||s>1048576||!(a instanceof Float32Array)||a.length<s*12||!a.subarray(0,s*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let h=0;h<s*12;h+=12)if(a[h+3]<=0||Math.abs(Math.hypot(...a.subarray(h+4,h+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let f=await globalThis.navigator?.gpu?.requestAdapter();if(!f)throw Error("WebGPU unavailable");let i=await f.requestDevice(),l=i.queue;try{let m=function(I,N,_){let S=i.createBuffer({size:I,usage:N|(_?u.COPY_DST:0)});return _&&l.writeBuffer(S,0,_),S},A=function(I,N){return i.createBindGroup({layout:I.getBindGroupLayout(0),entries:N.map((_,S)=>({binding:S,resource:{buffer:_}}))})},P=function({lodPixels:I=6,...N}){if(V)throw Error("Renderer unavailable");let{width:_,height:S}=r;if(!Number.isFinite(I)||I<0||Math.max(_,S)>i.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let M=Ze(N,_,S,s);if(M.set([c*1.001,I,_],21),!M.every(Number.isFinite)||M[7]<=0||M[11]<=0||M[17]<=M[16])throw RangeError("Invalid projection");l.writeBuffer(p,0,M),(D?.width!==_||D?.height!==S)&&(D?.destroy(),D=i.createTexture({size:[_,S],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let B=i.createCommandEncoder();B.clearBuffer(g,4,4),B.clearBuffer(g,24,4);let C=B.beginComputePass();C.setPipeline(y),C.setBindGroup(0,F),C.dispatchWorkgroups(Math.ceil(M[19]/128)),C.end();let O=B.beginRenderPass({colorAttachments:[{view:h.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:D.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});O.setPipeline(E);for(let[q,H]of G.entries())O.setBindGroup(0,H.group),O.setVertexBuffer(0,H.vertices),O.setIndexBuffer(H.indices,"uint32"),O.drawIndexedIndirect(g,q*20);R&&(O.setPipeline(R),O.setBindGroup(0,z),O.draw(3)),O.end(),l.submit([B.finish()])},h=r.getContext("webgpu"),d=navigator.gpu.getPreferredCanvasFormat(),u=GPUBufferUsage;h.configure({device:i,format:d,alphaMode:"opaque"});let p=m(96,u.UNIFORM|u.COPY_DST),v=m(s*48,u.STORAGE,a.subarray(0,s*12)),x=[0,1].map(()=>m(s*4,u.STORAGE)),g=m(40,u.STORAGE|u.INDIRECT|u.COPY_SRC,new Uint32Array([o.indices.length,0,0,0,0,e.indices.length,0,0,0,0])),b=I=>i.createShaderModule({code:I}),y=await i.createComputePipelineAsync({layout:"auto",compute:{module:b(jr)}}),w=(I,N=!1)=>{let _=b(I);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:_,buffers:N?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:_,targets:[{format:d}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!N,depthCompare:N?"less-equal":"less"}})},E=await w(Hr),R=t?await w(Wr+t,!0):null,F=A(y,[p,v,...x,g]),z=R&&A(R,[p]),G=[o,e].map((I,N)=>({vertices:m(I.vertices.byteLength,u.VERTEX,I.vertices),indices:m(I.indices.byteLength,u.INDEX,I.indices),group:A(E,[p,v,x[N]])})),D,V=!1;return i.lost.then(()=>V=!0),P.inspect=async()=>{if(V)throw Error("Renderer unavailable");let I=m(40,u.MAP_READ|u.COPY_DST);try{let N=i.createCommandEncoder();N.copyBufferToBuffer(g,0,I,0,40),l.submit([N.finish()]),await I.mapAsync(GPUMapMode.READ);let _=new Uint32Array(I.getMappedRange());return{fine:_[1],coarse:_[6],submitted:_[1]+_[6],triangles:(_[1]*_[0]+_[6]*_[5])/3}}finally{I.destroy()}},P.dispose=()=>{V||(V=!0,h.unconfigure(),i.destroy())},P.lost=i.lost,P}catch(h){throw i.destroy(),h}}function Jt({height:r,fovY:n,pixels:e=6,segments:t=32,...o}){if(![r,n,e,t].every(c=>Number.isFinite(c)&&c>0)||n>=Math.PI||!Number.isSafeInteger(t))throw RangeError("Invalid projection or tile resolution");let s=r/(2*Math.tan(n/2)),a=Ue({...o,detail:s/(t*e)});for(let c of a.pages)c.pixelError=c.error*s/t;return a}var ke=class extends he{constructor({gl:n,side:e,capacity:t=144,concurrency:o=3,load:s,upload:a,release:c=()=>{},onError:f}){let i=t+o;if(![e,t,o].every(m=>Number.isSafeInteger(m)&&m>0)||![s,a,c].every(m=>typeof m=="function")||i>n.getParameter(n.MAX_ARRAY_TEXTURE_LAYERS)||e>n.getParameter(n.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=n.TEXTURE_2D_ARRAY,h=n.createTexture();if(!h)throw Error("Surface texture unavailable");let d=Array.from({length:i},(m,p)=>i-1-p);function u(m){let p=n.getParameter(n.TEXTURE_BINDING_2D_ARRAY);n.bindTexture(l,h);try{m()}finally{n.bindTexture(l,p)}}u(()=>{n.texStorage3D(l,1,n.RGBA8,e,e,i);for(let m of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(l,m,n.LINEAR);for(let m of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(l,m,n.CLAMP_TO_EDGE)}),super({capacity:t,concurrency:o,onError:f,async load(m,p){let v=await s(m,p);if(p.aborted)throw Error("Surface disposed");if(!(v.pixels instanceof Uint8Array)||v.pixels.length!==e*e*4)throw RangeError("Expected one RGBA8 page");let x=d.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return u(()=>n.texSubImage3D(l,0,0,0,x,e,e,1,n.RGBA,n.UNSIGNED_BYTE,v.pixels)),{mesh:a(m,v),layer:x,uv:[m.left,m.top,1/m.span,x]}}catch(g){throw d.push(x),g}},release({mesh:m,layer:p}){d.push(p),c(m)}}),this.texture=h,this.gl=n,this.textureBytes=i*e*e*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var et={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function $t(r,n,e){if(!r||Object.getPrototypeOf(r)!==Object.prototype)throw TypeError(e+" must be an object");for(let t of Object.keys(r))if(!n.includes(t))throw TypeError(e+"."+t+" is unknown")}function Qt(r,n){if(typeof r!="string"||!r.trim()||r.length>48||/[\x00-\x1f]/.test(r))throw TypeError(n+" must contain 1\u201348 printable characters")}function tt(r){if($t(r,["version","title","levels"],"game"),r.version!==1)throw TypeError("version must be 1");if(Qt(r.title,"title"),!Array.isArray(r.levels)||!r.levels.length||r.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[n,e]of r.levels.entries()){let t="levels["+n+"]";if($t(e,["name","color","map"],t),Qt(e.name,t+".name"),typeof e.color!="string"||!/^#[0-9a-f]{6}$/i.test(e.color))throw TypeError(t+".color needs #RRGGBB");let o=e.map;if(!Array.isArray(o)||o.length<3||o.length>12)throw RangeError(t+".map needs 3\u201312 rows");for(let[a,c]of o.entries())if(typeof c!="string"||c.length!==o[0].length||!/^[.#@*OX~E]{3,12}$/.test(c))throw TypeError(t+".map["+a+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let s=a=>o.join("").split(a).length-1;if(s("@")!==1||s("E")!==1)throw RangeError(t+" needs exactly one @ and one E");if(s("O")!==s("X")||s("O")>5)throw RangeError(t+" needs matching O and X counts, up to 5 pairs");if(s("*")>12)throw RangeError(t+" has more than 12 stars")}return r}function er(r,n){let e=tt(r).levels[n];if(!Number.isInteger(n)||n<0||!e)throw RangeError("Invalid level number");let t=e.map.join(""),o=e.map[0].length,s=i=>Array.from({length:t.length},(l,h)=>h).filter(l=>t[l]===i),a={player:t.indexOf("@"),cubes:s("O"),stars:s("*")};function c(i){return i.stars.length===0&&i.cubes.every(l=>t[l]==="X")}function f(i,l){if(!Object.hasOwn(et,l))throw TypeError("Use U, D, L or R");if(t[i.player]==="E")return i;let[h,d]=et[l],u=g=>g+h+d*o,m=g=>g%o+h<0||g%o+h>=o||!t[u(g)]||t[u(g)]==="#",{player:p,stars:v,cubes:x}=i;do{let g=u(p);if(m(p)||t[g]==="E"&&!c({stars:v,cubes:x}))break;if(x.includes(g)){let b=u(g);if(m(g)||t[b]==="E"||x.includes(b))break;x=x.map(y=>y===g?b:y).sort((y,w)=>y-w)}p=g,v.includes(p)&&(v=v.filter(b=>b!==p))}while(t[p]==="~");return p===i.player?i:{player:p,stars:v,cubes:x}}return{initial:a,open:c,step:f,won:i=>t[i.player]==="E"}}function tr(r,n,e){if(!Number.isInteger(e)||e<1||e>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let t=a=>a.player+"|"+a.cubes.join(",")+"|"+a.stars.join(","),o=new Set([t(n)]),s=[{s:n,moves:""}];for(let a=0;a<s.length;a++){let{s:c,moves:f}=s[a];if(r.won(c))return{status:"solved",moves:f,visited:o.size};for(let i of Object.keys(et)){let l=r.step(c,i);if(c===l)continue;let h=t(l);if(!o.has(h)){if(o.size>=e)return{status:"budget",visited:o.size};o.add(h),s.push({s:l,moves:f+i})}}}return{status:"impossible",visited:o.size}}function rr(r,n=0,e=5e4){let t=er(r,n);return tr(t,t.initial,e)}function nr(r,n=0){let e=er(r,n),t=[e.initial];function o(){let s=t.at(-1);return{player:s.player,cubes:[...s.cubes],stars:[...s.stars],moves:t.length-1,won:e.won(s),open:e.open(s)}}return{state:o,move(s){let a=t.at(-1),c=e.step(a,s);return a!==c&&t.push(c),o()},undo(){return t.length>1&&t.pop(),o()},reset(){return t.length=1,o()},hint(s=1e4){return tr(e,t.at(-1),s)}}}var ie=(r,n,e)=>Math.max(n,Math.min(e,r));function xe(r,n,e){if(!Array.isArray(r)||r.length!==n)throw new TypeError(e+" must have length "+n);for(let t of r)if(!Number.isFinite(t))throw new TypeError(e+" must be finite")}function or(r,n,e){if(xe(r,2,"position"),xe(n,2,"delta"),!Number.isFinite(e)||e<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...n)))throw new RangeError("delta length overflow")}function ir(r){let{x:n,z:e,w:t,d:o}=r??{};xe([n,e,t,o],4,"box.x,z,w,d");let s=[n-t/2,e-o/2,n+t/2,e+o/2];if(xe(s,4,"box edges"),s[0]>=s[2]||s[1]>=s[3])throw new RangeError("box.w and box.d must be positive");return s}function rt(r,n,e,[t,o,s,a]){let c=r-ie(r,t,s),f=n-ie(n,o,a),i=Math.hypot(c,f);if(i)return[i-e,c/i,f/i];let l=Math.min(r-t,s-r,n-o,a-n);return l===r-t?[-l-e,-1,0]:l===s-r?[-l-e,1,0]:[-l-e,0,l===n-o?-1:1]}function ar(r,n,e,t,o,s){let[a,c,f,i]=s;if(Math.max(r,r+e)<a-o||Math.min(r,r+e)>f+o||Math.max(n,n+t)<c-o||Math.min(n,n+t)>i+o)return null;let l=Math.hypot(e,t),[h,d,u]=rt(r,n,o,s);if(h<=0)return h<-1e-11||e*d+t*u<-Number.EPSILON*8*l?{t:0,normal:[d,u]}:null;if(!l)return null;if(e){let v=((e>0?a-o:f+o)-r)/e,x=n+v*t;if(v>=0&&v<=1&&x>=c&&x<=i)return{t:v,normal:[e>0?-1:1,0]}}if(t){let v=((t>0?c-o:i+o)-n)/t,x=r+v*e;if(v>=0&&v<=1&&x>=a&&x<=f)return{t:v,normal:[0,t>0?-1:1]}}let m=e/l,p=t/l;for(let v of[-1,1])for(let x of[-1,1]){let g=(v<0?a:f)-r,b=(x<0?c:i)-n,y=m*b-p*g;if(Math.abs(y)>=o)continue;let w=Math.sqrt((o-Math.abs(y))*(o+Math.abs(y))),E=(m*g+p*b-w)/l;if(E<-1e-11/l||E>1)continue;let R=p*y-m*w,A=-m*y-p*w;if(R*v>=0&&A*x>=0)return{t:Math.max(0,E),normal:[R/o,A/o]}}return null}function sr(r,n,e,t){return or(r,n,e),ar(...r,...n,e,ir(t))}function Yr(r,n,e,t,[o,s,a,c]){r=ie(r,o,a),n=ie(n,s,c);for(let f=0;f<16;f++){let i=!1;for(let l of t){let[h,d,u]=rt(r,n,e,l);if(h>=-1e-11)continue;let[m,p,v,x]=l,g=Math.sqrt(e*e-(n-ie(n,p,x))**2),b=Math.sqrt(e*e-(r-ie(r,m,v))**2),y=1/0,w=1/0,E;for(let[R,A]of[[r-h*d,n-h*u],[m-g,n],[v+g,n],[r,p-b],[r,x+b]]){if(R<o||R>a||A<s||A>c)continue;let F=Math.hypot(R-r,A-n),z=0;for(let G of t)rt(R,A,e,G)[0]<-1e-11&&z++;(z<y||z===y&&F<w)&&(y=z,w=F,E=[R,A])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[r,n]=E,i=!0}if(!i)return[r,n]}throw new RangeError("could not resolve initial wall overlap")}function De(r,n,e,t,o=[-12,-9,12,9]){if(or(r,n,e),xe(o,4,"bounds"),!Array.isArray(t))throw new TypeError("boxes must be an array");let s=Array.from(t,ir),a=o[0]+e,c=o[1]+e,f=o[2]-e,i=o[3]-e;if(a>f||c>i)throw new RangeError("circle cannot fit in bounds");let[l,h]=Yr(...r,e,s,[a,c,f,i]),[d,u]=n;for(let m=0;m<12&&(d||u);m++){let p=1,v=0,x=0;if(d){let b=((d>0?f:a)-l)/d;b<p&&(p=b,v=d>0?-1:1)}if(u){let b=((u>0?i:c)-h)/u;b<p&&(p=b,v=0,x=u>0?-1:1)}for(let b of s){let y=ar(l,h,d,u,e,b);y&&y.t<p&&(p=y.t,[v,x]=y.normal)}if(l=ie(l+p*d,a,f),h=ie(h+p*u,c,i),p===1)break;let g=(u*v-d*x)*(1-p);d=-x*g,u=v*g}return[l,h]}var cr={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var ce=.34,se=60,lr=8*1024**2;function L(r,n,e){if(!r)throw Object.assign(new TypeError(n+": "+e),{path:n})}function nt(r,n,e){L(r&&typeof r=="object"&&!Array.isArray(r),n,"expected object");for(let t of e)L(Object.hasOwn(r,t),n+"."+t,"missing field");for(let t of Object.keys(r))L(e.includes(t),n+"."+t,"unknown field")}function Q(r,n,e,t){return L(Number.isFinite(r)&&r>=e&&r<=t,n,"expected number from "+e+" to "+t),r}function Kr(r){if(r===null)return null;L(typeof r=="string"&&r.length<=4*Math.ceil(lr/3)&&r.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(r),"model","expected base64 GLB up to 8 MiB");let n;try{let e=atob(r);if(e.length>lr||btoa(e)!==r)throw Error();let t=new Uint8Array(e.length);for(let f=0;f<e.length;f++)t[f]=e.charCodeAt(f);let o=new DataView(t.buffer),s=f=>o.getUint32(f,!0),a=20+s(12);if(s(0)!==1179937895||s(4)!==2||s(8)!==t.length||s(16)!==1313821514||a%4||s(a+4)!==5130562||s(a)%4||a+8+s(a)!==t.length)throw Error();n=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(t.subarray(20,a)));let c=n.buffers[0].byteLength;if(!Number.isSafeInteger(c)||c<=0||Math.ceil(c/4)*4!==s(a))throw Error()}catch{L(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return L(n.asset?.version==="2.0"&&Array.isArray(n.buffers)&&n.buffers.length===1&&n.buffers[0].uri===void 0&&!n.extensionsRequired?.length&&Array.isArray(n.meshes)&&n.meshes.length&&Array.isArray(n.images??[])&&(n.images??[]).every(e=>e?.uri===void 0&&Number.isInteger(e?.bufferView)&&n.bufferViews?.[e.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),r}function ot(r,n,e){Q(r.x,e+".x",-12+ce,12-ce),Q(r.z,e+".z",-9+ce,9-ce);for(let t of n)L(Math.hypot(Math.max(0,Math.abs(r.x-t.x)-t.w/2),Math.max(0,Math.abs(r.z-t.z)-t.d/2))>=ce-1e-12,e,"too close to wall "+t.id)}function Be(r){nt(r,"$",["format","title","objects","model"]);let{format:n,title:e,objects:t,model:o}=r;L(n==="ag-play-1","format","expected ag-play-1"),L(typeof e=="string"&&e.length<=80&&e.trim()&&!/[\x00-\x1f\x7f]/.test(e),"title","expected 1\u201380 printable characters"),L(Array.isArray(t)&&t.length<=128,"objects","expected array of up to 128 objects");let s=new Set,a=Array.from(t,(f,i)=>{let l="objects["+i+"]",h=f?.kind;L(["spawn","exit","wall","light","sentry"].includes(h),l+".kind","invalid object kind");let d=["id","kind","x","z"];return h==="wall"&&d.push("w","d"),h==="sentry"&&d.push("axis","range","speed"),nt(f,l,d),L(typeof f.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(f.id)&&!s.has(f.id),l+".id","invalid or duplicate ID"),s.add(f.id),Q(f.x,l+".x",-12,12),Q(f.z,l+".z",-9,9),h==="wall"&&(Q(f.w,l+".w",.2,24),Q(f.d,l+".d",.2,18),L(Math.abs(f.x)+f.w/2<=12&&Math.abs(f.z)+f.d/2<=9,l,"wall extends outside arena")),h==="sentry"&&(ot(f,[],l),L(["x","z"].includes(f.axis),l+".axis","expected x or z"),Q(f.range,l+".range",0,12),Q(f.speed,l+".speed",.1,6),L(Math.abs(f[f.axis])+f.range+ce<=(f.axis==="x"?12:9),l+".range","patrol leaves arena")),Object.fromEntries(d.map(u=>[u,f[u]]))}),c=a.filter(f=>f.kind==="wall");a.forEach((f,i)=>{f.kind!=="wall"&&f.kind!=="sentry"&&ot(f,c,"objects["+i+"]")});for(let f of["spawn","exit","light"]){let i=a.filter(l=>l.kind===f).length;L(f==="light"?i>=1&&i<=24:i===1,"objects",f==="light"?"expected 1\u201324 lights":"expected one "+f)}return{format:n,title:e,objects:a,model:Kr(o)}}function fr(){return Be(cr)}function ur(r){let{objects:n}=Be(r),e=g=>n.filter(b=>b.kind===g),[t]=e("spawn"),[o]=e("exit"),s=e("wall"),a=e("light"),c=e("sentry"),f=JSON.stringify(n),i;function l(){return i={x:t.x,z:t.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},d()}function h(g=i.tick){return c.map(({id:b,x:y,z:w,axis:E,range:R,speed:A})=>{let F={id:b,x:y,z:w};return F[E]+=Math.sin(g/se*A)*R,F})}function d(){let{held:g,...b}=i;return{...b,lights:[...i.lights],sentries:h(),dash:i.dash/se,cooldown:i.cooldown/se,grace:i.grace/se}}function u(g,b){return Math.hypot(g.x-i.x,g.z-i.z)<=b}function m(g,b){let y=h(i.tick-1);return h().some((w,E)=>{let R=g-y[E].x,A=b-y[E].z,F=i.x-w.x-R,z=i.z-w.z-A,G=F*F+z*z,D=G?Math.max(0,Math.min(1,-(R*F+A*z)/G)):0;return Math.hypot(R+D*F,A+D*z)<=.75})}function p({x:g=0,z:b=0,dash:y=!1}={}){if(i.won)return d();Q(g,"input.x",-1,1),Q(b,"input.z",-1,1),L(typeof y=="boolean","input.dash","expected boolean"),i.tick++,i.cooldown&&i.cooldown--,!i.dash&&(g||b)&&(i.yaw=Math.atan2(g,b)),y&&!i.held&&!i.cooldown&&(i.dash=12,i.cooldown=60),i.held=y;let w=5/se/Math.max(1,Math.hypot(g,b)),E=i.dash?[Math.sin(i.yaw)*15/se,Math.cos(i.yaw)*15/se]:[g*w,b*w],R=i.x,A=i.z;if([i.x,i.z]=De([i.x,i.z],E,ce,s),!i.dash&&!i.grace&&m(R,A)){let F=a.find(z=>z.id===i.lights.at(-1))??t;i.x=F.x,i.z=F.z,i.deaths++,i.grace=90,i.cooldown=0}else{i.dash&&i.dash--,i.grace&&i.grace--;for(let F of a)!i.lights.includes(F.id)&&u(F,.8)&&i.lights.push(F.id);i.won=i.lights.length===a.length&&u(o,1)}return d()}function v(){return{format:"ag-play-save-1",layout:f,...i,lights:[...i.lights]}}function x(g){nt(g,"snapshot",Object.keys(v())),L(g.format==="ag-play-save-1"&&g.layout===f,"snapshot.layout","different save format or level"),ot(g,s,"snapshot"),Q(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[y,w]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))Q(g[y],"snapshot."+y,0,w),L(Number.isSafeInteger(g[y]),"snapshot."+y,"expected integer");L(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),L(typeof g.held=="boolean","snapshot.held","expected boolean");let b=g.lights;if(L(Array.isArray(b)&&b.length<=a.length&&new Set(b).size===b.length&&Array.from(b).every(y=>a.some(w=>w.id===y)),"snapshot.lights","expected unique light IDs"),L(typeof g.won=="boolean"&&(!g.won||b.length===a.length&&Math.hypot(o.x-g.x,o.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&L(g.x===t.x&&g.z===t.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!b.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),L(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let y=60-g.cooldown;L(y<g.tick&&(y>0||g.held)&&(g.grace===0||y<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return i=Object.fromEntries(Object.keys(i).map(y=>[y,g[y]])),i.lights=[...b],d()}return l(),{step:p,state:d,reset:l,snapshot:v,restore:x}}function Jr(r,n=[]){return yt(r,n,We)}return vr($r);})();
