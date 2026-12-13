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
var AGPlus=(()=>{var ii=Object.defineProperty;var nc=Object.getOwnPropertyDescriptor;var ic=Object.getOwnPropertyNames;var oc=Object.prototype.hasOwnProperty;var po=(e,t)=>{for(var r in t)ii(e,r,{get:t[r],enumerable:!0})},sc=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of ic(t))!oc.call(e,i)&&i!==r&&ii(e,i,{get:()=>t[i],enumerable:!(n=nc(t,i))||n.enumerable});return e};var ac=e=>sc(ii({},"__esModule",{value:!0}),e);var eu={};po(eu,{AnimationClip:()=>cn,CharacterMotor:()=>On,Clock:()=>sn,Cluster:()=>mr,FrameBudget:()=>un,GeometryPages:()=>Hi,Instances:()=>tn,PhysicsWorld:()=>Gt,Resolution:()=>on,ResourceCache:()=>_n,RigidWorld:()=>so,Runtime:()=>Rr,Scene:()=>Qe,SceneAnimator:()=>Sn,SceneClip:()=>Vt,Simulation:()=>nn,Skeleton:()=>an,SphereWorld:()=>Cn,TerrainCollision:()=>Ar,TileStream:()=>yr,VirtualSurface:()=>ti,WorldStream:()=>Dn,bakeEnvironment:()=>rs,bakeHeightfield:()=>Al,basis:()=>Tt,bindActions:()=>Ns,biomeGLSL:()=>Vo,biomeTexture:()=>Go,blendPoses:()=>Lo,boxGeometry:()=>pn,cameraRay:()=>Hs,clusterScene:()=>Da,compileScene:()=>Us,createAdventure:()=>rc,createBlueprint:()=>Ya,createEngine:()=>Os,createGPUEngine:()=>Gs,createGPUStage:()=>Ln,createIndirectRenderer:()=>Ga,createIrradianceVolume:()=>ls,createMeshRenderer:()=>So,createOrbitalRenderer:()=>Io,createPageLoader:()=>Tl,createPathTracer:()=>Bo,createRenderer:()=>Ql,createStage:()=>Fn,decodeGLB:()=>ci,decodeMeshPage:()=>ma,depthPages:()=>Oo,encodeMeshPage:()=>pa,exampleAdventure:()=>tc,fitCamera:()=>Qs,importGLB:()=>Ss,indexMesh:()=>Pa,loadModel:()=>Nn,loadWorldChunk:()=>sa,moveCircle:()=>ri,pick:()=>Zs,prepareGeometry:()=>Xs,radianceGLSL:()=>ln,random:()=>Qr,raycast:()=>Mo,screenRay:()=>Ro,selectScreenTiles:()=>Va,selectTiles:()=>fn,skinPositions:()=>Po,solveBlueprint:()=>Wa,sphereGeometry:()=>mn,spring:()=>Eo,spriteBatch:()=>Do,stats:()=>Ao,streamGLB:()=>No,surfaceBuffer:()=>Co,sweepCircleBox:()=>Za,sweepSphere:()=>To,validateAdventure:()=>ni,validateBlueprint:()=>fo,visibleRanges:()=>Ca});var mr=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,r,n,i=0){let o=[t,r,n];for(let s=0;s<3;s++)this.lo[s]=Math.min(this.lo[s],o[s]),this.hi[s]=Math.max(this.hi[s],o[s]);return this.v.push(t,r,n,i),this.v.length/4-1}quad(t,r,n,i){this.i.push(t,r,n,t,n,i)}finish(){let t=this.lo.map((r,n)=>(this.hi[n]+r)/2);return{center:t,extent:t.map((r,n)=>this.hi[n]-r),radius:Math.hypot(...t.map((r,n)=>this.hi[n]-r)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function Tt(e,t){let r=Math.sin(e),n=Math.cos(e),i=Math.sin(t),o=Math.cos(t);return[n,0,-r,-r*i,o,-n*i,r*o,i,n*o]}function Qr(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function en(e,t,r){let n=e.slice(6),i=[[...n,-.08],[-n[0],-n[1],-n[2],450]];for(let o of[-1,1])i.push([...n.map((s,a)=>s*t+o*e[a]),0],[...n.map((s,a)=>s*r+o*e[a+3]),0]);return i}function gr(e,t,r,n){let i=e.center,o=e.extent,s=i[0]-t[0],a=n*i[1]-t[1],c=i[2]-t[2];for(let f of r)if(f[0]*s+f[1]*a+f[2]*c+f[3]+Math.abs(f[0])*o[0]+Math.abs(f[1])*o[1]+Math.abs(f[2])*o[2]<-1e-4)return!1;return!0}function mo(e,t){if(e.length!==t)return!1;for(let r=0;r<t;r++)if(!Number.isFinite(e[r])||!Number.isFinite(Math.fround(e[r])))return!1;return!0}var tn=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(t=64){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid page size");let{center:r,extent:n}=this.mesh,i=this.data,o=(a,c,f,l,u,d,h)=>{let p=i[u+l]+i[u+3]*(a*r[0]+c*r[1]+f*r[2]),m=i[u+3]*(Math.abs(a)*n[0]+Math.abs(c)*n[1]+Math.abs(f)*n[2])+.001;d[l]=Math.min(d[l],p-m),h[l]=Math.max(h[l],p+m)},s=[];for(let a=0;a<this.count;a+=t){let c=Math.min(this.count,a+t),f=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let u=12*a;u<12*c;u+=12){let d=i[u+4],h=i[u+5],p=i[u+6],m=i[u+7];o(1-2*(h*h+p*p),2*(d*h-m*p),2*(d*p+m*h),0,u,f,l),o(2*(d*h+m*p),1-2*(d*d+p*p),2*(h*p-m*d),1,u,f,l),o(2*(d*p-m*h),2*(h*p+m*d),1-2*(d*d+h*h),2,u,f,l)}s.push({start:a,count:c-a,center:f.map((u,d)=>(u+l[d])*.5),extent:f.map((u,d)=>(l[d]-u)*.5)})}return this.pages=s,this}constructor(t,r){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(r*12)}clear(){return this.pages=null,this.count=0,this}add(t,r=1,n=[0,0,0,1],i=[1,1,1,1]){let o=this.count*12;if(o>=this.data.length)throw RangeError("Instance batch full");let s=Math.hypot(...n);if(!mo(t,3)||!mo(i,4)||n.length!==4||!(s>0)||!Number.isFinite(s)||!Number.isFinite(r)||!(Math.fround(r)>0)||!Number.isFinite(Math.fround(r)))throw RangeError("Invalid transform");this.pages=null,this.data.set(t,o),this.data[o+3]=r;for(let a=0;a<4;a++)this.data[o+4+a]=n[a]/s;return this.data.set(i,o+8),this.count++,this}};function go(e,t){let r=e.createVertexArray();e.bindVertexArray(r);function n(f,l,u){let d=e.createBuffer();return e.bindBuffer(f,d),e.bufferData(f,l,u),d}let i=n(e.ARRAY_BUFFER,t.mesh.vertices,e.STATIC_DRAW),o=n(e.ELEMENT_ARRAY_BUFFER,t.mesh.indices,e.STATIC_DRAW);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let s=n(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW);for(let f=1;f<=3;f++)e.enableVertexAttribArray(f),e.vertexAttribDivisor(f,1);e.bindVertexArray(null);let a=null,c=-1;return{upload(f=!0){return f&&t.pages&&t.pages===a?0:(e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferSubData(e.ARRAY_BUFFER,0,t.data,0,t.count*12),a=t.pages,t.count*48)},draw(f,l,u,d){e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,s);function h(y,x){if(c!==y){for(let g=1;g<=3;g++)e.vertexAttribPointer(g,4,e.FLOAT,!1,48,y*48+(g-1)*16);c=y}e.drawElementsInstanced(e.TRIANGLES,t.mesh.indices.length,e.UNSIGNED_INT,0,x),d.calls++,d.submitted+=x,d.triangles+=x*t.mesh.indices.length/3}if(!t.pages||!l){h(0,t.count);return}let p=0,m=0;for(let y of t.pages)gr(y,f,l,u)?(m||(p=y.start),m+=y.count):m&&(h(p,m),m=0);m&&h(p,m)},dispose(){e.deleteVertexArray(r);for(let f of[i,o,s])e.deleteBuffer(f)}}}var yo=`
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
}`,xo=`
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
}`;function vo(e,t,r){let n=e.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!n)throw Error("WebGL2 unavailable");let i=[],o=!1;function s(D,J){let ee=n.createProgram();for(let[ne,ie]of[[n.VERTEX_SHADER,D],[n.FRAGMENT_SHADER,J]]){let X=n.createShader(ne);if(n.shaderSource(X,r.header+ie),n.compileShader(X),!n.getShaderParameter(X,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(X));n.attachShader(ee,X),n.deleteShader(X)}if(n.linkProgram(ee),!n.getProgramParameter(ee,n.LINK_STATUS))throw Error(n.getProgramInfoLog(ee));let K={};for(let ne of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])K[ne]=n.getUniformLocation(ee,ne);return{p:ee,...K}}let a=r.particleVertex&&s(r.particleVertex,r.particleFragment),c=new Float32Array(16),f=new Float32Array(12),l=new Float32Array(24),u=new Float32Array(24),d=new Float32Array(24),h=s(r.screen,r.sky),p=s(r.mesh,r.rock),m=s(r.waterVertex,r.sea),y=s(r.screen,r.composite),x=Qr(34),g=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g),n.texImage2D(n.TEXTURE_2D,0,n.RG8,256,256,0,n.RG,n.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.activeTexture(n.TEXTURE0);function v(D=!0,J=!1){let ee=n.createTexture(),K=n.createFramebuffer(),ne=J?n.createTexture():D?n.createRenderbuffer():null;n.bindTexture(n.TEXTURE_2D,ee),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR);for(let ie of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(n.TEXTURE_2D,ie,n.CLAMP_TO_EDGE);return{t:ee,fb:K,depth:ne,dispose(){n.deleteTexture(ee),n.deleteFramebuffer(K),J?n.deleteTexture(ne):D&&n.deleteRenderbuffer(ne)},size(ie,X){if(n.bindTexture(n.TEXTURE_2D,ee),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,ie,X,0,n.RGBA,n.UNSIGNED_BYTE,null),n.bindFramebuffer(n.FRAMEBUFFER,K),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ee,0),J){n.bindTexture(n.TEXTURE_2D,ne),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,ie,X,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null);for(let se of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,se,n.NEAREST);n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0)}else D&&(n.bindRenderbuffer(n.RENDERBUFFER,ne),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,ie,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,ne));if(n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let w=v(),b=v(!0,!!a),E,T,R=n.createVertexArray();n.bindVertexArray(R);let S=0,A=0,I=t.map(D=>{let J={center:D.center,extent:D.extent,radius:D.radius,count:D.indices.length,start:S*4};return S+=D.indices.length,A+=D.vertices.length,J}),M=new Float32Array(A),F=new Uint32Array(S),N=0,_=0;for(let D of t){M.set(D.vertices,N);for(let J of D.indices)F[_++]=J+N/4;N+=D.vertices.length}function k(D,J){let ee=n.createBuffer();i.push(ee),n.bindBuffer(D,ee),n.bufferData(D,J,n.STATIC_DRAW)}k(n.ARRAY_BUFFER,M),k(n.ELEMENT_ARRAY_BUFFER,F),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,4,n.FLOAT,!1,16,0);let U=n.getExtension("WEBGL_multi_draw"),P=new Int32Array(I.length),L=new Int32Array(I.length),z=null,O=null,B=0,j=0,$=!1,q=new Map,Z;function G({eye:D,yaw:J,pitch:ee,fov:K,time:ne,night:ie,cull:X=!0,cache:se=!0,effects:ue=!1,impacts:ce=[],instances:W=[],instancePaging:Ge=!0,lights:Je=[]}){if(o)throw Error("Renderer disposed");let de=e.width,me=e.height,St=Tt(J,ee),pt=Math.tan(K*.5),mt=pt*de/me;(E!==de||T!==me)&&(w.size(de>>1,me>>1),b.size(de,me),E=de,T=me);let It=0,ft=0,Ir=0;if(Je.length>4)throw RangeError("At most four point lights");for(let te=0;te<Je.length;te++){let{position:pe,radius:ke,color:ur}=Je[te];if(!(ke>0)||!Number.isFinite(ke)||pe.length!==3||ur.length!==3||!pe.every(Number.isFinite)||!ur.every(Number.isFinite))throw RangeError("Invalid point light");c.set(pe,4*te),c[4*te+3]=1/(ke*ke),f.set(ur,3*te)}let lt=0,fr=ue&&a?Math.min(6,ce.length):0;for(let te=0;te<fr;te++){let pe=ce[te];l.set(pe.point,4*te),l[4*te+3]=ne-pe.start,d.set(pe.normal,4*te),d[4*te+3]=pe.kind,pe.kind===0&&(u.set(pe.point,4*lt),u[4*lt+3]=ne-pe.start,lt++)}function lr(te,pe){n.useProgram(te.p),te.lampCount&&(n.uniform1i(te.lampCount,Je.length),Je.length&&(n.uniform4fv(te.lamps,c),n.uniform3fv(te.radiance,f))),te===m?(n.uniform1i(te.impactCount,lt),lt&&n.uniform4fv(te.sources,u)):te===a&&fr&&(n.uniform4fv(te.sources,l),n.uniform4fv(te.normals,d)),n.uniform1i(te.noiseMap,1),n.uniform1i(te.tex,0),n.uniform3fv(te.eye,D),n.uniformMatrix3fv(te.basis,!1,St),n.uniform2f(te.lens,mt,pt),n.uniform1f(te.flip,pe),n.uniform1f(te.time,ne),n.uniform1f(te.phase,ie)}function Nr(te,pe){lr(te,pe),n.bindVertexArray(null),n.drawArrays(n.TRIANGLES,0,3),ft++}let Yr=[...D,J,ee,K,ie,de,me,X].join(",");for(let[te,pe]of q)W.includes(te)||(pe.dispose(),q.delete(te));let zt={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},Bt=0;for(let te of W)te.count&&(Z??=s(yo,r.instanceFragment??xo),q.has(te)||q.set(te,go(n,te)),zt.uploadedBytes+=q.get(te).upload(Ge),zt.possible+=2*te.count,Bt+=te.mesh.indices.length/3*te.count);let qe=!Bt&&!Je.length&&se&&z===Yr;z=Bt||Je.length?null:Yr;let Ae=en(St,mt,pt),$r=Math.max(1,Math.min(me>>1,Math.ceil((.5-.5*Math.tan(ee)/pt+.133)*(me>>1))+2)),Ur=Ae.slice(),Kr=pt*(2*$r/(me>>1)-1);if(Ur[3]=[...St.slice(6).map((te,pe)=>te*Kr-St[pe+3]),1e-4],!qe)for(let te of[-1,1]){n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,te<0?w.fb:b.fb),n.viewport(0,0,te<0?de>>1:de,te<0?me>>1:me),X&&te<0&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,de>>1,$r)),n.clear(n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.bindVertexArray(R),lr(p,te),n.enable(n.CULL_FACE),n.frontFace(te>0?n.CCW:n.CW);let pe=0;for(let ke of I)X&&!gr(ke,D,te<0?Ur:Ae,te)||(Ir++,It+=ke.count/3,pe&&P[pe-1]+L[pe-1]*4===ke.start?L[pe-1]+=ke.count:(P[pe]=ke.start,L[pe++]=ke.count));if(pe&&U)U.multiDrawElementsWEBGL(n.TRIANGLES,L,0,n.UNSIGNED_INT,P,0,pe),ft++;else for(let ke=0;ke<pe;ke++)n.drawElements(n.TRIANGLES,L[ke],n.UNSIGNED_INT,P[ke]),ft++;if(n.disable(n.CULL_FACE),Bt){lr(Z,te);for(let ke of W)ke.count&&q.get(ke).draw(D,X&&Ge?te<0?Ur:Ae:null,te,zt)}n.depthFunc(n.LEQUAL),Nr(h,te),n.depthFunc(n.LESS),n.disable(n.SCISSOR_TEST)}qe&&(n.bindFramebuffer(n.FRAMEBUFFER,b.fb),n.enable(n.DEPTH_TEST)),n.depthMask(!1),n.bindTexture(n.TEXTURE_2D,w.t),Nr(m,1),n.depthMask(!0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.disable(n.DEPTH_TEST),n.bindTexture(n.TEXTURE_2D,b.t),n.useProgram(y.p),n.uniform2f(y.px,1/de,1/me);let Wt=Math.max(0,Math.min(me,Math.ceil(me*(.5-.5*Math.tan(ee)/pt))+19));qe||($=!1);let Jr=qe&&Wt<me*.78;Jr&&(O||(O=v(!1)),(B!==de||j!==me)&&(O.size(de,me),B=de,j=me),n.bindFramebuffer(n.FRAMEBUFFER,O.fb),n.bindTexture(n.TEXTURE_2D,b.t),$&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,de,Wt))),Nr(y,1),Jr&&(n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.blitFramebuffer(0,0,de,me,0,0,de,me,n.COLOR_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),$=!0);let Dt=0;return ue&&a&&(lr(a,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,b.depth),n.uniform1i(a.surfaceDepth,2),n.uniform1f(a.viewportHeight,me),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),Dt=3072+fr*1024,n.drawArrays(n.POINTS,0,Dt),ft++,n.disable(n.BLEND),n.bindTexture(n.TEXTURE_2D,null),n.activeTexture(n.TEXTURE0)),{points:Dt,active:fr,cached:qe,dynamicTriangles:zt.triangles,instanceStats:zt,triangles:It,batches:ft+zt.calls,visible:Ir,available:I.length*2,fullTriangles:S*2/3,multidraw:!!U}}return G.releaseInstances=()=>{for(let D of q.values())D.dispose();q.clear()},G.dispose=()=>{if(!o){o=!0,G.releaseInstances(),n.useProgram(null),n.bindVertexArray(null),n.deleteVertexArray(R);for(let D of i)n.deleteBuffer(D);for(let D of[b,w,O])D?.dispose();for(let D of[a,Z,p,m,h,y])D&&n.deleteProgram(D.p);n.deleteTexture(g)}},G}var oi={};po(oi,{composite:()=>gc,header:()=>fc,mesh:()=>hc,particleFragment:()=>wo,particleVertex:()=>bo,ray:()=>rn,rock:()=>dc,screen:()=>lc,sea:()=>mc,sky:()=>uc,waterVertex:()=>pc});var bo=`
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
}`,wo=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var fc=`#version 300 es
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
`,lc=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,rn=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,uc=rn+`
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
}`,hc=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,dc=`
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
}`,pc=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,mc=rn+`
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
}`,gc=rn+`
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
}`;var nn=class{tick=0;pending=0;dropped=0;constructor(t,{hz:r=60,capacity:n=3600,playback:i=null}={}){if(typeof t!="function"||!Number.isSafeInteger(r)||r<1||r>1e3||!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==n||i.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=r,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(n)}get done(){return this.tick===this.tape.length}advance(t,r=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let n=Math.min(t,.25);this.dropped+=t-n,this.pending+=n*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let o=typeof r=="function"?r(this.tick):r;if(!Number.isFinite(o))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,o))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function Eo(e,t,r,n,i){let o=e-r,s=t+n*o,a=Math.exp(-n*i);return[r+(o+i*s)*a,(t-n*i*s)*a]}function To(e,t,r,n){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid radius");let i=t[0]-e[0],o=t[1]-e[1],s=t[2]-e[2],a=e[0]-r[0],c=e[1]-r[1],f=e[2]-r[2],l=i*i+o*o+s*s,u=i*a+o*c+s*f,d=a*a+c*c+f*f-n*n;if(d<=0)return 0;let h=o*f-s*c,p=s*a-i*f,m=i*c-o*a,y=l*n*n-(h*h+p*p+m*m);if(u>=0||y<0)return null;let x=d/(-u+Math.sqrt(y));return x<=1?x:null}function Ro({yaw:e,pitch:t,fov:r},n,i,o){let s=Tt(e,t),a=Math.tan(r*.5),c=(2*i-1)*a*n,f=(1-2*o)*a,l=Math.hypot(c,f,1);return[0,1,2].map(u=>(s[u]*c+s[u+3]*f+s[u+6])/l)}function yc({center:e,extent:t},r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e[a]-r[a];if(Math.abs(n[a])<1e-10){if(Math.abs(c)>t[a]+1e-5)return!1;continue}let f=(c-t[a]-1e-5)/n[a],l=(c+t[a]+1e-5)/n[a];if(o=Math.max(o,Math.min(f,l)),s=Math.min(s,Math.max(f,l)),s<o)return!1}return!0}function Mo(e,t,r,n=450){let i=null,o=Math.hypot(r[0],r[1],r[2]);if(!(o>0)||!Number.isFinite(o))return null;let s=r[0]/o,a=r[1]/o,c=r[2]/o,f=[s,a,c];for(let l of e){if(!yc(l,t,f,n))continue;let{vertices:u,indices:d}=l;for(let h=0;h<d.length;h+=3){let p=4*d[h],m=4*d[h+1],y=4*d[h+2],x=u[m]-u[p],g=u[m+1]-u[p+1],v=u[m+2]-u[p+2],w=u[y]-u[p],b=u[y+1]-u[p+1],E=u[y+2]-u[p+2],T=a*E-c*b,R=c*w-s*E,S=s*b-a*w,A=x*T+g*R+v*S,I=Math.abs(x*T)+Math.abs(g*R)+Math.abs(v*S);if(Math.abs(A)<=8*Number.EPSILON*I)continue;let M=t[0]-u[p],F=t[1]-u[p+1],N=t[2]-u[p+2],_=(T*M+R*F+S*N)/A;if(_<0||_>1)continue;let k=F*v-N*g,U=N*x-M*v,P=M*g-F*x,L=(s*k+a*U+c*P)/A;if(L<0||_+L>1)continue;let z=(w*k+b*U+E*P)/A;if(z<.08||z>=n)continue;let O=[g*E-v*b,v*w-x*E,x*b-g*w],B=Math.hypot(...O)*Math.sign(A);n=z,i={distance:z,normal:O.map(j=>j/B),material:u[p+3],point:f.map((j,$)=>t[$]+z*j)}}}return i}function Ao(e){if(!e.length)return null;let t=[...e].sort((n,i)=>n-i),r=e.reduce((n,i)=>n+i,0)/e.length;return{frames:e.length,fps:1e3/r,meanMs:r,p95Ms:t[Math.ceil(t.length*.95)-1]}}var on=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},sn=class{remainder=0;advance(t,r){if(!Number.isFinite(t)||t<=0)return;let n=1/60,i=1e-12;for(this.remainder+=Math.min(.1,t);this.remainder>=n-i;)r(n),this.remainder-=n,Math.abs(this.remainder)<i&&(this.remainder=0)}};var xc=`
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
}`;function si(e){return e?.length===3&&[0,1,2].every(t=>Number.isFinite(e[t])&&Number.isFinite(Math.fround(e[t])))}function Fo(e,...t){return{arrayStride:16*t.length,stepMode:e,attributes:t.map((r,n)=>({shaderLocation:r,format:"float32x4",offset:n*16}))}}async function So(e){let t=globalThis.navigator?.gpu,r=await t?.requestAdapter();if(!r)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let n=e.getContext("webgpu");if(!n)throw Error("WebGPU requires an unused canvas.");let i=await r.requestDevice(),o=t.getPreferredCanvasFormat(),s="depth24plus",a;try{let g=i.createShaderModule({label:"AG+ mesh shader",code:xc});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[Fo("vertex",0),Fo("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:o}]},depthStencil:{format:s,depthWriteEnabled:!0,depthCompare:"less"}}),n.configure({device:i,format:o,alphaMode:"opaque"})}catch(g){throw i.destroy(),g}let c=new Float32Array(48),f=i.createBuffer({size:c.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:f}}]}),u=new Map,d,h=!1,p=!1;i.lost.then(()=>{p=!0});function m(g,v,w){let b=i.createBuffer({size:g,usage:v|GPUBufferUsage.COPY_DST});return w&&i.queue.writeBuffer(b,0,w),b}function y(g){let{vertices:v,indices:w}=g.mesh,b=m(v.byteLength,GPUBufferUsage.VERTEX,v),E=m(w.byteLength,GPUBufferUsage.INDEX,w),T=m(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:b,ids:E,records:T,pages:null,destroy(){b.destroy(),E.destroy(),T.destroy()}}}function x({eye:g,yaw:v=0,pitch:w=0,fov:b=1,instances:E=[],lights:T=[],cull:R=!0}){if(h||p)throw Error(h?"Renderer disposed":"WebGPU device lost");let{width:S,height:A}=e;if(!S||!A||Math.max(S,A)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!si(g)||!Number.isFinite(v)||!Number.isFinite(w)||!Number.isFinite(b)||!(b>0&&b<Math.PI))throw RangeError("Invalid camera");if(T.length>4)throw RangeError("At most four point lights");let I=Tt(v,w),M=Math.tan(b*.5),F=M*S/A;if(!Number.isFinite(Math.fround(1/F))||!Number.isFinite(Math.fround(1/M)))throw RangeError("Invalid field of view");let N=en(I,F,M);c.set(g),c[3]=T.length;for(let L=0;L<3;L++)c.set(I.slice(L*3,L*3+3),4+L*4);c[7]=1/F,c[11]=1/M;for(let L=0;L<T.length;L++){let{position:z,radius:O,color:B}=T[L]??{};if(!si(z)||!si(B)||!Number.isFinite(O)||O<=0||!Number.isFinite(Math.fround(1/(O*O))))throw RangeError("Invalid point light");let j=16+L*8;c.set(z,j),c[j+3]=1/(O*O),c.set(B,j+4)}i.queue.writeBuffer(f,0,c),(d?.width!==S||d?.height!==A)&&(d?.destroy(),d=i.createTexture({size:[S,A],format:s,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let _=new Set(E);for(let[L,z]of u)_.has(L)||(z.destroy(),u.delete(L));let k=i.createCommandEncoder(),U=k.beginRenderPass({colorAttachments:[{view:n.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:d.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});U.setPipeline(a),U.setBindGroup(0,l);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let L of E){let O=function(B,j){U.drawIndexed(L.mesh.indices.length,j,0,0,B),P.calls++,P.submitted+=j,P.triangles+=j*L.mesh.indices.length/3};if(!L.count||!L.mesh.indices.length)continue;P.possible+=L.count,u.has(L)||u.set(L,y(L));let z=u.get(L);if((!L.pages||L.pages!==z.pages)&&(i.queue.writeBuffer(z.records,0,L.data,0,L.count*12),z.pages=L.pages,P.uploadedBytes+=L.count*48),U.setVertexBuffer(0,z.points),U.setVertexBuffer(1,z.records),U.setIndexBuffer(z.ids,"uint32"),R&&L.pages){let B=0,j=0;for(let $ of L.pages)gr($,g,N,1)?(j||(B=$.start),j+=$.count):j&&(O(B,j),j=0);j&&O(B,j)}else O(0,L.count)}return U.end(),i.queue.submit([k.finish()]),P}return x.lost=i.lost,x.dispose=()=>{if(!h){h=!0;for(let g of u.values())g.destroy();u.clear(),f.destroy(),d?.destroy(),n.unconfigure(),i.destroy()}},x}function ai({eye:e,yaw:t=0,pitch:r=0,fov:n=1,time:i=0,exposure:o=1,near:s=.08,far:a=450,cull:c=!0,count:f},l,u,d){let h=f??d;if(!Number.isInteger(h)||h<1||h>d||!(l>0&&u>0&&s>0&&a>s&&o>0&&n>0&&n<Math.PI)||e?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=Tt(t,r),m=Math.tan(n/2),y=Float32Array.of(...e,i,...p.slice(0,3),m*l/u,...p.slice(3,6),m,...p.slice(6),u,s,a,o,h,c?1:0,0,0,0);if(!y.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return y}var vc=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,bc=vc+`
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
}`,wc=`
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
}`,Ec=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Tc(e,t,r,n){let i=await r.requestDevice(),o=!1,s=null,a,c=!1,f=null;i.lost.then(l=>{o||n?.(l.message)});try{let h=function(N,_){return i.createBuffer({size:N,usage:_})},v=function(N){return i.createShaderModule({code:N})},R=function(N,_){return i.createBindGroup({layout:N.getBindGroupLayout(0),entries:_.map((k,U)=>({binding:U,resource:k}))})},l=navigator.gpu.getPreferredCanvasFormat(),u=t.length/16,d=GPUBufferUsage;i.pushErrorScope("validation");let p=h(t.byteLength,d.STORAGE|d.COPY_DST),m=h(u*32,d.STORAGE),y=h(16,d.INDIRECT|d.STORAGE|d.COPY_DST|d.COPY_SRC),x=h(96,d.UNIFORM|d.COPY_DST),g=h(16,d.COPY_DST|d.MAP_READ);i.queue.writeBuffer(p,0,t),i.queue.writeBuffer(y,0,Uint32Array.of(4,0,0,0));let w={srcFactor:"one",dstFactor:"one",operation:"add"},[b,E,T]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:v(bc),entryPoint:"simulate"}}),...[[wc,"sprite","shade",{format:"rgba16float",blend:{color:w,alpha:w}}],[Ec,"screen","film",{format:l}]].map(([N,_,k,U])=>{let P=v(N);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:_},fragment:{module:P,entryPoint:k,targets:[U]},primitive:{topology:"triangle-strip"}})})]),S=R(b,[x,p,m,y].map(N=>({buffer:N}))),A=R(E,[{buffer:m}]),I=await i.popErrorScope();if(I)throw Error(I.message);let M=e.getContext("webgpu");if(!M)throw Error("Cannot initialize WebGPU canvas");return M.configure({device:i,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(N,_)=>{(!s||s.width!==e.width||s.height!==e.height)&&(s?.destroy(),s=i.createTexture({size:[e.width,e.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=R(T,[s.createView()])),i.queue.writeBuffer(x,0,N);let k=i.createCommandEncoder();k.clearBuffer(y,4,4);let U=k.beginComputePass();U.setPipeline(b),U.setBindGroup(0,S),U.dispatchWorkgroups(Math.ceil(N[19]/128)),U.end();function P(z,O,B,j){let $=k.beginRenderPass({colorAttachments:[{view:z,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});$.setPipeline(O),$.setBindGroup(0,B),j?$.drawIndirect(y,0):$.draw(3),$.end()}P(s.createView(),E,A,!0),P(M.getCurrentTexture().createView(),T,a,!1);let L=_&&!c;if(L&&k.copyBufferToBuffer(y,0,g,0,16),i.queue.submit([k.finish()]),L)return c=!0,g.mapAsync(GPUMapMode.READ).then(()=>(f=new Uint32Array(g.getMappedRange())[1],g.unmap(),f)).finally(()=>{c=!1})},visible:()=>f,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){o=!0,M.unconfigure(),s?.destroy(),i.destroy()}}}catch(l){throw o=!0,i.destroy(),l}}function Rc(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 unavailable");let n=!!r.getExtension("EXT_color_buffer_float"),i=[];function o(m,y){let x=r.createProgram();for(let[g,v]of[[r.VERTEX_SHADER,m],[r.FRAGMENT_SHADER,y]]){let w=r.createShader(g);if(r.shaderSource(w,`#version 300 es
precision highp float;
`+v),r.compileShader(w),!r.getShaderParameter(w,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(w));r.attachShader(x,w),r.deleteShader(w)}if(r.linkProgram(x),!r.getProgramParameter(x,r.LINK_STATUS))throw Error(r.getProgramInfoLog(x));return i.push(x),x}let s=o(`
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
 }`),a=o(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),c=r.createVertexArray(),f=r.createBuffer(),l=r.createFramebuffer(),u=r.createTexture(),d=r.getUniformLocation(s,"f[0]");r.bindVertexArray(c),r.bindBuffer(r.ARRAY_BUFFER,f),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);for(let m=0;m<4;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,4,r.FLOAT,!1,64,16*m),r.vertexAttribDivisor(m,0);r.bindVertexArray(null);let h,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>r.finish(),draw(m){if(r.bindFramebuffer(r.FRAMEBUFFER,l),(h!==e.width||p!==e.height)&&(h=e.width,p=e.height,r.bindTexture(r.TEXTURE_2D,u),r.texImage2D(r.TEXTURE_2D,0,n?r.RGBA16F:r.RGBA8,h,p,0,r.RGBA,n?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,u,0),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");r.bindTexture(r.TEXTURE_2D,null),r.viewport(0,0,h,p),r.clearColor(0,0,0,1),r.clear(r.COLOR_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),r.useProgram(s),r.bindVertexArray(c),r.uniform4fv(d,m),r.drawArrays(r.POINTS,0,m[19]),r.disable(r.BLEND),r.bindVertexArray(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindTexture(r.TEXTURE_2D,u),r.useProgram(a),r.drawArrays(r.TRIANGLES,0,3)},dispose(){for(let m of i)r.deleteProgram(m);r.deleteBuffer(f),r.deleteVertexArray(c),r.deleteFramebuffer(l),r.deleteTexture(u)}}}async function Io(e,t,{backend:r="auto",onLost:n}={}){if(!(t instanceof Float32Array)||t.length<16||t.length%16||t.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(r))throw RangeError("Unknown backend");let i,o=null,s=!1;if(r!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await Tc(e,t,a,n)}catch(a){if(r==="webgpu")throw a;o=a.message}return i??=Rc(e,t),{backend:i.backend,fallbackReason:o,visible:i.visible,idle:i.idle,draw(a,c=!1){if(s)throw Error("Renderer disposed");let f=ai(a,e.width,e.height,t.length/16);return i.draw(f,c)},dispose(){s||(s=!0,i.dispose())}}}var tt=e=>{throw new Error("GLB: "+e)};function yt(e){return(!Number.isSafeInteger(e)||e<0)&&tt("invalid integer"),e}function ci(e,{mesh:t=0,primitive:r=0,material:n=5}={}){(!(e instanceof ArrayBuffer)||e.byteLength<28||e.byteLength>128*1024**2)&&tt("invalid file size");let i=new DataView(e),o=y=>i.getUint32(y,!0);(o(0)!==1179937895||o(4)!==2||o(8)!==i.byteLength)&&tt("expected glTF 2.0");let s=o(12),a=28+s;(o(16)!==1313821514||s%4||a>e.byteLength||s>8*1024**2)&&tt("JSON chunk"),(o(a-4)!==5130562||a+o(a-8)!==e.byteLength)&&tt("binary chunk");let c=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,s)));(c.asset?.version!=="2.0"||c.extensionsRequired?.length||c.buffers?.length!==1||c.buffers[0].uri!==void 0)&&tt("expected embedded uncompressed data");let f=yt(c.buffers[0].byteLength);f>o(a-8)&&tt("truncated buffer");let l=c.meshes?.[yt(t)]?.primitives?.[yt(r)];(!l||(l.mode??4)!==4)&&tt("expected a triangle primitive");function u(y,x,g){let v=c.accessors?.[yt(y)];(!v||v.type!==x||v.normalized||v.sparse||!yt(v.count)||v.count>g)&&tt("unsupported accessor");let w=c.bufferViews?.[yt(v.bufferView)];(!w||w.buffer!==0)&&tt("invalid buffer view");let b=yt(w.byteOffset??0),E=yt(v.byteOffset??0),T=yt(w.byteLength),R=x==="VEC3"?v.componentType===5126?12:0:{5121:1,5123:2,5125:4}[v.componentType]||0,S=yt(w.byteStride??R);return(!R||S<R||S>252||b+T>f||E+S*(v.count-1)+R>T)&&tt("accessor out of bounds"),{at:a+b+E,stride:S,width:R,count:v.count}}let d=u(l.attributes?.POSITION,"VEC3",1e6),h=l.indices===void 0?null:u(l.indices,"SCALAR",3e6),p=h?.count??d.count;p%3&&tt("incomplete triangle");let m=new mr;for(let y=0;y<d.count;y++){let x=d.at+y*d.stride,g=i.getFloat32(x,!0),v=i.getFloat32(x+4,!0),w=i.getFloat32(x+8,!0);Number.isFinite(g+v+w)||tt("non-finite position"),m.point(g,v,w,n)}for(let y=0;y<p;y++){let x=h?h.at+y*h.stride:0,g=h?h.width===1?i.getUint8(x):h.width===2?i.getUint16(x,!0):o(x):y;g>=d.count&&tt("invalid index"),m.i.push(g)}return m.finish()}async function*No(e,{signal:t,onProgress:r,limit:n=64*1024**2,fetcher:i=fetch,...o}={}){if(!Array.isArray(e)||!e.length||!yt(n)||n>128*1024**2)throw RangeError("Invalid streaming settings");let s=0;for(let[a,c]of e.entries()){t?.throwIfAborted();let f=await i(c,{signal:t});if(!f.ok||!f.body)throw Error("Asset request failed ("+f.status+")");let l=f.body.getReader(),u=[],d=0,h=!1;try{for(;;){t?.throwIfAborted();let{done:y,value:x}=await l.read();if(y){h=!0;break}if(s+=x.byteLength,d+=x.byteLength,s>n)throw RangeError("Asset budget exceeded");u.push(x),r?.({level:a,loaded:s,size:d})}}finally{h||await l.cancel().catch(()=>{}),l.releaseLock()}t?.throwIfAborted();let p=new Uint8Array(d),m=0;for(let y of u)p.set(y,m),m+=y.length;yield{level:a,loaded:s,mesh:ci(p.buffer,o)}}}var fi=(e,t)=>e&&e.length===t&&Array.from(e).every(Number.isFinite);function _r(e){for(let t=0;t<e.length;t++)if(!Number.isFinite(e[t]))throw RangeError("Pose exceeds numeric range");return e}function _o(e){if(!fi(e,4))throw TypeError("Expected XYZW rotation");let t=Math.hypot(...e);if(!(t>0&&Number.isFinite(t)))throw RangeError("Invalid rotation");return Array.from(e,r=>r/t)}function ko(e,t,r,n,i,o,s){let a=0;for(let h=0;h<4;h++)a+=r[n+h]*i[o+h];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let h=Math.acos(a),p=Math.sin(h);f=Math.sin((1-s)*h)/p,l=Math.sin(s*h)/p}let u=0;for(let h=0;h<4;h++){let p=f*r[n+h]+c*l*i[o+h];e[t+h]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let d=1/Math.sqrt(u);for(let h=0;h<4;h++)e[t+h]*=d}function Lo(e,t,r,n=new Float32Array(e.length)){if(e.length!==t.length||e.length%7||n.length!==e.length||!Number.isFinite(r)||r<0||r>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<e.length;i+=7){for(let o=i;o<i+3;o++)n[o]=e[o]*(1-r)+t[o]*r;ko(n,i+3,e,i+3,t,i+3,r)}return _r(n)}function Mc(e,t,r){let n=t[r+3],i=t[r+4],o=t[r+5],s=t[r+6],a=2/(n*n+i*i+o*o+s*s);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");e[0]=1-(i*i+o*o)*a,e[1]=(n*i+s*o)*a,e[2]=(n*o-s*i)*a,e[4]=(n*i-s*o)*a,e[5]=1-(n*n+o*o)*a,e[6]=(i*o+s*n)*a,e[8]=(n*o+s*i)*a,e[9]=(i*o-s*n)*a,e[10]=1-(n*n+i*i)*a,e[12]=t[r],e[13]=t[r+1],e[14]=t[r+2],e[15]=1}function Uo(e,t,r,n,i,o){for(let s=0;s<16;s+=4){let a=i[o+s],c=i[o+s+1],f=i[o+s+2],l=i[o+s+3];for(let u=0;u<4;u++)e[t+s+u]=r[n+u]*a+r[n+u+4]*c+r[n+u+8]*f+r[n+u+12]*l}}function Ac(e,t,r){for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+4*n+i]=t[r+4*i+n];for(let n=0;n<3;n++)e[r+12+n]=-(e[r+n]*t[r+12]+e[r+n+4]*t[r+13]+e[r+n+8]*t[r+14]);e[r+15]=1}var an=class{constructor(t){if(!Array.isArray(t)||!t.length)throw TypeError("Empty skeleton");this.count=t.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),t.forEach(({parent:r=-1,translation:n=[0,0,0],rotation:i=[0,0,0,1]},o)=>{if(!Number.isInteger(r)||r<-1||r>=o)throw RangeError("Parents must precede children");if(!fi(n,3))throw TypeError("Invalid translation");this.parents[o]=r,this.bindPose.set(n,7*o),this.bindPose.set(_o(i),7*o+3)}),this.update(_r(this.bindPose));for(let r=0;r<this.world.length;r+=16)Ac(this.inverseBind,this.world,r);this.update(this.bindPose)}update(t){if(t.length!==this.count*7)throw RangeError("Pose size");let{parents:r,world:n,local:i,palette:o,inverseBind:s}=this;for(let a=0;a<r.length;a++){Mc(i,t,7*a);let c=16*a;r[a]===-1?n.set(i,c):Uo(n,c,n,r[a]*16,i,0),Uo(o,c,n,c,s,c)}return _r(o)}},cn=class{constructor(t,r,{loop:n=!0}={}){this.loop=n,this.bind=t.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=r.map(({joint:o,times:s,translations:a,rotations:c})=>{if(!Number.isInteger(o)||o<0||o>=t.count||i.has(o))throw RangeError("Invalid or duplicate joint");if(i.add(o),!s?.length||!a&&!c)throw TypeError("Empty track");let f=s.length,l=a?new Float32Array(f*3):null,u=c?new Float32Array(f*4):null;if(l&&a.length!==f||u&&c.length!==f)throw RangeError("Key count");for(let d=0;d<f;d++){if(!Number.isFinite(s[d])||s[d]<0||d&&s[d]<=s[d-1])throw RangeError("Key times must increase");if(l){if(!fi(a[d],3))throw TypeError("Invalid translation");l.set(a[d],d*3)}u&&u.set(_o(c[d]),d*4)}return l&&_r(l),this.duration=Math.max(this.duration,s[f-1]),{offset:7*o,times:Float64Array.from(s),p:l,q:u}})}sample(t,r=new Float32Array(this.bind.length)){if(!Number.isFinite(t)||r.length!==this.bind.length)throw RangeError("Sample arguments");let n=this.duration,i=this.loop&&n?(t%n+n)%n:t;r.set(this.bind);for(let{offset:o,times:s,p:a,q:c}of this.tracks){let f=0,l=s.length-1;for(;l-f>1;){let d=f+l>>1;i<s[d]?l=d:f=d}let u=f===l?0:Math.max(0,Math.min(1,(i-s[f])/(s[l]-s[f])));if(a)for(let d=0;d<3;d++)r[o+d]=(1-u)*a[3*f+d]+u*a[3*l+d];c&&ko(r,o+3,c,4*f,c,4*l,u)}return r}};function Po(e,t,r,n,i=new Float32Array(e.length)){if(e.length%3||i.length!==e.length||t.length!==e.length/3*4||t.length!==r.length||n.length%16)throw RangeError("Invalid skin buffers");for(let o=0,s=0;o<e.length;o+=3,s+=4){let a=e[o],c=e[o+1],f=e[o+2],l=0,u=0,d=0,h=0;for(let p=s;p<s+4;p++){let m=r[p],y=t[p];if(!Number.isFinite(m)||m<0||!Number.isInteger(y)||y<0||y>=n.length/16)throw RangeError("Invalid joint or weight");let x=y*16;l+=m,u+=m*(a*n[x]+c*n[x+4]+f*n[x+8]+n[x+12]),d+=m*(a*n[x+1]+c*n[x+5]+f*n[x+9]+n[x+13]),h+=m*(a*n[x+2]+c*n[x+6]+f*n[x+10]+n[x+14])}if(!(l>0))throw RangeError("Missing influences");i[o]=u/l,i[o+1]=d/l,i[o+2]=h/l}return _r(i)}var Fc=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,zo=`#version 300 es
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
`,Sc=`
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
`,Ic=`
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
}`,Nc=zo+`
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
}`;function Uc({eye:e,target:t,sun:r,fov:n=1,depth:i=4,radius:o=.035,exposure:s=1,sunColor:a=[2.8,2.2,1.65]}){if(![e,t,r,a].every(f=>f?.length===3&&[...f].every(Number.isFinite))||!(n>0&&n<3.14)||!Number.isInteger(i)||i<1||i>6||!(s>0&&Number.isFinite(s))||!(o>=0&&o<=1))throw RangeError("Invalid path tracing parameters");let c=Math.hypot(...r);if(c<1e-8||Math.hypot(t[0]-e[0],t[2]-e[2])<1e-8)throw RangeError("Degenerate direction");return{eye:e,target:t,sun:Array.from(r,f=>f/c),sunColor:a,fov:n,depth:i,radius:o,exposure:s}}function Bo(e,t){let r=e.getContext("webgl2",{alpha:!1,antialias:!1});if(!r)throw Error("WebGL 2 required");let n=!r.getExtension("EXT_color_buffer_float"),i=[];function o(b){let E=r.createProgram();i.push(()=>r.deleteProgram(E));for(let[R,S]of[[r.VERTEX_SHADER,Fc],[r.FRAGMENT_SHADER,b]]){let A=r.createShader(R);if(r.shaderSource(A,S),r.compileShader(A),!r.getShaderParameter(A,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(A));r.attachShader(E,A),r.deleteShader(A)}if(r.linkProgram(E),!r.getProgramParameter(E,r.LINK_STATUS))throw Error(r.getProgramInfoLog(E));let T={};for(let R of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])T[R]=r.getUniformLocation(E,R);return{p:E,...T}}let s=o(zo+Sc+t+Ic),a=o(Nc);function c(){let b=r.createTexture();return i.push(()=>r.deleteTexture(b)),b}let f=c();r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_3D,f);let l=831,u=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));r.texImage3D(r.TEXTURE_3D,0,r.R8,64,64,64,0,r.RED,r.UNSIGNED_BYTE,u),r.texParameteri(r.TEXTURE_3D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.activeTexture(r.TEXTURE0);let d=Array.from({length:2},()=>{let b=r.createFramebuffer();return i.push(()=>r.deleteFramebuffer(b)),{fb:b,image:c(),guide:c()}}),h=0,p=0,m=0,y="",x=!1;function g(){if(h=e.width,p=e.height,!h||!p)throw RangeError("Empty render target");for(let{fb:b,image:E,guide:T}of d){r.bindFramebuffer(r.FRAMEBUFFER,b);for(let[R,S]of[E,T].entries()){let A=!n&&R===0;r.bindTexture(r.TEXTURE_2D,S),r.texImage2D(r.TEXTURE_2D,0,A?r.RGBA16F:r.RGBA8,h,p,0,r.RGBA,A?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+R,r.TEXTURE_2D,S,0)}if(r.drawBuffers([r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}r.viewport(0,0,h,p),m=0}function v(b,E,T){r.bindFramebuffer(r.FRAMEBUFFER,E),r.useProgram(b.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,T),r.uniform1i(b.accum,0),r.uniform1i(b.encoded,n),r.uniform1f(b.samples,m),r.uniform2f(b.size,h,p)}function w(b,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let T=Uc(b);(h!==e.width||p!==e.height)&&g();let{eye:R,target:S,sun:A,sunColor:I,depth:M,radius:F,fov:N,exposure:_}=T,k=[...R,...S,...A,...I,M,F,N].join(",");y!==k&&(y=k,m=0);let U=Math.min(512,m+Math.max(E,m?0:1));for(;m<U;)v(s,d[(m+1)%2].fb,d[m%2].image),r.uniform3fv(s.eye,R),r.uniform3fv(s.target,S),r.uniform3fv(s.sun,A),r.uniform3fv(s.sunColor,I),r.uniform1f(s.tanFov,Math.tan(N*.5)),r.uniform1f(s.radius,F),r.uniform1i(s.depth,M),r.uniform1ui(s.frame,m),r.uniform1i(s.noiseVolume,2),r.drawArrays(r.TRIANGLES,0,3),m++;let P=d[m%2];return v(a,null,P.image),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,P.guide),r.uniform1i(a.normals,1),r.uniform1f(a.exposure,_),r.drawArrays(r.TRIANGLES,0,3),r.activeTexture(r.TEXTURE0),{samples:m,format:n?"RGBA8":"RGBA16F"}}return w.dispose=()=>{if(!x)for(let b of i)b();x=!0},w}function fn({eye:e,size:t,altitude:r=0,maxLevel:n=8,budget:i=121,detail:o=1.2,origin:s=[-t/2,-t/2]}){if(!e||e.length!==2||s.length!==2||![...e,...s,t,o,r].every(Number.isFinite)||t<=0||o<=0||!Number.isInteger(n)||n<0||n>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(d,h,p){let m=t/2**d,y=s[0]+h*m,x=s[1]+p*m,g=Math.hypot(r,Math.max(0,Math.abs(e[0]-y-m/2)-m/2),Math.max(0,Math.abs(e[1]-x-m/2)-m/2)),v=m/(.05*t/2**n+g+m*.01);return{key:d+"/"+h+"/"+p,level:d,x:h,z:p,left:y,top:x,span:m,error:v,children:null}}let c=a(0,0,0),f=[c],l=[];function u(d){if(d.level>=n||d.error*o<=1)return;let h=l.length;for(;h>0;){let p=h-1>>1;if(l[p].error>=d.error)break;l[h]=l[p],h=p}l[h]=d}for(u(c);l.length&&f.length+4<=i;){let d=l[0],h=l.pop();if(l.length){let p=0;for(;p*2+1<l.length;){let m=p*2+1;if(m+1<l.length&&l[m+1].error>l[m].error&&m++,l[m].error<=h.error)break;l[p]=l[m],p=m}l[p]=h}d.children=[];for(let p=0;p<2;p++)for(let m=0;m<2;m++){let y=a(d.level+1,d.x*2+m,d.z*2+p);f.push(y),d.children.push(y),u(y)}}return{root:c,pages:f}}var yr=class{constructor({load:t,release:r=()=>{},capacity:n=144,concurrency:i=3,onError:o=()=>{}}){if(typeof t!="function"||![n,i].every(s=>Number.isSafeInteger(s)&&s>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:t,release:r,capacity:n,concurrency:i,onError:o}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:t,root:r}){if(this.disposed)throw Error("Disposed tile stream");if(t.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=r,this.wanted=new Map(t.map(n=>[n.key,n]));for(let n of this.failed)this.wanted.has(n)||this.failed.delete(n);for(let n of this.wanted.keys())if(this.cache.has(n)){let i=this.cache.get(n);this.cache.delete(n),this.cache.set(n,i)}this.queue=t.filter(n=>!this.cache.has(n.key)&&!this.jobs.has(n.key)&&!this.failed.has(n.key)).sort((n,i)=>i.level-n.level||n.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let t=this.queue.pop(),r=t.key,n=new AbortController;this.jobs.set(r,n),Promise.resolve().then(()=>this.load(t,n.signal)).then(i=>{if(!this.wanted.has(r)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[o,s]of this.cache)if(!this.wanted.has(o)){this.cache.delete(o),this.release(s),this.evicted++;break}}this.cache.set(r,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(r)&&(this.failed.add(r),this.onError(i,t))}).finally(()=>{this.jobs.delete(r),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let t=[],r=n=>{n.children&&n.children.every(i=>this.cache.has(i.key))?n.children.forEach(r):this.cache.has(n.key)&&t.push({page:n,data:this.cache.get(n.key)})};return!this.disposed&&this.root&&r(this.root),t}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let t of this.jobs.values())t.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let t of this.cache.values())this.release(t);this.cache.clear(),this.root=null}}};function _c(e){let t=new Float32Array(e.length*8);return e.forEach(({x:r,y:n,w:i,h:o,color:s=[1,1,1,1]},a)=>{if(!(i>0&&o>0)||s.length!==4||![r,n,i,o,...s].every(Number.isFinite))throw RangeError("Invalid sprite");t.set([r,n,i,o,...s],8*a)}),t}function kc(e,t,r,n,i,o){let s=0;for(let a=0;a<e.length;a+=8){if(Math.abs(e[a]-r)>i+e[a+2]*.5||Math.abs(e[a+1]-n)>o+e[a+3]*.5)continue;let c=a/2;t[s++]=c,t[s++]=c+1,t[s++]=c+2,t[s++]=c+2,t[s++]=c+1,t[s++]=c+3}return s/6}function Do(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 required");let n=_c(t),i=r.createProgram();function o(m,y){let x=r.createShader(m);if(r.shaderSource(x,`#version 300 es
`+y),r.compileShader(x),!r.getShaderParameter(x,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(x));r.attachShader(i,x),r.deleteShader(x)}if(o(r.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),o(r.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))throw Error(r.getProgramInfoLog(i));let s=r.getUniformLocation(i,"view"),a=r.createVertexArray();r.bindVertexArray(a);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c);let f=new Float32Array(t.length*4*6),l=t.length<16384?Uint16Array:Uint32Array,u=new l(t.length*6);for(let m=0;m<t.length;m++)for(let y=0;y<4;y++){let x=m*24+y*6;f[x]=n[m*8]+((y&1)-.5)*n[m*8+2],f[x+1]=n[m*8+1]+((y>>1)-.5)*n[m*8+3],f.set(n.subarray(m*8+4,m*8+8),x+2)}r.bufferData(r.ARRAY_BUFFER,f,r.STATIC_DRAW);for(let m=0;m<2;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,m?4:2,r.FLOAT,!1,24,m*8);let d=r.createBuffer();r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,d),r.bufferData(r.ELEMENT_ARRAY_BUFFER,u.byteLength,r.DYNAMIC_DRAW);let h=t.some(m=>m.color&&m.color[3]<1),p=!1;return{draw(m,y,x,g,v=!0){h?(r.enable(r.BLEND),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA)):r.disable(r.BLEND),r.clearColor(0,0,0,1),r.viewport(0,0,e.width,e.height),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(i),r.bindVertexArray(a),r.uniform4f(s,m,y,1/x,1/g);let w=t.length;return(v||!p)&&(w=kc(n,u,m,y,v?x:1/0,v?g:1/0),w&&r.bufferSubData(r.ELEMENT_ARRAY_BUFFER,0,u,0,w*6),p=w===t.length),w&&r.drawElements(r.TRIANGLES,w*6,l===Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT,0),w},destroy(){r.deleteBuffer(d),r.deleteBuffer(c),r.deleteVertexArray(a),r.deleteProgram(i)}}}var ln=`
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
}`;function Co(e=1152){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive triangle capacity");let t=new Float32Array(33*e),r=0;function n(s,a,c){if(!a||a.length<9)throw RangeError("Missing vertex data");let f=t;for(let u=0;u<9;u++)f[s+u]=a[u];f[s+9]=a[9]??0,f[s+10]=c;let l=f[s]+f[s+1]+f[s+2]+f[s+3]+f[s+4]+f[s+5]+f[s+6]+f[s+7]+f[s+8]+f[s+9];if(!Number.isFinite(l))throw RangeError("Invalid vertex")}function i(s,a,c,f){if(r+33>t.length){let l=new Float32Array(t.length*2);l.set(t),t=l}if(!Number.isSafeInteger(f)||f<0||f>65535)throw RangeError("Invalid surface ID");n(r,s,f),n(r+11,a,f),n(r+22,c,f),r+=33}function o({vertices:s,indices:a},c,f=[.5,.5,.5]){if(s.length%4||a.length%3||f.length!==3)throw RangeError("Invalid mesh layout");let l=r;try{for(let u=0;u<a.length;u+=3){let d=4*a[u],h=4*a[u+1],p=4*a[u+2],m=s[h]-s[d],y=s[h+1]-s[d+1],x=s[h+2]-s[d+2],g=s[p]-s[d],v=s[p+1]-s[d+1],w=s[p+2]-s[d+2],b=y*w-x*v,E=x*g-m*w,T=m*v-y*g,R=Math.hypot(b,E,T);if(R===0)continue;let S=A=>[s[A],s[A+1],s[A+2],b/R,E/R,T/R,...f];i(S(d),S(h),S(p),c)}}catch(u){throw r=l,u}}return{tri:i,mesh:o,finish:()=>t.subarray(0,r)}}function Oo(e,t=40){if(e.length%33||!Number.isFinite(t)||t<=0)throw RangeError("Invalid page boundaries");let r=new Map;for(let s=0;s<e.length;s+=33){let a=e[s+2],c=e[s+13],f=e[s+24],l=Math.min(a,c,f),u=Math.max(a,c,f),d=Math.floor(l/t);if(!Number.isFinite(l+u))throw RangeError("Invalid depth");r.has(d)||r.set(d,{lo:l,hi:u,indices:[]});let h=r.get(d);h.hi=Math.max(h.hi,u),h.lo=Math.min(h.lo,l),h.indices.push(s)}let n=new Float32Array(e.length),i=[],o=0;for(let{lo:s,hi:a,indices:c}of[...r.values()].sort((f,l)=>l.hi-f.hi)){i.push({lo:s,hi:a,first:o/11,count:c.length*3});for(let f of c)n.set(e.subarray(f,f+33),o),o+=33}return{data:n,pages:i}}function Lc(e){let t=new Float32Array(65536),r=318753;for(let s=0;s<t.length;s++)r=Math.imul(r,1664525)+1013904223>>>0,t[s]=r/4294967296;let n=(s,a,c)=>{let f=s*c,l=a*c,u=Math.floor(f),d=Math.floor(l),h=f-u,p=l-d,m=c-1,y=u&m,x=u+1&m,g=(d&m)<<8,v=(d+1&m)<<8,w=h*h*(3-2*h),b=p*p*(3-2*p);return(1-b)*(t[y+g]+w*(t[x+g]-t[y+g]))+b*(t[y+v]+w*(t[x+v]-t[y+v]))},i=new Uint8ClampedArray(e*e*4),o=new Float32Array(e*e);for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=c/e,l=s/e,u=n(f,l,8),d=n(f+.322,l+.139,16),h=n(f,l,128),p=f+.048*u+.012*d+.0019*h,m=l+.047*d+.009*u,y=n(p,m,8),x=n(p,m,32),g=n(p,m,64),v=n(f,l,256),w=Math.max(0,1-17*Math.abs(y+.21*x+.04*g-.61)),b=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*y+.24*x+.12*g+.07*v,T=w*.42+b*.12;o[a]=E-T*.49+.065*h+.031*v,i[4*a+2]=255*(.58+1.04*(E-.5)-T+.2*(h-.5)),i[4*a+3]=255*(.45*u+.25*d+.16*h+.14*v)}for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=e-1;i[a*4]=128+676*(o[s*e+(c+1&f)]-o[s*e+(c-1&f)]),i[a*4+1]=128+676*(o[(s+1&f)*e+c]-o[(s-1&f)*e+c])}return new Uint8Array(i.buffer)}function Go(e){let t=e.getParameter(e.TEXTURE_BINDING_2D),r=e.createTexture();if(!r)throw Error("Cannot allocate biome texture");try{return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,512,512,0,e.RGBA,e.UNSIGNED_BYTE,Lc(512)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.generateMipmap(e.TEXTURE_2D),r}catch(n){throw e.deleteTexture(r),n}finally{e.bindTexture(e.TEXTURE_2D,t)}}var Vo=`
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
`;var li={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},un=class{constructor(t="balanced"){this.select(t)}select(t){if(!Object.hasOwn(li,t))throw RangeError("Unknown graphics mode");this.mode=t,this.pixels=li[t].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(t,r=1/0){if(!Number.isFinite(t)||t<=0)return!1;let n=li[this.mode];if(this.frames++,this.seconds+=t,this.peak=Math.max(this.peak,t),t*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<n.hz&&(this.target=Math.min(n.hz,Math.round(i))),this.target>60&&i<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,i),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let o=Math.min(n.max,Math.max(1,r)),s=Math.min(n.min,o);return this.pixels=Math.min(this.pixels,o),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(s,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(o,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function dn(e,t=0){return e[t]*(e[t+5]*e[t+10]-e[t+9]*e[t+6])-e[t+4]*(e[t+1]*e[t+10]-e[t+9]*e[t+2])+e[t+8]*(e[t+1]*e[t+6]-e[t+5]*e[t+2])}function hi(e){if(!(e instanceof Float32Array)||!e.length||e.length%16||!e.every(Number.isFinite))throw TypeError("Skin inverseBindMatrices requires finite float32 MAT4s");for(let t=0;t<e.length;t+=16)if(e[t+3]||e[t+7]||e[t+11]||e[t+15]!==1||!dn(e,t))throw TypeError("Skin inverse bind matrix must be affine and invertible")}function Pc(e,t){let r=dn(e);for(let n=0;n<3;n++){let i=(n+1)%3*4,o=(n+2)%3*4;t[n]=(e[i+1]*e[o+2]-e[i+2]*e[o+1])/r,t[n+4]=(e[i+2]*e[o]-e[i]*e[o+2])/r,t[n+8]=(e[i]*e[o+1]-e[i+1]*e[o])/r,t[n+12]=-(t[n]*e[12]+t[n+4]*e[13]+t[n+8]*e[14])}}function ui(e,t,r,n,i){for(let o=0;o<16;o+=4){let s=t[r+o],a=t[r+o+1],c=t[r+o+2];for(let f=0;f<3;f++)n[i+o+f]=e[f]*s+e[f+4]*a+e[f+8]*c+(o===12?e[f+12]:0)}}function zc(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=(e[5]*e[10]-e[6]*e[9])*i+(e[9]*e[2]-e[10]*e[1])*o+(e[1]*e[6]-e[2]*e[5])*s,c=(e[6]*e[8]-e[4]*e[10])*i+(e[10]*e[0]-e[8]*e[2])*o+(e[2]*e[4]-e[0]*e[6])*s,f=(e[4]*e[9]-e[5]*e[8])*i+(e[8]*e[1]-e[9]*e[0])*o+(e[0]*e[5]-e[1]*e[4])*s,l=Math.hypot(a,c,f);if(l===0?(a=i,c=o,f=s,l=Math.hypot(i,o,s)||1):dn(e)<0&&(l=-l),!Number.isFinite(l))throw RangeError("Skin normal overflow");r[n]=a/l,r[n+1]=c/l,r[n+2]=f/l}function Bc(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=e[0]*i+e[4]*o+e[8]*s,c=e[1]*i+e[5]*o+e[9]*s,f=e[2]*i+e[6]*o+e[10]*s,l=Math.hypot(a,c,f);if(!Number.isFinite(l))throw RangeError("Skin tangent overflow");r[n]=l?a/l:i,r[n+1]=l?c/l:o,r[n+2]=l?f/l:s,r[n+3]=dn(e)<0?-t[n+3]:t[n+3]}function Dc(e,t,r,n){let i=new Float64Array(6*n);for(let o=0;o<i.length;o+=6)i.fill(1/0,o,o+3),i.fill(-1/0,o+3,o+6);for(let o=0;o<r.length;o++){if(!r[o])continue;let s=(o>>>2)*3,a=t[o]*6;for(let c=0;c<3;c++)i[a+c]=Math.min(i[a+c],e[s+c]),i[a+3+c]=Math.max(i[a+3+c],e[s+c])}return i}function Cc({boxes:e,palette:t,gpuBounds:r,used:n}){for(let i=0;i<3;i++){let o=1/0,s=-1/0;for(let a=0;a<n.length;a++){if(!n[a])continue;let c=a*16+i,f=t[c+12],l=f,u=Math.abs(f);for(let h=0;h<3;h++){let p=t[c+h*4],m=a*6+h,y=p*e[m],x=p*e[m+3];f+=Math.min(y,x),l+=Math.max(y,x),u+=Math.max(Math.abs(y),Math.abs(x))}let d=Math.max(1,u)*2**-18;if(!Number.isFinite(Math.fround(u+d)))return!1;o=Math.min(o,f-d),s=Math.max(s,l+d)}r[i]=(o+s)*.5,r[3+i]=Math.max(r[i]-o,s-r[i])}return!0}var hn=class{gpuRevision=0;cpuRevision=0;gpuReady=!1;gpuBounds=new Float32Array(6);inverse=new Float64Array(16);temp=new Float64Array(16);constructor(t,{joints:r,jointIndices:n,weights:i,inverseBindMatrices:o},s){this.source=t,this.vertices=t.positions.length/3;let a=this.vertices*4;if(!(n instanceof Uint8Array||n instanceof Uint16Array)||n.length!==a)throw TypeError("Skin jointIndices requires four unsigned bytes or shorts per vertex");if(!(i instanceof Float32Array)||i.length!==a)throw TypeError("Skin weights requires four float32 components per vertex");this.joints=[];for(let f=0;f<r.length;f++)this.joints.push(s(r[f]));if(new Set(this.joints).size!==r.length)throw TypeError("Duplicate skin joint");let c=r.length*16;if(o!==void 0){if(o?.length!==c)throw TypeError("Expected one inverse bind matrix per joint");hi(o),this.binds=new Float32Array(o)}this.indices=n instanceof Uint8Array?new Uint8Array(n):new Uint16Array(n),this.weights=new Float64Array(a),this.used=new Uint8Array(r.length);for(let f=0;f<a;f+=4){let l=0;for(let u=f;u<f+4;u++){let d=this.indices[u],h=i[u];if(d>=r.length)throw RangeError("Skin joint index out of range");if(!(h>=0&&h<=1))throw TypeError("Skin weights must be in [0,1]");h&&(this.used[d]=1),l+=h}if(!l)throw TypeError("Skin weights must have a positive sum per vertex");for(let u=f;u<f+4;u++)this.weights[u]=i[u]/l}this.palette=new Float64Array(c),this.next=new Float64Array(c),this.gpuPalette=new Float32Array(c),r.length<=4096&&(this.boxes=Dc(t.positions,this.indices,this.weights,r.length));for(let f=15;f<c;f+=16)this.next[f]=this.palette[f]=1;this.mesh={positions:new Float32Array(t.positions.length),indices:t.indices,revision:0},t.uvs&&(this.mesh.uvs=t.uvs),t.normals&&(this.mesh.normals=new Float32Array(t.normals.length)),t.tangents&&(this.mesh.tangents=new Float32Array(t.tangents.length))}update(t){let{inverse:r,temp:n,binds:i,next:o,palette:s,joints:a}=this;Pc(t,r);let c=!this.gpuRevision;for(let f=0;f<a.length;f++){if(!this.used[f])continue;let l=f*16;if(i?(ui(r,a[f].matrix,0,n,0),ui(n,i,l,o,l)):ui(r,a[f].matrix,0,o,l),!c){for(let u=l;u<l+16;u++)if(o[u]!==s[u]){c=!0;break}}}c&&(this.palette=o,this.next=s,this.gpuRevision++,this.gpuPalette.set(o),this.gpuReady=!!this.boxes&&this.gpuPalette.every(Number.isFinite)&&Cc(this))}deform(){let{mesh:t,source:r,temp:n,palette:i,weights:o,indices:s}=this;this.positions??=new Float32Array(r.positions.length),r.normals&&(this.normals??=new Float32Array(r.normals.length)),r.tangents&&(this.tangents??=new Float32Array(r.tangents.length));let{positions:a,normals:c,tangents:f}=this,l=r.positions,u=!t.revision;for(let d=0,h=0;d<l.length;d+=3,h+=4){n.fill(0);for(let p=h;p<h+4;p++){let m=o[p];if(!m)continue;let y=s[p]*16;for(let x=0;x<16;x++)n[x]+=m*i[y+x]}if(c&&zc(n,r.normals,c,d),f&&(Bc(n,r.tangents,f,h),!u))for(let p=h;p<h+4;p++)f[p]!==t.tangents[p]&&(u=!0);for(let p=0;p<3;p++){let m=Math.fround(n[p]*l[d]+n[p+4]*l[d+1]+n[p+8]*l[d+2]+n[p+12]);if(!Number.isFinite(m))throw RangeError("Skin position outside float32 range");a[d+p]=m,(m!==t.positions[d+p]||c&&c[d+p]!==t.normals[d+p])&&(u=!0)}}this.cpuRevision=this.gpuRevision,u&&(t.positions.set(a),c&&t.normals.set(c),f&&t.tangents.set(f),t.revision++)}};var Ct=Symbol("gpuPose"),di=Object.freeze({color:Object.freeze([.8,.8,.8])}),Oc=["parent","position","rotation","scale","visible","mesh","material"],Ut=1,xr=2,kr=4;function Ne(e,t){if(!e)throw new TypeError(t)}function Yt(e,t){Ne(e!==null&&typeof e=="object"&&!Array.isArray(e)&&!ArrayBuffer.isView(e),t+" must be an object")}function at(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function Gc(e){return e==="position"||e==="rotation"||e==="scale"}function pi(e,t){return(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t}function Vc(e,t,r){Ne((Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t,r+" must have "+t+" components");let n=Array.from(e);return Ne(n.every(at),r+" must contain finite float32 values"),n}function jc(e){Yt(e,"mesh");let{positions:t,indices:r,normals:n,tangents:i,uvs:o}=e;Ne(t instanceof Float32Array&&t.length>=9&&t.length%3===0,"mesh.positions must contain float32 xyz vertices");let s=t.length/3;Ne((r instanceof Uint16Array||r instanceof Uint32Array)&&r.length>0&&r.length%3===0,"mesh.indices must contain unsigned triangle indices");for(let a of r)Ne(a<s,"mesh.indices out of range");for(let[a,c,f]of[["positions",t,3],["normals",n,3],["uvs",o,2],["tangents",i,4]])c!==void 0&&Ne(c instanceof Float32Array&&c.length===f*s&&c.every(Number.isFinite),"mesh."+a+" has invalid size, type or values");if(i)for(let a=0;a<i.length;a+=4)Ne(Math.abs(Math.hypot(i[a],i[a+1],i[a+2])-1)<=.001&&Math.abs(i[a+3])===1,"mesh.tangents requires unit XYZ and handedness +1 or -1")}function Xc(e){Yt(e,"material");for(let t of["metallic","roughness","occlusionStrength","opacity","alphaCutoff"]){let r=e[t];Ne(r===void 0||Number.isFinite(r)&&r>=0&&r<=1,t+" must be between 0 and 1")}for(let t of["color","emissive"]){if(e[t]===void 0)continue;let r=Vc(e[t],3,t);Ne(r.every(n=>n>=0&&(t==="emissive"||n<=1)),t+" outside supported range")}e.alphaMode!==void 0&&Ne(["OPAQUE","MASK","BLEND"].includes(e.alphaMode),"Invalid alphaMode"),e.doubleSided!==void 0&&Ne(typeof e.doubleSided=="boolean","doubleSided must be boolean"),e.normalScale!==void 0&&Ne(at(e.normalScale),"normalScale must be finite float32");for(let t of["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"]){let r=e[t];if(r===void 0)continue;Yt(r,t);let n=r.naturalWidth??r.videoWidth??r.width,i=r.naturalHeight??r.videoHeight??r.height;Ne(Number.isSafeInteger(n)&&Number.isSafeInteger(i)&&n>0&&i>0,t+" needs decoded image dimensions")}}function jo(e,t,r,n,i=!1){let o,s,a,c,f,l,u,d,h,p;if(t!==void 0&&(!pi(t,3)||!at(o=t[0])||!at(s=t[1])||!at(a=t[2])))throw TypeError("Invalid position");if(r!==void 0){if(!pi(r,4)||!at(c=r[0])||!at(f=r[1])||!at(l=r[2])||!at(u=r[3]))throw TypeError("Invalid rotation");let m=i?Math.hypot(c,f,l,u):Math.sqrt(c*c+f*f+l*l+u*u);if(Math.abs(m-1)>.001)throw TypeError("rotation requires a unit XYZW quaternion");c/=m,f/=m,l/=m,u/=m}if(n!==void 0&&(!pi(n,3)||!at(d=n[0])||!at(h=n[1])||!at(p=n[2])||!Math.fround(d)||!Math.fround(h)||!Math.fround(p)))throw TypeError("Invalid scale");t!==void 0&&(e[0]=o,e[1]=s,e[2]=a),r!==void 0&&(e[3]=c,e[4]=f,e[5]=l,e[6]=u),n!==void 0&&(e[7]=d,e[8]=h,e[9]=p)}function Xo(e,t){let r=e.local,n=r[3],i=r[4],o=r[5],s=r[6],a=r[7],c=r[8],f=r[9],l=e.exposed||!e.matrix?new Float32Array(16):e.matrix,u=(1-2*(i*i+o*o))*a,d=2*(n*i+o*s)*a,h=2*(n*o-i*s)*a,p=2*(n*i-o*s)*c,m=(1-2*(n*n+o*o))*c,y=2*(i*o+n*s)*c,x=2*(n*o+i*s)*f,g=2*(i*o-n*s)*f,v=(1-2*(n*n+i*i))*f;if(t)for(let b=0;b<3;b++){let E=t[b],T=t[b+4],R=t[b+8];l[b]=E*u+T*d+R*h,l[b+4]=E*p+T*m+R*y,l[b+8]=E*x+T*g+R*v,l[b+12]=E*r[0]+T*r[1]+R*r[2]+t[b+12]}else l[0]=u,l[1]=d,l[2]=h,l[4]=p,l[5]=m,l[6]=y,l[8]=x,l[9]=g,l[10]=v,l[12]=r[0],l[13]=r[1],l[14]=r[2];l[15]=1;let w=l[0]*(l[5]*l[10]-l[6]*l[9])-l[4]*(l[1]*l[10]-l[2]*l[9])+l[8]*(l[1]*l[6]-l[2]*l[5]);if(!w||!Number.isFinite(w)||!Number.isFinite(l[12])||!Number.isFinite(l[13])||!Number.isFinite(l[14]))throw RangeError("Invalid float32 world transform for "+e.id);return l}var Qe=class{#e=new Map;#t=new Set;#r=new Set;#n=new Set;#o=0;#s=0;#a=[];#m=!1;#u=new WeakSet;#f=new WeakSet;#c=[];#h=0;#d=0;#l=0;get size(){return this.#e.size}get revision(){return this.#h}get stats(){return{visited:this.#d,recomputed:this.#l,renderable:this.#c.length}}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown scene node: "+String(t));return r}#p(t,r){let n,i,o;Yt(t,"node");let s={};for(let a of Object.keys(t)){Ne(Oc.includes(a),"Unknown node field: "+a);let c=t[a];switch(a){case"parent":s.parent=c===null?null:this.#i(c);break;case"position":Ne(c!==void 0,"Invalid position"),n=c;break;case"rotation":Ne(c!==void 0,"Invalid rotation"),i=c;break;case"scale":Ne(c!==void 0,"Invalid scale"),o=c;break;case"visible":Ne(typeof c=="boolean","visible must be boolean"),s.visible=c;break;case"mesh":c!==null&&!this.#u.has(c)&&(jc(c),this.#u.add(c)),s.mesh=c;break;case"material":c!==null&&!this.#f.has(c)&&(Xc(c),this.#f.add(c)),s.material=c===null?di:c;break}}return(!r||n!==void 0||i!==void 0||o!==void 0)&&(s.local=r?r.slice():[0,0,0,0,0,0,1,1,1,1],jo(s.local,n,i,o,!0)),s}add(t){Yt(t,"node");let{id:r,...n}=t;Ne(typeof r=="string"&&r.trim().length>0,"Node id must be a nonempty string"),Ne(!this.#e.has(r),"Duplicate node id: "+r);let i={parent:null,local:null,matrix:null,flags:Ut|xr|kr,slot:-1,removed:!1,children:null,mesh:null,exposed:!1,dependents:null,shown:!1,index:-1,skin:null,id:r,visible:!0,material:di};return Object.assign(i,this.#p(n)),this.#e.set(r,i),i.parent&&(i.parent.children??=new Set).add(i),this.#g(i),this.#h++,this}#g(t){t.flags&(kr|xr)&&(this.#m=!0),t.slot===-1&&(t.slot=this.#a.length,this.#a.push(t))}bindTransform(t){let r=this.#i(t);return(n,i,o)=>{if(r.removed)throw RangeError("Removed scene node: "+t);this.#y(r,n,i,o)}}#y(t,r,n,i){jo(t.local,r,n,i),!t.children&&t.slot===-1?(t.flags=Ut,t.slot=this.#a.length,this.#a.push(t)):this.#v(t,Ut),this.#h++}set(t,r){let n=this.#i(t);Yt(r,"node");let i=0;for(let a in r)if(Object.hasOwn(r,a)){if(!Gc(a)||r[a]===void 0){i=0;break}i|=a==="position"?1:a==="rotation"?2:4}if(i)return this.#y(n,i&1?r.position:void 0,i&2?r.rotation:void 0,i&4?r.scale:void 0),this;let o=this.#p(r,n.local),s=0;if("parent"in o&&o.parent!==n.parent){for(let a=o.parent;a;a=a.parent)Ne(a!==n,"Scene parent cycle");n.parent?.children.delete(n),o.parent&&(o.parent.children??=new Set).add(n),s|=Ut|xr}return"mesh"in o&&n.mesh!==o.mesh&&this.#b(n),Object.assign(n,o),o.local&&(s|=Ut),"visible"in o&&(s|=xr),("mesh"in o||"material"in o)&&(n.flags|=kr,this.#g(n)),this.#v(n,s),this.#h++,this}#v(t,r){if(!r||(t.flags&r)===r)return;if(!t.children?.size){t.flags|=r,this.#g(t);return}let n=[t];for(;n.length;){let i=n.pop();if((i.flags&r)!==r&&(i.flags|=r,this.#g(i),i.children))for(let o of i.children)n.push(o)}}#x(t){if(t.index===-1)return;let r=this.#c.pop();t.index<this.#c.length&&(this.#c[t.index]=r,this.#e.get(r.id).index=t.index),t.index=-1}attachSkin(t,r){let n=this.#i(t);Ne(n.mesh,"Skin requires a mesh"),Yt(r,"skin"),Ne(Array.isArray(r.joints)&&r.joints.length>0,"Skin requires joints");let i=this.#o-(n.skin?.vertices??0)+n.mesh.positions.length/3,o=this.#s-(n.skin?.joints.length??0)+r.joints.length;if(i>1e6||o>65536)throw RangeError("Scene skin vertex or joint limit exceeded");let s=new hn(n.mesh,r,a=>this.#i(a));this.#b(n),n.mesh.revision!==void 0&&(s.boxes=null,this.#r.add(n)),n.skin=s,this.#o=i,this.#s=o;for(let a of s.joints)(a.dependents??=new Set).add(n);return n.flags|=kr,this.#g(n),this.#h++,this}#b(t){if(t.skin){this.#o-=t.skin.vertices,this.#s-=t.skin.joints.length;for(let r of t.skin.joints)r.dependents.delete(t);this.#r.delete(t),this.#t.delete(t),this.#n.delete(t),t.skin=null,t.flags|=kr,this.#g(t)}}detachSkin(t){let r=this.#i(t);return r.skin&&(this.#b(r),this.#h++),this}remove(t){let r=this.#i(t);r.parent?.children.delete(r);let n=[r];for(;n.length;){let i=n.pop();if(i.children)for(let o of i.children)n.push(o);if(this.#b(i),i.dependents)for(let o of i.dependents)this.#b(o);if(this.#x(i),this.#e.delete(i.id),i.removed=!0,i.slot!==-1){let o=this.#a.pop();o!==i&&(o.slot=i.slot,this.#a[o.slot]=o),i.slot=-1}i.children=null,i.parent=null,i.mesh=null,i.material=di}return this.#h++,this}has(t){return this.#e.has(t)}get(t){let r=this.#i(t);return{id:r.id,parent:r.parent?.id??null,position:r.local.slice(0,3),rotation:r.local.slice(3,7),scale:r.local.slice(7,10),visible:r.visible,mesh:r.mesh,material:r.material}}worldMatrix(t){let r=this.#i(t);return r.flags&Ut&&this[Ct](),r.matrix.slice()}update(){let t=this[Ct]();for(let r of this.#n)r.shown&&r.skin.deform(),this.#n.delete(r);return t}[Ct](){if(this.#d=this.#l=0,this.#r.size)for(let n of this.#r)n.shown&&n.mesh.revision!==n.skin.sourceRevision&&this.#t.add(n);if(!this.#a.length&&!this.#t.size)return this.#c;let t=[],r=this.#a;try{let n=!this.#m&&r.length>this.#e.size/2?this.#e.values():r;for(let i of n){let o=i;if(o.flags===Ut&&!o.parent?.flags&&!o.mesh&&!o.dependents){o.matrix=Xo(o,o.parent?.matrix),o.exposed=!1,o.flags=0,o.slot=-1,this.#d++,this.#l++;continue}if(o.flags){for(;o.parent?.flags;)t.push(o),o=o.parent;do{if(this.#d++,o.flags&Ut){if(o.matrix=Xo(o,o.parent?.matrix),o.exposed=!1,o.dependents)for(let s of o.dependents)this.#t.add(s);this.#l++}if(o.flags&xr&&(o.shown=o.visible&&(!o.parent||o.parent.shown)),o.shown&&o.mesh?(o.exposed=!0,o.skin&&(o.flags&(Ut|xr)||o.skin.gpuRevision===0)&&this.#t.add(o),o.index===-1&&(o.index=this.#c.length),this.#c[o.index]={id:o.id,matrix:o.matrix,mesh:o.skin?.mesh??o.mesh,material:o.material},o.skin&&o.mesh.revision===void 0&&Object.defineProperty(this.#c[o.index],"skin",{value:o.skin})):this.#x(o),o.flags=0,!t.length)break;o=t.pop()}while(o)}i.slot=-1}r.length=0,this.#m=!1;for(let i of this.#t){if(i.shown){let o=i.skin;o.update(i.matrix),(o.cpuRevision!==o.gpuRevision||o.sourceRevision!==o.source.revision)&&(o.gpuReady?this.#n.add(i):(o.deform(),o.sourceRevision=o.source.revision,this.#n.delete(i)))}this.#t.delete(i)}}catch(n){for(let i=0;i<r.length;i++)r[i].slot=i;throw n}return this.#c}};function qo(e,t){if(!at(e)||e<2**-126)throw RangeError(t+" must be a positive finite float32 dimension")}function pn(e=1,t=1,r=1){let n=[e,t,r];n.forEach((c,f)=>qo(c,["width","height","depth"][f]));let i=[],o=[],s=[],a=[];for(let c=0;c<3;c++)for(let f of[-1,1]){let l=(c+1)%3,u=(c+2)%3,d=i.length/3;for(let[h,p]of[[0,0],[1,0],[1,1],[0,1]]){let m=[0,0,0],y=[0,0,0];m[c]=f,y[c]=n[c]*f/2,y[l]=n[l]*(h-.5)*f,y[u]=n[u]*(p-.5),i.push(...y),o.push(...m),s.push(h,p)}a.push(d,d+1,d+2,d,d+2,d+3)}return{positions:new Float32Array(i),normals:new Float32Array(o),uvs:new Float32Array(s),indices:new Uint16Array(a)}}function mn(e=1,t=32){if(qo(e,"radius"),!Number.isInteger(t)||t<3||t>1024)throw RangeError("segments must be an integer between 3 and 1024");let r=Math.ceil(t/2),n=t+1,i=(r+1)*n,o=new Float32Array(i*3),s=new Float32Array(i*3),a=new Float32Array(i*2),c=i<=65536?Uint16Array:Uint32Array,f=new c(t*(r-1)*6),l=new Float64Array(n),u=new Float64Array(n);for(let h=0;h<=t;h++){let p=h===t?0:h/t*2*Math.PI;l[h]=Math.cos(p),u[h]=Math.sin(p)}let d=0;for(let h=0;h<=r;h++){let p=h/r,m=h===r?0:Math.sin(Math.PI*p),y=Math.cos(Math.PI*p);for(let x=0;x<=t;x++){let g=h*n+x,v=g+n,w=m*l[x],b=m*u[x];s[g*3]=w,s[g*3+1]=y,s[g*3+2]=b,o[g*3]=w*e,o[g*3+1]=y*e,o[g*3+2]=b*e,a[g*2]=x/t,a[g*2+1]=p,!(x===t||h===r)&&(h!==0&&(f[d++]=g,f[d++]=g+1,f[d++]=v),h!==r-1&&(f[d++]=g+1,f[d++]=v+1,f[d++]=v))}}return{positions:o,normals:s,uvs:a,indices:f}}function vr(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid reflection "+n);return e}function gn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected reflection options");let{height:t=0,scale:r=.5,strength:n=.65,roughness:i=.18,distortion:o=.018,tolerance:s=.06,maxBytes:a=64*1024*1024}=e;if(!Number.isSafeInteger(a)||a<=0)throw RangeError("Invalid reflection maxBytes");return Object.freeze({height:vr(t,-1e6,1e6,"height"),scale:vr(r,.125,1,"scale"),strength:vr(n,0,1,"strength"),roughness:vr(i,0,1,"roughness"),distortion:vr(o,0,.5,"distortion"),tolerance:vr(s,1e-4,10,"tolerance"),maxBytes:a})}function yn(e,t,r){if(![t,r].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Invalid reflection dimensions");t=Math.ceil(t*e.scale),r=Math.ceil(r*e.scale);let n=t*r*12;if(!Number.isSafeInteger(n)||n>e.maxBytes)throw RangeError("Reflection target exceeds maxBytes");return{width:t,height:r,bytes:n}}function xn(e,t,r){let n=new Float32Array(e);for(let i=0;i<4;i++)n[12+i]+=2*r*e[4+i],n[4+i]=-e[4+i];return{m:n,eye:new Float32Array([t[0],2*r-t[1],t[2]])}}var Ho=`
uniform highp sampler2D mirrorMap;
uniform mat4 mirrorVP;
uniform vec4 mirrorSettings;
uniform vec2 mirrorDetails;
uniform bool mirrorPass;
vec3 agMirror(vec3 original, vec3 p, vec3 n, vec3 v, float roughness) {
 float gap=abs(p.y-mirrorSettings.x);
 if(mirrorPass || gap>=mirrorDetails.x || n.y<.66 || v.y<=0.) return original;
 vec4 q=mirrorVP*vec4(p.x,mirrorSettings.x,p.z,1.);
 if(q.w<=.0001)return original;
 vec2 at=q.xy/q.w*.5+.5+n.xz*mirrorSettings.w;
 vec2 border=min(at,1.-at);
 float fade=smoothstep(0.,.036,min(border.x,border.y));
 float a=clamp(roughness,0.,1.);
 float blur=mirrorSettings.z*(.5+2.*a);
 vec2 px=vec2(.72,1.)*blur*.006;
 vec3 c=textureLod(mirrorMap,at,0.).rgb*4.;
 for(int i=0;i<4;i++){
   vec2 signXY=vec2(i<2?-1.:1.,(i%2)==0?-1.:1.);
   c+=textureLod(mirrorMap,at+px*signXY,0.).rgb;
   c+=textureLod(mirrorMap,at+px*vec2(signXY.x*2.,signXY.y*.45),0.).rgb*.5;
   c+=textureLod(mirrorMap,at+px*vec2(signXY.x*.45,signXY.y*2.),0.).rgb*.5;
 }
 float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float f=fade*smoothstep(.66,.93,n.y)*(1.-smoothstep(.6,1.,gap/mirrorDetails.x));
 float weight=mirrorSettings.y*f*mix(.32,1.,grazing)*(1.-.8*a*a);
 return mix(original,c/12.,weight);
}
`,Wo=`
fn agMirror(original:vec3f,p:vec3f,n:vec3f,v:vec3f,roughness:f32)->vec3f {
 let gap=abs(p.y-mirror.settings.x);
 if(gap>=mirror.details.x || n.y<.66 || v.y<=0.){return original;}
 let q=mirror.vp*vec4f(p.x,mirror.settings.x,p.z,1.);
 if(q.w<=.0001){return original;}
 let at=q.xy/q.w*vec2f(.5,-.5)+.5+n.xz*vec2f(1.,-1.)*mirror.settings.w;
 let border=min(at,1.-at);
 let fade=smoothstep(0.,.036,min(border.x,border.y));
 let a=clamp(roughness,0.,1.);
 let blur=mirror.settings.z*(.5+2.*a);
 let px=vec2f(.72,1.)*blur*.006;
 var c=textureSampleLevel(mirrorMap,mirrorSampler,at,0.).rgb*4.;
 for(var i=0;i<4;i++){
   let signXY=vec2f(select(1.,-1.,i<2),select(1.,-1.,(i%2)==0));
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*signXY,0.).rgb;
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*vec2f(signXY.x*2.,signXY.y*.45),0.).rgb*.5;
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*vec2f(signXY.x*.45,signXY.y*2.),0.).rgb*.5;
 }
 let grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
 let f=fade*smoothstep(.66,.93,n.y)*(1.-smoothstep(.6,1.,gap/mirror.details.x));
 let weight=mirror.settings.y*f*mix(.32,1.,grazing)*(1.-.8*a*a);
 return mix(original,c/12.,weight);
}
`;var qc=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(2.*uv-1.,0.,1.);
}`,vn=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform highp sampler2D source;
`,Ot=[[1,-3],[-1,3],[5,1],[-5,-1],[-3,-5],[3,5],[7,-7],[-7,7]],Hc=vn+`
uniform highp sampler2D motionMap,history;
uniform float historyWeight;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  ivec2 size=textureSize(source,0);
  vec4 v=texelFetch(motionMap,p,0);
  vec3 current=texelFetch(source,p,0).rgb;
  pixel=vec4(current,v.w);
  vec2 prev=uv-v.xy;
  // Negative depth marks blended or newly visible surfaces.
  if(historyWeight==0. || v.z<0. || any(lessThan(prev,vec2(0.))) ||
      any(greaterThanEqual(prev,vec2(1.))))return;
  vec4 old=texture(history,prev);
  float depth=texelFetch(history,ivec2(prev*vec2(size)),0).w;
  float speed=length(v.xy*vec2(size));
  float mismatch=abs(depth-v.z)/max(.0001,max(depth,v.z));
  // At rest, subpixel silhouettes alternate between the background and
  // foreground. Keep that coverage but reject mismatched moving surfaces.
  if(speed>.1 && mismatch>.025)return;
  vec3 lo=current,hi=current;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec3 c=texelFetch(source,clamp(p+ivec2(i,j),ivec2(0),size-1),0).rgb;
    lo=min(lo,c); hi=max(hi,c);
  }
  vec3 prior=clamp(old.rgb,lo,hi);
  float weight=historyWeight*clamp(1.-speed*.055, .15, 1.);
  pixel.rgb=mix(current,prior,weight);
}`,Wc=vn+`
uniform float threshold;
vec3 sampleLight(vec2 at){
  vec3 c=texture(source,at).rgb;
  float brightness=max(c.r,max(c.g,c.b));
  // Apply a soft threshold before filtering so isolated bright texels survive.
  float knee=max(.0001,threshold*.5);
  float soft=clamp(brightness-threshold+knee,0.,2.*knee);
  float contribution=max(brightness-threshold,soft*soft/(4.*knee));
  return c*(threshold>0.?contribution/max(.0001,brightness):1.);
}
void main(){
  vec2 d=.5/vec2(textureSize(source,0));
  vec3 c=sampleLight(uv+d)+sampleLight(uv-d);
  d.y=-d.y;
  c+=sampleLight(uv+d)+sampleLight(uv-d);
  pixel=vec4(min(c*.25,vec3(8192.)),1.);
}`,Yc=vn+`
void main(){
  vec2 d=1./vec2(textureSize(source,0));
  vec3 c=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float w=float((2-abs(i))*(2-abs(j)));
    c+=texture(source,uv+vec2(i,j)*d).rgb*w;
  }
  pixel=vec4(c/16.,0.);
}`;function $c({occlusion:e,sharpen:t,contrast:r,saturation:n,vignette:i}){return vn+`
uniform highp sampler2D glow;
uniform float exposure,strength;
const float occlusion=${e.toExponential()}, sharpen=${t.toExponential()};
const float contrast=${r.toExponential()}, saturation=${n.toExponential()}, vignette=${i.toExponential()};
float cavity(ivec2 p,ivec2 d,ivec2 size,float z){
  if(any(lessThan(p,abs(d))) || any(greaterThanEqual(p+abs(d),size))) return 0.;
  vec2 pairZ=vec2(texelFetch(source,p+d,0).w,texelFetch(source,p-d,0).w);
  if(min(pairZ.x,pairZ.y)<=0.) return 0.;
  vec2 delta=z/pairZ-1.;
  float jump=max(abs(delta.x),abs(delta.y));
  return smoothstep(.002,.026,delta.x+delta.y)*(1.-smoothstep(.04,.14,jump));
}
void main(){
  vec3 c=texture(source,uv).rgb;
  ivec2 p=ivec2(gl_FragCoord.xy),size=textureSize(source,0);
  if(sharpen>0.){
    vec3 a=texelFetch(source,max(p-ivec2(1,0),ivec2(0)),0).rgb;
    vec3 b=texelFetch(source,min(p+ivec2(1,0),size-1),0).rgb;
    vec3 l=texelFetch(source,max(p-ivec2(0,1),ivec2(0)),0).rgb;
    vec3 r=texelFetch(source,min(p+ivec2(0,1),size-1),0).rgb;
    vec3 lo=min(c,min(min(a,b),min(l,r))),hi=max(c,max(max(a,b),max(l,r)));
    c=clamp(c+sharpen*(c-.25*(a+b+l+r)),lo,hi);
  }
  if(occlusion>0.){
    float z=texelFetch(source,p,0).w;
    if(z>0.){
      int radius=max(1,int(floor(float(size.y)/240.+.5)));
      float shade=0.;
      for(int i=0;i<2;i++){
        int d=radius*(1+2*i);
        shade+=cavity(p,ivec2(d,0),size,z)+cavity(p,ivec2(0,d),size,z)
              +cavity(p,ivec2(d,d),size,z)+cavity(p,ivec2(d,-d),size,z);
      }
      c*=1.-.045*occlusion*shade*(1.-smoothstep(.65,2.,max(c.r,max(c.g,c.b))));
    }
  }
  c+=strength*texture(glow,uv).rgb;
  c=clamp(c*exposure,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  if(contrast!=1.) c+=2.*(contrast-1.)*c*(1.-c)*(c-.5);
  if(saturation!=1.) c=clamp(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,saturation),0.,1.);
  if(vignette>0.){
    vec2 q=uv*2.-1.;
    c*=1.-.65*vignette*smoothstep(.15,2.,dot(q,q));
  }
  pixel=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`}function bn(e){if(e===!1||e===void 0)return null;if(e===!0&&(e={}),!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid HDR settings");let{taa:t=!1,exposure:r=1,occlusion:n=0,sharpen:i=0,contrast:o=1,saturation:s=1,vignette:a=0,bloom:c=0,threshold:f=1,levels:l=5,maxBytes:u=192*1024**2}=e;if(typeof t!="boolean"||![r,c,f].every(Number.isFinite)||r<=0||r>128||c<0||c>4||f<0||f>8192||!Number.isInteger(l)||l<1||l>6||!Number.isSafeInteger(u)||u<=0)throw RangeError("Invalid HDR taa, exposure, bloom, threshold, levels or maxBytes");for(let[d,h,p,m]of[["occlusion",n,0,2],["sharpen",i,0,1],["contrast",o,.5,2],["saturation",s,0,2],["vignette",a,0,1]])if(!Number.isFinite(h)||h<p||h>m)throw RangeError(`Invalid HDR ${d}, expected [${p}, ${m}]`);if(n&&!t)throw RangeError("HDR occlusion requires taa: true");return{exposure:r,bloom:c,threshold:f,levels:l,maxBytes:u,taa:t,occlusion:n,sharpen:i,contrast:o,saturation:s,vignette:a}}function Yo(e,t,r,n,i){if(!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))throw Error("HDR requires renderable RGBA16F textures");let{exposure:o,bloom:s,threshold:a,levels:c,maxBytes:f,taa:l}=t,u=L=>i(e,r,L,qc),d=l&&u(Hc),h=s&&u(Wc),p=s&&u(Yc),m=u($c(t)),y=r.make("VertexArray"),x=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),g=n(e),v=[],w=0,b,E=[],T,R,S,A,I=0,M=0;function F(){R=null,I=M=0}function N(L,z,O){if(w+=L*z*(O?12:8),w>f||Math.max(L,z)>x)throw RangeError("HDR target exceeds size or maxBytes");let B=g.make("Texture"),j=g.make("Framebuffer");e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,B),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,L,z);for(let $ of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,$,e.LINEAR);for(let $ of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,$,e.CLAMP_TO_EDGE);if(e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,j),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,B,0),O){let $=g.make("Renderbuffer");e.bindRenderbuffer(e.RENDERBUFFER,$),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,L,z),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,$),e.bindRenderbuffer(e.RENDERBUFFER,null)}if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete HDR framebuffer");return{texture:B,fbo:j,width:L,height:z}}function _(L,z,O,B){if(b?.width!==L||b.height!==z){if(g.free(),v.length=w=0,b=N(L,z,!0),F(),l&&(E[0]=N(L,z,!1),E[1]=N(L,z,!1),T=N(L,z,!1),e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,T.texture,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete temporal framebuffer");if(s)for(let q=0;q<c&&(L=Math.ceil(L/2),z=Math.ceil(z/2),v.push(N(L,z,!1)),!(L===1&&z===1));q++);}if(e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),!l)return O;(B||R&&R[3]*O[3]+R[7]*O[7]+R[11]*O[11]<.8)&&F(),S=O;let j=Ot[I%Ot.length];A=[j[0]/(16*b.width),j[1]/(16*b.height)];let $=O.slice();for(let q=0;q<16;q+=4)$[q]+=2*A[0]*O[q+3],$[q+1]+=2*A[1]*O[q+3];return $}let k=new Float32Array(4);function U(L){l&&(e.clearBufferfv(e.COLOR,1,k),e.uniformMatrix4fv(L.priorCamera,!1,R??S),e.uniform2f(L.pixelSize,1/b.width,1/b.height),e.uniform2fv(L.jitterOffset,A))}function P(L){e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.bindVertexArray(y);let z=b;function O(B,j,$){e.useProgram(B.id),e.bindFramebuffer(e.FRAMEBUFFER,$?.fbo??null),e.viewport(0,0,$?.width??b.width,$?.height??b.height),e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,j.texture),e.uniform1i(B.u.source,8),B===h&&e.uniform1f(B.u.threshold,j===z?a:0),B===d&&(e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,E[M].texture),e.uniform1i(B.u.history,9),e.activeTexture(e.TEXTURE0+10),e.bindTexture(e.TEXTURE_2D,T.texture),e.uniform1i(B.u.motionMap,10),e.uniform1f(B.u.historyWeight,Math.min(.875,I/(I+1)))),B===m&&(e.uniform1f(B.u.exposure,o),e.uniform1f(B.u.strength,v.length?s/v.length:0),e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,(v[0]??z).texture),e.uniform1i(B.u.glow,9)),e.drawArrays(e.TRIANGLES,0,3),L.postDrawCalls++,L.drawCalls++,L.triangles++}l&&(z=E[1-M],O(d,b,z),M=1-M,R=S,L.temporalSamples=Math.min(++I,Ot.length));for(let B=0;B<v.length;B++)O(h,v[B-1]??z,v[B]);if(v.length>1){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ONE);for(let B=v.length-1;B>0;B--)O(p,v[B],v[B-1]);e.disable(e.BLEND)}O(m,z),L.hdrBytes=w}return{begin:_,prepare:U,end:P,reset:F,dispose:()=>g.free()}}var Kc=[0,0,0],Jc=[0,0,-1],Zc=[1,1,1],$o=`
uniform int agLightCount;
uniform vec4 agLightData[48];
vec3 agLights(vec3 P,vec3 n,vec3 v,vec3 color,float metallic,float roughness){
  vec3 sum=vec3(0.);
  for(int i=0;i<agLightCount;i++){
    vec4 source=agLightData[i*3];
    vec4 axis=agLightData[i*3+1];
    vec4 energy=agLightData[i*3+2];
    vec3 L=-axis.xyz;
    float attenuation=1.;
    if(source.w>=0.){
      vec3 delta=source.xyz-P;
      float d2=dot(delta,delta);
      if(d2<=0.) continue;
      float d=sqrt(d2);
      L=delta/d;
      if(source.w>0.){
        if(d>=source.w) continue;
        float q=d/source.w;
        attenuation=1.-q*q*q*q;
      }
      attenuation/=max(d2,.0001);
      if(energy.w>0.){
        vec3 chord=axis.xyz+L;
        attenuation*=1.-smoothstep(axis.w,energy.w,dot(chord,chord));
      }
    }
    if(attenuation>0. && dot(n,L)>0.)
      sum+=agDirect(color,metallic,roughness,n,v,L)*energy.rgb*attenuation;
  }
  return sum;
}`;function _t(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function mi(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!_t(e[0])||!_t(e[1])||!_t(e[2]))throw RangeError("Invalid light "+t)}function wn(e){return Math.fround(4*Math.sin(e*.5)**2)}function Qc(e,t,r,n){if(!r||typeof r!="object")throw TypeError("Invalid light");let{type:i,node:o,position:s=Kc,direction:a=Jc,color:c=Zc,intensity:f=1,range:l,innerConeAngle:u=0,outerConeAngle:d=Math.PI/4}=r;if(i!=="point"&&i!=="spot"&&i!=="directional")throw RangeError("Invalid light type");if(o!==void 0&&(typeof o!="string"||!o.length))throw TypeError("Invalid light node");if(mi(s,"position"),mi(a,"direction"),mi(c,"color"),!_t(f)||f<0)throw RangeError("Invalid light intensity");if(l!==void 0&&(i==="directional"||!_t(l)||Math.fround(l)<=0))throw RangeError("Invalid light range");if(i!=="spot"&&(r.innerConeAngle!==void 0||r.outerConeAngle!==void 0))throw RangeError("Cone angles require a spot light");if(i==="spot"&&(!_t(u)||!_t(d)||u<0||d>Math.PI/2||u>=d||wn(u)>=wn(d)))throw RangeError("Invalid spot light cone angles");let h=o!==void 0&&n?n.worldMatrix(o):null;for(let m=0;m<3;m++){let y=h?h[m]*s[0]+h[m+4]*s[1]+h[m+8]*s[2]+h[m+12]:s[m],x=h?h[m]*a[0]+h[m+4]*a[1]+h[m+8]*a[2]:a[m];if(!_t(y))throw RangeError("Invalid world light position");if(c[m]<0||!_t(c[m]*f))throw RangeError("Invalid light color");e[t+m]=y,e[t+4+m]=x,e[t+8+m]=c[m]*f}let p=Math.hypot(e[t+4],e[t+5],e[t+6]);if(!Number.isFinite(p)||!p)throw RangeError("Invalid light direction");for(let m=4;m<7;m++)e[t+m]/=p;e[t+3]=i==="directional"?-1:l??0,e[t+7]=i==="spot"?wn(u):0,e[t+11]=i==="spot"?wn(d):0}function Lr(e=[]){if(!Array.isArray(e))throw TypeError("Expected lights array");let t=new Float32Array(192),r;function n(i){if(e.length>16)throw RangeError("Expected at most 16 lights");for(let o=0;o<e.length;o++)Qc(t,o*12,e[o],i);return r?.length!==e.length*12&&(r=t.subarray(0,e.length*12)),r}return n(),n}function En(e=[]){let t=Lr(e),r,n,i;return(o,s,a)=>{let c=t(a);r!==s&&(n=o.getUniformLocation(s,"agLightCount"),i=o.getUniformLocation(s,"agLightData[0]"),r=s),o.uniform1i(n,e.length),e.length&&o.uniform4fv(i,c,0,e.length*12)}}var kt=Math.PI,gi=2*kt;function Qo(e,t){if(!Number.isInteger(e)||e<8||e>256||e&e-1)throw RangeError("Environment size must be a power of two from 8 to 256");if(!Number.isInteger(t)||t<2||t>16)throw RangeError("Expected 2 to 16 environment levels");return 6*e*e*(t+1)}function es(e,t,r){if(!Number.isSafeInteger(e)||e<1||!Number.isSafeInteger(t)||t<1||!(r instanceof Float32Array)||r.length!==e*t*3)throw RangeError("Expected environment dimensions and packed Float32 RGB");for(let n=0;n<r.length;n++)if(!(r[n]>=0&&r[n]<=65504))throw RangeError("Environment channels must be in [0,65504]")}function Ko(e,t,r){let n=r?i=>-Math.cos(kt*i/e):i=>i;return Array.from({length:t},(i,o)=>{let s=o*e/t,a=(o+1)*e/t;if(e<t){let f=(s+a-1)/2,l=Math.floor(f),u=d=>r?Math.max(0,Math.min(e-1,d)):(d+e)%e;return[[u(l),1-(f-l)],[u(l+1),f-l]]}let c=[];for(let f=Math.floor(s);f<a;f++)c.push([f,(n(Math.min(f+1,a))-n(Math.max(f,s)))/(n(a)-n(s))]);return c})}function Jo(e,t,r,n){let i=Ko(e,n*2,!1),o=Ko(t,n,!0),s=new Float32Array(6*n*n);for(let a=0;a<n;a++)for(let c=0;c<2*n;c++){let f=0,l=0,u=0;for(let[d,h]of o[a])for(let[p,m]of i[c]){let y=3*(d*e+p),x=m*h;f+=x*r[y],l+=x*r[y+1],u+=x*r[y+2]}s.set([f,l,u],3*(a*n*2+c))}return s}function Zo(e,t,r,n,i,o){let s=n*r-.5,a=Math.max(0,Math.min(r/2-1,i*r/2-.5)),c=Math.floor(s),f=Math.floor(a),l=s-c,u=a-f,d=3*(f*r+(c+r)%r),h=3*(f*r+(c+1)%r),p=f+1<r/2?3*r:0;for(let m=0;m<3;m++){let y=t[d+m]*(1-l)+t[h+m]*l,x=t[d+m+p]*(1-l)+t[h+m+p]*l;e[m]+=o*(y*(1-u)+x*u)}}function ts(e){return Array.from({length:e},(t,r)=>{let n=0;for(let i=r,o=.5;i;i>>=1,o*=.5)n+=(i&1)*o;return[(r+.5)/e,Math.cos(n*gi),Math.sin(n*gi)]})}function ef(e,t,r){let n=[],i=t**4,o=0;for(let[s,a,c]of e){let f=i===1?Math.sqrt(1-s):2*(1-s)/(1+(i-1)*s)-1;if(f<=0)continue;let l=Math.sqrt(1-f*f),u=i===1?f/kt:i/(4*kt*(1+(i-1)*(f+1)/2)**2),d=i===1?1:f,h=r*r/(kt*kt*e.length*u);n.push([a*l,c*l,f,d,h]),o+=d}for(let s of n)s[3]/=o;return n}function tf(e,t,r,n){let i=[0,0,0];for(let o=0;o<t;o++){let s=kt*(o+.5)/t,a=Math.cos(s),c=Math.sin(s);for(let f=0;f<2*t;f++){let l=kt*((f+.5)/t-1),u=Math.cos(l),d=Math.sin(l);i.fill(0);for(let[h,p,m,y,x]of n){let g=c*m-a*p,v=a*m+c*p,w=.5+Math.atan2(g*d+h*u,g*u-h*d)/gi,b=Math.acos(Math.min(1,Math.max(-1,v)))/kt,E=Math.min(r.length-1,Math.max(0,.5*Math.log2(x/Math.max(1/t,Math.sqrt(Math.max(0,1-v*v)))))),T=Math.floor(E),R=E-T;Zo(i,r[T],2*t>>T,w,b,y*(1-R)),R&&Zo(i,r[T+1],t>>T,w,b,y*R)}e.set(i,3*(2*t*o+f))}}}function rf(e,t){let r=ts(256);for(let n=0;n<t;n++){let i=Math.max(.065,n/(t-1))**2;for(let o=0;o<2*t;o++){let s=Math.max(1e-4,o/(2*t-1)),a=Math.sqrt(1-s*s),c=Math.sqrt(i*i*a*a+s*s),f=i*a/c,l=s/c,u=0,d=0;for(let[h,p,m]of r){let y=1-h*(1+l),x=Math.sqrt(1-y*y),g=i*(f+p*x),v=i*m*x,w=l+y,b=1/Math.sqrt(g*g+v*v+w*w),E=Math.min(1,(a*g+s*w)*b),T=2*E*w*b-s;if(T<=0)continue;let R=T*(s+c)/(T*c+s*Math.sqrt(T*T*(1-i*i)+i*i)),S=(1-E)**5;u+=R*(1-S),d+=R*S}e.set([u/r.length,d/r.length,0],3*(n*t*2+o))}}}function rs({width:e,height:t,data:r},{size:n=32,levels:i=6,samples:o=128}={}){let s=Qo(n,i);if(!Number.isInteger(o)||o<16||o>2048)throw RangeError("Expected 16 to 2048 environment samples");es(e,t,r);let a=new Float32Array(s),c=n*n*6,f=[Jo(e,t,r,n)];for(let u=n;u>1;u/=2)f.push(Jo(2*u,u,f.at(-1),u/2));a.set(f[0]);let l=ts(o);for(let u=1;u<i;u++)tf(a.subarray(u*c),n,f,ef(l,u/(i-1),n));return rf(a.subarray(i*c),n),{size:n,levels:i,data:a}}var ns=`
uniform highp sampler2DArray agProbe;
vec2 agLatLong(vec3 d){
  float phi=abs(d.x)<1e-7?sign(d.z)*1.57079632679:atan(d.z,d.x);
  return vec2(.5+phi*.15915494309,acos(clamp(d.y,-1.,1.))*.31830988618);
}
vec3 agEnvironment(vec3 n,vec3 v,vec3 color,float metallic,float roughness){
  ivec3 dims=textureSize(agProbe,0);
  float last=float(dims.z-2);
  vec3 diffuse=texture(agProbe,vec3(agLatLong(n),last)).rgb;
  vec2 uv=agLatLong(reflect(-v,n));
  float level=clamp(roughness,0.,1.)*last;
  vec3 spec=mix(texture(agProbe,vec3(uv,floor(level))).rgb,
                texture(agProbe,vec3(uv,ceil(level))).rgb,fract(level));
  vec2 lut=clamp(vec2(dot(n,v),roughness),0.,1.);
  lut=(lut*(vec2(dims.xy)-1.)+.5)/vec2(dims.xy);
  vec2 ab=texture(agProbe,vec3(lut,last+1.)).rg;
  vec3 response=mix(vec3(.04),color,metallic)*ab.x+ab.y;
  return diffuse*color*(1.-metallic)*(1.-response)+spec*response;
}`;function is(e,t,{size:r,levels:n,data:i},o,s){Qo(r,n),es(2*r,r*(n+1),i);let a=e.TEXTURE_2D_ARRAY,c=e.getParameter(e.ACTIVE_TEXTURE);e.activeTexture(e.TEXTURE0+o);try{e.bindTexture(a,s.make("Texture")),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(a,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(a,0,e.RGB16F,2*r,r,n+1,0,e.RGB,e.FLOAT,i),e.uniform1i(e.getUniformLocation(t,"agProbe"),o)}finally{e.activeTexture(c)}return i.length*2}function ct(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid "+n);return e}function Pr(e,t,r,n){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError("Expected three values for "+n);return[0,1,2].map(i=>ct(e[i],t,r,n))}function Tn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid atmosphere");let{density:t=.035,color:r=[.13,.19,.28],sunColor:n=[1,.76,.44],strength:i=.5,anisotropy:o=.42,heightFalloff:s=.08,baseHeight:a=0,steps:c=8,maxDistance:f=100}=e;if(!Number.isInteger(c))throw RangeError("Invalid steps");return new Float32Array([...Pr(r,0,32,"color"),ct(t,0,100,"density"),...Pr(n,0,32,"sunColor").map(l=>l*ct(i,0,128,"strength")),ct(f,.001,1e6,"maxDistance"),ct(o,0,.95,"anisotropy"),ct(s,0,100,"heightFalloff"),ct(a,-1e6,1e6,"baseHeight"),ct(c,1,32,"steps")])}var os=`
uniform highp sampler3D agField;
uniform vec4 agGrid[2];
vec3 agBounce(vec3 p,vec3 n){
  vec3 uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/vec3(textureSize(agField,0));
  vec3 edge=min(uv,1.-uv)*vec3(textureSize(agField,0));
  float fade=clamp(min(edge.x,min(edge.y,edge.z)),0.,1.);
  vec3 c=textureLod(agField,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,ss=`
fn agBounce(p:vec3f,n:vec3f)->vec3f {
  let dims=vec3f(textureDimensions(agField,0));
  let uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/dims;
  let edge=min(uv,1.-uv)*dims;
  let fade=saturate(min(edge.x,min(edge.y,edge.z)));
  let c=textureSampleLevel(agField,agSampler,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,as=`
uniform vec4 agFog[3];
vec3 agScatter(vec3 c,vec3 p,vec3 origin,vec3 l,float power){
  vec3 delta=p-origin;
  float dist=max(length(delta),1e-5);
  vec3 ray=delta/dist;
  vec4 a=agFog[2];
  int count=int(a.w);
  float dt=min(dist,agFog[1].w)/float(count);
  float phase=(1.-a.x*a.x)*pow(max(.002,1.+a.x*a.x-2.*a.x*dot(ray,l)),-1.5);
  float t=1., scatter=0.;
  float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  #ifdef TEMPORAL
  offset=fract(offset+jitterOffset.x/pixelSize.x);
  #endif
  for(int i=0;i<count;i++){
    vec3 pos=origin+ray*((float(i)+offset)*dt);
    float tau=dt*agFog[0].w*exp(-max(0.,pos.y-a.z)*a.y);
    float nextT=t*exp(-tau);
    float lit=1.;
    #ifdef SHADOW
    vec3 q=(lightVP*vec4(pos,1.)).xyz*.5+.5;
    if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.))))lit=textureLod(depthMap,q-vec3(0.,0.,.0002),0.);
    #endif
    scatter+=(t-nextT)*lit;
    t=nextT;
  }
  return min(vec3(16384.),c*t+agFog[0].rgb*(1.-t)+agFog[1].rgb*(scatter*phase*power));
}`,cs=(e,t)=>`
fn agScatter(c:vec3f,p:vec3f,origin:vec3f,l:vec3f,power:f32,pixel:vec2f)->vec3f{
  let delta=p-origin;
  let dist=max(length(delta),.00001);
  let ray=delta/dist;
  let a=agFog[2];
  let count=i32(a.w);
  let dt=min(dist,agFog[1].w)/f32(count);
  let phase=(1.-a.x*a.x)*pow(max(.002,1.+a.x*a.x-2.*a.x*dot(ray,l)),-1.5);
  var t=1.; var scatter=0.;
  var offset=fract(52.982*fract(dot(pixel,vec2f(.06711056,.00583715))));
  ${t?"offset=fract(offset+history.jitter.x/history.pixel.x);":""}
  for(var i=0;i<count;i++){
    let pos=origin+ray*((f32(i)+offset)*dt);
    let tau=dt*agFog[0].w*exp(-max(0.,pos.y-a.z)*a.y);
    let nextT=t*exp(-tau);
    var lit=1.;
    ${e?`let q=(lightVP*vec4f(pos,1.)).xyz*vec3f(.5,-.5,.5)+.5;
    if(all(q>vec3f(0.)) && all(q<vec3f(1.))){lit=textureSampleCompareLevel(shadowMap,shadowSampler,q.xy,q.z-.0002);}`:""}
    scatter+=(t-nextT)*lit;
    t=nextT;
  }
  return min(vec3f(16384.),c*t+agFog[0].rgb*(1.-t)+agFog[1].rgb*(scatter*phase*power));
}`,fs=new WeakSet;function br(e){if(e===void 0)return null;if(!fs.has(e)||!e.data.byteLength||e.uniforms.length!==8)throw TypeError("Invalid irradiance volume");return e}function nf(e,t,r){let{dims:n,lo:i,scale:o,solid:s,surface:a,emission:c}=e,{mesh:{positions:f,indices:l},matrix:u,material:d}=t,h=d.color??[.8,.8,.8],p=d.emissive??[0,0,0],m=1-(d.metallic??0),y=e.vertices;for(let v=0;v<f.length;v+=3)for(let w=0;w<3;w++)y[v+w]=(u[w]*f[v]+u[w+4]*f[v+1]+u[w+8]*f[v+2]+u[w+12]-i[w])*o[w];let x=[1,n[0],n[0]*n[1]],g=[0,0,0];for(let v=0;v<l.length;v+=3){let w=3*l[v],b=3*l[v+1],E=3*l[v+2],T=y[b]-y[w],R=y[b+1]-y[w+1],S=y[b+2]-y[w+2],A=y[E]-y[w],I=y[E+1]-y[w+1],M=y[E+2]-y[w+2];g[0]=R*M-S*I,g[1]=S*A-T*M,g[2]=T*I-R*A;let F=Math.abs(g[0])>Math.abs(g[1])?0:1;if(Math.abs(g[2])>Math.abs(g[F])&&(F=2),!g[F])continue;let N=(F+1)%3,_=(F+2)%3,k=y[w+N],U=y[w+_],P=y[b+N],L=y[b+_],z=y[E+N],O=y[E+_],B=Math.max(0,Math.floor(Math.min(k,P,z))),j=Math.min(n[N]-1,Math.floor(Math.max(k,P,z))),$=Math.max(0,Math.floor(Math.min(U,L,O))),q=Math.min(n[_]-1,Math.floor(Math.max(U,L,O)));if(j<B||q<$)continue;if(r.samples+=(j-B+1)*(q-$+1),r.samples>24e6)throw RangeError("Irradiance raster budget exceeded");let Z=-g[N]/g[F],G=-g[_]/g[F],D=Math.sign(g[F]),J=.5*(Math.abs(P-k)+Math.abs(L-U)),ee=.5*(Math.abs(z-P)+Math.abs(O-L)),K=.5*(Math.abs(k-z)+Math.abs(U-O));for(let ne=$;ne<=q;ne++)for(let ie=B;ie<=j;ie++){let X=ie+.5,se=ne+.5;if(D*((P-k)*(se-U)-(L-U)*(X-k))<-J||D*((z-P)*(se-L)-(O-L)*(X-P))<-ee||D*((k-z)*(se-O)-(U-O)*(X-z))<-K)continue;let ue=Math.floor(y[w+F]+Z*(X-k)+G*(se-U));if(ue<0||ue>=n[F])continue;let ce=ie*x[N]+ne*x[_]+ue*x[F];s[ce]||(s[ce]=1,r.occupied++);for(let W=0;W<3;W++)a[ce*3+W]=h[W]*m,c[ce*3+W]=Math.max(c[ce*3+W],Math.min(64,p[W]))}}}function of(e,t,r,n,i,o,s){let{dims:a,solid:c,scale:f}=e;i*=f[0],o*=f[1],s*=f[2];let l=Math.max(Math.abs(i),Math.abs(o),Math.abs(s));if(l<.5)return!1;let u=Math.ceil(1.5*l);for(let d=1;d<u;d++){let h=d/u,p=Math.floor(t+.5+h*i),m=Math.floor(r+.5+h*o),y=Math.floor(n+.5+h*s);if(p<0||p>=a[0]||m<0||m>=a[1]||y<0||y>=a[2])break;if(c[(y*a[1]+m)*a[0]+p])return!0}return!1}function sf(e,t,r,n){let{dims:[i,o,s],lo:a,scale:c,solid:f,surface:l,emission:u,seed:d,buffer:h,other:p}=e;d.fill(0);let m=[-1,1,-i,i,-i*o,i*o],y=[0,0,0],x=0;for(let T=0,R=0;T<s;T++)for(let S=0;S<o;S++)for(let A=0;A<i;A++,R++){if(f[R])continue;y[0]=A,y[1]=S,y[2]=T;let I=R*3;for(let M=0;M<6;M++){let F=M>>1,N=M&1?1:-1;if(y[F]+N<0||y[F]+N>=e.dims[F])continue;let _=R+m[M];if(!f[_])continue;x++;let k=_*3;for(let U=0;U<3;U++)d[I+U]+=.32*u[k+U];for(let U=0;U<t.length;U+=12){let P=t[U+3],L=P<0,z=L?-t[U+4]:t[U]-a[0]-(A+.5)/c[0],O=L?-t[U+5]:t[U+1]-a[1]-(S+.5)/c[1],B=L?-t[U+6]:t[U+2]-a[2]-(T+.5)/c[2],j=z*z+O*O+B*B;if(P>0&&j>=P*P)continue;let $=.5/c[F],q=Math.sqrt(j),Z=Math.min(1,((L?0:$)-N*(F===0?z:F===1?O:B))/Math.max(1e-4,q));if(Z<=0)continue;let G=Z*.18;if(!L&&(G/=Math.max($*$,j,.01),P>0&&(G*=(1-(j/(P*P))**2)**2),t[U+11]>0)){let J=2-2*(z*t[U+4]+O*t[U+5]+B*t[U+6])/-Math.max(1e-5,q),ee=Math.min(1,Math.max(0,(t[U+11]-J)/(t[U+11]-t[U+7])));G*=ee*ee*(3-2*ee)}if(G<=0)continue;let D=L?e.diagonal:1;if(!of(e,A,S,T,z*D,O*D,B*D))for(let J=0;J<3;J++)d[I+J]+=Math.min(32,l[k+J]*t[U+8+J]*G)}for(let U=0;U<3;U++)d[I+U]=Math.min(32,d[I+U])}}let g=h,v=p;g.set(d);let w=i*3,b=w*o,E=n/6;for(let T=0;T<r;T++){for(let S=0,A=0;S<s;S++)for(let I=0;I<o;I++)for(let M=0;M<i;M++,A++){let F=A*3;if(f[A]){v[F]=v[F+1]=v[F+2]=0;continue}for(let N=F;N<F+3;N++)v[N]=d[N]+E*((M?g[N-3]:0)+(M+1<i?g[N+3]:0)+(I?g[N-w]:0)+(I+1<o?g[N+w]:0)+(S?g[N-b]:0)+(S+1<s?g[N+b]:0))}let R=g;g=v,v=R}return{values:g,faces:x}}function af(e,t,r){let n=e[0]*e[1]*e[2],i=()=>new Float32Array(3*n);return{dims:e,lo:t,scale:e.map((o,s)=>o/r[s]),diagonal:Math.hypot(...r),solid:new Uint8Array(n),surface:i(),emission:i(),seed:i(),buffer:i(),other:i(),vertices:new Float32Array(0)}}function ls({size:e=[24,16,24],min:t=[-8,-2,-8],max:r=[8,8,8],intensity:n=1,normalBias:i=.9}={}){let o=Object.freeze(Pr(e,2,128,"volume size")),s=o[0]*o[1]*o[2];if(!o.every(Number.isInteger)||s>262144)throw RangeError("Invalid irradiance cell count");let a=Pr(t,-1e6,1e6,"volume minimum"),f=Pr(r,-1e6,1e6,"volume maximum").map((x,g)=>ct(x-a[g],.001,2e6,"volume extent")),l=new Float32Array([...a,4*ct(n,0,64,"intensity"),...f.map(x=>1/x),ct(i,0,3,"normalBias")]),u=new Uint8Array(s*4),d,h=0,p,m=!1,y=Object.freeze({size:o,data:u,uniforms:l,get revision(){return h},setIntensity(x){if(m)throw Error("Volume update in progress");let g=Math.fround(4*ct(x,0,64,"intensity"));g!==l[3]&&(l[3]=g,h++)},update(x,{lights:g=[],iterations:v=5,retention:w=.84,occluders:b,reuseGeometry:E=!1}={}){if(m)throw Error("Volume update in progress");if(!Number.isInteger(v)||v<0||v>24)throw RangeError("Invalid propagation iterations");if(ct(w,0,.98,"retention"),!x||typeof x.update!="function")throw TypeError("Expected a Scene");if(b!==void 0&&typeof b!="function")throw TypeError("Invalid occluders");if(typeof E!="boolean"||E&&(p?.scene!==x||b!==void 0))throw RangeError("No compatible geometry snapshot");m=!0;try{let T=x.update(),R=Lr(g)(x);if(d??=af(o,a,f),!E){p=null,d.solid.fill(0),d.emission.fill(0);let F={occupied:0,samples:0,triangles:0,vertices:0};for(let N of T){if(N.material.alphaMode==="BLEND"||b&&!b(N))continue;if(F.triangles+=N.mesh.indices.length/3,F.vertices+=N.mesh.positions.length/3,F.triangles>1e6||F.vertices>1e6)throw RangeError("Irradiance geometry budget exceeded");let _=N.mesh.positions.length;_>d.vertices.length&&(d.vertices=new Float32Array(Math.max(_,Math.min(3e6,d.vertices.length*2)))),nf(d,N,F)}p={scene:x,...F}}let{values:S,faces:A}=sf(d,R,v,w),I=!1,M=0;for(let F=0;F<s;F++){let N=F*4;for(let k=0;k<3;k++){let U=Math.round(255*Math.sqrt(Math.min(1,.25*S[F*3+k])));U!==u[N+k]&&(u[N+k]=U,I=!0)}let _=d.solid[F]?255:0;u[N+3]!==_&&(u[N+3]=_,I=!0),(u[N]||u[N+1]||u[N+2])&&M++}return I&&h++,{cells:s,occupied:p.occupied,triangles:p.triangles,faces:A,lit:M,iterations:v,reused:E,revision:h,bytes:u.byteLength}}finally{m=!1}}});return fs.add(y),y}var xi=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 model;
layout(location=7) in vec4 tangent;
layout(location=8) in vec4 joint;
layout(location=9) in vec4 weight;
uniform bool skinned;
uniform highp sampler2D bones;
uniform mat4 camera;
out vec4 T;
#ifdef TEMPORAL
layout(location=10) in mat4 priorModel;
uniform mat4 priorCamera;
uniform highp sampler2D priorBones;
uniform bool movingBones;
out vec4 priorClip;
#endif
mat4 pose(highp sampler2D atlas,int j) {
  return mat4(texelFetch(atlas,ivec2(0,j),0), texelFetch(atlas,ivec2(1,j),0),
              texelFetch(atlas,ivec2(2,j),0), texelFetch(atlas,ivec2(3,j),0));
}
out vec3 P,N;
out vec2 UV;
void main(){
  vec3 p=position,n=normal,t=tangent.xyz;
  float hand=tangent.w;
  if(skinned){
    mat4 m=mat4(0.);
    for(int i=0;i<4;i++) if(weight[i]>0.) m+=weight[i]*pose(bones,int(joint[i]));
    p=(m*vec4(p,1.)).xyz;
    mat3 b=mat3(m);
    mat3 cof=mat3(cross(b[1],b[2]),cross(b[2],b[0]),cross(b[0],b[1]));
    float s=determinant(b)<0.?-1.:1.;
    vec3 bent=cof*n;
    if(dot(bent,bent)>0.)n=s*normalize(bent);
    vec3 axis=b*t;
    if(dot(axis,axis)>0.)t=normalize(axis);
    hand*=s;
  }
  vec4 world=model*vec4(p,1.);
  gl_Position=camera*world;
  #ifdef TEMPORAL
  vec3 last=p;
  if(movingBones){
    mat4 old=mat4(0.);
    for(int i=0;i<4;i++) if(weight[i]>0.) old+=weight[i]*pose(priorBones,int(joint[i]));
    last=(old*vec4(position,1.)).xyz;
  }
  priorClip=priorCamera*priorModel*vec4(last,1.);
  #endif
  P=world.xyz;
  // Inverse transpose also handles shear from nested nonuniform TRS.
  N=transpose(inverse(mat3(model)))*n;
  T=vec4(mat3(model)*t,hand*(determinant(mat3(model))<0.?-1.:1.));
  UV=uv;
}`,$t=[["baseColorTexture","baseMap",!0],["metallicRoughnessTexture","mrMap",!1],["normalTexture","normalMap",!1],["occlusionTexture","aoMap",!1],["emissiveTexture","emissiveMap",!0]],cf=`#version 300 es
precision highp float;
in vec3 P,N;
in vec4 T;
uniform bool authoredTangent;
uniform int mode;
uniform float opacity,cutoff;
in vec2 UV;
uniform vec3 eye,sun,baseColor,emission;
uniform float ambient,rough,metal,sunIntensity;
uniform bool flatNormal;
uniform int mapMask;
uniform float normalScale,occlusionStrength;
uniform highp sampler2D baseMap,mrMap,normalMap,aoMap,emissiveMap;
// Recover the UV basis from the deformed surface. Keep both signs for
// mirrored islands, negative object scales and top-left image coordinates.
vec3 mappedNormal(vec3 n){
  vec3 m=texture(normalMap,UV).xyz*2.-1.;
  m.xy*=normalScale;
  float side=gl_FrontFacing?1.:-1.;
  if(authoredTangent) {
    vec3 axis=T.xyz-n*dot(n,T.xyz);
    if(dot(axis,axis)<1e-20 || dot(m,m)<1e-12)return n;
    axis=normalize(axis);
    return normalize(side*axis*m.x + cross(n,axis)*sign(T.w)*m.y + n*m.z);
  }
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec2 a=dFdx(UV),b=dFdy(UV);
  float det=a.x*b.y-b.x*a.y;
  if(abs(det)<=1e-6*length(a)*length(b) || dot(m,m)<1e-12)return n;
  vec3 t=(dx*b.y-dy*a.y)*sign(det);
  vec3 v=(dy*a.x-dx*b.x)*sign(det);
  t-=n*dot(t,n);
  if(dot(t,t)<1e-30)return n;
  t=normalize(t);
  vec3 bitangent=cross(n,t);
  float handedness=sign(dot(bitangent,v));
  if(handedness==0.)return n;
  return normalize(side*(t*m.x+bitangent*handedness*m.y)+n*m.z);
}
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
layout(location=0) out vec4 pixel;
#ifdef TEMPORAL
layout(location=1) out vec4 velocity;
in vec4 priorClip;
uniform vec2 pixelSize,jitterOffset;
uniform bool deforming;
#endif
${ln}
#ifdef LIGHTS
${$o}
#endif
#ifdef ENVIRONMENT
${ns}
#endif
#ifdef IRRADIANCE
${os}
#endif
#ifdef ATMOSPHERE
${as}
#endif
#ifdef REFLECTION
${Ho}
#endif
void main(){
  vec3 n=flatNormal?normalize(cross(dFdx(P),dFdy(P))):normalize(N);
  #ifdef REFLECTION
  // Reflection reverses screen-space orientation, including derivative normals.
  if(mirrorPass && flatNormal)n=-n;
  #endif
  if(!flatNormal && !gl_FrontFacing)n=-n;
  vec3 v=normalize(eye-P);
  vec3 color=baseColor;
  float metallic=metal,roughness=rough,ao=1.;
  vec3 emissive=emission;
  float alpha=opacity;
  if((mapMask&1)!=0){
    vec4 albedo=texture(baseMap,UV);
    color*=albedo.rgb;
    alpha*=albedo.a;
  }
  if((mapMask&2)!=0){
    vec2 mr=texture(mrMap,UV).bg;
    metallic*=mr.x;
    roughness*=mr.y;
  }
  if((mapMask&4)!=0)n=mappedNormal(n);
  if((mapMask&8)!=0)ao=mix(1.,texture(aoMap,UV).r,occlusionStrength);
  if((mapMask&16)!=0)emissive*=texture(emissiveMap,UV).rgb;
  float light=1.;
  #ifdef SHADOW
  light=visibility(n);
  #endif
  vec3 direct=agDirect(color,metallic,roughness,n,v,sun)*vec3(3.9,3.75,3.55)*light*sunIntensity;
  #ifdef LIGHTS
  direct+=agLights(P,n,v,color,metallic,roughness);
  #endif
  #ifdef ENVIRONMENT
  vec3 c=emissive+direct+ambient*ao*agEnvironment(n,v,color,metallic,roughness);
  #else
  // Analytic sky and ground approximation for surfaces outside direct light.
  vec3 sky=mix(vec3(.32,.28,.26),vec3(.89,.95,1.),.5+.5*n.y);
  float edge=pow(1.-clamp(dot(n,v),0.,1.),5.);
  vec3 f=mix(vec3(.04),color,metallic);
  vec3 spec=mix(f,vec3(1.),edge)*(1.-.53*roughness)*(.81+.48*reflect(-v,n).y);
  vec3 c=emissive+direct+ambient*ao*(sky*color*(1.-metallic)+spec);
  #endif
  if((mode==1 && alpha<cutoff) || (mode==2 && alpha<=0.))discard;
  #ifdef IRRADIANCE
  c+=ao*color*(1.-metallic)*agBounce(P,n);
  #endif
  #ifdef REFLECTION
  if(mirrorPass){
    // Bias the clip plane to keep shallow receiver ripples out of the capture.
    if(P.y<=mirrorSettings.x+min(.01,mirrorDetails.x*.4))discard;
  }else if(mode!=2){
    c=agMirror(c,P,n,v,roughness);
  }
  #endif
  #ifdef ATMOSPHERE
  vec3 fogEye=eye;
  #ifdef REFLECTION
  // The main view integrates the eye-to-plane segment. Start the return ray
  // at its intersection with the water to avoid integrating that segment twice.
  if(mirrorPass)fogEye=mix(eye,P,clamp((mirrorSettings.x-eye.y)/max(.0001,P.y-eye.y),0.,1.));
  #endif
  c=agScatter(c,P,fogEye,sun,sunIntensity);
  #endif
  #ifdef TEMPORAL
  if(mode==2 || priorClip.w<=0. || deforming) {
    velocity=vec4(0.,0.,-1.,mode==2?1.:min(1./gl_FragCoord.w,65504.));
  } else {
    vec2 delta=gl_FragCoord.xy*pixelSize-jitterOffset-(priorClip.xy/priorClip.w*.5+.5);
    velocity=vec4(clamp(delta,-2.,2.),min(priorClip.w,65504.),min(1./gl_FragCoord.w,65504.));
  }
  #endif
  #ifdef HDR
  pixel=vec4(clamp(c,0.,16384.),mode==2?alpha:1.);
  #else
  // ACES fit, then the piecewise sRGB output transfer.
  c=clamp(c,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  pixel=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),mode==2?alpha:1.);
  #endif
}`,ff=`#version 300 es
precision highp float;
in vec2 UV;
uniform highp sampler2D baseMap;
uniform bool textured;
uniform float opacity,cutoff;
void main(){
  if(cutoff>0. && opacity*(textured ? texture(baseMap,UV).a : 1.)<cutoff)discard;
}`;function xt(e,t){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError(t+" must be finite");return e}function Er(e,t,r=!1){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" must be a 3-vector");let n=[e[0],e[1],e[2]];for(let i of n)if(xt(i,t)<0&&r)throw RangeError(t+" must be non-negative");return n}var zr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Mn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function An(e,t){let r=Math.hypot(...e);if(!r)throw RangeError(t+" must have a nonzero direction");return e.map(n=>n/r)}function Rt({eye:e=[0,2,6],target:t=[0,0,0],up:r=[0,1,0],fov:n=Math.PI/3,near:i=.05,far:o=1e3},s=1){e=Er(e,"eye"),t=Er(t,"target");let a=An(e.map((p,m)=>p-t[m]),"eye - target"),c=An(Mn(Er(r,"up"),a),"up cross direction"),f=Mn(a,c);if(!(xt(n,"fov")>0&&n<Math.PI&&xt(i,"near")>0&&xt(o,"far")>i))throw RangeError("Expected 0 < fov < pi, 0 < near < far");let l=1/Math.tan(n*.5),u=l/s,d=(i+o)/(i-o),h=new Float32Array(16);for(let p=0;p<3;p++)h[4*p]=u*c[p],h[4*p+1]=l*f[p],h[4*p+2]=d*a[p],h[4*p+3]=-a[p];if(h[12]=-u*zr(c,e),h[13]=-l*zr(f,e),h[14]=-d*zr(a,e)+2*i*o/(i-o),h[15]=zr(a,e),!h.every(Number.isFinite)||Math.fround(i)===0)throw RangeError("Camera matrix overflow");return{eye:e,m:h}}function lf(e){let t=[];for(let r=0;r<3;r++)for(let n of[-1,1]){let i=e[3]+n*e[r],o=e[7]+n*e[r+4],s=e[11]+n*e[r+8];t.push([i,o,s,e[15]+n*e[r+12],Math.abs(i),Math.abs(o),Math.abs(s)])}return t}function us(e,t){for(let r=0;r<6;r++){let n=t[r];if(n[0]*e[0]+n[1]*e[1]+n[2]*e[2]+n[3]+n[4]*e[3]+n[5]*e[4]+n[6]*e[5]<0)return!1}return!0}function uf({positions:e,normals:t,uvs:r,indices:n,revision:i}){i!==void 0&&ds(i);let o=e?.length/3;if(!(e instanceof Float32Array)||!Number.isInteger(o)||!o||!(n instanceof Uint16Array||n instanceof Uint32Array)||!n.length||n.length%3)throw TypeError("Expected indexed triangle geometry");if(r!==void 0&&(!(r instanceof Float32Array)||r.length!==2*o||!r.every(Number.isFinite)))throw TypeError("Invalid UVs");for(let s of n)if(s>=o)throw RangeError("Index outside geometry");return ps(e,t,new Float64Array(6))}function ds(e){if(!Number.isSafeInteger(e)||e<0)throw RangeError("Invalid geometry revision")}function ps(e,t,r){if(t!==void 0&&(!(t instanceof Float32Array)||t.length!==e.length))throw TypeError("Invalid normals");if(t){for(let n=0;n<t.length;n+=3)if(!Number.isFinite(t[n]+t[n+1]+t[n+2]))throw TypeError("Invalid normals")}for(let n=0;n<3;n++){let i=1/0,o=-1/0;for(let s=n;s<e.length;s+=3)i=Math.min(i,e[s]),o=Math.max(o,e[s]);r[n]=xt((o+i)/2,"Mesh center"),r[n+3]=xt((o-i)/2,"Mesh extent")}return r}function Tr(e,t,r){for(let n=0;n<3;n++)e[n]=xt(t[n]*r[0]+t[n+4]*r[1]+t[n+8]*r[2]+t[n+12],"World center"),e[n+3]=xt(Math.abs(t[n])*r[3]+Math.abs(t[n+4])*r[4]+Math.abs(t[n+8])*r[5],"World extent")}function hf(e){let t=e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5]);if(!xt(t,"World determinant")||Math.fround(t)===0)throw RangeError("Singular world transform");return t<0}function bi(e,t){let r=An(Mn(Math.abs(e[1])>.98?[0,0,1]:[0,1,0],e),"sun basis"),n=[r,Mn(e,r),e],i=new Float32Array(16);for(let o=0;o<3;o++){let s=n[o],a=1/0,c=-1/0;for(let l of t)for(let{box:u}of l.items){let d=Math.abs(s[0])*u[3]+Math.abs(s[1])*u[4]+Math.abs(s[2])*u[5],h=zr(s,u);a=Math.min(a,h-d),c=Math.max(c,h+d)}let f=(o===2?-1:1)*1.96/Math.max(.001,c-a);for(let l=0;l<3;l++)i[4*l+o]=f*s[l];i[12+o]=-.5*(a+c)*f}return i[15]=1,i}function wr(e){let t=[];return{make(r){let n=e["create"+r]();if(!n)throw Error("Unable to allocate WebGL "+r);return t.push(()=>e["delete"+r](n)),n},free(){for(;t.length;)t.pop()()}}}function vi(e,t,r,n=xi){let i=t.make("Program");for(let[s,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let c=e.createShader(s);if(!c)throw Error("Unable to allocate shader");try{if(e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error("Stage shader: "+e.getShaderInfoLog(c));e.attachShader(i,c)}finally{e.deleteShader(c)}}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error("Stage link: "+e.getProgramInfoLog(i));let o={};for(let s=0;s<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);s++){let{name:a}=e.getActiveUniform(i,s);o[a]=e.getUniformLocation(i,a)}return{id:i,u:o}}function df(e,t,r){if(r>e.getParameter(e.MAX_TEXTURE_SIZE))throw RangeError("shadowSize exceeds WebGL texture limit");let n=vi(e,t,ff),i=t.make("Texture");e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,r,r);for(let[s,a]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE]])e.texParameteri(e.TEXTURE_2D,s,a);let o=t.make("Framebuffer");if(e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");return e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,null),{...n,texture:i,target:o}}var yi=13;function pf(e,t,r,n){let i=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE));if(Math.max(r,n)>i)throw RangeError("Reflection exceeds WebGL target size");let o=t.make("Texture"),s=t.make("Renderbuffer"),a=t.make("Framebuffer");e.bindTexture(e.TEXTURE_2D,o),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,r,n);for(let c of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,c,e.LINEAR);for(let c of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,c,e.CLAMP_TO_EDGE);if(e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,n),e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete reflection framebuffer");return{texture:o,fbo:a,width:r,height:n}}function mf(e,t,r){let{positions:n,normals:i,uvs:o}=t.mesh,{indices:s}=t.mesh;s instanceof Uint16Array&&s.includes(65535)&&(s=new Uint32Array(s));function a(f,l=!1){if(!f)return null;let u=t.owner.make("Buffer");return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,f,l?e.DYNAMIC_DRAW:e.STATIC_DRAW),r.uploadedBytes+=f.byteLength,u}let c=!t.skin&&t.revision!==void 0;t.attributes=[a(n,c),a(i,c),a(o),a(t.mesh.tangents,c),a(t.skin?.indices),a(t.skin&&new Float32Array(t.skin.weights))],t.skin?(t.bones=t.owner.make("Texture"),e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),t.temporal&&(t.priorBones=t.owner.make("Texture"),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)),t.lastPose=new Float32Array(t.skin.gpuPalette.length),t.lastPose.fill(NaN)):t.uploaded=t.revision,t.index=t.owner.make("Buffer"),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.index),e.bufferData(e.ELEMENT_ARRAY_BUFFER,s,e.STATIC_DRAW),r.uploadedBytes+=s.byteLength,t.type=s instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT}function gf(e,t,r){if(t.skin){let s=t.skin.gpuPalette,a=t.lastPose,c=0,f=s.length;for(;c<f&&s[c]===a[c];)c++;for(;f>c&&s[f-1]===a[f-1];)f--;if(c<f){let l=c>>4,u=Math.ceil(f/16)-l;e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texSubImage2D(e.TEXTURE_2D,0,0,l,4,u,e.RGBA,e.FLOAT,s,l*16),r.paletteBytes+=u*64,r.uploadedBytes+=u*64,t.temporal&&t.uploaded!==void 0&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texSubImage2D(e.TEXTURE_2D,0,0,0,4,a.length/16,e.RGBA,e.FLOAT,a),r.paletteBytes+=a.byteLength,r.uploadedBytes+=a.byteLength,t.movingBones=!0),a.set(s)}t.uploaded=t.revision;return}let{positions:n,normals:i,tangents:o}=t.mesh;for(let[s,a]of[[0,n],[1,i],[3,o]])a&&(e.bindBuffer(e.ARRAY_BUFFER,t.attributes[s]),e.bufferSubData(e.ARRAY_BUFFER,0,a),r.uploadedBytes+=a.byteLength);t.uploaded=t.revision}function yf(e,t,r){let n=t.geometry;if(t.vao=t.owner.make("VertexArray"),e.bindVertexArray(t.vao),n.index||mf(e,n,r),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index),n.attributes.forEach((i,o)=>{if(!i)return;e.bindBuffer(e.ARRAY_BUFFER,i);let s=o<3?o:o+4,a=o===4?n.skin.indices instanceof Uint8Array?e.UNSIGNED_BYTE:e.UNSIGNED_SHORT:e.FLOAT;e.enableVertexAttribArray(s),e.vertexAttribPointer(s,o<2?3:o===2?2:4,a,!1,0,0)}),n.temporal&&!t.blend){t.motion=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.motion),e.bufferData(e.ARRAY_BUFFER,64,e.DYNAMIC_DRAW),t.motionRefs=[],t.history=new Map;for(let i=0;i<4;i++)e.enableVertexAttribArray(10+i),e.vertexAttribPointer(10+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(10+i,1)}t.offset=0,t.buffer=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.buffer);for(let i=0;i<4;i++)e.enableVertexAttribArray(3+i),e.vertexAttribPointer(3+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(3+i,1);e.bindVertexArray(null)}var xf=new Float32Array(16);function hs(e,t,r){if(!t.motion||!t.vao)return;t.motionData?.length!==t.data.length&&(t.motionData=new Float32Array(t.data.length),e.bindBuffer(e.ARRAY_BUFFER,t.motion),e.bufferData(e.ARRAY_BUFFER,t.motionData.byteLength,e.DYNAMIC_DRAW),t.motionRefs.length=0);let n=t.visible,i=-1;t.settle=!1;for(let o=0;o<t.visible;o++){let{id:s,matrix:a}=t.order[o],c=t.history.get(s)??xf;c!==a&&(t.settle=!0),t.motionRefs[o]!==c&&(t.motionRefs[o]=c,t.motionData.set(c,16*o),n=Math.min(n,o),i=o)}t.motionRefs.length=t.visible,t.history.clear();for(let o=0;o<t.visible;o++)t.history.set(t.order[o].id,t.order[o].matrix);if(i>=n){e.bindBuffer(e.ARRAY_BUFFER,t.motion);let o=i-n+1;e.bufferSubData(e.ARRAY_BUFFER,64*n,t.motionData,16*n,16*o),r.uploadedBytes+=64*o}}function vf(e,t,r,n,i){t.order.length!==t.items.length&&(t.order=t.items.slice());let o=0,s=t.order.length;for(;o<s;){if(us(t.order[o].box,r)){o++;continue}do s--;while(o<s&&!us(t.order[s].box,r));if(o===s)break;let h=t.order[o];t.order[o++]=t.order[s],t.order[s]=h}t.visible=o;let a=n?t.items.length:o,c=t.data.length/16,f=c>Math.max(32,4*t.items.length);if(!a){f&&(t.owner.free(),t.vao=t.buffer=null,t.history=t.motion=t.motionData=t.motionRefs=null,t.data=new Float32Array(0),t.previous.length=0),t.previous.length=Math.min(t.previous.length,t.items.length);return}t.vao||yf(e,t,i),t.geometry.uploaded!==t.geometry.revision&&gf(e,t.geometry,i),(c<a||f)&&(c=2**Math.ceil(Math.log2(a)),t.data=new Float32Array(c*16),t.previous.length=0,e.bindBuffer(e.ARRAY_BUFFER,t.buffer),e.bufferData(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW));let l=-1,u=-1;function d(){e.bindBuffer(e.ARRAY_BUFFER,t.buffer);let h=u-l+1;e.bufferSubData(e.ARRAY_BUFFER,64*l,t.data,16*l,16*h),i.uploadedBytes+=64*h}for(let h=0;h<a;h++)t.previous[h]!==t.order[h].matrix&&(l>=0&&h-u>8&&(d(),l=-1),l<0&&(l=h),u=h,t.previous[h]=t.order[h].matrix,t.data.set(t.order[h].matrix,16*h));l>=0&&d(),t.previous.length=Math.min(t.previous.length,t.items.length)}function bf(e,t,r,n,i){let o=r.naturalWidth??r.videoWidth??r.width,s=r.naturalHeight??r.videoHeight??r.height,a=e.getParameter(e.MAX_TEXTURE_SIZE);if(!Number.isInteger(o)||!Number.isInteger(s)||o<=0||s<=0||o>a||s>a)throw RangeError("Invalid material texture dimensions");let c=t.make("Texture");return e.bindTexture(e.TEXTURE_2D,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,n?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),i.uploadedBytes+=o*s*4,c}function wf(e,t,r,n){let i=e.TEXTURE_3D,o=e.getParameter(e.MAX_3D_TEXTURE_SIZE);if(n.size.some(c=>c>o))throw RangeError("Irradiance volume exceeds WebGL 3D texture limit");e.activeTexture(e.TEXTURE0+12),e.bindTexture(i,t.make("Texture")),e.texStorage3D(i,1,e.RGBA8,...n.size),e.texParameteri(i,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),e.uniform1i(r.u.agField,12);let s=e.getUniformLocation(r.id,"agGrid[0]"),a;return c=>{n.revision!==a&&(e.activeTexture(e.TEXTURE0+12),e.texSubImage3D(i,0,0,0,0,...n.size,e.RGBA,e.UNSIGNED_BYTE,n.data),e.uniform4fv(s,n.uniforms),c.irradianceBytes=n.data.byteLength,c.uploadedBytes+=c.irradianceBytes,a=n.revision)}}function Rn(e=!1){return{drawCalls:0,triangles:0,visible:0,culled:0,uploadedBytes:0,hdrBytes:0,postDrawCalls:0,temporalSamples:0,paletteBytes:0,irradianceBytes:0,gpuSkins:0,transparentDrawCalls:0,shadowDrawCalls:0,shadowTriangles:0,reflectionDrawCalls:0,reflectionTriangles:0,reflectionBytes:0,batches:0,meshes:0,textures:0,instances:0,contextLost:e}}function Ef(e,t){let{sun:r,background:n,ambient:i,shadows:o,shadowSize:s,reflection:a,skinning:c,environment:f,lights:l,bindLights:u,atmosphere:d,irradiance:h}=t,p=!!t.hdr?.taa,m=[],y=e.getParameter(e.MAX_TEXTURE_SIZE),x=a&&wr(e),g,v,w=0,b,E=wr(e),T=new Map,R=new Set,S=new Set,A=new Array($t.length),I=new Map,M=new Map,F,N,_,k,U,P;function L(){e.useProgram(null),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.BLEND),e.depthMask(!0);for(let q of R)q.owner.free();for(let q of T.values())q.owner.free();for(let q of I.values())q.owner.free();for(let q of M.values())q.owner.free();R.clear(),T.clear(),I.clear(),M.clear(),S.clear(),A.fill(null),x?.free(),b?.dispose(),E.free(),F=null}try{let q=[t.hdr&&"HDR",p&&"TEMPORAL",o&&"SHADOW",a&&"REFLECTION",f&&"ENVIRONMENT",l&&"LIGHTS",d&&"ATMOSPHERE",h&&"IRRADIANCE"].filter(Boolean);if(U=vi(e,E,cf.replace("#version 300 es",["#version 300 es",...q.map(Z=>"#define "+Z)].join(`
`)),p?xi.replace("#version 300 es",`#version 300 es
#define TEMPORAL`):xi),t.hdr&&(b=Yo(e,t.hdr,E,wr,vi)),e.useProgram(U.id),$t.forEach(([,Z],G)=>e.uniform1i(U.u[Z],G)),e.uniform1i(U.u.bones,6),p&&e.uniform1i(U.u.priorBones,11),a){let{height:Z,strength:G,roughness:D,distortion:J,tolerance:ee}=a;e.uniform1i(U.u.mirrorMap,yi),e.uniform4f(U.u.mirrorSettings,Z,G,D,J),e.uniform2f(U.u.mirrorDetails,ee,0)}f&&(w=is(e,U.id,f,7,E)),d&&e.uniform4fv(e.getUniformLocation(U.id,"agFog[0]"),d),h&&(v=wf(e,E,U,h)),o&&(e.uniform1i(U.u.depthMap,$t.length),e.activeTexture(e.TEXTURE0+$t.length),P=df(e,E,s),e.useProgram(P.id),e.uniform1i(P.u.bones,6),e.uniform1i(P.u.baseMap,0)),e.useProgram(null)}catch(q){throw L(),q}function z(q,Z){c==="gpu"&&y<4096&&q.some(G=>G.skin?.gpuReady&&G.skin.joints.length>y)&&Z.update();for(let G of T.values())G.used=!1;for(let G of I.values())G.used=!1;for(let G of M.values())G.used=!1;for(let G of R)G.count=0;for(let G of q){let{material:D,matrix:J}=G,ee=c==="gpu"&&G.skin?.gpuReady&&G.skin.joints.length<=y?G.skin:null,K=ee?.source??G.mesh,ne=ee??K,ie=T.get(ne);ie||(ie={mesh:K,skin:ee,temporal:p,box:ee?ee.gpuBounds:uf(K),revision:ee?ee.gpuRevision:K.revision,length:K.positions.length,hasNormals:K.normals!==void 0,indices:K.indices,uvs:K.uvs,owner:wr(e),sides:[new Map,new Map]},T.set(ne,ie),(ee||K.revision!==void 0)&&S.add(ie)),ie.used=!0;let X=hf(J)?1:0,se=ie.sides[X],ue=se.get(D);if(!ue){ue={geometry:ie,table:se,side:X,material:D,blend:D.alphaMode==="BLEND",owner:wr(e),items:[],maps:[],mask:0,count:0,order:[],previous:[],data:new Float32Array(0)},se.set(D,ue),R.add(ue);for(let W=0;W<$t.length;W++){let[Ge,,Je]=$t[W],de=D[Ge];if(!de)continue;let me=Je?I:M;me.has(de)||me.set(de,{owner:wr(e),source:de,srgb:Je}),ue.maps.push({unit:W,entry:me.get(de)}),ue.mask|=1<<W}}if(!ue.count)for(let W of ue.maps)W.entry.used=!0;let ce=ue.items[ue.count];ce||(ce={box:new Float64Array(6)},ue.items.push(ce)),p&&(ce.id=G.id),ce.matrix!==J&&(ce.matrix=J,Tr(ce.box,J,ie.box)),ue.count++}for(let G of R)G.items.length=G.count,!G.count&&(G.owner.free(),R.delete(G),G.table.delete(G.material));for(let G of[I,M,T])for(let[D,J]of G)J.used||(J.owner.free(),G===T&&S.delete(J),G.delete(D))}function O(){let q=!1;for(let Z of S){if(Z.skin){if(Z.skin.gpuRevision===Z.revision)continue;Z.box=Z.skin.gpuBounds,Z.revision=Z.skin.gpuRevision;for(let ne of Z.sides)for(let ie of ne.values())for(let X of ie.items)Tr(X.box,X.matrix,Z.box);q=!0;continue}let{revision:G,positions:D,normals:J,indices:ee,uvs:K}=Z.mesh;if(G!==Z.revision){if(ds(G),!(D instanceof Float32Array)||D.length!==Z.length||J!==void 0!==Z.hasNormals||ee!==Z.indices||K!==Z.uvs)throw TypeError("Dynamic mesh layout changed");ps(D,J,Z.box);for(let ne of Z.sides)for(let ie of ne.values())for(let X of ie.items)Tr(X.box,X.matrix,Z.box);Z.revision=G,q=!0}}return q}function B(q,Z,G=!1){for(let{unit:D,entry:J}of q.maps)G&&D!==0||A[D]===J||(e.activeTexture(e.TEXTURE0+D),J.tex?e.bindTexture(e.TEXTURE_2D,J.tex):J.tex=bf(e,J.owner,J.source,J.srgb,Z),A[D]=J)}function j(q,Z,G,D,J=0,ee=!1){let K=q.geometry,ne=K.mesh.indices.length;if(e.frontFace(q.side^ee?e.CW:e.CCW),q.material.doubleSided?e.disable(e.CULL_FACE):e.enable(e.CULL_FACE),e.bindVertexArray(q.vao),e.uniform1i(D.skinned,K.skin?1:0),K.skin&&(e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,K.bones)),p&&D===U.u&&(e.uniform1i(D.movingBones,K.movingBones?1:0),e.uniform1i(D.deforming,K.deforming?1:0),K.movingBones&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,K.priorBones))),J!==q.offset){e.bindBuffer(e.ARRAY_BUFFER,q.buffer);for(let ie=0;ie<4;ie++)e.vertexAttribPointer(3+ie,4,e.FLOAT,!1,64,64*J+16*ie);q.offset=J}e.drawElementsInstanced(e.TRIANGLES,ne,K.type,0,Z),G.drawCalls++,G.triangles+=Z*(ne/3)}function $(q,Z,G){let D=Rn();D.uploadedBytes=w,w=0;let J=q!==F||q.revision!==N||N===void 0;if(p)for(let X of S)X.movingBones=!1,X.deforming=!X.skin&&X.mesh.revision!==X.revision;J&&z(Z,q);let ee=O()||J;if(ee||!_||G.m.some((X,se)=>X!==_[se])){let X=lf(G.m);m.length=0;for(let se of R){if(vf(e,se,X,(o||a)&&!se.blend,D),p&&hs(e,se,D),!se.blend)continue;let ue=G.m;for(let ce=0;ce<se.visible;ce++){let W=se.order[ce],Ge=W.box;W.depth=ue[3]*Ge[0]+ue[7]*Ge[1]+ue[11]*Ge[2]+ue[15],W.offset=ce,W.group=se,m.push(W)}}m.sort((se,ue)=>ue.depth-se.depth),_=G.m}else if(p)for(let X of R)X.settle&&hs(e,X,D);if(e.enable(e.DEPTH_TEST),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.cullFace(e.BACK),e.colorMask(!0,!0,!0,!0),e.clearDepth(1),A.fill(null),P&&ee&&R.size){k=bi(r,R),e.bindFramebuffer(e.FRAMEBUFFER,P.target),e.viewport(0,0,s,s),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(P.id),e.uniformMatrix4fv(P.u.camera,!1,k),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.25,1);for(let X of R){if(X.blend)continue;let se=X.material.alphaMode==="MASK";se&&B(X,D,!0),e.uniform1i(P.u.textured,se&&X.mask&1?1:0),e.uniform1f(P.u.opacity,X.material.opacity??1),e.uniform1f(P.u.cutoff,se?X.material.alphaCutoff??.5:0),j(X,X.count,D,P.u)}e.disable(e.POLYGON_OFFSET_FILL),D.shadowDrawCalls=D.drawCalls,D.shadowTriangles=D.triangles}v&&(e.useProgram(U.id),v(D),D.irradianceBytes&&b?.reset());let K=U.u;e.useProgram(U.id),e.uniform3fv(K.sun,r),e.uniform1f(K.ambient,i),e.uniform1f(K.sunIntensity,t.sunIntensity),l&&u(e,U.id,q),P&&R.size&&(e.activeTexture(e.TEXTURE0+$t.length),e.bindTexture(e.TEXTURE_2D,P.texture),e.uniformMatrix4fv(K.lightVP,!1,k));function ne(X,se,ue=0,ce=!1){let{color:W=[.8,.8,.8],metallic:Ge=0,roughness:Je=.5,emissive:de=[0,0,0],normalScale:me=1,occlusionStrength:St=1}=X.material;B(X,D),e.uniform1i(K.mode,X.blend?2:X.material.alphaMode==="MASK"?1:0),e.uniform1f(K.opacity,X.material.opacity??1),e.uniform1f(K.cutoff,X.material.alphaCutoff??.5),e.uniform1i(K.authoredTangent,X.geometry.mesh.tangents?1:0),e.uniform1i(K.mapMask,X.mask),X.mask&4&&e.uniform1f(K.normalScale,me),X.mask&8&&e.uniform1f(K.occlusionStrength,St),e.uniform1i(K.flatNormal,X.geometry.mesh.normals?0:1),e.uniform3fv(K.baseColor,W),e.uniform3fv(K.emission,de),e.uniform1f(K.metal,Ge),e.uniform1f(K.rough,Je),j(X,se,D,K,ue,ce),ce||(D.visible+=se,D.batches++)}if(a){let{width:X,height:se,bytes:ue}=yn(a,e.drawingBufferWidth,e.drawingBufferHeight);e.activeTexture(e.TEXTURE0+yi),g?.width!==X||g.height!==se?(x.free(),g=pf(e,x,X,se)):e.bindFramebuffer(e.FRAMEBUFFER,g.fbo),e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,X,se),e.clearColor(...t.linearBackground,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);let ce=xn(G.m,G.eye,a.height);e.uniformMatrix4fv(K.camera,!1,ce.m),e.uniform3fv(K.eye,ce.eye),e.uniform1i(K.mirrorPass,1),p&&(e.uniform2f(K.pixelSize,1/X,1/se),e.uniform2f(K.jitterOffset,0,0));for(let W of R)W.blend||ne(W,W.count,0,!0);D.reflectionBytes=ue,D.reflectionDrawCalls=D.drawCalls-D.shadowDrawCalls,D.reflectionTriangles=D.triangles-D.shadowTriangles,e.uniform1i(K.mirrorPass,0),e.uniformMatrix4fv(K.mirrorVP,!1,ce.m),e.activeTexture(e.TEXTURE0+yi),e.bindTexture(e.TEXTURE_2D,g.texture)}let ie=G.m;b?ie=b.begin(e.drawingBufferWidth,e.drawingBufferHeight,G.m,F!==q):e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.clearColor(...b?t.linearBackground:n,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),b?.prepare(K),e.uniformMatrix4fv(K.camera,!1,ie),e.uniform3fv(K.eye,G.eye);for(let X of R)X.geometry.skin&&(D.gpuSkins+=X.count),X.visible&&!X.blend&&ne(X,X.visible);if(m.length){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1);for(let X=0;X<m.length;){let{group:se,offset:ue}=m[X],ce=X+1;for(;ce<m.length&&m[ce].group===se&&m[ce].offset===ue+ce-X;)ce++;ne(se,ce-X,ue),D.transparentDrawCalls++,X=ce}e.disable(e.BLEND),e.depthMask(!0)}return e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),b&&(b.end(D),e.bindVertexArray(null)),e.useProgram(null),D.instances=Z.length,D.culled=D.instances-D.visible,D.meshes=T.size,D.textures=I.size+M.size,N=q.revision,F=q,D}return{draw:$,clear:L,resetHistory:()=>b?.reset()}}function Fn(e,t={}){if(!e||typeof e.getContext!="function"||typeof e.addEventListener!="function"||typeof e.removeEventListener!="function")throw TypeError("Expected a canvas");if(!t||typeof t!="object"||Array.isArray(t))throw TypeError("Expected stage options");let{background:r=[.02,.025,.035],sun:n=[.45,.85,.4],ambient:i=.3,sunIntensity:o=1,shadows:s=!1,shadowSize:a=1024,skinning:c="gpu",lights:f,environment:l}=t;if(typeof s!="boolean"||xt(i,"ambient")<0)throw RangeError("Invalid shadows or ambient");if(c!=="gpu"&&c!=="cpu")throw TypeError("Expected gpu or cpu skinning");if(xt(o,"sunIntensity")<0)throw RangeError("Negative sunIntensity");if(![512,1024,2048,4096].includes(a))throw RangeError("Invalid shadowSize");let u=bn(t.hdr),d=gn(t.reflection);if(d&&!u)throw RangeError("Reflection requires HDR");let h={sunIntensity:o,hdr:u,reflection:d,shadowSize:a,linearBackground:Er(r,"background",!0).map(E=>Math.min(16384,E)),skinning:c,lights:f,environment:l,bindLights:En(f),atmosphere:Tn(t.atmosphere,s),irradiance:br(t.irradiance),sun:An(Er(n,"sun"),"sun"),ambient:i,shadows:s,background:Er(r,"background",!0).map(E=>{let T=Math.min(E,16384),R=Math.min(1,T*(2.51*T+.03)/(T*(2.43*T+.59)+.14));return R<.0031308?12.92*R:1.055*R**(1/2.4)-.055})},p=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0});if(!p)throw Error("Stage requires WebGL 2");let m=null,y=!1,x=p.isContextLost();function g(E){E.preventDefault(),x=!0,m=null}function v(){x=!1,m=null}e.addEventListener("webglcontextlost",g),e.addEventListener("webglcontextrestored",v);function w(E,T={}){if(y)throw Error("Stage disposed");if(x||p.isContextLost())return Rn(!0);if(!E||typeof E.update!="function")throw TypeError("Expected a Scene");if(!T||typeof T!="object"||Array.isArray(T))throw TypeError("Expected a camera");if(!(e.width>0&&e.height>0&&p.drawingBufferWidth>0&&p.drawingBufferHeight>0))throw RangeError("Empty stage dimensions");h.irradiance&&br(h.irradiance);let R=Rt(T,p.drawingBufferWidth/p.drawingBufferHeight),S=c==="gpu"&&E[Ct]?E[Ct]():E.update();if(!Array.isArray(S))throw TypeError("Expected scene render items");try{m??=Ef(p,h);let A=m.draw(E,S,R);return p.isContextLost()?Rn(!0):A}catch(A){if(m?.clear(),m=null,p.isContextLost())return Rn(!0);throw A}}function b(){y||(y=!0,e.removeEventListener("webglcontextlost",g),e.removeEventListener("webglcontextrestored",v),m?.clear(),m=null)}return{draw:w,dispose:b,resetHistory:()=>m?.resetHistory()}}var Tf=[0,0,0];function Kt(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" must have three coordinates");let r=[e[0],e[1],e[2]];if(!r.every(Number.isFinite))throw TypeError(t+" must be finite");return r}function ms(e){if(typeof e!="string"||!e.trim())throw TypeError("Expected nonempty collider id")}function gs(e,t){let r=[0,0,0];return r[e]=t,r}function ys(e,t){return e.id<t.id?-1:e.id>t.id?1:0}function Ei(e){let t=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(let s of e)for(let a=0;a<3;a++)t[a]=Math.min(t[a],s.min[a]),r[a]=Math.max(r[a],s.max[a]);if(e.length<=4)return{min:t,max:r,boxes:e};let n=0;for(let s=1;s<3;s++)r[s]-t[s]>r[n]-t[n]&&(n=s);let i=s=>s.min[n]*.5+s.max[n]*.5;e.sort((s,a)=>i(s)-i(a)||ys(s,a));let o=e.length>>1;return{min:t,max:r,left:Ei(e.slice(0,o)),right:Ei(e.slice(o))}}function wi(e,t,r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e.min[a]-r[a]-t[a],f=e.max[a]+r[a]-t[a];if(n[a]===0){if(c>0||f<0)return 1/0}else{let l=c/n[a],u=f/n[a];if(o=Math.max(o,Math.min(l,u)),s=Math.min(s,Math.max(l,u)),o>s)return 1/0}}return o}function Rf(e,t,r,n,i,o){let s=-1/0,a=1/0,c=0,f=-1,l=-1;for(let u=0;u<3;u++){let d=e.min[u]-r[u],h=e.max[u]+r[u];if(!Number.isFinite(d)||!Number.isFinite(h))throw RangeError("Collider expansion overflow");let p=n[u],m=t[u];if(!o){let g=8*Number.EPSILON*Math.max(Math.abs(m),r[u]);Math.abs(m-d)<=g?m=d:Math.abs(m-h)<=g&&(m=h)}if(o&&l<0&&(m===d||m===h)&&(l=u),p===0){if(o?m<d||m>h:m<=d||m>=h)return null;continue}let y=((p>0?d:h)-m)/p,x=((p>0?h:d)-m)/p;if(y>s?(s=y,c=1<<u):y===s&&(c|=1<<u),x<a&&(a=x,f=u),s>i||a<0||(o?s>a:s>=a))return null}if(o){if(s<=0&&l>=0)return{t:0,axis:l,sign:t[l]===e.min[l]?-1:1};if(s<0)return a>i||!Number.isFinite(a)?null:{t:a,axis:f,sign:Math.sign(n[f])};if(!Number.isFinite(s))return null;let u=c&1?0:c&2?1:2;return{t:s,axis:u,sign:-Math.sign(n[u])}}if(a<=0)return null;if(s<0)throw RangeError("Initial overlap with collider "+e.id);return{t:s,axes:c}}var Gt=class{#e=new Map;#t=null;#r={nodesVisited:0,boxesTested:0,rebuilds:0};get size(){return this.#e.size}get stats(){return{...this.#r}}add(t){let r=t?.id;if(ms(r),this.#e.has(r))throw RangeError("Duplicate collider "+r);let n=Kt(t.min,"min"),i=Kt(t.max,"max");if(n.some((o,s)=>o>=i[s]))throw RangeError("Expected min < max on each axis");return this.#e.set(r,{id:r,min:n,max:i}),this.#t=null,this}remove(t){return ms(t),this.#e.delete(t)?(this.#t=null,!0):!1}clear(){this.#e.clear(),this.#t=null}#n(){this.#r.nodesVisited=this.#r.boxesTested=0,!this.#t&&this.size&&(this.#t=Ei([...this.#e.values()]),this.#r.rebuilds++)}#o(t,r,n,i,o=!1){let s=[],a=this.#r,c=o?r:r.map((l,u)=>l+16*Number.EPSILON*Math.max(Math.abs(t[u]),l));function f(l){if(a.nodesVisited++,l.boxes){for(let m of l.boxes){a.boxesTested++;let y=Rf(m,t,r,n,i,o);y&&(y.t<i&&(i=y.t,s.length=0),s.push({...y,box:m}))}return}let u=l.left,d=l.right,h=wi(u,t,c,n,i),p=wi(d,t,c,n,i);p<h&&([u,d]=[d,u],[h,p]=[p,h]),h!==1/0&&h<=i&&f(u),p!==1/0&&p<=i&&f(d)}return this.#t&&wi(this.#t,t,c,n,i)!==1/0&&f(this.#t),s.length>1&&s.sort((l,u)=>ys(l.box,u.box)),s}raycast(t,r,n=1/0){let i=Kt(t,"origin"),o=Kt(r,"direction");if(!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Invalid maxDistance");let s=Math.hypot(...o);if(!s||!Number.isFinite(s))throw RangeError("Invalid direction length");for(let f=0;f<3;f++)o[f]/=s;this.#n();let a=this.#o(i,Tf,o,n,!0)[0];if(!a)return null;let c=i.map((f,l)=>f+o[l]*a.t);return c[a.axis]=(a.sign<0?a.box.min:a.box.max)[a.axis],{id:a.box.id,normal:gs(a.axis,a.sign),point:c,distance:a.t}}#s(t,r,n){let i=t.slice(),o=n.slice(),s=[];for(let a=0;a<3;a++){let c=this.#o(i,r,o,1),f=c.length?c[0].t:1;for(let u=0;u<3;u++)i[u]+=o[u]*f;if(!c.length)break;let l=0;for(let{box:u,axes:d}of c){l|=d;for(let h=0;h<3;h++)if(d&1<<h){let p=-Math.sign(o[h]);i[h]=p<0?u.min[h]-r[h]:u.max[h]+r[h],s.push({id:u.id,normal:gs(h,p)})}}for(let u=0;u<3;u++)o[u]=l&1<<u?0:o[u]*(1-f);if(!o.some(Boolean))break}return{position:i,contacts:s}}#a(t,r){return this.#o(t,r,[0,-1,0],0).length>0}move(t,r,n,i={}){let o=Kt(t,"center"),s=Kt(r,"halfExtents"),a=Kt(n,"delta");if(s.some(l=>l<=0))throw RangeError("Expected positive halfExtents");if(!i||typeof i!="object"||Array.isArray(i))throw TypeError("Expected move options");let{stepHeight:c=0}=i;if(!Number.isFinite(c)||c<0)throw RangeError("Invalid stepHeight");if(o.some((l,u)=>!Number.isFinite(Math.abs(l)+s[u]+Math.abs(a[u])+(u===1?c:0))))throw RangeError("Movement overflow");this.#n();let f=this.#s(o,s,a);if(c>0&&a[1]<=0&&f.contacts.some(l=>!l.normal[1])&&this.#a(o,s)){let l=this.#s(o,s,[0,c,0]),u=this.#s(l.position,s,[a[0],0,a[2]]),d=this.#s(u.position,s,[0,o[1]-l.position[1]+a[1],0]),h=d.position,p=Math.max(Math.abs(a[0]),Math.abs(a[2]));(h[0]-f.position[0])*(a[0]/p)+(h[2]-f.position[2])*(a[2]/p)>0&&this.#a(h,s)&&(f={position:h,contacts:[...l.contacts,...u.contacts,...d.contacts]})}return{...f,grounded:this.#a(f.position,s)}}};function bs(e,t,r,n,i,o,s){let a=0;for(let h=0;h<4;h++)a+=r[n+h]*i[o+h];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let h=Math.acos(a),p=Math.sin(h);f=Math.sin((1-s)*h)/p,l=Math.sin(s*h)/p}let u=0;for(let h=0;h<4;h++){let p=f*r[n+h]+c*l*i[o+h];e[t+h]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let d=1/Math.sqrt(u);for(let h=0;h<4;h++)e[t+h]*=d}function ws(e){return Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array}function Mf({path:e,times:t,values:r,interpolation:n="LINEAR"}){let i=e==="weights"?r?.length/(t.length*(n==="CUBICSPLINE"?3:1)):e==="rotation"?4:3;if(!Number.isInteger(i)||i<1||i>64)throw RangeError("Invalid morph weight width (expected 1 to 64)");if(!["position","rotation","scale","weights"].includes(e))throw RangeError("Unsupported scene track path");let o=n==="CUBICSPLINE",s=o?i*3:i;if(!o&&n!=="STEP"&&n!=="LINEAR")throw RangeError("Unsupported interpolation");if(!ws(r)||r.length!==t.length*s)throw RangeError("Invalid key value count");let a=new Float64Array(t.length),c=new Float32Array(r.length);for(let f=0;f<a.length;f++){let l=t[f];if(!Number.isFinite(l)||l<0||f>0&&l<=a[f-1])throw RangeError("Key times must be finite, nonnegative and strictly increasing");a[f]=l;let u=f*s+(o?i:0);for(let d=f*s;d<(f+1)*s;d++){let h=r[d];if(!Number.isFinite(h)||!Number.isFinite(Math.fround(h)))throw RangeError("Invalid key value");if(c[d]=h,e==="scale"&&d>=u&&d<u+i&&(!c[d]||f&&n==="LINEAR"&&Math.sign(c[d])!==Math.sign(c[d-i])))throw RangeError("Scale may not reach or cross zero")}if(e==="rotation"){let d=Math.hypot(c[u],c[u+1],c[u+2],c[u+3]);if(Math.abs(d-1)>.001)throw RangeError("Expected unit rotation quaternion");for(let h=u;h<u+4;h++)c[h]/=d}}return{path:e,time:a,keys:c,width:i,interpolation:n,stride:s}}function Ti({path:e,time:t,keys:r,width:n,interpolation:i,stride:o},s,a){let c=0,f=t.length;for(;f-c>1;){let m=c+f>>1;t[m]<=s?c=m:f=m}let l=i==="CUBICSPLINE",u=c*o+(l?n:0),d=u+o;if(i==="STEP"||f===t.length||s<=t[c]){for(let m=0;m<n;m++)a[m]=r[u+m];return}let h=t[f]-t[c],p=(s-t[c])/h;if(l){let m=p,y=1-m,x=(1+2*m)*y*y,g=m*y*y*h,v=m*m*(3-2*m),w=-m*m*y*h;for(let b=0;b<n;b++)if(a[b]=x*r[u+b]+g*r[u+n+b]+v*r[d+b]+w*r[d-n+b],!Number.isFinite(a[b])||e==="scale"&&a[b]===0)throw RangeError("Singular or non-finite cubic pose");if(e==="rotation"){let b=Math.hypot(a[0],a[1],a[2],a[3]);if(!(b>0))throw RangeError("Cubic rotation collapsed to zero");for(let E=0;E<4;E++)a[E]/=b}return}if(e==="rotation")bs(a,0,r,u,r,d,p);else for(let m=0;m<n;m++)a[m]=(1-p)*r[u+m]+p*r[d+m]}var Es=Symbol("channels"),Br=Symbol("prepareWeights");function Ri(e,t,r){if(r.weights){if(!e[Br])throw RangeError("Missing morph binding "+t);e[Br](t,r.weights)}}function Mi(e,t,r){if(!Number.isFinite(e)||typeof r!="boolean")throw RangeError("Invalid playback time or loop flag");if(!r||!t)return Math.min(t,Math.max(0,e));let n=e%t;return n<0&&(n+=t),n===t||n===0?0:n}var Vt=class{#e=new Map;#t=0;#r;constructor(t,{name:r=""}={}){if(typeof r!="string"||!Array.isArray(t)||!t.length||t.length>16384)throw TypeError("Expected named scene clip with 1 to 16384 tracks");this.#r=r;let n=1e6;for(let i of t){let{node:o,times:s}=i;if(typeof o!="string"||!o.trim())throw TypeError("Invalid target node");if(!ws(s)||!s.length||(n-=i.path==="weights"?i.values?.length:s.length*(i.interpolation==="CUBICSPLINE"?3:1))<0)throw RangeError("Invalid key count or exceeded 1000000 keys");let a=Mf(i),c=this.#e.get(o);if(c||(c={tracks:[],patch:{}},this.#e.set(o,c)),Object.hasOwn(c.patch,a.path))throw RangeError("Duplicate animation channel");c.patch[a.path]=new Float32Array(a.width),c.tracks.push(a),this.#t=Math.max(this.#t,a.time[a.time.length-1])}}get duration(){return this.#t}get name(){return this.#r}get[Es](){return this.#e}seek(t,r,{loop:n=!1}={}){let i=Mi(r,this.#t,n);for(let[o,{tracks:s,patch:a}]of this.#e){if(!t.has(o))throw RangeError("Missing animation target "+o);for(let c of s)Ti(c,i,a[c.path]);Ri(t,o,a)}for(let[o,{patch:s}]of this.#e)t.set(o,s);return i}};function Af(e,t,r,n){let i=new Map;for(let[o,s]of r??[]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a={patch:{},parts:new Map};for(let[c,f]of s.parts){if(!f.track&&!n)continue;let l=f.out.slice(),u={base:f.base,from:n?null:f.track,track:null,start:l,out:l.slice(),mixed:l.slice()};a.patch[c]=u.mixed,a.parts.set(c,u)}a.parts.size&&i.set(o,a)}for(let[o,{tracks:s}]of t[Es]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a=e.get(o),c=i.get(o)??{patch:{},parts:new Map};for(let f of s){let l=f.path;if(l==="weights"&&a.weights?.length!==f.width)throw RangeError("Invalid morph weight width at "+o);if(!c.parts.has(l)){let d=a[l],h=new Float32Array(d);c.parts.set(l,{base:d,from:null,start:h.slice(),out:h,mixed:h.slice()})}let u=c.parts.get(l);u.track=f,c.patch[l]=u.mixed}i.set(o,c)}return i}function xs(e,t,r,n,i){for(let[o,s]of t){if(!e.has(o))throw RangeError("Missing animation target "+o);for(let[a,c]of s.parts){let{from:f,track:l,base:u,start:d,mixed:h}=c;if(l?Ti(l,r,h):h.set(u),i<1){if(f&&Ti(f,n,d),a==="rotation")bs(h,0,d,0,h,0,i);else for(let p=0;p<h.length;p++)if(h[p]=(1-i)*d[p]+i*h[p],a==="scale"&&h[p]===0)throw RangeError("Blended scale is zero")}}Ri(e,o,s.patch)}for(let[o,s]of t){e.set(o,s.patch);for(let[a,c]of s.parts)c.out.set(c.mixed),i===1&&(c.from=null,c.track||(s.parts.delete(a),delete s.patch[a]));s.parts.size||t.delete(o)}}function vs(e,t){return Mi(e.t+t*e.speed,e.clip.duration,e.loop)}var Sn=class{#e;#t;#r;#n;#o=0;#s=0;constructor(t){if(typeof t?.get!="function"||typeof t?.set!="function"||typeof t?.has!="function")throw TypeError("Expected a scene");this.#e=t}get clip(){return this.#t?.clip??null}get time(){return this.#t?.t??0}get fading(){return this.#o<this.#s}get done(){let t=this.#t;return!t||!t.loop&&!this.fading&&(t.speed<0?t.t===0:t.t===t.clip.duration)}play(t,{fade:r=0,speed:n=1,at:i=n<0?t?.duration:0,loop:o=!0}={}){if(!(t instanceof Vt))throw TypeError("Expected a SceneClip");if(!Number.isFinite(r)||r<0||!Number.isFinite(n))throw RangeError("Invalid fade or speed");let s=Mi(i,t.duration,o),a=Af(this.#e,t,this.#n,this.fading),c=r&&!this.fading?this.#t:null;return xs(this.#e,a,s,c?.t??0,r?0:1),this.#t={clip:t,t:s,speed:n,loop:o},this.#r=c,this.#n=a,this.#o=0,this.#s=r,this}advance(t){if(!Number.isFinite(t)||t<0)throw RangeError("Expected elapsed seconds");if(!this.#t||!t||this.done)return this;let r=vs(this.#t,t),n=Math.min(this.#o+t,this.#s),i=this.#s?n/this.#s:1,o=this.#r&&i<1?vs(this.#r,t):0;return xs(this.#e,this.#n,r,o,i),this.#o=n,this.#t.t=r,i===1?this.#r=null:this.#r&&(this.#r.t=o),this}stop({restore:t=!1}={}){if(t&&this.#n){for(let[r,n]of this.#n){if(!this.#e.has(r))throw RangeError("Missing animation target "+r);Ri(this.#e,r,{weights:n.parts.get("weights")?.base})}for(let[r,n]of this.#n){let i={};for(let[o,s]of n.parts)i[o]=s.base;this.#e.set(r,i)}}return this.#n=this.#t=this.#r=null,this.#s=this.#o=0,this}};var Zt=1024*1024;function C(e,t,r="invalid value"){if(!e)throw new Error(`GLB ${t}: ${r}`)}function In(e,t){return C(e!==null&&typeof e=="object"&&!Array.isArray(e),t,"expected object"),e}function Ue(e,t){return In(e,t),C(e.extensions===void 0,t,"unsupported extensions"),e}function ze(e,t){return C(Array.isArray(e)&&e.length<=1e5,t,"expected array of at most 100000 entries"),e}function Mt(e,t,r=4294967295){return C(Number.isSafeInteger(e)&&e>=0&&e<=r,t,"integer out of range"),e}function Re(e,t,r){return e[Mt(t,r,e.length-1)]}function ut(e,t,r,n=!1){return C(Array.isArray(e)&&e.length===t&&e.every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&(!n||i>=0&&i<=1)),r,"invalid vector"),e}function xe(e,t){return e===void 0?t:e}function Dr(e,t,r){for(let n of t)C(e[n]===void 0,r+"."+n,"unsupported feature")}function Ff(e){C(e instanceof ArrayBuffer&&e.byteLength>=32&&e.byteLength<=128*Zt,"header","expected ArrayBuffer up to 128 MiB");let t=new DataView(e),r=d=>t.getUint32(d,!0);C(r(0)===1179937895&&r(4)===2&&r(8)===t.byteLength,"header","expected binary glTF 2.0");let n=r(12),i=n+28;C(n%4===0&&n<=8*Zt&&i<=t.byteLength&&r(16)===1313821514,"JSON chunk");let o=r(i-8);C(o%4===0&&o+i===t.byteLength&&r(i-4)===5130562,"BIN chunk");let s;try{let d=new TextDecoder("utf-8",{fatal:!0});s=JSON.parse(d.decode(new Uint8Array(e,20,n)))}catch{C(!1,"JSON chunk","invalid UTF-8 or JSON")}In(s,"document");let a=Ue(s.asset,"asset");C(a.version==="2.0"&&xe(a.minVersion,"2.0")==="2.0","asset.version","expected 2.0"),Dr(s,["cameras"],"document");let c=kf(s);C(ze(s.buffers,"buffers").length===1,"buffers","expected exactly one embedded buffer");let f=Ue(s.buffers[0],"buffers[0]");C(f.uri===void 0,"buffers[0].uri","external buffers unsupported");let l=Mt(f.byteLength,"buffers[0].byteLength",o);C(l>0&&o-l<=3,"BIN chunk","invalid buffer length");for(let d=l;d<o;d++)C(t.getUint8(i+d)===0,"BIN padding");let u=ze(s.bufferViews,"bufferViews").map((d,h)=>{let p="bufferViews["+h+"]",{buffer:m,byteLength:y,byteOffset:x=0,byteStride:g,target:v}=Ue(d,p);return C(m===0&&Mt(y,p)>0&&Mt(x,p)+y<=l,p,"buffer view out of bounds"),g!==void 0&&C(Mt(g,p,252)>=4&&g%4===0,p+".byteStride"),C(v===void 0||v===34962||v===34963,p+".target"),{data:new DataView(t.buffer,i+x,y),byteStride:g,target:v}});return{doc:s,views:u,definitions:c}}function Sf(e,t,r,n){let i=192*Zt;function o(x,g){return i-=x.BYTES_PER_ELEMENT*g,C(i>=0,"geometry","decoded geometry exceeds 192 MiB"),new x(g)}let s=ze(e.accessors,"accessors").map((x,g)=>{let v="accessors["+g+"]",{type:w,count:b,componentType:E,normalized:T=!1,byteOffset:R=0,bufferView:S}=Ue(x,v);Dr(x,["sparse"],v);let{data:A,byteStride:I,target:M}=Re(t,S,v+".bufferView"),F=w==="SCALAR"&&E!==5126,N=w==="VEC2",_=w==="SCALAR"?1:N?2:w==="VEC4"?4:w==="MAT4"?16:3,k=E===5121||E===5123,U=w==="VEC4"&&k&&T===!1;C(F?(k||E===5125)&&T===!1:["SCALAR","VEC2","VEC3","VEC4","MAT4"].includes(w)&&(E===5126&&T===!1||U||(N||w==="VEC4")&&k&&T===!0),v,"unsupported accessor type or normalization"),C(M===void 0||M===(F?34963:34962),v,"wrong bufferView target");let P=E===5121?1:E===5123?2:4,L=I===void 0?P*_:I;C(Mt(b,v)>0&&Mt(R,v)%P===0&&(A.byteOffset+R)%P===0,v,"invalid count or alignment"),C(F?I===void 0:L%4===0&&R%4===0,v,"invalid byteStride or attribute alignment"),C(L>=_*P&&R+(b-1)*L+_*P<=A.byteLength,v,"accessor out of bounds"),x.min!==void 0&&ut(x.min,_,v+".min"),x.max!==void 0&&ut(x.max,_,v+".max");let z=o(F?P===4?Uint32Array:Uint16Array:U?P===1?Uint8Array:Uint16Array:Float32Array,b*_),O=2**(8*P)-1,B=-1;for(let j=0,$=0;j<b;j++){let q=R+j*L;for(let Z=0;Z<_;Z++){let G=q+Z*P,D=E===5126?A.getFloat32(G,!0):P===4?A.getUint32(G,!0):P===2?A.getUint16(G,!0):A.getUint8(G);C(Number.isFinite(D),v,"non-finite component"),F&&C(D!==O,v,"invalid primitive restart index"),(F||U)&&(B=Math.max(B,D)),z[$++]=T?D/O:D}}return{type:w,count:b,out:z,max:B,index:F,joint:U,normalized:T,target:M,byteStride:I}}),a=new Set,c=new Set,f=new Set,l=new Set,u=16e6,d=384*Zt,h=new Map,p={color:[1,1,1],opacity:1,alphaMode:"OPAQUE",alphaCutoff:.5,metallic:1,roughness:1};function m(x,g){Ue(x,g),C(xe(x.mode,4)===4,g+".mode","only TRIANGLES supported");let v=Ue(x.attributes,g+".attributes");for(let _ of Object.keys(v))C(["POSITION","NORMAL","TANGENT","TEXCOORD_0","JOINTS_0","WEIGHTS_0"].includes(_),g+"."+_,"unsupported vertex attribute");let w=Re(s,v.POSITION,g+".POSITION");C(w.type==="VEC3"&&w.count>=3,g+".POSITION","expected at least three VEC3 positions");let b=x.material===void 0?p:Re(r,x.material,g+".material");C(!n.has(b)||v.TEXCOORD_0!==void 0,g,"texture requires TEXCOORD_0");let E=v.NORMAL===void 0?null:Re(s,v.NORMAL,g+".NORMAL"),T=v.TANGENT===void 0?null:Re(s,v.TANGENT,g+".TANGENT"),R=v.TEXCOORD_0===void 0?null:Re(s,v.TEXCOORD_0,g+".TEXCOORD_0"),S=x.indices===void 0?null:Re(s,x.indices,g+".indices");if(E&&(C(E.type==="VEC3"&&E.count===w.count,g+".NORMAL"),!a.has(E))){let _=E.out;for(let k=0;k<_.length;k+=3)C(Math.abs(_[k]*_[k]+_[k+1]*_[k+1]+_[k+2]*_[k+2]-1)<.004,g+".NORMAL","expected unit normals");a.add(E)}if(T&&(C(E&&T.type==="VEC4"&&!T.normalized&&!T.joint&&T.count===w.count,g+".TANGENT","expected NORMAL and a float VEC4 tangent per vertex"),!c.has(T))){let _=T.out;for(let k=0;k<_.length;k+=4)C(Math.abs(Math.hypot(_[k],_[k+1],_[k+2])-1)<=.001&&Math.abs(_[k+3])===1,g+".TANGENT","expected unit tangents with handedness +1 or -1");c.add(T)}R&&C(R.type==="VEC2"&&R.count===w.count,g+".TEXCOORD_0"),S&&C(S.index&&S.max<w.count,g+".indices","invalid index"),C((S?S.count:w.count)%3===0,g,"incomplete triangle");let A;if(v.JOINTS_0!==void 0||v.WEIGHTS_0!==void 0){let _=Re(s,v.JOINTS_0,g+".JOINTS_0"),k=Re(s,v.WEIGHTS_0,g+".WEIGHTS_0");if(C(_.joint&&_.count===w.count,g+".JOINTS_0","expected unsigned byte or short VEC4 per vertex"),C(k.type==="VEC4"&&!k.joint&&k.count===w.count,g+".WEIGHTS_0","expected float or normalized unsigned VEC4 per vertex"),!f.has(k)){let P=k.out;for(let L=0;L<P.length;L+=4){let z=P[L]+P[L+1]+P[L+2]+P[L+3];C(P[L]>=0&&P[L+1]>=0&&P[L+2]>=0&&P[L+3]>=0&&Math.max(P[L],P[L+1],P[L+2],P[L+3])<=1&&Math.abs(z-1)<(k.normalized?1e-6:.001),g+".WEIGHTS_0","expected nonnegative weights summing to one")}f.add(k)}let U=v.JOINTS_0+"/"+v.WEIGHTS_0;if(!l.has(U)){u-=w.count,C(u>=0,g,"skin accessor pairs exceed 16000000 vertices");let P=k.out,L=_.out;for(let z=0;z<P.length;z+=4)for(let O=z+1;O<z+4;O++)if(P[O])for(let B=z;B<O;B++)P[B]&&L[B]===L[O]&&C(!1,g+".JOINTS_0","duplicate nonzero joint influence at vertex "+z/4);l.add(U)}A={jointIndices:_.out,weights:k.out,max:_.max}}let I=[v.POSITION,v.NORMAL,v.TANGENT,v.TEXCOORD_0,x.indices].join("/"),M=h.get(I);if(!M){let _=S?S.out:o(w.count<=65535?Uint16Array:Uint32Array,w.count);if(!S)for(let k=0;k<_.length;k++)_[k]=k;M={positions:w.out,indices:_},E&&(M.normals=E.out),T&&(M.tangents=T.out),R&&(M.uvs=R.out),d-=M.positions.byteLength+M.indices.byteLength+(M.normals?.byteLength??0)+(M.tangents?.byteLength??0)+(M.uvs?.byteLength??0),C(d>=0,g,"distinct mesh layouts exceed 384 MiB"),h.set(I,M)}let F=ze(xe(x.targets,[]),g+".targets");C(F.length<=64&&(x.targets===void 0||F.length),g+".targets","expected 1 to 64 morph targets");let N=F.map((_,k)=>{let U=g+".targets["+k+"]",P=Object.keys(Ue(_,U));C(P.length,U,"empty morph target");let L={};for(let z of P){C(["POSITION","NORMAL","TANGENT"].includes(z)&&v[z]!==void 0,U,"unsupported or missing base attribute "+z);let O=Re(s,_[z],U+"."+z);C(O.type==="VEC3"&&O.count===w.count,U,"expected a VEC3 morph delta per vertex"),L[z.toLowerCase()+"s"]=O.out}return L});return{mesh:M,material:b,influences:A,deltas:N}}return{layouts:ze(e.meshes,"meshes").map((x,g)=>{let v="meshes["+g+"]";Ue(x,v);let w=ze(x.primitives,v+".primitives");C(w.length,v,"empty mesh");let b=w.map((R,S)=>m(R,v+".primitives["+S+"]")),E=-1;for(let R of b){if(!R.influences){E=null;break}E=Math.max(E,R.influences.max)}let T=b[0].deltas.length;return C(b.every(R=>R.deltas.length===T),v,"inconsistent morph target count"),x.weights!==void 0&&(C(T,v+".weights","missing morph targets"),ut(x.weights,T,v+".weights")),{parts:b,maxJoint:E,width:T,weights:x.weights}}),accessors:s}}function If(e,t,r){let n=e.byteLength;if(t==="image/png")return C(n>=33&&e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(8)===13&&e.getUint32(12)===1229472850,r,"invalid PNG header"),[e.getUint32(16),e.getUint32(20)];C(t==="image/jpeg"&&n>4&&e.getUint16(0)===65496,r,"expected embedded PNG or JPEG");for(let i=2;i+4<n;){for(C(e.getUint8(i++)===255,r,"invalid JPEG marker");i<n&&e.getUint8(i)===255;)i++;if(i+3>n)break;let o=e.getUint8(i++),s=e.getUint16(i);if(C(s>=2&&i+s<=n,r,"invalid JPEG segment"),o===192||o===193||o===194)return C(s>=8,r,"invalid JPEG frame"),[e.getUint16(i+5),e.getUint16(i+3)];if(o===218||o===217)break;i+=s}C(!1,r,"unsupported JPEG frame")}function Nf(e,t,r){let n=33554432,i=128*Zt,o=ze(xe(e.images,[]),"images").map((l,u)=>{let d="images["+u+"]",{bufferView:h,mimeType:p,uri:m}=Ue(l,d);C(m===void 0,d,"image URIs unsupported"),C(r,d,"embedded textures require async loadModel()");let{data:y,byteStride:x,target:g}=Re(t,h,d+".bufferView");C(x===void 0&&g===void 0,d,"invalid image bufferView"),i-=y.byteLength,C(i>=0,d,"encoded images exceed 128 MiB");let[v,w]=If(y,p,d);return n-=v*w,C(v&&w&&v<=8192&&w<=8192&&n>=0,d,"image dimensions exceed limits"),{data:y,width:v,height:w,mimeType:p,path:d,id:u}}),s=ze(xe(e.samplers,[]),"samplers");s.forEach((l,u)=>{let d="samplers["+u+"]";Ue(l,d),C(xe(l.wrapS,10497)===10497&&xe(l.wrapT,10497)===10497&&xe(l.minFilter,9987)===9987&&xe(l.magFilter,9729)===9729,d,"unsupported sampler; expected repeat and linear mipmapped filtering")});let a=ze(xe(e.textures,[]),"textures").map((l,u)=>{let d="textures["+u+"]";return Ue(l,d),l.sampler!==void 0&&Re(s,l.sampler,d+".sampler"),Re(o,l.source,d+".source")}),c=new Map;return{materials:ze(xe(e.materials,[]),"materials").map((l,u)=>{let d="materials["+u+"]";Ue(l,d);let{alphaMode:h="OPAQUE",alphaCutoff:p=.5}=l;C(["OPAQUE","MASK","BLEND"].includes(h),d+".alphaMode","expected OPAQUE, MASK or BLEND"),C(Number.isFinite(p)&&p>=0&&p<=1,d+".alphaCutoff","expected a number in [0, 1]");let m=Ue(xe(l.pbrMetallicRoughness,{}),d+".pbrMetallicRoughness"),y=ut(xe(m.baseColorFactor,[1,1,1,1]),4,d+".baseColorFactor",!0),[x,g]=ut([xe(m.metallicFactor,1),xe(m.roughnessFactor,1)],2,d+".metallicFactor/roughnessFactor",!0),v=ut(xe(l.emissiveFactor,[0,0,0]),3,d+".emissiveFactor",!0),w=xe(l.doubleSided,!1);C(typeof w=="boolean",d+".doubleSided");let b={color:y.slice(0,3),opacity:y[3],alphaMode:h,alphaCutoff:p,metallic:x,roughness:g,emissive:v,doubleSided:w},E=[];for(let[T,R]of[[m,"baseColorTexture"],[m,"metallicRoughnessTexture"],[l,"normalTexture"],[l,"occlusionTexture"],[l,"emissiveTexture"]]){if(T[R]===void 0)continue;let S=d+"."+R,A=Ue(T[R],S);if(C(xe(A.texCoord,0)===0,S,"only TEXCOORD_0 is supported"),R==="normalTexture"){let I=xe(A.scale,1);C(Number.isFinite(I)&&Number.isFinite(Math.fround(I)),S+".scale"),b.normalScale=I}if(R==="occlusionTexture"){let I=xe(A.strength,1);C(Number.isFinite(I)&&I>=0&&I<=1,S+".strength"),b.occlusionStrength=I}E.push({key:R,image:Re(a,A.index,S+".index")})}return E.length&&c.set(b,E),b}),bindings:c}}function Uf(e,t){if(e.matrix===void 0){let h=ut(xe(e.translation,[0,0,0]),3,t+".translation"),p=ut(xe(e.scale,[1,1,1]),3,t+".scale"),m=ut(xe(e.rotation,[0,0,0,1]),4,t+".rotation");return C(p.every(y=>Math.fround(y)!==0),t+".scale","zero scale"),C(Math.abs(Math.hypot(...m)-1)<.001,t+".rotation","expected unit quaternion"),{position:h,scale:p,rotation:m}}Dr(e,["translation","rotation","scale"],t+".matrix");let r=ut(e.matrix,16,t+".matrix");C(r[3]===0&&r[7]===0&&r[11]===0&&r[15]===1,t+".matrix","expected affine transform");let n=[0,4,8].map(h=>Math.hypot(r[h],r[h+1],r[h+2]));C(n.every(h=>Math.fround(h)>0&&Number.isFinite(Math.fround(h))),t+".matrix","invalid scale");let i=n.map((h,p)=>r.slice(4*p,4*p+3).map(m=>m/h)),o=(h,p)=>h[0]*p[0]+h[1]*p[1]+h[2]*p[2],[s,a,c]=i;C(Math.max(Math.abs(o(s,a)),Math.abs(o(s,c)),Math.abs(o(a,c)))<1e-5,t+".matrix","shear unsupported");let f=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(o(s,f)<0){n[0]*=-1;for(let h=0;h<3;h++)s[h]*=-1}let l=s[0]+a[1]+c[2],u;if(l>0)u=[a[2]-c[1],c[0]-s[2],s[1]-a[0],1+l];else{let h=s[0]>=a[1]&&s[0]>=c[2]?0:a[1]>=c[2]?1:2,p=(h+1)%3,m=(h+2)%3;u=[0,0,0,i[p][m]-i[m][p]],u[h]=1+2*i[h][h]-l,u[p]=i[h][p]+i[p][h],u[m]=i[h][m]+i[m][h]}let d=Math.hypot(...u);return{position:r.slice(12,15),scale:n,rotation:u.map(h=>h/d)}}function _f(e,t,r){let n=new Set;return ze(xe(e.skins,[]),"skins").map((i,o)=>{let s="skins["+o+"]",{joints:a,skeleton:c,inverseBindMatrices:f}=Ue(i,s);C(ze(a,s+".joints").length>0&&a.length<=65536&&new Set(a).size===a.length,s+".joints","expected 1 to 65536 unique joints");let l=Re(t,a[0],s+".joints"),u=Re(t,xe(c,l.root),s+".skeleton");for(let h of a){let p=Re(t,h,s+".joints");C(p.start>=u.start&&p.start<u.end,s+".skeleton","joints must share a common root under the skeleton")}let d;if(f!==void 0){let h=s+".inverseBindMatrices",p=Re(r,f,h);if(C(p.type==="MAT4"&&p.count>=a.length&&p.target===void 0&&p.byteStride===void 0,h,"expected tightly packed float MAT4 per joint"),!n.has(p)){try{hi(p.out)}catch(m){throw new Error("GLB "+h+": "+m.message,{cause:m})}n.add(p)}d=p.out.subarray(0,16*a.length)}return{root:l.root,joints:a,inverseBindMatrices:d}})}var Jt="KHR_lights_punctual";function Ms(e,t){let r=e.extensions;if(r===void 0)return;let n=Object.keys(In(r,t+".extensions"));return C(n.length===1&&n[0]===Jt,t+".extensions","unsupported extensions"),Ue(r[Jt],t+".extensions."+Jt)}function kf(e){for(let i of["extensionsUsed","extensionsRequired"]){if(e[i]===void 0)continue;let o=ze(e[i],i);C(o.length===1&&o[0]===Jt,i,"unsupported or duplicate extension")}let t=Ms(e,"document");if(!t&&!e.extensionsUsed&&!e.extensionsRequired)return[];C(e.extensionsUsed!==void 0,"extensionsUsed","missing "+Jt);let r="extensions."+Jt+".lights",n=ze(t?.lights,r);return C(n.length,r,"empty light list"),n.map((i,o)=>{let s=r+"["+o+"]",{type:a,color:c=[1,1,1],intensity:f=1,range:l,spot:u}=Ue(i,s);C(["directional","point","spot"].includes(a),s+".type"),ut(c,3,s+".color",!0),C(Number.isFinite(f)&&Number.isFinite(Math.fround(f))&&f>=0,s+".intensity");let d={type:a,color:c,intensity:f};if(l!==void 0&&(C(a!=="directional"&&Number.isFinite(l)&&Number.isFinite(Math.fround(l))&&Math.fround(l)>0,s+".range"),d.range=l),a==="spot"){let{innerConeAngle:h=0,outerConeAngle:p=Math.PI/4}=Ue(u,s+".spot");C(Number.isFinite(h)&&Number.isFinite(p)&&h>=0&&h<p&&p<=Math.PI/2,s+".spot","expected 0 <= innerConeAngle < outerConeAngle <= pi/2"),d.innerConeAngle=h,d.outerConeAngle=p}else Dr(i,["spot"],s);return d})}function Lf(e,t,r,n,i){let o=[],s=ze(e.nodes,"nodes"),a=new Int32Array(s.length).fill(-1),c=s.map((F,N)=>{let _="nodes["+N+"]";Dr(In(F,_),["camera"],_);let k=Ms(F,_),U=k&&Re(i,k.light,_+".extensions."+Jt+".light"),P=F.mesh===void 0?null:Re(t,F.mesh,_+".mesh");F.weights!==void 0&&(C(P?.width,_+".weights","missing morph targets"),ut(F.weights,P.width,_+".weights"));let L=ze(xe(F.children,[]),_+".children");for(let z of L)Mt(z,_+".children",s.length-1),C(a[z]===-1,_+".children","multiple parents or repeated child"),a[z]=N;return{layout:P,children:L,light:U,trs:Uf(F,_)}}),f=[];for(let F=0;F<c.length;F++)a[F]===-1&&f.push(F);let l=f.slice(),u=[];for(;l.length;){let F=l.pop(),N=c[F];N.root=a[F]===-1?F:c[a[F]].root,N.start=u.length,N.end=u.push(F);for(let _ of N.children)l.push(_)}for(let F of u.reverse())if(a[F]!==-1){let N=c[a[F]];N.end=Math.max(N.end,c[F].end)}C(u.length===c.length,"nodes","cycle in hierarchy");let d=_f(e,c,r),h=new Map;c.forEach((F,N)=>{if(e.nodes[N].skin===void 0)return;let _="nodes["+N+"].skin",k=Re(d,e.nodes[N].skin,_);C(F.layout&&F.layout.maxJoint!==null,_,"skin requires a mesh with JOINTS_0 and WEIGHTS_0 for every primitive"),C(F.layout.maxJoint<k.joints.length,_,"JOINTS_0 index out of range"),F.skin=k,h.has(F.root)||h.set(F.root,new Set),h.get(F.root).add(k.root)});let p=1e6,m=ze(xe(e.scenes,[{nodes:f}]),"scenes").map((F,N)=>{let _="scenes["+N+"]",k=ze(xe(Ue(F,_).nodes,[]),_+".nodes"),U=new Set;for(let P of k)Mt(P,_+".nodes",c.length-1),C(a[P]===-1&&!U.has(P),_,"expected unique root nodes"),U.add(P);for(let P of k){let L=h.get(P);if(L){C((p-=L.size)>=0,_,"too many skin dependencies");for(let z of L)C(U.has(z),_,"skin joints outside scene")}}return k});e.scene!==void 0&&Mt(e.scene,"scene",m.length-1);let y=Re(m,xe(n,xe(e.scene,0)),"sceneIndex"),x=Array(c.length).fill(null),g=y.slice().reverse(),v=[],w=[],b=new Map,E=1e6,T=16e6,R=384*Zt,S=1e6,A=65536,I=384*Zt;function M(F,N,_,k,U,P){let{mesh:L,material:z,influences:O}=k,B={id:F,parent:N,..._,mesh:L,material:z};if(v.push(B),P){let q=L.positions.length/3;E-=q,T-=q*k.deltas.length,R-=L.indices.byteLength+(L.uvs?.byteLength??0)+2*(L.positions.byteLength+(L.normals?.byteLength??0)+(L.tangents?.byteLength??0)),C(E>=0&&T>=0&&R>=0,F,"expanded morph exceeds scene limits"),P.parts.push({spec:B,deltas:k.deltas})}if(!U)return;S-=L.positions.length/3,A-=U.joints.length,I-=L.positions.byteLength+(L.normals?.byteLength??0)+(L.tangents?.byteLength??0)+(L.uvs?.byteLength??0)+L.indices.byteLength,C(S>=0&&A>=0&&I>=0,F,"expanded skin exceeds scene limits");let{jointIndices:j,weights:$}=O;w.push({id:F,skin:U,jointIndices:j,weights:$})}for(;g.length;){let F=g.pop(),{layout:N,children:_,trs:k,skin:U,light:P}=c[F],L=N?.parts??[],z=x[F]="node_"+F;P&&o.push({...P,node:z});let O=a[F]<0?null:x[a[F]];C(v.length+1+(L.length>1?L.length:0)<=1e5,"nodes","expanded scene exceeds 100000 nodes");let B;N?.width&&(B={parts:[],weights:e.nodes[F].weights??N.weights,width:N.width},b.set(z,B)),L.length===1?M(z,O,k,L[0],U,B):(v.push({id:z,parent:O,...k}),L.forEach((j,$)=>M(z+"_primitive_"+$,z,{},j,U,B)));for(let j=_.length-1;j>=0;j--)g.push(_[j])}return{specs:v,nodeIds:x,lights:o,skinBindings:w,morphs:b}}function As(e,t,r){let{sceneIndex:n}=Ue(t,"options"),{doc:i,views:o,definitions:s}=Ff(e),{materials:a,bindings:c}=Nf(i,o,r),{layouts:f,accessors:l}=Sf(i,o,a,c),u=Lf(i,f,l,n,s);return{...u,animations:zf(i,l,u.nodeIds,f),bindings:c}}function Pf({spec:e,deltas:t}){let r=e.mesh,n=e.mesh={...r,revision:0},i=[];for(let o of["positions","normals","tangents"]){let s=r[o];if(!s||!t.some(c=>c[o]))continue;let a=n[o]=s.slice();i.push({name:o,source:s,output:a,next:s.slice(),offsets:t.map(c=>c[o])})}return{id:e.id,mesh:n,streams:i}}function Ts(e,t){e.changed=!1;for(let{name:r,source:n,output:i,next:o,offsets:s}of e.streams){let a=r==="tangents"?4:3;for(let c=0,f=0;c<n.length;c+=a,f+=3){let l=n[c],u=n[c+1],d=n[c+2];for(let h=0;h<t.length;h++){let p=s[h],m=t[h];!p||!m||(l+=p[f]*m,u+=p[f+1]*m,d+=p[f+2]*m)}if(r!=="positions"){let h=Math.hypot(l,u,d);h?(l/=h,u/=h,d/=h):(l=n[c],u=n[c+1],d=n[c+2])}o[c]=l,o[c+1]=u,o[c+2]=d;for(let h=c;h<c+3;h++){if(!Number.isFinite(o[h]))throw RangeError("Morph outside float32 range");o[h]!==i[h]&&(e.changed=!0)}}}}function Rs(e){e.weights.set(e.next);for(let t of e.parts)if(t.changed){for(let r of t.streams)r.output.set(r.next);t.mesh.revision++,t.changed=!1}}var Ai=class extends Qe{#e=new Map;constructor(t){super();for(let[r,{parts:n,width:i,weights:o}]of t){let s={parts:n.map(Pf),weights:new Float32Array(i),next:new Float32Array(i)};if(o){s.next.set(o);for(let a of s.parts)Ts(a,s.next);Rs(s)}this.#e.set(r,s)}}get(t){let r=super.get(t),n=this.#e.get(t);return n&&(r.weights=n.weights.slice()),r}[Br](t,r){let n=this.#e.get(t);if(!n||!(Array.isArray(r)||r instanceof Float32Array||r instanceof Float64Array)||r.length!==n.weights.length)throw RangeError("Invalid morph weights for "+t);let i=n.ready;for(let o=0;o<r.length;o++){let s=r[o];if(!Number.isFinite(s)||!Number.isFinite(Math.fround(s)))throw RangeError("Invalid morph weight");n.next[o]!==Math.fround(s)&&(i=!1)}for(let o of n.parts)if(!this.has(o.id)||super.get(o.id).mesh!==o.mesh)throw RangeError("Missing morph primitive "+o.id);if(!i){if(n.ready=!1,n.next.set(r),n.weights.every((o,s)=>o===n.next[s]))for(let o of n.parts)o.changed=!1;else for(let o of n.parts)Ts(o,n.next);n.ready=!0}return n}set(t,r){if(!r||!Object.hasOwn(r,"weights"))return super.set(t,r);let{weights:n,...i}=r;if(Object.hasOwn(i,"mesh"))throw TypeError("Cannot replace mesh and morph weights together");let o=this[Br](t,n);super.set(t,i);for(let s of o.parts)s.changed&&super.set(s.id,{mesh:s.mesh});return Rs(o),this}remove(t){super.remove(t);for(let r of this.#e.keys())this.has(r)||this.#e.delete(r);return this}};function Fs({specs:e,nodeIds:t,lights:r,animations:n,skinBindings:i,morphs:o},s){let a=o.size?new Ai(o):new Qe;for(let c of e)a.add(c);for(let{id:c,skin:f,jointIndices:l,weights:u}of i)a.attachSkin(c,{joints:f.joints.map(d=>t[d]),inverseBindMatrices:f.inverseBindMatrices,jointIndices:l,weights:u});return a.update(),{scene:a,nodeIds:t,lights:r,animations:n,dispose:s}}function Ss(e,t={}){return Fs(As(e,t,!1),()=>{})}async function Nn(e,t={}){let r=As(e,t,!0),n=new Map;function i(){for(let o of n.values())o.close();n.clear()}try{let o=new Map;for(let{material:s}of r.specs)for(let{image:a}of r.bindings.get(s)??[])o.has(a)||(C(typeof globalThis.createImageBitmap=="function",a.path,"createImageBitmap unavailable"),o.set(a,new Blob([a.data],{type:a.mimeType})));for(let[s,a]of o){let c=await globalThis.createImageBitmap(a,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(f=>{throw new Error("GLB "+s.path+": image decode failed",{cause:f})});n.set(s.id,c),C(c.width===s.width&&c.height===s.height,s.path,"decoded dimensions differ from header")}for(let[s,a]of r.bindings)for(let{key:c,image:f}of a)n.has(f.id)&&(s[c]=n.get(f.id));return Fs(r,i)}catch(o){throw i(),o}}function zf(e,t,r,n){let i=[],o=1e6,s=16384;for(let[a,c]of ze(xe(e.animations,[]),"animations").entries()){let f="animations["+a+"]",{name:l="",samplers:u,channels:d}=Ue(c,f);C(typeof l=="string",f+".name"),C(ze(d,f+".channels").length>0&&(s-=d.length)>=0,f+".channels","expected 1 to 16384 total channels");let h=ze(u,f+".samplers").map((y,x)=>{let g=f+".samplers["+x+"]",{input:v,output:w,interpolation:b="LINEAR"}=Ue(y,g);C(["LINEAR","STEP","CUBICSPLINE"].includes(b),g,"unsupported interpolation");let E=Re(t,v,g+".input"),T=Re(t,w,g+".output");return C(E.type==="SCALAR"&&!E.index&&E.target===void 0&&E.byteStride===void 0,g,"expected tightly packed float times"),C((T.type==="VEC3"||T.type==="VEC4"||T.type==="SCALAR")&&!T.index&&!T.joint&&!T.normalized&&T.target===void 0&&T.byteStride===void 0&&(T.type==="SCALAR"?T.count%(E.count*(b==="CUBICSPLINE"?3:1))===0:E.count*(b==="CUBICSPLINE"?3:1)===T.count),g,"invalid animation output type or count for interpolation"),{times:E.out,values:T.out,interpolation:b,scalar:T.type==="SCALAR"}}),p=[],m=[];for(let[y,x]of d.entries()){let g=f+".channels["+y+"]",{sampler:v,target:w}=Ue(x,g),b=Re(h,v,g+".sampler"),{node:E,path:T}=Ue(w,g+".target"),R=Re(e.nodes,E,g+".target.node");C(R.matrix===void 0,g,"animated node must use TRS"),C(["translation","rotation","scale","weights"].includes(T),g+".target.path","unsupported animation path");let S=b.times.length*(b.interpolation==="CUBICSPLINE"?3:1),A=T==="weights",I=A?n[R.mesh]?.width:T==="rotation"?4:3;C(!A||I,g+".target.path","missing morph targets"),C(A===b.scalar&&b.values.length===S*I,g,"wrong output width"),C((o-=A?b.values.length:S)>=0,g,"animation exceeds 1000000 keys"),(r[E]===null?m:p).push({...b,node:"node_"+E,path:T==="translation"?"position":T})}try{m.length&&new Vt(m,{name:l}),p.length&&i.push(new Vt(p,{name:l}))}catch(y){throw new Error("GLB "+f+": "+y.message,{cause:y})}}return i}function vt(e,t,r,n){if(!Number.isSafeInteger(e)||e<t||e>r)throw new RangeError(n+" must be an integer in ["+t+", "+r+"]");return e}function Cr(e,t){if(!e||typeof e!="object"||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw new TypeError(t+" must be an object");return e}function Fi(e){if(typeof e!="string"||!e.trim()||e.length>64||e in Object.prototype||e==="prototype")throw new TypeError("Invalid action name");return e}function Un(e){if(!Number.isFinite(e))throw new TypeError("Expected finite action value");return Math.max(-1,Math.min(1,e))}function Is(e){let t={},r=Object.keys(Cr(e,"Actions"));vt(r.length,0,32,"Action count");for(let n of r){let i=Un(e[Fi(n)]);t[n]=(Math.sign(i)*Math.round(Math.abs(i)*32767)||0)/32767}return Object.freeze(t)}function Bf(e,t){let{version:r,ticks:n,names:i,data:o}=Cr(e,"Replay");if(r!==1||e.hz!==t)throw new TypeError("Incompatible replay version or tick rate");if(vt(n,0,216e3,"Replay ticks"),!Array.isArray(i)||!Array.isArray(o))throw new TypeError("Invalid replay arrays");vt(i.length,0,32,"Replay channels");let s=[];for(let l of i){if(s.includes(Fi(l)))throw new TypeError("Duplicate replay channel");s.push(l)}vt(o.length,n,n*(1+2*s.length),"Replay data length");let a=new Int16Array(o.length),c=0;function f(l,u){let d=vt(o[c],l,u,"Replay word "+c);return a[c++]=d,d}for(let l=0;l<n;l++){let u=f(0,s.length),d=0;for(let h=0;h<u;h++){let p=1<<f(0,s.length-1);if(d&p)throw new TypeError("Repeated action in replay tick");d|=p,f(-32767,32767)}}if(c!==o.length)throw new TypeError("Trailing replay data");return{tape:a,channels:s,ticks:n}}var Rr=class{#e;#t;#r;#n;#o=0;#s=0;#a=0;#m;#u;#f=[];#c=0;#h=0;#d=null;#l;#i=null;#p=0;#g;#y=null;#v=!1;#x=!1;#b=!1;#w=!1;constructor({step:t,render:r,hz:n,maxSteps:i=8,capacity:o=3600,playback:s,frames:a=globalThis}={}){if(typeof t!="function"||r!==void 0&&typeof r!="function")throw new TypeError("Expected step and optional render functions");if(this.#e=t,this.#t=r,this.#r=vt(n===void 0?s?.hz??60:n,1,1e3,"hz"),this.#n=vt(i,1,1e4,"maxSteps"),this.#m=vt(o,0,216e3,"capacity"),this.#l=a,s!==void 0){let{tape:c,channels:f,ticks:l}=Bf(s,this.#r);this.#u=c,this.#f=f,this.#d=l}else this.#u=new Int16Array(Math.min(1024,o*65))}get tick(){return this.#o}get hz(){return this.#r}get alpha(){return this.#s}get dropped(){return this.#a}get running(){return this.#v}get paused(){return this.#x}get disposed(){return this.#w}get done(){return this.#d===this.#o}get truncated(){return this.#h<this.#o}#T(){if(this.#w)throw new Error("Runtime disposed")}#E(t){if(this.#o>=this.#m||this.truncated)return;let r=Object.keys(t),n=this.#c+1+2*r.length;if(n>this.#u.length){let o=new Int16Array(Math.min(this.#m*65,Math.max(n,2*this.#u.length)));o.set(this.#u),this.#u=o}let i=this.#c;this.#u[i++]=r.length;for(let o of r){let s=this.#f.indexOf(o);if(s<0){if(this.#f.length===32)return;s=this.#f.push(o)-1}this.#u[i++]=s,this.#u[i++]=Math.round(t[o]*32767)}this.#c=i,this.#h++}#A(){let t={},r=this.#c,n=this.#u[r++];for(let i=0;i<n;i++)t[this.#f[this.#u[r++]]]=this.#u[r++]/32767;return Object.freeze(t)}recording(){return this.#T(),{version:1,hz:this.#r,ticks:this.#h,names:this.#f.slice(),data:Array.from(this.#u.subarray(0,this.#c))}}advance(t,r={}){if(this.#T(),this.#b)throw new Error("Runtime cannot advance recursively");if(!Number.isFinite(t)||t<0||t>Number.MAX_SAFE_INTEGER/this.#r)throw new RangeError("Invalid elapsed seconds");if(this.#x||this.done)return 0;this.#b=!0;let n=this.#o,i=this.#p;try{let o=typeof r=="function",s=this.#d===null&&!o?Is(r):null,a=this.#s+t*this.#r,c=Math.floor(a+1e-9);this.#s=Math.max(0,a-c);let f=Math.min(c,this.#n);this.#a+=(c-f)/this.#r;for(let l=0;l<f&&!this.done&&i===this.#p;l++){let u=this.#d!==null?this.#A():s??Is(r(this.#o));if(i!==this.#p)break;this.#e(1/this.#r,u,this.#o),this.#w||(this.#d===null?this.#E(u):(this.#c+=1+2*this.#u[this.#c],this.#h++)),this.#o++}return this.done&&(this.#s=0),i===this.#p&&this.#t?.(this.#s),this.done&&this.stop(),this.#o-n}finally{this.#b=!1}}#F(){this.#p++,this.#y=null,this.#i!==null&&this.#l.cancelAnimationFrame(this.#i),this.#i=null}#M(){if(!this.#v||this.#x||this.#i!==null)return;let t=this.#p;try{this.#i=this.#l.requestAnimationFrame(r=>{if(t===this.#p){this.#i=null;try{if(!Number.isFinite(r))throw new RangeError("Invalid frame timestamp");let n=this.#y===null?0:Math.max(0,r-this.#y)*.001;this.#y=r,this.advance(n,this.#g)}catch(n){throw this.stop(),n}this.#M()}})}catch(r){throw this.stop(),r}}start(t){if(this.#T(),!(this.#v||this.done)){if(t!==void 0&&typeof t!="function")throw new TypeError("Expected an action provider");if(typeof this.#l?.requestAnimationFrame!="function"||typeof this.#l.cancelAnimationFrame!="function")throw new Error("Animation frames unavailable. Use advance() or supply frames.");this.#g=t,this.#v=!0,this.#M()}}stop(){this.#v=!1,this.#g=void 0,this.#F()}pause(){this.#T(),this.#x=!0,this.#F()}resume(){this.#T(),this.#x=!1,this.#M()}dispose(){this.#w||(this.stop(),this.#w=!0,this.#x=!1,this.#e=this.#t=this.#l=this.#u=null,this.#f=[])}};function Ns({keys:e={},buttons:t={},axes:r={},touch:n={},target:i=globalThis.window,gamepad:o=0,deadzone:s=.15,preventDefault:a=!0}={}){if(!Number.isFinite(s)||s<0||s>=1)throw new RangeError("deadzone must be in [0, 1)");if(vt(o,0,255,"Gamepad index"),typeof a!="boolean")throw new TypeError("Expected boolean preventDefault");let c=new Set,f=new Map,l={},u=[],d=i?.document,h=!1,p=!0;function m(M){let F=typeof M=="string"?{[M]:1}:Cr(M,"Binding"),N=Object.entries(F);if(!N.length)throw new TypeError("Empty action binding");for(let[_,k]of N)if(l[Fi(_)]=0,Un(k)!==k)throw new RangeError("Action weight outside [-1, 1]");return N}function y(M,F=!1){let N=new Map;for(let[_,k]of Object.entries(Cr(M,"Bindings"))){if(!_.trim()||_.length>64)throw new TypeError("Invalid input code");if(F&&String(vt(Number(_),0,255,"Control index"))!==_)throw new TypeError("Invalid control index");N.set(_,m(k))}return N}let x=y(e),g=y(t,!0),v=y(r,!0),w=Array.isArray(n)?n.map(({element:M,action:F})=>[M,m(F)]):Object.entries(Cr(n,"Touch targets")).map(([M,F])=>[F,m(M)]),b=new Map;for(let[M,F]of w){b.has(M)||b.set(M,[]);for(let N of F)b.get(M).push(N)}vt(Object.keys(l).length,0,32,"Action count");function E(){c.clear();for(let[M,{element:F}]of f)try{F.hasPointerCapture?.(M)&&F.releasePointerCapture(M)}catch{}f.clear()}function T(){if(!h){h=!0,E();for(let[M,F,N]of u)M.removeEventListener(F,N);u.length=0}}function R(M,F,N){if(typeof M?.addEventListener!="function"||typeof M.removeEventListener!="function")throw new TypeError("Expected event target for "+F);M.addEventListener(F,N),u.push([M,F,N])}let S=()=>!h&&p&&!d?.hidden,A=M=>f.delete(M.pointerId);try{R(i,"blur",()=>{p=!1,E()}),R(i,"focus",()=>{p=!0}),d&&R(d,"visibilitychange",E),R(i,"keydown",M=>{!S()||!x.has(M.code)||M.defaultPrevented||M.ctrlKey||M.altKey||M.metaKey||M.target?.isContentEditable||M.target?.closest?.("input,select,textarea,button")||(a&&M.preventDefault(),M.repeat||c.add(M.code))}),R(i,"keyup",M=>c.delete(M.code)),R(i,"pointerup",A),R(i,"pointercancel",A);for(let[M,F]of b){R(M,"pointerdown",N=>{if(!(!S()||N.button!==0||f.size>=32)){a&&N.preventDefault(),f.set(N.pointerId,{element:M,pairs:F});try{M.setPointerCapture?.(N.pointerId)}catch{}}});for(let N of["pointerup","pointercancel","lostpointercapture"])R(M,N,A)}}catch(M){throw T(),M}function I(){let M={...l};if(!S())return M;function F(N,_){for(let[k,U]of N)M[k]+=_*U}for(let N of c)F(x.get(N),1);for(let{pairs:N}of f.values())F(N,1);if(g.size||v.size){let N;try{N=i.navigator?.getGamepads?.()?.[o]}catch{}if(N&&N.connected!==!1){for(let[_,k]of g){let U=N.buttons?.[_],P=U?.value??(U?.pressed?1:0);Number.isFinite(P)&&F(k,Math.max(0,Un(P)))}for(let[_,k]of v){let U=N.axes?.[_];Number.isFinite(U)&&Math.abs(U)>s&&F(k,Math.sign(U)*(Math.min(1,Math.abs(U))-s)/(1-s))}}}for(let N of Object.keys(M))M[N]=Un(M[N]);return M}return Object.assign(I,{dispose:T})}var _n=class{#e=new Map;#t=0;#r;#n=Symbol();constructor(t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected a positive byte budget");this.#r=t}get bytes(){return this.#t}get size(){return this.#e.size}get budget(){return this.#r}has(t){return this.#e.has(t)}get(t){let r=this.#e.get(t);if(r)return this.#n!==t&&(this.#e.delete(t),this.#e.set(t,r),this.#n=t),r.resource}add(t,r,n,i){if(this.#e.has(t))throw Error("Resource already resident");if(r==null||typeof i!="function")throw TypeError("Expected a resource and a disposal callback");if(!Number.isSafeInteger(n)||n<1)throw RangeError("Expected a positive resource size");for(;this.size&&this.#t>this.#r-n;)this.delete(this.#e.keys().next().value);return this.#e.set(t,{resource:r,bytes:n,dispose:i}),this.#n=t,this.#t+=n,r}delete(t){let r=this.#e.get(t);return r?(this.#e.delete(t),(Object.is(this.#n,t)||this.#n===t)&&(this.#n=Symbol()),this.#t-=r.bytes,r.dispose(r.resource),!0):!1}clear(){let t=[];for(let r of[...this.#e.keys()])try{this.delete(r)}catch(n){t.push(n)}if(t.length)throw new AggregateError(t,"Resource disposal failed")}};function be(e,t,r){if(e)return;let n=new TypeError(t+" "+r);throw n.path=t,n}function Qt(e,t,r){be(e&&typeof e=="object"&&!Array.isArray(e)&&[null,Object.prototype].includes(Object.getPrototypeOf(e)),t,"must be an object");for(let n of Object.keys(e))be(r.includes(n),t+"."+n,"is unknown")}function er(e,t,r=-1/0,n=1/0){return be(Array.isArray(e)&&e.length===3&&Array.from(e).every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&i>=r&&i<=n),t,"must contain three valid components"),[...e]}function Df(e,t){return be(typeof e=="string"&&e.trim().length>0&&e.length<=128,t,"must be a nonempty ID up to 128 characters"),e}function kn(e,t,r){return be(e.has(t),r,"references an unknown ID"),e.get(t)}function Si(e,t,r,n){let i="$."+t,o=new Map;be(Array.isArray(e)&&e.length<=r,i,"must be an array of at most "+r+" items");for(let s=0;s<e.length;s++){let a=e[s],c=i+"["+s+"]",f=Df(a?.id,c+".id");be(!o.has(f),c+".id","is duplicated"),o.set(f,n(a,c))}return o}function Cf(e){Qt(e,"$.camera",["eye","target","up","near","far","fov"]);let t=er(e.eye===void 0?[0,2,6]:e.eye,"$.camera.eye"),r=er(e.target===void 0?[0,0,0]:e.target,"$.camera.target"),n=er(e.up===void 0?[0,1,0]:e.up,"$.camera.up"),[i,o,s]=t.map((u,d)=>u-r[d]);be(Math.hypot(i,o,s)>1e-6,"$.camera.eye","must differ from target"),be(Math.hypot(o*n[2]-s*n[1],s*n[0]-i*n[2],i*n[1]-o*n[0])>1e-6,"$.camera.up","must be independent of view direction");let{near:a=.05,far:c=500,fov:f=Math.PI/3}=e;be(Number.isFinite(a)&&a>0,"$.camera.near","must be positive"),be(Number.isFinite(c)&&c>a,"$.camera.far","must be beyond near"),be(Number.isFinite(f)&&f>0&&f<Math.PI,"$.camera.fov","must be in (0, pi) radians");let l={eye:t,target:r,up:n,near:a,far:c,fov:f};try{Rt(l,1)}catch(u){be(!1,"$.camera",u.message)}return l}function Us(e){Qt(e,"$",["format","meshes","materials","nodes","camera","lights"]),be(e.format==="ag-scene-1","$.format","must be ag-scene-1");let t=Cf(e.camera===void 0?{}:e.camera),r=2e6,n=Si(e.meshes,"meshes",4096,(p,m)=>{if(p.type==="box"){Qt(p,m,["id","type","size"]);let g=er(p.size===void 0?[1,1,1]:p.size,m+".size",1e-6);return be((r-=24)>=0,m,"exceeds geometry budget"),pn(...g)}be(p.type==="sphere",m+".type","must be box or sphere"),Qt(p,m,["id","type","radius","segments"]);let{radius:y=1,segments:x=32}=p;return be(Number.isFinite(y)&&y>=1e-6&&Number.isFinite(Math.fround(y)),m+".radius","must be positive"),be(Number.isInteger(x)&&x>=4&&x<=128,m+".segments","must be an integer in [4,128]"),be((r-=(x+1)**2)>=0,m,"exceeds geometry budget"),mn(y,x)}),i=Si(e.materials===void 0?[]:e.materials,"materials",4096,(p,m)=>{Qt(p,m,["id","color","metallic","roughness","emissive","doubleSided","alphaMode","opacity","alphaCutoff"]);let{id:y,...x}=p;p.color!==void 0&&(x.color=er(p.color,m+".color",0,1)),p.emissive!==void 0&&(x.emissive=er(p.emissive,m+".emissive",0));for(let g of["roughness","metallic","opacity","alphaCutoff"])p[g]!==void 0&&be(Number.isFinite(p[g])&&p[g]>=0&&p[g]<=1,m+"."+g,"must be in [0,1]");return p.alphaMode!==void 0&&be(["OPAQUE","MASK","BLEND"].includes(p.alphaMode),m+".alphaMode","must be OPAQUE, MASK or BLEND"),p.doubleSided!==void 0&&be(typeof p.doubleSided=="boolean",m+".doubleSided","must be boolean"),x}),o=Si(e.nodes,"nodes",1e5,(p,m)=>{Qt(p,m,["id","parent","position","rotation","scale","visible","mesh","material","solid"]);let{mesh:y,material:x,solid:g=!1,...v}=p;return be(typeof g=="boolean",m+".solid","must be boolean"),y!==void 0&&(v.mesh=kn(n,y,m+".mesh")),x!==void 0&&(v.material=kn(i,x,m+".material")),g&&be(!!v.mesh,m+".mesh","is required on solid nodes"),{spec:v,path:m,solid:g,children:[]}}),s=[];for(let p of o.values()){let m=p.spec.parent;m==null?s.push(p):kn(o,m,p.path+".parent").children.push(p)}let a=new Qe,c=new Gt;for(let p=0;p<s.length;p++){let{spec:m,path:y,children:x}=s[p];try{a.add(m)}catch(g){be(!1,y,g.message)}for(let g of x)s.push(g)}if(s.length!==o.size){let p=new Set(s),m=Array.from(o.values()).find(y=>!p.has(y));be(!1,m.path+".parent","belongs to a cycle or its descendants")}a.update();let f=e.lights===void 0?[]:e.lights;be(Array.isArray(f)&&f.length<=16,"$.lights","must be an array of at most 16 lights");let l=Array.from(f,(p,m)=>{let y="$.lights["+m+"]";Qt(p,y,["type","node","position","direction","color","intensity","range","innerConeAngle","outerConeAngle"]),p.node!==void 0&&kn(o,p.node,y+".node");let x={...p};for(let g of["position","direction","color"])p[g]!==void 0&&(x[g]=er(p[g],y+"."+g));try{En([x])}catch(g){be(!1,y,g.message)}return x}),u=s.filter(p=>p.solid).map(p=>p.spec.id),d=new WeakMap;function h(){let p=[];for(let m of u){if(!a.has(m))continue;let{mesh:y}=a.get(m);if(!y)continue;let x=a.worldMatrix(m),g=d.get(y);if(!g){let T=[1/0,1/0,1/0],R=[-1/0,-1/0,-1/0];y.positions.forEach((S,A)=>{let I=A%3;T[I]=Math.min(T[I],S),R[I]=Math.max(R[I],S)}),g={center:T.map((S,A)=>(S+R[A])/2),half:T.map((S,A)=>(R[A]-S)/2)},d.set(y,g)}let{center:v,half:w}=g,b=[],E=[];for(let T=0;T<3;T++){let R=x[12+T]+x[T]*v[0]+x[T+4]*v[1]+x[T+8]*v[2],S=Math.abs(x[T])*w[0]+Math.abs(x[T+4])*w[1]+Math.abs(x[T+8])*w[2];b.push(R-S),E.push(R+S),be(Number.isFinite(b[T])&&Number.isFinite(E[T])&&b[T]<E[T],o.get(m).path,"has unrepresentable collision bounds")}p.push({id:m,min:b,max:E})}c.clear();for(let m of p)c.add(m)}return h(),{scene:a,physics:c,camera:t,lights:l,rebuildColliders:h}}var _s=`
@group(0) @binding(7) var agProbe:texture_2d_array<f32>;
@group(0) @binding(8) var agProbeSampler:sampler;
fn agLatLong(d:vec3f)->vec2f {
  var phi=sign(d.z)*1.57079632679;
  if(abs(d.x)>=1e-7){phi=atan2(d.z,d.x);}
  return vec2f(.5+phi*.15915494309,acos(clamp(d.y,-1.,1.))*.31830988618);
}
fn agLayer(uv:vec2f,layer:i32)->vec3f {
  return textureSampleLevel(agProbe,agProbeSampler,uv,layer,0.).rgb;
}
fn agEnvironment(n:vec3f,v:vec3f,color:vec3f,metal:f32,rough:f32)->vec3f {
  let last=i32(textureNumLayers(agProbe))-2;
  let diffuse=agLayer(agLatLong(n),last);
  let uv=agLatLong(reflect(-v,n));
  let level=saturate(rough)*f32(last);
  let spec=mix(agLayer(uv,i32(floor(level))),agLayer(uv,i32(ceil(level))),fract(level));
  let dims=vec2f(textureDimensions(agProbe,0));
  let lut=(saturate(vec2f(dot(n,v),rough))*(dims-1.)+.5)/dims;
  let ab=agLayer(lut,last+1).rg;
  let response=mix(vec3f(.04),color,metal)*ab.x+ab.y;
  return diffuse*color*(1.-metal)*(1.-response)+spec*response;
}`;function Ii(e){if(e==null)return 0;let{size:t,levels:r,data:n}=e;if(!Number.isInteger(t)||t<8||t>256||t&t-1||!Number.isInteger(r)||r<2||r>16||!(n instanceof Float32Array)||n.length!==6*t*t*(r+1))throw RangeError("Expected a baked environment");for(let i=0;i<n.length;i++)if(!(n[i]>=0&&n[i]<=65504))throw RangeError("Environment channels must be in [0,65504]");return 16*t*t*(r+1)}function Of(e,t){let r=new Uint16Array(t/2),n=new Uint32Array(e.buffer,e.byteOffset,e.length),i=new Float32Array(1),o=new Uint32Array(i.buffer),s=0;for(let a=0;a<e.length;){for(let c=0;c<3;c++,a++)if(e[a]<2**-14)i[0]=.5+e[a],r[s++]=o[0]-1056964608;else{let f=n[a];r[s++]=(f+4095+(f>>13&1)>>13)-114688}r[s++]=15360}return r}function ks(e,{size:t,levels:r,data:n}){let i=Ii({size:t,levels:r,data:n}),o=[2*t,t,r+1],s=e.createTexture({size:o,format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});try{e.queue.writeTexture({texture:s},Of(n,i),{bytesPerRow:t*16,rowsPerImage:t},o);let a=e.createSampler({addressModeU:"repeat",minFilter:"linear",magFilter:"linear"});return{entries:[{binding:7,resource:s.createView({dimension:"2d-array"})},{binding:8,resource:a}],bytes:i,payloadBytes:i,dispose:()=>s.destroy()}}catch(a){throw s.destroy(),a}}var Gf=`
struct Vertex {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
  @location(1) @interpolate(flat) level: u32,
}
@vertex fn fullscreen(@builtin(vertex_index) i: u32, @builtin(instance_index) level: u32) -> Vertex {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Vertex(vec4f(uv * vec2f(2,-2) + vec2f(-1,1), 0, 1), uv, level);
}
@group(0) @binding(0) var linearSampler: sampler;
@group(0) @binding(1) var source: texture_2d<f32>;
@group(0) @binding(2) var auxiliary: texture_2d<f32>;
@group(0) @binding(3) var velocity: texture_2d<f32>;
@fragment fn accumulate(v: Vertex) -> @location(0) vec4f {
  let p = vec2i(v.position.xy);
  let size = vec2i(textureDimensions(source));
  let motion = textureLoad(velocity, p, 0);
  let current = textureLoad(source, p, 0).rgb;
  // A transparent fragment cannot supply a single depth for the composite.
  let fresh = vec4f(current, motion.w);
  let prev = v.uv - motion.xy;
  if (v.level == 0u || motion.z < 0. || any(prev < vec2f(0)) || any(prev >= vec2f(1))) {
    return fresh;
  }
  let speed = length(motion.xy * vec2f(size));
  let depth = textureLoad(auxiliary, min(vec2i(prev * vec2f(size)), size-1), 0).a;
  // Keep subpixel coverage at rest, but reject disocclusions during motion.
  if (depth < 0. || (speed > .1 && abs(depth-motion.z) > .025*max(.0001,max(depth,motion.z)))) {
    return fresh;
  }
  var lo = current;
  var hi = current;
  for (var x = -1; x <= 1; x++) {
    for (var y = -1; y <= 1; y++) {
      let c = textureLoad(source, clamp(p+vec2i(x,y),vec2i(0),size-1), 0).rgb;
      lo = min(lo,c);
      hi = max(hi,c);
    }
  }
  let prior = clamp(textureSampleLevel(auxiliary,linearSampler,prev,0).rgb,lo,hi);
  let weight = f32(v.level)/f32(v.level+1u) * clamp(1.-speed*.055,.15,1.);
  return vec4f(mix(current,prior,weight),motion.w);
}
override exposure: f32 = 1;
override bloom: f32 = 0;
override threshold: f32 = 1;
override occlusion: f32 = 0;
override sharpen: f32 = 0;
override contrast: f32 = 1;
override saturation: f32 = 1;
override vignette: f32 = 0;

fn sampleLight(at: vec2f, t: f32) -> vec3f {
  let c = textureSampleLevel(source, linearSampler, at, 0).rgb;
  if (t == 0) { return c; }
  let brightness = max(c.r, max(c.g, c.b));
  let knee = max(0.0001, t * 0.5);
  let soft = clamp(brightness - t + knee, 0., 2. * knee);
  let contribution = max(brightness - t, soft * soft / (4. * knee));
  return c * (contribution / max(0.0001, brightness));
}
@fragment fn reduce(v: Vertex) -> @location(0) vec4f {
  let t = select(0., threshold, v.level == 0u);
  let d = 0.5 / vec2f(textureDimensions(source));
  let e = vec2f(d.x, -d.y);
  let c = sampleLight(v.uv+d,t) + sampleLight(v.uv-d,t)
        + sampleLight(v.uv+e,t) + sampleLight(v.uv-e,t);
  return vec4f(min(c * 0.25, vec3f(8192)), 1);
}
@fragment fn expand(v: Vertex) -> @location(0) vec4f {
  let d = 1. / vec2f(textureDimensions(source));
  var c = vec3f(0);
  for (var i = -1; i <= 1; i++) {
    for (var j = -1; j <= 1; j++) {
      let weight = f32((2-abs(i)) * (2-abs(j)));
      c += textureSampleLevel(source, linearSampler, v.uv + vec2f(f32(i),f32(j))*d, 0).rgb * weight;
    }
  }
  return vec4f(c / 16., 0);
}
// Opposing reciprocal-depth samples cancel planar slopes (see post.js).
fn cavity(p: vec2i, d: vec2i, size: vec2i, z: f32) -> f32 {
  if (any(p < abs(d)) || any(p+abs(d) >= size)) { return 0.; }
  let pairZ = vec2f(textureLoad(source,p+d,0).w,textureLoad(source,p-d,0).w);
  if (min(pairZ.x,pairZ.y) <= 0.) { return 0.; }
  let delta = z/pairZ-1.;
  let jump = max(abs(delta.x),abs(delta.y));
  return smoothstep(.002,.026,delta.x+delta.y)*(1.-smoothstep(.04,.14,jump));
}
@fragment fn resolve(v: Vertex) -> @location(0) vec4f {
  var c = textureSampleLevel(source, linearSampler, v.uv, 0).rgb;
  let p = vec2i(v.position.xy);
  let size = vec2i(textureDimensions(source));
  if (sharpen > 0.) {
    let a = textureLoad(source,max(p-vec2i(1,0),vec2i(0)),0).rgb;
    let b = textureLoad(source,min(p+vec2i(1,0),size-1),0).rgb;
    let l = textureLoad(source,max(p-vec2i(0,1),vec2i(0)),0).rgb;
    let r = textureLoad(source,min(p+vec2i(0,1),size-1),0).rgb;
    let lo = min(c,min(min(a,b),min(l,r)));
    let hi = max(c,max(max(a,b),max(l,r)));
    c = clamp(c+sharpen*(c-.25*(a+b+l+r)),lo,hi);
  }
  if (occlusion > 0.) {
    let z = textureLoad(source,p,0).w;
    if (z > 0.) {
      let radius = max(1,i32(floor(f32(size.y)/240.+.5)));
      var shade = 0.;
      for (var i = 0; i < 2; i++) {
        let d = radius*(1+2*i);
        shade += cavity(p,vec2i(d,0),size,z)+cavity(p,vec2i(0,d),size,z)
               + cavity(p,vec2i(d,d),size,z)+cavity(p,vec2i(d,-d),size,z);
      }
      c *= 1.-.045*occlusion*shade*(1.-smoothstep(.65,2.,max(c.r,max(c.g,c.b))));
    }
  }
  if (bloom > 0.) {
    c += (bloom / f32(max(v.level,1u))) * textureSampleLevel(auxiliary, linearSampler, v.uv, 0).rgb;
  }
  c = clamp(c * exposure, vec3f(0), vec3f(16384));
  c = saturate(c * (2.51*c + 0.03) / (c * (2.43*c + 0.59) + 0.14));
  if (contrast != 1.) { c += 2.*(contrast-1.)*c*(1.-c)*(c-.5); }
  if (saturation != 1.) { c = saturate(mix(vec3f(dot(c,vec3f(.2126,.7152,.0722))),c,saturation)); }
  if (vignette > 0.) {
    let q = v.uv*2.-1.;
    c *= 1.-.65*vignette*smoothstep(.15,2.,dot(q,q));
  }
  return vec4f(select(12.92*c, 1.055*pow(c, vec3f(1./2.4))-0.055, c >= vec3f(0.0031308)), 1);
}`,Ni=bn;async function Ls(e,t,r){let n=Ni(r);if(!n)return null;let{exposure:i,bloom:o,threshold:s,levels:a,maxBytes:c,taa:f}=n,{occlusion:l,sharpen:u,contrast:d,saturation:h,vignette:p}=n,m="rgba16float",y=e.createShaderModule({code:Gf}),x=e.createSampler({minFilter:"linear",magFilter:"linear"}),g={srcFactor:"one",dstFactor:"one"};function v(B,j,$={}){return e.createRenderPipelineAsync({layout:"auto",vertex:{module:y,entryPoint:"fullscreen"},fragment:{module:y,entryPoint:B,constants:$,targets:[j]}})}let[w,b,E,T]=await Promise.all([v("resolve",{format:t},{exposure:i,bloom:o,occlusion:l,sharpen:u,contrast:d,saturation:h,vignette:p}),o&&v("reduce",{format:m},{threshold:s}),o&&a>1&&v("expand",{format:m,blend:{color:g,alpha:g}}),f&&v("accumulate",{format:m})]),R=[],S=[],A,I,M,F=0;function N(){M=void 0,F=0}function _(B,j,$,q,Z){M&&M[3]*B[3]+M[7]*B[7]+M[11]*B[11]<.8&&N();let[G,D]=Ot[F%Ot.length],J=G/(16*j),ee=D/(16*$),K=new Float32Array(20);K.set(M??B),K.set([1/j,1/$,J,-ee],16),q(Z,K);let ne=B.slice();for(let ie=0;ie<16;ie+=4)ne[ie]+=2*J*B[ie+3],ne[ie+1]+=2*ee*B[ie+3];return ne}function k(B,j,$){if(![B,j].every(G=>Number.isInteger(G)&&G>0&&G<=e.limits.maxTextureDimension2D))throw RangeError("Invalid HDR dimensions");let q=B*j*4,Z=q*(f?8:2);if($?.push([B,j]),o)for(let G=0;G<a&&(B=Math.ceil(B/2),j=Math.ceil(j/2),Z+=B*j*8,$?.push([B,j]),!(B===1&&j===1));G++);if(Z+q>c)throw RangeError("HDR target exceeds maxBytes");return Z}function U(){for(let B of R)B.destroy();R.length=S.length=0,A=I=void 0,N()}function P(B,j,$,q,...Z){let G=e.createBindGroup({layout:j.getBindGroupLayout(0),entries:[x,...Z].map((D,J)=>({binding:J,resource:D}))});B.push({pipeline:j,group:G,level:$,destination:q})}function L(B,j){if(R[0]?.width===B&&R[0].height===j)return A;let $=[];k(B,j,$),U();try{let q=function(J){let ee=e.createTexture({format:m,size:J,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return R.push(ee),ee.createView()},Z=$.map(q);A=Z[0];let G=Z.length-1;f&&(I=q($[0]));let D=f?[q($[0]),q($[0])]:[A];for(let[J,ee]of D.entries()){let K=[];S.push(K),f&&P(K,T,0,ee,A,D[1-J],I),Z[0]=ee;for(let ne=0;ne<G;ne++)P(K,b,ne,Z[ne+1],Z[ne]);for(let ne=G;ne>1;ne--)P(K,E,ne,Z[ne-1],Z[ne]);P(K,w,G,null,ee,Z[1]??ee)}return A}catch(q){throw U(),q}}function z(B,j){let $=S[f?F%2:0];for(let{pipeline:q,group:Z,level:G,destination:D}of $){let J=B.beginRenderPass({colorAttachments:[{view:D??j,loadOp:q===E?"load":"clear",storeOp:"store"}]});J.setPipeline(q),J.setBindGroup(0,Z),J.draw(3,1,0,q===T?Math.min(F,Ot.length-1):G),J.end()}return $.length}function O(B){return f?(M=B,Math.min(++F,Ot.length)):0}return{taa:f,bytes:k,begin:L,project:_,get motion(){return I},end:z,commit:O,reset:N,dispose:U}}var Cs=(e="")=>`
struct Frame {
  camera:mat4x4f, eye:vec3f, count:u32, sun:vec3f, ambient:f32${e}
}
struct Item {
  color:vec4f, emission:vec4f,
  center:vec3f, batch:u32, extent:vec3f, start:u32,
  sign:f32, flatNormal:f32, twoSided:f32, coverage:f32
}
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var<storage,read> items:array<Item>;
@group(0) @binding(4) var<storage,read> models:array<mat4x4f>;
`,Vf=`
@group(0) @binding(0) var<storage,read> edits:array<u32>;
@group(0) @binding(1) var<storage,read_write> models:array<mat4x4f>;
fn column(i:u32)->vec4f {
  return bitcast<vec4f>(vec4u(edits[i],edits[i+1u],edits[i+2u],edits[i+3u]));
}
@compute @workgroup_size(64)
fn scatterModels(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=edits[0]){return;}
  let p=id.x*17u+1u;
  models[edits[p]]=mat4x4f(column(p+1u),column(p+5u),column(p+9u),column(p+13u));
}`,jf=`
struct Detail { medium:f32, coarse:f32, capacity:u32, pad:u32 }
@group(0) @binding(5) var<storage,read> details:array<Detail>;
fn levelFor(item:Item, clip:mat4x4f, detail:Detail)->u32 {
  if(detail.medium<=0.){return 0u;}
  var lo=vec2f(3e38);
  var hi=-lo;
  for(var i=0u;i<8u;i++){
    let positive=(vec3u(i)&vec3u(1u,2u,4u))!=vec3u(0u);
    let corner=item.center+select(-item.extent,item.extent,positive);
    let p=clip*vec4f(corner,1.);
    // Near-plane intersections always retain the finest triangle list.
    if(p.w<=0. || p.z<=-p.w){return 0u;}
    let xy=p.xy/p.w;
    lo=min(lo,xy);
    hi=max(hi,xy);
  }
  let pixels=(hi-lo)*.5*frame.viewport;
  let size=max(pixels.x,pixels.y);
  if(size<=detail.coarse){return 2u;}
  return select(0u,1u,size<=detail.medium);
}`,Xf=e=>Cs(e?", reserved:vec2f, viewport:vec2f":"")+(e?jf:"")+`
struct Command { indices:u32, count:atomic<u32>, first:u32, base:i32, firstInstance:u32 }
@group(0) @binding(2) var<storage,read_write> commands:array<Command>;
@group(0) @binding(3) var<storage,read_write> ids:array<u32>;
fn outside(p:vec4f, center:vec3f, extent:vec3f)->bool {
  let radius = dot(abs(p.xyz), extent);
  let distance = dot(p.xyz, center) + p.w;
  let tolerance = 1e-5 * (1. + abs(p.w) + dot(abs(p.xyz), abs(center)) + radius);
  return distance + radius < -tolerance;
}
@compute @workgroup_size(64)
fn cull(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=frame.count){return;}
  let item=items[id.x];
  let clip=frame.camera*models[id.x];
  let m=transpose(clip);
  for(var i=0;i<3;i++){
    if(outside(m[3]+m[i],item.center,item.extent) ||
       outside(m[3]-m[i],item.center,item.extent)){return;}
  }
  ${e?`let detail=details[item.batch];
  let level=levelFor(item,clip,detail);
  let slot=item.start+detail.capacity*level;
  ids[slot+atomicAdd(&commands[item.batch+level].count,1u)]=id.x;`:"ids[item.start+atomicAdd(&commands[item.batch].count,1u)]=id.x;"}
}`,qf=`
@group(0) @binding(0) var inputMap:texture_2d<f32>;
@vertex fn triangle(@builtin(vertex_index) id:u32)->@builtin(position) vec4f {
  let p=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
  return vec4f(p[id],0.,1.);
}
@fragment fn average(@builtin(position) p:vec4f)->@location(0) vec4f {
  let size=textureDimensions(inputMap);
  let scale=vec2f(size)/vec2f(max(size/2u,vec2u(1u)));
  let low=floor(p.xy)*scale;
  let high=min(low+scale,vec2f(size));
  var sum=vec4f();
  for(var y=i32(low.y);y<i32(ceil(high.y));y++){
    for(var x=i32(low.x);x<i32(ceil(high.x));x++){
      let q=vec2f(f32(x),f32(y));
      let w=min(high,q+1.)-max(low,q);
      sum+=textureLoad(inputMap,vec2i(x,y),0)*w.x*w.y;
    }
  }
  return sum/(scale.x*scale.y);
}`;async function Hf(e){let t=e.createShaderModule({code:qf}),r=["rgba8unorm","rgba8unorm-srgb"];return new Map(await Promise.all(r.map(async n=>[n,await e.createRenderPipelineAsync({layout:"auto",vertex:{module:t,entryPoint:"triangle"},fragment:{module:t,entryPoint:"average",targets:[{format:n}]}})])))}function Wf(e,t,r,n){let i=s=>r.createView({baseMipLevel:s,mipLevelCount:1}),o=i(0);for(let s=1;s<r.mipLevelCount;s++){let a=i(s),c=t.beginRenderPass({colorAttachments:[{view:a,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});c.setPipeline(n),c.setBindGroup(0,e.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:o}]})),c.draw(3),c.end(),o=a}}function Ps(e,t){for(let[r,n]of e)for(let[i,o]of n)t.get(r)?.has(i)||o.texture?.destroy()}var Yf=["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"],$f=`
struct Maps {
  mask:u32, scale:f32, strength:f32, opacity:f32, cutoff:f32
}
@group(1) @binding(0) var<uniform> maps:Maps;
@group(1) @binding(1) var linearRepeat:sampler;
@group(1) @binding(2) var baseMap:texture_2d<f32>;
@group(1) @binding(3) var mrMap:texture_2d<f32>;
@group(1) @binding(4) var normalMap:texture_2d<f32>;
@group(1) @binding(5) var aoMap:texture_2d<f32>;
@group(1) @binding(6) var emissiveMap:texture_2d<f32>;

fn mappedNormal(s:Surface,n:vec3f,back:bool)->vec3f {
  let dx=dpdx(s.pos);
  let dy=dpdy(s.pos);
  let a=dpdx(s.uv);
  let b=dpdy(s.uv);
  let det=a.x*b.y-b.x*a.y;
  let sample=textureSampleGrad(normalMap,linearRepeat,s.uv,a,b).xyz*2.-1.;
  let m=vec3f(sample.xy*maps.scale,sample.z);
  if(dot(m,m)<1e-12){return n;}
  var t=s.tangent.xyz;
  var hand=sign(s.tangent.w);
  if(hand==0.){
    if(abs(det)<=1e-6*length(a)*length(b)){return n;}
    t=(dx*b.y-dy*a.y)*sign(det);
    hand=sign(dot(cross(n,t),(dy*a.x-dx*b.x)*sign(det)));
  }
  t-=n*dot(n,t);
  if(hand==0. || dot(t,t)<1e-30){return n;}
  t=normalize(t);
  let world=t*m.x+cross(n,t)*hand*m.y+n*m.z;
  return normalize(select(world,-world,back));
}`,Kf=e=>`
  if((maps.mask&1u)!=0u){
    let rgba=textureSampleGrad(baseMap,linearRepeat,s.uv,uvX,uvY);
    base*=rgba.rgb;
    ${e?"opacity*=rgba.a;":"if(rgba.a*maps.opacity<maps.cutoff){discard;}"}
  }
  if((maps.mask&2u)!=0u){
    let mr=textureSampleGrad(mrMap,linearRepeat,s.uv,uvX,uvY);
    metal*=mr.b;
    rough*=mr.g;
  }
  if((maps.mask&4u)!=0u){n=mappedNormal(s,select(n,-n,back),back);}
  if((maps.mask&8u)!=0u){
    ao=mix(1.,textureSampleGrad(aoMap,linearRepeat,s.uv,uvX,uvY).r,maps.strength);
  }
  if((maps.mask&16u)!=0u){
    emission*=textureSampleGrad(emissiveMap,linearRepeat,s.uv,uvX,uvY).rgb;
  }`,Jf=`
  var blend=mat4x4f();
  for(var i=0;i<4;i++){
    if(weight[i]>0.){blend+=weight[i]*palette[joint[i]];}
  }
  p=(blend*vec4f(p,1.)).xyz;
  let basis=mat3x3f(blend[0].xyz,blend[1].xyz,blend[2].xyz);
  let cof=mat3x3f(cross(basis[1],basis[2]),cross(basis[2],basis[0]),cross(basis[0],basis[1]));
  let hand=select(1.,-1.,determinant(basis)<0.);
  let bent=cof*normal;
  if(dot(bent,bent)>0.){normal=hand*normalize(bent);}
`,Zf=`
  let axis=basis*tangent.xyz;
  if(dot(axis,axis)>0.){tangent=vec4f(normalize(axis),tangent.w);}
  tangent.w*=hand;
`,Qf=`
  for(var i=0u;i<frame.lightCount;i++){
    let source=frame.lights[i*3u];
    let axis=frame.lights[i*3u+1u];
    let energy=frame.lights[i*3u+2u];
    var l=-axis.xyz;
    var attenuation=1.;
    if(source.w>=0.){
      let delta=source.xyz-s.pos;
      let d2=dot(delta,delta);
      if(d2<=0.){continue;}
      let d=sqrt(d2);
      l=delta/d;
      if(source.w>0.){
        if(d>=source.w){continue;}
        let q=d/source.w;
        attenuation=1.-q*q*q*q;
      }
      attenuation/=max(d2,.0001);
      if(energy.w>0.){
        let chord=axis.xyz+l;
        attenuation*=1.-smoothstep(axis.w,energy.w,dot(chord,chord));
      }
    }
    if(attenuation>0. && dot(n,l)>0.){
      direct+=brdf(base,metal,rough,n,v,l)*energy.rgb*attenuation;
    }
  }
`,el=`
@group(0) @binding(10) var shadowMap:texture_depth_2d;
@group(0) @binding(11) var shadowSampler:sampler_comparison;
fn visibility(p:vec3f,n:vec3f)->f32 {
  let q=(lightVP*vec4f(p,1.)).xyz*vec3f(.5,-.5,.5)+.5;
  let z=q.z-.00018-.0011*(1.-saturate(dot(n,frame.sun)));
  let h=.55/vec2f(textureDimensions(shadowMap));
  let e=vec2f(h.x,-h.y);
  return .25*(textureSampleCompareLevel(shadowMap,shadowSampler,q.xy+h,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy-h,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy+e,z)
    +textureSampleCompareLevel(shadowMap,shadowSampler,q.xy-e,z));
}`;function tl(e,t,r,n,i,o,s,a,c,f,l,u){let d=n?.taa&&!s&&!u,h=l&&!u&&!s&&!a;return Cs(r?", sunIntensity:f32, lightCount:u32, lights:array<vec4f,48>":"")+`
${d?`
struct History { camera:mat4x4f, pixel:vec2f, jitter:vec2f }
@group(0) @binding(12) var<uniform> history:History;
@group(0) @binding(13) var<storage,read> priorModels:array<mat4x4f>;
${t?"@group(1) @binding(8) var<storage,read> priorPalette:array<mat4x4f>;":""}
`:""}
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) pos:vec3f,
  @location(1) normal:vec3f,
  @location(2) color:vec4f,
  @location(3) emission:vec4f,
  @location(4) flags:vec4f
  ${d?", @location(7) prior:vec4f":""}
  ${e?", @location(5) uv:vec2f, @location(6) tangent:vec4f":""}
}
${o?"@group(0) @binding(9) var<uniform> lightVP:mat4x4f;":""}
${o&&!s?el:""}
${i?_s:""}
${c&&!s?`
@group(0) @binding(14) var<uniform> agFog:array<vec4f,3>;
${cs(o,d)}`:""}
${f&&!s?`
@group(0) @binding(15) var<uniform> agGrid:array<vec4f,2>;
@group(0) @binding(16) var agField:texture_3d<f32>;
@group(0) @binding(17) var agSampler:sampler;
${ss}`:""}
${l&&!s?`
struct MirrorUniform { vp:mat4x4f, settings:vec4f, details:vec4f }
@group(0) @binding(18) var<uniform> mirror:MirrorUniform;
`:""}
${h?`
@group(0) @binding(19) var mirrorMap:texture_2d<f32>;
@group(0) @binding(20) var mirrorSampler:sampler;
${Wo}`:""}
${e?$f:""}
${t?"@group(1) @binding(7) var<storage,read> palette:array<mat4x4f>;":""}
@vertex fn vertex(@location(0) position:vec3f,@location(1) direction:vec3f,@location(2) id:u32
  ${e?", @location(3) uv:vec2f, @location(4) axisIn:vec4f":""}
  ${t?", @location(5) joint:vec4u, @location(6) weight:vec4f":""})->Surface {
  var p=position;
  var normal=direction;
  ${e?"var tangent=axisIn;":""}
  ${t?Jf:""}
  ${t&&e?Zf:""}
  let item=items[id];
  let model=models[id];
  let world=model*vec4f(p,1.);
  ${d?`
  var oldPosition=vec4f(position,1.);
  ${t?`
  var oldBlend=mat4x4f();
  for(var i=0;i<4;i++){
    if(weight[i]>0.){oldBlend+=weight[i]*priorPalette[joint[i]];}
  }
  oldPosition=oldBlend*oldPosition;`:""}
  let prior=history.camera*(priorModels[id]*oldPosition);`:""}
  let clip=${s?"lightVP":"frame.camera"}*world;
  let a=model[0].xyz;
  let b=model[1].xyz;
  let c=model[2].xyz;
  let cofactor=mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  return Surface(vec4f(clip.xy,.5*(clip.z+clip.w),clip.w),world.xyz,
    item.sign*(cofactor*normal),item.color,item.emission,
    vec4f(item.sign,item.flatNormal,item.twoSided,item.coverage)
    ${d?", prior":""}
    ${e?", uv, vec4f(mat3x3f(a,b,c)*tangent.xyz,tangent.w*item.sign)":""});
}
`+(s?`
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool) {
  ${e?`let alpha=textureSample(baseMap,linearRepeat,s.uv).a;
  if((maps.mask&1u)!=0u && alpha*maps.opacity<maps.cutoff){discard;}`:""}
  if((front==(s.flags.x<0.) && s.flags.z==0.) || s.flags.w>0.){discard;}
}`:`
fn brdf(base:vec3f,metal:f32,rough:f32,n:vec3f,v:vec3f,l:vec3f)->vec3f {
  let h=normalize(v+l+vec3f(.000001));
  let nl=max(dot(n,l),0.);
  let nv=max(dot(n,v),.0001);
  let nh=saturate(dot(n,h));
  let vh=saturate(dot(v,h));
  let a2=pow(max(.065,rough),4.);
  let d=nh*nh*(a2-1.)+1.;
  let distribution=a2/(3.14159265*d*d);
  let g=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  let f0=mix(vec3f(.04),base,metal);
  let f=mix(f0,vec3f(1.),pow(1.-vh,5.));
  return nl*((1.-f)*(1.-metal)*base*.318309886+f*distribution*g);
}
fn shade(s:Surface,front:bool)->vec4f {
  ${e?"let uvX=dpdx(s.uv); let uvY=dpdy(s.uv);":""}
  let face=${u?"-":""}cross(dpdy(s.pos),dpdx(s.pos));
  let back=front==(s.flags.x<0.);
  if((back && s.flags.z==0.) || s.flags.w>0.){discard;}
  ${u?"if(s.pos.y<=mirror.settings.x+min(.01,mirror.details.x*.4)){discard;}":""}
  var n=normalize(select(select(s.normal,-s.normal,back),face,s.flags.y>0.));
  let v=normalize(frame.eye-s.pos);

  var base=s.color.rgb;
  var metal=s.color.a;
  var rough=s.emission.a;
  var emission=s.emission.rgb;
  var ao=1.;
  var opacity=${a?"-s.flags.w":"1."};
  ${e?Kf(a):""}
  let nv=max(dot(n,v),.0001);
  let f0=mix(vec3f(.04),base,metal);
  var direct=brdf(base,metal,rough,n,v,frame.sun)*vec3f(3.9,3.75,3.55);
  ${o&&!s?"direct*=visibility(s.pos,n);":""}
  ${r?"direct*=frame.sunIntensity;"+Qf:""}
  let sky=mix(vec3f(.32,.28,.26),vec3f(.89,.95,1.),.5+.5*n.y);
  let spec=mix(f0,vec3f(1.),pow(1.-saturate(nv),5.))*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  ${f||c||h?"var":"let"} c=clamp(emission+direct+
      frame.ambient*ao*${i?"agEnvironment(n,v,base,metal,rough)":"(sky*base*(1.-metal)+spec)"},vec3f(0.),vec3f(16384.));
  ${f?"c+=ao*base*(1.-metal)*agBounce(s.pos,n);":""}
  ${h?"c=agMirror(c,s.pos,n,v,rough);":""}
  ${c?`c=agScatter(c,s.pos,${u?"mix(frame.eye,s.pos,clamp((mirror.settings.x-frame.eye.y)/max(.0001,s.pos.y-frame.eye.y),0.,1.))":"frame.eye"},frame.sun,${r?"frame.sunIntensity":"1."},s.clip.xy);`:""}
  ${n?"return vec4f(c,opacity);":`
  let x=saturate(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
  return vec4f(select(12.92*x,1.055*pow(x,vec3f(1./2.4))-.055,x>=vec3f(.0031308)),opacity);`}
}
${d?`
struct Output { @location(0) color:vec4f, @location(1) velocity:vec4f }
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->Output {
  let color=shade(s,front);
  let depth=min(65504.,1./s.clip.w);
  if(${!!a} || s.prior.w<=0.) { return Output(color,vec4f(0,0,-1,${a?"-1.":"depth"})); }
  let prev=s.prior.xy/s.prior.w*vec2f(.5,-.5)+.5;
  let delta=s.clip.xy*history.pixel-history.jitter-prev;
  return Output(color,vec4f(clamp(delta,vec2f(-2),vec2f(2)),min(65504.,s.prior.w),depth));
}`:`
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->@location(0) vec4f {
  return shade(s,front);
}`}`)}var zs=144,tr=80,Bs=e=>4*Math.ceil(e/4);function rr(e){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError("Expected finite float32");return e}function Ds(e,t){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" requires three components");return Array.from(e,rr)}function rl(e){if(e<0)throw RangeError("Negative background");e=Math.min(e,16384);let t=Math.min(1,e*(2.51*e+.03)/(e*(2.43*e+.59)+.14));return t<.0031308?12.92*t:1.055*t**(1/2.4)-.055}function nl(e){let t=[];for(let r=0;r<3;r++){let n=1/0,i=-1/0;for(let o=r;o<e.length;o+=3)n=Math.min(n,e[o]),i=Math.max(i,e[o]);t[r]=rr((n+i)/2),t[r+3]=rr((i-n)/2)}return t}function il(e,t,r,{matrix:n,material:i,mesh:o},s){let a=n[0]*(n[5]*n[10]-n[6]*n[9])-n[4]*(n[1]*n[10]-n[2]*n[9])+n[8]*(n[1]*n[6]-n[2]*n[5]);if(!Math.fround(rr(a)))throw RangeError("Singular world transform");let c=r*(tr/4);e.set(i.color??[.8,.8,.8],c),e[c+3]=i.metallic??0,e.set(i.emissive??[0,0,0],c+4),e[c+7]=i.roughness??.5;for(let f=0;f<3;f++)e[c+8+f]=s.geometry.box[f],e[c+12+f]=s.geometry.box[f+3];t[c+11]=s.index,t[c+15]=s.start,e[c+16]=Math.sign(a),e[c+17]=o.normals?0:1,e[c+18]=i.doubleSided?1:0,e[c+19]=i.alphaMode==="BLEND"?-(i.opacity??1):i.alphaMode==="MASK"&&(i.opacity??1)<(i.alphaCutoff??.5)?1:0}function ol(e){if(e===void 0)return null;if(!(e instanceof Map))throw TypeError("Expected LOD map");let t=new Map;for(let[r,n]of e){if(!(r?.positions instanceof Float32Array)||!Array.isArray(n)||!n.length||n.length>2)throw RangeError("Expected one or two LODs per geometry");let i=1/0,o=[];for(let s of n){let a=Math.fround(rr(s?.maxPixels));if(a<=0||a>=i)throw RangeError("Expected decreasing positive LOD thresholds");let{indices:c}=s;if(!(c instanceof Uint16Array||c instanceof Uint32Array)||!c.length||c.length%3)throw RangeError("Expected indexed LOD triangles");for(let f of c)if(f>=r.positions.length/3)throw RangeError("LOD index outside vertex buffer");o.push({maxPixels:a,indices:c}),i=a}t.set(r,o)}return t.size?t:null}async function Ln(e,{background:t=[.02,.025,.035],sun:r=[.45,.85,.4],ambient:n=.3,shadows:i=!1,shadowSize:o=1024,reflection:s,atmosphere:a,irradiance:c,lights:f,environment:l,sunIntensity:u=1,skinning:d="gpu",hdr:h,lods:p,maxBytes:m=256*1024**2}={}){if(typeof e?.getContext!="function")throw TypeError("Expected canvas");if(l!=null){let{size:U,levels:P,data:L}=l;l={size:U,levels:P,data:L}}let y=Ii(l),x=Ni(h);if(d!=="gpu"&&d!=="cpu")throw RangeError("Expected gpu or cpu skinning");if(rr(u)<0)throw RangeError("Negative sunIntensity");let g=ol(p),v=f!==void 0||u!==1,w=v?Lr(f):null;if(typeof i!="boolean")throw RangeError("Invalid shadows");if(![512,1024,2048,4096].includes(o))throw RangeError("Invalid shadowSize");let b=i?o*o*4+64:0,E=gn(s);if(E&&!x)throw RangeError("Reflection requires HDR");let T=Tn(a,i),R=br(c),S=R&&[...R.size],A=(T?.byteLength??0)+(R?R.data.byteLength+R.uniforms.byteLength:0);if(!Number.isSafeInteger(m)||m<=0)throw RangeError("Invalid maxBytes");if(y+A+b+(E?96:0)>m)throw RangeError("WebGPU stage maxBytes exceeded");let I=[...Ds(t,"background").map(U=>{if(U<0)throw RangeError("Negative background");return x?Math.min(U,16384):rl(U)}),1],M=Ds(r,"sun"),F=Math.hypot(...M);if(!F||rr(n)<0)throw RangeError("Invalid sun or ambient");let N=globalThis.navigator?.gpu,_=await N?.requestAdapter();if(!_)throw Error("WebGPU adapter unavailable");let k=await _.requestDevice();try{let P=function(ee,K,ne=!1,ie=!1,X=!1){let se=ee?[0,1,2,3,4]:[0,1,2];K&&se.push(5,6);let ue=k.createShaderModule({code:tl(ee,K,v,x,y,i,ne,ie,T,R,E,X)}),ce={layout:"auto",primitive:{frontFace:X?"cw":"ccw"},vertex:{module:ue,entryPoint:"vertex",buffers:se.map(W=>({arrayStride:[12,12,4,8,16,8,16][W],stepMode:W===2?"instance":"vertex",attributes:[{shaderLocation:W,offset:0,format:["float32x3","float32x3","uint32","float32x2","float32x4","uint16x4","float32x4"][W]}]}))},fragment:{module:ue,entryPoint:"fragment",targets:ne?[]:[{format:x?"rgba16float":U,blend:ie?{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}:void 0},...x?.taa&&!X?[{format:"rgba16float"}]:[]]},depthStencil:{format:"depth24plus",depthWriteEnabled:!ie,depthCompare:"less"}};return ie?k.createRenderPipeline(ce):k.createRenderPipelineAsync(ce)},$=function(ee=!1,K=!1){return Array.from({length:d==="gpu"?4:2},(ne,ie)=>P(!!(ie&1),ie>=2,ee,!1,K))};if(S?.some(ee=>ee>k.limits.maxTextureDimension3D))throw RangeError("Irradiance exceeds WebGPU texture limits");let U=N.getPreferredCanvasFormat(),[L,z,O,B,...j]=await Promise.all([Ls(k,U,x??!1),Hf(k),k.createComputePipelineAsync({layout:"auto",compute:{module:k.createShaderModule({code:Vf}),entryPoint:"scatterModels"}}),k.createComputePipelineAsync({layout:"auto",compute:{module:k.createShaderModule({code:Xf(g)}),entryPoint:"cull"}}),...$(),...i?$(!0):[],...E?$(!1,!0):[]]),q=E?j.splice(d==="gpu"?-4:-2):null,Z=i?j.splice(j.length/2):null,G=y?ks(k,l):null;if((G?.bytes??0)!==y)throw RangeError("Environment changed during setup");let D=e.getContext("webgpu");if(!D)throw Error("WebGPU canvas unavailable");D.configure({device:k,format:U,alphaMode:"opaque"});let J=new Float32Array(v?220:g?28:24);return v&&(J[24]=u),J.set(M.map(ee=>ee/F),20),J[23]=n,sl(e,D,k,O,B,j,P,z,g,d,w,J,I,m,L,G,Z,{fog:T,volume:R,dimensions:S,illuminationBytes:A,shadowSize:o,shadowCost:b,mirror:E,captures:q})}catch(U){throw k.destroy(),U}}function sl(e,t,r,n,i,o,s,a,c,f,l,u,d,h,p,m,y,{fog:x,volume:g,dimensions:v,illuminationBytes:w,shadowSize:b,shadowCost:E,mirror:T,captures:R}){let{limits:S,queue:A}=r,I=GPUBufferUsage,M=(V,fe)=>r.createBuffer({size:V,usage:fe|I.COPY_DST}),F=M(u.byteLength,I.UNIFORM),N=p?.taa&&M(80,I.UNIFORM),_=y||R,k=T&&new Float32Array(24),U=T&&M(96,I.UNIFORM),P=T&&M(u.byteLength,I.UNIFORM),L=T&&r.createSampler({minFilter:"linear",magFilter:"linear"}),z,O,B;function j({width:V,height:fe}){z?.width===V&&z.height===fe||(z?.destroy(),O?.destroy(),z=r.createTexture({size:[V,fe],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),O=r.createTexture({size:[V,fe],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),B=z.createView(),W&&(W.renderGroups=o.map(W.bindRender)))}let $=y&&r.createTexture({size:[b,b],format:"depth24plus",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),q=$?.createView(),Z=y&&M(64,I.UNIFORM),G=[...m?.entries??[]];y&&G.push({binding:9,resource:{buffer:Z}},{binding:10,resource:q},{binding:11,resource:r.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"})});let D=x&&M(x.byteLength,I.UNIFORM);x&&(G.push({binding:14,resource:{buffer:D}}),A.writeBuffer(D,0,x));let J=g&&M(32,I.UNIFORM),ee=g&&r.createTexture({dimension:"3d",size:v,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});g&&G.push({binding:15,resource:{buffer:J}},{binding:16,resource:ee.createView()},{binding:17,resource:r.createSampler({minFilter:"linear",magFilter:"linear"})});let K,ne=r.lost.then(()=>{X=!0}),ie=(m?.payloadBytes??0)+(x?.byteLength??0),X=!1,se=!1,ue=0,ce,W,Ge,Je,de,me=0,St=0,pt=!1,mt=new Map,It=[],ft=[],Ir=0,lt=new Map,fr=r.createSampler({addressModeU:"repeat",addressModeV:"repeat",minFilter:"linear",mipmapFilter:"linear",magFilter:"linear"}),lr=0;function Nr(V){let{source:fe,width:oe,height:re}=V,ae=[oe,re],le=r.createTexture({size:ae,format:V.format,mipLevelCount:V.levels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});if(V.texture=le,typeof ImageData<"u"&&fe instanceof ImageData){if(!(fe.data instanceof Uint8ClampedArray))throw TypeError("Expected RGBA8 ImageData");A.writeTexture({texture:le},fe.data,{bytesPerRow:4*oe},ae)}else A.copyExternalImageToTexture({source:fe},{texture:le,premultipliedAlpha:!1},ae);V.view=le.createView(),de+=4*oe*re}function Yr(V){let{maps:fe,settings:oe,geometry:re,variant:ae}=V,le=[];if(fe){V.params=M(oe.byteLength,I.UNIFORM),Ae(V.params,oe);let ve=fe.find(Boolean);le.push({binding:0,resource:{buffer:V.params}},{binding:1,resource:fr},...fe.map((ye,Fe)=>({binding:Fe+2,resource:(ye??ve).view})))}re.skin&&(le.push({binding:7,resource:{buffer:re.palette}}),N&&le.push({binding:8,resource:{buffer:re.priorPalette}})),R&&!V.blend&&(V.captureGroup=r.createBindGroup({layout:R[ae].getBindGroupLayout(1),entries:le.filter(ve=>ve.binding!==8)})),y&&!V.blend&&(V.casterGroup=r.createBindGroup({layout:y[ae].getBindGroupLayout(1),entries:le.filter(ve=>ve.binding<=2||ve.binding===7)})),V.group=r.createBindGroup({layout:o[ae].getBindGroupLayout(1),entries:le})}function zt(V){let{skin:fe}=V,oe=fe.gpuPalette;if(V.palette){if(V.changed){let re=V.lastPose,ae=0,le=oe.length;for(;ae<le&&oe[ae]===re[ae];)ae++;if(ae===le)return;for(;oe[le-1]===re[le-1];)le--;let ve=Math.floor(ae/16)*64,ye=Math.ceil(le/16)*64-ve;A.writeBuffer(V.palette,ve,oe.buffer,ve,ye),me+=ye,de+=ye,re.set(oe)}}else{let re=new Uint16Array(fe.indices),ae=new Float32Array(fe.weights);V.joints=M(re.byteLength,I.VERTEX),V.weights=M(ae.byteLength,I.VERTEX),V.palette=M(oe.byteLength,I.STORAGE|(N?I.COPY_SRC:0)),N&&(V.priorPalette=M(oe.byteLength,I.STORAGE)),V.lastPose=new Float32Array(oe.length),Ae(V.joints,re),Ae(V.weights,ae),Ae(V.palette,oe),me+=oe.byteLength,V.lastPose.set(oe)}}function Bt(){if(se||X)throw Error(se?"WebGPU stage disposed":"WebGPU device lost")}function qe(V){if(V>h)throw RangeError("WebGPU stage maxBytes exceeded")}function Ae(V,fe){A.writeBuffer(V,0,fe),de+=fe.byteLength}function $r(V){V.palette?.destroy(),V.priorPalette?.destroy(),V.joints?.destroy(),V.weights?.destroy(),V.position.destroy(),V.normal?.destroy(),V.uv?.destroy(),V.tangent?.destroy();for(let fe of V.levels)fe.buffer.destroy()}function Ur(V,fe,oe){if(W?.count===V&&W?.n===fe&&W.capacity===oe||(p?.reset(),W?.details?.destroy(),W?.models.destroy(),W?.priorModels?.destroy(),W?.objects.destroy(),W?.casterIDs?.destroy(),W?.ids.destroy(),W?.args.destroy(),W=null,!V))return;let re=M(V*tr,I.STORAGE),ae=M(V*64,I.STORAGE|(N?I.COPY_SRC:0)),le=N?M(V*64,I.STORAGE):null,ve=M(oe*4,I.STORAGE|I.VERTEX),ye=M(fe*20,I.STORAGE|I.INDIRECT|I.COPY_SRC),Fe=c?M(fe*16,I.STORAGE):null;function ge(_e,it,He=[]){return r.createBindGroup({layout:_e.getBindGroupLayout(0),entries:[...He,...it.map(([Nt,ot])=>({binding:Nt,resource:{buffer:ot}}))]})}let Le=T?[...G,{binding:18,resource:{buffer:U}}]:G,nt=(_e,it)=>(!T||B)&&ge(_e,[[0,F],[1,re],[4,ae],...N?[[12,N],[13,le]]:[]],T&&it<4?[...Le,{binding:19,resource:B},{binding:20,resource:L}]:G);W={objects:re,details:Fe,capacity:oe,detailData:c?new Float32Array(fe*4):null,ids:ve,args:ye,count:V,n:fe,models:ae,priorModels:le,matrices:new Float32Array(V*16),patches:new Uint32Array(V),edited:new Uint32Array(V),changed:new Uint32Array(V),data:new Float32Array(V*tr/4),records:new Array(V),commands:new Uint32Array(fe*5),patchGroup:ge(n,[[0,ve],[1,ae]]),computeGroup:ge(i,[[0,F],[1,re],[2,ye],[3,ve],[4,ae],...Fe?[[5,Fe]]:[]]),captureGroups:R?.map(_e=>ge(_e,[[0,P],[1,re],[4,ae]],Le)),casterIDs:_&&M(V*4,I.VERTEX),casterGroups:y?.map(_e=>ge(_e,[[1,re],[4,ae],[9,Z]])),bindRender:nt,renderGroups:o.map(nt)}}function Kr(V,fe,oe,re,ae){let le=0,ve=0;for(let ye=1;ye<=ae;ye++){if(ye<ae&&(re[ye]===re[ye-1]+1||ve>=63))continue;let Fe=re[le]*oe,ge=(re[ye-1]+1)*oe-Fe;A.writeBuffer(V,Fe,fe.buffer,Fe,ge),de+=ge,le=ye,ve++}}let Wt=0;function Jr(V,fe){let oe=V.length;if(oe*zs>Math.min(S.maxStorageBufferBindingSize,S.maxBufferSize)||Math.ceil(oe/64)>S.maxComputeWorkgroupsPerDimension)throw RangeError("WebGPU instance limit exceeded");let re=fe+oe*(zs+(N?64:0)+(_?8:4));qe(re);let ae=new Map,le=[],ve=[],ye=new Map,Fe=new Map,ge=[];function Le(Y,H){if(!Y)return null;let Q=H?"rgba8unorm-srgb":"rgba8unorm",Te=ye.get(Y);if(Te||ye.set(Y,Te=new Map),Te.has(Q))return Te.get(Q);let De=Y.naturalWidth??Y.videoWidth??Y.width,Pe=Y.naturalHeight??Y.videoHeight??Y.height;if(![De,Pe].every(Se=>Number.isInteger(Se)&&Se>0&&Se<=S.maxTextureDimension2D))throw RangeError("Invalid material texture dimensions");let we=1+Math.floor(Math.log2(Math.max(De,Pe)));for(let Se=0;Se<we;Se++)re+=4*Math.max(1,De>>Se)*Math.max(1,Pe>>Se);qe(re);let Ze=lt.get(Y)?.get(Q)??{levels:we,format:Q,source:Y,width:De,height:Pe,id:++lr};return Te.set(Q,Ze),Ze}let nt=0;for(let Y of V){let{material:H}=Y,Q=f==="gpu"?Y.skin:null,Te=Q?.source??Y.mesh,De=Q??Te;if(Q){if(!Q.gpuReady)throw RangeError("Unsupported WebGPU skin palette or bounds; use cpu skinning");nt++}let Pe=H.alphaMode==="BLEND",we=ae.get(De),Ze=mt.get(De);if(!we){let{positions:Ce,normals:he,indices:Ie}=Te,Ve=Ze?.levels??[{indices:Ie},...c?.get(Y.skin?.source??Te)??[]].map(({indices:dr,maxPixels:pr})=>({indices:dr,maxPixels:pr}));for(let dr of Ve){let pr=Bs(dr.indices.byteLength);if(pr>S.maxBufferSize)throw RangeError("WebGPU index buffer limit exceeded");re+=pr}if(Ce.byteLength>S.maxBufferSize)throw RangeError("WebGPU geometry limit exceeded");if(re+=Ce.byteLength+(he?.byteLength??0),qe(re),Q){if(Q.weights.length*4>S.maxBufferSize||Q.gpuPalette.byteLength>S.maxStorageBufferBindingSize)throw RangeError("WebGPU skin buffer limit exceeded");re+=Q.vertices*24+Q.gpuPalette.byteLength*(N?2:1),qe(re)}let Ye=Q?.gpuRevision??Te.revision,st=!Ze||Ze.version!==Ye;we={...Ze,mesh:Te,changed:st,levels:Ve,version:Ye,skin:Q,box:Q?Q.gpuBounds:st?nl(Ce):Ze.box,groups:new Map,mapped:!1},ae.set(De,we)}let Se="",We,gt;if(H.baseColorTexture||H.normalTexture||H.metallicRoughnessTexture||H.occlusionTexture||H.emissiveTexture){if(!Te.uvs)throw TypeError("WebGPU material textures require UV0");if(!we.mapped){let he=Te.uvs.length*8;if(he>S.maxBufferSize)throw RangeError("WebGPU tangent buffer limit exceeded");re+=Te.uvs.byteLength+he,qe(re),we.mapped=!0}let Ce=Fe.get(H);Ce?{key:Se,maps:We,settings:gt}=Ce:(We=Yf.map((he,Ie)=>Le(H[he],Ie===0||Ie===4)),gt=new Float32Array(8),gt.set([0,H.normalScale??1,H.occlusionStrength??1,Pe?1:H.opacity??1,H.alphaMode==="MASK"?H.alphaCutoff??.5:0]),new Uint32Array(gt.buffer)[0]=We.reduce((he,Ie,Ve)=>Ie?he|1<<Ve:he,0),Se=We.map(he=>he?.id).join(",")+"/"+gt.subarray(1,5).join(","),Ce={key:Se,maps:We,settings:gt},Fe.set(H,Ce))}Pe&&(Se="blend/"+Se);let et=we.groups.get(Se);if(!et){re+=gt?.byteLength??0,qe(re);let Ce=Ze?.groups.get(Se);et={geometry:we,maps:We,settings:gt,blend:Pe,variant:(We?1:0)+(Q?2:0)+(Pe?4:0),index:0,count:0,params:Ce?.params,group:Ce?.group,casterGroup:Ce?.casterGroup,captureGroup:Ce?.captureGroup},we.groups.set(Se,et)}if(Pe){let Ce=new Float32Array(6);Tr(Ce,Y.matrix,we.box),et={geometry:we,maps:We,variant:et.variant,binding:et,box:Ce,count:0},ve.push(et)}et.count||(re+=we.levels.length*(c?56:40),qe(re),le.push(et)),re+=(we.levels.length-1)*4,et.count++,ge.push(et)}let _e=0,it=0,He=0;for(let Y of le)Y.index=He,Y.start=it,Y.casterStart=_e,_e+=Y.count,Y.cursor=Y.casterStart,He+=Y.geometry.levels.length,it+=Y.count*Y.geometry.levels.length;if(qe(re+Math.max(0,ue-20*He)),Ge=null,pt=!1,Ur(oe,He,it),oe){let{data:Y,records:H,objects:Q,matrices:Te,models:De,patches:Pe,edited:we,changed:Ze}=W;if(_){for(let he=0;he<oe;he++)we[ge[he].cursor++]=he;if(y){let he=V.map((Ie,Ve)=>{let Ye=ge[Ve];if(Ye.box)return Ye;let st=new Float32Array(6);return Tr(st,Ie.matrix,Ye.geometry.box),{box:st}});Ae(Z,bi(u.subarray(20,23),[{items:he}]))}Ae(W.casterIDs,we)}let Se=new Uint32Array(Y.buffer),We=0,gt=0,et=0;for(let he=0;he<oe;he++){let Ie=V[he],Ve=H[he],Ye=ge[he],st=he*(tr/4),dr=!Ye.geometry.changed&&Se[st+15]===Ye.start&&Se[st+11]===Ye.index;if(dr&&Ve===Ie)continue;N&&(Ve?.id!==Ie.id||Ve?.mesh!==Ie.mesh||Ve?.material!==Ie.material||Ye.geometry.changed&&!Ye.geometry.skin)&&p.reset();let pr=Y[he*(tr/4)+16];il(Y,Se,he,Ie,Ye),(!dr||Ve?.mesh!==Ie.mesh||Ve.material!==Ie.material||Y[he*(tr/4)+16]!==pr)&&(Ze[gt++]=he),Ve?.matrix!==Ie.matrix&&(Te.set(Ie.matrix,he*16),(!We||we[We-1]!==he-1)&&et++,we[We++]=he),H[he]=Ie}Kr(Q,Y,tr,Ze,gt);let Ce=1+We*17;if(et>16&&Ce<=Pe.length){Pe[0]=Wt=We;let he=new Uint32Array(Te.buffer);for(let Ie=0;Ie<We;Ie++){let Ve=we[Ie],Ye=1+Ie*17;Pe[Ye]=Ve;for(let st=0;st<16;st++)Pe[Ye+1+st]=he[Ve*16+st]}Ae(W.ids,Pe.subarray(0,Ce))}else Kr(De,Te,64,we,We)}try{let Y;for(let H of ye.values())for(let Q of H.values())Q.texture||(Nr(Q),Q.levels>1&&(Y??=r.createCommandEncoder(),Wf(r,Y,Q.texture,a.get(Q.format))));Y&&A.submit([Y.finish()])}catch(Y){throw Ps(ye,lt),Y}Ps(lt,ye),lt=ye;for(let[Y,H]of mt){let Q=ae.get(Y);for(let[Te,De]of H.groups)Q?.groups.has(Te)||De.params?.destroy();Q||$r(H)}let Nt=!1,ot=W?.detailData,hr=ot&&new Uint32Array(ot.buffer);for(let Y of le){let H=Y.geometry.levels;for(let Q=0;Q<H.length;Q++)W.commands[5*(Y.index+Q)]=H[Q].indices.length;if(ot){let Q=Y.index*4,Te=H[1]?.maxPixels??-1,De=H[2]?.maxPixels??-1;(ot[Q]!==Te||ot[Q+1]!==De||hr[Q+2]!==Y.count)&&(ot[Q]=Te,ot[Q+1]=De,hr[Q+2]=Y.count,Nt=!0)}}Nt&&Ae(W.details,ot);for(let Y of ae.values()){let{mesh:H,skin:Q}=Y;Q&&zt(Y);let{positions:Te,normals:De}=H;if(Y.mapped?Y.uv?!Q&&Y.changed&&H.tangents&&Ae(Y.tangent,H.tangents):(Y.uv=M(H.uvs.byteLength,I.VERTEX),Ae(Y.uv,H.uvs),Y.tangent=M(H.uvs.length*8,I.VERTEX),H.tangents&&Ae(Y.tangent,H.tangents)):Y.uv&&(Y.uv.destroy(),Y.tangent.destroy(),Y.uv=Y.tangent=null),!Y.position){Y.position=M(Te.byteLength,I.VERTEX),De&&(Y.normal=M(De.byteLength,I.VERTEX));for(let Pe of Y.levels){let{indices:we}=Pe,Ze=Bs(we.byteLength);if(Pe.buffer=M(Ze,I.INDEX),Ze===we.byteLength)Ae(Pe.buffer,we);else{let Se=new Uint16Array(we.length+1);Se.set(we),Ae(Pe.buffer,Se)}}}(Q?!mt.has(Q):Y.changed)&&(Ae(Y.position,Te),De&&Ae(Y.normal,De))}let Zr=0;for(let Y of le){let H=Y.binding??Y,Q=H.variant;H.blend&&(Zr+=Y.geometry.levels.length,o[Q]||(o[Q]=s(!!Y.maps,!!Y.geometry.skin,!1,!0),W.renderGroups[Q]=W.bindRender(o[Q],Q))),(H.maps||H.geometry.skin)&&!H.group&&Yr(H),Y.binding&&(Y.group=H.group)}return ft=ve,Ir=Zr,St=nt,mt=ae,It=ve.length?le.filter(Y=>!Y.binding):le,re-fe}function Dt(V,fe,oe=It){let re=fe==="shadow",ae=fe==="capture",le=re||ae,ve=re?y:ae?R:o,ye=re?W.casterGroups:ae?W.captureGroups:W.renderGroups,Fe;for(let ge of oe){let Le=ge.geometry,nt=ve[ge.variant];if(Fe!==nt&&(V.setPipeline(nt),V.setBindGroup(0,ye[ge.variant]),Fe=nt),ge.group&&V.setBindGroup(1,re?ge.casterGroup:ae?ge.captureGroup:ge.group),Le.skin){let _e=ge.maps?5:3;V.setVertexBuffer(_e,Le.joints),V.setVertexBuffer(_e+1,Le.weights)}ge.maps&&(V.setVertexBuffer(3,Le.uv),V.setVertexBuffer(4,Le.tangent)),V.setVertexBuffer(0,Le.position),V.setVertexBuffer(1,Le.normal??Le.position);for(let _e=0;_e<(le?1:Le.levels.length);_e++){let it=Le.levels[_e];V.setVertexBuffer(2,le?W.casterIDs:W.ids,(le?ge.casterStart:ge.start+_e*ge.count)*4,ge.count*4),V.setIndexBuffer(it.buffer,it.indices instanceof Uint16Array?"uint16":"uint32"),le?V.drawIndexed(it.indices.length,ge.count):V.drawIndexedIndirect(W.args,(ge.index+_e)*20)}}}let te=0,pe=!1;function ke(V,fe={}){Bt();let{width:oe,height:re}=e;if(![oe,re].every(H=>Number.isInteger(H)&&H>0&&H<=S.maxTextureDimension2D))throw RangeError("Invalid canvas dimensions");if(g&&(br(g),v.some((H,Q)=>H!==g.size[Q])))throw RangeError("Irradiance dimensions changed");let ae=p?.bytes(oe,re)??0,le=T&&yn(T,oe,re),ve=T?le.bytes+96+u.byteLength:0,ye=w+E+ve+oe*re*4+u.byteLength+(N?80:0)+ae+(m?.bytes??0);qe(ye);let{m:Fe,eye:ge}=Rt(fe,oe/re),Le=f==="gpu"?V[Ct]():V.update();if(l){let H=l(V);u.set(H,28),new Uint32Array(u.buffer)[25]=H.length/12}de=Wt=me=0,Ge!==V&&p?.reset();let nt=Ge!==V||Je!==V.revision;if(!nt){for(let[H,Q]of mt)if((Q.skin?.gpuRevision??H.revision)!==Q.version){nt=!0;break}}if(nt){try{te=Jr(Le,ye),pe=!!y}catch(H){throw W&&W.records.fill(void 0),Ge=null,pt=!1,H}Ge=V,Je=V.revision}else qe(ye+te+Math.max(0,ue-20*(W?.n??0)));(ce?.width!==oe||ce.height!==re)&&(ce?.destroy(),ce=r.createTexture({size:[oe,re],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT})),c&&(u[26]=oe,u[27]=re);let _e=0;g&&K!==g.revision&&(Ae(J,g.uniforms),A.writeTexture({texture:ee},g.data,{bytesPerRow:v[0]*4,rowsPerImage:v[1]},v),_e=g.data.byteLength,de+=_e,K=g.revision,p?.reset()),T&&j(le);let it=p?.begin(oe,re);if(u.set(N?p.project(Fe,oe,re,Ae,N):Fe),u.set(ge,16),new Uint32Array(u.buffer)[19]=Le.length,Ae(F,u),T){let H=xn(Fe,ge,T.height);k.set(H.m),k.set([T.height,T.strength,T.roughness,T.distortion,T.tolerance],16),Ae(U,k),u.set(H.m),u.set(H.eye,16),Ae(P,u)}let He=r.createCommandEncoder();if(W){if(Ae(W.args,W.commands),Wt){let Q=He.beginComputePass();Q.setPipeline(n),Q.setBindGroup(0,W.patchGroup),Q.dispatchWorkgroups(Math.ceil(Wt/64)),Q.end()}let H=He.beginComputePass();H.setPipeline(i),H.setBindGroup(0,W.computeGroup),H.dispatchWorkgroups(Math.ceil(Le.length/64)),H.end()}let Nt=W&&pe;if(Nt){let H=He.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:q,depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});Dt(H,"shadow"),H.end()}if(T&&W){let H=He.beginRenderPass({colorAttachments:[{view:B,loadOp:"clear",clearValue:d,storeOp:"store"}],depthStencilAttachment:{view:O.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});Dt(H,"capture"),H.end()}let ot=t.getCurrentTexture().createView(),hr=He.beginRenderPass({colorAttachments:[{view:it??ot,loadOp:"clear",clearValue:d,storeOp:"store"},...N?[{view:p.motion,loadOp:"clear",storeOp:"store"}]:[]],depthStencilAttachment:{view:ce.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});if(W&&Dt(hr,"main"),ft.length){for(let H of ft){let Q=H.box;H.depth=Fe[3]*Q[0]+Fe[7]*Q[1]+Fe[11]*Q[2]+Fe[15]}ft.sort((H,Q)=>Q.depth-H.depth||H.index-Q.index),Dt(hr,"main",ft)}if(hr.end(),N&&W){He.copyBufferToBuffer(W.models,0,W.priorModels,0,W.models.size);for(let H of mt.values())H.palette&&He.copyBufferToBuffer(H.palette,0,H.priorPalette,0,H.palette.size)}let Zr=p?.end(He,ot)??0;A.submit([He.finish()]),pe=!1,de+=ie,ie=0,pt=!0;let Y=Nt||T?It.reduce((H,Q)=>H+Q.geometry.levels[0].indices.length*Q.count/3,0):0;return{instances:Le.length,batches:W?.n??0,transparentDrawCalls:Ir,meshes:mt.size,textures:lt.size,uploadedBytes:de,irradianceBytes:_e,shadowBytes:y?E+Le.length*4:0,shadowDrawCalls:Nt?It.length:0,shadowTriangles:Nt?Y:0,reflectionDrawCalls:T?It.length:0,reflectionTriangles:T?Y:0,reflectionBytes:le?.bytes??0,environmentBytes:m?.bytes??0,hdrBytes:p?oe*re*4+ae:0,postDrawCalls:Zr,temporalSamples:p?.commit(Fe)??0,gpuSkins:St,paletteBytes:me}}async function ur(V){if(Bt(),ue)throw Error("Visibility readback already pending");if(!pt)throw Error("Draw a frame before reading visibility");if(!W)return V?[]:0;let fe=W.args.size,oe=r.createBuffer({size:fe,usage:I.MAP_READ|I.COPY_DST});ue=fe;try{let re=r.createCommandEncoder();re.copyBufferToBuffer(W.args,0,oe,0,fe),A.submit([re.finish()]),await oe.mapAsync(GPUMapMode.READ),Bt();let ae=new Uint32Array(oe.getMappedRange());if(V)return Array.from({length:ae.length/5},(ve,ye)=>ae[ye*5+1]);let le=0;for(let ve=1;ve<ae.length;ve+=5)le+=ae[ve];return le}finally{oe.destroy(),ue=0}}return{draw:ke,resetHistory:()=>p?.reset(),visibleCount:()=>ur(!1),visibleCounts:()=>ur(!0),whenLost:ne,get lost(){return X},dispose(){se||(se=!0,Ge=null,It=[],ft=[],mt.clear(),lt.clear(),W=null,z?.destroy(),O?.destroy(),U?.destroy(),P?.destroy(),$?.destroy(),Z?.destroy(),D?.destroy(),J?.destroy(),ee?.destroy(),m?.dispose(),p?.dispose(),t.unconfigure(),r.destroy())}}}function Os(e={}){return Vs(e)}async function Gs(e={}){let{canvas:t,graphics:r}=e;if(!t)throw TypeError("WebGPU requires a canvas");let n=await Ln(t,e.lights?.length&&r?.lights===void 0?{...r,lights:e.lights}:r);try{return Vs(e,n)}catch(i){throw n.dispose(),i}}function Vs({canvas:e,scene:t=new Qe,physics:r=new Gt,camera:n={},graphics:i,lights:o,pixelRatio:s=1,step:a,render:c,hz:f,maxSteps:l,capacity:u,playback:d},h){if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid pixel ratio");if(a!==void 0&&typeof a!="function")throw TypeError("Expected step callback");if(c!==void 0&&typeof c!="function")throw TypeError("Expected render callback");let p=!1,m,y,x=null,g=!1,v=!1,w=new AbortController,b=new Rr({hz:f,maxSteps:l,capacity:u,playback:d,step:(M,F,N)=>a?.(I,M,F,N),render:M=>{c?.(I,M),m&&!p&&S()}});function E(){if(p)throw Error("Engine disposed")}function T(){E(),e&&R()}function R(M){let F=getComputedStyle(e),N=M?.width??e.clientWidth-parseFloat(F.paddingLeft)-parseFloat(F.paddingRight),_=M?.height??e.clientHeight-parseFloat(F.paddingTop)-parseFloat(F.paddingBottom),k=Math.round(N*s),U=Math.round(_*s);if(!(k>0&&U>0)||e.width===k&&e.height===U)return;let P=F.width,L=F.height;e.width!==k&&(e.width=k),e.height!==U&&(e.height=U),F.width!==P&&(e.style.width=P),F.height!==L&&(e.style.height=L),x&&!g&&S()}function S(){if(E(),!m)throw Error("Drawing requires a canvas");return x=m.draw(t,n),x}function A(){e&&(document.hidden||g)||v?b.pause():b.paused&&(m?.resetHistory?.(),b.resume())}let I={scene:t,physics:r,camera:n,runtime:b,...h?{gpu:h}:{},get stats(){return x},get disposed(){return p},draw:S,resize:T,resetHistory(){E(),m?.resetHistory?.()},start(M){return E(),b.start(M),A(),I},stop(){return E(),b.stop(),I},pause(){return E(),v=!0,A(),I},resume(){return E(),v=!1,A(),I},advance(M,F){return E(),b.advance(M,F)},dispose(){p||(p=!0,w.abort(),y?.disconnect(),b.dispose(),m?.dispose(),m=void 0)}};if(e)try{T(),m=h??Fn(e,o?.length&&i?.lights===void 0?{...i,lights:o}:i);let M={signal:w.signal};h?h.whenLost.then(()=>{p||(g=!0,A())}):(e.addEventListener("webglcontextlost",()=>{g=!0,A()},M),e.addEventListener("webglcontextrestored",()=>{g=!1,A(),S()},M)),document.addEventListener("visibilitychange",A,M),typeof ResizeObserver<"u"&&(y=new ResizeObserver(([F])=>{p||R(F.contentRect)}),y.observe(e))}catch(M){throw I.dispose(),M}return I}function js({positions:e,indices:t,normals:r,uvs:n,tangents:i}){function o(h,p,m){if(!Array.isArray(h)&&!(ArrayBuffer.isView(h)&&typeof h.length=="number"))throw TypeError(p+" must be a numeric array");if(!h.length||h.length%m)throw RangeError(p+" must contain complete groups of "+m);return h.length/m}let s=o(e,"positions",3);o(t,"indices",3);function a(h,p,m){if(o(h,p,m)!==s)throw RangeError(p+" must match the position count");let y=new Float32Array(h.length);for(let x=0;x<y.length;x++){let g=h[x];if(!Number.isFinite(g)||!Number.isFinite(Math.fround(g)))throw RangeError(p+"["+x+"] must be a finite float32");y[x]=g}return y}let c=a(e,"positions",3),f=s<=65536?new Uint16Array(t.length):new Uint32Array(t.length);for(let h=0;h<f.length;h++){let p=t[h];if(!Number.isInteger(p)||p<0||p>=s)throw RangeError("indices["+h+"] must be a valid vertex index");f[h]=p}let l=r===void 0?new Float32Array(c.length):a(r,"normals",3),u={positions:c,indices:f,normals:l};n!==void 0&&(u.uvs=a(n,"uvs",2));let d=r===void 0?new Float64Array(c.length):l;if(r===void 0)for(let h=0;h<f.length;h+=3){let p=3*f[h],m=3*f[h+1],y=3*f[h+2],x=c[m]-c[p],g=c[m+1]-c[p+1],v=c[m+2]-c[p+2],w=c[y]-c[p],b=c[y+1]-c[p+1],E=c[y+2]-c[p+2],T=g*E-v*b,R=v*w-x*E,S=x*b-g*w;for(let A=h;A<h+3;A++){let I=3*f[A];d[I]+=T,d[I+1]+=R,d[I+2]+=S}}for(let h=0;h<l.length;h+=3){let p=Math.hypot(d[h],d[h+1],d[h+2]);if(p)l[h]=d[h]/p,l[h+1]=d[h+1]/p,l[h+2]=d[h+2]/p;else{if(r!==void 0)throw RangeError("normals must be nonzero at vertex "+h/3);l[h+1]=1}}if(i!==void 0){let h=a(i,"tangents",4);for(let p=0;p<h.length;p+=4)if(Math.abs(Math.hypot(h[p],h[p+1],h[p+2])-1)>.001||Math.abs(h[p+3])!==1)throw RangeError("Invalid tangent at vertex "+p/4);u.tangents=h}return u}function al(){return`self.onmessage = function(event) {
    try {
      const mesh = (${js.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`}async function Xs(e,{signal:t,worker:r=!0}={}){if(typeof r!="boolean")throw TypeError("worker must be boolean");if(t!==void 0&&(typeof t?.aborted!="boolean"||typeof t.addEventListener!="function"||typeof t.removeEventListener!="function"))throw TypeError("signal must be an AbortSignal");if(t?.aborted)throw t.reason;let{positions:n,indices:i,normals:o,uvs:s,tangents:a}=e,c={positions:n,indices:i,normals:o,uvs:s,tangents:a};if(r&&typeof Worker=="function"){let f,l,u,d;try{f=URL.createObjectURL(new Blob([al()],{type:"text/javascript"})),l=new Worker(f),d=await new Promise((h,p)=>{if(u=()=>p(t.reason),t?.addEventListener("abort",u,{once:!0}),t?.aborted)return u();l.onmessage=m=>h(m.data),l.onerror=m=>{m.preventDefault(),h(null)},l.onmessageerror=()=>h(null),l.postMessage(c)})}catch{}finally{u&&t?.removeEventListener("abort",u),l?.terminate(),f&&URL.revokeObjectURL(f)}if(t?.aborted)throw t.reason;if(d?.mesh)return d.mesh;if(d?.message){let h=d.name==="TypeError"?TypeError:RangeError;throw new h(d.message)}}if(await Promise.resolve(),t?.aborted)throw t.reason;return js(c)}var cl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Or=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function zn(e,t){if(!Array.isArray(e)&&!ArrayBuffer.isView(e)||e.length!==3||![e[0],e[1],e[2]].every(Number.isFinite))throw TypeError(t+" must be three finite numbers")}function Bn(e){let t=Math.hypot(...e);if(!t||!Number.isFinite(t))throw RangeError("Invalid direction");return[e[0]/t,e[1]/t,e[2]/t]}function Hs(e,t,r,n){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");if(![t,r,n].every(Number.isFinite)||t<=0)throw RangeError("Expected a positive aspect and finite coordinates");let{eye:i,m:o}=Rt(e,t),s=(a,c)=>[0,4,8].map(f=>o[f+a]-c*o[f+3]);return{origin:i,direction:Bn(Or(s(1,n),s(0,r)))}}var _i=6,Ui=new WeakMap,qs=new WeakMap,Ws=()=>[1/0,1/0,1/0,-1/0,-1/0,-1/0];function Ys(e){let t=qs.get(e);if(t&&t.revision===e.revision)return t;let r=Ws(),n=e.positions;for(let i=0;i<n.length;i+=3)for(let o=0;o<3;o++)r[o]=Math.min(r[o],n[i+o]),r[o+3]=Math.max(r[o+3],n[i+o]);return t={box:r,revision:e.revision},qs.set(e,t),t}function $s(e,t,r){let n=Ys(e.mesh).box,i=e.matrix;for(let o=0;o<3;o++){let s=i[12+o],a=s;for(let c=0;c<3;c++){let f=i[c*4+o],l=f*n[c],u=f*n[c+3];s+=Math.min(l,u),a+=Math.max(l,u)}t[r+o]=s,t[r+o+3]=a}}function fl({positions:e,indices:t}){return Ks(t.length/3,(r,n,i)=>{let o=t[r*3]*3,s=t[r*3+1]*3,a=t[r*3+2]*3;for(let c=0;c<3;c++)n[i+c]=Math.min(e[o+c],e[s+c],e[a+c]),n[i+c+3]=Math.max(e[o+c],e[s+c],e[a+c])},Float32Array)}function Ks(e,t,r=Float64Array){let n=e,i=new r(e*6),o=new Uint32Array(e);for(let c=0;c<e;c++)t(c,i,6*c),o[c]=c;function s(c,f){let l=1/0,u=1/0,d=1/0,h=-1/0,p=-1/0,m=-1/0;for(let x=c;x<f;x++){let g=6*o[x];l=Math.min(l,i[g]),u=Math.min(u,i[g+1]),d=Math.min(d,i[g+2]),h=Math.max(h,i[g+3]),p=Math.max(p,i[g+4]),m=Math.max(m,i[g+5])}let y=[l,u,d,h,p,m];return f-c<=_i?(n-=f-c,n||(i=null),{box:y,start:c,end:f}):{box:y,start:c,end:f,left:null,right:null}}function a(c){let{box:f,start:l,end:u}=c,d=0;for(let m=1;m<3;m++)f[m+3]-f[m]>f[d+3]-f[d]&&(d=m);let h=f[d]+f[d+3],p=l;for(let m=l;m<u;m++){let y=6*o[m]+d;if(i[y]+i[y+3]<h){let x=o[m];o[m]=o[p],o[p++]=x}}Math.min(p-l,u-p)<(u-l)/8&&(p=l+Math.floor((u-l)/2)),c.left=s(l,p),c.right=s(p,u)}return{root:s(0,e),order:o,split:a}}function Pn(e,t,r){let n=0,i=1/0;for(let o=0;o<3;o++){if(!r[o]){if(t[o]<e[o]||t[o]>e[o+3])return 1/0;continue}let s=(e[o]-t[o])/r[o],a=(e[o+3]-t[o])/r[o];if(n=Math.max(n,Math.min(s,a)),i=Math.min(i,Math.max(s,a)),n>i)return 1/0}return n}function Js(e,t,r,n,i){function o(s,a){if(a===1/0||a>n.limit)return;if(!s.left&&s.end-s.start>_i&&e.split(s),!s.left){for(let l=s.start;l<s.end;l++)i(e.order[l]);return}let c=Pn(s.left.box,t,r),f=Pn(s.right.box,t,r);c<=f?(o(s.left,c),o(s.right,f)):(o(s.right,f),o(s.left,c))}o(e.root,Pn(e.root.box,t,r))}function ll(e){let t=[e[0],e[1],e[2]],r=[e[4],e[5],e[6]],n=[e[8],e[9],e[10]],i=Or(r,n),o=Or(n,t),s=Or(t,r);return[...i,...o,...s,cl(t,i)]}function ul(e,t,r,n,i){let{mesh:o,matrix:s,material:a}=e,c=r[0]-s[12],f=r[1]-s[13],l=r[2]-s[14],u=i.o,d=i.d;for(let g=0;g<3;g++){let v=t[g*3],w=t[g*3+1],b=t[g*3+2];u[g]=(v*c+w*f+b*l)/t[9],d[g]=(v*n[0]+w*n[1]+b*n[2])/t[9]}let h=Ys(o),p=Pn(h.box,u,d);if(p===1/0||p>i.limit)return;let{positions:m,indices:y}=o;function x(g){let v=y[g*3]*3,w=y[g*3+1]*3,b=y[g*3+2]*3,E=m[w]-m[v],T=m[w+1]-m[v+1],R=m[w+2]-m[v+2],S=m[b]-m[v],A=m[b+1]-m[v+1],I=m[b+2]-m[v+2],M=d[1]*I-d[2]*A,F=d[2]*S-d[0]*I,N=d[0]*A-d[1]*S,_=E*M+T*F+R*N;if(_===0||!a.doubleSided&&_<0)return;let k=u[0]-m[v],U=u[1]-m[v+1],P=u[2]-m[v+2],L=(k*M+U*F+P*N)/_;if(L<0||L>1)return;let z=U*R-P*T,O=P*E-k*R,B=k*T-U*E,j=(d[0]*z+d[1]*O+d[2]*B)/_;if(j<0||L+j>1)return;let $=(S*z+A*O+I*B)/_;$<0||$>i.limit||!Number.isFinite($)||(i.limit=$,i.item=e,i.rows=t,i.t=g,i.u=L,i.v=j,i.sign=_<0?-1:1)}if(y.length<=3*_i)for(let g=0;g<y.length/3;g++)x(g);else h.tree??=fl(o),Js(h.tree,u,d,i,x)}function hl({item:e,rows:t,limit:r,t:n,u:i,v:o,sign:s},a,c){let{positions:f,indices:l,normals:u,uvs:d}=e.mesh,h=l[n*3],p=l[n*3+1],m=l[n*3+2],y=1-i-o;function x(w,b,E){return y*w[h*b+E]+i*w[p*b+E]+o*w[m*b+E]}let g=u&&[x(u,3,0),x(u,3,1),x(u,3,2)];if(!g||!Math.hypot(...g)){let w=b=>[f[b]-f[h*3],f[b+1]-f[h*3+1],f[b+2]-f[h*3+2]];g=Or(w(p*3),w(m*3))}let v=w=>(g[0]*t[w]+g[1]*t[w+3]+g[2]*t[w+6])*s/t[9];return{id:e.id,triangle:n,distance:r,point:[a[0]+r*c[0],a[1]+r*c[1],a[2]+r*c[2]],normal:Bn([v(0),v(1),v(2)]),uv:d?[x(d,2,0),x(d,2,1)]:null,barycentric:[y,i,o]}}function Zs(e,t,r,n=1/0){if(!e||typeof e.update!="function")throw TypeError("Expected a Scene");if(zn(t,"origin"),zn(r,"direction"),!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Expected nonnegative maxDistance");r=Bn(r);let i=e.update();if(!i.length)return Ui.delete(e),null;let o=Ui.get(e);if(!o||e.revision===void 0||o.revision!==e.revision||o.dynamic.some(([a,c])=>a.revision!==c)){o=Ks(i.length,(c,f,l)=>$s(i[c],f,l)),o.revision=e.revision,o.inverses=new Array(i.length);let a=new Map;for(let{mesh:c}of i)c.revision!==void 0&&a.set(c,c.revision);o.dynamic=Array.from(a),Ui.set(e,o)}let s={limit:n,o:[0,0,0],d:[0,0,0],item:null,rows:null,t:0,u:0,v:0,sign:1};return Js(o,t,r,s,a=>ul(i[a],o.inverses[a]??=ll(i[a].matrix),t,r,s)),s.item?hl(s,t,r):null}function Qs(e,{aspect:t=1,fov:r=Math.PI/3,padding:n=1.1,direction:i=[0,.2,1],up:o=[0,1,0]}={}){if(!Number.isFinite(t)||t<=0||!Number.isFinite(n)||n<1||!Number.isFinite(r)||r<=0||r>=Math.PI)throw RangeError("Invalid camera fit settings");zn(i,"direction"),zn(o,"up");let s=Bn(i),a=e.update();if(!a.length)throw RangeError("No visible geometry to frame");let c=Ws(),f=new Float64Array(6);for(let m of a){$s(m,f,0);for(let y=0;y<3;y++)c[y]=Math.min(c[y],f[y]),c[y+3]=Math.max(c[y+3],f[y+3])}let l=[0,1,2].map(m=>(c[m+3]+c[m])/2),u=Math.max(1e-6,Math.hypot(...l.map((m,y)=>m-c[y]))),d=Math.atan(Math.tan(r*.5)*Math.min(t,1)),h=u*n/Math.sin(d),p={eye:l.map((m,y)=>m+s[y]*h),target:l,up:Array.from(o),fov:r,near:Math.max(u*1e-5,(h-u)*.5),far:h+u*1.2};return Rt(p,t),p}var je=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],$e=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Be=(e,t,r)=>[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[2]*r],nr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],ia=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Lt=e=>Math.hypot(e[0],e[1],e[2]),Gr=(e,t)=>[e[t],e[t+1],e[t+2]],ea=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],Mr=e=>Number.isFinite(e)&&Math.abs(e)<=1e40;function zi(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3||!Gr(e,0).every(Mr))throw TypeError(t+" must contain three finite world coordinates");return Gr(e,0)}function ki(e,t,r){if(!Mr(t)||t<1e-30)throw RangeError("Expected positive finite sphere radius in range");return[zi(e,"center"),zi(r,"delta")]}function dl(e){if(!Array.isArray(e))throw TypeError("Expected terrain source array");let t=0,r=new Set;for(let c of e){let{id:f,mesh:l,matrix:u=ea}=c??{};if(typeof f!="string"||!f.trim()||r.has(f))throw TypeError("Expected unique nonempty terrain id");if(r.add(f),!(l?.positions instanceof Float32Array)||l.positions.length%3||!(l.indices instanceof Uint16Array||l.indices instanceof Uint32Array)||l.indices.length%3)throw TypeError("Expected indexed triangle geometry");if(!(Array.isArray(u)||ArrayBuffer.isView(u))||u.length!==16||!Array.from(u).every(Number.isFinite)||u[3]||u[7]||u[11]||u[15]!==1)throw TypeError("Expected finite affine matrix");if(t+=l.indices.length/3,t>1e6)throw RangeError("Terrain exceeds one million triangles")}let n=new Float64Array(t*9),i=new Uint32Array(t),o=[],s=[],a=0;for(let{id:c,mesh:f,matrix:l=ea}of e){let u=f.positions;s.push(a/9),i.fill(o.length,a/9,a/9+f.indices.length/3),o.push(c);for(let d of f.indices){let h=3*d;if(h>=u.length)throw RangeError("Terrain index outside positions");for(let p=0;p<3;p++){let m=u[h]*l[p]+u[h+1]*l[4+p]+u[h+2]*l[8+p]+l[12+p];if(!Mr(m))throw RangeError("Invalid transformed terrain coordinate");n[a++]=m}}}return{data:n,owner:i,names:o,starts:s}}function Bi(e,t,r,n){if(r===n)return null;let i=[1/0,1/0,1/0],o=[-1/0,-1/0,-1/0];for(let l=r;l<n;l++)for(let u=0;u<3;u++){let d=t[l]*9+u;i[u]=Math.min(i[u],e[d],e[d+3],e[d+6]),o[u]=Math.max(o[u],e[d],e[d+3],e[d+6])}if(n-r<=8)return{lo:i,hi:o,start:r,end:n};let s=$e(o,i),a=s.indexOf(Math.max(...s)),c=1.5*(i[a]+o[a]),f=r;for(let l=r;l<n;l++){let u=t[l]*9+a;if(e[u]+e[u+3]+e[u+6]<c){let d=t[l];t[l]=t[f],t[f++]=d}}return Math.min(f-r,n-f)<(n-r)/8&&(f=r+n>>1),{lo:i,hi:o,left:Bi(e,t,r,f),right:Bi(e,t,f,n)}}function Li(e,t,r,n,i,o){let s=0,a=i;for(let c=0;c<3;c++){let f=c===1?r+o:r,l=e.lo[c]-t[c]-f,u=e.hi[c]-t[c]+f;if(n[c]){let d=l/n[c],h=u/n[c];if(s=Math.max(s,Math.min(d,h)),a=Math.min(a,Math.max(d,h)),s>a)return 1/0}else if(l>0||u<0)return 1/0}return s}function Di(e,t,r,n){for(let i=0;i<e.length;i++){let o=$e(e[(i+1)%e.length],e[i]);if(je(ia(o,$e(r,e[i])),t)<-n*Lt(o))return!1}return!0}function ta(e,t,r,n){let i=je(t,t);if(!i)return 1/0;let o=-je(e,t)/i;if(o<=0)return 1/0;let s=Lt(Be(e,t,o));return s>=r-n?1/0:o-Math.sqrt((r-s)*(r+s)/i)}function ra(e,t,r,n,i,o,s){let a=je(t,$e(r,e[0])),c=je(t,i),f=a<0?-1:a>0?1:c>0?-1:1,l=Be(r,t,-a),u=l,d=Math.abs(a),h=Di(e,t,l,o);if(!h){d=1/0;for(let y=0;y<e.length;y++){let x=e[y],g=$e(e[(y+1)%e.length],x),v=Math.max(0,Math.min(1,je($e(r,x),g)/je(g,g))),w=Be(x,g,v),b=Lt($e(r,w));b<d&&(u=w,d=b)}}if(d<=n+o){let y=h||!d?nr(t,f):nr($e(r,u),1/d),x=Math.max(0,n-d);return x>o||je(i,y)<-Number.EPSILON*8*Lt(i)?{fraction:0,point:u,normal:y,penetration:x}:null}if(c*f<0){let y=(f*n-a)/c;if(y>=0&&y<=s){let x=Be(Be(r,i,y),t,-f*n);if(Di(e,t,x,o))return{fraction:y,point:x,normal:nr(t,f),penetration:0}}}let p=null;function m(y,x){let g=Be($e(r,x),i,y),v=Lt(g);!v||je(g,i)>=0||(s=y,p={fraction:y,point:x,normal:nr(g,1/v),penetration:0})}for(let y=0;y<e.length;y++){let x=e[y],g=$e(e[(y+1)%e.length],x),v=$e(r,x),w=ta(v,i,n,o);w>=0&&w<=s&&m(w,x);let b=je(g,g),E=je(v,g)/b,T=je(i,g)/b,R=ta(Be(v,g,-E),Be(i,g,-T),n,o);if(R>=0&&R<=s){let S=E+T*R;S>=0&&S<=1&&m(R,Be(x,g,S))}}return p}function pl(e,t,r,n,i,o,s,a,c){let f=t*9,l=e.data,u=[Gr(l,f),Gr(l,f+3),Gr(l,f+6)],d=ia($e(u[1],u[0]),$e(u[2],u[0])),h=Lt(d);if(!h)return null;let p=nr(d,1/h);if(!a)return ra(u,p,r,n,i,o,s);let m=u.map(([R,S,A])=>[R,S-a,A]),y=u.map(([R,S,A])=>[R,S+a,A]),x=null,g=p[1]!==0,v,w=1/0;function b(R,S,A,I){if(g){let F=A*je(S,$e(R[0],r));if(F<0)g=!1;else if(F<w){w=F;let N=nr(S,A);v={fraction:0,normal:N,point:I(Be(r,N,F)),penetration:n+F}}}let M=ra(R,S,r,n,i,o,s);!M||x&&M.fraction===s&&M.penetration<=x.penetration||(s=M.fraction,M.point=I(M.point),x=M)}let E=Math.sign(p[1]);b(m,p,-E,([R,S,A])=>[R,S+a,A]),b(y,p,E,([R,S,A])=>[R,S-a,A]);let T=c&&g&&Di(u,p,v.point,o)?v:null;for(let R=0;R<3;R++){let S=(R+1)%3,A=u[R],I=$e(u[S],A),M=Math.hypot(I[0],I[2]);if(!M)continue;let F=[-I[2]/M,0,I[0]/M];b([m[R],m[S],y[S],y[R]],F,E,([N,,_])=>{let k=((N-A[0])*I[0]+(_-A[2])*I[2])/(M*M);return Be(A,I,Math.min(1,Math.max(0,k)))})}return g?T??v:x}function na(e,t){if(!Mr(e)||e<2*t)throw RangeError("Capsule height must be finite and at least twice the radius");return e/2-t}function Pi(e,t,r,n,i,o=!1,s=0,a=!1){if(!e.root)return null;let c=null,f=1,l=Math.min(r*1e-6,Math.max(r*1e-10,8*Number.EPSILON*Lt(t)));function u(d,h){if(!(h>f)){if(i.nodesVisited++,d.left){let p=Li(d.left,t,r+l,n,f,s),m=Li(d.right,t,r+l,n,f,s);p<=m?(u(d.left,p),u(d.right,m)):(u(d.right,m),u(d.left,p));return}for(let p=d.start;p<d.end;p++){i.trianglesTested++;let m=e.order[p],y=e.owner[m],x=pl(e,m,t,r,n,l,f,s,a);if(!x)continue;let g=e.names[y],v=m-e.starts[y];if(c&&x.fraction===f){let w=x.penetration-c.penetration,b=o?l:0;if(w<-b)continue;if(w<=b){let E=o?x.normal[1]-c.normal[1]:0;if(E<0||E===0&&(g>c.id||g===c.id&&v>c.triangle))continue}}f=x.fraction,c={id:g,triangle:v,...x,distance:Lt(n)*f}}}}return u(e.root,Li(e.root,t,r+l,n,1,s)),c}var Ar=class e{#e;#t={nodesVisited:0,trianglesTested:0};constructor(t){let r=dl(t),n=new Uint32Array(r.owner.length);for(let i=0;i<n.length;i++)n[i]=i;this.#e={...r,order:n,root:Bi(r.data,n,0,n.length)}}static fromScene(t,r){let n=t.update();return new e(r===void 0?n:n.filter(r))}get size(){return this.#e.order.length}get stats(){return{...this.#t}}sweep(t,r,n){let[i,o]=ki(t,r,n);return this.#t={nodesVisited:0,trianglesTested:0},Pi(this.#e,i,r,o,this.#t)}sweepCapsule(t,r,n,i){let[o,s]=ki(t,r,i),a=na(n,r);return this.#t={nodesVisited:0,trianglesTested:0},Pi(this.#e,o,r,s,this.#t,!1,a)}move(t,r,n,i){return this.#r(t,r,0,n,i)}moveCapsule(t,r,n,i,o){return this.#r(t,r,na(n,r),i,o)}#r(t,r,n,i,{maxSlope:o=Math.PI/4,iterations:s=8,snapDistance:a=0,stepHeight:c=0}={}){let[f,l]=ki(t,r,i);if(!Number.isFinite(o)||o<0||o>Math.PI/2)throw RangeError("maxSlope must be in [0, pi/2]");if(!Number.isInteger(s)||s<1||s>32)throw RangeError("iterations must be an integer from 1 to 32");if(!Mr(a)||a<0)throw RangeError("Invalid snapDistance");if(!Mr(c)||c<0)throw RangeError("Invalid stepHeight");this.#t={nodesVisited:0,trianglesTested:0};let u=(w,b,E=!1)=>Pi(this.#e,w,r,b,this.#t,E,n,!0),d=r*1e-8,h=[],p=Math.cos(o)-1e-12,m=w=>w[1]>0&&w[1]>=p;for(let w=0;w<s;w++){let b=u(f,l);if(!b){f=Be(f,l,1);break}h.push(b);let E=b.normal;f=Be(Be(f,l,b.fraction),E,b.penetration),l=nr(l,1-b.fraction);let T=je(l,E);if(T<0){let R=Be(l,E,-T);if(E[1]>0&&!m(E)&&R[1]>Math.max(0,l[1])){let S=[E[0],0,E[2]];l=Be(l,S,-je(l,S)/je(S,S)),l[1]=Math.max(0,l[1])}else l=R}}function y(w,b,E=w[1]){if(!b)return!1;let T=b.normal;if(m(T))return!0;if(!c||T[1]<=0)return!1;let R=b.point[1]+n+r;if(R>E+c+d)return!1;let S=[w[0],w[1]-b.distance,w[2]],A=[0,R-S[1],0];if(A[1]<0||u(S,A)?.fraction<1)return!1;let I=[-T[0]*r*1.1,0,-T[2]*r*1.1],M=Be(S,A,1);if(u(M,I))return!1;let F=u(Be(M,I,1),[0,-d,0],!0);return!!F&&m(F.normal)&&F.penetration<=d}if(c>0&&i[1]<=0&&(i[0]||i[2])&&h.some(w=>!m(w.normal)&&w.normal[1]>=0)&&!h.some(w=>w.penetration>r*1e-8)){let w=zi(t,"center"),b=u(w,[0,-d,0],!0);if(y(w,b)){let E=[0,c,0],T=u(w,E),R=Be(w,E,T?.fraction??1),S=[i[0],0,i[2]],A=u(R,S),I=Be(R,S,A?.fraction??1);if(je($e(I,f),S)>d*Lt(S)){let M=[0,w[1]-I[1]+i[1]-a-d,0],F=u(I,M,!0);F&&y(I,F,w[1])&&F.penetration<=d&&(f=Be(I,M,F.fraction),h.length=0,T&&h.push(T),A&&h.push(A),h.push(F))}}}let x=i[1]>0?d:Math.max(d,a),g=u(f,[0,-x,0],!0),v=y(f,g);return v&&g.distance>0&&g.distance<=a&&i[1]<=0&&(f[1]-=g.distance,h.push(g)),{position:f,grounded:v,contacts:h}}};async function sa(e,{sceneIndex:t,signal:r}={}){r?.throwIfAborted();let n;try{if(n=await Nn(e,{sceneIndex:t}),r?.throwIfAborted(),n.lights.length)throw new TypeError("Streamed GLB chunks must use scene-level lights");if(n.animations.length)throw new TypeError("Animated scenes cannot be streamed as static world chunks");let{scene:i,nodeIds:o,dispose:s}=n,a=new Map;for(let c of o)c!==null&&a.set(c,i.get(c));for(let{id:c,mesh:f}of i.update()){let l=a.get(c)??i.get(c);if(l.mesh!==f)throw new TypeError("Skinned scenes cannot be streamed as static world chunks");a.set(c,l)}if(a.size!==i.size)throw new Error("Incomplete world chunk hierarchy");return{nodes:Array.from(a.values()),dispose:s}}catch(i){throw n?.dispose(),r?.throwIfAborted(),i}}function Vr(e,t){if(!Number.isSafeInteger(e)||e<1)throw new RangeError(t+" must be a positive safe integer");return e}function Ci(e,t){if(!Number.isFinite(e)||e<0)throw new RangeError(t+" must be a finite nonnegative distance");return e}function oa(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Array.from(e).every(r=>Number.isFinite(r)&&Number.isFinite(Math.fround(r))))throw new TypeError(t+" must contain three finite float32 coordinates");return Object.freeze(Array.from(e))}function aa(e){return typeof e=="string"&&e.trim().length>0}function ml(e,t,r){if(!Array.isArray(r?.nodes)||r.dispose!==void 0&&typeof r.dispose!="function")throw new TypeError("Expected a world asset with a nodes array and optional dispose function");if(r.bytes!==void 0&&Vr(r.bytes,"asset.bytes")>t.bytes)throw new RangeError("Asset exceeds chunk byte reservation: "+t.id);let n=new Set,i=new Map;for(let l of r.nodes){if(!aa(l?.id)||n.has(l.id))throw new TypeError("Invalid or duplicate local node id");n.add(l.id);let u=l.parent??null;i.has(u)||i.set(u,[]),i.get(u).push(l)}let o=i.get(null)??[];for(let l=0;l<o.length;l++){let u=i.get(o[l].id);if(u)for(let d of u)o.push(d)}if(o.length!==n.size)throw new RangeError("Missing local parent or cycle in chunk "+t.id);let s=t.id,a=l=>s+"/"+l;e.add({id:s,position:t.center});let c=e.bindTransform(s);function f(){if(e.has(s)){try{c()}catch(l){if(l instanceof RangeError)return;throw l}e.remove(s)}}try{for(let l of o)e.add({...l,id:a(l.id),parent:l.parent==null?s:a(l.parent)});e.update()}catch(l){throw f(),l}return f}var Dn=class{#e;#t=new Map;#r;#n;#o;#s;#a;#m;#u;#f;#c;#h=0;#d=0;#l;#i=new Set;#p=new Map;#g=new Map;#y=new Set;#v=0;#x=!1;#b=!1;#w=!1;#T;#E;constructor(t,{chunks:r,load:n,loadDistance:i,unloadDistance:o=i,maxBytes:s,maxChunks:a=64,concurrency:c=4,onError:f=()=>{}}){if(!(t instanceof Qe))throw new TypeError("Expected a Scene");if(typeof n!="function"||typeof f!="function")throw new TypeError("load and onError must be functions");if(this.#e=t,this.#r=n,this.#n=f,this.#o=Ci(i,"loadDistance"),this.#s=Ci(o,"unloadDistance"),o<i)throw new RangeError("unloadDistance must be at least loadDistance");if(this.#a=Vr(s,"maxBytes"),this.#m=Vr(a,"maxChunks"),this.#u=Vr(c,"concurrency"),!Array.isArray(r))throw new TypeError("Expected a chunks array");for(let{id:l,center:u,radius:d=0,bytes:h}of r){if(!aa(l)||l.includes("/")||this.#t.has(l)||t.has(l))throw new TypeError("Expected a unique, unused chunk id without /");if(Vr(h,"chunk.bytes")>s)throw new RangeError("Chunk exceeds maxBytes: "+l);this.#t.set(l,Object.freeze({id:l,center:oa(u,"center"),radius:Ci(d,"radius"),bytes:h}))}}#A=0;get revision(){return this.#A}get stats(){let t=0,r=0,n=0;for(let i of this.#g.keys())t+=i.bytes;for(let i of this.#p.values())i.signal.aborted&&n++;for(let i of this.#i)!this.has(i.id)&&!this.#p.has(i)&&r++;return{resident:this.#g.size,residentBytes:t,reservedBytes:this.#v,active:this.#p.size,canceling:n,queued:r,failed:this.#y.size}}has(t){return this.#g.has(this.#t.get(t))}update(t){if(this.#x)throw new Error("WorldStream is disposed");let r=oa(t,"eye");return r.every((n,i)=>n===this.#f?.[i])?this:(this.#b||(this.#d=0,clearTimeout(this.#l),this.#l=void 0),this.#f=r,this.#c=void 0,this.#R(),this)}retry(t){if(this.#x)throw new Error("WorldStream is disposed");let r=this.#t.get(t);if(!r)throw new RangeError("Unknown chunk: "+t);return this.#y.delete(r)&&(this.#c=void 0,this.#R()),this}idle(){return this.#T??Promise.resolve()}dispose(){this.#x||(this.#x=!0,clearTimeout(this.#l),this.#l=void 0,this.#c=[],this.#t.clear(),this.#y.clear(),this.#r=null,this.#R())}#F(){let t=[];for(let r of this.#t.values()){let[n,i,o]=r.center,s=Math.max(0,Math.hypot(n-this.#f[0],i-this.#f[1],o-this.#f[2])-r.radius);s>this.#s&&this.#y.delete(r),!this.#y.has(r)&&s<=(this.#i.has(r)?this.#s:this.#o)&&t.push({chunk:r,d:s})}return t.sort((r,n)=>r.d-n.d),this.#h=0,t}#M(){let t=this.#c??=this.#F();for(;this.#h<t.length&&this.#y.has(t[this.#h].chunk);)this.#h++;this.#i.clear();let r=this.#a;for(let n=this.#h;n<t.length;n++){let{chunk:i}=t[n];if(!(this.#y.has(i)||i.bytes>r)&&(r-=i.bytes,this.#i.add(i),this.#i.size===this.#m||r===0))break}}#R(t=!0){if(this.#b){this.#w=!0;return}this.#b=!0,this.#T??=new Promise(r=>{this.#E=r});try{do{this.#w=!1,t&&this.#M(),t=!0;for(let[r,n]of this.#p)this.#i.has(r)||n.abort();for(let[r,{asset:n,detach:i}]of this.#g)this.#i.has(r)||(this.#g.delete(r),this.#A++,i(),this.#S(r,n),this.#v-=r.bytes);for(let r of this.#i){if(this.#w||this.#p.size>=this.#u||this.#p.size+this.#g.size>=this.#m)break;if(this.#g.has(r)||this.#p.has(r)||r.bytes>this.#a-this.#v)continue;if(this.#d>=16){this.#l??=setTimeout(()=>{this.#l=void 0,this.#d=0,this.#R(!1)},0);break}this.#d++;let n=new AbortController;this.#p.set(r,n),this.#v+=r.bytes,this.#U(r,n.signal)}}while(this.#w)}finally{this.#b=!1,this.#p.size===0&&this.#l===void 0&&(this.#d=0,this.#x&&(this.#e=null,this.#n=null),this.#E(),this.#T=this.#E=void 0)}}#N(t,r){try{this.#n(t,r)}catch{}}#S(t,r){try{r?.dispose?.()}catch(n){this.#N(n,t)}}async#U(t,r){let n,i=!1;try{if(n=await this.#r(t,r),r.aborted||this.#x)return;let o=ml(this.#e,t,n);if(r.aborted||this.#x){o();return}this.#g.set(t,{asset:n,detach:o}),this.#A++}catch(o){await Promise.resolve(),!r.aborted&&!this.#x&&(i=!0,this.#y.add(t),this.#N(o,t))}finally{this.#g.has(t)||(this.#S(t,n),this.#v-=t.bytes),this.#p.delete(t),this.#R(i)}}};var fa=[0,0,0],Gi=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Vi=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Fr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],bt=(e,t,r)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],ir=e=>Math.hypot(e[0],e[1],e[2]);function jt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError(n+" must be in ["+t+", "+r+"]");return e}function Sr(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" requires three components");return[0,1,2].map(r=>jt(e[r],-1e12,1e12,t))}function ca(e){return{...e,position:e.position.slice(),velocity:e.velocity.slice()}}function Oi(e,t,r){let n=Vi(e.position,t.position),i=Vi(e.velocity,t.velocity),o=e.radius+t.radius;for(let h=0;h<3;h++)if(Math.abs(n[h])>o+Math.abs(i[h])*r)return null;let s=ir(n),a=ir(i);if(s<=o){let h=s?Fr(n,1/s):a?Fr(i,-1/a):[1,0,0],p=o-s;return p<=o*1e-10&&Gi(h,i)>=-1e-9?null:{a:e,b:t,time:0,normal:h,depth:p}}if(!a)return null;let c=-Gi(n,i)/(a*a);if(c<=0)return null;let f=ir(bt(n,i,c));if(f>=o)return null;let l=Math.max(0,c-Math.sqrt((o-f)*(o+f))/a);if(l>r)return null;let u=bt(n,i,l),d=ir(u);return{a:e,b:t,time:l,normal:d?Fr(u,1/d):Fr(i,-1/a),depth:0}}function gl({a:e,b:t,normal:r,depth:n,point:i},o){let s=1/e.mass,a=t?1/t.mass:0,c=s+a;t?n>0&&(e.position=bt(e.position,r,n*s/c),t.position=bt(t.position,r,-n*a/c)):e.position=bt(i,r,e.radius);let f=Vi(e.velocity,t?t.velocity:fa),l=-Gi(f,r);if(l<=0)return;let d=(1+(l>o?Math.min(e.restitution,t?.restitution??1):0))*l,h=bt(f,r,l),p=ir(h),m=t?Math.sqrt(e.friction*t.friction):e.friction,y=bt(Fr(r,d),h,p?-Math.min(1,m*d/p):0);e.velocity=bt(e.velocity,y,s/c),t?t.velocity=bt(t.velocity,y,-a/c):ir(e.velocity)<1e-10&&(e.velocity=[0,0,0])}function yl(e,t){let r=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let{position:o}of e)for(let s=0;s<3;s++)r[s]=Math.min(r[s],o[s]),n[s]=Math.max(n[s],o[s]);let i=0;for(let o=1;o<3;o++)n[o]-r[o]>n[i]-r[i]&&(i=o);return e.map(o=>{let s=o.position[i],a=s+t*o.velocity[i],c=o.radius+8*Number.EPSILON*(Math.abs(s)+Math.abs(a)+o.radius);return{body:o,min:Math.min(s,a)-c,max:Math.max(s,a)+c}}).sort((o,s)=>o.min-s.min)}var ji=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function xl(e,t,r,n,i){let o=Math.max(1e-6,2*ir(r)*n);for(let a of e)a.velocity=bt(a.velocity,r,n);let s=n;for(let a=0;a<64&&s>0;a++){let l=function(d){!d||d.time>c||(d.time<c&&(f.length=0,c=d.time),f.push(d))},c=s,f=[];for(let d=0;d<e.length;d++){let h=e[d];if(t){let p=t.sweep(h.position,h.radius,Fr(h.velocity,s));p&&l({a:h,time:s*p.fraction,normal:p.normal,depth:p.penetration,point:p.point})}if(e.length<=16)for(let p=d+1;p<e.length;p++)l(Oi(h,e[p],c))}if(e.length>16){let d=yl(e,s);for(let h=0;h<d.length;h++){let{body:p,max:m}=d[h];for(let y=h+1;y<d.length&&d[y].min<=m;y++){let x=d[y].body;l(p.id<x.id?Oi(p,x,c):Oi(x,p,c))}}f.length>1&&f.sort((h,p)=>ji(h.a,p.a)||(h.b&&p.b?ji(h.b,p.b):+!!h.b-+!!p.b))}if(c>0)for(let d of e)d.position=bt(d.position,d.velocity,c);if(s-=c,!f.length)break;let u=new Set;for(let d of f)u.has(d.a)||u.has(d.b)||(u.add(d.a),d.b&&u.add(d.b),gl(d,o),i.contacts++)}s>0&&(i.limited=!0);for(let a of e)Sr(a.position,"position"),Sr(a.velocity,"velocity")}var Cn=class{#e=new Map;#t;#r;#n;#o;#s=0;constructor({terrain:t,gravity:r=[0,-9.81,0],fixedStep:n=1/120,maxSteps:i=8}={}){if(this.setTerrain(t),this.#r=Sr(r,"gravity"),this.#n=jt(n,1/1e4,1,"fixedStep"),!Number.isInteger(i))throw TypeError("maxSteps must be an integer");this.#o=jt(i,1,64,"maxSteps")}setTerrain(t){if(t!==void 0&&!(t instanceof Ar))throw TypeError("Expected TerrainCollision");return this.#t=t,this}get size(){return this.#e.size}add({id:t,position:r,radius:n,velocity:i=fa,mass:o=1,restitution:s=0,friction:a=0}){if(typeof t!="string"||!t.trim()||this.#e.has(t))throw TypeError("Expected unique nonempty sphere id");if(this.size>=256)throw RangeError("SphereWorld limit is 256 bodies");return this.#e.set(t,{id:t,position:Sr(r,"position"),velocity:Sr(i,"velocity"),radius:jt(n,1e-6,1e9,"radius"),mass:jt(o,1e-9,1e9,"mass"),restitution:jt(s,0,1,"restitution"),friction:jt(a,0,1,"friction")}),this}#a(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown sphere id");return r}get(t){return ca(this.#a(t))}setVelocity(t,r){return this.#a(t).velocity=Sr(r,"velocity"),this}remove(t){return this.#e.delete(t)}clear(){this.#e.clear(),this.#s=0}step(t){jt(t,0,1e9,"elapsedSeconds");let r=this.#n,n=this.#s+t,i=Math.floor(n/r+1e-10),o=Math.min(i,this.#o),s={steps:o,contacts:0,droppedTime:(i-o)*r,limited:!1};if(o){let a=Array.from(this.#e.values(),ca).sort(ji);for(let c=0;c<o;c++)xl(a,this.#t,this.#r,r,s);for(let c of a)this.#e.set(c.id,c)}return this.#s=Math.max(0,n-i*r),s}};var On=class{#e;#t;#r;#n;#o;#s;#a;#m;#u=!1;#f=[0,0,0];constructor(t,{position:r,radius:n,height:i,gravity:o=9.81,jumpSpeed:s=5,maxSlope:a,iterations:c,snapDistance:f,stepHeight:l}){if(!Number.isFinite(o)||o<0)throw RangeError("Expected nonnegative gravity");if(!Number.isFinite(s)||s<0)throw RangeError("Expected nonnegative jumpSpeed");this.#e=t,this.#t=n,this.#r=i,this.#o=o,this.#s=s,this.#n={maxSlope:a,iterations:c,snapDistance:f,stepHeight:l};let u=t.moveCapsule(r,n,i,[0,0,0],this.#n);this.#a=u.position,this.#m=u.grounded}setTerrain(t){let r=t.moveCapsule(this.#a,this.#t,this.#r,[0,0,0],this.#m?this.#n:{...this.#n,snapDistance:0,stepHeight:0});return this.#e=t,this.#a=r.position,this.#m=r.grounded&&this.#f[1]<=0,this.#m&&(this.#f[1]=0),this}get position(){return this.#a.slice()}get velocity(){return this.#f.slice()}get grounded(){return this.#m}step(t,r=[0,0],n=!1){if(!Number.isFinite(t)||t<=0)throw RangeError("Expected positive seconds");if(!(Array.isArray(r)||ArrayBuffer.isView(r))||r.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw TypeError("Expected horizontal velocity [vx, vz]");if(typeof n!="boolean")throw TypeError("Expected boolean jump");let i=this.#m&&n&&!this.#u&&this.#s>0,o=this.#m&&!i,s=i?this.#s:this.#f[1],a=o?0:s-this.#o*t,c=[r[0]*t,(s+a)*.5*t,r[1]*t],f=this.#e.moveCapsule(this.#a,this.#t,this.#r,c,o?this.#n:{...this.#n,snapDistance:0,stepHeight:0}),l=a>0&&f.contacts.some(u=>u.normal[1]<0);return this.#f=[(f.position[0]-this.#a[0])/t,f.grounded||l?0:a,(f.position[2]-this.#a[2])/t],this.#a=f.position.slice(),this.#m=f.grounded,this.#u=n,{...f,velocity:this.velocity}}};function jr(e,t){if(!Number.isSafeInteger(e)||e<1)throw RangeError(t+" must be a positive safe integer");return e}function Xi(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function vl(e,t,r,n){if(!Array.isArray(t)||!t.length)throw TypeError("Expected a nonempty pages array");let i=new Map,o=[];for(let a of t){let c={...a},{id:f,center:l,radius:u,error:d,bytes:h}=c;if(typeof f!="string"||!f.trim()||i.has(f)||e.has(r+f))throw TypeError("Expected a unique unused geometry page id");if(!(Array.isArray(l)||l instanceof Float32Array||l instanceof Float64Array)||l.length!==3||!Array.from(l).every(Xi))throw TypeError("Expected three finite page center coordinates");if(!Xi(u)||u<0||!Xi(d)||d<0)throw RangeError("Page radius and error must be finite and nonnegative");jr(h,"page.bytes"),c.center=Object.freeze(Array.from(l)),c.parent??=null,i.set(f,{page:Object.freeze(c),name:r+f,children:[]})}for(let a of i.values()){let{parent:c,error:f,bytes:l}=a.page;if(c===null){if(l>n)throw RangeError("Root pages exceed maxBytes");n-=l,o.push(a)}else{let u=i.get(c);if(!u)throw RangeError("Unknown page parent: "+c);if(f>u.page.error)throw RangeError("Page error must not increase down the hierarchy");u.children.push(a)}}let s=o.slice();for(let a of s)for(let c of a.children)s.push(c);if(s.length!==i.size)throw RangeError("Geometry page cycle");return{nodes:i,roots:o}}function bl(e,t,r){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");let{m:n}=Rt(e,jr(t,"width")/jr(r,"height")),i=[];for(let a=0;a<3;a++)for(let c of[-1,1]){let f=n[3]+c*n[a],l=n[7]+c*n[a+4],u=n[11]+c*n[a+8];i.push([f,l,u,n[15]+c*n[a+12],Math.hypot(f,l,u)])}let o=e.near??.05,s=r/(2*Math.tan((e.fov??Math.PI/3)/2));return{m:n,near:o,focal:s,score({page:{center:[a,c,f],radius:l,error:u}}){for(let[h,p,m,y,x]of i)if(h*a+p*c+m*f+y<-x*l)return-1;let d=n[3]*a+n[7]*c+n[11]*f+n[15];return u*s/Math.max(o,d-l)}}}function wl(e){let t=new Set;for(let n of[e.positions,e.indices,e.normals,e.uvs,e.tangents])n!==void 0&&t.add(n.buffer);let r=0;for(let n of t)r+=n.byteLength;return r}function qi({probe:e}){try{return e(),!0}catch(t){if(t instanceof RangeError)return!1;throw t}}var Hi=class{#e;#t;#r;#n;#o;#s;#a;#m;#u;#f;#c=new Set;#h=new Map;#d=new Map;#l=new Map;#i=new Map;#p=new Set;#g=new Set;#y=0;#v=0;#x=0;#b=0;#w=!1;#T=!1;#E=!1;#A;#F;#M=0;#R;constructor(t,{pages:r,load:n,maxBytes:i,concurrency:o=4,errorPixels:s=2,hysteresis:a=.15,prefix:c="pages/",onError:f=()=>{}}={}){if(!(t instanceof Qe))throw TypeError("Expected a native Scene");if(typeof n!="function"||typeof f!="function")throw TypeError("Expected load and onError functions");if(typeof c!="string")throw TypeError("Expected a string prefix");if(!Number.isFinite(s)||s<=0||!Number.isFinite(a)||a<0||a>=1)throw RangeError("Expected errorPixels > 0 and 0 <= hysteresis < 1");this.#s=jr(i,"maxBytes"),this.#a=jr(o,"concurrency"),this.#e=t,this.#n=n,this.#o=f,this.#m=s,this.#u=a;let l=vl(t,r,c,i);this.#t=l.nodes,this.#r=l.roots}get visibleIds(){return Array.from(this.#p,t=>t.page.id)}get stats(){let t=0,r=0,n=0,i=0;for(let o of this.#i.keys())t+=o.page.bytes;for(let o of this.#p)r+=this.#i.get(o).triangles;for(let o of this.#l.values())o.signal.aborted&&n++;for(let o of this.#c)!this.#i.has(o)&&!this.#l.has(o)&&i++;return{resident:this.#i.size,residentBytes:t,reservedBytes:this.#y,active:this.#l.size,canceling:n,queued:i,failed:this.#g.size,visible:this.#p.size,triangles:r,blocked:this.#v,evictions:this.#b,loads:this.#x}}update(t,r,n){if(this.#E)throw Error("GeometryPages is disposed");let i=bl(t,r,n),o=this.#f;return o&&i.focal===o.focal&&i.near===o.near&&i.m.every((s,a)=>s===o.m[a])?this:(this.#f=i,this.#I(!0),this)}retry(t){if(this.#E)throw Error("GeometryPages is disposed");let r=this.#t.get(t);if(!r)throw RangeError("Unknown geometry page: "+t);return this.#g.delete(r)&&this.#I(!0),this}idle(){return this.#A??Promise.resolve()}dispose(){this.#E||(this.#E=!0,this.#t.clear(),this.#r=[],this.#f=void 0,this.#g.clear(),this.#n=null,this.#I(!0))}#N(){let t=this.#h;this.#h=new Map,this.#c.clear(),this.#d.clear(),this.#v=0;let r=this.#s,n=[];for(let s of this.#r){let a=this.#f.score(s);a<0||this.#g.has(s)||(r-=s.page.bytes,this.#c.add(s),n.push({node:s,score:a}))}let i=n;for(;i.length;){let s=[];i.sort((a,c)=>c.score-a.score);for(let{node:a,score:c}of i){let f=this.#m*(t.has(a)?1-this.#u:1);if(!a.children.length||c<=f)continue;let l=0,u=!1,d=[];for(let h of a.children){let p=this.#f.score(h);if(!(p<0)){if(this.#g.has(h)){u=!0;break}l+=h.page.bytes,d.push({node:h,score:p})}}if(!(u||!d.length)){if(l>r){this.#v++;continue}r-=l,this.#h.set(a,d.map(h=>h.node));for(let h of d)this.#c.add(h.node),s.push(h)}}i=s}let o=new Set;for(let{node:s}of n)this.#i.has(s)?this.#S(s,o):this.#d.set(s,null);this.#U(o);for(let[s,a]of this.#l)this.#c.has(s)||a.abort();for(let[s,a]of this.#i)this.#c.has(s)||(this.#i.delete(s),this.#b++,qi(a)&&this.#e.remove(s.name),this.#k(s,a.asset),this.#y-=s.page.bytes)}#S(t,r){let n=[t];for(;n.length;){let i=n.pop(),o=this.#h.get(i);if(o){let s={node:i,missing:0};for(let a of o)this.#i.has(a)||(this.#d.set(a,s),s.missing++);if(!s.missing){for(let a of o)n.push(a);continue}}r.add(i)}}#U(t){for(let r of this.#p)!t.has(r)&&qi(this.#i.get(r))&&this.#e.set(r.name,{visible:!1});for(let r of t)this.#p.has(r)||this.#e.set(r.name,{visible:!0});this.#p=t}#L(t){if(!this.#d.has(t))return;let r=this.#d.get(t);if(this.#d.delete(t),r&&--r.missing)return;let n=new Set;this.#S(r?.node??t,n),r&&(this.#p.delete(r.node),qi(this.#i.get(r.node))&&this.#e.set(r.node.name,{visible:!1}));for(let i of n)this.#p.add(i),this.#e.set(i.name,{visible:!0})}#I(t=!1){if(this.#w||=t,!this.#T){this.#T=!0,this.#A??=new Promise(r=>{this.#F=r});try{do{this.#w&&(this.#w=!1,this.#N()),(this.#E||!this.#d.size)&&(clearTimeout(this.#R),this.#R=void 0);for(let r of this.#d.keys()){if(this.#w||this.#l.size>=this.#a)break;if(this.#l.has(r)||r.page.bytes>this.#s-this.#y)continue;if(this.#M>=16){this.#R??=setTimeout(()=>{this.#M=0,this.#R=void 0,this.#I()},0);break}let n=new AbortController;this.#M++,this.#y+=r.page.bytes,this.#l.set(r,n),this.#P(r,n.signal)}}while(this.#w)}finally{this.#T=!1,!this.#l.size&&this.#R===void 0&&(this.#M=0,this.#E&&(this.#e=this.#o=null),this.#F(),this.#A=this.#F=void 0)}}}#_(t,r){try{this.#o(r,t.page)}catch{}}#k(t,r){try{r?.dispose?.()}catch(n){this.#_(t,n)}}async#P(t,r){let n,i=!1;try{if(n=await this.#n(t.page,r),r.aborted||this.#E)return;let{mesh:o,material:s=null,dispose:a}=n;if(a!==void 0&&typeof a!="function")throw TypeError("Expected an asset dispose function");if(wl(o)>t.page.bytes)throw RangeError("Mesh exceeds page byte reservation: "+t.page.id);let c=o.indices.length/3;if(r.aborted||this.#E)return;this.#e.add({id:t.name,mesh:o,material:s,visible:!1});let f=this.#e.bindTransform(t.name);if(r.aborted||this.#E){this.#e.remove(t.name);return}this.#i.set(t,{asset:n,probe:f,triangles:c}),this.#x++,this.#L(t)}catch(o){await Promise.resolve(),!r.aborted&&!this.#E&&(i=!0,this.#g.add(t),this.#_(t,o))}finally{this.#i.has(t)||(this.#k(t,n),this.#y-=t.page.bytes),this.#l.delete(t),this.#I(i)}}};var El=new Uint8Array(new Uint16Array([1]).buffer)[0]===1,Wi=[["positions",3,0],["normals",3,1],["uvs",2,2],["tangents",4,4]];function ua(e){let t=e.positions?.length/3;if(!Number.isInteger(t)||t<=0)throw RangeError("Invalid page vertex count");for(let[n,i]of Wi){let o=e[n];if(o!==void 0){if(!(o instanceof Float32Array)||o.length!==t*i||!o.every(Number.isFinite))throw RangeError("Invalid page "+n);if(n==="tangents"){for(let s=0;s<o.length;s+=4)if(Math.abs(Math.hypot(o[s],o[s+1],o[s+2])-1)>.001||Math.abs(o[s+3])!==1)throw RangeError("Invalid page tangent frame")}}}let{indices:r}=e;if(!(r instanceof Uint16Array||r instanceof Uint32Array)||!r.length||r.length%3||!r.every(n=>n<t))throw RangeError("Invalid page indices")}function ha(e,t,r){let n=Wi.filter(([,,o])=>!o||r&o).map(([o,s])=>[o,Float32Array,e*s]);n.push(["indices",r&8?Uint32Array:Uint16Array,t]);let i=n.reduce((o,[,s,a])=>o+s.BYTES_PER_ELEMENT*a,16);return{fields:n,bytes:i}}function da(e,t,r){let n={},i=new DataView(e),o=16;for(let[s,a,c]of t)if(El)n[s]=new a(e,o,c),r&&n[s].set(r[s]),o+=a.BYTES_PER_ELEMENT*c;else{let f=a===Float32Array?"Float32":a===Uint16Array?"Uint16":"Uint32";r||(n[s]=new a(c));for(let l=0;l<c;l++,o+=a.BYTES_PER_ELEMENT)r?i["set"+f](o,r[s][l],!0):n[s][l]=i["get"+f](o,!0)}return n}function pa(e){ua(e);let t=e.positions.length/3,r=e.indices.length,n=e.indices instanceof Uint32Array?8:0;for(let[c,,f]of Wi)e[c]&&(n|=f);let{fields:i,bytes:o}=ha(t,r,n),s=new ArrayBuffer(o),a=new DataView(s);return[827344705,t,r,n].forEach((c,f)=>a.setUint32(f*4,c,!0)),da(s,i,e),s}function ma(e){let t=ArrayBuffer.isView(e)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength).slice().buffer:e;if(!(t instanceof ArrayBuffer)||t.byteLength<16)throw RangeError("Missing mesh page header");let r=new DataView(t),n=r.getUint32(12,!0);if(r.getUint32(0,!0)!==827344705||n>15)throw RangeError("Unsupported mesh page format");let{fields:i,bytes:o}=ha(r.getUint32(4,!0),r.getUint32(8,!0),n);if(o!==t.byteLength)throw RangeError("Invalid mesh page length");let s=da(t,i);return ua(s),s}function ga(e){let t=2166136261;for(let r of new Uint8Array(e))t=Math.imul(t^r,16777619);return t>>>0}function Tl(e,{material:t,fetch:r=globalThis.fetch}={}){let n=new URL(e,globalThis.location?.href);return async(i,o)=>{if(o?.throwIfAborted(),!i.url)throw TypeError("Missing mesh page URL");let s=await r(new URL(i.url,n),{signal:o});if(!s.ok)throw Error("Mesh page "+i.id+" HTTP "+s.status);let a=await s.arrayBuffer();if(o?.throwIfAborted(),a.byteLength!==i.bytes)throw RangeError("Mesh page byte count mismatch");if(i.checksum!==void 0&&ga(a)!==i.checksum)throw Error("Mesh page checksum mismatch");return{mesh:ma(a),material:t}}}function la(e,t,r){let n=new Float32Array(r+1);for(let i=0;i<=r;i++)if(n[i]=e+t*(i/r-.5),!Number.isFinite(n[i])||i&&n[i]<=n[i-1])throw RangeError("Heightfield coordinates exceed float32 precision");return n}function Rl(e,t){let{stride:r,heights:n,cells:i,xs:o,zs:s}=e,{x:a,z:c,step:f}=t,l=i*f,u=1/0,d=-1/0,h=0,p=0;for(let m=0;m<=l;m++){let y=c+m-m%f,x=m%f?(s[c+m]-s[y])/(s[y+f]-s[y]):0;for(let g=0;g<=l;g++){let v=(c+m)*r+a+g,w=n[v];u=Math.min(u,w),d=Math.max(d,w);let b=a+g-g%f,E=g%f?(o[a+g]-o[b])/(o[b+f]-o[b]):0;if(!E&&!x)continue;let T=v-g%f-m%f*r,R=n[T],S=f*r,A=R+(E>x?(E-x)*(n[T+f]-R):(x-E)*(n[T+S]-R))+(E&&x?Math.min(E,x)*(n[T+S+f]-R):0),I=Math.abs(w-A);h=Math.max(h,I),(!g||!m||g===l||m===l)&&(p=Math.max(p,I))}}return{low:u,high:d,error:h,edge:p}}function Ml(e,t,r){let{stride:n,heights:i,cells:o,xs:s,zs:a}=e,c=o+1,f=c*c,l=f+(r?4*o:0),u=new Float32Array(l*3),d=new Float32Array(l*3),h=new Float32Array(l*2),p=l<=65536?Uint16Array:Uint32Array,m=o*o+(r?4*o:0),y=new p(6*m),x=0;function g(w,b,E,T){y[x++]=w,y[x++]=E,y[x++]=T,y[x++]=w,y[x++]=T,y[x++]=b}let v=n-1;for(let w=0;w<c;w++)for(let b=0;b<c;b++){let E=w*c+b,T=t.x+b*t.step,R=t.z+w*t.step;u.set([s[T],i[R*n+T],a[R]],3*E),h.set([T/v,R/v],2*E);let S=Math.max(T-1,0),A=Math.min(T+1,v),I=Math.max(R-1,0),M=Math.min(R+1,v),F=(i[R*n+S]-i[R*n+A])/(s[A]-s[S]),N=(i[I*n+T]-i[M*n+T])/(a[M]-a[I]),_=Math.hypot(F,1,N);d.set([F/_,1/_,N/_],3*E),b&&w&&g(E-c-1,E-c,E-1,E)}if(r){let w=[];for(let b=0;b<o;b++)w.push(b);for(let b=0;b<o;b++)w.push(b*c+o);for(let b=0;b<o;b++)w.push(f-1-b);for(let b=0;b<o;b++)w.push((o-b)*c);for(let b=0;b<w.length;b++){let E=w[b],T=f+b,R=(b+1)%w.length;u.set(u.subarray(3*E,3*E+3),3*T),u[3*T+1]-=r,d.set(d.subarray(3*E,3*E+3),3*T),h.set(h.subarray(2*E,2*E+2),2*T),g(E,T,w[R],f+R)}}return{positions:u,normals:d,indices:y,uvs:h}}function Al({height:e,size:t=100,center:r=[0,0],levels:n=3,cells:i=16,skirt:o}){if(typeof e!="function")throw TypeError("Expected a height function");if(!Number.isFinite(t)||t<=0||r?.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1])||o!==void 0&&(!Number.isFinite(o)||o<0))throw RangeError("Invalid heightfield size, center or skirt");if(!Number.isInteger(n)||n<1||n>9||!Number.isInteger(i)||i<1||i*2**(n-1)>4096)throw RangeError("Invalid heightfield levels or cells");let s=2**(n-1),a=i*s,c=a+1,f=la(r[0],t,a),l=la(r[1],t,a),u=new Float32Array(c*c);for(let g=0;g<=a;g++)for(let v=0;v<=a;v++){let w=e(f[v],l[g]);if(!Number.isFinite(w)||!Number.isFinite(Math.fround(w)))throw RangeError("Invalid height at "+v+","+g);u[g*c+v]=w}let d={stride:c,heights:u,cells:i,xs:f,zs:l},h=[],p=0;function m(g,v,w,b,E){let T=g+"-"+v/(b*i)+"-"+w/(b*i),R={id:T,parent:E,x:v,z:w,step:b};if(Object.assign(R,Rl(d,R)),h.push(R),g>0&&(p=Math.max(p,R.edge)),b>1){let S=i*b/2;for(let A of[0,S])for(let I of[0,S]){let M=m(g+1,v+I,w+A,b/2,T);R.error=Math.max(R.error,M.error)}}return R}m(0,0,0,s,null),o??=2*p+t/a*.05;let y=[],x=new Map;for(let g of h){let{id:v,parent:w,x:b,z:E,step:T,error:R,low:S,high:A}=g,I=i*T,M=Math.fround(S-o),F=[(f[b]+f[b+I])/2,(M+A)/2,(l[E]+l[E+I])/2],N=Math.hypot(f[b+I]-f[b],A-M,l[E+I]-l[E])/2;if(!Number.isFinite(Math.fround(N))||!Number.isFinite(Math.fround(R)))throw RangeError("Heightfield radius or error exceeds float32 range");let _=pa(Ml(d,g,o)),k=v+".agp";x.set(k,_),y.push({id:v,parent:w,center:F,radius:N,error:R,url:k,bytes:_.byteLength,checksum:ga(_)})}return{pages:y,files:x}}var Xr=[0,0,0],Hn=[[1,0,0],[0,1,0],[0,0,1]],Wn=[0,1,2],rt=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],$i=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],wt=(e,t)=>[t*e[0],t*e[1],t*e[2]],Me=(e,t,r=1)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],Et=(e,t)=>Me(e,t,-1),Oe=e=>Math.sqrt(rt(e,e)),qn=(e,t)=>Math.min(t,Math.max(-t,e)),ei=e=>e<0?-1:1,Ki=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function Xe(e,t,r=-1e9,n=1e9){if(!Number.isFinite(e)||e<r||e>n)throw RangeError(t+" must be in ["+r+", "+n+"]");return e}function Gn(e,t,r){if(!Number.isInteger(e))throw TypeError(t+" must be an integer");return Xe(e,t,1,r)}function At(e,t,r=3){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==r)throw TypeError(t+" requires "+r+" components");return Array.from(e,n=>Xe(n,t))}function Yi(e,t){Xe(e[0],t),Xe(e[1],t),Xe(e[2],t)}function ya(e,t){if(typeof e!="string"||!e.trim()||t.has(e))throw TypeError("Expected a unique nonempty id")}function Ma(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(!(t>1e-12))throw RangeError("Degenerate rotation");return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function Ji(e,t,r){let n=Oe(t);if(!n)return e;let i=n*r/2,o=Math.cos(i),s=Math.sin(i)/n,a=s*t[0],c=s*t[1],f=s*t[2];return Ma([o*e[0]+e[3]*a+(c*e[2]-f*e[1]),o*e[1]+e[3]*c+(f*e[0]-a*e[2]),o*e[2]+e[3]*f+(a*e[1]-c*e[0]),e[3]*o-(a*e[0]+c*e[1]+f*e[2])])}function Yn(e){let t=e[0],r=e[1],n=e[2],i=e[3];return[[1-2*(r*r+n*n),2*(t*r+i*n),2*(t*n-i*r)],[2*(t*r-i*n),1-2*(t*t+n*n),2*(r*n+i*t)],[2*(t*n+i*r),2*(r*n-i*t),1-2*(t*t+r*r)]]}var Hr=(e,t)=>Me(Me(wt(e[0],t[0]),e[1],t[1]),e[2],t[2]),Fl=(e,t)=>e.map(r=>rt(r,t));function Zi(e,t,r){let n=e[0],i=e[1],o=e[2],s=rt(n,r)*t[0],a=rt(i,r)*t[1],c=rt(o,r)*t[2];return[n[0]*s+i[0]*a+o[0]*c,n[1]*s+i[1]*a+o[1]*c,n[2]*s+i[2]*a+o[2]*c]}var Aa=(e,t)=>Zi(e.frame,e.inverseInertia,t);function Qi(e,t,r){let n=At(t,"velocity"),i=At(r,"angularVelocity");if(!e.mass&&(Oe(n)||Oe(i)))throw RangeError("Static bodies cannot move");e.velocity=n,e.angularVelocity=i}function Sl({id:e,shape:t,position:r,rotation:n=[0,0,0,1],velocity:i=Xr,angularVelocity:o=Xr,friction:s=.6,restitution:a=0,mass:c=1,radius:f,halfExtents:l}){let u={id:e,shape:t,position:At(r,"position"),rotation:Ma(At(n,"rotation",4)),mass:Xe(c,"mass",0,1e6),friction:Xe(s,"friction",0,4),restitution:Xe(a,"restitution",0,1)};if(u.frame=Yn(u.rotation),u.im=c?1/Xe(c,"mass",1e-6,1e6):0,Qi(u,i,o),t==="sphere")u.radius=Xe(f,"radius",1e-5,1e6),u.inertia=Wn.map(()=>.4*c*f*f);else if(t==="box"){let d=u.halfExtents=At(l,"halfExtents").map(h=>Xe(h,"halfExtents",1e-5,1e6));u.inertia=Wn.map(h=>c*(d[(h+1)%3]**2+d[(h+2)%3]**2)/3)}else throw TypeError("Expected sphere or box");return u.inverseInertia=u.inertia.map(d=>c?1/d:0),u.extent=u.radius??Math.min(...u.halfExtents),u.offset=0,u.correction=null,u}function Il(e,t,r){if(La(e.velocity,t,r),e.position=Me(e.position,e.velocity,r),!Oe(e.angularVelocity))return;let n=e.angularVelocity,i;if(e.shape==="box"){i=Zi(e.frame,e.inertia,n);let o=Yn(Ji(e.rotation,n,r/2));n=Zi(o,e.inverseInertia,i)}e.rotation=Ji(e.rotation,n,r),e.frame=Yn(e.rotation),i&&(e.angularVelocity=Aa(e,i))}function Nl(e,t){let r=Et(t.position,e.position),n=e.radius+t.radius,i=Oe(r);if(i>n)return[];let o=i?wt(r,1/i):Hn[0];return[{n:o,depth:n-i,p:Me(e.position,o,(e.radius+i-t.radius)/2)}]}function xa(e,t){let r=e.halfExtents,n=Fl(e.frame,Et(t.position,e.position)),i=n.map((c,f)=>c-qn(c,r[f])),o=Oe(i);if(o>t.radius)return[];let s,a;if(o)s=Hr(e.frame,wt(i,1/o)),a=t.radius-o;else{let c=r.map((l,u)=>l-Math.abs(n[u])),f=c.indexOf(Math.min(...c));s=wt(e.frame[f],ei(n[f])),a=t.radius+c[f]}return[{n:s,depth:a,p:Me(t.position,s,a/2-t.radius)}]}function va(e,t,r,n){let i=e.frame[0],o=e.frame[1],s=e.frame[2],a=e.halfExtents;return Math.abs(i[0]*t+i[1]*r+i[2]*n)*a[0]+Math.abs(o[0]*t+o[1]*r+o[2]*n)*a[1]+Math.abs(s[0]*t+s[1]*r+s[2]*n)*a[2]}function ba(e,t,r){let n=e.position;for(let i of Wn)t!==i&&(n=Me(n,e.frame[i],ei(rt(e.frame[i],r))*e.halfExtents[i]));return n}function Ul(e,t,r,n,i){let o=ba(e,r,i),s=ba(t,n,wt(i,-1)),a=e.frame[r],c=t.frame[n],f=Et(s,o),l=rt(a,c),u=rt(f,a),d=rt(f,c),h=qn((u-l*d)/(1-l*l),e.halfExtents[r]),p=qn(l*h-d,t.halfExtents[n]);return wt(Me(Me(o,a,qn(u+l*p,e.halfExtents[r])),Me(s,c,p)),.5)}function eo(e,t,r){return(e[0]-t[0])*r[0]+(e[1]-t[1])*r[1]+(e[2]-t[2])*r[2]}function wa(e,t,r,n){if(!e.length)return e;let i,o=e[e.length-1],s=eo(o,t,r)-n;for(let a=0;a<e.length;a++){let c=e[a],f=eo(c,t,r)-n;(f>0||f*s<0)&&(i??=e.slice(0,a)),f*s<0&&i.push(Me(o,Et(c,o),s/(s-f))),i&&f<=0&&i.push(c),o=c,s=f}return i??e}function Ea(e,t,r,n,i){let o=Math.abs(rt(t.frame[0],n)),s=Math.abs(rt(t.frame[1],n)),a=Math.abs(rt(t.frame[2],n)),c=o>=s&&o>=a?0:s>=a?1:2,f=Me(e.position,n,e.halfExtents[r]),l=Me(t.position,t.frame[c],-ei(rt(t.frame[c],n))*t.halfExtents[c]),u=(c+1)%3,d=(c+2)%3,h=t.halfExtents[u],p=t.halfExtents[d],m=Me(l,t.frame[u],h),y=Me(l,t.frame[u],-h),x=t.frame[d],g=[Me(m,x,p),Me(y,x,p),Me(y,x,-p),Me(m,x,-p)];for(let w of Wn)w!==r&&(g=wa(g,f,e.frame[w],e.halfExtents[w]),g=wa(g,f,wt(e.frame[w],-1),e.halfExtents[w]));let v=[];for(let w of g){let b=eo(f,w,n);b>=-1e-10&&v.push({p:Me(w,n,b/2),depth:Math.max(0,b),n:i})}return v}function _l(e,t){let r=Et(t.position,e.position),n=1/0,i,o,s,a,c,f;function l(d,h,p,m,y,x){let g=r[0]*d+r[1]*h+r[2]*p,v=va(e,d,h,p)+va(t,d,h,p)-Math.abs(g);if(v<0)return!1;if(v+(m?0:1e-6)<n){let w=ei(g);i=w*d,o=w*h,s=w*p,n=v,a=m,c=y,f=x}return!0}for(let d of[e,t])for(let h=0;h<3;h++){let p=d.frame[h];if(!l(p[0],p[1],p[2],d,h))return[]}for(let d=0;d<3;d++)for(let h=0;h<3;h++){let p=e.frame[d],m=t.frame[h],y=p[1]*m[2]-p[2]*m[1],x=p[2]*m[0]-p[0]*m[2],g=p[0]*m[1]-p[1]*m[0],v=Math.sqrt(y*y+x*x+g*g);if(v>1e-7){let w=1/v;if(!l(w*y,w*x,w*g,null,d,h))return[]}}let u=[i,o,s];return a?a===e?Ea(e,t,c,u,u):Ea(t,e,c,wt(u,-1),u):[{n:u,depth:n,p:Ul(e,t,c,f,u)}]}function Fa(e,t){return e.radius&&t.radius?Nl(e,t):t.radius?xa(e,t):e.radius?xa(t,e).map(r=>({...r,n:wt(r.n,-1)})):_l(e,t)}var $n=3,Kn=6,Jn=9,Zn=12,sr=15,Ke=16,qt=10,Pt=qt+17,Ft=Pt+17,or=Ft+17,Sa=0,Ia=1,Na=2,Ua=3,Qn=4,to=5,ro=6,_a=7,no=8,io=9;function qr(e,t,r){return e[t]*r[0]+e[t+1]*r[1]+e[t+2]*r[2]}function Ta(e,t,r,n,i,o){let s=n.frame[0],a=n.frame[1],c=n.frame[2],f=n.inverseInertia;e[t]=i[1]*o[2]-i[2]*o[1],e[t+1]=i[2]*o[0]-i[0]*o[2],e[t+2]=i[0]*o[1]-i[1]*o[0];let l=qr(e,t,s)*f[0],u=qr(e,t,a)*f[1],d=qr(e,t,c)*f[2];e[r]=s[0]*l+a[0]*u+c[0]*d,e[r+1]=s[1]*l+a[1]*u+c[1]*d,e[r+2]=s[2]*l+a[2]*u+c[2]*d}function Vn(e,t,r,n,i,o,s){e[t]=s[0],e[t+1]=s[1],e[t+2]=s[2],Ta(e,t+$n,t+Jn,r,i,s),Ta(e,t+Kn,t+Zn,n,o,s),e[t+sr]=r.im+n.im+Xt(e,t+$n,e,t+Jn)+Xt(e,t+Kn,e,t+Zn),e[t+Ke]=0}function Xt(e,t,r,n){return e[t]*r[n]+e[t+1]*r[n+1]+e[t+2]*r[n+2]}function ka(e,t,r,n,i){return Xt(e,t,r,i)-Xt(e,t,r,n)+Xt(e,t+Kn,r,i+3)-Xt(e,t+$n,r,n+3)}function La(e,t,r){e[0]+=t[0]*r,e[1]+=t[1]*r,e[2]+=t[2]*r}function jn(e,t,r,n,i){e[t]+=r[n]*i,e[t+1]+=r[n+1]*i,e[t+2]+=r[n+2]*i}function kl(e,t,r,n,i,o,s,a){o&&(jn(r,n,e,t,-o*s),jn(r,i,e,t,o*a),jn(r,n+3,e,t+Jn,-o),jn(r,i+3,e,t+Zn,o))}function Ll(e,t,r){let n=Hr(e.frame,r.anchorA),i=Hr(t.frame,r.anchorB),o=Et(Me(t.position,i),Me(e.position,n)),s=Oe(o),a=s?wt(o,1/s):Hn[0];return{a:e,b:t,r:n,s:i,n:a,bias:.65*(r.length-s)}}function Pl(e,t,r,n){let{a:i,b:o,n:s,p:a}=n;if(e[t+Sa]=i.offset,e[t+Ia]=o.offset,e[t+Na]=i.im,e[t+Ua]=o.im,e[t+io]=0,!a){Vn(e,t+qt,i,o,n.r,n.s,s),e[t+Qn]=0,e[t+to]=n.bias;return}let c=Et(a,i.position),f=Et(a,o.position);Vn(e,t+qt,i,o,c,f,s);let l=$i(s,Math.abs(s[0])<.8?Hn[0]:Hn[1]),u=wt(l,1/Oe(l));Vn(e,t+Pt,i,o,c,f,u),Vn(e,t+Ft,i,o,c,f,$i(s,u));let d=Xt(e,t+Pt+$n,e,t+Ft+Jn)+Xt(e,t+Pt+Kn,e,t+Ft+Zn),h=ka(e,t+qt,r,i.offset,o.offset);e[t+_a]=d,e[t+no]=e[t+Pt+sr]*e[t+Ft+sr]-d*d,e[t+ro]=Math.sqrt(i.friction*o.friction),e[t+Qn]=h<-.5?-h*Math.max(i.restitution,o.restitution):0,e[t+to]=.65*Math.max(0,n.depth-1e-4)}function ht(e,t,r,n,i){return e[t]*r+e[t+1]*n+e[t+2]*i}function zl(e,t,r,n){let i=e[t+Sa]|0,o=e[t+Ia]|0,s=e[t+Na],a=e[t+Ua],c=t+qt,f=e[c+Ke],l=e[t+io],u=r[i],d=r[i+1],h=r[i+2],p=r[o],m=r[o+1],y=r[o+2],x=r[i+3],g=r[i+4],v=r[i+5],w=r[o+3],b=r[o+4],E=r[o+5],T=f+(e[t+Qn]-(ht(e,c,p,m,y)-ht(e,c,u,d,h)+ht(e,c+6,w,b,E)-ht(e,c+3,x,g,v)))/e[c+sr],R=l+(e[t+to]-ka(e,c,r,i+6,o+6))/e[c+sr];n&&(T=Math.max(0,T),R=Math.max(0,R)),e[c+Ke]=T,e[t+io]=R;{let A=T-f;if(A){let I=-A*s,M=A*a;u+=e[c]*I,d+=e[c+1]*I,h+=e[c+2]*I,p+=e[c]*M,m+=e[c+1]*M,y+=e[c+2]*M,x+=e[c+9]*-A,g+=e[c+10]*-A,v+=e[c+11]*-A,w+=e[c+12]*A,b+=e[c+13]*A,E+=e[c+14]*A}}let S=R-l;if(S){let A=-S*s,I=S*a;r[i+6]+=e[c]*A,r[i+7]+=e[c+1]*A,r[i+8]+=e[c+2]*A,r[o+6]+=e[c]*I,r[o+7]+=e[c+1]*I,r[o+8]+=e[c+2]*I,r[i+9]+=e[c+9]*-S,r[i+10]+=e[c+10]*-S,r[i+11]+=e[c+11]*-S,r[o+9]+=e[c+12]*S,r[o+10]+=e[c+13]*S,r[o+11]+=e[c+14]*S}if(n&&e[t+ro]&&!(e[t+no]<=0)){let A=t+Pt,I=t+Ft,M=e[t+_a],F=e[t+no],N=ht(e,A,p,m,y)-ht(e,A,u,d,h)+ht(e,A+6,w,b,E)-ht(e,A+3,x,g,v),_=ht(e,I,p,m,y)-ht(e,I,u,d,h)+ht(e,I+6,w,b,E)-ht(e,I+3,x,g,v),k=e[t+ro]*T,U=e[A+Ke]+(M*_-e[I+sr]*N)/F,P=e[I+Ke]+(M*N-e[A+sr]*_)/F,L=U*U+P*P;if(L>k*k){let z=Math.sqrt(L);U*=k/z,P*=k/z}{let z=U-e[A+Ke];if(z){let O=-z*s,B=z*a;u+=e[A]*O,d+=e[A+1]*O,h+=e[A+2]*O,p+=e[A]*B,m+=e[A+1]*B,y+=e[A+2]*B,x+=e[A+9]*-z,g+=e[A+10]*-z,v+=e[A+11]*-z,w+=e[A+12]*z,b+=e[A+13]*z,E+=e[A+14]*z}}{let z=P-e[I+Ke];if(z){let O=-z*s,B=z*a;u+=e[I]*O,d+=e[I+1]*O,h+=e[I+2]*O,p+=e[I]*B,m+=e[I+1]*B,y+=e[I+2]*B,x+=e[I+9]*-z,g+=e[I+10]*-z,v+=e[I+11]*-z,w+=e[I+12]*z,b+=e[I+13]*z,E+=e[I+14]*z}}e[A+Ke]=U,e[I+Ke]=P}r[i]=u,r[i+1]=d,r[i+2]=h,r[o]=p,r[o+1]=m,r[o+2]=y,r[i+3]=x,r[i+4]=g,r[i+5]=v,r[o+3]=w,r[o+4]=b,r[o+5]=E}function Ra(e,t){return e?.length>=t?e:new Float64Array(Math.max(t,2*(e?.length??0)))}function Xn(e,t,r){r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2]}function Bl(e,t,r,n,i,o){let s=o.data=Ra(o.data,or*t.length),a=o.velocities=Ra(o.velocities,e.size*12),c=0;for(let f of e.values())f.correction&&(f.offset=c,a[c]=f.velocity[0],a[c+1]=f.velocity[1],a[c+2]=f.velocity[2],a[c+3]=f.angularVelocity[0],a[c+4]=f.angularVelocity[1],a[c+5]=f.angularVelocity[2],a[c+6]=a[c+7]=a[c+8]=a[c+9]=a[c+10]=a[c+11]=0,c+=12);for(let f=0;f<t.length;f++)Pl(s,f*or,a,t[f]);n.length&&Cl(t,n,s,a,r);for(let f=0;f<i;f++)for(let l=0;l<t.length*or;l+=or)zl(s,l,a,l>=r*or);for(let f of e.values()){if(!f.correction)continue;let l=f.offset;Xn(a,l,f.velocity),Xn(a,l+3,f.angularVelocity),Xn(a,l+6,f.correction.velocity),Xn(a,l+9,f.correction.angularVelocity)}}function Dl(e){let t=e.position,r=e.frame,n=e.halfExtents,i=e.radius??Math.abs(r[0][0])*n[0]+Math.abs(r[1][0])*n[1]+Math.abs(r[2][0])*n[2],o=e.radius??Math.abs(r[0][1])*n[0]+Math.abs(r[1][1])*n[1]+Math.abs(r[2][1])*n[2],s=e.radius??Math.abs(r[0][2])*n[0]+Math.abs(r[1][2])*n[1]+Math.abs(r[2][2])*n[2];return{b:e,x0:t[0]-i,x1:t[0]+i,y0:t[1]-o,y1:t[1]+o,z0:t[2]-s,z1:t[2]+s}}function Cl(e,t,r,n,i){let o=new Map;for(let s of t){let a=o.get(s.a);if(!a)o.set(s.a,[s]);else if(Array.isArray(a))a[0].b===s.b?a.push(s):o.set(s.a,new Map([[a[0].b,a],[s.b,[s]]]));else{let c=a.get(s.b);c?c.push(s):a.set(s.b,[s])}}for(let s=i;s<e.length;s++){let a=s*or;if(r[a+Qn])continue;let{a:c,b:f,n:l,p:u}=e[s],d=o.get(c.id),h=Array.isArray(d)?d:d?.get(f.id);if(!h?.length||h[0].b!==f.id)continue;let p=-1,m=.2*Math.min(c.extent,f.extent);for(let x=0;x<h.length;x++){let g=h[x].point,v=g[0]-u[0],w=g[1]-u[1],b=g[2]-u[2],E=Math.sqrt(v*v+w*w+b*b);E<m&&rt(l,h[x].normal)>.98&&(p=x,m=E)}if(p<0)continue;let y=h[p];for(let x=p+1;x<h.length;x++)h[x-1]=h[x];h.pop(),r[a+qt+Ke]=y.impulse,r[a+Pt+Ke]=qr(r,a+Pt,y.tangent),r[a+Ft+Ke]=qr(r,a+Ft,y.tangent);for(let x=a+qt;x<=a+Ft;x+=17)kl(r,x,n,c.offset,f.offset,r[x+Ke],c.im,f.im)}}function Ol(e,t){if(e===!1)return;if(e!==!0&&(!e||typeof e!="object"||Object.getPrototypeOf(e)!==Object.prototype))throw TypeError("sleep must be a boolean or an options object");let{linearThreshold:r=.05,angularThreshold:n=.05,time:i=.5}=e;return{linear:Xe(r,"linearThreshold",0),angular:Xe(n,"angularThreshold",0),time:Xe(i,"sleep.time",0),needsSupport:Oe(t)>0}}function oo(e,t,r=!1){if(!t?.im)return 0;t.quiet=0;let n=t.asleep;if(!n)return 0;for(let i of n){let o=e.get(i);o.asleep=null,o.quiet=0,r&&(o.start=o.position,o.position=o.position.slice())}return n.length}function Gl(e,t,r,n){let i=new Map,o=0;for(let s of e.values())s.asleep?o++:s.im&&i.set(s,[]);for(let{a:s,b:a,lambda:c}of t)(!s.im||!a.im)&&!c||(s.im&&i.get(s).push(a),a.im&&i.get(a).push(s));for(let s of i.keys()){let a=[s];s.visited=!0;let c=1/0,f=!r.needsSupport;for(let u=0;u<a.length;u++){let d=a[u];c=Math.min(c,d.quiet),(Oe(d.velocity)>r.linear||Oe(d.angularVelocity)>r.angular||Oe(Et(d.position,d.start))>r.linear*n||d.correction&&Oe(d.correction.angularVelocity)>r.angular*n)&&(c=-1/0);for(let h of i.get(d))h.im?h.visited||(h.visited=!0,a.push(h)):f=!0;i.delete(d)}c=f&&c>=0?c+n:0;let l=c>0&&c+1e-12>=r.time?a.map(u=>u.id):null;for(let u of a)u.visited=!1,u.start=null,u.quiet=c,l&&(o++,u.asleep=l,u.velocity.fill(0),u.angularVelocity.fill(0),u.correction=null)}return o}function Vl(e,t,r,n,i,o,s,a,c){let f=[];for(let g of e.values())g.asleep||(a&&g.im&&(g.start=g.position),g.im&&Il(g,r,n),g.correction&&(g.correction.velocity.fill(0),g.correction.angularVelocity.fill(0)));let l=[],u=!1;function d(g,v){o.broadPairs++;let w=Fa(g,v);w.length&&(g.asleep||v.asleep)&&(oo(e,g,!0),oo(e,v,!0),u=!0);for(let{n:b,p:E,depth:T}of w)f.push({a:g,b:v,n:b,p:E,depth:T,lambda:0})}let h=[];for(let g of e.values())h.push(Dl(g));h.sort((g,v)=>g.x0-v.x0||Ki(g.b,v.b));for(let g=0;g<h.length;g++){let v=h[g];for(let w=g+1;w<h.length;w++){let b=h[w];if(b.x0>v.x1)break;if(!(v.b.im||b.b.im)||v.y1<b.y0||b.y1<v.y0||v.z1<b.z0||b.z1<v.z0)continue;let E=Ki(v.b,b.b)>=0,T=E?b.b:v.b,R=E?v.b:b.b;(!T.im||T.asleep)&&(!R.im||R.asleep)?l.push(T,R):d(T,R)}}for(;u&&l.length;){u=!1;let g=0;for(let v=0;v<l.length;v+=2){let w=l[v],b=l[v+1];(!w.im||w.asleep)&&(!b.im||b.asleep)?(l[g++]=w,l[g++]=b):d(w,b)}l.length=g}o.contacts+=f.length;let p=0;if(t.length){let g=[];for(let v of t){let w=e.get(v.a),b=e.get(v.b);!w.asleep&&!b.asleep&&g.push(Ll(w,b,v))}p=g.length,f=g.concat(f)}for(let{a:g,b:v}of f)g.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]},v.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]};let m=[];if(a?.count){let g=[];for(let v of s)e.get(v.a).asleep||e.get(v.b).asleep?m.push(v):g.push(v);s=g}f.length&&Bl(e,f,p,s,i,c);for(let g of e.values())g.im&&!g.asleep&&(g.correction&&(La(g.position,g.correction.velocity,1),Oe(g.correction.angularVelocity)&&(g.rotation=Ji(g.rotation,g.correction.angularVelocity,1),g.frame=Yn(g.rotation))),Yi(g.position,"position"),Yi(g.velocity,"velocity"),Yi(g.angularVelocity,"angularVelocity"));let y=c.data,x=[];for(let g=0;g<f.length;g++){let v=f[g],w=g*or;if(v.lambda=y[w+qt+Ke],g<p)continue;let b=w+Pt,E=w+Ft,T=y[b+Ke],R=y[E+Ke];x.push({tangent:[y[b]*T+y[E]*R,y[b+1]*T+y[E+1]*R,y[b+2]*T+y[E+2]*R],a:v.a.id,b:v.b.id,point:v.p,normal:v.n,depth:v.depth,impulse:v.lambda})}return a&&(a.count=Gl(e,f,a,n)),m.length?x.concat(m):x}function jl(e,t,r,n,i,o){if(i===void 0)return n;let s=Oe(t)*r,a=n;for(let c of e.values()){if(!c.im||c.asleep)continue;let f=c.radius??Math.min(...c.halfExtents),l=c.radius?0:Oe(c.angularVelocity)*Oe(c.halfExtents);if(a=Math.max(a,Math.ceil(2*r*(Oe(c.velocity)+s+l)/f)),a>i)return o.substepLimited=!0,o.limited=!0,i}return a}var so=class{#e=new Map;#t=new Map;#r=[];#n;#o;#s;#a;#m;#u;#f=0;#c;#h=0;#d=0;#l={};constructor({gravity:t=[0,-9.81,0],fixedStep:r=1/120,maxSteps:n=8,iterations:i=12,substeps:o=1,adaptiveSubsteps:s,sleep:a=!1}={}){if(this.#n=At(t,"gravity"),this.#c=Ol(a,this.#n),this.#o=Xe(r,"fixedStep",1/1e4,1),this.#s=Gn(n,"maxSteps",64),this.#a=Gn(i,"iterations",64),this.#m=Gn(o,"substeps",64),s!==void 0&&(this.#u=Gn(s,"adaptiveSubsteps",256),this.#u<this.#m))throw RangeError("adaptiveSubsteps must be at least substeps")}get size(){return this.#e.size}get sleepingCount(){return this.#h}isSleeping(t){return!!this.#i(t).asleep}wake(t){let r=this.#i(t);return this.#c&&(this.#h-=oo(this.#e,r)),this}get contacts(){return this.#r.map(t=>({a:t.a,b:t.b,depth:t.depth,impulse:t.impulse,normal:t.normal.slice(),point:t.point.slice()}))}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown rigid body id");return r}add(t){ya(t.id,this.#e);let r=Sl(t);if(this.#c){if(r.quiet=0,r.asleep=null,r.im)this.#d++;else if(this.#h)for(let n of this.#e.values())n.asleep&&Fa(r,n).length&&this.wake(n.id)}return this.#e.set(t.id,r),this}get(t){let r=this.#i(t);return{id:t,shape:r.shape,mass:r.mass,friction:r.friction,restitution:r.restitution,position:r.position.slice(),rotation:r.rotation.slice(),velocity:r.velocity.slice(),angularVelocity:r.angularVelocity.slice(),...r.radius?{radius:r.radius}:{halfExtents:r.halfExtents.slice()}}}setVelocity(t,r,n){let i=this.#i(t);return Qi(i,r,n===void 0?i.angularVelocity:n),this.wake(t)}applyImpulse(t,r,n){let i=this.#i(t),o=At(r,"impulse"),s=n===void 0?Xr:Et(At(n,"worldPoint"),i.position);return Qi(i,Me(i.velocity,o,i.im),Me(i.angularVelocity,Aa(i,$i(s,o)))),this.wake(t)}addJoint({id:t,a:r,b:n,anchorA:i=Xr,anchorB:o=Xr,length:s}){ya(t,this.#t);let a=this.#i(r),c=this.#i(n);if(r===n||!(a.im||c.im))throw RangeError("Joint needs distinct bodies and at least one dynamic body");let f=At(i,"anchorA"),l=At(o,"anchorB");return s===void 0&&(s=Oe(Et(Me(a.position,Hr(a.frame,f)),Me(c.position,Hr(c.frame,l))))),this.#t.set(t,{id:t,a:r,b:n,anchorA:f,anchorB:l,length:Xe(s,"length",1e-6)}),this.wake(r).wake(n)}removeJoint(t){let r=this.#t.get(t);return r?(this.wake(r.a).wake(r.b),this.#t.delete(t)):!1}remove(t){let r=this.#e.get(t);if(!r)return!1;if(this.#c){this.wake(t),r.im&&this.#d--;for(let n of this.#r)n.a===t&&this.wake(n.b),n.b===t&&this.wake(n.a)}for(let n of this.#t.values())(n.a===t||n.b===t)&&this.removeJoint(n.id);return this.#e.delete(t),this.#r=this.#r.filter(n=>n.a!==t&&n.b!==t),!0}clear(){this.#h=this.#d=0,this.#e.clear(),this.#l={},this.#t.clear(),this.#r=[],this.#f=0}step(t){let r=this.#f+Xe(t,"elapsedSeconds",0),n=Math.floor(r/this.#o+1e-10),i=Math.min(n,this.#s),o={steps:i,contacts:0,broadPairs:0,substeps:0,substepLimited:!1,droppedTime:(n-i)*this.#o,limited:n>i};if(this.#c&&this.#h===this.#d)o.substeps=i*this.#m;else if(i){let s=this.#c&&{...this.#c,count:this.#h},a=new Map;for(let[l,u]of this.#e)a.set(l,{...u,correction:null,velocity:u.velocity.slice(),angularVelocity:u.angularVelocity.slice()});let c=Array.from(this.#t.values()).sort(Ki),f=this.#r;for(let l=0;l<i;l++){let u=jl(a,this.#n,this.#o,this.#m,this.#u,o);o.substeps+=u;for(let d=0;d<u&&s?.count!==this.#d;d++)f=Vl(a,c,this.#n,this.#o/u,this.#a,o,f,s,this.#l)}s&&(this.#h=s.count),this.#r=f,this.#e=a}return this.#f=Math.max(0,r-n*this.#o),o}};function Xl(e,t){let r=Math.imul(Math.imul(e[t],16777619)^e[t+4],2654435761),n=Math.imul(Math.imul(e[t+1],16777619)^e[t+5],2246822507),i=Math.imul(Math.imul(e[t+2],16777619)^e[t+6],3266489909),o=Math.imul(Math.imul(e[t+3],16777619)^e[t+7],668265263),s=r^n^i^o^Math.imul(e[t+8],374761393)^Math.imul(e[t+9],2221713035)^e[t+10];return s=Math.imul(s^s>>>16,2146121005),s^s>>>15}function Pa(e,t=!1){if(!(e instanceof Float32Array)||e.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let r=e.length/11,n=1;for(;n<r*1.3;)n*=2;let i=new Uint32Array(n),o=new Uint32Array(r),s=new Uint32Array(e.buffer,e.byteOffset,e.length),a=t?s:new Uint32Array(s.length),c=0;for(let f=0,l=0;f<r;f++,l+=11){let u=Xl(s,l)&n-1,d=i[u]-1;for(;d>=0;){let h=d*11;if(s[l]===a[h]&&s[l+1]===a[h+1]&&s[l+2]===a[h+2]&&s[l+3]===a[h+3]&&s[l+4]===a[h+4]&&s[l+5]===a[h+5]&&s[l+6]===a[h+6]&&s[l+7]===a[h+7]&&s[l+8]===a[h+8]&&s[l+9]===a[h+9]&&s[l+10]===a[h+10])break;u=u+1&n-1,d=i[u]-1}if(d<0){d=c++,i[u]=c;let h=d*11;for(let p=0;p<11;p++)a[h+p]=s[l+p]}o[f]=d}return{data:new Float32Array(a.buffer,a.byteOffset,c*11),indices:o}}function za(e){return e=e+16384&32767,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,(e|e<<1)&1431655765}function Ba(e){return e>=21&&e<=24||e===28?e:0}function ql(e){return e===25?.2:e===19?.08:e>=21&&e<=24?.15:e>=7&&e<=9?.1:0}function Hl(e,t,r){return e===28||e===10?t!==7:e>=21?(r&1<<e-21)!==0:(t&1<<e-7)!==0}function Da(e){if(e.length%33)throw RangeError("Incomplete EDEN triangle");let t=new Map,r=new Array(e.length/33),n=1;for(let c=2;c<e.length;c+=11)if(Math.abs(e[c])>64){n=1/6;break}for(let c=0;c<e.length;c+=33){let f=e[c+10],l=f>=7&&f<=14?Math.min(f,10):0,u=Math.floor((e[c]+e[c+11]+e[c+22])*n/3),d=Math.floor((e[c+2]+e[c+13]+e[c+24])*n/3),h=l?-l:za(u)|za(d)<<1,p=t.get(h);p||(p={key:h,special:l,first:0,count:0,cursor:0},t.set(h,p)),r[c/33]=p,p.count+=3}let i=[...t.values()].sort((c,f)=>c.key-f.key),o=new Float32Array(e.length),s=0;for(let c of i)c.first=s,c.cursor=s*11,s+=c.count;for(let c=0;c<e.length;c+=33){let f=r[c/33];for(let l=0;l<33;l++)o[f.cursor+l]=e[c+l];f.cursor+=33}let a=[];for(let c of i){let f=c.first+c.count,l=c.special?c.count:96;for(let u=c.first;u<f;){let d=c.special||Ba(o[u*11+10]),h=Math.min(l,f-u);if(!c.special){for(let E=3;E<h;E+=3)if(Ba(o[(u+E)*11+10])!==d){h=E;break}}let p=1/0,m=1/0,y=1/0,x=-1/0,g=-1/0,v=-1/0,w=0,b=(u+h)*11;for(let E=u*11;E<b;E+=11){let T=o[E],R=o[E+1],S=o[E+2],A=o[E+10],I=Math.abs(o[E+9]),M=.96*I,F=0,N=0,_=T,k=R;A===2&&R<2.6&&(w=Math.max(w,Math.min(.7,I*10))),A===20?(_=0,k=11,F=Math.hypot(T,R-11),M+=F):A>=7&&(F=ql(A),A===25&&(N=.15)),p=Math.min(p,_-M-N),x=Math.max(x,_+M+N),m=Math.min(m,k-F),g=Math.max(g,k+F),y=Math.min(y,S-N),v=Math.max(v,S+N)}a.push({special:d,first:u,count:h,x0:p,y0:m,z0:y,x1:x,y1:g,z1:v,push:w}),u+=h}}return{data:o,clusters:a}}function Ca(e,t,r,n,i,o,s,a=0,c=576){let f=[],l=[];for(let d=0;d<6;d++){let h=d<4?n[d>>1]:d===4?1:-1,p=d>=4?0:d&1?-1:1,m=d<2?0:3;f.push([h*r[6]+p*r[m],h*r[7]+p*r[m+1],h*r[8]+p*r[m+2],d===5?418:.002])}let u;e:for(let d of e){if(d.special&&Hl(d.special,s,a)){u=void 0;continue}if(d.special!==10){if(i<0&&d.y1<-.002)continue;let h=d.x0-t[0],p=d.x1-t[0],m=d.z0-t[2],y=d.z1-t[2],x=(i<0?-d.y1:d.y0)-t[1],g=(i<0?-Math.max(-.002,d.y0):d.y1)-t[1],v=Math.max(0,h,-p),w=Math.max(0,m,-y);if(o){let b=Math.max(0,x,-g);if(v*v+b*b+w*w>262.01**2)continue}else if(d.push){let b=d.push*Math.max(0,1.451-Math.sqrt(v*v+w*w));h-=b,p+=b,m-=b,y+=b}for(let b=0;b<6;b++){let E=f[b];if(E[0]*(E[0]>0?p:h)+E[1]*(E[1]>0?g:x)+E[2]*(E[2]>0?y:m)+E[3]<0)continue e}}u&&d.first-u.first-u.count<=c?u.count=d.first+d.count-u.first:l.push(u={first:d.first,count:d.count})}return l}var ao=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,Wl=ao+`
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
}`,Yl=ao+`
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
}`,$l=ao+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function Oa(e){let t=e?.vertices,r=e?.indices;if(!(t instanceof Float32Array)||!t.length||t.length%4||!(r instanceof Uint32Array)||!r.length||r.length%3||!r.every(i=>i<t.length/4)||!t.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let n=0;for(let i=0;i<t.length;i+=4)n=Math.max(n,Math.hypot(t[i],t[i+1],t[i+2]));return n}async function Ga(e,t,{coarse:r=t.mesh,background:n}={}){let{mesh:i,count:o,data:s}=t,a=Math.max(Oa(i),Oa(r));if(!Number.isInteger(o)||o<1||o>1048576||!(s instanceof Float32Array)||s.length<o*12||!s.subarray(0,o*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let u=0;u<o*12;u+=12)if(s[u+3]<=0||Math.abs(Math.hypot(...s.subarray(u+4,u+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let c=await globalThis.navigator?.gpu?.requestAdapter();if(!c)throw Error("WebGPU unavailable");let f=await c.requestDevice(),l=f.queue;try{let p=function(_,k,U){let P=f.createBuffer({size:_,usage:k|(U?h.COPY_DST:0)});return U&&l.writeBuffer(P,0,U),P},R=function(_,k){return f.createBindGroup({layout:_.getBindGroupLayout(0),entries:k.map((U,P)=>({binding:P,resource:{buffer:U}}))})},N=function({lodPixels:_=6,...k}){if(F)throw Error("Renderer unavailable");let{width:U,height:P}=e;if(!Number.isFinite(_)||_<0||Math.max(U,P)>f.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let L=ai(k,U,P,o);if(L.set([a*1.001,_,U],21),!L.every(Number.isFinite)||L[7]<=0||L[11]<=0||L[17]<=L[16])throw RangeError("Invalid projection");l.writeBuffer(m,0,L),(M?.width!==U||M?.height!==P)&&(M?.destroy(),M=f.createTexture({size:[U,P],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let z=f.createCommandEncoder();z.clearBuffer(g,4,4),z.clearBuffer(g,24,4);let O=z.beginComputePass();O.setPipeline(w),O.setBindGroup(0,S),O.dispatchWorkgroups(Math.ceil(L[19]/128)),O.end();let B=z.beginRenderPass({colorAttachments:[{view:u.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:M.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});B.setPipeline(E);for(let[j,$]of I.entries())B.setBindGroup(0,$.group),B.setVertexBuffer(0,$.vertices),B.setIndexBuffer($.indices,"uint32"),B.drawIndexedIndirect(g,j*20);T&&(B.setPipeline(T),B.setBindGroup(0,A),B.draw(3)),B.end(),l.submit([z.finish()])},u=e.getContext("webgpu"),d=navigator.gpu.getPreferredCanvasFormat(),h=GPUBufferUsage;u.configure({device:f,format:d,alphaMode:"opaque"});let m=p(96,h.UNIFORM|h.COPY_DST),y=p(o*48,h.STORAGE,s.subarray(0,o*12)),x=[0,1].map(()=>p(o*4,h.STORAGE)),g=p(40,h.STORAGE|h.INDIRECT|h.COPY_SRC,new Uint32Array([i.indices.length,0,0,0,0,r.indices.length,0,0,0,0])),v=_=>f.createShaderModule({code:_}),w=await f.createComputePipelineAsync({layout:"auto",compute:{module:v(Wl)}}),b=(_,k=!1)=>{let U=v(_);return f.createRenderPipelineAsync({layout:"auto",vertex:{module:U,buffers:k?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:U,targets:[{format:d}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!k,depthCompare:k?"less-equal":"less"}})},E=await b(Yl),T=n?await b($l+n,!0):null,S=R(w,[m,y,...x,g]),A=T&&R(T,[m]),I=[i,r].map((_,k)=>({vertices:p(_.vertices.byteLength,h.VERTEX,_.vertices),indices:p(_.indices.byteLength,h.INDEX,_.indices),group:R(E,[m,y,x[k]])})),M,F=!1;return f.lost.then(()=>F=!0),N.inspect=async()=>{if(F)throw Error("Renderer unavailable");let _=p(40,h.MAP_READ|h.COPY_DST);try{let k=f.createCommandEncoder();k.copyBufferToBuffer(g,0,_,0,40),l.submit([k.finish()]),await _.mapAsync(GPUMapMode.READ);let U=new Uint32Array(_.getMappedRange());return{fine:U[1],coarse:U[6],submitted:U[1]+U[6],triangles:(U[1]*U[0]+U[6]*U[5])/3}}finally{_.destroy()}},N.dispose=()=>{F||(F=!0,u.unconfigure(),f.destroy())},N.lost=f.lost,N}catch(u){throw f.destroy(),u}}function Va({height:e,fovY:t,pixels:r=6,segments:n=32,...i}){if(![e,t,r,n].every(a=>Number.isFinite(a)&&a>0)||t>=Math.PI||!Number.isSafeInteger(n))throw RangeError("Invalid projection or tile resolution");let o=e/(2*Math.tan(t/2)),s=fn({...i,detail:o/(n*r)});for(let a of s.pages)a.pixelError=a.error*o/n;return s}var ti=class extends yr{constructor({gl:t,side:r,capacity:n=144,concurrency:i=3,load:o,upload:s,release:a=()=>{},onError:c}){let f=n+i;if(![r,n,i].every(p=>Number.isSafeInteger(p)&&p>0)||![o,s,a].every(p=>typeof p=="function")||f>t.getParameter(t.MAX_ARRAY_TEXTURE_LAYERS)||r>t.getParameter(t.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=t.TEXTURE_2D_ARRAY,u=t.createTexture();if(!u)throw Error("Surface texture unavailable");let d=Array.from({length:f},(p,m)=>f-1-m);function h(p){let m=t.getParameter(t.TEXTURE_BINDING_2D_ARRAY);t.bindTexture(l,u);try{p()}finally{t.bindTexture(l,m)}}h(()=>{t.texStorage3D(l,1,t.RGBA8,r,r,f);for(let p of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(l,p,t.LINEAR);for(let p of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(l,p,t.CLAMP_TO_EDGE)}),super({capacity:n,concurrency:i,onError:c,async load(p,m){let y=await o(p,m);if(m.aborted)throw Error("Surface disposed");if(!(y.pixels instanceof Uint8Array)||y.pixels.length!==r*r*4)throw RangeError("Expected one RGBA8 page");let x=d.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return h(()=>t.texSubImage3D(l,0,0,0,x,r,r,1,t.RGBA,t.UNSIGNED_BYTE,y.pixels)),{mesh:s(p,y),layer:x,uv:[p.left,p.top,1/p.span,x]}}catch(g){throw d.push(x),g}},release({mesh:p,layer:m}){d.push(m),a(p)}}),this.texture=u,this.gl=t,this.textureBytes=f*r*r*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var co={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function ja(e,t,r){if(!e||Object.getPrototypeOf(e)!==Object.prototype)throw TypeError(r+" must be an object");for(let n of Object.keys(e))if(!t.includes(n))throw TypeError(r+"."+n+" is unknown")}function Xa(e,t){if(typeof e!="string"||!e.trim()||e.length>48||/[\x00-\x1f]/.test(e))throw TypeError(t+" must contain 1\u201348 printable characters")}function fo(e){if(ja(e,["version","title","levels"],"game"),e.version!==1)throw TypeError("version must be 1");if(Xa(e.title,"title"),!Array.isArray(e.levels)||!e.levels.length||e.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[t,r]of e.levels.entries()){let n="levels["+t+"]";if(ja(r,["name","color","map"],n),Xa(r.name,n+".name"),typeof r.color!="string"||!/^#[0-9a-f]{6}$/i.test(r.color))throw TypeError(n+".color needs #RRGGBB");let i=r.map;if(!Array.isArray(i)||i.length<3||i.length>12)throw RangeError(n+".map needs 3\u201312 rows");for(let[s,a]of i.entries())if(typeof a!="string"||a.length!==i[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(n+".map["+s+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let o=s=>i.join("").split(s).length-1;if(o("@")!==1||o("E")!==1)throw RangeError(n+" needs exactly one @ and one E");if(o("O")!==o("X")||o("O")>5)throw RangeError(n+" needs matching O and X counts, up to 5 pairs");if(o("*")>12)throw RangeError(n+" has more than 12 stars")}return e}function qa(e,t){let r=fo(e).levels[t];if(!Number.isInteger(t)||t<0||!r)throw RangeError("Invalid level number");let n=r.map.join(""),i=r.map[0].length,o=f=>Array.from({length:n.length},(l,u)=>u).filter(l=>n[l]===f),s={player:n.indexOf("@"),cubes:o("O"),stars:o("*")};function a(f){return f.stars.length===0&&f.cubes.every(l=>n[l]==="X")}function c(f,l){if(!Object.hasOwn(co,l))throw TypeError("Use U, D, L or R");if(n[f.player]==="E")return f;let[u,d]=co[l],h=g=>g+u+d*i,p=g=>g%i+u<0||g%i+u>=i||!n[h(g)]||n[h(g)]==="#",{player:m,stars:y,cubes:x}=f;do{let g=h(m);if(p(m)||n[g]==="E"&&!a({stars:y,cubes:x}))break;if(x.includes(g)){let v=h(g);if(p(g)||n[v]==="E"||x.includes(v))break;x=x.map(w=>w===g?v:w).sort((w,b)=>w-b)}m=g,y.includes(m)&&(y=y.filter(v=>v!==m))}while(n[m]==="~");return m===f.player?f:{player:m,stars:y,cubes:x}}return{initial:s,open:a,step:c,won:f=>n[f.player]==="E"}}function Ha(e,t,r){if(!Number.isInteger(r)||r<1||r>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let n=s=>s.player+"|"+s.cubes.join(",")+"|"+s.stars.join(","),i=new Set([n(t)]),o=[{s:t,moves:""}];for(let s=0;s<o.length;s++){let{s:a,moves:c}=o[s];if(e.won(a))return{status:"solved",moves:c,visited:i.size};for(let f of Object.keys(co)){let l=e.step(a,f);if(a===l)continue;let u=n(l);if(!i.has(u)){if(i.size>=r)return{status:"budget",visited:i.size};i.add(u),o.push({s:l,moves:c+f})}}}return{status:"impossible",visited:i.size}}function Wa(e,t=0,r=5e4){let n=qa(e,t);return Ha(n,n.initial,r)}function Ya(e,t=0){let r=qa(e,t),n=[r.initial];function i(){let o=n.at(-1);return{player:o.player,cubes:[...o.cubes],stars:[...o.stars],moves:n.length-1,won:r.won(o),open:r.open(o)}}return{state:i,move(o){let s=n.at(-1),a=r.step(s,o);return s!==a&&n.push(a),i()},undo(){return n.length>1&&n.pop(),i()},reset(){return n.length=1,i()},hint(o=1e4){return Ha(r,n.at(-1),o)}}}var Ht=(e,t,r)=>Math.max(t,Math.min(r,e));function Wr(e,t,r){if(!Array.isArray(e)||e.length!==t)throw new TypeError(r+" must have length "+t);for(let n of e)if(!Number.isFinite(n))throw new TypeError(r+" must be finite")}function $a(e,t,r){if(Wr(e,2,"position"),Wr(t,2,"delta"),!Number.isFinite(r)||r<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...t)))throw new RangeError("delta length overflow")}function Ka(e){let{x:t,z:r,w:n,d:i}=e??{};Wr([t,r,n,i],4,"box.x,z,w,d");let o=[t-n/2,r-i/2,t+n/2,r+i/2];if(Wr(o,4,"box edges"),o[0]>=o[2]||o[1]>=o[3])throw new RangeError("box.w and box.d must be positive");return o}function lo(e,t,r,[n,i,o,s]){let a=e-Ht(e,n,o),c=t-Ht(t,i,s),f=Math.hypot(a,c);if(f)return[f-r,a/f,c/f];let l=Math.min(e-n,o-e,t-i,s-t);return l===e-n?[-l-r,-1,0]:l===o-e?[-l-r,1,0]:[-l-r,0,l===t-i?-1:1]}function Ja(e,t,r,n,i,o){let[s,a,c,f]=o;if(Math.max(e,e+r)<s-i||Math.min(e,e+r)>c+i||Math.max(t,t+n)<a-i||Math.min(t,t+n)>f+i)return null;let l=Math.hypot(r,n),[u,d,h]=lo(e,t,i,o);if(u<=0)return u<-1e-11||r*d+n*h<-Number.EPSILON*8*l?{t:0,normal:[d,h]}:null;if(!l)return null;if(r){let y=((r>0?s-i:c+i)-e)/r,x=t+y*n;if(y>=0&&y<=1&&x>=a&&x<=f)return{t:y,normal:[r>0?-1:1,0]}}if(n){let y=((n>0?a-i:f+i)-t)/n,x=e+y*r;if(y>=0&&y<=1&&x>=s&&x<=c)return{t:y,normal:[0,n>0?-1:1]}}let p=r/l,m=n/l;for(let y of[-1,1])for(let x of[-1,1]){let g=(y<0?s:c)-e,v=(x<0?a:f)-t,w=p*v-m*g;if(Math.abs(w)>=i)continue;let b=Math.sqrt((i-Math.abs(w))*(i+Math.abs(w))),E=(p*g+m*v-b)/l;if(E<-1e-11/l||E>1)continue;let T=m*w-p*b,R=-p*w-m*b;if(T*y>=0&&R*x>=0)return{t:Math.max(0,E),normal:[T/i,R/i]}}return null}function Za(e,t,r,n){return $a(e,t,r),Ja(...e,...t,r,Ka(n))}function Kl(e,t,r,n,[i,o,s,a]){e=Ht(e,i,s),t=Ht(t,o,a);for(let c=0;c<16;c++){let f=!1;for(let l of n){let[u,d,h]=lo(e,t,r,l);if(u>=-1e-11)continue;let[p,m,y,x]=l,g=Math.sqrt(r*r-(t-Ht(t,m,x))**2),v=Math.sqrt(r*r-(e-Ht(e,p,y))**2),w=1/0,b=1/0,E;for(let[T,R]of[[e-u*d,t-u*h],[p-g,t],[y+g,t],[e,m-v],[e,x+v]]){if(T<i||T>s||R<o||R>a)continue;let S=Math.hypot(T-e,R-t),A=0;for(let I of n)lo(T,R,r,I)[0]<-1e-11&&A++;(A<w||A===w&&S<b)&&(w=A,b=S,E=[T,R])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[e,t]=E,f=!0}if(!f)return[e,t]}throw new RangeError("could not resolve initial wall overlap")}function ri(e,t,r,n,i=[-12,-9,12,9]){if($a(e,t,r),Wr(i,4,"bounds"),!Array.isArray(n))throw new TypeError("boxes must be an array");let o=Array.from(n,Ka),s=i[0]+r,a=i[1]+r,c=i[2]-r,f=i[3]-r;if(s>c||a>f)throw new RangeError("circle cannot fit in bounds");let[l,u]=Kl(...e,r,o,[s,a,c,f]),[d,h]=t;for(let p=0;p<12&&(d||h);p++){let m=1,y=0,x=0;if(d){let v=((d>0?c:s)-l)/d;v<m&&(m=v,y=d>0?-1:1)}if(h){let v=((h>0?f:a)-u)/h;v<m&&(m=v,y=0,x=h>0?-1:1)}for(let v of o){let w=Ja(l,u,d,h,r,v);w&&w.t<m&&(m=w.t,[y,x]=w.normal)}if(l=Ht(l+m*d,s,c),u=Ht(u+m*h,a,f),m===1)break;let g=(h*y-d*x)*(1-m);d=-x*g,h=y*g}return[l,u]}var Qa={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var cr=.34,ar=60,ec=8*1024**2;function Ee(e,t,r){if(!e)throw Object.assign(new TypeError(t+": "+r),{path:t})}function uo(e,t,r){Ee(e&&typeof e=="object"&&!Array.isArray(e),t,"expected object");for(let n of r)Ee(Object.hasOwn(e,n),t+"."+n,"missing field");for(let n of Object.keys(e))Ee(r.includes(n),t+"."+n,"unknown field")}function dt(e,t,r,n){return Ee(Number.isFinite(e)&&e>=r&&e<=n,t,"expected number from "+r+" to "+n),e}function Zl(e){if(e===null)return null;Ee(typeof e=="string"&&e.length<=4*Math.ceil(ec/3)&&e.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(e),"model","expected base64 GLB up to 8 MiB");let t;try{let r=atob(e);if(r.length>ec||btoa(r)!==e)throw Error();let n=new Uint8Array(r.length);for(let c=0;c<r.length;c++)n[c]=r.charCodeAt(c);let i=new DataView(n.buffer),o=c=>i.getUint32(c,!0),s=20+o(12);if(o(0)!==1179937895||o(4)!==2||o(8)!==n.length||o(16)!==1313821514||s%4||o(s+4)!==5130562||o(s)%4||s+8+o(s)!==n.length)throw Error();t=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,s)));let a=t.buffers[0].byteLength;if(!Number.isSafeInteger(a)||a<=0||Math.ceil(a/4)*4!==o(s))throw Error()}catch{Ee(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return Ee(t.asset?.version==="2.0"&&Array.isArray(t.buffers)&&t.buffers.length===1&&t.buffers[0].uri===void 0&&!t.extensionsRequired?.length&&Array.isArray(t.meshes)&&t.meshes.length&&Array.isArray(t.images??[])&&(t.images??[]).every(r=>r?.uri===void 0&&Number.isInteger(r?.bufferView)&&t.bufferViews?.[r.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),e}function ho(e,t,r){dt(e.x,r+".x",-12+cr,12-cr),dt(e.z,r+".z",-9+cr,9-cr);for(let n of t)Ee(Math.hypot(Math.max(0,Math.abs(e.x-n.x)-n.w/2),Math.max(0,Math.abs(e.z-n.z)-n.d/2))>=cr-1e-12,r,"too close to wall "+n.id)}function ni(e){uo(e,"$",["format","title","objects","model"]);let{format:t,title:r,objects:n,model:i}=e;Ee(t==="ag-play-1","format","expected ag-play-1"),Ee(typeof r=="string"&&r.length<=80&&r.trim()&&!/[\x00-\x1f\x7f]/.test(r),"title","expected 1\u201380 printable characters"),Ee(Array.isArray(n)&&n.length<=128,"objects","expected array of up to 128 objects");let o=new Set,s=Array.from(n,(c,f)=>{let l="objects["+f+"]",u=c?.kind;Ee(["spawn","exit","wall","light","sentry"].includes(u),l+".kind","invalid object kind");let d=["id","kind","x","z"];return u==="wall"&&d.push("w","d"),u==="sentry"&&d.push("axis","range","speed"),uo(c,l,d),Ee(typeof c.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(c.id)&&!o.has(c.id),l+".id","invalid or duplicate ID"),o.add(c.id),dt(c.x,l+".x",-12,12),dt(c.z,l+".z",-9,9),u==="wall"&&(dt(c.w,l+".w",.2,24),dt(c.d,l+".d",.2,18),Ee(Math.abs(c.x)+c.w/2<=12&&Math.abs(c.z)+c.d/2<=9,l,"wall extends outside arena")),u==="sentry"&&(ho(c,[],l),Ee(["x","z"].includes(c.axis),l+".axis","expected x or z"),dt(c.range,l+".range",0,12),dt(c.speed,l+".speed",.1,6),Ee(Math.abs(c[c.axis])+c.range+cr<=(c.axis==="x"?12:9),l+".range","patrol leaves arena")),Object.fromEntries(d.map(h=>[h,c[h]]))}),a=s.filter(c=>c.kind==="wall");s.forEach((c,f)=>{c.kind!=="wall"&&c.kind!=="sentry"&&ho(c,a,"objects["+f+"]")});for(let c of["spawn","exit","light"]){let f=s.filter(l=>l.kind===c).length;Ee(c==="light"?f>=1&&f<=24:f===1,"objects",c==="light"?"expected 1\u201324 lights":"expected one "+c)}return{format:t,title:r,objects:s,model:Zl(i)}}function tc(){return ni(Qa)}function rc(e){let{objects:t}=ni(e),r=g=>t.filter(v=>v.kind===g),[n]=r("spawn"),[i]=r("exit"),o=r("wall"),s=r("light"),a=r("sentry"),c=JSON.stringify(t),f;function l(){return f={x:n.x,z:n.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},d()}function u(g=f.tick){return a.map(({id:v,x:w,z:b,axis:E,range:T,speed:R})=>{let S={id:v,x:w,z:b};return S[E]+=Math.sin(g/ar*R)*T,S})}function d(){let{held:g,...v}=f;return{...v,lights:[...f.lights],sentries:u(),dash:f.dash/ar,cooldown:f.cooldown/ar,grace:f.grace/ar}}function h(g,v){return Math.hypot(g.x-f.x,g.z-f.z)<=v}function p(g,v){let w=u(f.tick-1);return u().some((b,E)=>{let T=g-w[E].x,R=v-w[E].z,S=f.x-b.x-T,A=f.z-b.z-R,I=S*S+A*A,M=I?Math.max(0,Math.min(1,-(T*S+R*A)/I)):0;return Math.hypot(T+M*S,R+M*A)<=.75})}function m({x:g=0,z:v=0,dash:w=!1}={}){if(f.won)return d();dt(g,"input.x",-1,1),dt(v,"input.z",-1,1),Ee(typeof w=="boolean","input.dash","expected boolean"),f.tick++,f.cooldown&&f.cooldown--,!f.dash&&(g||v)&&(f.yaw=Math.atan2(g,v)),w&&!f.held&&!f.cooldown&&(f.dash=12,f.cooldown=60),f.held=w;let b=5/ar/Math.max(1,Math.hypot(g,v)),E=f.dash?[Math.sin(f.yaw)*15/ar,Math.cos(f.yaw)*15/ar]:[g*b,v*b],T=f.x,R=f.z;if([f.x,f.z]=ri([f.x,f.z],E,cr,o),!f.dash&&!f.grace&&p(T,R)){let S=s.find(A=>A.id===f.lights.at(-1))??n;f.x=S.x,f.z=S.z,f.deaths++,f.grace=90,f.cooldown=0}else{f.dash&&f.dash--,f.grace&&f.grace--;for(let S of s)!f.lights.includes(S.id)&&h(S,.8)&&f.lights.push(S.id);f.won=f.lights.length===s.length&&h(i,1)}return d()}function y(){return{format:"ag-play-save-1",layout:c,...f,lights:[...f.lights]}}function x(g){uo(g,"snapshot",Object.keys(y())),Ee(g.format==="ag-play-save-1"&&g.layout===c,"snapshot.layout","different save format or level"),ho(g,o,"snapshot"),dt(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[w,b]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))dt(g[w],"snapshot."+w,0,b),Ee(Number.isSafeInteger(g[w]),"snapshot."+w,"expected integer");Ee(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),Ee(typeof g.held=="boolean","snapshot.held","expected boolean");let v=g.lights;if(Ee(Array.isArray(v)&&v.length<=s.length&&new Set(v).size===v.length&&Array.from(v).every(w=>s.some(b=>b.id===w)),"snapshot.lights","expected unique light IDs"),Ee(typeof g.won=="boolean"&&(!g.won||v.length===s.length&&Math.hypot(i.x-g.x,i.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&Ee(g.x===n.x&&g.z===n.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!v.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),Ee(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let w=60-g.cooldown;Ee(w<g.tick&&(w>0||g.held)&&(g.grace===0||w<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return f=Object.fromEntries(Object.keys(f).map(w=>[w,g[w]])),f.lights=[...v],d()}return l(),{step:m,state:d,reset:l,snapshot:y,restore:x}}function Ql(e,t=[]){return vo(e,t,oi)}return ac(eu);})();
