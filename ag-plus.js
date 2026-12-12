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
var AGPlus=(()=>{var zt=Object.defineProperty;var Dn=Object.getOwnPropertyDescriptor;var On=Object.getOwnPropertyNames;var Gn=Object.prototype.hasOwnProperty;var dr=(e,n)=>{for(var t in n)zt(e,t,{get:n[t],enumerable:!0})},qn=(e,n,t,r)=>{if(n&&typeof n=="object"||typeof n=="function")for(let i of On(n))!Gn.call(e,i)&&i!==t&&zt(e,i,{get:()=>n[i],enumerable:!(r=Dn(n,i))||r.enumerable});return e};var Vn=e=>qn(zt({},"__esModule",{value:!0}),e);var lo={};dr(lo,{AnimationClip:()=>ct,Clock:()=>st,Cluster:()=>_e,FrameBudget:()=>ut,Instances:()=>rt,PhysicsWorld:()=>xe,Resolution:()=>ot,ResourceCache:()=>Et,Runtime:()=>Le,Scene:()=>pe,SceneClip:()=>Ae,Simulation:()=>it,Skeleton:()=>at,TileStream:()=>ke,VirtualSurface:()=>At,basis:()=>de,bindActions:()=>rn,biomeGLSL:()=>Gr,biomeTexture:()=>Or,blendPoses:()=>kr,boxGeometry:()=>dt,cameraRay:()=>ln,clusterScene:()=>xn,compileScene:()=>nn,createAdventure:()=>Bn,createBlueprint:()=>Nn,createEngine:()=>on,createIndirectRenderer:()=>En,createMeshRenderer:()=>Fr,createOrbitalRenderer:()=>Ir,createPathTracer:()=>Lr,createRenderer:()=>fo,createStage:()=>vt,decodeGLB:()=>Ct,depthPages:()=>Dr,exampleAdventure:()=>Ln,importGLB:()=>Qr,indexMesh:()=>gn,loadModel:()=>en,moveCircle:()=>Rt,pick:()=>mn,prepareGeometry:()=>an,radianceGLSL:()=>lt,random:()=>et,raycast:()=>Ar,screenRay:()=>Tr,selectScreenTiles:()=>Tn,selectTiles:()=>ft,skinPositions:()=>zr,solveBlueprint:()=>In,sphereGeometry:()=>pt,spring:()=>wr,spriteBatch:()=>Br,stats:()=>Rr,streamGLB:()=>Nr,surfaceBuffer:()=>Cr,sweepCircleBox:()=>kn,sweepSphere:()=>Er,validateAdventure:()=>Mt,validateBlueprint:()=>Qt,visibleRanges:()=>vn});var _e=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(n,t,r,i=0){let s=[n,t,r];for(let o=0;o<3;o++)this.lo[o]=Math.min(this.lo[o],s[o]),this.hi[o]=Math.max(this.hi[o],s[o]);return this.v.push(n,t,r,i),this.v.length/4-1}quad(n,t,r,i){this.i.push(n,t,r,n,r,i)}finish(){let n=this.lo.map((t,r)=>(this.hi[r]+t)/2);return{center:n,extent:n.map((t,r)=>this.hi[r]-t),radius:Math.hypot(...n.map((t,r)=>this.hi[r]-t)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function de(e,n){let t=Math.sin(e),r=Math.cos(e),i=Math.sin(n),s=Math.cos(n);return[r,0,-t,-t*i,s,-r*i,t*s,i,r*s]}function et(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function tt(e,n,t){let r=e.slice(6),i=[[...r,-.08],[-r[0],-r[1],-r[2],450]];for(let s of[-1,1])i.push([...r.map((o,a)=>o*n+s*e[a]),0],[...r.map((o,a)=>o*t+s*e[a+3]),0]);return i}function Ue(e,n,t,r){let i=e.center,s=e.extent,o=i[0]-n[0],a=r*i[1]-n[1],f=i[2]-n[2];for(let l of t)if(l[0]*o+l[1]*a+l[2]*f+l[3]+Math.abs(l[0])*s[0]+Math.abs(l[1])*s[1]+Math.abs(l[2])*s[2]<-1e-4)return!1;return!0}function pr(e,n){if(e.length!==n)return!1;for(let t=0;t<n;t++)if(!Number.isFinite(e[t])||!Number.isFinite(Math.fround(e[t])))return!1;return!0}var rt=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(n=64){if(!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid page size");let{center:t,extent:r}=this.mesh,i=this.data,s=(a,f,l,d,h,u,c)=>{let m=i[h+d]+i[h+3]*(a*t[0]+f*t[1]+l*t[2]),p=i[h+3]*(Math.abs(a)*r[0]+Math.abs(f)*r[1]+Math.abs(l)*r[2])+.001;u[d]=Math.min(u[d],m-p),c[d]=Math.max(c[d],m+p)},o=[];for(let a=0;a<this.count;a+=n){let f=Math.min(this.count,a+n),l=[1/0,1/0,1/0],d=[-1/0,-1/0,-1/0];for(let h=12*a;h<12*f;h+=12){let u=i[h+4],c=i[h+5],m=i[h+6],p=i[h+7];s(1-2*(c*c+m*m),2*(u*c-p*m),2*(u*m+p*c),0,h,l,d),s(2*(u*c+p*m),1-2*(u*u+m*m),2*(c*m-p*u),1,h,l,d),s(2*(u*m-p*c),2*(c*m+p*u),1-2*(u*u+c*c),2,h,l,d)}o.push({start:a,count:f-a,center:l.map((h,u)=>(h+d[u])*.5),extent:l.map((h,u)=>(d[u]-h)*.5)})}return this.pages=o,this}constructor(n,t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected positive instance capacity");this.mesh=n,this.data=new Float32Array(t*12)}clear(){return this.pages=null,this.count=0,this}add(n,t=1,r=[0,0,0,1],i=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let o=Math.hypot(...r);if(!pr(n,3)||!pr(i,4)||r.length!==4||!(o>0)||!Number.isFinite(o)||!Number.isFinite(t)||!(Math.fround(t)>0)||!Number.isFinite(Math.fround(t)))throw RangeError("Invalid transform");this.pages=null,this.data.set(n,s),this.data[s+3]=t;for(let a=0;a<4;a++)this.data[s+4+a]=r[a]/o;return this.data.set(i,s+8),this.count++,this}};function mr(e,n){let t=e.createVertexArray();e.bindVertexArray(t);function r(l,d,h){let u=e.createBuffer();return e.bindBuffer(l,u),e.bufferData(l,d,h),u}let i=r(e.ARRAY_BUFFER,n.mesh.vertices,e.STATIC_DRAW),s=r(e.ELEMENT_ARRAY_BUFFER,n.mesh.indices,e.STATIC_DRAW);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let o=r(e.ARRAY_BUFFER,n.data.byteLength,e.DYNAMIC_DRAW);for(let l=1;l<=3;l++)e.enableVertexAttribArray(l),e.vertexAttribDivisor(l,1);e.bindVertexArray(null);let a=null,f=-1;return{upload(l=!0){return l&&n.pages&&n.pages===a?0:(e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferSubData(e.ARRAY_BUFFER,0,n.data,0,n.count*12),a=n.pages,n.count*48)},draw(l,d,h,u){e.bindVertexArray(t),e.bindBuffer(e.ARRAY_BUFFER,o);function c(b,y){if(f!==b){for(let g=1;g<=3;g++)e.vertexAttribPointer(g,4,e.FLOAT,!1,48,b*48+(g-1)*16);f=b}e.drawElementsInstanced(e.TRIANGLES,n.mesh.indices.length,e.UNSIGNED_INT,0,y),u.calls++,u.submitted+=y,u.triangles+=y*n.mesh.indices.length/3}if(!n.pages||!d){c(0,n.count);return}let m=0,p=0;for(let b of n.pages)Ue(b,l,d,h)?(p||(m=b.start),p+=b.count):p&&(c(m,p),p=0);p&&c(m,p)},dispose(){e.deleteVertexArray(t);for(let l of[i,s,o])e.deleteBuffer(l)}}}var gr=`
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
}`,br=`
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
}`;function yr(e,n,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!r)throw Error("WebGL2 unavailable");let i=[],s=!1;function o(C,ie){let Y=r.createProgram();for(let[Q,he]of[[r.VERTEX_SHADER,C],[r.FRAGMENT_SHADER,ie]]){let oe=r.createShader(Q);if(r.shaderSource(oe,t.header+he),r.compileShader(oe),!r.getShaderParameter(oe,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(oe));r.attachShader(Y,oe),r.deleteShader(oe)}if(r.linkProgram(Y),!r.getProgramParameter(Y,r.LINK_STATUS))throw Error(r.getProgramInfoLog(Y));let be={};for(let Q of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])be[Q]=r.getUniformLocation(Y,Q);return{p:Y,...be}}let a=t.particleVertex&&o(t.particleVertex,t.particleFragment),f=new Float32Array(16),l=new Float32Array(12),d=new Float32Array(24),h=new Float32Array(24),u=new Float32Array(24),c=o(t.screen,t.sky),m=o(t.mesh,t.rock),p=o(t.waterVertex,t.sea),b=o(t.screen,t.composite),y=et(34),g=r.createTexture();r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,g),r.texImage2D(r.TEXTURE_2D,0,r.RG8,256,256,0,r.RG,r.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>y()*256)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.activeTexture(r.TEXTURE0);function v(C=!0,ie=!1){let Y=r.createTexture(),be=r.createFramebuffer(),Q=ie?r.createTexture():C?r.createRenderbuffer():null;r.bindTexture(r.TEXTURE_2D,Y),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR);for(let he of[r.TEXTURE_WRAP_S,r.TEXTURE_WRAP_T])r.texParameteri(r.TEXTURE_2D,he,r.CLAMP_TO_EDGE);return{t:Y,fb:be,depth:Q,dispose(){r.deleteTexture(Y),r.deleteFramebuffer(be),ie?r.deleteTexture(Q):C&&r.deleteRenderbuffer(Q)},size(he,oe){if(r.bindTexture(r.TEXTURE_2D,Y),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,he,oe,0,r.RGBA,r.UNSIGNED_BYTE,null),r.bindFramebuffer(r.FRAMEBUFFER,be),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Y,0),ie){r.bindTexture(r.TEXTURE_2D,Q),r.texImage2D(r.TEXTURE_2D,0,r.DEPTH_COMPONENT24,he,oe,0,r.DEPTH_COMPONENT,r.UNSIGNED_INT,null);for(let Ft of[r.TEXTURE_MIN_FILTER,r.TEXTURE_MAG_FILTER])r.texParameteri(r.TEXTURE_2D,Ft,r.NEAREST);r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Q,0)}else C&&(r.bindRenderbuffer(r.RENDERBUFFER,Q),r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_COMPONENT24,he,oe),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,Q));if(r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let x=v(),w=v(!0,!!a),E,T,A=r.createVertexArray();r.bindVertexArray(A);let M=0,R=0,_=n.map(C=>{let ie={center:C.center,extent:C.extent,radius:C.radius,count:C.indices.length,start:M*4};return M+=C.indices.length,R+=C.vertices.length,ie}),F=new Float32Array(R),N=new Uint32Array(M),I=0,U=0;for(let C of n){F.set(C.vertices,I);for(let ie of C.indices)N[U++]=ie+I/4;I+=C.vertices.length}function z(C,ie){let Y=r.createBuffer();i.push(Y),r.bindBuffer(C,Y),r.bufferData(C,ie,r.STATIC_DRAW)}z(r.ARRAY_BUFFER,F),z(r.ELEMENT_ARRAY_BUFFER,N),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let k=r.getExtension("WEBGL_multi_draw"),B=new Int32Array(_.length),L=new Int32Array(_.length),O=null,D=null,q=0,G=0,W=!1,ue=new Map,De;function ne({eye:C,yaw:ie,pitch:Y,fov:be,time:Q,night:he,cull:oe=!0,cache:Ft=!0,effects:nr=!1,impacts:ir=[],instances:It=[],instancePaging:or=!0,lights:Ee=[]}){if(s)throw Error("Renderer disposed");let ee=e.width,K=e.height,$e=de(ie,Y),Ne=Math.tan(be*.5),sr=Ne*ee/K;(E!==ee||T!==K)&&(x.size(ee>>1,K>>1),w.size(ee,K),E=ee,T=K);let ar=0,Oe=0,cr=0;if(Ee.length>4)throw RangeError("At most four point lights");for(let P=0;P<Ee.length;P++){let{position:V,radius:Z,color:kt}=Ee[P];if(!(Z>0)||!Number.isFinite(Z)||V.length!==3||kt.length!==3||!V.every(Number.isFinite)||!kt.every(Number.isFinite))throw RangeError("Invalid point light");f.set(V,4*P),f[4*P+3]=1/(Z*Z),l.set(kt,3*P)}let Ge=0,Ze=nr&&a?Math.min(6,ir.length):0;for(let P=0;P<Ze;P++){let V=ir[P];d.set(V.point,4*P),d[4*P+3]=Q-V.start,u.set(V.normal,4*P),u[4*P+3]=V.kind,V.kind===0&&(h.set(V.point,4*Ge),h[4*Ge+3]=Q-V.start,Ge++)}function Je(P,V){r.useProgram(P.p),P.lampCount&&(r.uniform1i(P.lampCount,Ee.length),Ee.length&&(r.uniform4fv(P.lamps,f),r.uniform3fv(P.radiance,l))),P===p?(r.uniform1i(P.impactCount,Ge),Ge&&r.uniform4fv(P.sources,h)):P===a&&Ze&&(r.uniform4fv(P.sources,d),r.uniform4fv(P.normals,u)),r.uniform1i(P.noiseMap,1),r.uniform1i(P.tex,0),r.uniform3fv(P.eye,C),r.uniformMatrix3fv(P.basis,!1,$e),r.uniform2f(P.lens,sr,Ne),r.uniform1f(P.flip,V),r.uniform1f(P.time,Q),r.uniform1f(P.phase,he)}function Nt(P,V){Je(P,V),r.bindVertexArray(null),r.drawArrays(r.TRIANGLES,0,3),Oe++}let fr=[...C,ie,Y,be,he,ee,K,oe].join(",");for(let[P,V]of ue)It.includes(P)||(V.dispose(),ue.delete(P));let Se={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},Qe=0;for(let P of It)P.count&&(De??=o(gr,t.instanceFragment??br),ue.has(P)||ue.set(P,mr(r,P)),Se.uploadedBytes+=ue.get(P).upload(or),Se.possible+=2*P.count,Qe+=P.mesh.indices.length/3*P.count);let qe=!Qe&&!Ee.length&&Ft&&O===fr;O=Qe||Ee.length?null:fr;let St=tt($e,sr,Ne),lr=Math.max(1,Math.min(K>>1,Math.ceil((.5-.5*Math.tan(Y)/Ne+.133)*(K>>1))+2)),_t=St.slice(),Cn=Ne*(2*lr/(K>>1)-1);if(_t[3]=[...$e.slice(6).map((P,V)=>P*Cn-$e[V+3]),1e-4],!qe)for(let P of[-1,1]){r.bindTexture(r.TEXTURE_2D,null),r.bindFramebuffer(r.FRAMEBUFFER,P<0?x.fb:w.fb),r.viewport(0,0,P<0?ee>>1:ee,P<0?K>>1:K),oe&&P<0&&(r.enable(r.SCISSOR_TEST),r.scissor(0,0,ee>>1,lr)),r.clear(r.DEPTH_BUFFER_BIT),r.enable(r.DEPTH_TEST),r.bindVertexArray(A),Je(m,P),r.enable(r.CULL_FACE),r.frontFace(P>0?r.CCW:r.CW);let V=0;for(let Z of _)oe&&!Ue(Z,C,P<0?_t:St,P)||(cr++,ar+=Z.count/3,V&&B[V-1]+L[V-1]*4===Z.start?L[V-1]+=Z.count:(B[V]=Z.start,L[V++]=Z.count));if(V&&k)k.multiDrawElementsWEBGL(r.TRIANGLES,L,0,r.UNSIGNED_INT,B,0,V),Oe++;else for(let Z=0;Z<V;Z++)r.drawElements(r.TRIANGLES,L[Z],r.UNSIGNED_INT,B[Z]),Oe++;if(r.disable(r.CULL_FACE),Qe){Je(De,P);for(let Z of It)Z.count&&ue.get(Z).draw(C,oe&&or?P<0?_t:St:null,P,Se)}r.depthFunc(r.LEQUAL),Nt(c,P),r.depthFunc(r.LESS),r.disable(r.SCISSOR_TEST)}qe&&(r.bindFramebuffer(r.FRAMEBUFFER,w.fb),r.enable(r.DEPTH_TEST)),r.depthMask(!1),r.bindTexture(r.TEXTURE_2D,x.t),Nt(p,1),r.depthMask(!0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.disable(r.DEPTH_TEST),r.bindTexture(r.TEXTURE_2D,w.t),r.useProgram(b.p),r.uniform2f(b.px,1/ee,1/K);let ur=Math.max(0,Math.min(K,Math.ceil(K*(.5-.5*Math.tan(Y)/Ne))+19));qe||(W=!1);let hr=qe&&ur<K*.78;hr&&(D||(D=v(!1)),(q!==ee||G!==K)&&(D.size(ee,K),q=ee,G=K),r.bindFramebuffer(r.FRAMEBUFFER,D.fb),r.bindTexture(r.TEXTURE_2D,w.t),W&&(r.enable(r.SCISSOR_TEST),r.scissor(0,0,ee,ur))),Nt(b,1),hr&&(r.disable(r.SCISSOR_TEST),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.blitFramebuffer(0,0,ee,K,0,0,ee,K,r.COLOR_BUFFER_BIT,r.NEAREST),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),W=!0);let Ut=0;return nr&&a&&(Je(a,1),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,w.depth),r.uniform1i(a.surfaceDepth,2),r.uniform1f(a.viewportHeight,K),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),Ut=3072+Ze*1024,r.drawArrays(r.POINTS,0,Ut),Oe++,r.disable(r.BLEND),r.bindTexture(r.TEXTURE_2D,null),r.activeTexture(r.TEXTURE0)),{points:Ut,active:Ze,cached:qe,dynamicTriangles:Se.triangles,instanceStats:Se,triangles:ar,batches:Oe+Se.calls,visible:cr,available:_.length*2,fullTriangles:M*2/3,multidraw:!!k}}return ne.releaseInstances=()=>{for(let C of ue.values())C.dispose();ue.clear()},ne.dispose=()=>{if(!s){s=!0,ne.releaseInstances(),r.useProgram(null),r.bindVertexArray(null),r.deleteVertexArray(A);for(let C of i)r.deleteBuffer(C);for(let C of[w,x,D])C?.dispose();for(let C of[a,De,m,p,c,b])C&&r.deleteProgram(C.p);r.deleteTexture(g)}},ne}var Pt={};dr(Pt,{composite:()=>Jn,header:()=>jn,mesh:()=>Yn,particleFragment:()=>vr,particleVertex:()=>xr,ray:()=>nt,rock:()=>Kn,screen:()=>Wn,sea:()=>Zn,sky:()=>Hn,waterVertex:()=>$n});var xr=`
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
}`,vr=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var jn=`#version 300 es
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
`,Wn=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,nt=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Hn=nt+`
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
}`,Yn=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Kn=`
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
}`,$n=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Zn=nt+`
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
}`,Jn=nt+`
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
}`;var it=class{tick=0;pending=0;dropped=0;constructor(n,{hz:t=60,capacity:r=3600,playback:i=null}={}){if(typeof n!="function"||!Number.isSafeInteger(t)||t<1||t>1e3||!Number.isSafeInteger(r)||r<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==r||i.includes(-128)))throw TypeError("Invalid replay");this.step=n,this.hz=t,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(r)}get done(){return this.tick===this.tape.length}advance(n,t=0){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let r=Math.min(n,.25);this.dropped+=n-r,this.pending+=r*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof t=="function"?t(this.tick):t;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function wr(e,n,t,r,i){let s=e-t,o=n+r*s,a=Math.exp(-r*i);return[t+(s+i*o)*a,(n-r*i*o)*a]}function Er(e,n,t,r){if(!Number.isFinite(r)||r<0)throw RangeError("Invalid radius");let i=n[0]-e[0],s=n[1]-e[1],o=n[2]-e[2],a=e[0]-t[0],f=e[1]-t[1],l=e[2]-t[2],d=i*i+s*s+o*o,h=i*a+s*f+o*l,u=a*a+f*f+l*l-r*r;if(u<=0)return 0;let c=s*l-o*f,m=o*a-i*l,p=i*f-s*a,b=d*r*r-(c*c+m*m+p*p);if(h>=0||b<0)return null;let y=u/(-h+Math.sqrt(b));return y<=1?y:null}function Tr({yaw:e,pitch:n,fov:t},r,i,s){let o=de(e,n),a=Math.tan(t*.5),f=(2*i-1)*a*r,l=(1-2*s)*a,d=Math.hypot(f,l,1);return[0,1,2].map(h=>(o[h]*f+o[h+3]*l+o[h+6])/d)}function Qn({center:e,extent:n},t,r,i){let s=0,o=i;for(let a=0;a<3;a++){let f=e[a]-t[a];if(Math.abs(r[a])<1e-10){if(Math.abs(f)>n[a]+1e-5)return!1;continue}let l=(f-n[a]-1e-5)/r[a],d=(f+n[a]+1e-5)/r[a];if(s=Math.max(s,Math.min(l,d)),o=Math.min(o,Math.max(l,d)),o<s)return!1}return!0}function Ar(e,n,t,r=450){let i=null,s=Math.hypot(t[0],t[1],t[2]);if(!(s>0)||!Number.isFinite(s))return null;let o=t[0]/s,a=t[1]/s,f=t[2]/s,l=[o,a,f];for(let d of e){if(!Qn(d,n,l,r))continue;let{vertices:h,indices:u}=d;for(let c=0;c<u.length;c+=3){let m=4*u[c],p=4*u[c+1],b=4*u[c+2],y=h[p]-h[m],g=h[p+1]-h[m+1],v=h[p+2]-h[m+2],x=h[b]-h[m],w=h[b+1]-h[m+1],E=h[b+2]-h[m+2],T=a*E-f*w,A=f*x-o*E,M=o*w-a*x,R=y*T+g*A+v*M,_=Math.abs(y*T)+Math.abs(g*A)+Math.abs(v*M);if(Math.abs(R)<=8*Number.EPSILON*_)continue;let F=n[0]-h[m],N=n[1]-h[m+1],I=n[2]-h[m+2],U=(T*F+A*N+M*I)/R;if(U<0||U>1)continue;let z=N*v-I*g,k=I*y-F*v,B=F*g-N*y,L=(o*z+a*k+f*B)/R;if(L<0||U+L>1)continue;let O=(x*z+w*k+E*B)/R;if(O<.08||O>=r)continue;let D=[g*E-v*w,v*x-y*E,y*w-g*x],q=Math.hypot(...D)*Math.sign(R);r=O,i={distance:O,normal:D.map(G=>G/q),material:h[m+3],point:l.map((G,W)=>n[W]+O*G)}}}return i}function Rr(e){if(!e.length)return null;let n=[...e].sort((r,i)=>r-i),t=e.reduce((r,i)=>r+i,0)/e.length;return{frames:e.length,fps:1e3/t,meanMs:t,p95Ms:n[Math.ceil(n.length*.95)-1]}}var ot=class{scale=1;fast=0;adjust(n){return this.fast=n<17.6?this.fast+1:0,n>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},st=class{remainder=0;advance(n,t){if(!Number.isFinite(n)||n<=0)return;let r=1/60,i=1e-12;for(this.remainder+=Math.min(.1,n);this.remainder>=r-i;)t(r),this.remainder-=r,Math.abs(this.remainder)<i&&(this.remainder=0)}};var ei=`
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
}`;function Lt(e){return e?.length===3&&[0,1,2].every(n=>Number.isFinite(e[n])&&Number.isFinite(Math.fround(e[n])))}function Mr(e,...n){return{arrayStride:16*n.length,stepMode:e,attributes:n.map((t,r)=>({shaderLocation:t,format:"float32x4",offset:r*16}))}}async function Fr(e){let n=globalThis.navigator?.gpu,t=await n?.requestAdapter();if(!t)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let r=e.getContext("webgpu");if(!r)throw Error("WebGPU requires an unused canvas.");let i=await t.requestDevice(),s=n.getPreferredCanvasFormat(),o="depth24plus",a;try{let g=i.createShaderModule({label:"AG+ mesh shader",code:ei});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[Mr("vertex",0),Mr("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:o,depthWriteEnabled:!0,depthCompare:"less"}}),r.configure({device:i,format:s,alphaMode:"opaque"})}catch(g){throw i.destroy(),g}let f=new Float32Array(48),l=i.createBuffer({size:f.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),d=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:l}}]}),h=new Map,u,c=!1,m=!1;i.lost.then(()=>{m=!0});function p(g,v,x){let w=i.createBuffer({size:g,usage:v|GPUBufferUsage.COPY_DST});return x&&i.queue.writeBuffer(w,0,x),w}function b(g){let{vertices:v,indices:x}=g.mesh,w=p(v.byteLength,GPUBufferUsage.VERTEX,v),E=p(x.byteLength,GPUBufferUsage.INDEX,x),T=p(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:w,ids:E,records:T,pages:null,destroy(){w.destroy(),E.destroy(),T.destroy()}}}function y({eye:g,yaw:v=0,pitch:x=0,fov:w=1,instances:E=[],lights:T=[],cull:A=!0}){if(c||m)throw Error(c?"Renderer disposed":"WebGPU device lost");let{width:M,height:R}=e;if(!M||!R||Math.max(M,R)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Lt(g)||!Number.isFinite(v)||!Number.isFinite(x)||!Number.isFinite(w)||!(w>0&&w<Math.PI))throw RangeError("Invalid camera");if(T.length>4)throw RangeError("At most four point lights");let _=de(v,x),F=Math.tan(w*.5),N=F*M/R;if(!Number.isFinite(Math.fround(1/N))||!Number.isFinite(Math.fround(1/F)))throw RangeError("Invalid field of view");let I=tt(_,N,F);f.set(g),f[3]=T.length;for(let L=0;L<3;L++)f.set(_.slice(L*3,L*3+3),4+L*4);f[7]=1/N,f[11]=1/F;for(let L=0;L<T.length;L++){let{position:O,radius:D,color:q}=T[L]??{};if(!Lt(O)||!Lt(q)||!Number.isFinite(D)||D<=0||!Number.isFinite(Math.fround(1/(D*D))))throw RangeError("Invalid point light");let G=16+L*8;f.set(O,G),f[G+3]=1/(D*D),f.set(q,G+4)}i.queue.writeBuffer(l,0,f),(u?.width!==M||u?.height!==R)&&(u?.destroy(),u=i.createTexture({size:[M,R],format:o,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let U=new Set(E);for(let[L,O]of h)U.has(L)||(O.destroy(),h.delete(L));let z=i.createCommandEncoder(),k=z.beginRenderPass({colorAttachments:[{view:r.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:u.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});k.setPipeline(a),k.setBindGroup(0,d);let B={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let L of E){let D=function(q,G){k.drawIndexed(L.mesh.indices.length,G,0,0,q),B.calls++,B.submitted+=G,B.triangles+=G*L.mesh.indices.length/3};if(!L.count||!L.mesh.indices.length)continue;B.possible+=L.count,h.has(L)||h.set(L,b(L));let O=h.get(L);if((!L.pages||L.pages!==O.pages)&&(i.queue.writeBuffer(O.records,0,L.data,0,L.count*12),O.pages=L.pages,B.uploadedBytes+=L.count*48),k.setVertexBuffer(0,O.points),k.setVertexBuffer(1,O.records),k.setIndexBuffer(O.ids,"uint32"),A&&L.pages){let q=0,G=0;for(let W of L.pages)Ue(W,g,I,1)?(G||(q=W.start),G+=W.count):G&&(D(q,G),G=0);G&&D(q,G)}else D(0,L.count)}return k.end(),i.queue.submit([z.finish()]),B}return y.lost=i.lost,y.dispose=()=>{if(!c){c=!0;for(let g of h.values())g.destroy();h.clear(),l.destroy(),u?.destroy(),r.unconfigure(),i.destroy()}},y}function Bt({eye:e,yaw:n=0,pitch:t=0,fov:r=1,time:i=0,exposure:s=1,near:o=.08,far:a=450,cull:f=!0,count:l},d,h,u){let c=l??u;if(!Number.isInteger(c)||c<1||c>u||!(d>0&&h>0&&o>0&&a>o&&s>0&&r>0&&r<Math.PI)||e?.length!==3)throw RangeError("Invalid orbital camera or draw count");let m=de(n,t),p=Math.tan(r/2),b=Float32Array.of(...e,i,...m.slice(0,3),p*d/h,...m.slice(3,6),p,...m.slice(6),h,o,a,s,c,f?1:0,0,0,0);if(!b.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return b}var ti=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,ri=ti+`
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
}`,ni=`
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
}`,ii=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function oi(e,n,t,r){let i=await t.requestDevice(),s=!1,o=null,a,f=!1,l=null;i.lost.then(d=>{s||r?.(d.message)});try{let c=function(I,U){return i.createBuffer({size:I,usage:U})},v=function(I){return i.createShaderModule({code:I})},A=function(I,U){return i.createBindGroup({layout:I.getBindGroupLayout(0),entries:U.map((z,k)=>({binding:k,resource:z}))})},d=navigator.gpu.getPreferredCanvasFormat(),h=n.length/16,u=GPUBufferUsage;i.pushErrorScope("validation");let m=c(n.byteLength,u.STORAGE|u.COPY_DST),p=c(h*32,u.STORAGE),b=c(16,u.INDIRECT|u.STORAGE|u.COPY_DST|u.COPY_SRC),y=c(96,u.UNIFORM|u.COPY_DST),g=c(16,u.COPY_DST|u.MAP_READ);i.queue.writeBuffer(m,0,n),i.queue.writeBuffer(b,0,Uint32Array.of(4,0,0,0));let x={srcFactor:"one",dstFactor:"one",operation:"add"},[w,E,T]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:v(ri),entryPoint:"simulate"}}),...[[ni,"sprite","shade",{format:"rgba16float",blend:{color:x,alpha:x}}],[ii,"screen","film",{format:d}]].map(([I,U,z,k])=>{let B=v(I);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:B,entryPoint:U},fragment:{module:B,entryPoint:z,targets:[k]},primitive:{topology:"triangle-strip"}})})]),M=A(w,[y,m,p,b].map(I=>({buffer:I}))),R=A(E,[{buffer:p}]),_=await i.popErrorScope();if(_)throw Error(_.message);let F=e.getContext("webgpu");if(!F)throw Error("Cannot initialize WebGPU canvas");return F.configure({device:i,format:d,alphaMode:"opaque"}),{backend:"WebGPU",draw:(I,U)=>{(!o||o.width!==e.width||o.height!==e.height)&&(o?.destroy(),o=i.createTexture({size:[e.width,e.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=A(T,[o.createView()])),i.queue.writeBuffer(y,0,I);let z=i.createCommandEncoder();z.clearBuffer(b,4,4);let k=z.beginComputePass();k.setPipeline(w),k.setBindGroup(0,M),k.dispatchWorkgroups(Math.ceil(I[19]/128)),k.end();function B(O,D,q,G){let W=z.beginRenderPass({colorAttachments:[{view:O,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});W.setPipeline(D),W.setBindGroup(0,q),G?W.drawIndirect(b,0):W.draw(3),W.end()}B(o.createView(),E,R,!0),B(F.getCurrentTexture().createView(),T,a,!1);let L=U&&!f;if(L&&z.copyBufferToBuffer(b,0,g,0,16),i.queue.submit([z.finish()]),L)return f=!0,g.mapAsync(GPUMapMode.READ).then(()=>(l=new Uint32Array(g.getMappedRange())[1],g.unmap(),l)).finally(()=>{f=!1})},visible:()=>l,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){s=!0,F.unconfigure(),o?.destroy(),i.destroy()}}}catch(d){throw s=!0,i.destroy(),d}}function si(e,n){let t=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!t)throw Error("WebGL2 unavailable");let r=!!t.getExtension("EXT_color_buffer_float"),i=[];function s(p,b){let y=t.createProgram();for(let[g,v]of[[t.VERTEX_SHADER,p],[t.FRAGMENT_SHADER,b]]){let x=t.createShader(g);if(t.shaderSource(x,`#version 300 es
precision highp float;
`+v),t.compileShader(x),!t.getShaderParameter(x,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(x));t.attachShader(y,x),t.deleteShader(x)}if(t.linkProgram(y),!t.getProgramParameter(y,t.LINK_STATUS))throw Error(t.getProgramInfoLog(y));return i.push(y),y}let o=s(`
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
 }`),f=t.createVertexArray(),l=t.createBuffer(),d=t.createFramebuffer(),h=t.createTexture(),u=t.getUniformLocation(o,"f[0]");t.bindVertexArray(f),t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,n,t.STATIC_DRAW);for(let p=0;p<4;p++)t.enableVertexAttribArray(p),t.vertexAttribPointer(p,4,t.FLOAT,!1,64,16*p),t.vertexAttribDivisor(p,0);t.bindVertexArray(null);let c,m;return{backend:"WebGL2",visible:()=>null,idle:async()=>t.finish(),draw(p){if(t.bindFramebuffer(t.FRAMEBUFFER,d),(c!==e.width||m!==e.height)&&(c=e.width,m=e.height,t.bindTexture(t.TEXTURE_2D,h),t.texImage2D(t.TEXTURE_2D,0,r?t.RGBA16F:t.RGBA8,c,m,0,t.RGBA,r?t.HALF_FLOAT:t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,h,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");t.bindTexture(t.TEXTURE_2D,null),t.viewport(0,0,c,m),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.useProgram(o),t.bindVertexArray(f),t.uniform4fv(u,p),t.drawArrays(t.POINTS,0,p[19]),t.disable(t.BLEND),t.bindVertexArray(null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,h),t.useProgram(a),t.drawArrays(t.TRIANGLES,0,3)},dispose(){for(let p of i)t.deleteProgram(p);t.deleteBuffer(l),t.deleteVertexArray(f),t.deleteFramebuffer(d),t.deleteTexture(h)}}}async function Ir(e,n,{backend:t="auto",onLost:r}={}){if(!(n instanceof Float32Array)||n.length<16||n.length%16||n.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(t))throw RangeError("Unknown backend");let i,s=null,o=!1;if(t!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await oi(e,n,a,r)}catch(a){if(t==="webgpu")throw a;s=a.message}return i??=si(e,n),{backend:i.backend,fallbackReason:s,visible:i.visible,idle:i.idle,draw(a,f=!1){if(o)throw Error("Renderer disposed");let l=Bt(a,e.width,e.height,n.length/16);return i.draw(l,f)},dispose(){o||(o=!0,i.dispose())}}}var se=e=>{throw new Error("GLB: "+e)};function fe(e){return(!Number.isSafeInteger(e)||e<0)&&se("invalid integer"),e}function Ct(e,{mesh:n=0,primitive:t=0,material:r=5}={}){(!(e instanceof ArrayBuffer)||e.byteLength<28||e.byteLength>128*1024**2)&&se("invalid file size");let i=new DataView(e),s=b=>i.getUint32(b,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==i.byteLength)&&se("expected glTF 2.0");let o=s(12),a=28+o;(s(16)!==1313821514||o%4||a>e.byteLength||o>8*1024**2)&&se("JSON chunk"),(s(a-4)!==5130562||a+s(a-8)!==e.byteLength)&&se("binary chunk");let f=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,o)));(f.asset?.version!=="2.0"||f.extensionsRequired?.length||f.buffers?.length!==1||f.buffers[0].uri!==void 0)&&se("expected embedded uncompressed data");let l=fe(f.buffers[0].byteLength);l>s(a-8)&&se("truncated buffer");let d=f.meshes?.[fe(n)]?.primitives?.[fe(t)];(!d||(d.mode??4)!==4)&&se("expected a triangle primitive");function h(b,y,g){let v=f.accessors?.[fe(b)];(!v||v.type!==y||v.normalized||v.sparse||!fe(v.count)||v.count>g)&&se("unsupported accessor");let x=f.bufferViews?.[fe(v.bufferView)];(!x||x.buffer!==0)&&se("invalid buffer view");let w=fe(x.byteOffset??0),E=fe(v.byteOffset??0),T=fe(x.byteLength),A=y==="VEC3"?v.componentType===5126?12:0:{5121:1,5123:2,5125:4}[v.componentType]||0,M=fe(x.byteStride??A);return(!A||M<A||M>252||w+T>l||E+M*(v.count-1)+A>T)&&se("accessor out of bounds"),{at:a+w+E,stride:M,width:A,count:v.count}}let u=h(d.attributes?.POSITION,"VEC3",1e6),c=d.indices===void 0?null:h(d.indices,"SCALAR",3e6),m=c?.count??u.count;m%3&&se("incomplete triangle");let p=new _e;for(let b=0;b<u.count;b++){let y=u.at+b*u.stride,g=i.getFloat32(y,!0),v=i.getFloat32(y+4,!0),x=i.getFloat32(y+8,!0);Number.isFinite(g+v+x)||se("non-finite position"),p.point(g,v,x,r)}for(let b=0;b<m;b++){let y=c?c.at+b*c.stride:0,g=c?c.width===1?i.getUint8(y):c.width===2?i.getUint16(y,!0):s(y):b;g>=u.count&&se("invalid index"),p.i.push(g)}return p.finish()}async function*Nr(e,{signal:n,onProgress:t,limit:r=64*1024**2,fetcher:i=fetch,...s}={}){if(!Array.isArray(e)||!e.length||!fe(r)||r>128*1024**2)throw RangeError("Invalid streaming settings");let o=0;for(let[a,f]of e.entries()){n?.throwIfAborted();let l=await i(f,{signal:n});if(!l.ok||!l.body)throw Error("Asset request failed ("+l.status+")");let d=l.body.getReader(),h=[],u=0,c=!1;try{for(;;){n?.throwIfAborted();let{done:b,value:y}=await d.read();if(b){c=!0;break}if(o+=y.byteLength,u+=y.byteLength,o>r)throw RangeError("Asset budget exceeded");h.push(y),t?.({level:a,loaded:o,size:u})}}finally{c||await d.cancel().catch(()=>{}),d.releaseLock()}n?.throwIfAborted();let m=new Uint8Array(u),p=0;for(let b of h)m.set(b,p),p+=b.length;yield{level:a,loaded:o,mesh:Ct(m.buffer,s)}}}var Dt=(e,n)=>e&&e.length===n&&Array.from(e).every(Number.isFinite);function Ve(e){for(let n=0;n<e.length;n++)if(!Number.isFinite(e[n]))throw RangeError("Pose exceeds numeric range");return e}function _r(e){if(!Dt(e,4))throw TypeError("Expected XYZW rotation");let n=Math.hypot(...e);if(!(n>0&&Number.isFinite(n)))throw RangeError("Invalid rotation");return Array.from(e,t=>t/n)}function Ur(e,n,t,r,i,s,o){let a=0;for(let c=0;c<4;c++)a+=t[r+c]*i[s+c];let f=a<0?-1:1;a=Math.abs(a);let l=1-o,d=o;if(a<.9995){let c=Math.acos(a),m=Math.sin(c);l=Math.sin((1-o)*c)/m,d=Math.sin(o*c)/m}let h=0;for(let c=0;c<4;c++){let m=l*t[r+c]+f*d*i[s+c];e[n+c]=m,h+=m*m}if(!(h>0))throw RangeError("Invalid quaternion");let u=1/Math.sqrt(h);for(let c=0;c<4;c++)e[n+c]*=u}function kr(e,n,t,r=new Float32Array(e.length)){if(e.length!==n.length||e.length%7||r.length!==e.length||!Number.isFinite(t)||t<0||t>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<e.length;i+=7){for(let s=i;s<i+3;s++)r[s]=e[s]*(1-t)+n[s]*t;Ur(r,i+3,e,i+3,n,i+3,t)}return Ve(r)}function ai(e,n,t){let r=n[t+3],i=n[t+4],s=n[t+5],o=n[t+6],a=2/(r*r+i*i+s*s+o*o);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");e[0]=1-(i*i+s*s)*a,e[1]=(r*i+o*s)*a,e[2]=(r*s-o*i)*a,e[4]=(r*i-o*s)*a,e[5]=1-(r*r+s*s)*a,e[6]=(i*s+o*r)*a,e[8]=(r*s+o*i)*a,e[9]=(i*s-o*r)*a,e[10]=1-(r*r+i*i)*a,e[12]=n[t],e[13]=n[t+1],e[14]=n[t+2],e[15]=1}function Sr(e,n,t,r,i,s){for(let o=0;o<16;o+=4){let a=i[s+o],f=i[s+o+1],l=i[s+o+2],d=i[s+o+3];for(let h=0;h<4;h++)e[n+o+h]=t[r+h]*a+t[r+h+4]*f+t[r+h+8]*l+t[r+h+12]*d}}function ci(e,n,t){for(let r=0;r<3;r++)for(let i=0;i<3;i++)e[t+4*r+i]=n[t+4*i+r];for(let r=0;r<3;r++)e[t+12+r]=-(e[t+r]*n[t+12]+e[t+r+4]*n[t+13]+e[t+r+8]*n[t+14]);e[t+15]=1}var at=class{constructor(n){if(!Array.isArray(n)||!n.length)throw TypeError("Empty skeleton");this.count=n.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),n.forEach(({parent:t=-1,translation:r=[0,0,0],rotation:i=[0,0,0,1]},s)=>{if(!Number.isInteger(t)||t<-1||t>=s)throw RangeError("Parents must precede children");if(!Dt(r,3))throw TypeError("Invalid translation");this.parents[s]=t,this.bindPose.set(r,7*s),this.bindPose.set(_r(i),7*s+3)}),this.update(Ve(this.bindPose));for(let t=0;t<this.world.length;t+=16)ci(this.inverseBind,this.world,t);this.update(this.bindPose)}update(n){if(n.length!==this.count*7)throw RangeError("Pose size");let{parents:t,world:r,local:i,palette:s,inverseBind:o}=this;for(let a=0;a<t.length;a++){ai(i,n,7*a);let f=16*a;t[a]===-1?r.set(i,f):Sr(r,f,r,t[a]*16,i,0),Sr(s,f,r,f,o,f)}return Ve(s)}},ct=class{constructor(n,t,{loop:r=!0}={}){this.loop=r,this.bind=n.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=t.map(({joint:s,times:o,translations:a,rotations:f})=>{if(!Number.isInteger(s)||s<0||s>=n.count||i.has(s))throw RangeError("Invalid or duplicate joint");if(i.add(s),!o?.length||!a&&!f)throw TypeError("Empty track");let l=o.length,d=a?new Float32Array(l*3):null,h=f?new Float32Array(l*4):null;if(d&&a.length!==l||h&&f.length!==l)throw RangeError("Key count");for(let u=0;u<l;u++){if(!Number.isFinite(o[u])||o[u]<0||u&&o[u]<=o[u-1])throw RangeError("Key times must increase");if(d){if(!Dt(a[u],3))throw TypeError("Invalid translation");d.set(a[u],u*3)}h&&h.set(_r(f[u]),u*4)}return d&&Ve(d),this.duration=Math.max(this.duration,o[l-1]),{offset:7*s,times:Float64Array.from(o),p:d,q:h}})}sample(n,t=new Float32Array(this.bind.length)){if(!Number.isFinite(n)||t.length!==this.bind.length)throw RangeError("Sample arguments");let r=this.duration,i=this.loop&&r?(n%r+r)%r:n;t.set(this.bind);for(let{offset:s,times:o,p:a,q:f}of this.tracks){let l=0,d=o.length-1;for(;d-l>1;){let u=l+d>>1;i<o[u]?d=u:l=u}let h=l===d?0:Math.max(0,Math.min(1,(i-o[l])/(o[d]-o[l])));if(a)for(let u=0;u<3;u++)t[s+u]=(1-h)*a[3*l+u]+h*a[3*d+u];f&&Ur(t,s+3,f,4*l,f,4*d,h)}return t}};function zr(e,n,t,r,i=new Float32Array(e.length)){if(e.length%3||i.length!==e.length||n.length!==e.length/3*4||n.length!==t.length||r.length%16)throw RangeError("Invalid skin buffers");for(let s=0,o=0;s<e.length;s+=3,o+=4){let a=e[s],f=e[s+1],l=e[s+2],d=0,h=0,u=0,c=0;for(let m=o;m<o+4;m++){let p=t[m],b=n[m];if(!Number.isFinite(p)||p<0||!Number.isInteger(b)||b<0||b>=r.length/16)throw RangeError("Invalid joint or weight");let y=b*16;d+=p,h+=p*(a*r[y]+f*r[y+4]+l*r[y+8]+r[y+12]),u+=p*(a*r[y+1]+f*r[y+5]+l*r[y+9]+r[y+13]),c+=p*(a*r[y+2]+f*r[y+6]+l*r[y+10]+r[y+14])}if(!(d>0))throw RangeError("Missing influences");i[s]=h/d,i[s+1]=u/d,i[s+2]=c/d}return Ve(i)}var fi=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,Pr=`#version 300 es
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
`,li=`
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
`,ui=`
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
}`,hi=Pr+`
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
}`;function di({eye:e,target:n,sun:t,fov:r=1,depth:i=4,radius:s=.035,exposure:o=1,sunColor:a=[2.8,2.2,1.65]}){if(![e,n,t,a].every(l=>l?.length===3&&[...l].every(Number.isFinite))||!(r>0&&r<3.14)||!Number.isInteger(i)||i<1||i>6||!(o>0&&Number.isFinite(o))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let f=Math.hypot(...t);if(f<1e-8||Math.hypot(n[0]-e[0],n[2]-e[2])<1e-8)throw RangeError("Degenerate direction");return{eye:e,target:n,sun:Array.from(t,l=>l/f),sunColor:a,fov:r,depth:i,radius:s,exposure:o}}function Lr(e,n){let t=e.getContext("webgl2",{alpha:!1,antialias:!1});if(!t)throw Error("WebGL 2 required");let r=!t.getExtension("EXT_color_buffer_float"),i=[];function s(w){let E=t.createProgram();i.push(()=>t.deleteProgram(E));for(let[A,M]of[[t.VERTEX_SHADER,fi],[t.FRAGMENT_SHADER,w]]){let R=t.createShader(A);if(t.shaderSource(R,M),t.compileShader(R),!t.getShaderParameter(R,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(R));t.attachShader(E,R),t.deleteShader(R)}if(t.linkProgram(E),!t.getProgramParameter(E,t.LINK_STATUS))throw Error(t.getProgramInfoLog(E));let T={};for(let A of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])T[A]=t.getUniformLocation(E,A);return{p:E,...T}}let o=s(Pr+li+n+ui),a=s(hi);function f(){let w=t.createTexture();return i.push(()=>t.deleteTexture(w)),w}let l=f();t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_3D,l);let d=831,h=Uint8Array.from({length:64**3},()=>(d=Math.imul(1664525,d)+1013904223>>>0,d>>>24));t.texImage3D(t.TEXTURE_3D,0,t.R8,64,64,64,0,t.RED,t.UNSIGNED_BYTE,h),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);let u=Array.from({length:2},()=>{let w=t.createFramebuffer();return i.push(()=>t.deleteFramebuffer(w)),{fb:w,image:f(),guide:f()}}),c=0,m=0,p=0,b="",y=!1;function g(){if(c=e.width,m=e.height,!c||!m)throw RangeError("Empty render target");for(let{fb:w,image:E,guide:T}of u){t.bindFramebuffer(t.FRAMEBUFFER,w);for(let[A,M]of[E,T].entries()){let R=!r&&A===0;t.bindTexture(t.TEXTURE_2D,M),t.texImage2D(t.TEXTURE_2D,0,R?t.RGBA16F:t.RGBA8,c,m,0,t.RGBA,R?t.HALF_FLOAT:t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+A,t.TEXTURE_2D,M,0)}if(t.drawBuffers([t.COLOR_ATTACHMENT0,t.COLOR_ATTACHMENT1]),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}t.viewport(0,0,c,m),p=0}function v(w,E,T){t.bindFramebuffer(t.FRAMEBUFFER,E),t.useProgram(w.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,T),t.uniform1i(w.accum,0),t.uniform1i(w.encoded,r),t.uniform1f(w.samples,p),t.uniform2f(w.size,c,m)}function x(w,E=1){if(y)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let T=di(w);(c!==e.width||m!==e.height)&&g();let{eye:A,target:M,sun:R,sunColor:_,depth:F,radius:N,fov:I,exposure:U}=T,z=[...A,...M,...R,..._,F,N,I].join(",");b!==z&&(b=z,p=0);let k=Math.min(512,p+Math.max(E,p?0:1));for(;p<k;)v(o,u[(p+1)%2].fb,u[p%2].image),t.uniform3fv(o.eye,A),t.uniform3fv(o.target,M),t.uniform3fv(o.sun,R),t.uniform3fv(o.sunColor,_),t.uniform1f(o.tanFov,Math.tan(I*.5)),t.uniform1f(o.radius,N),t.uniform1i(o.depth,F),t.uniform1ui(o.frame,p),t.uniform1i(o.noiseVolume,2),t.drawArrays(t.TRIANGLES,0,3),p++;let B=u[p%2];return v(a,null,B.image),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,B.guide),t.uniform1i(a.normals,1),t.uniform1f(a.exposure,U),t.drawArrays(t.TRIANGLES,0,3),t.activeTexture(t.TEXTURE0),{samples:p,format:r?"RGBA8":"RGBA16F"}}return x.dispose=()=>{if(!y)for(let w of i)w();y=!0},x}function ft({eye:e,size:n,altitude:t=0,maxLevel:r=8,budget:i=121,detail:s=1.2,origin:o=[-n/2,-n/2]}){if(!e||e.length!==2||o.length!==2||![...e,...o,n,s,t].every(Number.isFinite)||n<=0||s<=0||!Number.isInteger(r)||r<0||r>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(u,c,m){let p=n/2**u,b=o[0]+c*p,y=o[1]+m*p,g=Math.hypot(t,Math.max(0,Math.abs(e[0]-b-p/2)-p/2),Math.max(0,Math.abs(e[1]-y-p/2)-p/2)),v=p/(.05*n/2**r+g+p*.01);return{key:u+"/"+c+"/"+m,level:u,x:c,z:m,left:b,top:y,span:p,error:v,children:null}}let f=a(0,0,0),l=[f],d=[];function h(u){if(u.level>=r||u.error*s<=1)return;let c=d.length;for(;c>0;){let m=c-1>>1;if(d[m].error>=u.error)break;d[c]=d[m],c=m}d[c]=u}for(h(f);d.length&&l.length+4<=i;){let u=d[0],c=d.pop();if(d.length){let m=0;for(;m*2+1<d.length;){let p=m*2+1;if(p+1<d.length&&d[p+1].error>d[p].error&&p++,d[p].error<=c.error)break;d[m]=d[p],m=p}d[m]=c}u.children=[];for(let m=0;m<2;m++)for(let p=0;p<2;p++){let b=a(u.level+1,u.x*2+p,u.z*2+m);l.push(b),u.children.push(b),h(b)}}return{root:f,pages:l}}var ke=class{constructor({load:n,release:t=()=>{},capacity:r=144,concurrency:i=3,onError:s=()=>{}}){if(typeof n!="function"||![r,i].every(o=>Number.isSafeInteger(o)&&o>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:n,release:t,capacity:r,concurrency:i,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:n,root:t}){if(this.disposed)throw Error("Disposed tile stream");if(n.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=t,this.wanted=new Map(n.map(r=>[r.key,r]));for(let r of this.failed)this.wanted.has(r)||this.failed.delete(r);for(let r of this.wanted.keys())if(this.cache.has(r)){let i=this.cache.get(r);this.cache.delete(r),this.cache.set(r,i)}this.queue=n.filter(r=>!this.cache.has(r.key)&&!this.jobs.has(r.key)&&!this.failed.has(r.key)).sort((r,i)=>i.level-r.level||r.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let n=this.queue.pop(),t=n.key,r=new AbortController;this.jobs.set(t,r),Promise.resolve().then(()=>this.load(n,r.signal)).then(i=>{if(!this.wanted.has(t)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[s,o]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(o),this.evicted++;break}}this.cache.set(t,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(t)&&(this.failed.add(t),this.onError(i,n))}).finally(()=>{this.jobs.delete(t),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let n=[],t=r=>{r.children&&r.children.every(i=>this.cache.has(i.key))?r.children.forEach(t):this.cache.has(r.key)&&n.push({page:r,data:this.cache.get(r.key)})};return!this.disposed&&this.root&&t(this.root),n}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let n of this.jobs.values())n.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let n of this.cache.values())this.release(n);this.cache.clear(),this.root=null}}};function pi(e){let n=new Float32Array(e.length*8);return e.forEach(({x:t,y:r,w:i,h:s,color:o=[1,1,1,1]},a)=>{if(!(i>0&&s>0)||o.length!==4||![t,r,i,s,...o].every(Number.isFinite))throw RangeError("Invalid sprite");n.set([t,r,i,s,...o],8*a)}),n}function mi(e,n,t,r,i,s){let o=0;for(let a=0;a<e.length;a+=8){if(Math.abs(e[a]-t)>i+e[a+2]*.5||Math.abs(e[a+1]-r)>s+e[a+3]*.5)continue;let f=a/2;n[o++]=f,n[o++]=f+1,n[o++]=f+2,n[o++]=f+2,n[o++]=f+1,n[o++]=f+3}return o/6}function Br(e,n){let t=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!t)throw Error("WebGL2 required");let r=pi(n),i=t.createProgram();function s(p,b){let y=t.createShader(p);if(t.shaderSource(y,`#version 300 es
`+b),t.compileShader(y),!t.getShaderParameter(y,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(y));t.attachShader(i,y),t.deleteShader(y)}if(s(t.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(t.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(t.getProgramInfoLog(i));let o=t.getUniformLocation(i,"view"),a=t.createVertexArray();t.bindVertexArray(a);let f=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,f);let l=new Float32Array(n.length*4*6),d=n.length<16384?Uint16Array:Uint32Array,h=new d(n.length*6);for(let p=0;p<n.length;p++)for(let b=0;b<4;b++){let y=p*24+b*6;l[y]=r[p*8]+((b&1)-.5)*r[p*8+2],l[y+1]=r[p*8+1]+((b>>1)-.5)*r[p*8+3],l.set(r.subarray(p*8+4,p*8+8),y+2)}t.bufferData(t.ARRAY_BUFFER,l,t.STATIC_DRAW);for(let p=0;p<2;p++)t.enableVertexAttribArray(p),t.vertexAttribPointer(p,p?4:2,t.FLOAT,!1,24,p*8);let u=t.createBuffer();t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,u),t.bufferData(t.ELEMENT_ARRAY_BUFFER,h.byteLength,t.DYNAMIC_DRAW);let c=n.some(p=>p.color&&p.color[3]<1),m=!1;return{draw(p,b,y,g,v=!0){c?(t.enable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA)):t.disable(t.BLEND),t.clearColor(0,0,0,1),t.viewport(0,0,e.width,e.height),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(i),t.bindVertexArray(a),t.uniform4f(o,p,b,1/y,1/g);let x=n.length;return(v||!m)&&(x=mi(r,h,p,b,v?y:1/0,v?g:1/0),x&&t.bufferSubData(t.ELEMENT_ARRAY_BUFFER,0,h,0,x*6),m=x===n.length),x&&t.drawElements(t.TRIANGLES,x*6,d===Uint16Array?t.UNSIGNED_SHORT:t.UNSIGNED_INT,0),x},destroy(){t.deleteBuffer(u),t.deleteBuffer(f),t.deleteVertexArray(a),t.deleteProgram(i)}}}var lt=`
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
}`;function Cr(e=1152){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive triangle capacity");let n=new Float32Array(33*e),t=0;function r(o,a,f){if(!a||a.length<9)throw RangeError("Missing vertex data");let l=n;for(let h=0;h<9;h++)l[o+h]=a[h];l[o+9]=a[9]??0,l[o+10]=f;let d=l[o]+l[o+1]+l[o+2]+l[o+3]+l[o+4]+l[o+5]+l[o+6]+l[o+7]+l[o+8]+l[o+9];if(!Number.isFinite(d))throw RangeError("Invalid vertex")}function i(o,a,f,l){if(t+33>n.length){let d=new Float32Array(n.length*2);d.set(n),n=d}if(!Number.isSafeInteger(l)||l<0||l>65535)throw RangeError("Invalid surface ID");r(t,o,l),r(t+11,a,l),r(t+22,f,l),t+=33}function s({vertices:o,indices:a},f,l=[.5,.5,.5]){if(o.length%4||a.length%3||l.length!==3)throw RangeError("Invalid mesh layout");let d=t;try{for(let h=0;h<a.length;h+=3){let u=4*a[h],c=4*a[h+1],m=4*a[h+2],p=o[c]-o[u],b=o[c+1]-o[u+1],y=o[c+2]-o[u+2],g=o[m]-o[u],v=o[m+1]-o[u+1],x=o[m+2]-o[u+2],w=b*x-y*v,E=y*g-p*x,T=p*v-b*g,A=Math.hypot(w,E,T);if(A===0)continue;let M=R=>[o[R],o[R+1],o[R+2],w/A,E/A,T/A,...l];i(M(u),M(c),M(m),f)}}catch(h){throw t=d,h}}return{tri:i,mesh:s,finish:()=>n.subarray(0,t)}}function Dr(e,n=40){if(e.length%33||!Number.isFinite(n)||n<=0)throw RangeError("Invalid page boundaries");let t=new Map;for(let o=0;o<e.length;o+=33){let a=e[o+2],f=e[o+13],l=e[o+24],d=Math.min(a,f,l),h=Math.max(a,f,l),u=Math.floor(d/n);if(!Number.isFinite(d+h))throw RangeError("Invalid depth");t.has(u)||t.set(u,{lo:d,hi:h,indices:[]});let c=t.get(u);c.hi=Math.max(c.hi,h),c.lo=Math.min(c.lo,d),c.indices.push(o)}let r=new Float32Array(e.length),i=[],s=0;for(let{lo:o,hi:a,indices:f}of[...t.values()].sort((l,d)=>d.hi-l.hi)){i.push({lo:o,hi:a,first:s/11,count:f.length*3});for(let l of f)r.set(e.subarray(l,l+33),s),s+=33}return{data:r,pages:i}}function gi(e){let n=new Float32Array(65536),t=318753;for(let o=0;o<n.length;o++)t=Math.imul(t,1664525)+1013904223>>>0,n[o]=t/4294967296;let r=(o,a,f)=>{let l=o*f,d=a*f,h=Math.floor(l),u=Math.floor(d),c=l-h,m=d-u,p=f-1,b=h&p,y=h+1&p,g=(u&p)<<8,v=(u+1&p)<<8,x=c*c*(3-2*c),w=m*m*(3-2*m);return(1-w)*(n[b+g]+x*(n[y+g]-n[b+g]))+w*(n[b+v]+x*(n[y+v]-n[b+v]))},i=new Uint8ClampedArray(e*e*4),s=new Float32Array(e*e);for(let o=0,a=0;o<e;o++)for(let f=0;f<e;f++,a++){let l=f/e,d=o/e,h=r(l,d,8),u=r(l+.322,d+.139,16),c=r(l,d,128),m=l+.048*h+.012*u+.0019*c,p=d+.047*u+.009*h,b=r(m,p,8),y=r(m,p,32),g=r(m,p,64),v=r(l,d,256),x=Math.max(0,1-17*Math.abs(b+.21*y+.04*g-.61)),w=Math.max(0,1-10*Math.abs(y+.14*g-.55)),E=.57*b+.24*y+.12*g+.07*v,T=x*.42+w*.12;s[a]=E-T*.49+.065*c+.031*v,i[4*a+2]=255*(.58+1.04*(E-.5)-T+.2*(c-.5)),i[4*a+3]=255*(.45*h+.25*u+.16*c+.14*v)}for(let o=0,a=0;o<e;o++)for(let f=0;f<e;f++,a++){let l=e-1;i[a*4]=128+676*(s[o*e+(f+1&l)]-s[o*e+(f-1&l)]),i[a*4+1]=128+676*(s[(o+1&l)*e+f]-s[(o-1&l)*e+f])}return new Uint8Array(i.buffer)}function Or(e){let n=e.getParameter(e.TEXTURE_BINDING_2D),t=e.createTexture();if(!t)throw Error("Cannot allocate biome texture");try{return e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,512,512,0,e.RGBA,e.UNSIGNED_BYTE,gi(512)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.generateMipmap(e.TEXTURE_2D),t}catch(r){throw e.deleteTexture(t),r}finally{e.bindTexture(e.TEXTURE_2D,n)}}var Gr=`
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
`;var Ot={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},ut=class{constructor(n="balanced"){this.select(n)}select(n){if(!Object.hasOwn(Ot,n))throw RangeError("Unknown graphics mode");this.mode=n,this.pixels=Ot[n].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(n,t=1/0){if(!Number.isFinite(n)||n<=0)return!1;let r=Ot[this.mode];if(this.frames++,this.seconds+=n,this.peak=Math.max(this.peak,n),n*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<r.hz&&(this.target=Math.min(r.hz,Math.round(i))),this.target>60&&i<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,i),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let s=Math.min(r.max,Math.max(1,t)),o=Math.min(r.min,s);return this.pixels=Math.min(this.pixels,s),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(o,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(s,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};var Gt=Object.freeze({color:Object.freeze([.8,.8,.8])}),bi=["parent","position","rotation","scale","visible","mesh","material"],ze=1,ht=2,qr=4;function J(e,n){if(!e)throw new TypeError(n)}function Pe(e,n){J(e!==null&&typeof e=="object"&&!Array.isArray(e)&&!ArrayBuffer.isView(e),n+" must be an object")}function ae(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function yi(e){return e==="position"||e==="rotation"||e==="scale"}function qt(e,n){return(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===n}function Vt(e,n,t){J((Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===n,t+" must have "+n+" components");let r=Array.from(e);return J(r.every(ae),t+" must contain finite float32 values"),r}function xi(e){Pe(e,"mesh");let{positions:n,indices:t,normals:r,uvs:i}=e;J(n instanceof Float32Array&&n.length>=9&&n.length%3===0,"mesh.positions must contain float32 xyz vertices");let s=n.length/3;J((t instanceof Uint16Array||t instanceof Uint32Array)&&t.length>0&&t.length%3===0,"mesh.indices must contain unsigned triangle indices");for(let o of t)J(o<s,"mesh.indices out of range");for(let[o,a,f]of[["positions",n,3],["normals",r,3],["uvs",i,2]])a!==void 0&&J(a instanceof Float32Array&&a.length===f*s&&a.every(Number.isFinite),"mesh."+o+" has invalid size, type or values")}function vi(e){Pe(e,"material");for(let t of["metallic","roughness"]){let r=e[t];J(r===void 0||Number.isFinite(r)&&r>=0&&r<=1,t+" must be between 0 and 1")}for(let t of["color","emissive"]){if(e[t]===void 0)continue;let r=Vt(e[t],3,t);J(r.every(i=>i>=0&&(t==="emissive"||i<=1)),t+" outside supported range")}e.doubleSided!==void 0&&J(typeof e.doubleSided=="boolean","doubleSided must be boolean");let n=e.baseColorTexture;if(n!==void 0){Pe(n,"baseColorTexture");let t=n.naturalWidth??n.videoWidth??n.width,r=n.naturalHeight??n.videoHeight??n.height;J(Number.isSafeInteger(t)&&Number.isSafeInteger(r)&&t>0&&r>0,"baseColorTexture needs decoded image dimensions")}}function wi(e,n){let t=e.rotation,r=e.scale,i=e.position,s=t[0],o=t[1],a=t[2],f=t[3],l=r[0],d=r[1],h=r[2],u=e.exposed||!e.matrix?new Float32Array(16):e.matrix,c=(1-2*(o*o+a*a))*l,m=2*(s*o+a*f)*l,p=2*(s*a-o*f)*l,b=2*(s*o-a*f)*d,y=(1-2*(s*s+a*a))*d,g=2*(o*a+s*f)*d,v=2*(s*a+o*f)*h,x=2*(o*a-s*f)*h,w=(1-2*(s*s+o*o))*h;if(n)for(let T=0;T<3;T++){let A=n[T],M=n[T+4],R=n[T+8];u[T]=A*c+M*m+R*p,u[T+4]=A*b+M*y+R*g,u[T+8]=A*v+M*x+R*w,u[T+12]=A*i[0]+M*i[1]+R*i[2]+n[T+12]}else u[0]=c,u[1]=m,u[2]=p,u[4]=b,u[5]=y,u[6]=g,u[8]=v,u[9]=x,u[10]=w,u[12]=i[0],u[13]=i[1],u[14]=i[2];u[15]=1;let E=u[0]*(u[5]*u[10]-u[6]*u[9])-u[4]*(u[1]*u[10]-u[2]*u[9])+u[8]*(u[1]*u[6]-u[2]*u[5]);if(!E||!Number.isFinite(E)||!Number.isFinite(u[12])||!Number.isFinite(u[13])||!Number.isFinite(u[14]))throw RangeError("Invalid float32 world transform for "+e.id);return u}var pe=class{#e=new Map;#t=[];#r=new WeakSet;#s=new WeakSet;#n=[];#o=0;#c=0;#h=0;get size(){return this.#e.size}get revision(){return this.#o}get stats(){return{visited:this.#c,recomputed:this.#h,renderable:this.#n.length}}#i(n){let t=this.#e.get(n);if(!t)throw RangeError("Unknown scene node: "+String(n));return t}#f(n){Pe(n,"node");let t={};for(let r of Object.keys(n)){J(bi.includes(r),"Unknown node field: "+r);let i=n[r];switch(r){case"parent":t.parent=i===null?null:this.#i(i);break;case"position":case"scale":t[r]=Vt(i,3,r),r==="scale"&&J(t.scale.every(s=>Math.fround(s)!==0),"scale components cannot be zero");break;case"rotation":{let s=Vt(i,4,r),o=Math.hypot(...s);J(Math.abs(o-1)<=.001,"rotation requires a unit XYZW quaternion"),t.rotation=s.map(a=>a/o);break}case"visible":J(typeof i=="boolean","visible must be boolean"),t.visible=i;break;case"mesh":i!==null&&!this.#r.has(i)&&(xi(i),this.#r.add(i)),t.mesh=i;break;case"material":i!==null&&!this.#s.has(i)&&(vi(i),this.#s.add(i)),t.material=i===null?Gt:i;break}}return t}add(n){Pe(n,"node");let{id:t,...r}=n;J(typeof t=="string"&&t.trim().length>0,"Node id must be a nonempty string"),J(!this.#e.has(t),"Duplicate node id: "+t);let i={id:t,parent:null,position:[0,0,0],rotation:[0,0,0,1],scale:[1,1,1],visible:!0,mesh:null,material:Gt,children:null,flags:ze|ht|qr,index:-1,matrix:null,exposed:!1,slot:-1,removed:!1,shown:!1};return Object.assign(i,this.#f(r)),this.#e.set(t,i),i.parent&&(i.parent.children??=new Set).add(i),this.#a(i),this.#o++,this}#a(n){n.slot===-1&&(n.slot=this.#t.length,this.#t.push(n))}bindTransform(n){let t=this.#i(n);return(r,i,s)=>{if(t.removed)throw RangeError("Removed scene node: "+n);this.#d(t,r,i,s)}}#d(n,t,r,i){let s,o,a,f,l,d,h,u,c,m;if(t!==void 0&&(!qt(t,3)||!ae(s=t[0])||!ae(o=t[1])||!ae(a=t[2])))throw TypeError("Invalid position");if(r!==void 0){if(!qt(r,4)||!ae(f=r[0])||!ae(l=r[1])||!ae(d=r[2])||!ae(h=r[3]))throw TypeError("Invalid rotation");let p=Math.sqrt(f*f+l*l+d*d+h*h);if(Math.abs(p-1)>.001)throw TypeError("rotation requires a unit XYZW quaternion");f/=p,l/=p,d/=p,h/=p}if(i!==void 0&&(!qt(i,3)||!ae(u=i[0])||!ae(c=i[1])||!ae(m=i[2])||!Math.fround(u)||!Math.fround(c)||!Math.fround(m)))throw TypeError("Invalid scale");t!==void 0&&(n.position[0]=s,n.position[1]=o,n.position[2]=a),r!==void 0&&(n.rotation[0]=f,n.rotation[1]=l,n.rotation[2]=d,n.rotation[3]=h),i!==void 0&&(n.scale[0]=u,n.scale[1]=c,n.scale[2]=m),this.#u(n,ze),this.#o++}set(n,t){let r=this.#i(n);Pe(t,"node");let i=Object.keys(t);if(i.length&&i.length<=3&&i.every(yi)&&i.every(a=>t[a]!==void 0))return this.#d(r,Object.hasOwn(t,"position")?t.position:void 0,Object.hasOwn(t,"rotation")?t.rotation:void 0,Object.hasOwn(t,"scale")?t.scale:void 0),this;let s=this.#f(t),o=0;if("parent"in s&&s.parent!==r.parent){for(let a=s.parent;a;a=a.parent)J(a!==r,"Scene parent cycle");r.parent?.children.delete(r),s.parent&&(s.parent.children??=new Set).add(r),o|=ze|ht}return Object.assign(r,s),(s.position||s.scale||s.rotation)&&(o|=ze),"visible"in s&&(o|=ht),("mesh"in s||"material"in s)&&(r.flags|=qr,this.#a(r)),this.#u(r,o),this.#o++,this}#u(n,t){if(!t||(n.flags&t)===t)return;if(!n.children?.size){n.flags|=t,this.#a(n);return}let r=[n];for(;r.length;){let i=r.pop();if((i.flags&t)!==t&&(i.flags|=t,this.#a(i),i.children))for(let s of i.children)r.push(s)}}#l(n){if(n.index===-1)return;let t=this.#n.pop();n.index<this.#n.length&&(this.#n[n.index]=t,this.#e.get(t.id).index=n.index),n.index=-1}remove(n){let t=this.#i(n);t.parent?.children.delete(t);let r=[t];for(;r.length;){let i=r.pop();if(i.children)for(let s of i.children)r.push(s);if(this.#l(i),this.#e.delete(i.id),i.removed=!0,i.slot!==-1){let s=this.#t.pop();s!==i&&(s.slot=i.slot,this.#t[s.slot]=s),i.slot=-1}i.children=null,i.parent=null,i.mesh=null,i.material=Gt}return this.#o++,this}has(n){return this.#e.has(n)}get(n){let t=this.#i(n);return{id:t.id,parent:t.parent?.id??null,position:[...t.position],rotation:[...t.rotation],scale:[...t.scale],visible:t.visible,mesh:t.mesh,material:t.material}}worldMatrix(n){let t=this.#i(n);return t.flags&ze&&this.update(),t.matrix.slice()}update(){if(this.#c=this.#h=0,!this.#t.length)return this.#n;let n=[],t=this.#t;try{for(let r=0;r<t.length;r++){let i=t[r];if(i.flags){for(;i.parent?.flags;)n.push(i),i=i.parent;do{if(this.#c++,i.flags&ze&&(i.matrix=wi(i,i.parent?.matrix),i.exposed=!1,this.#h++),i.flags&ht&&(i.shown=i.visible&&(!i.parent||i.parent.shown)),i.shown&&i.mesh?(i.exposed=!0,i.index===-1&&(i.index=this.#n.length),this.#n[i.index]={id:i.id,matrix:i.matrix,mesh:i.mesh,material:i.material}):this.#l(i),i.flags=0,!n.length)break;i=n.pop()}while(i)}t[r].slot=-1}t.length=0}catch(r){for(let i=0;i<t.length;i++)t[i].slot=i;throw r}return this.#n}};function Vr(e,n){if(!ae(e)||e<2**-126)throw RangeError(n+" must be a positive finite float32 dimension")}function dt(e=1,n=1,t=1){let r=[e,n,t];r.forEach((f,l)=>Vr(f,["width","height","depth"][l]));let i=[],s=[],o=[],a=[];for(let f=0;f<3;f++)for(let l of[-1,1]){let d=(f+1)%3,h=(f+2)%3,u=i.length/3;for(let[c,m]of[[0,0],[1,0],[1,1],[0,1]]){let p=[0,0,0],b=[0,0,0];p[f]=l,b[f]=r[f]*l/2,b[d]=r[d]*(c-.5)*l,b[h]=r[h]*(m-.5),i.push(...b),s.push(...p),o.push(c,m)}a.push(u,u+1,u+2,u,u+2,u+3)}return{positions:new Float32Array(i),normals:new Float32Array(s),uvs:new Float32Array(o),indices:new Uint16Array(a)}}function pt(e=1,n=32){if(Vr(e,"radius"),!Number.isInteger(n)||n<3||n>1024)throw RangeError("segments must be an integer between 3 and 1024");let t=Math.ceil(n/2),r=n+1,i=(t+1)*r,s=new Float32Array(i*3),o=new Float32Array(i*3),a=new Float32Array(i*2),f=i<=65536?Uint16Array:Uint32Array,l=new f(n*(t-1)*6),d=new Float64Array(r),h=new Float64Array(r);for(let c=0;c<=n;c++){let m=c===n?0:c/n*2*Math.PI;d[c]=Math.cos(m),h[c]=Math.sin(m)}let u=0;for(let c=0;c<=t;c++){let m=c/t,p=c===t?0:Math.sin(Math.PI*m),b=Math.cos(Math.PI*m);for(let y=0;y<=n;y++){let g=c*r+y,v=g+r,x=p*d[y],w=p*h[y];o[g*3]=x,o[g*3+1]=b,o[g*3+2]=w,s[g*3]=x*e,s[g*3+1]=b*e,s[g*3+2]=w*e,a[g*2]=y/n,a[g*2+1]=m,!(y===n||c===t)&&(c!==0&&(l[u++]=g,l[u++]=g+1,l[u++]=v),c!==t-1&&(l[u++]=g+1,l[u++]=v+1,l[u++]=v))}}return{positions:s,normals:o,uvs:a,indices:l}}var Ei=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 model;
uniform mat4 camera;
out vec3 P,N;
out vec2 UV;
void main(){
  vec4 world=model*vec4(position,1.);
  gl_Position=camera*world;
  P=world.xyz;
  // Inverse transpose also handles shear from nested nonuniform TRS.
  N=transpose(inverse(mat3(model)))*normal;
  UV=uv;
}`,Xr=`#version 300 es
precision highp float;
in vec3 P,N;
in vec2 UV;
uniform vec3 eye,sun,baseColor,emission;
uniform float ambient,rough,metal;
uniform bool textured,flatNormal;
uniform sampler2D baseMap;
#ifdef SHADOW
uniform highp sampler2DShadow depthMap;
uniform mat4 lightVP;
float visibility(vec3 n){
  vec3 q=(lightVP*vec4(P,1.)).xyz*.5+.5;
  float slope=1.-clamp(dot(n,sun),0.,1.);
  q.z-=.00018+.0011*slope;
  vec2 h=.55/vec2(textureSize(depthMap,0));
  return .25*(texture(depthMap,q+vec3(h,0.))+texture(depthMap,q-vec3(h,0.))
             +texture(depthMap,q+vec3(h.x,-h.y,0.))+texture(depthMap,q+vec3(-h.x,h.y,0.)));
}
#endif
out vec4 pixel;
${lt}
void main(){
  vec3 n=flatNormal?normalize(cross(dFdx(P),dFdy(P))):normalize(N);
  if(!flatNormal && !gl_FrontFacing)n=-n;
  vec3 v=normalize(eye-P);
  vec3 color=baseColor;
  if(textured)color*=texture(baseMap,UV).rgb;
  float light=1.;
  #ifdef SHADOW
  light=visibility(n);
  #endif
  vec3 direct=agDirect(color,metal,rough,n,v,sun)*vec3(3.9,3.75,3.55)*light;
  // Analytic sky and ground approximation for surfaces outside direct light.
  vec3 sky=mix(vec3(.32,.28,.26),vec3(.89,.95,1.),.5+.5*n.y);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),5.);
  vec3 f=mix(vec3(.04),color,metal);
  vec3 spec=mix(f,vec3(1.),edge)*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  vec3 c=emission+direct+ambient*(sky*color*(1.-metal)+spec);
  // ACES fit, then the piecewise sRGB output transfer.
  c=clamp(c,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  pixel=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`,Ti=`#version 300 es
precision highp float;
void main(){}`;function me(e,n){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError(n+" must be finite");return e}function je(e,n,t=!1){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(n+" must be a 3-vector");let r=[e[0],e[1],e[2]];for(let i of r)if(me(i,n)<0&&t)throw RangeError(n+" must be non-negative");return r}var Xe=(e,n)=>e[0]*n[0]+e[1]*n[1]+e[2]*n[2],bt=(e,n)=>[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]];function yt(e,n){let t=Math.hypot(...e);if(!t)throw RangeError(n+" must have a nonzero direction");return e.map(r=>r/t)}function We({eye:e=[0,2,6],target:n=[0,0,0],up:t=[0,1,0],fov:r=Math.PI/3,near:i=.05,far:s=1e3},o=1){e=je(e,"eye"),n=je(n,"target");let a=yt(e.map((m,p)=>m-n[p]),"eye - target"),f=yt(bt(je(t,"up"),a),"up cross direction"),l=bt(a,f);if(!(me(r,"fov")>0&&r<Math.PI&&me(i,"near")>0&&me(s,"far")>i))throw RangeError("Expected 0 < fov < pi, 0 < near < far");let d=1/Math.tan(r*.5),h=d/o,u=(i+s)/(i-s),c=new Float32Array(16);for(let m=0;m<3;m++)c[4*m]=h*f[m],c[4*m+1]=d*l[m],c[4*m+2]=u*a[m],c[4*m+3]=-a[m];if(c[12]=-h*Xe(f,e),c[13]=-d*Xe(l,e),c[14]=-u*Xe(a,e)+2*i*s/(i-s),c[15]=Xe(a,e),!c.every(Number.isFinite)||Math.fround(i)===0)throw RangeError("Camera matrix overflow");return{eye:e,m:c}}function Ai(e){let n=[];for(let t=0;t<3;t++)for(let r of[-1,1]){let i=e[3]+r*e[t],s=e[7]+r*e[t+4],o=e[11]+r*e[t+8];n.push([i,s,o,e[15]+r*e[t+12],Math.abs(i),Math.abs(s),Math.abs(o)])}return n}function jr(e,n){for(let t=0;t<6;t++){let r=n[t];if(r[0]*e[0]+r[1]*e[1]+r[2]*e[2]+r[3]+r[4]*e[3]+r[5]*e[4]+r[6]*e[5]<0)return!1}return!0}function Ri({positions:e,normals:n,uvs:t,indices:r}){let i=e?.length/3;if(!(e instanceof Float32Array)||!Number.isInteger(i)||!i||!(r instanceof Uint16Array||r instanceof Uint32Array)||!r.length||r.length%3)throw TypeError("Expected indexed triangle geometry");if(n!==void 0&&(!(n instanceof Float32Array)||n.length!==e.length||!n.every(Number.isFinite)))throw TypeError("Invalid normals");if(t!==void 0&&(!(t instanceof Float32Array)||t.length!==2*i||!t.every(Number.isFinite)))throw TypeError("Invalid UVs");for(let o of r)if(o>=i)throw RangeError("Index outside geometry");let s=new Float64Array(6);for(let o=0;o<3;o++){let a=1/0,f=-1/0;for(let l=o;l<e.length;l+=3)a=Math.min(a,e[l]),f=Math.max(f,e[l]);s[o]=me((f+a)/2,"Mesh center"),s[o+3]=me((f-a)/2,"Mesh extent")}return s}function Mi(e,n,t){for(let r=0;r<3;r++)e[r]=me(n[r]*t[0]+n[r+4]*t[1]+n[r+8]*t[2]+n[r+12],"World center"),e[r+3]=me(Math.abs(n[r])*t[3]+Math.abs(n[r+4])*t[4]+Math.abs(n[r+8])*t[5],"World extent")}function Fi(e){let n=e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5]);if(!me(n,"World determinant")||Math.fround(n)===0)throw RangeError("Singular world transform");return n<0}function Ii(e,n){let t=yt(bt(Math.abs(e[1])>.98?[0,0,1]:[0,1,0],e),"sun basis"),r=[t,bt(e,t),e],i=new Float32Array(16);for(let s=0;s<3;s++){let o=r[s],a=1/0,f=-1/0;for(let d of n)for(let{box:h}of d.items){let u=Math.abs(o[0])*h[3]+Math.abs(o[1])*h[4]+Math.abs(o[2])*h[5],c=Xe(o,h);a=Math.min(a,c-u),f=Math.max(f,c+u)}let l=(s===2?-1:1)*1.96/Math.max(.001,f-a);for(let d=0;d<3;d++)i[4*d+s]=l*o[d];i[12+s]=-.5*(a+f)*l}return i[15]=1,i}function mt(e){let n=[];return{make(t){let r=e["create"+t]();if(!r)throw Error("Unable to allocate WebGL "+t);return n.push(()=>e["delete"+t](r)),r},free(){for(;n.length;)n.pop()()}}}function Wr(e,n,t){let r=n.make("Program");for(let[s,o]of[[e.VERTEX_SHADER,Ei],[e.FRAGMENT_SHADER,t]]){let a=e.createShader(s);if(!a)throw Error("Unable to allocate shader");try{if(e.shaderSource(a,o),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw Error("Stage shader: "+e.getShaderInfoLog(a));e.attachShader(r,a)}finally{e.deleteShader(a)}}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error("Stage link: "+e.getProgramInfoLog(r));let i={};for(let s=0;s<e.getProgramParameter(r,e.ACTIVE_UNIFORMS);s++){let{name:o}=e.getActiveUniform(r,s);i[o]=e.getUniformLocation(r,o)}return{id:r,u:i}}var xt=1024;function Ni(e,n){let t=Wr(e,n,Ti),r=n.make("Texture");e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,xt,xt);for(let[s,o]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE]])e.texParameteri(e.TEXTURE_2D,s,o);let i=n.make("Framebuffer");if(e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");return e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,null),{...t,texture:r,target:i}}function Si(e,n,t){let{positions:r,normals:i,uvs:s}=n.mesh,{indices:o}=n.mesh;o instanceof Uint16Array&&o.includes(65535)&&(o=new Uint32Array(o));function a(f){if(!f)return null;let l=n.owner.make("Buffer");return e.bindBuffer(e.ARRAY_BUFFER,l),e.bufferData(e.ARRAY_BUFFER,f,e.STATIC_DRAW),t.uploadedBytes+=f.byteLength,l}n.attributes=[a(r),a(i),a(s)],n.index=n.owner.make("Buffer"),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index),e.bufferData(e.ELEMENT_ARRAY_BUFFER,o,e.STATIC_DRAW),t.uploadedBytes+=o.byteLength,n.type=o instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT}function _i(e,n,t){let r=n.geometry;n.vao=n.owner.make("VertexArray"),e.bindVertexArray(n.vao),r.index||Si(e,r,t),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,r.index),r.attributes.forEach((i,s)=>{i&&(e.bindBuffer(e.ARRAY_BUFFER,i),e.enableVertexAttribArray(s),e.vertexAttribPointer(s,s===2?2:3,e.FLOAT,!1,0,0))}),n.buffer=n.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,n.buffer);for(let i=0;i<4;i++)e.enableVertexAttribArray(3+i),e.vertexAttribPointer(3+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(3+i,1);e.bindVertexArray(null)}function Ui(e,n,t,r,i){n.order.length!==n.items.length&&(n.order=n.items.slice());let s=0,o=n.order.length;for(;s<o;){if(jr(n.order[s].box,t)){s++;continue}do o--;while(s<o&&!jr(n.order[o].box,t));if(s===o)break;let c=n.order[s];n.order[s++]=n.order[o],n.order[o]=c}n.visible=s;let a=r?n.items.length:s,f=n.data.length/16,l=f>Math.max(32,4*n.items.length);if(!a){l&&(n.owner.free(),n.vao=n.buffer=null,n.data=new Float32Array(0),n.previous.length=0),n.previous.length=Math.min(n.previous.length,n.items.length);return}n.vao||_i(e,n,i),(f<a||l)&&(f=2**Math.ceil(Math.log2(a)),n.data=new Float32Array(f*16),n.previous.length=0,e.bindBuffer(e.ARRAY_BUFFER,n.buffer),e.bufferData(e.ARRAY_BUFFER,n.data.byteLength,e.DYNAMIC_DRAW));let d=-1,h=-1;function u(){e.bindBuffer(e.ARRAY_BUFFER,n.buffer);let c=h-d+1;e.bufferSubData(e.ARRAY_BUFFER,64*d,n.data,16*d,16*c),i.uploadedBytes+=64*c}for(let c=0;c<a;c++)n.previous[c]!==n.order[c].matrix&&(d>=0&&c-h>8&&(u(),d=-1),d<0&&(d=c),h=c,n.previous[c]=n.order[c].matrix,n.data.set(n.order[c].matrix,16*c));d>=0&&u(),n.previous.length=Math.min(n.previous.length,n.items.length)}function ki(e,n,t,r){let i=t.naturalWidth??t.videoWidth??t.width,s=t.naturalHeight??t.videoHeight??t.height,o=e.getParameter(e.MAX_TEXTURE_SIZE);if(!Number.isInteger(i)||!Number.isInteger(s)||i<=0||s<=0||i>o||s>o)throw RangeError("Invalid base color texture dimensions");let a=n.make("Texture");return e.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,e.RGBA,e.UNSIGNED_BYTE,t),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),r.uploadedBytes+=i*s*4,a}function gt(e=!1){return{drawCalls:0,triangles:0,visible:0,culled:0,uploadedBytes:0,shadowDrawCalls:0,shadowTriangles:0,batches:0,meshes:0,textures:0,instances:0,contextLost:e}}function zi(e,n){let{sun:t,background:r,ambient:i,shadows:s}=n,o=mt(e),a=new Map,f=new Set,l=new Map,d,h,u,c,m,p;function b(){e.useProgram(null),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.POLYGON_OFFSET_FILL);for(let x of f)x.owner.free();for(let x of a.values())x.owner.free();for(let x of l.values())x.owner.free();f.clear(),a.clear(),l.clear(),o.free(),d=null}try{m=Wr(e,o,s?Xr.replace("#version 300 es",`#version 300 es
#define SHADOW`):Xr),s&&(p=Ni(e,o))}catch(x){throw b(),x}function y(x){for(let w of a.values())w.used=!1;for(let w of l.values())w.used=!1;for(let w of f)w.count=0;for(let{mesh:w,material:E,matrix:T}of x){let A=a.get(w);A||(A={mesh:w,box:Ri(w),owner:mt(e),sides:[new Map,new Map]},a.set(w,A)),A.used=!0;let M=Fi(T)?1:0,R=A.sides[M],_=R.get(E);if(_||(_={geometry:A,table:R,side:M,material:E,owner:mt(e),items:[],count:0,order:[],previous:[],data:new Float32Array(0)},R.set(E,_),f.add(_)),_.count===0&&E.baseColorTexture){let N=E.baseColorTexture;l.has(N)||l.set(N,{owner:mt(e)}),_.texture=l.get(N),_.texture.used=!0}let F=_.items[_.count];F||(F={box:new Float64Array(6)},_.items.push(F)),F.matrix!==T&&(F.matrix=T,Mi(F.box,T,A.box)),_.count++}for(let w of f)w.items.length=w.count,!w.count&&(w.owner.free(),f.delete(w),w.table.delete(w.material));for(let w of[l,a])for(let[E,T]of w)T.used||(T.owner.free(),w.delete(E))}function g(x,w,E){let T=x.geometry,A=T.mesh.indices.length;e.frontFace(x.side?e.CW:e.CCW),x.material.doubleSided?e.disable(e.CULL_FACE):e.enable(e.CULL_FACE),e.bindVertexArray(x.vao),e.drawElementsInstanced(e.TRIANGLES,A,T.type,0,w),E.drawCalls++,E.triangles+=w*(A/3)}function v(x,w,E){let T=gt(),A=x!==d||x.revision!==h||h===void 0;if(A&&y(w),A||!u||E.m.some((R,_)=>R!==u[_])){let R=Ai(E.m);for(let _ of f)Ui(e,_,R,s,T);u=E.m}if(e.enable(e.DEPTH_TEST),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.cullFace(e.BACK),e.colorMask(!0,!0,!0,!0),e.clearDepth(1),p&&A&&f.size){c=Ii(t,f),e.bindFramebuffer(e.FRAMEBUFFER,p.target),e.viewport(0,0,xt,xt),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(p.id),e.uniformMatrix4fv(p.u.camera,!1,c),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.25,1);for(let R of f)g(R,R.count,T);e.disable(e.POLYGON_OFFSET_FILL),T.shadowDrawCalls=T.drawCalls,T.shadowTriangles=T.triangles}e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.clearColor(...r,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);let M=m.u;e.useProgram(m.id),e.uniformMatrix4fv(M.camera,!1,E.m),e.uniform3fv(M.eye,E.eye),e.uniform3fv(M.sun,t),e.uniform1f(M.ambient,i),p&&f.size&&(e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,p.texture),e.uniform1i(M.depthMap,1),e.uniformMatrix4fv(M.lightVP,!1,c)),e.activeTexture(e.TEXTURE0),e.uniform1i(M.baseMap,0);for(let R of f){if(!R.visible)continue;let{color:_=[.8,.8,.8],metallic:F=0,roughness:N=.5,emissive:I=[0,0,0],baseColorTexture:U}=R.material;U&&(R.texture.tex??=ki(e,R.texture.owner,U,T),e.bindTexture(e.TEXTURE_2D,R.texture.tex)),e.uniform1i(M.textured,U?1:0),e.uniform1i(M.flatNormal,R.geometry.mesh.normals?0:1),e.uniform3fv(M.baseColor,_),e.uniform3fv(M.emission,I),e.uniform1f(M.metal,F),e.uniform1f(M.rough,N),g(R,R.visible,T),T.visible+=R.visible,T.batches++}return e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.useProgram(null),T.instances=w.length,T.culled=T.instances-T.visible,T.meshes=a.size,T.textures=l.size,h=x.revision,d=x,T}return{draw:v,clear:b}}function vt(e,n={}){if(!e||typeof e.getContext!="function"||typeof e.addEventListener!="function"||typeof e.removeEventListener!="function")throw TypeError("Expected a canvas");if(!n||typeof n!="object"||Array.isArray(n))throw TypeError("Expected stage options");let{background:t=[.02,.025,.035],sun:r=[.45,.85,.4],ambient:i=.3,shadows:s=!1}=n;if(typeof s!="boolean"||me(i,"ambient")<0)throw RangeError("Invalid shadows or ambient");let o={sun:yt(je(r,"sun"),"sun"),ambient:i,shadows:s,background:je(t,"background",!0).map(p=>{let b=Math.min(p,16384),y=Math.min(1,b*(2.51*b+.03)/(b*(2.43*b+.59)+.14));return y<.0031308?12.92*y:1.055*y**(1/2.4)-.055})},a=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0});if(!a)throw Error("Stage requires WebGL 2");let f=null,l=!1,d=a.isContextLost();function h(p){p.preventDefault(),d=!0,f=null}function u(){d=!1,f=null}e.addEventListener("webglcontextlost",h),e.addEventListener("webglcontextrestored",u);function c(p,b={}){if(l)throw Error("Stage disposed");if(d||a.isContextLost())return gt(!0);if(!p||typeof p.update!="function")throw TypeError("Expected a Scene");if(!b||typeof b!="object"||Array.isArray(b))throw TypeError("Expected a camera");if(!(e.width>0&&e.height>0&&a.drawingBufferWidth>0&&a.drawingBufferHeight>0))throw RangeError("Empty stage dimensions");let y=We(b,a.drawingBufferWidth/a.drawingBufferHeight),g=p.update();if(!Array.isArray(g))throw TypeError("Expected scene render items");try{f??=zi(a,o);let v=f.draw(p,g,y);return a.isContextLost()?gt(!0):v}catch(v){if(f?.clear(),f=null,a.isContextLost())return gt(!0);throw v}}function m(){l||(l=!0,e.removeEventListener("webglcontextlost",h),e.removeEventListener("webglcontextrestored",u),f?.clear(),f=null)}return{draw:c,dispose:m}}var Pi=[0,0,0];function Te(e,n){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(n+" must have three coordinates");let t=[e[0],e[1],e[2]];if(!t.every(Number.isFinite))throw TypeError(n+" must be finite");return t}function Hr(e){if(typeof e!="string"||!e.trim())throw TypeError("Expected nonempty collider id")}function Yr(e,n){let t=[0,0,0];return t[e]=n,t}function Kr(e,n){return e.id<n.id?-1:e.id>n.id?1:0}function jt(e){let n=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let o of e)for(let a=0;a<3;a++)n[a]=Math.min(n[a],o.min[a]),t[a]=Math.max(t[a],o.max[a]);if(e.length<=4)return{min:n,max:t,boxes:e};let r=0;for(let o=1;o<3;o++)t[o]-n[o]>t[r]-n[r]&&(r=o);let i=o=>o.min[r]*.5+o.max[r]*.5;e.sort((o,a)=>i(o)-i(a)||Kr(o,a));let s=e.length>>1;return{min:n,max:t,left:jt(e.slice(0,s)),right:jt(e.slice(s))}}function Xt(e,n,t,r,i){let s=0,o=i;for(let a=0;a<3;a++){let f=e.min[a]-t[a]-n[a],l=e.max[a]+t[a]-n[a];if(r[a]===0){if(f>0||l<0)return 1/0}else{let d=f/r[a],h=l/r[a];if(s=Math.max(s,Math.min(d,h)),o=Math.min(o,Math.max(d,h)),s>o)return 1/0}}return s}function Li(e,n,t,r,i,s){let o=-1/0,a=1/0,f=0,l=-1,d=-1;for(let h=0;h<3;h++){let u=e.min[h]-t[h],c=e.max[h]+t[h];if(!Number.isFinite(u)||!Number.isFinite(c))throw RangeError("Collider expansion overflow");let m=r[h],p=n[h];if(!s){let g=8*Number.EPSILON*Math.max(Math.abs(p),t[h]);Math.abs(p-u)<=g?p=u:Math.abs(p-c)<=g&&(p=c)}if(s&&d<0&&(p===u||p===c)&&(d=h),m===0){if(s?p<u||p>c:p<=u||p>=c)return null;continue}let b=((m>0?u:c)-p)/m,y=((m>0?c:u)-p)/m;if(b>o?(o=b,f=1<<h):b===o&&(f|=1<<h),y<a&&(a=y,l=h),o>i||a<0||(s?o>a:o>=a))return null}if(s){if(o<=0&&d>=0)return{t:0,axis:d,sign:n[d]===e.min[d]?-1:1};if(o<0)return a>i||!Number.isFinite(a)?null:{t:a,axis:l,sign:Math.sign(r[l])};if(!Number.isFinite(o))return null;let h=f&1?0:f&2?1:2;return{t:o,axis:h,sign:-Math.sign(r[h])}}if(a<=0)return null;if(o<0)throw RangeError("Initial overlap with collider "+e.id);return{t:o,axes:f}}var xe=class{#e=new Map;#t=null;#r={nodesVisited:0,boxesTested:0,rebuilds:0};get size(){return this.#e.size}get stats(){return{...this.#r}}add(n){let t=n?.id;if(Hr(t),this.#e.has(t))throw RangeError("Duplicate collider "+t);let r=Te(n.min,"min"),i=Te(n.max,"max");if(r.some((s,o)=>s>=i[o]))throw RangeError("Expected min < max on each axis");return this.#e.set(t,{id:t,min:r,max:i}),this.#t=null,this}remove(n){return Hr(n),this.#e.delete(n)?(this.#t=null,!0):!1}clear(){this.#e.clear(),this.#t=null}#s(){this.#r.nodesVisited=this.#r.boxesTested=0,!this.#t&&this.size&&(this.#t=jt([...this.#e.values()]),this.#r.rebuilds++)}#n(n,t,r,i,s=!1){let o=[],a=this.#r,f=s?t:t.map((d,h)=>d+16*Number.EPSILON*Math.max(Math.abs(n[h]),d));function l(d){if(a.nodesVisited++,d.boxes){for(let p of d.boxes){a.boxesTested++;let b=Li(p,n,t,r,i,s);b&&(b.t<i&&(i=b.t,o.length=0),o.push({...b,box:p}))}return}let h=d.left,u=d.right,c=Xt(h,n,f,r,i),m=Xt(u,n,f,r,i);m<c&&([h,u]=[u,h],[c,m]=[m,c]),c!==1/0&&c<=i&&l(h),m!==1/0&&m<=i&&l(u)}return this.#t&&Xt(this.#t,n,f,r,i)!==1/0&&l(this.#t),o.length>1&&o.sort((d,h)=>Kr(d.box,h.box)),o}raycast(n,t,r=1/0){let i=Te(n,"origin"),s=Te(t,"direction");if(!(r===1/0||Number.isFinite(r)&&r>=0))throw RangeError("Invalid maxDistance");let o=Math.hypot(...s);if(!o||!Number.isFinite(o))throw RangeError("Invalid direction length");for(let l=0;l<3;l++)s[l]/=o;this.#s();let a=this.#n(i,Pi,s,r,!0)[0];if(!a)return null;let f=i.map((l,d)=>l+s[d]*a.t);return f[a.axis]=(a.sign<0?a.box.min:a.box.max)[a.axis],{id:a.box.id,normal:Yr(a.axis,a.sign),point:f,distance:a.t}}#o(n,t,r){let i=n.slice(),s=r.slice(),o=[];for(let a=0;a<3;a++){let f=this.#n(i,t,s,1),l=f.length?f[0].t:1;for(let h=0;h<3;h++)i[h]+=s[h]*l;if(!f.length)break;let d=0;for(let{box:h,axes:u}of f){d|=u;for(let c=0;c<3;c++)if(u&1<<c){let m=-Math.sign(s[c]);i[c]=m<0?h.min[c]-t[c]:h.max[c]+t[c],o.push({id:h.id,normal:Yr(c,m)})}}for(let h=0;h<3;h++)s[h]=d&1<<h?0:s[h]*(1-l);if(!s.some(Boolean))break}return{position:i,contacts:o}}#c(n,t){return this.#n(n,t,[0,-1,0],0).length>0}move(n,t,r,i={}){let s=Te(n,"center"),o=Te(t,"halfExtents"),a=Te(r,"delta");if(o.some(d=>d<=0))throw RangeError("Expected positive halfExtents");if(!i||typeof i!="object"||Array.isArray(i))throw TypeError("Expected move options");let{stepHeight:f=0}=i;if(!Number.isFinite(f)||f<0)throw RangeError("Invalid stepHeight");if(s.some((d,h)=>!Number.isFinite(Math.abs(d)+o[h]+Math.abs(a[h])+(h===1?f:0))))throw RangeError("Movement overflow");this.#s();let l=this.#o(s,o,a);if(f>0&&a[1]<=0&&l.contacts.some(d=>!d.normal[1])&&this.#c(s,o)){let d=this.#o(s,o,[0,f,0]),h=this.#o(d.position,o,[a[0],0,a[2]]),u=this.#o(h.position,o,[0,s[1]-d.position[1]+a[1],0]),c=u.position,m=Math.max(Math.abs(a[0]),Math.abs(a[2]));(c[0]-l.position[0])*(a[0]/m)+(c[2]-l.position[2])*(a[2]/m)>0&&this.#c(c,o)&&(l={position:c,contacts:[...d.contacts,...h.contacts,...u.contacts]})}return{...l,grounded:this.#c(l.position,o)}}};function Bi(e,n,t,r,i,s,o){let a=0;for(let c=0;c<4;c++)a+=t[r+c]*i[s+c];let f=a<0?-1:1;a=Math.abs(a);let l=1-o,d=o;if(a<.9995){let c=Math.acos(a),m=Math.sin(c);l=Math.sin((1-o)*c)/m,d=Math.sin(o*c)/m}let h=0;for(let c=0;c<4;c++){let m=l*t[r+c]+f*d*i[s+c];e[n+c]=m,h+=m*m}if(!(h>0))throw RangeError("Invalid quaternion");let u=1/Math.sqrt(h);for(let c=0;c<4;c++)e[n+c]*=u}function $r(e){return Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array}function Ci({path:e,times:n,values:t,interpolation:r="LINEAR"}){let i=e==="rotation"?4:3;if(!["position","rotation","scale"].includes(e))throw RangeError("Unsupported scene track path");if(r!=="STEP"&&r!=="LINEAR")throw RangeError("Unsupported interpolation");if(!$r(t)||t.length!==n.length*i)throw RangeError("Invalid key value count");let s=new Float64Array(n.length),o=new Float32Array(t.length);for(let a=0;a<s.length;a++){let f=n[a];if(!Number.isFinite(f)||f<0||a>0&&f<=s[a-1])throw RangeError("Key times must be finite, nonnegative and strictly increasing");s[a]=f;let l=a*i;for(let d=l;d<l+i;d++){let h=t[d];if(!Number.isFinite(h)||!Number.isFinite(Math.fround(h)))throw RangeError("Invalid key value");if(o[d]=h,e==="scale"&&(!o[d]||a&&r==="LINEAR"&&Math.sign(o[d])!==Math.sign(o[d-i])))throw RangeError("Scale may not reach or cross zero")}if(i===4){let d=Math.hypot(o[l],o[l+1],o[l+2],o[l+3]);if(Math.abs(d-1)>.001)throw RangeError("Expected unit rotation quaternion");for(let h=l;h<l+4;h++)o[h]/=d}}return{path:e,time:s,keys:o,width:i,interpolation:r}}function Di({time:e,keys:n,width:t,interpolation:r},i,s){let o=0,a=e.length;for(;a-o>1;){let h=o+a>>1;e[h]<=i?o=h:a=h}let f=o*t,l=a*t;if(r==="STEP"||a===e.length||i<=e[o]){for(let h=0;h<t;h++)s[h]=n[f+h];return}let d=(i-e[o])/(e[a]-e[o]);if(t===4)Bi(s,0,n,f,n,l,d);else for(let h=0;h<t;h++)s[h]=(1-d)*n[f+h]+d*n[l+h]}var Ae=class{#e=new Map;#t=0;#r;constructor(n,{name:t=""}={}){if(typeof t!="string"||!Array.isArray(n)||!n.length||n.length>16384)throw TypeError("Expected named scene clip with 1 to 16384 tracks");this.#r=t;let r=1e6;for(let i of n){let{node:s,times:o}=i;if(typeof s!="string"||!s.trim())throw TypeError("Invalid target node");if(!$r(o)||!o.length||(r-=o.length)<0)throw RangeError("Invalid key count or exceeded 1000000 keys");let a=Ci(i),f=this.#e.get(s);if(f||(f={tracks:[],patch:{}},this.#e.set(s,f)),Object.hasOwn(f.patch,a.path))throw RangeError("Duplicate animation channel");f.patch[a.path]=new Float32Array(a.width),f.tracks.push(a),this.#t=Math.max(this.#t,a.time[a.time.length-1])}}get duration(){return this.#t}get name(){return this.#r}seek(n,t,{loop:r=!1}={}){if(!Number.isFinite(t)||typeof r!="boolean")throw RangeError("Invalid playback time or loop flag");let i=Math.min(this.#t,Math.max(0,t));r&&this.#t>0&&(i=t%this.#t,i<0&&(i+=this.#t),(i===0||i===this.#t)&&(i=0));for(let[s,{tracks:o,patch:a}]of this.#e){if(!n.has(s))throw RangeError("Missing animation target "+s);for(let f of o)Di(f,i,a[f.path])}for(let[s,{patch:o}]of this.#e)n.set(s,o);return i}};var He=1024*1024;function S(e,n,t="invalid value"){if(!e)throw new Error(`GLB ${n}: ${t}`)}function $(e,n){return S(e!==null&&typeof e=="object"&&!Array.isArray(e),n,"expected object"),S(e.extensions===void 0,n,"unsupported extensions"),e}function re(e,n){return S(Array.isArray(e)&&e.length<=1e5,n,"expected array of at most 100000 entries"),e}function ge(e,n,t=4294967295){return S(Number.isSafeInteger(e)&&e>=0&&e<=t,n,"integer out of range"),e}function te(e,n,t){return e[ge(n,t,e.length-1)]}function ye(e,n,t,r=!1){return S(Array.isArray(e)&&e.length===n&&e.every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&(!r||i>=0&&i<=1)),t,"invalid vector"),e}function X(e,n){return e===void 0?n:e}function ve(e,n,t){for(let r of n)S(e[r]===void 0,t+"."+r,"unsupported feature")}function Oi(e){S(e instanceof ArrayBuffer&&e.byteLength>=32&&e.byteLength<=128*He,"header","expected ArrayBuffer up to 128 MiB");let n=new DataView(e),t=h=>n.getUint32(h,!0);S(t(0)===1179937895&&t(4)===2&&t(8)===n.byteLength,"header","expected binary glTF 2.0");let r=t(12),i=r+28;S(r%4===0&&r<=8*He&&i<=n.byteLength&&t(16)===1313821514,"JSON chunk");let s=t(i-8);S(s%4===0&&s+i===n.byteLength&&t(i-4)===5130562,"BIN chunk");let o;try{let h=new TextDecoder("utf-8",{fatal:!0});o=JSON.parse(h.decode(new Uint8Array(e,20,r)))}catch{S(!1,"JSON chunk","invalid UTF-8 or JSON")}$(o,"document");let a=$(o.asset,"asset");S(a.version==="2.0"&&X(a.minVersion,"2.0")==="2.0","asset.version","expected 2.0"),ve(o,["extensionsRequired","extensionsUsed","cameras","skins"],"document"),S(re(o.buffers,"buffers").length===1,"buffers","expected exactly one embedded buffer");let f=$(o.buffers[0],"buffers[0]");S(f.uri===void 0,"buffers[0].uri","external buffers unsupported");let l=ge(f.byteLength,"buffers[0].byteLength",s);S(l>0&&s-l<=3,"BIN chunk","invalid buffer length");for(let h=l;h<s;h++)S(n.getUint8(i+h)===0,"BIN padding");let d=re(o.bufferViews,"bufferViews").map((h,u)=>{let c="bufferViews["+u+"]",{buffer:m,byteLength:p,byteOffset:b=0,byteStride:y,target:g}=$(h,c);return S(m===0&&ge(p,c)>0&&ge(b,c)+p<=l,c,"buffer view out of bounds"),y!==void 0&&S(ge(y,c,252)>=4&&y%4===0,c+".byteStride"),S(g===void 0||g===34962||g===34963,c+".target"),{data:new DataView(n.buffer,i+b,p),byteStride:y,target:g}});return{doc:o,views:d}}function Gi(e,n,t,r){let i=192*He;function s(c,m){return i-=c.BYTES_PER_ELEMENT*m,S(i>=0,"geometry","decoded geometry exceeds 192 MiB"),new c(m)}let o=re(e.accessors,"accessors").map((c,m)=>{let p="accessors["+m+"]",{type:b,count:y,componentType:g,normalized:v=!1,byteOffset:x=0,bufferView:w}=$(c,p);ve(c,["sparse"],p);let{data:E,byteStride:T,target:A}=te(n,w,p+".bufferView"),M=b==="SCALAR"&&g!==5126,R=b==="VEC2",_=b==="SCALAR"?1:R?2:b==="VEC4"?4:3,F=g===5121||g===5123;S(M?(F||g===5125)&&v===!1:["SCALAR","VEC2","VEC3","VEC4"].includes(b)&&(g===5126&&v===!1||R&&F&&v===!0),p,"unsupported accessor type or normalization"),S(A===void 0||A===(M?34963:34962),p,"wrong bufferView target");let N=g===5121?1:g===5123?2:4,I=T===void 0?N*_:T;S(ge(y,p)>0&&ge(x,p)%N===0&&(E.byteOffset+x)%N===0,p,"invalid count or alignment"),S(M?T===void 0:I%4===0&&x%4===0,p,"invalid byteStride or attribute alignment"),S(I>=_*N&&x+(y-1)*I+_*N<=E.byteLength,p,"accessor out of bounds"),c.min!==void 0&&ye(c.min,_,p+".min"),c.max!==void 0&&ye(c.max,_,p+".max");let U=s(M?N===4?Uint32Array:Uint16Array:Float32Array,y*_),z=2**(8*N)-1,k=-1;for(let B=0,L=0;B<y;B++){let O=x+B*I;for(let D=0;D<_;D++){let q=O+D*N,G=g===5126?E.getFloat32(q,!0):N===4?E.getUint32(q,!0):N===2?E.getUint16(q,!0):E.getUint8(q);S(Number.isFinite(G),p,"non-finite component"),M&&(S(G!==z,p,"invalid primitive restart index"),k=Math.max(k,G)),U[L++]=v?G/z:G}}return{type:b,count:y,out:U,max:k,index:M,target:A,byteStride:T}}),a=new Set,f=384*He,l=new Map,d={color:[1,1,1],metallic:1,roughness:1};function h(c,m){$(c,m),ve(c,["targets"],m),S(X(c.mode,4)===4,m+".mode","only TRIANGLES supported");let p=$(c.attributes,m+".attributes");for(let T of Object.keys(p))S(["POSITION","NORMAL","TEXCOORD_0"].includes(T),m+"."+T,"unsupported vertex attribute");let b=te(o,p.POSITION,m+".POSITION");S(b.type==="VEC3"&&b.count>=3,m+".POSITION","expected at least three VEC3 positions");let y=c.material===void 0?d:te(t,c.material,m+".material");S(!r.has(y)||p.TEXCOORD_0!==void 0,m,"base color texture requires TEXCOORD_0");let g=p.NORMAL===void 0?null:te(o,p.NORMAL,m+".NORMAL"),v=p.TEXCOORD_0===void 0?null:te(o,p.TEXCOORD_0,m+".TEXCOORD_0"),x=c.indices===void 0?null:te(o,c.indices,m+".indices");if(g&&(S(g.type==="VEC3"&&g.count===b.count,m+".NORMAL"),!a.has(g))){let T=g.out;for(let A=0;A<T.length;A+=3)S(Math.abs(T[A]*T[A]+T[A+1]*T[A+1]+T[A+2]*T[A+2]-1)<.004,m+".NORMAL","expected unit normals");a.add(g)}v&&S(v.type==="VEC2"&&v.count===b.count,m+".TEXCOORD_0"),x&&S(x.index&&x.max<b.count,m+".indices","invalid index"),S((x?x.count:b.count)%3===0,m,"incomplete triangle");let w=[p.POSITION,p.NORMAL,p.TEXCOORD_0,c.indices].join("/"),E=l.get(w);if(!E){let T=x?x.out:s(b.count<=65535?Uint16Array:Uint32Array,b.count);if(!x)for(let A=0;A<T.length;A++)T[A]=A;E={positions:b.out,indices:T},g&&(E.normals=g.out),v&&(E.uvs=v.out),f-=E.positions.byteLength+E.indices.byteLength+(E.normals?.byteLength??0)+(E.uvs?.byteLength??0),S(f>=0,m,"distinct mesh layouts exceed 384 MiB"),l.set(w,E)}return{mesh:E,material:y}}return{layouts:re(e.meshes,"meshes").map((c,m)=>{let p="meshes["+m+"]";ve($(c,p),["weights"],p);let b=re(c.primitives,p+".primitives");return S(b.length,p,"empty mesh"),b.map((y,g)=>h(y,p+".primitives["+g+"]"))}),accessors:o}}function qi(e,n,t){let r=e.byteLength;if(n==="image/png")return S(r>=33&&e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(8)===13&&e.getUint32(12)===1229472850,t,"invalid PNG header"),[e.getUint32(16),e.getUint32(20)];S(n==="image/jpeg"&&r>4&&e.getUint16(0)===65496,t,"expected embedded PNG or JPEG");for(let i=2;i+4<r;){for(S(e.getUint8(i++)===255,t,"invalid JPEG marker");i<r&&e.getUint8(i)===255;)i++;if(i+3>r)break;let s=e.getUint8(i++),o=e.getUint16(i);if(S(o>=2&&i+o<=r,t,"invalid JPEG segment"),s===192||s===193||s===194)return S(o>=8,t,"invalid JPEG frame"),[e.getUint16(i+5),e.getUint16(i+3)];if(s===218||s===217)break;i+=o}S(!1,t,"unsupported JPEG frame")}function Vi(e,n,t){let r=33554432,i=128*He,s=re(X(e.images,[]),"images").map((d,h)=>{let u="images["+h+"]",{bufferView:c,mimeType:m,uri:p}=$(d,u);S(p===void 0,u,"image URIs unsupported"),S(t,u,"embedded textures require async loadModel()");let{data:b,byteStride:y,target:g}=te(n,c,u+".bufferView");S(y===void 0&&g===void 0,u,"invalid image bufferView"),i-=b.byteLength,S(i>=0,u,"encoded images exceed 128 MiB");let[v,x]=qi(b,m,u);return r-=v*x,S(v&&x&&v<=8192&&x<=8192&&r>=0,u,"image dimensions exceed limits"),{data:b,width:v,height:x,mimeType:m,path:u}}),o=re(X(e.samplers,[]),"samplers");o.forEach((d,h)=>{let u="samplers["+h+"]";$(d,u),S(X(d.wrapS,10497)===10497&&X(d.wrapT,10497)===10497&&X(d.minFilter,9987)===9987&&X(d.magFilter,9729)===9729,u,"unsupported sampler; expected repeat and linear mipmapped filtering")});let a=re(X(e.textures,[]),"textures").map((d,h)=>{let u="textures["+h+"]";return $(d,u),d.sampler!==void 0&&te(o,d.sampler,u+".sampler"),te(s,d.source,u+".source")}),f=new Map;return{materials:re(X(e.materials,[]),"materials").map((d,h)=>{let u="materials["+h+"]";ve($(d,u),["normalTexture","occlusionTexture","emissiveTexture"],u),S(X(d.alphaMode,"OPAQUE")==="OPAQUE",u+".alphaMode","only OPAQUE is supported");let c=$(X(d.pbrMetallicRoughness,{}),u+".pbrMetallicRoughness");ve(c,["metallicRoughnessTexture"],u);let m=ye(X(c.baseColorFactor,[1,1,1,1]),4,u+".baseColorFactor",!0),[p,b]=ye([X(c.metallicFactor,1),X(c.roughnessFactor,1)],2,u+".metallicFactor/roughnessFactor",!0),y=ye(X(d.emissiveFactor,[0,0,0]),3,u+".emissiveFactor",!0),g=X(d.doubleSided,!1);S(typeof g=="boolean",u+".doubleSided");let v={color:m.slice(0,3),metallic:p,roughness:b,emissive:y,doubleSided:g};if(c.baseColorTexture!==void 0){let x=$(c.baseColorTexture,u+".baseColorTexture");S(X(x.texCoord,0)===0,u+".baseColorTexture","only TEXCOORD_0 is supported"),f.set(v,te(a,x.index,u+".baseColorTexture.index"))}return v}),bindings:f}}function Xi(e,n){if(e.matrix===void 0){let c=ye(X(e.translation,[0,0,0]),3,n+".translation"),m=ye(X(e.scale,[1,1,1]),3,n+".scale"),p=ye(X(e.rotation,[0,0,0,1]),4,n+".rotation");return S(m.every(b=>Math.fround(b)!==0),n+".scale","zero scale"),S(Math.abs(Math.hypot(...p)-1)<.001,n+".rotation","expected unit quaternion"),{position:c,scale:m,rotation:p}}ve(e,["translation","rotation","scale"],n+".matrix");let t=ye(e.matrix,16,n+".matrix");S(t[3]===0&&t[7]===0&&t[11]===0&&t[15]===1,n+".matrix","expected affine transform");let r=[0,4,8].map(c=>Math.hypot(t[c],t[c+1],t[c+2]));S(r.every(c=>Math.fround(c)>0&&Number.isFinite(Math.fround(c))),n+".matrix","invalid scale");let i=r.map((c,m)=>t.slice(4*m,4*m+3).map(p=>p/c)),s=(c,m)=>c[0]*m[0]+c[1]*m[1]+c[2]*m[2],[o,a,f]=i;S(Math.max(Math.abs(s(o,a)),Math.abs(s(o,f)),Math.abs(s(a,f)))<1e-5,n+".matrix","shear unsupported");let l=[a[1]*f[2]-a[2]*f[1],a[2]*f[0]-a[0]*f[2],a[0]*f[1]-a[1]*f[0]];if(s(o,l)<0){r[0]*=-1;for(let c=0;c<3;c++)o[c]*=-1}let d=o[0]+a[1]+f[2],h;if(d>0)h=[a[2]-f[1],f[0]-o[2],o[1]-a[0],1+d];else{let c=o[0]>=a[1]&&o[0]>=f[2]?0:a[1]>=f[2]?1:2,m=(c+1)%3,p=(c+2)%3;h=[0,0,0,i[m][p]-i[p][m]],h[c]=1+2*i[c][c]-d,h[m]=i[c][m]+i[m][c],h[p]=i[c][p]+i[p][c]}let u=Math.hypot(...h);return{position:t.slice(12,15),scale:r,rotation:h.map(c=>c/u)}}function ji(e,n,t){let r=re(e.nodes,"nodes"),i=new Int32Array(r.length).fill(-1),s=r.map((c,m)=>{let p="nodes["+m+"]";ve($(c,p),["skin","weights","camera"],p);let b=c.mesh===void 0?[]:te(n,c.mesh,p+".mesh"),y=re(X(c.children,[]),p+".children");for(let g of y)ge(g,p+".children",r.length-1),S(i[g]===-1,p+".children","multiple parents or repeated child"),i[g]=m;return{parts:b,children:y,trs:Xi(c,p)}}),o=[];for(let c=0;c<s.length;c++)i[c]===-1&&o.push(c);let a=o.slice();for(let c=0;c<a.length;c++)for(let m of s[a[c]].children)a.push(m);S(a.length===s.length,"nodes","cycle in hierarchy");let f=re(X(e.scenes,[{nodes:o}]),"scenes").map((c,m)=>{let p="scenes["+m+"]",b=re(X($(c,p).nodes,[]),p+".nodes"),y=new Set;for(let g of b)ge(g,p+".nodes",s.length-1),S(i[g]===-1&&!y.has(g),p,"expected unique root nodes"),y.add(g);return b});e.scene!==void 0&&ge(e.scene,"scene",f.length-1);let l=te(f,X(t,X(e.scene,0)),"sceneIndex"),d=Array(s.length).fill(null),h=l.slice().reverse(),u=[];for(;h.length;){let c=h.pop(),{parts:m,children:p,trs:b}=s[c],y=d[c]="node_"+c,g=i[c]<0?null:d[i[c]];S(u.length+1+(m.length>1?m.length:0)<=1e5,"nodes","expanded scene exceeds 100000 nodes"),u.push({id:y,parent:g,...b,...m.length===1?m[0]:{}}),m.length>1&&m.forEach((v,x)=>u.push({id:y+"_primitive_"+x,parent:y,...v}));for(let v=p.length-1;v>=0;v--)h.push(p[v])}return{specs:u,nodeIds:d}}function Zr(e,n,t){let{sceneIndex:r}=$(n,"options"),{doc:i,views:s}=Oi(e),{materials:o,bindings:a}=Vi(i,s,t),{layouts:f,accessors:l}=Gi(i,s,o,a),d=ji(i,f,r);return{...d,animations:Wi(i,l,d.nodeIds),bindings:a}}function Jr({specs:e,nodeIds:n,animations:t},r){let i=new pe;for(let s of e)i.add(s);return i.update(),{scene:i,nodeIds:n,animations:t,dispose:r}}function Qr(e,n={}){return Jr(Zr(e,n,!1),()=>{})}async function en(e,n={}){let t=Zr(e,n,!0),r=new Map;function i(){for(let s of r.values())s.close();r.clear()}try{let s=new Map;for(let{material:o}of t.specs){let a=t.bindings.get(o);!a||s.has(a)||(S(typeof globalThis.createImageBitmap=="function",a.path,"createImageBitmap unavailable"),s.set(a,new Blob([a.data],{type:a.mimeType})))}for(let[o,a]of s){let f=await globalThis.createImageBitmap(a,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(l=>{throw new Error("GLB "+o.path+": image decode failed",{cause:l})});r.set(o,f),S(f.width===o.width&&f.height===o.height,o.path,"decoded dimensions differ from header")}for(let[o,a]of t.bindings)r.has(a)&&(o.baseColorTexture=r.get(a));return Jr(t,i)}catch(s){throw i(),s}}function Wi(e,n,t){let r=[],i=1e6,s=16384;for(let[o,a]of re(X(e.animations,[]),"animations").entries()){let f="animations["+o+"]",{name:l="",samplers:d,channels:h}=$(a,f);S(typeof l=="string",f+".name"),S(re(h,f+".channels").length>0&&(s-=h.length)>=0,f+".channels","expected 1 to 16384 total channels");let u=re(d,f+".samplers").map((p,b)=>{let y=f+".samplers["+b+"]",{input:g,output:v,interpolation:x="LINEAR"}=$(p,y);S(x==="LINEAR"||x==="STEP",y,"unsupported interpolation");let w=te(n,g,y+".input"),E=te(n,v,y+".output");return S(w.type==="SCALAR"&&!w.index&&w.target===void 0&&w.byteStride===void 0,y,"expected tightly packed float times"),S((E.type==="VEC3"||E.type==="VEC4")&&E.target===void 0&&E.byteStride===void 0&&w.count===E.count,y,"invalid animation output type or count"),{times:w.out,values:E.out,interpolation:x}}),c=[],m=[];for(let[p,b]of h.entries()){let y=f+".channels["+p+"]",{sampler:g,target:v}=$(b,y),x=te(u,g,y+".sampler"),{node:w,path:E}=$(v,y+".target"),T=te(e.nodes,w,y+".target.node");S(T.matrix===void 0,y,"animated node must use TRS"),S(["translation","rotation","scale"].includes(E),y+".target.path","unsupported animation path"),S(x.values.length===x.times.length*(E==="rotation"?4:3),y,"wrong output width"),S((i-=x.times.length)>=0,y,"animation exceeds 1000000 keys"),(t[w]===null?m:c).push({...x,node:"node_"+w,path:E==="translation"?"position":E})}try{m.length&&new Ae(m,{name:l}),c.length&&r.push(new Ae(c,{name:l}))}catch(p){throw new Error("GLB "+f+": "+p.message,{cause:p})}}return r}function le(e,n,t,r){if(!Number.isSafeInteger(e)||e<n||e>t)throw new RangeError(r+" must be an integer in ["+n+", "+t+"]");return e}function Ye(e,n){if(!e||typeof e!="object"||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw new TypeError(n+" must be an object");return e}function Wt(e){if(typeof e!="string"||!e.trim()||e.length>64||e in Object.prototype||e==="prototype")throw new TypeError("Invalid action name");return e}function wt(e){if(!Number.isFinite(e))throw new TypeError("Expected finite action value");return Math.max(-1,Math.min(1,e))}function tn(e){let n={},t=Object.keys(Ye(e,"Actions"));le(t.length,0,32,"Action count");for(let r of t){let i=wt(e[Wt(r)]);n[r]=(Math.sign(i)*Math.round(Math.abs(i)*32767)||0)/32767}return Object.freeze(n)}function Hi(e,n){let{version:t,ticks:r,names:i,data:s}=Ye(e,"Replay");if(t!==1||e.hz!==n)throw new TypeError("Incompatible replay version or tick rate");if(le(r,0,216e3,"Replay ticks"),!Array.isArray(i)||!Array.isArray(s))throw new TypeError("Invalid replay arrays");le(i.length,0,32,"Replay channels");let o=[];for(let d of i){if(o.includes(Wt(d)))throw new TypeError("Duplicate replay channel");o.push(d)}le(s.length,r,r*(1+2*o.length),"Replay data length");let a=new Int16Array(s.length),f=0;function l(d,h){let u=le(s[f],d,h,"Replay word "+f);return a[f++]=u,u}for(let d=0;d<r;d++){let h=l(0,o.length),u=0;for(let c=0;c<h;c++){let m=1<<l(0,o.length-1);if(u&m)throw new TypeError("Repeated action in replay tick");u|=m,l(-32767,32767)}}if(f!==s.length)throw new TypeError("Trailing replay data");return{tape:a,channels:o,ticks:r}}var Le=class{#e;#t;#r;#s;#n=0;#o=0;#c=0;#h;#i;#f=[];#a=0;#d=0;#u=null;#l;#m=null;#p=0;#w;#v=null;#b=!1;#g=!1;#E=!1;#y=!1;constructor({step:n,render:t,hz:r,maxSteps:i=8,capacity:s=3600,playback:o,frames:a=globalThis}={}){if(typeof n!="function"||t!==void 0&&typeof t!="function")throw new TypeError("Expected step and optional render functions");if(this.#e=n,this.#t=t,this.#r=le(r===void 0?o?.hz??60:r,1,1e3,"hz"),this.#s=le(i,1,1e4,"maxSteps"),this.#h=le(s,0,216e3,"capacity"),this.#l=a,o!==void 0){let{tape:f,channels:l,ticks:d}=Hi(o,this.#r);this.#i=f,this.#f=l,this.#u=d}else this.#i=new Int16Array(Math.min(1024,s*65))}get tick(){return this.#n}get hz(){return this.#r}get alpha(){return this.#o}get dropped(){return this.#c}get running(){return this.#b}get paused(){return this.#g}get disposed(){return this.#y}get done(){return this.#u===this.#n}get truncated(){return this.#d<this.#n}#x(){if(this.#y)throw new Error("Runtime disposed")}#R(n){if(this.#n>=this.#h||this.truncated)return;let t=Object.keys(n),r=this.#a+1+2*t.length;if(r>this.#i.length){let s=new Int16Array(Math.min(this.#h*65,Math.max(r,2*this.#i.length)));s.set(this.#i),this.#i=s}let i=this.#a;this.#i[i++]=t.length;for(let s of t){let o=this.#f.indexOf(s);if(o<0){if(this.#f.length===32)return;o=this.#f.push(s)-1}this.#i[i++]=o,this.#i[i++]=Math.round(n[s]*32767)}this.#a=i,this.#d++}#M(){let n={},t=this.#a,r=this.#i[t++];for(let i=0;i<r;i++)n[this.#f[this.#i[t++]]]=this.#i[t++]/32767;return Object.freeze(n)}recording(){return this.#x(),{version:1,hz:this.#r,ticks:this.#d,names:this.#f.slice(),data:Array.from(this.#i.subarray(0,this.#a))}}advance(n,t={}){if(this.#x(),this.#E)throw new Error("Runtime cannot advance recursively");if(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER/this.#r)throw new RangeError("Invalid elapsed seconds");if(this.#g||this.done)return 0;this.#E=!0;let r=this.#n,i=this.#p;try{let s=typeof t=="function",o=this.#u===null&&!s?tn(t):null,a=this.#o+n*this.#r,f=Math.floor(a+1e-9);this.#o=Math.max(0,a-f);let l=Math.min(f,this.#s);this.#c+=(f-l)/this.#r;for(let d=0;d<l&&!this.done&&i===this.#p;d++){let h=this.#u!==null?this.#M():o??tn(t(this.#n));if(i!==this.#p)break;this.#e(1/this.#r,h,this.#n),this.#y||(this.#u===null?this.#R(h):(this.#a+=1+2*this.#i[this.#a],this.#d++)),this.#n++}return this.done&&(this.#o=0),i===this.#p&&this.#t?.(this.#o),this.done&&this.stop(),this.#n-r}finally{this.#E=!1}}#A(){this.#p++,this.#v=null,this.#m!==null&&this.#l.cancelAnimationFrame(this.#m),this.#m=null}#T(){if(!this.#b||this.#g||this.#m!==null)return;let n=this.#p;try{this.#m=this.#l.requestAnimationFrame(t=>{if(n===this.#p){this.#m=null;try{if(!Number.isFinite(t))throw new RangeError("Invalid frame timestamp");let r=this.#v===null?0:Math.max(0,t-this.#v)*.001;this.#v=t,this.advance(r,this.#w)}catch(r){throw this.stop(),r}this.#T()}})}catch(t){throw this.stop(),t}}start(n){if(this.#x(),!(this.#b||this.done)){if(n!==void 0&&typeof n!="function")throw new TypeError("Expected an action provider");if(typeof this.#l?.requestAnimationFrame!="function"||typeof this.#l.cancelAnimationFrame!="function")throw new Error("Animation frames unavailable. Use advance() or supply frames.");this.#w=n,this.#b=!0,this.#T()}}stop(){this.#b=!1,this.#w=void 0,this.#A()}pause(){this.#x(),this.#g=!0,this.#A()}resume(){this.#x(),this.#g=!1,this.#T()}dispose(){this.#y||(this.stop(),this.#y=!0,this.#g=!1,this.#e=this.#t=this.#l=this.#i=null,this.#f=[])}};function rn({keys:e={},buttons:n={},axes:t={},touch:r={},target:i=globalThis.window,gamepad:s=0,deadzone:o=.15,preventDefault:a=!0}={}){if(!Number.isFinite(o)||o<0||o>=1)throw new RangeError("deadzone must be in [0, 1)");if(le(s,0,255,"Gamepad index"),typeof a!="boolean")throw new TypeError("Expected boolean preventDefault");let f=new Set,l=new Map,d={},h=[],u=i?.document,c=!1,m=!0;function p(F){let N=typeof F=="string"?{[F]:1}:Ye(F,"Binding"),I=Object.entries(N);if(!I.length)throw new TypeError("Empty action binding");for(let[U,z]of I)if(d[Wt(U)]=0,wt(z)!==z)throw new RangeError("Action weight outside [-1, 1]");return I}function b(F,N=!1){let I=new Map;for(let[U,z]of Object.entries(Ye(F,"Bindings"))){if(!U.trim()||U.length>64)throw new TypeError("Invalid input code");if(N&&String(le(Number(U),0,255,"Control index"))!==U)throw new TypeError("Invalid control index");I.set(U,p(z))}return I}let y=b(e),g=b(n,!0),v=b(t,!0),x=Array.isArray(r)?r.map(({element:F,action:N})=>[F,p(N)]):Object.entries(Ye(r,"Touch targets")).map(([F,N])=>[N,p(F)]),w=new Map;for(let[F,N]of x){w.has(F)||w.set(F,[]);for(let I of N)w.get(F).push(I)}le(Object.keys(d).length,0,32,"Action count");function E(){f.clear();for(let[F,{element:N}]of l)try{N.hasPointerCapture?.(F)&&N.releasePointerCapture(F)}catch{}l.clear()}function T(){if(!c){c=!0,E();for(let[F,N,I]of h)F.removeEventListener(N,I);h.length=0}}function A(F,N,I){if(typeof F?.addEventListener!="function"||typeof F.removeEventListener!="function")throw new TypeError("Expected event target for "+N);F.addEventListener(N,I),h.push([F,N,I])}let M=()=>!c&&m&&!u?.hidden,R=F=>l.delete(F.pointerId);try{A(i,"blur",()=>{m=!1,E()}),A(i,"focus",()=>{m=!0}),u&&A(u,"visibilitychange",E),A(i,"keydown",F=>{!M()||!y.has(F.code)||F.defaultPrevented||F.ctrlKey||F.altKey||F.metaKey||F.target?.isContentEditable||F.target?.closest?.("input,select,textarea,button")||(a&&F.preventDefault(),F.repeat||f.add(F.code))}),A(i,"keyup",F=>f.delete(F.code)),A(i,"pointerup",R),A(i,"pointercancel",R);for(let[F,N]of w){A(F,"pointerdown",I=>{if(!(!M()||I.button!==0||l.size>=32)){a&&I.preventDefault(),l.set(I.pointerId,{element:F,pairs:N});try{F.setPointerCapture?.(I.pointerId)}catch{}}});for(let I of["pointerup","pointercancel","lostpointercapture"])A(F,I,R)}}catch(F){throw T(),F}function _(){let F={...d};if(!M())return F;function N(I,U){for(let[z,k]of I)F[z]+=U*k}for(let I of f)N(y.get(I),1);for(let{pairs:I}of l.values())N(I,1);if(g.size||v.size){let I;try{I=i.navigator?.getGamepads?.()?.[s]}catch{}if(I&&I.connected!==!1){for(let[U,z]of g){let k=I.buttons?.[U],B=k?.value??(k?.pressed?1:0);Number.isFinite(B)&&N(z,Math.max(0,wt(B)))}for(let[U,z]of v){let k=I.axes?.[U];Number.isFinite(k)&&Math.abs(k)>o&&N(z,Math.sign(k)*(Math.min(1,Math.abs(k))-o)/(1-o))}}}for(let I of Object.keys(F))F[I]=wt(F[I]);return F}return Object.assign(_,{dispose:T})}var Et=class{#e=new Map;#t=0;#r;#s=Symbol();constructor(n){if(!Number.isSafeInteger(n)||n<1)throw RangeError("Expected a positive byte budget");this.#r=n}get bytes(){return this.#t}get size(){return this.#e.size}get budget(){return this.#r}has(n){return this.#e.has(n)}get(n){let t=this.#e.get(n);if(t)return this.#s!==n&&(this.#e.delete(n),this.#e.set(n,t),this.#s=n),t.resource}add(n,t,r,i){if(this.#e.has(n))throw Error("Resource already resident");if(t==null||typeof i!="function")throw TypeError("Expected a resource and a disposal callback");if(!Number.isSafeInteger(r)||r<1)throw RangeError("Expected a positive resource size");for(;this.size&&this.#t>this.#r-r;)this.delete(this.#e.keys().next().value);return this.#e.set(n,{resource:t,bytes:r,dispose:i}),this.#s=n,this.#t+=r,t}delete(n){let t=this.#e.get(n);return t?(this.#e.delete(n),(Object.is(this.#s,n)||this.#s===n)&&(this.#s=Symbol()),this.#t-=t.bytes,t.dispose(t.resource),!0):!1}clear(){let n=[];for(let t of[...this.#e.keys()])try{this.delete(t)}catch(r){n.push(r)}if(n.length)throw new AggregateError(n,"Resource disposal failed")}};function H(e,n,t){if(e)return;let r=new TypeError(n+" "+t);throw r.path=n,r}function Be(e,n,t){H(e&&typeof e=="object"&&!Array.isArray(e)&&[null,Object.prototype].includes(Object.getPrototypeOf(e)),n,"must be an object");for(let r of Object.keys(e))H(t.includes(r),n+"."+r,"is unknown")}function Ce(e,n,t=-1/0,r=1/0){return H(Array.isArray(e)&&e.length===3&&Array.from(e).every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&i>=t&&i<=r),n,"must contain three valid components"),[...e]}function Yi(e,n){return H(typeof e=="string"&&e.trim().length>0&&e.length<=128,n,"must be a nonempty ID up to 128 characters"),e}function Ht(e,n,t){return H(e.has(n),t,"references an unknown ID"),e.get(n)}function Yt(e,n,t,r){let i="$."+n,s=new Map;H(Array.isArray(e)&&e.length<=t,i,"must be an array of at most "+t+" items");for(let o=0;o<e.length;o++){let a=e[o],f=i+"["+o+"]",l=Yi(a?.id,f+".id");H(!s.has(l),f+".id","is duplicated"),s.set(l,r(a,f))}return s}function Ki(e){Be(e,"$.camera",["eye","target","up","near","far","fov"]);let n=Ce(e.eye===void 0?[0,2,6]:e.eye,"$.camera.eye"),t=Ce(e.target===void 0?[0,0,0]:e.target,"$.camera.target"),r=Ce(e.up===void 0?[0,1,0]:e.up,"$.camera.up"),[i,s,o]=n.map((h,u)=>h-t[u]);H(Math.hypot(i,s,o)>1e-6,"$.camera.eye","must differ from target"),H(Math.hypot(s*r[2]-o*r[1],o*r[0]-i*r[2],i*r[1]-s*r[0])>1e-6,"$.camera.up","must be independent of view direction");let{near:a=.05,far:f=500,fov:l=Math.PI/3}=e;H(Number.isFinite(a)&&a>0,"$.camera.near","must be positive"),H(Number.isFinite(f)&&f>a,"$.camera.far","must be beyond near"),H(Number.isFinite(l)&&l>0&&l<Math.PI,"$.camera.fov","must be in (0, pi) radians");let d={eye:n,target:t,up:r,near:a,far:f,fov:l};try{We(d,1)}catch(h){H(!1,"$.camera",h.message)}return d}function nn(e){Be(e,"$",["format","meshes","materials","nodes","camera"]),H(e.format==="ag-scene-1","$.format","must be ag-scene-1");let n=Ki(e.camera===void 0?{}:e.camera),t=2e6,r=Yt(e.meshes,"meshes",4096,(u,c)=>{if(u.type==="box"){Be(u,c,["id","type","size"]);let b=Ce(u.size===void 0?[1,1,1]:u.size,c+".size",1e-6);return H((t-=24)>=0,c,"exceeds geometry budget"),dt(...b)}H(u.type==="sphere",c+".type","must be box or sphere"),Be(u,c,["id","type","radius","segments"]);let{radius:m=1,segments:p=32}=u;return H(Number.isFinite(m)&&m>=1e-6&&Number.isFinite(Math.fround(m)),c+".radius","must be positive"),H(Number.isInteger(p)&&p>=4&&p<=128,c+".segments","must be an integer in [4,128]"),H((t-=(p+1)**2)>=0,c,"exceeds geometry budget"),pt(m,p)}),i=Yt(e.materials===void 0?[]:e.materials,"materials",4096,(u,c)=>{Be(u,c,["id","color","metallic","roughness","emissive","doubleSided"]);let{id:m,...p}=u;u.color!==void 0&&(p.color=Ce(u.color,c+".color",0,1)),u.emissive!==void 0&&(p.emissive=Ce(u.emissive,c+".emissive",0));for(let b of["roughness","metallic"])u[b]!==void 0&&H(Number.isFinite(u[b])&&u[b]>=0&&u[b]<=1,c+"."+b,"must be in [0,1]");return u.doubleSided!==void 0&&H(typeof u.doubleSided=="boolean",c+".doubleSided","must be boolean"),p}),s=Yt(e.nodes,"nodes",1e5,(u,c)=>{Be(u,c,["id","parent","position","rotation","scale","visible","mesh","material","solid"]);let{mesh:m,material:p,solid:b=!1,...y}=u;return H(typeof b=="boolean",c+".solid","must be boolean"),m!==void 0&&(y.mesh=Ht(r,m,c+".mesh")),p!==void 0&&(y.material=Ht(i,p,c+".material")),b&&H(!!y.mesh,c+".mesh","is required on solid nodes"),{spec:y,path:c,solid:b,children:[]}}),o=[];for(let u of s.values()){let c=u.spec.parent;c==null?o.push(u):Ht(s,c,u.path+".parent").children.push(u)}let a=new pe,f=new xe;for(let u=0;u<o.length;u++){let{spec:c,path:m,children:p}=o[u];try{a.add(c)}catch(b){H(!1,m,b.message)}for(let b of p)o.push(b)}if(o.length!==s.size){let u=new Set(o),c=Array.from(s.values()).find(m=>!u.has(m));H(!1,c.path+".parent","belongs to a cycle or its descendants")}a.update();let l=o.filter(u=>u.solid).map(u=>u.spec.id),d=new WeakMap;function h(){let u=[];for(let c of l){if(!a.has(c))continue;let{mesh:m}=a.get(c);if(!m)continue;let p=a.worldMatrix(c),b=d.get(m);if(!b){let w=[1/0,1/0,1/0],E=[-1/0,-1/0,-1/0];m.positions.forEach((T,A)=>{let M=A%3;w[M]=Math.min(w[M],T),E[M]=Math.max(E[M],T)}),b={center:w.map((T,A)=>(T+E[A])/2),half:w.map((T,A)=>(E[A]-T)/2)},d.set(m,b)}let{center:y,half:g}=b,v=[],x=[];for(let w=0;w<3;w++){let E=p[12+w]+p[w]*y[0]+p[w+4]*y[1]+p[w+8]*y[2],T=Math.abs(p[w])*g[0]+Math.abs(p[w+4])*g[1]+Math.abs(p[w+8])*g[2];v.push(E-T),x.push(E+T),H(Number.isFinite(v[w])&&Number.isFinite(x[w])&&v[w]<x[w],s.get(c).path,"has unrepresentable collision bounds")}u.push({id:c,min:v,max:x})}f.clear();for(let c of u)f.add(c)}return h(),{scene:a,physics:f,camera:n,rebuildColliders:h}}function on({canvas:e,scene:n=new pe,physics:t=new xe,camera:r={},graphics:i,pixelRatio:s=1,step:o,render:a,hz:f,maxSteps:l,capacity:d,playback:h}={}){if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid pixel ratio");if(o!==void 0&&typeof o!="function")throw TypeError("Expected step callback");if(a!==void 0&&typeof a!="function")throw TypeError("Expected render callback");let u=!1,c,m,p=null,b=!1,y=!1,g=new AbortController,v=new Le({hz:f,maxSteps:l,capacity:d,playback:h,step:(R,_,F)=>o?.(M,R,_,F),render:R=>{a?.(M,R),c&&!u&&T()}});function x(){if(u)throw Error("Engine disposed")}function w(){x(),e&&E()}function E(R){let _=getComputedStyle(e),F=R?.width??e.clientWidth-parseFloat(_.paddingLeft)-parseFloat(_.paddingRight),N=R?.height??e.clientHeight-parseFloat(_.paddingTop)-parseFloat(_.paddingBottom),I=Math.round(F*s),U=Math.round(N*s);if(!(I>0&&U>0)||e.width===I&&e.height===U)return;let z=_.width,k=_.height;e.width!==I&&(e.width=I),e.height!==U&&(e.height=U),_.width!==z&&(e.style.width=z),_.height!==k&&(e.style.height=k),p&&!b&&T()}function T(){if(x(),!c)throw Error("Drawing requires a canvas");return p=c.draw(n,r),p}function A(){e&&(document.hidden||b)||y?v.pause():v.paused&&v.resume()}let M={scene:n,physics:t,camera:r,runtime:v,get stats(){return p},get disposed(){return u},draw:T,resize:w,start(R){return x(),v.start(R),A(),M},stop(){return x(),v.stop(),M},pause(){return x(),y=!0,A(),M},resume(){return x(),y=!1,A(),M},advance(R,_){return x(),v.advance(R,_)},dispose(){u||(u=!0,g.abort(),m?.disconnect(),v.dispose(),c?.dispose(),c=void 0)}};if(e)try{w(),c=vt(e,i);let R={signal:g.signal};e.addEventListener("webglcontextlost",()=>{b=!0,A()},R),e.addEventListener("webglcontextrestored",()=>{b=!1,A(),T()},R),document.addEventListener("visibilitychange",A,R),typeof ResizeObserver<"u"&&(m=new ResizeObserver(([_])=>{u||E(_.contentRect)}),m.observe(e))}catch(R){throw M.dispose(),R}return M}function sn({positions:e,indices:n,normals:t,uvs:r}){function i(u,c,m){if(!Array.isArray(u)&&!(ArrayBuffer.isView(u)&&typeof u.length=="number"))throw TypeError(c+" must be a numeric array");if(!u.length||u.length%m)throw RangeError(c+" must contain complete groups of "+m);return u.length/m}let s=i(e,"positions",3);i(n,"indices",3);function o(u,c,m){if(i(u,c,m)!==s)throw RangeError(c+" must match the position count");let p=new Float32Array(u.length);for(let b=0;b<p.length;b++){let y=u[b];if(!Number.isFinite(y)||!Number.isFinite(Math.fround(y)))throw RangeError(c+"["+b+"] must be a finite float32");p[b]=y}return p}let a=o(e,"positions",3),f=s<=65536?new Uint16Array(n.length):new Uint32Array(n.length);for(let u=0;u<f.length;u++){let c=n[u];if(!Number.isInteger(c)||c<0||c>=s)throw RangeError("indices["+u+"] must be a valid vertex index");f[u]=c}let l=t===void 0?new Float32Array(a.length):o(t,"normals",3),d={positions:a,indices:f,normals:l};r!==void 0&&(d.uvs=o(r,"uvs",2));let h=t===void 0?new Float64Array(a.length):l;if(t===void 0)for(let u=0;u<f.length;u+=3){let c=3*f[u],m=3*f[u+1],p=3*f[u+2],b=a[m]-a[c],y=a[m+1]-a[c+1],g=a[m+2]-a[c+2],v=a[p]-a[c],x=a[p+1]-a[c+1],w=a[p+2]-a[c+2],E=y*w-g*x,T=g*v-b*w,A=b*x-y*v;for(let M=u;M<u+3;M++){let R=3*f[M];h[R]+=E,h[R+1]+=T,h[R+2]+=A}}for(let u=0;u<l.length;u+=3){let c=Math.hypot(h[u],h[u+1],h[u+2]);if(c)l[u]=h[u]/c,l[u+1]=h[u+1]/c,l[u+2]=h[u+2]/c;else{if(t!==void 0)throw RangeError("normals must be nonzero at vertex "+u/3);l[u+1]=1}}return d}function $i(){return`self.onmessage = function(event) {
    try {
      const mesh = (${sn.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`}async function an(e,{signal:n,worker:t=!0}={}){if(typeof t!="boolean")throw TypeError("worker must be boolean");if(n!==void 0&&(typeof n?.aborted!="boolean"||typeof n.addEventListener!="function"||typeof n.removeEventListener!="function"))throw TypeError("signal must be an AbortSignal");if(n?.aborted)throw n.reason;let{positions:r,indices:i,normals:s,uvs:o}=e,a={positions:r,indices:i,normals:s,uvs:o};if(t&&typeof Worker=="function"){let f,l,d,h;try{f=URL.createObjectURL(new Blob([$i()],{type:"text/javascript"})),l=new Worker(f),h=await new Promise((u,c)=>{if(d=()=>c(n.reason),n?.addEventListener("abort",d,{once:!0}),n?.aborted)return d();l.onmessage=m=>u(m.data),l.onerror=m=>{m.preventDefault(),u(null)},l.onmessageerror=()=>u(null),l.postMessage(a)})}catch{}finally{d&&n?.removeEventListener("abort",d),l?.terminate(),f&&URL.revokeObjectURL(f)}if(n?.aborted)throw n.reason;if(h?.mesh)return h.mesh;if(h?.message){let u=h.name==="TypeError"?TypeError:RangeError;throw new u(h.message)}}if(await Promise.resolve(),n?.aborted)throw n.reason;return sn(a)}var Re=(e,n)=>e[0]*n[0]+e[1]*n[1]+e[2]*n[2],Me=(e,n)=>[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]];function cn(e,n){if(!Array.isArray(e)&&!ArrayBuffer.isView(e)||e.length!==3||![e[0],e[1],e[2]].every(Number.isFinite))throw TypeError(n+" must be three finite numbers")}function $t(e){let n=Math.hypot(...e);if(!n||!Number.isFinite(n))throw RangeError("Invalid direction");return[e[0]/n,e[1]/n,e[2]/n]}function ln(e,n,t,r){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");if(![n,t,r].every(Number.isFinite)||n<=0)throw RangeError("Expected a positive aspect and finite coordinates");let{eye:i,m:s}=We(e,n),o=(a,f)=>[0,4,8].map(l=>s[l+a]-f*s[l+3]);return{origin:i,direction:$t(Me(o(1,r),o(0,t)))}}var Kt=new WeakMap,fn=new WeakMap,un=()=>[1/0,1/0,1/0,-1/0,-1/0,-1/0];function hn(e){let n=fn.get(e);if(n)return n;let t=un(),r=e.positions;for(let i=0;i<r.length;i+=3)for(let s=0;s<3;s++)t[s]=Math.min(t[s],r[i+s]),t[s+3]=Math.max(t[s+3],r[i+s]);return n={box:t},fn.set(e,n),n}function Zi(e,n,t){let r=hn(e.mesh).box,i=e.matrix;for(let s=0;s<3;s++){let o=i[12+s],a=o;for(let f=0;f<3;f++){let l=i[f*4+s],d=l*r[f],h=l*r[f+3];o+=Math.min(d,h),a+=Math.max(d,h)}n[t+s]=o,n[t+s+3]=a}}function Ji({positions:e,indices:n}){return dn(n.length/3,(t,r,i)=>{let s=n[t*3]*3,o=n[t*3+1]*3,a=n[t*3+2]*3;for(let f=0;f<3;f++)r[i+f]=Math.min(e[s+f],e[o+f],e[a+f]),r[i+f+3]=Math.max(e[s+f],e[o+f],e[a+f])})}function dn(e,n){let t=new Float64Array(e*6),r=new Uint32Array(e);for(let s=0;s<e;s++)n(s,t,6*s),r[s]=s;function i(s,o){let a=un();for(let h=s;h<o;h++){let u=6*r[h];for(let c=0;c<3;c++)a[c]=Math.min(a[c],t[u+c]),a[c+3]=Math.max(a[c+3],t[u+c+3])}if(o-s<=6)return{box:a,start:s,end:o};let f=0;for(let h=1;h<3;h++)a[h+3]-a[h]>a[f+3]-a[f]&&(f=h);let l=a[f]+a[f+3],d=s;for(let h=s;h<o;h++){let u=6*r[h]+f;if(t[u]+t[u+3]<l){let c=r[h];r[h]=r[d],r[d++]=c}}return Math.min(d-s,o-d)<(o-s)/8&&(d=s+Math.floor((o-s)/2)),{box:a,left:i(s,d),right:i(d,o)}}return{root:i(0,e),order:r}}function Tt(e,n,t){let r=0,i=1/0;for(let s=0;s<3;s++){if(!t[s]){if(n[s]<e[s]||n[s]>e[s+3])return 1/0;continue}let o=(e[s]-n[s])/t[s],a=(e[s+3]-n[s])/t[s];if(r=Math.max(r,Math.min(o,a)),i=Math.min(i,Math.max(o,a)),r>i)return 1/0}return r}function pn(e,n,t,r,i){function s(o,a){if(a===1/0||a>r.limit)return;if(!o.left){for(let d=o.start;d<o.end;d++)i(e.order[d]);return}let f=Tt(o.left.box,n,t),l=Tt(o.right.box,n,t);f<=l?(s(o.left,f),s(o.right,l)):(s(o.right,l),s(o.left,f))}s(e.root,Tt(e.root.box,n,t))}function Qi({mesh:e,matrix:n,material:t,id:r},i,s,o){let a=[0,4,8].map(E=>[n[E],n[E+1],n[E+2]]),[f,l,d]=a,h=[Me(l,d),Me(d,f),Me(f,l)],u=Re(f,h[0]),c=[i[0]-n[12],i[1]-n[13],i[2]-n[14]],m=h.map(E=>Re(E,c)/u),p=h.map(E=>Re(E,s)/u),b=hn(e),y=Tt(b.box,m,p);if(y===1/0||y>o.limit)return;b.tree??=Ji(e);let{positions:g,indices:v,normals:x,uvs:w}=e;pn(b.tree,m,p,o,E=>{let T=v[E*3],A=v[E*3+1],M=v[E*3+2],R=T*3,_=A*3,F=M*3,N=[g[_]-g[R],g[_+1]-g[R+1],g[_+2]-g[R+2]],I=[g[F]-g[R],g[F+1]-g[R+1],g[F+2]-g[R+2]],U=Me(p,I),z=Re(N,U);if(z===0||!t.doubleSided&&z<0)return;let k=[m[0]-g[R],m[1]-g[R+1],m[2]-g[R+2]],B=Re(k,U)/z;if(B<0||B>1)return;let L=Me(k,N),O=Re(p,L)/z;if(O<0||B+O>1)return;let D=Re(I,L)/z;if(D<0||D>o.limit||!Number.isFinite(D))return;let q=1-B-O,G=(ne,C)=>Array.from({length:C},(ie,Y)=>q*ne[T*C+Y]+B*ne[A*C+Y]+O*ne[M*C+Y]),W=x&&G(x,3);(!W||!Math.hypot(...W))&&(W=Me(N,I));let ue=z<0?-1:1,De=$t([0,1,2].map(ne=>(W[0]*h[0][ne]+W[1]*h[1][ne]+W[2]*h[2][ne])*ue/u));o.limit=D,o.hit={id:r,triangle:E,distance:D,point:[0,1,2].map(ne=>i[ne]+D*s[ne]),normal:De,uv:w?G(w,2):null,barycentric:[q,B,O]}})}function mn(e,n,t,r=1/0){if(!e||typeof e.update!="function")throw TypeError("Expected a Scene");if(cn(n,"origin"),cn(t,"direction"),!(r===1/0||Number.isFinite(r)&&r>=0))throw RangeError("Expected nonnegative maxDistance");t=$t(t);let i=e.update();if(!i.length)return Kt.delete(e),null;let s=Kt.get(e);(!s||e.revision===void 0||s.revision!==e.revision)&&(s=dn(i.length,(a,f,l)=>Zi(i[a],f,l)),s.revision=e.revision,Kt.set(e,s));let o={limit:r,hit:null};return pn(s,n,t,o,a=>Qi(i[a],n,t,o)),o.hit}function eo(e,n){let t=Math.imul(Math.imul(e[n],16777619)^e[n+4],2654435761),r=Math.imul(Math.imul(e[n+1],16777619)^e[n+5],2246822507),i=Math.imul(Math.imul(e[n+2],16777619)^e[n+6],3266489909),s=Math.imul(Math.imul(e[n+3],16777619)^e[n+7],668265263),o=t^r^i^s^Math.imul(e[n+8],374761393)^Math.imul(e[n+9],2221713035)^e[n+10];return o=Math.imul(o^o>>>16,2146121005),o^o>>>15}function gn(e,n=!1){if(!(e instanceof Float32Array)||e.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let t=e.length/11,r=1;for(;r<t*1.3;)r*=2;let i=new Uint32Array(r),s=new Uint32Array(t),o=new Uint32Array(e.buffer,e.byteOffset,e.length),a=n?o:new Uint32Array(o.length),f=0;for(let l=0,d=0;l<t;l++,d+=11){let h=eo(o,d)&r-1,u=i[h]-1;for(;u>=0;){let c=u*11;if(o[d]===a[c]&&o[d+1]===a[c+1]&&o[d+2]===a[c+2]&&o[d+3]===a[c+3]&&o[d+4]===a[c+4]&&o[d+5]===a[c+5]&&o[d+6]===a[c+6]&&o[d+7]===a[c+7]&&o[d+8]===a[c+8]&&o[d+9]===a[c+9]&&o[d+10]===a[c+10])break;h=h+1&r-1,u=i[h]-1}if(u<0){u=f++,i[h]=f;let c=u*11;for(let m=0;m<11;m++)a[c+m]=o[d+m]}s[l]=u}return{data:new Float32Array(a.buffer,a.byteOffset,f*11),indices:s}}function bn(e){return e=e+16384&32767,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,(e|e<<1)&1431655765}function yn(e){return e>=21&&e<=24||e===28?e:0}function to(e){return e===25?.2:e===19?.08:e>=21&&e<=24?.15:e>=7&&e<=9?.1:0}function ro(e,n,t){return e===28||e===10?n!==7:e>=21?(t&1<<e-21)!==0:(n&1<<e-7)!==0}function xn(e){if(e.length%33)throw RangeError("Incomplete EDEN triangle");let n=new Map,t=new Array(e.length/33),r=1;for(let f=2;f<e.length;f+=11)if(Math.abs(e[f])>64){r=1/6;break}for(let f=0;f<e.length;f+=33){let l=e[f+10],d=l>=7&&l<=14?Math.min(l,10):0,h=Math.floor((e[f]+e[f+11]+e[f+22])*r/3),u=Math.floor((e[f+2]+e[f+13]+e[f+24])*r/3),c=d?-d:bn(h)|bn(u)<<1,m=n.get(c);m||(m={key:c,special:d,first:0,count:0,cursor:0},n.set(c,m)),t[f/33]=m,m.count+=3}let i=[...n.values()].sort((f,l)=>f.key-l.key),s=new Float32Array(e.length),o=0;for(let f of i)f.first=o,f.cursor=o*11,o+=f.count;for(let f=0;f<e.length;f+=33){let l=t[f/33];for(let d=0;d<33;d++)s[l.cursor+d]=e[f+d];l.cursor+=33}let a=[];for(let f of i){let l=f.first+f.count,d=f.special?f.count:96;for(let h=f.first;h<l;){let u=f.special||yn(s[h*11+10]),c=Math.min(d,l-h);if(!f.special){for(let E=3;E<c;E+=3)if(yn(s[(h+E)*11+10])!==u){c=E;break}}let m=1/0,p=1/0,b=1/0,y=-1/0,g=-1/0,v=-1/0,x=0,w=(h+c)*11;for(let E=h*11;E<w;E+=11){let T=s[E],A=s[E+1],M=s[E+2],R=s[E+10],_=Math.abs(s[E+9]),F=.96*_,N=0,I=0,U=T,z=A;R===2&&A<2.6&&(x=Math.max(x,Math.min(.7,_*10))),R===20?(U=0,z=11,N=Math.hypot(T,A-11),F+=N):R>=7&&(N=to(R),R===25&&(I=.15)),m=Math.min(m,U-F-I),y=Math.max(y,U+F+I),p=Math.min(p,z-N),g=Math.max(g,z+N),b=Math.min(b,M-I),v=Math.max(v,M+I)}a.push({special:u,first:h,count:c,x0:m,y0:p,z0:b,x1:y,y1:g,z1:v,push:x}),h+=c}}return{data:s,clusters:a}}function vn(e,n,t,r,i,s,o,a=0,f=576){let l=[],d=[];for(let u=0;u<6;u++){let c=u<4?r[u>>1]:u===4?1:-1,m=u>=4?0:u&1?-1:1,p=u<2?0:3;l.push([c*t[6]+m*t[p],c*t[7]+m*t[p+1],c*t[8]+m*t[p+2],u===5?418:.002])}let h;e:for(let u of e){if(u.special&&ro(u.special,o,a)){h=void 0;continue}if(u.special!==10){if(i<0&&u.y1<-.002)continue;let c=u.x0-n[0],m=u.x1-n[0],p=u.z0-n[2],b=u.z1-n[2],y=(i<0?-u.y1:u.y0)-n[1],g=(i<0?-Math.max(-.002,u.y0):u.y1)-n[1],v=Math.max(0,c,-m),x=Math.max(0,p,-b);if(s){let w=Math.max(0,y,-g);if(v*v+w*w+x*x>262.01**2)continue}else if(u.push){let w=u.push*Math.max(0,1.451-Math.sqrt(v*v+x*x));c-=w,m+=w,p-=w,b+=w}for(let w=0;w<6;w++){let E=l[w];if(E[0]*(E[0]>0?m:c)+E[1]*(E[1]>0?g:y)+E[2]*(E[2]>0?b:p)+E[3]<0)continue e}}h&&u.first-h.first-h.count<=f?h.count=u.first+u.count-h.first:d.push(h={first:u.first,count:u.count})}return d}var Zt=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,no=Zt+`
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
}`,io=Zt+`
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
}`,oo=Zt+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function wn(e){let n=e?.vertices,t=e?.indices;if(!(n instanceof Float32Array)||!n.length||n.length%4||!(t instanceof Uint32Array)||!t.length||t.length%3||!t.every(i=>i<n.length/4)||!n.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let r=0;for(let i=0;i<n.length;i+=4)r=Math.max(r,Math.hypot(n[i],n[i+1],n[i+2]));return r}async function En(e,n,{coarse:t=n.mesh,background:r}={}){let{mesh:i,count:s,data:o}=n,a=Math.max(wn(i),wn(t));if(!Number.isInteger(s)||s<1||s>1048576||!(o instanceof Float32Array)||o.length<s*12||!o.subarray(0,s*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let h=0;h<s*12;h+=12)if(o[h+3]<=0||Math.abs(Math.hypot(...o.subarray(h+4,h+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let f=await globalThis.navigator?.gpu?.requestAdapter();if(!f)throw Error("WebGPU unavailable");let l=await f.requestDevice(),d=l.queue;try{let m=function(U,z,k){let B=l.createBuffer({size:U,usage:z|(k?c.COPY_DST:0)});return k&&d.writeBuffer(B,0,k),B},A=function(U,z){return l.createBindGroup({layout:U.getBindGroupLayout(0),entries:z.map((k,B)=>({binding:B,resource:{buffer:k}}))})},I=function({lodPixels:U=6,...z}){if(N)throw Error("Renderer unavailable");let{width:k,height:B}=e;if(!Number.isFinite(U)||U<0||Math.max(k,B)>l.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let L=Bt(z,k,B,s);if(L.set([a*1.001,U,k],21),!L.every(Number.isFinite)||L[7]<=0||L[11]<=0||L[17]<=L[16])throw RangeError("Invalid projection");d.writeBuffer(p,0,L),(F?.width!==k||F?.height!==B)&&(F?.destroy(),F=l.createTexture({size:[k,B],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let O=l.createCommandEncoder();O.clearBuffer(g,4,4),O.clearBuffer(g,24,4);let D=O.beginComputePass();D.setPipeline(x),D.setBindGroup(0,M),D.dispatchWorkgroups(Math.ceil(L[19]/128)),D.end();let q=O.beginRenderPass({colorAttachments:[{view:h.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:F.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});q.setPipeline(E);for(let[G,W]of _.entries())q.setBindGroup(0,W.group),q.setVertexBuffer(0,W.vertices),q.setIndexBuffer(W.indices,"uint32"),q.drawIndexedIndirect(g,G*20);T&&(q.setPipeline(T),q.setBindGroup(0,R),q.draw(3)),q.end(),d.submit([O.finish()])},h=e.getContext("webgpu"),u=navigator.gpu.getPreferredCanvasFormat(),c=GPUBufferUsage;h.configure({device:l,format:u,alphaMode:"opaque"});let p=m(96,c.UNIFORM|c.COPY_DST),b=m(s*48,c.STORAGE,o.subarray(0,s*12)),y=[0,1].map(()=>m(s*4,c.STORAGE)),g=m(40,c.STORAGE|c.INDIRECT|c.COPY_SRC,new Uint32Array([i.indices.length,0,0,0,0,t.indices.length,0,0,0,0])),v=U=>l.createShaderModule({code:U}),x=await l.createComputePipelineAsync({layout:"auto",compute:{module:v(no)}}),w=(U,z=!1)=>{let k=v(U);return l.createRenderPipelineAsync({layout:"auto",vertex:{module:k,buffers:z?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:k,targets:[{format:u}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!z,depthCompare:z?"less-equal":"less"}})},E=await w(io),T=r?await w(oo+r,!0):null,M=A(x,[p,b,...y,g]),R=T&&A(T,[p]),_=[i,t].map((U,z)=>({vertices:m(U.vertices.byteLength,c.VERTEX,U.vertices),indices:m(U.indices.byteLength,c.INDEX,U.indices),group:A(E,[p,b,y[z]])})),F,N=!1;return l.lost.then(()=>N=!0),I.inspect=async()=>{if(N)throw Error("Renderer unavailable");let U=m(40,c.MAP_READ|c.COPY_DST);try{let z=l.createCommandEncoder();z.copyBufferToBuffer(g,0,U,0,40),d.submit([z.finish()]),await U.mapAsync(GPUMapMode.READ);let k=new Uint32Array(U.getMappedRange());return{fine:k[1],coarse:k[6],submitted:k[1]+k[6],triangles:(k[1]*k[0]+k[6]*k[5])/3}}finally{U.destroy()}},I.dispose=()=>{N||(N=!0,h.unconfigure(),l.destroy())},I.lost=l.lost,I}catch(h){throw l.destroy(),h}}function Tn({height:e,fovY:n,pixels:t=6,segments:r=32,...i}){if(![e,n,t,r].every(a=>Number.isFinite(a)&&a>0)||n>=Math.PI||!Number.isSafeInteger(r))throw RangeError("Invalid projection or tile resolution");let s=e/(2*Math.tan(n/2)),o=ft({...i,detail:s/(r*t)});for(let a of o.pages)a.pixelError=a.error*s/r;return o}var At=class extends ke{constructor({gl:n,side:t,capacity:r=144,concurrency:i=3,load:s,upload:o,release:a=()=>{},onError:f}){let l=r+i;if(![t,r,i].every(m=>Number.isSafeInteger(m)&&m>0)||![s,o,a].every(m=>typeof m=="function")||l>n.getParameter(n.MAX_ARRAY_TEXTURE_LAYERS)||t>n.getParameter(n.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let d=n.TEXTURE_2D_ARRAY,h=n.createTexture();if(!h)throw Error("Surface texture unavailable");let u=Array.from({length:l},(m,p)=>l-1-p);function c(m){let p=n.getParameter(n.TEXTURE_BINDING_2D_ARRAY);n.bindTexture(d,h);try{m()}finally{n.bindTexture(d,p)}}c(()=>{n.texStorage3D(d,1,n.RGBA8,t,t,l);for(let m of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(d,m,n.LINEAR);for(let m of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(d,m,n.CLAMP_TO_EDGE)}),super({capacity:r,concurrency:i,onError:f,async load(m,p){let b=await s(m,p);if(p.aborted)throw Error("Surface disposed");if(!(b.pixels instanceof Uint8Array)||b.pixels.length!==t*t*4)throw RangeError("Expected one RGBA8 page");let y=u.pop();if(y===void 0)throw Error("Surface pool exhausted");try{return c(()=>n.texSubImage3D(d,0,0,0,y,t,t,1,n.RGBA,n.UNSIGNED_BYTE,b.pixels)),{mesh:o(m,b),layer:y,uv:[m.left,m.top,1/m.span,y]}}catch(g){throw u.push(y),g}},release({mesh:m,layer:p}){u.push(p),a(m)}}),this.texture=h,this.gl=n,this.textureBytes=l*t*t*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var Jt={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function An(e,n,t){if(!e||Object.getPrototypeOf(e)!==Object.prototype)throw TypeError(t+" must be an object");for(let r of Object.keys(e))if(!n.includes(r))throw TypeError(t+"."+r+" is unknown")}function Rn(e,n){if(typeof e!="string"||!e.trim()||e.length>48||/[\x00-\x1f]/.test(e))throw TypeError(n+" must contain 1\u201348 printable characters")}function Qt(e){if(An(e,["version","title","levels"],"game"),e.version!==1)throw TypeError("version must be 1");if(Rn(e.title,"title"),!Array.isArray(e.levels)||!e.levels.length||e.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[n,t]of e.levels.entries()){let r="levels["+n+"]";if(An(t,["name","color","map"],r),Rn(t.name,r+".name"),typeof t.color!="string"||!/^#[0-9a-f]{6}$/i.test(t.color))throw TypeError(r+".color needs #RRGGBB");let i=t.map;if(!Array.isArray(i)||i.length<3||i.length>12)throw RangeError(r+".map needs 3\u201312 rows");for(let[o,a]of i.entries())if(typeof a!="string"||a.length!==i[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(r+".map["+o+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let s=o=>i.join("").split(o).length-1;if(s("@")!==1||s("E")!==1)throw RangeError(r+" needs exactly one @ and one E");if(s("O")!==s("X")||s("O")>5)throw RangeError(r+" needs matching O and X counts, up to 5 pairs");if(s("*")>12)throw RangeError(r+" has more than 12 stars")}return e}function Mn(e,n){let t=Qt(e).levels[n];if(!Number.isInteger(n)||n<0||!t)throw RangeError("Invalid level number");let r=t.map.join(""),i=t.map[0].length,s=l=>Array.from({length:r.length},(d,h)=>h).filter(d=>r[d]===l),o={player:r.indexOf("@"),cubes:s("O"),stars:s("*")};function a(l){return l.stars.length===0&&l.cubes.every(d=>r[d]==="X")}function f(l,d){if(!Object.hasOwn(Jt,d))throw TypeError("Use U, D, L or R");if(r[l.player]==="E")return l;let[h,u]=Jt[d],c=g=>g+h+u*i,m=g=>g%i+h<0||g%i+h>=i||!r[c(g)]||r[c(g)]==="#",{player:p,stars:b,cubes:y}=l;do{let g=c(p);if(m(p)||r[g]==="E"&&!a({stars:b,cubes:y}))break;if(y.includes(g)){let v=c(g);if(m(g)||r[v]==="E"||y.includes(v))break;y=y.map(x=>x===g?v:x).sort((x,w)=>x-w)}p=g,b.includes(p)&&(b=b.filter(v=>v!==p))}while(r[p]==="~");return p===l.player?l:{player:p,stars:b,cubes:y}}return{initial:o,open:a,step:f,won:l=>r[l.player]==="E"}}function Fn(e,n,t){if(!Number.isInteger(t)||t<1||t>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let r=o=>o.player+"|"+o.cubes.join(",")+"|"+o.stars.join(","),i=new Set([r(n)]),s=[{s:n,moves:""}];for(let o=0;o<s.length;o++){let{s:a,moves:f}=s[o];if(e.won(a))return{status:"solved",moves:f,visited:i.size};for(let l of Object.keys(Jt)){let d=e.step(a,l);if(a===d)continue;let h=r(d);if(!i.has(h)){if(i.size>=t)return{status:"budget",visited:i.size};i.add(h),s.push({s:d,moves:f+l})}}}return{status:"impossible",visited:i.size}}function In(e,n=0,t=5e4){let r=Mn(e,n);return Fn(r,r.initial,t)}function Nn(e,n=0){let t=Mn(e,n),r=[t.initial];function i(){let s=r.at(-1);return{player:s.player,cubes:[...s.cubes],stars:[...s.stars],moves:r.length-1,won:t.won(s),open:t.open(s)}}return{state:i,move(s){let o=r.at(-1),a=t.step(o,s);return o!==a&&r.push(a),i()},undo(){return r.length>1&&r.pop(),i()},reset(){return r.length=1,i()},hint(s=1e4){return Fn(t,r.at(-1),s)}}}var we=(e,n,t)=>Math.max(n,Math.min(t,e));function Ke(e,n,t){if(!Array.isArray(e)||e.length!==n)throw new TypeError(t+" must have length "+n);for(let r of e)if(!Number.isFinite(r))throw new TypeError(t+" must be finite")}function Sn(e,n,t){if(Ke(e,2,"position"),Ke(n,2,"delta"),!Number.isFinite(t)||t<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...n)))throw new RangeError("delta length overflow")}function _n(e){let{x:n,z:t,w:r,d:i}=e??{};Ke([n,t,r,i],4,"box.x,z,w,d");let s=[n-r/2,t-i/2,n+r/2,t+i/2];if(Ke(s,4,"box edges"),s[0]>=s[2]||s[1]>=s[3])throw new RangeError("box.w and box.d must be positive");return s}function er(e,n,t,[r,i,s,o]){let a=e-we(e,r,s),f=n-we(n,i,o),l=Math.hypot(a,f);if(l)return[l-t,a/l,f/l];let d=Math.min(e-r,s-e,n-i,o-n);return d===e-r?[-d-t,-1,0]:d===s-e?[-d-t,1,0]:[-d-t,0,d===n-i?-1:1]}function Un(e,n,t,r,i,s){let[o,a,f,l]=s;if(Math.max(e,e+t)<o-i||Math.min(e,e+t)>f+i||Math.max(n,n+r)<a-i||Math.min(n,n+r)>l+i)return null;let d=Math.hypot(t,r),[h,u,c]=er(e,n,i,s);if(h<=0)return h<-1e-11||t*u+r*c<-Number.EPSILON*8*d?{t:0,normal:[u,c]}:null;if(!d)return null;if(t){let b=((t>0?o-i:f+i)-e)/t,y=n+b*r;if(b>=0&&b<=1&&y>=a&&y<=l)return{t:b,normal:[t>0?-1:1,0]}}if(r){let b=((r>0?a-i:l+i)-n)/r,y=e+b*t;if(b>=0&&b<=1&&y>=o&&y<=f)return{t:b,normal:[0,r>0?-1:1]}}let m=t/d,p=r/d;for(let b of[-1,1])for(let y of[-1,1]){let g=(b<0?o:f)-e,v=(y<0?a:l)-n,x=m*v-p*g;if(Math.abs(x)>=i)continue;let w=Math.sqrt((i-Math.abs(x))*(i+Math.abs(x))),E=(m*g+p*v-w)/d;if(E<-1e-11/d||E>1)continue;let T=p*x-m*w,A=-m*x-p*w;if(T*b>=0&&A*y>=0)return{t:Math.max(0,E),normal:[T/i,A/i]}}return null}function kn(e,n,t,r){return Sn(e,n,t),Un(...e,...n,t,_n(r))}function so(e,n,t,r,[i,s,o,a]){e=we(e,i,o),n=we(n,s,a);for(let f=0;f<16;f++){let l=!1;for(let d of r){let[h,u,c]=er(e,n,t,d);if(h>=-1e-11)continue;let[m,p,b,y]=d,g=Math.sqrt(t*t-(n-we(n,p,y))**2),v=Math.sqrt(t*t-(e-we(e,m,b))**2),x=1/0,w=1/0,E;for(let[T,A]of[[e-h*u,n-h*c],[m-g,n],[b+g,n],[e,p-v],[e,y+v]]){if(T<i||T>o||A<s||A>a)continue;let M=Math.hypot(T-e,A-n),R=0;for(let _ of r)er(T,A,t,_)[0]<-1e-11&&R++;(R<x||R===x&&M<w)&&(x=R,w=M,E=[T,A])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[e,n]=E,l=!0}if(!l)return[e,n]}throw new RangeError("could not resolve initial wall overlap")}function Rt(e,n,t,r,i=[-12,-9,12,9]){if(Sn(e,n,t),Ke(i,4,"bounds"),!Array.isArray(r))throw new TypeError("boxes must be an array");let s=Array.from(r,_n),o=i[0]+t,a=i[1]+t,f=i[2]-t,l=i[3]-t;if(o>f||a>l)throw new RangeError("circle cannot fit in bounds");let[d,h]=so(...e,t,s,[o,a,f,l]),[u,c]=n;for(let m=0;m<12&&(u||c);m++){let p=1,b=0,y=0;if(u){let v=((u>0?f:o)-d)/u;v<p&&(p=v,b=u>0?-1:1)}if(c){let v=((c>0?l:a)-h)/c;v<p&&(p=v,b=0,y=c>0?-1:1)}for(let v of s){let x=Un(d,h,u,c,t,v);x&&x.t<p&&(p=x.t,[b,y]=x.normal)}if(d=we(d+p*u,o,f),h=we(h+p*c,a,l),p===1)break;let g=(c*b-u*y)*(1-p);u=-y*g,c=b*g}return[d,h]}var zn={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var Ie=.34,Fe=60,Pn=8*1024**2;function j(e,n,t){if(!e)throw Object.assign(new TypeError(n+": "+t),{path:n})}function tr(e,n,t){j(e&&typeof e=="object"&&!Array.isArray(e),n,"expected object");for(let r of t)j(Object.hasOwn(e,r),n+"."+r,"missing field");for(let r of Object.keys(e))j(t.includes(r),n+"."+r,"unknown field")}function ce(e,n,t,r){return j(Number.isFinite(e)&&e>=t&&e<=r,n,"expected number from "+t+" to "+r),e}function co(e){if(e===null)return null;j(typeof e=="string"&&e.length<=4*Math.ceil(Pn/3)&&e.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(e),"model","expected base64 GLB up to 8 MiB");let n;try{let t=atob(e);if(t.length>Pn||btoa(t)!==e)throw Error();let r=new Uint8Array(t.length);for(let f=0;f<t.length;f++)r[f]=t.charCodeAt(f);let i=new DataView(r.buffer),s=f=>i.getUint32(f,!0),o=20+s(12);if(s(0)!==1179937895||s(4)!==2||s(8)!==r.length||s(16)!==1313821514||o%4||s(o+4)!==5130562||s(o)%4||o+8+s(o)!==r.length)throw Error();n=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r.subarray(20,o)));let a=n.buffers[0].byteLength;if(!Number.isSafeInteger(a)||a<=0||Math.ceil(a/4)*4!==s(o))throw Error()}catch{j(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return j(n.asset?.version==="2.0"&&Array.isArray(n.buffers)&&n.buffers.length===1&&n.buffers[0].uri===void 0&&!n.extensionsRequired?.length&&Array.isArray(n.meshes)&&n.meshes.length&&Array.isArray(n.images??[])&&(n.images??[]).every(t=>t?.uri===void 0&&Number.isInteger(t?.bufferView)&&n.bufferViews?.[t.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),e}function rr(e,n,t){ce(e.x,t+".x",-12+Ie,12-Ie),ce(e.z,t+".z",-9+Ie,9-Ie);for(let r of n)j(Math.hypot(Math.max(0,Math.abs(e.x-r.x)-r.w/2),Math.max(0,Math.abs(e.z-r.z)-r.d/2))>=Ie-1e-12,t,"too close to wall "+r.id)}function Mt(e){tr(e,"$",["format","title","objects","model"]);let{format:n,title:t,objects:r,model:i}=e;j(n==="ag-play-1","format","expected ag-play-1"),j(typeof t=="string"&&t.length<=80&&t.trim()&&!/[\x00-\x1f\x7f]/.test(t),"title","expected 1\u201380 printable characters"),j(Array.isArray(r)&&r.length<=128,"objects","expected array of up to 128 objects");let s=new Set,o=Array.from(r,(f,l)=>{let d="objects["+l+"]",h=f?.kind;j(["spawn","exit","wall","light","sentry"].includes(h),d+".kind","invalid object kind");let u=["id","kind","x","z"];return h==="wall"&&u.push("w","d"),h==="sentry"&&u.push("axis","range","speed"),tr(f,d,u),j(typeof f.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(f.id)&&!s.has(f.id),d+".id","invalid or duplicate ID"),s.add(f.id),ce(f.x,d+".x",-12,12),ce(f.z,d+".z",-9,9),h==="wall"&&(ce(f.w,d+".w",.2,24),ce(f.d,d+".d",.2,18),j(Math.abs(f.x)+f.w/2<=12&&Math.abs(f.z)+f.d/2<=9,d,"wall extends outside arena")),h==="sentry"&&(rr(f,[],d),j(["x","z"].includes(f.axis),d+".axis","expected x or z"),ce(f.range,d+".range",0,12),ce(f.speed,d+".speed",.1,6),j(Math.abs(f[f.axis])+f.range+Ie<=(f.axis==="x"?12:9),d+".range","patrol leaves arena")),Object.fromEntries(u.map(c=>[c,f[c]]))}),a=o.filter(f=>f.kind==="wall");o.forEach((f,l)=>{f.kind!=="wall"&&f.kind!=="sentry"&&rr(f,a,"objects["+l+"]")});for(let f of["spawn","exit","light"]){let l=o.filter(d=>d.kind===f).length;j(f==="light"?l>=1&&l<=24:l===1,"objects",f==="light"?"expected 1\u201324 lights":"expected one "+f)}return{format:n,title:t,objects:o,model:co(i)}}function Ln(){return Mt(zn)}function Bn(e){let{objects:n}=Mt(e),t=g=>n.filter(v=>v.kind===g),[r]=t("spawn"),[i]=t("exit"),s=t("wall"),o=t("light"),a=t("sentry"),f=JSON.stringify(n),l;function d(){return l={x:r.x,z:r.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},u()}function h(g=l.tick){return a.map(({id:v,x,z:w,axis:E,range:T,speed:A})=>{let M={id:v,x,z:w};return M[E]+=Math.sin(g/Fe*A)*T,M})}function u(){let{held:g,...v}=l;return{...v,lights:[...l.lights],sentries:h(),dash:l.dash/Fe,cooldown:l.cooldown/Fe,grace:l.grace/Fe}}function c(g,v){return Math.hypot(g.x-l.x,g.z-l.z)<=v}function m(g,v){let x=h(l.tick-1);return h().some((w,E)=>{let T=g-x[E].x,A=v-x[E].z,M=l.x-w.x-T,R=l.z-w.z-A,_=M*M+R*R,F=_?Math.max(0,Math.min(1,-(T*M+A*R)/_)):0;return Math.hypot(T+F*M,A+F*R)<=.75})}function p({x:g=0,z:v=0,dash:x=!1}={}){if(l.won)return u();ce(g,"input.x",-1,1),ce(v,"input.z",-1,1),j(typeof x=="boolean","input.dash","expected boolean"),l.tick++,l.cooldown&&l.cooldown--,!l.dash&&(g||v)&&(l.yaw=Math.atan2(g,v)),x&&!l.held&&!l.cooldown&&(l.dash=12,l.cooldown=60),l.held=x;let w=5/Fe/Math.max(1,Math.hypot(g,v)),E=l.dash?[Math.sin(l.yaw)*15/Fe,Math.cos(l.yaw)*15/Fe]:[g*w,v*w],T=l.x,A=l.z;if([l.x,l.z]=Rt([l.x,l.z],E,Ie,s),!l.dash&&!l.grace&&m(T,A)){let M=o.find(R=>R.id===l.lights.at(-1))??r;l.x=M.x,l.z=M.z,l.deaths++,l.grace=90,l.cooldown=0}else{l.dash&&l.dash--,l.grace&&l.grace--;for(let M of o)!l.lights.includes(M.id)&&c(M,.8)&&l.lights.push(M.id);l.won=l.lights.length===o.length&&c(i,1)}return u()}function b(){return{format:"ag-play-save-1",layout:f,...l,lights:[...l.lights]}}function y(g){tr(g,"snapshot",Object.keys(b())),j(g.format==="ag-play-save-1"&&g.layout===f,"snapshot.layout","different save format or level"),rr(g,s,"snapshot"),ce(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[x,w]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))ce(g[x],"snapshot."+x,0,w),j(Number.isSafeInteger(g[x]),"snapshot."+x,"expected integer");j(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),j(typeof g.held=="boolean","snapshot.held","expected boolean");let v=g.lights;if(j(Array.isArray(v)&&v.length<=o.length&&new Set(v).size===v.length&&Array.from(v).every(x=>o.some(w=>w.id===x)),"snapshot.lights","expected unique light IDs"),j(typeof g.won=="boolean"&&(!g.won||v.length===o.length&&Math.hypot(i.x-g.x,i.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&j(g.x===r.x&&g.z===r.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!v.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),j(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let x=60-g.cooldown;j(x<g.tick&&(x>0||g.held)&&(g.grace===0||x<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return l=Object.fromEntries(Object.keys(l).map(x=>[x,g[x]])),l.lights=[...v],u()}return d(),{step:p,state:u,reset:d,snapshot:b,restore:y}}function fo(e,n=[]){return yr(e,n,Pt)}return Vn(lo);})();
