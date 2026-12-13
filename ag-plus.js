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
var AGPlus=(()=>{var fi=Object.defineProperty;var bc=Object.getOwnPropertyDescriptor;var wc=Object.getOwnPropertyNames;var Ec=Object.prototype.hasOwnProperty;var Ro=(e,t)=>{for(var r in t)fi(e,r,{get:t[r],enumerable:!0})},Tc=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of wc(t))!Ec.call(e,i)&&i!==r&&fi(e,i,{get:()=>t[i],enumerable:!(n=bc(t,i))||n.enumerable});return e};var Mc=e=>Tc(fi({},"__esModule",{value:!0}),e);var wu={};Ro(wu,{AnimationClip:()=>un,CharacterMotor:()=>Xn,Clock:()=>fn,Cluster:()=>Er,FrameBudget:()=>pn,GeometryPages:()=>to,Instances:()=>on,PhysicsWorld:()=>Xt,Resolution:()=>cn,ResourceCache:()=>zn,RigidWorld:()=>go,Runtime:()=>Sr,Scene:()=>rt,SceneAnimator:()=>_n,SceneClip:()=>qt,Simulation:()=>an,Skeleton:()=>ln,SphereWorld:()=>jn,TerrainCollision:()=>Ur,TileStream:()=>Mr,VirtualSurface:()=>oi,WorldStream:()=>Vn,bakeEnvironment:()=>ms,bakeHeightfield:()=>jl,basis:()=>Ut,bindActions:()=>js,biomeGLSL:()=>Qo,biomeTexture:()=>Jo,blendPoses:()=>qo,boxGeometry:()=>yn,cameraRay:()=>aa,clusterScene:()=>ec,compileScene:()=>Xs,createAdventure:()=>xc,createBlueprint:()=>lc,createEngine:()=>ta,createFlightMotor:()=>lu,createFrameGovernor:()=>Bi,createGPUEngine:()=>ra,createGPUStage:()=>Dn,createIndirectRenderer:()=>nc,createIrradianceVolume:()=>Ts,createMeshRenderer:()=>Co,createOrbitalRenderer:()=>Oo,createPageLoader:()=>Ol,createPathTracer:()=>Yo,createRenderer:()=>bu,createStage:()=>Un,createWeatherCycle:()=>fu,decodeGLB:()=>di,decodeMeshPage:()=>Na,depthPages:()=>Zo,encodeMeshPage:()=>Sa,exampleAdventure:()=>yc,fitCamera:()=>pa,importGLB:()=>Gs,indexMesh:()=>Za,loadModel:()=>Pn,loadWorldChunk:()=>wa,moveCircle:()=>si,pick:()=>da,prepareGeometry:()=>oa,radianceGLSL:()=>dn,random:()=>rn,raycast:()=>zo,screenRay:()=>Lo,selectScreenTiles:()=>ic,selectTiles:()=>hn,skinPositions:()=>Wo,solveBlueprint:()=>fc,sphereGeometry:()=>xn,spring:()=>ko,spriteBatch:()=>$o,stats:()=>Bo,streamGLB:()=>Go,surfaceBuffer:()=>Ko,sweepCircleBox:()=>pc,sweepSphere:()=>Po,validateAdventure:()=>ai,validateBlueprint:()=>vo,visibleRanges:()=>tc});var Er=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,r,n,i=0){let o=[t,r,n];for(let s=0;s<3;s++)this.lo[s]=Math.min(this.lo[s],o[s]),this.hi[s]=Math.max(this.hi[s],o[s]);return this.v.push(t,r,n,i),this.v.length/4-1}quad(t,r,n,i){this.i.push(t,r,n,t,n,i)}finish(){let t=this.lo.map((r,n)=>(this.hi[n]+r)/2);return{center:t,extent:t.map((r,n)=>this.hi[n]-r),radius:Math.hypot(...t.map((r,n)=>this.hi[n]-r)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function Ut(e,t){let r=Math.sin(e),n=Math.cos(e),i=Math.sin(t),o=Math.cos(t);return[n,0,-r,-r*i,o,-n*i,r*o,i,n*o]}function rn(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function nn(e,t,r){let n=e.slice(6),i=[[...n,-.08],[-n[0],-n[1],-n[2],450]];for(let o of[-1,1])i.push([...n.map((s,a)=>s*t+o*e[a]),0],[...n.map((s,a)=>s*r+o*e[a+3]),0]);return i}function Tr(e,t,r,n){let i=e.center,o=e.extent,s=i[0]-t[0],a=n*i[1]-t[1],c=i[2]-t[2];for(let f of r)if(f[0]*s+f[1]*a+f[2]*c+f[3]+Math.abs(f[0])*o[0]+Math.abs(f[1])*o[1]+Math.abs(f[2])*o[2]<-1e-4)return!1;return!0}function Ao(e,t){if(e.length!==t)return!1;for(let r=0;r<t;r++)if(!Number.isFinite(e[r])||!Number.isFinite(Math.fround(e[r])))return!1;return!0}var on=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(t=64){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid page size");let{center:r,extent:n}=this.mesh,i=this.data,o=(a,c,f,l,u,h,d)=>{let p=i[u+l]+i[u+3]*(a*r[0]+c*r[1]+f*r[2]),m=i[u+3]*(Math.abs(a)*n[0]+Math.abs(c)*n[1]+Math.abs(f)*n[2])+.001;h[l]=Math.min(h[l],p-m),d[l]=Math.max(d[l],p+m)},s=[];for(let a=0;a<this.count;a+=t){let c=Math.min(this.count,a+t),f=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let u=12*a;u<12*c;u+=12){let h=i[u+4],d=i[u+5],p=i[u+6],m=i[u+7];o(1-2*(d*d+p*p),2*(h*d-m*p),2*(h*p+m*d),0,u,f,l),o(2*(h*d+m*p),1-2*(h*h+p*p),2*(d*p-m*h),1,u,f,l),o(2*(h*p-m*d),2*(d*p+m*h),1-2*(h*h+d*d),2,u,f,l)}s.push({start:a,count:c-a,center:f.map((u,h)=>(u+l[h])*.5),extent:f.map((u,h)=>(l[h]-u)*.5)})}return this.pages=s,this}constructor(t,r){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(r*12)}clear(){return this.pages=null,this.count=0,this}add(t,r=1,n=[0,0,0,1],i=[1,1,1,1]){let o=this.count*12;if(o>=this.data.length)throw RangeError("Instance batch full");let s=Math.hypot(...n);if(!Ao(t,3)||!Ao(i,4)||n.length!==4||!(s>0)||!Number.isFinite(s)||!Number.isFinite(r)||!(Math.fround(r)>0)||!Number.isFinite(Math.fround(r)))throw RangeError("Invalid transform");this.pages=null,this.data.set(t,o),this.data[o+3]=r;for(let a=0;a<4;a++)this.data[o+4+a]=n[a]/s;return this.data.set(i,o+8),this.count++,this}};function Fo(e,t){let r=e.createVertexArray();e.bindVertexArray(r);function n(f,l,u){let h=e.createBuffer();return e.bindBuffer(f,h),e.bufferData(f,l,u),h}let i=n(e.ARRAY_BUFFER,t.mesh.vertices,e.STATIC_DRAW),o=n(e.ELEMENT_ARRAY_BUFFER,t.mesh.indices,e.STATIC_DRAW);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let s=n(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW);for(let f=1;f<=3;f++)e.enableVertexAttribArray(f),e.vertexAttribDivisor(f,1);e.bindVertexArray(null);let a=null,c=-1;return{upload(f=!0){return f&&t.pages&&t.pages===a?0:(e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferSubData(e.ARRAY_BUFFER,0,t.data,0,t.count*12),a=t.pages,t.count*48)},draw(f,l,u,h){e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,s);function d(y,x){if(c!==y){for(let g=1;g<=3;g++)e.vertexAttribPointer(g,4,e.FLOAT,!1,48,y*48+(g-1)*16);c=y}e.drawElementsInstanced(e.TRIANGLES,t.mesh.indices.length,e.UNSIGNED_INT,0,x),h.calls++,h.submitted+=x,h.triangles+=x*t.mesh.indices.length/3}if(!t.pages||!l){d(0,t.count);return}let p=0,m=0;for(let y of t.pages)Tr(y,f,l,u)?(m||(p=y.start),m+=y.count):m&&(d(p,m),m=0);m&&d(p,m)},dispose(){e.deleteVertexArray(r);for(let f of[i,o,s])e.deleteBuffer(f)}}}var Io=`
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
}`,So=`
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
}`;function No(e,t,r){let n=e.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!n)throw Error("WebGL2 unavailable");let i=[],o=!1;function s(j,O){let Y=n.createProgram();for(let[J,ne]of[[n.VERTEX_SHADER,j],[n.FRAGMENT_SHADER,O]]){let le=n.createShader(J);if(n.shaderSource(le,r.header+ne),n.compileShader(le),!n.getShaderParameter(le,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(le));n.attachShader(Y,le),n.deleteShader(le)}if(n.linkProgram(Y),!n.getProgramParameter(Y,n.LINK_STATUS))throw Error(n.getProgramInfoLog(Y));let X={};for(let J of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])X[J]=n.getUniformLocation(Y,J);return{p:Y,...X}}let a=r.particleVertex&&s(r.particleVertex,r.particleFragment),c=new Float32Array(16),f=new Float32Array(12),l=new Float32Array(24),u=new Float32Array(24),h=new Float32Array(24),d=s(r.screen,r.sky),p=s(r.mesh,r.rock),m=s(r.waterVertex,r.sea),y=s(r.screen,r.composite),x=rn(34),g=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g),n.texImage2D(n.TEXTURE_2D,0,n.RG8,256,256,0,n.RG,n.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.activeTexture(n.TEXTURE0);function v(j=!0,O=!1){let Y=n.createTexture(),X=n.createFramebuffer(),J=O?n.createTexture():j?n.createRenderbuffer():null;n.bindTexture(n.TEXTURE_2D,Y),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR);for(let ne of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(n.TEXTURE_2D,ne,n.CLAMP_TO_EDGE);return{t:Y,fb:X,depth:J,dispose(){n.deleteTexture(Y),n.deleteFramebuffer(X),O?n.deleteTexture(J):j&&n.deleteRenderbuffer(J)},size(ne,le){if(n.bindTexture(n.TEXTURE_2D,Y),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,ne,le,0,n.RGBA,n.UNSIGNED_BYTE,null),n.bindFramebuffer(n.FRAMEBUFFER,X),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Y,0),O){n.bindTexture(n.TEXTURE_2D,J),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,ne,le,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null);for(let ee of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,ee,n.NEAREST);n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,J,0)}else j&&(n.bindRenderbuffer(n.RENDERBUFFER,J),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,ne,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,J));if(n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let w=v(),b=v(!0,!!a),E,M,T=n.createVertexArray();n.bindVertexArray(T);let A=0,F=0,U=t.map(j=>{let O={center:j.center,extent:j.extent,radius:j.radius,count:j.indices.length,start:A*4};return A+=j.indices.length,F+=j.vertices.length,O}),I=new Float32Array(F),R=new Uint32Array(A),_=0,N=0;for(let j of t){I.set(j.vertices,_);for(let O of j.indices)R[N++]=O+_/4;_+=j.vertices.length}function P(j,O){let Y=n.createBuffer();i.push(Y),n.bindBuffer(j,Y),n.bufferData(j,O,n.STATIC_DRAW)}P(n.ARRAY_BUFFER,I),P(n.ELEMENT_ARRAY_BUFFER,R),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,4,n.FLOAT,!1,16,0);let k=n.getExtension("WEBGL_multi_draw"),L=new Int32Array(U.length),S=new Int32Array(U.length),z=null,C=null,B=0,G=0,H=!1,re=new Map,de;function $({eye:j,yaw:O,pitch:Y,fov:X,time:J,night:ne,cull:le=!0,cache:ee=!0,effects:Ne=!1,impacts:Be=[],instances:ge=[],instancePaging:K=!0,lights:ce=[]}){if(o)throw Error("Renderer disposed");let q=e.width,se=e.height,Me=Ut(O,Y),Ae=Math.tan(X*.5),tt=Ae*q/se;(E!==q||M!==se)&&(w.size(q>>1,se>>1),b.size(q,se),E=q,M=se);let bt=0,mt=0,ft=0;if(ce.length>4)throw RangeError("At most four point lights");for(let Z=0;Z<ce.length;Z++){let{position:ve,radius:_e,color:Jt}=ce[Z];if(!(_e>0)||!Number.isFinite(_e)||ve.length!==3||Jt.length!==3||!ve.every(Number.isFinite)||!Jt.every(Number.isFinite))throw RangeError("Invalid point light");c.set(ve,4*Z),c[4*Z+3]=1/(_e*_e),f.set(Jt,3*Z)}let gt=0,wt=Ne&&a?Math.min(6,Be.length):0;for(let Z=0;Z<wt;Z++){let ve=Be[Z];l.set(ve.point,4*Z),l[4*Z+3]=J-ve.start,h.set(ve.normal,4*Z),h[4*Z+3]=ve.kind,ve.kind===0&&(u.set(ve.point,4*gt),u[4*gt+3]=J-ve.start,gt++)}function Kt(Z,ve){n.useProgram(Z.p),Z.lampCount&&(n.uniform1i(Z.lampCount,ce.length),ce.length&&(n.uniform4fv(Z.lamps,c),n.uniform3fv(Z.radiance,f))),Z===m?(n.uniform1i(Z.impactCount,gt),gt&&n.uniform4fv(Z.sources,u)):Z===a&&wt&&(n.uniform4fv(Z.sources,l),n.uniform4fv(Z.normals,h)),n.uniform1i(Z.noiseMap,1),n.uniform1i(Z.tex,0),n.uniform3fv(Z.eye,j),n.uniformMatrix3fv(Z.basis,!1,Me),n.uniform2f(Z.lens,tt,Ae),n.uniform1f(Z.flip,ve),n.uniform1f(Z.time,J),n.uniform1f(Z.phase,ne)}function Nt(Z,ve){Kt(Z,ve),n.bindVertexArray(null),n.drawArrays(n.TRIANGLES,0,3),mt++}let Jr=[...j,O,Y,X,ne,q,se,le].join(",");for(let[Z,ve]of re)ge.includes(Z)||(ve.dispose(),re.delete(Z));let Gt={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},gr=0;for(let Z of ge)Z.count&&(de??=s(Io,r.instanceFragment??So),re.has(Z)||re.set(Z,Fo(n,Z)),Gt.uploadedBytes+=re.get(Z).upload(K),Gt.possible+=2*Z.count,gr+=Z.mesh.indices.length/3*Z.count);let Zt=!gr&&!ce.length&&ee&&z===Jr;z=gr||ce.length?null:Jr;let Pr=nn(Me,tt,Ae),yr=Math.max(1,Math.min(se>>1,Math.ceil((.5-.5*Math.tan(Y)/Ae+.133)*(se>>1))+2)),nt=Pr.slice(),Ue=Ae*(2*yr/(se>>1)-1);if(nt[3]=[...Me.slice(6).map((Z,ve)=>Z*Ue-Me[ve+3]),1e-4],!Zt)for(let Z of[-1,1]){n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,Z<0?w.fb:b.fb),n.viewport(0,0,Z<0?q>>1:q,Z<0?se>>1:se),le&&Z<0&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,q>>1,yr)),n.clear(n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.bindVertexArray(T),Kt(p,Z),n.enable(n.CULL_FACE),n.frontFace(Z>0?n.CCW:n.CW);let ve=0;for(let _e of U)le&&!Tr(_e,j,Z<0?nt:Pr,Z)||(ft++,bt+=_e.count/3,ve&&L[ve-1]+S[ve-1]*4===_e.start?S[ve-1]+=_e.count:(L[ve]=_e.start,S[ve++]=_e.count));if(ve&&k)k.multiDrawElementsWEBGL(n.TRIANGLES,S,0,n.UNSIGNED_INT,L,0,ve),mt++;else for(let _e=0;_e<ve;_e++)n.drawElements(n.TRIANGLES,S[_e],n.UNSIGNED_INT,L[_e]),mt++;if(n.disable(n.CULL_FACE),gr){Kt(de,Z);for(let _e of ge)_e.count&&re.get(_e).draw(j,le&&K?Z<0?nt:Pr:null,Z,Gt)}n.depthFunc(n.LEQUAL),Nt(d,Z),n.depthFunc(n.LESS),n.disable(n.SCISSOR_TEST)}Zt&&(n.bindFramebuffer(n.FRAMEBUFFER,b.fb),n.enable(n.DEPTH_TEST)),n.depthMask(!1),n.bindTexture(n.TEXTURE_2D,w.t),Nt(m,1),n.depthMask(!0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.disable(n.DEPTH_TEST),n.bindTexture(n.TEXTURE_2D,b.t),n.useProgram(y.p),n.uniform2f(y.px,1/q,1/se);let Qr=Math.max(0,Math.min(se,Math.ceil(se*(.5-.5*Math.tan(Y)/Ae))+19));Zt||(H=!1);let en=Zt&&Qr<se*.78;en&&(C||(C=v(!1)),(B!==q||G!==se)&&(C.size(q,se),B=q,G=se),n.bindFramebuffer(n.FRAMEBUFFER,C.fb),n.bindTexture(n.TEXTURE_2D,b.t),H&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,q,Qr))),Nt(y,1),en&&(n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.blitFramebuffer(0,0,q,se,0,0,q,se,n.COLOR_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),H=!0);let xr=0;return Ne&&a&&(Kt(a,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,b.depth),n.uniform1i(a.surfaceDepth,2),n.uniform1f(a.viewportHeight,se),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),xr=3072+wt*1024,n.drawArrays(n.POINTS,0,xr),mt++,n.disable(n.BLEND),n.bindTexture(n.TEXTURE_2D,null),n.activeTexture(n.TEXTURE0)),{points:xr,active:wt,cached:Zt,dynamicTriangles:Gt.triangles,instanceStats:Gt,triangles:bt,batches:mt+Gt.calls,visible:ft,available:U.length*2,fullTriangles:A*2/3,multidraw:!!k}}return $.releaseInstances=()=>{for(let j of re.values())j.dispose();re.clear()},$.dispose=()=>{if(!o){o=!0,$.releaseInstances(),n.useProgram(null),n.bindVertexArray(null),n.deleteVertexArray(T);for(let j of i)n.deleteBuffer(j);for(let j of[b,w,C])j?.dispose();for(let j of[a,de,p,m,d,y])j&&n.deleteProgram(j.p);n.deleteTexture(g)}},$}var li={};Ro(li,{composite:()=>kc,header:()=>Ac,mesh:()=>Sc,particleFragment:()=>_o,particleVertex:()=>Uo,ray:()=>sn,rock:()=>Nc,screen:()=>Fc,sea:()=>_c,sky:()=>Ic,waterVertex:()=>Uc});var Uo=`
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
}`,_o=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var Ac=`#version 300 es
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
`,Fc=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,sn=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Ic=sn+`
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
}`,Sc=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Nc=`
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
}`,Uc=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,_c=sn+`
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
}`,kc=sn+`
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
}`;var an=class{tick=0;pending=0;dropped=0;constructor(t,{hz:r=60,capacity:n=3600,playback:i=null}={}){if(typeof t!="function"||!Number.isSafeInteger(r)||r<1||r>1e3||!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==n||i.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=r,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(n)}get done(){return this.tick===this.tape.length}advance(t,r=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let n=Math.min(t,.25);this.dropped+=t-n,this.pending+=n*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let o=typeof r=="function"?r(this.tick):r;if(!Number.isFinite(o))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,o))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function ko(e,t,r,n,i){let o=e-r,s=t+n*o,a=Math.exp(-n*i);return[r+(o+i*s)*a,(t-n*i*s)*a]}function Po(e,t,r,n){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid radius");let i=t[0]-e[0],o=t[1]-e[1],s=t[2]-e[2],a=e[0]-r[0],c=e[1]-r[1],f=e[2]-r[2],l=i*i+o*o+s*s,u=i*a+o*c+s*f,h=a*a+c*c+f*f-n*n;if(h<=0)return 0;let d=o*f-s*c,p=s*a-i*f,m=i*c-o*a,y=l*n*n-(d*d+p*p+m*m);if(u>=0||y<0)return null;let x=h/(-u+Math.sqrt(y));return x<=1?x:null}function Lo({yaw:e,pitch:t,fov:r},n,i,o){let s=Ut(e,t),a=Math.tan(r*.5),c=(2*i-1)*a*n,f=(1-2*o)*a,l=Math.hypot(c,f,1);return[0,1,2].map(u=>(s[u]*c+s[u+3]*f+s[u+6])/l)}function Pc({center:e,extent:t},r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e[a]-r[a];if(Math.abs(n[a])<1e-10){if(Math.abs(c)>t[a]+1e-5)return!1;continue}let f=(c-t[a]-1e-5)/n[a],l=(c+t[a]+1e-5)/n[a];if(o=Math.max(o,Math.min(f,l)),s=Math.min(s,Math.max(f,l)),s<o)return!1}return!0}function zo(e,t,r,n=450){let i=null,o=Math.hypot(r[0],r[1],r[2]);if(!(o>0)||!Number.isFinite(o))return null;let s=r[0]/o,a=r[1]/o,c=r[2]/o,f=[s,a,c];for(let l of e){if(!Pc(l,t,f,n))continue;let{vertices:u,indices:h}=l;for(let d=0;d<h.length;d+=3){let p=4*h[d],m=4*h[d+1],y=4*h[d+2],x=u[m]-u[p],g=u[m+1]-u[p+1],v=u[m+2]-u[p+2],w=u[y]-u[p],b=u[y+1]-u[p+1],E=u[y+2]-u[p+2],M=a*E-c*b,T=c*w-s*E,A=s*b-a*w,F=x*M+g*T+v*A,U=Math.abs(x*M)+Math.abs(g*T)+Math.abs(v*A);if(Math.abs(F)<=8*Number.EPSILON*U)continue;let I=t[0]-u[p],R=t[1]-u[p+1],_=t[2]-u[p+2],N=(M*I+T*R+A*_)/F;if(N<0||N>1)continue;let P=R*v-_*g,k=_*x-I*v,L=I*g-R*x,S=(s*P+a*k+c*L)/F;if(S<0||N+S>1)continue;let z=(w*P+b*k+E*L)/F;if(z<.08||z>=n)continue;let C=[g*E-v*b,v*w-x*E,x*b-g*w],B=Math.hypot(...C)*Math.sign(F);n=z,i={distance:z,normal:C.map(G=>G/B),material:u[p+3],point:f.map((G,H)=>t[H]+z*G)}}}return i}function Bo(e){if(!e.length)return null;let t=[...e].sort((n,i)=>n-i),r=e.reduce((n,i)=>n+i,0)/e.length;return{frames:e.length,fps:1e3/r,meanMs:r,p95Ms:t[Math.ceil(t.length*.95)-1]}}var cn=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},fn=class{remainder=0;advance(t,r){if(!Number.isFinite(t)||t<=0)return;let n=1/60,i=1e-12;for(this.remainder+=Math.min(.1,t);this.remainder>=n-i;)r(n),this.remainder-=n,Math.abs(this.remainder)<i&&(this.remainder=0)}};var Lc=`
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
}`;function ui(e){return e?.length===3&&[0,1,2].every(t=>Number.isFinite(e[t])&&Number.isFinite(Math.fround(e[t])))}function Do(e,...t){return{arrayStride:16*t.length,stepMode:e,attributes:t.map((r,n)=>({shaderLocation:r,format:"float32x4",offset:n*16}))}}async function Co(e){let t=globalThis.navigator?.gpu,r=await t?.requestAdapter();if(!r)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let n=e.getContext("webgpu");if(!n)throw Error("WebGPU requires an unused canvas.");let i=await r.requestDevice(),o=t.getPreferredCanvasFormat(),s="depth24plus",a;try{let g=i.createShaderModule({label:"AG+ mesh shader",code:Lc});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[Do("vertex",0),Do("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:o}]},depthStencil:{format:s,depthWriteEnabled:!0,depthCompare:"less"}}),n.configure({device:i,format:o,alphaMode:"opaque"})}catch(g){throw i.destroy(),g}let c=new Float32Array(48),f=i.createBuffer({size:c.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:f}}]}),u=new Map,h,d=!1,p=!1;i.lost.then(()=>{p=!0});function m(g,v,w){let b=i.createBuffer({size:g,usage:v|GPUBufferUsage.COPY_DST});return w&&i.queue.writeBuffer(b,0,w),b}function y(g){let{vertices:v,indices:w}=g.mesh,b=m(v.byteLength,GPUBufferUsage.VERTEX,v),E=m(w.byteLength,GPUBufferUsage.INDEX,w),M=m(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:b,ids:E,records:M,pages:null,destroy(){b.destroy(),E.destroy(),M.destroy()}}}function x({eye:g,yaw:v=0,pitch:w=0,fov:b=1,instances:E=[],lights:M=[],cull:T=!0}){if(d||p)throw Error(d?"Renderer disposed":"WebGPU device lost");let{width:A,height:F}=e;if(!A||!F||Math.max(A,F)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!ui(g)||!Number.isFinite(v)||!Number.isFinite(w)||!Number.isFinite(b)||!(b>0&&b<Math.PI))throw RangeError("Invalid camera");if(M.length>4)throw RangeError("At most four point lights");let U=Ut(v,w),I=Math.tan(b*.5),R=I*A/F;if(!Number.isFinite(Math.fround(1/R))||!Number.isFinite(Math.fround(1/I)))throw RangeError("Invalid field of view");let _=nn(U,R,I);c.set(g),c[3]=M.length;for(let S=0;S<3;S++)c.set(U.slice(S*3,S*3+3),4+S*4);c[7]=1/R,c[11]=1/I;for(let S=0;S<M.length;S++){let{position:z,radius:C,color:B}=M[S]??{};if(!ui(z)||!ui(B)||!Number.isFinite(C)||C<=0||!Number.isFinite(Math.fround(1/(C*C))))throw RangeError("Invalid point light");let G=16+S*8;c.set(z,G),c[G+3]=1/(C*C),c.set(B,G+4)}i.queue.writeBuffer(f,0,c),(h?.width!==A||h?.height!==F)&&(h?.destroy(),h=i.createTexture({size:[A,F],format:s,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let N=new Set(E);for(let[S,z]of u)N.has(S)||(z.destroy(),u.delete(S));let P=i.createCommandEncoder(),k=P.beginRenderPass({colorAttachments:[{view:n.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:h.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});k.setPipeline(a),k.setBindGroup(0,l);let L={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let S of E){let C=function(B,G){k.drawIndexed(S.mesh.indices.length,G,0,0,B),L.calls++,L.submitted+=G,L.triangles+=G*S.mesh.indices.length/3};if(!S.count||!S.mesh.indices.length)continue;L.possible+=S.count,u.has(S)||u.set(S,y(S));let z=u.get(S);if((!S.pages||S.pages!==z.pages)&&(i.queue.writeBuffer(z.records,0,S.data,0,S.count*12),z.pages=S.pages,L.uploadedBytes+=S.count*48),k.setVertexBuffer(0,z.points),k.setVertexBuffer(1,z.records),k.setIndexBuffer(z.ids,"uint32"),T&&S.pages){let B=0,G=0;for(let H of S.pages)Tr(H,g,_,1)?(G||(B=H.start),G+=H.count):G&&(C(B,G),G=0);G&&C(B,G)}else C(0,S.count)}return k.end(),i.queue.submit([P.finish()]),L}return x.lost=i.lost,x.dispose=()=>{if(!d){d=!0;for(let g of u.values())g.destroy();u.clear(),f.destroy(),h?.destroy(),n.unconfigure(),i.destroy()}},x}function hi({eye:e,yaw:t=0,pitch:r=0,fov:n=1,time:i=0,exposure:o=1,near:s=.08,far:a=450,cull:c=!0,count:f},l,u,h){let d=f??h;if(!Number.isInteger(d)||d<1||d>h||!(l>0&&u>0&&s>0&&a>s&&o>0&&n>0&&n<Math.PI)||e?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=Ut(t,r),m=Math.tan(n/2),y=Float32Array.of(...e,i,...p.slice(0,3),m*l/u,...p.slice(3,6),m,...p.slice(6),u,s,a,o,d,c?1:0,0,0,0);if(!y.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return y}var zc=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Bc=zc+`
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
}`,Dc=`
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
}`,Cc=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Oc(e,t,r,n){let i=await r.requestDevice(),o=!1,s=null,a,c=!1,f=null;i.lost.then(l=>{o||n?.(l.message)});try{let d=function(_,N){return i.createBuffer({size:_,usage:N})},v=function(_){return i.createShaderModule({code:_})},T=function(_,N){return i.createBindGroup({layout:_.getBindGroupLayout(0),entries:N.map((P,k)=>({binding:k,resource:P}))})},l=navigator.gpu.getPreferredCanvasFormat(),u=t.length/16,h=GPUBufferUsage;i.pushErrorScope("validation");let p=d(t.byteLength,h.STORAGE|h.COPY_DST),m=d(u*32,h.STORAGE),y=d(16,h.INDIRECT|h.STORAGE|h.COPY_DST|h.COPY_SRC),x=d(96,h.UNIFORM|h.COPY_DST),g=d(16,h.COPY_DST|h.MAP_READ);i.queue.writeBuffer(p,0,t),i.queue.writeBuffer(y,0,Uint32Array.of(4,0,0,0));let w={srcFactor:"one",dstFactor:"one",operation:"add"},[b,E,M]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:v(Bc),entryPoint:"simulate"}}),...[[Dc,"sprite","shade",{format:"rgba16float",blend:{color:w,alpha:w}}],[Cc,"screen","film",{format:l}]].map(([_,N,P,k])=>{let L=v(_);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:L,entryPoint:N},fragment:{module:L,entryPoint:P,targets:[k]},primitive:{topology:"triangle-strip"}})})]),A=T(b,[x,p,m,y].map(_=>({buffer:_}))),F=T(E,[{buffer:m}]),U=await i.popErrorScope();if(U)throw Error(U.message);let I=e.getContext("webgpu");if(!I)throw Error("Cannot initialize WebGPU canvas");return I.configure({device:i,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(_,N)=>{(!s||s.width!==e.width||s.height!==e.height)&&(s?.destroy(),s=i.createTexture({size:[e.width,e.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=T(M,[s.createView()])),i.queue.writeBuffer(x,0,_);let P=i.createCommandEncoder();P.clearBuffer(y,4,4);let k=P.beginComputePass();k.setPipeline(b),k.setBindGroup(0,A),k.dispatchWorkgroups(Math.ceil(_[19]/128)),k.end();function L(z,C,B,G){let H=P.beginRenderPass({colorAttachments:[{view:z,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});H.setPipeline(C),H.setBindGroup(0,B),G?H.drawIndirect(y,0):H.draw(3),H.end()}L(s.createView(),E,F,!0),L(I.getCurrentTexture().createView(),M,a,!1);let S=N&&!c;if(S&&P.copyBufferToBuffer(y,0,g,0,16),i.queue.submit([P.finish()]),S)return c=!0,g.mapAsync(GPUMapMode.READ).then(()=>(f=new Uint32Array(g.getMappedRange())[1],g.unmap(),f)).finally(()=>{c=!1})},visible:()=>f,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){o=!0,I.unconfigure(),s?.destroy(),i.destroy()}}}catch(l){throw o=!0,i.destroy(),l}}function Gc(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 unavailable");let n=!!r.getExtension("EXT_color_buffer_float"),i=[];function o(m,y){let x=r.createProgram();for(let[g,v]of[[r.VERTEX_SHADER,m],[r.FRAGMENT_SHADER,y]]){let w=r.createShader(g);if(r.shaderSource(w,`#version 300 es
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
 }`),c=r.createVertexArray(),f=r.createBuffer(),l=r.createFramebuffer(),u=r.createTexture(),h=r.getUniformLocation(s,"f[0]");r.bindVertexArray(c),r.bindBuffer(r.ARRAY_BUFFER,f),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);for(let m=0;m<4;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,4,r.FLOAT,!1,64,16*m),r.vertexAttribDivisor(m,0);r.bindVertexArray(null);let d,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>r.finish(),draw(m){if(r.bindFramebuffer(r.FRAMEBUFFER,l),(d!==e.width||p!==e.height)&&(d=e.width,p=e.height,r.bindTexture(r.TEXTURE_2D,u),r.texImage2D(r.TEXTURE_2D,0,n?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,n?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,u,0),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");r.bindTexture(r.TEXTURE_2D,null),r.viewport(0,0,d,p),r.clearColor(0,0,0,1),r.clear(r.COLOR_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),r.useProgram(s),r.bindVertexArray(c),r.uniform4fv(h,m),r.drawArrays(r.POINTS,0,m[19]),r.disable(r.BLEND),r.bindVertexArray(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindTexture(r.TEXTURE_2D,u),r.useProgram(a),r.drawArrays(r.TRIANGLES,0,3)},dispose(){for(let m of i)r.deleteProgram(m);r.deleteBuffer(f),r.deleteVertexArray(c),r.deleteFramebuffer(l),r.deleteTexture(u)}}}async function Oo(e,t,{backend:r="auto",onLost:n}={}){if(!(t instanceof Float32Array)||t.length<16||t.length%16||t.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(r))throw RangeError("Unknown backend");let i,o=null,s=!1;if(r!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await Oc(e,t,a,n)}catch(a){if(r==="webgpu")throw a;o=a.message}return i??=Gc(e,t),{backend:i.backend,fallbackReason:o,visible:i.visible,idle:i.idle,draw(a,c=!1){if(s)throw Error("Renderer disposed");let f=hi(a,e.width,e.height,t.length/16);return i.draw(f,c)},dispose(){s||(s=!0,i.dispose())}}}var at=e=>{throw new Error("GLB: "+e)};function Tt(e){return(!Number.isSafeInteger(e)||e<0)&&at("invalid integer"),e}function di(e,{mesh:t=0,primitive:r=0,material:n=5}={}){(!(e instanceof ArrayBuffer)||e.byteLength<28||e.byteLength>128*1024**2)&&at("invalid file size");let i=new DataView(e),o=y=>i.getUint32(y,!0);(o(0)!==1179937895||o(4)!==2||o(8)!==i.byteLength)&&at("expected glTF 2.0");let s=o(12),a=28+s;(o(16)!==1313821514||s%4||a>e.byteLength||s>8*1024**2)&&at("JSON chunk"),(o(a-4)!==5130562||a+o(a-8)!==e.byteLength)&&at("binary chunk");let c=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,s)));(c.asset?.version!=="2.0"||c.extensionsRequired?.length||c.buffers?.length!==1||c.buffers[0].uri!==void 0)&&at("expected embedded uncompressed data");let f=Tt(c.buffers[0].byteLength);f>o(a-8)&&at("truncated buffer");let l=c.meshes?.[Tt(t)]?.primitives?.[Tt(r)];(!l||(l.mode??4)!==4)&&at("expected a triangle primitive");function u(y,x,g){let v=c.accessors?.[Tt(y)];(!v||v.type!==x||v.normalized||v.sparse||!Tt(v.count)||v.count>g)&&at("unsupported accessor");let w=c.bufferViews?.[Tt(v.bufferView)];(!w||w.buffer!==0)&&at("invalid buffer view");let b=Tt(w.byteOffset??0),E=Tt(v.byteOffset??0),M=Tt(w.byteLength),T=x==="VEC3"?v.componentType===5126?12:0:{5121:1,5123:2,5125:4}[v.componentType]||0,A=Tt(w.byteStride??T);return(!T||A<T||A>252||b+M>f||E+A*(v.count-1)+T>M)&&at("accessor out of bounds"),{at:a+b+E,stride:A,width:T,count:v.count}}let h=u(l.attributes?.POSITION,"VEC3",1e6),d=l.indices===void 0?null:u(l.indices,"SCALAR",3e6),p=d?.count??h.count;p%3&&at("incomplete triangle");let m=new Er;for(let y=0;y<h.count;y++){let x=h.at+y*h.stride,g=i.getFloat32(x,!0),v=i.getFloat32(x+4,!0),w=i.getFloat32(x+8,!0);Number.isFinite(g+v+w)||at("non-finite position"),m.point(g,v,w,n)}for(let y=0;y<p;y++){let x=d?d.at+y*d.stride:0,g=d?d.width===1?i.getUint8(x):d.width===2?i.getUint16(x,!0):o(x):y;g>=h.count&&at("invalid index"),m.i.push(g)}return m.finish()}async function*Go(e,{signal:t,onProgress:r,limit:n=64*1024**2,fetcher:i=fetch,...o}={}){if(!Array.isArray(e)||!e.length||!Tt(n)||n>128*1024**2)throw RangeError("Invalid streaming settings");let s=0;for(let[a,c]of e.entries()){t?.throwIfAborted();let f=await i(c,{signal:t});if(!f.ok||!f.body)throw Error("Asset request failed ("+f.status+")");let l=f.body.getReader(),u=[],h=0,d=!1;try{for(;;){t?.throwIfAborted();let{done:y,value:x}=await l.read();if(y){d=!0;break}if(s+=x.byteLength,h+=x.byteLength,s>n)throw RangeError("Asset budget exceeded");u.push(x),r?.({level:a,loaded:s,size:h})}}finally{d||await l.cancel().catch(()=>{}),l.releaseLock()}t?.throwIfAborted();let p=new Uint8Array(h),m=0;for(let y of u)p.set(y,m),m+=y.length;yield{level:a,loaded:s,mesh:di(p.buffer,o)}}}var pi=(e,t)=>e&&e.length===t&&Array.from(e).every(Number.isFinite);function Lr(e){for(let t=0;t<e.length;t++)if(!Number.isFinite(e[t]))throw RangeError("Pose exceeds numeric range");return e}function jo(e){if(!pi(e,4))throw TypeError("Expected XYZW rotation");let t=Math.hypot(...e);if(!(t>0&&Number.isFinite(t)))throw RangeError("Invalid rotation");return Array.from(e,r=>r/t)}function Xo(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function qo(e,t,r,n=new Float32Array(e.length)){if(e.length!==t.length||e.length%7||n.length!==e.length||!Number.isFinite(r)||r<0||r>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<e.length;i+=7){for(let o=i;o<i+3;o++)n[o]=e[o]*(1-r)+t[o]*r;Xo(n,i+3,e,i+3,t,i+3,r)}return Lr(n)}function Vc(e,t,r){let n=t[r+3],i=t[r+4],o=t[r+5],s=t[r+6],a=2/(n*n+i*i+o*o+s*s);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");e[0]=1-(i*i+o*o)*a,e[1]=(n*i+s*o)*a,e[2]=(n*o-s*i)*a,e[4]=(n*i-s*o)*a,e[5]=1-(n*n+o*o)*a,e[6]=(i*o+s*n)*a,e[8]=(n*o+s*i)*a,e[9]=(i*o-s*n)*a,e[10]=1-(n*n+i*i)*a,e[12]=t[r],e[13]=t[r+1],e[14]=t[r+2],e[15]=1}function Vo(e,t,r,n,i,o){for(let s=0;s<16;s+=4){let a=i[o+s],c=i[o+s+1],f=i[o+s+2],l=i[o+s+3];for(let u=0;u<4;u++)e[t+s+u]=r[n+u]*a+r[n+u+4]*c+r[n+u+8]*f+r[n+u+12]*l}}function jc(e,t,r){for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+4*n+i]=t[r+4*i+n];for(let n=0;n<3;n++)e[r+12+n]=-(e[r+n]*t[r+12]+e[r+n+4]*t[r+13]+e[r+n+8]*t[r+14]);e[r+15]=1}var ln=class{constructor(t){if(!Array.isArray(t)||!t.length)throw TypeError("Empty skeleton");this.count=t.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),t.forEach(({parent:r=-1,translation:n=[0,0,0],rotation:i=[0,0,0,1]},o)=>{if(!Number.isInteger(r)||r<-1||r>=o)throw RangeError("Parents must precede children");if(!pi(n,3))throw TypeError("Invalid translation");this.parents[o]=r,this.bindPose.set(n,7*o),this.bindPose.set(jo(i),7*o+3)}),this.update(Lr(this.bindPose));for(let r=0;r<this.world.length;r+=16)jc(this.inverseBind,this.world,r);this.update(this.bindPose)}update(t){if(t.length!==this.count*7)throw RangeError("Pose size");let{parents:r,world:n,local:i,palette:o,inverseBind:s}=this;for(let a=0;a<r.length;a++){Vc(i,t,7*a);let c=16*a;r[a]===-1?n.set(i,c):Vo(n,c,n,r[a]*16,i,0),Vo(o,c,n,c,s,c)}return Lr(o)}},un=class{constructor(t,r,{loop:n=!0}={}){this.loop=n,this.bind=t.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=r.map(({joint:o,times:s,translations:a,rotations:c})=>{if(!Number.isInteger(o)||o<0||o>=t.count||i.has(o))throw RangeError("Invalid or duplicate joint");if(i.add(o),!s?.length||!a&&!c)throw TypeError("Empty track");let f=s.length,l=a?new Float32Array(f*3):null,u=c?new Float32Array(f*4):null;if(l&&a.length!==f||u&&c.length!==f)throw RangeError("Key count");for(let h=0;h<f;h++){if(!Number.isFinite(s[h])||s[h]<0||h&&s[h]<=s[h-1])throw RangeError("Key times must increase");if(l){if(!pi(a[h],3))throw TypeError("Invalid translation");l.set(a[h],h*3)}u&&u.set(jo(c[h]),h*4)}return l&&Lr(l),this.duration=Math.max(this.duration,s[f-1]),{offset:7*o,times:Float64Array.from(s),p:l,q:u}})}sample(t,r=new Float32Array(this.bind.length)){if(!Number.isFinite(t)||r.length!==this.bind.length)throw RangeError("Sample arguments");let n=this.duration,i=this.loop&&n?(t%n+n)%n:t;r.set(this.bind);for(let{offset:o,times:s,p:a,q:c}of this.tracks){let f=0,l=s.length-1;for(;l-f>1;){let h=f+l>>1;i<s[h]?l=h:f=h}let u=f===l?0:Math.max(0,Math.min(1,(i-s[f])/(s[l]-s[f])));if(a)for(let h=0;h<3;h++)r[o+h]=(1-u)*a[3*f+h]+u*a[3*l+h];c&&Xo(r,o+3,c,4*f,c,4*l,u)}return r}};function Wo(e,t,r,n,i=new Float32Array(e.length)){if(e.length%3||i.length!==e.length||t.length!==e.length/3*4||t.length!==r.length||n.length%16)throw RangeError("Invalid skin buffers");for(let o=0,s=0;o<e.length;o+=3,s+=4){let a=e[o],c=e[o+1],f=e[o+2],l=0,u=0,h=0,d=0;for(let p=s;p<s+4;p++){let m=r[p],y=t[p];if(!Number.isFinite(m)||m<0||!Number.isInteger(y)||y<0||y>=n.length/16)throw RangeError("Invalid joint or weight");let x=y*16;l+=m,u+=m*(a*n[x]+c*n[x+4]+f*n[x+8]+n[x+12]),h+=m*(a*n[x+1]+c*n[x+5]+f*n[x+9]+n[x+13]),d+=m*(a*n[x+2]+c*n[x+6]+f*n[x+10]+n[x+14])}if(!(l>0))throw RangeError("Missing influences");i[o]=u/l,i[o+1]=h/l,i[o+2]=d/l}return Lr(i)}var Xc=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,Ho=`#version 300 es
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
`,qc=`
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
`,Wc=`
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
}`,Hc=Ho+`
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
}`;function Yc({eye:e,target:t,sun:r,fov:n=1,depth:i=4,radius:o=.035,exposure:s=1,sunColor:a=[2.8,2.2,1.65]}){if(![e,t,r,a].every(f=>f?.length===3&&[...f].every(Number.isFinite))||!(n>0&&n<3.14)||!Number.isInteger(i)||i<1||i>6||!(s>0&&Number.isFinite(s))||!(o>=0&&o<=1))throw RangeError("Invalid path tracing parameters");let c=Math.hypot(...r);if(c<1e-8||Math.hypot(t[0]-e[0],t[2]-e[2])<1e-8)throw RangeError("Degenerate direction");return{eye:e,target:t,sun:Array.from(r,f=>f/c),sunColor:a,fov:n,depth:i,radius:o,exposure:s}}function Yo(e,t){let r=e.getContext("webgl2",{alpha:!1,antialias:!1});if(!r)throw Error("WebGL 2 required");let n=!r.getExtension("EXT_color_buffer_float"),i=[];function o(b){let E=r.createProgram();i.push(()=>r.deleteProgram(E));for(let[T,A]of[[r.VERTEX_SHADER,Xc],[r.FRAGMENT_SHADER,b]]){let F=r.createShader(T);if(r.shaderSource(F,A),r.compileShader(F),!r.getShaderParameter(F,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(F));r.attachShader(E,F),r.deleteShader(F)}if(r.linkProgram(E),!r.getProgramParameter(E,r.LINK_STATUS))throw Error(r.getProgramInfoLog(E));let M={};for(let T of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])M[T]=r.getUniformLocation(E,T);return{p:E,...M}}let s=o(Ho+qc+t+Wc),a=o(Hc);function c(){let b=r.createTexture();return i.push(()=>r.deleteTexture(b)),b}let f=c();r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_3D,f);let l=831,u=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));r.texImage3D(r.TEXTURE_3D,0,r.R8,64,64,64,0,r.RED,r.UNSIGNED_BYTE,u),r.texParameteri(r.TEXTURE_3D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.activeTexture(r.TEXTURE0);let h=Array.from({length:2},()=>{let b=r.createFramebuffer();return i.push(()=>r.deleteFramebuffer(b)),{fb:b,image:c(),guide:c()}}),d=0,p=0,m=0,y="",x=!1;function g(){if(d=e.width,p=e.height,!d||!p)throw RangeError("Empty render target");for(let{fb:b,image:E,guide:M}of h){r.bindFramebuffer(r.FRAMEBUFFER,b);for(let[T,A]of[E,M].entries()){let F=!n&&T===0;r.bindTexture(r.TEXTURE_2D,A),r.texImage2D(r.TEXTURE_2D,0,F?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,F?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+T,r.TEXTURE_2D,A,0)}if(r.drawBuffers([r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}r.viewport(0,0,d,p),m=0}function v(b,E,M){r.bindFramebuffer(r.FRAMEBUFFER,E),r.useProgram(b.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,M),r.uniform1i(b.accum,0),r.uniform1i(b.encoded,n),r.uniform1f(b.samples,m),r.uniform2f(b.size,d,p)}function w(b,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let M=Yc(b);(d!==e.width||p!==e.height)&&g();let{eye:T,target:A,sun:F,sunColor:U,depth:I,radius:R,fov:_,exposure:N}=M,P=[...T,...A,...F,...U,I,R,_].join(",");y!==P&&(y=P,m=0);let k=Math.min(512,m+Math.max(E,m?0:1));for(;m<k;)v(s,h[(m+1)%2].fb,h[m%2].image),r.uniform3fv(s.eye,T),r.uniform3fv(s.target,A),r.uniform3fv(s.sun,F),r.uniform3fv(s.sunColor,U),r.uniform1f(s.tanFov,Math.tan(_*.5)),r.uniform1f(s.radius,R),r.uniform1i(s.depth,I),r.uniform1ui(s.frame,m),r.uniform1i(s.noiseVolume,2),r.drawArrays(r.TRIANGLES,0,3),m++;let L=h[m%2];return v(a,null,L.image),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,L.guide),r.uniform1i(a.normals,1),r.uniform1f(a.exposure,N),r.drawArrays(r.TRIANGLES,0,3),r.activeTexture(r.TEXTURE0),{samples:m,format:n?"RGBA8":"RGBA16F"}}return w.dispose=()=>{if(!x)for(let b of i)b();x=!0},w}function hn({eye:e,size:t,altitude:r=0,maxLevel:n=8,budget:i=121,detail:o=1.2,origin:s=[-t/2,-t/2]}){if(!e||e.length!==2||s.length!==2||![...e,...s,t,o,r].every(Number.isFinite)||t<=0||o<=0||!Number.isInteger(n)||n<0||n>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(h,d,p){let m=t/2**h,y=s[0]+d*m,x=s[1]+p*m,g=Math.hypot(r,Math.max(0,Math.abs(e[0]-y-m/2)-m/2),Math.max(0,Math.abs(e[1]-x-m/2)-m/2)),v=m/(.05*t/2**n+g+m*.01);return{key:h+"/"+d+"/"+p,level:h,x:d,z:p,left:y,top:x,span:m,error:v,children:null}}let c=a(0,0,0),f=[c],l=[];function u(h){if(h.level>=n||h.error*o<=1)return;let d=l.length;for(;d>0;){let p=d-1>>1;if(l[p].error>=h.error)break;l[d]=l[p],d=p}l[d]=h}for(u(c);l.length&&f.length+4<=i;){let h=l[0],d=l.pop();if(l.length){let p=0;for(;p*2+1<l.length;){let m=p*2+1;if(m+1<l.length&&l[m+1].error>l[m].error&&m++,l[m].error<=d.error)break;l[p]=l[m],p=m}l[p]=d}h.children=[];for(let p=0;p<2;p++)for(let m=0;m<2;m++){let y=a(h.level+1,h.x*2+m,h.z*2+p);f.push(y),h.children.push(y),u(y)}}return{root:c,pages:f}}var Mr=class{constructor({load:t,release:r=()=>{},capacity:n=144,concurrency:i=3,onError:o=()=>{}}){if(typeof t!="function"||![n,i].every(s=>Number.isSafeInteger(s)&&s>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:t,release:r,capacity:n,concurrency:i,onError:o}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:t,root:r}){if(this.disposed)throw Error("Disposed tile stream");if(t.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=r,this.wanted=new Map(t.map(n=>[n.key,n]));for(let n of this.failed)this.wanted.has(n)||this.failed.delete(n);for(let n of this.wanted.keys())if(this.cache.has(n)){let i=this.cache.get(n);this.cache.delete(n),this.cache.set(n,i)}this.queue=t.filter(n=>!this.cache.has(n.key)&&!this.jobs.has(n.key)&&!this.failed.has(n.key)).sort((n,i)=>i.level-n.level||n.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let t=this.queue.pop(),r=t.key,n=new AbortController;this.jobs.set(r,n),Promise.resolve().then(()=>this.load(t,n.signal)).then(i=>{if(!this.wanted.has(r)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[o,s]of this.cache)if(!this.wanted.has(o)){this.cache.delete(o),this.release(s),this.evicted++;break}}this.cache.set(r,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(r)&&(this.failed.add(r),this.onError(i,t))}).finally(()=>{this.jobs.delete(r),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let t=[],r=n=>{n.children&&n.children.every(i=>this.cache.has(i.key))?n.children.forEach(r):this.cache.has(n.key)&&t.push({page:n,data:this.cache.get(n.key)})};return!this.disposed&&this.root&&r(this.root),t}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let t of this.jobs.values())t.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let t of this.cache.values())this.release(t);this.cache.clear(),this.root=null}}};function $c(e){let t=new Float32Array(e.length*8);return e.forEach(({x:r,y:n,w:i,h:o,color:s=[1,1,1,1]},a)=>{if(!(i>0&&o>0)||s.length!==4||![r,n,i,o,...s].every(Number.isFinite))throw RangeError("Invalid sprite");t.set([r,n,i,o,...s],8*a)}),t}function Kc(e,t,r,n,i,o){let s=0;for(let a=0;a<e.length;a+=8){if(Math.abs(e[a]-r)>i+e[a+2]*.5||Math.abs(e[a+1]-n)>o+e[a+3]*.5)continue;let c=a/2;t[s++]=c,t[s++]=c+1,t[s++]=c+2,t[s++]=c+2,t[s++]=c+1,t[s++]=c+3}return s/6}function $o(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 required");let n=$c(t),i=r.createProgram();function o(m,y){let x=r.createShader(m);if(r.shaderSource(x,`#version 300 es
`+y),r.compileShader(x),!r.getShaderParameter(x,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(x));r.attachShader(i,x),r.deleteShader(x)}if(o(r.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),o(r.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))throw Error(r.getProgramInfoLog(i));let s=r.getUniformLocation(i,"view"),a=r.createVertexArray();r.bindVertexArray(a);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c);let f=new Float32Array(t.length*4*6),l=t.length<16384?Uint16Array:Uint32Array,u=new l(t.length*6);for(let m=0;m<t.length;m++)for(let y=0;y<4;y++){let x=m*24+y*6;f[x]=n[m*8]+((y&1)-.5)*n[m*8+2],f[x+1]=n[m*8+1]+((y>>1)-.5)*n[m*8+3],f.set(n.subarray(m*8+4,m*8+8),x+2)}r.bufferData(r.ARRAY_BUFFER,f,r.STATIC_DRAW);for(let m=0;m<2;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,m?4:2,r.FLOAT,!1,24,m*8);let h=r.createBuffer();r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,h),r.bufferData(r.ELEMENT_ARRAY_BUFFER,u.byteLength,r.DYNAMIC_DRAW);let d=t.some(m=>m.color&&m.color[3]<1),p=!1;return{draw(m,y,x,g,v=!0){d?(r.enable(r.BLEND),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA)):r.disable(r.BLEND),r.clearColor(0,0,0,1),r.viewport(0,0,e.width,e.height),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(i),r.bindVertexArray(a),r.uniform4f(s,m,y,1/x,1/g);let w=t.length;return(v||!p)&&(w=Kc(n,u,m,y,v?x:1/0,v?g:1/0),w&&r.bufferSubData(r.ELEMENT_ARRAY_BUFFER,0,u,0,w*6),p=w===t.length),w&&r.drawElements(r.TRIANGLES,w*6,l===Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT,0),w},destroy(){r.deleteBuffer(h),r.deleteBuffer(c),r.deleteVertexArray(a),r.deleteProgram(i)}}}var dn=`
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
}`;function Ko(e=1152){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive triangle capacity");let t=new Float32Array(33*e),r=0;function n(s,a,c){if(!a||a.length<9)throw RangeError("Missing vertex data");let f=t;for(let u=0;u<9;u++)f[s+u]=a[u];f[s+9]=a[9]??0,f[s+10]=c;let l=f[s]+f[s+1]+f[s+2]+f[s+3]+f[s+4]+f[s+5]+f[s+6]+f[s+7]+f[s+8]+f[s+9];if(!Number.isFinite(l))throw RangeError("Invalid vertex")}function i(s,a,c,f){if(r+33>t.length){let l=new Float32Array(t.length*2);l.set(t),t=l}if(!Number.isSafeInteger(f)||f<0||f>65535)throw RangeError("Invalid surface ID");n(r,s,f),n(r+11,a,f),n(r+22,c,f),r+=33}function o({vertices:s,indices:a},c,f=[.5,.5,.5]){if(s.length%4||a.length%3||f.length!==3)throw RangeError("Invalid mesh layout");let l=r;try{for(let u=0;u<a.length;u+=3){let h=4*a[u],d=4*a[u+1],p=4*a[u+2],m=s[d]-s[h],y=s[d+1]-s[h+1],x=s[d+2]-s[h+2],g=s[p]-s[h],v=s[p+1]-s[h+1],w=s[p+2]-s[h+2],b=y*w-x*v,E=x*g-m*w,M=m*v-y*g,T=Math.hypot(b,E,M);if(T===0)continue;let A=F=>[s[F],s[F+1],s[F+2],b/T,E/T,M/T,...f];i(A(h),A(d),A(p),c)}}catch(u){throw r=l,u}}return{tri:i,mesh:o,finish:()=>t.subarray(0,r)}}function Zo(e,t=40){if(e.length%33||!Number.isFinite(t)||t<=0)throw RangeError("Invalid page boundaries");let r=new Map;for(let s=0;s<e.length;s+=33){let a=e[s+2],c=e[s+13],f=e[s+24],l=Math.min(a,c,f),u=Math.max(a,c,f),h=Math.floor(l/t);if(!Number.isFinite(l+u))throw RangeError("Invalid depth");r.has(h)||r.set(h,{lo:l,hi:u,indices:[]});let d=r.get(h);d.hi=Math.max(d.hi,u),d.lo=Math.min(d.lo,l),d.indices.push(s)}let n=new Float32Array(e.length),i=[],o=0;for(let{lo:s,hi:a,indices:c}of[...r.values()].sort((f,l)=>l.hi-f.hi)){i.push({lo:s,hi:a,first:o/11,count:c.length*3});for(let f of c)n.set(e.subarray(f,f+33),o),o+=33}return{data:n,pages:i}}function Zc(e){let t=new Float32Array(65536),r=318753;for(let s=0;s<t.length;s++)r=Math.imul(r,1664525)+1013904223>>>0,t[s]=r/4294967296;let n=(s,a,c)=>{let f=s*c,l=a*c,u=Math.floor(f),h=Math.floor(l),d=f-u,p=l-h,m=c-1,y=u&m,x=u+1&m,g=(h&m)<<8,v=(h+1&m)<<8,w=d*d*(3-2*d),b=p*p*(3-2*p);return(1-b)*(t[y+g]+w*(t[x+g]-t[y+g]))+b*(t[y+v]+w*(t[x+v]-t[y+v]))},i=new Uint8ClampedArray(e*e*4),o=new Float32Array(e*e);for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=c/e,l=s/e,u=n(f,l,8),h=n(f+.322,l+.139,16),d=n(f,l,128),p=f+.048*u+.012*h+.0019*d,m=l+.047*h+.009*u,y=n(p,m,8),x=n(p,m,32),g=n(p,m,64),v=n(f,l,256),w=Math.max(0,1-17*Math.abs(y+.21*x+.04*g-.61)),b=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*y+.24*x+.12*g+.07*v,M=w*.42+b*.12;o[a]=E-M*.49+.065*d+.031*v,i[4*a+2]=255*(.58+1.04*(E-.5)-M+.2*(d-.5)),i[4*a+3]=255*(.45*u+.25*h+.16*d+.14*v)}for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=e-1;i[a*4]=128+676*(o[s*e+(c+1&f)]-o[s*e+(c-1&f)]),i[a*4+1]=128+676*(o[(s+1&f)*e+c]-o[(s-1&f)*e+c])}return new Uint8Array(i.buffer)}function Jo(e){let t=e.getParameter(e.TEXTURE_BINDING_2D),r=e.createTexture();if(!r)throw Error("Cannot allocate biome texture");try{return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,512,512,0,e.RGBA,e.UNSIGNED_BYTE,Zc(512)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.generateMipmap(e.TEXTURE_2D),r}catch(n){throw e.deleteTexture(r),n}finally{e.bindTexture(e.TEXTURE_2D,t)}}var Qo=`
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
`;var mi={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},pn=class{constructor(t="balanced"){this.select(t)}select(t){if(!Object.hasOwn(mi,t))throw RangeError("Unknown graphics mode");this.mode=t,this.pixels=mi[t].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(t,r=1/0){if(!Number.isFinite(t)||t<=0)return!1;let n=mi[this.mode];if(this.frames++,this.seconds+=t,this.peak=Math.max(this.peak,t),t*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<n.hz&&(this.target=Math.min(n.hz,Math.round(i))),this.target>60&&i<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,i),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let o=Math.min(n.max,Math.max(1,r)),s=Math.min(n.min,o);return this.pixels=Math.min(this.pixels,o),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(s,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(o,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function gn(e,t=0){return e[t]*(e[t+5]*e[t+10]-e[t+9]*e[t+6])-e[t+4]*(e[t+1]*e[t+10]-e[t+9]*e[t+2])+e[t+8]*(e[t+1]*e[t+6]-e[t+5]*e[t+2])}function yi(e){if(!(e instanceof Float32Array)||!e.length||e.length%16||!e.every(Number.isFinite))throw TypeError("Skin inverseBindMatrices requires finite float32 MAT4s");for(let t=0;t<e.length;t+=16)if(e[t+3]||e[t+7]||e[t+11]||e[t+15]!==1||!gn(e,t))throw TypeError("Skin inverse bind matrix must be affine and invertible")}function Jc(e,t){let r=gn(e);for(let n=0;n<3;n++){let i=(n+1)%3*4,o=(n+2)%3*4;t[n]=(e[i+1]*e[o+2]-e[i+2]*e[o+1])/r,t[n+4]=(e[i+2]*e[o]-e[i]*e[o+2])/r,t[n+8]=(e[i]*e[o+1]-e[i+1]*e[o])/r,t[n+12]=-(t[n]*e[12]+t[n+4]*e[13]+t[n+8]*e[14])}}function gi(e,t,r,n,i){for(let o=0;o<16;o+=4){let s=t[r+o],a=t[r+o+1],c=t[r+o+2];for(let f=0;f<3;f++)n[i+o+f]=e[f]*s+e[f+4]*a+e[f+8]*c+(o===12?e[f+12]:0)}}function Qc(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=(e[5]*e[10]-e[6]*e[9])*i+(e[9]*e[2]-e[10]*e[1])*o+(e[1]*e[6]-e[2]*e[5])*s,c=(e[6]*e[8]-e[4]*e[10])*i+(e[10]*e[0]-e[8]*e[2])*o+(e[2]*e[4]-e[0]*e[6])*s,f=(e[4]*e[9]-e[5]*e[8])*i+(e[8]*e[1]-e[9]*e[0])*o+(e[0]*e[5]-e[1]*e[4])*s,l=Math.hypot(a,c,f);if(l===0?(a=i,c=o,f=s,l=Math.hypot(i,o,s)||1):gn(e)<0&&(l=-l),!Number.isFinite(l))throw RangeError("Skin normal overflow");r[n]=a/l,r[n+1]=c/l,r[n+2]=f/l}function ef(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=e[0]*i+e[4]*o+e[8]*s,c=e[1]*i+e[5]*o+e[9]*s,f=e[2]*i+e[6]*o+e[10]*s,l=Math.hypot(a,c,f);if(!Number.isFinite(l))throw RangeError("Skin tangent overflow");r[n]=l?a/l:i,r[n+1]=l?c/l:o,r[n+2]=l?f/l:s,r[n+3]=gn(e)<0?-t[n+3]:t[n+3]}function tf(e,t,r,n){let i=new Float64Array(6*n);for(let o=0;o<i.length;o+=6)i.fill(1/0,o,o+3),i.fill(-1/0,o+3,o+6);for(let o=0;o<r.length;o++){if(!r[o])continue;let s=(o>>>2)*3,a=t[o]*6;for(let c=0;c<3;c++)i[a+c]=Math.min(i[a+c],e[s+c]),i[a+3+c]=Math.max(i[a+3+c],e[s+c])}return i}function rf({boxes:e,palette:t,gpuBounds:r,used:n}){for(let i=0;i<3;i++){let o=1/0,s=-1/0;for(let a=0;a<n.length;a++){if(!n[a])continue;let c=a*16+i,f=t[c+12],l=f,u=Math.abs(f);for(let d=0;d<3;d++){let p=t[c+d*4],m=a*6+d,y=p*e[m],x=p*e[m+3];f+=Math.min(y,x),l+=Math.max(y,x),u+=Math.max(Math.abs(y),Math.abs(x))}let h=Math.max(1,u)*2**-18;if(!Number.isFinite(Math.fround(u+h)))return!1;o=Math.min(o,f-h),s=Math.max(s,l+h)}r[i]=(o+s)*.5,r[3+i]=Math.max(r[i]-o,s-r[i])}return!0}var mn=class{gpuRevision=0;cpuRevision=0;gpuReady=!1;gpuBounds=new Float32Array(6);inverse=new Float64Array(16);temp=new Float64Array(16);constructor(t,{joints:r,jointIndices:n,weights:i,inverseBindMatrices:o},s){this.source=t,this.vertices=t.positions.length/3;let a=this.vertices*4;if(!(n instanceof Uint8Array||n instanceof Uint16Array)||n.length!==a)throw TypeError("Skin jointIndices requires four unsigned bytes or shorts per vertex");if(!(i instanceof Float32Array)||i.length!==a)throw TypeError("Skin weights requires four float32 components per vertex");this.joints=[];for(let f=0;f<r.length;f++)this.joints.push(s(r[f]));if(new Set(this.joints).size!==r.length)throw TypeError("Duplicate skin joint");let c=r.length*16;if(o!==void 0){if(o?.length!==c)throw TypeError("Expected one inverse bind matrix per joint");yi(o),this.binds=new Float32Array(o)}this.indices=n instanceof Uint8Array?new Uint8Array(n):new Uint16Array(n),this.weights=new Float64Array(a),this.used=new Uint8Array(r.length);for(let f=0;f<a;f+=4){let l=0;for(let u=f;u<f+4;u++){let h=this.indices[u],d=i[u];if(h>=r.length)throw RangeError("Skin joint index out of range");if(!(d>=0&&d<=1))throw TypeError("Skin weights must be in [0,1]");d&&(this.used[h]=1),l+=d}if(!l)throw TypeError("Skin weights must have a positive sum per vertex");for(let u=f;u<f+4;u++)this.weights[u]=i[u]/l}this.palette=new Float64Array(c),this.next=new Float64Array(c),this.gpuPalette=new Float32Array(c),r.length<=4096&&(this.boxes=tf(t.positions,this.indices,this.weights,r.length));for(let f=15;f<c;f+=16)this.next[f]=this.palette[f]=1;this.mesh={positions:new Float32Array(t.positions.length),indices:t.indices,revision:0},t.uvs&&(this.mesh.uvs=t.uvs),t.normals&&(this.mesh.normals=new Float32Array(t.normals.length)),t.tangents&&(this.mesh.tangents=new Float32Array(t.tangents.length))}update(t){let{inverse:r,temp:n,binds:i,next:o,palette:s,joints:a}=this;Jc(t,r);let c=!this.gpuRevision;for(let f=0;f<a.length;f++){if(!this.used[f])continue;let l=f*16;if(i?(gi(r,a[f].matrix,0,n,0),gi(n,i,l,o,l)):gi(r,a[f].matrix,0,o,l),!c){for(let u=l;u<l+16;u++)if(o[u]!==s[u]){c=!0;break}}}c&&(this.palette=o,this.next=s,this.gpuRevision++,this.gpuPalette.set(o),this.gpuReady=!!this.boxes&&this.gpuPalette.every(Number.isFinite)&&rf(this))}deform(){let{mesh:t,source:r,temp:n,palette:i,weights:o,indices:s}=this;this.positions??=new Float32Array(r.positions.length),r.normals&&(this.normals??=new Float32Array(r.normals.length)),r.tangents&&(this.tangents??=new Float32Array(r.tangents.length));let{positions:a,normals:c,tangents:f}=this,l=r.positions,u=!t.revision;for(let h=0,d=0;h<l.length;h+=3,d+=4){n.fill(0);for(let p=d;p<d+4;p++){let m=o[p];if(!m)continue;let y=s[p]*16;for(let x=0;x<16;x++)n[x]+=m*i[y+x]}if(c&&Qc(n,r.normals,c,h),f&&(ef(n,r.tangents,f,d),!u))for(let p=d;p<d+4;p++)f[p]!==t.tangents[p]&&(u=!0);for(let p=0;p<3;p++){let m=Math.fround(n[p]*l[h]+n[p+4]*l[h+1]+n[p+8]*l[h+2]+n[p+12]);if(!Number.isFinite(m))throw RangeError("Skin position outside float32 range");a[h+p]=m,(m!==t.positions[h+p]||c&&c[h+p]!==t.normals[h+p])&&(u=!0)}}this.cpuRevision=this.gpuRevision,u&&(t.positions.set(a),c&&t.normals.set(c),f&&t.tangents.set(f),t.revision++)}};var Vt=Symbol("gpuPose"),xi=Object.freeze({color:Object.freeze([.8,.8,.8])}),nf=["parent","position","rotation","scale","visible","mesh","material"],zt=1,Rr=2,zr=4;function Le(e,t){if(!e)throw new TypeError(t)}function Qt(e,t){Le(e!==null&&typeof e=="object"&&!Array.isArray(e)&&!ArrayBuffer.isView(e),t+" must be an object")}function dt(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function of(e){return e==="position"||e==="rotation"||e==="scale"}function vi(e,t){return(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t}function sf(e,t,r){Le((Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t,r+" must have "+t+" components");let n=Array.from(e);return Le(n.every(dt),r+" must contain finite float32 values"),n}function af(e){Qt(e,"mesh");let{positions:t,indices:r,normals:n,tangents:i,uvs:o}=e;Le(t instanceof Float32Array&&t.length>=9&&t.length%3===0,"mesh.positions must contain float32 xyz vertices");let s=t.length/3;Le((r instanceof Uint16Array||r instanceof Uint32Array)&&r.length>0&&r.length%3===0,"mesh.indices must contain unsigned triangle indices");for(let a of r)Le(a<s,"mesh.indices out of range");for(let[a,c,f]of[["positions",t,3],["normals",n,3],["uvs",o,2],["tangents",i,4]])c!==void 0&&Le(c instanceof Float32Array&&c.length===f*s&&c.every(Number.isFinite),"mesh."+a+" has invalid size, type or values");if(i)for(let a=0;a<i.length;a+=4)Le(Math.abs(Math.hypot(i[a],i[a+1],i[a+2])-1)<=.001&&Math.abs(i[a+3])===1,"mesh.tangents requires unit XYZ and handedness +1 or -1")}function cf(e){Qt(e,"material");for(let t of["metallic","roughness","occlusionStrength","opacity","alphaCutoff"]){let r=e[t];Le(r===void 0||Number.isFinite(r)&&r>=0&&r<=1,t+" must be between 0 and 1")}for(let t of["color","emissive"]){if(e[t]===void 0)continue;let r=sf(e[t],3,t);Le(r.every(n=>n>=0&&(t==="emissive"||n<=1)),t+" outside supported range")}e.alphaMode!==void 0&&Le(["OPAQUE","MASK","BLEND"].includes(e.alphaMode),"Invalid alphaMode"),e.doubleSided!==void 0&&Le(typeof e.doubleSided=="boolean","doubleSided must be boolean"),e.normalScale!==void 0&&Le(dt(e.normalScale),"normalScale must be finite float32");for(let t of["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"]){let r=e[t];if(r===void 0)continue;Qt(r,t);let n=r.naturalWidth??r.videoWidth??r.width,i=r.naturalHeight??r.videoHeight??r.height;Le(Number.isSafeInteger(n)&&Number.isSafeInteger(i)&&n>0&&i>0,t+" needs decoded image dimensions")}}function es(e,t,r,n,i=!1){let o,s,a,c,f,l,u,h,d,p;if(t!==void 0&&(!vi(t,3)||!dt(o=t[0])||!dt(s=t[1])||!dt(a=t[2])))throw TypeError("Invalid position");if(r!==void 0){if(!vi(r,4)||!dt(c=r[0])||!dt(f=r[1])||!dt(l=r[2])||!dt(u=r[3]))throw TypeError("Invalid rotation");let m=i?Math.hypot(c,f,l,u):Math.sqrt(c*c+f*f+l*l+u*u);if(Math.abs(m-1)>.001)throw TypeError("rotation requires a unit XYZW quaternion");c/=m,f/=m,l/=m,u/=m}if(n!==void 0&&(!vi(n,3)||!dt(h=n[0])||!dt(d=n[1])||!dt(p=n[2])||!Math.fround(h)||!Math.fround(d)||!Math.fround(p)))throw TypeError("Invalid scale");t!==void 0&&(e[0]=o,e[1]=s,e[2]=a),r!==void 0&&(e[3]=c,e[4]=f,e[5]=l,e[6]=u),n!==void 0&&(e[7]=h,e[8]=d,e[9]=p)}function ts(e,t){let r=e.local,n=r[3],i=r[4],o=r[5],s=r[6],a=r[7],c=r[8],f=r[9],l=e.exposed||!e.matrix?new Float32Array(16):e.matrix,u=(1-2*(i*i+o*o))*a,h=2*(n*i+o*s)*a,d=2*(n*o-i*s)*a,p=2*(n*i-o*s)*c,m=(1-2*(n*n+o*o))*c,y=2*(i*o+n*s)*c,x=2*(n*o+i*s)*f,g=2*(i*o-n*s)*f,v=(1-2*(n*n+i*i))*f;if(t)for(let b=0;b<3;b++){let E=t[b],M=t[b+4],T=t[b+8];l[b]=E*u+M*h+T*d,l[b+4]=E*p+M*m+T*y,l[b+8]=E*x+M*g+T*v,l[b+12]=E*r[0]+M*r[1]+T*r[2]+t[b+12]}else l[0]=u,l[1]=h,l[2]=d,l[4]=p,l[5]=m,l[6]=y,l[8]=x,l[9]=g,l[10]=v,l[12]=r[0],l[13]=r[1],l[14]=r[2];l[15]=1;let w=l[0]*(l[5]*l[10]-l[6]*l[9])-l[4]*(l[1]*l[10]-l[2]*l[9])+l[8]*(l[1]*l[6]-l[2]*l[5]);if(!w||!Number.isFinite(w)||!Number.isFinite(l[12])||!Number.isFinite(l[13])||!Number.isFinite(l[14]))throw RangeError("Invalid float32 world transform for "+e.id);return l}var rt=class{#e=new Map;#t=new Set;#r=new Set;#n=new Set;#o=0;#s=0;#a=[];#m=!1;#u=new WeakSet;#f=new WeakSet;#c=[];#h=0;#d=0;#l=0;get size(){return this.#e.size}get revision(){return this.#h}get stats(){return{visited:this.#d,recomputed:this.#l,renderable:this.#c.length}}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown scene node: "+String(t));return r}#p(t,r){let n,i,o;Qt(t,"node");let s={};for(let a of Object.keys(t)){Le(nf.includes(a),"Unknown node field: "+a);let c=t[a];switch(a){case"parent":s.parent=c===null?null:this.#i(c);break;case"position":Le(c!==void 0,"Invalid position"),n=c;break;case"rotation":Le(c!==void 0,"Invalid rotation"),i=c;break;case"scale":Le(c!==void 0,"Invalid scale"),o=c;break;case"visible":Le(typeof c=="boolean","visible must be boolean"),s.visible=c;break;case"mesh":c!==null&&!this.#u.has(c)&&(af(c),this.#u.add(c)),s.mesh=c;break;case"material":c!==null&&!this.#f.has(c)&&(cf(c),this.#f.add(c)),s.material=c===null?xi:c;break}}return(!r||n!==void 0||i!==void 0||o!==void 0)&&(s.local=r?r.slice():[0,0,0,0,0,0,1,1,1,1],es(s.local,n,i,o,!0)),s}add(t){Qt(t,"node");let{id:r,...n}=t;Le(typeof r=="string"&&r.trim().length>0,"Node id must be a nonempty string"),Le(!this.#e.has(r),"Duplicate node id: "+r);let i={parent:null,local:null,matrix:null,flags:zt|Rr|zr,slot:-1,removed:!1,children:null,mesh:null,exposed:!1,dependents:null,shown:!1,index:-1,skin:null,id:r,visible:!0,material:xi};return Object.assign(i,this.#p(n)),this.#e.set(r,i),i.parent&&(i.parent.children??=new Set).add(i),this.#g(i),this.#h++,this}#g(t){t.flags&(zr|Rr)&&(this.#m=!0),t.slot===-1&&(t.slot=this.#a.length,this.#a.push(t))}bindTransform(t){let r=this.#i(t);return(n,i,o)=>{if(r.removed)throw RangeError("Removed scene node: "+t);this.#y(r,n,i,o)}}#y(t,r,n,i){es(t.local,r,n,i),!t.children&&t.slot===-1?(t.flags=zt,t.slot=this.#a.length,this.#a.push(t)):this.#v(t,zt),this.#h++}set(t,r){let n=this.#i(t);Qt(r,"node");let i=0;for(let a in r)if(Object.hasOwn(r,a)){if(!of(a)||r[a]===void 0){i=0;break}i|=a==="position"?1:a==="rotation"?2:4}if(i)return this.#y(n,i&1?r.position:void 0,i&2?r.rotation:void 0,i&4?r.scale:void 0),this;let o=this.#p(r,n.local),s=0;if("parent"in o&&o.parent!==n.parent){for(let a=o.parent;a;a=a.parent)Le(a!==n,"Scene parent cycle");n.parent?.children.delete(n),o.parent&&(o.parent.children??=new Set).add(n),s|=zt|Rr}return"mesh"in o&&n.mesh!==o.mesh&&this.#b(n),Object.assign(n,o),o.local&&(s|=zt),"visible"in o&&(s|=Rr),("mesh"in o||"material"in o)&&(n.flags|=zr,this.#g(n)),this.#v(n,s),this.#h++,this}#v(t,r){if(!r||(t.flags&r)===r)return;if(!t.children?.size){t.flags|=r,this.#g(t);return}let n=[t];for(;n.length;){let i=n.pop();if((i.flags&r)!==r&&(i.flags|=r,this.#g(i),i.children))for(let o of i.children)n.push(o)}}#x(t){if(t.index===-1)return;let r=this.#c.pop();t.index<this.#c.length&&(this.#c[t.index]=r,this.#e.get(r.id).index=t.index),t.index=-1}attachSkin(t,r){let n=this.#i(t);Le(n.mesh,"Skin requires a mesh"),Qt(r,"skin"),Le(Array.isArray(r.joints)&&r.joints.length>0,"Skin requires joints");let i=this.#o-(n.skin?.vertices??0)+n.mesh.positions.length/3,o=this.#s-(n.skin?.joints.length??0)+r.joints.length;if(i>1e6||o>65536)throw RangeError("Scene skin vertex or joint limit exceeded");let s=new mn(n.mesh,r,a=>this.#i(a));this.#b(n),n.mesh.revision!==void 0&&(s.boxes=null,this.#r.add(n)),n.skin=s,this.#o=i,this.#s=o;for(let a of s.joints)(a.dependents??=new Set).add(n);return n.flags|=zr,this.#g(n),this.#h++,this}#b(t){if(t.skin){this.#o-=t.skin.vertices,this.#s-=t.skin.joints.length;for(let r of t.skin.joints)r.dependents.delete(t);this.#r.delete(t),this.#t.delete(t),this.#n.delete(t),t.skin=null,t.flags|=zr,this.#g(t)}}detachSkin(t){let r=this.#i(t);return r.skin&&(this.#b(r),this.#h++),this}remove(t){let r=this.#i(t);r.parent?.children.delete(r);let n=[r];for(;n.length;){let i=n.pop();if(i.children)for(let o of i.children)n.push(o);if(this.#b(i),i.dependents)for(let o of i.dependents)this.#b(o);if(this.#x(i),this.#e.delete(i.id),i.removed=!0,i.slot!==-1){let o=this.#a.pop();o!==i&&(o.slot=i.slot,this.#a[o.slot]=o),i.slot=-1}i.children=null,i.parent=null,i.mesh=null,i.material=xi}return this.#h++,this}has(t){return this.#e.has(t)}get(t){let r=this.#i(t);return{id:r.id,parent:r.parent?.id??null,position:r.local.slice(0,3),rotation:r.local.slice(3,7),scale:r.local.slice(7,10),visible:r.visible,mesh:r.mesh,material:r.material}}worldMatrix(t){let r=this.#i(t);return r.flags&zt&&this[Vt](),r.matrix.slice()}update(){let t=this[Vt]();for(let r of this.#n)r.shown&&r.skin.deform(),this.#n.delete(r);return t}[Vt](){if(this.#d=this.#l=0,this.#r.size)for(let n of this.#r)n.shown&&n.mesh.revision!==n.skin.sourceRevision&&this.#t.add(n);if(!this.#a.length&&!this.#t.size)return this.#c;let t=[],r=this.#a;try{let n=!this.#m&&r.length>this.#e.size/2?this.#e.values():r;for(let i of n){let o=i;if(o.flags===zt&&!o.parent?.flags&&!o.mesh&&!o.dependents){o.matrix=ts(o,o.parent?.matrix),o.exposed=!1,o.flags=0,o.slot=-1,this.#d++,this.#l++;continue}if(o.flags){for(;o.parent?.flags;)t.push(o),o=o.parent;do{if(this.#d++,o.flags&zt){if(o.matrix=ts(o,o.parent?.matrix),o.exposed=!1,o.dependents)for(let s of o.dependents)this.#t.add(s);this.#l++}if(o.flags&Rr&&(o.shown=o.visible&&(!o.parent||o.parent.shown)),o.shown&&o.mesh?(o.exposed=!0,o.skin&&(o.flags&(zt|Rr)||o.skin.gpuRevision===0)&&this.#t.add(o),o.index===-1&&(o.index=this.#c.length),this.#c[o.index]={id:o.id,matrix:o.matrix,mesh:o.skin?.mesh??o.mesh,material:o.material},o.skin&&o.mesh.revision===void 0&&Object.defineProperty(this.#c[o.index],"skin",{value:o.skin})):this.#x(o),o.flags=0,!t.length)break;o=t.pop()}while(o)}i.slot=-1}r.length=0,this.#m=!1;for(let i of this.#t){if(i.shown){let o=i.skin;o.update(i.matrix),(o.cpuRevision!==o.gpuRevision||o.sourceRevision!==o.source.revision)&&(o.gpuReady?this.#n.add(i):(o.deform(),o.sourceRevision=o.source.revision,this.#n.delete(i)))}this.#t.delete(i)}}catch(n){for(let i=0;i<r.length;i++)r[i].slot=i;throw n}return this.#c}};function rs(e,t){if(!dt(e)||e<2**-126)throw RangeError(t+" must be a positive finite float32 dimension")}function yn(e=1,t=1,r=1){let n=[e,t,r];n.forEach((c,f)=>rs(c,["width","height","depth"][f]));let i=[],o=[],s=[],a=[];for(let c=0;c<3;c++)for(let f of[-1,1]){let l=(c+1)%3,u=(c+2)%3,h=i.length/3;for(let[d,p]of[[0,0],[1,0],[1,1],[0,1]]){let m=[0,0,0],y=[0,0,0];m[c]=f,y[c]=n[c]*f/2,y[l]=n[l]*(d-.5)*f,y[u]=n[u]*(p-.5),i.push(...y),o.push(...m),s.push(d,p)}a.push(h,h+1,h+2,h,h+2,h+3)}return{positions:new Float32Array(i),normals:new Float32Array(o),uvs:new Float32Array(s),indices:new Uint16Array(a)}}function xn(e=1,t=32){if(rs(e,"radius"),!Number.isInteger(t)||t<3||t>1024)throw RangeError("segments must be an integer between 3 and 1024");let r=Math.ceil(t/2),n=t+1,i=(r+1)*n,o=new Float32Array(i*3),s=new Float32Array(i*3),a=new Float32Array(i*2),c=i<=65536?Uint16Array:Uint32Array,f=new c(t*(r-1)*6),l=new Float64Array(n),u=new Float64Array(n);for(let d=0;d<=t;d++){let p=d===t?0:d/t*2*Math.PI;l[d]=Math.cos(p),u[d]=Math.sin(p)}let h=0;for(let d=0;d<=r;d++){let p=d/r,m=d===r?0:Math.sin(Math.PI*p),y=Math.cos(Math.PI*p);for(let x=0;x<=t;x++){let g=d*n+x,v=g+n,w=m*l[x],b=m*u[x];s[g*3]=w,s[g*3+1]=y,s[g*3+2]=b,o[g*3]=w*e,o[g*3+1]=y*e,o[g*3+2]=b*e,a[g*2]=x/t,a[g*2+1]=p,!(x===t||d===r)&&(d!==0&&(f[h++]=g,f[h++]=g+1,f[h++]=v),d!==r-1&&(f[h++]=g+1,f[h++]=v+1,f[h++]=v))}}return{positions:o,normals:s,uvs:a,indices:f}}function is(e,t,r){if(t.id!==r){if(t.id!==void 0&&e.motion&&!e.remap){let n=new Map;for(let i=0;i<e.visible;i++){let o=e.order[i];n.set(o.id,o.prior)}e.remap=n}t.id=r}}var ns=new Float32Array(16);function bi(e,t,r){let n=t.remap;t.remap=null;let i=t.motionFrame??0;if(t.motionFrame=i+1,t.settle=!1,!t.motion||!t.vao)return;let o=!1;t.motionData?.length!==t.data.length&&(t.motionData=new Float32Array(t.data.length),e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0,e.bufferData(e.ARRAY_BUFFER,t.motionData.byteLength,e.DYNAMIC_DRAW),t.motionRefs.length=0);let s=Math.max(8,Math.ceil(t.visible/64)),a=-1,c=-1;function f(){o||(e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0);let l=c-a+1;e.bufferSubData(e.ARRAY_BUFFER,64*a,t.motionData,16*a,16*l),r.uploadedBytes+=64*l}for(let l=0;l<t.visible;l++){let u=t.order[l],h=n?n.get(u.id)??ns:u.seen===i?u.prior:ns;u.seen=t.motionFrame,u.prior=u.matrix,h!==u.matrix&&(t.settle=!0),t.motionRefs[l]!==h&&(t.motionRefs[l]=h,t.motionData.set(h,16*l),a>=0&&l-c>s&&(f(),a=-1),a<0&&(a=l),c=l)}a>=0&&f(),t.motionRefs.length=t.visible}function vn(){let e=new Float32Array(16),t=new Float64Array(3),r=!1,n,i,o;return{reset(){let s=r;return r=!1,s},matches(s,a,c,f,l){return n===s&&i===a&&e.every((u,h)=>u===c[h])&&t.every((u,h)=>u===f[h])&&o?.length===l?.length&&(!o||o.every((u,h)=>u===l[h]))},commit(s,a,c,f,l){n=s,i=a,e.set(c),t.set(f),o?.length!==l?.length?o=l?.slice():l&&o.set(l),r=!0}}}function er(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid reflection "+n);return e}function bn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected reflection options");let{cache:t=!1,height:r=0,scale:n=.5,strength:i=.65,roughness:o=.18,distortion:s=.018,tolerance:a=.06,clipBias:c,maxBytes:f=64*1024*1024}=e;if(!Number.isSafeInteger(f)||f<=0)throw RangeError("Invalid reflection maxBytes");if(typeof t!="boolean")throw RangeError("Invalid reflection cache");return Object.freeze({cache:t,height:er(r,-1e6,1e6,"height"),scale:er(n,.125,1,"scale"),strength:er(i,0,1,"strength"),roughness:er(o,0,1,"roughness"),distortion:er(s,0,.5,"distortion"),tolerance:er(a,1e-4,10,"tolerance"),clipBias:c===void 0?Math.min(.01,a*.4):er(c,0,10,"clipBias"),maxBytes:f})}function wn(e,t,r){if(![t,r].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Invalid reflection dimensions");t=Math.ceil(t*e.scale),r=Math.ceil(r*e.scale);let n=t*r*12;if(!Number.isSafeInteger(n)||n>e.maxBytes)throw RangeError("Reflection target exceeds maxBytes");return{width:t,height:r,bytes:n}}function En(e,t,r){let n=new Float32Array(e);for(let i=0;i<4;i++)n[12+i]+=2*r*e[4+i],n[4+i]=-e[4+i];return{m:n,eye:new Float32Array([t[0],2*r-t[1],t[2]])}}var os=`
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
`,ss=`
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
`;var ff=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(2.*uv-1.,0.,1.);
}`,Tn=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform highp sampler2D source;
`,jt=[[1,-3],[-1,3],[5,1],[-5,-1],[-3,-5],[3,5],[7,-7],[-7,7]],lf=Tn+`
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
}`,uf=Tn+`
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
}`,hf=Tn+`
void main(){
  vec2 d=1./vec2(textureSize(source,0));
  vec3 c=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float w=float((2-abs(i))*(2-abs(j)));
    c+=texture(source,uv+vec2(i,j)*d).rgb*w;
  }
  pixel=vec4(c/16.,0.);
}`;function df({occlusion:e,sharpen:t,contrast:r,saturation:n,vignette:i}){return Tn+`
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
}`}function Mn(e){if(e===!1||e===void 0)return null;if(e===!0&&(e={}),!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid HDR settings");let{taa:t=!1,exposure:r=1,occlusion:n=0,sharpen:i=0,contrast:o=1,saturation:s=1,vignette:a=0,bloom:c=0,threshold:f=1,levels:l=5,maxBytes:u=192*1024**2}=e;if(typeof t!="boolean"||![r,c,f].every(Number.isFinite)||r<=0||r>128||c<0||c>4||f<0||f>8192||!Number.isInteger(l)||l<1||l>6||!Number.isSafeInteger(u)||u<=0)throw RangeError("Invalid HDR taa, exposure, bloom, threshold, levels or maxBytes");for(let[h,d,p,m]of[["occlusion",n,0,2],["sharpen",i,0,1],["contrast",o,.5,2],["saturation",s,0,2],["vignette",a,0,1]])if(!Number.isFinite(d)||d<p||d>m)throw RangeError(`Invalid HDR ${h}, expected [${p}, ${m}]`);if(n&&!t)throw RangeError("HDR occlusion requires taa: true");return{exposure:r,bloom:c,threshold:f,levels:l,maxBytes:u,taa:t,occlusion:n,sharpen:i,contrast:o,saturation:s,vignette:a}}function as(e,t,r,n,i){if(!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))throw Error("HDR requires renderable RGBA16F textures");let{exposure:o,bloom:s,threshold:a,levels:c,maxBytes:f,taa:l}=t,u=S=>i(e,r,S,ff),h=l&&u(lf),d=s&&u(uf),p=s&&u(hf),m=u(df(t)),y=r.make("VertexArray"),x=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),g=n(e),v=[],w=0,b,E=[],M,T,A,F,U=0,I=0;function R(){T=null,U=I=0}function _(S,z,C){if(w+=S*z*(C?12:8),w>f||Math.max(S,z)>x)throw RangeError("HDR target exceeds size or maxBytes");let B=g.make("Texture"),G=g.make("Framebuffer");e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,B),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,S,z);for(let H of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,H,e.LINEAR);for(let H of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,H,e.CLAMP_TO_EDGE);if(e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,G),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,B,0),C){let H=g.make("Renderbuffer");e.bindRenderbuffer(e.RENDERBUFFER,H),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,S,z),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,H),e.bindRenderbuffer(e.RENDERBUFFER,null)}if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete HDR framebuffer");return{texture:B,fbo:G,width:S,height:z}}function N(S,z,C,B){if(b?.width!==S||b.height!==z){if(g.free(),v.length=w=0,b=_(S,z,!0),R(),l&&(E[0]=_(S,z,!1),E[1]=_(S,z,!1),M=_(S,z,!1),e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,M.texture,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete temporal framebuffer");if(s)for(let re=0;re<c&&(S=Math.ceil(S/2),z=Math.ceil(z/2),v.push(_(S,z,!1)),!(S===1&&z===1));re++);}if(e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),!l)return C;(B||T&&T[3]*C[3]+T[7]*C[7]+T[11]*C[11]<.8)&&R(),A=C;let G=jt[U%jt.length];F=[G[0]/(16*b.width),G[1]/(16*b.height)];let H=C.slice();for(let re=0;re<16;re+=4)H[re]+=2*F[0]*C[re+3],H[re+1]+=2*F[1]*C[re+3];return H}let P=new Float32Array(4);function k(S){l&&(e.clearBufferfv(e.COLOR,1,P),e.uniformMatrix4fv(S.priorCamera,!1,T??A),e.uniform2f(S.pixelSize,1/b.width,1/b.height),e.uniform2fv(S.jitterOffset,F))}function L(S){e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.bindVertexArray(y);let z=b;function C(B,G,H){e.useProgram(B.id),e.bindFramebuffer(e.FRAMEBUFFER,H?.fbo??null),e.viewport(0,0,H?.width??b.width,H?.height??b.height),e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,G.texture),e.uniform1i(B.u.source,8),B===d&&e.uniform1f(B.u.threshold,G===z?a:0),B===h&&(e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,E[I].texture),e.uniform1i(B.u.history,9),e.activeTexture(e.TEXTURE0+10),e.bindTexture(e.TEXTURE_2D,M.texture),e.uniform1i(B.u.motionMap,10),e.uniform1f(B.u.historyWeight,Math.min(.875,U/(U+1)))),B===m&&(e.uniform1f(B.u.exposure,o),e.uniform1f(B.u.strength,v.length?s/v.length:0),e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,(v[0]??z).texture),e.uniform1i(B.u.glow,9)),e.drawArrays(e.TRIANGLES,0,3),S.postDrawCalls++,S.drawCalls++,S.triangles++}l&&(z=E[1-I],C(h,b,z),I=1-I,T=A,S.temporalSamples=Math.min(++U,jt.length));for(let B=0;B<v.length;B++)C(d,v[B-1]??z,v[B]);if(v.length>1){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ONE);for(let B=v.length-1;B>0;B--)C(p,v[B],v[B-1]);e.disable(e.BLEND)}C(m,z),S.hdrBytes=w}return{begin:N,prepare:k,end:L,reset:R,dispose:()=>g.free()}}var pf=[0,0,0],mf=[0,0,-1],gf=[1,1,1],cs=`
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
}`;function Bt(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function wi(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Bt(e[0])||!Bt(e[1])||!Bt(e[2]))throw RangeError("Invalid light "+t)}function Rn(e){return Math.fround(4*Math.sin(e*.5)**2)}function yf(e,t,r,n){if(!r||typeof r!="object")throw TypeError("Invalid light");let{type:i,node:o,position:s=pf,direction:a=mf,color:c=gf,intensity:f=1,range:l,innerConeAngle:u=0,outerConeAngle:h=Math.PI/4}=r;if(i!=="point"&&i!=="spot"&&i!=="directional")throw RangeError("Invalid light type");if(o!==void 0&&(typeof o!="string"||!o.length))throw TypeError("Invalid light node");if(wi(s,"position"),wi(a,"direction"),wi(c,"color"),!Bt(f)||f<0)throw RangeError("Invalid light intensity");if(l!==void 0&&(i==="directional"||!Bt(l)||Math.fround(l)<=0))throw RangeError("Invalid light range");if(i!=="spot"&&(r.innerConeAngle!==void 0||r.outerConeAngle!==void 0))throw RangeError("Cone angles require a spot light");if(i==="spot"&&(!Bt(u)||!Bt(h)||u<0||h>Math.PI/2||u>=h||Rn(u)>=Rn(h)))throw RangeError("Invalid spot light cone angles");let d=o!==void 0&&n?n.worldMatrix(o):null;for(let m=0;m<3;m++){let y=d?d[m]*s[0]+d[m+4]*s[1]+d[m+8]*s[2]+d[m+12]:s[m],x=d?d[m]*a[0]+d[m+4]*a[1]+d[m+8]*a[2]:a[m];if(!Bt(y))throw RangeError("Invalid world light position");if(c[m]<0||!Bt(c[m]*f))throw RangeError("Invalid light color");e[t+m]=y,e[t+4+m]=x,e[t+8+m]=c[m]*f}let p=Math.hypot(e[t+4],e[t+5],e[t+6]);if(!Number.isFinite(p)||!p)throw RangeError("Invalid light direction");for(let m=4;m<7;m++)e[t+m]/=p;e[t+3]=i==="directional"?-1:l??0,e[t+7]=i==="spot"?Rn(u):0,e[t+11]=i==="spot"?Rn(h):0}function Br(e=[]){if(!Array.isArray(e))throw TypeError("Expected lights array");let t=new Float32Array(192),r;function n(i){if(e.length>16)throw RangeError("Expected at most 16 lights");for(let o=0;o<e.length;o++)yf(t,o*12,e[o],i);return r?.length!==e.length*12&&(r=t.subarray(0,e.length*12)),r}return n(),n}function An(e=[]){let t=Br(e),r,n,i;return(o,s,a)=>{let c=t(a);return r!==s&&(n=o.getUniformLocation(s,"agLightCount"),i=o.getUniformLocation(s,"agLightData[0]"),r=s),o.uniform1i(n,e.length),e.length&&o.uniform4fv(i,c,0,e.length*12),c}}var Dt=Math.PI,Ei=2*Dt;function hs(e,t){if(!Number.isInteger(e)||e<8||e>256||e&e-1)throw RangeError("Environment size must be a power of two from 8 to 256");if(!Number.isInteger(t)||t<2||t>16)throw RangeError("Expected 2 to 16 environment levels");return 6*e*e*(t+1)}function ds(e,t,r){if(!Number.isSafeInteger(e)||e<1||!Number.isSafeInteger(t)||t<1||!(r instanceof Float32Array)||r.length!==e*t*3)throw RangeError("Expected environment dimensions and packed Float32 RGB");for(let n=0;n<r.length;n++)if(!(r[n]>=0&&r[n]<=65504))throw RangeError("Environment channels must be in [0,65504]")}function fs(e,t,r){let n=r?i=>-Math.cos(Dt*i/e):i=>i;return Array.from({length:t},(i,o)=>{let s=o*e/t,a=(o+1)*e/t;if(e<t){let f=(s+a-1)/2,l=Math.floor(f),u=h=>r?Math.max(0,Math.min(e-1,h)):(h+e)%e;return[[u(l),1-(f-l)],[u(l+1),f-l]]}let c=[];for(let f=Math.floor(s);f<a;f++)c.push([f,(n(Math.min(f+1,a))-n(Math.max(f,s)))/(n(a)-n(s))]);return c})}function ls(e,t,r,n){let i=fs(e,n*2,!1),o=fs(t,n,!0),s=new Float32Array(6*n*n);for(let a=0;a<n;a++)for(let c=0;c<2*n;c++){let f=0,l=0,u=0;for(let[h,d]of o[a])for(let[p,m]of i[c]){let y=3*(h*e+p),x=m*d;f+=x*r[y],l+=x*r[y+1],u+=x*r[y+2]}s.set([f,l,u],3*(a*n*2+c))}return s}function us(e,t,r,n,i,o){let s=n*r-.5,a=Math.max(0,Math.min(r/2-1,i*r/2-.5)),c=Math.floor(s),f=Math.floor(a),l=s-c,u=a-f,h=3*(f*r+(c+r)%r),d=3*(f*r+(c+1)%r),p=f+1<r/2?3*r:0;for(let m=0;m<3;m++){let y=t[h+m]*(1-l)+t[d+m]*l,x=t[h+m+p]*(1-l)+t[d+m+p]*l;e[m]+=o*(y*(1-u)+x*u)}}function ps(e){return Array.from({length:e},(t,r)=>{let n=0;for(let i=r,o=.5;i;i>>=1,o*=.5)n+=(i&1)*o;return[(r+.5)/e,Math.cos(n*Ei),Math.sin(n*Ei)]})}function xf(e,t,r){let n=[],i=t**4,o=0;for(let[s,a,c]of e){let f=i===1?Math.sqrt(1-s):2*(1-s)/(1+(i-1)*s)-1;if(f<=0)continue;let l=Math.sqrt(1-f*f),u=i===1?f/Dt:i/(4*Dt*(1+(i-1)*(f+1)/2)**2),h=i===1?1:f,d=r*r/(Dt*Dt*e.length*u);n.push([a*l,c*l,f,h,d]),o+=h}for(let s of n)s[3]/=o;return n}function vf(e,t,r,n){let i=[0,0,0];for(let o=0;o<t;o++){let s=Dt*(o+.5)/t,a=Math.cos(s),c=Math.sin(s);for(let f=0;f<2*t;f++){let l=Dt*((f+.5)/t-1),u=Math.cos(l),h=Math.sin(l);i.fill(0);for(let[d,p,m,y,x]of n){let g=c*m-a*p,v=a*m+c*p,w=.5+Math.atan2(g*h+d*u,g*u-d*h)/Ei,b=Math.acos(Math.min(1,Math.max(-1,v)))/Dt,E=Math.min(r.length-1,Math.max(0,.5*Math.log2(x/Math.max(1/t,Math.sqrt(Math.max(0,1-v*v)))))),M=Math.floor(E),T=E-M;us(i,r[M],2*t>>M,w,b,y*(1-T)),T&&us(i,r[M+1],t>>M,w,b,y*T)}e.set(i,3*(2*t*o+f))}}}function bf(e,t){let r=ps(256);for(let n=0;n<t;n++){let i=Math.max(.065,n/(t-1))**2;for(let o=0;o<2*t;o++){let s=Math.max(1e-4,o/(2*t-1)),a=Math.sqrt(1-s*s),c=Math.sqrt(i*i*a*a+s*s),f=i*a/c,l=s/c,u=0,h=0;for(let[d,p,m]of r){let y=1-d*(1+l),x=Math.sqrt(1-y*y),g=i*(f+p*x),v=i*m*x,w=l+y,b=1/Math.sqrt(g*g+v*v+w*w),E=Math.min(1,(a*g+s*w)*b),M=2*E*w*b-s;if(M<=0)continue;let T=M*(s+c)/(M*c+s*Math.sqrt(M*M*(1-i*i)+i*i)),A=(1-E)**5;u+=T*(1-A),h+=T*A}e.set([u/r.length,h/r.length,0],3*(n*t*2+o))}}}function ms({width:e,height:t,data:r},{size:n=32,levels:i=6,samples:o=128}={}){let s=hs(n,i);if(!Number.isInteger(o)||o<16||o>2048)throw RangeError("Expected 16 to 2048 environment samples");ds(e,t,r);let a=new Float32Array(s),c=n*n*6,f=[ls(e,t,r,n)];for(let u=n;u>1;u/=2)f.push(ls(2*u,u,f.at(-1),u/2));a.set(f[0]);let l=ps(o);for(let u=1;u<i;u++)vf(a.subarray(u*c),n,f,xf(l,u/(i-1),n));return bf(a.subarray(i*c),n),{size:n,levels:i,data:a}}var gs=`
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
}`;function ys(e,t,{size:r,levels:n,data:i},o,s){hs(r,n),ds(2*r,r*(n+1),i);let a=e.TEXTURE_2D_ARRAY,c=e.getParameter(e.ACTIVE_TEXTURE);e.activeTexture(e.TEXTURE0+o);try{e.bindTexture(a,s.make("Texture")),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(a,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(a,0,e.RGB16F,2*r,r,n+1,0,e.RGB,e.FLOAT,i),e.uniform1i(e.getUniformLocation(t,"agProbe"),o)}finally{e.activeTexture(c)}return i.length*2}function pt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid "+n);return e}function Dr(e,t,r,n){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError("Expected three values for "+n);return[0,1,2].map(i=>pt(e[i],t,r,n))}function Fn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid atmosphere");let{density:t=.035,color:r=[.13,.19,.28],sunColor:n=[1,.76,.44],strength:i=.5,anisotropy:o=.42,heightFalloff:s=.08,baseHeight:a=0,steps:c=8,maxDistance:f=100}=e;if(!Number.isInteger(c))throw RangeError("Invalid steps");return new Float32Array([...Dr(r,0,32,"color"),pt(t,0,100,"density"),...Dr(n,0,32,"sunColor").map(l=>l*pt(i,0,128,"strength")),pt(f,.001,1e6,"maxDistance"),pt(o,0,.95,"anisotropy"),pt(s,0,100,"heightFalloff"),pt(a,-1e6,1e6,"baseHeight"),pt(c,1,32,"steps")])}var xs=`
uniform highp sampler3D agField;
uniform vec4 agGrid[2];
vec3 agBounce(vec3 p,vec3 n){
  vec3 uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/vec3(textureSize(agField,0));
  vec3 edge=min(uv,1.-uv)*vec3(textureSize(agField,0));
  float fade=clamp(min(edge.x,min(edge.y,edge.z)),0.,1.);
  vec3 c=textureLod(agField,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,vs=`
fn agBounce(p:vec3f,n:vec3f)->vec3f {
  let dims=vec3f(textureDimensions(agField,0));
  let uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/dims;
  let edge=min(uv,1.-uv)*dims;
  let fade=saturate(min(edge.x,min(edge.y,edge.z)));
  let c=textureSampleLevel(agField,agSampler,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,bs=`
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
}`,ws=(e,t)=>`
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
}`,Es=new WeakSet;function Ar(e){if(e===void 0)return null;if(!Es.has(e)||!e.data.byteLength||e.uniforms.length!==8)throw TypeError("Invalid irradiance volume");return e}function wf(e,t,r){let{dims:n,lo:i,scale:o,solid:s,surface:a,emission:c}=e,{mesh:{positions:f,indices:l},matrix:u,material:h}=t,d=h.color??[.8,.8,.8],p=h.emissive??[0,0,0],m=1-(h.metallic??0),y=e.vertices;for(let v=0;v<f.length;v+=3)for(let w=0;w<3;w++)y[v+w]=(u[w]*f[v]+u[w+4]*f[v+1]+u[w+8]*f[v+2]+u[w+12]-i[w])*o[w];let x=[1,n[0],n[0]*n[1]],g=[0,0,0];for(let v=0;v<l.length;v+=3){let w=3*l[v],b=3*l[v+1],E=3*l[v+2],M=y[b]-y[w],T=y[b+1]-y[w+1],A=y[b+2]-y[w+2],F=y[E]-y[w],U=y[E+1]-y[w+1],I=y[E+2]-y[w+2];g[0]=T*I-A*U,g[1]=A*F-M*I,g[2]=M*U-T*F;let R=Math.abs(g[0])>Math.abs(g[1])?0:1;if(Math.abs(g[2])>Math.abs(g[R])&&(R=2),!g[R])continue;let _=(R+1)%3,N=(R+2)%3,P=y[w+_],k=y[w+N],L=y[b+_],S=y[b+N],z=y[E+_],C=y[E+N],B=Math.max(0,Math.floor(Math.min(P,L,z))),G=Math.min(n[_]-1,Math.floor(Math.max(P,L,z))),H=Math.max(0,Math.floor(Math.min(k,S,C))),re=Math.min(n[N]-1,Math.floor(Math.max(k,S,C)));if(G<B||re<H)continue;if(r.samples+=(G-B+1)*(re-H+1),r.samples>24e6)throw RangeError("Irradiance raster budget exceeded");let de=-g[_]/g[R],$=-g[N]/g[R],j=Math.sign(g[R]),O=.5*(Math.abs(L-P)+Math.abs(S-k)),Y=.5*(Math.abs(z-L)+Math.abs(C-S)),X=.5*(Math.abs(P-z)+Math.abs(k-C));for(let J=H;J<=re;J++)for(let ne=B;ne<=G;ne++){let le=ne+.5,ee=J+.5;if(j*((L-P)*(ee-k)-(S-k)*(le-P))<-O||j*((z-L)*(ee-S)-(C-S)*(le-L))<-Y||j*((P-z)*(ee-C)-(k-C)*(le-z))<-X)continue;let Ne=Math.floor(y[w+R]+de*(le-P)+$*(ee-k));if(Ne<0||Ne>=n[R])continue;let Be=ne*x[_]+J*x[N]+Ne*x[R];s[Be]||(s[Be]=1,r.occupied++);for(let ge=0;ge<3;ge++)a[Be*3+ge]=d[ge]*m,c[Be*3+ge]=Math.max(c[Be*3+ge],Math.min(64,p[ge]))}}}function Ef(e,t,r,n,i,o,s){let{dims:a,solid:c,scale:f}=e;i*=f[0],o*=f[1],s*=f[2];let l=Math.max(Math.abs(i),Math.abs(o),Math.abs(s));if(l<.5)return!1;let u=Math.ceil(1.5*l);for(let h=1;h<u;h++){let d=h/u,p=Math.floor(t+.5+d*i),m=Math.floor(r+.5+d*o),y=Math.floor(n+.5+d*s);if(p<0||p>=a[0]||m<0||m>=a[1]||y<0||y>=a[2])break;if(c[(y*a[1]+m)*a[0]+p])return!0}return!1}function Tf(e,t,r,n){let{dims:[i,o,s],lo:a,scale:c,solid:f,surface:l,emission:u,seed:h,buffer:d,other:p}=e;h.fill(0);let m=[-1,1,-i,i,-i*o,i*o],y=[0,0,0],x=0;for(let M=0,T=0;M<s;M++)for(let A=0;A<o;A++)for(let F=0;F<i;F++,T++){if(f[T])continue;y[0]=F,y[1]=A,y[2]=M;let U=T*3;for(let I=0;I<6;I++){let R=I>>1,_=I&1?1:-1;if(y[R]+_<0||y[R]+_>=e.dims[R])continue;let N=T+m[I];if(!f[N])continue;x++;let P=N*3;for(let k=0;k<3;k++)h[U+k]+=.32*u[P+k];for(let k=0;k<t.length;k+=12){let L=t[k+3],S=L<0,z=S?-t[k+4]:t[k]-a[0]-(F+.5)/c[0],C=S?-t[k+5]:t[k+1]-a[1]-(A+.5)/c[1],B=S?-t[k+6]:t[k+2]-a[2]-(M+.5)/c[2],G=z*z+C*C+B*B;if(L>0&&G>=L*L)continue;let H=.5/c[R],re=Math.sqrt(G),de=Math.min(1,((S?0:H)-_*(R===0?z:R===1?C:B))/Math.max(1e-4,re));if(de<=0)continue;let $=de*.18;if(!S&&($/=Math.max(H*H,G,.01),L>0&&($*=(1-(G/(L*L))**2)**2),t[k+11]>0)){let O=2-2*(z*t[k+4]+C*t[k+5]+B*t[k+6])/-Math.max(1e-5,re),Y=Math.min(1,Math.max(0,(t[k+11]-O)/(t[k+11]-t[k+7])));$*=Y*Y*(3-2*Y)}if($<=0)continue;let j=S?e.diagonal:1;if(!Ef(e,F,A,M,z*j,C*j,B*j))for(let O=0;O<3;O++)h[U+O]+=Math.min(32,l[P+O]*t[k+8+O]*$)}for(let k=0;k<3;k++)h[U+k]=Math.min(32,h[U+k])}}let g=d,v=p;g.set(h);let w=i*3,b=w*o,E=n/6;for(let M=0;M<r;M++){for(let A=0,F=0;A<s;A++)for(let U=0;U<o;U++)for(let I=0;I<i;I++,F++){let R=F*3;if(f[F]){v[R]=v[R+1]=v[R+2]=0;continue}for(let _=R;_<R+3;_++)v[_]=h[_]+E*((I?g[_-3]:0)+(I+1<i?g[_+3]:0)+(U?g[_-w]:0)+(U+1<o?g[_+w]:0)+(A?g[_-b]:0)+(A+1<s?g[_+b]:0))}let T=g;g=v,v=T}return{values:g,faces:x}}function Mf(e,t,r){let n=e[0]*e[1]*e[2],i=()=>new Float32Array(3*n);return{dims:e,lo:t,scale:e.map((o,s)=>o/r[s]),diagonal:Math.hypot(...r),solid:new Uint8Array(n),surface:i(),emission:i(),seed:i(),buffer:i(),other:i(),vertices:new Float32Array(0)}}function Ts({size:e=[24,16,24],min:t=[-8,-2,-8],max:r=[8,8,8],intensity:n=1,normalBias:i=.9}={}){let o=Object.freeze(Dr(e,2,128,"volume size")),s=o[0]*o[1]*o[2];if(!o.every(Number.isInteger)||s>262144)throw RangeError("Invalid irradiance cell count");let a=Dr(t,-1e6,1e6,"volume minimum"),f=Dr(r,-1e6,1e6,"volume maximum").map((x,g)=>pt(x-a[g],.001,2e6,"volume extent")),l=new Float32Array([...a,4*pt(n,0,64,"intensity"),...f.map(x=>1/x),pt(i,0,3,"normalBias")]),u=new Uint8Array(s*4),h,d=0,p,m=!1,y=Object.freeze({size:o,data:u,uniforms:l,get revision(){return d},setIntensity(x){if(m)throw Error("Volume update in progress");let g=Math.fround(4*pt(x,0,64,"intensity"));g!==l[3]&&(l[3]=g,d++)},update(x,{lights:g=[],iterations:v=5,retention:w=.84,occluders:b,reuseGeometry:E=!1}={}){if(m)throw Error("Volume update in progress");if(!Number.isInteger(v)||v<0||v>24)throw RangeError("Invalid propagation iterations");if(pt(w,0,.98,"retention"),!x||typeof x.update!="function")throw TypeError("Expected a Scene");if(b!==void 0&&typeof b!="function")throw TypeError("Invalid occluders");if(typeof E!="boolean"||E&&(p?.scene!==x||b!==void 0))throw RangeError("No compatible geometry snapshot");m=!0;try{let M=x.update(),T=Br(g)(x);if(h??=Mf(o,a,f),!E){p=null,h.solid.fill(0),h.emission.fill(0);let R={occupied:0,samples:0,triangles:0,vertices:0};for(let _ of M){if(_.material.alphaMode==="BLEND"||b&&!b(_))continue;if(R.triangles+=_.mesh.indices.length/3,R.vertices+=_.mesh.positions.length/3,R.triangles>1e6||R.vertices>1e6)throw RangeError("Irradiance geometry budget exceeded");let N=_.mesh.positions.length;N>h.vertices.length&&(h.vertices=new Float32Array(Math.max(N,Math.min(3e6,h.vertices.length*2)))),wf(h,_,R)}p={scene:x,...R}}let{values:A,faces:F}=Tf(h,T,v,w),U=!1,I=0;for(let R=0;R<s;R++){let _=R*4;for(let P=0;P<3;P++){let k=Math.round(255*Math.sqrt(Math.min(1,.25*A[R*3+P])));k!==u[_+P]&&(u[_+P]=k,U=!0)}let N=h.solid[R]?255:0;u[_+3]!==N&&(u[_+3]=N,U=!0),(u[_]||u[_+1]||u[_+2])&&I++}return U&&d++,{cells:s,occupied:p.occupied,triangles:p.triangles,faces:F,lit:I,iterations:v,reused:E,revision:d,bytes:u.byteLength}}finally{m=!1}}});return Es.add(y),y}var Ri=`#version 300 es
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
}`,tr=[["baseColorTexture","baseMap",!0],["metallicRoughnessTexture","mrMap",!1],["normalTexture","normalMap",!1],["occlusionTexture","aoMap",!1],["emissiveTexture","emissiveMap",!0]],Rf=`#version 300 es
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
${dn}
#ifdef LIGHTS
${cs}
#endif
#ifdef ENVIRONMENT
${gs}
#endif
#ifdef IRRADIANCE
${xs}
#endif
#ifdef ATMOSPHERE
${bs}
#endif
#ifdef REFLECTION
${os}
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
  #ifdef EMISSION_ONLY
  vec3 c=emissive;
  #else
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
}`,Af=`#version 300 es
precision highp float;
in vec2 UV;
uniform highp sampler2D baseMap;
uniform bool textured;
uniform float opacity,cutoff;
void main(){
  if(cutoff>0. && opacity*(textured ? texture(baseMap,UV).a : 1.)<cutoff)discard;
}`;function Mt(e,t){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError(t+" must be finite");return e}function Ir(e,t,r=!1){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" must be a 3-vector");let n=[e[0],e[1],e[2]];for(let i of n)if(Mt(i,t)<0&&r)throw RangeError(t+" must be non-negative");return n}var Cr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Sn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Nn(e,t){let r=Math.hypot(...e);if(!r)throw RangeError(t+" must have a nonzero direction");return e.map(n=>n/r)}function _t({eye:e=[0,2,6],target:t=[0,0,0],up:r=[0,1,0],fov:n=Math.PI/3,near:i=.05,far:o=1e3},s=1){e=Ir(e,"eye"),t=Ir(t,"target");let a=Nn(e.map((p,m)=>p-t[m]),"eye - target"),c=Nn(Sn(Ir(r,"up"),a),"up cross direction"),f=Sn(a,c);if(!(Mt(n,"fov")>0&&n<Math.PI&&Mt(i,"near")>0&&Mt(o,"far")>i))throw RangeError("Expected 0 < fov < pi, 0 < near < far");let l=1/Math.tan(n*.5),u=l/s,h=(i+o)/(i-o),d=new Float32Array(16);for(let p=0;p<3;p++)d[4*p]=u*c[p],d[4*p+1]=l*f[p],d[4*p+2]=h*a[p],d[4*p+3]=-a[p];if(d[12]=-u*Cr(c,e),d[13]=-l*Cr(f,e),d[14]=-h*Cr(a,e)+2*i*o/(i-o),d[15]=Cr(a,e),!d.every(Number.isFinite)||Math.fround(i)===0)throw RangeError("Camera matrix overflow");return{eye:e,m:d}}function Ms(e){let t=[];for(let r=0;r<3;r++)for(let n of[-1,1]){let i=e[3]+n*e[r],o=e[7]+n*e[r+4],s=e[11]+n*e[r+8];t.push([i,o,s,e[15]+n*e[r+12],Math.abs(i),Math.abs(o),Math.abs(s)])}return t}function Rs(e,t,r=0){for(let n=0;n<6;n++){let i=t[n];if(i[0]*e[0]+i[1]*e[1]+i[2]*e[2]+i[3]+i[4]*e[3]+i[5]*e[4]+i[6]*e[5]<r)return!1}return!0}function Ff({positions:e,normals:t,uvs:r,indices:n,revision:i}){i!==void 0&&As(i);let o=e?.length/3;if(!(e instanceof Float32Array)||!Number.isInteger(o)||!o||!(n instanceof Uint16Array||n instanceof Uint32Array)||!n.length||n.length%3)throw TypeError("Expected indexed triangle geometry");if(r!==void 0&&(!(r instanceof Float32Array)||r.length!==2*o||!r.every(Number.isFinite)))throw TypeError("Invalid UVs");for(let s of n)if(s>=o)throw RangeError("Index outside geometry");return Fs(e,t,new Float64Array(6))}function As(e){if(!Number.isSafeInteger(e)||e<0)throw RangeError("Invalid geometry revision")}function Fs(e,t,r){if(t!==void 0&&(!(t instanceof Float32Array)||t.length!==e.length))throw TypeError("Invalid normals");if(t){for(let n=0;n<t.length;n+=3)if(!Number.isFinite(t[n]+t[n+1]+t[n+2]))throw TypeError("Invalid normals")}for(let n=0;n<3;n++){let i=1/0,o=-1/0;for(let s=n;s<e.length;s+=3)i=Math.min(i,e[s]),o=Math.max(o,e[s]);r[n]=Mt((o+i)/2,"Mesh center"),r[n+3]=Mt((o-i)/2,"Mesh extent")}return r}function rr(e,t,r){for(let n=0;n<3;n++)e[n]=Mt(t[n]*r[0]+t[n+4]*r[1]+t[n+8]*r[2]+t[n+12],"World center"),e[n+3]=Mt(Math.abs(t[n])*r[3]+Math.abs(t[n+4])*r[4]+Math.abs(t[n+8])*r[5],"World extent")}function If(e){let t=e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5]);if(!Mt(t,"World determinant")||Math.fround(t)===0)throw RangeError("Singular world transform");return t<0}function Fi(e,t){let r=Nn(Sn(Math.abs(e[1])>.98?[0,0,1]:[0,1,0],e),"sun basis"),n=[r,Sn(e,r),e],i=new Float32Array(16);for(let o=0;o<3;o++){let s=n[o],a=1/0,c=-1/0;for(let l of t)for(let{box:u}of l.items){let h=Math.abs(s[0])*u[3]+Math.abs(s[1])*u[4]+Math.abs(s[2])*u[5],d=Cr(s,u);a=Math.min(a,d-h),c=Math.max(c,d+h)}let f=(o===2?-1:1)*1.96/Math.max(.001,c-a);for(let l=0;l<3;l++)i[4*l+o]=f*s[l];i[12+o]=-.5*(a+c)*f}return i[15]=1,i}function Fr(e){let t=[];return{make(r){let n=e["create"+r]();if(!n)throw Error("Unable to allocate WebGL "+r);return t.push(()=>e["delete"+r](n)),n},free(){for(;t.length;)t.pop()()}}}function Ai(e,t,r,n=Ri){let i=t.make("Program");for(let[s,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let c=e.createShader(s);if(!c)throw Error("Unable to allocate shader");try{if(e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error("Stage shader: "+e.getShaderInfoLog(c));e.attachShader(i,c)}finally{e.deleteShader(c)}}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error("Stage link: "+e.getProgramInfoLog(i));let o={};for(let s=0;s<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);s++){let{name:a}=e.getActiveUniform(i,s);o[a]=e.getUniformLocation(i,a)}return{id:i,u:o}}function Sf(e,t,r){if(r>e.getParameter(e.MAX_TEXTURE_SIZE))throw RangeError("shadowSize exceeds WebGL texture limit");let n=Ai(e,t,Af),i=t.make("Texture");e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,r,r);for(let[s,a]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE]])e.texParameteri(e.TEXTURE_2D,s,a);let o=t.make("Framebuffer");if(e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");return e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,null),{...n,texture:i,target:o}}var Ti=13;function Nf(e,t,r,n){let i=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE));if(Math.max(r,n)>i)throw RangeError("Reflection exceeds WebGL target size");let o=t.make("Texture"),s=t.make("Renderbuffer"),a=t.make("Framebuffer");e.bindTexture(e.TEXTURE_2D,o),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,r,n);for(let c of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,c,e.LINEAR);for(let c of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,c,e.CLAMP_TO_EDGE);if(e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,n),e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete reflection framebuffer");return{texture:o,fbo:a,width:r,height:n}}function Uf(e){let t=!1,r,n;function i(o){r[n]!==o&&(r[n]=o,t=!0),n++}for(let o of e){if(!o.mirrorCount)continue;r=o.mirrorMaterial??=[],n=0;let s=o.material;for(let a=0;a<3;a++)i(s.color?.[a]),i(s.emissive?.[a]);i(s.metallic),i(s.roughness),i(s.normalScale),i(s.occlusionStrength),i(s.opacity),i(s.alphaMode),i(s.alphaCutoff),i(s.doubleSided)}return t}function _f(e,t,r){let{positions:n,normals:i,uvs:o}=t.mesh,{indices:s}=t.mesh;s instanceof Uint16Array&&s.includes(65535)&&(s=new Uint32Array(s));function a(f,l=!1){if(!f)return null;let u=t.owner.make("Buffer");return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,f,l?e.DYNAMIC_DRAW:e.STATIC_DRAW),r.uploadedBytes+=f.byteLength,u}let c=!t.skin&&t.revision!==void 0;t.attributes=[a(n,c),a(i,c),a(o),a(t.mesh.tangents,c),a(t.skin?.indices),a(t.skin&&new Float32Array(t.skin.weights))],t.skin?(t.bones=t.owner.make("Texture"),e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),t.temporal&&(t.priorBones=t.owner.make("Texture"),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)),t.lastPose=new Float32Array(t.skin.gpuPalette.length),t.lastPose.fill(NaN)):t.uploaded=t.revision,t.index=t.owner.make("Buffer"),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.index),e.bufferData(e.ELEMENT_ARRAY_BUFFER,s,e.STATIC_DRAW),r.uploadedBytes+=s.byteLength,t.type=s instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT}function kf(e,t,r){if(t.skin){let s=t.skin.gpuPalette,a=t.lastPose,c=0,f=s.length;for(;c<f&&s[c]===a[c];)c++;for(;f>c&&s[f-1]===a[f-1];)f--;if(c<f){let l=c>>4,u=Math.ceil(f/16)-l;e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texSubImage2D(e.TEXTURE_2D,0,0,l,4,u,e.RGBA,e.FLOAT,s,l*16),r.paletteBytes+=u*64,r.uploadedBytes+=u*64,t.temporal&&t.uploaded!==void 0&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texSubImage2D(e.TEXTURE_2D,0,0,0,4,a.length/16,e.RGBA,e.FLOAT,a),r.paletteBytes+=a.byteLength,r.uploadedBytes+=a.byteLength,t.movingBones=!0),a.set(s)}t.uploaded=t.revision;return}let{positions:n,normals:i,tangents:o}=t.mesh;for(let[s,a]of[[0,n],[1,i],[3,o]])a&&(e.bindBuffer(e.ARRAY_BUFFER,t.attributes[s]),e.bufferSubData(e.ARRAY_BUFFER,0,a),r.uploadedBytes+=a.byteLength);t.uploaded=t.revision}function Pf(e,t,r){let n=t.geometry;if(t.vao=t.owner.make("VertexArray"),e.bindVertexArray(t.vao),n.index||_f(e,n,r),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index),n.attributes.forEach((i,o)=>{if(!i)return;e.bindBuffer(e.ARRAY_BUFFER,i);let s=o<3?o:o+4,a=o===4?n.skin.indices instanceof Uint8Array?e.UNSIGNED_BYTE:e.UNSIGNED_SHORT:e.FLOAT;e.enableVertexAttribArray(s),e.vertexAttribPointer(s,o<2?3:o===2?2:4,a,!1,0,0)}),n.temporal&&!t.blend){t.motion=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.motion),e.bufferData(e.ARRAY_BUFFER,64,e.DYNAMIC_DRAW),t.motionRefs=[];for(let i=0;i<4;i++)e.enableVertexAttribArray(10+i),e.vertexAttribPointer(10+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(10+i,1)}t.offset=0,t.buffer=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.buffer);for(let i=0;i<4;i++)e.enableVertexAttribArray(3+i),e.vertexAttribPointer(3+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(3+i,1);e.bindVertexArray(null)}function Mi(e,t,r,n,i=!0){for(;t<r;){if(n(e[t].box)===i){t++;continue}do r--;while(t<r&&n(e[r].box)!==i);if(t===r)break;let o=e[t];e[t++]=e[r],e[r]=o}return t}function Ii(e,t){let r=Ms(e),n=Math.fround(t.height),i=Math.fround(t.clipBias),o=n+i-Math.min(.005,i*.5),s=u=>1e-6*Math.max(Math.abs(e[u]),Math.abs(e[u+1]),Math.abs(e[u+2]),Math.abs(e[u+3])),a=s(0),c=s(4),f=s(8),l=s(12);return u=>{let h=Math.abs(u[1])+u[4];if(u[1]+u[4]<o-1e-6*Math.max(1,h))return!1;let d=l+a*(Math.abs(u[0])+u[3])+c*h+f*(Math.abs(u[2])+u[5]);return Rs(u,r,-d)}}function Lf(e,t,r,n,i,o){t.order.length!==t.items.length&&(t.order=t.items.slice());let s=t.order;t.visible=Mi(s,0,s.length,r);let a=t.visible;if(n&&!t.blend){let p=t.geometry.skin;t.mirrorOffset=p?0:Mi(s,0,t.visible,n,!1),a=p?s.length:Mi(s,t.visible,s.length,n),t.mirrorCount=a-t.mirrorOffset}i&&!t.blend&&(a=s.length);let c=t.data.length/16,f=c>Math.max(32,4*t.items.length);if(!a){f&&(t.owner.free(),t.vao=t.buffer=null,t.motion=t.motionData=t.motionRefs=null,t.data=new Float32Array(0),t.previous.length=0),t.previous.length=Math.min(t.previous.length,t.items.length);return}t.vao||Pf(e,t,o),t.geometry.uploaded!==t.geometry.revision&&kf(e,t.geometry,o);let l=!1;(c<a||f)&&(c=2**Math.ceil(Math.log2(a)),t.data=new Float32Array(c*16),t.previous.length=0,e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0,e.bufferData(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW));let u=-1,h=-1;function d(){l||(e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0);let p=h-u+1;e.bufferSubData(e.ARRAY_BUFFER,64*u,t.data,16*u,16*p),o.uploadedBytes+=64*p}for(let p=0;p<a;p++)t.previous[p]!==t.order[p].matrix&&(u>=0&&p-h>8&&(d(),u=-1),u<0&&(u=p),h=p,t.previous[p]=t.order[p].matrix,t.data.set(t.order[p].matrix,16*p));u>=0&&d(),t.previous.length=Math.min(t.previous.length,t.items.length)}function zf(e,t,r,n,i){let o=r.naturalWidth??r.videoWidth??r.width,s=r.naturalHeight??r.videoHeight??r.height,a=e.getParameter(e.MAX_TEXTURE_SIZE);if(!Number.isInteger(o)||!Number.isInteger(s)||o<=0||s<=0||o>a||s>a)throw RangeError("Invalid material texture dimensions");let c=t.make("Texture");return e.bindTexture(e.TEXTURE_2D,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,n?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),i.uploadedBytes+=o*s*4,c}function Bf(e,t,r,n){let i=e.TEXTURE_3D,o=e.getParameter(e.MAX_3D_TEXTURE_SIZE);if(n.size.some(c=>c>o))throw RangeError("Irradiance volume exceeds WebGL 3D texture limit");e.activeTexture(e.TEXTURE0+12),e.bindTexture(i,t.make("Texture")),e.texStorage3D(i,1,e.RGBA8,...n.size),e.texParameteri(i,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),e.uniform1i(r.u.agField,12);let s=e.getUniformLocation(r.id,"agGrid[0]"),a;return c=>{n.revision!==a&&(e.activeTexture(e.TEXTURE0+12),e.texSubImage3D(i,0,0,0,0,...n.size,e.RGBA,e.UNSIGNED_BYTE,n.data),e.uniform4fv(s,n.uniforms),c.irradianceBytes=n.data.byteLength,c.uploadedBytes+=c.irradianceBytes,a=n.revision)}}function In(e=!1){return{drawCalls:0,triangles:0,visible:0,culled:0,uploadedBytes:0,hdrBytes:0,postDrawCalls:0,temporalSamples:0,paletteBytes:0,irradianceBytes:0,gpuSkins:0,transparentDrawCalls:0,shadowDrawCalls:0,shadowTriangles:0,reflectionReused:!1,reflectionDrawCalls:0,reflectionTriangles:0,reflectionBytes:0,batches:0,meshes:0,textures:0,instances:0,contextLost:e}}function Df(e,t){let{sun:r,background:n,ambient:i,shadows:o,shadowSize:s,reflection:a,skinning:c,environment:f,lights:l,bindLights:u,atmosphere:h,irradiance:d}=t,p=!!t.hdr?.taa,m=[],y=e.getParameter(e.MAX_TEXTURE_SIZE),x=a&&Fr(e),g=a?.cache?vn():null,v,w,b=0,E,M=Fr(e),T=new Map,A=new Set,F=new Set,U=new Array(tr.length),I=new Map,R=new Map,_,N,P,k,L,S;function z(){e.useProgram(null),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.BLEND),e.depthMask(!0);for(let $ of A)$.owner.free();for(let $ of T.values())$.owner.free();for(let $ of I.values())$.owner.free();for(let $ of R.values())$.owner.free();A.clear(),T.clear(),I.clear(),R.clear(),F.clear(),U.fill(null),x?.free(),E?.dispose(),M.free(),_=null}try{let j=[t.sunIntensity===0&&i===0&&!l&&!f&&!o&&!a&&!d&&!h&&"EMISSION_ONLY",t.hdr&&"HDR",p&&"TEMPORAL",o&&"SHADOW",a&&"REFLECTION",f&&"ENVIRONMENT",l&&"LIGHTS",h&&"ATMOSPHERE",d&&"IRRADIANCE"].filter(Boolean);if(L=Ai(e,M,Rf.replace("#version 300 es",["#version 300 es",...j.map(O=>"#define "+O)].join(`
`)),p?Ri.replace("#version 300 es",`#version 300 es
#define TEMPORAL`):Ri),t.hdr&&(E=as(e,t.hdr,M,Fr,Ai)),e.useProgram(L.id),tr.forEach(([,O],Y)=>e.uniform1i(L.u[O],Y)),e.uniform1i(L.u.bones,6),p&&e.uniform1i(L.u.priorBones,11),a){let{height:O,strength:Y,roughness:X,distortion:J,tolerance:ne}=a;e.uniform1i(L.u.mirrorMap,Ti),e.uniform4f(L.u.mirrorSettings,O,Y,X,J),e.uniform2f(L.u.mirrorDetails,ne,a.clipBias)}f&&(b=ys(e,L.id,f,7,M)),h&&e.uniform4fv(e.getUniformLocation(L.id,"agFog[0]"),h),d&&(w=Bf(e,M,L,d)),o&&(e.uniform1i(L.u.depthMap,tr.length),e.activeTexture(e.TEXTURE0+tr.length),S=Sf(e,M,s),e.useProgram(S.id),e.uniform1i(S.u.bones,6),e.uniform1i(S.u.baseMap,0)),e.useProgram(null)}catch($){throw z(),$}function C($,j){c==="gpu"&&y<4096&&$.some(O=>O.skin?.gpuReady&&O.skin.joints.length>y)&&j.update();for(let O of T.values())O.used=!1;for(let O of I.values())O.used=!1;for(let O of R.values())O.used=!1;for(let O of A)O.count=0;for(let O of $){let{material:Y,matrix:X}=O,J=c==="gpu"&&O.skin?.gpuReady&&O.skin.joints.length<=y?O.skin:null,ne=J?.source??O.mesh,le=J??ne,ee=T.get(le);ee||(ee={mesh:ne,skin:J,temporal:p,box:J?J.gpuBounds:Ff(ne),revision:J?J.gpuRevision:ne.revision,length:ne.positions.length,hasNormals:ne.normals!==void 0,indices:ne.indices,uvs:ne.uvs,owner:Fr(e),sides:[new Map,new Map]},T.set(le,ee),(J||ne.revision!==void 0)&&F.add(ee)),ee.used=!0;let Ne=If(X)?1:0,Be=ee.sides[Ne],ge=Be.get(Y);if(!ge){ge={geometry:ee,table:Be,side:Ne,material:Y,blend:Y.alphaMode==="BLEND",owner:Fr(e),items:[],maps:[],mask:0,count:0,order:[],previous:[],data:new Float32Array(0)},Be.set(Y,ge),A.add(ge);for(let ce=0;ce<tr.length;ce++){let[q,,se]=tr[ce],Me=Y[q];if(!Me)continue;let Ae=se?I:R;Ae.has(Me)||Ae.set(Me,{owner:Fr(e),source:Me,srgb:se}),ge.maps.push({unit:ce,entry:Ae.get(Me)}),ge.mask|=1<<ce}}if(!ge.count)for(let ce of ge.maps)ce.entry.used=!0;let K=ge.items[ge.count];K||(K={box:new Float64Array(6)},ge.items.push(K)),p&&!ge.blend&&is(ge,K,O.id),K.matrix!==X&&(K.matrix=X,rr(K.box,X,ee.box)),ge.count++}for(let O of A)O.items.length=O.count,!O.count&&(O.owner.free(),A.delete(O),O.table.delete(O.material));for(let O of[I,R,T])for(let[Y,X]of O)X.used||(X.owner.free(),O===T&&F.delete(X),O.delete(Y))}function B(){let $=!1;for(let j of F){if(j.skin){if(j.skin.gpuRevision===j.revision)continue;j.box=j.skin.gpuBounds,j.revision=j.skin.gpuRevision;for(let le of j.sides)for(let ee of le.values())for(let Ne of ee.items)rr(Ne.box,Ne.matrix,j.box);$=!0;continue}let{revision:O,positions:Y,normals:X,indices:J,uvs:ne}=j.mesh;if(O!==j.revision){if(As(O),!(Y instanceof Float32Array)||Y.length!==j.length||X!==void 0!==j.hasNormals||J!==j.indices||ne!==j.uvs)throw TypeError("Dynamic mesh layout changed");Fs(Y,X,j.box);for(let le of j.sides)for(let ee of le.values())for(let Ne of ee.items)rr(Ne.box,Ne.matrix,j.box);j.revision=O,$=!0}}return $}function G($,j,O=!1){for(let{unit:Y,entry:X}of $.maps)O&&Y!==0||U[Y]===X||(e.activeTexture(e.TEXTURE0+Y),X.tex?e.bindTexture(e.TEXTURE_2D,X.tex):X.tex=zf(e,X.owner,X.source,X.srgb,j),U[Y]=X)}function H($,j,O,Y,X=0,J=!1){let ne=$.geometry,le=ne.mesh.indices.length;if(e.frontFace($.side^J?e.CW:e.CCW),$.material.doubleSided?e.disable(e.CULL_FACE):e.enable(e.CULL_FACE),e.bindVertexArray($.vao),e.uniform1i(Y.skinned,ne.skin?1:0),ne.skin&&(e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,ne.bones)),p&&Y===L.u&&(e.uniform1i(Y.movingBones,ne.movingBones?1:0),e.uniform1i(Y.deforming,ne.deforming?1:0),ne.movingBones&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,ne.priorBones))),X!==$.offset){e.bindBuffer(e.ARRAY_BUFFER,$.buffer);for(let ee=0;ee<4;ee++)e.vertexAttribPointer(3+ee,4,e.FLOAT,!1,64,64*X+16*ee);$.offset=X}e.drawElementsInstanced(e.TRIANGLES,le,ne.type,0,j),O.drawCalls++,O.triangles+=j*(le/3)}function re($,j,O,Y){let X=In();X.uploadedBytes=b,b=0;let J=$!==_||$.revision!==N||N===void 0;if(p)for(let K of F)K.movingBones=!1,K.deforming=!K.skin&&K.mesh.revision!==K.revision;J&&C(j,$);let ne=B()||J,le=a&&En(O.m,O.eye,a.height);if(ne||!P||O.m.some((K,ce)=>K!==P[ce])){let K=Ms(O.m),ce=se=>Rs(se,K),q=le&&Ii(le.m,a);m.length=0;for(let se of A){if(Lf(e,se,ce,q,o,X),p&&bi(e,se,X),!se.blend)continue;let Me=O.m;for(let Ae=0;Ae<se.visible;Ae++){let tt=se.order[Ae],bt=tt.box;tt.depth=Me[3]*bt[0]+Me[7]*bt[1]+Me[11]*bt[2]+Me[15],tt.offset=Ae,tt.group=se,m.push(tt)}}m.sort((se,Me)=>Me.depth-se.depth),P=O.m}else if(p)for(let K of A)K.settle&&bi(e,K,X);if(e.enable(e.DEPTH_TEST),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.cullFace(e.BACK),e.colorMask(!0,!0,!0,!0),e.clearDepth(1),U.fill(null),S&&ne&&A.size){k=Fi(r,A),e.bindFramebuffer(e.FRAMEBUFFER,S.target),e.viewport(0,0,s,s),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(S.id),e.uniformMatrix4fv(S.u.camera,!1,k),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.25,1);for(let K of A){if(K.blend)continue;let ce=K.material.alphaMode==="MASK";ce&&G(K,X,!0),e.uniform1i(S.u.textured,ce&&K.mask&1?1:0),e.uniform1f(S.u.opacity,K.material.opacity??1),e.uniform1f(S.u.cutoff,ce?K.material.alphaCutoff??.5:0),H(K,K.count,X,S.u)}e.disable(e.POLYGON_OFFSET_FILL),X.shadowDrawCalls=X.drawCalls,X.shadowTriangles=X.triangles}w&&(e.useProgram(L.id),w(X),X.irradianceBytes&&E?.reset());let ee=L.u;e.useProgram(L.id),e.uniform3fv(ee.sun,r),e.uniform1f(ee.ambient,i),e.uniform1f(ee.sunIntensity,t.sunIntensity);let Ne=l?u(e,L.id,$):void 0;S&&A.size&&(e.activeTexture(e.TEXTURE0+tr.length),e.bindTexture(e.TEXTURE_2D,S.texture),e.uniformMatrix4fv(ee.lightVP,!1,k));function Be(K,ce,q=0,se=!1){let{color:Me=[.8,.8,.8],metallic:Ae=0,roughness:tt=.5,emissive:bt=[0,0,0],normalScale:mt=1,occlusionStrength:ft=1}=K.material;G(K,X),e.uniform1i(ee.mode,K.blend?2:K.material.alphaMode==="MASK"?1:0),e.uniform1f(ee.opacity,K.material.opacity??1),e.uniform1f(ee.cutoff,K.material.alphaCutoff??.5),e.uniform1i(ee.authoredTangent,K.geometry.mesh.tangents?1:0),e.uniform1i(ee.mapMask,K.mask),K.mask&4&&e.uniform1f(ee.normalScale,mt),K.mask&8&&e.uniform1f(ee.occlusionStrength,ft),e.uniform1i(ee.flatNormal,K.geometry.mesh.normals?0:1),e.uniform3fv(ee.baseColor,Me),e.uniform3fv(ee.emission,bt),e.uniform1f(ee.metal,Ae),e.uniform1f(ee.rough,tt),H(K,ce,X,ee,q,se),se||(X.visible+=ce,X.batches++)}if(a){let{width:K,height:ce,bytes:q}=wn(a,e.drawingBufferWidth,e.drawingBufferHeight);X.reflectionBytes=q;let se=g&&Uf(A);if(Y&&!se&&!ne&&!X.irradianceBytes&&g.matches(e.drawingBufferWidth,e.drawingBufferHeight,O.m,O.eye,Ne))X.reflectionReused=!0;else{e.activeTexture(e.TEXTURE0+Ti),v?.width!==K||v.height!==ce?(x.free(),v=Nf(e,x,K,ce)):e.bindFramebuffer(e.FRAMEBUFFER,v.fbo),e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,K,ce),e.clearColor(...t.linearBackground,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniformMatrix4fv(ee.camera,!1,le.m),e.uniform3fv(ee.eye,le.eye),e.uniform1i(ee.mirrorPass,1),p&&(e.uniform2f(ee.pixelSize,1/K,1/ce),e.uniform2f(ee.jitterOffset,0,0));for(let Me of A)Me.mirrorCount&&Be(Me,Me.mirrorCount,Me.mirrorOffset,!0);X.reflectionDrawCalls=X.drawCalls-X.shadowDrawCalls,X.reflectionTriangles=X.triangles-X.shadowTriangles}e.uniform1i(ee.mirrorPass,0),e.uniformMatrix4fv(ee.mirrorVP,!1,le.m),e.activeTexture(e.TEXTURE0+Ti),e.bindTexture(e.TEXTURE_2D,v.texture)}let ge=O.m;E?ge=E.begin(e.drawingBufferWidth,e.drawingBufferHeight,O.m,_!==$):e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.clearColor(...E?t.linearBackground:n,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),E?.prepare(ee),e.uniformMatrix4fv(ee.camera,!1,ge),e.uniform3fv(ee.eye,O.eye);for(let K of A)K.geometry.skin&&(X.gpuSkins+=K.count),K.visible&&!K.blend&&Be(K,K.visible);if(m.length){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1);for(let K=0;K<m.length;){let{group:ce,offset:q}=m[K],se=K+1;for(;se<m.length&&m[se].group===ce&&m[se].offset===q+se-K;)se++;Be(ce,se-K,q),X.transparentDrawCalls++,K=se}e.disable(e.BLEND),e.depthMask(!0)}return e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),E&&(E.end(X),e.bindVertexArray(null)),e.useProgram(null),X.instances=j.length,X.culled=X.instances-X.visible,X.meshes=T.size,X.textures=I.size+R.size,N=$.revision,_=$,g?.commit(e.drawingBufferWidth,e.drawingBufferHeight,O.m,O.eye,Ne),X}function de(){g?.reset(),E?.reset()}return{draw:re,clear:z,resetHistory:de,cache:g}}function Un(e,t={}){if(!e||typeof e.getContext!="function"||typeof e.addEventListener!="function"||typeof e.removeEventListener!="function")throw TypeError("Expected a canvas");if(!t||typeof t!="object"||Array.isArray(t))throw TypeError("Expected stage options");let{background:r=[.02,.025,.035],sun:n=[.45,.85,.4],ambient:i=.3,sunIntensity:o=1,shadows:s=!1,shadowSize:a=1024,skinning:c="gpu",lights:f,environment:l}=t;if(typeof s!="boolean"||Mt(i,"ambient")<0)throw RangeError("Invalid shadows or ambient");if(c!=="gpu"&&c!=="cpu")throw TypeError("Expected gpu or cpu skinning");if(Mt(o,"sunIntensity")<0)throw RangeError("Negative sunIntensity");if(![512,1024,2048,4096].includes(a))throw RangeError("Invalid shadowSize");let u=Mn(t.hdr),h=bn(t.reflection);if(h&&!u)throw RangeError("Reflection requires HDR");let d={sunIntensity:o,hdr:u,reflection:h,shadowSize:a,linearBackground:Ir(r,"background",!0).map(E=>Math.min(16384,E)),skinning:c,lights:f,environment:l,bindLights:An(f),atmosphere:Fn(t.atmosphere,s),irradiance:Ar(t.irradiance),sun:Nn(Ir(n,"sun"),"sun"),ambient:i,shadows:s,background:Ir(r,"background",!0).map(E=>{let M=Math.min(E,16384),T=Math.min(1,M*(2.51*M+.03)/(M*(2.43*M+.59)+.14));return T<.0031308?12.92*T:1.055*T**(1/2.4)-.055})},p=e.getContext("webgl2",{alpha:!1,antialias:!0,depth:!0});if(!p)throw Error("Stage requires WebGL 2");let m=null,y=!1,x=p.isContextLost();function g(E){E.preventDefault(),x=!0,m=null}function v(){x=!1,m=null}e.addEventListener("webglcontextlost",g),e.addEventListener("webglcontextrestored",v);function w(E,M={}){if(y)throw Error("Stage disposed");let T=m?.cache?.reset();if(x||p.isContextLost())return In(!0);if(!E||typeof E.update!="function")throw TypeError("Expected a Scene");if(!M||typeof M!="object"||Array.isArray(M))throw TypeError("Expected a camera");if(!(e.width>0&&e.height>0&&p.drawingBufferWidth>0&&p.drawingBufferHeight>0))throw RangeError("Empty stage dimensions");d.irradiance&&Ar(d.irradiance);let A=_t(M,p.drawingBufferWidth/p.drawingBufferHeight),F=c==="gpu"&&E[Vt]?E[Vt]():E.update();if(!Array.isArray(F))throw TypeError("Expected scene render items");try{m??=Df(p,d);let U=m.draw(E,F,A,T);return p.isContextLost()?In(!0):U}catch(U){if(m?.clear(),m=null,p.isContextLost())return In(!0);throw U}}function b(){y||(y=!0,e.removeEventListener("webglcontextlost",g),e.removeEventListener("webglcontextrestored",v),m?.clear(),m=null)}return{draw:w,dispose:b,resetHistory:()=>m?.resetHistory()}}var Cf=[0,0,0];function nr(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" must have three coordinates");let r=[e[0],e[1],e[2]];if(!r.every(Number.isFinite))throw TypeError(t+" must be finite");return r}function Is(e){if(typeof e!="string"||!e.trim())throw TypeError("Expected nonempty collider id")}function Ss(e,t){let r=[0,0,0];return r[e]=t,r}function Ns(e,t){return e.id<t.id?-1:e.id>t.id?1:0}function Ni(e){let t=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(let s of e)for(let a=0;a<3;a++)t[a]=Math.min(t[a],s.min[a]),r[a]=Math.max(r[a],s.max[a]);if(e.length<=4)return{min:t,max:r,boxes:e};let n=0;for(let s=1;s<3;s++)r[s]-t[s]>r[n]-t[n]&&(n=s);let i=s=>s.min[n]*.5+s.max[n]*.5;e.sort((s,a)=>i(s)-i(a)||Ns(s,a));let o=e.length>>1;return{min:t,max:r,left:Ni(e.slice(0,o)),right:Ni(e.slice(o))}}function Si(e,t,r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e.min[a]-r[a]-t[a],f=e.max[a]+r[a]-t[a];if(n[a]===0){if(c>0||f<0)return 1/0}else{let l=c/n[a],u=f/n[a];if(o=Math.max(o,Math.min(l,u)),s=Math.min(s,Math.max(l,u)),o>s)return 1/0}}return o}function Of(e,t,r,n,i,o){let s=-1/0,a=1/0,c=0,f=-1,l=-1;for(let u=0;u<3;u++){let h=e.min[u]-r[u],d=e.max[u]+r[u];if(!Number.isFinite(h)||!Number.isFinite(d))throw RangeError("Collider expansion overflow");let p=n[u],m=t[u];if(!o){let g=8*Number.EPSILON*Math.max(Math.abs(m),r[u]);Math.abs(m-h)<=g?m=h:Math.abs(m-d)<=g&&(m=d)}if(o&&l<0&&(m===h||m===d)&&(l=u),p===0){if(o?m<h||m>d:m<=h||m>=d)return null;continue}let y=((p>0?h:d)-m)/p,x=((p>0?d:h)-m)/p;if(y>s?(s=y,c=1<<u):y===s&&(c|=1<<u),x<a&&(a=x,f=u),s>i||a<0||(o?s>a:s>=a))return null}if(o){if(s<=0&&l>=0)return{t:0,axis:l,sign:t[l]===e.min[l]?-1:1};if(s<0)return a>i||!Number.isFinite(a)?null:{t:a,axis:f,sign:Math.sign(n[f])};if(!Number.isFinite(s))return null;let u=c&1?0:c&2?1:2;return{t:s,axis:u,sign:-Math.sign(n[u])}}if(a<=0)return null;if(s<0)throw RangeError("Initial overlap with collider "+e.id);return{t:s,axes:c}}var Xt=class{#e=new Map;#t=null;#r={nodesVisited:0,boxesTested:0,rebuilds:0};get size(){return this.#e.size}get stats(){return{...this.#r}}add(t){let r=t?.id;if(Is(r),this.#e.has(r))throw RangeError("Duplicate collider "+r);let n=nr(t.min,"min"),i=nr(t.max,"max");if(n.some((o,s)=>o>=i[s]))throw RangeError("Expected min < max on each axis");return this.#e.set(r,{id:r,min:n,max:i}),this.#t=null,this}remove(t){return Is(t),this.#e.delete(t)?(this.#t=null,!0):!1}clear(){this.#e.clear(),this.#t=null}#n(){this.#r.nodesVisited=this.#r.boxesTested=0,!this.#t&&this.size&&(this.#t=Ni([...this.#e.values()]),this.#r.rebuilds++)}#o(t,r,n,i,o=!1){let s=[],a=this.#r,c=o?r:r.map((l,u)=>l+16*Number.EPSILON*Math.max(Math.abs(t[u]),l));function f(l){if(a.nodesVisited++,l.boxes){for(let m of l.boxes){a.boxesTested++;let y=Of(m,t,r,n,i,o);y&&(y.t<i&&(i=y.t,s.length=0),s.push({...y,box:m}))}return}let u=l.left,h=l.right,d=Si(u,t,c,n,i),p=Si(h,t,c,n,i);p<d&&([u,h]=[h,u],[d,p]=[p,d]),d!==1/0&&d<=i&&f(u),p!==1/0&&p<=i&&f(h)}return this.#t&&Si(this.#t,t,c,n,i)!==1/0&&f(this.#t),s.length>1&&s.sort((l,u)=>Ns(l.box,u.box)),s}raycast(t,r,n=1/0){let i=nr(t,"origin"),o=nr(r,"direction");if(!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Invalid maxDistance");let s=Math.hypot(...o);if(!s||!Number.isFinite(s))throw RangeError("Invalid direction length");for(let f=0;f<3;f++)o[f]/=s;this.#n();let a=this.#o(i,Cf,o,n,!0)[0];if(!a)return null;let c=i.map((f,l)=>f+o[l]*a.t);return c[a.axis]=(a.sign<0?a.box.min:a.box.max)[a.axis],{id:a.box.id,normal:Ss(a.axis,a.sign),point:c,distance:a.t}}#s(t,r,n){let i=t.slice(),o=n.slice(),s=[];for(let a=0;a<3;a++){let c=this.#o(i,r,o,1),f=c.length?c[0].t:1;for(let u=0;u<3;u++)i[u]+=o[u]*f;if(!c.length)break;let l=0;for(let{box:u,axes:h}of c){l|=h;for(let d=0;d<3;d++)if(h&1<<d){let p=-Math.sign(o[d]);i[d]=p<0?u.min[d]-r[d]:u.max[d]+r[d],s.push({id:u.id,normal:Ss(d,p)})}}for(let u=0;u<3;u++)o[u]=l&1<<u?0:o[u]*(1-f);if(!o.some(Boolean))break}return{position:i,contacts:s}}#a(t,r){return this.#o(t,r,[0,-1,0],0).length>0}move(t,r,n,i={}){let o=nr(t,"center"),s=nr(r,"halfExtents"),a=nr(n,"delta");if(s.some(l=>l<=0))throw RangeError("Expected positive halfExtents");if(!i||typeof i!="object"||Array.isArray(i))throw TypeError("Expected move options");let{stepHeight:c=0}=i;if(!Number.isFinite(c)||c<0)throw RangeError("Invalid stepHeight");if(o.some((l,u)=>!Number.isFinite(Math.abs(l)+s[u]+Math.abs(a[u])+(u===1?c:0))))throw RangeError("Movement overflow");this.#n();let f=this.#s(o,s,a);if(c>0&&a[1]<=0&&f.contacts.some(l=>!l.normal[1])&&this.#a(o,s)){let l=this.#s(o,s,[0,c,0]),u=this.#s(l.position,s,[a[0],0,a[2]]),h=this.#s(u.position,s,[0,o[1]-l.position[1]+a[1],0]),d=h.position,p=Math.max(Math.abs(a[0]),Math.abs(a[2]));(d[0]-f.position[0])*(a[0]/p)+(d[2]-f.position[2])*(a[2]/p)>0&&this.#a(d,s)&&(f={position:d,contacts:[...l.contacts,...u.contacts,...h.contacts]})}return{...f,grounded:this.#a(f.position,s)}}};function ks(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function Ps(e){return Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array}function Gf({path:e,times:t,values:r,interpolation:n="LINEAR"}){let i=e==="weights"?r?.length/(t.length*(n==="CUBICSPLINE"?3:1)):e==="rotation"?4:3;if(!Number.isInteger(i)||i<1||i>64)throw RangeError("Invalid morph weight width (expected 1 to 64)");if(!["position","rotation","scale","weights"].includes(e))throw RangeError("Unsupported scene track path");let o=n==="CUBICSPLINE",s=o?i*3:i;if(!o&&n!=="STEP"&&n!=="LINEAR")throw RangeError("Unsupported interpolation");if(!Ps(r)||r.length!==t.length*s)throw RangeError("Invalid key value count");let a=new Float64Array(t.length),c=new Float32Array(r.length);for(let f=0;f<a.length;f++){let l=t[f];if(!Number.isFinite(l)||l<0||f>0&&l<=a[f-1])throw RangeError("Key times must be finite, nonnegative and strictly increasing");a[f]=l;let u=f*s+(o?i:0);for(let h=f*s;h<(f+1)*s;h++){let d=r[h];if(!Number.isFinite(d)||!Number.isFinite(Math.fround(d)))throw RangeError("Invalid key value");if(c[h]=d,e==="scale"&&h>=u&&h<u+i&&(!c[h]||f&&n==="LINEAR"&&Math.sign(c[h])!==Math.sign(c[h-i])))throw RangeError("Scale may not reach or cross zero")}if(e==="rotation"){let h=Math.hypot(c[u],c[u+1],c[u+2],c[u+3]);if(Math.abs(h-1)>.001)throw RangeError("Expected unit rotation quaternion");for(let d=u;d<u+4;d++)c[d]/=h}}return{path:e,time:a,keys:c,width:i,interpolation:n,stride:s}}function Ui({path:e,time:t,keys:r,width:n,interpolation:i,stride:o},s,a){let c=0,f=t.length;for(;f-c>1;){let m=c+f>>1;t[m]<=s?c=m:f=m}let l=i==="CUBICSPLINE",u=c*o+(l?n:0),h=u+o;if(i==="STEP"||f===t.length||s<=t[c]){for(let m=0;m<n;m++)a[m]=r[u+m];return}let d=t[f]-t[c],p=(s-t[c])/d;if(l){let m=p,y=1-m,x=(1+2*m)*y*y,g=m*y*y*d,v=m*m*(3-2*m),w=-m*m*y*d;for(let b=0;b<n;b++)if(a[b]=x*r[u+b]+g*r[u+n+b]+v*r[h+b]+w*r[h-n+b],!Number.isFinite(a[b])||e==="scale"&&a[b]===0)throw RangeError("Singular or non-finite cubic pose");if(e==="rotation"){let b=Math.hypot(a[0],a[1],a[2],a[3]);if(!(b>0))throw RangeError("Cubic rotation collapsed to zero");for(let E=0;E<4;E++)a[E]/=b}return}if(e==="rotation")ks(a,0,r,u,r,h,p);else for(let m=0;m<n;m++)a[m]=(1-p)*r[u+m]+p*r[h+m]}var Ls=Symbol("channels"),Or=Symbol("prepareWeights");function _i(e,t,r){if(r.weights){if(!e[Or])throw RangeError("Missing morph binding "+t);e[Or](t,r.weights)}}function ki(e,t,r){if(!Number.isFinite(e)||typeof r!="boolean")throw RangeError("Invalid playback time or loop flag");if(!r||!t)return Math.min(t,Math.max(0,e));let n=e%t;return n<0&&(n+=t),n===t||n===0?0:n}var qt=class{#e=new Map;#t=0;#r;constructor(t,{name:r=""}={}){if(typeof r!="string"||!Array.isArray(t)||!t.length||t.length>16384)throw TypeError("Expected named scene clip with 1 to 16384 tracks");this.#r=r;let n=1e6;for(let i of t){let{node:o,times:s}=i;if(typeof o!="string"||!o.trim())throw TypeError("Invalid target node");if(!Ps(s)||!s.length||(n-=i.path==="weights"?i.values?.length:s.length*(i.interpolation==="CUBICSPLINE"?3:1))<0)throw RangeError("Invalid key count or exceeded 1000000 keys");let a=Gf(i),c=this.#e.get(o);if(c||(c={tracks:[],patch:{}},this.#e.set(o,c)),Object.hasOwn(c.patch,a.path))throw RangeError("Duplicate animation channel");c.patch[a.path]=new Float32Array(a.width),c.tracks.push(a),this.#t=Math.max(this.#t,a.time[a.time.length-1])}}get duration(){return this.#t}get name(){return this.#r}get[Ls](){return this.#e}seek(t,r,{loop:n=!1}={}){let i=ki(r,this.#t,n);for(let[o,{tracks:s,patch:a}]of this.#e){if(!t.has(o))throw RangeError("Missing animation target "+o);for(let c of s)Ui(c,i,a[c.path]);_i(t,o,a)}for(let[o,{patch:s}]of this.#e)t.set(o,s);return i}};function Vf(e,t,r,n){let i=new Map;for(let[o,s]of r??[]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a={patch:{},parts:new Map};for(let[c,f]of s.parts){if(!f.track&&!n)continue;let l=f.out.slice(),u={base:f.base,from:n?null:f.track,track:null,start:l,out:l.slice(),mixed:l.slice()};a.patch[c]=u.mixed,a.parts.set(c,u)}a.parts.size&&i.set(o,a)}for(let[o,{tracks:s}]of t[Ls]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a=e.get(o),c=i.get(o)??{patch:{},parts:new Map};for(let f of s){let l=f.path;if(l==="weights"&&a.weights?.length!==f.width)throw RangeError("Invalid morph weight width at "+o);if(!c.parts.has(l)){let h=a[l],d=new Float32Array(h);c.parts.set(l,{base:h,from:null,start:d.slice(),out:d,mixed:d.slice()})}let u=c.parts.get(l);u.track=f,c.patch[l]=u.mixed}i.set(o,c)}return i}function Us(e,t,r,n,i){for(let[o,s]of t){if(!e.has(o))throw RangeError("Missing animation target "+o);for(let[a,c]of s.parts){let{from:f,track:l,base:u,start:h,mixed:d}=c;if(l?Ui(l,r,d):d.set(u),i<1){if(f&&Ui(f,n,h),a==="rotation")ks(d,0,h,0,d,0,i);else for(let p=0;p<d.length;p++)if(d[p]=(1-i)*h[p]+i*d[p],a==="scale"&&d[p]===0)throw RangeError("Blended scale is zero")}}_i(e,o,s.patch)}for(let[o,s]of t){e.set(o,s.patch);for(let[a,c]of s.parts)c.out.set(c.mixed),i===1&&(c.from=null,c.track||(s.parts.delete(a),delete s.patch[a]));s.parts.size||t.delete(o)}}function _s(e,t){return ki(e.t+t*e.speed,e.clip.duration,e.loop)}var _n=class{#e;#t;#r;#n;#o=0;#s=0;constructor(t){if(typeof t?.get!="function"||typeof t?.set!="function"||typeof t?.has!="function")throw TypeError("Expected a scene");this.#e=t}get clip(){return this.#t?.clip??null}get time(){return this.#t?.t??0}get fading(){return this.#o<this.#s}get done(){let t=this.#t;return!t||!t.loop&&!this.fading&&(t.speed<0?t.t===0:t.t===t.clip.duration)}play(t,{fade:r=0,speed:n=1,at:i=n<0?t?.duration:0,loop:o=!0}={}){if(!(t instanceof qt))throw TypeError("Expected a SceneClip");if(!Number.isFinite(r)||r<0||!Number.isFinite(n))throw RangeError("Invalid fade or speed");let s=ki(i,t.duration,o),a=Vf(this.#e,t,this.#n,this.fading),c=r&&!this.fading?this.#t:null;return Us(this.#e,a,s,c?.t??0,r?0:1),this.#t={clip:t,t:s,speed:n,loop:o},this.#r=c,this.#n=a,this.#o=0,this.#s=r,this}advance(t){if(!Number.isFinite(t)||t<0)throw RangeError("Expected elapsed seconds");if(!this.#t||!t||this.done)return this;let r=_s(this.#t,t),n=Math.min(this.#o+t,this.#s),i=this.#s?n/this.#s:1,o=this.#r&&i<1?_s(this.#r,t):0;return Us(this.#e,this.#n,r,o,i),this.#o=n,this.#t.t=r,i===1?this.#r=null:this.#r&&(this.#r.t=o),this}stop({restore:t=!1}={}){if(t&&this.#n){for(let[r,n]of this.#n){if(!this.#e.has(r))throw RangeError("Missing animation target "+r);_i(this.#e,r,{weights:n.parts.get("weights")?.base})}for(let[r,n]of this.#n){let i={};for(let[o,s]of n.parts)i[o]=s.base;this.#e.set(r,i)}}return this.#n=this.#t=this.#r=null,this.#s=this.#o=0,this}};var or=1024*1024;function D(e,t,r="invalid value"){if(!e)throw new Error(`GLB ${t}: ${r}`)}function kn(e,t){return D(e!==null&&typeof e=="object"&&!Array.isArray(e),t,"expected object"),e}function ze(e,t){return kn(e,t),D(e.extensions===void 0,t,"unsupported extensions"),e}function Ge(e,t){return D(Array.isArray(e)&&e.length<=1e5,t,"expected array of at most 100000 entries"),e}function kt(e,t,r=4294967295){return D(Number.isSafeInteger(e)&&e>=0&&e<=r,t,"integer out of range"),e}function Ie(e,t,r){return e[kt(t,r,e.length-1)]}function yt(e,t,r,n=!1){return D(Array.isArray(e)&&e.length===t&&e.every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&(!n||i>=0&&i<=1)),r,"invalid vector"),e}function be(e,t){return e===void 0?t:e}function Gr(e,t,r){for(let n of t)D(e[n]===void 0,r+"."+n,"unsupported feature")}function jf(e){D(e instanceof ArrayBuffer&&e.byteLength>=32&&e.byteLength<=128*or,"header","expected ArrayBuffer up to 128 MiB");let t=new DataView(e),r=h=>t.getUint32(h,!0);D(r(0)===1179937895&&r(4)===2&&r(8)===t.byteLength,"header","expected binary glTF 2.0");let n=r(12),i=n+28;D(n%4===0&&n<=8*or&&i<=t.byteLength&&r(16)===1313821514,"JSON chunk");let o=r(i-8);D(o%4===0&&o+i===t.byteLength&&r(i-4)===5130562,"BIN chunk");let s;try{let h=new TextDecoder("utf-8",{fatal:!0});s=JSON.parse(h.decode(new Uint8Array(e,20,n)))}catch{D(!1,"JSON chunk","invalid UTF-8 or JSON")}kn(s,"document");let a=ze(s.asset,"asset");D(a.version==="2.0"&&be(a.minVersion,"2.0")==="2.0","asset.version","expected 2.0"),Gr(s,["cameras"],"document");let c=$f(s);D(Ge(s.buffers,"buffers").length===1,"buffers","expected exactly one embedded buffer");let f=ze(s.buffers[0],"buffers[0]");D(f.uri===void 0,"buffers[0].uri","external buffers unsupported");let l=kt(f.byteLength,"buffers[0].byteLength",o);D(l>0&&o-l<=3,"BIN chunk","invalid buffer length");for(let h=l;h<o;h++)D(t.getUint8(i+h)===0,"BIN padding");let u=Ge(s.bufferViews,"bufferViews").map((h,d)=>{let p="bufferViews["+d+"]",{buffer:m,byteLength:y,byteOffset:x=0,byteStride:g,target:v}=ze(h,p);return D(m===0&&kt(y,p)>0&&kt(x,p)+y<=l,p,"buffer view out of bounds"),g!==void 0&&D(kt(g,p,252)>=4&&g%4===0,p+".byteStride"),D(v===void 0||v===34962||v===34963,p+".target"),{data:new DataView(t.buffer,i+x,y),byteStride:g,target:v}});return{doc:s,views:u,definitions:c}}function Xf(e,t,r,n){let i=192*or;function o(x,g){return i-=x.BYTES_PER_ELEMENT*g,D(i>=0,"geometry","decoded geometry exceeds 192 MiB"),new x(g)}let s=Ge(e.accessors,"accessors").map((x,g)=>{let v="accessors["+g+"]",{type:w,count:b,componentType:E,normalized:M=!1,byteOffset:T=0,bufferView:A}=ze(x,v);Gr(x,["sparse"],v);let{data:F,byteStride:U,target:I}=Ie(t,A,v+".bufferView"),R=w==="SCALAR"&&E!==5126,_=w==="VEC2",N=w==="SCALAR"?1:_?2:w==="VEC4"?4:w==="MAT4"?16:3,P=E===5121||E===5123,k=w==="VEC4"&&P&&M===!1;D(R?(P||E===5125)&&M===!1:["SCALAR","VEC2","VEC3","VEC4","MAT4"].includes(w)&&(E===5126&&M===!1||k||(_||w==="VEC4")&&P&&M===!0),v,"unsupported accessor type or normalization"),D(I===void 0||I===(R?34963:34962),v,"wrong bufferView target");let L=E===5121?1:E===5123?2:4,S=U===void 0?L*N:U;D(kt(b,v)>0&&kt(T,v)%L===0&&(F.byteOffset+T)%L===0,v,"invalid count or alignment"),D(R?U===void 0:S%4===0&&T%4===0,v,"invalid byteStride or attribute alignment"),D(S>=N*L&&T+(b-1)*S+N*L<=F.byteLength,v,"accessor out of bounds"),x.min!==void 0&&yt(x.min,N,v+".min"),x.max!==void 0&&yt(x.max,N,v+".max");let z=o(R?L===4?Uint32Array:Uint16Array:k?L===1?Uint8Array:Uint16Array:Float32Array,b*N),C=2**(8*L)-1,B=-1;for(let G=0,H=0;G<b;G++){let re=T+G*S;for(let de=0;de<N;de++){let $=re+de*L,j=E===5126?F.getFloat32($,!0):L===4?F.getUint32($,!0):L===2?F.getUint16($,!0):F.getUint8($);D(Number.isFinite(j),v,"non-finite component"),R&&D(j!==C,v,"invalid primitive restart index"),(R||k)&&(B=Math.max(B,j)),z[H++]=M?j/C:j}}return{type:w,count:b,out:z,max:B,index:R,joint:k,normalized:M,target:I,byteStride:U}}),a=new Set,c=new Set,f=new Set,l=new Set,u=16e6,h=384*or,d=new Map,p={color:[1,1,1],opacity:1,alphaMode:"OPAQUE",alphaCutoff:.5,metallic:1,roughness:1};function m(x,g){ze(x,g),D(be(x.mode,4)===4,g+".mode","only TRIANGLES supported");let v=ze(x.attributes,g+".attributes");for(let N of Object.keys(v))D(["POSITION","NORMAL","TANGENT","TEXCOORD_0","JOINTS_0","WEIGHTS_0"].includes(N),g+"."+N,"unsupported vertex attribute");let w=Ie(s,v.POSITION,g+".POSITION");D(w.type==="VEC3"&&w.count>=3,g+".POSITION","expected at least three VEC3 positions");let b=x.material===void 0?p:Ie(r,x.material,g+".material");D(!n.has(b)||v.TEXCOORD_0!==void 0,g,"texture requires TEXCOORD_0");let E=v.NORMAL===void 0?null:Ie(s,v.NORMAL,g+".NORMAL"),M=v.TANGENT===void 0?null:Ie(s,v.TANGENT,g+".TANGENT"),T=v.TEXCOORD_0===void 0?null:Ie(s,v.TEXCOORD_0,g+".TEXCOORD_0"),A=x.indices===void 0?null:Ie(s,x.indices,g+".indices");if(E&&(D(E.type==="VEC3"&&E.count===w.count,g+".NORMAL"),!a.has(E))){let N=E.out;for(let P=0;P<N.length;P+=3)D(Math.abs(N[P]*N[P]+N[P+1]*N[P+1]+N[P+2]*N[P+2]-1)<.004,g+".NORMAL","expected unit normals");a.add(E)}if(M&&(D(E&&M.type==="VEC4"&&!M.normalized&&!M.joint&&M.count===w.count,g+".TANGENT","expected NORMAL and a float VEC4 tangent per vertex"),!c.has(M))){let N=M.out;for(let P=0;P<N.length;P+=4)D(Math.abs(Math.hypot(N[P],N[P+1],N[P+2])-1)<=.001&&Math.abs(N[P+3])===1,g+".TANGENT","expected unit tangents with handedness +1 or -1");c.add(M)}T&&D(T.type==="VEC2"&&T.count===w.count,g+".TEXCOORD_0"),A&&D(A.index&&A.max<w.count,g+".indices","invalid index"),D((A?A.count:w.count)%3===0,g,"incomplete triangle");let F;if(v.JOINTS_0!==void 0||v.WEIGHTS_0!==void 0){let N=Ie(s,v.JOINTS_0,g+".JOINTS_0"),P=Ie(s,v.WEIGHTS_0,g+".WEIGHTS_0");if(D(N.joint&&N.count===w.count,g+".JOINTS_0","expected unsigned byte or short VEC4 per vertex"),D(P.type==="VEC4"&&!P.joint&&P.count===w.count,g+".WEIGHTS_0","expected float or normalized unsigned VEC4 per vertex"),!f.has(P)){let L=P.out;for(let S=0;S<L.length;S+=4){let z=L[S]+L[S+1]+L[S+2]+L[S+3];D(L[S]>=0&&L[S+1]>=0&&L[S+2]>=0&&L[S+3]>=0&&Math.max(L[S],L[S+1],L[S+2],L[S+3])<=1&&Math.abs(z-1)<(P.normalized?1e-6:.001),g+".WEIGHTS_0","expected nonnegative weights summing to one")}f.add(P)}let k=v.JOINTS_0+"/"+v.WEIGHTS_0;if(!l.has(k)){u-=w.count,D(u>=0,g,"skin accessor pairs exceed 16000000 vertices");let L=P.out,S=N.out;for(let z=0;z<L.length;z+=4)for(let C=z+1;C<z+4;C++)if(L[C])for(let B=z;B<C;B++)L[B]&&S[B]===S[C]&&D(!1,g+".JOINTS_0","duplicate nonzero joint influence at vertex "+z/4);l.add(k)}F={jointIndices:N.out,weights:P.out,max:N.max}}let U=[v.POSITION,v.NORMAL,v.TANGENT,v.TEXCOORD_0,x.indices].join("/"),I=d.get(U);if(!I){let N=A?A.out:o(w.count<=65535?Uint16Array:Uint32Array,w.count);if(!A)for(let P=0;P<N.length;P++)N[P]=P;I={positions:w.out,indices:N},E&&(I.normals=E.out),M&&(I.tangents=M.out),T&&(I.uvs=T.out),h-=I.positions.byteLength+I.indices.byteLength+(I.normals?.byteLength??0)+(I.tangents?.byteLength??0)+(I.uvs?.byteLength??0),D(h>=0,g,"distinct mesh layouts exceed 384 MiB"),d.set(U,I)}let R=Ge(be(x.targets,[]),g+".targets");D(R.length<=64&&(x.targets===void 0||R.length),g+".targets","expected 1 to 64 morph targets");let _=R.map((N,P)=>{let k=g+".targets["+P+"]",L=Object.keys(ze(N,k));D(L.length,k,"empty morph target");let S={};for(let z of L){D(["POSITION","NORMAL","TANGENT"].includes(z)&&v[z]!==void 0,k,"unsupported or missing base attribute "+z);let C=Ie(s,N[z],k+"."+z);D(C.type==="VEC3"&&C.count===w.count,k,"expected a VEC3 morph delta per vertex"),S[z.toLowerCase()+"s"]=C.out}return S});return{mesh:I,material:b,influences:F,deltas:_}}return{layouts:Ge(e.meshes,"meshes").map((x,g)=>{let v="meshes["+g+"]";ze(x,v);let w=Ge(x.primitives,v+".primitives");D(w.length,v,"empty mesh");let b=w.map((T,A)=>m(T,v+".primitives["+A+"]")),E=-1;for(let T of b){if(!T.influences){E=null;break}E=Math.max(E,T.influences.max)}let M=b[0].deltas.length;return D(b.every(T=>T.deltas.length===M),v,"inconsistent morph target count"),x.weights!==void 0&&(D(M,v+".weights","missing morph targets"),yt(x.weights,M,v+".weights")),{parts:b,maxJoint:E,width:M,weights:x.weights}}),accessors:s}}function qf(e,t,r){let n=e.byteLength;if(t==="image/png")return D(n>=33&&e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(8)===13&&e.getUint32(12)===1229472850,r,"invalid PNG header"),[e.getUint32(16),e.getUint32(20)];D(t==="image/jpeg"&&n>4&&e.getUint16(0)===65496,r,"expected embedded PNG or JPEG");for(let i=2;i+4<n;){for(D(e.getUint8(i++)===255,r,"invalid JPEG marker");i<n&&e.getUint8(i)===255;)i++;if(i+3>n)break;let o=e.getUint8(i++),s=e.getUint16(i);if(D(s>=2&&i+s<=n,r,"invalid JPEG segment"),o===192||o===193||o===194)return D(s>=8,r,"invalid JPEG frame"),[e.getUint16(i+5),e.getUint16(i+3)];if(o===218||o===217)break;i+=s}D(!1,r,"unsupported JPEG frame")}function Wf(e,t,r){let n=33554432,i=128*or,o=Ge(be(e.images,[]),"images").map((l,u)=>{let h="images["+u+"]",{bufferView:d,mimeType:p,uri:m}=ze(l,h);D(m===void 0,h,"image URIs unsupported"),D(r,h,"embedded textures require async loadModel()");let{data:y,byteStride:x,target:g}=Ie(t,d,h+".bufferView");D(x===void 0&&g===void 0,h,"invalid image bufferView"),i-=y.byteLength,D(i>=0,h,"encoded images exceed 128 MiB");let[v,w]=qf(y,p,h);return n-=v*w,D(v&&w&&v<=8192&&w<=8192&&n>=0,h,"image dimensions exceed limits"),{data:y,width:v,height:w,mimeType:p,path:h,id:u}}),s=Ge(be(e.samplers,[]),"samplers");s.forEach((l,u)=>{let h="samplers["+u+"]";ze(l,h),D(be(l.wrapS,10497)===10497&&be(l.wrapT,10497)===10497&&be(l.minFilter,9987)===9987&&be(l.magFilter,9729)===9729,h,"unsupported sampler; expected repeat and linear mipmapped filtering")});let a=Ge(be(e.textures,[]),"textures").map((l,u)=>{let h="textures["+u+"]";return ze(l,h),l.sampler!==void 0&&Ie(s,l.sampler,h+".sampler"),Ie(o,l.source,h+".source")}),c=new Map;return{materials:Ge(be(e.materials,[]),"materials").map((l,u)=>{let h="materials["+u+"]";ze(l,h);let{alphaMode:d="OPAQUE",alphaCutoff:p=.5}=l;D(["OPAQUE","MASK","BLEND"].includes(d),h+".alphaMode","expected OPAQUE, MASK or BLEND"),D(Number.isFinite(p)&&p>=0&&p<=1,h+".alphaCutoff","expected a number in [0, 1]");let m=ze(be(l.pbrMetallicRoughness,{}),h+".pbrMetallicRoughness"),y=yt(be(m.baseColorFactor,[1,1,1,1]),4,h+".baseColorFactor",!0),[x,g]=yt([be(m.metallicFactor,1),be(m.roughnessFactor,1)],2,h+".metallicFactor/roughnessFactor",!0),v=yt(be(l.emissiveFactor,[0,0,0]),3,h+".emissiveFactor",!0),w=be(l.doubleSided,!1);D(typeof w=="boolean",h+".doubleSided");let b={color:y.slice(0,3),opacity:y[3],alphaMode:d,alphaCutoff:p,metallic:x,roughness:g,emissive:v,doubleSided:w},E=[];for(let[M,T]of[[m,"baseColorTexture"],[m,"metallicRoughnessTexture"],[l,"normalTexture"],[l,"occlusionTexture"],[l,"emissiveTexture"]]){if(M[T]===void 0)continue;let A=h+"."+T,F=ze(M[T],A);if(D(be(F.texCoord,0)===0,A,"only TEXCOORD_0 is supported"),T==="normalTexture"){let U=be(F.scale,1);D(Number.isFinite(U)&&Number.isFinite(Math.fround(U)),A+".scale"),b.normalScale=U}if(T==="occlusionTexture"){let U=be(F.strength,1);D(Number.isFinite(U)&&U>=0&&U<=1,A+".strength"),b.occlusionStrength=U}E.push({key:T,image:Ie(a,F.index,A+".index")})}return E.length&&c.set(b,E),b}),bindings:c}}function Hf(e,t){if(e.matrix===void 0){let d=yt(be(e.translation,[0,0,0]),3,t+".translation"),p=yt(be(e.scale,[1,1,1]),3,t+".scale"),m=yt(be(e.rotation,[0,0,0,1]),4,t+".rotation");return D(p.every(y=>Math.fround(y)!==0),t+".scale","zero scale"),D(Math.abs(Math.hypot(...m)-1)<.001,t+".rotation","expected unit quaternion"),{position:d,scale:p,rotation:m}}Gr(e,["translation","rotation","scale"],t+".matrix");let r=yt(e.matrix,16,t+".matrix");D(r[3]===0&&r[7]===0&&r[11]===0&&r[15]===1,t+".matrix","expected affine transform");let n=[0,4,8].map(d=>Math.hypot(r[d],r[d+1],r[d+2]));D(n.every(d=>Math.fround(d)>0&&Number.isFinite(Math.fround(d))),t+".matrix","invalid scale");let i=n.map((d,p)=>r.slice(4*p,4*p+3).map(m=>m/d)),o=(d,p)=>d[0]*p[0]+d[1]*p[1]+d[2]*p[2],[s,a,c]=i;D(Math.max(Math.abs(o(s,a)),Math.abs(o(s,c)),Math.abs(o(a,c)))<1e-5,t+".matrix","shear unsupported");let f=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(o(s,f)<0){n[0]*=-1;for(let d=0;d<3;d++)s[d]*=-1}let l=s[0]+a[1]+c[2],u;if(l>0)u=[a[2]-c[1],c[0]-s[2],s[1]-a[0],1+l];else{let d=s[0]>=a[1]&&s[0]>=c[2]?0:a[1]>=c[2]?1:2,p=(d+1)%3,m=(d+2)%3;u=[0,0,0,i[p][m]-i[m][p]],u[d]=1+2*i[d][d]-l,u[p]=i[d][p]+i[p][d],u[m]=i[d][m]+i[m][d]}let h=Math.hypot(...u);return{position:r.slice(12,15),scale:n,rotation:u.map(d=>d/h)}}function Yf(e,t,r){let n=new Set;return Ge(be(e.skins,[]),"skins").map((i,o)=>{let s="skins["+o+"]",{joints:a,skeleton:c,inverseBindMatrices:f}=ze(i,s);D(Ge(a,s+".joints").length>0&&a.length<=65536&&new Set(a).size===a.length,s+".joints","expected 1 to 65536 unique joints");let l=Ie(t,a[0],s+".joints"),u=Ie(t,be(c,l.root),s+".skeleton");for(let d of a){let p=Ie(t,d,s+".joints");D(p.start>=u.start&&p.start<u.end,s+".skeleton","joints must share a common root under the skeleton")}let h;if(f!==void 0){let d=s+".inverseBindMatrices",p=Ie(r,f,d);if(D(p.type==="MAT4"&&p.count>=a.length&&p.target===void 0&&p.byteStride===void 0,d,"expected tightly packed float MAT4 per joint"),!n.has(p)){try{yi(p.out)}catch(m){throw new Error("GLB "+d+": "+m.message,{cause:m})}n.add(p)}h=p.out.subarray(0,16*a.length)}return{root:l.root,joints:a,inverseBindMatrices:h}})}var ir="KHR_lights_punctual";function Ds(e,t){let r=e.extensions;if(r===void 0)return;let n=Object.keys(kn(r,t+".extensions"));return D(n.length===1&&n[0]===ir,t+".extensions","unsupported extensions"),ze(r[ir],t+".extensions."+ir)}function $f(e){for(let i of["extensionsUsed","extensionsRequired"]){if(e[i]===void 0)continue;let o=Ge(e[i],i);D(o.length===1&&o[0]===ir,i,"unsupported or duplicate extension")}let t=Ds(e,"document");if(!t&&!e.extensionsUsed&&!e.extensionsRequired)return[];D(e.extensionsUsed!==void 0,"extensionsUsed","missing "+ir);let r="extensions."+ir+".lights",n=Ge(t?.lights,r);return D(n.length,r,"empty light list"),n.map((i,o)=>{let s=r+"["+o+"]",{type:a,color:c=[1,1,1],intensity:f=1,range:l,spot:u}=ze(i,s);D(["directional","point","spot"].includes(a),s+".type"),yt(c,3,s+".color",!0),D(Number.isFinite(f)&&Number.isFinite(Math.fround(f))&&f>=0,s+".intensity");let h={type:a,color:c,intensity:f};if(l!==void 0&&(D(a!=="directional"&&Number.isFinite(l)&&Number.isFinite(Math.fround(l))&&Math.fround(l)>0,s+".range"),h.range=l),a==="spot"){let{innerConeAngle:d=0,outerConeAngle:p=Math.PI/4}=ze(u,s+".spot");D(Number.isFinite(d)&&Number.isFinite(p)&&d>=0&&d<p&&p<=Math.PI/2,s+".spot","expected 0 <= innerConeAngle < outerConeAngle <= pi/2"),h.innerConeAngle=d,h.outerConeAngle=p}else Gr(i,["spot"],s);return h})}function Kf(e,t,r,n,i){let o=[],s=Ge(e.nodes,"nodes"),a=new Int32Array(s.length).fill(-1),c=s.map((R,_)=>{let N="nodes["+_+"]";Gr(kn(R,N),["camera"],N);let P=Ds(R,N),k=P&&Ie(i,P.light,N+".extensions."+ir+".light"),L=R.mesh===void 0?null:Ie(t,R.mesh,N+".mesh");R.weights!==void 0&&(D(L?.width,N+".weights","missing morph targets"),yt(R.weights,L.width,N+".weights"));let S=Ge(be(R.children,[]),N+".children");for(let z of S)kt(z,N+".children",s.length-1),D(a[z]===-1,N+".children","multiple parents or repeated child"),a[z]=_;return{layout:L,children:S,light:k,trs:Hf(R,N)}}),f=[];for(let R=0;R<c.length;R++)a[R]===-1&&f.push(R);let l=f.slice(),u=[];for(;l.length;){let R=l.pop(),_=c[R];_.root=a[R]===-1?R:c[a[R]].root,_.start=u.length,_.end=u.push(R);for(let N of _.children)l.push(N)}for(let R of u.reverse())if(a[R]!==-1){let _=c[a[R]];_.end=Math.max(_.end,c[R].end)}D(u.length===c.length,"nodes","cycle in hierarchy");let h=Yf(e,c,r),d=new Map;c.forEach((R,_)=>{if(e.nodes[_].skin===void 0)return;let N="nodes["+_+"].skin",P=Ie(h,e.nodes[_].skin,N);D(R.layout&&R.layout.maxJoint!==null,N,"skin requires a mesh with JOINTS_0 and WEIGHTS_0 for every primitive"),D(R.layout.maxJoint<P.joints.length,N,"JOINTS_0 index out of range"),R.skin=P,d.has(R.root)||d.set(R.root,new Set),d.get(R.root).add(P.root)});let p=1e6,m=Ge(be(e.scenes,[{nodes:f}]),"scenes").map((R,_)=>{let N="scenes["+_+"]",P=Ge(be(ze(R,N).nodes,[]),N+".nodes"),k=new Set;for(let L of P)kt(L,N+".nodes",c.length-1),D(a[L]===-1&&!k.has(L),N,"expected unique root nodes"),k.add(L);for(let L of P){let S=d.get(L);if(S){D((p-=S.size)>=0,N,"too many skin dependencies");for(let z of S)D(k.has(z),N,"skin joints outside scene")}}return P});e.scene!==void 0&&kt(e.scene,"scene",m.length-1);let y=Ie(m,be(n,be(e.scene,0)),"sceneIndex"),x=Array(c.length).fill(null),g=y.slice().reverse(),v=[],w=[],b=new Map,E=1e6,M=16e6,T=384*or,A=1e6,F=65536,U=384*or;function I(R,_,N,P,k,L){let{mesh:S,material:z,influences:C}=P,B={id:R,parent:_,...N,mesh:S,material:z};if(v.push(B),L){let re=S.positions.length/3;E-=re,M-=re*P.deltas.length,T-=S.indices.byteLength+(S.uvs?.byteLength??0)+2*(S.positions.byteLength+(S.normals?.byteLength??0)+(S.tangents?.byteLength??0)),D(E>=0&&M>=0&&T>=0,R,"expanded morph exceeds scene limits"),L.parts.push({spec:B,deltas:P.deltas})}if(!k)return;A-=S.positions.length/3,F-=k.joints.length,U-=S.positions.byteLength+(S.normals?.byteLength??0)+(S.tangents?.byteLength??0)+(S.uvs?.byteLength??0)+S.indices.byteLength,D(A>=0&&F>=0&&U>=0,R,"expanded skin exceeds scene limits");let{jointIndices:G,weights:H}=C;w.push({id:R,skin:k,jointIndices:G,weights:H})}for(;g.length;){let R=g.pop(),{layout:_,children:N,trs:P,skin:k,light:L}=c[R],S=_?.parts??[],z=x[R]="node_"+R;L&&o.push({...L,node:z});let C=a[R]<0?null:x[a[R]];D(v.length+1+(S.length>1?S.length:0)<=1e5,"nodes","expanded scene exceeds 100000 nodes");let B;_?.width&&(B={parts:[],weights:e.nodes[R].weights??_.weights,width:_.width},b.set(z,B)),S.length===1?I(z,C,P,S[0],k,B):(v.push({id:z,parent:C,...P}),S.forEach((G,H)=>I(z+"_primitive_"+H,z,{},G,k,B)));for(let G=N.length-1;G>=0;G--)g.push(N[G])}return{specs:v,nodeIds:x,lights:o,skinBindings:w,morphs:b}}function Cs(e,t,r){let{sceneIndex:n}=ze(t,"options"),{doc:i,views:o,definitions:s}=jf(e),{materials:a,bindings:c}=Wf(i,o,r),{layouts:f,accessors:l}=Xf(i,o,a,c),u=Kf(i,f,l,n,s);return{...u,animations:Jf(i,l,u.nodeIds,f),bindings:c}}function Zf({spec:e,deltas:t}){let r=e.mesh,n=e.mesh={...r,revision:0},i=[];for(let o of["positions","normals","tangents"]){let s=r[o];if(!s||!t.some(c=>c[o]))continue;let a=n[o]=s.slice();i.push({name:o,source:s,output:a,next:s.slice(),offsets:t.map(c=>c[o])})}return{id:e.id,mesh:n,streams:i}}function zs(e,t){e.changed=!1;for(let{name:r,source:n,output:i,next:o,offsets:s}of e.streams){let a=r==="tangents"?4:3;for(let c=0,f=0;c<n.length;c+=a,f+=3){let l=n[c],u=n[c+1],h=n[c+2];for(let d=0;d<t.length;d++){let p=s[d],m=t[d];!p||!m||(l+=p[f]*m,u+=p[f+1]*m,h+=p[f+2]*m)}if(r!=="positions"){let d=Math.hypot(l,u,h);d?(l/=d,u/=d,h/=d):(l=n[c],u=n[c+1],h=n[c+2])}o[c]=l,o[c+1]=u,o[c+2]=h;for(let d=c;d<c+3;d++){if(!Number.isFinite(o[d]))throw RangeError("Morph outside float32 range");o[d]!==i[d]&&(e.changed=!0)}}}}function Bs(e){e.weights.set(e.next);for(let t of e.parts)if(t.changed){for(let r of t.streams)r.output.set(r.next);t.mesh.revision++,t.changed=!1}}var Pi=class extends rt{#e=new Map;constructor(t){super();for(let[r,{parts:n,width:i,weights:o}]of t){let s={parts:n.map(Zf),weights:new Float32Array(i),next:new Float32Array(i)};if(o){s.next.set(o);for(let a of s.parts)zs(a,s.next);Bs(s)}this.#e.set(r,s)}}get(t){let r=super.get(t),n=this.#e.get(t);return n&&(r.weights=n.weights.slice()),r}[Or](t,r){let n=this.#e.get(t);if(!n||!(Array.isArray(r)||r instanceof Float32Array||r instanceof Float64Array)||r.length!==n.weights.length)throw RangeError("Invalid morph weights for "+t);let i=n.ready;for(let o=0;o<r.length;o++){let s=r[o];if(!Number.isFinite(s)||!Number.isFinite(Math.fround(s)))throw RangeError("Invalid morph weight");n.next[o]!==Math.fround(s)&&(i=!1)}for(let o of n.parts)if(!this.has(o.id)||super.get(o.id).mesh!==o.mesh)throw RangeError("Missing morph primitive "+o.id);if(!i){if(n.ready=!1,n.next.set(r),n.weights.every((o,s)=>o===n.next[s]))for(let o of n.parts)o.changed=!1;else for(let o of n.parts)zs(o,n.next);n.ready=!0}return n}set(t,r){if(!r||!Object.hasOwn(r,"weights"))return super.set(t,r);let{weights:n,...i}=r;if(Object.hasOwn(i,"mesh"))throw TypeError("Cannot replace mesh and morph weights together");let o=this[Or](t,n);super.set(t,i);for(let s of o.parts)s.changed&&super.set(s.id,{mesh:s.mesh});return Bs(o),this}remove(t){super.remove(t);for(let r of this.#e.keys())this.has(r)||this.#e.delete(r);return this}};function Os({specs:e,nodeIds:t,lights:r,animations:n,skinBindings:i,morphs:o},s){let a=o.size?new Pi(o):new rt;for(let c of e)a.add(c);for(let{id:c,skin:f,jointIndices:l,weights:u}of i)a.attachSkin(c,{joints:f.joints.map(h=>t[h]),inverseBindMatrices:f.inverseBindMatrices,jointIndices:l,weights:u});return a.update(),{scene:a,nodeIds:t,lights:r,animations:n,dispose:s}}function Gs(e,t={}){return Os(Cs(e,t,!1),()=>{})}async function Pn(e,t={}){let r=Cs(e,t,!0),n=new Map;function i(){for(let o of n.values())o.close();n.clear()}try{let o=new Map;for(let{material:s}of r.specs)for(let{image:a}of r.bindings.get(s)??[])o.has(a)||(D(typeof globalThis.createImageBitmap=="function",a.path,"createImageBitmap unavailable"),o.set(a,new Blob([a.data],{type:a.mimeType})));for(let[s,a]of o){let c=await globalThis.createImageBitmap(a,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(f=>{throw new Error("GLB "+s.path+": image decode failed",{cause:f})});n.set(s.id,c),D(c.width===s.width&&c.height===s.height,s.path,"decoded dimensions differ from header")}for(let[s,a]of r.bindings)for(let{key:c,image:f}of a)n.has(f.id)&&(s[c]=n.get(f.id));return Os(r,i)}catch(o){throw i(),o}}function Jf(e,t,r,n){let i=[],o=1e6,s=16384;for(let[a,c]of Ge(be(e.animations,[]),"animations").entries()){let f="animations["+a+"]",{name:l="",samplers:u,channels:h}=ze(c,f);D(typeof l=="string",f+".name"),D(Ge(h,f+".channels").length>0&&(s-=h.length)>=0,f+".channels","expected 1 to 16384 total channels");let d=Ge(u,f+".samplers").map((y,x)=>{let g=f+".samplers["+x+"]",{input:v,output:w,interpolation:b="LINEAR"}=ze(y,g);D(["LINEAR","STEP","CUBICSPLINE"].includes(b),g,"unsupported interpolation");let E=Ie(t,v,g+".input"),M=Ie(t,w,g+".output");return D(E.type==="SCALAR"&&!E.index&&E.target===void 0&&E.byteStride===void 0,g,"expected tightly packed float times"),D((M.type==="VEC3"||M.type==="VEC4"||M.type==="SCALAR")&&!M.index&&!M.joint&&!M.normalized&&M.target===void 0&&M.byteStride===void 0&&(M.type==="SCALAR"?M.count%(E.count*(b==="CUBICSPLINE"?3:1))===0:E.count*(b==="CUBICSPLINE"?3:1)===M.count),g,"invalid animation output type or count for interpolation"),{times:E.out,values:M.out,interpolation:b,scalar:M.type==="SCALAR"}}),p=[],m=[];for(let[y,x]of h.entries()){let g=f+".channels["+y+"]",{sampler:v,target:w}=ze(x,g),b=Ie(d,v,g+".sampler"),{node:E,path:M}=ze(w,g+".target"),T=Ie(e.nodes,E,g+".target.node");D(T.matrix===void 0,g,"animated node must use TRS"),D(["translation","rotation","scale","weights"].includes(M),g+".target.path","unsupported animation path");let A=b.times.length*(b.interpolation==="CUBICSPLINE"?3:1),F=M==="weights",U=F?n[T.mesh]?.width:M==="rotation"?4:3;D(!F||U,g+".target.path","missing morph targets"),D(F===b.scalar&&b.values.length===A*U,g,"wrong output width"),D((o-=F?b.values.length:A)>=0,g,"animation exceeds 1000000 keys"),(r[E]===null?m:p).push({...b,node:"node_"+E,path:M==="translation"?"position":M})}try{m.length&&new qt(m,{name:l}),p.length&&i.push(new qt(p,{name:l}))}catch(y){throw new Error("GLB "+f+": "+y.message,{cause:y})}}return i}function Rt(e,t,r,n){if(!Number.isSafeInteger(e)||e<t||e>r)throw new RangeError(n+" must be an integer in ["+t+", "+r+"]");return e}function Vr(e,t){if(!e||typeof e!="object"||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw new TypeError(t+" must be an object");return e}function Li(e){if(typeof e!="string"||!e.trim()||e.length>64||e in Object.prototype||e==="prototype")throw new TypeError("Invalid action name");return e}function Ln(e){if(!Number.isFinite(e))throw new TypeError("Expected finite action value");return Math.max(-1,Math.min(1,e))}function Vs(e){let t={},r=Object.keys(Vr(e,"Actions"));Rt(r.length,0,32,"Action count");for(let n of r){let i=Ln(e[Li(n)]);t[n]=(Math.sign(i)*Math.round(Math.abs(i)*32767)||0)/32767}return Object.freeze(t)}function Qf(e,t){let{version:r,ticks:n,names:i,data:o}=Vr(e,"Replay");if(r!==1||e.hz!==t)throw new TypeError("Incompatible replay version or tick rate");if(Rt(n,0,216e3,"Replay ticks"),!Array.isArray(i)||!Array.isArray(o))throw new TypeError("Invalid replay arrays");Rt(i.length,0,32,"Replay channels");let s=[];for(let l of i){if(s.includes(Li(l)))throw new TypeError("Duplicate replay channel");s.push(l)}Rt(o.length,n,n*(1+2*s.length),"Replay data length");let a=new Int16Array(o.length),c=0;function f(l,u){let h=Rt(o[c],l,u,"Replay word "+c);return a[c++]=h,h}for(let l=0;l<n;l++){let u=f(0,s.length),h=0;for(let d=0;d<u;d++){let p=1<<f(0,s.length-1);if(h&p)throw new TypeError("Repeated action in replay tick");h|=p,f(-32767,32767)}}if(c!==o.length)throw new TypeError("Trailing replay data");return{tape:a,channels:s,ticks:n}}var Sr=class{#e;#t;#r;#n;#o=0;#s=0;#a=0;#m;#u;#f=[];#c=0;#h=0;#d=null;#l;#i=null;#p=0;#g;#y=null;#v=!1;#x=!1;#b=!1;#w=!1;constructor({step:t,render:r,hz:n,maxSteps:i=8,capacity:o=3600,playback:s,frames:a=globalThis}={}){if(typeof t!="function"||r!==void 0&&typeof r!="function")throw new TypeError("Expected step and optional render functions");if(this.#e=t,this.#t=r,this.#r=Rt(n===void 0?s?.hz??60:n,1,1e3,"hz"),this.#n=Rt(i,1,1e4,"maxSteps"),this.#m=Rt(o,0,216e3,"capacity"),this.#l=a,s!==void 0){let{tape:c,channels:f,ticks:l}=Qf(s,this.#r);this.#u=c,this.#f=f,this.#d=l}else this.#u=new Int16Array(Math.min(1024,o*65))}get tick(){return this.#o}get hz(){return this.#r}get alpha(){return this.#s}get dropped(){return this.#a}get running(){return this.#v}get paused(){return this.#x}get disposed(){return this.#w}get done(){return this.#d===this.#o}get truncated(){return this.#h<this.#o}#T(){if(this.#w)throw new Error("Runtime disposed")}#E(t){if(this.#o>=this.#m||this.truncated)return;let r=Object.keys(t),n=this.#c+1+2*r.length;if(n>this.#u.length){let o=new Int16Array(Math.min(this.#m*65,Math.max(n,2*this.#u.length)));o.set(this.#u),this.#u=o}let i=this.#c;this.#u[i++]=r.length;for(let o of r){let s=this.#f.indexOf(o);if(s<0){if(this.#f.length===32)return;s=this.#f.push(o)-1}this.#u[i++]=s,this.#u[i++]=Math.round(t[o]*32767)}this.#c=i,this.#h++}#A(){let t={},r=this.#c,n=this.#u[r++];for(let i=0;i<n;i++)t[this.#f[this.#u[r++]]]=this.#u[r++]/32767;return Object.freeze(t)}recording(){return this.#T(),{version:1,hz:this.#r,ticks:this.#h,names:this.#f.slice(),data:Array.from(this.#u.subarray(0,this.#c))}}advance(t,r={}){if(this.#T(),this.#b)throw new Error("Runtime cannot advance recursively");if(!Number.isFinite(t)||t<0||t>Number.MAX_SAFE_INTEGER/this.#r)throw new RangeError("Invalid elapsed seconds");if(this.#x||this.done)return 0;this.#b=!0;let n=this.#o,i=this.#p;try{let o=typeof r=="function",s=this.#d===null&&!o?Vs(r):null,a=this.#s+t*this.#r,c=Math.floor(a+1e-9);this.#s=Math.max(0,a-c);let f=Math.min(c,this.#n);this.#a+=(c-f)/this.#r;for(let l=0;l<f&&!this.done&&i===this.#p;l++){let u=this.#d!==null?this.#A():s??Vs(r(this.#o));if(i!==this.#p)break;this.#e(1/this.#r,u,this.#o),this.#w||(this.#d===null?this.#E(u):(this.#c+=1+2*this.#u[this.#c],this.#h++)),this.#o++}return this.done&&(this.#s=0),i===this.#p&&this.#t?.(this.#s),this.done&&this.stop(),this.#o-n}finally{this.#b=!1}}#F(){this.#p++,this.#y=null,this.#i!==null&&this.#l.cancelAnimationFrame(this.#i),this.#i=null}#R(){if(!this.#v||this.#x||this.#i!==null)return;let t=this.#p;try{this.#i=this.#l.requestAnimationFrame(r=>{if(t===this.#p){this.#i=null;try{if(!Number.isFinite(r))throw new RangeError("Invalid frame timestamp");let n=this.#y===null?0:Math.max(0,r-this.#y)*.001;this.#y=r,this.advance(n,this.#g)}catch(n){throw this.stop(),n}this.#R()}})}catch(r){throw this.stop(),r}}start(t){if(this.#T(),!(this.#v||this.done)){if(t!==void 0&&typeof t!="function")throw new TypeError("Expected an action provider");if(typeof this.#l?.requestAnimationFrame!="function"||typeof this.#l.cancelAnimationFrame!="function")throw new Error("Animation frames unavailable. Use advance() or supply frames.");this.#g=t,this.#v=!0,this.#R()}}stop(){this.#v=!1,this.#g=void 0,this.#F()}pause(){this.#T(),this.#x=!0,this.#F()}resume(){this.#T(),this.#x=!1,this.#R()}dispose(){this.#w||(this.stop(),this.#w=!0,this.#x=!1,this.#e=this.#t=this.#l=this.#u=null,this.#f=[])}};function js({keys:e={},buttons:t={},axes:r={},touch:n={},target:i=globalThis.window,gamepad:o=0,deadzone:s=.15,preventDefault:a=!0}={}){if(!Number.isFinite(s)||s<0||s>=1)throw new RangeError("deadzone must be in [0, 1)");if(Rt(o,0,255,"Gamepad index"),typeof a!="boolean")throw new TypeError("Expected boolean preventDefault");let c=new Set,f=new Map,l={},u=[],h=i?.document,d=!1,p=!0;function m(I){let R=typeof I=="string"?{[I]:1}:Vr(I,"Binding"),_=Object.entries(R);if(!_.length)throw new TypeError("Empty action binding");for(let[N,P]of _)if(l[Li(N)]=0,Ln(P)!==P)throw new RangeError("Action weight outside [-1, 1]");return _}function y(I,R=!1){let _=new Map;for(let[N,P]of Object.entries(Vr(I,"Bindings"))){if(!N.trim()||N.length>64)throw new TypeError("Invalid input code");if(R&&String(Rt(Number(N),0,255,"Control index"))!==N)throw new TypeError("Invalid control index");_.set(N,m(P))}return _}let x=y(e),g=y(t,!0),v=y(r,!0),w=Array.isArray(n)?n.map(({element:I,action:R})=>[I,m(R)]):Object.entries(Vr(n,"Touch targets")).map(([I,R])=>[R,m(I)]),b=new Map;for(let[I,R]of w){b.has(I)||b.set(I,[]);for(let _ of R)b.get(I).push(_)}Rt(Object.keys(l).length,0,32,"Action count");function E(){c.clear();for(let[I,{element:R}]of f)try{R.hasPointerCapture?.(I)&&R.releasePointerCapture(I)}catch{}f.clear()}function M(){if(!d){d=!0,E();for(let[I,R,_]of u)I.removeEventListener(R,_);u.length=0}}function T(I,R,_){if(typeof I?.addEventListener!="function"||typeof I.removeEventListener!="function")throw new TypeError("Expected event target for "+R);I.addEventListener(R,_),u.push([I,R,_])}let A=()=>!d&&p&&!h?.hidden,F=I=>f.delete(I.pointerId);try{T(i,"blur",()=>{p=!1,E()}),T(i,"focus",()=>{p=!0}),h&&T(h,"visibilitychange",E),T(i,"keydown",I=>{!A()||!x.has(I.code)||I.defaultPrevented||I.ctrlKey||I.altKey||I.metaKey||I.target?.isContentEditable||I.target?.closest?.("input,select,textarea,button")||(a&&I.preventDefault(),I.repeat||c.add(I.code))}),T(i,"keyup",I=>c.delete(I.code)),T(i,"pointerup",F),T(i,"pointercancel",F);for(let[I,R]of b){T(I,"pointerdown",_=>{if(!(!A()||_.button!==0||f.size>=32)){a&&_.preventDefault(),f.set(_.pointerId,{element:I,pairs:R});try{I.setPointerCapture?.(_.pointerId)}catch{}}});for(let _ of["pointerup","pointercancel","lostpointercapture"])T(I,_,F)}}catch(I){throw M(),I}function U(){let I={...l};if(!A())return I;function R(_,N){for(let[P,k]of _)I[P]+=N*k}for(let _ of c)R(x.get(_),1);for(let{pairs:_}of f.values())R(_,1);if(g.size||v.size){let _;try{_=i.navigator?.getGamepads?.()?.[o]}catch{}if(_&&_.connected!==!1){for(let[N,P]of g){let k=_.buttons?.[N],L=k?.value??(k?.pressed?1:0);Number.isFinite(L)&&R(P,Math.max(0,Ln(L)))}for(let[N,P]of v){let k=_.axes?.[N];Number.isFinite(k)&&Math.abs(k)>s&&R(P,Math.sign(k)*(Math.min(1,Math.abs(k))-s)/(1-s))}}}for(let _ of Object.keys(I))I[_]=Ln(I[_]);return I}return Object.assign(U,{dispose:M})}var zn=class{#e=new Map;#t=0;#r;#n=Symbol();constructor(t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected a positive byte budget");this.#r=t}get bytes(){return this.#t}get size(){return this.#e.size}get budget(){return this.#r}has(t){return this.#e.has(t)}get(t){let r=this.#e.get(t);if(r)return this.#n!==t&&(this.#e.delete(t),this.#e.set(t,r),this.#n=t),r.resource}add(t,r,n,i){if(this.#e.has(t))throw Error("Resource already resident");if(r==null||typeof i!="function")throw TypeError("Expected a resource and a disposal callback");if(!Number.isSafeInteger(n)||n<1)throw RangeError("Expected a positive resource size");for(;this.size&&this.#t>this.#r-n;)this.delete(this.#e.keys().next().value);return this.#e.set(t,{resource:r,bytes:n,dispose:i}),this.#n=t,this.#t+=n,r}delete(t){let r=this.#e.get(t);return r?(this.#e.delete(t),(Object.is(this.#n,t)||this.#n===t)&&(this.#n=Symbol()),this.#t-=r.bytes,r.dispose(r.resource),!0):!1}clear(){let t=[];for(let r of[...this.#e.keys()])try{this.delete(r)}catch(n){t.push(n)}if(t.length)throw new AggregateError(t,"Resource disposal failed")}};function Ee(e,t,r){if(e)return;let n=new TypeError(t+" "+r);throw n.path=t,n}function sr(e,t,r){Ee(e&&typeof e=="object"&&!Array.isArray(e)&&[null,Object.prototype].includes(Object.getPrototypeOf(e)),t,"must be an object");for(let n of Object.keys(e))Ee(r.includes(n),t+"."+n,"is unknown")}function ar(e,t,r=-1/0,n=1/0){return Ee(Array.isArray(e)&&e.length===3&&Array.from(e).every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&i>=r&&i<=n),t,"must contain three valid components"),[...e]}function el(e,t){return Ee(typeof e=="string"&&e.trim().length>0&&e.length<=128,t,"must be a nonempty ID up to 128 characters"),e}function Bn(e,t,r){return Ee(e.has(t),r,"references an unknown ID"),e.get(t)}function zi(e,t,r,n){let i="$."+t,o=new Map;Ee(Array.isArray(e)&&e.length<=r,i,"must be an array of at most "+r+" items");for(let s=0;s<e.length;s++){let a=e[s],c=i+"["+s+"]",f=el(a?.id,c+".id");Ee(!o.has(f),c+".id","is duplicated"),o.set(f,n(a,c))}return o}function tl(e){sr(e,"$.camera",["eye","target","up","near","far","fov"]);let t=ar(e.eye===void 0?[0,2,6]:e.eye,"$.camera.eye"),r=ar(e.target===void 0?[0,0,0]:e.target,"$.camera.target"),n=ar(e.up===void 0?[0,1,0]:e.up,"$.camera.up"),[i,o,s]=t.map((u,h)=>u-r[h]);Ee(Math.hypot(i,o,s)>1e-6,"$.camera.eye","must differ from target"),Ee(Math.hypot(o*n[2]-s*n[1],s*n[0]-i*n[2],i*n[1]-o*n[0])>1e-6,"$.camera.up","must be independent of view direction");let{near:a=.05,far:c=500,fov:f=Math.PI/3}=e;Ee(Number.isFinite(a)&&a>0,"$.camera.near","must be positive"),Ee(Number.isFinite(c)&&c>a,"$.camera.far","must be beyond near"),Ee(Number.isFinite(f)&&f>0&&f<Math.PI,"$.camera.fov","must be in (0, pi) radians");let l={eye:t,target:r,up:n,near:a,far:c,fov:f};try{_t(l,1)}catch(u){Ee(!1,"$.camera",u.message)}return l}function Xs(e){sr(e,"$",["format","meshes","materials","nodes","camera","lights"]),Ee(e.format==="ag-scene-1","$.format","must be ag-scene-1");let t=tl(e.camera===void 0?{}:e.camera),r=2e6,n=zi(e.meshes,"meshes",4096,(p,m)=>{if(p.type==="box"){sr(p,m,["id","type","size"]);let g=ar(p.size===void 0?[1,1,1]:p.size,m+".size",1e-6);return Ee((r-=24)>=0,m,"exceeds geometry budget"),yn(...g)}Ee(p.type==="sphere",m+".type","must be box or sphere"),sr(p,m,["id","type","radius","segments"]);let{radius:y=1,segments:x=32}=p;return Ee(Number.isFinite(y)&&y>=1e-6&&Number.isFinite(Math.fround(y)),m+".radius","must be positive"),Ee(Number.isInteger(x)&&x>=4&&x<=128,m+".segments","must be an integer in [4,128]"),Ee((r-=(x+1)**2)>=0,m,"exceeds geometry budget"),xn(y,x)}),i=zi(e.materials===void 0?[]:e.materials,"materials",4096,(p,m)=>{sr(p,m,["id","color","metallic","roughness","emissive","doubleSided","alphaMode","opacity","alphaCutoff"]);let{id:y,...x}=p;p.color!==void 0&&(x.color=ar(p.color,m+".color",0,1)),p.emissive!==void 0&&(x.emissive=ar(p.emissive,m+".emissive",0));for(let g of["roughness","metallic","opacity","alphaCutoff"])p[g]!==void 0&&Ee(Number.isFinite(p[g])&&p[g]>=0&&p[g]<=1,m+"."+g,"must be in [0,1]");return p.alphaMode!==void 0&&Ee(["OPAQUE","MASK","BLEND"].includes(p.alphaMode),m+".alphaMode","must be OPAQUE, MASK or BLEND"),p.doubleSided!==void 0&&Ee(typeof p.doubleSided=="boolean",m+".doubleSided","must be boolean"),x}),o=zi(e.nodes,"nodes",1e5,(p,m)=>{sr(p,m,["id","parent","position","rotation","scale","visible","mesh","material","solid"]);let{mesh:y,material:x,solid:g=!1,...v}=p;return Ee(typeof g=="boolean",m+".solid","must be boolean"),y!==void 0&&(v.mesh=Bn(n,y,m+".mesh")),x!==void 0&&(v.material=Bn(i,x,m+".material")),g&&Ee(!!v.mesh,m+".mesh","is required on solid nodes"),{spec:v,path:m,solid:g,children:[]}}),s=[];for(let p of o.values()){let m=p.spec.parent;m==null?s.push(p):Bn(o,m,p.path+".parent").children.push(p)}let a=new rt,c=new Xt;for(let p=0;p<s.length;p++){let{spec:m,path:y,children:x}=s[p];try{a.add(m)}catch(g){Ee(!1,y,g.message)}for(let g of x)s.push(g)}if(s.length!==o.size){let p=new Set(s),m=Array.from(o.values()).find(y=>!p.has(y));Ee(!1,m.path+".parent","belongs to a cycle or its descendants")}a.update();let f=e.lights===void 0?[]:e.lights;Ee(Array.isArray(f)&&f.length<=16,"$.lights","must be an array of at most 16 lights");let l=Array.from(f,(p,m)=>{let y="$.lights["+m+"]";sr(p,y,["type","node","position","direction","color","intensity","range","innerConeAngle","outerConeAngle"]),p.node!==void 0&&Bn(o,p.node,y+".node");let x={...p};for(let g of["position","direction","color"])p[g]!==void 0&&(x[g]=ar(p[g],y+"."+g));try{An([x])}catch(g){Ee(!1,y,g.message)}return x}),u=s.filter(p=>p.solid).map(p=>p.spec.id),h=new WeakMap;function d(){let p=[];for(let m of u){if(!a.has(m))continue;let{mesh:y}=a.get(m);if(!y)continue;let x=a.worldMatrix(m),g=h.get(y);if(!g){let M=[1/0,1/0,1/0],T=[-1/0,-1/0,-1/0];y.positions.forEach((A,F)=>{let U=F%3;M[U]=Math.min(M[U],A),T[U]=Math.max(T[U],A)}),g={center:M.map((A,F)=>(A+T[F])/2),half:M.map((A,F)=>(T[F]-A)/2)},h.set(y,g)}let{center:v,half:w}=g,b=[],E=[];for(let M=0;M<3;M++){let T=x[12+M]+x[M]*v[0]+x[M+4]*v[1]+x[M+8]*v[2],A=Math.abs(x[M])*w[0]+Math.abs(x[M+4])*w[1]+Math.abs(x[M+8])*w[2];b.push(T-A),E.push(T+A),Ee(Number.isFinite(b[M])&&Number.isFinite(E[M])&&b[M]<E[M],o.get(m).path,"has unrepresentable collision bounds")}p.push({id:m,min:b,max:E})}c.clear();for(let m of p)c.add(m)}return d(),{scene:a,physics:c,camera:t,lights:l,rebuildColliders:d}}function Bi({targetFPS:e=60,minScale:t=.5,maxScale:r=1,initialScale:n=r,maxPixels:i=2073600,maxDPR:o=2}={}){function s(b,E){if(!Number.isFinite(b)||b<=0)throw new RangeError(E+" must be finite and positive");return b}let a=1e3/s(e,"targetFPS");if(!Number.isFinite(a)||a>1e3)throw new RangeError("targetFPS must be at least 1");if(s(o,"maxDPR"),!Number.isSafeInteger(i)||i<1)throw new RangeError("maxPixels must be a positive safe integer");if(s(t,"minScale")>s(r,"maxScale"))throw new RangeError("minScale exceeds maxScale");let c,f,l,u,h,d,p,m,y;function x(){d=p=y=0,m=1/0}function g(b=n){if(s(b,"scale"),b<t||b>r)throw new RangeError("scale outside governor limits");c=b,f=l=u=0,h=1200,x()}g();function v(b){if(!Number.isFinite(b)||b<=0)return!1;if(b>=Math.max(250,8*a))return g(c),!1;if(b=Math.min(b,4*a),p+=b,m=Math.min(m,b),y=Math.max(y,b),++d<8)return!1;let E=(p-m-y)/6;x();let M=E*8;f=f?f+(E-f)*(1-Math.exp(-M/200)):E;let T=Math.min(E,f)/a,A=Math.max(E,f)<=a*1.035;if(l=T>1.13?l+Math.min(160,M):0,u=A?u+M:0,l>=280&&c>t)c=Math.max(t,c*Math.max(.8,1/Math.sqrt(T))),h=Math.min(4800,h*1.5);else if(u>=h&&c<r)c=Math.min(r,c*1.06),h=Math.max(1200,h/1.2);else return!1;return l=u=0,!0}function w(b,E,M=1){s(b,"cssWidth"),s(E,"cssHeight");let T=Math.min(o,s(M,"dpr")),A=Math.min(T*c,Math.sqrt(i/b/E)*(c/r),i/Math.max(b,E)*(c/r)),F=Math.max(1,Math.min(i,Math.floor(b*A))),U=Math.max(1,Math.min(Math.floor(i/F),Math.floor(E*A)));return{width:F,height:U,pixelRatio:A}}return{get scale(){return c},get frameMs(){return f},sample:v,reset:g,size:w}}function qs(e){let t=GPUBufferUsage,r=e.createQuerySet({type:"timestamp",count:2}),n=e.createBuffer({size:16,usage:t.QUERY_RESOLVE|t.COPY_SRC}),i={querySet:r,beginningOfPassWriteIndex:0},o={querySet:r,endOfPassWriteIndex:1},s={...i,...o},a=!1,c=Array.from({length:4},()=>{let f=e.createBuffer({size:16,usage:t.MAP_READ|t.COPY_DST}),l=!1;return{first:i,last:o,both:s,get busy(){return l},encode(u){u.resolveQuerySet(r,0,2,n,0),u.copyBufferToBuffer(n,0,f,0,16)},async read(){l=!0;try{if(await f.mapAsync(GPUMapMode.READ),a)return null;let[u,h]=new BigUint64Array(f.getMappedRange()),d=Number(h-u);return d>0&&Number.isSafeInteger(d)?d/1e6:null}catch{return null}finally{!a&&f.mapState==="mapped"&&f.unmap(),l=!1}},destroy(){f.destroy()}}});return{next:()=>a?void 0:c.find(f=>!f.busy),dispose(){if(!a){a=!0;for(let f of c)f.destroy();n.destroy(),r.destroy()}}}}var Ws=`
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
}`;function Di(e){if(e==null)return 0;let{size:t,levels:r,data:n}=e;if(!Number.isInteger(t)||t<8||t>256||t&t-1||!Number.isInteger(r)||r<2||r>16||!(n instanceof Float32Array)||n.length!==6*t*t*(r+1))throw RangeError("Expected a baked environment");for(let i=0;i<n.length;i++)if(!(n[i]>=0&&n[i]<=65504))throw RangeError("Environment channels must be in [0,65504]");return 16*t*t*(r+1)}function rl(e,t){let r=new Uint16Array(t/2),n=new Uint32Array(e.buffer,e.byteOffset,e.length),i=new Float32Array(1),o=new Uint32Array(i.buffer),s=0;for(let a=0;a<e.length;){for(let c=0;c<3;c++,a++)if(e[a]<2**-14)i[0]=.5+e[a],r[s++]=o[0]-1056964608;else{let f=n[a];r[s++]=(f+4095+(f>>13&1)>>13)-114688}r[s++]=15360}return r}function Hs(e,{size:t,levels:r,data:n}){let i=Di({size:t,levels:r,data:n}),o=[2*t,t,r+1],s=e.createTexture({size:o,format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});try{e.queue.writeTexture({texture:s},rl(n,i),{bytesPerRow:t*16,rowsPerImage:t},o);let a=e.createSampler({addressModeU:"repeat",minFilter:"linear",magFilter:"linear"});return{entries:[{binding:7,resource:s.createView({dimension:"2d-array"})},{binding:8,resource:a}],bytes:i,payloadBytes:i,dispose:()=>s.destroy()}}catch(a){throw s.destroy(),a}}var nl=`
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
}`,Ci=Mn;async function Ys(e,t,r){let n=Ci(r);if(!n)return null;let{exposure:i,bloom:o,threshold:s,levels:a,maxBytes:c,taa:f}=n,{occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}=n,m="rgba16float",y=e.createShaderModule({code:nl}),x=e.createSampler({minFilter:"linear",magFilter:"linear"}),g={srcFactor:"one",dstFactor:"one"};function v(B,G,H={}){return e.createRenderPipelineAsync({layout:"auto",vertex:{module:y,entryPoint:"fullscreen"},fragment:{module:y,entryPoint:B,constants:H,targets:[G]}})}let[w,b,E,M]=await Promise.all([v("resolve",{format:t},{exposure:i,bloom:o,occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}),o&&v("reduce",{format:m},{threshold:s}),o&&a>1&&v("expand",{format:m,blend:{color:g,alpha:g}}),f&&v("accumulate",{format:m})]),T=[],A=[],F,U,I,R=0;function _(){I=void 0,R=0}function N(B,G,H,re,de){I&&I[3]*B[3]+I[7]*B[7]+I[11]*B[11]<.8&&_();let[$,j]=jt[R%jt.length],O=$/(16*G),Y=j/(16*H),X=new Float32Array(20);X.set(I??B),X.set([1/G,1/H,O,-Y],16),re(de,X);let J=B.slice();for(let ne=0;ne<16;ne+=4)J[ne]+=2*O*B[ne+3],J[ne+1]+=2*Y*B[ne+3];return J}function P(B,G,H){if(![B,G].every($=>Number.isInteger($)&&$>0&&$<=e.limits.maxTextureDimension2D))throw RangeError("Invalid HDR dimensions");let re=B*G*4,de=re*(f?8:2);if(H?.push([B,G]),o)for(let $=0;$<a&&(B=Math.ceil(B/2),G=Math.ceil(G/2),de+=B*G*8,H?.push([B,G]),!(B===1&&G===1));$++);if(de+re>c)throw RangeError("HDR target exceeds maxBytes");return de}function k(){for(let B of T)B.destroy();T.length=A.length=0,F=U=void 0,_()}function L(B,G,H,re,...de){let $=e.createBindGroup({layout:G.getBindGroupLayout(0),entries:[x,...de].map((j,O)=>({binding:O,resource:j}))});B.push({pipeline:G,group:$,level:H,destination:re})}function S(B,G){if(T[0]?.width===B&&T[0].height===G)return F;let H=[];P(B,G,H),k();try{let re=function(O){let Y=e.createTexture({format:m,size:O,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return T.push(Y),Y.createView()},de=H.map(re);F=de[0];let $=de.length-1;f&&(U=re(H[0]));let j=f?[re(H[0]),re(H[0])]:[F];for(let[O,Y]of j.entries()){let X=[];A.push(X),f&&L(X,M,0,Y,F,j[1-O],U),de[0]=Y;for(let J=0;J<$;J++)L(X,b,J,de[J+1],de[J]);for(let J=$;J>1;J--)L(X,E,J,de[J-1],de[J]);L(X,w,$,null,Y,de[1]??Y)}return F}catch(re){throw k(),re}}function z(B,G,H){let re=A[f?R%2:0];for(let{pipeline:de,group:$,level:j,destination:O}of re){let Y=B.beginRenderPass({timestampWrites:O?void 0:H,colorAttachments:[{view:O??G,loadOp:de===E?"load":"clear",storeOp:"store"}]});Y.setPipeline(de),Y.setBindGroup(0,$),Y.draw(3,1,0,de===M?Math.min(R,jt.length-1):j),Y.end()}return re.length}function C(B){return f?(I=B,Math.min(++R,jt.length)):0}return{taa:f,bytes:P,begin:S,project:N,get motion(){return U},end:z,commit:C,reset:_,dispose:k}}var ea=(e="")=>`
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
`,il=`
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
}`,ol=`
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
}`,sl=e=>ea(e?", reserved:vec2f, viewport:vec2f":"")+(e?ol:"")+`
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
}`,al=`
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
}`;async function cl(e){let t=e.createShaderModule({code:al}),r=["rgba8unorm","rgba8unorm-srgb"];return new Map(await Promise.all(r.map(async n=>[n,await e.createRenderPipelineAsync({layout:"auto",vertex:{module:t,entryPoint:"triangle"},fragment:{module:t,entryPoint:"average",targets:[{format:n}]}})])))}function fl(e,t,r,n){let i=s=>r.createView({baseMipLevel:s,mipLevelCount:1}),o=i(0);for(let s=1;s<r.mipLevelCount;s++){let a=i(s),c=t.beginRenderPass({colorAttachments:[{view:a,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});c.setPipeline(n),c.setBindGroup(0,e.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:o}]})),c.draw(3),c.end(),o=a}}function Ks(e,t){for(let[r,n]of e)for(let[i,o]of n)t.get(r)?.has(i)||o.texture?.destroy()}var ll=["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"],ul=`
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
}`,hl=e=>`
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
  }`,dl=`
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
`,pl=`
  let axis=basis*tangent.xyz;
  if(dot(axis,axis)>0.){tangent=vec4f(normalize(axis),tangent.w);}
  tangent.w*=hand;
`,ml=`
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
`,gl=`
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
}`;function yl(e,t,r,n,i,o,s,a,c,f,l,u){let h=n?.taa&&!s&&!u,d=l&&!u&&!s&&!a;return ea(r?", sunIntensity:f32, lightCount:u32, lights:array<vec4f,48>":"")+`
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
${o&&!s?gl:""}
${i?Ws:""}
${c&&!s?`
@group(0) @binding(14) var<uniform> agFog:array<vec4f,3>;
${ws(o,h)}`:""}
${f&&!s?`
@group(0) @binding(15) var<uniform> agGrid:array<vec4f,2>;
@group(0) @binding(16) var agField:texture_3d<f32>;
@group(0) @binding(17) var agSampler:sampler;
${vs}`:""}
${l&&!s?`
struct MirrorUniform { vp:mat4x4f, settings:vec4f, details:vec4f }
@group(0) @binding(18) var<uniform> mirror:MirrorUniform;
`:""}
${d?`
@group(0) @binding(19) var mirrorMap:texture_2d<f32>;
@group(0) @binding(20) var mirrorSampler:sampler;
${ss}`:""}
${e?ul:""}
${t?"@group(1) @binding(7) var<storage,read> palette:array<mat4x4f>;":""}
@vertex fn vertex(@location(0) position:vec3f,@location(1) direction:vec3f,@location(2) id:u32
  ${e?", @location(3) uv:vec2f, @location(4) axisIn:vec4f":""}
  ${t?", @location(5) joint:vec4u, @location(6) weight:vec4f":""})->Surface {
  var p=position;
  var normal=direction;
  ${e?"var tangent=axisIn;":""}
  ${t?dl:""}
  ${t&&e?pl:""}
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
  ${e?hl(a):""}
  let nv=max(dot(n,v),.0001);
  let f0=mix(vec3f(.04),base,metal);
  var direct=brdf(base,metal,rough,n,v,frame.sun)*vec3f(3.9,3.75,3.55);
  ${o&&!s?"direct*=visibility(s.pos,n);":""}
  ${r?"direct*=frame.sunIntensity;"+ml:""}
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
}`}`)}var Zs=144,cr=80,Js=e=>4*Math.ceil(e/4);function fr(e){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError("Expected finite float32");return e}function Qs(e,t){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" requires three components");return Array.from(e,fr)}function xl(e){if(e<0)throw RangeError("Negative background");e=Math.min(e,16384);let t=Math.min(1,e*(2.51*e+.03)/(e*(2.43*e+.59)+.14));return t<.0031308?12.92*t:1.055*t**(1/2.4)-.055}function vl(e,t,r){let{edited:n,changed:i,records:o}=e,s=new Float64Array(6),a=e.captureDirty;for(let c of t){let{geometry:f,casterStart:l,count:u}=c,h=l+u,d=l,p=h;for(let m=l;m<h;m++){let y=n[m];f.skin||rr(s,o[y].matrix,f.box);let x=f.skin||r(s)?d++:--p;i[x]!==y&&(a=!0,i[x]=y)}c.captureCount=d-l}return a}function bl(e){let t=[];for(let r=0;r<3;r++){let n=1/0,i=-1/0;for(let o=r;o<e.length;o+=3)n=Math.min(n,e[o]),i=Math.max(i,e[o]);t[r]=fr((n+i)/2),t[r+3]=fr((i-n)/2)}return t}function wl(e,t,r,{matrix:n,material:i,mesh:o},s){let a=n[0]*(n[5]*n[10]-n[6]*n[9])-n[4]*(n[1]*n[10]-n[2]*n[9])+n[8]*(n[1]*n[6]-n[2]*n[5]);if(!Math.fround(fr(a)))throw RangeError("Singular world transform");let c=r*(cr/4);e.set(i.color??[.8,.8,.8],c),e[c+3]=i.metallic??0,e.set(i.emissive??[0,0,0],c+4),e[c+7]=i.roughness??.5;for(let f=0;f<3;f++)e[c+8+f]=s.geometry.box[f],e[c+12+f]=s.geometry.box[f+3];t[c+11]=s.index,t[c+15]=s.start,e[c+16]=Math.sign(a),e[c+17]=o.normals?0:1,e[c+18]=i.doubleSided?1:0,e[c+19]=i.alphaMode==="BLEND"?-(i.opacity??1):i.alphaMode==="MASK"&&(i.opacity??1)<(i.alphaCutoff??.5)?1:0}function El(e){if(e===void 0)return null;if(!(e instanceof Map))throw TypeError("Expected LOD map");let t=new Map;for(let[r,n]of e){if(!(r?.positions instanceof Float32Array)||!Array.isArray(n)||!n.length||n.length>2)throw RangeError("Expected one or two LODs per geometry");let i=1/0,o=[];for(let s of n){let a=Math.fround(fr(s?.maxPixels));if(a<=0||a>=i)throw RangeError("Expected decreasing positive LOD thresholds");let{indices:c}=s;if(!(c instanceof Uint16Array||c instanceof Uint32Array)||!c.length||c.length%3)throw RangeError("Expected indexed LOD triangles");for(let f of c)if(f>=r.positions.length/3)throw RangeError("LOD index outside vertex buffer");o.push({maxPixels:a,indices:c}),i=a}t.set(r,o)}return t.size?t:null}async function Dn(e,{background:t=[.02,.025,.035],sun:r=[.45,.85,.4],ambient:n=.3,shadows:i=!1,shadowSize:o=1024,reflection:s,atmosphere:a,irradiance:c,lights:f,environment:l,sunIntensity:u=1,skinning:h="gpu",hdr:d,lods:p,timestamps:m=!1,maxBytes:y=256*1024**2}={}){if(typeof e?.getContext!="function")throw TypeError("Expected canvas");if(l!=null){let{size:S,levels:z,data:C}=l;l={size:S,levels:z,data:C}}if(typeof m!="boolean")throw TypeError("Invalid timestamps");let x=Di(l),g=Ci(d);if(h!=="gpu"&&h!=="cpu")throw RangeError("Expected gpu or cpu skinning");if(fr(u)<0)throw RangeError("Negative sunIntensity");let v=El(p),w=f!==void 0||u!==1,b=w?Br(f):null;if(typeof i!="boolean")throw RangeError("Invalid shadows");if(![512,1024,2048,4096].includes(o))throw RangeError("Invalid shadowSize");let E=i?o*o*4+64:0,M=bn(s);if(M&&!g)throw RangeError("Reflection requires HDR");let T=Fn(a,i),A=Ar(c),F=A&&[...A.size],U=(T?.byteLength??0)+(A?A.data.byteLength+A.uniforms.byteLength:0);if(!Number.isSafeInteger(y)||y<=0)throw RangeError("Invalid maxBytes");if(x+U+E+(M?96:0)>y)throw RangeError("WebGPU stage maxBytes exceeded");let I=[...Qs(t,"background").map(S=>{if(S<0)throw RangeError("Negative background");return g?Math.min(S,16384):xl(S)}),1],R=Qs(r,"sun"),_=Math.hypot(...R);if(!_||fr(n)<0)throw RangeError("Invalid sun or ambient");let N=globalThis.navigator?.gpu,P=await N?.requestAdapter();if(!P)throw Error("WebGPU adapter unavailable");let k=m&&P.features.has("timestamp-query"),L=await P.requestDevice(k?{requiredFeatures:["timestamp-query"]}:void 0);try{let z=function(J,ne,le=!1,ee=!1,Ne=!1){let Be=J?[0,1,2,3,4]:[0,1,2];ne&&Be.push(5,6);let ge=L.createShaderModule({code:yl(J,ne,w,g,x,i,le,ee,T,A,M,Ne)}),K={layout:"auto",primitive:{frontFace:Ne?"cw":"ccw"},vertex:{module:ge,entryPoint:"vertex",buffers:Be.map(ce=>({arrayStride:[12,12,4,8,16,8,16][ce],stepMode:ce===2?"instance":"vertex",attributes:[{shaderLocation:ce,offset:0,format:["float32x3","float32x3","uint32","float32x2","float32x4","uint16x4","float32x4"][ce]}]}))},fragment:{module:ge,entryPoint:"fragment",targets:le?[]:[{format:g?"rgba16float":S,blend:ee?{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}:void 0},...g?.taa&&!Ne?[{format:"rgba16float"}]:[]]},depthStencil:{format:"depth24plus",depthWriteEnabled:!ee,depthCompare:"less"}};return ee?L.createRenderPipeline(K):L.createRenderPipelineAsync(K)},de=function(J=!1,ne=!1){return Array.from({length:h==="gpu"?4:2},(le,ee)=>z(!!(ee&1),ee>=2,J,!1,ne))};if(F?.some(J=>J>L.limits.maxTextureDimension3D))throw RangeError("Irradiance exceeds WebGPU texture limits");let S=N.getPreferredCanvasFormat(),[C,B,G,H,...re]=await Promise.all([Ys(L,S,g??!1),cl(L),L.createComputePipelineAsync({layout:"auto",compute:{module:L.createShaderModule({code:il}),entryPoint:"scatterModels"}}),L.createComputePipelineAsync({layout:"auto",compute:{module:L.createShaderModule({code:sl(v)}),entryPoint:"cull"}}),...de(),...i?de(!0):[],...M?de(!1,!0):[]]),$=M?re.splice(h==="gpu"?-4:-2):null,j=i?re.splice(re.length/2):null,O=x?Hs(L,l):null;if((O?.bytes??0)!==x)throw RangeError("Environment changed during setup");let Y=e.getContext("webgpu");if(!Y)throw Error("WebGPU canvas unavailable");Y.configure({device:L,format:S,alphaMode:"opaque"});let X=new Float32Array(w?220:v?28:24);return w&&(X[24]=u),X.set(R.map(J=>J/_),20),X[23]=n,Tl(e,Y,L,G,H,re,z,B,v,h,b,X,I,y,C,O,j,{fog:T,volume:A,dimensions:F,illuminationBytes:U,shadowSize:o,shadowCost:E,timed:k,mirror:M,captures:$})}catch(S){throw L.destroy(),S}}function Tl(e,t,r,n,i,o,s,a,c,f,l,u,h,d,p,m,y,{fog:x,volume:g,dimensions:v,illuminationBytes:w,shadowSize:b,shadowCost:E,timed:M,mirror:T,captures:A}){let{limits:F,queue:U}=r,I=GPUBufferUsage,R=(V,fe)=>r.createBuffer({size:V,usage:fe|I.COPY_DST});if(M&&80>d)throw RangeError("WebGPU stage maxBytes exceeded");let _=M?qs(r):null,N=R(u.byteLength,I.UNIFORM),P=T?.cache?vn():null,k=p?.taa&&R(80,I.UNIFORM),L=y||A,S=T&&new Float32Array(24),z=T&&R(96,I.UNIFORM),C=T&&R(u.byteLength,I.UNIFORM),B=T&&r.createSampler({minFilter:"linear",magFilter:"linear"}),G,H,re;function de({width:V,height:fe}){G?.width===V&&G.height===fe||(G?.destroy(),H?.destroy(),G=r.createTexture({size:[V,fe],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),H=r.createTexture({size:[V,fe],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),re=G.createView(),q&&(q.renderGroups=o.map(q.bindRender)))}let $=y&&r.createTexture({size:[b,b],format:"depth24plus",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),j=$?.createView(),O=y&&R(64,I.UNIFORM),Y=[...m?.entries??[]];y&&Y.push({binding:9,resource:{buffer:O}},{binding:10,resource:j},{binding:11,resource:r.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"})});let X=x&&R(x.byteLength,I.UNIFORM);x&&(Y.push({binding:14,resource:{buffer:X}}),U.writeBuffer(X,0,x));let J=g&&R(32,I.UNIFORM),ne=g&&r.createTexture({dimension:"3d",size:v,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});g&&Y.push({binding:15,resource:{buffer:J}},{binding:16,resource:ne.createView()},{binding:17,resource:r.createSampler({minFilter:"linear",magFilter:"linear"})});let le,ee=r.lost.then(()=>{P?.reset(),_?.dispose(),Be=!0}),Ne=(m?.payloadBytes??0)+(x?.byteLength??0),Be=!1,ge=!1,K=0,ce,q,se,Me,Ae,tt=0,bt=0,mt=!1,ft=new Map,gt=[],wt=[],Kt=0,Nt=new Map,Jr=r.createSampler({addressModeU:"repeat",addressModeV:"repeat",minFilter:"linear",mipmapFilter:"linear",magFilter:"linear"}),Gt=0;function gr(V){let{source:fe,width:ue,height:te}=V,ie=[ue,te],he=r.createTexture({size:ie,format:V.format,mipLevelCount:V.levels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});if(V.texture=he,typeof ImageData<"u"&&fe instanceof ImageData){if(!(fe.data instanceof Uint8ClampedArray))throw TypeError("Expected RGBA8 ImageData");U.writeTexture({texture:he},fe.data,{bytesPerRow:4*ue},ie)}else U.copyExternalImageToTexture({source:fe},{texture:he,premultipliedAlpha:!1},ie);V.view=he.createView(),Ae+=4*ue*te}function Zt(V){let{maps:fe,settings:ue,geometry:te,variant:ie}=V,he=[];if(fe){V.params=R(ue.byteLength,I.UNIFORM),Ue(V.params,ue);let xe=fe.find(Boolean);he.push({binding:0,resource:{buffer:V.params}},{binding:1,resource:Jr},...fe.map((we,Xe)=>({binding:Xe+2,resource:(we??xe).view})))}te.skin&&(he.push({binding:7,resource:{buffer:te.palette}}),k&&he.push({binding:8,resource:{buffer:te.priorPalette}})),A&&!V.blend&&(V.captureGroup=r.createBindGroup({layout:A[ie].getBindGroupLayout(1),entries:he.filter(xe=>xe.binding!==8)})),y&&!V.blend&&(V.casterGroup=r.createBindGroup({layout:y[ie].getBindGroupLayout(1),entries:he.filter(xe=>xe.binding<=2||xe.binding===7)})),V.group=r.createBindGroup({layout:o[ie].getBindGroupLayout(1),entries:he})}function Pr(V){let{skin:fe}=V,ue=fe.gpuPalette;if(V.palette){if(V.changed){let te=V.lastPose,ie=0,he=ue.length;for(;ie<he&&ue[ie]===te[ie];)ie++;if(ie===he)return;for(;ue[he-1]===te[he-1];)he--;let xe=Math.floor(ie/16)*64,we=Math.ceil(he/16)*64-xe;U.writeBuffer(V.palette,xe,ue.buffer,xe,we),tt+=we,Ae+=we,te.set(ue)}}else{let te=new Uint16Array(fe.indices),ie=new Float32Array(fe.weights);V.joints=R(te.byteLength,I.VERTEX),V.weights=R(ie.byteLength,I.VERTEX),V.palette=R(ue.byteLength,I.STORAGE|(k?I.COPY_SRC:0)),k&&(V.priorPalette=R(ue.byteLength,I.STORAGE)),V.lastPose=new Float32Array(ue.length),Ue(V.joints,te),Ue(V.weights,ie),Ue(V.palette,ue),tt+=ue.byteLength,V.lastPose.set(ue)}}function yr(){if(ge||Be)throw Error(ge?"WebGPU stage disposed":"WebGPU device lost")}function nt(V){if(V>d)throw RangeError("WebGPU stage maxBytes exceeded")}function Ue(V,fe){U.writeBuffer(V,0,fe),Ae+=fe.byteLength}function Qr(V){V.palette?.destroy(),V.priorPalette?.destroy(),V.joints?.destroy(),V.weights?.destroy(),V.position.destroy(),V.normal?.destroy(),V.uv?.destroy(),V.tangent?.destroy();for(let fe of V.levels)fe.buffer.destroy()}function en(V,fe,ue){if(q?.count===V&&q?.n===fe&&q.capacity===ue||(p?.reset(),q?.details?.destroy(),q?.models.destroy(),q?.priorModels?.destroy(),q?.objects.destroy(),q?.casterIDs?.destroy(),q?.ids.destroy(),q?.args.destroy(),q=null,!V))return;let te=R(V*cr,I.STORAGE),ie=R(V*64,I.STORAGE|(k?I.COPY_SRC:0)),he=k?R(V*64,I.STORAGE):null,xe=R(ue*4,I.STORAGE|I.VERTEX),we=R(fe*20,I.STORAGE|I.INDIRECT|I.COPY_SRC),Xe=c?R(fe*16,I.STORAGE):null;function pe(je,Oe,Ke=[]){return r.createBindGroup({layout:je.getBindGroupLayout(0),entries:[...Ke,...Oe.map(([vr,it])=>({binding:vr,resource:{buffer:it}}))]})}let lt=T?[...Y,{binding:18,resource:{buffer:z}}]:Y,De=(je,Oe)=>(!T||re)&&pe(je,[[0,N],[1,te],[4,ie],...k?[[12,k],[13,he]]:[]],T&&Oe<4?[...lt,{binding:19,resource:re},{binding:20,resource:B}]:Y);q={objects:te,details:Xe,capacity:ue,detailData:c?new Float32Array(fe*4):null,ids:xe,args:we,count:V,n:fe,models:ie,priorModels:he,matrices:new Float32Array(V*16),patches:new Uint32Array(V),edited:new Uint32Array(V),changed:new Uint32Array(V),data:new Float32Array(V*cr/4),records:new Array(V),commands:new Uint32Array(fe*5),patchGroup:pe(n,[[0,xe],[1,ie]]),computeGroup:pe(i,[[0,N],[1,te],[2,we],[3,xe],[4,ie],...Xe?[[5,Xe]]:[]]),captureGroups:A?.map(je=>pe(je,[[0,C],[1,te],[4,ie]],lt)),casterIDs:L&&R(V*4,I.VERTEX),casterGroups:y?.map(je=>pe(je,[[1,te],[4,ie],[9,O]])),bindRender:De,renderGroups:o.map(De)}}function xr(V,fe,ue,te,ie){let he=0,xe=0;for(let we=1;we<=ie;we++){if(we<ie&&(te[we]===te[we-1]+1||xe>=63))continue;let Xe=te[he]*ue,pe=(te[we-1]+1)*ue-Xe;U.writeBuffer(V,Xe,fe.buffer,Xe,pe),Ae+=pe,he=we,xe++}}let Z=0;function ve(V,fe){let ue=V.length;if(ue*Zs>Math.min(F.maxStorageBufferBindingSize,F.maxBufferSize)||Math.ceil(ue/64)>F.maxComputeWorkgroupsPerDimension)throw RangeError("WebGPU instance limit exceeded");let te=fe+ue*(Zs+(k?64:0)+(L?8:4));nt(te);let ie=new Map,he=[],xe=[],we=new Map,Xe=new Map,pe=[];function lt(W,ae){if(!W)return null;let oe=ae?"rgba8unorm-srgb":"rgba8unorm",Te=we.get(W);if(Te||we.set(W,Te=new Map),Te.has(oe))return Te.get(oe);let Ce=W.naturalWidth??W.videoWidth??W.width,ke=W.naturalHeight??W.videoHeight??W.height;if(![Ce,ke].every(Fe=>Number.isInteger(Fe)&&Fe>0&&Fe<=F.maxTextureDimension2D))throw RangeError("Invalid material texture dimensions");let Q=1+Math.floor(Math.log2(Math.max(Ce,ke)));for(let Fe=0;Fe<Q;Fe++)te+=4*Math.max(1,Ce>>Fe)*Math.max(1,ke>>Fe);nt(te);let me=Nt.get(W)?.get(oe)??{levels:Q,format:oe,source:W,width:Ce,height:ke,id:++Gt};return Te.set(oe,me),me}let De=0;for(let W of V){let{material:ae}=W,oe=f==="gpu"?W.skin:null,Te=oe?.source??W.mesh,Ce=oe??Te;if(oe){if(!oe.gpuReady)throw RangeError("Unsupported WebGPU skin palette or bounds; use cpu skinning");De++}let ke=ae.alphaMode==="BLEND",Q=ie.get(Ce),me=ft.get(Ce);if(!Q){let{positions:qe,normals:ye,indices:Pe}=Te,He=me?.levels??[{indices:Pe},...c?.get(W.skin?.source??Te)??[]].map(({indices:br,maxPixels:wr})=>({indices:br,maxPixels:wr}));for(let br of He){let wr=Js(br.indices.byteLength);if(wr>F.maxBufferSize)throw RangeError("WebGPU index buffer limit exceeded");te+=wr}if(qe.byteLength>F.maxBufferSize)throw RangeError("WebGPU geometry limit exceeded");if(te+=qe.byteLength+(ye?.byteLength??0),nt(te),oe){if(oe.weights.length*4>F.maxBufferSize||oe.gpuPalette.byteLength>F.maxStorageBufferBindingSize)throw RangeError("WebGPU skin buffer limit exceeded");te+=oe.vertices*24+oe.gpuPalette.byteLength*(k?2:1),nt(te)}let Je=oe?.gpuRevision??Te.revision,ht=!me||me.version!==Je;Q={...me,mesh:Te,changed:ht,levels:He,version:Je,skin:oe,box:oe?oe.gpuBounds:ht?bl(qe):me.box,groups:new Map,mapped:!1},ie.set(Ce,Q)}let Fe="",Ze,Et;if(ae.baseColorTexture||ae.normalTexture||ae.metallicRoughnessTexture||ae.occlusionTexture||ae.emissiveTexture){if(!Te.uvs)throw TypeError("WebGPU material textures require UV0");if(!Q.mapped){let ye=Te.uvs.length*8;if(ye>F.maxBufferSize)throw RangeError("WebGPU tangent buffer limit exceeded");te+=Te.uvs.byteLength+ye,nt(te),Q.mapped=!0}let qe=Xe.get(ae);qe?{key:Fe,maps:Ze,settings:Et}=qe:(Ze=ll.map((ye,Pe)=>lt(ae[ye],Pe===0||Pe===4)),Et=new Float32Array(8),Et.set([0,ae.normalScale??1,ae.occlusionStrength??1,ke?1:ae.opacity??1,ae.alphaMode==="MASK"?ae.alphaCutoff??.5:0]),new Uint32Array(Et.buffer)[0]=Ze.reduce((ye,Pe,He)=>Pe?ye|1<<He:ye,0),Fe=Ze.map(ye=>ye?.id).join(",")+"/"+Et.subarray(1,5).join(","),qe={key:Fe,maps:Ze,settings:Et},Xe.set(ae,qe))}ke&&(Fe="blend/"+Fe);let st=Q.groups.get(Fe);if(!st){te+=Et?.byteLength??0,nt(te);let qe=me?.groups.get(Fe);st={geometry:Q,maps:Ze,settings:Et,blend:ke,variant:(Ze?1:0)+(oe?2:0)+(ke?4:0),index:0,count:0,params:qe?.params,group:qe?.group,casterGroup:qe?.casterGroup,captureGroup:qe?.captureGroup},Q.groups.set(Fe,st)}if(ke){let qe=new Float32Array(6);rr(qe,W.matrix,Q.box),st={geometry:Q,maps:Ze,variant:st.variant,binding:st,box:qe,count:0},xe.push(st)}st.count||(te+=Q.levels.length*(c?56:40),nt(te),he.push(st)),te+=(Q.levels.length-1)*4,st.count++,pe.push(st)}let je=0,Oe=0,Ke=0;for(let W of he)W.index=Ke,W.start=Oe,W.casterStart=je,je+=W.count,W.cursor=W.casterStart,Ke+=W.geometry.levels.length,Oe+=W.count*W.geometry.levels.length;if(nt(te+Math.max(0,K-20*Ke)),se=null,mt=!1,en(ue,Ke,Oe),ue){let{data:W,records:ae,objects:oe,matrices:Te,models:Ce,patches:ke,edited:Q,changed:me}=q;if(y){let ye=V.map((Pe,He)=>{let Je=pe[He];if(Je.box)return Je;let ht=new Float32Array(6);return rr(ht,Pe.matrix,Je.geometry.box),{box:ht}});Ue(O,Fi(u.subarray(20,23),[{items:ye}]))}let Fe=new Uint32Array(W.buffer),Ze=0,Et=0,st=0;for(let ye=0;ye<ue;ye++){let Pe=V[ye],He=ae[ye],Je=pe[ye],ht=ye*(cr/4),br=!Je.geometry.changed&&Fe[ht+15]===Je.start&&Fe[ht+11]===Je.index;if(br&&He===Pe)continue;k&&(He?.id!==Pe.id||He?.mesh!==Pe.mesh||He?.material!==Pe.material||Je.geometry.changed&&!Je.geometry.skin)&&p.reset();let wr=W[ye*(cr/4)+16];wl(W,Fe,ye,Pe,Je),(!br||He?.mesh!==Pe.mesh||He.material!==Pe.material||W[ye*(cr/4)+16]!==wr)&&(me[Et++]=ye),He?.matrix!==Pe.matrix&&(Te.set(Pe.matrix,ye*16),(!Ze||Q[Ze-1]!==ye-1)&&st++,Q[Ze++]=ye),ae[ye]=Pe}xr(oe,W,cr,me,Et);let qe=1+Ze*17;if(st>16&&qe<=ke.length){ke[0]=Z=Ze;let ye=new Uint32Array(Te.buffer);for(let Pe=0;Pe<Ze;Pe++){let He=Q[Pe],Je=1+Pe*17;ke[Je]=He;for(let ht=0;ht<16;ht++)ke[Je+1+ht]=ye[He*16+ht]}Ue(q.ids,ke.subarray(0,qe))}else xr(Ce,Te,64,Q,Ze);if(L){for(let ye=0;ye<ue;ye++)Q[pe[ye].cursor++]=ye;T?q.captureDirty=!0:Ue(q.casterIDs,Q)}}try{let W;for(let ae of we.values())for(let oe of ae.values())oe.texture||(gr(oe),oe.levels>1&&(W??=r.createCommandEncoder(),fl(r,W,oe.texture,a.get(oe.format))));W&&U.submit([W.finish()])}catch(W){throw Ks(we,Nt),W}Ks(Nt,we),Nt=we;for(let[W,ae]of ft){let oe=ie.get(W);for(let[Te,Ce]of ae.groups)oe?.groups.has(Te)||Ce.params?.destroy();oe||Qr(ae)}let vr=!1,it=q?.detailData,ut=it&&new Uint32Array(it.buffer);for(let W of he){let ae=W.geometry.levels;for(let oe=0;oe<ae.length;oe++)q.commands[5*(W.index+oe)]=ae[oe].indices.length;if(it){let oe=W.index*4,Te=ae[1]?.maxPixels??-1,Ce=ae[2]?.maxPixels??-1;(it[oe]!==Te||it[oe+1]!==Ce||ut[oe+2]!==W.count)&&(it[oe]=Te,it[oe+1]=Ce,ut[oe+2]=W.count,vr=!0)}}vr&&Ue(q.details,it);for(let W of ie.values()){let{mesh:ae,skin:oe}=W;oe&&Pr(W);let{positions:Te,normals:Ce}=ae;if(W.mapped?W.uv?!oe&&W.changed&&ae.tangents&&Ue(W.tangent,ae.tangents):(W.uv=R(ae.uvs.byteLength,I.VERTEX),Ue(W.uv,ae.uvs),W.tangent=R(ae.uvs.length*8,I.VERTEX),ae.tangents&&Ue(W.tangent,ae.tangents)):W.uv&&(W.uv.destroy(),W.tangent.destroy(),W.uv=W.tangent=null),!W.position){W.position=R(Te.byteLength,I.VERTEX),Ce&&(W.normal=R(Ce.byteLength,I.VERTEX));for(let ke of W.levels){let{indices:Q}=ke,me=Js(Q.byteLength);if(ke.buffer=R(me,I.INDEX),me===Q.byteLength)Ue(ke.buffer,Q);else{let Fe=new Uint16Array(Q.length+1);Fe.set(Q),Ue(ke.buffer,Fe)}}}(oe?!ft.has(oe):W.changed)&&(Ue(W.position,Te),Ce&&Ue(W.normal,Ce))}let ot=0;for(let W of he){let ae=W.binding??W,oe=ae.variant;ae.blend&&(ot+=W.geometry.levels.length,o[oe]||(o[oe]=s(!!W.maps,!!W.geometry.skin,!1,!0),q.renderGroups[oe]=q.bindRender(o[oe],oe))),(ae.maps||ae.geometry.skin)&&!ae.group&&Zt(ae),W.binding&&(W.group=ae.group)}return wt=xe,Kt=ot,bt=De,ft=ie,gt=xe.length?he.filter(W=>!W.binding):he,te-fe}function _e(V,fe,ue=gt){let te=fe==="shadow",ie=fe==="capture",he=te||ie,xe=te?y:ie?A:o,we=te?q.casterGroups:ie?q.captureGroups:q.renderGroups,Xe;for(let pe of ue){let lt=ie?pe.captureCount:pe.count;if(!lt)continue;let De=pe.geometry,je=xe[pe.variant];if(Xe!==je&&(V.setPipeline(je),V.setBindGroup(0,we[pe.variant]),Xe=je),pe.group&&V.setBindGroup(1,te?pe.casterGroup:ie?pe.captureGroup:pe.group),De.skin){let Oe=pe.maps?5:3;V.setVertexBuffer(Oe,De.joints),V.setVertexBuffer(Oe+1,De.weights)}pe.maps&&(V.setVertexBuffer(3,De.uv),V.setVertexBuffer(4,De.tangent)),V.setVertexBuffer(0,De.position),V.setVertexBuffer(1,De.normal??De.position);for(let Oe=0;Oe<(he?1:De.levels.length);Oe++){let Ke=De.levels[Oe];V.setVertexBuffer(2,he?q.casterIDs:q.ids,(he?pe.casterStart:pe.start+Oe*pe.count)*4,pe.count*4),V.setIndexBuffer(Ke.buffer,Ke.indices instanceof Uint16Array?"uint16":"uint32"),ie&&(Jt++,ci+=Ke.indices.length*lt/3),he?V.drawIndexed(Ke.indices.length,lt):V.drawIndexedIndirect(q.args,(pe.index+Oe)*20)}}}let Jt=0,ci=0,To=0,tn=!1;function vc(V,fe={}){yr();let ue=P?.reset(),{width:te,height:ie}=e;if(![te,ie].every(Q=>Number.isInteger(Q)&&Q>0&&Q<=F.maxTextureDimension2D))throw RangeError("Invalid canvas dimensions");if(g&&(Ar(g),v.some((Q,me)=>Q!==g.size[me])))throw RangeError("Irradiance dimensions changed");let he=p?.bytes(te,ie)??0,xe=T&&wn(T,te,ie),we=T?xe.bytes+96+u.byteLength:0,Xe=(_?80:0)+w+E+we+te*ie*4+u.byteLength+(k?80:0)+he+(m?.bytes??0);nt(Xe);let{m:pe,eye:lt}=_t(fe,te/ie),De=f==="gpu"?V[Vt]():V.update(),je=l?.(V);je&&(u.set(je,28),new Uint32Array(u.buffer)[25]=je.length/12),Ae=Z=tt=0,Jt=ci=0,se!==V&&p?.reset();let Oe=se!==V||Me!==V.revision;if(!Oe){for(let[Q,me]of ft)if((me.skin?.gpuRevision??Q.revision)!==me.version){Oe=!0;break}}if(Oe){try{To=ve(De,Xe),tn=!!y}catch(Q){throw q&&q.records.fill(void 0),se=null,mt=!1,Q}se=V,Me=V.revision}else nt(Xe+To+Math.max(0,K-20*(q?.n??0)));(ce?.width!==te||ce.height!==ie)&&(ce?.destroy(),ce=r.createTexture({size:[te,ie],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT})),c&&(u[26]=te,u[27]=ie);let Ke=0;g&&le!==g.revision&&(Ue(J,g.uniforms),U.writeTexture({texture:ne},g.data,{bytesPerRow:v[0]*4,rowsPerImage:v[1]},v),Ke=g.data.byteLength,Ae+=Ke,le=g.revision,p?.reset()),T&&de(xe);let vr=p?.begin(te,ie),it=!!ue&&!Oe&&!tn&&!Ke&&P.matches(te,ie,pe,lt,je);if(u.set(k?p.project(pe,te,ie,Ue,k):pe),u.set(lt,16),new Uint32Array(u.buffer)[19]=De.length,Ue(N,u),T&&!it){let Q=En(pe,lt,T.height);if(q&&(q.captureDirty||Q.m.some((me,Fe)=>me!==S[Fe]))){let me=Ii(Q.m,T);vl(q,gt,me)&&Ue(q.casterIDs,q.changed),q.captureDirty=!1}S.set(Q.m),S.set([T.height,T.strength,T.roughness,T.distortion,T.tolerance,T.clipBias],16),Ue(z,S),u.set(Q.m),u.set(Q.eye,16),Ue(C,u)}let ut=r.createCommandEncoder(),ot=_?.next();if(q){if(Ue(q.args,q.commands),Z){let me=ut.beginComputePass(ot&&{timestampWrites:ot.first});me.setPipeline(n),me.setBindGroup(0,q.patchGroup),me.dispatchWorkgroups(Math.ceil(Z/64)),me.end()}let Q=ut.beginComputePass(ot&&!Z?{timestampWrites:ot.first}:void 0);Q.setPipeline(i),Q.setBindGroup(0,q.computeGroup),Q.dispatchWorkgroups(Math.ceil(De.length/64)),Q.end()}let W=q&&tn;if(W){let Q=ut.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:j,depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});_e(Q,"shadow"),Q.end()}if(T&&q&&!it){let Q=ut.beginRenderPass({colorAttachments:[{view:re,loadOp:"clear",clearValue:h,storeOp:"store"}],depthStencilAttachment:{view:H.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});_e(Q,"capture"),Q.end()}let ae=t.getCurrentTexture().createView(),oe=ut.beginRenderPass({timestampWrites:q?p?void 0:ot?.last:p?ot?.first:ot?.both,colorAttachments:[{view:vr??ae,loadOp:"clear",clearValue:h,storeOp:"store"},...k?[{view:p.motion,loadOp:"clear",storeOp:"store"}]:[]],depthStencilAttachment:{view:ce.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});if(q&&_e(oe,"main"),wt.length){for(let Q of wt){let me=Q.box;Q.depth=pe[3]*me[0]+pe[7]*me[1]+pe[11]*me[2]+pe[15]}wt.sort((Q,me)=>me.depth-Q.depth||Q.index-me.index),_e(oe,"main",wt)}if(oe.end(),k&&q){ut.copyBufferToBuffer(q.models,0,q.priorModels,0,q.models.size);for(let Q of ft.values())Q.palette&&ut.copyBufferToBuffer(Q.palette,0,Q.priorPalette,0,Q.palette.size)}let Te=p?.end(ut,ae,ot?.last)??0;ot?.encode(ut),U.submit([ut.finish()]),q&&P?.commit(te,ie,pe,lt,je),tn=!1,Ae+=Ne,Ne=0,mt=!0;let Ce=W?gt.reduce((Q,me)=>Q+me.geometry.levels[0].indices.length*me.count/3,0):0,ke={instances:De.length,batches:q?.n??0,transparentDrawCalls:Kt,meshes:ft.size,textures:Nt.size,uploadedBytes:Ae,irradianceBytes:Ke,shadowBytes:y?E+De.length*4:0,shadowDrawCalls:W?gt.length:0,shadowTriangles:Ce,reflectionReused:it,reflectionDrawCalls:Jt,reflectionTriangles:ci,reflectionBytes:xe?.bytes??0,environmentBytes:m?.bytes??0,hdrBytes:p?te*ie*4+he:0,postDrawCalls:Te,temporalSamples:p?.commit(pe)??0,gpuSkins:bt,paletteBytes:tt};return ot&&Object.defineProperty(ke,"gpuTime",{value:ot.read()}),ke}async function Mo(V){if(yr(),K)throw Error("Visibility readback already pending");if(!mt)throw Error("Draw a frame before reading visibility");if(!q)return V?[]:0;let fe=q.args.size,ue=r.createBuffer({size:fe,usage:I.MAP_READ|I.COPY_DST});K=fe;try{let te=r.createCommandEncoder();te.copyBufferToBuffer(q.args,0,ue,0,fe),U.submit([te.finish()]),await ue.mapAsync(GPUMapMode.READ),yr();let ie=new Uint32Array(ue.getMappedRange());if(V)return Array.from({length:ie.length/5},(xe,we)=>ie[we*5+1]);let he=0;for(let xe=1;xe<ie.length;xe+=5)he+=ie[xe];return he}finally{ue.destroy(),K=0}}return{draw:vc,resetHistory(){P?.reset(),p?.reset()},timestamps:!!_,visibleCount:()=>Mo(!1),visibleCounts:()=>Mo(!0),whenLost:ee,get lost(){return Be},dispose(){ge||(ge=!0,_?.dispose(),P?.reset(),se=null,gt=[],wt=[],ft.clear(),Nt.clear(),q=null,G?.destroy(),H?.destroy(),z?.destroy(),C?.destroy(),$?.destroy(),O?.destroy(),X?.destroy(),J?.destroy(),ne?.destroy(),m?.dispose(),p?.dispose(),t.unconfigure(),r.destroy())}}}function ta(e={}){return na(e)}async function ra(e={}){let{canvas:t,graphics:r}=e;if(!t)throw TypeError("WebGPU requires a canvas");let n=await Dn(t,e.lights?.length&&r?.lights===void 0?{...r,lights:e.lights}:r);try{return na(e,n)}catch(i){throw n.dispose(),i}}function na({canvas:e,scene:t=new rt,physics:r=new Xt,camera:n={},graphics:i,lights:o,pixelRatio:s=1,adaptiveResolution:a=!1,step:c,render:f,hz:l,maxSteps:u,capacity:h,playback:d},p){if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid pixel ratio");if(c!==void 0&&typeof c!="function")throw TypeError("Expected step callback");if(f!==void 0&&typeof f!="function")throw TypeError("Expected render callback");if(a!==!1&&a!==!0&&(!a||typeof a!="object"||Array.isArray(a)))throw TypeError("Expected adaptive resolution options");let m=a===!1?null:Bi(a===!0?{}:a),y,x=!1,g,v,w=null,b=!1,E=!1,M=new AbortController,T=new Sr({hz:l,maxSteps:u,capacity:h,playback:d,step:(N,P,k)=>c?.(_,N,P,k),render:N=>{if(g&&m&&T.running&&!b){let P=performance.now();y!==void 0&&m.sample(P-y)&&U(void 0,!1),y=P}f?.(_,N),g&&!x&&I()}});function A(){if(x)throw Error("Engine disposed")}function F(){A(),e&&U()}function U(N,P=!0){let k=getComputedStyle(e),L=N?.width??e.clientWidth-parseFloat(k.paddingLeft)-parseFloat(k.paddingRight),S=N?.height??e.clientHeight-parseFloat(k.paddingTop)-parseFloat(k.paddingBottom);if(!(L>0&&S>0))return;let{width:z,height:C}=m?m.size(L,S,s):{width:Math.round(L*s),height:Math.round(S*s)};if(!(z>0&&C>0)||e.width===z&&e.height===C)return;let B=k.width,G=k.height;e.width!==z&&(e.width=z),e.height!==C&&(e.height=C),k.width!==B&&(e.style.width=B),k.height!==G&&(e.style.height=G),P&&w&&!b&&I()}function I(){if(A(),!g)throw Error("Drawing requires a canvas");return w=g.draw(t,n),w}function R(){e&&(document.hidden||b)||E?(y=void 0,m?.reset(m.scale),T.pause()):T.paused&&(g?.resetHistory?.(),T.resume())}let _={scene:t,physics:r,camera:n,runtime:T,resolution:m,...p?{gpu:p}:{},get stats(){return w},get disposed(){return x},draw:I,resize:F,resetHistory(){A(),g?.resetHistory?.()},start(N){return A(),T.start(N),R(),_},stop(){return A(),T.stop(),y=void 0,m?.reset(m.scale),_},pause(){return A(),E=!0,R(),_},resume(){return A(),E=!1,R(),_},advance(N,P){return A(),T.advance(N,P)},dispose(){x||(x=!0,M.abort(),v?.disconnect(),T.dispose(),g?.dispose(),g=void 0)}};if(e)try{F(),g=p??Un(e,o?.length&&i?.lights===void 0?{...i,lights:o}:i);let N={signal:M.signal};p?p.whenLost.then(()=>{x||(b=!0,R())}):(e.addEventListener("webglcontextlost",()=>{b=!0,R()},N),e.addEventListener("webglcontextrestored",()=>{b=!1,R(),I()},N)),document.addEventListener("visibilitychange",R,N),typeof ResizeObserver<"u"&&(v=new ResizeObserver(([P])=>{x||U(P.contentRect)}),v.observe(e))}catch(N){throw _.dispose(),N}return _}function ia({positions:e,indices:t,normals:r,uvs:n,tangents:i}){function o(d,p,m){if(!Array.isArray(d)&&!(ArrayBuffer.isView(d)&&typeof d.length=="number"))throw TypeError(p+" must be a numeric array");if(!d.length||d.length%m)throw RangeError(p+" must contain complete groups of "+m);return d.length/m}let s=o(e,"positions",3);o(t,"indices",3);function a(d,p,m){if(o(d,p,m)!==s)throw RangeError(p+" must match the position count");let y=new Float32Array(d.length);for(let x=0;x<y.length;x++){let g=d[x];if(!Number.isFinite(g)||!Number.isFinite(Math.fround(g)))throw RangeError(p+"["+x+"] must be a finite float32");y[x]=g}return y}let c=a(e,"positions",3),f=s<=65536?new Uint16Array(t.length):new Uint32Array(t.length);for(let d=0;d<f.length;d++){let p=t[d];if(!Number.isInteger(p)||p<0||p>=s)throw RangeError("indices["+d+"] must be a valid vertex index");f[d]=p}let l=r===void 0?new Float32Array(c.length):a(r,"normals",3),u={positions:c,indices:f,normals:l};n!==void 0&&(u.uvs=a(n,"uvs",2));let h=r===void 0?new Float64Array(c.length):l;if(r===void 0)for(let d=0;d<f.length;d+=3){let p=3*f[d],m=3*f[d+1],y=3*f[d+2],x=c[m]-c[p],g=c[m+1]-c[p+1],v=c[m+2]-c[p+2],w=c[y]-c[p],b=c[y+1]-c[p+1],E=c[y+2]-c[p+2],M=g*E-v*b,T=v*w-x*E,A=x*b-g*w;for(let F=d;F<d+3;F++){let U=3*f[F];h[U]+=M,h[U+1]+=T,h[U+2]+=A}}for(let d=0;d<l.length;d+=3){let p=Math.hypot(h[d],h[d+1],h[d+2]);if(p)l[d]=h[d]/p,l[d+1]=h[d+1]/p,l[d+2]=h[d+2]/p;else{if(r!==void 0)throw RangeError("normals must be nonzero at vertex "+d/3);l[d+1]=1}}if(i!==void 0){let d=a(i,"tangents",4);for(let p=0;p<d.length;p+=4)if(Math.abs(Math.hypot(d[p],d[p+1],d[p+2])-1)>.001||Math.abs(d[p+3])!==1)throw RangeError("Invalid tangent at vertex "+p/4);u.tangents=d}return u}function Ml(){return`self.onmessage = function(event) {
    try {
      const mesh = (${ia.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`}async function oa(e,{signal:t,worker:r=!0}={}){if(typeof r!="boolean")throw TypeError("worker must be boolean");if(t!==void 0&&(typeof t?.aborted!="boolean"||typeof t.addEventListener!="function"||typeof t.removeEventListener!="function"))throw TypeError("signal must be an AbortSignal");if(t?.aborted)throw t.reason;let{positions:n,indices:i,normals:o,uvs:s,tangents:a}=e,c={positions:n,indices:i,normals:o,uvs:s,tangents:a};if(r&&typeof Worker=="function"){let f,l,u,h;try{f=URL.createObjectURL(new Blob([Ml()],{type:"text/javascript"})),l=new Worker(f),h=await new Promise((d,p)=>{if(u=()=>p(t.reason),t?.addEventListener("abort",u,{once:!0}),t?.aborted)return u();l.onmessage=m=>d(m.data),l.onerror=m=>{m.preventDefault(),d(null)},l.onmessageerror=()=>d(null),l.postMessage(c)})}catch{}finally{u&&t?.removeEventListener("abort",u),l?.terminate(),f&&URL.revokeObjectURL(f)}if(t?.aborted)throw t.reason;if(h?.mesh)return h.mesh;if(h?.message){let d=h.name==="TypeError"?TypeError:RangeError;throw new d(h.message)}}if(await Promise.resolve(),t?.aborted)throw t.reason;return ia(c)}var Rl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],jr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function On(e,t){if(!Array.isArray(e)&&!ArrayBuffer.isView(e)||e.length!==3||![e[0],e[1],e[2]].every(Number.isFinite))throw TypeError(t+" must be three finite numbers")}function Gn(e){let t=Math.hypot(...e);if(!t||!Number.isFinite(t))throw RangeError("Invalid direction");return[e[0]/t,e[1]/t,e[2]/t]}function aa(e,t,r,n){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");if(![t,r,n].every(Number.isFinite)||t<=0)throw RangeError("Expected a positive aspect and finite coordinates");let{eye:i,m:o}=_t(e,t),s=(a,c)=>[0,4,8].map(f=>o[f+a]-c*o[f+3]);return{origin:i,direction:Gn(jr(s(1,n),s(0,r)))}}var Gi=6,Oi=new WeakMap,sa=new WeakMap,ca=()=>[1/0,1/0,1/0,-1/0,-1/0,-1/0];function fa(e){let t=sa.get(e);if(t&&t.revision===e.revision)return t;let r=ca(),n=e.positions;for(let i=0;i<n.length;i+=3)for(let o=0;o<3;o++)r[o]=Math.min(r[o],n[i+o]),r[o+3]=Math.max(r[o+3],n[i+o]);return t={box:r,revision:e.revision},sa.set(e,t),t}function la(e,t,r){let n=fa(e.mesh).box,i=e.matrix;for(let o=0;o<3;o++){let s=i[12+o],a=s;for(let c=0;c<3;c++){let f=i[c*4+o],l=f*n[c],u=f*n[c+3];s+=Math.min(l,u),a+=Math.max(l,u)}t[r+o]=s,t[r+o+3]=a}}function Al({positions:e,indices:t}){return ua(t.length/3,(r,n,i)=>{let o=t[r*3]*3,s=t[r*3+1]*3,a=t[r*3+2]*3;for(let c=0;c<3;c++)n[i+c]=Math.min(e[o+c],e[s+c],e[a+c]),n[i+c+3]=Math.max(e[o+c],e[s+c],e[a+c])},Float32Array)}function ua(e,t,r=Float64Array){let n=e,i=new r(e*6),o=new Uint32Array(e);for(let c=0;c<e;c++)t(c,i,6*c),o[c]=c;function s(c,f){let l=1/0,u=1/0,h=1/0,d=-1/0,p=-1/0,m=-1/0;for(let x=c;x<f;x++){let g=6*o[x];l=Math.min(l,i[g]),u=Math.min(u,i[g+1]),h=Math.min(h,i[g+2]),d=Math.max(d,i[g+3]),p=Math.max(p,i[g+4]),m=Math.max(m,i[g+5])}let y=[l,u,h,d,p,m];return f-c<=Gi?(n-=f-c,n||(i=null),{box:y,start:c,end:f}):{box:y,start:c,end:f,left:null,right:null}}function a(c){let{box:f,start:l,end:u}=c,h=0;for(let m=1;m<3;m++)f[m+3]-f[m]>f[h+3]-f[h]&&(h=m);let d=f[h]+f[h+3],p=l;for(let m=l;m<u;m++){let y=6*o[m]+h;if(i[y]+i[y+3]<d){let x=o[m];o[m]=o[p],o[p++]=x}}Math.min(p-l,u-p)<(u-l)/8&&(p=l+Math.floor((u-l)/2)),c.left=s(l,p),c.right=s(p,u)}return{root:s(0,e),order:o,split:a}}function Cn(e,t,r){let n=0,i=1/0;for(let o=0;o<3;o++){if(!r[o]){if(t[o]<e[o]||t[o]>e[o+3])return 1/0;continue}let s=(e[o]-t[o])/r[o],a=(e[o+3]-t[o])/r[o];if(n=Math.max(n,Math.min(s,a)),i=Math.min(i,Math.max(s,a)),n>i)return 1/0}return n}function ha(e,t,r,n,i){function o(s,a){if(a===1/0||a>n.limit)return;if(!s.left&&s.end-s.start>Gi&&e.split(s),!s.left){for(let l=s.start;l<s.end;l++)i(e.order[l]);return}let c=Cn(s.left.box,t,r),f=Cn(s.right.box,t,r);c<=f?(o(s.left,c),o(s.right,f)):(o(s.right,f),o(s.left,c))}o(e.root,Cn(e.root.box,t,r))}function Fl(e){let t=[e[0],e[1],e[2]],r=[e[4],e[5],e[6]],n=[e[8],e[9],e[10]],i=jr(r,n),o=jr(n,t),s=jr(t,r);return[...i,...o,...s,Rl(t,i)]}function Il(e,t,r,n,i){let{mesh:o,matrix:s,material:a}=e,c=r[0]-s[12],f=r[1]-s[13],l=r[2]-s[14],u=i.o,h=i.d;for(let g=0;g<3;g++){let v=t[g*3],w=t[g*3+1],b=t[g*3+2];u[g]=(v*c+w*f+b*l)/t[9],h[g]=(v*n[0]+w*n[1]+b*n[2])/t[9]}let d=fa(o),p=Cn(d.box,u,h);if(p===1/0||p>i.limit)return;let{positions:m,indices:y}=o;function x(g){let v=y[g*3]*3,w=y[g*3+1]*3,b=y[g*3+2]*3,E=m[w]-m[v],M=m[w+1]-m[v+1],T=m[w+2]-m[v+2],A=m[b]-m[v],F=m[b+1]-m[v+1],U=m[b+2]-m[v+2],I=h[1]*U-h[2]*F,R=h[2]*A-h[0]*U,_=h[0]*F-h[1]*A,N=E*I+M*R+T*_;if(N===0||!a.doubleSided&&N<0)return;let P=u[0]-m[v],k=u[1]-m[v+1],L=u[2]-m[v+2],S=(P*I+k*R+L*_)/N;if(S<0||S>1)return;let z=k*T-L*M,C=L*E-P*T,B=P*M-k*E,G=(h[0]*z+h[1]*C+h[2]*B)/N;if(G<0||S+G>1)return;let H=(A*z+F*C+U*B)/N;H<0||H>i.limit||!Number.isFinite(H)||(i.limit=H,i.item=e,i.rows=t,i.t=g,i.u=S,i.v=G,i.sign=N<0?-1:1)}if(y.length<=3*Gi)for(let g=0;g<y.length/3;g++)x(g);else d.tree??=Al(o),ha(d.tree,u,h,i,x)}function Sl({item:e,rows:t,limit:r,t:n,u:i,v:o,sign:s},a,c){let{positions:f,indices:l,normals:u,uvs:h}=e.mesh,d=l[n*3],p=l[n*3+1],m=l[n*3+2],y=1-i-o;function x(w,b,E){return y*w[d*b+E]+i*w[p*b+E]+o*w[m*b+E]}let g=u&&[x(u,3,0),x(u,3,1),x(u,3,2)];if(!g||!Math.hypot(...g)){let w=b=>[f[b]-f[d*3],f[b+1]-f[d*3+1],f[b+2]-f[d*3+2]];g=jr(w(p*3),w(m*3))}let v=w=>(g[0]*t[w]+g[1]*t[w+3]+g[2]*t[w+6])*s/t[9];return{id:e.id,triangle:n,distance:r,point:[a[0]+r*c[0],a[1]+r*c[1],a[2]+r*c[2]],normal:Gn([v(0),v(1),v(2)]),uv:h?[x(h,2,0),x(h,2,1)]:null,barycentric:[y,i,o]}}function da(e,t,r,n=1/0){if(!e||typeof e.update!="function")throw TypeError("Expected a Scene");if(On(t,"origin"),On(r,"direction"),!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Expected nonnegative maxDistance");r=Gn(r);let i=e.update();if(!i.length)return Oi.delete(e),null;let o=Oi.get(e);if(!o||e.revision===void 0||o.revision!==e.revision||o.dynamic.some(([a,c])=>a.revision!==c)){o=ua(i.length,(c,f,l)=>la(i[c],f,l)),o.revision=e.revision,o.inverses=new Array(i.length);let a=new Map;for(let{mesh:c}of i)c.revision!==void 0&&a.set(c,c.revision);o.dynamic=Array.from(a),Oi.set(e,o)}let s={limit:n,o:[0,0,0],d:[0,0,0],item:null,rows:null,t:0,u:0,v:0,sign:1};return ha(o,t,r,s,a=>Il(i[a],o.inverses[a]??=Fl(i[a].matrix),t,r,s)),s.item?Sl(s,t,r):null}function pa(e,{aspect:t=1,fov:r=Math.PI/3,padding:n=1.1,direction:i=[0,.2,1],up:o=[0,1,0]}={}){if(!Number.isFinite(t)||t<=0||!Number.isFinite(n)||n<1||!Number.isFinite(r)||r<=0||r>=Math.PI)throw RangeError("Invalid camera fit settings");On(i,"direction"),On(o,"up");let s=Gn(i),a=e.update();if(!a.length)throw RangeError("No visible geometry to frame");let c=ca(),f=new Float64Array(6);for(let m of a){la(m,f,0);for(let y=0;y<3;y++)c[y]=Math.min(c[y],f[y]),c[y+3]=Math.max(c[y+3],f[y+3])}let l=[0,1,2].map(m=>(c[m+3]+c[m])/2),u=Math.max(1e-6,Math.hypot(...l.map((m,y)=>m-c[y]))),h=Math.atan(Math.tan(r*.5)*Math.min(t,1)),d=u*n/Math.sin(h),p={eye:l.map((m,y)=>m+s[y]*d),target:l,up:Array.from(o),fov:r,near:Math.max(u*1e-5,(d-u)*.5),far:d+u*1.2};return _t(p,t),p}var Ye=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Qe=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ve=(e,t,r)=>[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[2]*r],lr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],va=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Ct=e=>Math.hypot(e[0],e[1],e[2]),Xr=(e,t)=>[e[t],e[t+1],e[t+2]],ma=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],Nr=e=>Number.isFinite(e)&&Math.abs(e)<=1e40;function qi(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3||!Xr(e,0).every(Nr))throw TypeError(t+" must contain three finite world coordinates");return Xr(e,0)}function Vi(e,t,r){if(!Nr(t)||t<1e-30)throw RangeError("Expected positive finite sphere radius in range");return[qi(e,"center"),qi(r,"delta")]}function Nl(e){if(!Array.isArray(e))throw TypeError("Expected terrain source array");let t=0,r=new Set;for(let c of e){let{id:f,mesh:l,matrix:u=ma}=c??{};if(typeof f!="string"||!f.trim()||r.has(f))throw TypeError("Expected unique nonempty terrain id");if(r.add(f),!(l?.positions instanceof Float32Array)||l.positions.length%3||!(l.indices instanceof Uint16Array||l.indices instanceof Uint32Array)||l.indices.length%3)throw TypeError("Expected indexed triangle geometry");if(!(Array.isArray(u)||ArrayBuffer.isView(u))||u.length!==16||!Array.from(u).every(Number.isFinite)||u[3]||u[7]||u[11]||u[15]!==1)throw TypeError("Expected finite affine matrix");if(t+=l.indices.length/3,t>1e6)throw RangeError("Terrain exceeds one million triangles")}let n=new Float64Array(t*9),i=new Uint32Array(t),o=[],s=[],a=0;for(let{id:c,mesh:f,matrix:l=ma}of e){let u=f.positions;s.push(a/9),i.fill(o.length,a/9,a/9+f.indices.length/3),o.push(c);for(let h of f.indices){let d=3*h;if(d>=u.length)throw RangeError("Terrain index outside positions");for(let p=0;p<3;p++){let m=u[d]*l[p]+u[d+1]*l[4+p]+u[d+2]*l[8+p]+l[12+p];if(!Nr(m))throw RangeError("Invalid transformed terrain coordinate");n[a++]=m}}}return{data:n,owner:i,names:o,starts:s}}function Wi(e,t,r,n){if(r===n)return null;let i=[1/0,1/0,1/0],o=[-1/0,-1/0,-1/0];for(let l=r;l<n;l++)for(let u=0;u<3;u++){let h=t[l]*9+u;i[u]=Math.min(i[u],e[h],e[h+3],e[h+6]),o[u]=Math.max(o[u],e[h],e[h+3],e[h+6])}if(n-r<=8)return{lo:i,hi:o,start:r,end:n};let s=Qe(o,i),a=s.indexOf(Math.max(...s)),c=1.5*(i[a]+o[a]),f=r;for(let l=r;l<n;l++){let u=t[l]*9+a;if(e[u]+e[u+3]+e[u+6]<c){let h=t[l];t[l]=t[f],t[f++]=h}}return Math.min(f-r,n-f)<(n-r)/8&&(f=r+n>>1),{lo:i,hi:o,left:Wi(e,t,r,f),right:Wi(e,t,f,n)}}function ji(e,t,r,n,i,o){let s=0,a=i;for(let c=0;c<3;c++){let f=c===1?r+o:r,l=e.lo[c]-t[c]-f,u=e.hi[c]-t[c]+f;if(n[c]){let h=l/n[c],d=u/n[c];if(s=Math.max(s,Math.min(h,d)),a=Math.min(a,Math.max(h,d)),s>a)return 1/0}else if(l>0||u<0)return 1/0}return s}function Hi(e,t,r,n){for(let i=0;i<e.length;i++){let o=Qe(e[(i+1)%e.length],e[i]);if(Ye(va(o,Qe(r,e[i])),t)<-n*Ct(o))return!1}return!0}function ga(e,t,r,n){let i=Ye(t,t);if(!i)return 1/0;let o=-Ye(e,t)/i;if(o<=0)return 1/0;let s=Ct(Ve(e,t,o));return s>=r-n?1/0:o-Math.sqrt((r-s)*(r+s)/i)}function ya(e,t,r,n,i,o,s){let a=Ye(t,Qe(r,e[0])),c=Ye(t,i),f=a<0?-1:a>0?1:c>0?-1:1,l=Ve(r,t,-a),u=l,h=Math.abs(a),d=Hi(e,t,l,o);if(!d){h=1/0;for(let y=0;y<e.length;y++){let x=e[y],g=Qe(e[(y+1)%e.length],x),v=Math.max(0,Math.min(1,Ye(Qe(r,x),g)/Ye(g,g))),w=Ve(x,g,v),b=Ct(Qe(r,w));b<h&&(u=w,h=b)}}if(h<=n+o){let y=d||!h?lr(t,f):lr(Qe(r,u),1/h),x=Math.max(0,n-h);return x>o||Ye(i,y)<-Number.EPSILON*8*Ct(i)?{fraction:0,point:u,normal:y,penetration:x}:null}if(c*f<0){let y=(f*n-a)/c;if(y>=0&&y<=s){let x=Ve(Ve(r,i,y),t,-f*n);if(Hi(e,t,x,o))return{fraction:y,point:x,normal:lr(t,f),penetration:0}}}let p=null;function m(y,x){let g=Ve(Qe(r,x),i,y),v=Ct(g);!v||Ye(g,i)>=0||(s=y,p={fraction:y,point:x,normal:lr(g,1/v),penetration:0})}for(let y=0;y<e.length;y++){let x=e[y],g=Qe(e[(y+1)%e.length],x),v=Qe(r,x),w=ga(v,i,n,o);w>=0&&w<=s&&m(w,x);let b=Ye(g,g),E=Ye(v,g)/b,M=Ye(i,g)/b,T=ga(Ve(v,g,-E),Ve(i,g,-M),n,o);if(T>=0&&T<=s){let A=E+M*T;A>=0&&A<=1&&m(T,Ve(x,g,A))}}return p}function Ul(e,t,r,n,i,o,s,a,c){let f=t*9,l=e.data,u=[Xr(l,f),Xr(l,f+3),Xr(l,f+6)],h=va(Qe(u[1],u[0]),Qe(u[2],u[0])),d=Ct(h);if(!d)return null;let p=lr(h,1/d);if(!a)return ya(u,p,r,n,i,o,s);let m=u.map(([T,A,F])=>[T,A-a,F]),y=u.map(([T,A,F])=>[T,A+a,F]),x=null,g=p[1]!==0,v,w=1/0;function b(T,A,F,U){if(g){let R=F*Ye(A,Qe(T[0],r));if(R<0)g=!1;else if(R<w){w=R;let _=lr(A,F);v={fraction:0,normal:_,point:U(Ve(r,_,R)),penetration:n+R}}}let I=ya(T,A,r,n,i,o,s);!I||x&&I.fraction===s&&I.penetration<=x.penetration||(s=I.fraction,I.point=U(I.point),x=I)}let E=Math.sign(p[1]);b(m,p,-E,([T,A,F])=>[T,A+a,F]),b(y,p,E,([T,A,F])=>[T,A-a,F]);let M=c&&g&&Hi(u,p,v.point,o)?v:null;for(let T=0;T<3;T++){let A=(T+1)%3,F=u[T],U=Qe(u[A],F),I=Math.hypot(U[0],U[2]);if(!I)continue;let R=[-U[2]/I,0,U[0]/I];b([m[T],m[A],y[A],y[T]],R,E,([_,,N])=>{let P=((_-F[0])*U[0]+(N-F[2])*U[2])/(I*I);return Ve(F,U,Math.min(1,Math.max(0,P)))})}return g?M??v:x}function xa(e,t){if(!Nr(e)||e<2*t)throw RangeError("Capsule height must be finite and at least twice the radius");return e/2-t}function Xi(e,t,r,n,i,o=!1,s=0,a=!1){if(!e.root)return null;let c=null,f=1,l=Math.min(r*1e-6,Math.max(r*1e-10,8*Number.EPSILON*Ct(t)));function u(h,d){if(!(d>f)){if(i.nodesVisited++,h.left){let p=ji(h.left,t,r+l,n,f,s),m=ji(h.right,t,r+l,n,f,s);p<=m?(u(h.left,p),u(h.right,m)):(u(h.right,m),u(h.left,p));return}for(let p=h.start;p<h.end;p++){i.trianglesTested++;let m=e.order[p],y=e.owner[m],x=Ul(e,m,t,r,n,l,f,s,a);if(!x)continue;let g=e.names[y],v=m-e.starts[y];if(c&&x.fraction===f){let w=x.penetration-c.penetration,b=o?l:0;if(w<-b)continue;if(w<=b){let E=o?x.normal[1]-c.normal[1]:0;if(E<0||E===0&&(g>c.id||g===c.id&&v>c.triangle))continue}}f=x.fraction,c={id:g,triangle:v,...x,distance:Ct(n)*f}}}}return u(e.root,ji(e.root,t,r+l,n,1,s)),c}var Ur=class e{#e;#t={nodesVisited:0,trianglesTested:0};constructor(t){let r=Nl(t),n=new Uint32Array(r.owner.length);for(let i=0;i<n.length;i++)n[i]=i;this.#e={...r,order:n,root:Wi(r.data,n,0,n.length)}}static fromScene(t,r){let n=t.update();return new e(r===void 0?n:n.filter(r))}get size(){return this.#e.order.length}get stats(){return{...this.#t}}sweep(t,r,n){let[i,o]=Vi(t,r,n);return this.#t={nodesVisited:0,trianglesTested:0},Xi(this.#e,i,r,o,this.#t)}sweepCapsule(t,r,n,i){let[o,s]=Vi(t,r,i),a=xa(n,r);return this.#t={nodesVisited:0,trianglesTested:0},Xi(this.#e,o,r,s,this.#t,!1,a)}move(t,r,n,i){return this.#r(t,r,0,n,i)}moveCapsule(t,r,n,i,o){return this.#r(t,r,xa(n,r),i,o)}#r(t,r,n,i,{maxSlope:o=Math.PI/4,iterations:s=8,snapDistance:a=0,stepHeight:c=0}={}){let[f,l]=Vi(t,r,i);if(!Number.isFinite(o)||o<0||o>Math.PI/2)throw RangeError("maxSlope must be in [0, pi/2]");if(!Number.isInteger(s)||s<1||s>32)throw RangeError("iterations must be an integer from 1 to 32");if(!Nr(a)||a<0)throw RangeError("Invalid snapDistance");if(!Nr(c)||c<0)throw RangeError("Invalid stepHeight");this.#t={nodesVisited:0,trianglesTested:0};let u=(w,b,E=!1)=>Xi(this.#e,w,r,b,this.#t,E,n,!0),h=r*1e-8,d=[],p=Math.cos(o)-1e-12,m=w=>w[1]>0&&w[1]>=p;for(let w=0;w<s;w++){let b=u(f,l);if(!b){f=Ve(f,l,1);break}d.push(b);let E=b.normal;f=Ve(Ve(f,l,b.fraction),E,b.penetration),l=lr(l,1-b.fraction);let M=Ye(l,E);if(M<0){let T=Ve(l,E,-M);if(E[1]>0&&!m(E)&&T[1]>Math.max(0,l[1])){let A=[E[0],0,E[2]];l=Ve(l,A,-Ye(l,A)/Ye(A,A)),l[1]=Math.max(0,l[1])}else l=T}}function y(w,b,E=w[1]){if(!b)return!1;let M=b.normal;if(m(M))return!0;if(!c||M[1]<=0)return!1;let T=b.point[1]+n+r;if(T>E+c+h)return!1;let A=[w[0],w[1]-b.distance,w[2]],F=[0,T-A[1],0];if(F[1]<0||u(A,F)?.fraction<1)return!1;let U=[-M[0]*r*1.1,0,-M[2]*r*1.1],I=Ve(A,F,1);if(u(I,U))return!1;let R=u(Ve(I,U,1),[0,-h,0],!0);return!!R&&m(R.normal)&&R.penetration<=h}if(c>0&&i[1]<=0&&(i[0]||i[2])&&d.some(w=>!m(w.normal)&&w.normal[1]>=0)&&!d.some(w=>w.penetration>r*1e-8)){let w=qi(t,"center"),b=u(w,[0,-h,0],!0);if(y(w,b)){let E=[0,c,0],M=u(w,E),T=Ve(w,E,M?.fraction??1),A=[i[0],0,i[2]],F=u(T,A),U=Ve(T,A,F?.fraction??1);if(Ye(Qe(U,f),A)>h*Ct(A)){let I=[0,w[1]-U[1]+i[1]-a-h,0],R=u(U,I,!0);R&&y(U,R,w[1])&&R.penetration<=h&&(f=Ve(U,I,R.fraction),d.length=0,M&&d.push(M),F&&d.push(F),d.push(R))}}}let x=i[1]>0?h:Math.max(h,a),g=u(f,[0,-x,0],!0),v=y(f,g);return v&&g.distance>0&&g.distance<=a&&i[1]<=0&&(f[1]-=g.distance,d.push(g)),{position:f,grounded:v,contacts:d}}};async function wa(e,{sceneIndex:t,signal:r}={}){r?.throwIfAborted();let n;try{if(n=await Pn(e,{sceneIndex:t}),r?.throwIfAborted(),n.lights.length)throw new TypeError("Streamed GLB chunks must use scene-level lights");if(n.animations.length)throw new TypeError("Animated scenes cannot be streamed as static world chunks");let{scene:i,nodeIds:o,dispose:s}=n,a=new Map;for(let c of o)c!==null&&a.set(c,i.get(c));for(let{id:c,mesh:f}of i.update()){let l=a.get(c)??i.get(c);if(l.mesh!==f)throw new TypeError("Skinned scenes cannot be streamed as static world chunks");a.set(c,l)}if(a.size!==i.size)throw new Error("Incomplete world chunk hierarchy");return{nodes:Array.from(a.values()),dispose:s}}catch(i){throw n?.dispose(),r?.throwIfAborted(),i}}function qr(e,t){if(!Number.isSafeInteger(e)||e<1)throw new RangeError(t+" must be a positive safe integer");return e}function Yi(e,t){if(!Number.isFinite(e)||e<0)throw new RangeError(t+" must be a finite nonnegative distance");return e}function ba(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Array.from(e).every(r=>Number.isFinite(r)&&Number.isFinite(Math.fround(r))))throw new TypeError(t+" must contain three finite float32 coordinates");return Object.freeze(Array.from(e))}function Ea(e){return typeof e=="string"&&e.trim().length>0}function _l(e,t,r){if(!Array.isArray(r?.nodes)||r.dispose!==void 0&&typeof r.dispose!="function")throw new TypeError("Expected a world asset with a nodes array and optional dispose function");if(r.bytes!==void 0&&qr(r.bytes,"asset.bytes")>t.bytes)throw new RangeError("Asset exceeds chunk byte reservation: "+t.id);let n=new Set,i=new Map;for(let l of r.nodes){if(!Ea(l?.id)||n.has(l.id))throw new TypeError("Invalid or duplicate local node id");n.add(l.id);let u=l.parent??null;i.has(u)||i.set(u,[]),i.get(u).push(l)}let o=i.get(null)??[];for(let l=0;l<o.length;l++){let u=i.get(o[l].id);if(u)for(let h of u)o.push(h)}if(o.length!==n.size)throw new RangeError("Missing local parent or cycle in chunk "+t.id);let s=t.id,a=l=>s+"/"+l;e.add({id:s,position:t.center});let c=e.bindTransform(s);function f(){if(e.has(s)){try{c()}catch(l){if(l instanceof RangeError)return;throw l}e.remove(s)}}try{for(let l of o)e.add({...l,id:a(l.id),parent:l.parent==null?s:a(l.parent)});e.update()}catch(l){throw f(),l}return f}var Vn=class{#e;#t=new Map;#r;#n;#o;#s;#a;#m;#u;#f;#c;#h=0;#d=0;#l;#i=new Set;#p=new Map;#g=new Map;#y=new Set;#v=0;#x=!1;#b=!1;#w=!1;#T;#E;constructor(t,{chunks:r,load:n,loadDistance:i,unloadDistance:o=i,maxBytes:s,maxChunks:a=64,concurrency:c=4,onError:f=()=>{}}){if(!(t instanceof rt))throw new TypeError("Expected a Scene");if(typeof n!="function"||typeof f!="function")throw new TypeError("load and onError must be functions");if(this.#e=t,this.#r=n,this.#n=f,this.#o=Yi(i,"loadDistance"),this.#s=Yi(o,"unloadDistance"),o<i)throw new RangeError("unloadDistance must be at least loadDistance");if(this.#a=qr(s,"maxBytes"),this.#m=qr(a,"maxChunks"),this.#u=qr(c,"concurrency"),!Array.isArray(r))throw new TypeError("Expected a chunks array");for(let{id:l,center:u,radius:h=0,bytes:d}of r){if(!Ea(l)||l.includes("/")||this.#t.has(l)||t.has(l))throw new TypeError("Expected a unique, unused chunk id without /");if(qr(d,"chunk.bytes")>s)throw new RangeError("Chunk exceeds maxBytes: "+l);this.#t.set(l,Object.freeze({id:l,center:ba(u,"center"),radius:Yi(h,"radius"),bytes:d}))}}#A=0;get revision(){return this.#A}get stats(){let t=0,r=0,n=0;for(let i of this.#g.keys())t+=i.bytes;for(let i of this.#p.values())i.signal.aborted&&n++;for(let i of this.#i)!this.has(i.id)&&!this.#p.has(i)&&r++;return{resident:this.#g.size,residentBytes:t,reservedBytes:this.#v,active:this.#p.size,canceling:n,queued:r,failed:this.#y.size}}has(t){return this.#g.has(this.#t.get(t))}update(t){if(this.#x)throw new Error("WorldStream is disposed");let r=ba(t,"eye");return r.every((n,i)=>n===this.#f?.[i])?this:(this.#b||(this.#d=0,clearTimeout(this.#l),this.#l=void 0),this.#f=r,this.#c=void 0,this.#M(),this)}retry(t){if(this.#x)throw new Error("WorldStream is disposed");let r=this.#t.get(t);if(!r)throw new RangeError("Unknown chunk: "+t);return this.#y.delete(r)&&(this.#c=void 0,this.#M()),this}idle(){return this.#T??Promise.resolve()}dispose(){this.#x||(this.#x=!0,clearTimeout(this.#l),this.#l=void 0,this.#c=[],this.#t.clear(),this.#y.clear(),this.#r=null,this.#M())}#F(){let t=[];for(let r of this.#t.values()){let[n,i,o]=r.center,s=Math.max(0,Math.hypot(n-this.#f[0],i-this.#f[1],o-this.#f[2])-r.radius);s>this.#s&&this.#y.delete(r),!this.#y.has(r)&&s<=(this.#i.has(r)?this.#s:this.#o)&&t.push({chunk:r,d:s})}return t.sort((r,n)=>r.d-n.d),this.#h=0,t}#R(){let t=this.#c??=this.#F();for(;this.#h<t.length&&this.#y.has(t[this.#h].chunk);)this.#h++;this.#i.clear();let r=this.#a;for(let n=this.#h;n<t.length;n++){let{chunk:i}=t[n];if(!(this.#y.has(i)||i.bytes>r)&&(r-=i.bytes,this.#i.add(i),this.#i.size===this.#m||r===0))break}}#M(t=!0){if(this.#b){this.#w=!0;return}this.#b=!0,this.#T??=new Promise(r=>{this.#E=r});try{do{this.#w=!1,t&&this.#R(),t=!0;for(let[r,n]of this.#p)this.#i.has(r)||n.abort();for(let[r,{asset:n,detach:i}]of this.#g)this.#i.has(r)||(this.#g.delete(r),this.#A++,i(),this.#I(r,n),this.#v-=r.bytes);for(let r of this.#i){if(this.#w||this.#p.size>=this.#u||this.#p.size+this.#g.size>=this.#m)break;if(this.#g.has(r)||this.#p.has(r)||r.bytes>this.#a-this.#v)continue;if(this.#d>=16){this.#l??=setTimeout(()=>{this.#l=void 0,this.#d=0,this.#M(!1)},0);break}this.#d++;let n=new AbortController;this.#p.set(r,n),this.#v+=r.bytes,this.#U(r,n.signal)}}while(this.#w)}finally{this.#b=!1,this.#p.size===0&&this.#l===void 0&&(this.#d=0,this.#x&&(this.#e=null,this.#n=null),this.#E(),this.#T=this.#E=void 0)}}#N(t,r){try{this.#n(t,r)}catch{}}#I(t,r){try{r?.dispose?.()}catch(n){this.#N(n,t)}}async#U(t,r){let n,i=!1;try{if(n=await this.#r(t,r),r.aborted||this.#x)return;let o=_l(this.#e,t,n);if(r.aborted||this.#x){o();return}this.#g.set(t,{asset:n,detach:o}),this.#A++}catch(o){await Promise.resolve(),!r.aborted&&!this.#x&&(i=!0,this.#y.add(t),this.#N(o,t))}finally{this.#g.has(t)||(this.#I(t,n),this.#v-=t.bytes),this.#p.delete(t),this.#M(i)}}};var Ma=[0,0,0],Ki=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Zi=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],_r=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],At=(e,t,r)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],ur=e=>Math.hypot(e[0],e[1],e[2]);function Wt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError(n+" must be in ["+t+", "+r+"]");return e}function kr(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" requires three components");return[0,1,2].map(r=>Wt(e[r],-1e12,1e12,t))}function Ta(e){return{...e,position:e.position.slice(),velocity:e.velocity.slice()}}function $i(e,t,r){let n=Zi(e.position,t.position),i=Zi(e.velocity,t.velocity),o=e.radius+t.radius;for(let d=0;d<3;d++)if(Math.abs(n[d])>o+Math.abs(i[d])*r)return null;let s=ur(n),a=ur(i);if(s<=o){let d=s?_r(n,1/s):a?_r(i,-1/a):[1,0,0],p=o-s;return p<=o*1e-10&&Ki(d,i)>=-1e-9?null:{a:e,b:t,time:0,normal:d,depth:p}}if(!a)return null;let c=-Ki(n,i)/(a*a);if(c<=0)return null;let f=ur(At(n,i,c));if(f>=o)return null;let l=Math.max(0,c-Math.sqrt((o-f)*(o+f))/a);if(l>r)return null;let u=At(n,i,l),h=ur(u);return{a:e,b:t,time:l,normal:h?_r(u,1/h):_r(i,-1/a),depth:0}}function kl({a:e,b:t,normal:r,depth:n,point:i},o){let s=1/e.mass,a=t?1/t.mass:0,c=s+a;t?n>0&&(e.position=At(e.position,r,n*s/c),t.position=At(t.position,r,-n*a/c)):e.position=At(i,r,e.radius);let f=Zi(e.velocity,t?t.velocity:Ma),l=-Ki(f,r);if(l<=0)return;let h=(1+(l>o?Math.min(e.restitution,t?.restitution??1):0))*l,d=At(f,r,l),p=ur(d),m=t?Math.sqrt(e.friction*t.friction):e.friction,y=At(_r(r,h),d,p?-Math.min(1,m*h/p):0);e.velocity=At(e.velocity,y,s/c),t?t.velocity=At(t.velocity,y,-a/c):ur(e.velocity)<1e-10&&(e.velocity=[0,0,0])}function Pl(e,t){let r=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let{position:o}of e)for(let s=0;s<3;s++)r[s]=Math.min(r[s],o[s]),n[s]=Math.max(n[s],o[s]);let i=0;for(let o=1;o<3;o++)n[o]-r[o]>n[i]-r[i]&&(i=o);return e.map(o=>{let s=o.position[i],a=s+t*o.velocity[i],c=o.radius+8*Number.EPSILON*(Math.abs(s)+Math.abs(a)+o.radius);return{body:o,min:Math.min(s,a)-c,max:Math.max(s,a)+c}}).sort((o,s)=>o.min-s.min)}var Ji=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function Ll(e,t,r,n,i){let o=Math.max(1e-6,2*ur(r)*n);for(let a of e)a.velocity=At(a.velocity,r,n);let s=n;for(let a=0;a<64&&s>0;a++){let l=function(h){!h||h.time>c||(h.time<c&&(f.length=0,c=h.time),f.push(h))},c=s,f=[];for(let h=0;h<e.length;h++){let d=e[h];if(t){let p=t.sweep(d.position,d.radius,_r(d.velocity,s));p&&l({a:d,time:s*p.fraction,normal:p.normal,depth:p.penetration,point:p.point})}if(e.length<=16)for(let p=h+1;p<e.length;p++)l($i(d,e[p],c))}if(e.length>16){let h=Pl(e,s);for(let d=0;d<h.length;d++){let{body:p,max:m}=h[d];for(let y=d+1;y<h.length&&h[y].min<=m;y++){let x=h[y].body;l(p.id<x.id?$i(p,x,c):$i(x,p,c))}}f.length>1&&f.sort((d,p)=>Ji(d.a,p.a)||(d.b&&p.b?Ji(d.b,p.b):+!!d.b-+!!p.b))}if(c>0)for(let h of e)h.position=At(h.position,h.velocity,c);if(s-=c,!f.length)break;let u=new Set;for(let h of f)u.has(h.a)||u.has(h.b)||(u.add(h.a),h.b&&u.add(h.b),kl(h,o),i.contacts++)}s>0&&(i.limited=!0);for(let a of e)kr(a.position,"position"),kr(a.velocity,"velocity")}var jn=class{#e=new Map;#t;#r;#n;#o;#s=0;constructor({terrain:t,gravity:r=[0,-9.81,0],fixedStep:n=1/120,maxSteps:i=8}={}){if(this.setTerrain(t),this.#r=kr(r,"gravity"),this.#n=Wt(n,1/1e4,1,"fixedStep"),!Number.isInteger(i))throw TypeError("maxSteps must be an integer");this.#o=Wt(i,1,64,"maxSteps")}setTerrain(t){if(t!==void 0&&!(t instanceof Ur))throw TypeError("Expected TerrainCollision");return this.#t=t,this}get size(){return this.#e.size}add({id:t,position:r,radius:n,velocity:i=Ma,mass:o=1,restitution:s=0,friction:a=0}){if(typeof t!="string"||!t.trim()||this.#e.has(t))throw TypeError("Expected unique nonempty sphere id");if(this.size>=256)throw RangeError("SphereWorld limit is 256 bodies");return this.#e.set(t,{id:t,position:kr(r,"position"),velocity:kr(i,"velocity"),radius:Wt(n,1e-6,1e9,"radius"),mass:Wt(o,1e-9,1e9,"mass"),restitution:Wt(s,0,1,"restitution"),friction:Wt(a,0,1,"friction")}),this}#a(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown sphere id");return r}get(t){return Ta(this.#a(t))}setVelocity(t,r){return this.#a(t).velocity=kr(r,"velocity"),this}remove(t){return this.#e.delete(t)}clear(){this.#e.clear(),this.#s=0}step(t){Wt(t,0,1e9,"elapsedSeconds");let r=this.#n,n=this.#s+t,i=Math.floor(n/r+1e-10),o=Math.min(i,this.#o),s={steps:o,contacts:0,droppedTime:(i-o)*r,limited:!1};if(o){let a=Array.from(this.#e.values(),Ta).sort(Ji);for(let c=0;c<o;c++)Ll(a,this.#t,this.#r,r,s);for(let c of a)this.#e.set(c.id,c)}return this.#s=Math.max(0,n-i*r),s}};var Xn=class{#e;#t;#r;#n;#o;#s;#a;#m;#u=!1;#f=[0,0,0];constructor(t,{position:r,radius:n,height:i,gravity:o=9.81,jumpSpeed:s=5,maxSlope:a,iterations:c,snapDistance:f,stepHeight:l}){if(!Number.isFinite(o)||o<0)throw RangeError("Expected nonnegative gravity");if(!Number.isFinite(s)||s<0)throw RangeError("Expected nonnegative jumpSpeed");this.#e=t,this.#t=n,this.#r=i,this.#o=o,this.#s=s,this.#n={maxSlope:a,iterations:c,snapDistance:f,stepHeight:l};let u=t.moveCapsule(r,n,i,[0,0,0],this.#n);this.#a=u.position,this.#m=u.grounded}setTerrain(t){let r=t.moveCapsule(this.#a,this.#t,this.#r,[0,0,0],this.#m?this.#n:{...this.#n,snapDistance:0,stepHeight:0});return this.#e=t,this.#a=r.position,this.#m=r.grounded&&this.#f[1]<=0,this.#m&&(this.#f[1]=0),this}get position(){return this.#a.slice()}get velocity(){return this.#f.slice()}get grounded(){return this.#m}step(t,r=[0,0],n=!1){if(!Number.isFinite(t)||t<=0)throw RangeError("Expected positive seconds");if(!(Array.isArray(r)||ArrayBuffer.isView(r))||r.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw TypeError("Expected horizontal velocity [vx, vz]");if(typeof n!="boolean")throw TypeError("Expected boolean jump");let i=this.#m&&n&&!this.#u&&this.#s>0,o=this.#m&&!i,s=i?this.#s:this.#f[1],a=o?0:s-this.#o*t,c=[r[0]*t,(s+a)*.5*t,r[1]*t],f=this.#e.moveCapsule(this.#a,this.#t,this.#r,c,o?this.#n:{...this.#n,snapDistance:0,stepHeight:0}),l=a>0&&f.contacts.some(u=>u.normal[1]<0);return this.#f=[(f.position[0]-this.#a[0])/t,f.grounded||l?0:a,(f.position[2]-this.#a[2])/t],this.#a=f.position.slice(),this.#m=f.grounded,this.#u=n,{...f,velocity:this.velocity}}};function Wr(e,t){if(!Number.isSafeInteger(e)||e<1)throw RangeError(t+" must be a positive safe integer");return e}function Qi(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function zl(e,t,r,n){if(!Array.isArray(t)||!t.length)throw TypeError("Expected a nonempty pages array");let i=new Map,o=[];for(let a of t){let c={...a},{id:f,center:l,radius:u,error:h,bytes:d}=c;if(typeof f!="string"||!f.trim()||i.has(f)||e.has(r+f))throw TypeError("Expected a unique unused geometry page id");if(!(Array.isArray(l)||l instanceof Float32Array||l instanceof Float64Array)||l.length!==3||!Array.from(l).every(Qi))throw TypeError("Expected three finite page center coordinates");if(!Qi(u)||u<0||!Qi(h)||h<0)throw RangeError("Page radius and error must be finite and nonnegative");Wr(d,"page.bytes"),c.center=Object.freeze(Array.from(l)),c.parent??=null,i.set(f,{page:Object.freeze(c),name:r+f,children:[]})}for(let a of i.values()){let{parent:c,error:f,bytes:l}=a.page;if(c===null){if(l>n)throw RangeError("Root pages exceed maxBytes");n-=l,o.push(a)}else{let u=i.get(c);if(!u)throw RangeError("Unknown page parent: "+c);if(f>u.page.error)throw RangeError("Page error must not increase down the hierarchy");u.children.push(a)}}let s=o.slice();for(let a of s)for(let c of a.children)s.push(c);if(s.length!==i.size)throw RangeError("Geometry page cycle");return{nodes:i,roots:o}}function Bl(e,t,r){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");let{m:n}=_t(e,Wr(t,"width")/Wr(r,"height")),i=[];for(let a=0;a<3;a++)for(let c of[-1,1]){let f=n[3]+c*n[a],l=n[7]+c*n[a+4],u=n[11]+c*n[a+8];i.push([f,l,u,n[15]+c*n[a+12],Math.hypot(f,l,u)])}let o=e.near??.05,s=r/(2*Math.tan((e.fov??Math.PI/3)/2));return{m:n,near:o,focal:s,score({page:{center:[a,c,f],radius:l,error:u}}){for(let[d,p,m,y,x]of i)if(d*a+p*c+m*f+y<-x*l)return-1;let h=n[3]*a+n[7]*c+n[11]*f+n[15];return u*s/Math.max(o,h-l)}}}function Dl(e){let t=new Set;for(let n of[e.positions,e.indices,e.normals,e.uvs,e.tangents])n!==void 0&&t.add(n.buffer);let r=0;for(let n of t)r+=n.byteLength;return r}function eo({probe:e}){try{return e(),!0}catch(t){if(t instanceof RangeError)return!1;throw t}}var to=class{#e;#t;#r;#n;#o;#s;#a;#m;#u;#f;#c=new Set;#h=new Map;#d=new Map;#l=new Map;#i=new Map;#p=new Set;#g=new Set;#y=0;#v=0;#x=0;#b=0;#w=!1;#T=!1;#E=!1;#A;#F;#R=0;#M;constructor(t,{pages:r,load:n,maxBytes:i,concurrency:o=4,errorPixels:s=2,hysteresis:a=.15,prefix:c="pages/",onError:f=()=>{}}={}){if(!(t instanceof rt))throw TypeError("Expected a native Scene");if(typeof n!="function"||typeof f!="function")throw TypeError("Expected load and onError functions");if(typeof c!="string")throw TypeError("Expected a string prefix");if(!Number.isFinite(s)||s<=0||!Number.isFinite(a)||a<0||a>=1)throw RangeError("Expected errorPixels > 0 and 0 <= hysteresis < 1");this.#s=Wr(i,"maxBytes"),this.#a=Wr(o,"concurrency"),this.#e=t,this.#n=n,this.#o=f,this.#m=s,this.#u=a;let l=zl(t,r,c,i);this.#t=l.nodes,this.#r=l.roots}get visibleIds(){return Array.from(this.#p,t=>t.page.id)}get stats(){let t=0,r=0,n=0,i=0;for(let o of this.#i.keys())t+=o.page.bytes;for(let o of this.#p)r+=this.#i.get(o).triangles;for(let o of this.#l.values())o.signal.aborted&&n++;for(let o of this.#c)!this.#i.has(o)&&!this.#l.has(o)&&i++;return{resident:this.#i.size,residentBytes:t,reservedBytes:this.#y,active:this.#l.size,canceling:n,queued:i,failed:this.#g.size,visible:this.#p.size,triangles:r,blocked:this.#v,evictions:this.#b,loads:this.#x}}update(t,r,n){if(this.#E)throw Error("GeometryPages is disposed");let i=Bl(t,r,n),o=this.#f;return o&&i.focal===o.focal&&i.near===o.near&&i.m.every((s,a)=>s===o.m[a])?this:(this.#f=i,this.#S(!0),this)}retry(t){if(this.#E)throw Error("GeometryPages is disposed");let r=this.#t.get(t);if(!r)throw RangeError("Unknown geometry page: "+t);return this.#g.delete(r)&&this.#S(!0),this}idle(){return this.#A??Promise.resolve()}dispose(){this.#E||(this.#E=!0,this.#t.clear(),this.#r=[],this.#f=void 0,this.#g.clear(),this.#n=null,this.#S(!0))}#N(){let t=this.#h;this.#h=new Map,this.#c.clear(),this.#d.clear(),this.#v=0;let r=this.#s,n=[];for(let s of this.#r){let a=this.#f.score(s);a<0||this.#g.has(s)||(r-=s.page.bytes,this.#c.add(s),n.push({node:s,score:a}))}let i=n;for(;i.length;){let s=[];i.sort((a,c)=>c.score-a.score);for(let{node:a,score:c}of i){let f=this.#m*(t.has(a)?1-this.#u:1);if(!a.children.length||c<=f)continue;let l=0,u=!1,h=[];for(let d of a.children){let p=this.#f.score(d);if(!(p<0)){if(this.#g.has(d)){u=!0;break}l+=d.page.bytes,h.push({node:d,score:p})}}if(!(u||!h.length)){if(l>r){this.#v++;continue}r-=l,this.#h.set(a,h.map(d=>d.node));for(let d of h)this.#c.add(d.node),s.push(d)}}i=s}let o=new Set;for(let{node:s}of n)this.#i.has(s)?this.#I(s,o):this.#d.set(s,null);this.#U(o);for(let[s,a]of this.#l)this.#c.has(s)||a.abort();for(let[s,a]of this.#i)this.#c.has(s)||(this.#i.delete(s),this.#b++,eo(a)&&this.#e.remove(s.name),this.#k(s,a.asset),this.#y-=s.page.bytes)}#I(t,r){let n=[t];for(;n.length;){let i=n.pop(),o=this.#h.get(i);if(o){let s={node:i,missing:0};for(let a of o)this.#i.has(a)||(this.#d.set(a,s),s.missing++);if(!s.missing){for(let a of o)n.push(a);continue}}r.add(i)}}#U(t){for(let r of this.#p)!t.has(r)&&eo(this.#i.get(r))&&this.#e.set(r.name,{visible:!1});for(let r of t)this.#p.has(r)||this.#e.set(r.name,{visible:!0});this.#p=t}#P(t){if(!this.#d.has(t))return;let r=this.#d.get(t);if(this.#d.delete(t),r&&--r.missing)return;let n=new Set;this.#I(r?.node??t,n),r&&(this.#p.delete(r.node),eo(this.#i.get(r.node))&&this.#e.set(r.node.name,{visible:!1}));for(let i of n)this.#p.add(i),this.#e.set(i.name,{visible:!0})}#S(t=!1){if(this.#w||=t,!this.#T){this.#T=!0,this.#A??=new Promise(r=>{this.#F=r});try{do{this.#w&&(this.#w=!1,this.#N()),(this.#E||!this.#d.size)&&(clearTimeout(this.#M),this.#M=void 0);for(let r of this.#d.keys()){if(this.#w||this.#l.size>=this.#a)break;if(this.#l.has(r)||r.page.bytes>this.#s-this.#y)continue;if(this.#R>=16){this.#M??=setTimeout(()=>{this.#R=0,this.#M=void 0,this.#S()},0);break}let n=new AbortController;this.#R++,this.#y+=r.page.bytes,this.#l.set(r,n),this.#L(r,n.signal)}}while(this.#w)}finally{this.#T=!1,!this.#l.size&&this.#M===void 0&&(this.#R=0,this.#E&&(this.#e=this.#o=null),this.#F(),this.#A=this.#F=void 0)}}}#_(t,r){try{this.#o(r,t.page)}catch{}}#k(t,r){try{r?.dispose?.()}catch(n){this.#_(t,n)}}async#L(t,r){let n,i=!1;try{if(n=await this.#n(t.page,r),r.aborted||this.#E)return;let{mesh:o,material:s=null,dispose:a}=n;if(a!==void 0&&typeof a!="function")throw TypeError("Expected an asset dispose function");if(Dl(o)>t.page.bytes)throw RangeError("Mesh exceeds page byte reservation: "+t.page.id);let c=o.indices.length/3;if(r.aborted||this.#E)return;this.#e.add({id:t.name,mesh:o,material:s,visible:!1});let f=this.#e.bindTransform(t.name);if(r.aborted||this.#E){this.#e.remove(t.name);return}this.#i.set(t,{asset:n,probe:f,triangles:c}),this.#x++,this.#P(t)}catch(o){await Promise.resolve(),!r.aborted&&!this.#E&&(i=!0,this.#g.add(t),this.#_(t,o))}finally{this.#i.has(t)||(this.#k(t,n),this.#y-=t.page.bytes),this.#l.delete(t),this.#S(i)}}};var Cl=new Uint8Array(new Uint16Array([1]).buffer)[0]===1,ro=[["positions",3,0],["normals",3,1],["uvs",2,2],["tangents",4,4]];function Aa(e){let t=e.positions?.length/3;if(!Number.isInteger(t)||t<=0)throw RangeError("Invalid page vertex count");for(let[n,i]of ro){let o=e[n];if(o!==void 0){if(!(o instanceof Float32Array)||o.length!==t*i||!o.every(Number.isFinite))throw RangeError("Invalid page "+n);if(n==="tangents"){for(let s=0;s<o.length;s+=4)if(Math.abs(Math.hypot(o[s],o[s+1],o[s+2])-1)>.001||Math.abs(o[s+3])!==1)throw RangeError("Invalid page tangent frame")}}}let{indices:r}=e;if(!(r instanceof Uint16Array||r instanceof Uint32Array)||!r.length||r.length%3||!r.every(n=>n<t))throw RangeError("Invalid page indices")}function Fa(e,t,r){let n=ro.filter(([,,o])=>!o||r&o).map(([o,s])=>[o,Float32Array,e*s]);n.push(["indices",r&8?Uint32Array:Uint16Array,t]);let i=n.reduce((o,[,s,a])=>o+s.BYTES_PER_ELEMENT*a,16);return{fields:n,bytes:i}}function Ia(e,t,r){let n={},i=new DataView(e),o=16;for(let[s,a,c]of t)if(Cl)n[s]=new a(e,o,c),r&&n[s].set(r[s]),o+=a.BYTES_PER_ELEMENT*c;else{let f=a===Float32Array?"Float32":a===Uint16Array?"Uint16":"Uint32";r||(n[s]=new a(c));for(let l=0;l<c;l++,o+=a.BYTES_PER_ELEMENT)r?i["set"+f](o,r[s][l],!0):n[s][l]=i["get"+f](o,!0)}return n}function Sa(e){Aa(e);let t=e.positions.length/3,r=e.indices.length,n=e.indices instanceof Uint32Array?8:0;for(let[c,,f]of ro)e[c]&&(n|=f);let{fields:i,bytes:o}=Fa(t,r,n),s=new ArrayBuffer(o),a=new DataView(s);return[827344705,t,r,n].forEach((c,f)=>a.setUint32(f*4,c,!0)),Ia(s,i,e),s}function Na(e){let t=ArrayBuffer.isView(e)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength).slice().buffer:e;if(!(t instanceof ArrayBuffer)||t.byteLength<16)throw RangeError("Missing mesh page header");let r=new DataView(t),n=r.getUint32(12,!0);if(r.getUint32(0,!0)!==827344705||n>15)throw RangeError("Unsupported mesh page format");let{fields:i,bytes:o}=Fa(r.getUint32(4,!0),r.getUint32(8,!0),n);if(o!==t.byteLength)throw RangeError("Invalid mesh page length");let s=Ia(t,i);return Aa(s),s}function Ua(e){let t=2166136261;for(let r of new Uint8Array(e))t=Math.imul(t^r,16777619);return t>>>0}function Ol(e,{material:t,fetch:r=globalThis.fetch}={}){let n=new URL(e,globalThis.location?.href);return async(i,o)=>{if(o?.throwIfAborted(),!i.url)throw TypeError("Missing mesh page URL");let s=await r(new URL(i.url,n),{signal:o});if(!s.ok)throw Error("Mesh page "+i.id+" HTTP "+s.status);let a=await s.arrayBuffer();if(o?.throwIfAborted(),a.byteLength!==i.bytes)throw RangeError("Mesh page byte count mismatch");if(i.checksum!==void 0&&Ua(a)!==i.checksum)throw Error("Mesh page checksum mismatch");return{mesh:Na(a),material:t}}}function Ra(e,t,r){let n=new Float32Array(r+1);for(let i=0;i<=r;i++)if(n[i]=e+t*(i/r-.5),!Number.isFinite(n[i])||i&&n[i]<=n[i-1])throw RangeError("Heightfield coordinates exceed float32 precision");return n}function Gl(e,t){let{stride:r,heights:n,cells:i,xs:o,zs:s}=e,{x:a,z:c,step:f}=t,l=i*f,u=1/0,h=-1/0,d=0,p=0;for(let m=0;m<=l;m++){let y=c+m-m%f,x=m%f?(s[c+m]-s[y])/(s[y+f]-s[y]):0;for(let g=0;g<=l;g++){let v=(c+m)*r+a+g,w=n[v];u=Math.min(u,w),h=Math.max(h,w);let b=a+g-g%f,E=g%f?(o[a+g]-o[b])/(o[b+f]-o[b]):0;if(!E&&!x)continue;let M=v-g%f-m%f*r,T=n[M],A=f*r,F=T+(E>x?(E-x)*(n[M+f]-T):(x-E)*(n[M+A]-T))+(E&&x?Math.min(E,x)*(n[M+A+f]-T):0),U=Math.abs(w-F);d=Math.max(d,U),(!g||!m||g===l||m===l)&&(p=Math.max(p,U))}}return{low:u,high:h,error:d,edge:p}}function Vl(e,t,r){let{stride:n,heights:i,cells:o,xs:s,zs:a}=e,c=o+1,f=c*c,l=f+(r?4*o:0),u=new Float32Array(l*3),h=new Float32Array(l*3),d=new Float32Array(l*2),p=l<=65536?Uint16Array:Uint32Array,m=o*o+(r?4*o:0),y=new p(6*m),x=0;function g(w,b,E,M){y[x++]=w,y[x++]=E,y[x++]=M,y[x++]=w,y[x++]=M,y[x++]=b}let v=n-1;for(let w=0;w<c;w++)for(let b=0;b<c;b++){let E=w*c+b,M=t.x+b*t.step,T=t.z+w*t.step;u.set([s[M],i[T*n+M],a[T]],3*E),d.set([M/v,T/v],2*E);let A=Math.max(M-1,0),F=Math.min(M+1,v),U=Math.max(T-1,0),I=Math.min(T+1,v),R=(i[T*n+A]-i[T*n+F])/(s[F]-s[A]),_=(i[U*n+M]-i[I*n+M])/(a[I]-a[U]),N=Math.hypot(R,1,_);h.set([R/N,1/N,_/N],3*E),b&&w&&g(E-c-1,E-c,E-1,E)}if(r){let w=[];for(let b=0;b<o;b++)w.push(b);for(let b=0;b<o;b++)w.push(b*c+o);for(let b=0;b<o;b++)w.push(f-1-b);for(let b=0;b<o;b++)w.push((o-b)*c);for(let b=0;b<w.length;b++){let E=w[b],M=f+b,T=(b+1)%w.length;u.set(u.subarray(3*E,3*E+3),3*M),u[3*M+1]-=r,h.set(h.subarray(3*E,3*E+3),3*M),d.set(d.subarray(2*E,2*E+2),2*M),g(E,M,w[T],f+T)}}return{positions:u,normals:h,indices:y,uvs:d}}function jl({height:e,size:t=100,center:r=[0,0],levels:n=3,cells:i=16,skirt:o}){if(typeof e!="function")throw TypeError("Expected a height function");if(!Number.isFinite(t)||t<=0||r?.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1])||o!==void 0&&(!Number.isFinite(o)||o<0))throw RangeError("Invalid heightfield size, center or skirt");if(!Number.isInteger(n)||n<1||n>9||!Number.isInteger(i)||i<1||i*2**(n-1)>4096)throw RangeError("Invalid heightfield levels or cells");let s=2**(n-1),a=i*s,c=a+1,f=Ra(r[0],t,a),l=Ra(r[1],t,a),u=new Float32Array(c*c);for(let g=0;g<=a;g++)for(let v=0;v<=a;v++){let w=e(f[v],l[g]);if(!Number.isFinite(w)||!Number.isFinite(Math.fround(w)))throw RangeError("Invalid height at "+v+","+g);u[g*c+v]=w}let h={stride:c,heights:u,cells:i,xs:f,zs:l},d=[],p=0;function m(g,v,w,b,E){let M=g+"-"+v/(b*i)+"-"+w/(b*i),T={id:M,parent:E,x:v,z:w,step:b};if(Object.assign(T,Gl(h,T)),d.push(T),g>0&&(p=Math.max(p,T.edge)),b>1){let A=i*b/2;for(let F of[0,A])for(let U of[0,A]){let I=m(g+1,v+U,w+F,b/2,M);T.error=Math.max(T.error,I.error)}}return T}m(0,0,0,s,null),o??=2*p+t/a*.05;let y=[],x=new Map;for(let g of d){let{id:v,parent:w,x:b,z:E,step:M,error:T,low:A,high:F}=g,U=i*M,I=Math.fround(A-o),R=[(f[b]+f[b+U])/2,(I+F)/2,(l[E]+l[E+U])/2],_=Math.hypot(f[b+U]-f[b],F-I,l[E+U]-l[E])/2;if(!Number.isFinite(Math.fround(_))||!Number.isFinite(Math.fround(T)))throw RangeError("Heightfield radius or error exceeds float32 range");let N=Sa(Vl(h,g,o)),P=v+".agp";x.set(P,N),y.push({id:v,parent:w,center:R,radius:_,error:T,url:P,bytes:N.byteLength,checksum:Ua(N)})}return{pages:y,files:x}}var Hr=[0,0,0],Kn=[[1,0,0],[0,1,0],[0,0,1]],Zn=[0,1,2],ct=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],io=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Ft=(e,t)=>[t*e[0],t*e[1],t*e[2]],Se=(e,t,r=1)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],It=(e,t)=>Se(e,t,-1),We=e=>Math.sqrt(ct(e,e)),$n=(e,t)=>Math.min(t,Math.max(-t,e)),ii=e=>e<0?-1:1,oo=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function $e(e,t,r=-1e9,n=1e9){if(!Number.isFinite(e)||e<r||e>n)throw RangeError(t+" must be in ["+r+", "+n+"]");return e}function qn(e,t,r){if(!Number.isInteger(e))throw TypeError(t+" must be an integer");return $e(e,t,1,r)}function Pt(e,t,r=3){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==r)throw TypeError(t+" requires "+r+" components");return Array.from(e,n=>$e(n,t))}function no(e,t){$e(e[0],t),$e(e[1],t),$e(e[2],t)}function _a(e,t){if(typeof e!="string"||!e.trim()||t.has(e))throw TypeError("Expected a unique nonempty id")}function Oa(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(!(t>1e-12))throw RangeError("Degenerate rotation");return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function so(e,t,r){let n=We(t);if(!n)return e;let i=n*r/2,o=Math.cos(i),s=Math.sin(i)/n,a=s*t[0],c=s*t[1],f=s*t[2];return Oa([o*e[0]+e[3]*a+(c*e[2]-f*e[1]),o*e[1]+e[3]*c+(f*e[0]-a*e[2]),o*e[2]+e[3]*f+(a*e[1]-c*e[0]),e[3]*o-(a*e[0]+c*e[1]+f*e[2])])}function Jn(e){let t=e[0],r=e[1],n=e[2],i=e[3];return[[1-2*(r*r+n*n),2*(t*r+i*n),2*(t*n-i*r)],[2*(t*r-i*n),1-2*(t*t+n*n),2*(r*n+i*t)],[2*(t*n+i*r),2*(r*n-i*t),1-2*(t*t+r*r)]]}var $r=(e,t)=>Se(Se(Ft(e[0],t[0]),e[1],t[1]),e[2],t[2]),Xl=(e,t)=>e.map(r=>ct(r,t));function ao(e,t,r){let n=e[0],i=e[1],o=e[2],s=ct(n,r)*t[0],a=ct(i,r)*t[1],c=ct(o,r)*t[2];return[n[0]*s+i[0]*a+o[0]*c,n[1]*s+i[1]*a+o[1]*c,n[2]*s+i[2]*a+o[2]*c]}var Ga=(e,t)=>ao(e.frame,e.inverseInertia,t);function co(e,t,r){let n=Pt(t,"velocity"),i=Pt(r,"angularVelocity");if(!e.mass&&(We(n)||We(i)))throw RangeError("Static bodies cannot move");e.velocity=n,e.angularVelocity=i}function ql({id:e,shape:t,position:r,rotation:n=[0,0,0,1],velocity:i=Hr,angularVelocity:o=Hr,friction:s=.6,restitution:a=0,mass:c=1,radius:f,halfExtents:l}){let u={id:e,shape:t,position:Pt(r,"position"),rotation:Oa(Pt(n,"rotation",4)),mass:$e(c,"mass",0,1e6),friction:$e(s,"friction",0,4),restitution:$e(a,"restitution",0,1)};if(u.frame=Jn(u.rotation),u.im=c?1/$e(c,"mass",1e-6,1e6):0,co(u,i,o),t==="sphere")u.radius=$e(f,"radius",1e-5,1e6),u.inertia=Zn.map(()=>.4*c*f*f);else if(t==="box"){let h=u.halfExtents=Pt(l,"halfExtents").map(d=>$e(d,"halfExtents",1e-5,1e6));u.inertia=Zn.map(d=>c*(h[(d+1)%3]**2+h[(d+2)%3]**2)/3)}else throw TypeError("Expected sphere or box");return u.inverseInertia=u.inertia.map(h=>c?1/h:0),u.extent=u.radius??Math.min(...u.halfExtents),u.offset=0,u.correction=null,u}function Wl(e,t,r){if($a(e.velocity,t,r),e.position=Se(e.position,e.velocity,r),!We(e.angularVelocity))return;let n=e.angularVelocity,i;if(e.shape==="box"){i=ao(e.frame,e.inertia,n);let o=Jn(so(e.rotation,n,r/2));n=ao(o,e.inverseInertia,i)}e.rotation=so(e.rotation,n,r),e.frame=Jn(e.rotation),i&&(e.angularVelocity=Ga(e,i))}function Hl(e,t){let r=It(t.position,e.position),n=e.radius+t.radius,i=We(r);if(i>n)return[];let o=i?Ft(r,1/i):Kn[0];return[{n:o,depth:n-i,p:Se(e.position,o,(e.radius+i-t.radius)/2)}]}function ka(e,t){let r=e.halfExtents,n=Xl(e.frame,It(t.position,e.position)),i=n.map((c,f)=>c-$n(c,r[f])),o=We(i);if(o>t.radius)return[];let s,a;if(o)s=$r(e.frame,Ft(i,1/o)),a=t.radius-o;else{let c=r.map((l,u)=>l-Math.abs(n[u])),f=c.indexOf(Math.min(...c));s=Ft(e.frame[f],ii(n[f])),a=t.radius+c[f]}return[{n:s,depth:a,p:Se(t.position,s,a/2-t.radius)}]}function Pa(e,t,r,n){let i=e.frame[0],o=e.frame[1],s=e.frame[2],a=e.halfExtents;return Math.abs(i[0]*t+i[1]*r+i[2]*n)*a[0]+Math.abs(o[0]*t+o[1]*r+o[2]*n)*a[1]+Math.abs(s[0]*t+s[1]*r+s[2]*n)*a[2]}function La(e,t,r){let n=e.position;for(let i of Zn)t!==i&&(n=Se(n,e.frame[i],ii(ct(e.frame[i],r))*e.halfExtents[i]));return n}function Yl(e,t,r,n,i){let o=La(e,r,i),s=La(t,n,Ft(i,-1)),a=e.frame[r],c=t.frame[n],f=It(s,o),l=ct(a,c),u=ct(f,a),h=ct(f,c),d=$n((u-l*h)/(1-l*l),e.halfExtents[r]),p=$n(l*d-h,t.halfExtents[n]);return Ft(Se(Se(o,a,$n(u+l*p,e.halfExtents[r])),Se(s,c,p)),.5)}function fo(e,t,r){return(e[0]-t[0])*r[0]+(e[1]-t[1])*r[1]+(e[2]-t[2])*r[2]}function za(e,t,r,n){if(!e.length)return e;let i,o=e[e.length-1],s=fo(o,t,r)-n;for(let a=0;a<e.length;a++){let c=e[a],f=fo(c,t,r)-n;(f>0||f*s<0)&&(i??=e.slice(0,a)),f*s<0&&i.push(Se(o,It(c,o),s/(s-f))),i&&f<=0&&i.push(c),o=c,s=f}return i??e}function Ba(e,t,r,n,i){let o=Math.abs(ct(t.frame[0],n)),s=Math.abs(ct(t.frame[1],n)),a=Math.abs(ct(t.frame[2],n)),c=o>=s&&o>=a?0:s>=a?1:2,f=Se(e.position,n,e.halfExtents[r]),l=Se(t.position,t.frame[c],-ii(ct(t.frame[c],n))*t.halfExtents[c]),u=(c+1)%3,h=(c+2)%3,d=t.halfExtents[u],p=t.halfExtents[h],m=Se(l,t.frame[u],d),y=Se(l,t.frame[u],-d),x=t.frame[h],g=[Se(m,x,p),Se(y,x,p),Se(y,x,-p),Se(m,x,-p)];for(let w of Zn)w!==r&&(g=za(g,f,e.frame[w],e.halfExtents[w]),g=za(g,f,Ft(e.frame[w],-1),e.halfExtents[w]));let v=[];for(let w of g){let b=fo(f,w,n);b>=-1e-10&&v.push({p:Se(w,n,b/2),depth:Math.max(0,b),n:i})}return v}function $l(e,t){let r=It(t.position,e.position),n=1/0,i,o,s,a,c,f;function l(h,d,p,m,y,x){let g=r[0]*h+r[1]*d+r[2]*p,v=Pa(e,h,d,p)+Pa(t,h,d,p)-Math.abs(g);if(v<0)return!1;if(v+(m?0:1e-6)<n){let w=ii(g);i=w*h,o=w*d,s=w*p,n=v,a=m,c=y,f=x}return!0}for(let h of[e,t])for(let d=0;d<3;d++){let p=h.frame[d];if(!l(p[0],p[1],p[2],h,d))return[]}for(let h=0;h<3;h++)for(let d=0;d<3;d++){let p=e.frame[h],m=t.frame[d],y=p[1]*m[2]-p[2]*m[1],x=p[2]*m[0]-p[0]*m[2],g=p[0]*m[1]-p[1]*m[0],v=Math.sqrt(y*y+x*x+g*g);if(v>1e-7){let w=1/v;if(!l(w*y,w*x,w*g,null,h,d))return[]}}let u=[i,o,s];return a?a===e?Ba(e,t,c,u,u):Ba(t,e,c,Ft(u,-1),u):[{n:u,depth:n,p:Yl(e,t,c,f,u)}]}function Va(e,t){return e.radius&&t.radius?Hl(e,t):t.radius?ka(e,t):e.radius?ka(t,e).map(r=>({...r,n:Ft(r.n,-1)})):$l(e,t)}var Qn=3,ei=6,ti=9,ri=12,dr=15,et=16,Yt=10,Ot=Yt+17,Lt=Ot+17,hr=Lt+17,ja=0,Xa=1,qa=2,Wa=3,ni=4,lo=5,uo=6,Ha=7,ho=8,po=9;function Yr(e,t,r){return e[t]*r[0]+e[t+1]*r[1]+e[t+2]*r[2]}function Da(e,t,r,n,i,o){let s=n.frame[0],a=n.frame[1],c=n.frame[2],f=n.inverseInertia;e[t]=i[1]*o[2]-i[2]*o[1],e[t+1]=i[2]*o[0]-i[0]*o[2],e[t+2]=i[0]*o[1]-i[1]*o[0];let l=Yr(e,t,s)*f[0],u=Yr(e,t,a)*f[1],h=Yr(e,t,c)*f[2];e[r]=s[0]*l+a[0]*u+c[0]*h,e[r+1]=s[1]*l+a[1]*u+c[1]*h,e[r+2]=s[2]*l+a[2]*u+c[2]*h}function Wn(e,t,r,n,i,o,s){e[t]=s[0],e[t+1]=s[1],e[t+2]=s[2],Da(e,t+Qn,t+ti,r,i,s),Da(e,t+ei,t+ri,n,o,s),e[t+dr]=r.im+n.im+Ht(e,t+Qn,e,t+ti)+Ht(e,t+ei,e,t+ri),e[t+et]=0}function Ht(e,t,r,n){return e[t]*r[n]+e[t+1]*r[n+1]+e[t+2]*r[n+2]}function Ya(e,t,r,n,i){return Ht(e,t,r,i)-Ht(e,t,r,n)+Ht(e,t+ei,r,i+3)-Ht(e,t+Qn,r,n+3)}function $a(e,t,r){e[0]+=t[0]*r,e[1]+=t[1]*r,e[2]+=t[2]*r}function Hn(e,t,r,n,i){e[t]+=r[n]*i,e[t+1]+=r[n+1]*i,e[t+2]+=r[n+2]*i}function Kl(e,t,r,n,i,o,s,a){o&&(Hn(r,n,e,t,-o*s),Hn(r,i,e,t,o*a),Hn(r,n+3,e,t+ti,-o),Hn(r,i+3,e,t+ri,o))}function Zl(e,t,r){let n=$r(e.frame,r.anchorA),i=$r(t.frame,r.anchorB),o=It(Se(t.position,i),Se(e.position,n)),s=We(o),a=s?Ft(o,1/s):Kn[0];return{a:e,b:t,r:n,s:i,n:a,bias:.65*(r.length-s)}}function Jl(e,t,r,n){let{a:i,b:o,n:s,p:a}=n;if(e[t+ja]=i.offset,e[t+Xa]=o.offset,e[t+qa]=i.im,e[t+Wa]=o.im,e[t+po]=0,!a){Wn(e,t+Yt,i,o,n.r,n.s,s),e[t+ni]=0,e[t+lo]=n.bias;return}let c=It(a,i.position),f=It(a,o.position);Wn(e,t+Yt,i,o,c,f,s);let l=io(s,Math.abs(s[0])<.8?Kn[0]:Kn[1]),u=Ft(l,1/We(l));Wn(e,t+Ot,i,o,c,f,u),Wn(e,t+Lt,i,o,c,f,io(s,u));let h=Ht(e,t+Ot+Qn,e,t+Lt+ti)+Ht(e,t+Ot+ei,e,t+Lt+ri),d=Ya(e,t+Yt,r,i.offset,o.offset);e[t+Ha]=h,e[t+ho]=e[t+Ot+dr]*e[t+Lt+dr]-h*h,e[t+uo]=Math.sqrt(i.friction*o.friction),e[t+ni]=d<-.5?-d*Math.max(i.restitution,o.restitution):0,e[t+lo]=.65*Math.max(0,n.depth-1e-4)}function xt(e,t,r,n,i){return e[t]*r+e[t+1]*n+e[t+2]*i}function Ql(e,t,r,n){let i=e[t+ja]|0,o=e[t+Xa]|0,s=e[t+qa],a=e[t+Wa],c=t+Yt,f=e[c+et],l=e[t+po],u=r[i],h=r[i+1],d=r[i+2],p=r[o],m=r[o+1],y=r[o+2],x=r[i+3],g=r[i+4],v=r[i+5],w=r[o+3],b=r[o+4],E=r[o+5],M=f+(e[t+ni]-(xt(e,c,p,m,y)-xt(e,c,u,h,d)+xt(e,c+6,w,b,E)-xt(e,c+3,x,g,v)))/e[c+dr],T=l+(e[t+lo]-Ya(e,c,r,i+6,o+6))/e[c+dr];n&&(M=Math.max(0,M),T=Math.max(0,T)),e[c+et]=M,e[t+po]=T;{let F=M-f;if(F){let U=-F*s,I=F*a;u+=e[c]*U,h+=e[c+1]*U,d+=e[c+2]*U,p+=e[c]*I,m+=e[c+1]*I,y+=e[c+2]*I,x+=e[c+9]*-F,g+=e[c+10]*-F,v+=e[c+11]*-F,w+=e[c+12]*F,b+=e[c+13]*F,E+=e[c+14]*F}}let A=T-l;if(A){let F=-A*s,U=A*a;r[i+6]+=e[c]*F,r[i+7]+=e[c+1]*F,r[i+8]+=e[c+2]*F,r[o+6]+=e[c]*U,r[o+7]+=e[c+1]*U,r[o+8]+=e[c+2]*U,r[i+9]+=e[c+9]*-A,r[i+10]+=e[c+10]*-A,r[i+11]+=e[c+11]*-A,r[o+9]+=e[c+12]*A,r[o+10]+=e[c+13]*A,r[o+11]+=e[c+14]*A}if(n&&e[t+uo]&&!(e[t+ho]<=0)){let F=t+Ot,U=t+Lt,I=e[t+Ha],R=e[t+ho],_=xt(e,F,p,m,y)-xt(e,F,u,h,d)+xt(e,F+6,w,b,E)-xt(e,F+3,x,g,v),N=xt(e,U,p,m,y)-xt(e,U,u,h,d)+xt(e,U+6,w,b,E)-xt(e,U+3,x,g,v),P=e[t+uo]*M,k=e[F+et]+(I*N-e[U+dr]*_)/R,L=e[U+et]+(I*_-e[F+dr]*N)/R,S=k*k+L*L;if(S>P*P){let z=Math.sqrt(S);k*=P/z,L*=P/z}{let z=k-e[F+et];if(z){let C=-z*s,B=z*a;u+=e[F]*C,h+=e[F+1]*C,d+=e[F+2]*C,p+=e[F]*B,m+=e[F+1]*B,y+=e[F+2]*B,x+=e[F+9]*-z,g+=e[F+10]*-z,v+=e[F+11]*-z,w+=e[F+12]*z,b+=e[F+13]*z,E+=e[F+14]*z}}{let z=L-e[U+et];if(z){let C=-z*s,B=z*a;u+=e[U]*C,h+=e[U+1]*C,d+=e[U+2]*C,p+=e[U]*B,m+=e[U+1]*B,y+=e[U+2]*B,x+=e[U+9]*-z,g+=e[U+10]*-z,v+=e[U+11]*-z,w+=e[U+12]*z,b+=e[U+13]*z,E+=e[U+14]*z}}e[F+et]=k,e[U+et]=L}r[i]=u,r[i+1]=h,r[i+2]=d,r[o]=p,r[o+1]=m,r[o+2]=y,r[i+3]=x,r[i+4]=g,r[i+5]=v,r[o+3]=w,r[o+4]=b,r[o+5]=E}function Ca(e,t){return e?.length>=t?e:new Float64Array(Math.max(t,2*(e?.length??0)))}function Yn(e,t,r){r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2]}function eu(e,t,r,n,i,o){let s=o.data=Ca(o.data,hr*t.length),a=o.velocities=Ca(o.velocities,e.size*12),c=0;for(let f of e.values())f.correction&&(f.offset=c,a[c]=f.velocity[0],a[c+1]=f.velocity[1],a[c+2]=f.velocity[2],a[c+3]=f.angularVelocity[0],a[c+4]=f.angularVelocity[1],a[c+5]=f.angularVelocity[2],a[c+6]=a[c+7]=a[c+8]=a[c+9]=a[c+10]=a[c+11]=0,c+=12);for(let f=0;f<t.length;f++)Jl(s,f*hr,a,t[f]);n.length&&ru(t,n,s,a,r);for(let f=0;f<i;f++)for(let l=0;l<t.length*hr;l+=hr)Ql(s,l,a,l>=r*hr);for(let f of e.values()){if(!f.correction)continue;let l=f.offset;Yn(a,l,f.velocity),Yn(a,l+3,f.angularVelocity),Yn(a,l+6,f.correction.velocity),Yn(a,l+9,f.correction.angularVelocity)}}function tu(e){let t=e.position,r=e.frame,n=e.halfExtents,i=e.radius??Math.abs(r[0][0])*n[0]+Math.abs(r[1][0])*n[1]+Math.abs(r[2][0])*n[2],o=e.radius??Math.abs(r[0][1])*n[0]+Math.abs(r[1][1])*n[1]+Math.abs(r[2][1])*n[2],s=e.radius??Math.abs(r[0][2])*n[0]+Math.abs(r[1][2])*n[1]+Math.abs(r[2][2])*n[2];return{b:e,x0:t[0]-i,x1:t[0]+i,y0:t[1]-o,y1:t[1]+o,z0:t[2]-s,z1:t[2]+s}}function ru(e,t,r,n,i){let o=new Map;for(let s of t){let a=o.get(s.a);if(!a)o.set(s.a,[s]);else if(Array.isArray(a))a[0].b===s.b?a.push(s):o.set(s.a,new Map([[a[0].b,a],[s.b,[s]]]));else{let c=a.get(s.b);c?c.push(s):a.set(s.b,[s])}}for(let s=i;s<e.length;s++){let a=s*hr;if(r[a+ni])continue;let{a:c,b:f,n:l,p:u}=e[s],h=o.get(c.id),d=Array.isArray(h)?h:h?.get(f.id);if(!d?.length||d[0].b!==f.id)continue;let p=-1,m=.2*Math.min(c.extent,f.extent);for(let x=0;x<d.length;x++){let g=d[x].point,v=g[0]-u[0],w=g[1]-u[1],b=g[2]-u[2],E=Math.sqrt(v*v+w*w+b*b);E<m&&ct(l,d[x].normal)>.98&&(p=x,m=E)}if(p<0)continue;let y=d[p];for(let x=p+1;x<d.length;x++)d[x-1]=d[x];d.pop(),r[a+Yt+et]=y.impulse,r[a+Ot+et]=Yr(r,a+Ot,y.tangent),r[a+Lt+et]=Yr(r,a+Lt,y.tangent);for(let x=a+Yt;x<=a+Lt;x+=17)Kl(r,x,n,c.offset,f.offset,r[x+et],c.im,f.im)}}function nu(e,t){if(e===!1)return;if(e!==!0&&(!e||typeof e!="object"||Object.getPrototypeOf(e)!==Object.prototype))throw TypeError("sleep must be a boolean or an options object");let{linearThreshold:r=.05,angularThreshold:n=.05,time:i=.5}=e;return{linear:$e(r,"linearThreshold",0),angular:$e(n,"angularThreshold",0),time:$e(i,"sleep.time",0),needsSupport:We(t)>0}}function mo(e,t,r=!1){if(!t?.im)return 0;t.quiet=0;let n=t.asleep;if(!n)return 0;for(let i of n){let o=e.get(i);o.asleep=null,o.quiet=0,r&&(o.start=o.position,o.position=o.position.slice())}return n.length}function iu(e,t,r,n){let i=new Map,o=0;for(let s of e.values())s.asleep?o++:s.im&&i.set(s,[]);for(let{a:s,b:a,lambda:c}of t)(!s.im||!a.im)&&!c||(s.im&&i.get(s).push(a),a.im&&i.get(a).push(s));for(let s of i.keys()){let a=[s];s.visited=!0;let c=1/0,f=!r.needsSupport;for(let u=0;u<a.length;u++){let h=a[u];c=Math.min(c,h.quiet),(We(h.velocity)>r.linear||We(h.angularVelocity)>r.angular||We(It(h.position,h.start))>r.linear*n||h.correction&&We(h.correction.angularVelocity)>r.angular*n)&&(c=-1/0);for(let d of i.get(h))d.im?d.visited||(d.visited=!0,a.push(d)):f=!0;i.delete(h)}c=f&&c>=0?c+n:0;let l=c>0&&c+1e-12>=r.time?a.map(u=>u.id):null;for(let u of a)u.visited=!1,u.start=null,u.quiet=c,l&&(o++,u.asleep=l,u.velocity.fill(0),u.angularVelocity.fill(0),u.correction=null)}return o}function ou(e,t,r,n,i,o,s,a,c){let f=[];for(let g of e.values())g.asleep||(a&&g.im&&(g.start=g.position),g.im&&Wl(g,r,n),g.correction&&(g.correction.velocity.fill(0),g.correction.angularVelocity.fill(0)));let l=[],u=!1;function h(g,v){o.broadPairs++;let w=Va(g,v);w.length&&(g.asleep||v.asleep)&&(mo(e,g,!0),mo(e,v,!0),u=!0);for(let{n:b,p:E,depth:M}of w)f.push({a:g,b:v,n:b,p:E,depth:M,lambda:0})}let d=[];for(let g of e.values())d.push(tu(g));d.sort((g,v)=>g.x0-v.x0||oo(g.b,v.b));for(let g=0;g<d.length;g++){let v=d[g];for(let w=g+1;w<d.length;w++){let b=d[w];if(b.x0>v.x1)break;if(!(v.b.im||b.b.im)||v.y1<b.y0||b.y1<v.y0||v.z1<b.z0||b.z1<v.z0)continue;let E=oo(v.b,b.b)>=0,M=E?b.b:v.b,T=E?v.b:b.b;(!M.im||M.asleep)&&(!T.im||T.asleep)?l.push(M,T):h(M,T)}}for(;u&&l.length;){u=!1;let g=0;for(let v=0;v<l.length;v+=2){let w=l[v],b=l[v+1];(!w.im||w.asleep)&&(!b.im||b.asleep)?(l[g++]=w,l[g++]=b):h(w,b)}l.length=g}o.contacts+=f.length;let p=0;if(t.length){let g=[];for(let v of t){let w=e.get(v.a),b=e.get(v.b);!w.asleep&&!b.asleep&&g.push(Zl(w,b,v))}p=g.length,f=g.concat(f)}for(let{a:g,b:v}of f)g.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]},v.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]};let m=[];if(a?.count){let g=[];for(let v of s)e.get(v.a).asleep||e.get(v.b).asleep?m.push(v):g.push(v);s=g}f.length&&eu(e,f,p,s,i,c);for(let g of e.values())g.im&&!g.asleep&&(g.correction&&($a(g.position,g.correction.velocity,1),We(g.correction.angularVelocity)&&(g.rotation=so(g.rotation,g.correction.angularVelocity,1),g.frame=Jn(g.rotation))),no(g.position,"position"),no(g.velocity,"velocity"),no(g.angularVelocity,"angularVelocity"));let y=c.data,x=[];for(let g=0;g<f.length;g++){let v=f[g],w=g*hr;if(v.lambda=y[w+Yt+et],g<p)continue;let b=w+Ot,E=w+Lt,M=y[b+et],T=y[E+et];x.push({tangent:[y[b]*M+y[E]*T,y[b+1]*M+y[E+1]*T,y[b+2]*M+y[E+2]*T],a:v.a.id,b:v.b.id,point:v.p,normal:v.n,depth:v.depth,impulse:v.lambda})}return a&&(a.count=iu(e,f,a,n)),m.length?x.concat(m):x}function su(e,t,r,n,i,o){if(i===void 0)return n;let s=We(t)*r,a=n;for(let c of e.values()){if(!c.im||c.asleep)continue;let f=c.radius??Math.min(...c.halfExtents),l=c.radius?0:We(c.angularVelocity)*We(c.halfExtents);if(a=Math.max(a,Math.ceil(2*r*(We(c.velocity)+s+l)/f)),a>i)return o.substepLimited=!0,o.limited=!0,i}return a}var go=class{#e=new Map;#t=new Map;#r=[];#n;#o;#s;#a;#m;#u;#f=0;#c;#h=0;#d=0;#l={};constructor({gravity:t=[0,-9.81,0],fixedStep:r=1/120,maxSteps:n=8,iterations:i=12,substeps:o=1,adaptiveSubsteps:s,sleep:a=!1}={}){if(this.#n=Pt(t,"gravity"),this.#c=nu(a,this.#n),this.#o=$e(r,"fixedStep",1/1e4,1),this.#s=qn(n,"maxSteps",64),this.#a=qn(i,"iterations",64),this.#m=qn(o,"substeps",64),s!==void 0&&(this.#u=qn(s,"adaptiveSubsteps",256),this.#u<this.#m))throw RangeError("adaptiveSubsteps must be at least substeps")}get size(){return this.#e.size}get sleepingCount(){return this.#h}isSleeping(t){return!!this.#i(t).asleep}wake(t){let r=this.#i(t);return this.#c&&(this.#h-=mo(this.#e,r)),this}get contacts(){return this.#r.map(t=>({a:t.a,b:t.b,depth:t.depth,impulse:t.impulse,normal:t.normal.slice(),point:t.point.slice()}))}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown rigid body id");return r}add(t){_a(t.id,this.#e);let r=ql(t);if(this.#c){if(r.quiet=0,r.asleep=null,r.im)this.#d++;else if(this.#h)for(let n of this.#e.values())n.asleep&&Va(r,n).length&&this.wake(n.id)}return this.#e.set(t.id,r),this}get(t){let r=this.#i(t);return{id:t,shape:r.shape,mass:r.mass,friction:r.friction,restitution:r.restitution,position:r.position.slice(),rotation:r.rotation.slice(),velocity:r.velocity.slice(),angularVelocity:r.angularVelocity.slice(),...r.radius?{radius:r.radius}:{halfExtents:r.halfExtents.slice()}}}setVelocity(t,r,n){let i=this.#i(t);return co(i,r,n===void 0?i.angularVelocity:n),this.wake(t)}applyImpulse(t,r,n){let i=this.#i(t),o=Pt(r,"impulse"),s=n===void 0?Hr:It(Pt(n,"worldPoint"),i.position);return co(i,Se(i.velocity,o,i.im),Se(i.angularVelocity,Ga(i,io(s,o)))),this.wake(t)}addJoint({id:t,a:r,b:n,anchorA:i=Hr,anchorB:o=Hr,length:s}){_a(t,this.#t);let a=this.#i(r),c=this.#i(n);if(r===n||!(a.im||c.im))throw RangeError("Joint needs distinct bodies and at least one dynamic body");let f=Pt(i,"anchorA"),l=Pt(o,"anchorB");return s===void 0&&(s=We(It(Se(a.position,$r(a.frame,f)),Se(c.position,$r(c.frame,l))))),this.#t.set(t,{id:t,a:r,b:n,anchorA:f,anchorB:l,length:$e(s,"length",1e-6)}),this.wake(r).wake(n)}removeJoint(t){let r=this.#t.get(t);return r?(this.wake(r.a).wake(r.b),this.#t.delete(t)):!1}remove(t){let r=this.#e.get(t);if(!r)return!1;if(this.#c){this.wake(t),r.im&&this.#d--;for(let n of this.#r)n.a===t&&this.wake(n.b),n.b===t&&this.wake(n.a)}for(let n of this.#t.values())(n.a===t||n.b===t)&&this.removeJoint(n.id);return this.#e.delete(t),this.#r=this.#r.filter(n=>n.a!==t&&n.b!==t),!0}clear(){this.#h=this.#d=0,this.#e.clear(),this.#l={},this.#t.clear(),this.#r=[],this.#f=0}step(t){let r=this.#f+$e(t,"elapsedSeconds",0),n=Math.floor(r/this.#o+1e-10),i=Math.min(n,this.#s),o={steps:i,contacts:0,broadPairs:0,substeps:0,substepLimited:!1,droppedTime:(n-i)*this.#o,limited:n>i};if(this.#c&&this.#h===this.#d)o.substeps=i*this.#m;else if(i){let s=this.#c&&{...this.#c,count:this.#h},a=new Map;for(let[l,u]of this.#e)a.set(l,{...u,correction:null,velocity:u.velocity.slice(),angularVelocity:u.angularVelocity.slice()});let c=Array.from(this.#t.values()).sort(oo),f=this.#r;for(let l=0;l<i;l++){let u=su(a,this.#n,this.#o,this.#m,this.#u,o);o.substeps+=u;for(let h=0;h<u&&s?.count!==this.#d;h++)f=ou(a,c,this.#n,this.#o/u,this.#a,o,f,s,this.#l)}s&&(this.#h=s.count),this.#r=f,this.#e=a}return this.#f=Math.max(0,r-n*this.#o),o}};var Ka={clear:[.08,0,1],clouds:[.68,0,.82],rain:[.95,.86,.58]},au=(e,t,r)=>e+(t-e)*r,cu=e=>e*e*(3-2*e);function fu({period:e=132,phase:t=0}={}){if(!Number.isFinite(e)||e<1||!Number.isFinite(t))throw RangeError("Expected a period of at least one second and a finite phase");let r=t%1;return function(i,o="cycle",s=new Float32Array(4)){if(!Number.isFinite(i)||Math.abs(i)>1e12)throw RangeError("Invalid weather time");if(!(s instanceof Float32Array)||s.length!==4)throw TypeError("Expected four weather channels");if(o==="cycle"){let a=i%e/e+r,c=u=>.5-.5*Math.cos(2*Math.PI*u),f=c(a+.02),l=cu(Math.max(0,Math.min(1,(c(a-.04)-.72)/.28)));s[0]=au(.22,.98,f),s[1]=.84*l,s[3]=1-.23*f-.21*l}else{if(typeof o!="string"||!Object.hasOwn(Ka,o))throw RangeError("Unknown weather mode");let a=Ka[o];s[0]=a[0],s[1]=a[1],s[3]=a[2]}return s[2]=i,s}}var St=(e,t,r)=>Math.max(t,Math.min(r,e)),Kr=Number.isFinite;function lu({heightAt:e,ceiling:t=Number.MAX_VALUE,initial:r=[0,120,0],yaw:n=0,pitch:i=0,bounds:o=[-4096,-4096,4096,4096],clearance:s=48,speed:a=90}={}){if(typeof e!="function")throw TypeError("Expected heightAt");if(!r||r.length!==3||!o||o.length!==4||![...r,...o,n,i,s,a,t].every(Kr)||a<=0||a>2e3||s<0||o[0]>=o[2]||o[1]>=o[3])throw RangeError("Invalid flight volume");let[c,f,l,u]=o,h=[...r],d,p,m,y,x,g,v,w;function b(F,U){let I=e(F,U);if(!Kr(I))throw RangeError("Expected finite terrain height");return I+s}function E(){d=St(h[0],c,l),m=St(h[2],f,u),p=Math.max(b(d,m),Math.min(t,h[1])),y=n%(2*Math.PI),x=St(i,-1.2,1.2),g=a,v=w=0}function M(F,U){if(!Kr(F)||!Kr(U))throw RangeError("Invalid flight rotation");y=(y+F)%(2*Math.PI),x=St(x+U,-1.2,1.2)}function T(){return{eye:[d,p,m],yaw:y,pitch:x,speed:g,time:w/60}}function A(F,{turn:U=0,climb:I=0,throttle:R=0}={}){if(![F,U,I,R].every(Kr)||F<0)throw RangeError("Invalid flight input");let _=St(U,-1,1)*1.24/60,N=St(I,-1,1)*.74/60,P=a*(1+St(R,-1,1)*(R<0?1:.85));for(v+=Math.min(F,.25)*60;v>=1-1e-9;){M(_,N),g+=(P-g)*(1-Math.exp(-3.5/60));let k=Math.sin(y)*Math.cos(x)*g,L=Math.cos(y)*Math.cos(x)*g,S=St(d+k/60,c,l),z=St(m+L/60,f,u),C=b(S,z),B=b(St(S+k*.82,c,l),St(z+L*.82,f,u)),G=p+Math.sin(x)*g/60,H=G+Math.max(0,B-G)*.06;p=Math.max(C,Math.min(t,H)),d=S,m=z,w++,v=Math.max(0,v-1)}return T()}return E(),{look:M,advance:A,reset:E,state:T}}function uu(e,t){let r=Math.imul(Math.imul(e[t],16777619)^e[t+4],2654435761),n=Math.imul(Math.imul(e[t+1],16777619)^e[t+5],2246822507),i=Math.imul(Math.imul(e[t+2],16777619)^e[t+6],3266489909),o=Math.imul(Math.imul(e[t+3],16777619)^e[t+7],668265263),s=r^n^i^o^Math.imul(e[t+8],374761393)^Math.imul(e[t+9],2221713035)^e[t+10];return s=Math.imul(s^s>>>16,2146121005),s^s>>>15}function Za(e,t=!1){if(!(e instanceof Float32Array)||e.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let r=e.length/11,n=1;for(;n<r*1.3;)n*=2;let i=new Uint32Array(n),o=new Uint32Array(r),s=new Uint32Array(e.buffer,e.byteOffset,e.length),a=t?s:new Uint32Array(s.length),c=0;for(let f=0,l=0;f<r;f++,l+=11){let u=uu(s,l)&n-1,h=i[u]-1;for(;h>=0;){let d=h*11;if(s[l]===a[d]&&s[l+1]===a[d+1]&&s[l+2]===a[d+2]&&s[l+3]===a[d+3]&&s[l+4]===a[d+4]&&s[l+5]===a[d+5]&&s[l+6]===a[d+6]&&s[l+7]===a[d+7]&&s[l+8]===a[d+8]&&s[l+9]===a[d+9]&&s[l+10]===a[d+10])break;u=u+1&n-1,h=i[u]-1}if(h<0){h=c++,i[u]=c;let d=h*11;for(let p=0;p<11;p++)a[d+p]=s[l+p]}o[f]=h}return{data:new Float32Array(a.buffer,a.byteOffset,c*11),indices:o}}function Ja(e){return e=e+16384&32767,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,(e|e<<1)&1431655765}function Qa(e){return e>=21&&e<=24||e===28?e:0}function hu(e){return e===25?.2:e===19?.08:e>=21&&e<=24?.15:e>=7&&e<=9?.1:0}function du(e,t,r){return e===28||e===10?t!==7:e>=21?(r&1<<e-21)!==0:(t&1<<e-7)!==0}function ec(e){if(e.length%33)throw RangeError("Incomplete EDEN triangle");let t=new Map,r=new Array(e.length/33),n=1;for(let c=2;c<e.length;c+=11)if(Math.abs(e[c])>64){n=1/6;break}for(let c=0;c<e.length;c+=33){let f=e[c+10],l=f>=7&&f<=14?Math.min(f,10):0,u=Math.floor((e[c]+e[c+11]+e[c+22])*n/3),h=Math.floor((e[c+2]+e[c+13]+e[c+24])*n/3),d=l?-l:Ja(u)|Ja(h)<<1,p=t.get(d);p||(p={key:d,special:l,first:0,count:0,cursor:0},t.set(d,p)),r[c/33]=p,p.count+=3}let i=[...t.values()].sort((c,f)=>c.key-f.key),o=new Float32Array(e.length),s=0;for(let c of i)c.first=s,c.cursor=s*11,s+=c.count;for(let c=0;c<e.length;c+=33){let f=r[c/33];for(let l=0;l<33;l++)o[f.cursor+l]=e[c+l];f.cursor+=33}let a=[];for(let c of i){let f=c.first+c.count,l=c.special?c.count:96;for(let u=c.first;u<f;){let h=c.special||Qa(o[u*11+10]),d=Math.min(l,f-u);if(!c.special){for(let E=3;E<d;E+=3)if(Qa(o[(u+E)*11+10])!==h){d=E;break}}let p=1/0,m=1/0,y=1/0,x=-1/0,g=-1/0,v=-1/0,w=0,b=(u+d)*11;for(let E=u*11;E<b;E+=11){let M=o[E],T=o[E+1],A=o[E+2],F=o[E+10],U=Math.abs(o[E+9]),I=.96*U,R=0,_=0,N=M,P=T;F===2&&T<2.6&&(w=Math.max(w,Math.min(.7,U*10))),F===20?(N=0,P=11,R=Math.hypot(M,T-11),I+=R):F>=7&&(R=hu(F),F===25&&(_=.15)),p=Math.min(p,N-I-_),x=Math.max(x,N+I+_),m=Math.min(m,P-R),g=Math.max(g,P+R),y=Math.min(y,A-_),v=Math.max(v,A+_)}a.push({special:h,first:u,count:d,x0:p,y0:m,z0:y,x1:x,y1:g,z1:v,push:w}),u+=d}}return{data:o,clusters:a}}function tc(e,t,r,n,i,o,s,a=0,c=576){let f=[],l=[];for(let h=0;h<6;h++){let d=h<4?n[h>>1]:h===4?1:-1,p=h>=4?0:h&1?-1:1,m=h<2?0:3;f.push([d*r[6]+p*r[m],d*r[7]+p*r[m+1],d*r[8]+p*r[m+2],h===5?418:.002])}let u;e:for(let h of e){if(h.special&&du(h.special,s,a)){u=void 0;continue}if(h.special!==10){if(i<0&&h.y1<-.002)continue;let d=h.x0-t[0],p=h.x1-t[0],m=h.z0-t[2],y=h.z1-t[2],x=(i<0?-h.y1:h.y0)-t[1],g=(i<0?-Math.max(-.002,h.y0):h.y1)-t[1],v=Math.max(0,d,-p),w=Math.max(0,m,-y);if(o){let b=Math.max(0,x,-g);if(v*v+b*b+w*w>262.01**2)continue}else if(h.push){let b=h.push*Math.max(0,1.451-Math.sqrt(v*v+w*w));d-=b,p+=b,m-=b,y+=b}for(let b=0;b<6;b++){let E=f[b];if(E[0]*(E[0]>0?p:d)+E[1]*(E[1]>0?g:x)+E[2]*(E[2]>0?y:m)+E[3]<0)continue e}}u&&h.first-u.first-u.count<=c?u.count=h.first+h.count-u.first:l.push(u={first:h.first,count:h.count})}return l}var yo=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,pu=yo+`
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
}`,mu=yo+`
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
}`,gu=yo+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function rc(e){let t=e?.vertices,r=e?.indices;if(!(t instanceof Float32Array)||!t.length||t.length%4||!(r instanceof Uint32Array)||!r.length||r.length%3||!r.every(i=>i<t.length/4)||!t.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let n=0;for(let i=0;i<t.length;i+=4)n=Math.max(n,Math.hypot(t[i],t[i+1],t[i+2]));return n}async function nc(e,t,{coarse:r=t.mesh,background:n}={}){let{mesh:i,count:o,data:s}=t,a=Math.max(rc(i),rc(r));if(!Number.isInteger(o)||o<1||o>1048576||!(s instanceof Float32Array)||s.length<o*12||!s.subarray(0,o*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let u=0;u<o*12;u+=12)if(s[u+3]<=0||Math.abs(Math.hypot(...s.subarray(u+4,u+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let c=await globalThis.navigator?.gpu?.requestAdapter();if(!c)throw Error("WebGPU unavailable");let f=await c.requestDevice(),l=f.queue;try{let p=function(N,P,k){let L=f.createBuffer({size:N,usage:P|(k?d.COPY_DST:0)});return k&&l.writeBuffer(L,0,k),L},T=function(N,P){return f.createBindGroup({layout:N.getBindGroupLayout(0),entries:P.map((k,L)=>({binding:L,resource:{buffer:k}}))})},_=function({lodPixels:N=6,...P}){if(R)throw Error("Renderer unavailable");let{width:k,height:L}=e;if(!Number.isFinite(N)||N<0||Math.max(k,L)>f.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let S=hi(P,k,L,o);if(S.set([a*1.001,N,k],21),!S.every(Number.isFinite)||S[7]<=0||S[11]<=0||S[17]<=S[16])throw RangeError("Invalid projection");l.writeBuffer(m,0,S),(I?.width!==k||I?.height!==L)&&(I?.destroy(),I=f.createTexture({size:[k,L],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let z=f.createCommandEncoder();z.clearBuffer(g,4,4),z.clearBuffer(g,24,4);let C=z.beginComputePass();C.setPipeline(w),C.setBindGroup(0,A),C.dispatchWorkgroups(Math.ceil(S[19]/128)),C.end();let B=z.beginRenderPass({colorAttachments:[{view:u.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:I.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});B.setPipeline(E);for(let[G,H]of U.entries())B.setBindGroup(0,H.group),B.setVertexBuffer(0,H.vertices),B.setIndexBuffer(H.indices,"uint32"),B.drawIndexedIndirect(g,G*20);M&&(B.setPipeline(M),B.setBindGroup(0,F),B.draw(3)),B.end(),l.submit([z.finish()])},u=e.getContext("webgpu"),h=navigator.gpu.getPreferredCanvasFormat(),d=GPUBufferUsage;u.configure({device:f,format:h,alphaMode:"opaque"});let m=p(96,d.UNIFORM|d.COPY_DST),y=p(o*48,d.STORAGE,s.subarray(0,o*12)),x=[0,1].map(()=>p(o*4,d.STORAGE)),g=p(40,d.STORAGE|d.INDIRECT|d.COPY_SRC,new Uint32Array([i.indices.length,0,0,0,0,r.indices.length,0,0,0,0])),v=N=>f.createShaderModule({code:N}),w=await f.createComputePipelineAsync({layout:"auto",compute:{module:v(pu)}}),b=(N,P=!1)=>{let k=v(N);return f.createRenderPipelineAsync({layout:"auto",vertex:{module:k,buffers:P?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:k,targets:[{format:h}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!P,depthCompare:P?"less-equal":"less"}})},E=await b(mu),M=n?await b(gu+n,!0):null,A=T(w,[m,y,...x,g]),F=M&&T(M,[m]),U=[i,r].map((N,P)=>({vertices:p(N.vertices.byteLength,d.VERTEX,N.vertices),indices:p(N.indices.byteLength,d.INDEX,N.indices),group:T(E,[m,y,x[P]])})),I,R=!1;return f.lost.then(()=>R=!0),_.inspect=async()=>{if(R)throw Error("Renderer unavailable");let N=p(40,d.MAP_READ|d.COPY_DST);try{let P=f.createCommandEncoder();P.copyBufferToBuffer(g,0,N,0,40),l.submit([P.finish()]),await N.mapAsync(GPUMapMode.READ);let k=new Uint32Array(N.getMappedRange());return{fine:k[1],coarse:k[6],submitted:k[1]+k[6],triangles:(k[1]*k[0]+k[6]*k[5])/3}}finally{N.destroy()}},_.dispose=()=>{R||(R=!0,u.unconfigure(),f.destroy())},_.lost=f.lost,_}catch(u){throw f.destroy(),u}}function ic({height:e,fovY:t,pixels:r=6,segments:n=32,...i}){if(![e,t,r,n].every(a=>Number.isFinite(a)&&a>0)||t>=Math.PI||!Number.isSafeInteger(n))throw RangeError("Invalid projection or tile resolution");let o=e/(2*Math.tan(t/2)),s=hn({...i,detail:o/(n*r)});for(let a of s.pages)a.pixelError=a.error*o/n;return s}var oi=class extends Mr{constructor({gl:t,side:r,capacity:n=144,concurrency:i=3,load:o,upload:s,release:a=()=>{},onError:c}){let f=n+i;if(![r,n,i].every(p=>Number.isSafeInteger(p)&&p>0)||![o,s,a].every(p=>typeof p=="function")||f>t.getParameter(t.MAX_ARRAY_TEXTURE_LAYERS)||r>t.getParameter(t.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=t.TEXTURE_2D_ARRAY,u=t.createTexture();if(!u)throw Error("Surface texture unavailable");let h=Array.from({length:f},(p,m)=>f-1-m);function d(p){let m=t.getParameter(t.TEXTURE_BINDING_2D_ARRAY);t.bindTexture(l,u);try{p()}finally{t.bindTexture(l,m)}}d(()=>{t.texStorage3D(l,1,t.RGBA8,r,r,f);for(let p of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(l,p,t.LINEAR);for(let p of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(l,p,t.CLAMP_TO_EDGE)}),super({capacity:n,concurrency:i,onError:c,async load(p,m){let y=await o(p,m);if(m.aborted)throw Error("Surface disposed");if(!(y.pixels instanceof Uint8Array)||y.pixels.length!==r*r*4)throw RangeError("Expected one RGBA8 page");let x=h.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return d(()=>t.texSubImage3D(l,0,0,0,x,r,r,1,t.RGBA,t.UNSIGNED_BYTE,y.pixels)),{mesh:s(p,y),layer:x,uv:[p.left,p.top,1/p.span,x]}}catch(g){throw h.push(x),g}},release({mesh:p,layer:m}){h.push(m),a(p)}}),this.texture=u,this.gl=t,this.textureBytes=f*r*r*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var xo={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function oc(e,t,r){if(!e||Object.getPrototypeOf(e)!==Object.prototype)throw TypeError(r+" must be an object");for(let n of Object.keys(e))if(!t.includes(n))throw TypeError(r+"."+n+" is unknown")}function sc(e,t){if(typeof e!="string"||!e.trim()||e.length>48||/[\x00-\x1f]/.test(e))throw TypeError(t+" must contain 1\u201348 printable characters")}function vo(e){if(oc(e,["version","title","levels"],"game"),e.version!==1)throw TypeError("version must be 1");if(sc(e.title,"title"),!Array.isArray(e.levels)||!e.levels.length||e.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[t,r]of e.levels.entries()){let n="levels["+t+"]";if(oc(r,["name","color","map"],n),sc(r.name,n+".name"),typeof r.color!="string"||!/^#[0-9a-f]{6}$/i.test(r.color))throw TypeError(n+".color needs #RRGGBB");let i=r.map;if(!Array.isArray(i)||i.length<3||i.length>12)throw RangeError(n+".map needs 3\u201312 rows");for(let[s,a]of i.entries())if(typeof a!="string"||a.length!==i[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(n+".map["+s+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let o=s=>i.join("").split(s).length-1;if(o("@")!==1||o("E")!==1)throw RangeError(n+" needs exactly one @ and one E");if(o("O")!==o("X")||o("O")>5)throw RangeError(n+" needs matching O and X counts, up to 5 pairs");if(o("*")>12)throw RangeError(n+" has more than 12 stars")}return e}function ac(e,t){let r=vo(e).levels[t];if(!Number.isInteger(t)||t<0||!r)throw RangeError("Invalid level number");let n=r.map.join(""),i=r.map[0].length,o=f=>Array.from({length:n.length},(l,u)=>u).filter(l=>n[l]===f),s={player:n.indexOf("@"),cubes:o("O"),stars:o("*")};function a(f){return f.stars.length===0&&f.cubes.every(l=>n[l]==="X")}function c(f,l){if(!Object.hasOwn(xo,l))throw TypeError("Use U, D, L or R");if(n[f.player]==="E")return f;let[u,h]=xo[l],d=g=>g+u+h*i,p=g=>g%i+u<0||g%i+u>=i||!n[d(g)]||n[d(g)]==="#",{player:m,stars:y,cubes:x}=f;do{let g=d(m);if(p(m)||n[g]==="E"&&!a({stars:y,cubes:x}))break;if(x.includes(g)){let v=d(g);if(p(g)||n[v]==="E"||x.includes(v))break;x=x.map(w=>w===g?v:w).sort((w,b)=>w-b)}m=g,y.includes(m)&&(y=y.filter(v=>v!==m))}while(n[m]==="~");return m===f.player?f:{player:m,stars:y,cubes:x}}return{initial:s,open:a,step:c,won:f=>n[f.player]==="E"}}function cc(e,t,r){if(!Number.isInteger(r)||r<1||r>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let n=s=>s.player+"|"+s.cubes.join(",")+"|"+s.stars.join(","),i=new Set([n(t)]),o=[{s:t,moves:""}];for(let s=0;s<o.length;s++){let{s:a,moves:c}=o[s];if(e.won(a))return{status:"solved",moves:c,visited:i.size};for(let f of Object.keys(xo)){let l=e.step(a,f);if(a===l)continue;let u=n(l);if(!i.has(u)){if(i.size>=r)return{status:"budget",visited:i.size};i.add(u),o.push({s:l,moves:c+f})}}}return{status:"impossible",visited:i.size}}function fc(e,t=0,r=5e4){let n=ac(e,t);return cc(n,n.initial,r)}function lc(e,t=0){let r=ac(e,t),n=[r.initial];function i(){let o=n.at(-1);return{player:o.player,cubes:[...o.cubes],stars:[...o.stars],moves:n.length-1,won:r.won(o),open:r.open(o)}}return{state:i,move(o){let s=n.at(-1),a=r.step(s,o);return s!==a&&n.push(a),i()},undo(){return n.length>1&&n.pop(),i()},reset(){return n.length=1,i()},hint(o=1e4){return cc(r,n.at(-1),o)}}}var $t=(e,t,r)=>Math.max(t,Math.min(r,e));function Zr(e,t,r){if(!Array.isArray(e)||e.length!==t)throw new TypeError(r+" must have length "+t);for(let n of e)if(!Number.isFinite(n))throw new TypeError(r+" must be finite")}function uc(e,t,r){if(Zr(e,2,"position"),Zr(t,2,"delta"),!Number.isFinite(r)||r<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...t)))throw new RangeError("delta length overflow")}function hc(e){let{x:t,z:r,w:n,d:i}=e??{};Zr([t,r,n,i],4,"box.x,z,w,d");let o=[t-n/2,r-i/2,t+n/2,r+i/2];if(Zr(o,4,"box edges"),o[0]>=o[2]||o[1]>=o[3])throw new RangeError("box.w and box.d must be positive");return o}function bo(e,t,r,[n,i,o,s]){let a=e-$t(e,n,o),c=t-$t(t,i,s),f=Math.hypot(a,c);if(f)return[f-r,a/f,c/f];let l=Math.min(e-n,o-e,t-i,s-t);return l===e-n?[-l-r,-1,0]:l===o-e?[-l-r,1,0]:[-l-r,0,l===t-i?-1:1]}function dc(e,t,r,n,i,o){let[s,a,c,f]=o;if(Math.max(e,e+r)<s-i||Math.min(e,e+r)>c+i||Math.max(t,t+n)<a-i||Math.min(t,t+n)>f+i)return null;let l=Math.hypot(r,n),[u,h,d]=bo(e,t,i,o);if(u<=0)return u<-1e-11||r*h+n*d<-Number.EPSILON*8*l?{t:0,normal:[h,d]}:null;if(!l)return null;if(r){let y=((r>0?s-i:c+i)-e)/r,x=t+y*n;if(y>=0&&y<=1&&x>=a&&x<=f)return{t:y,normal:[r>0?-1:1,0]}}if(n){let y=((n>0?a-i:f+i)-t)/n,x=e+y*r;if(y>=0&&y<=1&&x>=s&&x<=c)return{t:y,normal:[0,n>0?-1:1]}}let p=r/l,m=n/l;for(let y of[-1,1])for(let x of[-1,1]){let g=(y<0?s:c)-e,v=(x<0?a:f)-t,w=p*v-m*g;if(Math.abs(w)>=i)continue;let b=Math.sqrt((i-Math.abs(w))*(i+Math.abs(w))),E=(p*g+m*v-b)/l;if(E<-1e-11/l||E>1)continue;let M=m*w-p*b,T=-p*w-m*b;if(M*y>=0&&T*x>=0)return{t:Math.max(0,E),normal:[M/i,T/i]}}return null}function pc(e,t,r,n){return uc(e,t,r),dc(...e,...t,r,hc(n))}function yu(e,t,r,n,[i,o,s,a]){e=$t(e,i,s),t=$t(t,o,a);for(let c=0;c<16;c++){let f=!1;for(let l of n){let[u,h,d]=bo(e,t,r,l);if(u>=-1e-11)continue;let[p,m,y,x]=l,g=Math.sqrt(r*r-(t-$t(t,m,x))**2),v=Math.sqrt(r*r-(e-$t(e,p,y))**2),w=1/0,b=1/0,E;for(let[M,T]of[[e-u*h,t-u*d],[p-g,t],[y+g,t],[e,m-v],[e,x+v]]){if(M<i||M>s||T<o||T>a)continue;let A=Math.hypot(M-e,T-t),F=0;for(let U of n)bo(M,T,r,U)[0]<-1e-11&&F++;(F<w||F===w&&A<b)&&(w=F,b=A,E=[M,T])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[e,t]=E,f=!0}if(!f)return[e,t]}throw new RangeError("could not resolve initial wall overlap")}function si(e,t,r,n,i=[-12,-9,12,9]){if(uc(e,t,r),Zr(i,4,"bounds"),!Array.isArray(n))throw new TypeError("boxes must be an array");let o=Array.from(n,hc),s=i[0]+r,a=i[1]+r,c=i[2]-r,f=i[3]-r;if(s>c||a>f)throw new RangeError("circle cannot fit in bounds");let[l,u]=yu(...e,r,o,[s,a,c,f]),[h,d]=t;for(let p=0;p<12&&(h||d);p++){let m=1,y=0,x=0;if(h){let v=((h>0?c:s)-l)/h;v<m&&(m=v,y=h>0?-1:1)}if(d){let v=((d>0?f:a)-u)/d;v<m&&(m=v,y=0,x=d>0?-1:1)}for(let v of o){let w=dc(l,u,h,d,r,v);w&&w.t<m&&(m=w.t,[y,x]=w.normal)}if(l=$t(l+m*h,s,c),u=$t(u+m*d,a,f),m===1)break;let g=(d*y-h*x)*(1-m);h=-x*g,d=y*g}return[l,u]}var mc={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var mr=.34,pr=60,gc=8*1024**2;function Re(e,t,r){if(!e)throw Object.assign(new TypeError(t+": "+r),{path:t})}function wo(e,t,r){Re(e&&typeof e=="object"&&!Array.isArray(e),t,"expected object");for(let n of r)Re(Object.hasOwn(e,n),t+"."+n,"missing field");for(let n of Object.keys(e))Re(r.includes(n),t+"."+n,"unknown field")}function vt(e,t,r,n){return Re(Number.isFinite(e)&&e>=r&&e<=n,t,"expected number from "+r+" to "+n),e}function vu(e){if(e===null)return null;Re(typeof e=="string"&&e.length<=4*Math.ceil(gc/3)&&e.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(e),"model","expected base64 GLB up to 8 MiB");let t;try{let r=atob(e);if(r.length>gc||btoa(r)!==e)throw Error();let n=new Uint8Array(r.length);for(let c=0;c<r.length;c++)n[c]=r.charCodeAt(c);let i=new DataView(n.buffer),o=c=>i.getUint32(c,!0),s=20+o(12);if(o(0)!==1179937895||o(4)!==2||o(8)!==n.length||o(16)!==1313821514||s%4||o(s+4)!==5130562||o(s)%4||s+8+o(s)!==n.length)throw Error();t=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,s)));let a=t.buffers[0].byteLength;if(!Number.isSafeInteger(a)||a<=0||Math.ceil(a/4)*4!==o(s))throw Error()}catch{Re(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return Re(t.asset?.version==="2.0"&&Array.isArray(t.buffers)&&t.buffers.length===1&&t.buffers[0].uri===void 0&&!t.extensionsRequired?.length&&Array.isArray(t.meshes)&&t.meshes.length&&Array.isArray(t.images??[])&&(t.images??[]).every(r=>r?.uri===void 0&&Number.isInteger(r?.bufferView)&&t.bufferViews?.[r.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),e}function Eo(e,t,r){vt(e.x,r+".x",-12+mr,12-mr),vt(e.z,r+".z",-9+mr,9-mr);for(let n of t)Re(Math.hypot(Math.max(0,Math.abs(e.x-n.x)-n.w/2),Math.max(0,Math.abs(e.z-n.z)-n.d/2))>=mr-1e-12,r,"too close to wall "+n.id)}function ai(e){wo(e,"$",["format","title","objects","model"]);let{format:t,title:r,objects:n,model:i}=e;Re(t==="ag-play-1","format","expected ag-play-1"),Re(typeof r=="string"&&r.length<=80&&r.trim()&&!/[\x00-\x1f\x7f]/.test(r),"title","expected 1\u201380 printable characters"),Re(Array.isArray(n)&&n.length<=128,"objects","expected array of up to 128 objects");let o=new Set,s=Array.from(n,(c,f)=>{let l="objects["+f+"]",u=c?.kind;Re(["spawn","exit","wall","light","sentry"].includes(u),l+".kind","invalid object kind");let h=["id","kind","x","z"];return u==="wall"&&h.push("w","d"),u==="sentry"&&h.push("axis","range","speed"),wo(c,l,h),Re(typeof c.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(c.id)&&!o.has(c.id),l+".id","invalid or duplicate ID"),o.add(c.id),vt(c.x,l+".x",-12,12),vt(c.z,l+".z",-9,9),u==="wall"&&(vt(c.w,l+".w",.2,24),vt(c.d,l+".d",.2,18),Re(Math.abs(c.x)+c.w/2<=12&&Math.abs(c.z)+c.d/2<=9,l,"wall extends outside arena")),u==="sentry"&&(Eo(c,[],l),Re(["x","z"].includes(c.axis),l+".axis","expected x or z"),vt(c.range,l+".range",0,12),vt(c.speed,l+".speed",.1,6),Re(Math.abs(c[c.axis])+c.range+mr<=(c.axis==="x"?12:9),l+".range","patrol leaves arena")),Object.fromEntries(h.map(d=>[d,c[d]]))}),a=s.filter(c=>c.kind==="wall");s.forEach((c,f)=>{c.kind!=="wall"&&c.kind!=="sentry"&&Eo(c,a,"objects["+f+"]")});for(let c of["spawn","exit","light"]){let f=s.filter(l=>l.kind===c).length;Re(c==="light"?f>=1&&f<=24:f===1,"objects",c==="light"?"expected 1\u201324 lights":"expected one "+c)}return{format:t,title:r,objects:s,model:vu(i)}}function yc(){return ai(mc)}function xc(e){let{objects:t}=ai(e),r=g=>t.filter(v=>v.kind===g),[n]=r("spawn"),[i]=r("exit"),o=r("wall"),s=r("light"),a=r("sentry"),c=JSON.stringify(t),f;function l(){return f={x:n.x,z:n.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},h()}function u(g=f.tick){return a.map(({id:v,x:w,z:b,axis:E,range:M,speed:T})=>{let A={id:v,x:w,z:b};return A[E]+=Math.sin(g/pr*T)*M,A})}function h(){let{held:g,...v}=f;return{...v,lights:[...f.lights],sentries:u(),dash:f.dash/pr,cooldown:f.cooldown/pr,grace:f.grace/pr}}function d(g,v){return Math.hypot(g.x-f.x,g.z-f.z)<=v}function p(g,v){let w=u(f.tick-1);return u().some((b,E)=>{let M=g-w[E].x,T=v-w[E].z,A=f.x-b.x-M,F=f.z-b.z-T,U=A*A+F*F,I=U?Math.max(0,Math.min(1,-(M*A+T*F)/U)):0;return Math.hypot(M+I*A,T+I*F)<=.75})}function m({x:g=0,z:v=0,dash:w=!1}={}){if(f.won)return h();vt(g,"input.x",-1,1),vt(v,"input.z",-1,1),Re(typeof w=="boolean","input.dash","expected boolean"),f.tick++,f.cooldown&&f.cooldown--,!f.dash&&(g||v)&&(f.yaw=Math.atan2(g,v)),w&&!f.held&&!f.cooldown&&(f.dash=12,f.cooldown=60),f.held=w;let b=5/pr/Math.max(1,Math.hypot(g,v)),E=f.dash?[Math.sin(f.yaw)*15/pr,Math.cos(f.yaw)*15/pr]:[g*b,v*b],M=f.x,T=f.z;if([f.x,f.z]=si([f.x,f.z],E,mr,o),!f.dash&&!f.grace&&p(M,T)){let A=s.find(F=>F.id===f.lights.at(-1))??n;f.x=A.x,f.z=A.z,f.deaths++,f.grace=90,f.cooldown=0}else{f.dash&&f.dash--,f.grace&&f.grace--;for(let A of s)!f.lights.includes(A.id)&&d(A,.8)&&f.lights.push(A.id);f.won=f.lights.length===s.length&&d(i,1)}return h()}function y(){return{format:"ag-play-save-1",layout:c,...f,lights:[...f.lights]}}function x(g){wo(g,"snapshot",Object.keys(y())),Re(g.format==="ag-play-save-1"&&g.layout===c,"snapshot.layout","different save format or level"),Eo(g,o,"snapshot"),vt(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[w,b]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))vt(g[w],"snapshot."+w,0,b),Re(Number.isSafeInteger(g[w]),"snapshot."+w,"expected integer");Re(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),Re(typeof g.held=="boolean","snapshot.held","expected boolean");let v=g.lights;if(Re(Array.isArray(v)&&v.length<=s.length&&new Set(v).size===v.length&&Array.from(v).every(w=>s.some(b=>b.id===w)),"snapshot.lights","expected unique light IDs"),Re(typeof g.won=="boolean"&&(!g.won||v.length===s.length&&Math.hypot(i.x-g.x,i.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&Re(g.x===n.x&&g.z===n.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!v.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),Re(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let w=60-g.cooldown;Re(w<g.tick&&(w>0||g.held)&&(g.grace===0||w<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return f=Object.fromEntries(Object.keys(f).map(w=>[w,g[w]])),f.lights=[...v],h()}return l(),{step:m,state:h,reset:l,snapshot:y,restore:x}}function bu(e,t=[]){return No(e,t,li)}return Mc(wu);})();
