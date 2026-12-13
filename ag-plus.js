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
var AGPlus=(()=>{var ci=Object.defineProperty;var gc=Object.getOwnPropertyDescriptor;var yc=Object.getOwnPropertyNames;var xc=Object.prototype.hasOwnProperty;var To=(e,t)=>{for(var r in t)ci(e,r,{get:t[r],enumerable:!0})},vc=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of yc(t))!xc.call(e,i)&&i!==r&&ci(e,i,{get:()=>t[i],enumerable:!(n=gc(t,i))||n.enumerable});return e};var bc=e=>vc(ci({},"__esModule",{value:!0}),e);var yu={};To(yu,{AnimationClip:()=>ln,CharacterMotor:()=>jn,Clock:()=>cn,Cluster:()=>br,FrameBudget:()=>dn,GeometryPages:()=>eo,Instances:()=>nn,PhysicsWorld:()=>jt,Resolution:()=>an,ResourceCache:()=>Pn,RigidWorld:()=>mo,Runtime:()=>Fr,Scene:()=>nt,SceneAnimator:()=>Un,SceneClip:()=>Xt,Simulation:()=>sn,Skeleton:()=>fn,SphereWorld:()=>Vn,TerrainCollision:()=>Sr,TileStream:()=>Er,VirtualSurface:()=>ii,WorldStream:()=>Gn,bakeEnvironment:()=>ds,bakeHeightfield:()=>Cl,basis:()=>It,bindActions:()=>Gs,biomeGLSL:()=>Zo,biomeTexture:()=>Ko,blendPoses:()=>jo,boxGeometry:()=>gn,cameraRay:()=>na,clusterScene:()=>Ka,compileScene:()=>Vs,createAdventure:()=>pc,createBlueprint:()=>sc,createEngine:()=>Zs,createFlightMotor:()=>su,createFrameGovernor:()=>zi,createGPUEngine:()=>Js,createGPUStage:()=>Bn,createIndirectRenderer:()=>Qa,createIrradianceVolume:()=>ws,createMeshRenderer:()=>Bo,createOrbitalRenderer:()=>Do,createPageLoader:()=>zl,createPathTracer:()=>Wo,createRenderer:()=>gu,createStage:()=>Nn,createWeatherCycle:()=>ou,decodeGLB:()=>hi,decodeMeshPage:()=>Aa,depthPages:()=>$o,encodeMeshPage:()=>Ra,exampleAdventure:()=>dc,fitCamera:()=>la,importGLB:()=>Cs,indexMesh:()=>Ha,loadModel:()=>kn,loadWorldChunk:()=>ya,moveCircle:()=>oi,pick:()=>fa,prepareGeometry:()=>ta,radianceGLSL:()=>hn,random:()=>tn,raycast:()=>Lo,screenRay:()=>ko,selectScreenTiles:()=>ec,selectTiles:()=>un,skinPositions:()=>Xo,solveBlueprint:()=>oc,sphereGeometry:()=>yn,spring:()=>Uo,spriteBatch:()=>Ho,stats:()=>Po,streamGLB:()=>Co,surfaceBuffer:()=>Yo,sweepCircleBox:()=>lc,sweepSphere:()=>_o,validateAdventure:()=>si,validateBlueprint:()=>xo,visibleRanges:()=>Za});var br=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,r,n,i=0){let o=[t,r,n];for(let s=0;s<3;s++)this.lo[s]=Math.min(this.lo[s],o[s]),this.hi[s]=Math.max(this.hi[s],o[s]);return this.v.push(t,r,n,i),this.v.length/4-1}quad(t,r,n,i){this.i.push(t,r,n,t,n,i)}finish(){let t=this.lo.map((r,n)=>(this.hi[n]+r)/2);return{center:t,extent:t.map((r,n)=>this.hi[n]-r),radius:Math.hypot(...t.map((r,n)=>this.hi[n]-r)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function It(e,t){let r=Math.sin(e),n=Math.cos(e),i=Math.sin(t),o=Math.cos(t);return[n,0,-r,-r*i,o,-n*i,r*o,i,n*o]}function tn(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function rn(e,t,r){let n=e.slice(6),i=[[...n,-.08],[-n[0],-n[1],-n[2],450]];for(let o of[-1,1])i.push([...n.map((s,a)=>s*t+o*e[a]),0],[...n.map((s,a)=>s*r+o*e[a+3]),0]);return i}function wr(e,t,r,n){let i=e.center,o=e.extent,s=i[0]-t[0],a=n*i[1]-t[1],c=i[2]-t[2];for(let f of r)if(f[0]*s+f[1]*a+f[2]*c+f[3]+Math.abs(f[0])*o[0]+Math.abs(f[1])*o[1]+Math.abs(f[2])*o[2]<-1e-4)return!1;return!0}function Mo(e,t){if(e.length!==t)return!1;for(let r=0;r<t;r++)if(!Number.isFinite(e[r])||!Number.isFinite(Math.fround(e[r])))return!1;return!0}var nn=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(t=64){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid page size");let{center:r,extent:n}=this.mesh,i=this.data,o=(a,c,f,l,u,h,d)=>{let p=i[u+l]+i[u+3]*(a*r[0]+c*r[1]+f*r[2]),m=i[u+3]*(Math.abs(a)*n[0]+Math.abs(c)*n[1]+Math.abs(f)*n[2])+.001;h[l]=Math.min(h[l],p-m),d[l]=Math.max(d[l],p+m)},s=[];for(let a=0;a<this.count;a+=t){let c=Math.min(this.count,a+t),f=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let u=12*a;u<12*c;u+=12){let h=i[u+4],d=i[u+5],p=i[u+6],m=i[u+7];o(1-2*(d*d+p*p),2*(h*d-m*p),2*(h*p+m*d),0,u,f,l),o(2*(h*d+m*p),1-2*(h*h+p*p),2*(d*p-m*h),1,u,f,l),o(2*(h*p-m*d),2*(d*p+m*h),1-2*(h*h+d*d),2,u,f,l)}s.push({start:a,count:c-a,center:f.map((u,h)=>(u+l[h])*.5),extent:f.map((u,h)=>(l[h]-u)*.5)})}return this.pages=s,this}constructor(t,r){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(r*12)}clear(){return this.pages=null,this.count=0,this}add(t,r=1,n=[0,0,0,1],i=[1,1,1,1]){let o=this.count*12;if(o>=this.data.length)throw RangeError("Instance batch full");let s=Math.hypot(...n);if(!Mo(t,3)||!Mo(i,4)||n.length!==4||!(s>0)||!Number.isFinite(s)||!Number.isFinite(r)||!(Math.fround(r)>0)||!Number.isFinite(Math.fround(r)))throw RangeError("Invalid transform");this.pages=null,this.data.set(t,o),this.data[o+3]=r;for(let a=0;a<4;a++)this.data[o+4+a]=n[a]/s;return this.data.set(i,o+8),this.count++,this}};function Ro(e,t){let r=e.createVertexArray();e.bindVertexArray(r);function n(f,l,u){let h=e.createBuffer();return e.bindBuffer(f,h),e.bufferData(f,l,u),h}let i=n(e.ARRAY_BUFFER,t.mesh.vertices,e.STATIC_DRAW),o=n(e.ELEMENT_ARRAY_BUFFER,t.mesh.indices,e.STATIC_DRAW);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let s=n(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW);for(let f=1;f<=3;f++)e.enableVertexAttribArray(f),e.vertexAttribDivisor(f,1);e.bindVertexArray(null);let a=null,c=-1;return{upload(f=!0){return f&&t.pages&&t.pages===a?0:(e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferSubData(e.ARRAY_BUFFER,0,t.data,0,t.count*12),a=t.pages,t.count*48)},draw(f,l,u,h){e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,s);function d(y,x){if(c!==y){for(let g=1;g<=3;g++)e.vertexAttribPointer(g,4,e.FLOAT,!1,48,y*48+(g-1)*16);c=y}e.drawElementsInstanced(e.TRIANGLES,t.mesh.indices.length,e.UNSIGNED_INT,0,x),h.calls++,h.submitted+=x,h.triangles+=x*t.mesh.indices.length/3}if(!t.pages||!l){d(0,t.count);return}let p=0,m=0;for(let y of t.pages)wr(y,f,l,u)?(m||(p=y.start),m+=y.count):m&&(d(p,m),m=0);m&&d(p,m)},dispose(){e.deleteVertexArray(r);for(let f of[i,o,s])e.deleteBuffer(f)}}}var Ao=`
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
}`,Fo=`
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
}`;function Io(e,t,r){let n=e.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!n)throw Error("WebGL2 unavailable");let i=[],o=!1;function s(V,G){let $=n.createProgram();for(let[J,re]of[[n.VERTEX_SHADER,V],[n.FRAGMENT_SHADER,G]]){let fe=n.createShader(J);if(n.shaderSource(fe,r.header+re),n.compileShader(fe),!n.getShaderParameter(fe,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(fe));n.attachShader($,fe),n.deleteShader(fe)}if(n.linkProgram($),!n.getProgramParameter($,n.LINK_STATUS))throw Error(n.getProgramInfoLog($));let q={};for(let J of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])q[J]=n.getUniformLocation($,J);return{p:$,...q}}let a=r.particleVertex&&s(r.particleVertex,r.particleFragment),c=new Float32Array(16),f=new Float32Array(12),l=new Float32Array(24),u=new Float32Array(24),h=new Float32Array(24),d=s(r.screen,r.sky),p=s(r.mesh,r.rock),m=s(r.waterVertex,r.sea),y=s(r.screen,r.composite),x=tn(34),g=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g),n.texImage2D(n.TEXTURE_2D,0,n.RG8,256,256,0,n.RG,n.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.activeTexture(n.TEXTURE0);function v(V=!0,G=!1){let $=n.createTexture(),q=n.createFramebuffer(),J=G?n.createTexture():V?n.createRenderbuffer():null;n.bindTexture(n.TEXTURE_2D,$),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR);for(let re of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(n.TEXTURE_2D,re,n.CLAMP_TO_EDGE);return{t:$,fb:q,depth:J,dispose(){n.deleteTexture($),n.deleteFramebuffer(q),G?n.deleteTexture(J):V&&n.deleteRenderbuffer(J)},size(re,fe){if(n.bindTexture(n.TEXTURE_2D,$),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,re,fe,0,n.RGBA,n.UNSIGNED_BYTE,null),n.bindFramebuffer(n.FRAMEBUFFER,q),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,$,0),G){n.bindTexture(n.TEXTURE_2D,J),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,re,fe,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null);for(let Q of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,Q,n.NEAREST);n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,J,0)}else V&&(n.bindRenderbuffer(n.RENDERBUFFER,J),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,re,fe),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,J));if(n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let w=v(),b=v(!0,!!a),E,T,M=n.createVertexArray();n.bindVertexArray(M);let R=0,A=0,S=t.map(V=>{let G={center:V.center,extent:V.extent,radius:V.radius,count:V.indices.length,start:R*4};return R+=V.indices.length,A+=V.vertices.length,G}),F=new Float32Array(A),I=new Uint32Array(R),U=0,N=0;for(let V of t){F.set(V.vertices,U);for(let G of V.indices)I[N++]=G+U/4;U+=V.vertices.length}function k(V,G){let $=n.createBuffer();i.push($),n.bindBuffer(V,$),n.bufferData(V,G,n.STATIC_DRAW)}k(n.ARRAY_BUFFER,F),k(n.ELEMENT_ARRAY_BUFFER,I),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,4,n.FLOAT,!1,16,0);let L=n.getExtension("WEBGL_multi_draw"),P=new Int32Array(S.length),_=new Int32Array(S.length),z=null,O=null,B=0,j=0,H=!1,oe=new Map,me;function Y({eye:V,yaw:G,pitch:$,fov:q,time:J,night:re,cull:fe=!0,cache:Q=!0,effects:Fe=!1,impacts:Ne=[],instances:pe=[],instancePaging:D=!0,lights:he=[]}){if(o)throw Error("Renderer disposed");let be=e.width,ne=e.height,Ee=It(G,$),Ge=Math.tan(q*.5),tt=Ge*be/ne;(E!==be||T!==ne)&&(w.size(be>>1,ne>>1),b.size(be,ne),E=be,T=ne);let We=0,it=0,xt=0;if(he.length>4)throw RangeError("At most four point lights");for(let K=0;K<he.length;K++){let{position:ye,radius:ze,color:mr}=he[K];if(!(ze>0)||!Number.isFinite(ze)||ye.length!==3||mr.length!==3||!ye.every(Number.isFinite)||!mr.every(Number.isFinite))throw RangeError("Invalid point light");c.set(ye,4*K),c[4*K+3]=1/(ze*ze),f.set(mr,3*K)}let Ct=0,vt=Fe&&a?Math.min(6,Ne.length):0;for(let K=0;K<vt;K++){let ye=Ne[K];l.set(ye.point,4*K),l[4*K+3]=J-ye.start,h.set(ye.normal,4*K),h[4*K+3]=ye.kind,ye.kind===0&&(u.set(ye.point,4*Ct),u[4*Ct+3]=J-ye.start,Ct++)}function dr(K,ye){n.useProgram(K.p),K.lampCount&&(n.uniform1i(K.lampCount,he.length),he.length&&(n.uniform4fv(K.lamps,c),n.uniform3fv(K.radiance,f))),K===m?(n.uniform1i(K.impactCount,Ct),Ct&&n.uniform4fv(K.sources,u)):K===a&&vt&&(n.uniform4fv(K.sources,l),n.uniform4fv(K.normals,h)),n.uniform1i(K.noiseMap,1),n.uniform1i(K.tex,0),n.uniform3fv(K.eye,V),n.uniformMatrix3fv(K.basis,!1,Ee),n.uniform2f(K.lens,tt,Ge),n.uniform1f(K.flip,ye),n.uniform1f(K.time,J),n.uniform1f(K.phase,re)}function _r(K,ye){dr(K,ye),n.bindVertexArray(null),n.drawArrays(n.TRIANGLES,0,3),it++}let Qr=[...V,G,$,q,re,be,ne,fe].join(",");for(let[K,ye]of oe)pe.includes(K)||(ye.dispose(),oe.delete(K));let Ot={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},pr=0;for(let K of pe)K.count&&(me??=s(Ao,r.instanceFragment??Fo),oe.has(K)||oe.set(K,Ro(n,K)),Ot.uploadedBytes+=oe.get(K).upload(D),Ot.possible+=2*K.count,pr+=K.mesh.indices.length/3*K.count);let kt=!pr&&!he.length&&Q&&z===Qr;z=pr||he.length?null:Qr;let ot=rn(Ee,tt,Ge),Ue=Math.max(1,Math.min(ne>>1,Math.ceil((.5-.5*Math.tan($)/Ge+.133)*(ne>>1))+2)),kr=ot.slice(),ai=Ge*(2*Ue/(ne>>1)-1);if(kr[3]=[...Ee.slice(6).map((K,ye)=>K*ai-Ee[ye+3]),1e-4],!kt)for(let K of[-1,1]){n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,K<0?w.fb:b.fb),n.viewport(0,0,K<0?be>>1:be,K<0?ne>>1:ne),fe&&K<0&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,be>>1,Ue)),n.clear(n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.bindVertexArray(M),dr(p,K),n.enable(n.CULL_FACE),n.frontFace(K>0?n.CCW:n.CW);let ye=0;for(let ze of S)fe&&!wr(ze,V,K<0?kr:ot,K)||(xt++,We+=ze.count/3,ye&&P[ye-1]+_[ye-1]*4===ze.start?_[ye-1]+=ze.count:(P[ye]=ze.start,_[ye++]=ze.count));if(ye&&L)L.multiDrawElementsWEBGL(n.TRIANGLES,_,0,n.UNSIGNED_INT,P,0,ye),it++;else for(let ze=0;ze<ye;ze++)n.drawElements(n.TRIANGLES,_[ze],n.UNSIGNED_INT,P[ze]),it++;if(n.disable(n.CULL_FACE),pr){dr(me,K);for(let ze of pe)ze.count&&oe.get(ze).draw(V,fe&&D?K<0?kr:ot:null,K,Ot)}n.depthFunc(n.LEQUAL),_r(d,K),n.depthFunc(n.LESS),n.disable(n.SCISSOR_TEST)}kt&&(n.bindFramebuffer(n.FRAMEBUFFER,b.fb),n.enable(n.DEPTH_TEST)),n.depthMask(!1),n.bindTexture(n.TEXTURE_2D,w.t),_r(m,1),n.depthMask(!0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.disable(n.DEPTH_TEST),n.bindTexture(n.TEXTURE_2D,b.t),n.useProgram(y.p),n.uniform2f(y.px,1/be,1/ne);let Lr=Math.max(0,Math.min(ne,Math.ceil(ne*(.5-.5*Math.tan($)/Ge))+19));kt||(H=!1);let $t=kt&&Lr<ne*.78;$t&&(O||(O=v(!1)),(B!==be||j!==ne)&&(O.size(be,ne),B=be,j=ne),n.bindFramebuffer(n.FRAMEBUFFER,O.fb),n.bindTexture(n.TEXTURE_2D,b.t),H&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,be,Lr))),_r(y,1),$t&&(n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.blitFramebuffer(0,0,be,ne,0,0,be,ne,n.COLOR_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),H=!0);let Pr=0;return Fe&&a&&(dr(a,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,b.depth),n.uniform1i(a.surfaceDepth,2),n.uniform1f(a.viewportHeight,ne),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),Pr=3072+vt*1024,n.drawArrays(n.POINTS,0,Pr),it++,n.disable(n.BLEND),n.bindTexture(n.TEXTURE_2D,null),n.activeTexture(n.TEXTURE0)),{points:Pr,active:vt,cached:kt,dynamicTriangles:Ot.triangles,instanceStats:Ot,triangles:We,batches:it+Ot.calls,visible:xt,available:S.length*2,fullTriangles:R*2/3,multidraw:!!L}}return Y.releaseInstances=()=>{for(let V of oe.values())V.dispose();oe.clear()},Y.dispose=()=>{if(!o){o=!0,Y.releaseInstances(),n.useProgram(null),n.bindVertexArray(null),n.deleteVertexArray(M);for(let V of i)n.deleteBuffer(V);for(let V of[b,w,O])V?.dispose();for(let V of[a,me,p,m,d,y])V&&n.deleteProgram(V.p);n.deleteTexture(g)}},Y}var fi={};To(fi,{composite:()=>Sc,header:()=>Ec,mesh:()=>Rc,particleFragment:()=>No,particleVertex:()=>So,ray:()=>on,rock:()=>Ac,screen:()=>Tc,sea:()=>Ic,sky:()=>Mc,waterVertex:()=>Fc});var So=`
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
}`,No=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var Ec=`#version 300 es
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
`,Tc=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,on=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Mc=on+`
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
}`,Rc=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Ac=`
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
}`,Fc=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Ic=on+`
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
}`,Sc=on+`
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
}`;var sn=class{tick=0;pending=0;dropped=0;constructor(t,{hz:r=60,capacity:n=3600,playback:i=null}={}){if(typeof t!="function"||!Number.isSafeInteger(r)||r<1||r>1e3||!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==n||i.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=r,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(n)}get done(){return this.tick===this.tape.length}advance(t,r=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let n=Math.min(t,.25);this.dropped+=t-n,this.pending+=n*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let o=typeof r=="function"?r(this.tick):r;if(!Number.isFinite(o))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,o))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function Uo(e,t,r,n,i){let o=e-r,s=t+n*o,a=Math.exp(-n*i);return[r+(o+i*s)*a,(t-n*i*s)*a]}function _o(e,t,r,n){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid radius");let i=t[0]-e[0],o=t[1]-e[1],s=t[2]-e[2],a=e[0]-r[0],c=e[1]-r[1],f=e[2]-r[2],l=i*i+o*o+s*s,u=i*a+o*c+s*f,h=a*a+c*c+f*f-n*n;if(h<=0)return 0;let d=o*f-s*c,p=s*a-i*f,m=i*c-o*a,y=l*n*n-(d*d+p*p+m*m);if(u>=0||y<0)return null;let x=h/(-u+Math.sqrt(y));return x<=1?x:null}function ko({yaw:e,pitch:t,fov:r},n,i,o){let s=It(e,t),a=Math.tan(r*.5),c=(2*i-1)*a*n,f=(1-2*o)*a,l=Math.hypot(c,f,1);return[0,1,2].map(u=>(s[u]*c+s[u+3]*f+s[u+6])/l)}function Nc({center:e,extent:t},r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e[a]-r[a];if(Math.abs(n[a])<1e-10){if(Math.abs(c)>t[a]+1e-5)return!1;continue}let f=(c-t[a]-1e-5)/n[a],l=(c+t[a]+1e-5)/n[a];if(o=Math.max(o,Math.min(f,l)),s=Math.min(s,Math.max(f,l)),s<o)return!1}return!0}function Lo(e,t,r,n=450){let i=null,o=Math.hypot(r[0],r[1],r[2]);if(!(o>0)||!Number.isFinite(o))return null;let s=r[0]/o,a=r[1]/o,c=r[2]/o,f=[s,a,c];for(let l of e){if(!Nc(l,t,f,n))continue;let{vertices:u,indices:h}=l;for(let d=0;d<h.length;d+=3){let p=4*h[d],m=4*h[d+1],y=4*h[d+2],x=u[m]-u[p],g=u[m+1]-u[p+1],v=u[m+2]-u[p+2],w=u[y]-u[p],b=u[y+1]-u[p+1],E=u[y+2]-u[p+2],T=a*E-c*b,M=c*w-s*E,R=s*b-a*w,A=x*T+g*M+v*R,S=Math.abs(x*T)+Math.abs(g*M)+Math.abs(v*R);if(Math.abs(A)<=8*Number.EPSILON*S)continue;let F=t[0]-u[p],I=t[1]-u[p+1],U=t[2]-u[p+2],N=(T*F+M*I+R*U)/A;if(N<0||N>1)continue;let k=I*v-U*g,L=U*x-F*v,P=F*g-I*x,_=(s*k+a*L+c*P)/A;if(_<0||N+_>1)continue;let z=(w*k+b*L+E*P)/A;if(z<.08||z>=n)continue;let O=[g*E-v*b,v*w-x*E,x*b-g*w],B=Math.hypot(...O)*Math.sign(A);n=z,i={distance:z,normal:O.map(j=>j/B),material:u[p+3],point:f.map((j,H)=>t[H]+z*j)}}}return i}function Po(e){if(!e.length)return null;let t=[...e].sort((n,i)=>n-i),r=e.reduce((n,i)=>n+i,0)/e.length;return{frames:e.length,fps:1e3/r,meanMs:r,p95Ms:t[Math.ceil(t.length*.95)-1]}}var an=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},cn=class{remainder=0;advance(t,r){if(!Number.isFinite(t)||t<=0)return;let n=1/60,i=1e-12;for(this.remainder+=Math.min(.1,t);this.remainder>=n-i;)r(n),this.remainder-=n,Math.abs(this.remainder)<i&&(this.remainder=0)}};var Uc=`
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
}`;function li(e){return e?.length===3&&[0,1,2].every(t=>Number.isFinite(e[t])&&Number.isFinite(Math.fround(e[t])))}function zo(e,...t){return{arrayStride:16*t.length,stepMode:e,attributes:t.map((r,n)=>({shaderLocation:r,format:"float32x4",offset:n*16}))}}async function Bo(e){let t=globalThis.navigator?.gpu,r=await t?.requestAdapter();if(!r)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let n=e.getContext("webgpu");if(!n)throw Error("WebGPU requires an unused canvas.");let i=await r.requestDevice(),o=t.getPreferredCanvasFormat(),s="depth24plus",a;try{let g=i.createShaderModule({label:"AG+ mesh shader",code:Uc});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[zo("vertex",0),zo("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:o}]},depthStencil:{format:s,depthWriteEnabled:!0,depthCompare:"less"}}),n.configure({device:i,format:o,alphaMode:"opaque"})}catch(g){throw i.destroy(),g}let c=new Float32Array(48),f=i.createBuffer({size:c.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:f}}]}),u=new Map,h,d=!1,p=!1;i.lost.then(()=>{p=!0});function m(g,v,w){let b=i.createBuffer({size:g,usage:v|GPUBufferUsage.COPY_DST});return w&&i.queue.writeBuffer(b,0,w),b}function y(g){let{vertices:v,indices:w}=g.mesh,b=m(v.byteLength,GPUBufferUsage.VERTEX,v),E=m(w.byteLength,GPUBufferUsage.INDEX,w),T=m(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:b,ids:E,records:T,pages:null,destroy(){b.destroy(),E.destroy(),T.destroy()}}}function x({eye:g,yaw:v=0,pitch:w=0,fov:b=1,instances:E=[],lights:T=[],cull:M=!0}){if(d||p)throw Error(d?"Renderer disposed":"WebGPU device lost");let{width:R,height:A}=e;if(!R||!A||Math.max(R,A)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!li(g)||!Number.isFinite(v)||!Number.isFinite(w)||!Number.isFinite(b)||!(b>0&&b<Math.PI))throw RangeError("Invalid camera");if(T.length>4)throw RangeError("At most four point lights");let S=It(v,w),F=Math.tan(b*.5),I=F*R/A;if(!Number.isFinite(Math.fround(1/I))||!Number.isFinite(Math.fround(1/F)))throw RangeError("Invalid field of view");let U=rn(S,I,F);c.set(g),c[3]=T.length;for(let _=0;_<3;_++)c.set(S.slice(_*3,_*3+3),4+_*4);c[7]=1/I,c[11]=1/F;for(let _=0;_<T.length;_++){let{position:z,radius:O,color:B}=T[_]??{};if(!li(z)||!li(B)||!Number.isFinite(O)||O<=0||!Number.isFinite(Math.fround(1/(O*O))))throw RangeError("Invalid point light");let j=16+_*8;c.set(z,j),c[j+3]=1/(O*O),c.set(B,j+4)}i.queue.writeBuffer(f,0,c),(h?.width!==R||h?.height!==A)&&(h?.destroy(),h=i.createTexture({size:[R,A],format:s,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let N=new Set(E);for(let[_,z]of u)N.has(_)||(z.destroy(),u.delete(_));let k=i.createCommandEncoder(),L=k.beginRenderPass({colorAttachments:[{view:n.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:h.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});L.setPipeline(a),L.setBindGroup(0,l);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let _ of E){let O=function(B,j){L.drawIndexed(_.mesh.indices.length,j,0,0,B),P.calls++,P.submitted+=j,P.triangles+=j*_.mesh.indices.length/3};if(!_.count||!_.mesh.indices.length)continue;P.possible+=_.count,u.has(_)||u.set(_,y(_));let z=u.get(_);if((!_.pages||_.pages!==z.pages)&&(i.queue.writeBuffer(z.records,0,_.data,0,_.count*12),z.pages=_.pages,P.uploadedBytes+=_.count*48),L.setVertexBuffer(0,z.points),L.setVertexBuffer(1,z.records),L.setIndexBuffer(z.ids,"uint32"),M&&_.pages){let B=0,j=0;for(let H of _.pages)wr(H,g,U,1)?(j||(B=H.start),j+=H.count):j&&(O(B,j),j=0);j&&O(B,j)}else O(0,_.count)}return L.end(),i.queue.submit([k.finish()]),P}return x.lost=i.lost,x.dispose=()=>{if(!d){d=!0;for(let g of u.values())g.destroy();u.clear(),f.destroy(),h?.destroy(),n.unconfigure(),i.destroy()}},x}function ui({eye:e,yaw:t=0,pitch:r=0,fov:n=1,time:i=0,exposure:o=1,near:s=.08,far:a=450,cull:c=!0,count:f},l,u,h){let d=f??h;if(!Number.isInteger(d)||d<1||d>h||!(l>0&&u>0&&s>0&&a>s&&o>0&&n>0&&n<Math.PI)||e?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=It(t,r),m=Math.tan(n/2),y=Float32Array.of(...e,i,...p.slice(0,3),m*l/u,...p.slice(3,6),m,...p.slice(6),u,s,a,o,d,c?1:0,0,0,0);if(!y.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return y}var _c=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,kc=_c+`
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
}`,Lc=`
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
}`,Pc=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function zc(e,t,r,n){let i=await r.requestDevice(),o=!1,s=null,a,c=!1,f=null;i.lost.then(l=>{o||n?.(l.message)});try{let d=function(U,N){return i.createBuffer({size:U,usage:N})},v=function(U){return i.createShaderModule({code:U})},M=function(U,N){return i.createBindGroup({layout:U.getBindGroupLayout(0),entries:N.map((k,L)=>({binding:L,resource:k}))})},l=navigator.gpu.getPreferredCanvasFormat(),u=t.length/16,h=GPUBufferUsage;i.pushErrorScope("validation");let p=d(t.byteLength,h.STORAGE|h.COPY_DST),m=d(u*32,h.STORAGE),y=d(16,h.INDIRECT|h.STORAGE|h.COPY_DST|h.COPY_SRC),x=d(96,h.UNIFORM|h.COPY_DST),g=d(16,h.COPY_DST|h.MAP_READ);i.queue.writeBuffer(p,0,t),i.queue.writeBuffer(y,0,Uint32Array.of(4,0,0,0));let w={srcFactor:"one",dstFactor:"one",operation:"add"},[b,E,T]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:v(kc),entryPoint:"simulate"}}),...[[Lc,"sprite","shade",{format:"rgba16float",blend:{color:w,alpha:w}}],[Pc,"screen","film",{format:l}]].map(([U,N,k,L])=>{let P=v(U);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:N},fragment:{module:P,entryPoint:k,targets:[L]},primitive:{topology:"triangle-strip"}})})]),R=M(b,[x,p,m,y].map(U=>({buffer:U}))),A=M(E,[{buffer:m}]),S=await i.popErrorScope();if(S)throw Error(S.message);let F=e.getContext("webgpu");if(!F)throw Error("Cannot initialize WebGPU canvas");return F.configure({device:i,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(U,N)=>{(!s||s.width!==e.width||s.height!==e.height)&&(s?.destroy(),s=i.createTexture({size:[e.width,e.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=M(T,[s.createView()])),i.queue.writeBuffer(x,0,U);let k=i.createCommandEncoder();k.clearBuffer(y,4,4);let L=k.beginComputePass();L.setPipeline(b),L.setBindGroup(0,R),L.dispatchWorkgroups(Math.ceil(U[19]/128)),L.end();function P(z,O,B,j){let H=k.beginRenderPass({colorAttachments:[{view:z,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});H.setPipeline(O),H.setBindGroup(0,B),j?H.drawIndirect(y,0):H.draw(3),H.end()}P(s.createView(),E,A,!0),P(F.getCurrentTexture().createView(),T,a,!1);let _=N&&!c;if(_&&k.copyBufferToBuffer(y,0,g,0,16),i.queue.submit([k.finish()]),_)return c=!0,g.mapAsync(GPUMapMode.READ).then(()=>(f=new Uint32Array(g.getMappedRange())[1],g.unmap(),f)).finally(()=>{c=!1})},visible:()=>f,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){o=!0,F.unconfigure(),s?.destroy(),i.destroy()}}}catch(l){throw o=!0,i.destroy(),l}}function Bc(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 unavailable");let n=!!r.getExtension("EXT_color_buffer_float"),i=[];function o(m,y){let x=r.createProgram();for(let[g,v]of[[r.VERTEX_SHADER,m],[r.FRAGMENT_SHADER,y]]){let w=r.createShader(g);if(r.shaderSource(w,`#version 300 es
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
 }`),c=r.createVertexArray(),f=r.createBuffer(),l=r.createFramebuffer(),u=r.createTexture(),h=r.getUniformLocation(s,"f[0]");r.bindVertexArray(c),r.bindBuffer(r.ARRAY_BUFFER,f),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);for(let m=0;m<4;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,4,r.FLOAT,!1,64,16*m),r.vertexAttribDivisor(m,0);r.bindVertexArray(null);let d,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>r.finish(),draw(m){if(r.bindFramebuffer(r.FRAMEBUFFER,l),(d!==e.width||p!==e.height)&&(d=e.width,p=e.height,r.bindTexture(r.TEXTURE_2D,u),r.texImage2D(r.TEXTURE_2D,0,n?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,n?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,u,0),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");r.bindTexture(r.TEXTURE_2D,null),r.viewport(0,0,d,p),r.clearColor(0,0,0,1),r.clear(r.COLOR_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),r.useProgram(s),r.bindVertexArray(c),r.uniform4fv(h,m),r.drawArrays(r.POINTS,0,m[19]),r.disable(r.BLEND),r.bindVertexArray(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindTexture(r.TEXTURE_2D,u),r.useProgram(a),r.drawArrays(r.TRIANGLES,0,3)},dispose(){for(let m of i)r.deleteProgram(m);r.deleteBuffer(f),r.deleteVertexArray(c),r.deleteFramebuffer(l),r.deleteTexture(u)}}}async function Do(e,t,{backend:r="auto",onLost:n}={}){if(!(t instanceof Float32Array)||t.length<16||t.length%16||t.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(r))throw RangeError("Unknown backend");let i,o=null,s=!1;if(r!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await zc(e,t,a,n)}catch(a){if(r==="webgpu")throw a;o=a.message}return i??=Bc(e,t),{backend:i.backend,fallbackReason:o,visible:i.visible,idle:i.idle,draw(a,c=!1){if(s)throw Error("Renderer disposed");let f=ui(a,e.width,e.height,t.length/16);return i.draw(f,c)},dispose(){s||(s=!0,i.dispose())}}}var ct=e=>{throw new Error("GLB: "+e)};function wt(e){return(!Number.isSafeInteger(e)||e<0)&&ct("invalid integer"),e}function hi(e,{mesh:t=0,primitive:r=0,material:n=5}={}){(!(e instanceof ArrayBuffer)||e.byteLength<28||e.byteLength>128*1024**2)&&ct("invalid file size");let i=new DataView(e),o=y=>i.getUint32(y,!0);(o(0)!==1179937895||o(4)!==2||o(8)!==i.byteLength)&&ct("expected glTF 2.0");let s=o(12),a=28+s;(o(16)!==1313821514||s%4||a>e.byteLength||s>8*1024**2)&&ct("JSON chunk"),(o(a-4)!==5130562||a+o(a-8)!==e.byteLength)&&ct("binary chunk");let c=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,s)));(c.asset?.version!=="2.0"||c.extensionsRequired?.length||c.buffers?.length!==1||c.buffers[0].uri!==void 0)&&ct("expected embedded uncompressed data");let f=wt(c.buffers[0].byteLength);f>o(a-8)&&ct("truncated buffer");let l=c.meshes?.[wt(t)]?.primitives?.[wt(r)];(!l||(l.mode??4)!==4)&&ct("expected a triangle primitive");function u(y,x,g){let v=c.accessors?.[wt(y)];(!v||v.type!==x||v.normalized||v.sparse||!wt(v.count)||v.count>g)&&ct("unsupported accessor");let w=c.bufferViews?.[wt(v.bufferView)];(!w||w.buffer!==0)&&ct("invalid buffer view");let b=wt(w.byteOffset??0),E=wt(v.byteOffset??0),T=wt(w.byteLength),M=x==="VEC3"?v.componentType===5126?12:0:{5121:1,5123:2,5125:4}[v.componentType]||0,R=wt(w.byteStride??M);return(!M||R<M||R>252||b+T>f||E+R*(v.count-1)+M>T)&&ct("accessor out of bounds"),{at:a+b+E,stride:R,width:M,count:v.count}}let h=u(l.attributes?.POSITION,"VEC3",1e6),d=l.indices===void 0?null:u(l.indices,"SCALAR",3e6),p=d?.count??h.count;p%3&&ct("incomplete triangle");let m=new br;for(let y=0;y<h.count;y++){let x=h.at+y*h.stride,g=i.getFloat32(x,!0),v=i.getFloat32(x+4,!0),w=i.getFloat32(x+8,!0);Number.isFinite(g+v+w)||ct("non-finite position"),m.point(g,v,w,n)}for(let y=0;y<p;y++){let x=d?d.at+y*d.stride:0,g=d?d.width===1?i.getUint8(x):d.width===2?i.getUint16(x,!0):o(x):y;g>=h.count&&ct("invalid index"),m.i.push(g)}return m.finish()}async function*Co(e,{signal:t,onProgress:r,limit:n=64*1024**2,fetcher:i=fetch,...o}={}){if(!Array.isArray(e)||!e.length||!wt(n)||n>128*1024**2)throw RangeError("Invalid streaming settings");let s=0;for(let[a,c]of e.entries()){t?.throwIfAborted();let f=await i(c,{signal:t});if(!f.ok||!f.body)throw Error("Asset request failed ("+f.status+")");let l=f.body.getReader(),u=[],h=0,d=!1;try{for(;;){t?.throwIfAborted();let{done:y,value:x}=await l.read();if(y){d=!0;break}if(s+=x.byteLength,h+=x.byteLength,s>n)throw RangeError("Asset budget exceeded");u.push(x),r?.({level:a,loaded:s,size:h})}}finally{d||await l.cancel().catch(()=>{}),l.releaseLock()}t?.throwIfAborted();let p=new Uint8Array(h),m=0;for(let y of u)p.set(y,m),m+=y.length;yield{level:a,loaded:s,mesh:hi(p.buffer,o)}}}var di=(e,t)=>e&&e.length===t&&Array.from(e).every(Number.isFinite);function zr(e){for(let t=0;t<e.length;t++)if(!Number.isFinite(e[t]))throw RangeError("Pose exceeds numeric range");return e}function Go(e){if(!di(e,4))throw TypeError("Expected XYZW rotation");let t=Math.hypot(...e);if(!(t>0&&Number.isFinite(t)))throw RangeError("Invalid rotation");return Array.from(e,r=>r/t)}function Vo(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function jo(e,t,r,n=new Float32Array(e.length)){if(e.length!==t.length||e.length%7||n.length!==e.length||!Number.isFinite(r)||r<0||r>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<e.length;i+=7){for(let o=i;o<i+3;o++)n[o]=e[o]*(1-r)+t[o]*r;Vo(n,i+3,e,i+3,t,i+3,r)}return zr(n)}function Dc(e,t,r){let n=t[r+3],i=t[r+4],o=t[r+5],s=t[r+6],a=2/(n*n+i*i+o*o+s*s);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");e[0]=1-(i*i+o*o)*a,e[1]=(n*i+s*o)*a,e[2]=(n*o-s*i)*a,e[4]=(n*i-s*o)*a,e[5]=1-(n*n+o*o)*a,e[6]=(i*o+s*n)*a,e[8]=(n*o+s*i)*a,e[9]=(i*o-s*n)*a,e[10]=1-(n*n+i*i)*a,e[12]=t[r],e[13]=t[r+1],e[14]=t[r+2],e[15]=1}function Oo(e,t,r,n,i,o){for(let s=0;s<16;s+=4){let a=i[o+s],c=i[o+s+1],f=i[o+s+2],l=i[o+s+3];for(let u=0;u<4;u++)e[t+s+u]=r[n+u]*a+r[n+u+4]*c+r[n+u+8]*f+r[n+u+12]*l}}function Cc(e,t,r){for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+4*n+i]=t[r+4*i+n];for(let n=0;n<3;n++)e[r+12+n]=-(e[r+n]*t[r+12]+e[r+n+4]*t[r+13]+e[r+n+8]*t[r+14]);e[r+15]=1}var fn=class{constructor(t){if(!Array.isArray(t)||!t.length)throw TypeError("Empty skeleton");this.count=t.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),t.forEach(({parent:r=-1,translation:n=[0,0,0],rotation:i=[0,0,0,1]},o)=>{if(!Number.isInteger(r)||r<-1||r>=o)throw RangeError("Parents must precede children");if(!di(n,3))throw TypeError("Invalid translation");this.parents[o]=r,this.bindPose.set(n,7*o),this.bindPose.set(Go(i),7*o+3)}),this.update(zr(this.bindPose));for(let r=0;r<this.world.length;r+=16)Cc(this.inverseBind,this.world,r);this.update(this.bindPose)}update(t){if(t.length!==this.count*7)throw RangeError("Pose size");let{parents:r,world:n,local:i,palette:o,inverseBind:s}=this;for(let a=0;a<r.length;a++){Dc(i,t,7*a);let c=16*a;r[a]===-1?n.set(i,c):Oo(n,c,n,r[a]*16,i,0),Oo(o,c,n,c,s,c)}return zr(o)}},ln=class{constructor(t,r,{loop:n=!0}={}){this.loop=n,this.bind=t.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=r.map(({joint:o,times:s,translations:a,rotations:c})=>{if(!Number.isInteger(o)||o<0||o>=t.count||i.has(o))throw RangeError("Invalid or duplicate joint");if(i.add(o),!s?.length||!a&&!c)throw TypeError("Empty track");let f=s.length,l=a?new Float32Array(f*3):null,u=c?new Float32Array(f*4):null;if(l&&a.length!==f||u&&c.length!==f)throw RangeError("Key count");for(let h=0;h<f;h++){if(!Number.isFinite(s[h])||s[h]<0||h&&s[h]<=s[h-1])throw RangeError("Key times must increase");if(l){if(!di(a[h],3))throw TypeError("Invalid translation");l.set(a[h],h*3)}u&&u.set(Go(c[h]),h*4)}return l&&zr(l),this.duration=Math.max(this.duration,s[f-1]),{offset:7*o,times:Float64Array.from(s),p:l,q:u}})}sample(t,r=new Float32Array(this.bind.length)){if(!Number.isFinite(t)||r.length!==this.bind.length)throw RangeError("Sample arguments");let n=this.duration,i=this.loop&&n?(t%n+n)%n:t;r.set(this.bind);for(let{offset:o,times:s,p:a,q:c}of this.tracks){let f=0,l=s.length-1;for(;l-f>1;){let h=f+l>>1;i<s[h]?l=h:f=h}let u=f===l?0:Math.max(0,Math.min(1,(i-s[f])/(s[l]-s[f])));if(a)for(let h=0;h<3;h++)r[o+h]=(1-u)*a[3*f+h]+u*a[3*l+h];c&&Vo(r,o+3,c,4*f,c,4*l,u)}return r}};function Xo(e,t,r,n,i=new Float32Array(e.length)){if(e.length%3||i.length!==e.length||t.length!==e.length/3*4||t.length!==r.length||n.length%16)throw RangeError("Invalid skin buffers");for(let o=0,s=0;o<e.length;o+=3,s+=4){let a=e[o],c=e[o+1],f=e[o+2],l=0,u=0,h=0,d=0;for(let p=s;p<s+4;p++){let m=r[p],y=t[p];if(!Number.isFinite(m)||m<0||!Number.isInteger(y)||y<0||y>=n.length/16)throw RangeError("Invalid joint or weight");let x=y*16;l+=m,u+=m*(a*n[x]+c*n[x+4]+f*n[x+8]+n[x+12]),h+=m*(a*n[x+1]+c*n[x+5]+f*n[x+9]+n[x+13]),d+=m*(a*n[x+2]+c*n[x+6]+f*n[x+10]+n[x+14])}if(!(l>0))throw RangeError("Missing influences");i[o]=u/l,i[o+1]=h/l,i[o+2]=d/l}return zr(i)}var Oc=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,qo=`#version 300 es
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
`,Gc=`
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
`,Vc=`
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
}`,jc=qo+`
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
}`;function Xc({eye:e,target:t,sun:r,fov:n=1,depth:i=4,radius:o=.035,exposure:s=1,sunColor:a=[2.8,2.2,1.65]}){if(![e,t,r,a].every(f=>f?.length===3&&[...f].every(Number.isFinite))||!(n>0&&n<3.14)||!Number.isInteger(i)||i<1||i>6||!(s>0&&Number.isFinite(s))||!(o>=0&&o<=1))throw RangeError("Invalid path tracing parameters");let c=Math.hypot(...r);if(c<1e-8||Math.hypot(t[0]-e[0],t[2]-e[2])<1e-8)throw RangeError("Degenerate direction");return{eye:e,target:t,sun:Array.from(r,f=>f/c),sunColor:a,fov:n,depth:i,radius:o,exposure:s}}function Wo(e,t){let r=e.getContext("webgl2",{alpha:!1,antialias:!1});if(!r)throw Error("WebGL 2 required");let n=!r.getExtension("EXT_color_buffer_float"),i=[];function o(b){let E=r.createProgram();i.push(()=>r.deleteProgram(E));for(let[M,R]of[[r.VERTEX_SHADER,Oc],[r.FRAGMENT_SHADER,b]]){let A=r.createShader(M);if(r.shaderSource(A,R),r.compileShader(A),!r.getShaderParameter(A,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(A));r.attachShader(E,A),r.deleteShader(A)}if(r.linkProgram(E),!r.getProgramParameter(E,r.LINK_STATUS))throw Error(r.getProgramInfoLog(E));let T={};for(let M of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])T[M]=r.getUniformLocation(E,M);return{p:E,...T}}let s=o(qo+Gc+t+Vc),a=o(jc);function c(){let b=r.createTexture();return i.push(()=>r.deleteTexture(b)),b}let f=c();r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_3D,f);let l=831,u=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));r.texImage3D(r.TEXTURE_3D,0,r.R8,64,64,64,0,r.RED,r.UNSIGNED_BYTE,u),r.texParameteri(r.TEXTURE_3D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.activeTexture(r.TEXTURE0);let h=Array.from({length:2},()=>{let b=r.createFramebuffer();return i.push(()=>r.deleteFramebuffer(b)),{fb:b,image:c(),guide:c()}}),d=0,p=0,m=0,y="",x=!1;function g(){if(d=e.width,p=e.height,!d||!p)throw RangeError("Empty render target");for(let{fb:b,image:E,guide:T}of h){r.bindFramebuffer(r.FRAMEBUFFER,b);for(let[M,R]of[E,T].entries()){let A=!n&&M===0;r.bindTexture(r.TEXTURE_2D,R),r.texImage2D(r.TEXTURE_2D,0,A?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,A?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+M,r.TEXTURE_2D,R,0)}if(r.drawBuffers([r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}r.viewport(0,0,d,p),m=0}function v(b,E,T){r.bindFramebuffer(r.FRAMEBUFFER,E),r.useProgram(b.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,T),r.uniform1i(b.accum,0),r.uniform1i(b.encoded,n),r.uniform1f(b.samples,m),r.uniform2f(b.size,d,p)}function w(b,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let T=Xc(b);(d!==e.width||p!==e.height)&&g();let{eye:M,target:R,sun:A,sunColor:S,depth:F,radius:I,fov:U,exposure:N}=T,k=[...M,...R,...A,...S,F,I,U].join(",");y!==k&&(y=k,m=0);let L=Math.min(512,m+Math.max(E,m?0:1));for(;m<L;)v(s,h[(m+1)%2].fb,h[m%2].image),r.uniform3fv(s.eye,M),r.uniform3fv(s.target,R),r.uniform3fv(s.sun,A),r.uniform3fv(s.sunColor,S),r.uniform1f(s.tanFov,Math.tan(U*.5)),r.uniform1f(s.radius,I),r.uniform1i(s.depth,F),r.uniform1ui(s.frame,m),r.uniform1i(s.noiseVolume,2),r.drawArrays(r.TRIANGLES,0,3),m++;let P=h[m%2];return v(a,null,P.image),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,P.guide),r.uniform1i(a.normals,1),r.uniform1f(a.exposure,N),r.drawArrays(r.TRIANGLES,0,3),r.activeTexture(r.TEXTURE0),{samples:m,format:n?"RGBA8":"RGBA16F"}}return w.dispose=()=>{if(!x)for(let b of i)b();x=!0},w}function un({eye:e,size:t,altitude:r=0,maxLevel:n=8,budget:i=121,detail:o=1.2,origin:s=[-t/2,-t/2]}){if(!e||e.length!==2||s.length!==2||![...e,...s,t,o,r].every(Number.isFinite)||t<=0||o<=0||!Number.isInteger(n)||n<0||n>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(h,d,p){let m=t/2**h,y=s[0]+d*m,x=s[1]+p*m,g=Math.hypot(r,Math.max(0,Math.abs(e[0]-y-m/2)-m/2),Math.max(0,Math.abs(e[1]-x-m/2)-m/2)),v=m/(.05*t/2**n+g+m*.01);return{key:h+"/"+d+"/"+p,level:h,x:d,z:p,left:y,top:x,span:m,error:v,children:null}}let c=a(0,0,0),f=[c],l=[];function u(h){if(h.level>=n||h.error*o<=1)return;let d=l.length;for(;d>0;){let p=d-1>>1;if(l[p].error>=h.error)break;l[d]=l[p],d=p}l[d]=h}for(u(c);l.length&&f.length+4<=i;){let h=l[0],d=l.pop();if(l.length){let p=0;for(;p*2+1<l.length;){let m=p*2+1;if(m+1<l.length&&l[m+1].error>l[m].error&&m++,l[m].error<=d.error)break;l[p]=l[m],p=m}l[p]=d}h.children=[];for(let p=0;p<2;p++)for(let m=0;m<2;m++){let y=a(h.level+1,h.x*2+m,h.z*2+p);f.push(y),h.children.push(y),u(y)}}return{root:c,pages:f}}var Er=class{constructor({load:t,release:r=()=>{},capacity:n=144,concurrency:i=3,onError:o=()=>{}}){if(typeof t!="function"||![n,i].every(s=>Number.isSafeInteger(s)&&s>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:t,release:r,capacity:n,concurrency:i,onError:o}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:t,root:r}){if(this.disposed)throw Error("Disposed tile stream");if(t.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=r,this.wanted=new Map(t.map(n=>[n.key,n]));for(let n of this.failed)this.wanted.has(n)||this.failed.delete(n);for(let n of this.wanted.keys())if(this.cache.has(n)){let i=this.cache.get(n);this.cache.delete(n),this.cache.set(n,i)}this.queue=t.filter(n=>!this.cache.has(n.key)&&!this.jobs.has(n.key)&&!this.failed.has(n.key)).sort((n,i)=>i.level-n.level||n.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let t=this.queue.pop(),r=t.key,n=new AbortController;this.jobs.set(r,n),Promise.resolve().then(()=>this.load(t,n.signal)).then(i=>{if(!this.wanted.has(r)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[o,s]of this.cache)if(!this.wanted.has(o)){this.cache.delete(o),this.release(s),this.evicted++;break}}this.cache.set(r,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(r)&&(this.failed.add(r),this.onError(i,t))}).finally(()=>{this.jobs.delete(r),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let t=[],r=n=>{n.children&&n.children.every(i=>this.cache.has(i.key))?n.children.forEach(r):this.cache.has(n.key)&&t.push({page:n,data:this.cache.get(n.key)})};return!this.disposed&&this.root&&r(this.root),t}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let t of this.jobs.values())t.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let t of this.cache.values())this.release(t);this.cache.clear(),this.root=null}}};function qc(e){let t=new Float32Array(e.length*8);return e.forEach(({x:r,y:n,w:i,h:o,color:s=[1,1,1,1]},a)=>{if(!(i>0&&o>0)||s.length!==4||![r,n,i,o,...s].every(Number.isFinite))throw RangeError("Invalid sprite");t.set([r,n,i,o,...s],8*a)}),t}function Wc(e,t,r,n,i,o){let s=0;for(let a=0;a<e.length;a+=8){if(Math.abs(e[a]-r)>i+e[a+2]*.5||Math.abs(e[a+1]-n)>o+e[a+3]*.5)continue;let c=a/2;t[s++]=c,t[s++]=c+1,t[s++]=c+2,t[s++]=c+2,t[s++]=c+1,t[s++]=c+3}return s/6}function Ho(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 required");let n=qc(t),i=r.createProgram();function o(m,y){let x=r.createShader(m);if(r.shaderSource(x,`#version 300 es
`+y),r.compileShader(x),!r.getShaderParameter(x,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(x));r.attachShader(i,x),r.deleteShader(x)}if(o(r.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),o(r.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))throw Error(r.getProgramInfoLog(i));let s=r.getUniformLocation(i,"view"),a=r.createVertexArray();r.bindVertexArray(a);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c);let f=new Float32Array(t.length*4*6),l=t.length<16384?Uint16Array:Uint32Array,u=new l(t.length*6);for(let m=0;m<t.length;m++)for(let y=0;y<4;y++){let x=m*24+y*6;f[x]=n[m*8]+((y&1)-.5)*n[m*8+2],f[x+1]=n[m*8+1]+((y>>1)-.5)*n[m*8+3],f.set(n.subarray(m*8+4,m*8+8),x+2)}r.bufferData(r.ARRAY_BUFFER,f,r.STATIC_DRAW);for(let m=0;m<2;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,m?4:2,r.FLOAT,!1,24,m*8);let h=r.createBuffer();r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,h),r.bufferData(r.ELEMENT_ARRAY_BUFFER,u.byteLength,r.DYNAMIC_DRAW);let d=t.some(m=>m.color&&m.color[3]<1),p=!1;return{draw(m,y,x,g,v=!0){d?(r.enable(r.BLEND),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA)):r.disable(r.BLEND),r.clearColor(0,0,0,1),r.viewport(0,0,e.width,e.height),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(i),r.bindVertexArray(a),r.uniform4f(s,m,y,1/x,1/g);let w=t.length;return(v||!p)&&(w=Wc(n,u,m,y,v?x:1/0,v?g:1/0),w&&r.bufferSubData(r.ELEMENT_ARRAY_BUFFER,0,u,0,w*6),p=w===t.length),w&&r.drawElements(r.TRIANGLES,w*6,l===Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT,0),w},destroy(){r.deleteBuffer(h),r.deleteBuffer(c),r.deleteVertexArray(a),r.deleteProgram(i)}}}var hn=`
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
}`;function Yo(e=1152){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive triangle capacity");let t=new Float32Array(33*e),r=0;function n(s,a,c){if(!a||a.length<9)throw RangeError("Missing vertex data");let f=t;for(let u=0;u<9;u++)f[s+u]=a[u];f[s+9]=a[9]??0,f[s+10]=c;let l=f[s]+f[s+1]+f[s+2]+f[s+3]+f[s+4]+f[s+5]+f[s+6]+f[s+7]+f[s+8]+f[s+9];if(!Number.isFinite(l))throw RangeError("Invalid vertex")}function i(s,a,c,f){if(r+33>t.length){let l=new Float32Array(t.length*2);l.set(t),t=l}if(!Number.isSafeInteger(f)||f<0||f>65535)throw RangeError("Invalid surface ID");n(r,s,f),n(r+11,a,f),n(r+22,c,f),r+=33}function o({vertices:s,indices:a},c,f=[.5,.5,.5]){if(s.length%4||a.length%3||f.length!==3)throw RangeError("Invalid mesh layout");let l=r;try{for(let u=0;u<a.length;u+=3){let h=4*a[u],d=4*a[u+1],p=4*a[u+2],m=s[d]-s[h],y=s[d+1]-s[h+1],x=s[d+2]-s[h+2],g=s[p]-s[h],v=s[p+1]-s[h+1],w=s[p+2]-s[h+2],b=y*w-x*v,E=x*g-m*w,T=m*v-y*g,M=Math.hypot(b,E,T);if(M===0)continue;let R=A=>[s[A],s[A+1],s[A+2],b/M,E/M,T/M,...f];i(R(h),R(d),R(p),c)}}catch(u){throw r=l,u}}return{tri:i,mesh:o,finish:()=>t.subarray(0,r)}}function $o(e,t=40){if(e.length%33||!Number.isFinite(t)||t<=0)throw RangeError("Invalid page boundaries");let r=new Map;for(let s=0;s<e.length;s+=33){let a=e[s+2],c=e[s+13],f=e[s+24],l=Math.min(a,c,f),u=Math.max(a,c,f),h=Math.floor(l/t);if(!Number.isFinite(l+u))throw RangeError("Invalid depth");r.has(h)||r.set(h,{lo:l,hi:u,indices:[]});let d=r.get(h);d.hi=Math.max(d.hi,u),d.lo=Math.min(d.lo,l),d.indices.push(s)}let n=new Float32Array(e.length),i=[],o=0;for(let{lo:s,hi:a,indices:c}of[...r.values()].sort((f,l)=>l.hi-f.hi)){i.push({lo:s,hi:a,first:o/11,count:c.length*3});for(let f of c)n.set(e.subarray(f,f+33),o),o+=33}return{data:n,pages:i}}function Hc(e){let t=new Float32Array(65536),r=318753;for(let s=0;s<t.length;s++)r=Math.imul(r,1664525)+1013904223>>>0,t[s]=r/4294967296;let n=(s,a,c)=>{let f=s*c,l=a*c,u=Math.floor(f),h=Math.floor(l),d=f-u,p=l-h,m=c-1,y=u&m,x=u+1&m,g=(h&m)<<8,v=(h+1&m)<<8,w=d*d*(3-2*d),b=p*p*(3-2*p);return(1-b)*(t[y+g]+w*(t[x+g]-t[y+g]))+b*(t[y+v]+w*(t[x+v]-t[y+v]))},i=new Uint8ClampedArray(e*e*4),o=new Float32Array(e*e);for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=c/e,l=s/e,u=n(f,l,8),h=n(f+.322,l+.139,16),d=n(f,l,128),p=f+.048*u+.012*h+.0019*d,m=l+.047*h+.009*u,y=n(p,m,8),x=n(p,m,32),g=n(p,m,64),v=n(f,l,256),w=Math.max(0,1-17*Math.abs(y+.21*x+.04*g-.61)),b=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*y+.24*x+.12*g+.07*v,T=w*.42+b*.12;o[a]=E-T*.49+.065*d+.031*v,i[4*a+2]=255*(.58+1.04*(E-.5)-T+.2*(d-.5)),i[4*a+3]=255*(.45*u+.25*h+.16*d+.14*v)}for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=e-1;i[a*4]=128+676*(o[s*e+(c+1&f)]-o[s*e+(c-1&f)]),i[a*4+1]=128+676*(o[(s+1&f)*e+c]-o[(s-1&f)*e+c])}return new Uint8Array(i.buffer)}function Ko(e){let t=e.getParameter(e.TEXTURE_BINDING_2D),r=e.createTexture();if(!r)throw Error("Cannot allocate biome texture");try{return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,512,512,0,e.RGBA,e.UNSIGNED_BYTE,Hc(512)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.generateMipmap(e.TEXTURE_2D),r}catch(n){throw e.deleteTexture(r),n}finally{e.bindTexture(e.TEXTURE_2D,t)}}var Zo=`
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
`;var pi={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},dn=class{constructor(t="balanced"){this.select(t)}select(t){if(!Object.hasOwn(pi,t))throw RangeError("Unknown graphics mode");this.mode=t,this.pixels=pi[t].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(t,r=1/0){if(!Number.isFinite(t)||t<=0)return!1;let n=pi[this.mode];if(this.frames++,this.seconds+=t,this.peak=Math.max(this.peak,t),t*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<n.hz&&(this.target=Math.min(n.hz,Math.round(i))),this.target>60&&i<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,i),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let o=Math.min(n.max,Math.max(1,r)),s=Math.min(n.min,o);return this.pixels=Math.min(this.pixels,o),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(s,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(o,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function mn(e,t=0){return e[t]*(e[t+5]*e[t+10]-e[t+9]*e[t+6])-e[t+4]*(e[t+1]*e[t+10]-e[t+9]*e[t+2])+e[t+8]*(e[t+1]*e[t+6]-e[t+5]*e[t+2])}function gi(e){if(!(e instanceof Float32Array)||!e.length||e.length%16||!e.every(Number.isFinite))throw TypeError("Skin inverseBindMatrices requires finite float32 MAT4s");for(let t=0;t<e.length;t+=16)if(e[t+3]||e[t+7]||e[t+11]||e[t+15]!==1||!mn(e,t))throw TypeError("Skin inverse bind matrix must be affine and invertible")}function Yc(e,t){let r=mn(e);for(let n=0;n<3;n++){let i=(n+1)%3*4,o=(n+2)%3*4;t[n]=(e[i+1]*e[o+2]-e[i+2]*e[o+1])/r,t[n+4]=(e[i+2]*e[o]-e[i]*e[o+2])/r,t[n+8]=(e[i]*e[o+1]-e[i+1]*e[o])/r,t[n+12]=-(t[n]*e[12]+t[n+4]*e[13]+t[n+8]*e[14])}}function mi(e,t,r,n,i){for(let o=0;o<16;o+=4){let s=t[r+o],a=t[r+o+1],c=t[r+o+2];for(let f=0;f<3;f++)n[i+o+f]=e[f]*s+e[f+4]*a+e[f+8]*c+(o===12?e[f+12]:0)}}function $c(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=(e[5]*e[10]-e[6]*e[9])*i+(e[9]*e[2]-e[10]*e[1])*o+(e[1]*e[6]-e[2]*e[5])*s,c=(e[6]*e[8]-e[4]*e[10])*i+(e[10]*e[0]-e[8]*e[2])*o+(e[2]*e[4]-e[0]*e[6])*s,f=(e[4]*e[9]-e[5]*e[8])*i+(e[8]*e[1]-e[9]*e[0])*o+(e[0]*e[5]-e[1]*e[4])*s,l=Math.hypot(a,c,f);if(l===0?(a=i,c=o,f=s,l=Math.hypot(i,o,s)||1):mn(e)<0&&(l=-l),!Number.isFinite(l))throw RangeError("Skin normal overflow");r[n]=a/l,r[n+1]=c/l,r[n+2]=f/l}function Kc(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=e[0]*i+e[4]*o+e[8]*s,c=e[1]*i+e[5]*o+e[9]*s,f=e[2]*i+e[6]*o+e[10]*s,l=Math.hypot(a,c,f);if(!Number.isFinite(l))throw RangeError("Skin tangent overflow");r[n]=l?a/l:i,r[n+1]=l?c/l:o,r[n+2]=l?f/l:s,r[n+3]=mn(e)<0?-t[n+3]:t[n+3]}function Zc(e,t,r,n){let i=new Float64Array(6*n);for(let o=0;o<i.length;o+=6)i.fill(1/0,o,o+3),i.fill(-1/0,o+3,o+6);for(let o=0;o<r.length;o++){if(!r[o])continue;let s=(o>>>2)*3,a=t[o]*6;for(let c=0;c<3;c++)i[a+c]=Math.min(i[a+c],e[s+c]),i[a+3+c]=Math.max(i[a+3+c],e[s+c])}return i}function Jc({boxes:e,palette:t,gpuBounds:r,used:n}){for(let i=0;i<3;i++){let o=1/0,s=-1/0;for(let a=0;a<n.length;a++){if(!n[a])continue;let c=a*16+i,f=t[c+12],l=f,u=Math.abs(f);for(let d=0;d<3;d++){let p=t[c+d*4],m=a*6+d,y=p*e[m],x=p*e[m+3];f+=Math.min(y,x),l+=Math.max(y,x),u+=Math.max(Math.abs(y),Math.abs(x))}let h=Math.max(1,u)*2**-18;if(!Number.isFinite(Math.fround(u+h)))return!1;o=Math.min(o,f-h),s=Math.max(s,l+h)}r[i]=(o+s)*.5,r[3+i]=Math.max(r[i]-o,s-r[i])}return!0}var pn=class{gpuRevision=0;cpuRevision=0;gpuReady=!1;gpuBounds=new Float32Array(6);inverse=new Float64Array(16);temp=new Float64Array(16);constructor(t,{joints:r,jointIndices:n,weights:i,inverseBindMatrices:o},s){this.source=t,this.vertices=t.positions.length/3;let a=this.vertices*4;if(!(n instanceof Uint8Array||n instanceof Uint16Array)||n.length!==a)throw TypeError("Skin jointIndices requires four unsigned bytes or shorts per vertex");if(!(i instanceof Float32Array)||i.length!==a)throw TypeError("Skin weights requires four float32 components per vertex");this.joints=[];for(let f=0;f<r.length;f++)this.joints.push(s(r[f]));if(new Set(this.joints).size!==r.length)throw TypeError("Duplicate skin joint");let c=r.length*16;if(o!==void 0){if(o?.length!==c)throw TypeError("Expected one inverse bind matrix per joint");gi(o),this.binds=new Float32Array(o)}this.indices=n instanceof Uint8Array?new Uint8Array(n):new Uint16Array(n),this.weights=new Float64Array(a),this.used=new Uint8Array(r.length);for(let f=0;f<a;f+=4){let l=0;for(let u=f;u<f+4;u++){let h=this.indices[u],d=i[u];if(h>=r.length)throw RangeError("Skin joint index out of range");if(!(d>=0&&d<=1))throw TypeError("Skin weights must be in [0,1]");d&&(this.used[h]=1),l+=d}if(!l)throw TypeError("Skin weights must have a positive sum per vertex");for(let u=f;u<f+4;u++)this.weights[u]=i[u]/l}this.palette=new Float64Array(c),this.next=new Float64Array(c),this.gpuPalette=new Float32Array(c),r.length<=4096&&(this.boxes=Zc(t.positions,this.indices,this.weights,r.length));for(let f=15;f<c;f+=16)this.next[f]=this.palette[f]=1;this.mesh={positions:new Float32Array(t.positions.length),indices:t.indices,revision:0},t.uvs&&(this.mesh.uvs=t.uvs),t.normals&&(this.mesh.normals=new Float32Array(t.normals.length)),t.tangents&&(this.mesh.tangents=new Float32Array(t.tangents.length))}update(t){let{inverse:r,temp:n,binds:i,next:o,palette:s,joints:a}=this;Yc(t,r);let c=!this.gpuRevision;for(let f=0;f<a.length;f++){if(!this.used[f])continue;let l=f*16;if(i?(mi(r,a[f].matrix,0,n,0),mi(n,i,l,o,l)):mi(r,a[f].matrix,0,o,l),!c){for(let u=l;u<l+16;u++)if(o[u]!==s[u]){c=!0;break}}}c&&(this.palette=o,this.next=s,this.gpuRevision++,this.gpuPalette.set(o),this.gpuReady=!!this.boxes&&this.gpuPalette.every(Number.isFinite)&&Jc(this))}deform(){let{mesh:t,source:r,temp:n,palette:i,weights:o,indices:s}=this;this.positions??=new Float32Array(r.positions.length),r.normals&&(this.normals??=new Float32Array(r.normals.length)),r.tangents&&(this.tangents??=new Float32Array(r.tangents.length));let{positions:a,normals:c,tangents:f}=this,l=r.positions,u=!t.revision;for(let h=0,d=0;h<l.length;h+=3,d+=4){n.fill(0);for(let p=d;p<d+4;p++){let m=o[p];if(!m)continue;let y=s[p]*16;for(let x=0;x<16;x++)n[x]+=m*i[y+x]}if(c&&$c(n,r.normals,c,h),f&&(Kc(n,r.tangents,f,d),!u))for(let p=d;p<d+4;p++)f[p]!==t.tangents[p]&&(u=!0);for(let p=0;p<3;p++){let m=Math.fround(n[p]*l[h]+n[p+4]*l[h+1]+n[p+8]*l[h+2]+n[p+12]);if(!Number.isFinite(m))throw RangeError("Skin position outside float32 range");a[h+p]=m,(m!==t.positions[h+p]||c&&c[h+p]!==t.normals[h+p])&&(u=!0)}}this.cpuRevision=this.gpuRevision,u&&(t.positions.set(a),c&&t.normals.set(c),f&&t.tangents.set(f),t.revision++)}};var Gt=Symbol("gpuPose"),yi=Object.freeze({color:Object.freeze([.8,.8,.8])}),Qc=["parent","position","rotation","scale","visible","mesh","material"],Lt=1,Tr=2,Br=4;function Le(e,t){if(!e)throw new TypeError(t)}function Kt(e,t){Le(e!==null&&typeof e=="object"&&!Array.isArray(e)&&!ArrayBuffer.isView(e),t+" must be an object")}function ht(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function ef(e){return e==="position"||e==="rotation"||e==="scale"}function xi(e,t){return(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t}function tf(e,t,r){Le((Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t,r+" must have "+t+" components");let n=Array.from(e);return Le(n.every(ht),r+" must contain finite float32 values"),n}function rf(e){Kt(e,"mesh");let{positions:t,indices:r,normals:n,tangents:i,uvs:o}=e;Le(t instanceof Float32Array&&t.length>=9&&t.length%3===0,"mesh.positions must contain float32 xyz vertices");let s=t.length/3;Le((r instanceof Uint16Array||r instanceof Uint32Array)&&r.length>0&&r.length%3===0,"mesh.indices must contain unsigned triangle indices");for(let a of r)Le(a<s,"mesh.indices out of range");for(let[a,c,f]of[["positions",t,3],["normals",n,3],["uvs",o,2],["tangents",i,4]])c!==void 0&&Le(c instanceof Float32Array&&c.length===f*s&&c.every(Number.isFinite),"mesh."+a+" has invalid size, type or values");if(i)for(let a=0;a<i.length;a+=4)Le(Math.abs(Math.hypot(i[a],i[a+1],i[a+2])-1)<=.001&&Math.abs(i[a+3])===1,"mesh.tangents requires unit XYZ and handedness +1 or -1")}function nf(e){Kt(e,"material");for(let t of["metallic","roughness","occlusionStrength","opacity","alphaCutoff"]){let r=e[t];Le(r===void 0||Number.isFinite(r)&&r>=0&&r<=1,t+" must be between 0 and 1")}for(let t of["color","emissive"]){if(e[t]===void 0)continue;let r=tf(e[t],3,t);Le(r.every(n=>n>=0&&(t==="emissive"||n<=1)),t+" outside supported range")}e.alphaMode!==void 0&&Le(["OPAQUE","MASK","BLEND"].includes(e.alphaMode),"Invalid alphaMode"),e.doubleSided!==void 0&&Le(typeof e.doubleSided=="boolean","doubleSided must be boolean"),e.normalScale!==void 0&&Le(ht(e.normalScale),"normalScale must be finite float32");for(let t of["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"]){let r=e[t];if(r===void 0)continue;Kt(r,t);let n=r.naturalWidth??r.videoWidth??r.width,i=r.naturalHeight??r.videoHeight??r.height;Le(Number.isSafeInteger(n)&&Number.isSafeInteger(i)&&n>0&&i>0,t+" needs decoded image dimensions")}}function Jo(e,t,r,n,i=!1){let o,s,a,c,f,l,u,h,d,p;if(t!==void 0&&(!xi(t,3)||!ht(o=t[0])||!ht(s=t[1])||!ht(a=t[2])))throw TypeError("Invalid position");if(r!==void 0){if(!xi(r,4)||!ht(c=r[0])||!ht(f=r[1])||!ht(l=r[2])||!ht(u=r[3]))throw TypeError("Invalid rotation");let m=i?Math.hypot(c,f,l,u):Math.sqrt(c*c+f*f+l*l+u*u);if(Math.abs(m-1)>.001)throw TypeError("rotation requires a unit XYZW quaternion");c/=m,f/=m,l/=m,u/=m}if(n!==void 0&&(!xi(n,3)||!ht(h=n[0])||!ht(d=n[1])||!ht(p=n[2])||!Math.fround(h)||!Math.fround(d)||!Math.fround(p)))throw TypeError("Invalid scale");t!==void 0&&(e[0]=o,e[1]=s,e[2]=a),r!==void 0&&(e[3]=c,e[4]=f,e[5]=l,e[6]=u),n!==void 0&&(e[7]=h,e[8]=d,e[9]=p)}function Qo(e,t){let r=e.local,n=r[3],i=r[4],o=r[5],s=r[6],a=r[7],c=r[8],f=r[9],l=e.exposed||!e.matrix?new Float32Array(16):e.matrix,u=(1-2*(i*i+o*o))*a,h=2*(n*i+o*s)*a,d=2*(n*o-i*s)*a,p=2*(n*i-o*s)*c,m=(1-2*(n*n+o*o))*c,y=2*(i*o+n*s)*c,x=2*(n*o+i*s)*f,g=2*(i*o-n*s)*f,v=(1-2*(n*n+i*i))*f;if(t)for(let b=0;b<3;b++){let E=t[b],T=t[b+4],M=t[b+8];l[b]=E*u+T*h+M*d,l[b+4]=E*p+T*m+M*y,l[b+8]=E*x+T*g+M*v,l[b+12]=E*r[0]+T*r[1]+M*r[2]+t[b+12]}else l[0]=u,l[1]=h,l[2]=d,l[4]=p,l[5]=m,l[6]=y,l[8]=x,l[9]=g,l[10]=v,l[12]=r[0],l[13]=r[1],l[14]=r[2];l[15]=1;let w=l[0]*(l[5]*l[10]-l[6]*l[9])-l[4]*(l[1]*l[10]-l[2]*l[9])+l[8]*(l[1]*l[6]-l[2]*l[5]);if(!w||!Number.isFinite(w)||!Number.isFinite(l[12])||!Number.isFinite(l[13])||!Number.isFinite(l[14]))throw RangeError("Invalid float32 world transform for "+e.id);return l}var nt=class{#e=new Map;#t=new Set;#r=new Set;#n=new Set;#o=0;#s=0;#a=[];#m=!1;#u=new WeakSet;#f=new WeakSet;#c=[];#h=0;#d=0;#l=0;get size(){return this.#e.size}get revision(){return this.#h}get stats(){return{visited:this.#d,recomputed:this.#l,renderable:this.#c.length}}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown scene node: "+String(t));return r}#p(t,r){let n,i,o;Kt(t,"node");let s={};for(let a of Object.keys(t)){Le(Qc.includes(a),"Unknown node field: "+a);let c=t[a];switch(a){case"parent":s.parent=c===null?null:this.#i(c);break;case"position":Le(c!==void 0,"Invalid position"),n=c;break;case"rotation":Le(c!==void 0,"Invalid rotation"),i=c;break;case"scale":Le(c!==void 0,"Invalid scale"),o=c;break;case"visible":Le(typeof c=="boolean","visible must be boolean"),s.visible=c;break;case"mesh":c!==null&&!this.#u.has(c)&&(rf(c),this.#u.add(c)),s.mesh=c;break;case"material":c!==null&&!this.#f.has(c)&&(nf(c),this.#f.add(c)),s.material=c===null?yi:c;break}}return(!r||n!==void 0||i!==void 0||o!==void 0)&&(s.local=r?r.slice():[0,0,0,0,0,0,1,1,1,1],Jo(s.local,n,i,o,!0)),s}add(t){Kt(t,"node");let{id:r,...n}=t;Le(typeof r=="string"&&r.trim().length>0,"Node id must be a nonempty string"),Le(!this.#e.has(r),"Duplicate node id: "+r);let i={parent:null,local:null,matrix:null,flags:Lt|Tr|Br,slot:-1,removed:!1,children:null,mesh:null,exposed:!1,dependents:null,shown:!1,index:-1,skin:null,id:r,visible:!0,material:yi};return Object.assign(i,this.#p(n)),this.#e.set(r,i),i.parent&&(i.parent.children??=new Set).add(i),this.#g(i),this.#h++,this}#g(t){t.flags&(Br|Tr)&&(this.#m=!0),t.slot===-1&&(t.slot=this.#a.length,this.#a.push(t))}bindTransform(t){let r=this.#i(t);return(n,i,o)=>{if(r.removed)throw RangeError("Removed scene node: "+t);this.#y(r,n,i,o)}}#y(t,r,n,i){Jo(t.local,r,n,i),!t.children&&t.slot===-1?(t.flags=Lt,t.slot=this.#a.length,this.#a.push(t)):this.#v(t,Lt),this.#h++}set(t,r){let n=this.#i(t);Kt(r,"node");let i=0;for(let a in r)if(Object.hasOwn(r,a)){if(!ef(a)||r[a]===void 0){i=0;break}i|=a==="position"?1:a==="rotation"?2:4}if(i)return this.#y(n,i&1?r.position:void 0,i&2?r.rotation:void 0,i&4?r.scale:void 0),this;let o=this.#p(r,n.local),s=0;if("parent"in o&&o.parent!==n.parent){for(let a=o.parent;a;a=a.parent)Le(a!==n,"Scene parent cycle");n.parent?.children.delete(n),o.parent&&(o.parent.children??=new Set).add(n),s|=Lt|Tr}return"mesh"in o&&n.mesh!==o.mesh&&this.#b(n),Object.assign(n,o),o.local&&(s|=Lt),"visible"in o&&(s|=Tr),("mesh"in o||"material"in o)&&(n.flags|=Br,this.#g(n)),this.#v(n,s),this.#h++,this}#v(t,r){if(!r||(t.flags&r)===r)return;if(!t.children?.size){t.flags|=r,this.#g(t);return}let n=[t];for(;n.length;){let i=n.pop();if((i.flags&r)!==r&&(i.flags|=r,this.#g(i),i.children))for(let o of i.children)n.push(o)}}#x(t){if(t.index===-1)return;let r=this.#c.pop();t.index<this.#c.length&&(this.#c[t.index]=r,this.#e.get(r.id).index=t.index),t.index=-1}attachSkin(t,r){let n=this.#i(t);Le(n.mesh,"Skin requires a mesh"),Kt(r,"skin"),Le(Array.isArray(r.joints)&&r.joints.length>0,"Skin requires joints");let i=this.#o-(n.skin?.vertices??0)+n.mesh.positions.length/3,o=this.#s-(n.skin?.joints.length??0)+r.joints.length;if(i>1e6||o>65536)throw RangeError("Scene skin vertex or joint limit exceeded");let s=new pn(n.mesh,r,a=>this.#i(a));this.#b(n),n.mesh.revision!==void 0&&(s.boxes=null,this.#r.add(n)),n.skin=s,this.#o=i,this.#s=o;for(let a of s.joints)(a.dependents??=new Set).add(n);return n.flags|=Br,this.#g(n),this.#h++,this}#b(t){if(t.skin){this.#o-=t.skin.vertices,this.#s-=t.skin.joints.length;for(let r of t.skin.joints)r.dependents.delete(t);this.#r.delete(t),this.#t.delete(t),this.#n.delete(t),t.skin=null,t.flags|=Br,this.#g(t)}}detachSkin(t){let r=this.#i(t);return r.skin&&(this.#b(r),this.#h++),this}remove(t){let r=this.#i(t);r.parent?.children.delete(r);let n=[r];for(;n.length;){let i=n.pop();if(i.children)for(let o of i.children)n.push(o);if(this.#b(i),i.dependents)for(let o of i.dependents)this.#b(o);if(this.#x(i),this.#e.delete(i.id),i.removed=!0,i.slot!==-1){let o=this.#a.pop();o!==i&&(o.slot=i.slot,this.#a[o.slot]=o),i.slot=-1}i.children=null,i.parent=null,i.mesh=null,i.material=yi}return this.#h++,this}has(t){return this.#e.has(t)}get(t){let r=this.#i(t);return{id:r.id,parent:r.parent?.id??null,position:r.local.slice(0,3),rotation:r.local.slice(3,7),scale:r.local.slice(7,10),visible:r.visible,mesh:r.mesh,material:r.material}}worldMatrix(t){let r=this.#i(t);return r.flags&Lt&&this[Gt](),r.matrix.slice()}update(){let t=this[Gt]();for(let r of this.#n)r.shown&&r.skin.deform(),this.#n.delete(r);return t}[Gt](){if(this.#d=this.#l=0,this.#r.size)for(let n of this.#r)n.shown&&n.mesh.revision!==n.skin.sourceRevision&&this.#t.add(n);if(!this.#a.length&&!this.#t.size)return this.#c;let t=[],r=this.#a;try{let n=!this.#m&&r.length>this.#e.size/2?this.#e.values():r;for(let i of n){let o=i;if(o.flags===Lt&&!o.parent?.flags&&!o.mesh&&!o.dependents){o.matrix=Qo(o,o.parent?.matrix),o.exposed=!1,o.flags=0,o.slot=-1,this.#d++,this.#l++;continue}if(o.flags){for(;o.parent?.flags;)t.push(o),o=o.parent;do{if(this.#d++,o.flags&Lt){if(o.matrix=Qo(o,o.parent?.matrix),o.exposed=!1,o.dependents)for(let s of o.dependents)this.#t.add(s);this.#l++}if(o.flags&Tr&&(o.shown=o.visible&&(!o.parent||o.parent.shown)),o.shown&&o.mesh?(o.exposed=!0,o.skin&&(o.flags&(Lt|Tr)||o.skin.gpuRevision===0)&&this.#t.add(o),o.index===-1&&(o.index=this.#c.length),this.#c[o.index]={id:o.id,matrix:o.matrix,mesh:o.skin?.mesh??o.mesh,material:o.material},o.skin&&o.mesh.revision===void 0&&Object.defineProperty(this.#c[o.index],"skin",{value:o.skin})):this.#x(o),o.flags=0,!t.length)break;o=t.pop()}while(o)}i.slot=-1}r.length=0,this.#m=!1;for(let i of this.#t){if(i.shown){let o=i.skin;o.update(i.matrix),(o.cpuRevision!==o.gpuRevision||o.sourceRevision!==o.source.revision)&&(o.gpuReady?this.#n.add(i):(o.deform(),o.sourceRevision=o.source.revision,this.#n.delete(i)))}this.#t.delete(i)}}catch(n){for(let i=0;i<r.length;i++)r[i].slot=i;throw n}return this.#c}};function es(e,t){if(!ht(e)||e<2**-126)throw RangeError(t+" must be a positive finite float32 dimension")}function gn(e=1,t=1,r=1){let n=[e,t,r];n.forEach((c,f)=>es(c,["width","height","depth"][f]));let i=[],o=[],s=[],a=[];for(let c=0;c<3;c++)for(let f of[-1,1]){let l=(c+1)%3,u=(c+2)%3,h=i.length/3;for(let[d,p]of[[0,0],[1,0],[1,1],[0,1]]){let m=[0,0,0],y=[0,0,0];m[c]=f,y[c]=n[c]*f/2,y[l]=n[l]*(d-.5)*f,y[u]=n[u]*(p-.5),i.push(...y),o.push(...m),s.push(d,p)}a.push(h,h+1,h+2,h,h+2,h+3)}return{positions:new Float32Array(i),normals:new Float32Array(o),uvs:new Float32Array(s),indices:new Uint16Array(a)}}function yn(e=1,t=32){if(es(e,"radius"),!Number.isInteger(t)||t<3||t>1024)throw RangeError("segments must be an integer between 3 and 1024");let r=Math.ceil(t/2),n=t+1,i=(r+1)*n,o=new Float32Array(i*3),s=new Float32Array(i*3),a=new Float32Array(i*2),c=i<=65536?Uint16Array:Uint32Array,f=new c(t*(r-1)*6),l=new Float64Array(n),u=new Float64Array(n);for(let d=0;d<=t;d++){let p=d===t?0:d/t*2*Math.PI;l[d]=Math.cos(p),u[d]=Math.sin(p)}let h=0;for(let d=0;d<=r;d++){let p=d/r,m=d===r?0:Math.sin(Math.PI*p),y=Math.cos(Math.PI*p);for(let x=0;x<=t;x++){let g=d*n+x,v=g+n,w=m*l[x],b=m*u[x];s[g*3]=w,s[g*3+1]=y,s[g*3+2]=b,o[g*3]=w*e,o[g*3+1]=y*e,o[g*3+2]=b*e,a[g*2]=x/t,a[g*2+1]=p,!(x===t||d===r)&&(d!==0&&(f[h++]=g,f[h++]=g+1,f[h++]=v),d!==r-1&&(f[h++]=g+1,f[h++]=v+1,f[h++]=v))}}return{positions:o,normals:s,uvs:a,indices:f}}function rs(e,t,r){if(t.id!==r){if(t.id!==void 0&&e.motion&&!e.remap){let n=new Map;for(let i=0;i<e.visible;i++){let o=e.order[i];n.set(o.id,o.prior)}e.remap=n}t.id=r}}var ts=new Float32Array(16);function vi(e,t,r){let n=t.remap;t.remap=null;let i=t.motionFrame??0;if(t.motionFrame=i+1,t.settle=!1,!t.motion||!t.vao)return;let o=!1;t.motionData?.length!==t.data.length&&(t.motionData=new Float32Array(t.data.length),e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0,e.bufferData(e.ARRAY_BUFFER,t.motionData.byteLength,e.DYNAMIC_DRAW),t.motionRefs.length=0);let s=Math.max(8,Math.ceil(t.visible/64)),a=-1,c=-1;function f(){o||(e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0);let l=c-a+1;e.bufferSubData(e.ARRAY_BUFFER,64*a,t.motionData,16*a,16*l),r.uploadedBytes+=64*l}for(let l=0;l<t.visible;l++){let u=t.order[l],h=n?n.get(u.id)??ts:u.seen===i?u.prior:ts;u.seen=t.motionFrame,u.prior=u.matrix,h!==u.matrix&&(t.settle=!0),t.motionRefs[l]!==h&&(t.motionRefs[l]=h,t.motionData.set(h,16*l),a>=0&&l-c>s&&(f(),a=-1),a<0&&(a=l),c=l)}a>=0&&f(),t.motionRefs.length=t.visible}function xn(){let e=new Float32Array(16),t=new Float64Array(3),r=!1,n,i,o;return{reset(){let s=r;return r=!1,s},matches(s,a,c,f,l){return n===s&&i===a&&e.every((u,h)=>u===c[h])&&t.every((u,h)=>u===f[h])&&o?.length===l?.length&&(!o||o.every((u,h)=>u===l[h]))},commit(s,a,c,f,l){n=s,i=a,e.set(c),t.set(f),o?.length!==l?.length?o=l?.slice():l&&o.set(l),r=!0}}}function Zt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid reflection "+n);return e}function vn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected reflection options");let{cache:t=!1,height:r=0,scale:n=.5,strength:i=.65,roughness:o=.18,distortion:s=.018,tolerance:a=.06,clipBias:c,maxBytes:f=64*1024*1024}=e;if(!Number.isSafeInteger(f)||f<=0)throw RangeError("Invalid reflection maxBytes");if(typeof t!="boolean")throw RangeError("Invalid reflection cache");return Object.freeze({cache:t,height:Zt(r,-1e6,1e6,"height"),scale:Zt(n,.125,1,"scale"),strength:Zt(i,0,1,"strength"),roughness:Zt(o,0,1,"roughness"),distortion:Zt(s,0,.5,"distortion"),tolerance:Zt(a,1e-4,10,"tolerance"),clipBias:c===void 0?Math.min(.01,a*.4):Zt(c,0,10,"clipBias"),maxBytes:f})}function bn(e,t,r){if(![t,r].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Invalid reflection dimensions");t=Math.ceil(t*e.scale),r=Math.ceil(r*e.scale);let n=t*r*12;if(!Number.isSafeInteger(n)||n>e.maxBytes)throw RangeError("Reflection target exceeds maxBytes");return{width:t,height:r,bytes:n}}function wn(e,t,r){let n=new Float32Array(e);for(let i=0;i<4;i++)n[12+i]+=2*r*e[4+i],n[4+i]=-e[4+i];return{m:n,eye:new Float32Array([t[0],2*r-t[1],t[2]])}}var ns=`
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
`,is=`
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
`;var of=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(2.*uv-1.,0.,1.);
}`,En=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform highp sampler2D source;
`,Vt=[[1,-3],[-1,3],[5,1],[-5,-1],[-3,-5],[3,5],[7,-7],[-7,7]],sf=En+`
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
}`,af=En+`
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
}`,cf=En+`
void main(){
  vec2 d=1./vec2(textureSize(source,0));
  vec3 c=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float w=float((2-abs(i))*(2-abs(j)));
    c+=texture(source,uv+vec2(i,j)*d).rgb*w;
  }
  pixel=vec4(c/16.,0.);
}`;function ff({occlusion:e,sharpen:t,contrast:r,saturation:n,vignette:i}){return En+`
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
}`}function Tn(e){if(e===!1||e===void 0)return null;if(e===!0&&(e={}),!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid HDR settings");let{taa:t=!1,exposure:r=1,occlusion:n=0,sharpen:i=0,contrast:o=1,saturation:s=1,vignette:a=0,bloom:c=0,threshold:f=1,levels:l=5,maxBytes:u=192*1024**2}=e;if(typeof t!="boolean"||![r,c,f].every(Number.isFinite)||r<=0||r>128||c<0||c>4||f<0||f>8192||!Number.isInteger(l)||l<1||l>6||!Number.isSafeInteger(u)||u<=0)throw RangeError("Invalid HDR taa, exposure, bloom, threshold, levels or maxBytes");for(let[h,d,p,m]of[["occlusion",n,0,2],["sharpen",i,0,1],["contrast",o,.5,2],["saturation",s,0,2],["vignette",a,0,1]])if(!Number.isFinite(d)||d<p||d>m)throw RangeError(`Invalid HDR ${h}, expected [${p}, ${m}]`);if(n&&!t)throw RangeError("HDR occlusion requires taa: true");return{exposure:r,bloom:c,threshold:f,levels:l,maxBytes:u,taa:t,occlusion:n,sharpen:i,contrast:o,saturation:s,vignette:a}}function os(e,t,r,n,i){if(!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))throw Error("HDR requires renderable RGBA16F textures");let{exposure:o,bloom:s,threshold:a,levels:c,maxBytes:f,taa:l}=t,u=_=>i(e,r,_,of),h=l&&u(sf),d=s&&u(af),p=s&&u(cf),m=u(ff(t)),y=r.make("VertexArray"),x=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),g=n(e),v=[],w=0,b,E=[],T,M,R,A,S=0,F=0;function I(){M=null,S=F=0}function U(_,z,O){if(w+=_*z*(O?12:8),w>f||Math.max(_,z)>x)throw RangeError("HDR target exceeds size or maxBytes");let B=g.make("Texture"),j=g.make("Framebuffer");e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,B),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,_,z);for(let H of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,H,e.LINEAR);for(let H of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,H,e.CLAMP_TO_EDGE);if(e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,j),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,B,0),O){let H=g.make("Renderbuffer");e.bindRenderbuffer(e.RENDERBUFFER,H),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,_,z),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,H),e.bindRenderbuffer(e.RENDERBUFFER,null)}if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete HDR framebuffer");return{texture:B,fbo:j,width:_,height:z}}function N(_,z,O,B){if(b?.width!==_||b.height!==z){if(g.free(),v.length=w=0,b=U(_,z,!0),I(),l&&(E[0]=U(_,z,!1),E[1]=U(_,z,!1),T=U(_,z,!1),e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,T.texture,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete temporal framebuffer");if(s)for(let oe=0;oe<c&&(_=Math.ceil(_/2),z=Math.ceil(z/2),v.push(U(_,z,!1)),!(_===1&&z===1));oe++);}if(e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),!l)return O;(B||M&&M[3]*O[3]+M[7]*O[7]+M[11]*O[11]<.8)&&I(),R=O;let j=Vt[S%Vt.length];A=[j[0]/(16*b.width),j[1]/(16*b.height)];let H=O.slice();for(let oe=0;oe<16;oe+=4)H[oe]+=2*A[0]*O[oe+3],H[oe+1]+=2*A[1]*O[oe+3];return H}let k=new Float32Array(4);function L(_){l&&(e.clearBufferfv(e.COLOR,1,k),e.uniformMatrix4fv(_.priorCamera,!1,M??R),e.uniform2f(_.pixelSize,1/b.width,1/b.height),e.uniform2fv(_.jitterOffset,A))}function P(_){e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.bindVertexArray(y);let z=b;function O(B,j,H){e.useProgram(B.id),e.bindFramebuffer(e.FRAMEBUFFER,H?.fbo??null),e.viewport(0,0,H?.width??b.width,H?.height??b.height),e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,j.texture),e.uniform1i(B.u.source,8),B===d&&e.uniform1f(B.u.threshold,j===z?a:0),B===h&&(e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,E[F].texture),e.uniform1i(B.u.history,9),e.activeTexture(e.TEXTURE0+10),e.bindTexture(e.TEXTURE_2D,T.texture),e.uniform1i(B.u.motionMap,10),e.uniform1f(B.u.historyWeight,Math.min(.875,S/(S+1)))),B===m&&(e.uniform1f(B.u.exposure,o),e.uniform1f(B.u.strength,v.length?s/v.length:0),e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,(v[0]??z).texture),e.uniform1i(B.u.glow,9)),e.drawArrays(e.TRIANGLES,0,3),_.postDrawCalls++,_.drawCalls++,_.triangles++}l&&(z=E[1-F],O(h,b,z),F=1-F,M=R,_.temporalSamples=Math.min(++S,Vt.length));for(let B=0;B<v.length;B++)O(d,v[B-1]??z,v[B]);if(v.length>1){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ONE);for(let B=v.length-1;B>0;B--)O(p,v[B],v[B-1]);e.disable(e.BLEND)}O(m,z),_.hdrBytes=w}return{begin:N,prepare:L,end:P,reset:I,dispose:()=>g.free()}}var lf=[0,0,0],uf=[0,0,-1],hf=[1,1,1],ss=`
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
}`;function Pt(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function bi(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Pt(e[0])||!Pt(e[1])||!Pt(e[2]))throw RangeError("Invalid light "+t)}function Mn(e){return Math.fround(4*Math.sin(e*.5)**2)}function df(e,t,r,n){if(!r||typeof r!="object")throw TypeError("Invalid light");let{type:i,node:o,position:s=lf,direction:a=uf,color:c=hf,intensity:f=1,range:l,innerConeAngle:u=0,outerConeAngle:h=Math.PI/4}=r;if(i!=="point"&&i!=="spot"&&i!=="directional")throw RangeError("Invalid light type");if(o!==void 0&&(typeof o!="string"||!o.length))throw TypeError("Invalid light node");if(bi(s,"position"),bi(a,"direction"),bi(c,"color"),!Pt(f)||f<0)throw RangeError("Invalid light intensity");if(l!==void 0&&(i==="directional"||!Pt(l)||Math.fround(l)<=0))throw RangeError("Invalid light range");if(i!=="spot"&&(r.innerConeAngle!==void 0||r.outerConeAngle!==void 0))throw RangeError("Cone angles require a spot light");if(i==="spot"&&(!Pt(u)||!Pt(h)||u<0||h>Math.PI/2||u>=h||Mn(u)>=Mn(h)))throw RangeError("Invalid spot light cone angles");let d=o!==void 0&&n?n.worldMatrix(o):null;for(let m=0;m<3;m++){let y=d?d[m]*s[0]+d[m+4]*s[1]+d[m+8]*s[2]+d[m+12]:s[m],x=d?d[m]*a[0]+d[m+4]*a[1]+d[m+8]*a[2]:a[m];if(!Pt(y))throw RangeError("Invalid world light position");if(c[m]<0||!Pt(c[m]*f))throw RangeError("Invalid light color");e[t+m]=y,e[t+4+m]=x,e[t+8+m]=c[m]*f}let p=Math.hypot(e[t+4],e[t+5],e[t+6]);if(!Number.isFinite(p)||!p)throw RangeError("Invalid light direction");for(let m=4;m<7;m++)e[t+m]/=p;e[t+3]=i==="directional"?-1:l??0,e[t+7]=i==="spot"?Mn(u):0,e[t+11]=i==="spot"?Mn(h):0}function Dr(e=[]){if(!Array.isArray(e))throw TypeError("Expected lights array");let t=new Float32Array(192),r;function n(i){if(e.length>16)throw RangeError("Expected at most 16 lights");for(let o=0;o<e.length;o++)df(t,o*12,e[o],i);return r?.length!==e.length*12&&(r=t.subarray(0,e.length*12)),r}return n(),n}function Rn(e=[]){let t=Dr(e),r,n,i;return(o,s,a)=>{let c=t(a);return r!==s&&(n=o.getUniformLocation(s,"agLightCount"),i=o.getUniformLocation(s,"agLightData[0]"),r=s),o.uniform1i(n,e.length),e.length&&o.uniform4fv(i,c,0,e.length*12),c}}var zt=Math.PI,wi=2*zt;function ls(e,t){if(!Number.isInteger(e)||e<8||e>256||e&e-1)throw RangeError("Environment size must be a power of two from 8 to 256");if(!Number.isInteger(t)||t<2||t>16)throw RangeError("Expected 2 to 16 environment levels");return 6*e*e*(t+1)}function us(e,t,r){if(!Number.isSafeInteger(e)||e<1||!Number.isSafeInteger(t)||t<1||!(r instanceof Float32Array)||r.length!==e*t*3)throw RangeError("Expected environment dimensions and packed Float32 RGB");for(let n=0;n<r.length;n++)if(!(r[n]>=0&&r[n]<=65504))throw RangeError("Environment channels must be in [0,65504]")}function as(e,t,r){let n=r?i=>-Math.cos(zt*i/e):i=>i;return Array.from({length:t},(i,o)=>{let s=o*e/t,a=(o+1)*e/t;if(e<t){let f=(s+a-1)/2,l=Math.floor(f),u=h=>r?Math.max(0,Math.min(e-1,h)):(h+e)%e;return[[u(l),1-(f-l)],[u(l+1),f-l]]}let c=[];for(let f=Math.floor(s);f<a;f++)c.push([f,(n(Math.min(f+1,a))-n(Math.max(f,s)))/(n(a)-n(s))]);return c})}function cs(e,t,r,n){let i=as(e,n*2,!1),o=as(t,n,!0),s=new Float32Array(6*n*n);for(let a=0;a<n;a++)for(let c=0;c<2*n;c++){let f=0,l=0,u=0;for(let[h,d]of o[a])for(let[p,m]of i[c]){let y=3*(h*e+p),x=m*d;f+=x*r[y],l+=x*r[y+1],u+=x*r[y+2]}s.set([f,l,u],3*(a*n*2+c))}return s}function fs(e,t,r,n,i,o){let s=n*r-.5,a=Math.max(0,Math.min(r/2-1,i*r/2-.5)),c=Math.floor(s),f=Math.floor(a),l=s-c,u=a-f,h=3*(f*r+(c+r)%r),d=3*(f*r+(c+1)%r),p=f+1<r/2?3*r:0;for(let m=0;m<3;m++){let y=t[h+m]*(1-l)+t[d+m]*l,x=t[h+m+p]*(1-l)+t[d+m+p]*l;e[m]+=o*(y*(1-u)+x*u)}}function hs(e){return Array.from({length:e},(t,r)=>{let n=0;for(let i=r,o=.5;i;i>>=1,o*=.5)n+=(i&1)*o;return[(r+.5)/e,Math.cos(n*wi),Math.sin(n*wi)]})}function pf(e,t,r){let n=[],i=t**4,o=0;for(let[s,a,c]of e){let f=i===1?Math.sqrt(1-s):2*(1-s)/(1+(i-1)*s)-1;if(f<=0)continue;let l=Math.sqrt(1-f*f),u=i===1?f/zt:i/(4*zt*(1+(i-1)*(f+1)/2)**2),h=i===1?1:f,d=r*r/(zt*zt*e.length*u);n.push([a*l,c*l,f,h,d]),o+=h}for(let s of n)s[3]/=o;return n}function mf(e,t,r,n){let i=[0,0,0];for(let o=0;o<t;o++){let s=zt*(o+.5)/t,a=Math.cos(s),c=Math.sin(s);for(let f=0;f<2*t;f++){let l=zt*((f+.5)/t-1),u=Math.cos(l),h=Math.sin(l);i.fill(0);for(let[d,p,m,y,x]of n){let g=c*m-a*p,v=a*m+c*p,w=.5+Math.atan2(g*h+d*u,g*u-d*h)/wi,b=Math.acos(Math.min(1,Math.max(-1,v)))/zt,E=Math.min(r.length-1,Math.max(0,.5*Math.log2(x/Math.max(1/t,Math.sqrt(Math.max(0,1-v*v)))))),T=Math.floor(E),M=E-T;fs(i,r[T],2*t>>T,w,b,y*(1-M)),M&&fs(i,r[T+1],t>>T,w,b,y*M)}e.set(i,3*(2*t*o+f))}}}function gf(e,t){let r=hs(256);for(let n=0;n<t;n++){let i=Math.max(.065,n/(t-1))**2;for(let o=0;o<2*t;o++){let s=Math.max(1e-4,o/(2*t-1)),a=Math.sqrt(1-s*s),c=Math.sqrt(i*i*a*a+s*s),f=i*a/c,l=s/c,u=0,h=0;for(let[d,p,m]of r){let y=1-d*(1+l),x=Math.sqrt(1-y*y),g=i*(f+p*x),v=i*m*x,w=l+y,b=1/Math.sqrt(g*g+v*v+w*w),E=Math.min(1,(a*g+s*w)*b),T=2*E*w*b-s;if(T<=0)continue;let M=T*(s+c)/(T*c+s*Math.sqrt(T*T*(1-i*i)+i*i)),R=(1-E)**5;u+=M*(1-R),h+=M*R}e.set([u/r.length,h/r.length,0],3*(n*t*2+o))}}}function ds({width:e,height:t,data:r},{size:n=32,levels:i=6,samples:o=128}={}){let s=ls(n,i);if(!Number.isInteger(o)||o<16||o>2048)throw RangeError("Expected 16 to 2048 environment samples");us(e,t,r);let a=new Float32Array(s),c=n*n*6,f=[cs(e,t,r,n)];for(let u=n;u>1;u/=2)f.push(cs(2*u,u,f.at(-1),u/2));a.set(f[0]);let l=hs(o);for(let u=1;u<i;u++)mf(a.subarray(u*c),n,f,pf(l,u/(i-1),n));return gf(a.subarray(i*c),n),{size:n,levels:i,data:a}}var ps=`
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
}`;function ms(e,t,{size:r,levels:n,data:i},o,s){ls(r,n),us(2*r,r*(n+1),i);let a=e.TEXTURE_2D_ARRAY,c=e.getParameter(e.ACTIVE_TEXTURE);e.activeTexture(e.TEXTURE0+o);try{e.bindTexture(a,s.make("Texture")),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(a,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(a,0,e.RGB16F,2*r,r,n+1,0,e.RGB,e.FLOAT,i),e.uniform1i(e.getUniformLocation(t,"agProbe"),o)}finally{e.activeTexture(c)}return i.length*2}function dt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid "+n);return e}function Cr(e,t,r,n){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError("Expected three values for "+n);return[0,1,2].map(i=>dt(e[i],t,r,n))}function An(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid atmosphere");let{density:t=.035,color:r=[.13,.19,.28],sunColor:n=[1,.76,.44],strength:i=.5,anisotropy:o=.42,heightFalloff:s=.08,baseHeight:a=0,steps:c=8,maxDistance:f=100}=e;if(!Number.isInteger(c))throw RangeError("Invalid steps");return new Float32Array([...Cr(r,0,32,"color"),dt(t,0,100,"density"),...Cr(n,0,32,"sunColor").map(l=>l*dt(i,0,128,"strength")),dt(f,.001,1e6,"maxDistance"),dt(o,0,.95,"anisotropy"),dt(s,0,100,"heightFalloff"),dt(a,-1e6,1e6,"baseHeight"),dt(c,1,32,"steps")])}var gs=`
uniform highp sampler3D agField;
uniform vec4 agGrid[2];
vec3 agBounce(vec3 p,vec3 n){
  vec3 uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/vec3(textureSize(agField,0));
  vec3 edge=min(uv,1.-uv)*vec3(textureSize(agField,0));
  float fade=clamp(min(edge.x,min(edge.y,edge.z)),0.,1.);
  vec3 c=textureLod(agField,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,ys=`
fn agBounce(p:vec3f,n:vec3f)->vec3f {
  let dims=vec3f(textureDimensions(agField,0));
  let uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/dims;
  let edge=min(uv,1.-uv)*dims;
  let fade=saturate(min(edge.x,min(edge.y,edge.z)));
  let c=textureSampleLevel(agField,agSampler,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,xs=`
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
}`,vs=(e,t)=>`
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
}`,bs=new WeakSet;function Mr(e){if(e===void 0)return null;if(!bs.has(e)||!e.data.byteLength||e.uniforms.length!==8)throw TypeError("Invalid irradiance volume");return e}function yf(e,t,r){let{dims:n,lo:i,scale:o,solid:s,surface:a,emission:c}=e,{mesh:{positions:f,indices:l},matrix:u,material:h}=t,d=h.color??[.8,.8,.8],p=h.emissive??[0,0,0],m=1-(h.metallic??0),y=e.vertices;for(let v=0;v<f.length;v+=3)for(let w=0;w<3;w++)y[v+w]=(u[w]*f[v]+u[w+4]*f[v+1]+u[w+8]*f[v+2]+u[w+12]-i[w])*o[w];let x=[1,n[0],n[0]*n[1]],g=[0,0,0];for(let v=0;v<l.length;v+=3){let w=3*l[v],b=3*l[v+1],E=3*l[v+2],T=y[b]-y[w],M=y[b+1]-y[w+1],R=y[b+2]-y[w+2],A=y[E]-y[w],S=y[E+1]-y[w+1],F=y[E+2]-y[w+2];g[0]=M*F-R*S,g[1]=R*A-T*F,g[2]=T*S-M*A;let I=Math.abs(g[0])>Math.abs(g[1])?0:1;if(Math.abs(g[2])>Math.abs(g[I])&&(I=2),!g[I])continue;let U=(I+1)%3,N=(I+2)%3,k=y[w+U],L=y[w+N],P=y[b+U],_=y[b+N],z=y[E+U],O=y[E+N],B=Math.max(0,Math.floor(Math.min(k,P,z))),j=Math.min(n[U]-1,Math.floor(Math.max(k,P,z))),H=Math.max(0,Math.floor(Math.min(L,_,O))),oe=Math.min(n[N]-1,Math.floor(Math.max(L,_,O)));if(j<B||oe<H)continue;if(r.samples+=(j-B+1)*(oe-H+1),r.samples>24e6)throw RangeError("Irradiance raster budget exceeded");let me=-g[U]/g[I],Y=-g[N]/g[I],V=Math.sign(g[I]),G=.5*(Math.abs(P-k)+Math.abs(_-L)),$=.5*(Math.abs(z-P)+Math.abs(O-_)),q=.5*(Math.abs(k-z)+Math.abs(L-O));for(let J=H;J<=oe;J++)for(let re=B;re<=j;re++){let fe=re+.5,Q=J+.5;if(V*((P-k)*(Q-L)-(_-L)*(fe-k))<-G||V*((z-P)*(Q-_)-(O-_)*(fe-P))<-$||V*((k-z)*(Q-O)-(L-O)*(fe-z))<-q)continue;let Fe=Math.floor(y[w+I]+me*(fe-k)+Y*(Q-L));if(Fe<0||Fe>=n[I])continue;let Ne=re*x[U]+J*x[N]+Fe*x[I];s[Ne]||(s[Ne]=1,r.occupied++);for(let pe=0;pe<3;pe++)a[Ne*3+pe]=d[pe]*m,c[Ne*3+pe]=Math.max(c[Ne*3+pe],Math.min(64,p[pe]))}}}function xf(e,t,r,n,i,o,s){let{dims:a,solid:c,scale:f}=e;i*=f[0],o*=f[1],s*=f[2];let l=Math.max(Math.abs(i),Math.abs(o),Math.abs(s));if(l<.5)return!1;let u=Math.ceil(1.5*l);for(let h=1;h<u;h++){let d=h/u,p=Math.floor(t+.5+d*i),m=Math.floor(r+.5+d*o),y=Math.floor(n+.5+d*s);if(p<0||p>=a[0]||m<0||m>=a[1]||y<0||y>=a[2])break;if(c[(y*a[1]+m)*a[0]+p])return!0}return!1}function vf(e,t,r,n){let{dims:[i,o,s],lo:a,scale:c,solid:f,surface:l,emission:u,seed:h,buffer:d,other:p}=e;h.fill(0);let m=[-1,1,-i,i,-i*o,i*o],y=[0,0,0],x=0;for(let T=0,M=0;T<s;T++)for(let R=0;R<o;R++)for(let A=0;A<i;A++,M++){if(f[M])continue;y[0]=A,y[1]=R,y[2]=T;let S=M*3;for(let F=0;F<6;F++){let I=F>>1,U=F&1?1:-1;if(y[I]+U<0||y[I]+U>=e.dims[I])continue;let N=M+m[F];if(!f[N])continue;x++;let k=N*3;for(let L=0;L<3;L++)h[S+L]+=.32*u[k+L];for(let L=0;L<t.length;L+=12){let P=t[L+3],_=P<0,z=_?-t[L+4]:t[L]-a[0]-(A+.5)/c[0],O=_?-t[L+5]:t[L+1]-a[1]-(R+.5)/c[1],B=_?-t[L+6]:t[L+2]-a[2]-(T+.5)/c[2],j=z*z+O*O+B*B;if(P>0&&j>=P*P)continue;let H=.5/c[I],oe=Math.sqrt(j),me=Math.min(1,((_?0:H)-U*(I===0?z:I===1?O:B))/Math.max(1e-4,oe));if(me<=0)continue;let Y=me*.18;if(!_&&(Y/=Math.max(H*H,j,.01),P>0&&(Y*=(1-(j/(P*P))**2)**2),t[L+11]>0)){let G=2-2*(z*t[L+4]+O*t[L+5]+B*t[L+6])/-Math.max(1e-5,oe),$=Math.min(1,Math.max(0,(t[L+11]-G)/(t[L+11]-t[L+7])));Y*=$*$*(3-2*$)}if(Y<=0)continue;let V=_?e.diagonal:1;if(!xf(e,A,R,T,z*V,O*V,B*V))for(let G=0;G<3;G++)h[S+G]+=Math.min(32,l[k+G]*t[L+8+G]*Y)}for(let L=0;L<3;L++)h[S+L]=Math.min(32,h[S+L])}}let g=d,v=p;g.set(h);let w=i*3,b=w*o,E=n/6;for(let T=0;T<r;T++){for(let R=0,A=0;R<s;R++)for(let S=0;S<o;S++)for(let F=0;F<i;F++,A++){let I=A*3;if(f[A]){v[I]=v[I+1]=v[I+2]=0;continue}for(let U=I;U<I+3;U++)v[U]=h[U]+E*((F?g[U-3]:0)+(F+1<i?g[U+3]:0)+(S?g[U-w]:0)+(S+1<o?g[U+w]:0)+(R?g[U-b]:0)+(R+1<s?g[U+b]:0))}let M=g;g=v,v=M}return{values:g,faces:x}}function bf(e,t,r){let n=e[0]*e[1]*e[2],i=()=>new Float32Array(3*n);return{dims:e,lo:t,scale:e.map((o,s)=>o/r[s]),diagonal:Math.hypot(...r),solid:new Uint8Array(n),surface:i(),emission:i(),seed:i(),buffer:i(),other:i(),vertices:new Float32Array(0)}}function ws({size:e=[24,16,24],min:t=[-8,-2,-8],max:r=[8,8,8],intensity:n=1,normalBias:i=.9}={}){let o=Object.freeze(Cr(e,2,128,"volume size")),s=o[0]*o[1]*o[2];if(!o.every(Number.isInteger)||s>262144)throw RangeError("Invalid irradiance cell count");let a=Cr(t,-1e6,1e6,"volume minimum"),f=Cr(r,-1e6,1e6,"volume maximum").map((x,g)=>dt(x-a[g],.001,2e6,"volume extent")),l=new Float32Array([...a,4*dt(n,0,64,"intensity"),...f.map(x=>1/x),dt(i,0,3,"normalBias")]),u=new Uint8Array(s*4),h,d=0,p,m=!1,y=Object.freeze({size:o,data:u,uniforms:l,get revision(){return d},setIntensity(x){if(m)throw Error("Volume update in progress");let g=Math.fround(4*dt(x,0,64,"intensity"));g!==l[3]&&(l[3]=g,d++)},update(x,{lights:g=[],iterations:v=5,retention:w=.84,occluders:b,reuseGeometry:E=!1}={}){if(m)throw Error("Volume update in progress");if(!Number.isInteger(v)||v<0||v>24)throw RangeError("Invalid propagation iterations");if(dt(w,0,.98,"retention"),!x||typeof x.update!="function")throw TypeError("Expected a Scene");if(b!==void 0&&typeof b!="function")throw TypeError("Invalid occluders");if(typeof E!="boolean"||E&&(p?.scene!==x||b!==void 0))throw RangeError("No compatible geometry snapshot");m=!0;try{let T=x.update(),M=Dr(g)(x);if(h??=bf(o,a,f),!E){p=null,h.solid.fill(0),h.emission.fill(0);let I={occupied:0,samples:0,triangles:0,vertices:0};for(let U of T){if(U.material.alphaMode==="BLEND"||b&&!b(U))continue;if(I.triangles+=U.mesh.indices.length/3,I.vertices+=U.mesh.positions.length/3,I.triangles>1e6||I.vertices>1e6)throw RangeError("Irradiance geometry budget exceeded");let N=U.mesh.positions.length;N>h.vertices.length&&(h.vertices=new Float32Array(Math.max(N,Math.min(3e6,h.vertices.length*2)))),yf(h,U,I)}p={scene:x,...I}}let{values:R,faces:A}=vf(h,M,v,w),S=!1,F=0;for(let I=0;I<s;I++){let U=I*4;for(let k=0;k<3;k++){let L=Math.round(255*Math.sqrt(Math.min(1,.25*R[I*3+k])));L!==u[U+k]&&(u[U+k]=L,S=!0)}let N=h.solid[I]?255:0;u[U+3]!==N&&(u[U+3]=N,S=!0),(u[U]||u[U+1]||u[U+2])&&F++}return S&&d++,{cells:s,occupied:p.occupied,triangles:p.triangles,faces:A,lit:F,iterations:v,reused:E,revision:d,bytes:u.byteLength}}finally{m=!1}}});return bs.add(y),y}var Mi=`#version 300 es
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
}`,Jt=[["baseColorTexture","baseMap",!0],["metallicRoughnessTexture","mrMap",!1],["normalTexture","normalMap",!1],["occlusionTexture","aoMap",!1],["emissiveTexture","emissiveMap",!0]],wf=`#version 300 es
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
${hn}
#ifdef LIGHTS
${ss}
#endif
#ifdef ENVIRONMENT
${ps}
#endif
#ifdef IRRADIANCE
${gs}
#endif
#ifdef ATMOSPHERE
${xs}
#endif
#ifdef REFLECTION
${ns}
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
    if(P.y<=mirrorSettings.x+mirrorDetails.y)discard;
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
}`,Ef=`#version 300 es
precision highp float;
in vec2 UV;
uniform highp sampler2D baseMap;
uniform bool textured;
uniform float opacity,cutoff;
void main(){
  if(cutoff>0. && opacity*(textured ? texture(baseMap,UV).a : 1.)<cutoff)discard;
}`;function Et(e,t){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError(t+" must be finite");return e}function Ar(e,t,r=!1){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" must be a 3-vector");let n=[e[0],e[1],e[2]];for(let i of n)if(Et(i,t)<0&&r)throw RangeError(t+" must be non-negative");return n}var Or=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],In=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Sn(e,t){let r=Math.hypot(...e);if(!r)throw RangeError(t+" must have a nonzero direction");return e.map(n=>n/r)}function St({eye:e=[0,2,6],target:t=[0,0,0],up:r=[0,1,0],fov:n=Math.PI/3,near:i=.05,far:o=1e3},s=1){e=Ar(e,"eye"),t=Ar(t,"target");let a=Sn(e.map((p,m)=>p-t[m]),"eye - target"),c=Sn(In(Ar(r,"up"),a),"up cross direction"),f=In(a,c);if(!(Et(n,"fov")>0&&n<Math.PI&&Et(i,"near")>0&&Et(o,"far")>i))throw RangeError("Expected 0 < fov < pi, 0 < near < far");let l=1/Math.tan(n*.5),u=l/s,h=(i+o)/(i-o),d=new Float32Array(16);for(let p=0;p<3;p++)d[4*p]=u*c[p],d[4*p+1]=l*f[p],d[4*p+2]=h*a[p],d[4*p+3]=-a[p];if(d[12]=-u*Or(c,e),d[13]=-l*Or(f,e),d[14]=-h*Or(a,e)+2*i*o/(i-o),d[15]=Or(a,e),!d.every(Number.isFinite)||Math.fround(i)===0)throw RangeError("Camera matrix overflow");return{eye:e,m:d}}function Es(e){let t=[];for(let r=0;r<3;r++)for(let n of[-1,1]){let i=e[3]+n*e[r],o=e[7]+n*e[r+4],s=e[11]+n*e[r+8];t.push([i,o,s,e[15]+n*e[r+12],Math.abs(i),Math.abs(o),Math.abs(s)])}return t}function Ts(e,t,r=0){for(let n=0;n<6;n++){let i=t[n];if(i[0]*e[0]+i[1]*e[1]+i[2]*e[2]+i[3]+i[4]*e[3]+i[5]*e[4]+i[6]*e[5]<r)return!1}return!0}function Tf({positions:e,normals:t,uvs:r,indices:n,revision:i}){i!==void 0&&Ms(i);let o=e?.length/3;if(!(e instanceof Float32Array)||!Number.isInteger(o)||!o||!(n instanceof Uint16Array||n instanceof Uint32Array)||!n.length||n.length%3)throw TypeError("Expected indexed triangle geometry");if(r!==void 0&&(!(r instanceof Float32Array)||r.length!==2*o||!r.every(Number.isFinite)))throw TypeError("Invalid UVs");for(let s of n)if(s>=o)throw RangeError("Index outside geometry");return Rs(e,t,new Float64Array(6))}function Ms(e){if(!Number.isSafeInteger(e)||e<0)throw RangeError("Invalid geometry revision")}function Rs(e,t,r){if(t!==void 0&&(!(t instanceof Float32Array)||t.length!==e.length))throw TypeError("Invalid normals");if(t){for(let n=0;n<t.length;n+=3)if(!Number.isFinite(t[n]+t[n+1]+t[n+2]))throw TypeError("Invalid normals")}for(let n=0;n<3;n++){let i=1/0,o=-1/0;for(let s=n;s<e.length;s+=3)i=Math.min(i,e[s]),o=Math.max(o,e[s]);r[n]=Et((o+i)/2,"Mesh center"),r[n+3]=Et((o-i)/2,"Mesh extent")}return r}function Qt(e,t,r){for(let n=0;n<3;n++)e[n]=Et(t[n]*r[0]+t[n+4]*r[1]+t[n+8]*r[2]+t[n+12],"World center"),e[n+3]=Et(Math.abs(t[n])*r[3]+Math.abs(t[n+4])*r[4]+Math.abs(t[n+8])*r[5],"World extent")}function Mf(e){let t=e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5]);if(!Et(t,"World determinant")||Math.fround(t)===0)throw RangeError("Singular world transform");return t<0}function Ai(e,t){let r=Sn(In(Math.abs(e[1])>.98?[0,0,1]:[0,1,0],e),"sun basis"),n=[r,In(e,r),e],i=new Float32Array(16);for(let o=0;o<3;o++){let s=n[o],a=1/0,c=-1/0;for(let l of t)for(let{box:u}of l.items){let h=Math.abs(s[0])*u[3]+Math.abs(s[1])*u[4]+Math.abs(s[2])*u[5],d=Or(s,u);a=Math.min(a,d-h),c=Math.max(c,d+h)}let f=(o===2?-1:1)*1.96/Math.max(.001,c-a);for(let l=0;l<3;l++)i[4*l+o]=f*s[l];i[12+o]=-.5*(a+c)*f}return i[15]=1,i}function Rr(e){let t=[];return{make(r){let n=e["create"+r]();if(!n)throw Error("Unable to allocate WebGL "+r);return t.push(()=>e["delete"+r](n)),n},free(){for(;t.length;)t.pop()()}}}function Ri(e,t,r,n=Mi){let i=t.make("Program");for(let[s,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let c=e.createShader(s);if(!c)throw Error("Unable to allocate shader");try{if(e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error("Stage shader: "+e.getShaderInfoLog(c));e.attachShader(i,c)}finally{e.deleteShader(c)}}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error("Stage link: "+e.getProgramInfoLog(i));let o={};for(let s=0;s<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);s++){let{name:a}=e.getActiveUniform(i,s);o[a]=e.getUniformLocation(i,a)}return{id:i,u:o}}function Rf(e,t,r){if(r>e.getParameter(e.MAX_TEXTURE_SIZE))throw RangeError("shadowSize exceeds WebGL texture limit");let n=Ri(e,t,Ef),i=t.make("Texture");e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,r,r);for(let[s,a]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE]])e.texParameteri(e.TEXTURE_2D,s,a);let o=t.make("Framebuffer");if(e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");return e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,null),{...n,texture:i,target:o}}var Ei=13;function Af(e,t,r,n){let i=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE));if(Math.max(r,n)>i)throw RangeError("Reflection exceeds WebGL target size");let o=t.make("Texture"),s=t.make("Renderbuffer"),a=t.make("Framebuffer");e.bindTexture(e.TEXTURE_2D,o),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,r,n);for(let c of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,c,e.LINEAR);for(let c of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,c,e.CLAMP_TO_EDGE);if(e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,n),e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete reflection framebuffer");return{texture:o,fbo:a,width:r,height:n}}function Ff(e){let t=!1,r,n;function i(o){r[n]!==o&&(r[n]=o,t=!0),n++}for(let o of e){if(!o.mirrorCount)continue;r=o.mirrorMaterial??=[],n=0;let s=o.material;for(let a=0;a<3;a++)i(s.color?.[a]),i(s.emissive?.[a]);i(s.metallic),i(s.roughness),i(s.normalScale),i(s.occlusionStrength),i(s.opacity),i(s.alphaMode),i(s.alphaCutoff),i(s.doubleSided)}return t}function If(e,t,r){let{positions:n,normals:i,uvs:o}=t.mesh,{indices:s}=t.mesh;s instanceof Uint16Array&&s.includes(65535)&&(s=new Uint32Array(s));function a(f,l=!1){if(!f)return null;let u=t.owner.make("Buffer");return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,f,l?e.DYNAMIC_DRAW:e.STATIC_DRAW),r.uploadedBytes+=f.byteLength,u}let c=!t.skin&&t.revision!==void 0;t.attributes=[a(n,c),a(i,c),a(o),a(t.mesh.tangents,c),a(t.skin?.indices),a(t.skin&&new Float32Array(t.skin.weights))],t.skin?(t.bones=t.owner.make("Texture"),e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),t.temporal&&(t.priorBones=t.owner.make("Texture"),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)),t.lastPose=new Float32Array(t.skin.gpuPalette.length),t.lastPose.fill(NaN)):t.uploaded=t.revision,t.index=t.owner.make("Buffer"),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.index),e.bufferData(e.ELEMENT_ARRAY_BUFFER,s,e.STATIC_DRAW),r.uploadedBytes+=s.byteLength,t.type=s instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT}function Sf(e,t,r){if(t.skin){let s=t.skin.gpuPalette,a=t.lastPose,c=0,f=s.length;for(;c<f&&s[c]===a[c];)c++;for(;f>c&&s[f-1]===a[f-1];)f--;if(c<f){let l=c>>4,u=Math.ceil(f/16)-l;e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texSubImage2D(e.TEXTURE_2D,0,0,l,4,u,e.RGBA,e.FLOAT,s,l*16),r.paletteBytes+=u*64,r.uploadedBytes+=u*64,t.temporal&&t.uploaded!==void 0&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texSubImage2D(e.TEXTURE_2D,0,0,0,4,a.length/16,e.RGBA,e.FLOAT,a),r.paletteBytes+=a.byteLength,r.uploadedBytes+=a.byteLength,t.movingBones=!0),a.set(s)}t.uploaded=t.revision;return}let{positions:n,normals:i,tangents:o}=t.mesh;for(let[s,a]of[[0,n],[1,i],[3,o]])a&&(e.bindBuffer(e.ARRAY_BUFFER,t.attributes[s]),e.bufferSubData(e.ARRAY_BUFFER,0,a),r.uploadedBytes+=a.byteLength);t.uploaded=t.revision}function Nf(e,t,r){let n=t.geometry;if(t.vao=t.owner.make("VertexArray"),e.bindVertexArray(t.vao),n.index||If(e,n,r),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index),n.attributes.forEach((i,o)=>{if(!i)return;e.bindBuffer(e.ARRAY_BUFFER,i);let s=o<3?o:o+4,a=o===4?n.skin.indices instanceof Uint8Array?e.UNSIGNED_BYTE:e.UNSIGNED_SHORT:e.FLOAT;e.enableVertexAttribArray(s),e.vertexAttribPointer(s,o<2?3:o===2?2:4,a,!1,0,0)}),n.temporal&&!t.blend){t.motion=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.motion),e.bufferData(e.ARRAY_BUFFER,64,e.DYNAMIC_DRAW),t.motionRefs=[];for(let i=0;i<4;i++)e.enableVertexAttribArray(10+i),e.vertexAttribPointer(10+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(10+i,1)}t.offset=0,t.buffer=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.buffer);for(let i=0;i<4;i++)e.enableVertexAttribArray(3+i),e.vertexAttribPointer(3+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(3+i,1);e.bindVertexArray(null)}function Ti(e,t,r,n,i=!0){for(;t<r;){if(n(e[t].box)===i){t++;continue}do r--;while(t<r&&n(e[r].box)!==i);if(t===r)break;let o=e[t];e[t++]=e[r],e[r]=o}return t}function Fi(e,t){let r=Es(e),n=Math.fround(t.height),i=Math.fround(t.clipBias),o=n+i-Math.min(.005,i*.5),s=u=>1e-6*Math.max(Math.abs(e[u]),Math.abs(e[u+1]),Math.abs(e[u+2]),Math.abs(e[u+3])),a=s(0),c=s(4),f=s(8),l=s(12);return u=>{let h=Math.abs(u[1])+u[4];if(u[1]+u[4]<o-1e-6*Math.max(1,h))return!1;let d=l+a*(Math.abs(u[0])+u[3])+c*h+f*(Math.abs(u[2])+u[5]);return Ts(u,r,-d)}}function Uf(e,t,r,n,i,o){t.order.length!==t.items.length&&(t.order=t.items.slice());let s=t.order;t.visible=Ti(s,0,s.length,r);let a=t.visible;if(n&&!t.blend){let p=t.geometry.skin;t.mirrorOffset=p?0:Ti(s,0,t.visible,n,!1),a=p?s.length:Ti(s,t.visible,s.length,n),t.mirrorCount=a-t.mirrorOffset}i&&!t.blend&&(a=s.length);let c=t.data.length/16,f=c>Math.max(32,4*t.items.length);if(!a){f&&(t.owner.free(),t.vao=t.buffer=null,t.motion=t.motionData=t.motionRefs=null,t.data=new Float32Array(0),t.previous.length=0),t.previous.length=Math.min(t.previous.length,t.items.length);return}t.vao||Nf(e,t,o),t.geometry.uploaded!==t.geometry.revision&&Sf(e,t.geometry,o);let l=!1;(c<a||f)&&(c=2**Math.ceil(Math.log2(a)),t.data=new Float32Array(c*16),t.previous.length=0,e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0,e.bufferData(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW));let u=-1,h=-1;function d(){l||(e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0);let p=h-u+1;e.bufferSubData(e.ARRAY_BUFFER,64*u,t.data,16*u,16*p),o.uploadedBytes+=64*p}for(let p=0;p<a;p++)t.previous[p]!==t.order[p].matrix&&(u>=0&&p-h>8&&(d(),u=-1),u<0&&(u=p),h=p,t.previous[p]=t.order[p].matrix,t.data.set(t.order[p].matrix,16*p));u>=0&&d(),t.previous.length=Math.min(t.previous.length,t.items.length)}function _f(e,t,r,n,i){let o=r.naturalWidth??r.videoWidth??r.width,s=r.naturalHeight??r.videoHeight??r.height,a=e.getParameter(e.MAX_TEXTURE_SIZE);if(!Number.isInteger(o)||!Number.isInteger(s)||o<=0||s<=0||o>a||s>a)throw RangeError("Invalid material texture dimensions");let c=t.make("Texture");return e.bindTexture(e.TEXTURE_2D,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,n?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),i.uploadedBytes+=o*s*4,c}function kf(e,t,r,n){let i=e.TEXTURE_3D,o=e.getParameter(e.MAX_3D_TEXTURE_SIZE);if(n.size.some(c=>c>o))throw RangeError("Irradiance volume exceeds WebGL 3D texture limit");e.activeTexture(e.TEXTURE0+12),e.bindTexture(i,t.make("Texture")),e.texStorage3D(i,1,e.RGBA8,...n.size),e.texParameteri(i,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),e.uniform1i(r.u.agField,12);let s=e.getUniformLocation(r.id,"agGrid[0]"),a;return c=>{n.revision!==a&&(e.activeTexture(e.TEXTURE0+12),e.texSubImage3D(i,0,0,0,0,...n.size,e.RGBA,e.UNSIGNED_BYTE,n.data),e.uniform4fv(s,n.uniforms),c.irradianceBytes=n.data.byteLength,c.uploadedBytes+=c.irradianceBytes,a=n.revision)}}function Fn(e=!1){return{drawCalls:0,triangles:0,visible:0,culled:0,uploadedBytes:0,hdrBytes:0,postDrawCalls:0,temporalSamples:0,paletteBytes:0,irradianceBytes:0,gpuSkins:0,transparentDrawCalls:0,shadowDrawCalls:0,shadowTriangles:0,reflectionReused:!1,reflectionDrawCalls:0,reflectionTriangles:0,reflectionBytes:0,batches:0,meshes:0,textures:0,instances:0,contextLost:e}}function Lf(e,t){let{sun:r,background:n,ambient:i,shadows:o,shadowSize:s,reflection:a,skinning:c,environment:f,lights:l,bindLights:u,atmosphere:h,irradiance:d}=t,p=!!t.hdr?.taa,m=[],y=e.getParameter(e.MAX_TEXTURE_SIZE),x=a&&Rr(e),g=a?.cache?xn():null,v,w,b=0,E,T=Rr(e),M=new Map,R=new Set,A=new Set,S=new Array(Jt.length),F=new Map,I=new Map,U,N,k,L,P,_;function z(){e.useProgram(null),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.BLEND),e.depthMask(!0);for(let Y of R)Y.owner.free();for(let Y of M.values())Y.owner.free();for(let Y of F.values())Y.owner.free();for(let Y of I.values())Y.owner.free();R.clear(),M.clear(),F.clear(),I.clear(),A.clear(),S.fill(null),x?.free(),E?.dispose(),T.free(),U=null}try{let Y=[t.hdr&&"HDR",p&&"TEMPORAL",o&&"SHADOW",a&&"REFLECTION",f&&"ENVIRONMENT",l&&"LIGHTS",h&&"ATMOSPHERE",d&&"IRRADIANCE"].filter(Boolean);if(P=Ri(e,T,wf.replace("#version 300 es",["#version 300 es",...Y.map(V=>"#define "+V)].join(`
`)),p?Mi.replace("#version 300 es",`#version 300 es
#define TEMPORAL`):Mi),t.hdr&&(E=os(e,t.hdr,T,Rr,Ri)),e.useProgram(P.id),Jt.forEach(([,V],G)=>e.uniform1i(P.u[V],G)),e.uniform1i(P.u.bones,6),p&&e.uniform1i(P.u.priorBones,11),a){let{height:V,strength:G,roughness:$,distortion:q,tolerance:J}=a;e.uniform1i(P.u.mirrorMap,Ei),e.uniform4f(P.u.mirrorSettings,V,G,$,q),e.uniform2f(P.u.mirrorDetails,J,a.clipBias)}f&&(b=ms(e,P.id,f,7,T)),h&&e.uniform4fv(e.getUniformLocation(P.id,"agFog[0]"),h),d&&(w=kf(e,T,P,d)),o&&(e.uniform1i(P.u.depthMap,Jt.length),e.activeTexture(e.TEXTURE0+Jt.length),_=Rf(e,T,s),e.useProgram(_.id),e.uniform1i(_.u.bones,6),e.uniform1i(_.u.baseMap,0)),e.useProgram(null)}catch(Y){throw z(),Y}function O(Y,V){c==="gpu"&&y<4096&&Y.some(G=>G.skin?.gpuReady&&G.skin.joints.length>y)&&V.update();for(let G of M.values())G.used=!1;for(let G of F.values())G.used=!1;for(let G of I.values())G.used=!1;for(let G of R)G.count=0;for(let G of Y){let{material:$,matrix:q}=G,J=c==="gpu"&&G.skin?.gpuReady&&G.skin.joints.length<=y?G.skin:null,re=J?.source??G.mesh,fe=J??re,Q=M.get(fe);Q||(Q={mesh:re,skin:J,temporal:p,box:J?J.gpuBounds:Tf(re),revision:J?J.gpuRevision:re.revision,length:re.positions.length,hasNormals:re.normals!==void 0,indices:re.indices,uvs:re.uvs,owner:Rr(e),sides:[new Map,new Map]},M.set(fe,Q),(J||re.revision!==void 0)&&A.add(Q)),Q.used=!0;let Fe=Mf(q)?1:0,Ne=Q.sides[Fe],pe=Ne.get($);if(!pe){pe={geometry:Q,table:Ne,side:Fe,material:$,blend:$.alphaMode==="BLEND",owner:Rr(e),items:[],maps:[],mask:0,count:0,order:[],previous:[],data:new Float32Array(0)},Ne.set($,pe),R.add(pe);for(let he=0;he<Jt.length;he++){let[be,,ne]=Jt[he],Ee=$[be];if(!Ee)continue;let Ge=ne?F:I;Ge.has(Ee)||Ge.set(Ee,{owner:Rr(e),source:Ee,srgb:ne}),pe.maps.push({unit:he,entry:Ge.get(Ee)}),pe.mask|=1<<he}}if(!pe.count)for(let he of pe.maps)he.entry.used=!0;let D=pe.items[pe.count];D||(D={box:new Float64Array(6)},pe.items.push(D)),p&&!pe.blend&&rs(pe,D,G.id),D.matrix!==q&&(D.matrix=q,Qt(D.box,q,Q.box)),pe.count++}for(let G of R)G.items.length=G.count,!G.count&&(G.owner.free(),R.delete(G),G.table.delete(G.material));for(let G of[F,I,M])for(let[$,q]of G)q.used||(q.owner.free(),G===M&&A.delete(q),G.delete($))}function B(){let Y=!1;for(let V of A){if(V.skin){if(V.skin.gpuRevision===V.revision)continue;V.box=V.skin.gpuBounds,V.revision=V.skin.gpuRevision;for(let fe of V.sides)for(let Q of fe.values())for(let Fe of Q.items)Qt(Fe.box,Fe.matrix,V.box);Y=!0;continue}let{revision:G,positions:$,normals:q,indices:J,uvs:re}=V.mesh;if(G!==V.revision){if(Ms(G),!($ instanceof Float32Array)||$.length!==V.length||q!==void 0!==V.hasNormals||J!==V.indices||re!==V.uvs)throw TypeError("Dynamic mesh layout changed");Rs($,q,V.box);for(let fe of V.sides)for(let Q of fe.values())for(let Fe of Q.items)Qt(Fe.box,Fe.matrix,V.box);V.revision=G,Y=!0}}return Y}function j(Y,V,G=!1){for(let{unit:$,entry:q}of Y.maps)G&&$!==0||S[$]===q||(e.activeTexture(e.TEXTURE0+$),q.tex?e.bindTexture(e.TEXTURE_2D,q.tex):q.tex=_f(e,q.owner,q.source,q.srgb,V),S[$]=q)}function H(Y,V,G,$,q=0,J=!1){let re=Y.geometry,fe=re.mesh.indices.length;if(e.frontFace(Y.side^J?e.CW:e.CCW),Y.material.doubleSided?e.disable(e.CULL_FACE):e.enable(e.CULL_FACE),e.bindVertexArray(Y.vao),e.uniform1i($.skinned,re.skin?1:0),re.skin&&(e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,re.bones)),p&&$===P.u&&(e.uniform1i($.movingBones,re.movingBones?1:0),e.uniform1i($.deforming,re.deforming?1:0),re.movingBones&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,re.priorBones))),q!==Y.offset){e.bindBuffer(e.ARRAY_BUFFER,Y.buffer);for(let Q=0;Q<4;Q++)e.vertexAttribPointer(3+Q,4,e.FLOAT,!1,64,64*q+16*Q);Y.offset=q}e.drawElementsInstanced(e.TRIANGLES,fe,re.type,0,V),G.drawCalls++,G.triangles+=V*(fe/3)}function oe(Y,V,G,$){let q=Fn();q.uploadedBytes=b,b=0;let J=Y!==U||Y.revision!==N||N===void 0;if(p)for(let D of A)D.movingBones=!1,D.deforming=!D.skin&&D.mesh.revision!==D.revision;J&&O(V,Y);let re=B()||J,fe=a&&wn(G.m,G.eye,a.height);if(re||!k||G.m.some((D,he)=>D!==k[he])){let D=Es(G.m),he=ne=>Ts(ne,D),be=fe&&Fi(fe.m,a);m.length=0;for(let ne of R){if(Uf(e,ne,he,be,o,q),p&&vi(e,ne,q),!ne.blend)continue;let Ee=G.m;for(let Ge=0;Ge<ne.visible;Ge++){let tt=ne.order[Ge],We=tt.box;tt.depth=Ee[3]*We[0]+Ee[7]*We[1]+Ee[11]*We[2]+Ee[15],tt.offset=Ge,tt.group=ne,m.push(tt)}}m.sort((ne,Ee)=>Ee.depth-ne.depth),k=G.m}else if(p)for(let D of R)D.settle&&vi(e,D,q);if(e.enable(e.DEPTH_TEST),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.cullFace(e.BACK),e.colorMask(!0,!0,!0,!0),e.clearDepth(1),S.fill(null),_&&re&&R.size){L=Ai(r,R),e.bindFramebuffer(e.FRAMEBUFFER,_.target),e.viewport(0,0,s,s),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(_.id),e.uniformMatrix4fv(_.u.camera,!1,L),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.25,1);for(let D of R){if(D.blend)continue;let he=D.material.alphaMode==="MASK";he&&j(D,q,!0),e.uniform1i(_.u.textured,he&&D.mask&1?1:0),e.uniform1f(_.u.opacity,D.material.opacity??1),e.uniform1f(_.u.cutoff,he?D.material.alphaCutoff??.5:0),H(D,D.count,q,_.u)}e.disable(e.POLYGON_OFFSET_FILL),q.shadowDrawCalls=q.drawCalls,q.shadowTriangles=q.triangles}w&&(e.useProgram(P.id),w(q),q.irradianceBytes&&E?.reset());let Q=P.u;e.useProgram(P.id),e.uniform3fv(Q.sun,r),e.uniform1f(Q.ambient,i),e.uniform1f(Q.sunIntensity,t.sunIntensity);let Fe=l?u(e,P.id,Y):void 0;_&&R.size&&(e.activeTexture(e.TEXTURE0+Jt.length),e.bindTexture(e.TEXTURE_2D,_.texture),e.uniformMatrix4fv(Q.lightVP,!1,L));function Ne(D,he,be=0,ne=!1){let{color:Ee=[.8,.8,.8],metallic:Ge=0,roughness:tt=.5,emissive:We=[0,0,0],normalScale:it=1,occlusionStrength:xt=1}=D.material;j(D,q),e.uniform1i(Q.mode,D.blend?2:D.material.alphaMode==="MASK"?1:0),e.uniform1f(Q.opacity,D.material.opacity??1),e.uniform1f(Q.cutoff,D.material.alphaCutoff??.5),e.uniform1i(Q.authoredTangent,D.geometry.mesh.tangents?1:0),e.uniform1i(Q.mapMask,D.mask),D.mask&4&&e.uniform1f(Q.normalScale,it),D.mask&8&&e.uniform1f(Q.occlusionStrength,xt),e.uniform1i(Q.flatNormal,D.geometry.mesh.normals?0:1),e.uniform3fv(Q.baseColor,Ee),e.uniform3fv(Q.emission,We),e.uniform1f(Q.metal,Ge),e.uniform1f(Q.rough,tt),H(D,he,q,Q,be,ne),ne||(q.visible+=he,q.batches++)}if(a){let{width:D,height:he,bytes:be}=bn(a,e.drawingBufferWidth,e.drawingBufferHeight);q.reflectionBytes=be;let ne=g&&Ff(R);if($&&!ne&&!re&&!q.irradianceBytes&&g.matches(e.drawingBufferWidth,e.drawingBufferHeight,G.m,G.eye,Fe))q.reflectionReused=!0;else{e.activeTexture(e.TEXTURE0+Ei),v?.width!==D||v.height!==he?(x.free(),v=Af(e,x,D,he)):e.bindFramebuffer(e.FRAMEBUFFER,v.fbo),e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,D,he),e.clearColor(...t.linearBackground,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniformMatrix4fv(Q.camera,!1,fe.m),e.uniform3fv(Q.eye,fe.eye),e.uniform1i(Q.mirrorPass,1),p&&(e.uniform2f(Q.pixelSize,1/D,1/he),e.uniform2f(Q.jitterOffset,0,0));for(let Ee of R)Ee.mirrorCount&&Ne(Ee,Ee.mirrorCount,Ee.mirrorOffset,!0);q.reflectionDrawCalls=q.drawCalls-q.shadowDrawCalls,q.reflectionTriangles=q.triangles-q.shadowTriangles}e.uniform1i(Q.mirrorPass,0),e.uniformMatrix4fv(Q.mirrorVP,!1,fe.m),e.activeTexture(e.TEXTURE0+Ei),e.bindTexture(e.TEXTURE_2D,v.texture)}let pe=G.m;E?pe=E.begin(e.drawingBufferWidth,e.drawingBufferHeight,G.m,U!==Y):e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.clearColor(...E?t.linearBackground:n,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),E?.prepare(Q),e.uniformMatrix4fv(Q.camera,!1,pe),e.uniform3fv(Q.eye,G.eye);for(let D of R)D.geometry.skin&&(q.gpuSkins+=D.count),D.visible&&!D.blend&&Ne(D,D.visible);if(m.length){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1);for(let D=0;D<m.length;){let{group:he,offset:be}=m[D],ne=D+1;for(;ne<m.length&&m[ne].group===he&&m[ne].offset===be+ne-D;)ne++;Ne(he,ne-D,be),q.transparentDrawCalls++,D=ne}e.disable(e.BLEND),e.depthMask(!0)}return e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),E&&(E.end(q),e.bindVertexArray(null)),e.useProgram(null),q.instances=V.length,q.culled=q.instances-q.visible,q.meshes=M.size,q.textures=F.size+I.size,N=Y.revision,U=Y,g?.commit(e.drawingBufferWidth,e.drawingBufferHeight,G.m,G.eye,Fe),q}function me(){g?.reset(),E?.reset()}return{draw:oe,clear:z,resetHistory:me,cache:g}}function Nn(e,t={}){if(!e||typeof e.getContext!="function"||typeof e.addEventListener!="function"||typeof e.removeEventListener!="function")throw TypeError("Expected a canvas");if(!t||typeof t!="object"||Array.isArray(t))throw TypeError("Expected stage options");let{background:r=[.02,.025,.035],sun:n=[.45,.85,.4],ambient:i=.3,sunIntensity:o=1,shadows:s=!1,shadowSize:a=1024,skinning:c="gpu",lights:f,environment:l}=t;if(typeof s!="boolean"||Et(i,"ambient")<0)throw RangeError("Invalid shadows or ambient");if(c!=="gpu"&&c!=="cpu")throw TypeError("Expected gpu or cpu skinning");if(Et(o,"sunIntensity")<0)throw RangeError("Negative sunIntensity");if(![512,1024,2048,4096].includes(a))throw RangeError("Invalid shadowSize");let u=Tn(t.hdr),h=vn(t.reflection);if(h&&!u)throw RangeError("Reflection requires HDR");let d={sunIntensity:o,hdr:u,reflection:h,shadowSize:a,linearBackground:Ar(r,"background",!0).map(E=>Math.min(16384,E)),skinning:c,lights:f,environment:l,bindLights:Rn(f),atmosphere:An(t.atmosphere,s),irradiance:Mr(t.irradiance),sun:Sn(Ar(n,"sun"),"sun"),ambient:i,shadows:s,background:Ar(r,"background",!0).map(E=>{let T=Math.min(E,16384),M=Math.min(1,T*(2.51*T+.03)/(T*(2.43*T+.59)+.14));return M<.0031308?12.92*M:1.055*M**(1/2.4)-.055})},p=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0});if(!p)throw Error("Stage requires WebGL 2");let m=null,y=!1,x=p.isContextLost();function g(E){E.preventDefault(),x=!0,m=null}function v(){x=!1,m=null}e.addEventListener("webglcontextlost",g),e.addEventListener("webglcontextrestored",v);function w(E,T={}){if(y)throw Error("Stage disposed");let M=m?.cache?.reset();if(x||p.isContextLost())return Fn(!0);if(!E||typeof E.update!="function")throw TypeError("Expected a Scene");if(!T||typeof T!="object"||Array.isArray(T))throw TypeError("Expected a camera");if(!(e.width>0&&e.height>0&&p.drawingBufferWidth>0&&p.drawingBufferHeight>0))throw RangeError("Empty stage dimensions");d.irradiance&&Mr(d.irradiance);let R=St(T,p.drawingBufferWidth/p.drawingBufferHeight),A=c==="gpu"&&E[Gt]?E[Gt]():E.update();if(!Array.isArray(A))throw TypeError("Expected scene render items");try{m??=Lf(p,d);let S=m.draw(E,A,R,M);return p.isContextLost()?Fn(!0):S}catch(S){if(m?.clear(),m=null,p.isContextLost())return Fn(!0);throw S}}function b(){y||(y=!0,e.removeEventListener("webglcontextlost",g),e.removeEventListener("webglcontextrestored",v),m?.clear(),m=null)}return{draw:w,dispose:b,resetHistory:()=>m?.resetHistory()}}var Pf=[0,0,0];function er(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" must have three coordinates");let r=[e[0],e[1],e[2]];if(!r.every(Number.isFinite))throw TypeError(t+" must be finite");return r}function As(e){if(typeof e!="string"||!e.trim())throw TypeError("Expected nonempty collider id")}function Fs(e,t){let r=[0,0,0];return r[e]=t,r}function Is(e,t){return e.id<t.id?-1:e.id>t.id?1:0}function Si(e){let t=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(let s of e)for(let a=0;a<3;a++)t[a]=Math.min(t[a],s.min[a]),r[a]=Math.max(r[a],s.max[a]);if(e.length<=4)return{min:t,max:r,boxes:e};let n=0;for(let s=1;s<3;s++)r[s]-t[s]>r[n]-t[n]&&(n=s);let i=s=>s.min[n]*.5+s.max[n]*.5;e.sort((s,a)=>i(s)-i(a)||Is(s,a));let o=e.length>>1;return{min:t,max:r,left:Si(e.slice(0,o)),right:Si(e.slice(o))}}function Ii(e,t,r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e.min[a]-r[a]-t[a],f=e.max[a]+r[a]-t[a];if(n[a]===0){if(c>0||f<0)return 1/0}else{let l=c/n[a],u=f/n[a];if(o=Math.max(o,Math.min(l,u)),s=Math.min(s,Math.max(l,u)),o>s)return 1/0}}return o}function zf(e,t,r,n,i,o){let s=-1/0,a=1/0,c=0,f=-1,l=-1;for(let u=0;u<3;u++){let h=e.min[u]-r[u],d=e.max[u]+r[u];if(!Number.isFinite(h)||!Number.isFinite(d))throw RangeError("Collider expansion overflow");let p=n[u],m=t[u];if(!o){let g=8*Number.EPSILON*Math.max(Math.abs(m),r[u]);Math.abs(m-h)<=g?m=h:Math.abs(m-d)<=g&&(m=d)}if(o&&l<0&&(m===h||m===d)&&(l=u),p===0){if(o?m<h||m>d:m<=h||m>=d)return null;continue}let y=((p>0?h:d)-m)/p,x=((p>0?d:h)-m)/p;if(y>s?(s=y,c=1<<u):y===s&&(c|=1<<u),x<a&&(a=x,f=u),s>i||a<0||(o?s>a:s>=a))return null}if(o){if(s<=0&&l>=0)return{t:0,axis:l,sign:t[l]===e.min[l]?-1:1};if(s<0)return a>i||!Number.isFinite(a)?null:{t:a,axis:f,sign:Math.sign(n[f])};if(!Number.isFinite(s))return null;let u=c&1?0:c&2?1:2;return{t:s,axis:u,sign:-Math.sign(n[u])}}if(a<=0)return null;if(s<0)throw RangeError("Initial overlap with collider "+e.id);return{t:s,axes:c}}var jt=class{#e=new Map;#t=null;#r={nodesVisited:0,boxesTested:0,rebuilds:0};get size(){return this.#e.size}get stats(){return{...this.#r}}add(t){let r=t?.id;if(As(r),this.#e.has(r))throw RangeError("Duplicate collider "+r);let n=er(t.min,"min"),i=er(t.max,"max");if(n.some((o,s)=>o>=i[s]))throw RangeError("Expected min < max on each axis");return this.#e.set(r,{id:r,min:n,max:i}),this.#t=null,this}remove(t){return As(t),this.#e.delete(t)?(this.#t=null,!0):!1}clear(){this.#e.clear(),this.#t=null}#n(){this.#r.nodesVisited=this.#r.boxesTested=0,!this.#t&&this.size&&(this.#t=Si([...this.#e.values()]),this.#r.rebuilds++)}#o(t,r,n,i,o=!1){let s=[],a=this.#r,c=o?r:r.map((l,u)=>l+16*Number.EPSILON*Math.max(Math.abs(t[u]),l));function f(l){if(a.nodesVisited++,l.boxes){for(let m of l.boxes){a.boxesTested++;let y=zf(m,t,r,n,i,o);y&&(y.t<i&&(i=y.t,s.length=0),s.push({...y,box:m}))}return}let u=l.left,h=l.right,d=Ii(u,t,c,n,i),p=Ii(h,t,c,n,i);p<d&&([u,h]=[h,u],[d,p]=[p,d]),d!==1/0&&d<=i&&f(u),p!==1/0&&p<=i&&f(h)}return this.#t&&Ii(this.#t,t,c,n,i)!==1/0&&f(this.#t),s.length>1&&s.sort((l,u)=>Is(l.box,u.box)),s}raycast(t,r,n=1/0){let i=er(t,"origin"),o=er(r,"direction");if(!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Invalid maxDistance");let s=Math.hypot(...o);if(!s||!Number.isFinite(s))throw RangeError("Invalid direction length");for(let f=0;f<3;f++)o[f]/=s;this.#n();let a=this.#o(i,Pf,o,n,!0)[0];if(!a)return null;let c=i.map((f,l)=>f+o[l]*a.t);return c[a.axis]=(a.sign<0?a.box.min:a.box.max)[a.axis],{id:a.box.id,normal:Fs(a.axis,a.sign),point:c,distance:a.t}}#s(t,r,n){let i=t.slice(),o=n.slice(),s=[];for(let a=0;a<3;a++){let c=this.#o(i,r,o,1),f=c.length?c[0].t:1;for(let u=0;u<3;u++)i[u]+=o[u]*f;if(!c.length)break;let l=0;for(let{box:u,axes:h}of c){l|=h;for(let d=0;d<3;d++)if(h&1<<d){let p=-Math.sign(o[d]);i[d]=p<0?u.min[d]-r[d]:u.max[d]+r[d],s.push({id:u.id,normal:Fs(d,p)})}}for(let u=0;u<3;u++)o[u]=l&1<<u?0:o[u]*(1-f);if(!o.some(Boolean))break}return{position:i,contacts:s}}#a(t,r){return this.#o(t,r,[0,-1,0],0).length>0}move(t,r,n,i={}){let o=er(t,"center"),s=er(r,"halfExtents"),a=er(n,"delta");if(s.some(l=>l<=0))throw RangeError("Expected positive halfExtents");if(!i||typeof i!="object"||Array.isArray(i))throw TypeError("Expected move options");let{stepHeight:c=0}=i;if(!Number.isFinite(c)||c<0)throw RangeError("Invalid stepHeight");if(o.some((l,u)=>!Number.isFinite(Math.abs(l)+s[u]+Math.abs(a[u])+(u===1?c:0))))throw RangeError("Movement overflow");this.#n();let f=this.#s(o,s,a);if(c>0&&a[1]<=0&&f.contacts.some(l=>!l.normal[1])&&this.#a(o,s)){let l=this.#s(o,s,[0,c,0]),u=this.#s(l.position,s,[a[0],0,a[2]]),h=this.#s(u.position,s,[0,o[1]-l.position[1]+a[1],0]),d=h.position,p=Math.max(Math.abs(a[0]),Math.abs(a[2]));(d[0]-f.position[0])*(a[0]/p)+(d[2]-f.position[2])*(a[2]/p)>0&&this.#a(d,s)&&(f={position:d,contacts:[...l.contacts,...u.contacts,...h.contacts]})}return{...f,grounded:this.#a(f.position,s)}}};function Us(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function _s(e){return Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array}function Bf({path:e,times:t,values:r,interpolation:n="LINEAR"}){let i=e==="weights"?r?.length/(t.length*(n==="CUBICSPLINE"?3:1)):e==="rotation"?4:3;if(!Number.isInteger(i)||i<1||i>64)throw RangeError("Invalid morph weight width (expected 1 to 64)");if(!["position","rotation","scale","weights"].includes(e))throw RangeError("Unsupported scene track path");let o=n==="CUBICSPLINE",s=o?i*3:i;if(!o&&n!=="STEP"&&n!=="LINEAR")throw RangeError("Unsupported interpolation");if(!_s(r)||r.length!==t.length*s)throw RangeError("Invalid key value count");let a=new Float64Array(t.length),c=new Float32Array(r.length);for(let f=0;f<a.length;f++){let l=t[f];if(!Number.isFinite(l)||l<0||f>0&&l<=a[f-1])throw RangeError("Key times must be finite, nonnegative and strictly increasing");a[f]=l;let u=f*s+(o?i:0);for(let h=f*s;h<(f+1)*s;h++){let d=r[h];if(!Number.isFinite(d)||!Number.isFinite(Math.fround(d)))throw RangeError("Invalid key value");if(c[h]=d,e==="scale"&&h>=u&&h<u+i&&(!c[h]||f&&n==="LINEAR"&&Math.sign(c[h])!==Math.sign(c[h-i])))throw RangeError("Scale may not reach or cross zero")}if(e==="rotation"){let h=Math.hypot(c[u],c[u+1],c[u+2],c[u+3]);if(Math.abs(h-1)>.001)throw RangeError("Expected unit rotation quaternion");for(let d=u;d<u+4;d++)c[d]/=h}}return{path:e,time:a,keys:c,width:i,interpolation:n,stride:s}}function Ni({path:e,time:t,keys:r,width:n,interpolation:i,stride:o},s,a){let c=0,f=t.length;for(;f-c>1;){let m=c+f>>1;t[m]<=s?c=m:f=m}let l=i==="CUBICSPLINE",u=c*o+(l?n:0),h=u+o;if(i==="STEP"||f===t.length||s<=t[c]){for(let m=0;m<n;m++)a[m]=r[u+m];return}let d=t[f]-t[c],p=(s-t[c])/d;if(l){let m=p,y=1-m,x=(1+2*m)*y*y,g=m*y*y*d,v=m*m*(3-2*m),w=-m*m*y*d;for(let b=0;b<n;b++)if(a[b]=x*r[u+b]+g*r[u+n+b]+v*r[h+b]+w*r[h-n+b],!Number.isFinite(a[b])||e==="scale"&&a[b]===0)throw RangeError("Singular or non-finite cubic pose");if(e==="rotation"){let b=Math.hypot(a[0],a[1],a[2],a[3]);if(!(b>0))throw RangeError("Cubic rotation collapsed to zero");for(let E=0;E<4;E++)a[E]/=b}return}if(e==="rotation")Us(a,0,r,u,r,h,p);else for(let m=0;m<n;m++)a[m]=(1-p)*r[u+m]+p*r[h+m]}var ks=Symbol("channels"),Gr=Symbol("prepareWeights");function Ui(e,t,r){if(r.weights){if(!e[Gr])throw RangeError("Missing morph binding "+t);e[Gr](t,r.weights)}}function _i(e,t,r){if(!Number.isFinite(e)||typeof r!="boolean")throw RangeError("Invalid playback time or loop flag");if(!r||!t)return Math.min(t,Math.max(0,e));let n=e%t;return n<0&&(n+=t),n===t||n===0?0:n}var Xt=class{#e=new Map;#t=0;#r;constructor(t,{name:r=""}={}){if(typeof r!="string"||!Array.isArray(t)||!t.length||t.length>16384)throw TypeError("Expected named scene clip with 1 to 16384 tracks");this.#r=r;let n=1e6;for(let i of t){let{node:o,times:s}=i;if(typeof o!="string"||!o.trim())throw TypeError("Invalid target node");if(!_s(s)||!s.length||(n-=i.path==="weights"?i.values?.length:s.length*(i.interpolation==="CUBICSPLINE"?3:1))<0)throw RangeError("Invalid key count or exceeded 1000000 keys");let a=Bf(i),c=this.#e.get(o);if(c||(c={tracks:[],patch:{}},this.#e.set(o,c)),Object.hasOwn(c.patch,a.path))throw RangeError("Duplicate animation channel");c.patch[a.path]=new Float32Array(a.width),c.tracks.push(a),this.#t=Math.max(this.#t,a.time[a.time.length-1])}}get duration(){return this.#t}get name(){return this.#r}get[ks](){return this.#e}seek(t,r,{loop:n=!1}={}){let i=_i(r,this.#t,n);for(let[o,{tracks:s,patch:a}]of this.#e){if(!t.has(o))throw RangeError("Missing animation target "+o);for(let c of s)Ni(c,i,a[c.path]);Ui(t,o,a)}for(let[o,{patch:s}]of this.#e)t.set(o,s);return i}};function Df(e,t,r,n){let i=new Map;for(let[o,s]of r??[]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a={patch:{},parts:new Map};for(let[c,f]of s.parts){if(!f.track&&!n)continue;let l=f.out.slice(),u={base:f.base,from:n?null:f.track,track:null,start:l,out:l.slice(),mixed:l.slice()};a.patch[c]=u.mixed,a.parts.set(c,u)}a.parts.size&&i.set(o,a)}for(let[o,{tracks:s}]of t[ks]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a=e.get(o),c=i.get(o)??{patch:{},parts:new Map};for(let f of s){let l=f.path;if(l==="weights"&&a.weights?.length!==f.width)throw RangeError("Invalid morph weight width at "+o);if(!c.parts.has(l)){let h=a[l],d=new Float32Array(h);c.parts.set(l,{base:h,from:null,start:d.slice(),out:d,mixed:d.slice()})}let u=c.parts.get(l);u.track=f,c.patch[l]=u.mixed}i.set(o,c)}return i}function Ss(e,t,r,n,i){for(let[o,s]of t){if(!e.has(o))throw RangeError("Missing animation target "+o);for(let[a,c]of s.parts){let{from:f,track:l,base:u,start:h,mixed:d}=c;if(l?Ni(l,r,d):d.set(u),i<1){if(f&&Ni(f,n,h),a==="rotation")Us(d,0,h,0,d,0,i);else for(let p=0;p<d.length;p++)if(d[p]=(1-i)*h[p]+i*d[p],a==="scale"&&d[p]===0)throw RangeError("Blended scale is zero")}}Ui(e,o,s.patch)}for(let[o,s]of t){e.set(o,s.patch);for(let[a,c]of s.parts)c.out.set(c.mixed),i===1&&(c.from=null,c.track||(s.parts.delete(a),delete s.patch[a]));s.parts.size||t.delete(o)}}function Ns(e,t){return _i(e.t+t*e.speed,e.clip.duration,e.loop)}var Un=class{#e;#t;#r;#n;#o=0;#s=0;constructor(t){if(typeof t?.get!="function"||typeof t?.set!="function"||typeof t?.has!="function")throw TypeError("Expected a scene");this.#e=t}get clip(){return this.#t?.clip??null}get time(){return this.#t?.t??0}get fading(){return this.#o<this.#s}get done(){let t=this.#t;return!t||!t.loop&&!this.fading&&(t.speed<0?t.t===0:t.t===t.clip.duration)}play(t,{fade:r=0,speed:n=1,at:i=n<0?t?.duration:0,loop:o=!0}={}){if(!(t instanceof Xt))throw TypeError("Expected a SceneClip");if(!Number.isFinite(r)||r<0||!Number.isFinite(n))throw RangeError("Invalid fade or speed");let s=_i(i,t.duration,o),a=Df(this.#e,t,this.#n,this.fading),c=r&&!this.fading?this.#t:null;return Ss(this.#e,a,s,c?.t??0,r?0:1),this.#t={clip:t,t:s,speed:n,loop:o},this.#r=c,this.#n=a,this.#o=0,this.#s=r,this}advance(t){if(!Number.isFinite(t)||t<0)throw RangeError("Expected elapsed seconds");if(!this.#t||!t||this.done)return this;let r=Ns(this.#t,t),n=Math.min(this.#o+t,this.#s),i=this.#s?n/this.#s:1,o=this.#r&&i<1?Ns(this.#r,t):0;return Ss(this.#e,this.#n,r,o,i),this.#o=n,this.#t.t=r,i===1?this.#r=null:this.#r&&(this.#r.t=o),this}stop({restore:t=!1}={}){if(t&&this.#n){for(let[r,n]of this.#n){if(!this.#e.has(r))throw RangeError("Missing animation target "+r);Ui(this.#e,r,{weights:n.parts.get("weights")?.base})}for(let[r,n]of this.#n){let i={};for(let[o,s]of n.parts)i[o]=s.base;this.#e.set(r,i)}}return this.#n=this.#t=this.#r=null,this.#s=this.#o=0,this}};var rr=1024*1024;function C(e,t,r="invalid value"){if(!e)throw new Error(`GLB ${t}: ${r}`)}function _n(e,t){return C(e!==null&&typeof e=="object"&&!Array.isArray(e),t,"expected object"),e}function Pe(e,t){return _n(e,t),C(e.extensions===void 0,t,"unsupported extensions"),e}function Ce(e,t){return C(Array.isArray(e)&&e.length<=1e5,t,"expected array of at most 100000 entries"),e}function Nt(e,t,r=4294967295){return C(Number.isSafeInteger(e)&&e>=0&&e<=r,t,"integer out of range"),e}function Ie(e,t,r){return e[Nt(t,r,e.length-1)]}function mt(e,t,r,n=!1){return C(Array.isArray(e)&&e.length===t&&e.every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&(!n||i>=0&&i<=1)),r,"invalid vector"),e}function ve(e,t){return e===void 0?t:e}function Vr(e,t,r){for(let n of t)C(e[n]===void 0,r+"."+n,"unsupported feature")}function Cf(e){C(e instanceof ArrayBuffer&&e.byteLength>=32&&e.byteLength<=128*rr,"header","expected ArrayBuffer up to 128 MiB");let t=new DataView(e),r=h=>t.getUint32(h,!0);C(r(0)===1179937895&&r(4)===2&&r(8)===t.byteLength,"header","expected binary glTF 2.0");let n=r(12),i=n+28;C(n%4===0&&n<=8*rr&&i<=t.byteLength&&r(16)===1313821514,"JSON chunk");let o=r(i-8);C(o%4===0&&o+i===t.byteLength&&r(i-4)===5130562,"BIN chunk");let s;try{let h=new TextDecoder("utf-8",{fatal:!0});s=JSON.parse(h.decode(new Uint8Array(e,20,n)))}catch{C(!1,"JSON chunk","invalid UTF-8 or JSON")}_n(s,"document");let a=Pe(s.asset,"asset");C(a.version==="2.0"&&ve(a.minVersion,"2.0")==="2.0","asset.version","expected 2.0"),Vr(s,["cameras"],"document");let c=qf(s);C(Ce(s.buffers,"buffers").length===1,"buffers","expected exactly one embedded buffer");let f=Pe(s.buffers[0],"buffers[0]");C(f.uri===void 0,"buffers[0].uri","external buffers unsupported");let l=Nt(f.byteLength,"buffers[0].byteLength",o);C(l>0&&o-l<=3,"BIN chunk","invalid buffer length");for(let h=l;h<o;h++)C(t.getUint8(i+h)===0,"BIN padding");let u=Ce(s.bufferViews,"bufferViews").map((h,d)=>{let p="bufferViews["+d+"]",{buffer:m,byteLength:y,byteOffset:x=0,byteStride:g,target:v}=Pe(h,p);return C(m===0&&Nt(y,p)>0&&Nt(x,p)+y<=l,p,"buffer view out of bounds"),g!==void 0&&C(Nt(g,p,252)>=4&&g%4===0,p+".byteStride"),C(v===void 0||v===34962||v===34963,p+".target"),{data:new DataView(t.buffer,i+x,y),byteStride:g,target:v}});return{doc:s,views:u,definitions:c}}function Of(e,t,r,n){let i=192*rr;function o(x,g){return i-=x.BYTES_PER_ELEMENT*g,C(i>=0,"geometry","decoded geometry exceeds 192 MiB"),new x(g)}let s=Ce(e.accessors,"accessors").map((x,g)=>{let v="accessors["+g+"]",{type:w,count:b,componentType:E,normalized:T=!1,byteOffset:M=0,bufferView:R}=Pe(x,v);Vr(x,["sparse"],v);let{data:A,byteStride:S,target:F}=Ie(t,R,v+".bufferView"),I=w==="SCALAR"&&E!==5126,U=w==="VEC2",N=w==="SCALAR"?1:U?2:w==="VEC4"?4:w==="MAT4"?16:3,k=E===5121||E===5123,L=w==="VEC4"&&k&&T===!1;C(I?(k||E===5125)&&T===!1:["SCALAR","VEC2","VEC3","VEC4","MAT4"].includes(w)&&(E===5126&&T===!1||L||(U||w==="VEC4")&&k&&T===!0),v,"unsupported accessor type or normalization"),C(F===void 0||F===(I?34963:34962),v,"wrong bufferView target");let P=E===5121?1:E===5123?2:4,_=S===void 0?P*N:S;C(Nt(b,v)>0&&Nt(M,v)%P===0&&(A.byteOffset+M)%P===0,v,"invalid count or alignment"),C(I?S===void 0:_%4===0&&M%4===0,v,"invalid byteStride or attribute alignment"),C(_>=N*P&&M+(b-1)*_+N*P<=A.byteLength,v,"accessor out of bounds"),x.min!==void 0&&mt(x.min,N,v+".min"),x.max!==void 0&&mt(x.max,N,v+".max");let z=o(I?P===4?Uint32Array:Uint16Array:L?P===1?Uint8Array:Uint16Array:Float32Array,b*N),O=2**(8*P)-1,B=-1;for(let j=0,H=0;j<b;j++){let oe=M+j*_;for(let me=0;me<N;me++){let Y=oe+me*P,V=E===5126?A.getFloat32(Y,!0):P===4?A.getUint32(Y,!0):P===2?A.getUint16(Y,!0):A.getUint8(Y);C(Number.isFinite(V),v,"non-finite component"),I&&C(V!==O,v,"invalid primitive restart index"),(I||L)&&(B=Math.max(B,V)),z[H++]=T?V/O:V}}return{type:w,count:b,out:z,max:B,index:I,joint:L,normalized:T,target:F,byteStride:S}}),a=new Set,c=new Set,f=new Set,l=new Set,u=16e6,h=384*rr,d=new Map,p={color:[1,1,1],opacity:1,alphaMode:"OPAQUE",alphaCutoff:.5,metallic:1,roughness:1};function m(x,g){Pe(x,g),C(ve(x.mode,4)===4,g+".mode","only TRIANGLES supported");let v=Pe(x.attributes,g+".attributes");for(let N of Object.keys(v))C(["POSITION","NORMAL","TANGENT","TEXCOORD_0","JOINTS_0","WEIGHTS_0"].includes(N),g+"."+N,"unsupported vertex attribute");let w=Ie(s,v.POSITION,g+".POSITION");C(w.type==="VEC3"&&w.count>=3,g+".POSITION","expected at least three VEC3 positions");let b=x.material===void 0?p:Ie(r,x.material,g+".material");C(!n.has(b)||v.TEXCOORD_0!==void 0,g,"texture requires TEXCOORD_0");let E=v.NORMAL===void 0?null:Ie(s,v.NORMAL,g+".NORMAL"),T=v.TANGENT===void 0?null:Ie(s,v.TANGENT,g+".TANGENT"),M=v.TEXCOORD_0===void 0?null:Ie(s,v.TEXCOORD_0,g+".TEXCOORD_0"),R=x.indices===void 0?null:Ie(s,x.indices,g+".indices");if(E&&(C(E.type==="VEC3"&&E.count===w.count,g+".NORMAL"),!a.has(E))){let N=E.out;for(let k=0;k<N.length;k+=3)C(Math.abs(N[k]*N[k]+N[k+1]*N[k+1]+N[k+2]*N[k+2]-1)<.004,g+".NORMAL","expected unit normals");a.add(E)}if(T&&(C(E&&T.type==="VEC4"&&!T.normalized&&!T.joint&&T.count===w.count,g+".TANGENT","expected NORMAL and a float VEC4 tangent per vertex"),!c.has(T))){let N=T.out;for(let k=0;k<N.length;k+=4)C(Math.abs(Math.hypot(N[k],N[k+1],N[k+2])-1)<=.001&&Math.abs(N[k+3])===1,g+".TANGENT","expected unit tangents with handedness +1 or -1");c.add(T)}M&&C(M.type==="VEC2"&&M.count===w.count,g+".TEXCOORD_0"),R&&C(R.index&&R.max<w.count,g+".indices","invalid index"),C((R?R.count:w.count)%3===0,g,"incomplete triangle");let A;if(v.JOINTS_0!==void 0||v.WEIGHTS_0!==void 0){let N=Ie(s,v.JOINTS_0,g+".JOINTS_0"),k=Ie(s,v.WEIGHTS_0,g+".WEIGHTS_0");if(C(N.joint&&N.count===w.count,g+".JOINTS_0","expected unsigned byte or short VEC4 per vertex"),C(k.type==="VEC4"&&!k.joint&&k.count===w.count,g+".WEIGHTS_0","expected float or normalized unsigned VEC4 per vertex"),!f.has(k)){let P=k.out;for(let _=0;_<P.length;_+=4){let z=P[_]+P[_+1]+P[_+2]+P[_+3];C(P[_]>=0&&P[_+1]>=0&&P[_+2]>=0&&P[_+3]>=0&&Math.max(P[_],P[_+1],P[_+2],P[_+3])<=1&&Math.abs(z-1)<(k.normalized?1e-6:.001),g+".WEIGHTS_0","expected nonnegative weights summing to one")}f.add(k)}let L=v.JOINTS_0+"/"+v.WEIGHTS_0;if(!l.has(L)){u-=w.count,C(u>=0,g,"skin accessor pairs exceed 16000000 vertices");let P=k.out,_=N.out;for(let z=0;z<P.length;z+=4)for(let O=z+1;O<z+4;O++)if(P[O])for(let B=z;B<O;B++)P[B]&&_[B]===_[O]&&C(!1,g+".JOINTS_0","duplicate nonzero joint influence at vertex "+z/4);l.add(L)}A={jointIndices:N.out,weights:k.out,max:N.max}}let S=[v.POSITION,v.NORMAL,v.TANGENT,v.TEXCOORD_0,x.indices].join("/"),F=d.get(S);if(!F){let N=R?R.out:o(w.count<=65535?Uint16Array:Uint32Array,w.count);if(!R)for(let k=0;k<N.length;k++)N[k]=k;F={positions:w.out,indices:N},E&&(F.normals=E.out),T&&(F.tangents=T.out),M&&(F.uvs=M.out),h-=F.positions.byteLength+F.indices.byteLength+(F.normals?.byteLength??0)+(F.tangents?.byteLength??0)+(F.uvs?.byteLength??0),C(h>=0,g,"distinct mesh layouts exceed 384 MiB"),d.set(S,F)}let I=Ce(ve(x.targets,[]),g+".targets");C(I.length<=64&&(x.targets===void 0||I.length),g+".targets","expected 1 to 64 morph targets");let U=I.map((N,k)=>{let L=g+".targets["+k+"]",P=Object.keys(Pe(N,L));C(P.length,L,"empty morph target");let _={};for(let z of P){C(["POSITION","NORMAL","TANGENT"].includes(z)&&v[z]!==void 0,L,"unsupported or missing base attribute "+z);let O=Ie(s,N[z],L+"."+z);C(O.type==="VEC3"&&O.count===w.count,L,"expected a VEC3 morph delta per vertex"),_[z.toLowerCase()+"s"]=O.out}return _});return{mesh:F,material:b,influences:A,deltas:U}}return{layouts:Ce(e.meshes,"meshes").map((x,g)=>{let v="meshes["+g+"]";Pe(x,v);let w=Ce(x.primitives,v+".primitives");C(w.length,v,"empty mesh");let b=w.map((M,R)=>m(M,v+".primitives["+R+"]")),E=-1;for(let M of b){if(!M.influences){E=null;break}E=Math.max(E,M.influences.max)}let T=b[0].deltas.length;return C(b.every(M=>M.deltas.length===T),v,"inconsistent morph target count"),x.weights!==void 0&&(C(T,v+".weights","missing morph targets"),mt(x.weights,T,v+".weights")),{parts:b,maxJoint:E,width:T,weights:x.weights}}),accessors:s}}function Gf(e,t,r){let n=e.byteLength;if(t==="image/png")return C(n>=33&&e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(8)===13&&e.getUint32(12)===1229472850,r,"invalid PNG header"),[e.getUint32(16),e.getUint32(20)];C(t==="image/jpeg"&&n>4&&e.getUint16(0)===65496,r,"expected embedded PNG or JPEG");for(let i=2;i+4<n;){for(C(e.getUint8(i++)===255,r,"invalid JPEG marker");i<n&&e.getUint8(i)===255;)i++;if(i+3>n)break;let o=e.getUint8(i++),s=e.getUint16(i);if(C(s>=2&&i+s<=n,r,"invalid JPEG segment"),o===192||o===193||o===194)return C(s>=8,r,"invalid JPEG frame"),[e.getUint16(i+5),e.getUint16(i+3)];if(o===218||o===217)break;i+=s}C(!1,r,"unsupported JPEG frame")}function Vf(e,t,r){let n=33554432,i=128*rr,o=Ce(ve(e.images,[]),"images").map((l,u)=>{let h="images["+u+"]",{bufferView:d,mimeType:p,uri:m}=Pe(l,h);C(m===void 0,h,"image URIs unsupported"),C(r,h,"embedded textures require async loadModel()");let{data:y,byteStride:x,target:g}=Ie(t,d,h+".bufferView");C(x===void 0&&g===void 0,h,"invalid image bufferView"),i-=y.byteLength,C(i>=0,h,"encoded images exceed 128 MiB");let[v,w]=Gf(y,p,h);return n-=v*w,C(v&&w&&v<=8192&&w<=8192&&n>=0,h,"image dimensions exceed limits"),{data:y,width:v,height:w,mimeType:p,path:h,id:u}}),s=Ce(ve(e.samplers,[]),"samplers");s.forEach((l,u)=>{let h="samplers["+u+"]";Pe(l,h),C(ve(l.wrapS,10497)===10497&&ve(l.wrapT,10497)===10497&&ve(l.minFilter,9987)===9987&&ve(l.magFilter,9729)===9729,h,"unsupported sampler; expected repeat and linear mipmapped filtering")});let a=Ce(ve(e.textures,[]),"textures").map((l,u)=>{let h="textures["+u+"]";return Pe(l,h),l.sampler!==void 0&&Ie(s,l.sampler,h+".sampler"),Ie(o,l.source,h+".source")}),c=new Map;return{materials:Ce(ve(e.materials,[]),"materials").map((l,u)=>{let h="materials["+u+"]";Pe(l,h);let{alphaMode:d="OPAQUE",alphaCutoff:p=.5}=l;C(["OPAQUE","MASK","BLEND"].includes(d),h+".alphaMode","expected OPAQUE, MASK or BLEND"),C(Number.isFinite(p)&&p>=0&&p<=1,h+".alphaCutoff","expected a number in [0, 1]");let m=Pe(ve(l.pbrMetallicRoughness,{}),h+".pbrMetallicRoughness"),y=mt(ve(m.baseColorFactor,[1,1,1,1]),4,h+".baseColorFactor",!0),[x,g]=mt([ve(m.metallicFactor,1),ve(m.roughnessFactor,1)],2,h+".metallicFactor/roughnessFactor",!0),v=mt(ve(l.emissiveFactor,[0,0,0]),3,h+".emissiveFactor",!0),w=ve(l.doubleSided,!1);C(typeof w=="boolean",h+".doubleSided");let b={color:y.slice(0,3),opacity:y[3],alphaMode:d,alphaCutoff:p,metallic:x,roughness:g,emissive:v,doubleSided:w},E=[];for(let[T,M]of[[m,"baseColorTexture"],[m,"metallicRoughnessTexture"],[l,"normalTexture"],[l,"occlusionTexture"],[l,"emissiveTexture"]]){if(T[M]===void 0)continue;let R=h+"."+M,A=Pe(T[M],R);if(C(ve(A.texCoord,0)===0,R,"only TEXCOORD_0 is supported"),M==="normalTexture"){let S=ve(A.scale,1);C(Number.isFinite(S)&&Number.isFinite(Math.fround(S)),R+".scale"),b.normalScale=S}if(M==="occlusionTexture"){let S=ve(A.strength,1);C(Number.isFinite(S)&&S>=0&&S<=1,R+".strength"),b.occlusionStrength=S}E.push({key:M,image:Ie(a,A.index,R+".index")})}return E.length&&c.set(b,E),b}),bindings:c}}function jf(e,t){if(e.matrix===void 0){let d=mt(ve(e.translation,[0,0,0]),3,t+".translation"),p=mt(ve(e.scale,[1,1,1]),3,t+".scale"),m=mt(ve(e.rotation,[0,0,0,1]),4,t+".rotation");return C(p.every(y=>Math.fround(y)!==0),t+".scale","zero scale"),C(Math.abs(Math.hypot(...m)-1)<.001,t+".rotation","expected unit quaternion"),{position:d,scale:p,rotation:m}}Vr(e,["translation","rotation","scale"],t+".matrix");let r=mt(e.matrix,16,t+".matrix");C(r[3]===0&&r[7]===0&&r[11]===0&&r[15]===1,t+".matrix","expected affine transform");let n=[0,4,8].map(d=>Math.hypot(r[d],r[d+1],r[d+2]));C(n.every(d=>Math.fround(d)>0&&Number.isFinite(Math.fround(d))),t+".matrix","invalid scale");let i=n.map((d,p)=>r.slice(4*p,4*p+3).map(m=>m/d)),o=(d,p)=>d[0]*p[0]+d[1]*p[1]+d[2]*p[2],[s,a,c]=i;C(Math.max(Math.abs(o(s,a)),Math.abs(o(s,c)),Math.abs(o(a,c)))<1e-5,t+".matrix","shear unsupported");let f=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(o(s,f)<0){n[0]*=-1;for(let d=0;d<3;d++)s[d]*=-1}let l=s[0]+a[1]+c[2],u;if(l>0)u=[a[2]-c[1],c[0]-s[2],s[1]-a[0],1+l];else{let d=s[0]>=a[1]&&s[0]>=c[2]?0:a[1]>=c[2]?1:2,p=(d+1)%3,m=(d+2)%3;u=[0,0,0,i[p][m]-i[m][p]],u[d]=1+2*i[d][d]-l,u[p]=i[d][p]+i[p][d],u[m]=i[d][m]+i[m][d]}let h=Math.hypot(...u);return{position:r.slice(12,15),scale:n,rotation:u.map(d=>d/h)}}function Xf(e,t,r){let n=new Set;return Ce(ve(e.skins,[]),"skins").map((i,o)=>{let s="skins["+o+"]",{joints:a,skeleton:c,inverseBindMatrices:f}=Pe(i,s);C(Ce(a,s+".joints").length>0&&a.length<=65536&&new Set(a).size===a.length,s+".joints","expected 1 to 65536 unique joints");let l=Ie(t,a[0],s+".joints"),u=Ie(t,ve(c,l.root),s+".skeleton");for(let d of a){let p=Ie(t,d,s+".joints");C(p.start>=u.start&&p.start<u.end,s+".skeleton","joints must share a common root under the skeleton")}let h;if(f!==void 0){let d=s+".inverseBindMatrices",p=Ie(r,f,d);if(C(p.type==="MAT4"&&p.count>=a.length&&p.target===void 0&&p.byteStride===void 0,d,"expected tightly packed float MAT4 per joint"),!n.has(p)){try{gi(p.out)}catch(m){throw new Error("GLB "+d+": "+m.message,{cause:m})}n.add(p)}h=p.out.subarray(0,16*a.length)}return{root:l.root,joints:a,inverseBindMatrices:h}})}var tr="KHR_lights_punctual";function zs(e,t){let r=e.extensions;if(r===void 0)return;let n=Object.keys(_n(r,t+".extensions"));return C(n.length===1&&n[0]===tr,t+".extensions","unsupported extensions"),Pe(r[tr],t+".extensions."+tr)}function qf(e){for(let i of["extensionsUsed","extensionsRequired"]){if(e[i]===void 0)continue;let o=Ce(e[i],i);C(o.length===1&&o[0]===tr,i,"unsupported or duplicate extension")}let t=zs(e,"document");if(!t&&!e.extensionsUsed&&!e.extensionsRequired)return[];C(e.extensionsUsed!==void 0,"extensionsUsed","missing "+tr);let r="extensions."+tr+".lights",n=Ce(t?.lights,r);return C(n.length,r,"empty light list"),n.map((i,o)=>{let s=r+"["+o+"]",{type:a,color:c=[1,1,1],intensity:f=1,range:l,spot:u}=Pe(i,s);C(["directional","point","spot"].includes(a),s+".type"),mt(c,3,s+".color",!0),C(Number.isFinite(f)&&Number.isFinite(Math.fround(f))&&f>=0,s+".intensity");let h={type:a,color:c,intensity:f};if(l!==void 0&&(C(a!=="directional"&&Number.isFinite(l)&&Number.isFinite(Math.fround(l))&&Math.fround(l)>0,s+".range"),h.range=l),a==="spot"){let{innerConeAngle:d=0,outerConeAngle:p=Math.PI/4}=Pe(u,s+".spot");C(Number.isFinite(d)&&Number.isFinite(p)&&d>=0&&d<p&&p<=Math.PI/2,s+".spot","expected 0 <= innerConeAngle < outerConeAngle <= pi/2"),h.innerConeAngle=d,h.outerConeAngle=p}else Vr(i,["spot"],s);return h})}function Wf(e,t,r,n,i){let o=[],s=Ce(e.nodes,"nodes"),a=new Int32Array(s.length).fill(-1),c=s.map((I,U)=>{let N="nodes["+U+"]";Vr(_n(I,N),["camera"],N);let k=zs(I,N),L=k&&Ie(i,k.light,N+".extensions."+tr+".light"),P=I.mesh===void 0?null:Ie(t,I.mesh,N+".mesh");I.weights!==void 0&&(C(P?.width,N+".weights","missing morph targets"),mt(I.weights,P.width,N+".weights"));let _=Ce(ve(I.children,[]),N+".children");for(let z of _)Nt(z,N+".children",s.length-1),C(a[z]===-1,N+".children","multiple parents or repeated child"),a[z]=U;return{layout:P,children:_,light:L,trs:jf(I,N)}}),f=[];for(let I=0;I<c.length;I++)a[I]===-1&&f.push(I);let l=f.slice(),u=[];for(;l.length;){let I=l.pop(),U=c[I];U.root=a[I]===-1?I:c[a[I]].root,U.start=u.length,U.end=u.push(I);for(let N of U.children)l.push(N)}for(let I of u.reverse())if(a[I]!==-1){let U=c[a[I]];U.end=Math.max(U.end,c[I].end)}C(u.length===c.length,"nodes","cycle in hierarchy");let h=Xf(e,c,r),d=new Map;c.forEach((I,U)=>{if(e.nodes[U].skin===void 0)return;let N="nodes["+U+"].skin",k=Ie(h,e.nodes[U].skin,N);C(I.layout&&I.layout.maxJoint!==null,N,"skin requires a mesh with JOINTS_0 and WEIGHTS_0 for every primitive"),C(I.layout.maxJoint<k.joints.length,N,"JOINTS_0 index out of range"),I.skin=k,d.has(I.root)||d.set(I.root,new Set),d.get(I.root).add(k.root)});let p=1e6,m=Ce(ve(e.scenes,[{nodes:f}]),"scenes").map((I,U)=>{let N="scenes["+U+"]",k=Ce(ve(Pe(I,N).nodes,[]),N+".nodes"),L=new Set;for(let P of k)Nt(P,N+".nodes",c.length-1),C(a[P]===-1&&!L.has(P),N,"expected unique root nodes"),L.add(P);for(let P of k){let _=d.get(P);if(_){C((p-=_.size)>=0,N,"too many skin dependencies");for(let z of _)C(L.has(z),N,"skin joints outside scene")}}return k});e.scene!==void 0&&Nt(e.scene,"scene",m.length-1);let y=Ie(m,ve(n,ve(e.scene,0)),"sceneIndex"),x=Array(c.length).fill(null),g=y.slice().reverse(),v=[],w=[],b=new Map,E=1e6,T=16e6,M=384*rr,R=1e6,A=65536,S=384*rr;function F(I,U,N,k,L,P){let{mesh:_,material:z,influences:O}=k,B={id:I,parent:U,...N,mesh:_,material:z};if(v.push(B),P){let oe=_.positions.length/3;E-=oe,T-=oe*k.deltas.length,M-=_.indices.byteLength+(_.uvs?.byteLength??0)+2*(_.positions.byteLength+(_.normals?.byteLength??0)+(_.tangents?.byteLength??0)),C(E>=0&&T>=0&&M>=0,I,"expanded morph exceeds scene limits"),P.parts.push({spec:B,deltas:k.deltas})}if(!L)return;R-=_.positions.length/3,A-=L.joints.length,S-=_.positions.byteLength+(_.normals?.byteLength??0)+(_.tangents?.byteLength??0)+(_.uvs?.byteLength??0)+_.indices.byteLength,C(R>=0&&A>=0&&S>=0,I,"expanded skin exceeds scene limits");let{jointIndices:j,weights:H}=O;w.push({id:I,skin:L,jointIndices:j,weights:H})}for(;g.length;){let I=g.pop(),{layout:U,children:N,trs:k,skin:L,light:P}=c[I],_=U?.parts??[],z=x[I]="node_"+I;P&&o.push({...P,node:z});let O=a[I]<0?null:x[a[I]];C(v.length+1+(_.length>1?_.length:0)<=1e5,"nodes","expanded scene exceeds 100000 nodes");let B;U?.width&&(B={parts:[],weights:e.nodes[I].weights??U.weights,width:U.width},b.set(z,B)),_.length===1?F(z,O,k,_[0],L,B):(v.push({id:z,parent:O,...k}),_.forEach((j,H)=>F(z+"_primitive_"+H,z,{},j,L,B)));for(let j=N.length-1;j>=0;j--)g.push(N[j])}return{specs:v,nodeIds:x,lights:o,skinBindings:w,morphs:b}}function Bs(e,t,r){let{sceneIndex:n}=Pe(t,"options"),{doc:i,views:o,definitions:s}=Cf(e),{materials:a,bindings:c}=Vf(i,o,r),{layouts:f,accessors:l}=Of(i,o,a,c),u=Wf(i,f,l,n,s);return{...u,animations:Yf(i,l,u.nodeIds,f),bindings:c}}function Hf({spec:e,deltas:t}){let r=e.mesh,n=e.mesh={...r,revision:0},i=[];for(let o of["positions","normals","tangents"]){let s=r[o];if(!s||!t.some(c=>c[o]))continue;let a=n[o]=s.slice();i.push({name:o,source:s,output:a,next:s.slice(),offsets:t.map(c=>c[o])})}return{id:e.id,mesh:n,streams:i}}function Ls(e,t){e.changed=!1;for(let{name:r,source:n,output:i,next:o,offsets:s}of e.streams){let a=r==="tangents"?4:3;for(let c=0,f=0;c<n.length;c+=a,f+=3){let l=n[c],u=n[c+1],h=n[c+2];for(let d=0;d<t.length;d++){let p=s[d],m=t[d];!p||!m||(l+=p[f]*m,u+=p[f+1]*m,h+=p[f+2]*m)}if(r!=="positions"){let d=Math.hypot(l,u,h);d?(l/=d,u/=d,h/=d):(l=n[c],u=n[c+1],h=n[c+2])}o[c]=l,o[c+1]=u,o[c+2]=h;for(let d=c;d<c+3;d++){if(!Number.isFinite(o[d]))throw RangeError("Morph outside float32 range");o[d]!==i[d]&&(e.changed=!0)}}}}function Ps(e){e.weights.set(e.next);for(let t of e.parts)if(t.changed){for(let r of t.streams)r.output.set(r.next);t.mesh.revision++,t.changed=!1}}var ki=class extends nt{#e=new Map;constructor(t){super();for(let[r,{parts:n,width:i,weights:o}]of t){let s={parts:n.map(Hf),weights:new Float32Array(i),next:new Float32Array(i)};if(o){s.next.set(o);for(let a of s.parts)Ls(a,s.next);Ps(s)}this.#e.set(r,s)}}get(t){let r=super.get(t),n=this.#e.get(t);return n&&(r.weights=n.weights.slice()),r}[Gr](t,r){let n=this.#e.get(t);if(!n||!(Array.isArray(r)||r instanceof Float32Array||r instanceof Float64Array)||r.length!==n.weights.length)throw RangeError("Invalid morph weights for "+t);let i=n.ready;for(let o=0;o<r.length;o++){let s=r[o];if(!Number.isFinite(s)||!Number.isFinite(Math.fround(s)))throw RangeError("Invalid morph weight");n.next[o]!==Math.fround(s)&&(i=!1)}for(let o of n.parts)if(!this.has(o.id)||super.get(o.id).mesh!==o.mesh)throw RangeError("Missing morph primitive "+o.id);if(!i){if(n.ready=!1,n.next.set(r),n.weights.every((o,s)=>o===n.next[s]))for(let o of n.parts)o.changed=!1;else for(let o of n.parts)Ls(o,n.next);n.ready=!0}return n}set(t,r){if(!r||!Object.hasOwn(r,"weights"))return super.set(t,r);let{weights:n,...i}=r;if(Object.hasOwn(i,"mesh"))throw TypeError("Cannot replace mesh and morph weights together");let o=this[Gr](t,n);super.set(t,i);for(let s of o.parts)s.changed&&super.set(s.id,{mesh:s.mesh});return Ps(o),this}remove(t){super.remove(t);for(let r of this.#e.keys())this.has(r)||this.#e.delete(r);return this}};function Ds({specs:e,nodeIds:t,lights:r,animations:n,skinBindings:i,morphs:o},s){let a=o.size?new ki(o):new nt;for(let c of e)a.add(c);for(let{id:c,skin:f,jointIndices:l,weights:u}of i)a.attachSkin(c,{joints:f.joints.map(h=>t[h]),inverseBindMatrices:f.inverseBindMatrices,jointIndices:l,weights:u});return a.update(),{scene:a,nodeIds:t,lights:r,animations:n,dispose:s}}function Cs(e,t={}){return Ds(Bs(e,t,!1),()=>{})}async function kn(e,t={}){let r=Bs(e,t,!0),n=new Map;function i(){for(let o of n.values())o.close();n.clear()}try{let o=new Map;for(let{material:s}of r.specs)for(let{image:a}of r.bindings.get(s)??[])o.has(a)||(C(typeof globalThis.createImageBitmap=="function",a.path,"createImageBitmap unavailable"),o.set(a,new Blob([a.data],{type:a.mimeType})));for(let[s,a]of o){let c=await globalThis.createImageBitmap(a,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(f=>{throw new Error("GLB "+s.path+": image decode failed",{cause:f})});n.set(s.id,c),C(c.width===s.width&&c.height===s.height,s.path,"decoded dimensions differ from header")}for(let[s,a]of r.bindings)for(let{key:c,image:f}of a)n.has(f.id)&&(s[c]=n.get(f.id));return Ds(r,i)}catch(o){throw i(),o}}function Yf(e,t,r,n){let i=[],o=1e6,s=16384;for(let[a,c]of Ce(ve(e.animations,[]),"animations").entries()){let f="animations["+a+"]",{name:l="",samplers:u,channels:h}=Pe(c,f);C(typeof l=="string",f+".name"),C(Ce(h,f+".channels").length>0&&(s-=h.length)>=0,f+".channels","expected 1 to 16384 total channels");let d=Ce(u,f+".samplers").map((y,x)=>{let g=f+".samplers["+x+"]",{input:v,output:w,interpolation:b="LINEAR"}=Pe(y,g);C(["LINEAR","STEP","CUBICSPLINE"].includes(b),g,"unsupported interpolation");let E=Ie(t,v,g+".input"),T=Ie(t,w,g+".output");return C(E.type==="SCALAR"&&!E.index&&E.target===void 0&&E.byteStride===void 0,g,"expected tightly packed float times"),C((T.type==="VEC3"||T.type==="VEC4"||T.type==="SCALAR")&&!T.index&&!T.joint&&!T.normalized&&T.target===void 0&&T.byteStride===void 0&&(T.type==="SCALAR"?T.count%(E.count*(b==="CUBICSPLINE"?3:1))===0:E.count*(b==="CUBICSPLINE"?3:1)===T.count),g,"invalid animation output type or count for interpolation"),{times:E.out,values:T.out,interpolation:b,scalar:T.type==="SCALAR"}}),p=[],m=[];for(let[y,x]of h.entries()){let g=f+".channels["+y+"]",{sampler:v,target:w}=Pe(x,g),b=Ie(d,v,g+".sampler"),{node:E,path:T}=Pe(w,g+".target"),M=Ie(e.nodes,E,g+".target.node");C(M.matrix===void 0,g,"animated node must use TRS"),C(["translation","rotation","scale","weights"].includes(T),g+".target.path","unsupported animation path");let R=b.times.length*(b.interpolation==="CUBICSPLINE"?3:1),A=T==="weights",S=A?n[M.mesh]?.width:T==="rotation"?4:3;C(!A||S,g+".target.path","missing morph targets"),C(A===b.scalar&&b.values.length===R*S,g,"wrong output width"),C((o-=A?b.values.length:R)>=0,g,"animation exceeds 1000000 keys"),(r[E]===null?m:p).push({...b,node:"node_"+E,path:T==="translation"?"position":T})}try{m.length&&new Xt(m,{name:l}),p.length&&i.push(new Xt(p,{name:l}))}catch(y){throw new Error("GLB "+f+": "+y.message,{cause:y})}}return i}function Tt(e,t,r,n){if(!Number.isSafeInteger(e)||e<t||e>r)throw new RangeError(n+" must be an integer in ["+t+", "+r+"]");return e}function jr(e,t){if(!e||typeof e!="object"||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw new TypeError(t+" must be an object");return e}function Li(e){if(typeof e!="string"||!e.trim()||e.length>64||e in Object.prototype||e==="prototype")throw new TypeError("Invalid action name");return e}function Ln(e){if(!Number.isFinite(e))throw new TypeError("Expected finite action value");return Math.max(-1,Math.min(1,e))}function Os(e){let t={},r=Object.keys(jr(e,"Actions"));Tt(r.length,0,32,"Action count");for(let n of r){let i=Ln(e[Li(n)]);t[n]=(Math.sign(i)*Math.round(Math.abs(i)*32767)||0)/32767}return Object.freeze(t)}function $f(e,t){let{version:r,ticks:n,names:i,data:o}=jr(e,"Replay");if(r!==1||e.hz!==t)throw new TypeError("Incompatible replay version or tick rate");if(Tt(n,0,216e3,"Replay ticks"),!Array.isArray(i)||!Array.isArray(o))throw new TypeError("Invalid replay arrays");Tt(i.length,0,32,"Replay channels");let s=[];for(let l of i){if(s.includes(Li(l)))throw new TypeError("Duplicate replay channel");s.push(l)}Tt(o.length,n,n*(1+2*s.length),"Replay data length");let a=new Int16Array(o.length),c=0;function f(l,u){let h=Tt(o[c],l,u,"Replay word "+c);return a[c++]=h,h}for(let l=0;l<n;l++){let u=f(0,s.length),h=0;for(let d=0;d<u;d++){let p=1<<f(0,s.length-1);if(h&p)throw new TypeError("Repeated action in replay tick");h|=p,f(-32767,32767)}}if(c!==o.length)throw new TypeError("Trailing replay data");return{tape:a,channels:s,ticks:n}}var Fr=class{#e;#t;#r;#n;#o=0;#s=0;#a=0;#m;#u;#f=[];#c=0;#h=0;#d=null;#l;#i=null;#p=0;#g;#y=null;#v=!1;#x=!1;#b=!1;#w=!1;constructor({step:t,render:r,hz:n,maxSteps:i=8,capacity:o=3600,playback:s,frames:a=globalThis}={}){if(typeof t!="function"||r!==void 0&&typeof r!="function")throw new TypeError("Expected step and optional render functions");if(this.#e=t,this.#t=r,this.#r=Tt(n===void 0?s?.hz??60:n,1,1e3,"hz"),this.#n=Tt(i,1,1e4,"maxSteps"),this.#m=Tt(o,0,216e3,"capacity"),this.#l=a,s!==void 0){let{tape:c,channels:f,ticks:l}=$f(s,this.#r);this.#u=c,this.#f=f,this.#d=l}else this.#u=new Int16Array(Math.min(1024,o*65))}get tick(){return this.#o}get hz(){return this.#r}get alpha(){return this.#s}get dropped(){return this.#a}get running(){return this.#v}get paused(){return this.#x}get disposed(){return this.#w}get done(){return this.#d===this.#o}get truncated(){return this.#h<this.#o}#T(){if(this.#w)throw new Error("Runtime disposed")}#E(t){if(this.#o>=this.#m||this.truncated)return;let r=Object.keys(t),n=this.#c+1+2*r.length;if(n>this.#u.length){let o=new Int16Array(Math.min(this.#m*65,Math.max(n,2*this.#u.length)));o.set(this.#u),this.#u=o}let i=this.#c;this.#u[i++]=r.length;for(let o of r){let s=this.#f.indexOf(o);if(s<0){if(this.#f.length===32)return;s=this.#f.push(o)-1}this.#u[i++]=s,this.#u[i++]=Math.round(t[o]*32767)}this.#c=i,this.#h++}#A(){let t={},r=this.#c,n=this.#u[r++];for(let i=0;i<n;i++)t[this.#f[this.#u[r++]]]=this.#u[r++]/32767;return Object.freeze(t)}recording(){return this.#T(),{version:1,hz:this.#r,ticks:this.#h,names:this.#f.slice(),data:Array.from(this.#u.subarray(0,this.#c))}}advance(t,r={}){if(this.#T(),this.#b)throw new Error("Runtime cannot advance recursively");if(!Number.isFinite(t)||t<0||t>Number.MAX_SAFE_INTEGER/this.#r)throw new RangeError("Invalid elapsed seconds");if(this.#x||this.done)return 0;this.#b=!0;let n=this.#o,i=this.#p;try{let o=typeof r=="function",s=this.#d===null&&!o?Os(r):null,a=this.#s+t*this.#r,c=Math.floor(a+1e-9);this.#s=Math.max(0,a-c);let f=Math.min(c,this.#n);this.#a+=(c-f)/this.#r;for(let l=0;l<f&&!this.done&&i===this.#p;l++){let u=this.#d!==null?this.#A():s??Os(r(this.#o));if(i!==this.#p)break;this.#e(1/this.#r,u,this.#o),this.#w||(this.#d===null?this.#E(u):(this.#c+=1+2*this.#u[this.#c],this.#h++)),this.#o++}return this.done&&(this.#s=0),i===this.#p&&this.#t?.(this.#s),this.done&&this.stop(),this.#o-n}finally{this.#b=!1}}#F(){this.#p++,this.#y=null,this.#i!==null&&this.#l.cancelAnimationFrame(this.#i),this.#i=null}#R(){if(!this.#v||this.#x||this.#i!==null)return;let t=this.#p;try{this.#i=this.#l.requestAnimationFrame(r=>{if(t===this.#p){this.#i=null;try{if(!Number.isFinite(r))throw new RangeError("Invalid frame timestamp");let n=this.#y===null?0:Math.max(0,r-this.#y)*.001;this.#y=r,this.advance(n,this.#g)}catch(n){throw this.stop(),n}this.#R()}})}catch(r){throw this.stop(),r}}start(t){if(this.#T(),!(this.#v||this.done)){if(t!==void 0&&typeof t!="function")throw new TypeError("Expected an action provider");if(typeof this.#l?.requestAnimationFrame!="function"||typeof this.#l.cancelAnimationFrame!="function")throw new Error("Animation frames unavailable. Use advance() or supply frames.");this.#g=t,this.#v=!0,this.#R()}}stop(){this.#v=!1,this.#g=void 0,this.#F()}pause(){this.#T(),this.#x=!0,this.#F()}resume(){this.#T(),this.#x=!1,this.#R()}dispose(){this.#w||(this.stop(),this.#w=!0,this.#x=!1,this.#e=this.#t=this.#l=this.#u=null,this.#f=[])}};function Gs({keys:e={},buttons:t={},axes:r={},touch:n={},target:i=globalThis.window,gamepad:o=0,deadzone:s=.15,preventDefault:a=!0}={}){if(!Number.isFinite(s)||s<0||s>=1)throw new RangeError("deadzone must be in [0, 1)");if(Tt(o,0,255,"Gamepad index"),typeof a!="boolean")throw new TypeError("Expected boolean preventDefault");let c=new Set,f=new Map,l={},u=[],h=i?.document,d=!1,p=!0;function m(F){let I=typeof F=="string"?{[F]:1}:jr(F,"Binding"),U=Object.entries(I);if(!U.length)throw new TypeError("Empty action binding");for(let[N,k]of U)if(l[Li(N)]=0,Ln(k)!==k)throw new RangeError("Action weight outside [-1, 1]");return U}function y(F,I=!1){let U=new Map;for(let[N,k]of Object.entries(jr(F,"Bindings"))){if(!N.trim()||N.length>64)throw new TypeError("Invalid input code");if(I&&String(Tt(Number(N),0,255,"Control index"))!==N)throw new TypeError("Invalid control index");U.set(N,m(k))}return U}let x=y(e),g=y(t,!0),v=y(r,!0),w=Array.isArray(n)?n.map(({element:F,action:I})=>[F,m(I)]):Object.entries(jr(n,"Touch targets")).map(([F,I])=>[I,m(F)]),b=new Map;for(let[F,I]of w){b.has(F)||b.set(F,[]);for(let U of I)b.get(F).push(U)}Tt(Object.keys(l).length,0,32,"Action count");function E(){c.clear();for(let[F,{element:I}]of f)try{I.hasPointerCapture?.(F)&&I.releasePointerCapture(F)}catch{}f.clear()}function T(){if(!d){d=!0,E();for(let[F,I,U]of u)F.removeEventListener(I,U);u.length=0}}function M(F,I,U){if(typeof F?.addEventListener!="function"||typeof F.removeEventListener!="function")throw new TypeError("Expected event target for "+I);F.addEventListener(I,U),u.push([F,I,U])}let R=()=>!d&&p&&!h?.hidden,A=F=>f.delete(F.pointerId);try{M(i,"blur",()=>{p=!1,E()}),M(i,"focus",()=>{p=!0}),h&&M(h,"visibilitychange",E),M(i,"keydown",F=>{!R()||!x.has(F.code)||F.defaultPrevented||F.ctrlKey||F.altKey||F.metaKey||F.target?.isContentEditable||F.target?.closest?.("input,select,textarea,button")||(a&&F.preventDefault(),F.repeat||c.add(F.code))}),M(i,"keyup",F=>c.delete(F.code)),M(i,"pointerup",A),M(i,"pointercancel",A);for(let[F,I]of b){M(F,"pointerdown",U=>{if(!(!R()||U.button!==0||f.size>=32)){a&&U.preventDefault(),f.set(U.pointerId,{element:F,pairs:I});try{F.setPointerCapture?.(U.pointerId)}catch{}}});for(let U of["pointerup","pointercancel","lostpointercapture"])M(F,U,A)}}catch(F){throw T(),F}function S(){let F={...l};if(!R())return F;function I(U,N){for(let[k,L]of U)F[k]+=N*L}for(let U of c)I(x.get(U),1);for(let{pairs:U}of f.values())I(U,1);if(g.size||v.size){let U;try{U=i.navigator?.getGamepads?.()?.[o]}catch{}if(U&&U.connected!==!1){for(let[N,k]of g){let L=U.buttons?.[N],P=L?.value??(L?.pressed?1:0);Number.isFinite(P)&&I(k,Math.max(0,Ln(P)))}for(let[N,k]of v){let L=U.axes?.[N];Number.isFinite(L)&&Math.abs(L)>s&&I(k,Math.sign(L)*(Math.min(1,Math.abs(L))-s)/(1-s))}}}for(let U of Object.keys(F))F[U]=Ln(F[U]);return F}return Object.assign(S,{dispose:T})}var Pn=class{#e=new Map;#t=0;#r;#n=Symbol();constructor(t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected a positive byte budget");this.#r=t}get bytes(){return this.#t}get size(){return this.#e.size}get budget(){return this.#r}has(t){return this.#e.has(t)}get(t){let r=this.#e.get(t);if(r)return this.#n!==t&&(this.#e.delete(t),this.#e.set(t,r),this.#n=t),r.resource}add(t,r,n,i){if(this.#e.has(t))throw Error("Resource already resident");if(r==null||typeof i!="function")throw TypeError("Expected a resource and a disposal callback");if(!Number.isSafeInteger(n)||n<1)throw RangeError("Expected a positive resource size");for(;this.size&&this.#t>this.#r-n;)this.delete(this.#e.keys().next().value);return this.#e.set(t,{resource:r,bytes:n,dispose:i}),this.#n=t,this.#t+=n,r}delete(t){let r=this.#e.get(t);return r?(this.#e.delete(t),(Object.is(this.#n,t)||this.#n===t)&&(this.#n=Symbol()),this.#t-=r.bytes,r.dispose(r.resource),!0):!1}clear(){let t=[];for(let r of[...this.#e.keys()])try{this.delete(r)}catch(n){t.push(n)}if(t.length)throw new AggregateError(t,"Resource disposal failed")}};function Me(e,t,r){if(e)return;let n=new TypeError(t+" "+r);throw n.path=t,n}function nr(e,t,r){Me(e&&typeof e=="object"&&!Array.isArray(e)&&[null,Object.prototype].includes(Object.getPrototypeOf(e)),t,"must be an object");for(let n of Object.keys(e))Me(r.includes(n),t+"."+n,"is unknown")}function ir(e,t,r=-1/0,n=1/0){return Me(Array.isArray(e)&&e.length===3&&Array.from(e).every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&i>=r&&i<=n),t,"must contain three valid components"),[...e]}function Kf(e,t){return Me(typeof e=="string"&&e.trim().length>0&&e.length<=128,t,"must be a nonempty ID up to 128 characters"),e}function zn(e,t,r){return Me(e.has(t),r,"references an unknown ID"),e.get(t)}function Pi(e,t,r,n){let i="$."+t,o=new Map;Me(Array.isArray(e)&&e.length<=r,i,"must be an array of at most "+r+" items");for(let s=0;s<e.length;s++){let a=e[s],c=i+"["+s+"]",f=Kf(a?.id,c+".id");Me(!o.has(f),c+".id","is duplicated"),o.set(f,n(a,c))}return o}function Zf(e){nr(e,"$.camera",["eye","target","up","near","far","fov"]);let t=ir(e.eye===void 0?[0,2,6]:e.eye,"$.camera.eye"),r=ir(e.target===void 0?[0,0,0]:e.target,"$.camera.target"),n=ir(e.up===void 0?[0,1,0]:e.up,"$.camera.up"),[i,o,s]=t.map((u,h)=>u-r[h]);Me(Math.hypot(i,o,s)>1e-6,"$.camera.eye","must differ from target"),Me(Math.hypot(o*n[2]-s*n[1],s*n[0]-i*n[2],i*n[1]-o*n[0])>1e-6,"$.camera.up","must be independent of view direction");let{near:a=.05,far:c=500,fov:f=Math.PI/3}=e;Me(Number.isFinite(a)&&a>0,"$.camera.near","must be positive"),Me(Number.isFinite(c)&&c>a,"$.camera.far","must be beyond near"),Me(Number.isFinite(f)&&f>0&&f<Math.PI,"$.camera.fov","must be in (0, pi) radians");let l={eye:t,target:r,up:n,near:a,far:c,fov:f};try{St(l,1)}catch(u){Me(!1,"$.camera",u.message)}return l}function Vs(e){nr(e,"$",["format","meshes","materials","nodes","camera","lights"]),Me(e.format==="ag-scene-1","$.format","must be ag-scene-1");let t=Zf(e.camera===void 0?{}:e.camera),r=2e6,n=Pi(e.meshes,"meshes",4096,(p,m)=>{if(p.type==="box"){nr(p,m,["id","type","size"]);let g=ir(p.size===void 0?[1,1,1]:p.size,m+".size",1e-6);return Me((r-=24)>=0,m,"exceeds geometry budget"),gn(...g)}Me(p.type==="sphere",m+".type","must be box or sphere"),nr(p,m,["id","type","radius","segments"]);let{radius:y=1,segments:x=32}=p;return Me(Number.isFinite(y)&&y>=1e-6&&Number.isFinite(Math.fround(y)),m+".radius","must be positive"),Me(Number.isInteger(x)&&x>=4&&x<=128,m+".segments","must be an integer in [4,128]"),Me((r-=(x+1)**2)>=0,m,"exceeds geometry budget"),yn(y,x)}),i=Pi(e.materials===void 0?[]:e.materials,"materials",4096,(p,m)=>{nr(p,m,["id","color","metallic","roughness","emissive","doubleSided","alphaMode","opacity","alphaCutoff"]);let{id:y,...x}=p;p.color!==void 0&&(x.color=ir(p.color,m+".color",0,1)),p.emissive!==void 0&&(x.emissive=ir(p.emissive,m+".emissive",0));for(let g of["roughness","metallic","opacity","alphaCutoff"])p[g]!==void 0&&Me(Number.isFinite(p[g])&&p[g]>=0&&p[g]<=1,m+"."+g,"must be in [0,1]");return p.alphaMode!==void 0&&Me(["OPAQUE","MASK","BLEND"].includes(p.alphaMode),m+".alphaMode","must be OPAQUE, MASK or BLEND"),p.doubleSided!==void 0&&Me(typeof p.doubleSided=="boolean",m+".doubleSided","must be boolean"),x}),o=Pi(e.nodes,"nodes",1e5,(p,m)=>{nr(p,m,["id","parent","position","rotation","scale","visible","mesh","material","solid"]);let{mesh:y,material:x,solid:g=!1,...v}=p;return Me(typeof g=="boolean",m+".solid","must be boolean"),y!==void 0&&(v.mesh=zn(n,y,m+".mesh")),x!==void 0&&(v.material=zn(i,x,m+".material")),g&&Me(!!v.mesh,m+".mesh","is required on solid nodes"),{spec:v,path:m,solid:g,children:[]}}),s=[];for(let p of o.values()){let m=p.spec.parent;m==null?s.push(p):zn(o,m,p.path+".parent").children.push(p)}let a=new nt,c=new jt;for(let p=0;p<s.length;p++){let{spec:m,path:y,children:x}=s[p];try{a.add(m)}catch(g){Me(!1,y,g.message)}for(let g of x)s.push(g)}if(s.length!==o.size){let p=new Set(s),m=Array.from(o.values()).find(y=>!p.has(y));Me(!1,m.path+".parent","belongs to a cycle or its descendants")}a.update();let f=e.lights===void 0?[]:e.lights;Me(Array.isArray(f)&&f.length<=16,"$.lights","must be an array of at most 16 lights");let l=Array.from(f,(p,m)=>{let y="$.lights["+m+"]";nr(p,y,["type","node","position","direction","color","intensity","range","innerConeAngle","outerConeAngle"]),p.node!==void 0&&zn(o,p.node,y+".node");let x={...p};for(let g of["position","direction","color"])p[g]!==void 0&&(x[g]=ir(p[g],y+"."+g));try{Rn([x])}catch(g){Me(!1,y,g.message)}return x}),u=s.filter(p=>p.solid).map(p=>p.spec.id),h=new WeakMap;function d(){let p=[];for(let m of u){if(!a.has(m))continue;let{mesh:y}=a.get(m);if(!y)continue;let x=a.worldMatrix(m),g=h.get(y);if(!g){let T=[1/0,1/0,1/0],M=[-1/0,-1/0,-1/0];y.positions.forEach((R,A)=>{let S=A%3;T[S]=Math.min(T[S],R),M[S]=Math.max(M[S],R)}),g={center:T.map((R,A)=>(R+M[A])/2),half:T.map((R,A)=>(M[A]-R)/2)},h.set(y,g)}let{center:v,half:w}=g,b=[],E=[];for(let T=0;T<3;T++){let M=x[12+T]+x[T]*v[0]+x[T+4]*v[1]+x[T+8]*v[2],R=Math.abs(x[T])*w[0]+Math.abs(x[T+4])*w[1]+Math.abs(x[T+8])*w[2];b.push(M-R),E.push(M+R),Me(Number.isFinite(b[T])&&Number.isFinite(E[T])&&b[T]<E[T],o.get(m).path,"has unrepresentable collision bounds")}p.push({id:m,min:b,max:E})}c.clear();for(let m of p)c.add(m)}return d(),{scene:a,physics:c,camera:t,lights:l,rebuildColliders:d}}function zi({targetFPS:e=60,minScale:t=.5,maxScale:r=1,initialScale:n=r,maxPixels:i=2073600,maxDPR:o=2}={}){function s(b,E){if(!Number.isFinite(b)||b<=0)throw new RangeError(E+" must be finite and positive");return b}let a=1e3/s(e,"targetFPS");if(!Number.isFinite(a)||a>1e3)throw new RangeError("targetFPS must be at least 1");if(s(o,"maxDPR"),!Number.isSafeInteger(i)||i<1)throw new RangeError("maxPixels must be a positive safe integer");if(s(t,"minScale")>s(r,"maxScale"))throw new RangeError("minScale exceeds maxScale");let c,f,l,u,h,d,p,m,y;function x(){d=p=y=0,m=1/0}function g(b=n){if(s(b,"scale"),b<t||b>r)throw new RangeError("scale outside governor limits");c=b,f=l=u=0,h=1200,x()}g();function v(b){if(!Number.isFinite(b)||b<=0)return!1;if(b>=Math.max(250,8*a))return g(c),!1;if(b=Math.min(b,4*a),p+=b,m=Math.min(m,b),y=Math.max(y,b),++d<8)return!1;let E=(p-m-y)/6;x();let T=E*8;f=f?f+(E-f)*(1-Math.exp(-T/200)):E;let M=Math.min(E,f)/a,R=Math.max(E,f)<=a*1.035;if(l=M>1.13?l+Math.min(160,T):0,u=R?u+T:0,l>=280&&c>t)c=Math.max(t,c*Math.max(.8,1/Math.sqrt(M))),h=Math.min(4800,h*1.5);else if(u>=h&&c<r)c=Math.min(r,c*1.06),h=Math.max(1200,h/1.2);else return!1;return l=u=0,!0}function w(b,E,T=1){s(b,"cssWidth"),s(E,"cssHeight");let M=Math.min(o,s(T,"dpr")),R=Math.min(M*c,Math.sqrt(i/b/E)*(c/r),i/Math.max(b,E)*(c/r)),A=Math.max(1,Math.min(i,Math.floor(b*R))),S=Math.max(1,Math.min(Math.floor(i/A),Math.floor(E*R)));return{width:A,height:S,pixelRatio:R}}return{get scale(){return c},get frameMs(){return f},sample:v,reset:g,size:w}}var js=`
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
}`;function Bi(e){if(e==null)return 0;let{size:t,levels:r,data:n}=e;if(!Number.isInteger(t)||t<8||t>256||t&t-1||!Number.isInteger(r)||r<2||r>16||!(n instanceof Float32Array)||n.length!==6*t*t*(r+1))throw RangeError("Expected a baked environment");for(let i=0;i<n.length;i++)if(!(n[i]>=0&&n[i]<=65504))throw RangeError("Environment channels must be in [0,65504]");return 16*t*t*(r+1)}function Jf(e,t){let r=new Uint16Array(t/2),n=new Uint32Array(e.buffer,e.byteOffset,e.length),i=new Float32Array(1),o=new Uint32Array(i.buffer),s=0;for(let a=0;a<e.length;){for(let c=0;c<3;c++,a++)if(e[a]<2**-14)i[0]=.5+e[a],r[s++]=o[0]-1056964608;else{let f=n[a];r[s++]=(f+4095+(f>>13&1)>>13)-114688}r[s++]=15360}return r}function Xs(e,{size:t,levels:r,data:n}){let i=Bi({size:t,levels:r,data:n}),o=[2*t,t,r+1],s=e.createTexture({size:o,format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});try{e.queue.writeTexture({texture:s},Jf(n,i),{bytesPerRow:t*16,rowsPerImage:t},o);let a=e.createSampler({addressModeU:"repeat",minFilter:"linear",magFilter:"linear"});return{entries:[{binding:7,resource:s.createView({dimension:"2d-array"})},{binding:8,resource:a}],bytes:i,payloadBytes:i,dispose:()=>s.destroy()}}catch(a){throw s.destroy(),a}}var Qf=`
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
}`,Di=Tn;async function qs(e,t,r){let n=Di(r);if(!n)return null;let{exposure:i,bloom:o,threshold:s,levels:a,maxBytes:c,taa:f}=n,{occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}=n,m="rgba16float",y=e.createShaderModule({code:Qf}),x=e.createSampler({minFilter:"linear",magFilter:"linear"}),g={srcFactor:"one",dstFactor:"one"};function v(B,j,H={}){return e.createRenderPipelineAsync({layout:"auto",vertex:{module:y,entryPoint:"fullscreen"},fragment:{module:y,entryPoint:B,constants:H,targets:[j]}})}let[w,b,E,T]=await Promise.all([v("resolve",{format:t},{exposure:i,bloom:o,occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}),o&&v("reduce",{format:m},{threshold:s}),o&&a>1&&v("expand",{format:m,blend:{color:g,alpha:g}}),f&&v("accumulate",{format:m})]),M=[],R=[],A,S,F,I=0;function U(){F=void 0,I=0}function N(B,j,H,oe,me){F&&F[3]*B[3]+F[7]*B[7]+F[11]*B[11]<.8&&U();let[Y,V]=Vt[I%Vt.length],G=Y/(16*j),$=V/(16*H),q=new Float32Array(20);q.set(F??B),q.set([1/j,1/H,G,-$],16),oe(me,q);let J=B.slice();for(let re=0;re<16;re+=4)J[re]+=2*G*B[re+3],J[re+1]+=2*$*B[re+3];return J}function k(B,j,H){if(![B,j].every(Y=>Number.isInteger(Y)&&Y>0&&Y<=e.limits.maxTextureDimension2D))throw RangeError("Invalid HDR dimensions");let oe=B*j*4,me=oe*(f?8:2);if(H?.push([B,j]),o)for(let Y=0;Y<a&&(B=Math.ceil(B/2),j=Math.ceil(j/2),me+=B*j*8,H?.push([B,j]),!(B===1&&j===1));Y++);if(me+oe>c)throw RangeError("HDR target exceeds maxBytes");return me}function L(){for(let B of M)B.destroy();M.length=R.length=0,A=S=void 0,U()}function P(B,j,H,oe,...me){let Y=e.createBindGroup({layout:j.getBindGroupLayout(0),entries:[x,...me].map((V,G)=>({binding:G,resource:V}))});B.push({pipeline:j,group:Y,level:H,destination:oe})}function _(B,j){if(M[0]?.width===B&&M[0].height===j)return A;let H=[];k(B,j,H),L();try{let oe=function(G){let $=e.createTexture({format:m,size:G,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return M.push($),$.createView()},me=H.map(oe);A=me[0];let Y=me.length-1;f&&(S=oe(H[0]));let V=f?[oe(H[0]),oe(H[0])]:[A];for(let[G,$]of V.entries()){let q=[];R.push(q),f&&P(q,T,0,$,A,V[1-G],S),me[0]=$;for(let J=0;J<Y;J++)P(q,b,J,me[J+1],me[J]);for(let J=Y;J>1;J--)P(q,E,J,me[J-1],me[J]);P(q,w,Y,null,$,me[1]??$)}return A}catch(oe){throw L(),oe}}function z(B,j){let H=R[f?I%2:0];for(let{pipeline:oe,group:me,level:Y,destination:V}of H){let G=B.beginRenderPass({colorAttachments:[{view:V??j,loadOp:oe===E?"load":"clear",storeOp:"store"}]});G.setPipeline(oe),G.setBindGroup(0,me),G.draw(3,1,0,oe===T?Math.min(I,Vt.length-1):Y),G.end()}return H.length}function O(B){return f?(F=B,Math.min(++I,Vt.length)):0}return{taa:f,bytes:k,begin:_,project:N,get motion(){return S},end:z,commit:O,reset:U,dispose:L}}var Ks=(e="")=>`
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
`,el=`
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
}`,tl=`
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
}`,rl=e=>Ks(e?", reserved:vec2f, viewport:vec2f":"")+(e?tl:"")+`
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
}`,nl=`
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
}`;async function il(e){let t=e.createShaderModule({code:nl}),r=["rgba8unorm","rgba8unorm-srgb"];return new Map(await Promise.all(r.map(async n=>[n,await e.createRenderPipelineAsync({layout:"auto",vertex:{module:t,entryPoint:"triangle"},fragment:{module:t,entryPoint:"average",targets:[{format:n}]}})])))}function ol(e,t,r,n){let i=s=>r.createView({baseMipLevel:s,mipLevelCount:1}),o=i(0);for(let s=1;s<r.mipLevelCount;s++){let a=i(s),c=t.beginRenderPass({colorAttachments:[{view:a,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});c.setPipeline(n),c.setBindGroup(0,e.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:o}]})),c.draw(3),c.end(),o=a}}function Ws(e,t){for(let[r,n]of e)for(let[i,o]of n)t.get(r)?.has(i)||o.texture?.destroy()}var sl=["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"],al=`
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
}`,cl=e=>`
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
  }`,fl=`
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
`,ll=`
  let axis=basis*tangent.xyz;
  if(dot(axis,axis)>0.){tangent=vec4f(normalize(axis),tangent.w);}
  tangent.w*=hand;
`,ul=`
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
`,hl=`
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
}`;function dl(e,t,r,n,i,o,s,a,c,f,l,u){let h=n?.taa&&!s&&!u,d=l&&!u&&!s&&!a;return Ks(r?", sunIntensity:f32, lightCount:u32, lights:array<vec4f,48>":"")+`
${h?`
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
  ${h?", @location(7) prior:vec4f":""}
  ${e?", @location(5) uv:vec2f, @location(6) tangent:vec4f":""}
}
${o?"@group(0) @binding(9) var<uniform> lightVP:mat4x4f;":""}
${o&&!s?hl:""}
${i?js:""}
${c&&!s?`
@group(0) @binding(14) var<uniform> agFog:array<vec4f,3>;
${vs(o,h)}`:""}
${f&&!s?`
@group(0) @binding(15) var<uniform> agGrid:array<vec4f,2>;
@group(0) @binding(16) var agField:texture_3d<f32>;
@group(0) @binding(17) var agSampler:sampler;
${ys}`:""}
${l&&!s?`
struct MirrorUniform { vp:mat4x4f, settings:vec4f, details:vec4f }
@group(0) @binding(18) var<uniform> mirror:MirrorUniform;
`:""}
${d?`
@group(0) @binding(19) var mirrorMap:texture_2d<f32>;
@group(0) @binding(20) var mirrorSampler:sampler;
${is}`:""}
${e?al:""}
${t?"@group(1) @binding(7) var<storage,read> palette:array<mat4x4f>;":""}
@vertex fn vertex(@location(0) position:vec3f,@location(1) direction:vec3f,@location(2) id:u32
  ${e?", @location(3) uv:vec2f, @location(4) axisIn:vec4f":""}
  ${t?", @location(5) joint:vec4u, @location(6) weight:vec4f":""})->Surface {
  var p=position;
  var normal=direction;
  ${e?"var tangent=axisIn;":""}
  ${t?fl:""}
  ${t&&e?ll:""}
  let item=items[id];
  let model=models[id];
  let world=model*vec4f(p,1.);
  ${h?`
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
    ${h?", prior":""}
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
  ${u?"if(s.pos.y<=mirror.settings.x+mirror.details.y){discard;}":""}
  var n=normalize(select(select(s.normal,-s.normal,back),face,s.flags.y>0.));
  let v=normalize(frame.eye-s.pos);

  var base=s.color.rgb;
  var metal=s.color.a;
  var rough=s.emission.a;
  var emission=s.emission.rgb;
  var ao=1.;
  var opacity=${a?"-s.flags.w":"1."};
  ${e?cl(a):""}
  let nv=max(dot(n,v),.0001);
  let f0=mix(vec3f(.04),base,metal);
  var direct=brdf(base,metal,rough,n,v,frame.sun)*vec3f(3.9,3.75,3.55);
  ${o&&!s?"direct*=visibility(s.pos,n);":""}
  ${r?"direct*=frame.sunIntensity;"+ul:""}
  let sky=mix(vec3f(.32,.28,.26),vec3f(.89,.95,1.),.5+.5*n.y);
  let spec=mix(f0,vec3f(1.),pow(1.-saturate(nv),5.))*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  ${f||c||d?"var":"let"} c=clamp(emission+direct+
      frame.ambient*ao*${i?"agEnvironment(n,v,base,metal,rough)":"(sky*base*(1.-metal)+spec)"},vec3f(0.),vec3f(16384.));
  ${f?"c+=ao*base*(1.-metal)*agBounce(s.pos,n);":""}
  ${d?"c=agMirror(c,s.pos,n,v,rough);":""}
  ${c?`c=agScatter(c,s.pos,${u?"mix(frame.eye,s.pos,clamp((mirror.settings.x-frame.eye.y)/max(.0001,s.pos.y-frame.eye.y),0.,1.))":"frame.eye"},frame.sun,${r?"frame.sunIntensity":"1."},s.clip.xy);`:""}
  ${n?"return vec4f(c,opacity);":`
  let x=saturate(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
  return vec4f(select(12.92*x,1.055*pow(x,vec3f(1./2.4))-.055,x>=vec3f(.0031308)),opacity);`}
}
${h?`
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
}`}`)}var Hs=144,or=80,Ys=e=>4*Math.ceil(e/4);function sr(e){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError("Expected finite float32");return e}function $s(e,t){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" requires three components");return Array.from(e,sr)}function pl(e){if(e<0)throw RangeError("Negative background");e=Math.min(e,16384);let t=Math.min(1,e*(2.51*e+.03)/(e*(2.43*e+.59)+.14));return t<.0031308?12.92*t:1.055*t**(1/2.4)-.055}function ml(e,t,r){let{edited:n,changed:i,records:o}=e,s=new Float64Array(6),a=e.captureDirty;for(let c of t){let{geometry:f,casterStart:l,count:u}=c,h=l+u,d=l,p=h;for(let m=l;m<h;m++){let y=n[m];f.skin||Qt(s,o[y].matrix,f.box);let x=f.skin||r(s)?d++:--p;i[x]!==y&&(a=!0,i[x]=y)}c.captureCount=d-l}return a}function gl(e){let t=[];for(let r=0;r<3;r++){let n=1/0,i=-1/0;for(let o=r;o<e.length;o+=3)n=Math.min(n,e[o]),i=Math.max(i,e[o]);t[r]=sr((n+i)/2),t[r+3]=sr((i-n)/2)}return t}function yl(e,t,r,{matrix:n,material:i,mesh:o},s){let a=n[0]*(n[5]*n[10]-n[6]*n[9])-n[4]*(n[1]*n[10]-n[2]*n[9])+n[8]*(n[1]*n[6]-n[2]*n[5]);if(!Math.fround(sr(a)))throw RangeError("Singular world transform");let c=r*(or/4);e.set(i.color??[.8,.8,.8],c),e[c+3]=i.metallic??0,e.set(i.emissive??[0,0,0],c+4),e[c+7]=i.roughness??.5;for(let f=0;f<3;f++)e[c+8+f]=s.geometry.box[f],e[c+12+f]=s.geometry.box[f+3];t[c+11]=s.index,t[c+15]=s.start,e[c+16]=Math.sign(a),e[c+17]=o.normals?0:1,e[c+18]=i.doubleSided?1:0,e[c+19]=i.alphaMode==="BLEND"?-(i.opacity??1):i.alphaMode==="MASK"&&(i.opacity??1)<(i.alphaCutoff??.5)?1:0}function xl(e){if(e===void 0)return null;if(!(e instanceof Map))throw TypeError("Expected LOD map");let t=new Map;for(let[r,n]of e){if(!(r?.positions instanceof Float32Array)||!Array.isArray(n)||!n.length||n.length>2)throw RangeError("Expected one or two LODs per geometry");let i=1/0,o=[];for(let s of n){let a=Math.fround(sr(s?.maxPixels));if(a<=0||a>=i)throw RangeError("Expected decreasing positive LOD thresholds");let{indices:c}=s;if(!(c instanceof Uint16Array||c instanceof Uint32Array)||!c.length||c.length%3)throw RangeError("Expected indexed LOD triangles");for(let f of c)if(f>=r.positions.length/3)throw RangeError("LOD index outside vertex buffer");o.push({maxPixels:a,indices:c}),i=a}t.set(r,o)}return t.size?t:null}async function Bn(e,{background:t=[.02,.025,.035],sun:r=[.45,.85,.4],ambient:n=.3,shadows:i=!1,shadowSize:o=1024,reflection:s,atmosphere:a,irradiance:c,lights:f,environment:l,sunIntensity:u=1,skinning:h="gpu",hdr:d,lods:p,maxBytes:m=256*1024**2}={}){if(typeof e?.getContext!="function")throw TypeError("Expected canvas");if(l!=null){let{size:L,levels:P,data:_}=l;l={size:L,levels:P,data:_}}let y=Bi(l),x=Di(d);if(h!=="gpu"&&h!=="cpu")throw RangeError("Expected gpu or cpu skinning");if(sr(u)<0)throw RangeError("Negative sunIntensity");let g=xl(p),v=f!==void 0||u!==1,w=v?Dr(f):null;if(typeof i!="boolean")throw RangeError("Invalid shadows");if(![512,1024,2048,4096].includes(o))throw RangeError("Invalid shadowSize");let b=i?o*o*4+64:0,E=vn(s);if(E&&!x)throw RangeError("Reflection requires HDR");let T=An(a,i),M=Mr(c),R=M&&[...M.size],A=(T?.byteLength??0)+(M?M.data.byteLength+M.uniforms.byteLength:0);if(!Number.isSafeInteger(m)||m<=0)throw RangeError("Invalid maxBytes");if(y+A+b+(E?96:0)>m)throw RangeError("WebGPU stage maxBytes exceeded");let S=[...$s(t,"background").map(L=>{if(L<0)throw RangeError("Negative background");return x?Math.min(L,16384):pl(L)}),1],F=$s(r,"sun"),I=Math.hypot(...F);if(!I||sr(n)<0)throw RangeError("Invalid sun or ambient");let U=globalThis.navigator?.gpu,N=await U?.requestAdapter();if(!N)throw Error("WebGPU adapter unavailable");let k=await N.requestDevice();try{let P=function($,q,J=!1,re=!1,fe=!1){let Q=$?[0,1,2,3,4]:[0,1,2];q&&Q.push(5,6);let Fe=k.createShaderModule({code:dl($,q,v,x,y,i,J,re,T,M,E,fe)}),Ne={layout:"auto",primitive:{frontFace:fe?"cw":"ccw"},vertex:{module:Fe,entryPoint:"vertex",buffers:Q.map(pe=>({arrayStride:[12,12,4,8,16,8,16][pe],stepMode:pe===2?"instance":"vertex",attributes:[{shaderLocation:pe,offset:0,format:["float32x3","float32x3","uint32","float32x2","float32x4","uint16x4","float32x4"][pe]}]}))},fragment:{module:Fe,entryPoint:"fragment",targets:J?[]:[{format:x?"rgba16float":L,blend:re?{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}:void 0},...x?.taa&&!fe?[{format:"rgba16float"}]:[]]},depthStencil:{format:"depth24plus",depthWriteEnabled:!re,depthCompare:"less"}};return re?k.createRenderPipeline(Ne):k.createRenderPipelineAsync(Ne)},H=function($=!1,q=!1){return Array.from({length:h==="gpu"?4:2},(J,re)=>P(!!(re&1),re>=2,$,!1,q))};if(R?.some($=>$>k.limits.maxTextureDimension3D))throw RangeError("Irradiance exceeds WebGPU texture limits");let L=U.getPreferredCanvasFormat(),[_,z,O,B,...j]=await Promise.all([qs(k,L,x??!1),il(k),k.createComputePipelineAsync({layout:"auto",compute:{module:k.createShaderModule({code:el}),entryPoint:"scatterModels"}}),k.createComputePipelineAsync({layout:"auto",compute:{module:k.createShaderModule({code:rl(g)}),entryPoint:"cull"}}),...H(),...i?H(!0):[],...E?H(!1,!0):[]]),oe=E?j.splice(h==="gpu"?-4:-2):null,me=i?j.splice(j.length/2):null,Y=y?Xs(k,l):null;if((Y?.bytes??0)!==y)throw RangeError("Environment changed during setup");let V=e.getContext("webgpu");if(!V)throw Error("WebGPU canvas unavailable");V.configure({device:k,format:L,alphaMode:"opaque"});let G=new Float32Array(v?220:g?28:24);return v&&(G[24]=u),G.set(F.map($=>$/I),20),G[23]=n,vl(e,V,k,O,B,j,P,z,g,h,w,G,S,m,_,Y,me,{fog:T,volume:M,dimensions:R,illuminationBytes:A,shadowSize:o,shadowCost:b,mirror:E,captures:oe})}catch(L){throw k.destroy(),L}}function vl(e,t,r,n,i,o,s,a,c,f,l,u,h,d,p,m,y,{fog:x,volume:g,dimensions:v,illuminationBytes:w,shadowSize:b,shadowCost:E,mirror:T,captures:M}){let{limits:R,queue:A}=r,S=GPUBufferUsage,F=(X,ce)=>r.createBuffer({size:X,usage:ce|S.COPY_DST}),I=F(u.byteLength,S.UNIFORM),U=T?.cache?xn():null,N=p?.taa&&F(80,S.UNIFORM),k=y||M,L=T&&new Float32Array(24),P=T&&F(96,S.UNIFORM),_=T&&F(u.byteLength,S.UNIFORM),z=T&&r.createSampler({minFilter:"linear",magFilter:"linear"}),O,B,j;function H({width:X,height:ce}){O?.width===X&&O.height===ce||(O?.destroy(),B?.destroy(),O=r.createTexture({size:[X,ce],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),B=r.createTexture({size:[X,ce],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),j=O.createView(),D&&(D.renderGroups=o.map(D.bindRender)))}let oe=y&&r.createTexture({size:[b,b],format:"depth24plus",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),me=oe?.createView(),Y=y&&F(64,S.UNIFORM),V=[...m?.entries??[]];y&&V.push({binding:9,resource:{buffer:Y}},{binding:10,resource:me},{binding:11,resource:r.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"})});let G=x&&F(x.byteLength,S.UNIFORM);x&&(V.push({binding:14,resource:{buffer:G}}),A.writeBuffer(G,0,x));let $=g&&F(32,S.UNIFORM),q=g&&r.createTexture({dimension:"3d",size:v,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});g&&V.push({binding:15,resource:{buffer:$}},{binding:16,resource:q.createView()},{binding:17,resource:r.createSampler({minFilter:"linear",magFilter:"linear"})});let J,re=r.lost.then(()=>{U?.reset(),Q=!0}),fe=(m?.payloadBytes??0)+(x?.byteLength??0),Q=!1,Fe=!1,Ne=0,pe,D,he,be,ne,Ee=0,Ge=0,tt=!1,We=new Map,it=[],xt=[],Ct=0,vt=new Map,dr=r.createSampler({addressModeU:"repeat",addressModeV:"repeat",minFilter:"linear",mipmapFilter:"linear",magFilter:"linear"}),_r=0;function Qr(X){let{source:ce,width:le,height:Z}=X,te=[le,Z],ue=r.createTexture({size:te,format:X.format,mipLevelCount:X.levels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});if(X.texture=ue,typeof ImageData<"u"&&ce instanceof ImageData){if(!(ce.data instanceof Uint8ClampedArray))throw TypeError("Expected RGBA8 ImageData");A.writeTexture({texture:ue},ce.data,{bytesPerRow:4*le},te)}else A.copyExternalImageToTexture({source:ce},{texture:ue,premultipliedAlpha:!1},te);X.view=ue.createView(),ne+=4*le*Z}function Ot(X){let{maps:ce,settings:le,geometry:Z,variant:te}=X,ue=[];if(ce){X.params=F(le.byteLength,S.UNIFORM),Ue(X.params,le);let xe=ce.find(Boolean);ue.push({binding:0,resource:{buffer:X.params}},{binding:1,resource:dr},...ce.map((Te,je)=>({binding:je+2,resource:(Te??xe).view})))}Z.skin&&(ue.push({binding:7,resource:{buffer:Z.palette}}),N&&ue.push({binding:8,resource:{buffer:Z.priorPalette}})),M&&!X.blend&&(X.captureGroup=r.createBindGroup({layout:M[te].getBindGroupLayout(1),entries:ue.filter(xe=>xe.binding!==8)})),y&&!X.blend&&(X.casterGroup=r.createBindGroup({layout:y[te].getBindGroupLayout(1),entries:ue.filter(xe=>xe.binding<=2||xe.binding===7)})),X.group=r.createBindGroup({layout:o[te].getBindGroupLayout(1),entries:ue})}function pr(X){let{skin:ce}=X,le=ce.gpuPalette;if(X.palette){if(X.changed){let Z=X.lastPose,te=0,ue=le.length;for(;te<ue&&le[te]===Z[te];)te++;if(te===ue)return;for(;le[ue-1]===Z[ue-1];)ue--;let xe=Math.floor(te/16)*64,Te=Math.ceil(ue/16)*64-xe;A.writeBuffer(X.palette,xe,le.buffer,xe,Te),Ee+=Te,ne+=Te,Z.set(le)}}else{let Z=new Uint16Array(ce.indices),te=new Float32Array(ce.weights);X.joints=F(Z.byteLength,S.VERTEX),X.weights=F(te.byteLength,S.VERTEX),X.palette=F(le.byteLength,S.STORAGE|(N?S.COPY_SRC:0)),N&&(X.priorPalette=F(le.byteLength,S.STORAGE)),X.lastPose=new Float32Array(le.length),Ue(X.joints,Z),Ue(X.weights,te),Ue(X.palette,le),Ee+=le.byteLength,X.lastPose.set(le)}}function kt(){if(Fe||Q)throw Error(Fe?"WebGPU stage disposed":"WebGPU device lost")}function ot(X){if(X>d)throw RangeError("WebGPU stage maxBytes exceeded")}function Ue(X,ce){A.writeBuffer(X,0,ce),ne+=ce.byteLength}function kr(X){X.palette?.destroy(),X.priorPalette?.destroy(),X.joints?.destroy(),X.weights?.destroy(),X.position.destroy(),X.normal?.destroy(),X.uv?.destroy(),X.tangent?.destroy();for(let ce of X.levels)ce.buffer.destroy()}function ai(X,ce,le){if(D?.count===X&&D?.n===ce&&D.capacity===le||(p?.reset(),D?.details?.destroy(),D?.models.destroy(),D?.priorModels?.destroy(),D?.objects.destroy(),D?.casterIDs?.destroy(),D?.ids.destroy(),D?.args.destroy(),D=null,!X))return;let Z=F(X*or,S.STORAGE),te=F(X*64,S.STORAGE|(N?S.COPY_SRC:0)),ue=N?F(X*64,S.STORAGE):null,xe=F(le*4,S.STORAGE|S.VERTEX),Te=F(ce*20,S.STORAGE|S.INDIRECT|S.COPY_SRC),je=c?F(ce*16,S.STORAGE):null;function de(Ve,De,Ke=[]){return r.createBindGroup({layout:Ve.getBindGroupLayout(0),entries:[...Ke,...De.map(([gr,st])=>({binding:gr,resource:{buffer:st}}))]})}let lt=T?[...V,{binding:18,resource:{buffer:P}}]:V,Be=(Ve,De)=>(!T||j)&&de(Ve,[[0,I],[1,Z],[4,te],...N?[[12,N],[13,ue]]:[]],T&&De<4?[...lt,{binding:19,resource:j},{binding:20,resource:z}]:V);D={objects:Z,details:je,capacity:le,detailData:c?new Float32Array(ce*4):null,ids:xe,args:Te,count:X,n:ce,models:te,priorModels:ue,matrices:new Float32Array(X*16),patches:new Uint32Array(X),edited:new Uint32Array(X),changed:new Uint32Array(X),data:new Float32Array(X*or/4),records:new Array(X),commands:new Uint32Array(ce*5),patchGroup:de(n,[[0,xe],[1,te]]),computeGroup:de(i,[[0,I],[1,Z],[2,Te],[3,xe],[4,te],...je?[[5,je]]:[]]),captureGroups:M?.map(Ve=>de(Ve,[[0,_],[1,Z],[4,te]],lt)),casterIDs:k&&F(X*4,S.VERTEX),casterGroups:y?.map(Ve=>de(Ve,[[1,Z],[4,te],[9,Y]])),bindRender:Be,renderGroups:o.map(Be)}}function Lr(X,ce,le,Z,te){let ue=0,xe=0;for(let Te=1;Te<=te;Te++){if(Te<te&&(Z[Te]===Z[Te-1]+1||xe>=63))continue;let je=Z[ue]*le,de=(Z[Te-1]+1)*le-je;A.writeBuffer(X,je,ce.buffer,je,de),ne+=de,ue=Te,xe++}}let $t=0;function Pr(X,ce){let le=X.length;if(le*Hs>Math.min(R.maxStorageBufferBindingSize,R.maxBufferSize)||Math.ceil(le/64)>R.maxComputeWorkgroupsPerDimension)throw RangeError("WebGPU instance limit exceeded");let Z=ce+le*(Hs+(N?64:0)+(k?8:4));ot(Z);let te=new Map,ue=[],xe=[],Te=new Map,je=new Map,de=[];function lt(W,se){if(!W)return null;let ie=se?"rgba8unorm-srgb":"rgba8unorm",Re=Te.get(W);if(Re||Te.set(W,Re=new Map),Re.has(ie))return Re.get(ie);let ee=W.naturalWidth??W.videoWidth??W.width,ae=W.naturalHeight??W.videoHeight??W.height;if(![ee,ae].every(_e=>Number.isInteger(_e)&&_e>0&&_e<=R.maxTextureDimension2D))throw RangeError("Invalid material texture dimensions");let we=1+Math.floor(Math.log2(Math.max(ee,ae)));for(let _e=0;_e<we;_e++)Z+=4*Math.max(1,ee>>_e)*Math.max(1,ae>>_e);ot(Z);let rt=vt.get(W)?.get(ie)??{levels:we,format:ie,source:W,width:ee,height:ae,id:++_r};return Re.set(ie,rt),rt}let Be=0;for(let W of X){let{material:se}=W,ie=f==="gpu"?W.skin:null,Re=ie?.source??W.mesh,ee=ie??Re;if(ie){if(!ie.gpuReady)throw RangeError("Unsupported WebGPU skin palette or bounds; use cpu skinning");Be++}let ae=se.alphaMode==="BLEND",we=te.get(ee),rt=We.get(ee);if(!we){let{positions:Xe,normals:ge,indices:ke}=Re,He=rt?.levels??[{indices:ke},...c?.get(W.skin?.source??Re)??[]].map(({indices:xr,maxPixels:vr})=>({indices:xr,maxPixels:vr}));for(let xr of He){let vr=Ys(xr.indices.byteLength);if(vr>R.maxBufferSize)throw RangeError("WebGPU index buffer limit exceeded");Z+=vr}if(Xe.byteLength>R.maxBufferSize)throw RangeError("WebGPU geometry limit exceeded");if(Z+=Xe.byteLength+(ge?.byteLength??0),ot(Z),ie){if(ie.weights.length*4>R.maxBufferSize||ie.gpuPalette.byteLength>R.maxStorageBufferBindingSize)throw RangeError("WebGPU skin buffer limit exceeded");Z+=ie.vertices*24+ie.gpuPalette.byteLength*(N?2:1),ot(Z)}let Je=ie?.gpuRevision??Re.revision,ut=!rt||rt.version!==Je;we={...rt,mesh:Re,changed:ut,levels:He,version:Je,skin:ie,box:ie?ie.gpuBounds:ut?gl(Xe):rt.box,groups:new Map,mapped:!1},te.set(ee,we)}let _e="",Ze,bt;if(se.baseColorTexture||se.normalTexture||se.metallicRoughnessTexture||se.occlusionTexture||se.emissiveTexture){if(!Re.uvs)throw TypeError("WebGPU material textures require UV0");if(!we.mapped){let ge=Re.uvs.length*8;if(ge>R.maxBufferSize)throw RangeError("WebGPU tangent buffer limit exceeded");Z+=Re.uvs.byteLength+ge,ot(Z),we.mapped=!0}let Xe=je.get(se);Xe?{key:_e,maps:Ze,settings:bt}=Xe:(Ze=sl.map((ge,ke)=>lt(se[ge],ke===0||ke===4)),bt=new Float32Array(8),bt.set([0,se.normalScale??1,se.occlusionStrength??1,ae?1:se.opacity??1,se.alphaMode==="MASK"?se.alphaCutoff??.5:0]),new Uint32Array(bt.buffer)[0]=Ze.reduce((ge,ke,He)=>ke?ge|1<<He:ge,0),_e=Ze.map(ge=>ge?.id).join(",")+"/"+bt.subarray(1,5).join(","),Xe={key:_e,maps:Ze,settings:bt},je.set(se,Xe))}ae&&(_e="blend/"+_e);let at=we.groups.get(_e);if(!at){Z+=bt?.byteLength??0,ot(Z);let Xe=rt?.groups.get(_e);at={geometry:we,maps:Ze,settings:bt,blend:ae,variant:(Ze?1:0)+(ie?2:0)+(ae?4:0),index:0,count:0,params:Xe?.params,group:Xe?.group,casterGroup:Xe?.casterGroup,captureGroup:Xe?.captureGroup},we.groups.set(_e,at)}if(ae){let Xe=new Float32Array(6);Qt(Xe,W.matrix,we.box),at={geometry:we,maps:Ze,variant:at.variant,binding:at,box:Xe,count:0},xe.push(at)}at.count||(Z+=we.levels.length*(c?56:40),ot(Z),ue.push(at)),Z+=(we.levels.length-1)*4,at.count++,de.push(at)}let Ve=0,De=0,Ke=0;for(let W of ue)W.index=Ke,W.start=De,W.casterStart=Ve,Ve+=W.count,W.cursor=W.casterStart,Ke+=W.geometry.levels.length,De+=W.count*W.geometry.levels.length;if(ot(Z+Math.max(0,Ne-20*Ke)),he=null,tt=!1,ai(le,Ke,De),le){let{data:W,records:se,objects:ie,matrices:Re,models:ee,patches:ae,edited:we,changed:rt}=D;if(y){let ge=X.map((ke,He)=>{let Je=de[He];if(Je.box)return Je;let ut=new Float32Array(6);return Qt(ut,ke.matrix,Je.geometry.box),{box:ut}});Ue(Y,Ai(u.subarray(20,23),[{items:ge}]))}let _e=new Uint32Array(W.buffer),Ze=0,bt=0,at=0;for(let ge=0;ge<le;ge++){let ke=X[ge],He=se[ge],Je=de[ge],ut=ge*(or/4),xr=!Je.geometry.changed&&_e[ut+15]===Je.start&&_e[ut+11]===Je.index;if(xr&&He===ke)continue;N&&(He?.id!==ke.id||He?.mesh!==ke.mesh||He?.material!==ke.material||Je.geometry.changed&&!Je.geometry.skin)&&p.reset();let vr=W[ge*(or/4)+16];yl(W,_e,ge,ke,Je),(!xr||He?.mesh!==ke.mesh||He.material!==ke.material||W[ge*(or/4)+16]!==vr)&&(rt[bt++]=ge),He?.matrix!==ke.matrix&&(Re.set(ke.matrix,ge*16),(!Ze||we[Ze-1]!==ge-1)&&at++,we[Ze++]=ge),se[ge]=ke}Lr(ie,W,or,rt,bt);let Xe=1+Ze*17;if(at>16&&Xe<=ae.length){ae[0]=$t=Ze;let ge=new Uint32Array(Re.buffer);for(let ke=0;ke<Ze;ke++){let He=we[ke],Je=1+ke*17;ae[Je]=He;for(let ut=0;ut<16;ut++)ae[Je+1+ut]=ge[He*16+ut]}Ue(D.ids,ae.subarray(0,Xe))}else Lr(ee,Re,64,we,Ze);if(k){for(let ge=0;ge<le;ge++)we[de[ge].cursor++]=ge;T?D.captureDirty=!0:Ue(D.casterIDs,we)}}try{let W;for(let se of Te.values())for(let ie of se.values())ie.texture||(Qr(ie),ie.levels>1&&(W??=r.createCommandEncoder(),ol(r,W,ie.texture,a.get(ie.format))));W&&A.submit([W.finish()])}catch(W){throw Ws(Te,vt),W}Ws(vt,Te),vt=Te;for(let[W,se]of We){let ie=te.get(W);for(let[Re,ee]of se.groups)ie?.groups.has(Re)||ee.params?.destroy();ie||kr(se)}let gr=!1,st=D?.detailData,pt=st&&new Uint32Array(st.buffer);for(let W of ue){let se=W.geometry.levels;for(let ie=0;ie<se.length;ie++)D.commands[5*(W.index+ie)]=se[ie].indices.length;if(st){let ie=W.index*4,Re=se[1]?.maxPixels??-1,ee=se[2]?.maxPixels??-1;(st[ie]!==Re||st[ie+1]!==ee||pt[ie+2]!==W.count)&&(st[ie]=Re,st[ie+1]=ee,pt[ie+2]=W.count,gr=!0)}}gr&&Ue(D.details,st);for(let W of te.values()){let{mesh:se,skin:ie}=W;ie&&pr(W);let{positions:Re,normals:ee}=se;if(W.mapped?W.uv?!ie&&W.changed&&se.tangents&&Ue(W.tangent,se.tangents):(W.uv=F(se.uvs.byteLength,S.VERTEX),Ue(W.uv,se.uvs),W.tangent=F(se.uvs.length*8,S.VERTEX),se.tangents&&Ue(W.tangent,se.tangents)):W.uv&&(W.uv.destroy(),W.tangent.destroy(),W.uv=W.tangent=null),!W.position){W.position=F(Re.byteLength,S.VERTEX),ee&&(W.normal=F(ee.byteLength,S.VERTEX));for(let ae of W.levels){let{indices:we}=ae,rt=Ys(we.byteLength);if(ae.buffer=F(rt,S.INDEX),rt===we.byteLength)Ue(ae.buffer,we);else{let _e=new Uint16Array(we.length+1);_e.set(we),Ue(ae.buffer,_e)}}}(ie?!We.has(ie):W.changed)&&(Ue(W.position,Re),ee&&Ue(W.normal,ee))}let yr=0;for(let W of ue){let se=W.binding??W,ie=se.variant;se.blend&&(yr+=W.geometry.levels.length,o[ie]||(o[ie]=s(!!W.maps,!!W.geometry.skin,!1,!0),D.renderGroups[ie]=D.bindRender(o[ie],ie))),(se.maps||se.geometry.skin)&&!se.group&&Ot(se),W.binding&&(W.group=se.group)}return xt=xe,Ct=yr,Ge=Be,We=te,it=xe.length?ue.filter(W=>!W.binding):ue,Z-ce}function K(X,ce,le=it){let Z=ce==="shadow",te=ce==="capture",ue=Z||te,xe=Z?y:te?M:o,Te=Z?D.casterGroups:te?D.captureGroups:D.renderGroups,je;for(let de of le){let lt=te?de.captureCount:de.count;if(!lt)continue;let Be=de.geometry,Ve=xe[de.variant];if(je!==Ve&&(X.setPipeline(Ve),X.setBindGroup(0,Te[de.variant]),je=Ve),de.group&&X.setBindGroup(1,Z?de.casterGroup:te?de.captureGroup:de.group),Be.skin){let De=de.maps?5:3;X.setVertexBuffer(De,Be.joints),X.setVertexBuffer(De+1,Be.weights)}de.maps&&(X.setVertexBuffer(3,Be.uv),X.setVertexBuffer(4,Be.tangent)),X.setVertexBuffer(0,Be.position),X.setVertexBuffer(1,Be.normal??Be.position);for(let De=0;De<(ue?1:Be.levels.length);De++){let Ke=Be.levels[De];X.setVertexBuffer(2,ue?D.casterIDs:D.ids,(ue?de.casterStart:de.start+De*de.count)*4,de.count*4),X.setIndexBuffer(Ke.buffer,Ke.indices instanceof Uint16Array?"uint16":"uint32"),te&&(ye++,ze+=Ke.indices.length*lt/3),ue?X.drawIndexed(Ke.indices.length,lt):X.drawIndexedIndirect(D.args,(de.index+De)*20)}}}let ye=0,ze=0,mr=0,en=!1;function mc(X,ce={}){kt();let le=U?.reset(),{width:Z,height:te}=e;if(![Z,te].every(ee=>Number.isInteger(ee)&&ee>0&&ee<=R.maxTextureDimension2D))throw RangeError("Invalid canvas dimensions");if(g&&(Mr(g),v.some((ee,ae)=>ee!==g.size[ae])))throw RangeError("Irradiance dimensions changed");let ue=p?.bytes(Z,te)??0,xe=T&&bn(T,Z,te),Te=T?xe.bytes+96+u.byteLength:0,je=w+E+Te+Z*te*4+u.byteLength+(N?80:0)+ue+(m?.bytes??0);ot(je);let{m:de,eye:lt}=St(ce,Z/te),Be=f==="gpu"?X[Gt]():X.update(),Ve=l?.(X);Ve&&(u.set(Ve,28),new Uint32Array(u.buffer)[25]=Ve.length/12),ne=$t=Ee=0,ye=ze=0,he!==X&&p?.reset();let De=he!==X||be!==X.revision;if(!De){for(let[ee,ae]of We)if((ae.skin?.gpuRevision??ee.revision)!==ae.version){De=!0;break}}if(De){try{mr=Pr(Be,je),en=!!y}catch(ee){throw D&&D.records.fill(void 0),he=null,tt=!1,ee}he=X,be=X.revision}else ot(je+mr+Math.max(0,Ne-20*(D?.n??0)));(pe?.width!==Z||pe.height!==te)&&(pe?.destroy(),pe=r.createTexture({size:[Z,te],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT})),c&&(u[26]=Z,u[27]=te);let Ke=0;g&&J!==g.revision&&(Ue($,g.uniforms),A.writeTexture({texture:q},g.data,{bytesPerRow:v[0]*4,rowsPerImage:v[1]},v),Ke=g.data.byteLength,ne+=Ke,J=g.revision,p?.reset()),T&&H(xe);let gr=p?.begin(Z,te),st=!!le&&!De&&!en&&!Ke&&U.matches(Z,te,de,lt,Ve);if(u.set(N?p.project(de,Z,te,Ue,N):de),u.set(lt,16),new Uint32Array(u.buffer)[19]=Be.length,Ue(I,u),T&&!st){let ee=wn(de,lt,T.height);if(D&&(D.captureDirty||ee.m.some((ae,we)=>ae!==L[we]))){let ae=Fi(ee.m,T);ml(D,it,ae)&&Ue(D.casterIDs,D.changed),D.captureDirty=!1}L.set(ee.m),L.set([T.height,T.strength,T.roughness,T.distortion,T.tolerance,T.clipBias],16),Ue(P,L),u.set(ee.m),u.set(ee.eye,16),Ue(_,u)}let pt=r.createCommandEncoder();if(D){if(Ue(D.args,D.commands),$t){let ae=pt.beginComputePass();ae.setPipeline(n),ae.setBindGroup(0,D.patchGroup),ae.dispatchWorkgroups(Math.ceil($t/64)),ae.end()}let ee=pt.beginComputePass();ee.setPipeline(i),ee.setBindGroup(0,D.computeGroup),ee.dispatchWorkgroups(Math.ceil(Be.length/64)),ee.end()}let yr=D&&en;if(yr){let ee=pt.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:me,depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});K(ee,"shadow"),ee.end()}if(T&&D&&!st){let ee=pt.beginRenderPass({colorAttachments:[{view:j,loadOp:"clear",clearValue:h,storeOp:"store"}],depthStencilAttachment:{view:B.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});K(ee,"capture"),ee.end()}let W=t.getCurrentTexture().createView(),se=pt.beginRenderPass({colorAttachments:[{view:gr??W,loadOp:"clear",clearValue:h,storeOp:"store"},...N?[{view:p.motion,loadOp:"clear",storeOp:"store"}]:[]],depthStencilAttachment:{view:pe.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});if(D&&K(se,"main"),xt.length){for(let ee of xt){let ae=ee.box;ee.depth=de[3]*ae[0]+de[7]*ae[1]+de[11]*ae[2]+de[15]}xt.sort((ee,ae)=>ae.depth-ee.depth||ee.index-ae.index),K(se,"main",xt)}if(se.end(),N&&D){pt.copyBufferToBuffer(D.models,0,D.priorModels,0,D.models.size);for(let ee of We.values())ee.palette&&pt.copyBufferToBuffer(ee.palette,0,ee.priorPalette,0,ee.palette.size)}let ie=p?.end(pt,W)??0;A.submit([pt.finish()]),D&&U?.commit(Z,te,de,lt,Ve),en=!1,ne+=fe,fe=0,tt=!0;let Re=yr?it.reduce((ee,ae)=>ee+ae.geometry.levels[0].indices.length*ae.count/3,0):0;return{instances:Be.length,batches:D?.n??0,transparentDrawCalls:Ct,meshes:We.size,textures:vt.size,uploadedBytes:ne,irradianceBytes:Ke,shadowBytes:y?E+Be.length*4:0,shadowDrawCalls:yr?it.length:0,shadowTriangles:Re,reflectionReused:st,reflectionDrawCalls:ye,reflectionTriangles:ze,reflectionBytes:xe?.bytes??0,environmentBytes:m?.bytes??0,hdrBytes:p?Z*te*4+ue:0,postDrawCalls:ie,temporalSamples:p?.commit(de)??0,gpuSkins:Ge,paletteBytes:Ee}}async function Eo(X){if(kt(),Ne)throw Error("Visibility readback already pending");if(!tt)throw Error("Draw a frame before reading visibility");if(!D)return X?[]:0;let ce=D.args.size,le=r.createBuffer({size:ce,usage:S.MAP_READ|S.COPY_DST});Ne=ce;try{let Z=r.createCommandEncoder();Z.copyBufferToBuffer(D.args,0,le,0,ce),A.submit([Z.finish()]),await le.mapAsync(GPUMapMode.READ),kt();let te=new Uint32Array(le.getMappedRange());if(X)return Array.from({length:te.length/5},(xe,Te)=>te[Te*5+1]);let ue=0;for(let xe=1;xe<te.length;xe+=5)ue+=te[xe];return ue}finally{le.destroy(),Ne=0}}return{draw:mc,resetHistory(){U?.reset(),p?.reset()},visibleCount:()=>Eo(!1),visibleCounts:()=>Eo(!0),whenLost:re,get lost(){return Q},dispose(){Fe||(Fe=!0,U?.reset(),he=null,it=[],xt=[],We.clear(),vt.clear(),D=null,O?.destroy(),B?.destroy(),P?.destroy(),_?.destroy(),oe?.destroy(),Y?.destroy(),G?.destroy(),$?.destroy(),q?.destroy(),m?.dispose(),p?.dispose(),t.unconfigure(),r.destroy())}}}function Zs(e={}){return Qs(e)}async function Js(e={}){let{canvas:t,graphics:r}=e;if(!t)throw TypeError("WebGPU requires a canvas");let n=await Bn(t,e.lights?.length&&r?.lights===void 0?{...r,lights:e.lights}:r);try{return Qs(e,n)}catch(i){throw n.dispose(),i}}function Qs({canvas:e,scene:t=new nt,physics:r=new jt,camera:n={},graphics:i,lights:o,pixelRatio:s=1,adaptiveResolution:a=!1,step:c,render:f,hz:l,maxSteps:u,capacity:h,playback:d},p){if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid pixel ratio");if(c!==void 0&&typeof c!="function")throw TypeError("Expected step callback");if(f!==void 0&&typeof f!="function")throw TypeError("Expected render callback");if(a!==!1&&a!==!0&&(!a||typeof a!="object"||Array.isArray(a)))throw TypeError("Expected adaptive resolution options");let m=a===!1?null:zi(a===!0?{}:a),y,x=!1,g,v,w=null,b=!1,E=!1,T=new AbortController,M=new Fr({hz:l,maxSteps:u,capacity:h,playback:d,step:(N,k,L)=>c?.(U,N,k,L),render:N=>{if(g&&m&&M.running&&!b){let k=performance.now();y!==void 0&&m.sample(k-y)&&S(void 0,!1),y=k}f?.(U,N),g&&!x&&F()}});function R(){if(x)throw Error("Engine disposed")}function A(){R(),e&&S()}function S(N,k=!0){let L=getComputedStyle(e),P=N?.width??e.clientWidth-parseFloat(L.paddingLeft)-parseFloat(L.paddingRight),_=N?.height??e.clientHeight-parseFloat(L.paddingTop)-parseFloat(L.paddingBottom);if(!(P>0&&_>0))return;let{width:z,height:O}=m?m.size(P,_,s):{width:Math.round(P*s),height:Math.round(_*s)};if(!(z>0&&O>0)||e.width===z&&e.height===O)return;let B=L.width,j=L.height;e.width!==z&&(e.width=z),e.height!==O&&(e.height=O),L.width!==B&&(e.style.width=B),L.height!==j&&(e.style.height=j),k&&w&&!b&&F()}function F(){if(R(),!g)throw Error("Drawing requires a canvas");return w=g.draw(t,n),w}function I(){e&&(document.hidden||b)||E?(y=void 0,m?.reset(m.scale),M.pause()):M.paused&&(g?.resetHistory?.(),M.resume())}let U={scene:t,physics:r,camera:n,runtime:M,resolution:m,...p?{gpu:p}:{},get stats(){return w},get disposed(){return x},draw:F,resize:A,resetHistory(){R(),g?.resetHistory?.()},start(N){return R(),M.start(N),I(),U},stop(){return R(),M.stop(),y=void 0,m?.reset(m.scale),U},pause(){return R(),E=!0,I(),U},resume(){return R(),E=!1,I(),U},advance(N,k){return R(),M.advance(N,k)},dispose(){x||(x=!0,T.abort(),v?.disconnect(),M.dispose(),g?.dispose(),g=void 0)}};if(e)try{A(),g=p??Nn(e,o?.length&&i?.lights===void 0?{...i,lights:o}:i);let N={signal:T.signal};p?p.whenLost.then(()=>{x||(b=!0,I())}):(e.addEventListener("webglcontextlost",()=>{b=!0,I()},N),e.addEventListener("webglcontextrestored",()=>{b=!1,I(),F()},N)),document.addEventListener("visibilitychange",I,N),typeof ResizeObserver<"u"&&(v=new ResizeObserver(([k])=>{x||S(k.contentRect)}),v.observe(e))}catch(N){throw U.dispose(),N}return U}function ea({positions:e,indices:t,normals:r,uvs:n,tangents:i}){function o(d,p,m){if(!Array.isArray(d)&&!(ArrayBuffer.isView(d)&&typeof d.length=="number"))throw TypeError(p+" must be a numeric array");if(!d.length||d.length%m)throw RangeError(p+" must contain complete groups of "+m);return d.length/m}let s=o(e,"positions",3);o(t,"indices",3);function a(d,p,m){if(o(d,p,m)!==s)throw RangeError(p+" must match the position count");let y=new Float32Array(d.length);for(let x=0;x<y.length;x++){let g=d[x];if(!Number.isFinite(g)||!Number.isFinite(Math.fround(g)))throw RangeError(p+"["+x+"] must be a finite float32");y[x]=g}return y}let c=a(e,"positions",3),f=s<=65536?new Uint16Array(t.length):new Uint32Array(t.length);for(let d=0;d<f.length;d++){let p=t[d];if(!Number.isInteger(p)||p<0||p>=s)throw RangeError("indices["+d+"] must be a valid vertex index");f[d]=p}let l=r===void 0?new Float32Array(c.length):a(r,"normals",3),u={positions:c,indices:f,normals:l};n!==void 0&&(u.uvs=a(n,"uvs",2));let h=r===void 0?new Float64Array(c.length):l;if(r===void 0)for(let d=0;d<f.length;d+=3){let p=3*f[d],m=3*f[d+1],y=3*f[d+2],x=c[m]-c[p],g=c[m+1]-c[p+1],v=c[m+2]-c[p+2],w=c[y]-c[p],b=c[y+1]-c[p+1],E=c[y+2]-c[p+2],T=g*E-v*b,M=v*w-x*E,R=x*b-g*w;for(let A=d;A<d+3;A++){let S=3*f[A];h[S]+=T,h[S+1]+=M,h[S+2]+=R}}for(let d=0;d<l.length;d+=3){let p=Math.hypot(h[d],h[d+1],h[d+2]);if(p)l[d]=h[d]/p,l[d+1]=h[d+1]/p,l[d+2]=h[d+2]/p;else{if(r!==void 0)throw RangeError("normals must be nonzero at vertex "+d/3);l[d+1]=1}}if(i!==void 0){let d=a(i,"tangents",4);for(let p=0;p<d.length;p+=4)if(Math.abs(Math.hypot(d[p],d[p+1],d[p+2])-1)>.001||Math.abs(d[p+3])!==1)throw RangeError("Invalid tangent at vertex "+p/4);u.tangents=d}return u}function bl(){return`self.onmessage = function(event) {
    try {
      const mesh = (${ea.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`}async function ta(e,{signal:t,worker:r=!0}={}){if(typeof r!="boolean")throw TypeError("worker must be boolean");if(t!==void 0&&(typeof t?.aborted!="boolean"||typeof t.addEventListener!="function"||typeof t.removeEventListener!="function"))throw TypeError("signal must be an AbortSignal");if(t?.aborted)throw t.reason;let{positions:n,indices:i,normals:o,uvs:s,tangents:a}=e,c={positions:n,indices:i,normals:o,uvs:s,tangents:a};if(r&&typeof Worker=="function"){let f,l,u,h;try{f=URL.createObjectURL(new Blob([bl()],{type:"text/javascript"})),l=new Worker(f),h=await new Promise((d,p)=>{if(u=()=>p(t.reason),t?.addEventListener("abort",u,{once:!0}),t?.aborted)return u();l.onmessage=m=>d(m.data),l.onerror=m=>{m.preventDefault(),d(null)},l.onmessageerror=()=>d(null),l.postMessage(c)})}catch{}finally{u&&t?.removeEventListener("abort",u),l?.terminate(),f&&URL.revokeObjectURL(f)}if(t?.aborted)throw t.reason;if(h?.mesh)return h.mesh;if(h?.message){let d=h.name==="TypeError"?TypeError:RangeError;throw new d(h.message)}}if(await Promise.resolve(),t?.aborted)throw t.reason;return ea(c)}var wl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Xr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Cn(e,t){if(!Array.isArray(e)&&!ArrayBuffer.isView(e)||e.length!==3||![e[0],e[1],e[2]].every(Number.isFinite))throw TypeError(t+" must be three finite numbers")}function On(e){let t=Math.hypot(...e);if(!t||!Number.isFinite(t))throw RangeError("Invalid direction");return[e[0]/t,e[1]/t,e[2]/t]}function na(e,t,r,n){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");if(![t,r,n].every(Number.isFinite)||t<=0)throw RangeError("Expected a positive aspect and finite coordinates");let{eye:i,m:o}=St(e,t),s=(a,c)=>[0,4,8].map(f=>o[f+a]-c*o[f+3]);return{origin:i,direction:On(Xr(s(1,n),s(0,r)))}}var Oi=6,Ci=new WeakMap,ra=new WeakMap,ia=()=>[1/0,1/0,1/0,-1/0,-1/0,-1/0];function oa(e){let t=ra.get(e);if(t&&t.revision===e.revision)return t;let r=ia(),n=e.positions;for(let i=0;i<n.length;i+=3)for(let o=0;o<3;o++)r[o]=Math.min(r[o],n[i+o]),r[o+3]=Math.max(r[o+3],n[i+o]);return t={box:r,revision:e.revision},ra.set(e,t),t}function sa(e,t,r){let n=oa(e.mesh).box,i=e.matrix;for(let o=0;o<3;o++){let s=i[12+o],a=s;for(let c=0;c<3;c++){let f=i[c*4+o],l=f*n[c],u=f*n[c+3];s+=Math.min(l,u),a+=Math.max(l,u)}t[r+o]=s,t[r+o+3]=a}}function El({positions:e,indices:t}){return aa(t.length/3,(r,n,i)=>{let o=t[r*3]*3,s=t[r*3+1]*3,a=t[r*3+2]*3;for(let c=0;c<3;c++)n[i+c]=Math.min(e[o+c],e[s+c],e[a+c]),n[i+c+3]=Math.max(e[o+c],e[s+c],e[a+c])},Float32Array)}function aa(e,t,r=Float64Array){let n=e,i=new r(e*6),o=new Uint32Array(e);for(let c=0;c<e;c++)t(c,i,6*c),o[c]=c;function s(c,f){let l=1/0,u=1/0,h=1/0,d=-1/0,p=-1/0,m=-1/0;for(let x=c;x<f;x++){let g=6*o[x];l=Math.min(l,i[g]),u=Math.min(u,i[g+1]),h=Math.min(h,i[g+2]),d=Math.max(d,i[g+3]),p=Math.max(p,i[g+4]),m=Math.max(m,i[g+5])}let y=[l,u,h,d,p,m];return f-c<=Oi?(n-=f-c,n||(i=null),{box:y,start:c,end:f}):{box:y,start:c,end:f,left:null,right:null}}function a(c){let{box:f,start:l,end:u}=c,h=0;for(let m=1;m<3;m++)f[m+3]-f[m]>f[h+3]-f[h]&&(h=m);let d=f[h]+f[h+3],p=l;for(let m=l;m<u;m++){let y=6*o[m]+h;if(i[y]+i[y+3]<d){let x=o[m];o[m]=o[p],o[p++]=x}}Math.min(p-l,u-p)<(u-l)/8&&(p=l+Math.floor((u-l)/2)),c.left=s(l,p),c.right=s(p,u)}return{root:s(0,e),order:o,split:a}}function Dn(e,t,r){let n=0,i=1/0;for(let o=0;o<3;o++){if(!r[o]){if(t[o]<e[o]||t[o]>e[o+3])return 1/0;continue}let s=(e[o]-t[o])/r[o],a=(e[o+3]-t[o])/r[o];if(n=Math.max(n,Math.min(s,a)),i=Math.min(i,Math.max(s,a)),n>i)return 1/0}return n}function ca(e,t,r,n,i){function o(s,a){if(a===1/0||a>n.limit)return;if(!s.left&&s.end-s.start>Oi&&e.split(s),!s.left){for(let l=s.start;l<s.end;l++)i(e.order[l]);return}let c=Dn(s.left.box,t,r),f=Dn(s.right.box,t,r);c<=f?(o(s.left,c),o(s.right,f)):(o(s.right,f),o(s.left,c))}o(e.root,Dn(e.root.box,t,r))}function Tl(e){let t=[e[0],e[1],e[2]],r=[e[4],e[5],e[6]],n=[e[8],e[9],e[10]],i=Xr(r,n),o=Xr(n,t),s=Xr(t,r);return[...i,...o,...s,wl(t,i)]}function Ml(e,t,r,n,i){let{mesh:o,matrix:s,material:a}=e,c=r[0]-s[12],f=r[1]-s[13],l=r[2]-s[14],u=i.o,h=i.d;for(let g=0;g<3;g++){let v=t[g*3],w=t[g*3+1],b=t[g*3+2];u[g]=(v*c+w*f+b*l)/t[9],h[g]=(v*n[0]+w*n[1]+b*n[2])/t[9]}let d=oa(o),p=Dn(d.box,u,h);if(p===1/0||p>i.limit)return;let{positions:m,indices:y}=o;function x(g){let v=y[g*3]*3,w=y[g*3+1]*3,b=y[g*3+2]*3,E=m[w]-m[v],T=m[w+1]-m[v+1],M=m[w+2]-m[v+2],R=m[b]-m[v],A=m[b+1]-m[v+1],S=m[b+2]-m[v+2],F=h[1]*S-h[2]*A,I=h[2]*R-h[0]*S,U=h[0]*A-h[1]*R,N=E*F+T*I+M*U;if(N===0||!a.doubleSided&&N<0)return;let k=u[0]-m[v],L=u[1]-m[v+1],P=u[2]-m[v+2],_=(k*F+L*I+P*U)/N;if(_<0||_>1)return;let z=L*M-P*T,O=P*E-k*M,B=k*T-L*E,j=(h[0]*z+h[1]*O+h[2]*B)/N;if(j<0||_+j>1)return;let H=(R*z+A*O+S*B)/N;H<0||H>i.limit||!Number.isFinite(H)||(i.limit=H,i.item=e,i.rows=t,i.t=g,i.u=_,i.v=j,i.sign=N<0?-1:1)}if(y.length<=3*Oi)for(let g=0;g<y.length/3;g++)x(g);else d.tree??=El(o),ca(d.tree,u,h,i,x)}function Rl({item:e,rows:t,limit:r,t:n,u:i,v:o,sign:s},a,c){let{positions:f,indices:l,normals:u,uvs:h}=e.mesh,d=l[n*3],p=l[n*3+1],m=l[n*3+2],y=1-i-o;function x(w,b,E){return y*w[d*b+E]+i*w[p*b+E]+o*w[m*b+E]}let g=u&&[x(u,3,0),x(u,3,1),x(u,3,2)];if(!g||!Math.hypot(...g)){let w=b=>[f[b]-f[d*3],f[b+1]-f[d*3+1],f[b+2]-f[d*3+2]];g=Xr(w(p*3),w(m*3))}let v=w=>(g[0]*t[w]+g[1]*t[w+3]+g[2]*t[w+6])*s/t[9];return{id:e.id,triangle:n,distance:r,point:[a[0]+r*c[0],a[1]+r*c[1],a[2]+r*c[2]],normal:On([v(0),v(1),v(2)]),uv:h?[x(h,2,0),x(h,2,1)]:null,barycentric:[y,i,o]}}function fa(e,t,r,n=1/0){if(!e||typeof e.update!="function")throw TypeError("Expected a Scene");if(Cn(t,"origin"),Cn(r,"direction"),!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Expected nonnegative maxDistance");r=On(r);let i=e.update();if(!i.length)return Ci.delete(e),null;let o=Ci.get(e);if(!o||e.revision===void 0||o.revision!==e.revision||o.dynamic.some(([a,c])=>a.revision!==c)){o=aa(i.length,(c,f,l)=>sa(i[c],f,l)),o.revision=e.revision,o.inverses=new Array(i.length);let a=new Map;for(let{mesh:c}of i)c.revision!==void 0&&a.set(c,c.revision);o.dynamic=Array.from(a),Ci.set(e,o)}let s={limit:n,o:[0,0,0],d:[0,0,0],item:null,rows:null,t:0,u:0,v:0,sign:1};return ca(o,t,r,s,a=>Ml(i[a],o.inverses[a]??=Tl(i[a].matrix),t,r,s)),s.item?Rl(s,t,r):null}function la(e,{aspect:t=1,fov:r=Math.PI/3,padding:n=1.1,direction:i=[0,.2,1],up:o=[0,1,0]}={}){if(!Number.isFinite(t)||t<=0||!Number.isFinite(n)||n<1||!Number.isFinite(r)||r<=0||r>=Math.PI)throw RangeError("Invalid camera fit settings");Cn(i,"direction"),Cn(o,"up");let s=On(i),a=e.update();if(!a.length)throw RangeError("No visible geometry to frame");let c=ia(),f=new Float64Array(6);for(let m of a){sa(m,f,0);for(let y=0;y<3;y++)c[y]=Math.min(c[y],f[y]),c[y+3]=Math.max(c[y+3],f[y+3])}let l=[0,1,2].map(m=>(c[m+3]+c[m])/2),u=Math.max(1e-6,Math.hypot(...l.map((m,y)=>m-c[y]))),h=Math.atan(Math.tan(r*.5)*Math.min(t,1)),d=u*n/Math.sin(h),p={eye:l.map((m,y)=>m+s[y]*d),target:l,up:Array.from(o),fov:r,near:Math.max(u*1e-5,(d-u)*.5),far:d+u*1.2};return St(p,t),p}var Ye=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Qe=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Oe=(e,t,r)=>[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[2]*r],ar=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],ma=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Bt=e=>Math.hypot(e[0],e[1],e[2]),qr=(e,t)=>[e[t],e[t+1],e[t+2]],ua=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],Ir=e=>Number.isFinite(e)&&Math.abs(e)<=1e40;function Xi(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3||!qr(e,0).every(Ir))throw TypeError(t+" must contain three finite world coordinates");return qr(e,0)}function Gi(e,t,r){if(!Ir(t)||t<1e-30)throw RangeError("Expected positive finite sphere radius in range");return[Xi(e,"center"),Xi(r,"delta")]}function Al(e){if(!Array.isArray(e))throw TypeError("Expected terrain source array");let t=0,r=new Set;for(let c of e){let{id:f,mesh:l,matrix:u=ua}=c??{};if(typeof f!="string"||!f.trim()||r.has(f))throw TypeError("Expected unique nonempty terrain id");if(r.add(f),!(l?.positions instanceof Float32Array)||l.positions.length%3||!(l.indices instanceof Uint16Array||l.indices instanceof Uint32Array)||l.indices.length%3)throw TypeError("Expected indexed triangle geometry");if(!(Array.isArray(u)||ArrayBuffer.isView(u))||u.length!==16||!Array.from(u).every(Number.isFinite)||u[3]||u[7]||u[11]||u[15]!==1)throw TypeError("Expected finite affine matrix");if(t+=l.indices.length/3,t>1e6)throw RangeError("Terrain exceeds one million triangles")}let n=new Float64Array(t*9),i=new Uint32Array(t),o=[],s=[],a=0;for(let{id:c,mesh:f,matrix:l=ua}of e){let u=f.positions;s.push(a/9),i.fill(o.length,a/9,a/9+f.indices.length/3),o.push(c);for(let h of f.indices){let d=3*h;if(d>=u.length)throw RangeError("Terrain index outside positions");for(let p=0;p<3;p++){let m=u[d]*l[p]+u[d+1]*l[4+p]+u[d+2]*l[8+p]+l[12+p];if(!Ir(m))throw RangeError("Invalid transformed terrain coordinate");n[a++]=m}}}return{data:n,owner:i,names:o,starts:s}}function qi(e,t,r,n){if(r===n)return null;let i=[1/0,1/0,1/0],o=[-1/0,-1/0,-1/0];for(let l=r;l<n;l++)for(let u=0;u<3;u++){let h=t[l]*9+u;i[u]=Math.min(i[u],e[h],e[h+3],e[h+6]),o[u]=Math.max(o[u],e[h],e[h+3],e[h+6])}if(n-r<=8)return{lo:i,hi:o,start:r,end:n};let s=Qe(o,i),a=s.indexOf(Math.max(...s)),c=1.5*(i[a]+o[a]),f=r;for(let l=r;l<n;l++){let u=t[l]*9+a;if(e[u]+e[u+3]+e[u+6]<c){let h=t[l];t[l]=t[f],t[f++]=h}}return Math.min(f-r,n-f)<(n-r)/8&&(f=r+n>>1),{lo:i,hi:o,left:qi(e,t,r,f),right:qi(e,t,f,n)}}function Vi(e,t,r,n,i,o){let s=0,a=i;for(let c=0;c<3;c++){let f=c===1?r+o:r,l=e.lo[c]-t[c]-f,u=e.hi[c]-t[c]+f;if(n[c]){let h=l/n[c],d=u/n[c];if(s=Math.max(s,Math.min(h,d)),a=Math.min(a,Math.max(h,d)),s>a)return 1/0}else if(l>0||u<0)return 1/0}return s}function Wi(e,t,r,n){for(let i=0;i<e.length;i++){let o=Qe(e[(i+1)%e.length],e[i]);if(Ye(ma(o,Qe(r,e[i])),t)<-n*Bt(o))return!1}return!0}function ha(e,t,r,n){let i=Ye(t,t);if(!i)return 1/0;let o=-Ye(e,t)/i;if(o<=0)return 1/0;let s=Bt(Oe(e,t,o));return s>=r-n?1/0:o-Math.sqrt((r-s)*(r+s)/i)}function da(e,t,r,n,i,o,s){let a=Ye(t,Qe(r,e[0])),c=Ye(t,i),f=a<0?-1:a>0?1:c>0?-1:1,l=Oe(r,t,-a),u=l,h=Math.abs(a),d=Wi(e,t,l,o);if(!d){h=1/0;for(let y=0;y<e.length;y++){let x=e[y],g=Qe(e[(y+1)%e.length],x),v=Math.max(0,Math.min(1,Ye(Qe(r,x),g)/Ye(g,g))),w=Oe(x,g,v),b=Bt(Qe(r,w));b<h&&(u=w,h=b)}}if(h<=n+o){let y=d||!h?ar(t,f):ar(Qe(r,u),1/h),x=Math.max(0,n-h);return x>o||Ye(i,y)<-Number.EPSILON*8*Bt(i)?{fraction:0,point:u,normal:y,penetration:x}:null}if(c*f<0){let y=(f*n-a)/c;if(y>=0&&y<=s){let x=Oe(Oe(r,i,y),t,-f*n);if(Wi(e,t,x,o))return{fraction:y,point:x,normal:ar(t,f),penetration:0}}}let p=null;function m(y,x){let g=Oe(Qe(r,x),i,y),v=Bt(g);!v||Ye(g,i)>=0||(s=y,p={fraction:y,point:x,normal:ar(g,1/v),penetration:0})}for(let y=0;y<e.length;y++){let x=e[y],g=Qe(e[(y+1)%e.length],x),v=Qe(r,x),w=ha(v,i,n,o);w>=0&&w<=s&&m(w,x);let b=Ye(g,g),E=Ye(v,g)/b,T=Ye(i,g)/b,M=ha(Oe(v,g,-E),Oe(i,g,-T),n,o);if(M>=0&&M<=s){let R=E+T*M;R>=0&&R<=1&&m(M,Oe(x,g,R))}}return p}function Fl(e,t,r,n,i,o,s,a,c){let f=t*9,l=e.data,u=[qr(l,f),qr(l,f+3),qr(l,f+6)],h=ma(Qe(u[1],u[0]),Qe(u[2],u[0])),d=Bt(h);if(!d)return null;let p=ar(h,1/d);if(!a)return da(u,p,r,n,i,o,s);let m=u.map(([M,R,A])=>[M,R-a,A]),y=u.map(([M,R,A])=>[M,R+a,A]),x=null,g=p[1]!==0,v,w=1/0;function b(M,R,A,S){if(g){let I=A*Ye(R,Qe(M[0],r));if(I<0)g=!1;else if(I<w){w=I;let U=ar(R,A);v={fraction:0,normal:U,point:S(Oe(r,U,I)),penetration:n+I}}}let F=da(M,R,r,n,i,o,s);!F||x&&F.fraction===s&&F.penetration<=x.penetration||(s=F.fraction,F.point=S(F.point),x=F)}let E=Math.sign(p[1]);b(m,p,-E,([M,R,A])=>[M,R+a,A]),b(y,p,E,([M,R,A])=>[M,R-a,A]);let T=c&&g&&Wi(u,p,v.point,o)?v:null;for(let M=0;M<3;M++){let R=(M+1)%3,A=u[M],S=Qe(u[R],A),F=Math.hypot(S[0],S[2]);if(!F)continue;let I=[-S[2]/F,0,S[0]/F];b([m[M],m[R],y[R],y[M]],I,E,([U,,N])=>{let k=((U-A[0])*S[0]+(N-A[2])*S[2])/(F*F);return Oe(A,S,Math.min(1,Math.max(0,k)))})}return g?T??v:x}function pa(e,t){if(!Ir(e)||e<2*t)throw RangeError("Capsule height must be finite and at least twice the radius");return e/2-t}function ji(e,t,r,n,i,o=!1,s=0,a=!1){if(!e.root)return null;let c=null,f=1,l=Math.min(r*1e-6,Math.max(r*1e-10,8*Number.EPSILON*Bt(t)));function u(h,d){if(!(d>f)){if(i.nodesVisited++,h.left){let p=Vi(h.left,t,r+l,n,f,s),m=Vi(h.right,t,r+l,n,f,s);p<=m?(u(h.left,p),u(h.right,m)):(u(h.right,m),u(h.left,p));return}for(let p=h.start;p<h.end;p++){i.trianglesTested++;let m=e.order[p],y=e.owner[m],x=Fl(e,m,t,r,n,l,f,s,a);if(!x)continue;let g=e.names[y],v=m-e.starts[y];if(c&&x.fraction===f){let w=x.penetration-c.penetration,b=o?l:0;if(w<-b)continue;if(w<=b){let E=o?x.normal[1]-c.normal[1]:0;if(E<0||E===0&&(g>c.id||g===c.id&&v>c.triangle))continue}}f=x.fraction,c={id:g,triangle:v,...x,distance:Bt(n)*f}}}}return u(e.root,Vi(e.root,t,r+l,n,1,s)),c}var Sr=class e{#e;#t={nodesVisited:0,trianglesTested:0};constructor(t){let r=Al(t),n=new Uint32Array(r.owner.length);for(let i=0;i<n.length;i++)n[i]=i;this.#e={...r,order:n,root:qi(r.data,n,0,n.length)}}static fromScene(t,r){let n=t.update();return new e(r===void 0?n:n.filter(r))}get size(){return this.#e.order.length}get stats(){return{...this.#t}}sweep(t,r,n){let[i,o]=Gi(t,r,n);return this.#t={nodesVisited:0,trianglesTested:0},ji(this.#e,i,r,o,this.#t)}sweepCapsule(t,r,n,i){let[o,s]=Gi(t,r,i),a=pa(n,r);return this.#t={nodesVisited:0,trianglesTested:0},ji(this.#e,o,r,s,this.#t,!1,a)}move(t,r,n,i){return this.#r(t,r,0,n,i)}moveCapsule(t,r,n,i,o){return this.#r(t,r,pa(n,r),i,o)}#r(t,r,n,i,{maxSlope:o=Math.PI/4,iterations:s=8,snapDistance:a=0,stepHeight:c=0}={}){let[f,l]=Gi(t,r,i);if(!Number.isFinite(o)||o<0||o>Math.PI/2)throw RangeError("maxSlope must be in [0, pi/2]");if(!Number.isInteger(s)||s<1||s>32)throw RangeError("iterations must be an integer from 1 to 32");if(!Ir(a)||a<0)throw RangeError("Invalid snapDistance");if(!Ir(c)||c<0)throw RangeError("Invalid stepHeight");this.#t={nodesVisited:0,trianglesTested:0};let u=(w,b,E=!1)=>ji(this.#e,w,r,b,this.#t,E,n,!0),h=r*1e-8,d=[],p=Math.cos(o)-1e-12,m=w=>w[1]>0&&w[1]>=p;for(let w=0;w<s;w++){let b=u(f,l);if(!b){f=Oe(f,l,1);break}d.push(b);let E=b.normal;f=Oe(Oe(f,l,b.fraction),E,b.penetration),l=ar(l,1-b.fraction);let T=Ye(l,E);if(T<0){let M=Oe(l,E,-T);if(E[1]>0&&!m(E)&&M[1]>Math.max(0,l[1])){let R=[E[0],0,E[2]];l=Oe(l,R,-Ye(l,R)/Ye(R,R)),l[1]=Math.max(0,l[1])}else l=M}}function y(w,b,E=w[1]){if(!b)return!1;let T=b.normal;if(m(T))return!0;if(!c||T[1]<=0)return!1;let M=b.point[1]+n+r;if(M>E+c+h)return!1;let R=[w[0],w[1]-b.distance,w[2]],A=[0,M-R[1],0];if(A[1]<0||u(R,A)?.fraction<1)return!1;let S=[-T[0]*r*1.1,0,-T[2]*r*1.1],F=Oe(R,A,1);if(u(F,S))return!1;let I=u(Oe(F,S,1),[0,-h,0],!0);return!!I&&m(I.normal)&&I.penetration<=h}if(c>0&&i[1]<=0&&(i[0]||i[2])&&d.some(w=>!m(w.normal)&&w.normal[1]>=0)&&!d.some(w=>w.penetration>r*1e-8)){let w=Xi(t,"center"),b=u(w,[0,-h,0],!0);if(y(w,b)){let E=[0,c,0],T=u(w,E),M=Oe(w,E,T?.fraction??1),R=[i[0],0,i[2]],A=u(M,R),S=Oe(M,R,A?.fraction??1);if(Ye(Qe(S,f),R)>h*Bt(R)){let F=[0,w[1]-S[1]+i[1]-a-h,0],I=u(S,F,!0);I&&y(S,I,w[1])&&I.penetration<=h&&(f=Oe(S,F,I.fraction),d.length=0,T&&d.push(T),A&&d.push(A),d.push(I))}}}let x=i[1]>0?h:Math.max(h,a),g=u(f,[0,-x,0],!0),v=y(f,g);return v&&g.distance>0&&g.distance<=a&&i[1]<=0&&(f[1]-=g.distance,d.push(g)),{position:f,grounded:v,contacts:d}}};async function ya(e,{sceneIndex:t,signal:r}={}){r?.throwIfAborted();let n;try{if(n=await kn(e,{sceneIndex:t}),r?.throwIfAborted(),n.lights.length)throw new TypeError("Streamed GLB chunks must use scene-level lights");if(n.animations.length)throw new TypeError("Animated scenes cannot be streamed as static world chunks");let{scene:i,nodeIds:o,dispose:s}=n,a=new Map;for(let c of o)c!==null&&a.set(c,i.get(c));for(let{id:c,mesh:f}of i.update()){let l=a.get(c)??i.get(c);if(l.mesh!==f)throw new TypeError("Skinned scenes cannot be streamed as static world chunks");a.set(c,l)}if(a.size!==i.size)throw new Error("Incomplete world chunk hierarchy");return{nodes:Array.from(a.values()),dispose:s}}catch(i){throw n?.dispose(),r?.throwIfAborted(),i}}function Wr(e,t){if(!Number.isSafeInteger(e)||e<1)throw new RangeError(t+" must be a positive safe integer");return e}function Hi(e,t){if(!Number.isFinite(e)||e<0)throw new RangeError(t+" must be a finite nonnegative distance");return e}function ga(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Array.from(e).every(r=>Number.isFinite(r)&&Number.isFinite(Math.fround(r))))throw new TypeError(t+" must contain three finite float32 coordinates");return Object.freeze(Array.from(e))}function xa(e){return typeof e=="string"&&e.trim().length>0}function Il(e,t,r){if(!Array.isArray(r?.nodes)||r.dispose!==void 0&&typeof r.dispose!="function")throw new TypeError("Expected a world asset with a nodes array and optional dispose function");if(r.bytes!==void 0&&Wr(r.bytes,"asset.bytes")>t.bytes)throw new RangeError("Asset exceeds chunk byte reservation: "+t.id);let n=new Set,i=new Map;for(let l of r.nodes){if(!xa(l?.id)||n.has(l.id))throw new TypeError("Invalid or duplicate local node id");n.add(l.id);let u=l.parent??null;i.has(u)||i.set(u,[]),i.get(u).push(l)}let o=i.get(null)??[];for(let l=0;l<o.length;l++){let u=i.get(o[l].id);if(u)for(let h of u)o.push(h)}if(o.length!==n.size)throw new RangeError("Missing local parent or cycle in chunk "+t.id);let s=t.id,a=l=>s+"/"+l;e.add({id:s,position:t.center});let c=e.bindTransform(s);function f(){if(e.has(s)){try{c()}catch(l){if(l instanceof RangeError)return;throw l}e.remove(s)}}try{for(let l of o)e.add({...l,id:a(l.id),parent:l.parent==null?s:a(l.parent)});e.update()}catch(l){throw f(),l}return f}var Gn=class{#e;#t=new Map;#r;#n;#o;#s;#a;#m;#u;#f;#c;#h=0;#d=0;#l;#i=new Set;#p=new Map;#g=new Map;#y=new Set;#v=0;#x=!1;#b=!1;#w=!1;#T;#E;constructor(t,{chunks:r,load:n,loadDistance:i,unloadDistance:o=i,maxBytes:s,maxChunks:a=64,concurrency:c=4,onError:f=()=>{}}){if(!(t instanceof nt))throw new TypeError("Expected a Scene");if(typeof n!="function"||typeof f!="function")throw new TypeError("load and onError must be functions");if(this.#e=t,this.#r=n,this.#n=f,this.#o=Hi(i,"loadDistance"),this.#s=Hi(o,"unloadDistance"),o<i)throw new RangeError("unloadDistance must be at least loadDistance");if(this.#a=Wr(s,"maxBytes"),this.#m=Wr(a,"maxChunks"),this.#u=Wr(c,"concurrency"),!Array.isArray(r))throw new TypeError("Expected a chunks array");for(let{id:l,center:u,radius:h=0,bytes:d}of r){if(!xa(l)||l.includes("/")||this.#t.has(l)||t.has(l))throw new TypeError("Expected a unique, unused chunk id without /");if(Wr(d,"chunk.bytes")>s)throw new RangeError("Chunk exceeds maxBytes: "+l);this.#t.set(l,Object.freeze({id:l,center:ga(u,"center"),radius:Hi(h,"radius"),bytes:d}))}}#A=0;get revision(){return this.#A}get stats(){let t=0,r=0,n=0;for(let i of this.#g.keys())t+=i.bytes;for(let i of this.#p.values())i.signal.aborted&&n++;for(let i of this.#i)!this.has(i.id)&&!this.#p.has(i)&&r++;return{resident:this.#g.size,residentBytes:t,reservedBytes:this.#v,active:this.#p.size,canceling:n,queued:r,failed:this.#y.size}}has(t){return this.#g.has(this.#t.get(t))}update(t){if(this.#x)throw new Error("WorldStream is disposed");let r=ga(t,"eye");return r.every((n,i)=>n===this.#f?.[i])?this:(this.#b||(this.#d=0,clearTimeout(this.#l),this.#l=void 0),this.#f=r,this.#c=void 0,this.#M(),this)}retry(t){if(this.#x)throw new Error("WorldStream is disposed");let r=this.#t.get(t);if(!r)throw new RangeError("Unknown chunk: "+t);return this.#y.delete(r)&&(this.#c=void 0,this.#M()),this}idle(){return this.#T??Promise.resolve()}dispose(){this.#x||(this.#x=!0,clearTimeout(this.#l),this.#l=void 0,this.#c=[],this.#t.clear(),this.#y.clear(),this.#r=null,this.#M())}#F(){let t=[];for(let r of this.#t.values()){let[n,i,o]=r.center,s=Math.max(0,Math.hypot(n-this.#f[0],i-this.#f[1],o-this.#f[2])-r.radius);s>this.#s&&this.#y.delete(r),!this.#y.has(r)&&s<=(this.#i.has(r)?this.#s:this.#o)&&t.push({chunk:r,d:s})}return t.sort((r,n)=>r.d-n.d),this.#h=0,t}#R(){let t=this.#c??=this.#F();for(;this.#h<t.length&&this.#y.has(t[this.#h].chunk);)this.#h++;this.#i.clear();let r=this.#a;for(let n=this.#h;n<t.length;n++){let{chunk:i}=t[n];if(!(this.#y.has(i)||i.bytes>r)&&(r-=i.bytes,this.#i.add(i),this.#i.size===this.#m||r===0))break}}#M(t=!0){if(this.#b){this.#w=!0;return}this.#b=!0,this.#T??=new Promise(r=>{this.#E=r});try{do{this.#w=!1,t&&this.#R(),t=!0;for(let[r,n]of this.#p)this.#i.has(r)||n.abort();for(let[r,{asset:n,detach:i}]of this.#g)this.#i.has(r)||(this.#g.delete(r),this.#A++,i(),this.#I(r,n),this.#v-=r.bytes);for(let r of this.#i){if(this.#w||this.#p.size>=this.#u||this.#p.size+this.#g.size>=this.#m)break;if(this.#g.has(r)||this.#p.has(r)||r.bytes>this.#a-this.#v)continue;if(this.#d>=16){this.#l??=setTimeout(()=>{this.#l=void 0,this.#d=0,this.#M(!1)},0);break}this.#d++;let n=new AbortController;this.#p.set(r,n),this.#v+=r.bytes,this.#U(r,n.signal)}}while(this.#w)}finally{this.#b=!1,this.#p.size===0&&this.#l===void 0&&(this.#d=0,this.#x&&(this.#e=null,this.#n=null),this.#E(),this.#T=this.#E=void 0)}}#N(t,r){try{this.#n(t,r)}catch{}}#I(t,r){try{r?.dispose?.()}catch(n){this.#N(n,t)}}async#U(t,r){let n,i=!1;try{if(n=await this.#r(t,r),r.aborted||this.#x)return;let o=Il(this.#e,t,n);if(r.aborted||this.#x){o();return}this.#g.set(t,{asset:n,detach:o}),this.#A++}catch(o){await Promise.resolve(),!r.aborted&&!this.#x&&(i=!0,this.#y.add(t),this.#N(o,t))}finally{this.#g.has(t)||(this.#I(t,n),this.#v-=t.bytes),this.#p.delete(t),this.#M(i)}}};var ba=[0,0,0],$i=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ki=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Nr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Mt=(e,t,r)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],cr=e=>Math.hypot(e[0],e[1],e[2]);function qt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError(n+" must be in ["+t+", "+r+"]");return e}function Ur(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" requires three components");return[0,1,2].map(r=>qt(e[r],-1e12,1e12,t))}function va(e){return{...e,position:e.position.slice(),velocity:e.velocity.slice()}}function Yi(e,t,r){let n=Ki(e.position,t.position),i=Ki(e.velocity,t.velocity),o=e.radius+t.radius;for(let d=0;d<3;d++)if(Math.abs(n[d])>o+Math.abs(i[d])*r)return null;let s=cr(n),a=cr(i);if(s<=o){let d=s?Nr(n,1/s):a?Nr(i,-1/a):[1,0,0],p=o-s;return p<=o*1e-10&&$i(d,i)>=-1e-9?null:{a:e,b:t,time:0,normal:d,depth:p}}if(!a)return null;let c=-$i(n,i)/(a*a);if(c<=0)return null;let f=cr(Mt(n,i,c));if(f>=o)return null;let l=Math.max(0,c-Math.sqrt((o-f)*(o+f))/a);if(l>r)return null;let u=Mt(n,i,l),h=cr(u);return{a:e,b:t,time:l,normal:h?Nr(u,1/h):Nr(i,-1/a),depth:0}}function Sl({a:e,b:t,normal:r,depth:n,point:i},o){let s=1/e.mass,a=t?1/t.mass:0,c=s+a;t?n>0&&(e.position=Mt(e.position,r,n*s/c),t.position=Mt(t.position,r,-n*a/c)):e.position=Mt(i,r,e.radius);let f=Ki(e.velocity,t?t.velocity:ba),l=-$i(f,r);if(l<=0)return;let h=(1+(l>o?Math.min(e.restitution,t?.restitution??1):0))*l,d=Mt(f,r,l),p=cr(d),m=t?Math.sqrt(e.friction*t.friction):e.friction,y=Mt(Nr(r,h),d,p?-Math.min(1,m*h/p):0);e.velocity=Mt(e.velocity,y,s/c),t?t.velocity=Mt(t.velocity,y,-a/c):cr(e.velocity)<1e-10&&(e.velocity=[0,0,0])}function Nl(e,t){let r=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let{position:o}of e)for(let s=0;s<3;s++)r[s]=Math.min(r[s],o[s]),n[s]=Math.max(n[s],o[s]);let i=0;for(let o=1;o<3;o++)n[o]-r[o]>n[i]-r[i]&&(i=o);return e.map(o=>{let s=o.position[i],a=s+t*o.velocity[i],c=o.radius+8*Number.EPSILON*(Math.abs(s)+Math.abs(a)+o.radius);return{body:o,min:Math.min(s,a)-c,max:Math.max(s,a)+c}}).sort((o,s)=>o.min-s.min)}var Zi=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function Ul(e,t,r,n,i){let o=Math.max(1e-6,2*cr(r)*n);for(let a of e)a.velocity=Mt(a.velocity,r,n);let s=n;for(let a=0;a<64&&s>0;a++){let l=function(h){!h||h.time>c||(h.time<c&&(f.length=0,c=h.time),f.push(h))},c=s,f=[];for(let h=0;h<e.length;h++){let d=e[h];if(t){let p=t.sweep(d.position,d.radius,Nr(d.velocity,s));p&&l({a:d,time:s*p.fraction,normal:p.normal,depth:p.penetration,point:p.point})}if(e.length<=16)for(let p=h+1;p<e.length;p++)l(Yi(d,e[p],c))}if(e.length>16){let h=Nl(e,s);for(let d=0;d<h.length;d++){let{body:p,max:m}=h[d];for(let y=d+1;y<h.length&&h[y].min<=m;y++){let x=h[y].body;l(p.id<x.id?Yi(p,x,c):Yi(x,p,c))}}f.length>1&&f.sort((d,p)=>Zi(d.a,p.a)||(d.b&&p.b?Zi(d.b,p.b):+!!d.b-+!!p.b))}if(c>0)for(let h of e)h.position=Mt(h.position,h.velocity,c);if(s-=c,!f.length)break;let u=new Set;for(let h of f)u.has(h.a)||u.has(h.b)||(u.add(h.a),h.b&&u.add(h.b),Sl(h,o),i.contacts++)}s>0&&(i.limited=!0);for(let a of e)Ur(a.position,"position"),Ur(a.velocity,"velocity")}var Vn=class{#e=new Map;#t;#r;#n;#o;#s=0;constructor({terrain:t,gravity:r=[0,-9.81,0],fixedStep:n=1/120,maxSteps:i=8}={}){if(this.setTerrain(t),this.#r=Ur(r,"gravity"),this.#n=qt(n,1/1e4,1,"fixedStep"),!Number.isInteger(i))throw TypeError("maxSteps must be an integer");this.#o=qt(i,1,64,"maxSteps")}setTerrain(t){if(t!==void 0&&!(t instanceof Sr))throw TypeError("Expected TerrainCollision");return this.#t=t,this}get size(){return this.#e.size}add({id:t,position:r,radius:n,velocity:i=ba,mass:o=1,restitution:s=0,friction:a=0}){if(typeof t!="string"||!t.trim()||this.#e.has(t))throw TypeError("Expected unique nonempty sphere id");if(this.size>=256)throw RangeError("SphereWorld limit is 256 bodies");return this.#e.set(t,{id:t,position:Ur(r,"position"),velocity:Ur(i,"velocity"),radius:qt(n,1e-6,1e9,"radius"),mass:qt(o,1e-9,1e9,"mass"),restitution:qt(s,0,1,"restitution"),friction:qt(a,0,1,"friction")}),this}#a(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown sphere id");return r}get(t){return va(this.#a(t))}setVelocity(t,r){return this.#a(t).velocity=Ur(r,"velocity"),this}remove(t){return this.#e.delete(t)}clear(){this.#e.clear(),this.#s=0}step(t){qt(t,0,1e9,"elapsedSeconds");let r=this.#n,n=this.#s+t,i=Math.floor(n/r+1e-10),o=Math.min(i,this.#o),s={steps:o,contacts:0,droppedTime:(i-o)*r,limited:!1};if(o){let a=Array.from(this.#e.values(),va).sort(Zi);for(let c=0;c<o;c++)Ul(a,this.#t,this.#r,r,s);for(let c of a)this.#e.set(c.id,c)}return this.#s=Math.max(0,n-i*r),s}};var jn=class{#e;#t;#r;#n;#o;#s;#a;#m;#u=!1;#f=[0,0,0];constructor(t,{position:r,radius:n,height:i,gravity:o=9.81,jumpSpeed:s=5,maxSlope:a,iterations:c,snapDistance:f,stepHeight:l}){if(!Number.isFinite(o)||o<0)throw RangeError("Expected nonnegative gravity");if(!Number.isFinite(s)||s<0)throw RangeError("Expected nonnegative jumpSpeed");this.#e=t,this.#t=n,this.#r=i,this.#o=o,this.#s=s,this.#n={maxSlope:a,iterations:c,snapDistance:f,stepHeight:l};let u=t.moveCapsule(r,n,i,[0,0,0],this.#n);this.#a=u.position,this.#m=u.grounded}setTerrain(t){let r=t.moveCapsule(this.#a,this.#t,this.#r,[0,0,0],this.#m?this.#n:{...this.#n,snapDistance:0,stepHeight:0});return this.#e=t,this.#a=r.position,this.#m=r.grounded&&this.#f[1]<=0,this.#m&&(this.#f[1]=0),this}get position(){return this.#a.slice()}get velocity(){return this.#f.slice()}get grounded(){return this.#m}step(t,r=[0,0],n=!1){if(!Number.isFinite(t)||t<=0)throw RangeError("Expected positive seconds");if(!(Array.isArray(r)||ArrayBuffer.isView(r))||r.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw TypeError("Expected horizontal velocity [vx, vz]");if(typeof n!="boolean")throw TypeError("Expected boolean jump");let i=this.#m&&n&&!this.#u&&this.#s>0,o=this.#m&&!i,s=i?this.#s:this.#f[1],a=o?0:s-this.#o*t,c=[r[0]*t,(s+a)*.5*t,r[1]*t],f=this.#e.moveCapsule(this.#a,this.#t,this.#r,c,o?this.#n:{...this.#n,snapDistance:0,stepHeight:0}),l=a>0&&f.contacts.some(u=>u.normal[1]<0);return this.#f=[(f.position[0]-this.#a[0])/t,f.grounded||l?0:a,(f.position[2]-this.#a[2])/t],this.#a=f.position.slice(),this.#m=f.grounded,this.#u=n,{...f,velocity:this.velocity}}};function Hr(e,t){if(!Number.isSafeInteger(e)||e<1)throw RangeError(t+" must be a positive safe integer");return e}function Ji(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function _l(e,t,r,n){if(!Array.isArray(t)||!t.length)throw TypeError("Expected a nonempty pages array");let i=new Map,o=[];for(let a of t){let c={...a},{id:f,center:l,radius:u,error:h,bytes:d}=c;if(typeof f!="string"||!f.trim()||i.has(f)||e.has(r+f))throw TypeError("Expected a unique unused geometry page id");if(!(Array.isArray(l)||l instanceof Float32Array||l instanceof Float64Array)||l.length!==3||!Array.from(l).every(Ji))throw TypeError("Expected three finite page center coordinates");if(!Ji(u)||u<0||!Ji(h)||h<0)throw RangeError("Page radius and error must be finite and nonnegative");Hr(d,"page.bytes"),c.center=Object.freeze(Array.from(l)),c.parent??=null,i.set(f,{page:Object.freeze(c),name:r+f,children:[]})}for(let a of i.values()){let{parent:c,error:f,bytes:l}=a.page;if(c===null){if(l>n)throw RangeError("Root pages exceed maxBytes");n-=l,o.push(a)}else{let u=i.get(c);if(!u)throw RangeError("Unknown page parent: "+c);if(f>u.page.error)throw RangeError("Page error must not increase down the hierarchy");u.children.push(a)}}let s=o.slice();for(let a of s)for(let c of a.children)s.push(c);if(s.length!==i.size)throw RangeError("Geometry page cycle");return{nodes:i,roots:o}}function kl(e,t,r){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");let{m:n}=St(e,Hr(t,"width")/Hr(r,"height")),i=[];for(let a=0;a<3;a++)for(let c of[-1,1]){let f=n[3]+c*n[a],l=n[7]+c*n[a+4],u=n[11]+c*n[a+8];i.push([f,l,u,n[15]+c*n[a+12],Math.hypot(f,l,u)])}let o=e.near??.05,s=r/(2*Math.tan((e.fov??Math.PI/3)/2));return{m:n,near:o,focal:s,score({page:{center:[a,c,f],radius:l,error:u}}){for(let[d,p,m,y,x]of i)if(d*a+p*c+m*f+y<-x*l)return-1;let h=n[3]*a+n[7]*c+n[11]*f+n[15];return u*s/Math.max(o,h-l)}}}function Ll(e){let t=new Set;for(let n of[e.positions,e.indices,e.normals,e.uvs,e.tangents])n!==void 0&&t.add(n.buffer);let r=0;for(let n of t)r+=n.byteLength;return r}function Qi({probe:e}){try{return e(),!0}catch(t){if(t instanceof RangeError)return!1;throw t}}var eo=class{#e;#t;#r;#n;#o;#s;#a;#m;#u;#f;#c=new Set;#h=new Map;#d=new Map;#l=new Map;#i=new Map;#p=new Set;#g=new Set;#y=0;#v=0;#x=0;#b=0;#w=!1;#T=!1;#E=!1;#A;#F;#R=0;#M;constructor(t,{pages:r,load:n,maxBytes:i,concurrency:o=4,errorPixels:s=2,hysteresis:a=.15,prefix:c="pages/",onError:f=()=>{}}={}){if(!(t instanceof nt))throw TypeError("Expected a native Scene");if(typeof n!="function"||typeof f!="function")throw TypeError("Expected load and onError functions");if(typeof c!="string")throw TypeError("Expected a string prefix");if(!Number.isFinite(s)||s<=0||!Number.isFinite(a)||a<0||a>=1)throw RangeError("Expected errorPixels > 0 and 0 <= hysteresis < 1");this.#s=Hr(i,"maxBytes"),this.#a=Hr(o,"concurrency"),this.#e=t,this.#n=n,this.#o=f,this.#m=s,this.#u=a;let l=_l(t,r,c,i);this.#t=l.nodes,this.#r=l.roots}get visibleIds(){return Array.from(this.#p,t=>t.page.id)}get stats(){let t=0,r=0,n=0,i=0;for(let o of this.#i.keys())t+=o.page.bytes;for(let o of this.#p)r+=this.#i.get(o).triangles;for(let o of this.#l.values())o.signal.aborted&&n++;for(let o of this.#c)!this.#i.has(o)&&!this.#l.has(o)&&i++;return{resident:this.#i.size,residentBytes:t,reservedBytes:this.#y,active:this.#l.size,canceling:n,queued:i,failed:this.#g.size,visible:this.#p.size,triangles:r,blocked:this.#v,evictions:this.#b,loads:this.#x}}update(t,r,n){if(this.#E)throw Error("GeometryPages is disposed");let i=kl(t,r,n),o=this.#f;return o&&i.focal===o.focal&&i.near===o.near&&i.m.every((s,a)=>s===o.m[a])?this:(this.#f=i,this.#S(!0),this)}retry(t){if(this.#E)throw Error("GeometryPages is disposed");let r=this.#t.get(t);if(!r)throw RangeError("Unknown geometry page: "+t);return this.#g.delete(r)&&this.#S(!0),this}idle(){return this.#A??Promise.resolve()}dispose(){this.#E||(this.#E=!0,this.#t.clear(),this.#r=[],this.#f=void 0,this.#g.clear(),this.#n=null,this.#S(!0))}#N(){let t=this.#h;this.#h=new Map,this.#c.clear(),this.#d.clear(),this.#v=0;let r=this.#s,n=[];for(let s of this.#r){let a=this.#f.score(s);a<0||this.#g.has(s)||(r-=s.page.bytes,this.#c.add(s),n.push({node:s,score:a}))}let i=n;for(;i.length;){let s=[];i.sort((a,c)=>c.score-a.score);for(let{node:a,score:c}of i){let f=this.#m*(t.has(a)?1-this.#u:1);if(!a.children.length||c<=f)continue;let l=0,u=!1,h=[];for(let d of a.children){let p=this.#f.score(d);if(!(p<0)){if(this.#g.has(d)){u=!0;break}l+=d.page.bytes,h.push({node:d,score:p})}}if(!(u||!h.length)){if(l>r){this.#v++;continue}r-=l,this.#h.set(a,h.map(d=>d.node));for(let d of h)this.#c.add(d.node),s.push(d)}}i=s}let o=new Set;for(let{node:s}of n)this.#i.has(s)?this.#I(s,o):this.#d.set(s,null);this.#U(o);for(let[s,a]of this.#l)this.#c.has(s)||a.abort();for(let[s,a]of this.#i)this.#c.has(s)||(this.#i.delete(s),this.#b++,Qi(a)&&this.#e.remove(s.name),this.#k(s,a.asset),this.#y-=s.page.bytes)}#I(t,r){let n=[t];for(;n.length;){let i=n.pop(),o=this.#h.get(i);if(o){let s={node:i,missing:0};for(let a of o)this.#i.has(a)||(this.#d.set(a,s),s.missing++);if(!s.missing){for(let a of o)n.push(a);continue}}r.add(i)}}#U(t){for(let r of this.#p)!t.has(r)&&Qi(this.#i.get(r))&&this.#e.set(r.name,{visible:!1});for(let r of t)this.#p.has(r)||this.#e.set(r.name,{visible:!0});this.#p=t}#L(t){if(!this.#d.has(t))return;let r=this.#d.get(t);if(this.#d.delete(t),r&&--r.missing)return;let n=new Set;this.#I(r?.node??t,n),r&&(this.#p.delete(r.node),Qi(this.#i.get(r.node))&&this.#e.set(r.node.name,{visible:!1}));for(let i of n)this.#p.add(i),this.#e.set(i.name,{visible:!0})}#S(t=!1){if(this.#w||=t,!this.#T){this.#T=!0,this.#A??=new Promise(r=>{this.#F=r});try{do{this.#w&&(this.#w=!1,this.#N()),(this.#E||!this.#d.size)&&(clearTimeout(this.#M),this.#M=void 0);for(let r of this.#d.keys()){if(this.#w||this.#l.size>=this.#a)break;if(this.#l.has(r)||r.page.bytes>this.#s-this.#y)continue;if(this.#R>=16){this.#M??=setTimeout(()=>{this.#R=0,this.#M=void 0,this.#S()},0);break}let n=new AbortController;this.#R++,this.#y+=r.page.bytes,this.#l.set(r,n),this.#P(r,n.signal)}}while(this.#w)}finally{this.#T=!1,!this.#l.size&&this.#M===void 0&&(this.#R=0,this.#E&&(this.#e=this.#o=null),this.#F(),this.#A=this.#F=void 0)}}}#_(t,r){try{this.#o(r,t.page)}catch{}}#k(t,r){try{r?.dispose?.()}catch(n){this.#_(t,n)}}async#P(t,r){let n,i=!1;try{if(n=await this.#n(t.page,r),r.aborted||this.#E)return;let{mesh:o,material:s=null,dispose:a}=n;if(a!==void 0&&typeof a!="function")throw TypeError("Expected an asset dispose function");if(Ll(o)>t.page.bytes)throw RangeError("Mesh exceeds page byte reservation: "+t.page.id);let c=o.indices.length/3;if(r.aborted||this.#E)return;this.#e.add({id:t.name,mesh:o,material:s,visible:!1});let f=this.#e.bindTransform(t.name);if(r.aborted||this.#E){this.#e.remove(t.name);return}this.#i.set(t,{asset:n,probe:f,triangles:c}),this.#x++,this.#L(t)}catch(o){await Promise.resolve(),!r.aborted&&!this.#E&&(i=!0,this.#g.add(t),this.#_(t,o))}finally{this.#i.has(t)||(this.#k(t,n),this.#y-=t.page.bytes),this.#l.delete(t),this.#S(i)}}};var Pl=new Uint8Array(new Uint16Array([1]).buffer)[0]===1,to=[["positions",3,0],["normals",3,1],["uvs",2,2],["tangents",4,4]];function Ea(e){let t=e.positions?.length/3;if(!Number.isInteger(t)||t<=0)throw RangeError("Invalid page vertex count");for(let[n,i]of to){let o=e[n];if(o!==void 0){if(!(o instanceof Float32Array)||o.length!==t*i||!o.every(Number.isFinite))throw RangeError("Invalid page "+n);if(n==="tangents"){for(let s=0;s<o.length;s+=4)if(Math.abs(Math.hypot(o[s],o[s+1],o[s+2])-1)>.001||Math.abs(o[s+3])!==1)throw RangeError("Invalid page tangent frame")}}}let{indices:r}=e;if(!(r instanceof Uint16Array||r instanceof Uint32Array)||!r.length||r.length%3||!r.every(n=>n<t))throw RangeError("Invalid page indices")}function Ta(e,t,r){let n=to.filter(([,,o])=>!o||r&o).map(([o,s])=>[o,Float32Array,e*s]);n.push(["indices",r&8?Uint32Array:Uint16Array,t]);let i=n.reduce((o,[,s,a])=>o+s.BYTES_PER_ELEMENT*a,16);return{fields:n,bytes:i}}function Ma(e,t,r){let n={},i=new DataView(e),o=16;for(let[s,a,c]of t)if(Pl)n[s]=new a(e,o,c),r&&n[s].set(r[s]),o+=a.BYTES_PER_ELEMENT*c;else{let f=a===Float32Array?"Float32":a===Uint16Array?"Uint16":"Uint32";r||(n[s]=new a(c));for(let l=0;l<c;l++,o+=a.BYTES_PER_ELEMENT)r?i["set"+f](o,r[s][l],!0):n[s][l]=i["get"+f](o,!0)}return n}function Ra(e){Ea(e);let t=e.positions.length/3,r=e.indices.length,n=e.indices instanceof Uint32Array?8:0;for(let[c,,f]of to)e[c]&&(n|=f);let{fields:i,bytes:o}=Ta(t,r,n),s=new ArrayBuffer(o),a=new DataView(s);return[827344705,t,r,n].forEach((c,f)=>a.setUint32(f*4,c,!0)),Ma(s,i,e),s}function Aa(e){let t=ArrayBuffer.isView(e)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength).slice().buffer:e;if(!(t instanceof ArrayBuffer)||t.byteLength<16)throw RangeError("Missing mesh page header");let r=new DataView(t),n=r.getUint32(12,!0);if(r.getUint32(0,!0)!==827344705||n>15)throw RangeError("Unsupported mesh page format");let{fields:i,bytes:o}=Ta(r.getUint32(4,!0),r.getUint32(8,!0),n);if(o!==t.byteLength)throw RangeError("Invalid mesh page length");let s=Ma(t,i);return Ea(s),s}function Fa(e){let t=2166136261;for(let r of new Uint8Array(e))t=Math.imul(t^r,16777619);return t>>>0}function zl(e,{material:t,fetch:r=globalThis.fetch}={}){let n=new URL(e,globalThis.location?.href);return async(i,o)=>{if(o?.throwIfAborted(),!i.url)throw TypeError("Missing mesh page URL");let s=await r(new URL(i.url,n),{signal:o});if(!s.ok)throw Error("Mesh page "+i.id+" HTTP "+s.status);let a=await s.arrayBuffer();if(o?.throwIfAborted(),a.byteLength!==i.bytes)throw RangeError("Mesh page byte count mismatch");if(i.checksum!==void 0&&Fa(a)!==i.checksum)throw Error("Mesh page checksum mismatch");return{mesh:Aa(a),material:t}}}function wa(e,t,r){let n=new Float32Array(r+1);for(let i=0;i<=r;i++)if(n[i]=e+t*(i/r-.5),!Number.isFinite(n[i])||i&&n[i]<=n[i-1])throw RangeError("Heightfield coordinates exceed float32 precision");return n}function Bl(e,t){let{stride:r,heights:n,cells:i,xs:o,zs:s}=e,{x:a,z:c,step:f}=t,l=i*f,u=1/0,h=-1/0,d=0,p=0;for(let m=0;m<=l;m++){let y=c+m-m%f,x=m%f?(s[c+m]-s[y])/(s[y+f]-s[y]):0;for(let g=0;g<=l;g++){let v=(c+m)*r+a+g,w=n[v];u=Math.min(u,w),h=Math.max(h,w);let b=a+g-g%f,E=g%f?(o[a+g]-o[b])/(o[b+f]-o[b]):0;if(!E&&!x)continue;let T=v-g%f-m%f*r,M=n[T],R=f*r,A=M+(E>x?(E-x)*(n[T+f]-M):(x-E)*(n[T+R]-M))+(E&&x?Math.min(E,x)*(n[T+R+f]-M):0),S=Math.abs(w-A);d=Math.max(d,S),(!g||!m||g===l||m===l)&&(p=Math.max(p,S))}}return{low:u,high:h,error:d,edge:p}}function Dl(e,t,r){let{stride:n,heights:i,cells:o,xs:s,zs:a}=e,c=o+1,f=c*c,l=f+(r?4*o:0),u=new Float32Array(l*3),h=new Float32Array(l*3),d=new Float32Array(l*2),p=l<=65536?Uint16Array:Uint32Array,m=o*o+(r?4*o:0),y=new p(6*m),x=0;function g(w,b,E,T){y[x++]=w,y[x++]=E,y[x++]=T,y[x++]=w,y[x++]=T,y[x++]=b}let v=n-1;for(let w=0;w<c;w++)for(let b=0;b<c;b++){let E=w*c+b,T=t.x+b*t.step,M=t.z+w*t.step;u.set([s[T],i[M*n+T],a[M]],3*E),d.set([T/v,M/v],2*E);let R=Math.max(T-1,0),A=Math.min(T+1,v),S=Math.max(M-1,0),F=Math.min(M+1,v),I=(i[M*n+R]-i[M*n+A])/(s[A]-s[R]),U=(i[S*n+T]-i[F*n+T])/(a[F]-a[S]),N=Math.hypot(I,1,U);h.set([I/N,1/N,U/N],3*E),b&&w&&g(E-c-1,E-c,E-1,E)}if(r){let w=[];for(let b=0;b<o;b++)w.push(b);for(let b=0;b<o;b++)w.push(b*c+o);for(let b=0;b<o;b++)w.push(f-1-b);for(let b=0;b<o;b++)w.push((o-b)*c);for(let b=0;b<w.length;b++){let E=w[b],T=f+b,M=(b+1)%w.length;u.set(u.subarray(3*E,3*E+3),3*T),u[3*T+1]-=r,h.set(h.subarray(3*E,3*E+3),3*T),d.set(d.subarray(2*E,2*E+2),2*T),g(E,T,w[M],f+M)}}return{positions:u,normals:h,indices:y,uvs:d}}function Cl({height:e,size:t=100,center:r=[0,0],levels:n=3,cells:i=16,skirt:o}){if(typeof e!="function")throw TypeError("Expected a height function");if(!Number.isFinite(t)||t<=0||r?.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1])||o!==void 0&&(!Number.isFinite(o)||o<0))throw RangeError("Invalid heightfield size, center or skirt");if(!Number.isInteger(n)||n<1||n>9||!Number.isInteger(i)||i<1||i*2**(n-1)>4096)throw RangeError("Invalid heightfield levels or cells");let s=2**(n-1),a=i*s,c=a+1,f=wa(r[0],t,a),l=wa(r[1],t,a),u=new Float32Array(c*c);for(let g=0;g<=a;g++)for(let v=0;v<=a;v++){let w=e(f[v],l[g]);if(!Number.isFinite(w)||!Number.isFinite(Math.fround(w)))throw RangeError("Invalid height at "+v+","+g);u[g*c+v]=w}let h={stride:c,heights:u,cells:i,xs:f,zs:l},d=[],p=0;function m(g,v,w,b,E){let T=g+"-"+v/(b*i)+"-"+w/(b*i),M={id:T,parent:E,x:v,z:w,step:b};if(Object.assign(M,Bl(h,M)),d.push(M),g>0&&(p=Math.max(p,M.edge)),b>1){let R=i*b/2;for(let A of[0,R])for(let S of[0,R]){let F=m(g+1,v+S,w+A,b/2,T);M.error=Math.max(M.error,F.error)}}return M}m(0,0,0,s,null),o??=2*p+t/a*.05;let y=[],x=new Map;for(let g of d){let{id:v,parent:w,x:b,z:E,step:T,error:M,low:R,high:A}=g,S=i*T,F=Math.fround(R-o),I=[(f[b]+f[b+S])/2,(F+A)/2,(l[E]+l[E+S])/2],U=Math.hypot(f[b+S]-f[b],A-F,l[E+S]-l[E])/2;if(!Number.isFinite(Math.fround(U))||!Number.isFinite(Math.fround(M)))throw RangeError("Heightfield radius or error exceeds float32 range");let N=Ra(Dl(h,g,o)),k=v+".agp";x.set(k,N),y.push({id:v,parent:w,center:I,radius:U,error:M,url:k,bytes:N.byteLength,checksum:Fa(N)})}return{pages:y,files:x}}var Yr=[0,0,0],$n=[[1,0,0],[0,1,0],[0,0,1]],Kn=[0,1,2],ft=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],no=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Rt=(e,t)=>[t*e[0],t*e[1],t*e[2]],Se=(e,t,r=1)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],At=(e,t)=>Se(e,t,-1),qe=e=>Math.sqrt(ft(e,e)),Yn=(e,t)=>Math.min(t,Math.max(-t,e)),ni=e=>e<0?-1:1,io=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function $e(e,t,r=-1e9,n=1e9){if(!Number.isFinite(e)||e<r||e>n)throw RangeError(t+" must be in ["+r+", "+n+"]");return e}function Xn(e,t,r){if(!Number.isInteger(e))throw TypeError(t+" must be an integer");return $e(e,t,1,r)}function Ut(e,t,r=3){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==r)throw TypeError(t+" requires "+r+" components");return Array.from(e,n=>$e(n,t))}function ro(e,t){$e(e[0],t),$e(e[1],t),$e(e[2],t)}function Ia(e,t){if(typeof e!="string"||!e.trim()||t.has(e))throw TypeError("Expected a unique nonempty id")}function za(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(!(t>1e-12))throw RangeError("Degenerate rotation");return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function oo(e,t,r){let n=qe(t);if(!n)return e;let i=n*r/2,o=Math.cos(i),s=Math.sin(i)/n,a=s*t[0],c=s*t[1],f=s*t[2];return za([o*e[0]+e[3]*a+(c*e[2]-f*e[1]),o*e[1]+e[3]*c+(f*e[0]-a*e[2]),o*e[2]+e[3]*f+(a*e[1]-c*e[0]),e[3]*o-(a*e[0]+c*e[1]+f*e[2])])}function Zn(e){let t=e[0],r=e[1],n=e[2],i=e[3];return[[1-2*(r*r+n*n),2*(t*r+i*n),2*(t*n-i*r)],[2*(t*r-i*n),1-2*(t*t+n*n),2*(r*n+i*t)],[2*(t*n+i*r),2*(r*n-i*t),1-2*(t*t+r*r)]]}var Kr=(e,t)=>Se(Se(Rt(e[0],t[0]),e[1],t[1]),e[2],t[2]),Ol=(e,t)=>e.map(r=>ft(r,t));function so(e,t,r){let n=e[0],i=e[1],o=e[2],s=ft(n,r)*t[0],a=ft(i,r)*t[1],c=ft(o,r)*t[2];return[n[0]*s+i[0]*a+o[0]*c,n[1]*s+i[1]*a+o[1]*c,n[2]*s+i[2]*a+o[2]*c]}var Ba=(e,t)=>so(e.frame,e.inverseInertia,t);function ao(e,t,r){let n=Ut(t,"velocity"),i=Ut(r,"angularVelocity");if(!e.mass&&(qe(n)||qe(i)))throw RangeError("Static bodies cannot move");e.velocity=n,e.angularVelocity=i}function Gl({id:e,shape:t,position:r,rotation:n=[0,0,0,1],velocity:i=Yr,angularVelocity:o=Yr,friction:s=.6,restitution:a=0,mass:c=1,radius:f,halfExtents:l}){let u={id:e,shape:t,position:Ut(r,"position"),rotation:za(Ut(n,"rotation",4)),mass:$e(c,"mass",0,1e6),friction:$e(s,"friction",0,4),restitution:$e(a,"restitution",0,1)};if(u.frame=Zn(u.rotation),u.im=c?1/$e(c,"mass",1e-6,1e6):0,ao(u,i,o),t==="sphere")u.radius=$e(f,"radius",1e-5,1e6),u.inertia=Kn.map(()=>.4*c*f*f);else if(t==="box"){let h=u.halfExtents=Ut(l,"halfExtents").map(d=>$e(d,"halfExtents",1e-5,1e6));u.inertia=Kn.map(d=>c*(h[(d+1)%3]**2+h[(d+2)%3]**2)/3)}else throw TypeError("Expected sphere or box");return u.inverseInertia=u.inertia.map(h=>c?1/h:0),u.extent=u.radius??Math.min(...u.halfExtents),u.offset=0,u.correction=null,u}function Vl(e,t,r){if(qa(e.velocity,t,r),e.position=Se(e.position,e.velocity,r),!qe(e.angularVelocity))return;let n=e.angularVelocity,i;if(e.shape==="box"){i=so(e.frame,e.inertia,n);let o=Zn(oo(e.rotation,n,r/2));n=so(o,e.inverseInertia,i)}e.rotation=oo(e.rotation,n,r),e.frame=Zn(e.rotation),i&&(e.angularVelocity=Ba(e,i))}function jl(e,t){let r=At(t.position,e.position),n=e.radius+t.radius,i=qe(r);if(i>n)return[];let o=i?Rt(r,1/i):$n[0];return[{n:o,depth:n-i,p:Se(e.position,o,(e.radius+i-t.radius)/2)}]}function Sa(e,t){let r=e.halfExtents,n=Ol(e.frame,At(t.position,e.position)),i=n.map((c,f)=>c-Yn(c,r[f])),o=qe(i);if(o>t.radius)return[];let s,a;if(o)s=Kr(e.frame,Rt(i,1/o)),a=t.radius-o;else{let c=r.map((l,u)=>l-Math.abs(n[u])),f=c.indexOf(Math.min(...c));s=Rt(e.frame[f],ni(n[f])),a=t.radius+c[f]}return[{n:s,depth:a,p:Se(t.position,s,a/2-t.radius)}]}function Na(e,t,r,n){let i=e.frame[0],o=e.frame[1],s=e.frame[2],a=e.halfExtents;return Math.abs(i[0]*t+i[1]*r+i[2]*n)*a[0]+Math.abs(o[0]*t+o[1]*r+o[2]*n)*a[1]+Math.abs(s[0]*t+s[1]*r+s[2]*n)*a[2]}function Ua(e,t,r){let n=e.position;for(let i of Kn)t!==i&&(n=Se(n,e.frame[i],ni(ft(e.frame[i],r))*e.halfExtents[i]));return n}function Xl(e,t,r,n,i){let o=Ua(e,r,i),s=Ua(t,n,Rt(i,-1)),a=e.frame[r],c=t.frame[n],f=At(s,o),l=ft(a,c),u=ft(f,a),h=ft(f,c),d=Yn((u-l*h)/(1-l*l),e.halfExtents[r]),p=Yn(l*d-h,t.halfExtents[n]);return Rt(Se(Se(o,a,Yn(u+l*p,e.halfExtents[r])),Se(s,c,p)),.5)}function co(e,t,r){return(e[0]-t[0])*r[0]+(e[1]-t[1])*r[1]+(e[2]-t[2])*r[2]}function _a(e,t,r,n){if(!e.length)return e;let i,o=e[e.length-1],s=co(o,t,r)-n;for(let a=0;a<e.length;a++){let c=e[a],f=co(c,t,r)-n;(f>0||f*s<0)&&(i??=e.slice(0,a)),f*s<0&&i.push(Se(o,At(c,o),s/(s-f))),i&&f<=0&&i.push(c),o=c,s=f}return i??e}function ka(e,t,r,n,i){let o=Math.abs(ft(t.frame[0],n)),s=Math.abs(ft(t.frame[1],n)),a=Math.abs(ft(t.frame[2],n)),c=o>=s&&o>=a?0:s>=a?1:2,f=Se(e.position,n,e.halfExtents[r]),l=Se(t.position,t.frame[c],-ni(ft(t.frame[c],n))*t.halfExtents[c]),u=(c+1)%3,h=(c+2)%3,d=t.halfExtents[u],p=t.halfExtents[h],m=Se(l,t.frame[u],d),y=Se(l,t.frame[u],-d),x=t.frame[h],g=[Se(m,x,p),Se(y,x,p),Se(y,x,-p),Se(m,x,-p)];for(let w of Kn)w!==r&&(g=_a(g,f,e.frame[w],e.halfExtents[w]),g=_a(g,f,Rt(e.frame[w],-1),e.halfExtents[w]));let v=[];for(let w of g){let b=co(f,w,n);b>=-1e-10&&v.push({p:Se(w,n,b/2),depth:Math.max(0,b),n:i})}return v}function ql(e,t){let r=At(t.position,e.position),n=1/0,i,o,s,a,c,f;function l(h,d,p,m,y,x){let g=r[0]*h+r[1]*d+r[2]*p,v=Na(e,h,d,p)+Na(t,h,d,p)-Math.abs(g);if(v<0)return!1;if(v+(m?0:1e-6)<n){let w=ni(g);i=w*h,o=w*d,s=w*p,n=v,a=m,c=y,f=x}return!0}for(let h of[e,t])for(let d=0;d<3;d++){let p=h.frame[d];if(!l(p[0],p[1],p[2],h,d))return[]}for(let h=0;h<3;h++)for(let d=0;d<3;d++){let p=e.frame[h],m=t.frame[d],y=p[1]*m[2]-p[2]*m[1],x=p[2]*m[0]-p[0]*m[2],g=p[0]*m[1]-p[1]*m[0],v=Math.sqrt(y*y+x*x+g*g);if(v>1e-7){let w=1/v;if(!l(w*y,w*x,w*g,null,h,d))return[]}}let u=[i,o,s];return a?a===e?ka(e,t,c,u,u):ka(t,e,c,Rt(u,-1),u):[{n:u,depth:n,p:Xl(e,t,c,f,u)}]}function Da(e,t){return e.radius&&t.radius?jl(e,t):t.radius?Sa(e,t):e.radius?Sa(t,e).map(r=>({...r,n:Rt(r.n,-1)})):ql(e,t)}var Jn=3,Qn=6,ei=9,ti=12,lr=15,et=16,Ht=10,Dt=Ht+17,_t=Dt+17,fr=_t+17,Ca=0,Oa=1,Ga=2,Va=3,ri=4,fo=5,lo=6,ja=7,uo=8,ho=9;function $r(e,t,r){return e[t]*r[0]+e[t+1]*r[1]+e[t+2]*r[2]}function La(e,t,r,n,i,o){let s=n.frame[0],a=n.frame[1],c=n.frame[2],f=n.inverseInertia;e[t]=i[1]*o[2]-i[2]*o[1],e[t+1]=i[2]*o[0]-i[0]*o[2],e[t+2]=i[0]*o[1]-i[1]*o[0];let l=$r(e,t,s)*f[0],u=$r(e,t,a)*f[1],h=$r(e,t,c)*f[2];e[r]=s[0]*l+a[0]*u+c[0]*h,e[r+1]=s[1]*l+a[1]*u+c[1]*h,e[r+2]=s[2]*l+a[2]*u+c[2]*h}function qn(e,t,r,n,i,o,s){e[t]=s[0],e[t+1]=s[1],e[t+2]=s[2],La(e,t+Jn,t+ei,r,i,s),La(e,t+Qn,t+ti,n,o,s),e[t+lr]=r.im+n.im+Wt(e,t+Jn,e,t+ei)+Wt(e,t+Qn,e,t+ti),e[t+et]=0}function Wt(e,t,r,n){return e[t]*r[n]+e[t+1]*r[n+1]+e[t+2]*r[n+2]}function Xa(e,t,r,n,i){return Wt(e,t,r,i)-Wt(e,t,r,n)+Wt(e,t+Qn,r,i+3)-Wt(e,t+Jn,r,n+3)}function qa(e,t,r){e[0]+=t[0]*r,e[1]+=t[1]*r,e[2]+=t[2]*r}function Wn(e,t,r,n,i){e[t]+=r[n]*i,e[t+1]+=r[n+1]*i,e[t+2]+=r[n+2]*i}function Wl(e,t,r,n,i,o,s,a){o&&(Wn(r,n,e,t,-o*s),Wn(r,i,e,t,o*a),Wn(r,n+3,e,t+ei,-o),Wn(r,i+3,e,t+ti,o))}function Hl(e,t,r){let n=Kr(e.frame,r.anchorA),i=Kr(t.frame,r.anchorB),o=At(Se(t.position,i),Se(e.position,n)),s=qe(o),a=s?Rt(o,1/s):$n[0];return{a:e,b:t,r:n,s:i,n:a,bias:.65*(r.length-s)}}function Yl(e,t,r,n){let{a:i,b:o,n:s,p:a}=n;if(e[t+Ca]=i.offset,e[t+Oa]=o.offset,e[t+Ga]=i.im,e[t+Va]=o.im,e[t+ho]=0,!a){qn(e,t+Ht,i,o,n.r,n.s,s),e[t+ri]=0,e[t+fo]=n.bias;return}let c=At(a,i.position),f=At(a,o.position);qn(e,t+Ht,i,o,c,f,s);let l=no(s,Math.abs(s[0])<.8?$n[0]:$n[1]),u=Rt(l,1/qe(l));qn(e,t+Dt,i,o,c,f,u),qn(e,t+_t,i,o,c,f,no(s,u));let h=Wt(e,t+Dt+Jn,e,t+_t+ei)+Wt(e,t+Dt+Qn,e,t+_t+ti),d=Xa(e,t+Ht,r,i.offset,o.offset);e[t+ja]=h,e[t+uo]=e[t+Dt+lr]*e[t+_t+lr]-h*h,e[t+lo]=Math.sqrt(i.friction*o.friction),e[t+ri]=d<-.5?-d*Math.max(i.restitution,o.restitution):0,e[t+fo]=.65*Math.max(0,n.depth-1e-4)}function gt(e,t,r,n,i){return e[t]*r+e[t+1]*n+e[t+2]*i}function $l(e,t,r,n){let i=e[t+Ca]|0,o=e[t+Oa]|0,s=e[t+Ga],a=e[t+Va],c=t+Ht,f=e[c+et],l=e[t+ho],u=r[i],h=r[i+1],d=r[i+2],p=r[o],m=r[o+1],y=r[o+2],x=r[i+3],g=r[i+4],v=r[i+5],w=r[o+3],b=r[o+4],E=r[o+5],T=f+(e[t+ri]-(gt(e,c,p,m,y)-gt(e,c,u,h,d)+gt(e,c+6,w,b,E)-gt(e,c+3,x,g,v)))/e[c+lr],M=l+(e[t+fo]-Xa(e,c,r,i+6,o+6))/e[c+lr];n&&(T=Math.max(0,T),M=Math.max(0,M)),e[c+et]=T,e[t+ho]=M;{let A=T-f;if(A){let S=-A*s,F=A*a;u+=e[c]*S,h+=e[c+1]*S,d+=e[c+2]*S,p+=e[c]*F,m+=e[c+1]*F,y+=e[c+2]*F,x+=e[c+9]*-A,g+=e[c+10]*-A,v+=e[c+11]*-A,w+=e[c+12]*A,b+=e[c+13]*A,E+=e[c+14]*A}}let R=M-l;if(R){let A=-R*s,S=R*a;r[i+6]+=e[c]*A,r[i+7]+=e[c+1]*A,r[i+8]+=e[c+2]*A,r[o+6]+=e[c]*S,r[o+7]+=e[c+1]*S,r[o+8]+=e[c+2]*S,r[i+9]+=e[c+9]*-R,r[i+10]+=e[c+10]*-R,r[i+11]+=e[c+11]*-R,r[o+9]+=e[c+12]*R,r[o+10]+=e[c+13]*R,r[o+11]+=e[c+14]*R}if(n&&e[t+lo]&&!(e[t+uo]<=0)){let A=t+Dt,S=t+_t,F=e[t+ja],I=e[t+uo],U=gt(e,A,p,m,y)-gt(e,A,u,h,d)+gt(e,A+6,w,b,E)-gt(e,A+3,x,g,v),N=gt(e,S,p,m,y)-gt(e,S,u,h,d)+gt(e,S+6,w,b,E)-gt(e,S+3,x,g,v),k=e[t+lo]*T,L=e[A+et]+(F*N-e[S+lr]*U)/I,P=e[S+et]+(F*U-e[A+lr]*N)/I,_=L*L+P*P;if(_>k*k){let z=Math.sqrt(_);L*=k/z,P*=k/z}{let z=L-e[A+et];if(z){let O=-z*s,B=z*a;u+=e[A]*O,h+=e[A+1]*O,d+=e[A+2]*O,p+=e[A]*B,m+=e[A+1]*B,y+=e[A+2]*B,x+=e[A+9]*-z,g+=e[A+10]*-z,v+=e[A+11]*-z,w+=e[A+12]*z,b+=e[A+13]*z,E+=e[A+14]*z}}{let z=P-e[S+et];if(z){let O=-z*s,B=z*a;u+=e[S]*O,h+=e[S+1]*O,d+=e[S+2]*O,p+=e[S]*B,m+=e[S+1]*B,y+=e[S+2]*B,x+=e[S+9]*-z,g+=e[S+10]*-z,v+=e[S+11]*-z,w+=e[S+12]*z,b+=e[S+13]*z,E+=e[S+14]*z}}e[A+et]=L,e[S+et]=P}r[i]=u,r[i+1]=h,r[i+2]=d,r[o]=p,r[o+1]=m,r[o+2]=y,r[i+3]=x,r[i+4]=g,r[i+5]=v,r[o+3]=w,r[o+4]=b,r[o+5]=E}function Pa(e,t){return e?.length>=t?e:new Float64Array(Math.max(t,2*(e?.length??0)))}function Hn(e,t,r){r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2]}function Kl(e,t,r,n,i,o){let s=o.data=Pa(o.data,fr*t.length),a=o.velocities=Pa(o.velocities,e.size*12),c=0;for(let f of e.values())f.correction&&(f.offset=c,a[c]=f.velocity[0],a[c+1]=f.velocity[1],a[c+2]=f.velocity[2],a[c+3]=f.angularVelocity[0],a[c+4]=f.angularVelocity[1],a[c+5]=f.angularVelocity[2],a[c+6]=a[c+7]=a[c+8]=a[c+9]=a[c+10]=a[c+11]=0,c+=12);for(let f=0;f<t.length;f++)Yl(s,f*fr,a,t[f]);n.length&&Jl(t,n,s,a,r);for(let f=0;f<i;f++)for(let l=0;l<t.length*fr;l+=fr)$l(s,l,a,l>=r*fr);for(let f of e.values()){if(!f.correction)continue;let l=f.offset;Hn(a,l,f.velocity),Hn(a,l+3,f.angularVelocity),Hn(a,l+6,f.correction.velocity),Hn(a,l+9,f.correction.angularVelocity)}}function Zl(e){let t=e.position,r=e.frame,n=e.halfExtents,i=e.radius??Math.abs(r[0][0])*n[0]+Math.abs(r[1][0])*n[1]+Math.abs(r[2][0])*n[2],o=e.radius??Math.abs(r[0][1])*n[0]+Math.abs(r[1][1])*n[1]+Math.abs(r[2][1])*n[2],s=e.radius??Math.abs(r[0][2])*n[0]+Math.abs(r[1][2])*n[1]+Math.abs(r[2][2])*n[2];return{b:e,x0:t[0]-i,x1:t[0]+i,y0:t[1]-o,y1:t[1]+o,z0:t[2]-s,z1:t[2]+s}}function Jl(e,t,r,n,i){let o=new Map;for(let s of t){let a=o.get(s.a);if(!a)o.set(s.a,[s]);else if(Array.isArray(a))a[0].b===s.b?a.push(s):o.set(s.a,new Map([[a[0].b,a],[s.b,[s]]]));else{let c=a.get(s.b);c?c.push(s):a.set(s.b,[s])}}for(let s=i;s<e.length;s++){let a=s*fr;if(r[a+ri])continue;let{a:c,b:f,n:l,p:u}=e[s],h=o.get(c.id),d=Array.isArray(h)?h:h?.get(f.id);if(!d?.length||d[0].b!==f.id)continue;let p=-1,m=.2*Math.min(c.extent,f.extent);for(let x=0;x<d.length;x++){let g=d[x].point,v=g[0]-u[0],w=g[1]-u[1],b=g[2]-u[2],E=Math.sqrt(v*v+w*w+b*b);E<m&&ft(l,d[x].normal)>.98&&(p=x,m=E)}if(p<0)continue;let y=d[p];for(let x=p+1;x<d.length;x++)d[x-1]=d[x];d.pop(),r[a+Ht+et]=y.impulse,r[a+Dt+et]=$r(r,a+Dt,y.tangent),r[a+_t+et]=$r(r,a+_t,y.tangent);for(let x=a+Ht;x<=a+_t;x+=17)Wl(r,x,n,c.offset,f.offset,r[x+et],c.im,f.im)}}function Ql(e,t){if(e===!1)return;if(e!==!0&&(!e||typeof e!="object"||Object.getPrototypeOf(e)!==Object.prototype))throw TypeError("sleep must be a boolean or an options object");let{linearThreshold:r=.05,angularThreshold:n=.05,time:i=.5}=e;return{linear:$e(r,"linearThreshold",0),angular:$e(n,"angularThreshold",0),time:$e(i,"sleep.time",0),needsSupport:qe(t)>0}}function po(e,t,r=!1){if(!t?.im)return 0;t.quiet=0;let n=t.asleep;if(!n)return 0;for(let i of n){let o=e.get(i);o.asleep=null,o.quiet=0,r&&(o.start=o.position,o.position=o.position.slice())}return n.length}function eu(e,t,r,n){let i=new Map,o=0;for(let s of e.values())s.asleep?o++:s.im&&i.set(s,[]);for(let{a:s,b:a,lambda:c}of t)(!s.im||!a.im)&&!c||(s.im&&i.get(s).push(a),a.im&&i.get(a).push(s));for(let s of i.keys()){let a=[s];s.visited=!0;let c=1/0,f=!r.needsSupport;for(let u=0;u<a.length;u++){let h=a[u];c=Math.min(c,h.quiet),(qe(h.velocity)>r.linear||qe(h.angularVelocity)>r.angular||qe(At(h.position,h.start))>r.linear*n||h.correction&&qe(h.correction.angularVelocity)>r.angular*n)&&(c=-1/0);for(let d of i.get(h))d.im?d.visited||(d.visited=!0,a.push(d)):f=!0;i.delete(h)}c=f&&c>=0?c+n:0;let l=c>0&&c+1e-12>=r.time?a.map(u=>u.id):null;for(let u of a)u.visited=!1,u.start=null,u.quiet=c,l&&(o++,u.asleep=l,u.velocity.fill(0),u.angularVelocity.fill(0),u.correction=null)}return o}function tu(e,t,r,n,i,o,s,a,c){let f=[];for(let g of e.values())g.asleep||(a&&g.im&&(g.start=g.position),g.im&&Vl(g,r,n),g.correction&&(g.correction.velocity.fill(0),g.correction.angularVelocity.fill(0)));let l=[],u=!1;function h(g,v){o.broadPairs++;let w=Da(g,v);w.length&&(g.asleep||v.asleep)&&(po(e,g,!0),po(e,v,!0),u=!0);for(let{n:b,p:E,depth:T}of w)f.push({a:g,b:v,n:b,p:E,depth:T,lambda:0})}let d=[];for(let g of e.values())d.push(Zl(g));d.sort((g,v)=>g.x0-v.x0||io(g.b,v.b));for(let g=0;g<d.length;g++){let v=d[g];for(let w=g+1;w<d.length;w++){let b=d[w];if(b.x0>v.x1)break;if(!(v.b.im||b.b.im)||v.y1<b.y0||b.y1<v.y0||v.z1<b.z0||b.z1<v.z0)continue;let E=io(v.b,b.b)>=0,T=E?b.b:v.b,M=E?v.b:b.b;(!T.im||T.asleep)&&(!M.im||M.asleep)?l.push(T,M):h(T,M)}}for(;u&&l.length;){u=!1;let g=0;for(let v=0;v<l.length;v+=2){let w=l[v],b=l[v+1];(!w.im||w.asleep)&&(!b.im||b.asleep)?(l[g++]=w,l[g++]=b):h(w,b)}l.length=g}o.contacts+=f.length;let p=0;if(t.length){let g=[];for(let v of t){let w=e.get(v.a),b=e.get(v.b);!w.asleep&&!b.asleep&&g.push(Hl(w,b,v))}p=g.length,f=g.concat(f)}for(let{a:g,b:v}of f)g.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]},v.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]};let m=[];if(a?.count){let g=[];for(let v of s)e.get(v.a).asleep||e.get(v.b).asleep?m.push(v):g.push(v);s=g}f.length&&Kl(e,f,p,s,i,c);for(let g of e.values())g.im&&!g.asleep&&(g.correction&&(qa(g.position,g.correction.velocity,1),qe(g.correction.angularVelocity)&&(g.rotation=oo(g.rotation,g.correction.angularVelocity,1),g.frame=Zn(g.rotation))),ro(g.position,"position"),ro(g.velocity,"velocity"),ro(g.angularVelocity,"angularVelocity"));let y=c.data,x=[];for(let g=0;g<f.length;g++){let v=f[g],w=g*fr;if(v.lambda=y[w+Ht+et],g<p)continue;let b=w+Dt,E=w+_t,T=y[b+et],M=y[E+et];x.push({tangent:[y[b]*T+y[E]*M,y[b+1]*T+y[E+1]*M,y[b+2]*T+y[E+2]*M],a:v.a.id,b:v.b.id,point:v.p,normal:v.n,depth:v.depth,impulse:v.lambda})}return a&&(a.count=eu(e,f,a,n)),m.length?x.concat(m):x}function ru(e,t,r,n,i,o){if(i===void 0)return n;let s=qe(t)*r,a=n;for(let c of e.values()){if(!c.im||c.asleep)continue;let f=c.radius??Math.min(...c.halfExtents),l=c.radius?0:qe(c.angularVelocity)*qe(c.halfExtents);if(a=Math.max(a,Math.ceil(2*r*(qe(c.velocity)+s+l)/f)),a>i)return o.substepLimited=!0,o.limited=!0,i}return a}var mo=class{#e=new Map;#t=new Map;#r=[];#n;#o;#s;#a;#m;#u;#f=0;#c;#h=0;#d=0;#l={};constructor({gravity:t=[0,-9.81,0],fixedStep:r=1/120,maxSteps:n=8,iterations:i=12,substeps:o=1,adaptiveSubsteps:s,sleep:a=!1}={}){if(this.#n=Ut(t,"gravity"),this.#c=Ql(a,this.#n),this.#o=$e(r,"fixedStep",1/1e4,1),this.#s=Xn(n,"maxSteps",64),this.#a=Xn(i,"iterations",64),this.#m=Xn(o,"substeps",64),s!==void 0&&(this.#u=Xn(s,"adaptiveSubsteps",256),this.#u<this.#m))throw RangeError("adaptiveSubsteps must be at least substeps")}get size(){return this.#e.size}get sleepingCount(){return this.#h}isSleeping(t){return!!this.#i(t).asleep}wake(t){let r=this.#i(t);return this.#c&&(this.#h-=po(this.#e,r)),this}get contacts(){return this.#r.map(t=>({a:t.a,b:t.b,depth:t.depth,impulse:t.impulse,normal:t.normal.slice(),point:t.point.slice()}))}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown rigid body id");return r}add(t){Ia(t.id,this.#e);let r=Gl(t);if(this.#c){if(r.quiet=0,r.asleep=null,r.im)this.#d++;else if(this.#h)for(let n of this.#e.values())n.asleep&&Da(r,n).length&&this.wake(n.id)}return this.#e.set(t.id,r),this}get(t){let r=this.#i(t);return{id:t,shape:r.shape,mass:r.mass,friction:r.friction,restitution:r.restitution,position:r.position.slice(),rotation:r.rotation.slice(),velocity:r.velocity.slice(),angularVelocity:r.angularVelocity.slice(),...r.radius?{radius:r.radius}:{halfExtents:r.halfExtents.slice()}}}setVelocity(t,r,n){let i=this.#i(t);return ao(i,r,n===void 0?i.angularVelocity:n),this.wake(t)}applyImpulse(t,r,n){let i=this.#i(t),o=Ut(r,"impulse"),s=n===void 0?Yr:At(Ut(n,"worldPoint"),i.position);return ao(i,Se(i.velocity,o,i.im),Se(i.angularVelocity,Ba(i,no(s,o)))),this.wake(t)}addJoint({id:t,a:r,b:n,anchorA:i=Yr,anchorB:o=Yr,length:s}){Ia(t,this.#t);let a=this.#i(r),c=this.#i(n);if(r===n||!(a.im||c.im))throw RangeError("Joint needs distinct bodies and at least one dynamic body");let f=Ut(i,"anchorA"),l=Ut(o,"anchorB");return s===void 0&&(s=qe(At(Se(a.position,Kr(a.frame,f)),Se(c.position,Kr(c.frame,l))))),this.#t.set(t,{id:t,a:r,b:n,anchorA:f,anchorB:l,length:$e(s,"length",1e-6)}),this.wake(r).wake(n)}removeJoint(t){let r=this.#t.get(t);return r?(this.wake(r.a).wake(r.b),this.#t.delete(t)):!1}remove(t){let r=this.#e.get(t);if(!r)return!1;if(this.#c){this.wake(t),r.im&&this.#d--;for(let n of this.#r)n.a===t&&this.wake(n.b),n.b===t&&this.wake(n.a)}for(let n of this.#t.values())(n.a===t||n.b===t)&&this.removeJoint(n.id);return this.#e.delete(t),this.#r=this.#r.filter(n=>n.a!==t&&n.b!==t),!0}clear(){this.#h=this.#d=0,this.#e.clear(),this.#l={},this.#t.clear(),this.#r=[],this.#f=0}step(t){let r=this.#f+$e(t,"elapsedSeconds",0),n=Math.floor(r/this.#o+1e-10),i=Math.min(n,this.#s),o={steps:i,contacts:0,broadPairs:0,substeps:0,substepLimited:!1,droppedTime:(n-i)*this.#o,limited:n>i};if(this.#c&&this.#h===this.#d)o.substeps=i*this.#m;else if(i){let s=this.#c&&{...this.#c,count:this.#h},a=new Map;for(let[l,u]of this.#e)a.set(l,{...u,correction:null,velocity:u.velocity.slice(),angularVelocity:u.angularVelocity.slice()});let c=Array.from(this.#t.values()).sort(io),f=this.#r;for(let l=0;l<i;l++){let u=ru(a,this.#n,this.#o,this.#m,this.#u,o);o.substeps+=u;for(let h=0;h<u&&s?.count!==this.#d;h++)f=tu(a,c,this.#n,this.#o/u,this.#a,o,f,s,this.#l)}s&&(this.#h=s.count),this.#r=f,this.#e=a}return this.#f=Math.max(0,r-n*this.#o),o}};var Wa={clear:[.08,0,1],clouds:[.68,0,.82],rain:[.95,.86,.58]},nu=(e,t,r)=>e+(t-e)*r,iu=e=>e*e*(3-2*e);function ou({period:e=132,phase:t=0}={}){if(!Number.isFinite(e)||e<1||!Number.isFinite(t))throw RangeError("Expected a period of at least one second and a finite phase");let r=t%1;return function(i,o="cycle",s=new Float32Array(4)){if(!Number.isFinite(i)||Math.abs(i)>1e12)throw RangeError("Invalid weather time");if(!(s instanceof Float32Array)||s.length!==4)throw TypeError("Expected four weather channels");if(o==="cycle"){let a=i%e/e+r,c=u=>.5-.5*Math.cos(2*Math.PI*u),f=c(a+.02),l=iu(Math.max(0,Math.min(1,(c(a-.04)-.72)/.28)));s[0]=nu(.22,.98,f),s[1]=.84*l,s[3]=1-.23*f-.21*l}else{if(typeof o!="string"||!Object.hasOwn(Wa,o))throw RangeError("Unknown weather mode");let a=Wa[o];s[0]=a[0],s[1]=a[1],s[3]=a[2]}return s[2]=i,s}}var Ft=(e,t,r)=>Math.max(t,Math.min(r,e)),Zr=Number.isFinite;function su({heightAt:e,ceiling:t=Number.MAX_VALUE,initial:r=[0,120,0],yaw:n=0,pitch:i=0,bounds:o=[-4096,-4096,4096,4096],clearance:s=48,speed:a=90}={}){if(typeof e!="function")throw TypeError("Expected heightAt");if(!r||r.length!==3||!o||o.length!==4||![...r,...o,n,i,s,a,t].every(Zr)||a<=0||a>2e3||s<0||o[0]>=o[2]||o[1]>=o[3])throw RangeError("Invalid flight volume");let[c,f,l,u]=o,h=[...r],d,p,m,y,x,g,v,w;function b(A,S){let F=e(A,S);if(!Zr(F))throw RangeError("Expected finite terrain height");return F+s}function E(){d=Ft(h[0],c,l),m=Ft(h[2],f,u),p=Math.max(b(d,m),Math.min(t,h[1])),y=n%(2*Math.PI),x=Ft(i,-1.2,1.2),g=a,v=w=0}function T(A,S){if(!Zr(A)||!Zr(S))throw RangeError("Invalid flight rotation");y=(y+A)%(2*Math.PI),x=Ft(x+S,-1.2,1.2)}function M(){return{eye:[d,p,m],yaw:y,pitch:x,speed:g,time:w/60}}function R(A,{turn:S=0,climb:F=0,throttle:I=0}={}){if(![A,S,F,I].every(Zr)||A<0)throw RangeError("Invalid flight input");let U=Ft(S,-1,1)*1.24/60,N=Ft(F,-1,1)*.74/60,k=a*(1+Ft(I,-1,1)*(I<0?1:.85));for(v+=Math.min(A,.25)*60;v>=1-1e-9;){T(U,N),g+=(k-g)*(1-Math.exp(-3.5/60));let L=Math.sin(y)*Math.cos(x)*g,P=Math.cos(y)*Math.cos(x)*g,_=Ft(d+L/60,c,l),z=Ft(m+P/60,f,u),O=b(_,z),B=b(Ft(_+L*.82,c,l),Ft(z+P*.82,f,u)),j=p+Math.sin(x)*g/60,H=j+Math.max(0,B-j)*.06;p=Math.max(O,Math.min(t,H)),d=_,m=z,w++,v=Math.max(0,v-1)}return M()}return E(),{look:T,advance:R,reset:E,state:M}}function au(e,t){let r=Math.imul(Math.imul(e[t],16777619)^e[t+4],2654435761),n=Math.imul(Math.imul(e[t+1],16777619)^e[t+5],2246822507),i=Math.imul(Math.imul(e[t+2],16777619)^e[t+6],3266489909),o=Math.imul(Math.imul(e[t+3],16777619)^e[t+7],668265263),s=r^n^i^o^Math.imul(e[t+8],374761393)^Math.imul(e[t+9],2221713035)^e[t+10];return s=Math.imul(s^s>>>16,2146121005),s^s>>>15}function Ha(e,t=!1){if(!(e instanceof Float32Array)||e.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let r=e.length/11,n=1;for(;n<r*1.3;)n*=2;let i=new Uint32Array(n),o=new Uint32Array(r),s=new Uint32Array(e.buffer,e.byteOffset,e.length),a=t?s:new Uint32Array(s.length),c=0;for(let f=0,l=0;f<r;f++,l+=11){let u=au(s,l)&n-1,h=i[u]-1;for(;h>=0;){let d=h*11;if(s[l]===a[d]&&s[l+1]===a[d+1]&&s[l+2]===a[d+2]&&s[l+3]===a[d+3]&&s[l+4]===a[d+4]&&s[l+5]===a[d+5]&&s[l+6]===a[d+6]&&s[l+7]===a[d+7]&&s[l+8]===a[d+8]&&s[l+9]===a[d+9]&&s[l+10]===a[d+10])break;u=u+1&n-1,h=i[u]-1}if(h<0){h=c++,i[u]=c;let d=h*11;for(let p=0;p<11;p++)a[d+p]=s[l+p]}o[f]=h}return{data:new Float32Array(a.buffer,a.byteOffset,c*11),indices:o}}function Ya(e){return e=e+16384&32767,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,(e|e<<1)&1431655765}function $a(e){return e>=21&&e<=24||e===28?e:0}function cu(e){return e===25?.2:e===19?.08:e>=21&&e<=24?.15:e>=7&&e<=9?.1:0}function fu(e,t,r){return e===28||e===10?t!==7:e>=21?(r&1<<e-21)!==0:(t&1<<e-7)!==0}function Ka(e){if(e.length%33)throw RangeError("Incomplete EDEN triangle");let t=new Map,r=new Array(e.length/33),n=1;for(let c=2;c<e.length;c+=11)if(Math.abs(e[c])>64){n=1/6;break}for(let c=0;c<e.length;c+=33){let f=e[c+10],l=f>=7&&f<=14?Math.min(f,10):0,u=Math.floor((e[c]+e[c+11]+e[c+22])*n/3),h=Math.floor((e[c+2]+e[c+13]+e[c+24])*n/3),d=l?-l:Ya(u)|Ya(h)<<1,p=t.get(d);p||(p={key:d,special:l,first:0,count:0,cursor:0},t.set(d,p)),r[c/33]=p,p.count+=3}let i=[...t.values()].sort((c,f)=>c.key-f.key),o=new Float32Array(e.length),s=0;for(let c of i)c.first=s,c.cursor=s*11,s+=c.count;for(let c=0;c<e.length;c+=33){let f=r[c/33];for(let l=0;l<33;l++)o[f.cursor+l]=e[c+l];f.cursor+=33}let a=[];for(let c of i){let f=c.first+c.count,l=c.special?c.count:96;for(let u=c.first;u<f;){let h=c.special||$a(o[u*11+10]),d=Math.min(l,f-u);if(!c.special){for(let E=3;E<d;E+=3)if($a(o[(u+E)*11+10])!==h){d=E;break}}let p=1/0,m=1/0,y=1/0,x=-1/0,g=-1/0,v=-1/0,w=0,b=(u+d)*11;for(let E=u*11;E<b;E+=11){let T=o[E],M=o[E+1],R=o[E+2],A=o[E+10],S=Math.abs(o[E+9]),F=.96*S,I=0,U=0,N=T,k=M;A===2&&M<2.6&&(w=Math.max(w,Math.min(.7,S*10))),A===20?(N=0,k=11,I=Math.hypot(T,M-11),F+=I):A>=7&&(I=cu(A),A===25&&(U=.15)),p=Math.min(p,N-F-U),x=Math.max(x,N+F+U),m=Math.min(m,k-I),g=Math.max(g,k+I),y=Math.min(y,R-U),v=Math.max(v,R+U)}a.push({special:h,first:u,count:d,x0:p,y0:m,z0:y,x1:x,y1:g,z1:v,push:w}),u+=d}}return{data:o,clusters:a}}function Za(e,t,r,n,i,o,s,a=0,c=576){let f=[],l=[];for(let h=0;h<6;h++){let d=h<4?n[h>>1]:h===4?1:-1,p=h>=4?0:h&1?-1:1,m=h<2?0:3;f.push([d*r[6]+p*r[m],d*r[7]+p*r[m+1],d*r[8]+p*r[m+2],h===5?418:.002])}let u;e:for(let h of e){if(h.special&&fu(h.special,s,a)){u=void 0;continue}if(h.special!==10){if(i<0&&h.y1<-.002)continue;let d=h.x0-t[0],p=h.x1-t[0],m=h.z0-t[2],y=h.z1-t[2],x=(i<0?-h.y1:h.y0)-t[1],g=(i<0?-Math.max(-.002,h.y0):h.y1)-t[1],v=Math.max(0,d,-p),w=Math.max(0,m,-y);if(o){let b=Math.max(0,x,-g);if(v*v+b*b+w*w>262.01**2)continue}else if(h.push){let b=h.push*Math.max(0,1.451-Math.sqrt(v*v+w*w));d-=b,p+=b,m-=b,y+=b}for(let b=0;b<6;b++){let E=f[b];if(E[0]*(E[0]>0?p:d)+E[1]*(E[1]>0?g:x)+E[2]*(E[2]>0?y:m)+E[3]<0)continue e}}u&&h.first-u.first-u.count<=c?u.count=h.first+h.count-u.first:l.push(u={first:h.first,count:h.count})}return l}var go=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,lu=go+`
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
}`,uu=go+`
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
}`,hu=go+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function Ja(e){let t=e?.vertices,r=e?.indices;if(!(t instanceof Float32Array)||!t.length||t.length%4||!(r instanceof Uint32Array)||!r.length||r.length%3||!r.every(i=>i<t.length/4)||!t.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let n=0;for(let i=0;i<t.length;i+=4)n=Math.max(n,Math.hypot(t[i],t[i+1],t[i+2]));return n}async function Qa(e,t,{coarse:r=t.mesh,background:n}={}){let{mesh:i,count:o,data:s}=t,a=Math.max(Ja(i),Ja(r));if(!Number.isInteger(o)||o<1||o>1048576||!(s instanceof Float32Array)||s.length<o*12||!s.subarray(0,o*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let u=0;u<o*12;u+=12)if(s[u+3]<=0||Math.abs(Math.hypot(...s.subarray(u+4,u+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let c=await globalThis.navigator?.gpu?.requestAdapter();if(!c)throw Error("WebGPU unavailable");let f=await c.requestDevice(),l=f.queue;try{let p=function(N,k,L){let P=f.createBuffer({size:N,usage:k|(L?d.COPY_DST:0)});return L&&l.writeBuffer(P,0,L),P},M=function(N,k){return f.createBindGroup({layout:N.getBindGroupLayout(0),entries:k.map((L,P)=>({binding:P,resource:{buffer:L}}))})},U=function({lodPixels:N=6,...k}){if(I)throw Error("Renderer unavailable");let{width:L,height:P}=e;if(!Number.isFinite(N)||N<0||Math.max(L,P)>f.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let _=ui(k,L,P,o);if(_.set([a*1.001,N,L],21),!_.every(Number.isFinite)||_[7]<=0||_[11]<=0||_[17]<=_[16])throw RangeError("Invalid projection");l.writeBuffer(m,0,_),(F?.width!==L||F?.height!==P)&&(F?.destroy(),F=f.createTexture({size:[L,P],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let z=f.createCommandEncoder();z.clearBuffer(g,4,4),z.clearBuffer(g,24,4);let O=z.beginComputePass();O.setPipeline(w),O.setBindGroup(0,R),O.dispatchWorkgroups(Math.ceil(_[19]/128)),O.end();let B=z.beginRenderPass({colorAttachments:[{view:u.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:F.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});B.setPipeline(E);for(let[j,H]of S.entries())B.setBindGroup(0,H.group),B.setVertexBuffer(0,H.vertices),B.setIndexBuffer(H.indices,"uint32"),B.drawIndexedIndirect(g,j*20);T&&(B.setPipeline(T),B.setBindGroup(0,A),B.draw(3)),B.end(),l.submit([z.finish()])},u=e.getContext("webgpu"),h=navigator.gpu.getPreferredCanvasFormat(),d=GPUBufferUsage;u.configure({device:f,format:h,alphaMode:"opaque"});let m=p(96,d.UNIFORM|d.COPY_DST),y=p(o*48,d.STORAGE,s.subarray(0,o*12)),x=[0,1].map(()=>p(o*4,d.STORAGE)),g=p(40,d.STORAGE|d.INDIRECT|d.COPY_SRC,new Uint32Array([i.indices.length,0,0,0,0,r.indices.length,0,0,0,0])),v=N=>f.createShaderModule({code:N}),w=await f.createComputePipelineAsync({layout:"auto",compute:{module:v(lu)}}),b=(N,k=!1)=>{let L=v(N);return f.createRenderPipelineAsync({layout:"auto",vertex:{module:L,buffers:k?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:L,targets:[{format:h}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!k,depthCompare:k?"less-equal":"less"}})},E=await b(uu),T=n?await b(hu+n,!0):null,R=M(w,[m,y,...x,g]),A=T&&M(T,[m]),S=[i,r].map((N,k)=>({vertices:p(N.vertices.byteLength,d.VERTEX,N.vertices),indices:p(N.indices.byteLength,d.INDEX,N.indices),group:M(E,[m,y,x[k]])})),F,I=!1;return f.lost.then(()=>I=!0),U.inspect=async()=>{if(I)throw Error("Renderer unavailable");let N=p(40,d.MAP_READ|d.COPY_DST);try{let k=f.createCommandEncoder();k.copyBufferToBuffer(g,0,N,0,40),l.submit([k.finish()]),await N.mapAsync(GPUMapMode.READ);let L=new Uint32Array(N.getMappedRange());return{fine:L[1],coarse:L[6],submitted:L[1]+L[6],triangles:(L[1]*L[0]+L[6]*L[5])/3}}finally{N.destroy()}},U.dispose=()=>{I||(I=!0,u.unconfigure(),f.destroy())},U.lost=f.lost,U}catch(u){throw f.destroy(),u}}function ec({height:e,fovY:t,pixels:r=6,segments:n=32,...i}){if(![e,t,r,n].every(a=>Number.isFinite(a)&&a>0)||t>=Math.PI||!Number.isSafeInteger(n))throw RangeError("Invalid projection or tile resolution");let o=e/(2*Math.tan(t/2)),s=un({...i,detail:o/(n*r)});for(let a of s.pages)a.pixelError=a.error*o/n;return s}var ii=class extends Er{constructor({gl:t,side:r,capacity:n=144,concurrency:i=3,load:o,upload:s,release:a=()=>{},onError:c}){let f=n+i;if(![r,n,i].every(p=>Number.isSafeInteger(p)&&p>0)||![o,s,a].every(p=>typeof p=="function")||f>t.getParameter(t.MAX_ARRAY_TEXTURE_LAYERS)||r>t.getParameter(t.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=t.TEXTURE_2D_ARRAY,u=t.createTexture();if(!u)throw Error("Surface texture unavailable");let h=Array.from({length:f},(p,m)=>f-1-m);function d(p){let m=t.getParameter(t.TEXTURE_BINDING_2D_ARRAY);t.bindTexture(l,u);try{p()}finally{t.bindTexture(l,m)}}d(()=>{t.texStorage3D(l,1,t.RGBA8,r,r,f);for(let p of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(l,p,t.LINEAR);for(let p of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(l,p,t.CLAMP_TO_EDGE)}),super({capacity:n,concurrency:i,onError:c,async load(p,m){let y=await o(p,m);if(m.aborted)throw Error("Surface disposed");if(!(y.pixels instanceof Uint8Array)||y.pixels.length!==r*r*4)throw RangeError("Expected one RGBA8 page");let x=h.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return d(()=>t.texSubImage3D(l,0,0,0,x,r,r,1,t.RGBA,t.UNSIGNED_BYTE,y.pixels)),{mesh:s(p,y),layer:x,uv:[p.left,p.top,1/p.span,x]}}catch(g){throw h.push(x),g}},release({mesh:p,layer:m}){h.push(m),a(p)}}),this.texture=u,this.gl=t,this.textureBytes=f*r*r*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var yo={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function tc(e,t,r){if(!e||Object.getPrototypeOf(e)!==Object.prototype)throw TypeError(r+" must be an object");for(let n of Object.keys(e))if(!t.includes(n))throw TypeError(r+"."+n+" is unknown")}function rc(e,t){if(typeof e!="string"||!e.trim()||e.length>48||/[\x00-\x1f]/.test(e))throw TypeError(t+" must contain 1\u201348 printable characters")}function xo(e){if(tc(e,["version","title","levels"],"game"),e.version!==1)throw TypeError("version must be 1");if(rc(e.title,"title"),!Array.isArray(e.levels)||!e.levels.length||e.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[t,r]of e.levels.entries()){let n="levels["+t+"]";if(tc(r,["name","color","map"],n),rc(r.name,n+".name"),typeof r.color!="string"||!/^#[0-9a-f]{6}$/i.test(r.color))throw TypeError(n+".color needs #RRGGBB");let i=r.map;if(!Array.isArray(i)||i.length<3||i.length>12)throw RangeError(n+".map needs 3\u201312 rows");for(let[s,a]of i.entries())if(typeof a!="string"||a.length!==i[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(n+".map["+s+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let o=s=>i.join("").split(s).length-1;if(o("@")!==1||o("E")!==1)throw RangeError(n+" needs exactly one @ and one E");if(o("O")!==o("X")||o("O")>5)throw RangeError(n+" needs matching O and X counts, up to 5 pairs");if(o("*")>12)throw RangeError(n+" has more than 12 stars")}return e}function nc(e,t){let r=xo(e).levels[t];if(!Number.isInteger(t)||t<0||!r)throw RangeError("Invalid level number");let n=r.map.join(""),i=r.map[0].length,o=f=>Array.from({length:n.length},(l,u)=>u).filter(l=>n[l]===f),s={player:n.indexOf("@"),cubes:o("O"),stars:o("*")};function a(f){return f.stars.length===0&&f.cubes.every(l=>n[l]==="X")}function c(f,l){if(!Object.hasOwn(yo,l))throw TypeError("Use U, D, L or R");if(n[f.player]==="E")return f;let[u,h]=yo[l],d=g=>g+u+h*i,p=g=>g%i+u<0||g%i+u>=i||!n[d(g)]||n[d(g)]==="#",{player:m,stars:y,cubes:x}=f;do{let g=d(m);if(p(m)||n[g]==="E"&&!a({stars:y,cubes:x}))break;if(x.includes(g)){let v=d(g);if(p(g)||n[v]==="E"||x.includes(v))break;x=x.map(w=>w===g?v:w).sort((w,b)=>w-b)}m=g,y.includes(m)&&(y=y.filter(v=>v!==m))}while(n[m]==="~");return m===f.player?f:{player:m,stars:y,cubes:x}}return{initial:s,open:a,step:c,won:f=>n[f.player]==="E"}}function ic(e,t,r){if(!Number.isInteger(r)||r<1||r>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let n=s=>s.player+"|"+s.cubes.join(",")+"|"+s.stars.join(","),i=new Set([n(t)]),o=[{s:t,moves:""}];for(let s=0;s<o.length;s++){let{s:a,moves:c}=o[s];if(e.won(a))return{status:"solved",moves:c,visited:i.size};for(let f of Object.keys(yo)){let l=e.step(a,f);if(a===l)continue;let u=n(l);if(!i.has(u)){if(i.size>=r)return{status:"budget",visited:i.size};i.add(u),o.push({s:l,moves:c+f})}}}return{status:"impossible",visited:i.size}}function oc(e,t=0,r=5e4){let n=nc(e,t);return ic(n,n.initial,r)}function sc(e,t=0){let r=nc(e,t),n=[r.initial];function i(){let o=n.at(-1);return{player:o.player,cubes:[...o.cubes],stars:[...o.stars],moves:n.length-1,won:r.won(o),open:r.open(o)}}return{state:i,move(o){let s=n.at(-1),a=r.step(s,o);return s!==a&&n.push(a),i()},undo(){return n.length>1&&n.pop(),i()},reset(){return n.length=1,i()},hint(o=1e4){return ic(r,n.at(-1),o)}}}var Yt=(e,t,r)=>Math.max(t,Math.min(r,e));function Jr(e,t,r){if(!Array.isArray(e)||e.length!==t)throw new TypeError(r+" must have length "+t);for(let n of e)if(!Number.isFinite(n))throw new TypeError(r+" must be finite")}function ac(e,t,r){if(Jr(e,2,"position"),Jr(t,2,"delta"),!Number.isFinite(r)||r<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...t)))throw new RangeError("delta length overflow")}function cc(e){let{x:t,z:r,w:n,d:i}=e??{};Jr([t,r,n,i],4,"box.x,z,w,d");let o=[t-n/2,r-i/2,t+n/2,r+i/2];if(Jr(o,4,"box edges"),o[0]>=o[2]||o[1]>=o[3])throw new RangeError("box.w and box.d must be positive");return o}function vo(e,t,r,[n,i,o,s]){let a=e-Yt(e,n,o),c=t-Yt(t,i,s),f=Math.hypot(a,c);if(f)return[f-r,a/f,c/f];let l=Math.min(e-n,o-e,t-i,s-t);return l===e-n?[-l-r,-1,0]:l===o-e?[-l-r,1,0]:[-l-r,0,l===t-i?-1:1]}function fc(e,t,r,n,i,o){let[s,a,c,f]=o;if(Math.max(e,e+r)<s-i||Math.min(e,e+r)>c+i||Math.max(t,t+n)<a-i||Math.min(t,t+n)>f+i)return null;let l=Math.hypot(r,n),[u,h,d]=vo(e,t,i,o);if(u<=0)return u<-1e-11||r*h+n*d<-Number.EPSILON*8*l?{t:0,normal:[h,d]}:null;if(!l)return null;if(r){let y=((r>0?s-i:c+i)-e)/r,x=t+y*n;if(y>=0&&y<=1&&x>=a&&x<=f)return{t:y,normal:[r>0?-1:1,0]}}if(n){let y=((n>0?a-i:f+i)-t)/n,x=e+y*r;if(y>=0&&y<=1&&x>=s&&x<=c)return{t:y,normal:[0,n>0?-1:1]}}let p=r/l,m=n/l;for(let y of[-1,1])for(let x of[-1,1]){let g=(y<0?s:c)-e,v=(x<0?a:f)-t,w=p*v-m*g;if(Math.abs(w)>=i)continue;let b=Math.sqrt((i-Math.abs(w))*(i+Math.abs(w))),E=(p*g+m*v-b)/l;if(E<-1e-11/l||E>1)continue;let T=m*w-p*b,M=-p*w-m*b;if(T*y>=0&&M*x>=0)return{t:Math.max(0,E),normal:[T/i,M/i]}}return null}function lc(e,t,r,n){return ac(e,t,r),fc(...e,...t,r,cc(n))}function du(e,t,r,n,[i,o,s,a]){e=Yt(e,i,s),t=Yt(t,o,a);for(let c=0;c<16;c++){let f=!1;for(let l of n){let[u,h,d]=vo(e,t,r,l);if(u>=-1e-11)continue;let[p,m,y,x]=l,g=Math.sqrt(r*r-(t-Yt(t,m,x))**2),v=Math.sqrt(r*r-(e-Yt(e,p,y))**2),w=1/0,b=1/0,E;for(let[T,M]of[[e-u*h,t-u*d],[p-g,t],[y+g,t],[e,m-v],[e,x+v]]){if(T<i||T>s||M<o||M>a)continue;let R=Math.hypot(T-e,M-t),A=0;for(let S of n)vo(T,M,r,S)[0]<-1e-11&&A++;(A<w||A===w&&R<b)&&(w=A,b=R,E=[T,M])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[e,t]=E,f=!0}if(!f)return[e,t]}throw new RangeError("could not resolve initial wall overlap")}function oi(e,t,r,n,i=[-12,-9,12,9]){if(ac(e,t,r),Jr(i,4,"bounds"),!Array.isArray(n))throw new TypeError("boxes must be an array");let o=Array.from(n,cc),s=i[0]+r,a=i[1]+r,c=i[2]-r,f=i[3]-r;if(s>c||a>f)throw new RangeError("circle cannot fit in bounds");let[l,u]=du(...e,r,o,[s,a,c,f]),[h,d]=t;for(let p=0;p<12&&(h||d);p++){let m=1,y=0,x=0;if(h){let v=((h>0?c:s)-l)/h;v<m&&(m=v,y=h>0?-1:1)}if(d){let v=((d>0?f:a)-u)/d;v<m&&(m=v,y=0,x=d>0?-1:1)}for(let v of o){let w=fc(l,u,h,d,r,v);w&&w.t<m&&(m=w.t,[y,x]=w.normal)}if(l=Yt(l+m*h,s,c),u=Yt(u+m*d,a,f),m===1)break;let g=(d*y-h*x)*(1-m);h=-x*g,d=y*g}return[l,u]}var uc={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var hr=.34,ur=60,hc=8*1024**2;function Ae(e,t,r){if(!e)throw Object.assign(new TypeError(t+": "+r),{path:t})}function bo(e,t,r){Ae(e&&typeof e=="object"&&!Array.isArray(e),t,"expected object");for(let n of r)Ae(Object.hasOwn(e,n),t+"."+n,"missing field");for(let n of Object.keys(e))Ae(r.includes(n),t+"."+n,"unknown field")}function yt(e,t,r,n){return Ae(Number.isFinite(e)&&e>=r&&e<=n,t,"expected number from "+r+" to "+n),e}function mu(e){if(e===null)return null;Ae(typeof e=="string"&&e.length<=4*Math.ceil(hc/3)&&e.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(e),"model","expected base64 GLB up to 8 MiB");let t;try{let r=atob(e);if(r.length>hc||btoa(r)!==e)throw Error();let n=new Uint8Array(r.length);for(let c=0;c<r.length;c++)n[c]=r.charCodeAt(c);let i=new DataView(n.buffer),o=c=>i.getUint32(c,!0),s=20+o(12);if(o(0)!==1179937895||o(4)!==2||o(8)!==n.length||o(16)!==1313821514||s%4||o(s+4)!==5130562||o(s)%4||s+8+o(s)!==n.length)throw Error();t=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,s)));let a=t.buffers[0].byteLength;if(!Number.isSafeInteger(a)||a<=0||Math.ceil(a/4)*4!==o(s))throw Error()}catch{Ae(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return Ae(t.asset?.version==="2.0"&&Array.isArray(t.buffers)&&t.buffers.length===1&&t.buffers[0].uri===void 0&&!t.extensionsRequired?.length&&Array.isArray(t.meshes)&&t.meshes.length&&Array.isArray(t.images??[])&&(t.images??[]).every(r=>r?.uri===void 0&&Number.isInteger(r?.bufferView)&&t.bufferViews?.[r.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),e}function wo(e,t,r){yt(e.x,r+".x",-12+hr,12-hr),yt(e.z,r+".z",-9+hr,9-hr);for(let n of t)Ae(Math.hypot(Math.max(0,Math.abs(e.x-n.x)-n.w/2),Math.max(0,Math.abs(e.z-n.z)-n.d/2))>=hr-1e-12,r,"too close to wall "+n.id)}function si(e){bo(e,"$",["format","title","objects","model"]);let{format:t,title:r,objects:n,model:i}=e;Ae(t==="ag-play-1","format","expected ag-play-1"),Ae(typeof r=="string"&&r.length<=80&&r.trim()&&!/[\x00-\x1f\x7f]/.test(r),"title","expected 1\u201380 printable characters"),Ae(Array.isArray(n)&&n.length<=128,"objects","expected array of up to 128 objects");let o=new Set,s=Array.from(n,(c,f)=>{let l="objects["+f+"]",u=c?.kind;Ae(["spawn","exit","wall","light","sentry"].includes(u),l+".kind","invalid object kind");let h=["id","kind","x","z"];return u==="wall"&&h.push("w","d"),u==="sentry"&&h.push("axis","range","speed"),bo(c,l,h),Ae(typeof c.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(c.id)&&!o.has(c.id),l+".id","invalid or duplicate ID"),o.add(c.id),yt(c.x,l+".x",-12,12),yt(c.z,l+".z",-9,9),u==="wall"&&(yt(c.w,l+".w",.2,24),yt(c.d,l+".d",.2,18),Ae(Math.abs(c.x)+c.w/2<=12&&Math.abs(c.z)+c.d/2<=9,l,"wall extends outside arena")),u==="sentry"&&(wo(c,[],l),Ae(["x","z"].includes(c.axis),l+".axis","expected x or z"),yt(c.range,l+".range",0,12),yt(c.speed,l+".speed",.1,6),Ae(Math.abs(c[c.axis])+c.range+hr<=(c.axis==="x"?12:9),l+".range","patrol leaves arena")),Object.fromEntries(h.map(d=>[d,c[d]]))}),a=s.filter(c=>c.kind==="wall");s.forEach((c,f)=>{c.kind!=="wall"&&c.kind!=="sentry"&&wo(c,a,"objects["+f+"]")});for(let c of["spawn","exit","light"]){let f=s.filter(l=>l.kind===c).length;Ae(c==="light"?f>=1&&f<=24:f===1,"objects",c==="light"?"expected 1\u201324 lights":"expected one "+c)}return{format:t,title:r,objects:s,model:mu(i)}}function dc(){return si(uc)}function pc(e){let{objects:t}=si(e),r=g=>t.filter(v=>v.kind===g),[n]=r("spawn"),[i]=r("exit"),o=r("wall"),s=r("light"),a=r("sentry"),c=JSON.stringify(t),f;function l(){return f={x:n.x,z:n.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},h()}function u(g=f.tick){return a.map(({id:v,x:w,z:b,axis:E,range:T,speed:M})=>{let R={id:v,x:w,z:b};return R[E]+=Math.sin(g/ur*M)*T,R})}function h(){let{held:g,...v}=f;return{...v,lights:[...f.lights],sentries:u(),dash:f.dash/ur,cooldown:f.cooldown/ur,grace:f.grace/ur}}function d(g,v){return Math.hypot(g.x-f.x,g.z-f.z)<=v}function p(g,v){let w=u(f.tick-1);return u().some((b,E)=>{let T=g-w[E].x,M=v-w[E].z,R=f.x-b.x-T,A=f.z-b.z-M,S=R*R+A*A,F=S?Math.max(0,Math.min(1,-(T*R+M*A)/S)):0;return Math.hypot(T+F*R,M+F*A)<=.75})}function m({x:g=0,z:v=0,dash:w=!1}={}){if(f.won)return h();yt(g,"input.x",-1,1),yt(v,"input.z",-1,1),Ae(typeof w=="boolean","input.dash","expected boolean"),f.tick++,f.cooldown&&f.cooldown--,!f.dash&&(g||v)&&(f.yaw=Math.atan2(g,v)),w&&!f.held&&!f.cooldown&&(f.dash=12,f.cooldown=60),f.held=w;let b=5/ur/Math.max(1,Math.hypot(g,v)),E=f.dash?[Math.sin(f.yaw)*15/ur,Math.cos(f.yaw)*15/ur]:[g*b,v*b],T=f.x,M=f.z;if([f.x,f.z]=oi([f.x,f.z],E,hr,o),!f.dash&&!f.grace&&p(T,M)){let R=s.find(A=>A.id===f.lights.at(-1))??n;f.x=R.x,f.z=R.z,f.deaths++,f.grace=90,f.cooldown=0}else{f.dash&&f.dash--,f.grace&&f.grace--;for(let R of s)!f.lights.includes(R.id)&&d(R,.8)&&f.lights.push(R.id);f.won=f.lights.length===s.length&&d(i,1)}return h()}function y(){return{format:"ag-play-save-1",layout:c,...f,lights:[...f.lights]}}function x(g){bo(g,"snapshot",Object.keys(y())),Ae(g.format==="ag-play-save-1"&&g.layout===c,"snapshot.layout","different save format or level"),wo(g,o,"snapshot"),yt(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[w,b]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))yt(g[w],"snapshot."+w,0,b),Ae(Number.isSafeInteger(g[w]),"snapshot."+w,"expected integer");Ae(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),Ae(typeof g.held=="boolean","snapshot.held","expected boolean");let v=g.lights;if(Ae(Array.isArray(v)&&v.length<=s.length&&new Set(v).size===v.length&&Array.from(v).every(w=>s.some(b=>b.id===w)),"snapshot.lights","expected unique light IDs"),Ae(typeof g.won=="boolean"&&(!g.won||v.length===s.length&&Math.hypot(i.x-g.x,i.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&Ae(g.x===n.x&&g.z===n.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!v.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),Ae(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let w=60-g.cooldown;Ae(w<g.tick&&(w>0||g.held)&&(g.grace===0||w<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return f=Object.fromEntries(Object.keys(f).map(w=>[w,g[w]])),f.lights=[...v],h()}return l(),{step:m,state:h,reset:l,snapshot:y,restore:x}}function gu(e,t=[]){return Io(e,t,fi)}return bc(yu);})();
