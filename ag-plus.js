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
var AGPlus=(()=>{var li=Object.defineProperty;var Ec=Object.getOwnPropertyDescriptor;var Tc=Object.getOwnPropertyNames;var Mc=Object.prototype.hasOwnProperty;var Ao=(e,t)=>{for(var r in t)li(e,r,{get:t[r],enumerable:!0})},Rc=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Tc(t))!Mc.call(e,i)&&i!==r&&li(e,i,{get:()=>t[i],enumerable:!(n=Ec(t,i))||n.enumerable});return e};var Ac=e=>Rc(li({},"__esModule",{value:!0}),e);var Au={};Ao(Au,{AnimationClip:()=>hn,CharacterMotor:()=>qn,Clock:()=>ln,Cluster:()=>Mr,FrameBudget:()=>mn,GeometryPages:()=>ro,Instances:()=>sn,PhysicsWorld:()=>$t,Resolution:()=>fn,ResourceCache:()=>Bn,RigidWorld:()=>yo,Runtime:()=>Ur,Scene:()=>lt,SceneAnimator:()=>kn,SceneClip:()=>Kt,Simulation:()=>cn,Skeleton:()=>un,SphereWorld:()=>Xn,TerrainCollision:()=>kr,TileStream:()=>Ar,VirtualSurface:()=>si,WorldStream:()=>Vn,bakeEnvironment:()=>gs,bakeHeightfield:()=>Yl,basis:()=>zt,bindActions:()=>qs,biomeGLSL:()=>es,biomeTexture:()=>Qo,blendPoses:()=>Wo,boxGeometry:()=>xn,cameraRay:()=>fa,clusterScene:()=>rc,compileScene:()=>Ws,createAdventure:()=>bc,createBlueprint:()=>hc,createEngine:()=>na,createFlightMotor:()=>mu,createFrameGovernor:()=>Di,createGPUEngine:()=>ia,createGPUStage:()=>Cn,createIndirectRenderer:()=>oc,createIrradianceVolume:()=>Ms,createMeshRenderer:()=>Oo,createOrbitalRenderer:()=>Go,createPageLoader:()=>ql,createPathTracer:()=>$o,createRenderer:()=>Ru,createStage:()=>_n,createWeatherCycle:()=>pu,decodeGLB:()=>pi,decodeMeshPage:()=>_a,depthPages:()=>Jo,encodeMeshPage:()=>Ua,exampleAdventure:()=>vc,fitCamera:()=>ga,importGLB:()=>Vs,indexMesh:()=>Qa,loadModel:()=>Pn,loadWorldChunk:()=>Ta,moveCircle:()=>ai,pick:()=>ma,prepareGeometry:()=>aa,radianceGLSL:()=>pn,random:()=>nn,raycast:()=>Bo,screenRay:()=>zo,selectScreenTiles:()=>sc,selectTiles:()=>dn,skinPositions:()=>Ho,solveBlueprint:()=>uc,sphereGeometry:()=>vn,spring:()=>Lo,spriteBatch:()=>Ko,stats:()=>Do,streamGLB:()=>jo,surfaceBuffer:()=>Zo,sweepCircleBox:()=>gc,sweepSphere:()=>Po,validateAdventure:()=>ci,validateBlueprint:()=>bo,visibleRanges:()=>nc});var Mr=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(t,r,n,i=0){let o=[t,r,n];for(let s=0;s<3;s++)this.lo[s]=Math.min(this.lo[s],o[s]),this.hi[s]=Math.max(this.hi[s],o[s]);return this.v.push(t,r,n,i),this.v.length/4-1}quad(t,r,n,i){this.i.push(t,r,n,t,n,i)}finish(){let t=this.lo.map((r,n)=>(this.hi[n]+r)/2);return{center:t,extent:t.map((r,n)=>this.hi[n]-r),radius:Math.hypot(...t.map((r,n)=>this.hi[n]-r)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function zt(e,t){let r=Math.sin(e),n=Math.cos(e),i=Math.sin(t),o=Math.cos(t);return[n,0,-r,-r*i,o,-n*i,r*o,i,n*o]}function nn(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function on(e,t,r){let n=e.slice(6),i=[[...n,-.08],[-n[0],-n[1],-n[2],450]];for(let o of[-1,1])i.push([...n.map((s,a)=>s*t+o*e[a]),0],[...n.map((s,a)=>s*r+o*e[a+3]),0]);return i}function Rr(e,t,r,n){let i=e.center,o=e.extent,s=i[0]-t[0],a=n*i[1]-t[1],c=i[2]-t[2];for(let f of r)if(f[0]*s+f[1]*a+f[2]*c+f[3]+Math.abs(f[0])*o[0]+Math.abs(f[1])*o[1]+Math.abs(f[2])*o[2]<-1e-4)return!1;return!0}function Fo(e,t){if(e.length!==t)return!1;for(let r=0;r<t;r++)if(!Number.isFinite(e[r])||!Number.isFinite(Math.fround(e[r])))return!1;return!0}var sn=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(t=64){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid page size");let{center:r,extent:n}=this.mesh,i=this.data,o=(a,c,f,l,u,h,d)=>{let p=i[u+l]+i[u+3]*(a*r[0]+c*r[1]+f*r[2]),m=i[u+3]*(Math.abs(a)*n[0]+Math.abs(c)*n[1]+Math.abs(f)*n[2])+.001;h[l]=Math.min(h[l],p-m),d[l]=Math.max(d[l],p+m)},s=[];for(let a=0;a<this.count;a+=t){let c=Math.min(this.count,a+t),f=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let u=12*a;u<12*c;u+=12){let h=i[u+4],d=i[u+5],p=i[u+6],m=i[u+7];o(1-2*(d*d+p*p),2*(h*d-m*p),2*(h*p+m*d),0,u,f,l),o(2*(h*d+m*p),1-2*(h*h+p*p),2*(d*p-m*h),1,u,f,l),o(2*(h*p-m*d),2*(d*p+m*h),1-2*(h*h+d*d),2,u,f,l)}s.push({start:a,count:c-a,center:f.map((u,h)=>(u+l[h])*.5),extent:f.map((u,h)=>(l[h]-u)*.5)})}return this.pages=s,this}constructor(t,r){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Expected positive instance capacity");this.mesh=t,this.data=new Float32Array(r*12)}clear(){return this.pages=null,this.count=0,this}add(t,r=1,n=[0,0,0,1],i=[1,1,1,1]){let o=this.count*12;if(o>=this.data.length)throw RangeError("Instance batch full");let s=Math.hypot(...n);if(!Fo(t,3)||!Fo(i,4)||n.length!==4||!(s>0)||!Number.isFinite(s)||!Number.isFinite(r)||!(Math.fround(r)>0)||!Number.isFinite(Math.fround(r)))throw RangeError("Invalid transform");this.pages=null,this.data.set(t,o),this.data[o+3]=r;for(let a=0;a<4;a++)this.data[o+4+a]=n[a]/s;return this.data.set(i,o+8),this.count++,this}};function Io(e,t){let r=e.createVertexArray();e.bindVertexArray(r);function n(f,l,u){let h=e.createBuffer();return e.bindBuffer(f,h),e.bufferData(f,l,u),h}let i=n(e.ARRAY_BUFFER,t.mesh.vertices,e.STATIC_DRAW),o=n(e.ELEMENT_ARRAY_BUFFER,t.mesh.indices,e.STATIC_DRAW);e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let s=n(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW);for(let f=1;f<=3;f++)e.enableVertexAttribArray(f),e.vertexAttribDivisor(f,1);e.bindVertexArray(null);let a=null,c=-1;return{upload(f=!0){return f&&t.pages&&t.pages===a?0:(e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferSubData(e.ARRAY_BUFFER,0,t.data,0,t.count*12),a=t.pages,t.count*48)},draw(f,l,u,h){e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,s);function d(y,x){if(c!==y){for(let g=1;g<=3;g++)e.vertexAttribPointer(g,4,e.FLOAT,!1,48,y*48+(g-1)*16);c=y}e.drawElementsInstanced(e.TRIANGLES,t.mesh.indices.length,e.UNSIGNED_INT,0,x),h.calls++,h.submitted+=x,h.triangles+=x*t.mesh.indices.length/3}if(!t.pages||!l){d(0,t.count);return}let p=0,m=0;for(let y of t.pages)Rr(y,f,l,u)?(m||(p=y.start),m+=y.count):m&&(d(p,m),m=0);m&&d(p,m)},dispose(){e.deleteVertexArray(r);for(let f of[i,o,s])e.deleteBuffer(f)}}}var So=`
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
}`,No=`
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
}`;function Uo(e,t,r){let n=e.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!n)throw Error("WebGL2 unavailable");let i=[],o=!1;function s(Q,fe){let ne=n.createProgram();for(let[oe,Ee]of[[n.VERTEX_SHADER,Q],[n.FRAGMENT_SHADER,fe]]){let Ae=n.createShader(oe);if(n.shaderSource(Ae,r.header+Ee),n.compileShader(Ae),!n.getShaderParameter(Ae,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(Ae));n.attachShader(ne,Ae),n.deleteShader(Ae)}if(n.linkProgram(ne),!n.getProgramParameter(ne,n.LINK_STATUS))throw Error(n.getProgramInfoLog(ne));let we={};for(let oe of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])we[oe]=n.getUniformLocation(ne,oe);return{p:ne,...we}}let a=r.particleVertex&&s(r.particleVertex,r.particleFragment),c=new Float32Array(16),f=new Float32Array(12),l=new Float32Array(24),u=new Float32Array(24),h=new Float32Array(24),d=s(r.screen,r.sky),p=s(r.mesh,r.rock),m=s(r.waterVertex,r.sea),y=s(r.screen,r.composite),x=nn(34),g=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g),n.texImage2D(n.TEXTURE_2D,0,n.RG8,256,256,0,n.RG,n.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>x()*256)),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.activeTexture(n.TEXTURE0);function v(Q=!0,fe=!1){let ne=n.createTexture(),we=n.createFramebuffer(),oe=fe?n.createTexture():Q?n.createRenderbuffer():null;n.bindTexture(n.TEXTURE_2D,ne),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR);for(let Ee of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(n.TEXTURE_2D,Ee,n.CLAMP_TO_EDGE);return{t:ne,fb:we,depth:oe,dispose(){n.deleteTexture(ne),n.deleteFramebuffer(we),fe?n.deleteTexture(oe):Q&&n.deleteRenderbuffer(oe)},size(Ee,Ae){if(n.bindTexture(n.TEXTURE_2D,ne),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,Ee,Ae,0,n.RGBA,n.UNSIGNED_BYTE,null),n.bindFramebuffer(n.FRAMEBUFFER,we),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ne,0),fe){n.bindTexture(n.TEXTURE_2D,oe),n.texImage2D(n.TEXTURE_2D,0,n.DEPTH_COMPONENT24,Ee,Ae,0,n.DEPTH_COMPONENT,n.UNSIGNED_INT,null);for(let H of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,H,n.NEAREST);n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,oe,0)}else Q&&(n.bindRenderbuffer(n.RENDERBUFFER,oe),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT24,Ee,Ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,oe));if(n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let w=v(),b=v(!0,!!a),E,M,T=n.createVertexArray();n.bindVertexArray(T);let R=0,I=0,_=t.map(Q=>{let fe={center:Q.center,extent:Q.extent,radius:Q.radius,count:Q.indices.length,start:R*4};return R+=Q.indices.length,I+=Q.vertices.length,fe}),F=new Float32Array(I),A=new Uint32Array(R),U=0,N=0;for(let Q of t){F.set(Q.vertices,U);for(let fe of Q.indices)A[N++]=fe+U/4;U+=Q.vertices.length}function L(Q,fe){let ne=n.createBuffer();i.push(ne),n.bindBuffer(Q,ne),n.bufferData(Q,fe,n.STATIC_DRAW)}L(n.ARRAY_BUFFER,F),L(n.ELEMENT_ARRAY_BUFFER,A),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,4,n.FLOAT,!1,16,0);let k=n.getExtension("WEBGL_multi_draw"),P=new Int32Array(_.length),S=new Int32Array(_.length),z=null,D=null,B=0,O=0,X=!1,ee=new Map,pe;function ue({eye:Q,yaw:fe,pitch:ne,fov:we,time:oe,night:Ee,cull:Ae=!0,cache:H=!0,effects:ie=!1,impacts:se=[],instances:Y=[],instancePaging:q=!0,lights:ve=[]}){if(o)throw Error("Renderer disposed");let G=e.width,ae=e.height,ke=zt(fe,ne),Z=Math.tan(we*.5),yt=Z*G/ae;(E!==G||M!==ae)&&(w.size(G>>1,ae>>1),b.size(G,ae),E=G,M=ae);let xt=0,Fe=0,W=0;if(ve.length>4)throw RangeError("At most four point lights");for(let $=0;$<ve.length;$++){let{position:Me,radius:De,color:rr}=ve[$];if(!(De>0)||!Number.isFinite(De)||Me.length!==3||rr.length!==3||!Me.every(Number.isFinite)||!rr.every(Number.isFinite))throw RangeError("Invalid point light");c.set(Me,4*$),c[4*$+3]=1/(De*De),f.set(rr,3*$)}let ge=0,Ve=ie&&a?Math.min(6,se.length):0;for(let $=0;$<Ve;$++){let Me=se[$];l.set(Me.point,4*$),l[4*$+3]=oe-Me.start,h.set(Me.normal,4*$),h[4*$+3]=Me.kind,Me.kind===0&&(u.set(Me.point,4*ge),u[4*ge+3]=oe-Me.start,ge++)}function ye($,Me){n.useProgram($.p),$.lampCount&&(n.uniform1i($.lampCount,ve.length),ve.length&&(n.uniform4fv($.lamps,c),n.uniform3fv($.radiance,f))),$===m?(n.uniform1i($.impactCount,ge),ge&&n.uniform4fv($.sources,u)):$===a&&Ve&&(n.uniform4fv($.sources,l),n.uniform4fv($.normals,h)),n.uniform1i($.noiseMap,1),n.uniform1i($.tex,0),n.uniform3fv($.eye,Q),n.uniformMatrix3fv($.basis,!1,ke),n.uniform2f($.lens,yt,Z),n.uniform1f($.flip,Me),n.uniform1f($.time,oe),n.uniform1f($.phase,Ee)}function Ne($,Me){ye($,Me),n.bindVertexArray(null),n.drawArrays(n.TRIANGLES,0,3),Fe++}let ft=[...Q,fe,ne,we,Ee,G,ae,Ae].join(",");for(let[$,Me]of ee)Y.includes($)||(Me.dispose(),ee.delete($));let Qe={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},nt=0;for(let $ of Y)$.count&&(pe??=s(So,r.instanceFragment??No),ee.has($)||ee.set($,Io(n,$)),Qe.uploadedBytes+=ee.get($).upload(q),Qe.possible+=2*$.count,nt+=$.mesh.indices.length/3*$.count);let vt=!nt&&!ve.length&&H&&z===ft;z=nt||ve.length?null:ft;let tr=on(ke,yt,Z),vr=Math.max(1,Math.min(ae>>1,Math.ceil((.5-.5*Math.tan(ne)/Z+.133)*(ae>>1))+2)),ut=tr.slice(),Be=Z*(2*vr/(ae>>1)-1);if(ut[3]=[...ke.slice(6).map(($,Me)=>$*Be-ke[Me+3]),1e-4],!vt)for(let $ of[-1,1]){n.bindTexture(n.TEXTURE_2D,null),n.bindFramebuffer(n.FRAMEBUFFER,$<0?w.fb:b.fb),n.viewport(0,0,$<0?G>>1:G,$<0?ae>>1:ae),Ae&&$<0&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,G>>1,vr)),n.clear(n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.bindVertexArray(T),ye(p,$),n.enable(n.CULL_FACE),n.frontFace($>0?n.CCW:n.CW);let Me=0;for(let De of _)Ae&&!Rr(De,Q,$<0?ut:tr,$)||(W++,xt+=De.count/3,Me&&P[Me-1]+S[Me-1]*4===De.start?S[Me-1]+=De.count:(P[Me]=De.start,S[Me++]=De.count));if(Me&&k)k.multiDrawElementsWEBGL(n.TRIANGLES,S,0,n.UNSIGNED_INT,P,0,Me),Fe++;else for(let De=0;De<Me;De++)n.drawElements(n.TRIANGLES,S[De],n.UNSIGNED_INT,P[De]),Fe++;if(n.disable(n.CULL_FACE),nt){ye(pe,$);for(let De of Y)De.count&&ee.get(De).draw(Q,Ae&&q?$<0?ut:tr:null,$,Qe)}n.depthFunc(n.LEQUAL),Ne(d,$),n.depthFunc(n.LESS),n.disable(n.SCISSOR_TEST)}vt&&(n.bindFramebuffer(n.FRAMEBUFFER,b.fb),n.enable(n.DEPTH_TEST)),n.depthMask(!1),n.bindTexture(n.TEXTURE_2D,w.t),Ne(m,1),n.depthMask(!0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.disable(n.DEPTH_TEST),n.bindTexture(n.TEXTURE_2D,b.t),n.useProgram(y.p),n.uniform2f(y.px,1/G,1/ae);let en=Math.max(0,Math.min(ae,Math.ceil(ae*(.5-.5*Math.tan(ne)/Z))+19));vt||(X=!1);let tn=vt&&en<ae*.78;tn&&(D||(D=v(!1)),(B!==G||O!==ae)&&(D.size(G,ae),B=G,O=ae),n.bindFramebuffer(n.FRAMEBUFFER,D.fb),n.bindTexture(n.TEXTURE_2D,b.t),X&&(n.enable(n.SCISSOR_TEST),n.scissor(0,0,G,en))),Ne(y,1),tn&&(n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.blitFramebuffer(0,0,G,ae,0,0,G,ae,n.COLOR_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),X=!0);let br=0;return ie&&a&&(ye(a,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,b.depth),n.uniform1i(a.surfaceDepth,2),n.uniform1f(a.viewportHeight,ae),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE),br=3072+Ve*1024,n.drawArrays(n.POINTS,0,br),Fe++,n.disable(n.BLEND),n.bindTexture(n.TEXTURE_2D,null),n.activeTexture(n.TEXTURE0)),{points:br,active:Ve,cached:vt,dynamicTriangles:Qe.triangles,instanceStats:Qe,triangles:xt,batches:Fe+Qe.calls,visible:W,available:_.length*2,fullTriangles:R*2/3,multidraw:!!k}}return ue.releaseInstances=()=>{for(let Q of ee.values())Q.dispose();ee.clear()},ue.dispose=()=>{if(!o){o=!0,ue.releaseInstances(),n.useProgram(null),n.bindVertexArray(null),n.deleteVertexArray(T);for(let Q of i)n.deleteBuffer(Q);for(let Q of[b,w,D])Q?.dispose();for(let Q of[a,pe,p,m,d,y])Q&&n.deleteProgram(Q.p);n.deleteTexture(g)}},ue}var ui={};Ao(ui,{composite:()=>Pc,header:()=>Ic,mesh:()=>Uc,particleFragment:()=>ko,particleVertex:()=>_o,ray:()=>an,rock:()=>_c,screen:()=>Sc,sea:()=>Lc,sky:()=>Nc,waterVertex:()=>kc});var _o=`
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
}`,ko=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var Ic=`#version 300 es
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
`,Sc=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,an=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Nc=an+`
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
}`,Uc=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,_c=`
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
}`,kc=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Lc=an+`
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
}`,Pc=an+`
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
}`;var cn=class{tick=0;pending=0;dropped=0;constructor(t,{hz:r=60,capacity:n=3600,playback:i=null}={}){if(typeof t!="function"||!Number.isSafeInteger(r)||r<1||r>1e3||!Number.isSafeInteger(n)||n<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==n||i.includes(-128)))throw TypeError("Invalid replay");this.step=t,this.hz=r,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(n)}get done(){return this.tick===this.tape.length}advance(t,r=0){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let n=Math.min(t,.25);this.dropped+=t-n,this.pending+=n*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let o=typeof r=="function"?r(this.tick):r;if(!Number.isFinite(o))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,o))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function Lo(e,t,r,n,i){let o=e-r,s=t+n*o,a=Math.exp(-n*i);return[r+(o+i*s)*a,(t-n*i*s)*a]}function Po(e,t,r,n){if(!Number.isFinite(n)||n<0)throw RangeError("Invalid radius");let i=t[0]-e[0],o=t[1]-e[1],s=t[2]-e[2],a=e[0]-r[0],c=e[1]-r[1],f=e[2]-r[2],l=i*i+o*o+s*s,u=i*a+o*c+s*f,h=a*a+c*c+f*f-n*n;if(h<=0)return 0;let d=o*f-s*c,p=s*a-i*f,m=i*c-o*a,y=l*n*n-(d*d+p*p+m*m);if(u>=0||y<0)return null;let x=h/(-u+Math.sqrt(y));return x<=1?x:null}function zo({yaw:e,pitch:t,fov:r},n,i,o){let s=zt(e,t),a=Math.tan(r*.5),c=(2*i-1)*a*n,f=(1-2*o)*a,l=Math.hypot(c,f,1);return[0,1,2].map(u=>(s[u]*c+s[u+3]*f+s[u+6])/l)}function zc({center:e,extent:t},r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e[a]-r[a];if(Math.abs(n[a])<1e-10){if(Math.abs(c)>t[a]+1e-5)return!1;continue}let f=(c-t[a]-1e-5)/n[a],l=(c+t[a]+1e-5)/n[a];if(o=Math.max(o,Math.min(f,l)),s=Math.min(s,Math.max(f,l)),s<o)return!1}return!0}function Bo(e,t,r,n=450){let i=null,o=Math.hypot(r[0],r[1],r[2]);if(!(o>0)||!Number.isFinite(o))return null;let s=r[0]/o,a=r[1]/o,c=r[2]/o,f=[s,a,c];for(let l of e){if(!zc(l,t,f,n))continue;let{vertices:u,indices:h}=l;for(let d=0;d<h.length;d+=3){let p=4*h[d],m=4*h[d+1],y=4*h[d+2],x=u[m]-u[p],g=u[m+1]-u[p+1],v=u[m+2]-u[p+2],w=u[y]-u[p],b=u[y+1]-u[p+1],E=u[y+2]-u[p+2],M=a*E-c*b,T=c*w-s*E,R=s*b-a*w,I=x*M+g*T+v*R,_=Math.abs(x*M)+Math.abs(g*T)+Math.abs(v*R);if(Math.abs(I)<=8*Number.EPSILON*_)continue;let F=t[0]-u[p],A=t[1]-u[p+1],U=t[2]-u[p+2],N=(M*F+T*A+R*U)/I;if(N<0||N>1)continue;let L=A*v-U*g,k=U*x-F*v,P=F*g-A*x,S=(s*L+a*k+c*P)/I;if(S<0||N+S>1)continue;let z=(w*L+b*k+E*P)/I;if(z<.08||z>=n)continue;let D=[g*E-v*b,v*w-x*E,x*b-g*w],B=Math.hypot(...D)*Math.sign(I);n=z,i={distance:z,normal:D.map(O=>O/B),material:u[p+3],point:f.map((O,X)=>t[X]+z*O)}}}return i}function Do(e){if(!e.length)return null;let t=[...e].sort((n,i)=>n-i),r=e.reduce((n,i)=>n+i,0)/e.length;return{frames:e.length,fps:1e3/r,meanMs:r,p95Ms:t[Math.ceil(t.length*.95)-1]}}var fn=class{scale=1;fast=0;adjust(t){return this.fast=t<17.6?this.fast+1:0,t>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},ln=class{remainder=0;advance(t,r){if(!Number.isFinite(t)||t<=0)return;let n=1/60,i=1e-12;for(this.remainder+=Math.min(.1,t);this.remainder>=n-i;)r(n),this.remainder-=n,Math.abs(this.remainder)<i&&(this.remainder=0)}};var Bc=`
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
}`;function hi(e){return e?.length===3&&[0,1,2].every(t=>Number.isFinite(e[t])&&Number.isFinite(Math.fround(e[t])))}function Co(e,...t){return{arrayStride:16*t.length,stepMode:e,attributes:t.map((r,n)=>({shaderLocation:r,format:"float32x4",offset:n*16}))}}async function Oo(e){let t=globalThis.navigator?.gpu,r=await t?.requestAdapter();if(!r)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let n=e.getContext("webgpu");if(!n)throw Error("WebGPU requires an unused canvas.");let i=await r.requestDevice(),o=t.getPreferredCanvasFormat(),s="depth24plus",a;try{let g=i.createShaderModule({label:"AG+ mesh shader",code:Bc});a=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:g,entryPoint:"vertex",buffers:[Co("vertex",0),Co("instance",1,2,3)]},fragment:{module:g,entryPoint:"fragment",targets:[{format:o}]},depthStencil:{format:s,depthWriteEnabled:!0,depthCompare:"less"}}),n.configure({device:i,format:o,alphaMode:"opaque"})}catch(g){throw i.destroy(),g}let c=new Float32Array(48),f=i.createBuffer({size:c.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=i.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:f}}]}),u=new Map,h,d=!1,p=!1;i.lost.then(()=>{p=!0});function m(g,v,w){let b=i.createBuffer({size:g,usage:v|GPUBufferUsage.COPY_DST});return w&&i.queue.writeBuffer(b,0,w),b}function y(g){let{vertices:v,indices:w}=g.mesh,b=m(v.byteLength,GPUBufferUsage.VERTEX,v),E=m(w.byteLength,GPUBufferUsage.INDEX,w),M=m(g.data.byteLength,GPUBufferUsage.VERTEX);return{points:b,ids:E,records:M,pages:null,destroy(){b.destroy(),E.destroy(),M.destroy()}}}function x({eye:g,yaw:v=0,pitch:w=0,fov:b=1,instances:E=[],lights:M=[],cull:T=!0}){if(d||p)throw Error(d?"Renderer disposed":"WebGPU device lost");let{width:R,height:I}=e;if(!R||!I||Math.max(R,I)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!hi(g)||!Number.isFinite(v)||!Number.isFinite(w)||!Number.isFinite(b)||!(b>0&&b<Math.PI))throw RangeError("Invalid camera");if(M.length>4)throw RangeError("At most four point lights");let _=zt(v,w),F=Math.tan(b*.5),A=F*R/I;if(!Number.isFinite(Math.fround(1/A))||!Number.isFinite(Math.fround(1/F)))throw RangeError("Invalid field of view");let U=on(_,A,F);c.set(g),c[3]=M.length;for(let S=0;S<3;S++)c.set(_.slice(S*3,S*3+3),4+S*4);c[7]=1/A,c[11]=1/F;for(let S=0;S<M.length;S++){let{position:z,radius:D,color:B}=M[S]??{};if(!hi(z)||!hi(B)||!Number.isFinite(D)||D<=0||!Number.isFinite(Math.fround(1/(D*D))))throw RangeError("Invalid point light");let O=16+S*8;c.set(z,O),c[O+3]=1/(D*D),c.set(B,O+4)}i.queue.writeBuffer(f,0,c),(h?.width!==R||h?.height!==I)&&(h?.destroy(),h=i.createTexture({size:[R,I],format:s,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let N=new Set(E);for(let[S,z]of u)N.has(S)||(z.destroy(),u.delete(S));let L=i.createCommandEncoder(),k=L.beginRenderPass({colorAttachments:[{view:n.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:h.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});k.setPipeline(a),k.setBindGroup(0,l);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let S of E){let D=function(B,O){k.drawIndexed(S.mesh.indices.length,O,0,0,B),P.calls++,P.submitted+=O,P.triangles+=O*S.mesh.indices.length/3};if(!S.count||!S.mesh.indices.length)continue;P.possible+=S.count,u.has(S)||u.set(S,y(S));let z=u.get(S);if((!S.pages||S.pages!==z.pages)&&(i.queue.writeBuffer(z.records,0,S.data,0,S.count*12),z.pages=S.pages,P.uploadedBytes+=S.count*48),k.setVertexBuffer(0,z.points),k.setVertexBuffer(1,z.records),k.setIndexBuffer(z.ids,"uint32"),T&&S.pages){let B=0,O=0;for(let X of S.pages)Rr(X,g,U,1)?(O||(B=X.start),O+=X.count):O&&(D(B,O),O=0);O&&D(B,O)}else D(0,S.count)}return k.end(),i.queue.submit([L.finish()]),P}return x.lost=i.lost,x.dispose=()=>{if(!d){d=!0;for(let g of u.values())g.destroy();u.clear(),f.destroy(),h?.destroy(),n.unconfigure(),i.destroy()}},x}function di({eye:e,yaw:t=0,pitch:r=0,fov:n=1,time:i=0,exposure:o=1,near:s=.08,far:a=450,cull:c=!0,count:f},l,u,h){let d=f??h;if(!Number.isInteger(d)||d<1||d>h||!(l>0&&u>0&&s>0&&a>s&&o>0&&n>0&&n<Math.PI)||e?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=zt(t,r),m=Math.tan(n/2),y=Float32Array.of(...e,i,...p.slice(0,3),m*l/u,...p.slice(3,6),m,...p.slice(6),u,s,a,o,d,c?1:0,0,0,0);if(!y.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return y}var Dc=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Cc=Dc+`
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
}`,Oc=`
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
}`,Gc=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function jc(e,t,r,n){let i=await r.requestDevice(),o=!1,s=null,a,c=!1,f=null;i.lost.then(l=>{o||n?.(l.message)});try{let d=function(U,N){return i.createBuffer({size:U,usage:N})},v=function(U){return i.createShaderModule({code:U})},T=function(U,N){return i.createBindGroup({layout:U.getBindGroupLayout(0),entries:N.map((L,k)=>({binding:k,resource:L}))})},l=navigator.gpu.getPreferredCanvasFormat(),u=t.length/16,h=GPUBufferUsage;i.pushErrorScope("validation");let p=d(t.byteLength,h.STORAGE|h.COPY_DST),m=d(u*32,h.STORAGE),y=d(16,h.INDIRECT|h.STORAGE|h.COPY_DST|h.COPY_SRC),x=d(96,h.UNIFORM|h.COPY_DST),g=d(16,h.COPY_DST|h.MAP_READ);i.queue.writeBuffer(p,0,t),i.queue.writeBuffer(y,0,Uint32Array.of(4,0,0,0));let w={srcFactor:"one",dstFactor:"one",operation:"add"},[b,E,M]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:v(Cc),entryPoint:"simulate"}}),...[[Oc,"sprite","shade",{format:"rgba16float",blend:{color:w,alpha:w}}],[Gc,"screen","film",{format:l}]].map(([U,N,L,k])=>{let P=v(U);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:N},fragment:{module:P,entryPoint:L,targets:[k]},primitive:{topology:"triangle-strip"}})})]),R=T(b,[x,p,m,y].map(U=>({buffer:U}))),I=T(E,[{buffer:m}]),_=await i.popErrorScope();if(_)throw Error(_.message);let F=e.getContext("webgpu");if(!F)throw Error("Cannot initialize WebGPU canvas");return F.configure({device:i,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(U,N)=>{(!s||s.width!==e.width||s.height!==e.height)&&(s?.destroy(),s=i.createTexture({size:[e.width,e.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=T(M,[s.createView()])),i.queue.writeBuffer(x,0,U);let L=i.createCommandEncoder();L.clearBuffer(y,4,4);let k=L.beginComputePass();k.setPipeline(b),k.setBindGroup(0,R),k.dispatchWorkgroups(Math.ceil(U[19]/128)),k.end();function P(z,D,B,O){let X=L.beginRenderPass({colorAttachments:[{view:z,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});X.setPipeline(D),X.setBindGroup(0,B),O?X.drawIndirect(y,0):X.draw(3),X.end()}P(s.createView(),E,I,!0),P(F.getCurrentTexture().createView(),M,a,!1);let S=N&&!c;if(S&&L.copyBufferToBuffer(y,0,g,0,16),i.queue.submit([L.finish()]),S)return c=!0,g.mapAsync(GPUMapMode.READ).then(()=>(f=new Uint32Array(g.getMappedRange())[1],g.unmap(),f)).finally(()=>{c=!1})},visible:()=>f,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){o=!0,F.unconfigure(),s?.destroy(),i.destroy()}}}catch(l){throw o=!0,i.destroy(),l}}function Vc(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 unavailable");let n=!!r.getExtension("EXT_color_buffer_float"),i=[];function o(m,y){let x=r.createProgram();for(let[g,v]of[[r.VERTEX_SHADER,m],[r.FRAGMENT_SHADER,y]]){let w=r.createShader(g);if(r.shaderSource(w,`#version 300 es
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
 }`),c=r.createVertexArray(),f=r.createBuffer(),l=r.createFramebuffer(),u=r.createTexture(),h=r.getUniformLocation(s,"f[0]");r.bindVertexArray(c),r.bindBuffer(r.ARRAY_BUFFER,f),r.bufferData(r.ARRAY_BUFFER,t,r.STATIC_DRAW);for(let m=0;m<4;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,4,r.FLOAT,!1,64,16*m),r.vertexAttribDivisor(m,0);r.bindVertexArray(null);let d,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>r.finish(),draw(m){if(r.bindFramebuffer(r.FRAMEBUFFER,l),(d!==e.width||p!==e.height)&&(d=e.width,p=e.height,r.bindTexture(r.TEXTURE_2D,u),r.texImage2D(r.TEXTURE_2D,0,n?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,n?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,u,0),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");r.bindTexture(r.TEXTURE_2D,null),r.viewport(0,0,d,p),r.clearColor(0,0,0,1),r.clear(r.COLOR_BUFFER_BIT),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE),r.useProgram(s),r.bindVertexArray(c),r.uniform4fv(h,m),r.drawArrays(r.POINTS,0,m[19]),r.disable(r.BLEND),r.bindVertexArray(null),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindTexture(r.TEXTURE_2D,u),r.useProgram(a),r.drawArrays(r.TRIANGLES,0,3)},dispose(){for(let m of i)r.deleteProgram(m);r.deleteBuffer(f),r.deleteVertexArray(c),r.deleteFramebuffer(l),r.deleteTexture(u)}}}async function Go(e,t,{backend:r="auto",onLost:n}={}){if(!(t instanceof Float32Array)||t.length<16||t.length%16||t.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(r))throw RangeError("Unknown backend");let i,o=null,s=!1;if(r!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");i=await jc(e,t,a,n)}catch(a){if(r==="webgpu")throw a;o=a.message}return i??=Vc(e,t),{backend:i.backend,fallbackReason:o,visible:i.visible,idle:i.idle,draw(a,c=!1){if(s)throw Error("Renderer disposed");let f=di(a,e.width,e.height,t.length/16);return i.draw(f,c)},dispose(){s||(s=!0,i.dispose())}}}var mt=e=>{throw new Error("GLB: "+e)};function St(e){return(!Number.isSafeInteger(e)||e<0)&&mt("invalid integer"),e}function pi(e,{mesh:t=0,primitive:r=0,material:n=5}={}){(!(e instanceof ArrayBuffer)||e.byteLength<28||e.byteLength>128*1024**2)&&mt("invalid file size");let i=new DataView(e),o=y=>i.getUint32(y,!0);(o(0)!==1179937895||o(4)!==2||o(8)!==i.byteLength)&&mt("expected glTF 2.0");let s=o(12),a=28+s;(o(16)!==1313821514||s%4||a>e.byteLength||s>8*1024**2)&&mt("JSON chunk"),(o(a-4)!==5130562||a+o(a-8)!==e.byteLength)&&mt("binary chunk");let c=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,s)));(c.asset?.version!=="2.0"||c.extensionsRequired?.length||c.buffers?.length!==1||c.buffers[0].uri!==void 0)&&mt("expected embedded uncompressed data");let f=St(c.buffers[0].byteLength);f>o(a-8)&&mt("truncated buffer");let l=c.meshes?.[St(t)]?.primitives?.[St(r)];(!l||(l.mode??4)!==4)&&mt("expected a triangle primitive");function u(y,x,g){let v=c.accessors?.[St(y)];(!v||v.type!==x||v.normalized||v.sparse||!St(v.count)||v.count>g)&&mt("unsupported accessor");let w=c.bufferViews?.[St(v.bufferView)];(!w||w.buffer!==0)&&mt("invalid buffer view");let b=St(w.byteOffset??0),E=St(v.byteOffset??0),M=St(w.byteLength),T=x==="VEC3"?v.componentType===5126?12:0:{5121:1,5123:2,5125:4}[v.componentType]||0,R=St(w.byteStride??T);return(!T||R<T||R>252||b+M>f||E+R*(v.count-1)+T>M)&&mt("accessor out of bounds"),{at:a+b+E,stride:R,width:T,count:v.count}}let h=u(l.attributes?.POSITION,"VEC3",1e6),d=l.indices===void 0?null:u(l.indices,"SCALAR",3e6),p=d?.count??h.count;p%3&&mt("incomplete triangle");let m=new Mr;for(let y=0;y<h.count;y++){let x=h.at+y*h.stride,g=i.getFloat32(x,!0),v=i.getFloat32(x+4,!0),w=i.getFloat32(x+8,!0);Number.isFinite(g+v+w)||mt("non-finite position"),m.point(g,v,w,n)}for(let y=0;y<p;y++){let x=d?d.at+y*d.stride:0,g=d?d.width===1?i.getUint8(x):d.width===2?i.getUint16(x,!0):o(x):y;g>=h.count&&mt("invalid index"),m.i.push(g)}return m.finish()}async function*jo(e,{signal:t,onProgress:r,limit:n=64*1024**2,fetcher:i=fetch,...o}={}){if(!Array.isArray(e)||!e.length||!St(n)||n>128*1024**2)throw RangeError("Invalid streaming settings");let s=0;for(let[a,c]of e.entries()){t?.throwIfAborted();let f=await i(c,{signal:t});if(!f.ok||!f.body)throw Error("Asset request failed ("+f.status+")");let l=f.body.getReader(),u=[],h=0,d=!1;try{for(;;){t?.throwIfAborted();let{done:y,value:x}=await l.read();if(y){d=!0;break}if(s+=x.byteLength,h+=x.byteLength,s>n)throw RangeError("Asset budget exceeded");u.push(x),r?.({level:a,loaded:s,size:h})}}finally{d||await l.cancel().catch(()=>{}),l.releaseLock()}t?.throwIfAborted();let p=new Uint8Array(h),m=0;for(let y of u)p.set(y,m),m+=y.length;yield{level:a,loaded:s,mesh:pi(p.buffer,o)}}}var mi=(e,t)=>e&&e.length===t&&Array.from(e).every(Number.isFinite);function zr(e){for(let t=0;t<e.length;t++)if(!Number.isFinite(e[t]))throw RangeError("Pose exceeds numeric range");return e}function Xo(e){if(!mi(e,4))throw TypeError("Expected XYZW rotation");let t=Math.hypot(...e);if(!(t>0&&Number.isFinite(t)))throw RangeError("Invalid rotation");return Array.from(e,r=>r/t)}function qo(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function Wo(e,t,r,n=new Float32Array(e.length)){if(e.length!==t.length||e.length%7||n.length!==e.length||!Number.isFinite(r)||r<0||r>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<e.length;i+=7){for(let o=i;o<i+3;o++)n[o]=e[o]*(1-r)+t[o]*r;qo(n,i+3,e,i+3,t,i+3,r)}return zr(n)}function Xc(e,t,r){let n=t[r+3],i=t[r+4],o=t[r+5],s=t[r+6],a=2/(n*n+i*i+o*o+s*s);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");e[0]=1-(i*i+o*o)*a,e[1]=(n*i+s*o)*a,e[2]=(n*o-s*i)*a,e[4]=(n*i-s*o)*a,e[5]=1-(n*n+o*o)*a,e[6]=(i*o+s*n)*a,e[8]=(n*o+s*i)*a,e[9]=(i*o-s*n)*a,e[10]=1-(n*n+i*i)*a,e[12]=t[r],e[13]=t[r+1],e[14]=t[r+2],e[15]=1}function Vo(e,t,r,n,i,o){for(let s=0;s<16;s+=4){let a=i[o+s],c=i[o+s+1],f=i[o+s+2],l=i[o+s+3];for(let u=0;u<4;u++)e[t+s+u]=r[n+u]*a+r[n+u+4]*c+r[n+u+8]*f+r[n+u+12]*l}}function qc(e,t,r){for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+4*n+i]=t[r+4*i+n];for(let n=0;n<3;n++)e[r+12+n]=-(e[r+n]*t[r+12]+e[r+n+4]*t[r+13]+e[r+n+8]*t[r+14]);e[r+15]=1}var un=class{constructor(t){if(!Array.isArray(t)||!t.length)throw TypeError("Empty skeleton");this.count=t.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),t.forEach(({parent:r=-1,translation:n=[0,0,0],rotation:i=[0,0,0,1]},o)=>{if(!Number.isInteger(r)||r<-1||r>=o)throw RangeError("Parents must precede children");if(!mi(n,3))throw TypeError("Invalid translation");this.parents[o]=r,this.bindPose.set(n,7*o),this.bindPose.set(Xo(i),7*o+3)}),this.update(zr(this.bindPose));for(let r=0;r<this.world.length;r+=16)qc(this.inverseBind,this.world,r);this.update(this.bindPose)}update(t){if(t.length!==this.count*7)throw RangeError("Pose size");let{parents:r,world:n,local:i,palette:o,inverseBind:s}=this;for(let a=0;a<r.length;a++){Xc(i,t,7*a);let c=16*a;r[a]===-1?n.set(i,c):Vo(n,c,n,r[a]*16,i,0),Vo(o,c,n,c,s,c)}return zr(o)}},hn=class{constructor(t,r,{loop:n=!0}={}){this.loop=n,this.bind=t.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=r.map(({joint:o,times:s,translations:a,rotations:c})=>{if(!Number.isInteger(o)||o<0||o>=t.count||i.has(o))throw RangeError("Invalid or duplicate joint");if(i.add(o),!s?.length||!a&&!c)throw TypeError("Empty track");let f=s.length,l=a?new Float32Array(f*3):null,u=c?new Float32Array(f*4):null;if(l&&a.length!==f||u&&c.length!==f)throw RangeError("Key count");for(let h=0;h<f;h++){if(!Number.isFinite(s[h])||s[h]<0||h&&s[h]<=s[h-1])throw RangeError("Key times must increase");if(l){if(!mi(a[h],3))throw TypeError("Invalid translation");l.set(a[h],h*3)}u&&u.set(Xo(c[h]),h*4)}return l&&zr(l),this.duration=Math.max(this.duration,s[f-1]),{offset:7*o,times:Float64Array.from(s),p:l,q:u}})}sample(t,r=new Float32Array(this.bind.length)){if(!Number.isFinite(t)||r.length!==this.bind.length)throw RangeError("Sample arguments");let n=this.duration,i=this.loop&&n?(t%n+n)%n:t;r.set(this.bind);for(let{offset:o,times:s,p:a,q:c}of this.tracks){let f=0,l=s.length-1;for(;l-f>1;){let h=f+l>>1;i<s[h]?l=h:f=h}let u=f===l?0:Math.max(0,Math.min(1,(i-s[f])/(s[l]-s[f])));if(a)for(let h=0;h<3;h++)r[o+h]=(1-u)*a[3*f+h]+u*a[3*l+h];c&&qo(r,o+3,c,4*f,c,4*l,u)}return r}};function Ho(e,t,r,n,i=new Float32Array(e.length)){if(e.length%3||i.length!==e.length||t.length!==e.length/3*4||t.length!==r.length||n.length%16)throw RangeError("Invalid skin buffers");for(let o=0,s=0;o<e.length;o+=3,s+=4){let a=e[o],c=e[o+1],f=e[o+2],l=0,u=0,h=0,d=0;for(let p=s;p<s+4;p++){let m=r[p],y=t[p];if(!Number.isFinite(m)||m<0||!Number.isInteger(y)||y<0||y>=n.length/16)throw RangeError("Invalid joint or weight");let x=y*16;l+=m,u+=m*(a*n[x]+c*n[x+4]+f*n[x+8]+n[x+12]),h+=m*(a*n[x+1]+c*n[x+5]+f*n[x+9]+n[x+13]),d+=m*(a*n[x+2]+c*n[x+6]+f*n[x+10]+n[x+14])}if(!(l>0))throw RangeError("Missing influences");i[o]=u/l,i[o+1]=h/l,i[o+2]=d/l}return zr(i)}var Wc=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,Yo=`#version 300 es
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
`,Hc=`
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
`,Yc=`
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
}`,$c=Yo+`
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
}`;function Kc({eye:e,target:t,sun:r,fov:n=1,depth:i=4,radius:o=.035,exposure:s=1,sunColor:a=[2.8,2.2,1.65]}){if(![e,t,r,a].every(f=>f?.length===3&&[...f].every(Number.isFinite))||!(n>0&&n<3.14)||!Number.isInteger(i)||i<1||i>6||!(s>0&&Number.isFinite(s))||!(o>=0&&o<=1))throw RangeError("Invalid path tracing parameters");let c=Math.hypot(...r);if(c<1e-8||Math.hypot(t[0]-e[0],t[2]-e[2])<1e-8)throw RangeError("Degenerate direction");return{eye:e,target:t,sun:Array.from(r,f=>f/c),sunColor:a,fov:n,depth:i,radius:o,exposure:s}}function $o(e,t){let r=e.getContext("webgl2",{alpha:!1,antialias:!1});if(!r)throw Error("WebGL 2 required");let n=!r.getExtension("EXT_color_buffer_float"),i=[];function o(b){let E=r.createProgram();i.push(()=>r.deleteProgram(E));for(let[T,R]of[[r.VERTEX_SHADER,Wc],[r.FRAGMENT_SHADER,b]]){let I=r.createShader(T);if(r.shaderSource(I,R),r.compileShader(I),!r.getShaderParameter(I,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(I));r.attachShader(E,I),r.deleteShader(I)}if(r.linkProgram(E),!r.getProgramParameter(E,r.LINK_STATUS))throw Error(r.getProgramInfoLog(E));let M={};for(let T of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])M[T]=r.getUniformLocation(E,T);return{p:E,...M}}let s=o(Yo+Hc+t+Yc),a=o($c);function c(){let b=r.createTexture();return i.push(()=>r.deleteTexture(b)),b}let f=c();r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_3D,f);let l=831,u=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));r.texImage3D(r.TEXTURE_3D,0,r.R8,64,64,64,0,r.RED,r.UNSIGNED_BYTE,u),r.texParameteri(r.TEXTURE_3D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.activeTexture(r.TEXTURE0);let h=Array.from({length:2},()=>{let b=r.createFramebuffer();return i.push(()=>r.deleteFramebuffer(b)),{fb:b,image:c(),guide:c()}}),d=0,p=0,m=0,y="",x=!1;function g(){if(d=e.width,p=e.height,!d||!p)throw RangeError("Empty render target");for(let{fb:b,image:E,guide:M}of h){r.bindFramebuffer(r.FRAMEBUFFER,b);for(let[T,R]of[E,M].entries()){let I=!n&&T===0;r.bindTexture(r.TEXTURE_2D,R),r.texImage2D(r.TEXTURE_2D,0,I?r.RGBA16F:r.RGBA8,d,p,0,r.RGBA,I?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+T,r.TEXTURE_2D,R,0)}if(r.drawBuffers([r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}r.viewport(0,0,d,p),m=0}function v(b,E,M){r.bindFramebuffer(r.FRAMEBUFFER,E),r.useProgram(b.p),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,M),r.uniform1i(b.accum,0),r.uniform1i(b.encoded,n),r.uniform1f(b.samples,m),r.uniform2f(b.size,d,p)}function w(b,E=1){if(x)throw Error("Path tracer disposed");if(!Number.isInteger(E)||E<0||E>256)throw RangeError("Invalid sample count");let M=Kc(b);(d!==e.width||p!==e.height)&&g();let{eye:T,target:R,sun:I,sunColor:_,depth:F,radius:A,fov:U,exposure:N}=M,L=[...T,...R,...I,..._,F,A,U].join(",");y!==L&&(y=L,m=0);let k=Math.min(512,m+Math.max(E,m?0:1));for(;m<k;)v(s,h[(m+1)%2].fb,h[m%2].image),r.uniform3fv(s.eye,T),r.uniform3fv(s.target,R),r.uniform3fv(s.sun,I),r.uniform3fv(s.sunColor,_),r.uniform1f(s.tanFov,Math.tan(U*.5)),r.uniform1f(s.radius,A),r.uniform1i(s.depth,F),r.uniform1ui(s.frame,m),r.uniform1i(s.noiseVolume,2),r.drawArrays(r.TRIANGLES,0,3),m++;let P=h[m%2];return v(a,null,P.image),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,P.guide),r.uniform1i(a.normals,1),r.uniform1f(a.exposure,N),r.drawArrays(r.TRIANGLES,0,3),r.activeTexture(r.TEXTURE0),{samples:m,format:n?"RGBA8":"RGBA16F"}}return w.dispose=()=>{if(!x)for(let b of i)b();x=!0},w}function dn({eye:e,size:t,altitude:r=0,maxLevel:n=8,budget:i=121,detail:o=1.2,origin:s=[-t/2,-t/2]}){if(!e||e.length!==2||s.length!==2||![...e,...s,t,o,r].every(Number.isFinite)||t<=0||o<=0||!Number.isInteger(n)||n<0||n>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function a(h,d,p){let m=t/2**h,y=s[0]+d*m,x=s[1]+p*m,g=Math.hypot(r,Math.max(0,Math.abs(e[0]-y-m/2)-m/2),Math.max(0,Math.abs(e[1]-x-m/2)-m/2)),v=m/(.05*t/2**n+g+m*.01);return{key:h+"/"+d+"/"+p,level:h,x:d,z:p,left:y,top:x,span:m,error:v,children:null}}let c=a(0,0,0),f=[c],l=[];function u(h){if(h.level>=n||h.error*o<=1)return;let d=l.length;for(;d>0;){let p=d-1>>1;if(l[p].error>=h.error)break;l[d]=l[p],d=p}l[d]=h}for(u(c);l.length&&f.length+4<=i;){let h=l[0],d=l.pop();if(l.length){let p=0;for(;p*2+1<l.length;){let m=p*2+1;if(m+1<l.length&&l[m+1].error>l[m].error&&m++,l[m].error<=d.error)break;l[p]=l[m],p=m}l[p]=d}h.children=[];for(let p=0;p<2;p++)for(let m=0;m<2;m++){let y=a(h.level+1,h.x*2+m,h.z*2+p);f.push(y),h.children.push(y),u(y)}}return{root:c,pages:f}}var Ar=class{constructor({load:t,release:r=()=>{},capacity:n=144,concurrency:i=3,onError:o=()=>{}}){if(typeof t!="function"||![n,i].every(s=>Number.isSafeInteger(s)&&s>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:t,release:r,capacity:n,concurrency:i,onError:o}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:t,root:r}){if(this.disposed)throw Error("Disposed tile stream");if(t.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=r,this.wanted=new Map(t.map(n=>[n.key,n]));for(let n of this.failed)this.wanted.has(n)||this.failed.delete(n);for(let n of this.wanted.keys())if(this.cache.has(n)){let i=this.cache.get(n);this.cache.delete(n),this.cache.set(n,i)}this.queue=t.filter(n=>!this.cache.has(n.key)&&!this.jobs.has(n.key)&&!this.failed.has(n.key)).sort((n,i)=>i.level-n.level||n.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let t=this.queue.pop(),r=t.key,n=new AbortController;this.jobs.set(r,n),Promise.resolve().then(()=>this.load(t,n.signal)).then(i=>{if(!this.wanted.has(r)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[o,s]of this.cache)if(!this.wanted.has(o)){this.cache.delete(o),this.release(s),this.evicted++;break}}this.cache.set(r,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(r)&&(this.failed.add(r),this.onError(i,t))}).finally(()=>{this.jobs.delete(r),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let t=[],r=n=>{n.children&&n.children.every(i=>this.cache.has(i.key))?n.children.forEach(r):this.cache.has(n.key)&&t.push({page:n,data:this.cache.get(n.key)})};return!this.disposed&&this.root&&r(this.root),t}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let t of this.jobs.values())t.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let t of this.cache.values())this.release(t);this.cache.clear(),this.root=null}}};function Zc(e){let t=new Float32Array(e.length*8);return e.forEach(({x:r,y:n,w:i,h:o,color:s=[1,1,1,1]},a)=>{if(!(i>0&&o>0)||s.length!==4||![r,n,i,o,...s].every(Number.isFinite))throw RangeError("Invalid sprite");t.set([r,n,i,o,...s],8*a)}),t}function Jc(e,t,r,n,i,o){let s=0;for(let a=0;a<e.length;a+=8){if(Math.abs(e[a]-r)>i+e[a+2]*.5||Math.abs(e[a+1]-n)>o+e[a+3]*.5)continue;let c=a/2;t[s++]=c,t[s++]=c+1,t[s++]=c+2,t[s++]=c+2,t[s++]=c+1,t[s++]=c+3}return s/6}function Ko(e,t){let r=e.getContext("webgl2",{antialias:!1,alpha:!1});if(!r)throw Error("WebGL2 required");let n=Zc(t),i=r.createProgram();function o(m,y){let x=r.createShader(m);if(r.shaderSource(x,`#version 300 es
`+y),r.compileShader(x),!r.getShaderParameter(x,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(x));r.attachShader(i,x),r.deleteShader(x)}if(o(r.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),o(r.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))throw Error(r.getProgramInfoLog(i));let s=r.getUniformLocation(i,"view"),a=r.createVertexArray();r.bindVertexArray(a);let c=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,c);let f=new Float32Array(t.length*4*6),l=t.length<16384?Uint16Array:Uint32Array,u=new l(t.length*6);for(let m=0;m<t.length;m++)for(let y=0;y<4;y++){let x=m*24+y*6;f[x]=n[m*8]+((y&1)-.5)*n[m*8+2],f[x+1]=n[m*8+1]+((y>>1)-.5)*n[m*8+3],f.set(n.subarray(m*8+4,m*8+8),x+2)}r.bufferData(r.ARRAY_BUFFER,f,r.STATIC_DRAW);for(let m=0;m<2;m++)r.enableVertexAttribArray(m),r.vertexAttribPointer(m,m?4:2,r.FLOAT,!1,24,m*8);let h=r.createBuffer();r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,h),r.bufferData(r.ELEMENT_ARRAY_BUFFER,u.byteLength,r.DYNAMIC_DRAW);let d=t.some(m=>m.color&&m.color[3]<1),p=!1;return{draw(m,y,x,g,v=!0){d?(r.enable(r.BLEND),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA)):r.disable(r.BLEND),r.clearColor(0,0,0,1),r.viewport(0,0,e.width,e.height),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(i),r.bindVertexArray(a),r.uniform4f(s,m,y,1/x,1/g);let w=t.length;return(v||!p)&&(w=Jc(n,u,m,y,v?x:1/0,v?g:1/0),w&&r.bufferSubData(r.ELEMENT_ARRAY_BUFFER,0,u,0,w*6),p=w===t.length),w&&r.drawElements(r.TRIANGLES,w*6,l===Uint16Array?r.UNSIGNED_SHORT:r.UNSIGNED_INT,0),w},destroy(){r.deleteBuffer(h),r.deleteBuffer(c),r.deleteVertexArray(a),r.deleteProgram(i)}}}var pn=`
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
}`;function Zo(e=1152){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive triangle capacity");let t=new Float32Array(33*e),r=0;function n(s,a,c){if(!a||a.length<9)throw RangeError("Missing vertex data");let f=t;for(let u=0;u<9;u++)f[s+u]=a[u];f[s+9]=a[9]??0,f[s+10]=c;let l=f[s]+f[s+1]+f[s+2]+f[s+3]+f[s+4]+f[s+5]+f[s+6]+f[s+7]+f[s+8]+f[s+9];if(!Number.isFinite(l))throw RangeError("Invalid vertex")}function i(s,a,c,f){if(r+33>t.length){let l=new Float32Array(t.length*2);l.set(t),t=l}if(!Number.isSafeInteger(f)||f<0||f>65535)throw RangeError("Invalid surface ID");n(r,s,f),n(r+11,a,f),n(r+22,c,f),r+=33}function o({vertices:s,indices:a},c,f=[.5,.5,.5]){if(s.length%4||a.length%3||f.length!==3)throw RangeError("Invalid mesh layout");let l=r;try{for(let u=0;u<a.length;u+=3){let h=4*a[u],d=4*a[u+1],p=4*a[u+2],m=s[d]-s[h],y=s[d+1]-s[h+1],x=s[d+2]-s[h+2],g=s[p]-s[h],v=s[p+1]-s[h+1],w=s[p+2]-s[h+2],b=y*w-x*v,E=x*g-m*w,M=m*v-y*g,T=Math.hypot(b,E,M);if(T===0)continue;let R=I=>[s[I],s[I+1],s[I+2],b/T,E/T,M/T,...f];i(R(h),R(d),R(p),c)}}catch(u){throw r=l,u}}return{tri:i,mesh:o,finish:()=>t.subarray(0,r)}}function Jo(e,t=40){if(e.length%33||!Number.isFinite(t)||t<=0)throw RangeError("Invalid page boundaries");let r=new Map;for(let s=0;s<e.length;s+=33){let a=e[s+2],c=e[s+13],f=e[s+24],l=Math.min(a,c,f),u=Math.max(a,c,f),h=Math.floor(l/t);if(!Number.isFinite(l+u))throw RangeError("Invalid depth");r.has(h)||r.set(h,{lo:l,hi:u,indices:[]});let d=r.get(h);d.hi=Math.max(d.hi,u),d.lo=Math.min(d.lo,l),d.indices.push(s)}let n=new Float32Array(e.length),i=[],o=0;for(let{lo:s,hi:a,indices:c}of[...r.values()].sort((f,l)=>l.hi-f.hi)){i.push({lo:s,hi:a,first:o/11,count:c.length*3});for(let f of c)n.set(e.subarray(f,f+33),o),o+=33}return{data:n,pages:i}}function Qc(e){let t=new Float32Array(65536),r=318753;for(let s=0;s<t.length;s++)r=Math.imul(r,1664525)+1013904223>>>0,t[s]=r/4294967296;let n=(s,a,c)=>{let f=s*c,l=a*c,u=Math.floor(f),h=Math.floor(l),d=f-u,p=l-h,m=c-1,y=u&m,x=u+1&m,g=(h&m)<<8,v=(h+1&m)<<8,w=d*d*(3-2*d),b=p*p*(3-2*p);return(1-b)*(t[y+g]+w*(t[x+g]-t[y+g]))+b*(t[y+v]+w*(t[x+v]-t[y+v]))},i=new Uint8ClampedArray(e*e*4),o=new Float32Array(e*e);for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=c/e,l=s/e,u=n(f,l,8),h=n(f+.322,l+.139,16),d=n(f,l,128),p=f+.048*u+.012*h+.0019*d,m=l+.047*h+.009*u,y=n(p,m,8),x=n(p,m,32),g=n(p,m,64),v=n(f,l,256),w=Math.max(0,1-17*Math.abs(y+.21*x+.04*g-.61)),b=Math.max(0,1-10*Math.abs(x+.14*g-.55)),E=.57*y+.24*x+.12*g+.07*v,M=w*.42+b*.12;o[a]=E-M*.49+.065*d+.031*v,i[4*a+2]=255*(.58+1.04*(E-.5)-M+.2*(d-.5)),i[4*a+3]=255*(.45*u+.25*h+.16*d+.14*v)}for(let s=0,a=0;s<e;s++)for(let c=0;c<e;c++,a++){let f=e-1;i[a*4]=128+676*(o[s*e+(c+1&f)]-o[s*e+(c-1&f)]),i[a*4+1]=128+676*(o[(s+1&f)*e+c]-o[(s-1&f)*e+c])}return new Uint8Array(i.buffer)}function Qo(e){let t=e.getParameter(e.TEXTURE_BINDING_2D),r=e.createTexture();if(!r)throw Error("Cannot allocate biome texture");try{return e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,512,512,0,e.RGBA,e.UNSIGNED_BYTE,Qc(512)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.generateMipmap(e.TEXTURE_2D),r}catch(n){throw e.deleteTexture(r),n}finally{e.bindTexture(e.TEXTURE_2D,t)}}var es=`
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
`;var gi={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},mn=class{constructor(t="balanced"){this.select(t)}select(t){if(!Object.hasOwn(gi,t))throw RangeError("Unknown graphics mode");this.mode=t,this.pixels=gi[t].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(t,r=1/0){if(!Number.isFinite(t)||t<=0)return!1;let n=gi[this.mode];if(this.frames++,this.seconds+=t,this.peak=Math.max(this.peak,t),t*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<n.hz&&(this.target=Math.min(n.hz,Math.round(i))),this.target>60&&i<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,i),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let o=Math.min(n.max,Math.max(1,r)),s=Math.min(n.min,o);return this.pixels=Math.min(this.pixels,o),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(s,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(o,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function yn(e,t=0){return e[t]*(e[t+5]*e[t+10]-e[t+9]*e[t+6])-e[t+4]*(e[t+1]*e[t+10]-e[t+9]*e[t+2])+e[t+8]*(e[t+1]*e[t+6]-e[t+5]*e[t+2])}function xi(e){if(!(e instanceof Float32Array)||!e.length||e.length%16||!e.every(Number.isFinite))throw TypeError("Skin inverseBindMatrices requires finite float32 MAT4s");for(let t=0;t<e.length;t+=16)if(e[t+3]||e[t+7]||e[t+11]||e[t+15]!==1||!yn(e,t))throw TypeError("Skin inverse bind matrix must be affine and invertible")}function ef(e,t){let r=yn(e);for(let n=0;n<3;n++){let i=(n+1)%3*4,o=(n+2)%3*4;t[n]=(e[i+1]*e[o+2]-e[i+2]*e[o+1])/r,t[n+4]=(e[i+2]*e[o]-e[i]*e[o+2])/r,t[n+8]=(e[i]*e[o+1]-e[i+1]*e[o])/r,t[n+12]=-(t[n]*e[12]+t[n+4]*e[13]+t[n+8]*e[14])}}function yi(e,t,r,n,i){for(let o=0;o<16;o+=4){let s=t[r+o],a=t[r+o+1],c=t[r+o+2];for(let f=0;f<3;f++)n[i+o+f]=e[f]*s+e[f+4]*a+e[f+8]*c+(o===12?e[f+12]:0)}}function tf(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=(e[5]*e[10]-e[6]*e[9])*i+(e[9]*e[2]-e[10]*e[1])*o+(e[1]*e[6]-e[2]*e[5])*s,c=(e[6]*e[8]-e[4]*e[10])*i+(e[10]*e[0]-e[8]*e[2])*o+(e[2]*e[4]-e[0]*e[6])*s,f=(e[4]*e[9]-e[5]*e[8])*i+(e[8]*e[1]-e[9]*e[0])*o+(e[0]*e[5]-e[1]*e[4])*s,l=Math.hypot(a,c,f);if(l===0?(a=i,c=o,f=s,l=Math.hypot(i,o,s)||1):yn(e)<0&&(l=-l),!Number.isFinite(l))throw RangeError("Skin normal overflow");r[n]=a/l,r[n+1]=c/l,r[n+2]=f/l}function rf(e,t,r,n){let i=t[n],o=t[n+1],s=t[n+2],a=e[0]*i+e[4]*o+e[8]*s,c=e[1]*i+e[5]*o+e[9]*s,f=e[2]*i+e[6]*o+e[10]*s,l=Math.hypot(a,c,f);if(!Number.isFinite(l))throw RangeError("Skin tangent overflow");r[n]=l?a/l:i,r[n+1]=l?c/l:o,r[n+2]=l?f/l:s,r[n+3]=yn(e)<0?-t[n+3]:t[n+3]}function nf(e,t,r,n){let i=new Float64Array(6*n);for(let o=0;o<i.length;o+=6)i.fill(1/0,o,o+3),i.fill(-1/0,o+3,o+6);for(let o=0;o<r.length;o++){if(!r[o])continue;let s=(o>>>2)*3,a=t[o]*6;for(let c=0;c<3;c++)i[a+c]=Math.min(i[a+c],e[s+c]),i[a+3+c]=Math.max(i[a+3+c],e[s+c])}return i}function of({boxes:e,palette:t,gpuBounds:r,used:n}){for(let i=0;i<3;i++){let o=1/0,s=-1/0;for(let a=0;a<n.length;a++){if(!n[a])continue;let c=a*16+i,f=t[c+12],l=f,u=Math.abs(f);for(let d=0;d<3;d++){let p=t[c+d*4],m=a*6+d,y=p*e[m],x=p*e[m+3];f+=Math.min(y,x),l+=Math.max(y,x),u+=Math.max(Math.abs(y),Math.abs(x))}let h=Math.max(1,u)*2**-18;if(!Number.isFinite(Math.fround(u+h)))return!1;o=Math.min(o,f-h),s=Math.max(s,l+h)}r[i]=(o+s)*.5,r[3+i]=Math.max(r[i]-o,s-r[i])}return!0}var gn=class{gpuRevision=0;cpuRevision=0;gpuReady=!1;gpuBounds=new Float32Array(6);inverse=new Float64Array(16);temp=new Float64Array(16);constructor(t,{joints:r,jointIndices:n,weights:i,inverseBindMatrices:o},s){this.source=t,this.vertices=t.positions.length/3;let a=this.vertices*4;if(!(n instanceof Uint8Array||n instanceof Uint16Array)||n.length!==a)throw TypeError("Skin jointIndices requires four unsigned bytes or shorts per vertex");if(!(i instanceof Float32Array)||i.length!==a)throw TypeError("Skin weights requires four float32 components per vertex");this.joints=[];for(let f=0;f<r.length;f++)this.joints.push(s(r[f]));if(new Set(this.joints).size!==r.length)throw TypeError("Duplicate skin joint");let c=r.length*16;if(o!==void 0){if(o?.length!==c)throw TypeError("Expected one inverse bind matrix per joint");xi(o),this.binds=new Float32Array(o)}this.indices=n instanceof Uint8Array?new Uint8Array(n):new Uint16Array(n),this.weights=new Float64Array(a),this.used=new Uint8Array(r.length);for(let f=0;f<a;f+=4){let l=0;for(let u=f;u<f+4;u++){let h=this.indices[u],d=i[u];if(h>=r.length)throw RangeError("Skin joint index out of range");if(!(d>=0&&d<=1))throw TypeError("Skin weights must be in [0,1]");d&&(this.used[h]=1),l+=d}if(!l)throw TypeError("Skin weights must have a positive sum per vertex");for(let u=f;u<f+4;u++)this.weights[u]=i[u]/l}this.palette=new Float64Array(c),this.next=new Float64Array(c),this.gpuPalette=new Float32Array(c),r.length<=4096&&(this.boxes=nf(t.positions,this.indices,this.weights,r.length));for(let f=15;f<c;f+=16)this.next[f]=this.palette[f]=1;this.mesh={positions:new Float32Array(t.positions.length),indices:t.indices,revision:0},t.uvs&&(this.mesh.uvs=t.uvs),t.normals&&(this.mesh.normals=new Float32Array(t.normals.length)),t.tangents&&(this.mesh.tangents=new Float32Array(t.tangents.length))}update(t){let{inverse:r,temp:n,binds:i,next:o,palette:s,joints:a}=this;ef(t,r);let c=!this.gpuRevision;for(let f=0;f<a.length;f++){if(!this.used[f])continue;let l=f*16;if(i?(yi(r,a[f].matrix,0,n,0),yi(n,i,l,o,l)):yi(r,a[f].matrix,0,o,l),!c){for(let u=l;u<l+16;u++)if(o[u]!==s[u]){c=!0;break}}}c&&(this.palette=o,this.next=s,this.gpuRevision++,this.gpuPalette.set(o),this.gpuReady=!!this.boxes&&this.gpuPalette.every(Number.isFinite)&&of(this))}deform(){let{mesh:t,source:r,temp:n,palette:i,weights:o,indices:s}=this;this.positions??=new Float32Array(r.positions.length),r.normals&&(this.normals??=new Float32Array(r.normals.length)),r.tangents&&(this.tangents??=new Float32Array(r.tangents.length));let{positions:a,normals:c,tangents:f}=this,l=r.positions,u=!t.revision;for(let h=0,d=0;h<l.length;h+=3,d+=4){n.fill(0);for(let p=d;p<d+4;p++){let m=o[p];if(!m)continue;let y=s[p]*16;for(let x=0;x<16;x++)n[x]+=m*i[y+x]}if(c&&tf(n,r.normals,c,h),f&&(rf(n,r.tangents,f,d),!u))for(let p=d;p<d+4;p++)f[p]!==t.tangents[p]&&(u=!0);for(let p=0;p<3;p++){let m=Math.fround(n[p]*l[h]+n[p+4]*l[h+1]+n[p+8]*l[h+2]+n[p+12]);if(!Number.isFinite(m))throw RangeError("Skin position outside float32 range");a[h+p]=m,(m!==t.positions[h+p]||c&&c[h+p]!==t.normals[h+p])&&(u=!0)}}this.cpuRevision=this.gpuRevision,u&&(t.positions.set(a),c&&t.normals.set(c),f&&t.tangents.set(f),t.revision++)}};var Wt=Symbol("gpuPose"),vi=Object.freeze({color:Object.freeze([.8,.8,.8])}),sf=["parent","position","rotation","scale","visible","mesh","material"],Gt=1,Fr=2,Br=4;function Ge(e,t){if(!e)throw new TypeError(t)}function nr(e,t){Ge(e!==null&&typeof e=="object"&&!Array.isArray(e)&&!ArrayBuffer.isView(e),t+" must be an object")}function Tt(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function af(e){return e==="position"||e==="rotation"||e==="scale"}function bi(e,t){return(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t}function cf(e,t,r){Ge((Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)&&e.length===t,r+" must have "+t+" components");let n=Array.from(e);return Ge(n.every(Tt),r+" must contain finite float32 values"),n}function ff(e){nr(e,"mesh");let{positions:t,indices:r,normals:n,tangents:i,uvs:o}=e;Ge(t instanceof Float32Array&&t.length>=9&&t.length%3===0,"mesh.positions must contain float32 xyz vertices");let s=t.length/3;Ge((r instanceof Uint16Array||r instanceof Uint32Array)&&r.length>0&&r.length%3===0,"mesh.indices must contain unsigned triangle indices");for(let a of r)Ge(a<s,"mesh.indices out of range");for(let[a,c,f]of[["positions",t,3],["normals",n,3],["uvs",o,2],["tangents",i,4]])c!==void 0&&Ge(c instanceof Float32Array&&c.length===f*s&&c.every(Number.isFinite),"mesh."+a+" has invalid size, type or values");if(i)for(let a=0;a<i.length;a+=4)Ge(Math.abs(Math.hypot(i[a],i[a+1],i[a+2])-1)<=.001&&Math.abs(i[a+3])===1,"mesh.tangents requires unit XYZ and handedness +1 or -1")}function lf(e){nr(e,"material");for(let t of["metallic","roughness","occlusionStrength","opacity","alphaCutoff"]){let r=e[t];Ge(r===void 0||Number.isFinite(r)&&r>=0&&r<=1,t+" must be between 0 and 1")}for(let t of["color","emissive"]){if(e[t]===void 0)continue;let r=cf(e[t],3,t);Ge(r.every(n=>n>=0&&(t==="emissive"||n<=1)),t+" outside supported range")}e.alphaMode!==void 0&&Ge(["OPAQUE","MASK","BLEND"].includes(e.alphaMode),"Invalid alphaMode"),e.doubleSided!==void 0&&Ge(typeof e.doubleSided=="boolean","doubleSided must be boolean"),e.normalScale!==void 0&&Ge(Tt(e.normalScale),"normalScale must be finite float32");for(let t of["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"]){let r=e[t];if(r===void 0)continue;nr(r,t);let n=r.naturalWidth??r.videoWidth??r.width,i=r.naturalHeight??r.videoHeight??r.height;Ge(Number.isSafeInteger(n)&&Number.isSafeInteger(i)&&n>0&&i>0,t+" needs decoded image dimensions")}}function ts(e,t,r,n,i=!1){let o,s,a,c,f,l,u,h,d,p;if(t!==void 0&&(!bi(t,3)||!Tt(o=t[0])||!Tt(s=t[1])||!Tt(a=t[2])))throw TypeError("Invalid position");if(r!==void 0){if(!bi(r,4)||!Tt(c=r[0])||!Tt(f=r[1])||!Tt(l=r[2])||!Tt(u=r[3]))throw TypeError("Invalid rotation");let m=i?Math.hypot(c,f,l,u):Math.sqrt(c*c+f*f+l*l+u*u);if(Math.abs(m-1)>.001)throw TypeError("rotation requires a unit XYZW quaternion");c/=m,f/=m,l/=m,u/=m}if(n!==void 0&&(!bi(n,3)||!Tt(h=n[0])||!Tt(d=n[1])||!Tt(p=n[2])||!Math.fround(h)||!Math.fround(d)||!Math.fround(p)))throw TypeError("Invalid scale");t!==void 0&&(e[0]=o,e[1]=s,e[2]=a),r!==void 0&&(e[3]=c,e[4]=f,e[5]=l,e[6]=u),n!==void 0&&(e[7]=h,e[8]=d,e[9]=p)}function rs(e,t){let r=e.local,n=r[3],i=r[4],o=r[5],s=r[6],a=r[7],c=r[8],f=r[9],l=e.exposed||!e.matrix?new Float32Array(16):e.matrix,u=(1-2*(i*i+o*o))*a,h=2*(n*i+o*s)*a,d=2*(n*o-i*s)*a,p=2*(n*i-o*s)*c,m=(1-2*(n*n+o*o))*c,y=2*(i*o+n*s)*c,x=2*(n*o+i*s)*f,g=2*(i*o-n*s)*f,v=(1-2*(n*n+i*i))*f;if(t)for(let b=0;b<3;b++){let E=t[b],M=t[b+4],T=t[b+8];l[b]=E*u+M*h+T*d,l[b+4]=E*p+M*m+T*y,l[b+8]=E*x+M*g+T*v,l[b+12]=E*r[0]+M*r[1]+T*r[2]+t[b+12]}else l[0]=u,l[1]=h,l[2]=d,l[4]=p,l[5]=m,l[6]=y,l[8]=x,l[9]=g,l[10]=v,l[12]=r[0],l[13]=r[1],l[14]=r[2];l[15]=1;let w=l[0]*(l[5]*l[10]-l[6]*l[9])-l[4]*(l[1]*l[10]-l[2]*l[9])+l[8]*(l[1]*l[6]-l[2]*l[5]);if(!w||!Number.isFinite(w)||!Number.isFinite(l[12])||!Number.isFinite(l[13])||!Number.isFinite(l[14]))throw RangeError("Invalid float32 world transform for "+e.id);return l}var lt=class{#e=new Map;#t=new Set;#r=new Set;#n=new Set;#o=0;#s=0;#a=[];#m=!1;#u=new WeakSet;#f=new WeakSet;#c=[];#h=0;#d=0;#l=0;get size(){return this.#e.size}get revision(){return this.#h}get stats(){return{visited:this.#d,recomputed:this.#l,renderable:this.#c.length}}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown scene node: "+String(t));return r}#p(t,r){let n,i,o;nr(t,"node");let s={};for(let a of Object.keys(t)){Ge(sf.includes(a),"Unknown node field: "+a);let c=t[a];switch(a){case"parent":s.parent=c===null?null:this.#i(c);break;case"position":Ge(c!==void 0,"Invalid position"),n=c;break;case"rotation":Ge(c!==void 0,"Invalid rotation"),i=c;break;case"scale":Ge(c!==void 0,"Invalid scale"),o=c;break;case"visible":Ge(typeof c=="boolean","visible must be boolean"),s.visible=c;break;case"mesh":c!==null&&!this.#u.has(c)&&(ff(c),this.#u.add(c)),s.mesh=c;break;case"material":c!==null&&!this.#f.has(c)&&(lf(c),this.#f.add(c)),s.material=c===null?vi:c;break}}return(!r||n!==void 0||i!==void 0||o!==void 0)&&(s.local=r?r.slice():[0,0,0,0,0,0,1,1,1,1],ts(s.local,n,i,o,!0)),s}add(t){nr(t,"node");let{id:r,...n}=t;Ge(typeof r=="string"&&r.trim().length>0,"Node id must be a nonempty string"),Ge(!this.#e.has(r),"Duplicate node id: "+r);let i={parent:null,local:null,matrix:null,flags:Gt|Fr|Br,slot:-1,removed:!1,children:null,mesh:null,exposed:!1,dependents:null,shown:!1,index:-1,skin:null,id:r,visible:!0,material:vi};return Object.assign(i,this.#p(n)),this.#e.set(r,i),i.parent&&(i.parent.children??=new Set).add(i),this.#g(i),this.#h++,this}#g(t){t.flags&(Br|Fr)&&(this.#m=!0),t.slot===-1&&(t.slot=this.#a.length,this.#a.push(t))}bindTransform(t){let r=this.#i(t);return(n,i,o)=>{if(r.removed)throw RangeError("Removed scene node: "+t);this.#y(r,n,i,o)}}#y(t,r,n,i){ts(t.local,r,n,i),!t.children&&t.slot===-1?(t.flags=Gt,t.slot=this.#a.length,this.#a.push(t)):this.#v(t,Gt),this.#h++}set(t,r){let n=this.#i(t);nr(r,"node");let i=0;for(let a in r)if(Object.hasOwn(r,a)){if(!af(a)||r[a]===void 0){i=0;break}i|=a==="position"?1:a==="rotation"?2:4}if(i)return this.#y(n,i&1?r.position:void 0,i&2?r.rotation:void 0,i&4?r.scale:void 0),this;let o=this.#p(r,n.local),s=0;if("parent"in o&&o.parent!==n.parent){for(let a=o.parent;a;a=a.parent)Ge(a!==n,"Scene parent cycle");n.parent?.children.delete(n),o.parent&&(o.parent.children??=new Set).add(n),s|=Gt|Fr}return"mesh"in o&&n.mesh!==o.mesh&&this.#b(n),Object.assign(n,o),o.local&&(s|=Gt),"visible"in o&&(s|=Fr),("mesh"in o||"material"in o)&&(n.flags|=Br,this.#g(n)),this.#v(n,s),this.#h++,this}#v(t,r){if(!r||(t.flags&r)===r)return;if(!t.children?.size){t.flags|=r,this.#g(t);return}let n=[t];for(;n.length;){let i=n.pop();if((i.flags&r)!==r&&(i.flags|=r,this.#g(i),i.children))for(let o of i.children)n.push(o)}}#x(t){if(t.index===-1)return;let r=this.#c.pop();t.index<this.#c.length&&(this.#c[t.index]=r,this.#e.get(r.id).index=t.index),t.index=-1}attachSkin(t,r){let n=this.#i(t);Ge(n.mesh,"Skin requires a mesh"),nr(r,"skin"),Ge(Array.isArray(r.joints)&&r.joints.length>0,"Skin requires joints");let i=this.#o-(n.skin?.vertices??0)+n.mesh.positions.length/3,o=this.#s-(n.skin?.joints.length??0)+r.joints.length;if(i>1e6||o>65536)throw RangeError("Scene skin vertex or joint limit exceeded");let s=new gn(n.mesh,r,a=>this.#i(a));this.#b(n),n.mesh.revision!==void 0&&(s.boxes=null,this.#r.add(n)),n.skin=s,this.#o=i,this.#s=o;for(let a of s.joints)(a.dependents??=new Set).add(n);return n.flags|=Br,this.#g(n),this.#h++,this}#b(t){if(t.skin){this.#o-=t.skin.vertices,this.#s-=t.skin.joints.length;for(let r of t.skin.joints)r.dependents.delete(t);this.#r.delete(t),this.#t.delete(t),this.#n.delete(t),t.skin=null,t.flags|=Br,this.#g(t)}}detachSkin(t){let r=this.#i(t);return r.skin&&(this.#b(r),this.#h++),this}remove(t){let r=this.#i(t);r.parent?.children.delete(r);let n=[r];for(;n.length;){let i=n.pop();if(i.children)for(let o of i.children)n.push(o);if(this.#b(i),i.dependents)for(let o of i.dependents)this.#b(o);if(this.#x(i),this.#e.delete(i.id),i.removed=!0,i.slot!==-1){let o=this.#a.pop();o!==i&&(o.slot=i.slot,this.#a[o.slot]=o),i.slot=-1}i.children=null,i.parent=null,i.mesh=null,i.material=vi}return this.#h++,this}has(t){return this.#e.has(t)}get(t){let r=this.#i(t);return{id:r.id,parent:r.parent?.id??null,position:r.local.slice(0,3),rotation:r.local.slice(3,7),scale:r.local.slice(7,10),visible:r.visible,mesh:r.mesh,material:r.material}}worldMatrix(t){let r=this.#i(t);return r.flags&Gt&&this[Wt](),r.matrix.slice()}update(){let t=this[Wt]();for(let r of this.#n)r.shown&&r.skin.deform(),this.#n.delete(r);return t}[Wt](){if(this.#d=this.#l=0,this.#r.size)for(let n of this.#r)n.shown&&n.mesh.revision!==n.skin.sourceRevision&&this.#t.add(n);if(!this.#a.length&&!this.#t.size)return this.#c;let t=[],r=this.#a;try{let n=!this.#m&&r.length>this.#e.size/2?this.#e.values():r;for(let i of n){let o=i;if(o.flags===Gt&&!o.parent?.flags&&!o.mesh&&!o.dependents){o.matrix=rs(o,o.parent?.matrix),o.exposed=!1,o.flags=0,o.slot=-1,this.#d++,this.#l++;continue}if(o.flags){for(;o.parent?.flags;)t.push(o),o=o.parent;do{if(this.#d++,o.flags&Gt){if(o.matrix=rs(o,o.parent?.matrix),o.exposed=!1,o.dependents)for(let s of o.dependents)this.#t.add(s);this.#l++}if(o.flags&Fr&&(o.shown=o.visible&&(!o.parent||o.parent.shown)),o.shown&&o.mesh?(o.exposed=!0,o.skin&&(o.flags&(Gt|Fr)||o.skin.gpuRevision===0)&&this.#t.add(o),o.index===-1&&(o.index=this.#c.length),this.#c[o.index]={id:o.id,matrix:o.matrix,mesh:o.skin?.mesh??o.mesh,material:o.material},o.skin&&o.mesh.revision===void 0&&Object.defineProperty(this.#c[o.index],"skin",{value:o.skin})):this.#x(o),o.flags=0,!t.length)break;o=t.pop()}while(o)}i.slot=-1}r.length=0,this.#m=!1;for(let i of this.#t){if(i.shown){let o=i.skin;o.update(i.matrix),(o.cpuRevision!==o.gpuRevision||o.sourceRevision!==o.source.revision)&&(o.gpuReady?this.#n.add(i):(o.deform(),o.sourceRevision=o.source.revision,this.#n.delete(i)))}this.#t.delete(i)}}catch(n){for(let i=0;i<r.length;i++)r[i].slot=i;throw n}return this.#c}};function ns(e,t){if(!Tt(e)||e<2**-126)throw RangeError(t+" must be a positive finite float32 dimension")}function xn(e=1,t=1,r=1){let n=[e,t,r];n.forEach((c,f)=>ns(c,["width","height","depth"][f]));let i=[],o=[],s=[],a=[];for(let c=0;c<3;c++)for(let f of[-1,1]){let l=(c+1)%3,u=(c+2)%3,h=i.length/3;for(let[d,p]of[[0,0],[1,0],[1,1],[0,1]]){let m=[0,0,0],y=[0,0,0];m[c]=f,y[c]=n[c]*f/2,y[l]=n[l]*(d-.5)*f,y[u]=n[u]*(p-.5),i.push(...y),o.push(...m),s.push(d,p)}a.push(h,h+1,h+2,h,h+2,h+3)}return{positions:new Float32Array(i),normals:new Float32Array(o),uvs:new Float32Array(s),indices:new Uint16Array(a)}}function vn(e=1,t=32){if(ns(e,"radius"),!Number.isInteger(t)||t<3||t>1024)throw RangeError("segments must be an integer between 3 and 1024");let r=Math.ceil(t/2),n=t+1,i=(r+1)*n,o=new Float32Array(i*3),s=new Float32Array(i*3),a=new Float32Array(i*2),c=i<=65536?Uint16Array:Uint32Array,f=new c(t*(r-1)*6),l=new Float64Array(n),u=new Float64Array(n);for(let d=0;d<=t;d++){let p=d===t?0:d/t*2*Math.PI;l[d]=Math.cos(p),u[d]=Math.sin(p)}let h=0;for(let d=0;d<=r;d++){let p=d/r,m=d===r?0:Math.sin(Math.PI*p),y=Math.cos(Math.PI*p);for(let x=0;x<=t;x++){let g=d*n+x,v=g+n,w=m*l[x],b=m*u[x];s[g*3]=w,s[g*3+1]=y,s[g*3+2]=b,o[g*3]=w*e,o[g*3+1]=y*e,o[g*3+2]=b*e,a[g*2]=x/t,a[g*2+1]=p,!(x===t||d===r)&&(d!==0&&(f[h++]=g,f[h++]=g+1,f[h++]=v),d!==r-1&&(f[h++]=g+1,f[h++]=v+1,f[h++]=v))}}return{positions:o,normals:s,uvs:a,indices:f}}function os(e,t,r){if(t.id!==r){if(t.id!==void 0&&e.motion&&!e.remap){let n=new Map;for(let i=0;i<e.visible;i++){let o=e.order[i];n.set(o.id,o.prior)}e.remap=n}t.id=r}}var is=new Float32Array(16);function wi(e,t,r){let n=t.remap;t.remap=null;let i=t.motionFrame??0;if(t.motionFrame=i+1,t.settle=!1,!t.motion||!t.vao)return;let o=!1;t.motionData?.length!==t.data.length&&(t.motionData=new Float32Array(t.data.length),e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0,e.bufferData(e.ARRAY_BUFFER,t.motionData.byteLength,e.DYNAMIC_DRAW),t.motionRefs.length=0);let s=Math.max(8,Math.ceil(t.visible/64)),a=-1,c=-1;function f(){o||(e.bindBuffer(e.ARRAY_BUFFER,t.motion),o=!0);let l=c-a+1;e.bufferSubData(e.ARRAY_BUFFER,64*a,t.motionData,16*a,16*l),r.uploadedBytes+=64*l}for(let l=0;l<t.visible;l++){let u=t.order[l],h=n?n.get(u.id)??is:u.seen===i?u.prior:is;u.seen=t.motionFrame,u.prior=u.matrix,h!==u.matrix&&(t.settle=!0),t.motionRefs[l]!==h&&(t.motionRefs[l]=h,t.motionData.set(h,16*l),a>=0&&l-c>s&&(f(),a=-1),a<0&&(a=l),c=l)}a>=0&&f(),t.motionRefs.length=t.visible}function bn(){let e=new Float32Array(16),t=new Float64Array(3),r=!1,n,i,o;return{reset(){let s=r;return r=!1,s},matches(s,a,c,f,l){return n===s&&i===a&&e.every((u,h)=>u===c[h])&&t.every((u,h)=>u===f[h])&&o?.length===l?.length&&(!o||o.every((u,h)=>u===l[h]))},commit(s,a,c,f,l){n=s,i=a,e.set(c),t.set(f),o?.length!==l?.length?o=l?.slice():l&&o.set(l),r=!0}}}function ir(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid reflection "+n);return e}function wn(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected reflection options");let{cache:t=!1,height:r=0,scale:n=.5,strength:i=.65,roughness:o=.18,distortion:s=.018,tolerance:a=.06,clipBias:c,maxBytes:f=64*1024*1024}=e;if(!Number.isSafeInteger(f)||f<=0)throw RangeError("Invalid reflection maxBytes");if(typeof t!="boolean")throw RangeError("Invalid reflection cache");return Object.freeze({cache:t,height:ir(r,-1e6,1e6,"height"),scale:ir(n,.125,1,"scale"),strength:ir(i,0,1,"strength"),roughness:ir(o,0,1,"roughness"),distortion:ir(s,0,.5,"distortion"),tolerance:ir(a,1e-4,10,"tolerance"),clipBias:c===void 0?Math.min(.01,a*.4):ir(c,0,10,"clipBias"),maxBytes:f})}function En(e,t,r){if(![t,r].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Invalid reflection dimensions");t=Math.ceil(t*e.scale),r=Math.ceil(r*e.scale);let n=t*r*12;if(!Number.isSafeInteger(n)||n>e.maxBytes)throw RangeError("Reflection target exceeds maxBytes");return{width:t,height:r,bytes:n}}function Tn(e,t,r){let n=new Float32Array(e);for(let i=0;i<4;i++)n[12+i]+=2*r*e[4+i],n[4+i]=-e[4+i];return{m:n,eye:new Float32Array([t[0],2*r-t[1],t[2]])}}var ss=`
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
`,as=`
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
`;var uf=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(2.*uv-1.,0.,1.);
}`,Mn=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform highp sampler2D source;
`,Ht=[[1,-3],[-1,3],[5,1],[-5,-1],[-3,-5],[3,5],[7,-7],[-7,7]],hf=Mn+`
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
}`,df=Mn+`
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
}`,pf=Mn+`
void main(){
  vec2 d=1./vec2(textureSize(source,0));
  vec3 c=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float w=float((2-abs(i))*(2-abs(j)));
    c+=texture(source,uv+vec2(i,j)*d).rgb*w;
  }
  pixel=vec4(c/16.,0.);
}`;function mf({occlusion:e,sharpen:t,contrast:r,saturation:n,vignette:i}){return Mn+`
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
}`}function Rn(e){if(e===!1||e===void 0)return null;if(e===!0&&(e={}),!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid HDR settings");let{taa:t=!1,exposure:r=1,occlusion:n=0,sharpen:i=0,contrast:o=1,saturation:s=1,vignette:a=0,bloom:c=0,threshold:f=1,levels:l=5,maxBytes:u=192*1024**2}=e;if(typeof t!="boolean"||![r,c,f].every(Number.isFinite)||r<=0||r>128||c<0||c>4||f<0||f>8192||!Number.isInteger(l)||l<1||l>6||!Number.isSafeInteger(u)||u<=0)throw RangeError("Invalid HDR taa, exposure, bloom, threshold, levels or maxBytes");for(let[h,d,p,m]of[["occlusion",n,0,2],["sharpen",i,0,1],["contrast",o,.5,2],["saturation",s,0,2],["vignette",a,0,1]])if(!Number.isFinite(d)||d<p||d>m)throw RangeError(`Invalid HDR ${h}, expected [${p}, ${m}]`);if(n&&!t)throw RangeError("HDR occlusion requires taa: true");return{exposure:r,bloom:c,threshold:f,levels:l,maxBytes:u,taa:t,occlusion:n,sharpen:i,contrast:o,saturation:s,vignette:a}}function cs(e,t,r,n,i){if(!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))throw Error("HDR requires renderable RGBA16F textures");let{exposure:o,bloom:s,threshold:a,levels:c,maxBytes:f,taa:l}=t,u=S=>i(e,r,S,uf),h=l&&u(hf),d=s&&u(df),p=s&&u(pf),m=u(mf(t)),y=r.make("VertexArray"),x=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE)),g=n(e),v=[],w=0,b,E=[],M,T,R,I,_=0,F=0;function A(){T=null,_=F=0}function U(S,z,D){if(w+=S*z*(D?12:8),w>f||Math.max(S,z)>x)throw RangeError("HDR target exceeds size or maxBytes");let B=g.make("Texture"),O=g.make("Framebuffer");e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,B),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,S,z);for(let X of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,X,e.LINEAR);for(let X of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,X,e.CLAMP_TO_EDGE);if(e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,O),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,B,0),D){let X=g.make("Renderbuffer");e.bindRenderbuffer(e.RENDERBUFFER,X),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,S,z),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,X),e.bindRenderbuffer(e.RENDERBUFFER,null)}if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete HDR framebuffer");return{texture:B,fbo:O,width:S,height:z}}function N(S,z,D,B){if(b?.width!==S||b.height!==z){if(g.free(),v.length=w=0,b=U(S,z,!0),A(),l&&(E[0]=U(S,z,!1),E[1]=U(S,z,!1),M=U(S,z,!1),e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,M.texture,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete temporal framebuffer");if(s)for(let ee=0;ee<c&&(S=Math.ceil(S/2),z=Math.ceil(z/2),v.push(U(S,z,!1)),!(S===1&&z===1));ee++);}if(e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),!l)return D;(B||T&&T[3]*D[3]+T[7]*D[7]+T[11]*D[11]<.8)&&A(),R=D;let O=Ht[_%Ht.length];I=[O[0]/(16*b.width),O[1]/(16*b.height)];let X=D.slice();for(let ee=0;ee<16;ee+=4)X[ee]+=2*I[0]*D[ee+3],X[ee+1]+=2*I[1]*D[ee+3];return X}let L=new Float32Array(4);function k(S){l&&(e.clearBufferfv(e.COLOR,1,L),e.uniformMatrix4fv(S.priorCamera,!1,T??R),e.uniform2f(S.pixelSize,1/b.width,1/b.height),e.uniform2fv(S.jitterOffset,I))}function P(S){e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.bindVertexArray(y);let z=b;function D(B,O,X){e.useProgram(B.id),e.bindFramebuffer(e.FRAMEBUFFER,X?.fbo??null),e.viewport(0,0,X?.width??b.width,X?.height??b.height),e.activeTexture(e.TEXTURE0+8),e.bindTexture(e.TEXTURE_2D,O.texture),e.uniform1i(B.u.source,8),B===d&&e.uniform1f(B.u.threshold,O===z?a:0),B===h&&(e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,E[F].texture),e.uniform1i(B.u.history,9),e.activeTexture(e.TEXTURE0+10),e.bindTexture(e.TEXTURE_2D,M.texture),e.uniform1i(B.u.motionMap,10),e.uniform1f(B.u.historyWeight,Math.min(.875,_/(_+1)))),B===m&&(e.uniform1f(B.u.exposure,o),e.uniform1f(B.u.strength,v.length?s/v.length:0),e.activeTexture(e.TEXTURE0+9),e.bindTexture(e.TEXTURE_2D,(v[0]??z).texture),e.uniform1i(B.u.glow,9)),e.drawArrays(e.TRIANGLES,0,3),S.postDrawCalls++,S.drawCalls++,S.triangles++}l&&(z=E[1-F],D(h,b,z),F=1-F,T=R,S.temporalSamples=Math.min(++_,Ht.length));for(let B=0;B<v.length;B++)D(d,v[B-1]??z,v[B]);if(v.length>1){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ONE);for(let B=v.length-1;B>0;B--)D(p,v[B],v[B-1]);e.disable(e.BLEND)}D(m,z),S.hdrBytes=w}return{begin:N,prepare:k,end:P,reset:A,dispose:()=>g.free()}}var gf=[0,0,0],yf=[0,0,-1],xf=[1,1,1],fs=`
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
      if(source.w>0.){
        if(d>=source.w) continue;
        float q=d/source.w;
        attenuation=1.-q*q*q*q;
      }
      L=delta/d;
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
}`;function jt(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function Ei(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!jt(e[0])||!jt(e[1])||!jt(e[2]))throw RangeError("Invalid light "+t)}function An(e){return Math.fround(4*Math.sin(e*.5)**2)}function vf(e,t,r,n){if(!r||typeof r!="object")throw TypeError("Invalid light");let{type:i,node:o,position:s=gf,direction:a=yf,color:c=xf,intensity:f=1,range:l,innerConeAngle:u=0,outerConeAngle:h=Math.PI/4}=r;if(i!=="point"&&i!=="spot"&&i!=="directional")throw RangeError("Invalid light type");if(o!==void 0&&(typeof o!="string"||!o.length))throw TypeError("Invalid light node");if(Ei(s,"position"),Ei(a,"direction"),Ei(c,"color"),!jt(f)||f<0)throw RangeError("Invalid light intensity");if(l!==void 0&&(i==="directional"||!jt(l)||Math.fround(l)<=0))throw RangeError("Invalid light range");if(i!=="spot"&&(r.innerConeAngle!==void 0||r.outerConeAngle!==void 0))throw RangeError("Cone angles require a spot light");if(i==="spot"&&(!jt(u)||!jt(h)||u<0||h>Math.PI/2||u>=h||An(u)>=An(h)))throw RangeError("Invalid spot light cone angles");let d=o!==void 0&&n?n.worldMatrix(o):null;for(let m=0;m<3;m++){let y=d?d[m]*s[0]+d[m+4]*s[1]+d[m+8]*s[2]+d[m+12]:s[m],x=d?d[m]*a[0]+d[m+4]*a[1]+d[m+8]*a[2]:a[m];if(!jt(y))throw RangeError("Invalid world light position");if(c[m]<0||!jt(c[m]*f))throw RangeError("Invalid light color");e[t+m]=y,e[t+4+m]=x,e[t+8+m]=c[m]*f}let p=Math.hypot(e[t+4],e[t+5],e[t+6]);if(!Number.isFinite(p)||!p)throw RangeError("Invalid light direction");for(let m=4;m<7;m++)e[t+m]/=p;e[t+3]=i==="directional"?-1:l??0,e[t+7]=i==="spot"?An(u):0,e[t+11]=i==="spot"?An(h):0}function Dr(e=[]){if(!Array.isArray(e))throw TypeError("Expected lights array");let t=new Float32Array(192),r;function n(i){if(e.length>16)throw RangeError("Expected at most 16 lights");for(let o=0;o<e.length;o++)vf(t,o*12,e[o],i);return r?.length!==e.length*12&&(r=t.subarray(0,e.length*12)),r}return n(),n}function Fn(e=[]){let t=Dr(e),r,n,i,o;return(s,a,c)=>{let f=t(c);r!==a&&(n=s.getUniformLocation(a,"agLightCount"),i=s.getUniformLocation(a,"agLightData[0]"),r=a);let l=0;for(let u=0;u<f.length;u+=12)!f[u+8]&&!f[u+9]&&!f[u+10]||(l!==u&&f.copyWithin(l,u,u+12),l+=12);return s.uniform1i(n,l/12),l&&s.uniform4fv(i,f,0,l),l===f.length?f:(o?.length!==l&&(o=f.subarray(0,l)),o)}}var Vt=Math.PI,Ti=2*Vt;function ds(e,t){if(!Number.isInteger(e)||e<8||e>256||e&e-1)throw RangeError("Environment size must be a power of two from 8 to 256");if(!Number.isInteger(t)||t<2||t>16)throw RangeError("Expected 2 to 16 environment levels");return 6*e*e*(t+1)}function ps(e,t,r){if(!Number.isSafeInteger(e)||e<1||!Number.isSafeInteger(t)||t<1||!(r instanceof Float32Array)||r.length!==e*t*3)throw RangeError("Expected environment dimensions and packed Float32 RGB");for(let n=0;n<r.length;n++)if(!(r[n]>=0&&r[n]<=65504))throw RangeError("Environment channels must be in [0,65504]")}function ls(e,t,r){let n=r?i=>-Math.cos(Vt*i/e):i=>i;return Array.from({length:t},(i,o)=>{let s=o*e/t,a=(o+1)*e/t;if(e<t){let f=(s+a-1)/2,l=Math.floor(f),u=h=>r?Math.max(0,Math.min(e-1,h)):(h+e)%e;return[[u(l),1-(f-l)],[u(l+1),f-l]]}let c=[];for(let f=Math.floor(s);f<a;f++)c.push([f,(n(Math.min(f+1,a))-n(Math.max(f,s)))/(n(a)-n(s))]);return c})}function us(e,t,r,n){let i=ls(e,n*2,!1),o=ls(t,n,!0),s=new Float32Array(6*n*n);for(let a=0;a<n;a++)for(let c=0;c<2*n;c++){let f=0,l=0,u=0;for(let[h,d]of o[a])for(let[p,m]of i[c]){let y=3*(h*e+p),x=m*d;f+=x*r[y],l+=x*r[y+1],u+=x*r[y+2]}s.set([f,l,u],3*(a*n*2+c))}return s}function hs(e,t,r,n,i,o){let s=n*r-.5,a=Math.max(0,Math.min(r/2-1,i*r/2-.5)),c=Math.floor(s),f=Math.floor(a),l=s-c,u=a-f,h=3*(f*r+(c+r)%r),d=3*(f*r+(c+1)%r),p=f+1<r/2?3*r:0;for(let m=0;m<3;m++){let y=t[h+m]*(1-l)+t[d+m]*l,x=t[h+m+p]*(1-l)+t[d+m+p]*l;e[m]+=o*(y*(1-u)+x*u)}}function ms(e){return Array.from({length:e},(t,r)=>{let n=0;for(let i=r,o=.5;i;i>>=1,o*=.5)n+=(i&1)*o;return[(r+.5)/e,Math.cos(n*Ti),Math.sin(n*Ti)]})}function bf(e,t,r){let n=[],i=t**4,o=0;for(let[s,a,c]of e){let f=i===1?Math.sqrt(1-s):2*(1-s)/(1+(i-1)*s)-1;if(f<=0)continue;let l=Math.sqrt(1-f*f),u=i===1?f/Vt:i/(4*Vt*(1+(i-1)*(f+1)/2)**2),h=i===1?1:f,d=r*r/(Vt*Vt*e.length*u);n.push([a*l,c*l,f,h,d]),o+=h}for(let s of n)s[3]/=o;return n}function wf(e,t,r,n){let i=[0,0,0];for(let o=0;o<t;o++){let s=Vt*(o+.5)/t,a=Math.cos(s),c=Math.sin(s);for(let f=0;f<2*t;f++){let l=Vt*((f+.5)/t-1),u=Math.cos(l),h=Math.sin(l);i.fill(0);for(let[d,p,m,y,x]of n){let g=c*m-a*p,v=a*m+c*p,w=.5+Math.atan2(g*h+d*u,g*u-d*h)/Ti,b=Math.acos(Math.min(1,Math.max(-1,v)))/Vt,E=Math.min(r.length-1,Math.max(0,.5*Math.log2(x/Math.max(1/t,Math.sqrt(Math.max(0,1-v*v)))))),M=Math.floor(E),T=E-M;hs(i,r[M],2*t>>M,w,b,y*(1-T)),T&&hs(i,r[M+1],t>>M,w,b,y*T)}e.set(i,3*(2*t*o+f))}}}function Ef(e,t){let r=ms(256);for(let n=0;n<t;n++){let i=Math.max(.065,n/(t-1))**2;for(let o=0;o<2*t;o++){let s=Math.max(1e-4,o/(2*t-1)),a=Math.sqrt(1-s*s),c=Math.sqrt(i*i*a*a+s*s),f=i*a/c,l=s/c,u=0,h=0;for(let[d,p,m]of r){let y=1-d*(1+l),x=Math.sqrt(1-y*y),g=i*(f+p*x),v=i*m*x,w=l+y,b=1/Math.sqrt(g*g+v*v+w*w),E=Math.min(1,(a*g+s*w)*b),M=2*E*w*b-s;if(M<=0)continue;let T=M*(s+c)/(M*c+s*Math.sqrt(M*M*(1-i*i)+i*i)),R=(1-E)**5;u+=T*(1-R),h+=T*R}e.set([u/r.length,h/r.length,0],3*(n*t*2+o))}}}function gs({width:e,height:t,data:r},{size:n=32,levels:i=6,samples:o=128}={}){let s=ds(n,i);if(!Number.isInteger(o)||o<16||o>2048)throw RangeError("Expected 16 to 2048 environment samples");ps(e,t,r);let a=new Float32Array(s),c=n*n*6,f=[us(e,t,r,n)];for(let u=n;u>1;u/=2)f.push(us(2*u,u,f.at(-1),u/2));a.set(f[0]);let l=ms(o);for(let u=1;u<i;u++)wf(a.subarray(u*c),n,f,bf(l,u/(i-1),n));return Ef(a.subarray(i*c),n),{size:n,levels:i,data:a}}var ys=`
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
}`;function xs(e,t,{size:r,levels:n,data:i},o,s){ds(r,n),ps(2*r,r*(n+1),i);let a=e.TEXTURE_2D_ARRAY,c=e.getParameter(e.ACTIVE_TEXTURE);e.activeTexture(e.TEXTURE0+o);try{e.bindTexture(a,s.make("Texture")),e.texParameteri(a,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(a,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(a,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(a,0,e.RGB16F,2*r,r,n+1,0,e.RGB,e.FLOAT,i),e.uniform1i(e.getUniformLocation(t,"agProbe"),o)}finally{e.activeTexture(c)}return i.length*2}function Mt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError("Invalid "+n);return e}function Cr(e,t,r,n){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError("Expected three values for "+n);return[0,1,2].map(i=>Mt(e[i],t,r,n))}function In(e){if(e===void 0||e===!1)return null;if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Invalid atmosphere");let{density:t=.035,color:r=[.13,.19,.28],sunColor:n=[1,.76,.44],strength:i=.5,anisotropy:o=.42,heightFalloff:s=.08,baseHeight:a=0,steps:c=8,maxDistance:f=100}=e;if(!Number.isInteger(c))throw RangeError("Invalid steps");return new Float32Array([...Cr(r,0,32,"color"),Mt(t,0,100,"density"),...Cr(n,0,32,"sunColor").map(l=>l*Mt(i,0,128,"strength")),Mt(f,.001,1e6,"maxDistance"),Mt(o,0,.95,"anisotropy"),Mt(s,0,100,"heightFalloff"),Mt(a,-1e6,1e6,"baseHeight"),Mt(c,1,32,"steps")])}var vs=`
uniform highp sampler3D agField;
uniform vec4 agGrid[2];
vec3 agBounce(vec3 p,vec3 n){
  vec3 uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/vec3(textureSize(agField,0));
  vec3 edge=min(uv,1.-uv)*vec3(textureSize(agField,0));
  float fade=clamp(min(edge.x,min(edge.y,edge.z)),0.,1.);
  vec3 c=textureLod(agField,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,bs=`
fn agBounce(p:vec3f,n:vec3f)->vec3f {
  let dims=vec3f(textureDimensions(agField,0));
  let uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/dims;
  let edge=min(uv,1.-uv)*dims;
  let fade=saturate(min(edge.x,min(edge.y,edge.z)));
  let c=textureSampleLevel(agField,agSampler,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`,ws=`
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
}`,Es=(e,t)=>`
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
}`,Ts=new WeakSet;function Ir(e){if(e===void 0)return null;if(!Ts.has(e)||!e.data.byteLength||e.uniforms.length!==8)throw TypeError("Invalid irradiance volume");return e}function Tf(e,t,r){let{dims:n,lo:i,scale:o,solid:s,surface:a,emission:c}=e,{mesh:{positions:f,indices:l},matrix:u,material:h}=t,d=h.color??[.8,.8,.8],p=h.emissive??[0,0,0],m=1-(h.metallic??0),y=e.vertices;for(let v=0;v<f.length;v+=3)for(let w=0;w<3;w++)y[v+w]=(u[w]*f[v]+u[w+4]*f[v+1]+u[w+8]*f[v+2]+u[w+12]-i[w])*o[w];let x=[1,n[0],n[0]*n[1]],g=[0,0,0];for(let v=0;v<l.length;v+=3){let w=3*l[v],b=3*l[v+1],E=3*l[v+2],M=y[b]-y[w],T=y[b+1]-y[w+1],R=y[b+2]-y[w+2],I=y[E]-y[w],_=y[E+1]-y[w+1],F=y[E+2]-y[w+2];g[0]=T*F-R*_,g[1]=R*I-M*F,g[2]=M*_-T*I;let A=Math.abs(g[0])>Math.abs(g[1])?0:1;if(Math.abs(g[2])>Math.abs(g[A])&&(A=2),!g[A])continue;let U=(A+1)%3,N=(A+2)%3,L=y[w+U],k=y[w+N],P=y[b+U],S=y[b+N],z=y[E+U],D=y[E+N],B=Math.max(0,Math.floor(Math.min(L,P,z))),O=Math.min(n[U]-1,Math.floor(Math.max(L,P,z))),X=Math.max(0,Math.floor(Math.min(k,S,D))),ee=Math.min(n[N]-1,Math.floor(Math.max(k,S,D)));if(O<B||ee<X)continue;if(r.samples+=(O-B+1)*(ee-X+1),r.samples>24e6)throw RangeError("Irradiance raster budget exceeded");let pe=-g[U]/g[A],ue=-g[N]/g[A],Q=Math.sign(g[A]),fe=.5*(Math.abs(P-L)+Math.abs(S-k)),ne=.5*(Math.abs(z-P)+Math.abs(D-S)),we=.5*(Math.abs(L-z)+Math.abs(k-D));for(let oe=X;oe<=ee;oe++)for(let Ee=B;Ee<=O;Ee++){let Ae=Ee+.5,H=oe+.5;if(Q*((P-L)*(H-k)-(S-k)*(Ae-L))<-fe||Q*((z-P)*(H-S)-(D-S)*(Ae-P))<-ne||Q*((L-z)*(H-D)-(k-D)*(Ae-z))<-we)continue;let ie=Math.floor(y[w+A]+pe*(Ae-L)+ue*(H-k));if(ie<0||ie>=n[A])continue;let se=Ee*x[U]+oe*x[N]+ie*x[A];s[se]||(s[se]=1,r.occupied++);for(let Y=0;Y<3;Y++)a[se*3+Y]=d[Y]*m,c[se*3+Y]=Math.max(c[se*3+Y],Math.min(64,p[Y]))}}}function Mf(e,t,r,n,i,o,s){let{dims:a,solid:c,scale:f}=e;i*=f[0],o*=f[1],s*=f[2];let l=Math.max(Math.abs(i),Math.abs(o),Math.abs(s));if(l<.5)return!1;let u=Math.ceil(1.5*l);for(let h=1;h<u;h++){let d=h/u,p=Math.floor(t+.5+d*i),m=Math.floor(r+.5+d*o),y=Math.floor(n+.5+d*s);if(p<0||p>=a[0]||m<0||m>=a[1]||y<0||y>=a[2])break;if(c[(y*a[1]+m)*a[0]+p])return!0}return!1}function Rf(e,t,r,n){let{dims:[i,o,s],lo:a,scale:c,solid:f,surface:l,emission:u,seed:h,buffer:d,other:p}=e;h.fill(0);let m=[-1,1,-i,i,-i*o,i*o],y=[0,0,0],x=0;for(let M=0,T=0;M<s;M++)for(let R=0;R<o;R++)for(let I=0;I<i;I++,T++){if(f[T])continue;y[0]=I,y[1]=R,y[2]=M;let _=T*3;for(let F=0;F<6;F++){let A=F>>1,U=F&1?1:-1;if(y[A]+U<0||y[A]+U>=e.dims[A])continue;let N=T+m[F];if(!f[N])continue;x++;let L=N*3;for(let k=0;k<3;k++)h[_+k]+=.32*u[L+k];for(let k=0;k<t.length;k+=12){let P=t[k+3],S=P<0,z=S?-t[k+4]:t[k]-a[0]-(I+.5)/c[0],D=S?-t[k+5]:t[k+1]-a[1]-(R+.5)/c[1],B=S?-t[k+6]:t[k+2]-a[2]-(M+.5)/c[2],O=z*z+D*D+B*B;if(P>0&&O>=P*P)continue;let X=.5/c[A],ee=Math.sqrt(O),pe=Math.min(1,((S?0:X)-U*(A===0?z:A===1?D:B))/Math.max(1e-4,ee));if(pe<=0)continue;let ue=pe*.18;if(!S&&(ue/=Math.max(X*X,O,.01),P>0&&(ue*=(1-(O/(P*P))**2)**2),t[k+11]>0)){let fe=2-2*(z*t[k+4]+D*t[k+5]+B*t[k+6])/-Math.max(1e-5,ee),ne=Math.min(1,Math.max(0,(t[k+11]-fe)/(t[k+11]-t[k+7])));ue*=ne*ne*(3-2*ne)}if(ue<=0)continue;let Q=S?e.diagonal:1;if(!Mf(e,I,R,M,z*Q,D*Q,B*Q))for(let fe=0;fe<3;fe++)h[_+fe]+=Math.min(32,l[L+fe]*t[k+8+fe]*ue)}for(let k=0;k<3;k++)h[_+k]=Math.min(32,h[_+k])}}let g=d,v=p;g.set(h);let w=i*3,b=w*o,E=n/6;for(let M=0;M<r;M++){for(let R=0,I=0;R<s;R++)for(let _=0;_<o;_++)for(let F=0;F<i;F++,I++){let A=I*3;if(f[I]){v[A]=v[A+1]=v[A+2]=0;continue}for(let U=A;U<A+3;U++)v[U]=h[U]+E*((F?g[U-3]:0)+(F+1<i?g[U+3]:0)+(_?g[U-w]:0)+(_+1<o?g[U+w]:0)+(R?g[U-b]:0)+(R+1<s?g[U+b]:0))}let T=g;g=v,v=T}return{values:g,faces:x}}function Af(e,t,r){let n=e[0]*e[1]*e[2],i=()=>new Float32Array(3*n);return{dims:e,lo:t,scale:e.map((o,s)=>o/r[s]),diagonal:Math.hypot(...r),solid:new Uint8Array(n),surface:i(),emission:i(),seed:i(),buffer:i(),other:i(),vertices:new Float32Array(0)}}function Ms({size:e=[24,16,24],min:t=[-8,-2,-8],max:r=[8,8,8],intensity:n=1,normalBias:i=.9}={}){let o=Object.freeze(Cr(e,2,128,"volume size")),s=o[0]*o[1]*o[2];if(!o.every(Number.isInteger)||s>262144)throw RangeError("Invalid irradiance cell count");let a=Cr(t,-1e6,1e6,"volume minimum"),f=Cr(r,-1e6,1e6,"volume maximum").map((x,g)=>Mt(x-a[g],.001,2e6,"volume extent")),l=new Float32Array([...a,4*Mt(n,0,64,"intensity"),...f.map(x=>1/x),Mt(i,0,3,"normalBias")]),u=new Uint8Array(s*4),h,d=0,p,m=!1,y=Object.freeze({size:o,data:u,uniforms:l,get revision(){return d},setIntensity(x){if(m)throw Error("Volume update in progress");let g=Math.fround(4*Mt(x,0,64,"intensity"));g!==l[3]&&(l[3]=g,d++)},update(x,{lights:g=[],iterations:v=5,retention:w=.84,occluders:b,reuseGeometry:E=!1}={}){if(m)throw Error("Volume update in progress");if(!Number.isInteger(v)||v<0||v>24)throw RangeError("Invalid propagation iterations");if(Mt(w,0,.98,"retention"),!x||typeof x.update!="function")throw TypeError("Expected a Scene");if(b!==void 0&&typeof b!="function")throw TypeError("Invalid occluders");if(typeof E!="boolean"||E&&(p?.scene!==x||b!==void 0))throw RangeError("No compatible geometry snapshot");m=!0;try{let M=x.update(),T=Dr(g)(x);if(h??=Af(o,a,f),!E){p=null,h.solid.fill(0),h.emission.fill(0);let A={occupied:0,samples:0,triangles:0,vertices:0};for(let U of M){if(U.material.alphaMode==="BLEND"||b&&!b(U))continue;if(A.triangles+=U.mesh.indices.length/3,A.vertices+=U.mesh.positions.length/3,A.triangles>1e6||A.vertices>1e6)throw RangeError("Irradiance geometry budget exceeded");let N=U.mesh.positions.length;N>h.vertices.length&&(h.vertices=new Float32Array(Math.max(N,Math.min(3e6,h.vertices.length*2)))),Tf(h,U,A)}p={scene:x,...A}}let{values:R,faces:I}=Rf(h,T,v,w),_=!1,F=0;for(let A=0;A<s;A++){let U=A*4;for(let L=0;L<3;L++){let k=Math.round(255*Math.sqrt(Math.min(1,.25*R[A*3+L])));k!==u[U+L]&&(u[U+L]=k,_=!0)}let N=h.solid[A]?255:0;u[U+3]!==N&&(u[U+3]=N,_=!0),(u[U]||u[U+1]||u[U+2])&&F++}return _&&d++,{cells:s,occupied:p.occupied,triangles:p.triangles,faces:I,lit:F,iterations:v,reused:E,revision:d,bytes:u.byteLength}}finally{m=!1}}});return Ts.add(y),y}var Ai=`#version 300 es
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
}`,or=[["baseColorTexture","baseMap",!0],["metallicRoughnessTexture","mrMap",!1],["normalTexture","normalMap",!1],["occlusionTexture","aoMap",!1],["emissiveTexture","emissiveMap",!0]],As=`
vec3 displayColor(vec3 c){
  // ACES fit, then the piecewise sRGB output transfer.
  c=clamp(c,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}`,Ff=`#version 300 es
layout(location=0) in vec3 position;
layout(location=3) in mat4 model;
uniform mat4 camera;
void main(){
  vec4 world=model*vec4(position,1.);
  gl_Position=camera*world;
}`,If=`#version 300 es
precision highp float;
uniform vec3 emission;
layout(location=0) out vec4 pixel;
${As}
void main(){pixel=vec4(displayColor(emission),1.);}`,Sf=`#version 300 es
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
${As}
${pn}
#ifdef LIGHTS
${fs}
#endif
#ifdef ENVIRONMENT
${ys}
#endif
#ifdef IRRADIANCE
${vs}
#endif
#ifdef ATMOSPHERE
${ws}
#endif
#ifdef REFLECTION
${ss}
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
  #ifndef SIMPLE_SURFACE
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
  #endif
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
  #ifndef SIMPLE_SURFACE
  if((mode==1 && alpha<cutoff) || (mode==2 && alpha<=0.))discard;
  #endif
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
  pixel=vec4(displayColor(c),mode==2?alpha:1.);
  #endif
}`,Nf=`#version 300 es
precision highp float;
in vec2 UV;
uniform highp sampler2D baseMap;
uniform bool textured;
uniform float opacity,cutoff;
void main(){
  if(cutoff>0. && opacity*(textured ? texture(baseMap,UV).a : 1.)<cutoff)discard;
}`;function Nt(e,t){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError(t+" must be finite");return e}function Nr(e,t,r=!1){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" must be a 3-vector");let n=[e[0],e[1],e[2]];for(let i of n)if(Nt(i,t)<0&&r)throw RangeError(t+" must be non-negative");return n}var Or=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Nn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Un(e,t){let r=Math.hypot(...e);if(!r)throw RangeError(t+" must have a nonzero direction");return e.map(n=>n/r)}function Bt({eye:e=[0,2,6],target:t=[0,0,0],up:r=[0,1,0],fov:n=Math.PI/3,near:i=.05,far:o=1e3},s=1){e=Nr(e,"eye"),t=Nr(t,"target");let a=Un(e.map((p,m)=>p-t[m]),"eye - target"),c=Un(Nn(Nr(r,"up"),a),"up cross direction"),f=Nn(a,c);if(!(Nt(n,"fov")>0&&n<Math.PI&&Nt(i,"near")>0&&Nt(o,"far")>i))throw RangeError("Expected 0 < fov < pi, 0 < near < far");let l=1/Math.tan(n*.5),u=l/s,h=(i+o)/(i-o),d=new Float32Array(16);for(let p=0;p<3;p++)d[4*p]=u*c[p],d[4*p+1]=l*f[p],d[4*p+2]=h*a[p],d[4*p+3]=-a[p];if(d[12]=-u*Or(c,e),d[13]=-l*Or(f,e),d[14]=-h*Or(a,e)+2*i*o/(i-o),d[15]=Or(a,e),!d.every(Number.isFinite)||Math.fround(i)===0)throw RangeError("Camera matrix overflow");return{eye:e,m:d}}function Fs(e){let t=[];for(let r=0;r<3;r++)for(let n of[-1,1]){let i=e[3]+n*e[r],o=e[7]+n*e[r+4],s=e[11]+n*e[r+8];t.push([i,o,s,e[15]+n*e[r+12],Math.abs(i),Math.abs(o),Math.abs(s)])}return t}function Fi(e,t,r=0){for(let n=0;n<t.length;n++){let i=t[n];if(i[0]*e[0]+i[1]*e[1]+i[2]*e[2]+i[3]+i[4]*e[3]+i[5]*e[4]+i[6]*e[5]<r)return!1}return!0}function Uf(e,t){if(!e.centers){let n=[1/0,1/0,1/0,-1/0,-1/0,-1/0];for(let{box:i}of e.items)for(let o=0;o<3;o++)n[o]=Math.min(n[o],i[o]),n[o+3]=Math.max(n[o+3],i[o]);e.centers=n}let r=e.centers;return t.filter(n=>n[0]*r[n[0]>=0?0:3]+n[1]*r[n[1]>=0?1:4]+n[2]*r[n[2]>=0?2:5]+n[3]<0)}function _f({positions:e,normals:t,uvs:r,indices:n,revision:i}){i!==void 0&&Is(i);let o=e?.length/3;if(!(e instanceof Float32Array)||!Number.isInteger(o)||!o||!(n instanceof Uint16Array||n instanceof Uint32Array)||!n.length||n.length%3)throw TypeError("Expected indexed triangle geometry");if(r!==void 0&&(!(r instanceof Float32Array)||r.length!==2*o||!r.every(Number.isFinite)))throw TypeError("Invalid UVs");for(let s of n)if(s>=o)throw RangeError("Index outside geometry");return Ss(e,t,new Float64Array(6))}function Is(e){if(!Number.isSafeInteger(e)||e<0)throw RangeError("Invalid geometry revision")}function Ss(e,t,r){if(t!==void 0&&(!(t instanceof Float32Array)||t.length!==e.length))throw TypeError("Invalid normals");if(t){for(let n=0;n<t.length;n+=3)if(!Number.isFinite(t[n]+t[n+1]+t[n+2]))throw TypeError("Invalid normals")}for(let n=0;n<3;n++){let i=1/0,o=-1/0;for(let s=n;s<e.length;s+=3)i=Math.min(i,e[s]),o=Math.max(o,e[s]);r[n]=Nt((o+i)/2,"Mesh center"),r[n+3]=Nt((o-i)/2,"Mesh extent")}return r}function Yt(e,t,r){for(let n=0;n<3;n++)e[n]=Nt(t[n]*r[0]+t[n+4]*r[1]+t[n+8]*r[2]+t[n+12],"World center"),e[n+3]=Nt(Math.abs(t[n])*r[3]+Math.abs(t[n+4])*r[4]+Math.abs(t[n+8])*r[5],"World extent")}function Rs(e){let t=e[0]*(e[5]*e[10]-e[6]*e[9])-e[4]*(e[1]*e[10]-e[2]*e[9])+e[8]*(e[1]*e[6]-e[2]*e[5]);if(!Nt(t,"World determinant")||Math.fround(t)===0)throw RangeError("Singular world transform");return t<0}function Ii(e,t){let r=Un(Nn(Math.abs(e[1])>.98?[0,0,1]:[0,1,0],e),"sun basis"),n=[r,Nn(e,r),e],i=new Float32Array(16);for(let o=0;o<3;o++){let s=n[o],a=1/0,c=-1/0;for(let l of t)for(let{box:u}of l.items){let h=Math.abs(s[0])*u[3]+Math.abs(s[1])*u[4]+Math.abs(s[2])*u[5],d=Or(s,u);a=Math.min(a,d-h),c=Math.max(c,d+h)}let f=(o===2?-1:1)*1.96/Math.max(.001,c-a);for(let l=0;l<3;l++)i[4*l+o]=f*s[l];i[12+o]=-.5*(a+c)*f}return i[15]=1,i}function Sr(e){let t=[];return{make(r){let n=e["create"+r]();if(!n)throw Error("Unable to allocate WebGL "+r);return t.push(()=>e["delete"+r](n)),n},free(){for(;t.length;)t.pop()()}}}function Gr(e,t,r,n=Ai){let i=t.make("Program");for(let[s,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let c=e.createShader(s);if(!c)throw Error("Unable to allocate shader");try{if(e.shaderSource(c,a),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw Error("Stage shader: "+e.getShaderInfoLog(c));e.attachShader(i,c)}finally{e.deleteShader(c)}}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error("Stage link: "+e.getProgramInfoLog(i));let o={};for(let s=0;s<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);s++){let{name:a}=e.getActiveUniform(i,s);o[a]=e.getUniformLocation(i,a)}return{id:i,u:o}}function kf(e,t,r){if(r>e.getParameter(e.MAX_TEXTURE_SIZE))throw RangeError("shadowSize exceeds WebGL texture limit");let n=Gr(e,t,Nf),i=t.make("Texture");e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,r,r);for(let[s,a]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE]])e.texParameteri(e.TEXTURE_2D,s,a);let o=t.make("Framebuffer");if(e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Shadow framebuffer incomplete");return e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,null),{...n,texture:i,target:o}}var Mi=13;function Lf(e,t,r,n){let i=Math.min(e.getParameter(e.MAX_TEXTURE_SIZE),e.getParameter(e.MAX_RENDERBUFFER_SIZE));if(Math.max(r,n)>i)throw RangeError("Reflection exceeds WebGL target size");let o=t.make("Texture"),s=t.make("Renderbuffer"),a=t.make("Framebuffer");e.bindTexture(e.TEXTURE_2D,o),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,r,n);for(let c of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,c,e.LINEAR);for(let c of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,c,e.CLAMP_TO_EDGE);if(e.bindRenderbuffer(e.RENDERBUFFER,s),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,n),e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,s),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete reflection framebuffer");return{texture:o,fbo:a,width:r,height:n}}function Pf(e){let t=!1,r,n;function i(o){r[n]!==o&&(r[n]=o,t=!0),n++}for(let o of e){if(!o.mirrorCount)continue;r=o.mirrorMaterial??=[],n=0;let s=o.material;for(let a=0;a<3;a++)i(s.color?.[a]),i(s.emissive?.[a]);i(s.metallic),i(s.roughness),i(s.normalScale),i(s.occlusionStrength),i(s.opacity),i(s.alphaMode),i(s.alphaCutoff),i(s.doubleSided)}return t}function zf(e,t,r){let{positions:n,indices:i}=t.mesh;if(t.revision!==void 0||n.length>3*4096||i.length>32768)return t.index;let o=new Map,s=new Uint32Array(n.length/3);for(let l=0;l<s.length;l++){let u=l*3,h=n[u]+","+n[u+1]+","+n[u+2];o.has(h)||o.set(h,l),s[l]=o.get(h)}if(o.size>s.length*.8)return t.index;let a=t.type===e.UNSIGNED_SHORT?Uint16Array:Uint32Array,c=new a(i.length);for(let l=0;l<i.length;l++)c[l]=s[i[l]];let f=t.owner.make("Buffer");return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,f),e.bufferData(e.ELEMENT_ARRAY_BUFFER,c,e.STATIC_DRAW),r.uploadedBytes+=c.byteLength,f}function Bf(e,t,r){let{positions:n,normals:i,uvs:o}=t.mesh,{indices:s}=t.mesh;s instanceof Uint16Array&&s.includes(65535)&&(s=new Uint32Array(s));function a(f,l=!1){if(!f)return null;let u=t.owner.make("Buffer");return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,f,l?e.DYNAMIC_DRAW:e.STATIC_DRAW),r.uploadedBytes+=f.byteLength,u}let c=!t.skin&&t.revision!==void 0;t.attributes=[a(n,c),a(i,c),a(o),a(t.mesh.tangents,c),a(t.skin?.indices),a(t.skin&&new Float32Array(t.skin.weights))],t.skin?(t.bones=t.owner.make("Texture"),e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),t.temporal&&(t.priorBones=t.owner.make("Texture"),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,4,t.skin.joints.length),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)),t.lastPose=new Float32Array(t.skin.gpuPalette.length),t.lastPose.fill(NaN)):t.uploaded=t.revision,t.index=t.owner.make("Buffer"),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.index),e.bufferData(e.ELEMENT_ARRAY_BUFFER,s,e.STATIC_DRAW),r.uploadedBytes+=s.byteLength,t.type=s instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT}function Df(e,t,r){if(t.skin){let s=t.skin.gpuPalette,a=t.lastPose,c=0,f=s.length;for(;c<f&&s[c]===a[c];)c++;for(;f>c&&s[f-1]===a[f-1];)f--;if(c<f){let l=c>>4,u=Math.ceil(f/16)-l;e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,t.bones),e.texSubImage2D(e.TEXTURE_2D,0,0,l,4,u,e.RGBA,e.FLOAT,s,l*16),r.paletteBytes+=u*64,r.uploadedBytes+=u*64,t.temporal&&t.uploaded!==void 0&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,t.priorBones),e.texSubImage2D(e.TEXTURE_2D,0,0,0,4,a.length/16,e.RGBA,e.FLOAT,a),r.paletteBytes+=a.byteLength,r.uploadedBytes+=a.byteLength,t.movingBones=!0),a.set(s)}t.uploaded=t.revision;return}let{positions:n,normals:i,tangents:o}=t.mesh;for(let[s,a]of[[0,n],[1,i],[3,o]])a&&(e.bindBuffer(e.ARRAY_BUFFER,t.attributes[s]),e.bufferSubData(e.ARRAY_BUFFER,0,a),r.uploadedBytes+=a.byteLength);t.uploaded=t.revision}function Cf(e,t,r){let n=t.geometry;if(t.vao=t.owner.make("VertexArray"),e.bindVertexArray(t.vao),n.index||Bf(e,n,r),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.index),t.index=n.index,n.attributes.forEach((i,o)=>{if(!i)return;e.bindBuffer(e.ARRAY_BUFFER,i);let s=o<3?o:o+4,a=o===4?n.skin.indices instanceof Uint8Array?e.UNSIGNED_BYTE:e.UNSIGNED_SHORT:e.FLOAT;e.enableVertexAttribArray(s),e.vertexAttribPointer(s,o<2?3:o===2?2:4,a,!1,0,0)}),n.temporal&&!t.blend){t.motion=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.motion),e.bufferData(e.ARRAY_BUFFER,64,e.DYNAMIC_DRAW),t.motionRefs=[];for(let i=0;i<4;i++)e.enableVertexAttribArray(10+i),e.vertexAttribPointer(10+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(10+i,1)}t.offset=0,t.buffer=t.owner.make("Buffer"),e.bindBuffer(e.ARRAY_BUFFER,t.buffer);for(let i=0;i<4;i++)e.enableVertexAttribArray(3+i),e.vertexAttribPointer(3+i,4,e.FLOAT,!1,64,16*i),e.vertexAttribDivisor(3+i,1);e.bindVertexArray(null)}function Ri(e,t,r,n,i=!0){for(;t<r;){if(n(e[t].box)===i){t++;continue}do r--;while(t<r&&n(e[r].box)!==i);if(t===r)break;let o=e[t];e[t++]=e[r],e[r]=o}return t}function Si(e,t){let r=Fs(e),n=Math.fround(t.height),i=Math.fround(t.clipBias),o=n+i-Math.min(.005,i*.5),s=u=>1e-6*Math.max(Math.abs(e[u]),Math.abs(e[u+1]),Math.abs(e[u+2]),Math.abs(e[u+3])),a=s(0),c=s(4),f=s(8),l=s(12);return u=>{let h=Math.abs(u[1])+u[4];if(u[1]+u[4]<o-1e-6*Math.max(1,h))return!1;let d=l+a*(Math.abs(u[0])+u[3])+c*h+f*(Math.abs(u[2])+u[5]);return Fi(u,r,-d)}}function Of(e,t,r,n,i,o){t.order.length!==t.items.length&&(t.order=t.items.slice());let s=t.order;t.visible=r?Ri(s,0,s.length,r):s.length;let a=t.visible;if(n&&!t.blend){let p=t.geometry.skin;t.mirrorOffset=p?0:Ri(s,0,t.visible,n,!1),a=p?s.length:Ri(s,t.visible,s.length,n),t.mirrorCount=a-t.mirrorOffset}i&&!t.blend&&(a=s.length);let c=t.data.length/16,f=c>Math.max(32,4*t.items.length);if(!a){f&&(t.owner.free(),t.vao=t.buffer=null,t.motion=t.motionData=t.motionRefs=null,t.data=new Float32Array(0),t.previous.length=0),t.previous.length=Math.min(t.previous.length,t.items.length);return}t.vao||Cf(e,t,o),t.geometry.uploaded!==t.geometry.revision&&Df(e,t.geometry,o);let l=!1;(c<a||f)&&(c=2**Math.ceil(Math.log2(a)),t.data=new Float32Array(c*16),t.previous.length=0,e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0,e.bufferData(e.ARRAY_BUFFER,t.data.byteLength,e.DYNAMIC_DRAW));let u=-1,h=-1;function d(){l||(e.bindBuffer(e.ARRAY_BUFFER,t.buffer),l=!0);let p=h-u+1;e.bufferSubData(e.ARRAY_BUFFER,64*u,t.data,16*u,16*p),o.uploadedBytes+=64*p}for(let p=0;p<a;p++)t.previous[p]!==t.order[p].matrix&&(u>=0&&p-h>8&&(d(),u=-1),u<0&&(u=p),h=p,t.previous[p]=t.order[p].matrix,t.data.set(t.order[p].matrix,16*p));u>=0&&d(),t.previous.length=Math.min(t.previous.length,t.items.length)}function Gf(e,t,r,n,i){let o=r.naturalWidth??r.videoWidth??r.width,s=r.naturalHeight??r.videoHeight??r.height,a=e.getParameter(e.MAX_TEXTURE_SIZE);if(!Number.isInteger(o)||!Number.isInteger(s)||o<=0||s<=0||o>a||s>a)throw RangeError("Invalid material texture dimensions");let c=t.make("Texture");return e.bindTexture(e.TEXTURE_2D,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,n?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,r),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),i.uploadedBytes+=o*s*4,c}function jf(e,t,r,n){let i=e.TEXTURE_3D,o=e.getParameter(e.MAX_3D_TEXTURE_SIZE);if(n.size.some(c=>c>o))throw RangeError("Irradiance volume exceeds WebGL 3D texture limit");e.activeTexture(e.TEXTURE0+12),e.bindTexture(i,t.make("Texture")),e.texStorage3D(i,1,e.RGBA8,...n.size),e.texParameteri(i,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(i,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(i,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),e.uniform1i(r.u.agField,12);let s=e.getUniformLocation(r.id,"agGrid[0]"),a;return c=>{n.revision!==a&&(e.activeTexture(e.TEXTURE0+12),e.texSubImage3D(i,0,0,0,0,...n.size,e.RGBA,e.UNSIGNED_BYTE,n.data),e.uniform4fv(s,n.uniforms),c.irradianceBytes=n.data.byteLength,c.uploadedBytes+=c.irradianceBytes,a=n.revision)}}function Sn(e=!1){return{drawCalls:0,triangles:0,visible:0,culled:0,uploadedBytes:0,hdrBytes:0,postDrawCalls:0,temporalSamples:0,paletteBytes:0,irradianceBytes:0,gpuSkins:0,transparentDrawCalls:0,shadowDrawCalls:0,shadowTriangles:0,reflectionReused:!1,reflectionDrawCalls:0,reflectionTriangles:0,reflectionBytes:0,batches:0,meshes:0,textures:0,instances:0,contextLost:e}}function Vf(e,t){let{sun:r,background:n,ambient:i,shadows:o,shadowSize:s,reflection:a,skinning:c,environment:f,lights:l,bindLights:u,atmosphere:h,irradiance:d}=t,p=!!t.hdr?.taa,m=[],y=e.getParameter(e.MAX_TEXTURE_SIZE),x=a&&Sr(e),g=a?.cache?bn():null,v,w,b=0,E,M=Sr(e),T=new Map,R=new Set,I=new Set,_=new Array(or.length),F=new Map,A=new Map,U,N,L,k,P,S,z,D=[],B=t.sunIntensity===0&&i===0&&!l&&!f&&!o&&!a&&!d&&!h,O,X;function ee(){return O||(O=Gr(e,M,X.replace("#version 300 es",`#version 300 es
#define SIMPLE_SURFACE`)),e.useProgram(O.id),e.uniform1i(O.u.bones,6),h&&e.uniform4fv(e.getUniformLocation(O.id,"agFog[0]"),h),O)}function pe(){if(!B&&!t.hdr&&!o&&!f&&!d&&R.size){for(let H of R)if(H.visible&&(H.mask||H.material.alphaMode==="MASK"||H.blend&&!((H.material.opacity??1)>1e-30)))return P;return ee()}if(!B||t.hdr||m.length)return P;for(let H of R)if(H.visible&&(H.mask||H.geometry.skin||H.material.alphaMode==="MASK"))return P;return z??=Gr(e,M,If,Ff)}function ue(){e.useProgram(null),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.BLEND),e.depthMask(!0);for(let H of R)H.owner.free();for(let H of T.values())H.owner.free();for(let H of F.values())H.owner.free();for(let H of A.values())H.owner.free();R.clear(),T.clear(),F.clear(),A.clear(),I.clear(),_.fill(null),x?.free(),E?.dispose(),M.free(),D.length=0,U=null}try{let H=[B&&"EMISSION_ONLY",t.hdr&&"HDR",p&&"TEMPORAL",o&&"SHADOW",a&&"REFLECTION",f&&"ENVIRONMENT",l&&"LIGHTS",h&&"ATMOSPHERE",d&&"IRRADIANCE"].filter(Boolean);if(P=Gr(e,M,X=Sf.replace("#version 300 es",["#version 300 es",...H.map(ie=>"#define "+ie)].join(`
`)),p?Ai.replace("#version 300 es",`#version 300 es
#define TEMPORAL`):Ai),t.hdr&&(E=cs(e,t.hdr,M,Sr,Gr)),e.useProgram(P.id),or.forEach(([,ie],se)=>e.uniform1i(P.u[ie],se)),e.uniform1i(P.u.bones,6),p&&e.uniform1i(P.u.priorBones,11),a){let{height:ie,strength:se,roughness:Y,distortion:q,tolerance:ve}=a;e.uniform1i(P.u.mirrorMap,Mi),e.uniform4f(P.u.mirrorSettings,ie,se,Y,q),e.uniform2f(P.u.mirrorDetails,ve,a.clipBias)}f&&(b=xs(e,P.id,f,7,M)),h&&e.uniform4fv(e.getUniformLocation(P.id,"agFog[0]"),h),d&&(w=jf(e,M,P,d)),o&&(e.uniform1i(P.u.depthMap,or.length),e.activeTexture(e.TEXTURE0+or.length),S=kf(e,M,s),e.useProgram(S.id),e.uniform1i(S.u.bones,6),e.uniform1i(S.u.baseMap,0)),e.useProgram(null)}catch(H){throw ue(),H}function Q(H){for(let ie=0;ie<H.length;ie++){let se=H[ie],Y=D[ie],q=Y.batch;if(se.mesh!==q.geometry.mesh||se.material!==q.material||se.skin)return!1;if(Y.matrix!==se.matrix){if(Number(Rs(se.matrix))!==q.side)return!1;Yt(Y.box,se.matrix,q.geometry.box),Y.matrix=se.matrix}}return!0}function fe(H,ie){if(U===ie&&D.length===H.length&&H.length&&Q(H))return;D.length=0;let se=!p&&H.length>=128;c==="gpu"&&y<4096&&H.some(Y=>Y.skin?.gpuReady&&Y.skin.joints.length>y)&&ie.update();for(let Y of T.values())Y.used=!1;for(let Y of F.values())Y.used=!1;for(let Y of A.values())Y.used=!1;for(let Y of R)Y.count=0;for(let Y of H){let{material:q,matrix:ve}=Y,G=c==="gpu"&&Y.skin?.gpuReady&&Y.skin.joints.length<=y?Y.skin:null,ae=G?.source??Y.mesh,ke=G??ae,Z=T.get(ke);Z||(Z={mesh:ae,skin:G,temporal:p,box:G?G.gpuBounds:_f(ae),revision:G?G.gpuRevision:ae.revision,length:ae.positions.length,hasNormals:ae.normals!==void 0,indices:ae.indices,uvs:ae.uvs,owner:Sr(e),sides:[new Map,new Map]},T.set(ke,Z),(G||ae.revision!==void 0)&&I.add(Z)),Z.used=!0;let yt=Rs(ve)?1:0,xt=Z.sides[yt],Fe=xt.get(q);if(!Fe){Fe={geometry:Z,table:xt,side:yt,material:q,blend:q.alphaMode==="BLEND",owner:Sr(e),items:[],maps:[],mask:0,count:0,order:[],previous:[],data:new Float32Array(0)},xt.set(q,Fe),R.add(Fe);for(let ge=0;ge<or.length;ge++){let[Ve,,ye]=or[ge],Ne=q[Ve];if(!Ne)continue;let ft=ye?F:A;ft.has(Ne)||ft.set(Ne,{owner:Sr(e),source:Ne,srgb:ye}),Fe.maps.push({unit:ge,entry:ft.get(Ne)}),Fe.mask|=1<<ge}}if(!Fe.count)for(let ge of Fe.maps)ge.entry.used=!0;let W=Fe.items[Fe.count];W||(W={box:new Float64Array(6)},Fe.items.push(W)),se&&(Y.skin||ae.revision!==void 0?(se=!1,D.length=0):(W.batch=Fe,D.push(W))),p&&!Fe.blend&&os(Fe,W,Y.id),W.matrix!==ve&&(W.matrix=ve,Yt(W.box,ve,Z.box)),Fe.count++}for(let Y of R)Y.items.length=Y.count,!Y.count&&(Y.owner.free(),R.delete(Y),Y.table.delete(Y.material));for(let Y of[F,A,T])for(let[q,ve]of Y)ve.used||(ve.owner.free(),Y===T&&I.delete(ve),Y.delete(q))}function ne(){let H=!1;for(let ie of I){if(ie.skin){if(ie.skin.gpuRevision===ie.revision)continue;ie.box=ie.skin.gpuBounds,ie.revision=ie.skin.gpuRevision;for(let ae of ie.sides)for(let ke of ae.values())for(let Z of ke.items)Yt(Z.box,Z.matrix,ie.box);H=!0;continue}let{revision:se,positions:Y,normals:q,indices:ve,uvs:G}=ie.mesh;if(se!==ie.revision){if(Is(se),!(Y instanceof Float32Array)||Y.length!==ie.length||q!==void 0!==ie.hasNormals||ve!==ie.indices||G!==ie.uvs)throw TypeError("Dynamic mesh layout changed");Ss(Y,q,ie.box);for(let ae of ie.sides)for(let ke of ae.values())for(let Z of ke.items)Yt(Z.box,Z.matrix,ie.box);ie.revision=se,H=!0}}return H}function we(H,ie,se=!1){for(let{unit:Y,entry:q}of H.maps)se&&Y!==0||_[Y]===q||(e.activeTexture(e.TEXTURE0+Y),q.tex?e.bindTexture(e.TEXTURE_2D,q.tex):q.tex=Gf(e,q.owner,q.source,q.srgb,ie),_[Y]=q)}function oe(H,ie,se,Y,q=0,ve=!1){let G=H.geometry,ae=G.mesh.indices.length;e.frontFace(H.side^ve?e.CW:e.CCW),H.material.doubleSided?e.disable(e.CULL_FACE):e.enable(e.CULL_FACE),e.bindVertexArray(H.vao);let ke=G.index;if(Y===z?.u&&H.count>=16&&(G.solidIndex??=zf(e,G,se),ke=G.solidIndex),ke!==H.index&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ke),H.index=ke),Y.skinned&&e.uniform1i(Y.skinned,G.skin?1:0),G.skin&&(e.activeTexture(e.TEXTURE0+6),e.bindTexture(e.TEXTURE_2D,G.bones)),p&&Y===P.u&&(e.uniform1i(Y.movingBones,G.movingBones?1:0),e.uniform1i(Y.deforming,G.deforming?1:0),G.movingBones&&(e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,G.priorBones))),q!==H.offset){e.bindBuffer(e.ARRAY_BUFFER,H.buffer);for(let Z=0;Z<4;Z++)e.vertexAttribPointer(3+Z,4,e.FLOAT,!1,64,64*q+16*Z);H.offset=q}e.drawElementsInstanced(e.TRIANGLES,ae,G.type,0,ie),se.drawCalls++,se.triangles+=ie*(ae/3)}function Ee(H,ie,se,Y){let q=Sn();q.uploadedBytes=b,b=0;let ve=H!==U||H.revision!==N||N===void 0;if(p)for(let W of I)W.movingBones=!1,W.deforming=!W.skin&&W.mesh.revision!==W.revision;ve&&fe(ie,H);let G=ne()||ve,ae=a&&Tn(se.m,se.eye,a.height);if(G||!L||se.m.some((W,ge)=>W!==L[ge])){let W=Fs(se.m),ge=ye=>Fi(ye,W),Ve=ae&&Si(ae.m,a);m.length=0;for(let ye of R){let Ne=ge;if(G)ye.centers=null;else if(ye.count>=128&&ye.visible>ye.count/2){let Qe=Uf(ye,W);Ne=Qe.length?nt=>Fi(nt,Qe):null}if(Of(e,ye,Ne,Ve,o,q),p&&wi(e,ye,q),!ye.blend)continue;let ft=se.m;for(let Qe=0;Qe<ye.visible;Qe++){let nt=ye.order[Qe],vt=nt.box;nt.depth=ft[3]*vt[0]+ft[7]*vt[1]+ft[11]*vt[2]+ft[15],nt.offset=Qe,nt.group=ye,m.push(nt)}}m.sort((ye,Ne)=>Ne.depth-ye.depth),L=se.m}else if(p)for(let W of R)W.settle&&wi(e,W,q);if(e.enable(e.DEPTH_TEST),e.depthMask(!0),e.depthFunc(e.LESS),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.cullFace(e.BACK),e.colorMask(!0,!0,!0,!0),e.clearDepth(1),_.fill(null),S&&G&&R.size){k=Ii(r,R),e.bindFramebuffer(e.FRAMEBUFFER,S.target),e.viewport(0,0,s,s),e.clear(e.DEPTH_BUFFER_BIT),e.useProgram(S.id),e.uniformMatrix4fv(S.u.camera,!1,k),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.25,1);for(let W of R){if(W.blend)continue;let ge=W.material.alphaMode==="MASK";ge&&we(W,q,!0),e.uniform1i(S.u.textured,ge&&W.mask&1?1:0),e.uniform1f(S.u.opacity,W.material.opacity??1),e.uniform1f(S.u.cutoff,ge?W.material.alphaCutoff??.5:0),oe(W,W.count,q,S.u)}e.disable(e.POLYGON_OFFSET_FILL),q.shadowDrawCalls=q.drawCalls,q.shadowTriangles=q.triangles}w&&(e.useProgram(P.id),w(q),q.irradianceBytes&&E?.reset());let ke=pe(),Z=ke.u;e.useProgram(ke.id),ke!==z&&(e.uniform3fv(Z.sun,r),e.uniform1f(Z.ambient,i),e.uniform1f(Z.sunIntensity,t.sunIntensity));let yt=l?u(e,ke.id,H):void 0;S&&R.size&&(e.activeTexture(e.TEXTURE0+or.length),e.bindTexture(e.TEXTURE_2D,S.texture),e.uniformMatrix4fv(Z.lightVP,!1,k));function xt(W,ge,Ve=0,ye=!1){let{color:Ne=[.8,.8,.8],metallic:ft=0,roughness:Qe=.5,emissive:nt=[0,0,0],normalScale:vt=1,occlusionStrength:tr=1}=W.material;we(W,q),e.uniform1i(Z.mode,W.blend?2:W.material.alphaMode==="MASK"?1:0),e.uniform1f(Z.opacity,W.material.opacity??1),e.uniform1f(Z.cutoff,W.material.alphaCutoff??.5),e.uniform1i(Z.authoredTangent,W.geometry.mesh.tangents?1:0),e.uniform1i(Z.mapMask,W.mask),W.mask&4&&e.uniform1f(Z.normalScale,vt),W.mask&8&&e.uniform1f(Z.occlusionStrength,tr),e.uniform1i(Z.flatNormal,W.geometry.mesh.normals?0:1),e.uniform3fv(Z.baseColor,Ne),e.uniform3fv(Z.emission,nt),e.uniform1f(Z.metal,ft),e.uniform1f(Z.rough,Qe),oe(W,ge,q,Z,Ve,ye),ye||(q.visible+=ge,q.batches++)}if(a){let{width:W,height:ge,bytes:Ve}=En(a,e.drawingBufferWidth,e.drawingBufferHeight);q.reflectionBytes=Ve;let ye=g&&Pf(R);if(Y&&!ye&&!G&&!q.irradianceBytes&&g.matches(e.drawingBufferWidth,e.drawingBufferHeight,se.m,se.eye,yt))q.reflectionReused=!0;else{e.activeTexture(e.TEXTURE0+Mi),v?.width!==W||v.height!==ge?(x.free(),v=Lf(e,x,W,ge)):e.bindFramebuffer(e.FRAMEBUFFER,v.fbo),e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,W,ge),e.clearColor(...t.linearBackground,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniformMatrix4fv(Z.camera,!1,ae.m),e.uniform3fv(Z.eye,ae.eye),e.uniform1i(Z.mirrorPass,1),p&&(e.uniform2f(Z.pixelSize,1/W,1/ge),e.uniform2f(Z.jitterOffset,0,0));for(let Ne of R)Ne.mirrorCount&&xt(Ne,Ne.mirrorCount,Ne.mirrorOffset,!0);q.reflectionDrawCalls=q.drawCalls-q.shadowDrawCalls,q.reflectionTriangles=q.triangles-q.shadowTriangles}e.uniform1i(Z.mirrorPass,0),e.uniformMatrix4fv(Z.mirrorVP,!1,ae.m),e.activeTexture(e.TEXTURE0+Mi),e.bindTexture(e.TEXTURE_2D,v.texture)}let Fe=se.m;E?Fe=E.begin(e.drawingBufferWidth,e.drawingBufferHeight,se.m,U!==H):e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.clearColor(...E?t.linearBackground:n,1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),E?.prepare(Z),e.uniformMatrix4fv(Z.camera,!1,Fe),ke!==z&&e.uniform3fv(Z.eye,se.eye);for(let W of R)W.geometry.skin&&(q.gpuSkins+=W.count),!(!W.visible||W.blend)&&(ke===z?(e.uniform3fv(Z.emission,W.material.emissive??[0,0,0]),oe(W,W.visible,q,Z),q.visible+=W.visible,q.batches++):xt(W,W.visible));if(m.length){e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1);for(let W=0;W<m.length;){let{group:ge,offset:Ve}=m[W],ye=W+1;for(;ye<m.length&&m[ye].group===ge&&m[ye].offset===Ve+ye-W;)ye++;xt(ge,ye-W,Ve),q.transparentDrawCalls++,W=ye}e.disable(e.BLEND),e.depthMask(!0)}return e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null),E&&(E.end(q),e.bindVertexArray(null)),e.useProgram(null),q.instances=ie.length,q.culled=q.instances-q.visible,q.meshes=T.size,q.textures=F.size+A.size,N=H.revision,U=H,g?.commit(e.drawingBufferWidth,e.drawingBufferHeight,se.m,se.eye,yt),q}function Ae(){g?.reset(),E?.reset()}return{draw:Ee,clear:ue,resetHistory:Ae,cache:g}}function _n(e,t={}){if(!e||typeof e.getContext!="function"||typeof e.addEventListener!="function"||typeof e.removeEventListener!="function")throw TypeError("Expected a canvas");if(!t||typeof t!="object"||Array.isArray(t))throw TypeError("Expected stage options");let{background:r=[.02,.025,.035],sun:n=[.45,.85,.4],ambient:i=.3,sunIntensity:o=1,shadows:s=!1,shadowSize:a=1024,antialias:c=!0,skinning:f="gpu",lights:l,environment:u}=t;if(typeof c!="boolean")throw TypeError("Invalid antialias");if(typeof s!="boolean"||Nt(i,"ambient")<0)throw RangeError("Invalid shadows or ambient");if(f!=="gpu"&&f!=="cpu")throw TypeError("Expected gpu or cpu skinning");if(Nt(o,"sunIntensity")<0)throw RangeError("Negative sunIntensity");if(![512,1024,2048,4096].includes(a))throw RangeError("Invalid shadowSize");let h=Rn(t.hdr),d=wn(t.reflection);if(d&&!h)throw RangeError("Reflection requires HDR");let p={sunIntensity:o,hdr:h,reflection:d,shadowSize:a,linearBackground:Nr(r,"background",!0).map(M=>Math.min(16384,M)),skinning:f,lights:l,environment:u,bindLights:Fn(l),atmosphere:In(t.atmosphere,s),irradiance:Ir(t.irradiance),sun:Un(Nr(n,"sun"),"sun"),ambient:i,shadows:s,background:Nr(r,"background",!0).map(M=>{let T=Math.min(M,16384),R=Math.min(1,T*(2.51*T+.03)/(T*(2.43*T+.59)+.14));return R<.0031308?12.92*R:1.055*R**(1/2.4)-.055})},m=e.getContext("webgl2",{alpha:!1,antialias:c,depth:!0});if(!m)throw Error("Stage requires WebGL 2");let y=null,x=!1,g=m.isContextLost();function v(M){M.preventDefault(),g=!0,y=null}function w(){g=!1,y=null}e.addEventListener("webglcontextlost",v),e.addEventListener("webglcontextrestored",w);function b(M,T={}){if(x)throw Error("Stage disposed");let R=y?.cache?.reset();if(g||m.isContextLost())return Sn(!0);if(!M||typeof M.update!="function")throw TypeError("Expected a Scene");if(!T||typeof T!="object"||Array.isArray(T))throw TypeError("Expected a camera");if(!(e.width>0&&e.height>0&&m.drawingBufferWidth>0&&m.drawingBufferHeight>0))throw RangeError("Empty stage dimensions");p.irradiance&&Ir(p.irradiance);let I=Bt(T,m.drawingBufferWidth/m.drawingBufferHeight),_=f==="gpu"&&M[Wt]?M[Wt]():M.update();if(!Array.isArray(_))throw TypeError("Expected scene render items");try{y??=Vf(m,p);let F=y.draw(M,_,I,R);return m.isContextLost()?Sn(!0):F}catch(F){if(y?.clear(),y=null,m.isContextLost())return Sn(!0);throw F}}function E(){x||(x=!0,e.removeEventListener("webglcontextlost",v),e.removeEventListener("webglcontextrestored",w),y?.clear(),y=null)}return{draw:b,dispose:E,resetHistory:()=>y?.resetHistory()}}var Xf=[0,0,0];function sr(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" must have three coordinates");let r=[e[0],e[1],e[2]];if(!r.every(Number.isFinite))throw TypeError(t+" must be finite");return r}function Ns(e){if(typeof e!="string"||!e.trim())throw TypeError("Expected nonempty collider id")}function Us(e,t){let r=[0,0,0];return r[e]=t,r}function _s(e,t){return e.id<t.id?-1:e.id>t.id?1:0}function Ui(e){let t=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(let s of e)for(let a=0;a<3;a++)t[a]=Math.min(t[a],s.min[a]),r[a]=Math.max(r[a],s.max[a]);if(e.length<=4)return{min:t,max:r,boxes:e};let n=0;for(let s=1;s<3;s++)r[s]-t[s]>r[n]-t[n]&&(n=s);let i=s=>s.min[n]*.5+s.max[n]*.5;e.sort((s,a)=>i(s)-i(a)||_s(s,a));let o=e.length>>1;return{min:t,max:r,left:Ui(e.slice(0,o)),right:Ui(e.slice(o))}}function Ni(e,t,r,n,i){let o=0,s=i;for(let a=0;a<3;a++){let c=e.min[a]-r[a]-t[a],f=e.max[a]+r[a]-t[a];if(n[a]===0){if(c>0||f<0)return 1/0}else{let l=c/n[a],u=f/n[a];if(o=Math.max(o,Math.min(l,u)),s=Math.min(s,Math.max(l,u)),o>s)return 1/0}}return o}function qf(e,t,r,n,i,o){let s=-1/0,a=1/0,c=0,f=-1,l=-1;for(let u=0;u<3;u++){let h=e.min[u]-r[u],d=e.max[u]+r[u];if(!Number.isFinite(h)||!Number.isFinite(d))throw RangeError("Collider expansion overflow");let p=n[u],m=t[u];if(!o){let g=8*Number.EPSILON*Math.max(Math.abs(m),r[u]);Math.abs(m-h)<=g?m=h:Math.abs(m-d)<=g&&(m=d)}if(o&&l<0&&(m===h||m===d)&&(l=u),p===0){if(o?m<h||m>d:m<=h||m>=d)return null;continue}let y=((p>0?h:d)-m)/p,x=((p>0?d:h)-m)/p;if(y>s?(s=y,c=1<<u):y===s&&(c|=1<<u),x<a&&(a=x,f=u),s>i||a<0||(o?s>a:s>=a))return null}if(o){if(s<=0&&l>=0)return{t:0,axis:l,sign:t[l]===e.min[l]?-1:1};if(s<0)return a>i||!Number.isFinite(a)?null:{t:a,axis:f,sign:Math.sign(n[f])};if(!Number.isFinite(s))return null;let u=c&1?0:c&2?1:2;return{t:s,axis:u,sign:-Math.sign(n[u])}}if(a<=0)return null;if(s<0)throw RangeError("Initial overlap with collider "+e.id);return{t:s,axes:c}}var $t=class{#e=new Map;#t=null;#r={nodesVisited:0,boxesTested:0,rebuilds:0};get size(){return this.#e.size}get stats(){return{...this.#r}}add(t){let r=t?.id;if(Ns(r),this.#e.has(r))throw RangeError("Duplicate collider "+r);let n=sr(t.min,"min"),i=sr(t.max,"max");if(n.some((o,s)=>o>=i[s]))throw RangeError("Expected min < max on each axis");return this.#e.set(r,{id:r,min:n,max:i}),this.#t=null,this}remove(t){return Ns(t),this.#e.delete(t)?(this.#t=null,!0):!1}clear(){this.#e.clear(),this.#t=null}#n(){this.#r.nodesVisited=this.#r.boxesTested=0,!this.#t&&this.size&&(this.#t=Ui([...this.#e.values()]),this.#r.rebuilds++)}#o(t,r,n,i,o=!1){let s=[],a=this.#r,c=o?r:r.map((l,u)=>l+16*Number.EPSILON*Math.max(Math.abs(t[u]),l));function f(l){if(a.nodesVisited++,l.boxes){for(let m of l.boxes){a.boxesTested++;let y=qf(m,t,r,n,i,o);y&&(y.t<i&&(i=y.t,s.length=0),s.push({...y,box:m}))}return}let u=l.left,h=l.right,d=Ni(u,t,c,n,i),p=Ni(h,t,c,n,i);p<d&&([u,h]=[h,u],[d,p]=[p,d]),d!==1/0&&d<=i&&f(u),p!==1/0&&p<=i&&f(h)}return this.#t&&Ni(this.#t,t,c,n,i)!==1/0&&f(this.#t),s.length>1&&s.sort((l,u)=>_s(l.box,u.box)),s}raycast(t,r,n=1/0){let i=sr(t,"origin"),o=sr(r,"direction");if(!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Invalid maxDistance");let s=Math.hypot(...o);if(!s||!Number.isFinite(s))throw RangeError("Invalid direction length");for(let f=0;f<3;f++)o[f]/=s;this.#n();let a=this.#o(i,Xf,o,n,!0)[0];if(!a)return null;let c=i.map((f,l)=>f+o[l]*a.t);return c[a.axis]=(a.sign<0?a.box.min:a.box.max)[a.axis],{id:a.box.id,normal:Us(a.axis,a.sign),point:c,distance:a.t}}#s(t,r,n){let i=t.slice(),o=n.slice(),s=[];for(let a=0;a<3;a++){let c=this.#o(i,r,o,1),f=c.length?c[0].t:1;for(let u=0;u<3;u++)i[u]+=o[u]*f;if(!c.length)break;let l=0;for(let{box:u,axes:h}of c){l|=h;for(let d=0;d<3;d++)if(h&1<<d){let p=-Math.sign(o[d]);i[d]=p<0?u.min[d]-r[d]:u.max[d]+r[d],s.push({id:u.id,normal:Us(d,p)})}}for(let u=0;u<3;u++)o[u]=l&1<<u?0:o[u]*(1-f);if(!o.some(Boolean))break}return{position:i,contacts:s}}#a(t,r){return this.#o(t,r,[0,-1,0],0).length>0}move(t,r,n,i={}){let o=sr(t,"center"),s=sr(r,"halfExtents"),a=sr(n,"delta");if(s.some(l=>l<=0))throw RangeError("Expected positive halfExtents");if(!i||typeof i!="object"||Array.isArray(i))throw TypeError("Expected move options");let{stepHeight:c=0}=i;if(!Number.isFinite(c)||c<0)throw RangeError("Invalid stepHeight");if(o.some((l,u)=>!Number.isFinite(Math.abs(l)+s[u]+Math.abs(a[u])+(u===1?c:0))))throw RangeError("Movement overflow");this.#n();let f=this.#s(o,s,a);if(c>0&&a[1]<=0&&f.contacts.some(l=>!l.normal[1])&&this.#a(o,s)){let l=this.#s(o,s,[0,c,0]),u=this.#s(l.position,s,[a[0],0,a[2]]),h=this.#s(u.position,s,[0,o[1]-l.position[1]+a[1],0]),d=h.position,p=Math.max(Math.abs(a[0]),Math.abs(a[2]));(d[0]-f.position[0])*(a[0]/p)+(d[2]-f.position[2])*(a[2]/p)>0&&this.#a(d,s)&&(f={position:d,contacts:[...l.contacts,...u.contacts,...h.contacts]})}return{...f,grounded:this.#a(f.position,s)}}};function Ps(e,t,r,n,i,o,s){let a=0;for(let d=0;d<4;d++)a+=r[n+d]*i[o+d];let c=a<0?-1:1;a=Math.abs(a);let f=1-s,l=s;if(a<.9995){let d=Math.acos(a),p=Math.sin(d);f=Math.sin((1-s)*d)/p,l=Math.sin(s*d)/p}let u=0;for(let d=0;d<4;d++){let p=f*r[n+d]+c*l*i[o+d];e[t+d]=p,u+=p*p}if(!(u>0))throw RangeError("Invalid quaternion");let h=1/Math.sqrt(u);for(let d=0;d<4;d++)e[t+d]*=h}function zs(e){return Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array}function Wf({path:e,times:t,values:r,interpolation:n="LINEAR"}){let i=e==="weights"?r?.length/(t.length*(n==="CUBICSPLINE"?3:1)):e==="rotation"?4:3;if(!Number.isInteger(i)||i<1||i>64)throw RangeError("Invalid morph weight width (expected 1 to 64)");if(!["position","rotation","scale","weights"].includes(e))throw RangeError("Unsupported scene track path");let o=n==="CUBICSPLINE",s=o?i*3:i;if(!o&&n!=="STEP"&&n!=="LINEAR")throw RangeError("Unsupported interpolation");if(!zs(r)||r.length!==t.length*s)throw RangeError("Invalid key value count");let a=new Float64Array(t.length),c=new Float32Array(r.length);for(let f=0;f<a.length;f++){let l=t[f];if(!Number.isFinite(l)||l<0||f>0&&l<=a[f-1])throw RangeError("Key times must be finite, nonnegative and strictly increasing");a[f]=l;let u=f*s+(o?i:0);for(let h=f*s;h<(f+1)*s;h++){let d=r[h];if(!Number.isFinite(d)||!Number.isFinite(Math.fround(d)))throw RangeError("Invalid key value");if(c[h]=d,e==="scale"&&h>=u&&h<u+i&&(!c[h]||f&&n==="LINEAR"&&Math.sign(c[h])!==Math.sign(c[h-i])))throw RangeError("Scale may not reach or cross zero")}if(e==="rotation"){let h=Math.hypot(c[u],c[u+1],c[u+2],c[u+3]);if(Math.abs(h-1)>.001)throw RangeError("Expected unit rotation quaternion");for(let d=u;d<u+4;d++)c[d]/=h}}return{path:e,time:a,keys:c,width:i,interpolation:n,stride:s}}function _i({path:e,time:t,keys:r,width:n,interpolation:i,stride:o},s,a){let c=0,f=t.length;for(;f-c>1;){let m=c+f>>1;t[m]<=s?c=m:f=m}let l=i==="CUBICSPLINE",u=c*o+(l?n:0),h=u+o;if(i==="STEP"||f===t.length||s<=t[c]){for(let m=0;m<n;m++)a[m]=r[u+m];return}let d=t[f]-t[c],p=(s-t[c])/d;if(l){let m=p,y=1-m,x=(1+2*m)*y*y,g=m*y*y*d,v=m*m*(3-2*m),w=-m*m*y*d;for(let b=0;b<n;b++)if(a[b]=x*r[u+b]+g*r[u+n+b]+v*r[h+b]+w*r[h-n+b],!Number.isFinite(a[b])||e==="scale"&&a[b]===0)throw RangeError("Singular or non-finite cubic pose");if(e==="rotation"){let b=Math.hypot(a[0],a[1],a[2],a[3]);if(!(b>0))throw RangeError("Cubic rotation collapsed to zero");for(let E=0;E<4;E++)a[E]/=b}return}if(e==="rotation")Ps(a,0,r,u,r,h,p);else for(let m=0;m<n;m++)a[m]=(1-p)*r[u+m]+p*r[h+m]}var Bs=Symbol("channels"),jr=Symbol("prepareWeights");function ki(e,t,r){if(r.weights){if(!e[jr])throw RangeError("Missing morph binding "+t);e[jr](t,r.weights)}}function Li(e,t,r){if(!Number.isFinite(e)||typeof r!="boolean")throw RangeError("Invalid playback time or loop flag");if(!r||!t)return Math.min(t,Math.max(0,e));let n=e%t;return n<0&&(n+=t),n===t||n===0?0:n}var Kt=class{#e=new Map;#t=0;#r;constructor(t,{name:r=""}={}){if(typeof r!="string"||!Array.isArray(t)||!t.length||t.length>16384)throw TypeError("Expected named scene clip with 1 to 16384 tracks");this.#r=r;let n=1e6;for(let i of t){let{node:o,times:s}=i;if(typeof o!="string"||!o.trim())throw TypeError("Invalid target node");if(!zs(s)||!s.length||(n-=i.path==="weights"?i.values?.length:s.length*(i.interpolation==="CUBICSPLINE"?3:1))<0)throw RangeError("Invalid key count or exceeded 1000000 keys");let a=Wf(i),c=this.#e.get(o);if(c||(c={tracks:[],patch:{}},this.#e.set(o,c)),Object.hasOwn(c.patch,a.path))throw RangeError("Duplicate animation channel");c.patch[a.path]=new Float32Array(a.width),c.tracks.push(a),this.#t=Math.max(this.#t,a.time[a.time.length-1])}}get duration(){return this.#t}get name(){return this.#r}get[Bs](){return this.#e}seek(t,r,{loop:n=!1}={}){let i=Li(r,this.#t,n);for(let[o,{tracks:s,patch:a}]of this.#e){if(!t.has(o))throw RangeError("Missing animation target "+o);for(let c of s)_i(c,i,a[c.path]);ki(t,o,a)}for(let[o,{patch:s}]of this.#e)t.set(o,s);return i}};function Hf(e,t,r,n){let i=new Map;for(let[o,s]of r??[]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a={patch:{},parts:new Map};for(let[c,f]of s.parts){if(!f.track&&!n)continue;let l=f.out.slice(),u={base:f.base,from:n?null:f.track,track:null,start:l,out:l.slice(),mixed:l.slice()};a.patch[c]=u.mixed,a.parts.set(c,u)}a.parts.size&&i.set(o,a)}for(let[o,{tracks:s}]of t[Bs]){if(!e.has(o))throw RangeError("Missing animation target "+o);let a=e.get(o),c=i.get(o)??{patch:{},parts:new Map};for(let f of s){let l=f.path;if(l==="weights"&&a.weights?.length!==f.width)throw RangeError("Invalid morph weight width at "+o);if(!c.parts.has(l)){let h=a[l],d=new Float32Array(h);c.parts.set(l,{base:h,from:null,start:d.slice(),out:d,mixed:d.slice()})}let u=c.parts.get(l);u.track=f,c.patch[l]=u.mixed}i.set(o,c)}return i}function ks(e,t,r,n,i){for(let[o,s]of t){if(!e.has(o))throw RangeError("Missing animation target "+o);for(let[a,c]of s.parts){let{from:f,track:l,base:u,start:h,mixed:d}=c;if(l?_i(l,r,d):d.set(u),i<1){if(f&&_i(f,n,h),a==="rotation")Ps(d,0,h,0,d,0,i);else for(let p=0;p<d.length;p++)if(d[p]=(1-i)*h[p]+i*d[p],a==="scale"&&d[p]===0)throw RangeError("Blended scale is zero")}}ki(e,o,s.patch)}for(let[o,s]of t){e.set(o,s.patch);for(let[a,c]of s.parts)c.out.set(c.mixed),i===1&&(c.from=null,c.track||(s.parts.delete(a),delete s.patch[a]));s.parts.size||t.delete(o)}}function Ls(e,t){return Li(e.t+t*e.speed,e.clip.duration,e.loop)}var kn=class{#e;#t;#r;#n;#o=0;#s=0;constructor(t){if(typeof t?.get!="function"||typeof t?.set!="function"||typeof t?.has!="function")throw TypeError("Expected a scene");this.#e=t}get clip(){return this.#t?.clip??null}get time(){return this.#t?.t??0}get fading(){return this.#o<this.#s}get done(){let t=this.#t;return!t||!t.loop&&!this.fading&&(t.speed<0?t.t===0:t.t===t.clip.duration)}play(t,{fade:r=0,speed:n=1,at:i=n<0?t?.duration:0,loop:o=!0}={}){if(!(t instanceof Kt))throw TypeError("Expected a SceneClip");if(!Number.isFinite(r)||r<0||!Number.isFinite(n))throw RangeError("Invalid fade or speed");let s=Li(i,t.duration,o),a=Hf(this.#e,t,this.#n,this.fading),c=r&&!this.fading?this.#t:null;return ks(this.#e,a,s,c?.t??0,r?0:1),this.#t={clip:t,t:s,speed:n,loop:o},this.#r=c,this.#n=a,this.#o=0,this.#s=r,this}advance(t){if(!Number.isFinite(t)||t<0)throw RangeError("Expected elapsed seconds");if(!this.#t||!t||this.done)return this;let r=Ls(this.#t,t),n=Math.min(this.#o+t,this.#s),i=this.#s?n/this.#s:1,o=this.#r&&i<1?Ls(this.#r,t):0;return ks(this.#e,this.#n,r,o,i),this.#o=n,this.#t.t=r,i===1?this.#r=null:this.#r&&(this.#r.t=o),this}stop({restore:t=!1}={}){if(t&&this.#n){for(let[r,n]of this.#n){if(!this.#e.has(r))throw RangeError("Missing animation target "+r);ki(this.#e,r,{weights:n.parts.get("weights")?.base})}for(let[r,n]of this.#n){let i={};for(let[o,s]of n.parts)i[o]=s.base;this.#e.set(r,i)}}return this.#n=this.#t=this.#r=null,this.#s=this.#o=0,this}};var cr=1024*1024;function C(e,t,r="invalid value"){if(!e)throw new Error(`GLB ${t}: ${r}`)}function Ln(e,t){return C(e!==null&&typeof e=="object"&&!Array.isArray(e),t,"expected object"),e}function je(e,t){return Ln(e,t),C(e.extensions===void 0,t,"unsupported extensions"),e}function He(e,t){return C(Array.isArray(e)&&e.length<=1e5,t,"expected array of at most 100000 entries"),e}function Dt(e,t,r=4294967295){return C(Number.isSafeInteger(e)&&e>=0&&e<=r,t,"integer out of range"),e}function Pe(e,t,r){return e[Dt(t,r,e.length-1)]}function Rt(e,t,r,n=!1){return C(Array.isArray(e)&&e.length===t&&e.every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&(!n||i>=0&&i<=1)),r,"invalid vector"),e}function Re(e,t){return e===void 0?t:e}function Vr(e,t,r){for(let n of t)C(e[n]===void 0,r+"."+n,"unsupported feature")}function Yf(e){C(e instanceof ArrayBuffer&&e.byteLength>=32&&e.byteLength<=128*cr,"header","expected ArrayBuffer up to 128 MiB");let t=new DataView(e),r=h=>t.getUint32(h,!0);C(r(0)===1179937895&&r(4)===2&&r(8)===t.byteLength,"header","expected binary glTF 2.0");let n=r(12),i=n+28;C(n%4===0&&n<=8*cr&&i<=t.byteLength&&r(16)===1313821514,"JSON chunk");let o=r(i-8);C(o%4===0&&o+i===t.byteLength&&r(i-4)===5130562,"BIN chunk");let s;try{let h=new TextDecoder("utf-8",{fatal:!0});s=JSON.parse(h.decode(new Uint8Array(e,20,n)))}catch{C(!1,"JSON chunk","invalid UTF-8 or JSON")}Ln(s,"document");let a=je(s.asset,"asset");C(a.version==="2.0"&&Re(a.minVersion,"2.0")==="2.0","asset.version","expected 2.0"),Vr(s,["cameras"],"document");let c=el(s);C(He(s.buffers,"buffers").length===1,"buffers","expected exactly one embedded buffer");let f=je(s.buffers[0],"buffers[0]");C(f.uri===void 0,"buffers[0].uri","external buffers unsupported");let l=Dt(f.byteLength,"buffers[0].byteLength",o);C(l>0&&o-l<=3,"BIN chunk","invalid buffer length");for(let h=l;h<o;h++)C(t.getUint8(i+h)===0,"BIN padding");let u=He(s.bufferViews,"bufferViews").map((h,d)=>{let p="bufferViews["+d+"]",{buffer:m,byteLength:y,byteOffset:x=0,byteStride:g,target:v}=je(h,p);return C(m===0&&Dt(y,p)>0&&Dt(x,p)+y<=l,p,"buffer view out of bounds"),g!==void 0&&C(Dt(g,p,252)>=4&&g%4===0,p+".byteStride"),C(v===void 0||v===34962||v===34963,p+".target"),{data:new DataView(t.buffer,i+x,y),byteStride:g,target:v}});return{doc:s,views:u,definitions:c}}function $f(e,t,r,n){let i=192*cr;function o(x,g){return i-=x.BYTES_PER_ELEMENT*g,C(i>=0,"geometry","decoded geometry exceeds 192 MiB"),new x(g)}let s=He(e.accessors,"accessors").map((x,g)=>{let v="accessors["+g+"]",{type:w,count:b,componentType:E,normalized:M=!1,byteOffset:T=0,bufferView:R}=je(x,v);Vr(x,["sparse"],v);let{data:I,byteStride:_,target:F}=Pe(t,R,v+".bufferView"),A=w==="SCALAR"&&E!==5126,U=w==="VEC2",N=w==="SCALAR"?1:U?2:w==="VEC4"?4:w==="MAT4"?16:3,L=E===5121||E===5123,k=w==="VEC4"&&L&&M===!1;C(A?(L||E===5125)&&M===!1:["SCALAR","VEC2","VEC3","VEC4","MAT4"].includes(w)&&(E===5126&&M===!1||k||(U||w==="VEC4")&&L&&M===!0),v,"unsupported accessor type or normalization"),C(F===void 0||F===(A?34963:34962),v,"wrong bufferView target");let P=E===5121?1:E===5123?2:4,S=_===void 0?P*N:_;C(Dt(b,v)>0&&Dt(T,v)%P===0&&(I.byteOffset+T)%P===0,v,"invalid count or alignment"),C(A?_===void 0:S%4===0&&T%4===0,v,"invalid byteStride or attribute alignment"),C(S>=N*P&&T+(b-1)*S+N*P<=I.byteLength,v,"accessor out of bounds"),x.min!==void 0&&Rt(x.min,N,v+".min"),x.max!==void 0&&Rt(x.max,N,v+".max");let z=o(A?P===4?Uint32Array:Uint16Array:k?P===1?Uint8Array:Uint16Array:Float32Array,b*N),D=2**(8*P)-1,B=-1;for(let O=0,X=0;O<b;O++){let ee=T+O*S;for(let pe=0;pe<N;pe++){let ue=ee+pe*P,Q=E===5126?I.getFloat32(ue,!0):P===4?I.getUint32(ue,!0):P===2?I.getUint16(ue,!0):I.getUint8(ue);C(Number.isFinite(Q),v,"non-finite component"),A&&C(Q!==D,v,"invalid primitive restart index"),(A||k)&&(B=Math.max(B,Q)),z[X++]=M?Q/D:Q}}return{type:w,count:b,out:z,max:B,index:A,joint:k,normalized:M,target:F,byteStride:_}}),a=new Set,c=new Set,f=new Set,l=new Set,u=16e6,h=384*cr,d=new Map,p={color:[1,1,1],opacity:1,alphaMode:"OPAQUE",alphaCutoff:.5,metallic:1,roughness:1};function m(x,g){je(x,g),C(Re(x.mode,4)===4,g+".mode","only TRIANGLES supported");let v=je(x.attributes,g+".attributes");for(let N of Object.keys(v))C(["POSITION","NORMAL","TANGENT","TEXCOORD_0","JOINTS_0","WEIGHTS_0"].includes(N),g+"."+N,"unsupported vertex attribute");let w=Pe(s,v.POSITION,g+".POSITION");C(w.type==="VEC3"&&w.count>=3,g+".POSITION","expected at least three VEC3 positions");let b=x.material===void 0?p:Pe(r,x.material,g+".material");C(!n.has(b)||v.TEXCOORD_0!==void 0,g,"texture requires TEXCOORD_0");let E=v.NORMAL===void 0?null:Pe(s,v.NORMAL,g+".NORMAL"),M=v.TANGENT===void 0?null:Pe(s,v.TANGENT,g+".TANGENT"),T=v.TEXCOORD_0===void 0?null:Pe(s,v.TEXCOORD_0,g+".TEXCOORD_0"),R=x.indices===void 0?null:Pe(s,x.indices,g+".indices");if(E&&(C(E.type==="VEC3"&&E.count===w.count,g+".NORMAL"),!a.has(E))){let N=E.out;for(let L=0;L<N.length;L+=3)C(Math.abs(N[L]*N[L]+N[L+1]*N[L+1]+N[L+2]*N[L+2]-1)<.004,g+".NORMAL","expected unit normals");a.add(E)}if(M&&(C(E&&M.type==="VEC4"&&!M.normalized&&!M.joint&&M.count===w.count,g+".TANGENT","expected NORMAL and a float VEC4 tangent per vertex"),!c.has(M))){let N=M.out;for(let L=0;L<N.length;L+=4)C(Math.abs(Math.hypot(N[L],N[L+1],N[L+2])-1)<=.001&&Math.abs(N[L+3])===1,g+".TANGENT","expected unit tangents with handedness +1 or -1");c.add(M)}T&&C(T.type==="VEC2"&&T.count===w.count,g+".TEXCOORD_0"),R&&C(R.index&&R.max<w.count,g+".indices","invalid index"),C((R?R.count:w.count)%3===0,g,"incomplete triangle");let I;if(v.JOINTS_0!==void 0||v.WEIGHTS_0!==void 0){let N=Pe(s,v.JOINTS_0,g+".JOINTS_0"),L=Pe(s,v.WEIGHTS_0,g+".WEIGHTS_0");if(C(N.joint&&N.count===w.count,g+".JOINTS_0","expected unsigned byte or short VEC4 per vertex"),C(L.type==="VEC4"&&!L.joint&&L.count===w.count,g+".WEIGHTS_0","expected float or normalized unsigned VEC4 per vertex"),!f.has(L)){let P=L.out;for(let S=0;S<P.length;S+=4){let z=P[S]+P[S+1]+P[S+2]+P[S+3];C(P[S]>=0&&P[S+1]>=0&&P[S+2]>=0&&P[S+3]>=0&&Math.max(P[S],P[S+1],P[S+2],P[S+3])<=1&&Math.abs(z-1)<(L.normalized?1e-6:.001),g+".WEIGHTS_0","expected nonnegative weights summing to one")}f.add(L)}let k=v.JOINTS_0+"/"+v.WEIGHTS_0;if(!l.has(k)){u-=w.count,C(u>=0,g,"skin accessor pairs exceed 16000000 vertices");let P=L.out,S=N.out;for(let z=0;z<P.length;z+=4)for(let D=z+1;D<z+4;D++)if(P[D])for(let B=z;B<D;B++)P[B]&&S[B]===S[D]&&C(!1,g+".JOINTS_0","duplicate nonzero joint influence at vertex "+z/4);l.add(k)}I={jointIndices:N.out,weights:L.out,max:N.max}}let _=[v.POSITION,v.NORMAL,v.TANGENT,v.TEXCOORD_0,x.indices].join("/"),F=d.get(_);if(!F){let N=R?R.out:o(w.count<=65535?Uint16Array:Uint32Array,w.count);if(!R)for(let L=0;L<N.length;L++)N[L]=L;F={positions:w.out,indices:N},E&&(F.normals=E.out),M&&(F.tangents=M.out),T&&(F.uvs=T.out),h-=F.positions.byteLength+F.indices.byteLength+(F.normals?.byteLength??0)+(F.tangents?.byteLength??0)+(F.uvs?.byteLength??0),C(h>=0,g,"distinct mesh layouts exceed 384 MiB"),d.set(_,F)}let A=He(Re(x.targets,[]),g+".targets");C(A.length<=64&&(x.targets===void 0||A.length),g+".targets","expected 1 to 64 morph targets");let U=A.map((N,L)=>{let k=g+".targets["+L+"]",P=Object.keys(je(N,k));C(P.length,k,"empty morph target");let S={};for(let z of P){C(["POSITION","NORMAL","TANGENT"].includes(z)&&v[z]!==void 0,k,"unsupported or missing base attribute "+z);let D=Pe(s,N[z],k+"."+z);C(D.type==="VEC3"&&D.count===w.count,k,"expected a VEC3 morph delta per vertex"),S[z.toLowerCase()+"s"]=D.out}return S});return{mesh:F,material:b,influences:I,deltas:U}}return{layouts:He(e.meshes,"meshes").map((x,g)=>{let v="meshes["+g+"]";je(x,v);let w=He(x.primitives,v+".primitives");C(w.length,v,"empty mesh");let b=w.map((T,R)=>m(T,v+".primitives["+R+"]")),E=-1;for(let T of b){if(!T.influences){E=null;break}E=Math.max(E,T.influences.max)}let M=b[0].deltas.length;return C(b.every(T=>T.deltas.length===M),v,"inconsistent morph target count"),x.weights!==void 0&&(C(M,v+".weights","missing morph targets"),Rt(x.weights,M,v+".weights")),{parts:b,maxJoint:E,width:M,weights:x.weights}}),accessors:s}}function Kf(e,t,r){let n=e.byteLength;if(t==="image/png")return C(n>=33&&e.getUint32(0)===2303741511&&e.getUint32(4)===218765834&&e.getUint32(8)===13&&e.getUint32(12)===1229472850,r,"invalid PNG header"),[e.getUint32(16),e.getUint32(20)];C(t==="image/jpeg"&&n>4&&e.getUint16(0)===65496,r,"expected embedded PNG or JPEG");for(let i=2;i+4<n;){for(C(e.getUint8(i++)===255,r,"invalid JPEG marker");i<n&&e.getUint8(i)===255;)i++;if(i+3>n)break;let o=e.getUint8(i++),s=e.getUint16(i);if(C(s>=2&&i+s<=n,r,"invalid JPEG segment"),o===192||o===193||o===194)return C(s>=8,r,"invalid JPEG frame"),[e.getUint16(i+5),e.getUint16(i+3)];if(o===218||o===217)break;i+=s}C(!1,r,"unsupported JPEG frame")}function Zf(e,t,r){let n=33554432,i=128*cr,o=He(Re(e.images,[]),"images").map((l,u)=>{let h="images["+u+"]",{bufferView:d,mimeType:p,uri:m}=je(l,h);C(m===void 0,h,"image URIs unsupported"),C(r,h,"embedded textures require async loadModel()");let{data:y,byteStride:x,target:g}=Pe(t,d,h+".bufferView");C(x===void 0&&g===void 0,h,"invalid image bufferView"),i-=y.byteLength,C(i>=0,h,"encoded images exceed 128 MiB");let[v,w]=Kf(y,p,h);return n-=v*w,C(v&&w&&v<=8192&&w<=8192&&n>=0,h,"image dimensions exceed limits"),{data:y,width:v,height:w,mimeType:p,path:h,id:u}}),s=He(Re(e.samplers,[]),"samplers");s.forEach((l,u)=>{let h="samplers["+u+"]";je(l,h),C(Re(l.wrapS,10497)===10497&&Re(l.wrapT,10497)===10497&&Re(l.minFilter,9987)===9987&&Re(l.magFilter,9729)===9729,h,"unsupported sampler; expected repeat and linear mipmapped filtering")});let a=He(Re(e.textures,[]),"textures").map((l,u)=>{let h="textures["+u+"]";return je(l,h),l.sampler!==void 0&&Pe(s,l.sampler,h+".sampler"),Pe(o,l.source,h+".source")}),c=new Map;return{materials:He(Re(e.materials,[]),"materials").map((l,u)=>{let h="materials["+u+"]";je(l,h);let{alphaMode:d="OPAQUE",alphaCutoff:p=.5}=l;C(["OPAQUE","MASK","BLEND"].includes(d),h+".alphaMode","expected OPAQUE, MASK or BLEND"),C(Number.isFinite(p)&&p>=0&&p<=1,h+".alphaCutoff","expected a number in [0, 1]");let m=je(Re(l.pbrMetallicRoughness,{}),h+".pbrMetallicRoughness"),y=Rt(Re(m.baseColorFactor,[1,1,1,1]),4,h+".baseColorFactor",!0),[x,g]=Rt([Re(m.metallicFactor,1),Re(m.roughnessFactor,1)],2,h+".metallicFactor/roughnessFactor",!0),v=Rt(Re(l.emissiveFactor,[0,0,0]),3,h+".emissiveFactor",!0),w=Re(l.doubleSided,!1);C(typeof w=="boolean",h+".doubleSided");let b={color:y.slice(0,3),opacity:y[3],alphaMode:d,alphaCutoff:p,metallic:x,roughness:g,emissive:v,doubleSided:w},E=[];for(let[M,T]of[[m,"baseColorTexture"],[m,"metallicRoughnessTexture"],[l,"normalTexture"],[l,"occlusionTexture"],[l,"emissiveTexture"]]){if(M[T]===void 0)continue;let R=h+"."+T,I=je(M[T],R);if(C(Re(I.texCoord,0)===0,R,"only TEXCOORD_0 is supported"),T==="normalTexture"){let _=Re(I.scale,1);C(Number.isFinite(_)&&Number.isFinite(Math.fround(_)),R+".scale"),b.normalScale=_}if(T==="occlusionTexture"){let _=Re(I.strength,1);C(Number.isFinite(_)&&_>=0&&_<=1,R+".strength"),b.occlusionStrength=_}E.push({key:T,image:Pe(a,I.index,R+".index")})}return E.length&&c.set(b,E),b}),bindings:c}}function Jf(e,t){if(e.matrix===void 0){let d=Rt(Re(e.translation,[0,0,0]),3,t+".translation"),p=Rt(Re(e.scale,[1,1,1]),3,t+".scale"),m=Rt(Re(e.rotation,[0,0,0,1]),4,t+".rotation");return C(p.every(y=>Math.fround(y)!==0),t+".scale","zero scale"),C(Math.abs(Math.hypot(...m)-1)<.001,t+".rotation","expected unit quaternion"),{position:d,scale:p,rotation:m}}Vr(e,["translation","rotation","scale"],t+".matrix");let r=Rt(e.matrix,16,t+".matrix");C(r[3]===0&&r[7]===0&&r[11]===0&&r[15]===1,t+".matrix","expected affine transform");let n=[0,4,8].map(d=>Math.hypot(r[d],r[d+1],r[d+2]));C(n.every(d=>Math.fround(d)>0&&Number.isFinite(Math.fround(d))),t+".matrix","invalid scale");let i=n.map((d,p)=>r.slice(4*p,4*p+3).map(m=>m/d)),o=(d,p)=>d[0]*p[0]+d[1]*p[1]+d[2]*p[2],[s,a,c]=i;C(Math.max(Math.abs(o(s,a)),Math.abs(o(s,c)),Math.abs(o(a,c)))<1e-5,t+".matrix","shear unsupported");let f=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(o(s,f)<0){n[0]*=-1;for(let d=0;d<3;d++)s[d]*=-1}let l=s[0]+a[1]+c[2],u;if(l>0)u=[a[2]-c[1],c[0]-s[2],s[1]-a[0],1+l];else{let d=s[0]>=a[1]&&s[0]>=c[2]?0:a[1]>=c[2]?1:2,p=(d+1)%3,m=(d+2)%3;u=[0,0,0,i[p][m]-i[m][p]],u[d]=1+2*i[d][d]-l,u[p]=i[d][p]+i[p][d],u[m]=i[d][m]+i[m][d]}let h=Math.hypot(...u);return{position:r.slice(12,15),scale:n,rotation:u.map(d=>d/h)}}function Qf(e,t,r){let n=new Set;return He(Re(e.skins,[]),"skins").map((i,o)=>{let s="skins["+o+"]",{joints:a,skeleton:c,inverseBindMatrices:f}=je(i,s);C(He(a,s+".joints").length>0&&a.length<=65536&&new Set(a).size===a.length,s+".joints","expected 1 to 65536 unique joints");let l=Pe(t,a[0],s+".joints"),u=Pe(t,Re(c,l.root),s+".skeleton");for(let d of a){let p=Pe(t,d,s+".joints");C(p.start>=u.start&&p.start<u.end,s+".skeleton","joints must share a common root under the skeleton")}let h;if(f!==void 0){let d=s+".inverseBindMatrices",p=Pe(r,f,d);if(C(p.type==="MAT4"&&p.count>=a.length&&p.target===void 0&&p.byteStride===void 0,d,"expected tightly packed float MAT4 per joint"),!n.has(p)){try{xi(p.out)}catch(m){throw new Error("GLB "+d+": "+m.message,{cause:m})}n.add(p)}h=p.out.subarray(0,16*a.length)}return{root:l.root,joints:a,inverseBindMatrices:h}})}var ar="KHR_lights_punctual";function Os(e,t){let r=e.extensions;if(r===void 0)return;let n=Object.keys(Ln(r,t+".extensions"));return C(n.length===1&&n[0]===ar,t+".extensions","unsupported extensions"),je(r[ar],t+".extensions."+ar)}function el(e){for(let i of["extensionsUsed","extensionsRequired"]){if(e[i]===void 0)continue;let o=He(e[i],i);C(o.length===1&&o[0]===ar,i,"unsupported or duplicate extension")}let t=Os(e,"document");if(!t&&!e.extensionsUsed&&!e.extensionsRequired)return[];C(e.extensionsUsed!==void 0,"extensionsUsed","missing "+ar);let r="extensions."+ar+".lights",n=He(t?.lights,r);return C(n.length,r,"empty light list"),n.map((i,o)=>{let s=r+"["+o+"]",{type:a,color:c=[1,1,1],intensity:f=1,range:l,spot:u}=je(i,s);C(["directional","point","spot"].includes(a),s+".type"),Rt(c,3,s+".color",!0),C(Number.isFinite(f)&&Number.isFinite(Math.fround(f))&&f>=0,s+".intensity");let h={type:a,color:c,intensity:f};if(l!==void 0&&(C(a!=="directional"&&Number.isFinite(l)&&Number.isFinite(Math.fround(l))&&Math.fround(l)>0,s+".range"),h.range=l),a==="spot"){let{innerConeAngle:d=0,outerConeAngle:p=Math.PI/4}=je(u,s+".spot");C(Number.isFinite(d)&&Number.isFinite(p)&&d>=0&&d<p&&p<=Math.PI/2,s+".spot","expected 0 <= innerConeAngle < outerConeAngle <= pi/2"),h.innerConeAngle=d,h.outerConeAngle=p}else Vr(i,["spot"],s);return h})}function tl(e,t,r,n,i){let o=[],s=He(e.nodes,"nodes"),a=new Int32Array(s.length).fill(-1),c=s.map((A,U)=>{let N="nodes["+U+"]";Vr(Ln(A,N),["camera"],N);let L=Os(A,N),k=L&&Pe(i,L.light,N+".extensions."+ar+".light"),P=A.mesh===void 0?null:Pe(t,A.mesh,N+".mesh");A.weights!==void 0&&(C(P?.width,N+".weights","missing morph targets"),Rt(A.weights,P.width,N+".weights"));let S=He(Re(A.children,[]),N+".children");for(let z of S)Dt(z,N+".children",s.length-1),C(a[z]===-1,N+".children","multiple parents or repeated child"),a[z]=U;return{layout:P,children:S,light:k,trs:Jf(A,N)}}),f=[];for(let A=0;A<c.length;A++)a[A]===-1&&f.push(A);let l=f.slice(),u=[];for(;l.length;){let A=l.pop(),U=c[A];U.root=a[A]===-1?A:c[a[A]].root,U.start=u.length,U.end=u.push(A);for(let N of U.children)l.push(N)}for(let A of u.reverse())if(a[A]!==-1){let U=c[a[A]];U.end=Math.max(U.end,c[A].end)}C(u.length===c.length,"nodes","cycle in hierarchy");let h=Qf(e,c,r),d=new Map;c.forEach((A,U)=>{if(e.nodes[U].skin===void 0)return;let N="nodes["+U+"].skin",L=Pe(h,e.nodes[U].skin,N);C(A.layout&&A.layout.maxJoint!==null,N,"skin requires a mesh with JOINTS_0 and WEIGHTS_0 for every primitive"),C(A.layout.maxJoint<L.joints.length,N,"JOINTS_0 index out of range"),A.skin=L,d.has(A.root)||d.set(A.root,new Set),d.get(A.root).add(L.root)});let p=1e6,m=He(Re(e.scenes,[{nodes:f}]),"scenes").map((A,U)=>{let N="scenes["+U+"]",L=He(Re(je(A,N).nodes,[]),N+".nodes"),k=new Set;for(let P of L)Dt(P,N+".nodes",c.length-1),C(a[P]===-1&&!k.has(P),N,"expected unique root nodes"),k.add(P);for(let P of L){let S=d.get(P);if(S){C((p-=S.size)>=0,N,"too many skin dependencies");for(let z of S)C(k.has(z),N,"skin joints outside scene")}}return L});e.scene!==void 0&&Dt(e.scene,"scene",m.length-1);let y=Pe(m,Re(n,Re(e.scene,0)),"sceneIndex"),x=Array(c.length).fill(null),g=y.slice().reverse(),v=[],w=[],b=new Map,E=1e6,M=16e6,T=384*cr,R=1e6,I=65536,_=384*cr;function F(A,U,N,L,k,P){let{mesh:S,material:z,influences:D}=L,B={id:A,parent:U,...N,mesh:S,material:z};if(v.push(B),P){let ee=S.positions.length/3;E-=ee,M-=ee*L.deltas.length,T-=S.indices.byteLength+(S.uvs?.byteLength??0)+2*(S.positions.byteLength+(S.normals?.byteLength??0)+(S.tangents?.byteLength??0)),C(E>=0&&M>=0&&T>=0,A,"expanded morph exceeds scene limits"),P.parts.push({spec:B,deltas:L.deltas})}if(!k)return;R-=S.positions.length/3,I-=k.joints.length,_-=S.positions.byteLength+(S.normals?.byteLength??0)+(S.tangents?.byteLength??0)+(S.uvs?.byteLength??0)+S.indices.byteLength,C(R>=0&&I>=0&&_>=0,A,"expanded skin exceeds scene limits");let{jointIndices:O,weights:X}=D;w.push({id:A,skin:k,jointIndices:O,weights:X})}for(;g.length;){let A=g.pop(),{layout:U,children:N,trs:L,skin:k,light:P}=c[A],S=U?.parts??[],z=x[A]="node_"+A;P&&o.push({...P,node:z});let D=a[A]<0?null:x[a[A]];C(v.length+1+(S.length>1?S.length:0)<=1e5,"nodes","expanded scene exceeds 100000 nodes");let B;U?.width&&(B={parts:[],weights:e.nodes[A].weights??U.weights,width:U.width},b.set(z,B)),S.length===1?F(z,D,L,S[0],k,B):(v.push({id:z,parent:D,...L}),S.forEach((O,X)=>F(z+"_primitive_"+X,z,{},O,k,B)));for(let O=N.length-1;O>=0;O--)g.push(N[O])}return{specs:v,nodeIds:x,lights:o,skinBindings:w,morphs:b}}function Gs(e,t,r){let{sceneIndex:n}=je(t,"options"),{doc:i,views:o,definitions:s}=Yf(e),{materials:a,bindings:c}=Zf(i,o,r),{layouts:f,accessors:l}=$f(i,o,a,c),u=tl(i,f,l,n,s);return{...u,animations:nl(i,l,u.nodeIds,f),bindings:c}}function rl({spec:e,deltas:t}){let r=e.mesh,n=e.mesh={...r,revision:0},i=[];for(let o of["positions","normals","tangents"]){let s=r[o];if(!s||!t.some(c=>c[o]))continue;let a=n[o]=s.slice();i.push({name:o,source:s,output:a,next:s.slice(),offsets:t.map(c=>c[o])})}return{id:e.id,mesh:n,streams:i}}function Ds(e,t){e.changed=!1;for(let{name:r,source:n,output:i,next:o,offsets:s}of e.streams){let a=r==="tangents"?4:3;for(let c=0,f=0;c<n.length;c+=a,f+=3){let l=n[c],u=n[c+1],h=n[c+2];for(let d=0;d<t.length;d++){let p=s[d],m=t[d];!p||!m||(l+=p[f]*m,u+=p[f+1]*m,h+=p[f+2]*m)}if(r!=="positions"){let d=Math.hypot(l,u,h);d?(l/=d,u/=d,h/=d):(l=n[c],u=n[c+1],h=n[c+2])}o[c]=l,o[c+1]=u,o[c+2]=h;for(let d=c;d<c+3;d++){if(!Number.isFinite(o[d]))throw RangeError("Morph outside float32 range");o[d]!==i[d]&&(e.changed=!0)}}}}function Cs(e){e.weights.set(e.next);for(let t of e.parts)if(t.changed){for(let r of t.streams)r.output.set(r.next);t.mesh.revision++,t.changed=!1}}var Pi=class extends lt{#e=new Map;constructor(t){super();for(let[r,{parts:n,width:i,weights:o}]of t){let s={parts:n.map(rl),weights:new Float32Array(i),next:new Float32Array(i)};if(o){s.next.set(o);for(let a of s.parts)Ds(a,s.next);Cs(s)}this.#e.set(r,s)}}get(t){let r=super.get(t),n=this.#e.get(t);return n&&(r.weights=n.weights.slice()),r}[jr](t,r){let n=this.#e.get(t);if(!n||!(Array.isArray(r)||r instanceof Float32Array||r instanceof Float64Array)||r.length!==n.weights.length)throw RangeError("Invalid morph weights for "+t);let i=n.ready;for(let o=0;o<r.length;o++){let s=r[o];if(!Number.isFinite(s)||!Number.isFinite(Math.fround(s)))throw RangeError("Invalid morph weight");n.next[o]!==Math.fround(s)&&(i=!1)}for(let o of n.parts)if(!this.has(o.id)||super.get(o.id).mesh!==o.mesh)throw RangeError("Missing morph primitive "+o.id);if(!i){if(n.ready=!1,n.next.set(r),n.weights.every((o,s)=>o===n.next[s]))for(let o of n.parts)o.changed=!1;else for(let o of n.parts)Ds(o,n.next);n.ready=!0}return n}set(t,r){if(!r||!Object.hasOwn(r,"weights"))return super.set(t,r);let{weights:n,...i}=r;if(Object.hasOwn(i,"mesh"))throw TypeError("Cannot replace mesh and morph weights together");let o=this[jr](t,n);super.set(t,i);for(let s of o.parts)s.changed&&super.set(s.id,{mesh:s.mesh});return Cs(o),this}remove(t){super.remove(t);for(let r of this.#e.keys())this.has(r)||this.#e.delete(r);return this}};function js({specs:e,nodeIds:t,lights:r,animations:n,skinBindings:i,morphs:o},s){let a=o.size?new Pi(o):new lt;for(let c of e)a.add(c);for(let{id:c,skin:f,jointIndices:l,weights:u}of i)a.attachSkin(c,{joints:f.joints.map(h=>t[h]),inverseBindMatrices:f.inverseBindMatrices,jointIndices:l,weights:u});return a.update(),{scene:a,nodeIds:t,lights:r,animations:n,dispose:s}}function Vs(e,t={}){return js(Gs(e,t,!1),()=>{})}async function Pn(e,t={}){let r=Gs(e,t,!0),n=new Map;function i(){for(let o of n.values())o.close();n.clear()}try{let o=new Map;for(let{material:s}of r.specs)for(let{image:a}of r.bindings.get(s)??[])o.has(a)||(C(typeof globalThis.createImageBitmap=="function",a.path,"createImageBitmap unavailable"),o.set(a,new Blob([a.data],{type:a.mimeType})));for(let[s,a]of o){let c=await globalThis.createImageBitmap(a,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(f=>{throw new Error("GLB "+s.path+": image decode failed",{cause:f})});n.set(s.id,c),C(c.width===s.width&&c.height===s.height,s.path,"decoded dimensions differ from header")}for(let[s,a]of r.bindings)for(let{key:c,image:f}of a)n.has(f.id)&&(s[c]=n.get(f.id));return js(r,i)}catch(o){throw i(),o}}function nl(e,t,r,n){let i=[],o=1e6,s=16384;for(let[a,c]of He(Re(e.animations,[]),"animations").entries()){let f="animations["+a+"]",{name:l="",samplers:u,channels:h}=je(c,f);C(typeof l=="string",f+".name"),C(He(h,f+".channels").length>0&&(s-=h.length)>=0,f+".channels","expected 1 to 16384 total channels");let d=He(u,f+".samplers").map((y,x)=>{let g=f+".samplers["+x+"]",{input:v,output:w,interpolation:b="LINEAR"}=je(y,g);C(["LINEAR","STEP","CUBICSPLINE"].includes(b),g,"unsupported interpolation");let E=Pe(t,v,g+".input"),M=Pe(t,w,g+".output");return C(E.type==="SCALAR"&&!E.index&&E.target===void 0&&E.byteStride===void 0,g,"expected tightly packed float times"),C((M.type==="VEC3"||M.type==="VEC4"||M.type==="SCALAR")&&!M.index&&!M.joint&&!M.normalized&&M.target===void 0&&M.byteStride===void 0&&(M.type==="SCALAR"?M.count%(E.count*(b==="CUBICSPLINE"?3:1))===0:E.count*(b==="CUBICSPLINE"?3:1)===M.count),g,"invalid animation output type or count for interpolation"),{times:E.out,values:M.out,interpolation:b,scalar:M.type==="SCALAR"}}),p=[],m=[];for(let[y,x]of h.entries()){let g=f+".channels["+y+"]",{sampler:v,target:w}=je(x,g),b=Pe(d,v,g+".sampler"),{node:E,path:M}=je(w,g+".target"),T=Pe(e.nodes,E,g+".target.node");C(T.matrix===void 0,g,"animated node must use TRS"),C(["translation","rotation","scale","weights"].includes(M),g+".target.path","unsupported animation path");let R=b.times.length*(b.interpolation==="CUBICSPLINE"?3:1),I=M==="weights",_=I?n[T.mesh]?.width:M==="rotation"?4:3;C(!I||_,g+".target.path","missing morph targets"),C(I===b.scalar&&b.values.length===R*_,g,"wrong output width"),C((o-=I?b.values.length:R)>=0,g,"animation exceeds 1000000 keys"),(r[E]===null?m:p).push({...b,node:"node_"+E,path:M==="translation"?"position":M})}try{m.length&&new Kt(m,{name:l}),p.length&&i.push(new Kt(p,{name:l}))}catch(y){throw new Error("GLB "+f+": "+y.message,{cause:y})}}return i}function Ut(e,t,r,n){if(!Number.isSafeInteger(e)||e<t||e>r)throw new RangeError(n+" must be an integer in ["+t+", "+r+"]");return e}function Xr(e,t){if(!e||typeof e!="object"||![Object.prototype,null].includes(Object.getPrototypeOf(e)))throw new TypeError(t+" must be an object");return e}function zi(e){if(typeof e!="string"||!e.trim()||e.length>64||e in Object.prototype||e==="prototype")throw new TypeError("Invalid action name");return e}function zn(e){if(!Number.isFinite(e))throw new TypeError("Expected finite action value");return Math.max(-1,Math.min(1,e))}function Xs(e){let t={},r=Object.keys(Xr(e,"Actions"));Ut(r.length,0,32,"Action count");for(let n of r){let i=zn(e[zi(n)]);t[n]=(Math.sign(i)*Math.round(Math.abs(i)*32767)||0)/32767}return Object.freeze(t)}function il(e,t){let{version:r,ticks:n,names:i,data:o}=Xr(e,"Replay");if(r!==1||e.hz!==t)throw new TypeError("Incompatible replay version or tick rate");if(Ut(n,0,216e3,"Replay ticks"),!Array.isArray(i)||!Array.isArray(o))throw new TypeError("Invalid replay arrays");Ut(i.length,0,32,"Replay channels");let s=[];for(let l of i){if(s.includes(zi(l)))throw new TypeError("Duplicate replay channel");s.push(l)}Ut(o.length,n,n*(1+2*s.length),"Replay data length");let a=new Int16Array(o.length),c=0;function f(l,u){let h=Ut(o[c],l,u,"Replay word "+c);return a[c++]=h,h}for(let l=0;l<n;l++){let u=f(0,s.length),h=0;for(let d=0;d<u;d++){let p=1<<f(0,s.length-1);if(h&p)throw new TypeError("Repeated action in replay tick");h|=p,f(-32767,32767)}}if(c!==o.length)throw new TypeError("Trailing replay data");return{tape:a,channels:s,ticks:n}}var Ur=class{#e;#t;#r;#n;#o=0;#s=0;#a=0;#m;#u;#f=[];#c=0;#h=0;#d=null;#l;#i=null;#p=0;#g;#y=null;#v=!1;#x=!1;#b=!1;#w=!1;constructor({step:t,render:r,hz:n,maxSteps:i=8,capacity:o=3600,playback:s,frames:a=globalThis}={}){if(typeof t!="function"||r!==void 0&&typeof r!="function")throw new TypeError("Expected step and optional render functions");if(this.#e=t,this.#t=r,this.#r=Ut(n===void 0?s?.hz??60:n,1,1e3,"hz"),this.#n=Ut(i,1,1e4,"maxSteps"),this.#m=Ut(o,0,216e3,"capacity"),this.#l=a,s!==void 0){let{tape:c,channels:f,ticks:l}=il(s,this.#r);this.#u=c,this.#f=f,this.#d=l}else this.#u=new Int16Array(Math.min(1024,o*65))}get tick(){return this.#o}get hz(){return this.#r}get alpha(){return this.#s}get dropped(){return this.#a}get running(){return this.#v}get paused(){return this.#x}get disposed(){return this.#w}get done(){return this.#d===this.#o}get truncated(){return this.#h<this.#o}#T(){if(this.#w)throw new Error("Runtime disposed")}#E(t){if(this.#o>=this.#m||this.truncated)return;let r=Object.keys(t),n=this.#c+1+2*r.length;if(n>this.#u.length){let o=new Int16Array(Math.min(this.#m*65,Math.max(n,2*this.#u.length)));o.set(this.#u),this.#u=o}let i=this.#c;this.#u[i++]=r.length;for(let o of r){let s=this.#f.indexOf(o);if(s<0){if(this.#f.length===32)return;s=this.#f.push(o)-1}this.#u[i++]=s,this.#u[i++]=Math.round(t[o]*32767)}this.#c=i,this.#h++}#A(){let t={},r=this.#c,n=this.#u[r++];for(let i=0;i<n;i++)t[this.#f[this.#u[r++]]]=this.#u[r++]/32767;return Object.freeze(t)}recording(){return this.#T(),{version:1,hz:this.#r,ticks:this.#h,names:this.#f.slice(),data:Array.from(this.#u.subarray(0,this.#c))}}advance(t,r={}){if(this.#T(),this.#b)throw new Error("Runtime cannot advance recursively");if(!Number.isFinite(t)||t<0||t>Number.MAX_SAFE_INTEGER/this.#r)throw new RangeError("Invalid elapsed seconds");if(this.#x||this.done)return 0;this.#b=!0;let n=this.#o,i=this.#p;try{let o=typeof r=="function",s=this.#d===null&&!o?Xs(r):null,a=this.#s+t*this.#r,c=Math.floor(a+1e-9);this.#s=Math.max(0,a-c);let f=Math.min(c,this.#n);this.#a+=(c-f)/this.#r;for(let l=0;l<f&&!this.done&&i===this.#p;l++){let u=this.#d!==null?this.#A():s??Xs(r(this.#o));if(i!==this.#p)break;this.#e(1/this.#r,u,this.#o),this.#w||(this.#d===null?this.#E(u):(this.#c+=1+2*this.#u[this.#c],this.#h++)),this.#o++}return this.done&&(this.#s=0),i===this.#p&&this.#t?.(this.#s),this.done&&this.stop(),this.#o-n}finally{this.#b=!1}}#F(){this.#p++,this.#y=null,this.#i!==null&&this.#l.cancelAnimationFrame(this.#i),this.#i=null}#R(){if(!this.#v||this.#x||this.#i!==null)return;let t=this.#p;try{this.#i=this.#l.requestAnimationFrame(r=>{if(t===this.#p){this.#i=null;try{if(!Number.isFinite(r))throw new RangeError("Invalid frame timestamp");let n=this.#y===null?0:Math.max(0,r-this.#y)*.001;this.#y=r,this.advance(n,this.#g)}catch(n){throw this.stop(),n}this.#R()}})}catch(r){throw this.stop(),r}}start(t){if(this.#T(),!(this.#v||this.done)){if(t!==void 0&&typeof t!="function")throw new TypeError("Expected an action provider");if(typeof this.#l?.requestAnimationFrame!="function"||typeof this.#l.cancelAnimationFrame!="function")throw new Error("Animation frames unavailable. Use advance() or supply frames.");this.#g=t,this.#v=!0,this.#R()}}stop(){this.#v=!1,this.#g=void 0,this.#F()}pause(){this.#T(),this.#x=!0,this.#F()}resume(){this.#T(),this.#x=!1,this.#R()}dispose(){this.#w||(this.stop(),this.#w=!0,this.#x=!1,this.#e=this.#t=this.#l=this.#u=null,this.#f=[])}};function qs({keys:e={},buttons:t={},axes:r={},touch:n={},target:i=globalThis.window,gamepad:o=0,deadzone:s=.15,preventDefault:a=!0}={}){if(!Number.isFinite(s)||s<0||s>=1)throw new RangeError("deadzone must be in [0, 1)");if(Ut(o,0,255,"Gamepad index"),typeof a!="boolean")throw new TypeError("Expected boolean preventDefault");let c=new Set,f=new Map,l={},u=[],h=i?.document,d=!1,p=!0;function m(F){let A=typeof F=="string"?{[F]:1}:Xr(F,"Binding"),U=Object.entries(A);if(!U.length)throw new TypeError("Empty action binding");for(let[N,L]of U)if(l[zi(N)]=0,zn(L)!==L)throw new RangeError("Action weight outside [-1, 1]");return U}function y(F,A=!1){let U=new Map;for(let[N,L]of Object.entries(Xr(F,"Bindings"))){if(!N.trim()||N.length>64)throw new TypeError("Invalid input code");if(A&&String(Ut(Number(N),0,255,"Control index"))!==N)throw new TypeError("Invalid control index");U.set(N,m(L))}return U}let x=y(e),g=y(t,!0),v=y(r,!0),w=Array.isArray(n)?n.map(({element:F,action:A})=>[F,m(A)]):Object.entries(Xr(n,"Touch targets")).map(([F,A])=>[A,m(F)]),b=new Map;for(let[F,A]of w){b.has(F)||b.set(F,[]);for(let U of A)b.get(F).push(U)}Ut(Object.keys(l).length,0,32,"Action count");function E(){c.clear();for(let[F,{element:A}]of f)try{A.hasPointerCapture?.(F)&&A.releasePointerCapture(F)}catch{}f.clear()}function M(){if(!d){d=!0,E();for(let[F,A,U]of u)F.removeEventListener(A,U);u.length=0}}function T(F,A,U){if(typeof F?.addEventListener!="function"||typeof F.removeEventListener!="function")throw new TypeError("Expected event target for "+A);F.addEventListener(A,U),u.push([F,A,U])}let R=()=>!d&&p&&!h?.hidden,I=F=>f.delete(F.pointerId);try{T(i,"blur",()=>{p=!1,E()}),T(i,"focus",()=>{p=!0}),h&&T(h,"visibilitychange",E),T(i,"keydown",F=>{!R()||!x.has(F.code)||F.defaultPrevented||F.ctrlKey||F.altKey||F.metaKey||F.target?.isContentEditable||F.target?.closest?.("input,select,textarea,button")||(a&&F.preventDefault(),F.repeat||c.add(F.code))}),T(i,"keyup",F=>c.delete(F.code)),T(i,"pointerup",I),T(i,"pointercancel",I);for(let[F,A]of b){T(F,"pointerdown",U=>{if(!(!R()||U.button!==0||f.size>=32)){a&&U.preventDefault(),f.set(U.pointerId,{element:F,pairs:A});try{F.setPointerCapture?.(U.pointerId)}catch{}}});for(let U of["pointerup","pointercancel","lostpointercapture"])T(F,U,I)}}catch(F){throw M(),F}function _(){let F={...l};if(!R())return F;function A(U,N){for(let[L,k]of U)F[L]+=N*k}for(let U of c)A(x.get(U),1);for(let{pairs:U}of f.values())A(U,1);if(g.size||v.size){let U;try{U=i.navigator?.getGamepads?.()?.[o]}catch{}if(U&&U.connected!==!1){for(let[N,L]of g){let k=U.buttons?.[N],P=k?.value??(k?.pressed?1:0);Number.isFinite(P)&&A(L,Math.max(0,zn(P)))}for(let[N,L]of v){let k=U.axes?.[N];Number.isFinite(k)&&Math.abs(k)>s&&A(L,Math.sign(k)*(Math.min(1,Math.abs(k))-s)/(1-s))}}}for(let U of Object.keys(F))F[U]=zn(F[U]);return F}return Object.assign(_,{dispose:M})}var Bn=class{#e=new Map;#t=0;#r;#n=Symbol();constructor(t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected a positive byte budget");this.#r=t}get bytes(){return this.#t}get size(){return this.#e.size}get budget(){return this.#r}has(t){return this.#e.has(t)}get(t){let r=this.#e.get(t);if(r)return this.#n!==t&&(this.#e.delete(t),this.#e.set(t,r),this.#n=t),r.resource}add(t,r,n,i){if(this.#e.has(t))throw Error("Resource already resident");if(r==null||typeof i!="function")throw TypeError("Expected a resource and a disposal callback");if(!Number.isSafeInteger(n)||n<1)throw RangeError("Expected a positive resource size");for(;this.size&&this.#t>this.#r-n;)this.delete(this.#e.keys().next().value);return this.#e.set(t,{resource:r,bytes:n,dispose:i}),this.#n=t,this.#t+=n,r}delete(t){let r=this.#e.get(t);return r?(this.#e.delete(t),(Object.is(this.#n,t)||this.#n===t)&&(this.#n=Symbol()),this.#t-=r.bytes,r.dispose(r.resource),!0):!1}clear(){let t=[];for(let r of[...this.#e.keys()])try{this.delete(r)}catch(n){t.push(n)}if(t.length)throw new AggregateError(t,"Resource disposal failed")}};function Se(e,t,r){if(e)return;let n=new TypeError(t+" "+r);throw n.path=t,n}function fr(e,t,r){Se(e&&typeof e=="object"&&!Array.isArray(e)&&[null,Object.prototype].includes(Object.getPrototypeOf(e)),t,"must be an object");for(let n of Object.keys(e))Se(r.includes(n),t+"."+n,"is unknown")}function lr(e,t,r=-1/0,n=1/0){return Se(Array.isArray(e)&&e.length===3&&Array.from(e).every(i=>Number.isFinite(i)&&Number.isFinite(Math.fround(i))&&i>=r&&i<=n),t,"must contain three valid components"),[...e]}function ol(e,t){return Se(typeof e=="string"&&e.trim().length>0&&e.length<=128,t,"must be a nonempty ID up to 128 characters"),e}function Dn(e,t,r){return Se(e.has(t),r,"references an unknown ID"),e.get(t)}function Bi(e,t,r,n){let i="$."+t,o=new Map;Se(Array.isArray(e)&&e.length<=r,i,"must be an array of at most "+r+" items");for(let s=0;s<e.length;s++){let a=e[s],c=i+"["+s+"]",f=ol(a?.id,c+".id");Se(!o.has(f),c+".id","is duplicated"),o.set(f,n(a,c))}return o}function sl(e){fr(e,"$.camera",["eye","target","up","near","far","fov"]);let t=lr(e.eye===void 0?[0,2,6]:e.eye,"$.camera.eye"),r=lr(e.target===void 0?[0,0,0]:e.target,"$.camera.target"),n=lr(e.up===void 0?[0,1,0]:e.up,"$.camera.up"),[i,o,s]=t.map((u,h)=>u-r[h]);Se(Math.hypot(i,o,s)>1e-6,"$.camera.eye","must differ from target"),Se(Math.hypot(o*n[2]-s*n[1],s*n[0]-i*n[2],i*n[1]-o*n[0])>1e-6,"$.camera.up","must be independent of view direction");let{near:a=.05,far:c=500,fov:f=Math.PI/3}=e;Se(Number.isFinite(a)&&a>0,"$.camera.near","must be positive"),Se(Number.isFinite(c)&&c>a,"$.camera.far","must be beyond near"),Se(Number.isFinite(f)&&f>0&&f<Math.PI,"$.camera.fov","must be in (0, pi) radians");let l={eye:t,target:r,up:n,near:a,far:c,fov:f};try{Bt(l,1)}catch(u){Se(!1,"$.camera",u.message)}return l}function Ws(e){fr(e,"$",["format","meshes","materials","nodes","camera","lights"]),Se(e.format==="ag-scene-1","$.format","must be ag-scene-1");let t=sl(e.camera===void 0?{}:e.camera),r=2e6,n=Bi(e.meshes,"meshes",4096,(p,m)=>{if(p.type==="box"){fr(p,m,["id","type","size"]);let g=lr(p.size===void 0?[1,1,1]:p.size,m+".size",1e-6);return Se((r-=24)>=0,m,"exceeds geometry budget"),xn(...g)}Se(p.type==="sphere",m+".type","must be box or sphere"),fr(p,m,["id","type","radius","segments"]);let{radius:y=1,segments:x=32}=p;return Se(Number.isFinite(y)&&y>=1e-6&&Number.isFinite(Math.fround(y)),m+".radius","must be positive"),Se(Number.isInteger(x)&&x>=4&&x<=128,m+".segments","must be an integer in [4,128]"),Se((r-=(x+1)**2)>=0,m,"exceeds geometry budget"),vn(y,x)}),i=Bi(e.materials===void 0?[]:e.materials,"materials",4096,(p,m)=>{fr(p,m,["id","color","metallic","roughness","emissive","doubleSided","alphaMode","opacity","alphaCutoff"]);let{id:y,...x}=p;p.color!==void 0&&(x.color=lr(p.color,m+".color",0,1)),p.emissive!==void 0&&(x.emissive=lr(p.emissive,m+".emissive",0));for(let g of["roughness","metallic","opacity","alphaCutoff"])p[g]!==void 0&&Se(Number.isFinite(p[g])&&p[g]>=0&&p[g]<=1,m+"."+g,"must be in [0,1]");return p.alphaMode!==void 0&&Se(["OPAQUE","MASK","BLEND"].includes(p.alphaMode),m+".alphaMode","must be OPAQUE, MASK or BLEND"),p.doubleSided!==void 0&&Se(typeof p.doubleSided=="boolean",m+".doubleSided","must be boolean"),x}),o=Bi(e.nodes,"nodes",1e5,(p,m)=>{fr(p,m,["id","parent","position","rotation","scale","visible","mesh","material","solid"]);let{mesh:y,material:x,solid:g=!1,...v}=p;return Se(typeof g=="boolean",m+".solid","must be boolean"),y!==void 0&&(v.mesh=Dn(n,y,m+".mesh")),x!==void 0&&(v.material=Dn(i,x,m+".material")),g&&Se(!!v.mesh,m+".mesh","is required on solid nodes"),{spec:v,path:m,solid:g,children:[]}}),s=[];for(let p of o.values()){let m=p.spec.parent;m==null?s.push(p):Dn(o,m,p.path+".parent").children.push(p)}let a=new lt,c=new $t;for(let p=0;p<s.length;p++){let{spec:m,path:y,children:x}=s[p];try{a.add(m)}catch(g){Se(!1,y,g.message)}for(let g of x)s.push(g)}if(s.length!==o.size){let p=new Set(s),m=Array.from(o.values()).find(y=>!p.has(y));Se(!1,m.path+".parent","belongs to a cycle or its descendants")}a.update();let f=e.lights===void 0?[]:e.lights;Se(Array.isArray(f)&&f.length<=16,"$.lights","must be an array of at most 16 lights");let l=Array.from(f,(p,m)=>{let y="$.lights["+m+"]";fr(p,y,["type","node","position","direction","color","intensity","range","innerConeAngle","outerConeAngle"]),p.node!==void 0&&Dn(o,p.node,y+".node");let x={...p};for(let g of["position","direction","color"])p[g]!==void 0&&(x[g]=lr(p[g],y+"."+g));try{Fn([x])}catch(g){Se(!1,y,g.message)}return x}),u=s.filter(p=>p.solid).map(p=>p.spec.id),h=new WeakMap;function d(){let p=[];for(let m of u){if(!a.has(m))continue;let{mesh:y}=a.get(m);if(!y)continue;let x=a.worldMatrix(m),g=h.get(y);if(!g){let M=[1/0,1/0,1/0],T=[-1/0,-1/0,-1/0];y.positions.forEach((R,I)=>{let _=I%3;M[_]=Math.min(M[_],R),T[_]=Math.max(T[_],R)}),g={center:M.map((R,I)=>(R+T[I])/2),half:M.map((R,I)=>(T[I]-R)/2)},h.set(y,g)}let{center:v,half:w}=g,b=[],E=[];for(let M=0;M<3;M++){let T=x[12+M]+x[M]*v[0]+x[M+4]*v[1]+x[M+8]*v[2],R=Math.abs(x[M])*w[0]+Math.abs(x[M+4])*w[1]+Math.abs(x[M+8])*w[2];b.push(T-R),E.push(T+R),Se(Number.isFinite(b[M])&&Number.isFinite(E[M])&&b[M]<E[M],o.get(m).path,"has unrepresentable collision bounds")}p.push({id:m,min:b,max:E})}c.clear();for(let m of p)c.add(m)}return d(),{scene:a,physics:c,camera:t,lights:l,rebuildColliders:d}}function Di({targetFPS:e=60,minScale:t=.5,maxScale:r=1,initialScale:n=r,maxPixels:i=2073600,maxDPR:o=2}={}){function s(b,E){if(!Number.isFinite(b)||b<=0)throw new RangeError(E+" must be finite and positive");return b}let a=1e3/s(e,"targetFPS");if(!Number.isFinite(a)||a>1e3)throw new RangeError("targetFPS must be at least 1");if(s(o,"maxDPR"),!Number.isSafeInteger(i)||i<1)throw new RangeError("maxPixels must be a positive safe integer");if(s(t,"minScale")>s(r,"maxScale"))throw new RangeError("minScale exceeds maxScale");let c,f,l,u,h,d,p,m,y;function x(){d=p=y=0,m=1/0}function g(b=n){if(s(b,"scale"),b<t||b>r)throw new RangeError("scale outside governor limits");c=b,f=l=u=0,h=1200,x()}g();function v(b){if(!Number.isFinite(b)||b<=0)return!1;if(b>=Math.max(250,8*a))return g(c),!1;if(b=Math.min(b,4*a),p+=b,m=Math.min(m,b),y=Math.max(y,b),++d<8)return!1;let E=(p-m-y)/6;x();let M=E*8;f=f?f+(E-f)*(1-Math.exp(-M/200)):E;let T=Math.min(E,f)/a,R=Math.max(E,f)<=a*1.035;if(l=T>1.13?l+Math.min(160,M):0,u=R?u+M:0,l>=280&&c>t)c=Math.max(t,c*Math.max(.8,1/Math.sqrt(T))),h=Math.min(4800,h*1.5);else if(u>=h&&c<r)c=Math.min(r,c*1.06),h=Math.max(1200,h/1.2);else return!1;return l=u=0,!0}function w(b,E,M=1){s(b,"cssWidth"),s(E,"cssHeight");let T=Math.min(o,s(M,"dpr")),R=Math.min(T*c,Math.sqrt(i/b/E)*(c/r),i/Math.max(b,E)*(c/r)),I=Math.max(1,Math.min(i,Math.floor(b*R))),_=Math.max(1,Math.min(Math.floor(i/I),Math.floor(E*R)));return{width:I,height:_,pixelRatio:R}}return{get scale(){return c},get frameMs(){return f},sample:v,reset:g,size:w}}function Hs(e){let t=GPUBufferUsage,r=e.createQuerySet({type:"timestamp",count:2}),n=e.createBuffer({size:16,usage:t.QUERY_RESOLVE|t.COPY_SRC}),i={querySet:r,beginningOfPassWriteIndex:0},o={querySet:r,endOfPassWriteIndex:1},s={...i,...o},a=!1,c=Array.from({length:4},()=>{let f=e.createBuffer({size:16,usage:t.MAP_READ|t.COPY_DST}),l=!1;return{first:i,last:o,both:s,get busy(){return l},encode(u){u.resolveQuerySet(r,0,2,n,0),u.copyBufferToBuffer(n,0,f,0,16)},async read(){l=!0;try{if(await f.mapAsync(GPUMapMode.READ),a)return null;let[u,h]=new BigUint64Array(f.getMappedRange()),d=Number(h-u);return d>0&&Number.isSafeInteger(d)?d/1e6:null}catch{return null}finally{!a&&f.mapState==="mapped"&&f.unmap(),l=!1}},destroy(){f.destroy()}}});return{next:()=>a?void 0:c.find(f=>!f.busy),dispose(){if(!a){a=!0;for(let f of c)f.destroy();n.destroy(),r.destroy()}}}}var Ys=`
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
}`;function Ci(e){if(e==null)return 0;let{size:t,levels:r,data:n}=e;if(!Number.isInteger(t)||t<8||t>256||t&t-1||!Number.isInteger(r)||r<2||r>16||!(n instanceof Float32Array)||n.length!==6*t*t*(r+1))throw RangeError("Expected a baked environment");for(let i=0;i<n.length;i++)if(!(n[i]>=0&&n[i]<=65504))throw RangeError("Environment channels must be in [0,65504]");return 16*t*t*(r+1)}function al(e,t){let r=new Uint16Array(t/2),n=new Uint32Array(e.buffer,e.byteOffset,e.length),i=new Float32Array(1),o=new Uint32Array(i.buffer),s=0;for(let a=0;a<e.length;){for(let c=0;c<3;c++,a++)if(e[a]<2**-14)i[0]=.5+e[a],r[s++]=o[0]-1056964608;else{let f=n[a];r[s++]=(f+4095+(f>>13&1)>>13)-114688}r[s++]=15360}return r}function $s(e,{size:t,levels:r,data:n}){let i=Ci({size:t,levels:r,data:n}),o=[2*t,t,r+1],s=e.createTexture({size:o,format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});try{e.queue.writeTexture({texture:s},al(n,i),{bytesPerRow:t*16,rowsPerImage:t},o);let a=e.createSampler({addressModeU:"repeat",minFilter:"linear",magFilter:"linear"});return{entries:[{binding:7,resource:s.createView({dimension:"2d-array"})},{binding:8,resource:a}],bytes:i,payloadBytes:i,dispose:()=>s.destroy()}}catch(a){throw s.destroy(),a}}var cl=`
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
}`,Oi=Rn;async function Ks(e,t,r){let n=Oi(r);if(!n)return null;let{exposure:i,bloom:o,threshold:s,levels:a,maxBytes:c,taa:f}=n,{occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}=n,m="rgba16float",y=e.createShaderModule({code:cl}),x=e.createSampler({minFilter:"linear",magFilter:"linear"}),g={srcFactor:"one",dstFactor:"one"};function v(B,O,X={}){return e.createRenderPipelineAsync({layout:"auto",vertex:{module:y,entryPoint:"fullscreen"},fragment:{module:y,entryPoint:B,constants:X,targets:[O]}})}let[w,b,E,M]=await Promise.all([v("resolve",{format:t},{exposure:i,bloom:o,occlusion:l,sharpen:u,contrast:h,saturation:d,vignette:p}),o&&v("reduce",{format:m},{threshold:s}),o&&a>1&&v("expand",{format:m,blend:{color:g,alpha:g}}),f&&v("accumulate",{format:m})]),T=[],R=[],I,_,F,A=0;function U(){F=void 0,A=0}function N(B,O,X,ee,pe){F&&F[3]*B[3]+F[7]*B[7]+F[11]*B[11]<.8&&U();let[ue,Q]=Ht[A%Ht.length],fe=ue/(16*O),ne=Q/(16*X),we=new Float32Array(20);we.set(F??B),we.set([1/O,1/X,fe,-ne],16),ee(pe,we);let oe=B.slice();for(let Ee=0;Ee<16;Ee+=4)oe[Ee]+=2*fe*B[Ee+3],oe[Ee+1]+=2*ne*B[Ee+3];return oe}function L(B,O,X){if(![B,O].every(ue=>Number.isInteger(ue)&&ue>0&&ue<=e.limits.maxTextureDimension2D))throw RangeError("Invalid HDR dimensions");let ee=B*O*4,pe=ee*(f?8:2);if(X?.push([B,O]),o)for(let ue=0;ue<a&&(B=Math.ceil(B/2),O=Math.ceil(O/2),pe+=B*O*8,X?.push([B,O]),!(B===1&&O===1));ue++);if(pe+ee>c)throw RangeError("HDR target exceeds maxBytes");return pe}function k(){for(let B of T)B.destroy();T.length=R.length=0,I=_=void 0,U()}function P(B,O,X,ee,...pe){let ue=e.createBindGroup({layout:O.getBindGroupLayout(0),entries:[x,...pe].map((Q,fe)=>({binding:fe,resource:Q}))});B.push({pipeline:O,group:ue,level:X,destination:ee})}function S(B,O){if(T[0]?.width===B&&T[0].height===O)return I;let X=[];L(B,O,X),k();try{let ee=function(fe){let ne=e.createTexture({format:m,size:fe,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return T.push(ne),ne.createView()},pe=X.map(ee);I=pe[0];let ue=pe.length-1;f&&(_=ee(X[0]));let Q=f?[ee(X[0]),ee(X[0])]:[I];for(let[fe,ne]of Q.entries()){let we=[];R.push(we),f&&P(we,M,0,ne,I,Q[1-fe],_),pe[0]=ne;for(let oe=0;oe<ue;oe++)P(we,b,oe,pe[oe+1],pe[oe]);for(let oe=ue;oe>1;oe--)P(we,E,oe,pe[oe-1],pe[oe]);P(we,w,ue,null,ne,pe[1]??ne)}return I}catch(ee){throw k(),ee}}function z(B,O,X){let ee=R[f?A%2:0];for(let{pipeline:pe,group:ue,level:Q,destination:fe}of ee){let ne=B.beginRenderPass({timestampWrites:fe?void 0:X,colorAttachments:[{view:fe??O,loadOp:pe===E?"load":"clear",storeOp:"store"}]});ne.setPipeline(pe),ne.setBindGroup(0,ue),ne.draw(3,1,0,pe===M?Math.min(A,Ht.length-1):Q),ne.end()}return ee.length}function D(B){return f?(F=B,Math.min(++A,Ht.length)):0}return{taa:f,bytes:L,begin:S,project:N,get motion(){return _},end:z,commit:D,reset:U,dispose:k}}var ra=(e="")=>`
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
`,fl=`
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
}`,ll=`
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
}`,ul=e=>ra(e?", reserved:vec2f, viewport:vec2f":"")+(e?ll:"")+`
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
}`,hl=`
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
}`;async function dl(e){let t=e.createShaderModule({code:hl}),r=["rgba8unorm","rgba8unorm-srgb"];return new Map(await Promise.all(r.map(async n=>[n,await e.createRenderPipelineAsync({layout:"auto",vertex:{module:t,entryPoint:"triangle"},fragment:{module:t,entryPoint:"average",targets:[{format:n}]}})])))}function pl(e,t,r,n){let i=s=>r.createView({baseMipLevel:s,mipLevelCount:1}),o=i(0);for(let s=1;s<r.mipLevelCount;s++){let a=i(s),c=t.beginRenderPass({colorAttachments:[{view:a,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});c.setPipeline(n),c.setBindGroup(0,e.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:o}]})),c.draw(3),c.end(),o=a}}function Js(e,t){for(let[r,n]of e)for(let[i,o]of n)t.get(r)?.has(i)||o.texture?.destroy()}var ml=["baseColorTexture","metallicRoughnessTexture","normalTexture","occlusionTexture","emissiveTexture"],gl=`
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
}`,yl=e=>`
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
  }`,xl=`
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
`,vl=`
  let axis=basis*tangent.xyz;
  if(dot(axis,axis)>0.){tangent=vec4f(normalize(axis),tangent.w);}
  tangent.w*=hand;
`,bl=`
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
`,wl=`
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
}`;function El(e,t,r,n,i,o,s,a,c,f,l,u){let h=n?.taa&&!s&&!u,d=l&&!u&&!s&&!a;return ra(r?", sunIntensity:f32, lightCount:u32, lights:array<vec4f,48>":"")+`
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
${o&&!s?wl:""}
${i?Ys:""}
${c&&!s?`
@group(0) @binding(14) var<uniform> agFog:array<vec4f,3>;
${Es(o,h)}`:""}
${f&&!s?`
@group(0) @binding(15) var<uniform> agGrid:array<vec4f,2>;
@group(0) @binding(16) var agField:texture_3d<f32>;
@group(0) @binding(17) var agSampler:sampler;
${bs}`:""}
${l&&!s?`
struct MirrorUniform { vp:mat4x4f, settings:vec4f, details:vec4f }
@group(0) @binding(18) var<uniform> mirror:MirrorUniform;
`:""}
${d?`
@group(0) @binding(19) var mirrorMap:texture_2d<f32>;
@group(0) @binding(20) var mirrorSampler:sampler;
${as}`:""}
${e?gl:""}
${t?"@group(1) @binding(7) var<storage,read> palette:array<mat4x4f>;":""}
@vertex fn vertex(@location(0) position:vec3f,@location(1) direction:vec3f,@location(2) id:u32
  ${e?", @location(3) uv:vec2f, @location(4) axisIn:vec4f":""}
  ${t?", @location(5) joint:vec4u, @location(6) weight:vec4f":""})->Surface {
  var p=position;
  var normal=direction;
  ${e?"var tangent=axisIn;":""}
  ${t?xl:""}
  ${t&&e?vl:""}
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
  ${e?yl(a):""}
  let nv=max(dot(n,v),.0001);
  let f0=mix(vec3f(.04),base,metal);
  var direct=brdf(base,metal,rough,n,v,frame.sun)*vec3f(3.9,3.75,3.55);
  ${o&&!s?"direct*=visibility(s.pos,n);":""}
  ${r?"direct*=frame.sunIntensity;"+bl:""}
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
}`}`)}var Qs=144,ur=80,ea=e=>4*Math.ceil(e/4);function hr(e){if(!Number.isFinite(e)||!Number.isFinite(Math.fround(e)))throw RangeError("Expected finite float32");return e}function ta(e,t){if(!e||e.length!==3||!Array.isArray(e)&&!ArrayBuffer.isView(e))throw TypeError(t+" requires three components");return Array.from(e,hr)}function Tl(e){if(e<0)throw RangeError("Negative background");e=Math.min(e,16384);let t=Math.min(1,e*(2.51*e+.03)/(e*(2.43*e+.59)+.14));return t<.0031308?12.92*t:1.055*t**(1/2.4)-.055}function Ml(e,t,r){let{edited:n,changed:i,records:o}=e,s=new Float64Array(6),a=e.captureDirty;for(let c of t){let{geometry:f,casterStart:l,count:u}=c,h=l+u,d=l,p=h;for(let m=l;m<h;m++){let y=n[m];f.skin||Yt(s,o[y].matrix,f.box);let x=f.skin||r(s)?d++:--p;i[x]!==y&&(a=!0,i[x]=y)}c.captureCount=d-l}return a}function Rl(e){let t=[];for(let r=0;r<3;r++){let n=1/0,i=-1/0;for(let o=r;o<e.length;o+=3)n=Math.min(n,e[o]),i=Math.max(i,e[o]);t[r]=hr((n+i)/2),t[r+3]=hr((i-n)/2)}return t}function Al(e,t,r,{matrix:n,material:i,mesh:o},s){let a=n[0]*(n[5]*n[10]-n[6]*n[9])-n[4]*(n[1]*n[10]-n[2]*n[9])+n[8]*(n[1]*n[6]-n[2]*n[5]);if(!Math.fround(hr(a)))throw RangeError("Singular world transform");let c=r*(ur/4);e.set(i.color??[.8,.8,.8],c),e[c+3]=i.metallic??0,e.set(i.emissive??[0,0,0],c+4),e[c+7]=i.roughness??.5;for(let f=0;f<3;f++)e[c+8+f]=s.geometry.box[f],e[c+12+f]=s.geometry.box[f+3];t[c+11]=s.index,t[c+15]=s.start,e[c+16]=Math.sign(a),e[c+17]=o.normals?0:1,e[c+18]=i.doubleSided?1:0,e[c+19]=i.alphaMode==="BLEND"?-(i.opacity??1):i.alphaMode==="MASK"&&(i.opacity??1)<(i.alphaCutoff??.5)?1:0}function Fl(e){if(e===void 0)return null;if(!(e instanceof Map))throw TypeError("Expected LOD map");let t=new Map;for(let[r,n]of e){if(!(r?.positions instanceof Float32Array)||!Array.isArray(n)||!n.length||n.length>2)throw RangeError("Expected one or two LODs per geometry");let i=1/0,o=[];for(let s of n){let a=Math.fround(hr(s?.maxPixels));if(a<=0||a>=i)throw RangeError("Expected decreasing positive LOD thresholds");let{indices:c}=s;if(!(c instanceof Uint16Array||c instanceof Uint32Array)||!c.length||c.length%3)throw RangeError("Expected indexed LOD triangles");for(let f of c)if(f>=r.positions.length/3)throw RangeError("LOD index outside vertex buffer");o.push({maxPixels:a,indices:c}),i=a}t.set(r,o)}return t.size?t:null}async function Cn(e,{background:t=[.02,.025,.035],sun:r=[.45,.85,.4],ambient:n=.3,shadows:i=!1,shadowSize:o=1024,reflection:s,atmosphere:a,irradiance:c,lights:f,environment:l,sunIntensity:u=1,skinning:h="gpu",hdr:d,lods:p,timestamps:m=!1,maxBytes:y=256*1024**2}={}){if(typeof e?.getContext!="function")throw TypeError("Expected canvas");if(l!=null){let{size:S,levels:z,data:D}=l;l={size:S,levels:z,data:D}}if(typeof m!="boolean")throw TypeError("Invalid timestamps");let x=Ci(l),g=Oi(d);if(h!=="gpu"&&h!=="cpu")throw RangeError("Expected gpu or cpu skinning");if(hr(u)<0)throw RangeError("Negative sunIntensity");let v=Fl(p),w=f!==void 0||u!==1,b=w?Dr(f):null;if(typeof i!="boolean")throw RangeError("Invalid shadows");if(![512,1024,2048,4096].includes(o))throw RangeError("Invalid shadowSize");let E=i?o*o*4+64:0,M=wn(s);if(M&&!g)throw RangeError("Reflection requires HDR");let T=In(a,i),R=Ir(c),I=R&&[...R.size],_=(T?.byteLength??0)+(R?R.data.byteLength+R.uniforms.byteLength:0);if(!Number.isSafeInteger(y)||y<=0)throw RangeError("Invalid maxBytes");if(x+_+E+(M?96:0)>y)throw RangeError("WebGPU stage maxBytes exceeded");let F=[...ta(t,"background").map(S=>{if(S<0)throw RangeError("Negative background");return g?Math.min(S,16384):Tl(S)}),1],A=ta(r,"sun"),U=Math.hypot(...A);if(!U||hr(n)<0)throw RangeError("Invalid sun or ambient");let N=globalThis.navigator?.gpu,L=await N?.requestAdapter();if(!L)throw Error("WebGPU adapter unavailable");let k=m&&L.features.has("timestamp-query"),P=await L.requestDevice(k?{requiredFeatures:["timestamp-query"]}:void 0);try{let z=function(oe,Ee,Ae=!1,H=!1,ie=!1){let se=oe?[0,1,2,3,4]:[0,1,2];Ee&&se.push(5,6);let Y=P.createShaderModule({code:El(oe,Ee,w,g,x,i,Ae,H,T,R,M,ie)}),q={layout:"auto",primitive:{frontFace:ie?"cw":"ccw"},vertex:{module:Y,entryPoint:"vertex",buffers:se.map(ve=>({arrayStride:[12,12,4,8,16,8,16][ve],stepMode:ve===2?"instance":"vertex",attributes:[{shaderLocation:ve,offset:0,format:["float32x3","float32x3","uint32","float32x2","float32x4","uint16x4","float32x4"][ve]}]}))},fragment:{module:Y,entryPoint:"fragment",targets:Ae?[]:[{format:g?"rgba16float":S,blend:H?{color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}}:void 0},...g?.taa&&!ie?[{format:"rgba16float"}]:[]]},depthStencil:{format:"depth24plus",depthWriteEnabled:!H,depthCompare:"less"}};return H?P.createRenderPipeline(q):P.createRenderPipelineAsync(q)},pe=function(oe=!1,Ee=!1){return Array.from({length:h==="gpu"?4:2},(Ae,H)=>z(!!(H&1),H>=2,oe,!1,Ee))};if(I?.some(oe=>oe>P.limits.maxTextureDimension3D))throw RangeError("Irradiance exceeds WebGPU texture limits");let S=N.getPreferredCanvasFormat(),[D,B,O,X,...ee]=await Promise.all([Ks(P,S,g??!1),dl(P),P.createComputePipelineAsync({layout:"auto",compute:{module:P.createShaderModule({code:fl}),entryPoint:"scatterModels"}}),P.createComputePipelineAsync({layout:"auto",compute:{module:P.createShaderModule({code:ul(v)}),entryPoint:"cull"}}),...pe(),...i?pe(!0):[],...M?pe(!1,!0):[]]),ue=M?ee.splice(h==="gpu"?-4:-2):null,Q=i?ee.splice(ee.length/2):null,fe=x?$s(P,l):null;if((fe?.bytes??0)!==x)throw RangeError("Environment changed during setup");let ne=e.getContext("webgpu");if(!ne)throw Error("WebGPU canvas unavailable");ne.configure({device:P,format:S,alphaMode:"opaque"});let we=new Float32Array(w?220:v?28:24);return w&&(we[24]=u),we.set(A.map(oe=>oe/U),20),we[23]=n,Il(e,ne,P,O,X,ee,z,B,v,h,b,we,F,y,D,fe,Q,{fog:T,volume:R,dimensions:I,illuminationBytes:_,shadowSize:o,shadowCost:E,timed:k,mirror:M,captures:ue})}catch(S){throw P.destroy(),S}}function Il(e,t,r,n,i,o,s,a,c,f,l,u,h,d,p,m,y,{fog:x,volume:g,dimensions:v,illuminationBytes:w,shadowSize:b,shadowCost:E,timed:M,mirror:T,captures:R}){let{limits:I,queue:_}=r,F=GPUBufferUsage,A=(j,le)=>r.createBuffer({size:j,usage:le|F.COPY_DST});if(M&&80>d)throw RangeError("WebGPU stage maxBytes exceeded");let U=M?Hs(r):null,N=A(u.byteLength,F.UNIFORM),L=T?.cache?bn():null,k=p?.taa&&A(80,F.UNIFORM),P=y||R,S=T&&new Float32Array(24),z=T&&A(96,F.UNIFORM),D=T&&A(u.byteLength,F.UNIFORM),B=T&&r.createSampler({minFilter:"linear",magFilter:"linear"}),O,X,ee;function pe({width:j,height:le}){O?.width===j&&O.height===le||(O?.destroy(),X?.destroy(),O=r.createTexture({size:[j,le],format:"rgba16float",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),X=r.createTexture({size:[j,le],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}),ee=O.createView(),G&&(G.renderGroups=o.map(G.bindRender)))}let ue=y&&r.createTexture({size:[b,b],format:"depth24plus",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT}),Q=ue?.createView(),fe=y&&A(64,F.UNIFORM),ne=[...m?.entries??[]];y&&ne.push({binding:9,resource:{buffer:fe}},{binding:10,resource:Q},{binding:11,resource:r.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"})});let we=x&&A(x.byteLength,F.UNIFORM);x&&(ne.push({binding:14,resource:{buffer:we}}),_.writeBuffer(we,0,x));let oe=g&&A(32,F.UNIFORM),Ee=g&&r.createTexture({dimension:"3d",size:v,format:"rgba8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});g&&ne.push({binding:15,resource:{buffer:oe}},{binding:16,resource:Ee.createView()},{binding:17,resource:r.createSampler({minFilter:"linear",magFilter:"linear"})});let Ae,H=r.lost.then(()=>{L?.reset(),U?.dispose(),se=!0}),ie=(m?.payloadBytes??0)+(x?.byteLength??0),se=!1,Y=!1,q=0,ve,G,ae,ke,Z,yt=0,xt=0,Fe=!1,W=new Map,ge=[],Ve=[],ye=0,Ne=new Map,ft=r.createSampler({addressModeU:"repeat",addressModeV:"repeat",minFilter:"linear",mipmapFilter:"linear",magFilter:"linear"}),Qe=0;function nt(j){let{source:le,width:he,height:J}=j,te=[he,J],de=r.createTexture({size:te,format:j.format,mipLevelCount:j.levels,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});if(j.texture=de,typeof ImageData<"u"&&le instanceof ImageData){if(!(le.data instanceof Uint8ClampedArray))throw TypeError("Expected RGBA8 ImageData");_.writeTexture({texture:de},le.data,{bytesPerRow:4*he},te)}else _.copyExternalImageToTexture({source:le},{texture:de,premultipliedAlpha:!1},te);j.view=de.createView(),Z+=4*he*J}function vt(j){let{maps:le,settings:he,geometry:J,variant:te}=j,de=[];if(le){j.params=A(he.byteLength,F.UNIFORM),Be(j.params,he);let Te=le.find(Boolean);de.push({binding:0,resource:{buffer:j.params}},{binding:1,resource:ft},...le.map((Ie,Ke)=>({binding:Ke+2,resource:(Ie??Te).view})))}J.skin&&(de.push({binding:7,resource:{buffer:J.palette}}),k&&de.push({binding:8,resource:{buffer:J.priorPalette}})),R&&!j.blend&&(j.captureGroup=r.createBindGroup({layout:R[te].getBindGroupLayout(1),entries:de.filter(Te=>Te.binding!==8)})),y&&!j.blend&&(j.casterGroup=r.createBindGroup({layout:y[te].getBindGroupLayout(1),entries:de.filter(Te=>Te.binding<=2||Te.binding===7)})),j.group=r.createBindGroup({layout:o[te].getBindGroupLayout(1),entries:de})}function tr(j){let{skin:le}=j,he=le.gpuPalette;if(j.palette){if(j.changed){let J=j.lastPose,te=0,de=he.length;for(;te<de&&he[te]===J[te];)te++;if(te===de)return;for(;he[de-1]===J[de-1];)de--;let Te=Math.floor(te/16)*64,Ie=Math.ceil(de/16)*64-Te;_.writeBuffer(j.palette,Te,he.buffer,Te,Ie),yt+=Ie,Z+=Ie,J.set(he)}}else{let J=new Uint16Array(le.indices),te=new Float32Array(le.weights);j.joints=A(J.byteLength,F.VERTEX),j.weights=A(te.byteLength,F.VERTEX),j.palette=A(he.byteLength,F.STORAGE|(k?F.COPY_SRC:0)),k&&(j.priorPalette=A(he.byteLength,F.STORAGE)),j.lastPose=new Float32Array(he.length),Be(j.joints,J),Be(j.weights,te),Be(j.palette,he),yt+=he.byteLength,j.lastPose.set(he)}}function vr(){if(Y||se)throw Error(Y?"WebGPU stage disposed":"WebGPU device lost")}function ut(j){if(j>d)throw RangeError("WebGPU stage maxBytes exceeded")}function Be(j,le){_.writeBuffer(j,0,le),Z+=le.byteLength}function en(j){j.palette?.destroy(),j.priorPalette?.destroy(),j.joints?.destroy(),j.weights?.destroy(),j.position.destroy(),j.normal?.destroy(),j.uv?.destroy(),j.tangent?.destroy();for(let le of j.levels)le.buffer.destroy()}function tn(j,le,he){if(G?.count===j&&G?.n===le&&G.capacity===he||(p?.reset(),G?.details?.destroy(),G?.models.destroy(),G?.priorModels?.destroy(),G?.objects.destroy(),G?.casterIDs?.destroy(),G?.ids.destroy(),G?.args.destroy(),G=null,!j))return;let J=A(j*ur,F.STORAGE),te=A(j*64,F.STORAGE|(k?F.COPY_SRC:0)),de=k?A(j*64,F.STORAGE):null,Te=A(he*4,F.STORAGE|F.VERTEX),Ie=A(le*20,F.STORAGE|F.INDIRECT|F.COPY_SRC),Ke=c?A(le*16,F.STORAGE):null;function me($e,We,it=[]){return r.createBindGroup({layout:$e.getBindGroupLayout(0),entries:[...it,...We.map(([wr,ht])=>({binding:wr,resource:{buffer:ht}}))]})}let bt=T?[...ne,{binding:18,resource:{buffer:z}}]:ne,Xe=($e,We)=>(!T||ee)&&me($e,[[0,N],[1,J],[4,te],...k?[[12,k],[13,de]]:[]],T&&We<4?[...bt,{binding:19,resource:ee},{binding:20,resource:B}]:ne);G={objects:J,details:Ke,capacity:he,detailData:c?new Float32Array(le*4):null,ids:Te,args:Ie,count:j,n:le,models:te,priorModels:de,matrices:new Float32Array(j*16),patches:new Uint32Array(j),edited:new Uint32Array(j),changed:new Uint32Array(j),data:new Float32Array(j*ur/4),records:new Array(j),commands:new Uint32Array(le*5),patchGroup:me(n,[[0,Te],[1,te]]),computeGroup:me(i,[[0,N],[1,J],[2,Ie],[3,Te],[4,te],...Ke?[[5,Ke]]:[]]),captureGroups:R?.map($e=>me($e,[[0,D],[1,J],[4,te]],bt)),casterIDs:P&&A(j*4,F.VERTEX),casterGroups:y?.map($e=>me($e,[[1,J],[4,te],[9,fe]])),bindRender:Xe,renderGroups:o.map(Xe)}}function br(j,le,he,J,te){let de=0,Te=0;for(let Ie=1;Ie<=te;Ie++){if(Ie<te&&(J[Ie]===J[Ie-1]+1||Te>=63))continue;let Ke=J[de]*he,me=(J[Ie-1]+1)*he-Ke;_.writeBuffer(j,Ke,le.buffer,Ke,me),Z+=me,de=Ie,Te++}}let $=0;function Me(j,le){let he=j.length;if(he*Qs>Math.min(I.maxStorageBufferBindingSize,I.maxBufferSize)||Math.ceil(he/64)>I.maxComputeWorkgroupsPerDimension)throw RangeError("WebGPU instance limit exceeded");let J=le+he*(Qs+(k?64:0)+(P?8:4));ut(J);let te=new Map,de=[],Te=[],Ie=new Map,Ke=new Map,me=[];function bt(V,ce){if(!V)return null;let re=ce?"rgba8unorm-srgb":"rgba8unorm",Ue=Ie.get(V);if(Ue||Ie.set(V,Ue=new Map),Ue.has(re))return Ue.get(re);let qe=V.naturalWidth??V.videoWidth??V.width,Ce=V.naturalHeight??V.videoHeight??V.height;if(![qe,Ce].every(Le=>Number.isInteger(Le)&&Le>0&&Le<=I.maxTextureDimension2D))throw RangeError("Invalid material texture dimensions");let K=1+Math.floor(Math.log2(Math.max(qe,Ce)));for(let Le=0;Le<K;Le++)J+=4*Math.max(1,qe>>Le)*Math.max(1,Ce>>Le);ut(J);let xe=Ne.get(V)?.get(re)??{levels:K,format:re,source:V,width:qe,height:Ce,id:++Qe};return Ue.set(re,xe),xe}let Xe=0;for(let V of j){let{material:ce}=V,re=f==="gpu"?V.skin:null,Ue=re?.source??V.mesh,qe=re??Ue;if(re){if(!re.gpuReady)throw RangeError("Unsupported WebGPU skin palette or bounds; use cpu skinning");Xe++}let Ce=ce.alphaMode==="BLEND",K=te.get(qe),xe=W.get(qe);if(!K){let{positions:Ze,normals:be,indices:Oe}=Ue,et=xe?.levels??[{indices:Oe},...c?.get(V.skin?.source??Ue)??[]].map(({indices:Er,maxPixels:Tr})=>({indices:Er,maxPixels:Tr}));for(let Er of et){let Tr=ea(Er.indices.byteLength);if(Tr>I.maxBufferSize)throw RangeError("WebGPU index buffer limit exceeded");J+=Tr}if(Ze.byteLength>I.maxBufferSize)throw RangeError("WebGPU geometry limit exceeded");if(J+=Ze.byteLength+(be?.byteLength??0),ut(J),re){if(re.weights.length*4>I.maxBufferSize||re.gpuPalette.byteLength>I.maxStorageBufferBindingSize)throw RangeError("WebGPU skin buffer limit exceeded");J+=re.vertices*24+re.gpuPalette.byteLength*(k?2:1),ut(J)}let st=re?.gpuRevision??Ue.revision,Et=!xe||xe.version!==st;K={...xe,mesh:Ue,changed:Et,levels:et,version:st,skin:re,box:re?re.gpuBounds:Et?Rl(Ze):xe.box,groups:new Map,mapped:!1},te.set(qe,K)}let Le="",ot,It;if(ce.baseColorTexture||ce.normalTexture||ce.metallicRoughnessTexture||ce.occlusionTexture||ce.emissiveTexture){if(!Ue.uvs)throw TypeError("WebGPU material textures require UV0");if(!K.mapped){let be=Ue.uvs.length*8;if(be>I.maxBufferSize)throw RangeError("WebGPU tangent buffer limit exceeded");J+=Ue.uvs.byteLength+be,ut(J),K.mapped=!0}let Ze=Ke.get(ce);Ze?{key:Le,maps:ot,settings:It}=Ze:(ot=ml.map((be,Oe)=>bt(ce[be],Oe===0||Oe===4)),It=new Float32Array(8),It.set([0,ce.normalScale??1,ce.occlusionStrength??1,Ce?1:ce.opacity??1,ce.alphaMode==="MASK"?ce.alphaCutoff??.5:0]),new Uint32Array(It.buffer)[0]=ot.reduce((be,Oe,et)=>Oe?be|1<<et:be,0),Le=ot.map(be=>be?.id).join(",")+"/"+It.subarray(1,5).join(","),Ze={key:Le,maps:ot,settings:It},Ke.set(ce,Ze))}Ce&&(Le="blend/"+Le);let pt=K.groups.get(Le);if(!pt){J+=It?.byteLength??0,ut(J);let Ze=xe?.groups.get(Le);pt={geometry:K,maps:ot,settings:It,blend:Ce,variant:(ot?1:0)+(re?2:0)+(Ce?4:0),index:0,count:0,params:Ze?.params,group:Ze?.group,casterGroup:Ze?.casterGroup,captureGroup:Ze?.captureGroup},K.groups.set(Le,pt)}if(Ce){let Ze=new Float32Array(6);Yt(Ze,V.matrix,K.box),pt={geometry:K,maps:ot,variant:pt.variant,binding:pt,box:Ze,count:0},Te.push(pt)}pt.count||(J+=K.levels.length*(c?56:40),ut(J),de.push(pt)),J+=(K.levels.length-1)*4,pt.count++,me.push(pt)}let $e=0,We=0,it=0;for(let V of de)V.index=it,V.start=We,V.casterStart=$e,$e+=V.count,V.cursor=V.casterStart,it+=V.geometry.levels.length,We+=V.count*V.geometry.levels.length;if(ut(J+Math.max(0,q-20*it)),ae=null,Fe=!1,tn(he,it,We),he){let{data:V,records:ce,objects:re,matrices:Ue,models:qe,patches:Ce,edited:K,changed:xe}=G;if(y){let be=j.map((Oe,et)=>{let st=me[et];if(st.box)return st;let Et=new Float32Array(6);return Yt(Et,Oe.matrix,st.geometry.box),{box:Et}});Be(fe,Ii(u.subarray(20,23),[{items:be}]))}let Le=new Uint32Array(V.buffer),ot=0,It=0,pt=0;for(let be=0;be<he;be++){let Oe=j[be],et=ce[be],st=me[be],Et=be*(ur/4),Er=!st.geometry.changed&&Le[Et+15]===st.start&&Le[Et+11]===st.index;if(Er&&et===Oe)continue;k&&(et?.id!==Oe.id||et?.mesh!==Oe.mesh||et?.material!==Oe.material||st.geometry.changed&&!st.geometry.skin)&&p.reset();let Tr=V[be*(ur/4)+16];Al(V,Le,be,Oe,st),(!Er||et?.mesh!==Oe.mesh||et.material!==Oe.material||V[be*(ur/4)+16]!==Tr)&&(xe[It++]=be),et?.matrix!==Oe.matrix&&(Ue.set(Oe.matrix,be*16),(!ot||K[ot-1]!==be-1)&&pt++,K[ot++]=be),ce[be]=Oe}br(re,V,ur,xe,It);let Ze=1+ot*17;if(pt>16&&Ze<=Ce.length){Ce[0]=$=ot;let be=new Uint32Array(Ue.buffer);for(let Oe=0;Oe<ot;Oe++){let et=K[Oe],st=1+Oe*17;Ce[st]=et;for(let Et=0;Et<16;Et++)Ce[st+1+Et]=be[et*16+Et]}Be(G.ids,Ce.subarray(0,Ze))}else br(qe,Ue,64,K,ot);if(P){for(let be=0;be<he;be++)K[me[be].cursor++]=be;T?G.captureDirty=!0:Be(G.casterIDs,K)}}try{let V;for(let ce of Ie.values())for(let re of ce.values())re.texture||(nt(re),re.levels>1&&(V??=r.createCommandEncoder(),pl(r,V,re.texture,a.get(re.format))));V&&_.submit([V.finish()])}catch(V){throw Js(Ie,Ne),V}Js(Ne,Ie),Ne=Ie;for(let[V,ce]of W){let re=te.get(V);for(let[Ue,qe]of ce.groups)re?.groups.has(Ue)||qe.params?.destroy();re||en(ce)}let wr=!1,ht=G?.detailData,wt=ht&&new Uint32Array(ht.buffer);for(let V of de){let ce=V.geometry.levels;for(let re=0;re<ce.length;re++)G.commands[5*(V.index+re)]=ce[re].indices.length;if(ht){let re=V.index*4,Ue=ce[1]?.maxPixels??-1,qe=ce[2]?.maxPixels??-1;(ht[re]!==Ue||ht[re+1]!==qe||wt[re+2]!==V.count)&&(ht[re]=Ue,ht[re+1]=qe,wt[re+2]=V.count,wr=!0)}}wr&&Be(G.details,ht);for(let V of te.values()){let{mesh:ce,skin:re}=V;re&&tr(V);let{positions:Ue,normals:qe}=ce;if(V.mapped?V.uv?!re&&V.changed&&ce.tangents&&Be(V.tangent,ce.tangents):(V.uv=A(ce.uvs.byteLength,F.VERTEX),Be(V.uv,ce.uvs),V.tangent=A(ce.uvs.length*8,F.VERTEX),ce.tangents&&Be(V.tangent,ce.tangents)):V.uv&&(V.uv.destroy(),V.tangent.destroy(),V.uv=V.tangent=null),!V.position){V.position=A(Ue.byteLength,F.VERTEX),qe&&(V.normal=A(qe.byteLength,F.VERTEX));for(let Ce of V.levels){let{indices:K}=Ce,xe=ea(K.byteLength);if(Ce.buffer=A(xe,F.INDEX),xe===K.byteLength)Be(Ce.buffer,K);else{let Le=new Uint16Array(K.length+1);Le.set(K),Be(Ce.buffer,Le)}}}(re?!W.has(re):V.changed)&&(Be(V.position,Ue),qe&&Be(V.normal,qe))}let dt=0;for(let V of de){let ce=V.binding??V,re=ce.variant;ce.blend&&(dt+=V.geometry.levels.length,o[re]||(o[re]=s(!!V.maps,!!V.geometry.skin,!1,!0),G.renderGroups[re]=G.bindRender(o[re],re))),(ce.maps||ce.geometry.skin)&&!ce.group&&vt(ce),V.binding&&(V.group=ce.group)}return Ve=Te,ye=dt,xt=Xe,W=te,ge=Te.length?de.filter(V=>!V.binding):de,J-le}function De(j,le,he=ge){let J=le==="shadow",te=le==="capture",de=J||te,Te=J?y:te?R:o,Ie=J?G.casterGroups:te?G.captureGroups:G.renderGroups,Ke;for(let me of he){let bt=te?me.captureCount:me.count;if(!bt)continue;let Xe=me.geometry,$e=Te[me.variant];if(Ke!==$e&&(j.setPipeline($e),j.setBindGroup(0,Ie[me.variant]),Ke=$e),me.group&&j.setBindGroup(1,J?me.casterGroup:te?me.captureGroup:me.group),Xe.skin){let We=me.maps?5:3;j.setVertexBuffer(We,Xe.joints),j.setVertexBuffer(We+1,Xe.weights)}me.maps&&(j.setVertexBuffer(3,Xe.uv),j.setVertexBuffer(4,Xe.tangent)),j.setVertexBuffer(0,Xe.position),j.setVertexBuffer(1,Xe.normal??Xe.position);for(let We=0;We<(de?1:Xe.levels.length);We++){let it=Xe.levels[We];j.setVertexBuffer(2,de?G.casterIDs:G.ids,(de?me.casterStart:me.start+We*me.count)*4,me.count*4),j.setIndexBuffer(it.buffer,it.indices instanceof Uint16Array?"uint16":"uint32"),te&&(rr++,fi+=it.indices.length*bt/3),de?j.drawIndexed(it.indices.length,bt):j.drawIndexedIndirect(G.args,(me.index+We)*20)}}}let rr=0,fi=0,Mo=0,rn=!1;function wc(j,le={}){vr();let he=L?.reset(),{width:J,height:te}=e;if(![J,te].every(K=>Number.isInteger(K)&&K>0&&K<=I.maxTextureDimension2D))throw RangeError("Invalid canvas dimensions");if(g&&(Ir(g),v.some((K,xe)=>K!==g.size[xe])))throw RangeError("Irradiance dimensions changed");let de=p?.bytes(J,te)??0,Te=T&&En(T,J,te),Ie=T?Te.bytes+96+u.byteLength:0,Ke=(U?80:0)+w+E+Ie+J*te*4+u.byteLength+(k?80:0)+de+(m?.bytes??0);ut(Ke);let{m:me,eye:bt}=Bt(le,J/te),Xe=f==="gpu"?j[Wt]():j.update(),$e=l?.(j);$e&&(u.set($e,28),new Uint32Array(u.buffer)[25]=$e.length/12),Z=$=yt=0,rr=fi=0,ae!==j&&p?.reset();let We=ae!==j||ke!==j.revision;if(!We){for(let[K,xe]of W)if((xe.skin?.gpuRevision??K.revision)!==xe.version){We=!0;break}}if(We){try{Mo=Me(Xe,Ke),rn=!!y}catch(K){throw G&&G.records.fill(void 0),ae=null,Fe=!1,K}ae=j,ke=j.revision}else ut(Ke+Mo+Math.max(0,q-20*(G?.n??0)));(ve?.width!==J||ve.height!==te)&&(ve?.destroy(),ve=r.createTexture({size:[J,te],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT})),c&&(u[26]=J,u[27]=te);let it=0;g&&Ae!==g.revision&&(Be(oe,g.uniforms),_.writeTexture({texture:Ee},g.data,{bytesPerRow:v[0]*4,rowsPerImage:v[1]},v),it=g.data.byteLength,Z+=it,Ae=g.revision,p?.reset()),T&&pe(Te);let wr=p?.begin(J,te),ht=!!he&&!We&&!rn&&!it&&L.matches(J,te,me,bt,$e);if(u.set(k?p.project(me,J,te,Be,k):me),u.set(bt,16),new Uint32Array(u.buffer)[19]=Xe.length,Be(N,u),T&&!ht){let K=Tn(me,bt,T.height);if(G&&(G.captureDirty||K.m.some((xe,Le)=>xe!==S[Le]))){let xe=Si(K.m,T);Ml(G,ge,xe)&&Be(G.casterIDs,G.changed),G.captureDirty=!1}S.set(K.m),S.set([T.height,T.strength,T.roughness,T.distortion,T.tolerance,T.clipBias],16),Be(z,S),u.set(K.m),u.set(K.eye,16),Be(D,u)}let wt=r.createCommandEncoder(),dt=U?.next();if(G){if(Be(G.args,G.commands),$){let xe=wt.beginComputePass(dt&&{timestampWrites:dt.first});xe.setPipeline(n),xe.setBindGroup(0,G.patchGroup),xe.dispatchWorkgroups(Math.ceil($/64)),xe.end()}let K=wt.beginComputePass(dt&&!$?{timestampWrites:dt.first}:void 0);K.setPipeline(i),K.setBindGroup(0,G.computeGroup),K.dispatchWorkgroups(Math.ceil(Xe.length/64)),K.end()}let V=G&&rn;if(V){let K=wt.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:Q,depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"store"}});De(K,"shadow"),K.end()}if(T&&G&&!ht){let K=wt.beginRenderPass({colorAttachments:[{view:ee,loadOp:"clear",clearValue:h,storeOp:"store"}],depthStencilAttachment:{view:X.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});De(K,"capture"),K.end()}let ce=t.getCurrentTexture().createView(),re=wt.beginRenderPass({timestampWrites:G?p?void 0:dt?.last:p?dt?.first:dt?.both,colorAttachments:[{view:wr??ce,loadOp:"clear",clearValue:h,storeOp:"store"},...k?[{view:p.motion,loadOp:"clear",storeOp:"store"}]:[]],depthStencilAttachment:{view:ve.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});if(G&&De(re,"main"),Ve.length){for(let K of Ve){let xe=K.box;K.depth=me[3]*xe[0]+me[7]*xe[1]+me[11]*xe[2]+me[15]}Ve.sort((K,xe)=>xe.depth-K.depth||K.index-xe.index),De(re,"main",Ve)}if(re.end(),k&&G){wt.copyBufferToBuffer(G.models,0,G.priorModels,0,G.models.size);for(let K of W.values())K.palette&&wt.copyBufferToBuffer(K.palette,0,K.priorPalette,0,K.palette.size)}let Ue=p?.end(wt,ce,dt?.last)??0;dt?.encode(wt),_.submit([wt.finish()]),G&&L?.commit(J,te,me,bt,$e),rn=!1,Z+=ie,ie=0,Fe=!0;let qe=V?ge.reduce((K,xe)=>K+xe.geometry.levels[0].indices.length*xe.count/3,0):0,Ce={instances:Xe.length,batches:G?.n??0,transparentDrawCalls:ye,meshes:W.size,textures:Ne.size,uploadedBytes:Z,irradianceBytes:it,shadowBytes:y?E+Xe.length*4:0,shadowDrawCalls:V?ge.length:0,shadowTriangles:qe,reflectionReused:ht,reflectionDrawCalls:rr,reflectionTriangles:fi,reflectionBytes:Te?.bytes??0,environmentBytes:m?.bytes??0,hdrBytes:p?J*te*4+de:0,postDrawCalls:Ue,temporalSamples:p?.commit(me)??0,gpuSkins:xt,paletteBytes:yt};return dt&&Object.defineProperty(Ce,"gpuTime",{value:dt.read()}),Ce}async function Ro(j){if(vr(),q)throw Error("Visibility readback already pending");if(!Fe)throw Error("Draw a frame before reading visibility");if(!G)return j?[]:0;let le=G.args.size,he=r.createBuffer({size:le,usage:F.MAP_READ|F.COPY_DST});q=le;try{let J=r.createCommandEncoder();J.copyBufferToBuffer(G.args,0,he,0,le),_.submit([J.finish()]),await he.mapAsync(GPUMapMode.READ),vr();let te=new Uint32Array(he.getMappedRange());if(j)return Array.from({length:te.length/5},(Te,Ie)=>te[Ie*5+1]);let de=0;for(let Te=1;Te<te.length;Te+=5)de+=te[Te];return de}finally{he.destroy(),q=0}}return{draw:wc,resetHistory(){L?.reset(),p?.reset()},timestamps:!!U,visibleCount:()=>Ro(!1),visibleCounts:()=>Ro(!0),whenLost:H,get lost(){return se},dispose(){Y||(Y=!0,U?.dispose(),L?.reset(),ae=null,ge=[],Ve=[],W.clear(),Ne.clear(),G=null,O?.destroy(),X?.destroy(),z?.destroy(),D?.destroy(),ue?.destroy(),fe?.destroy(),we?.destroy(),oe?.destroy(),Ee?.destroy(),m?.dispose(),p?.dispose(),t.unconfigure(),r.destroy())}}}function na(e={}){return oa(e)}async function ia(e={}){let{canvas:t,graphics:r}=e;if(!t)throw TypeError("WebGPU requires a canvas");let n=await Cn(t,e.lights?.length&&r?.lights===void 0?{...r,lights:e.lights}:r);try{return oa(e,n)}catch(i){throw n.dispose(),i}}function oa({canvas:e,scene:t=new lt,physics:r=new $t,camera:n={},graphics:i,lights:o,pixelRatio:s=1,adaptiveResolution:a=!1,step:c,render:f,hz:l,maxSteps:u,capacity:h,playback:d},p){if(!Number.isFinite(s)||s<=0)throw RangeError("Invalid pixel ratio");if(c!==void 0&&typeof c!="function")throw TypeError("Expected step callback");if(f!==void 0&&typeof f!="function")throw TypeError("Expected render callback");if(a!==!1&&a!==!0&&(!a||typeof a!="object"||Array.isArray(a)))throw TypeError("Expected adaptive resolution options");let m=a===!1?null:Di(a===!0?{}:a),y,x=!1,g,v,w=null,b=!1,E=!1,M=new AbortController,T=new Ur({hz:l,maxSteps:u,capacity:h,playback:d,step:(N,L,k)=>c?.(U,N,L,k),render:N=>{if(g&&m&&T.running&&!b){let L=performance.now();y!==void 0&&m.sample(L-y)&&_(void 0,!1),y=L}f?.(U,N),g&&!x&&F()}});function R(){if(x)throw Error("Engine disposed")}function I(){R(),e&&_()}function _(N,L=!0){let k=getComputedStyle(e),P=N?.width??e.clientWidth-parseFloat(k.paddingLeft)-parseFloat(k.paddingRight),S=N?.height??e.clientHeight-parseFloat(k.paddingTop)-parseFloat(k.paddingBottom);if(!(P>0&&S>0))return;let{width:z,height:D}=m?m.size(P,S,s):{width:Math.round(P*s),height:Math.round(S*s)};if(!(z>0&&D>0)||e.width===z&&e.height===D)return;let B=k.width,O=k.height;e.width!==z&&(e.width=z),e.height!==D&&(e.height=D),k.width!==B&&(e.style.width=B),k.height!==O&&(e.style.height=O),L&&w&&!b&&F()}function F(){if(R(),!g)throw Error("Drawing requires a canvas");return w=g.draw(t,n),w}function A(){e&&(document.hidden||b)||E?(y=void 0,m?.reset(m.scale),T.pause()):T.paused&&(g?.resetHistory?.(),T.resume())}let U={scene:t,physics:r,camera:n,runtime:T,resolution:m,...p?{gpu:p}:{},get stats(){return w},get disposed(){return x},draw:F,resize:I,resetHistory(){R(),g?.resetHistory?.()},start(N){return R(),T.start(N),A(),U},stop(){return R(),T.stop(),y=void 0,m?.reset(m.scale),U},pause(){return R(),E=!0,A(),U},resume(){return R(),E=!1,A(),U},advance(N,L){return R(),T.advance(N,L)},dispose(){x||(x=!0,M.abort(),v?.disconnect(),T.dispose(),g?.dispose(),g=void 0)}};if(e)try{I(),g=p??_n(e,o?.length&&i?.lights===void 0?{...i,lights:o}:i);let N={signal:M.signal};p?p.whenLost.then(()=>{x||(b=!0,A())}):(e.addEventListener("webglcontextlost",()=>{b=!0,A()},N),e.addEventListener("webglcontextrestored",()=>{b=!1,A(),F()},N)),document.addEventListener("visibilitychange",A,N),typeof ResizeObserver<"u"&&(v=new ResizeObserver(([L])=>{x||_(L.contentRect)}),v.observe(e))}catch(N){throw U.dispose(),N}return U}function sa({positions:e,indices:t,normals:r,uvs:n,tangents:i}){function o(d,p,m){if(!Array.isArray(d)&&!(ArrayBuffer.isView(d)&&typeof d.length=="number"))throw TypeError(p+" must be a numeric array");if(!d.length||d.length%m)throw RangeError(p+" must contain complete groups of "+m);return d.length/m}let s=o(e,"positions",3);o(t,"indices",3);function a(d,p,m){if(o(d,p,m)!==s)throw RangeError(p+" must match the position count");let y=new Float32Array(d.length);for(let x=0;x<y.length;x++){let g=d[x];if(!Number.isFinite(g)||!Number.isFinite(Math.fround(g)))throw RangeError(p+"["+x+"] must be a finite float32");y[x]=g}return y}let c=a(e,"positions",3),f=s<=65536?new Uint16Array(t.length):new Uint32Array(t.length);for(let d=0;d<f.length;d++){let p=t[d];if(!Number.isInteger(p)||p<0||p>=s)throw RangeError("indices["+d+"] must be a valid vertex index");f[d]=p}let l=r===void 0?new Float32Array(c.length):a(r,"normals",3),u={positions:c,indices:f,normals:l};n!==void 0&&(u.uvs=a(n,"uvs",2));let h=r===void 0?new Float64Array(c.length):l;if(r===void 0)for(let d=0;d<f.length;d+=3){let p=3*f[d],m=3*f[d+1],y=3*f[d+2],x=c[m]-c[p],g=c[m+1]-c[p+1],v=c[m+2]-c[p+2],w=c[y]-c[p],b=c[y+1]-c[p+1],E=c[y+2]-c[p+2],M=g*E-v*b,T=v*w-x*E,R=x*b-g*w;for(let I=d;I<d+3;I++){let _=3*f[I];h[_]+=M,h[_+1]+=T,h[_+2]+=R}}for(let d=0;d<l.length;d+=3){let p=Math.hypot(h[d],h[d+1],h[d+2]);if(p)l[d]=h[d]/p,l[d+1]=h[d+1]/p,l[d+2]=h[d+2]/p;else{if(r!==void 0)throw RangeError("normals must be nonzero at vertex "+d/3);l[d+1]=1}}if(i!==void 0){let d=a(i,"tangents",4);for(let p=0;p<d.length;p+=4)if(Math.abs(Math.hypot(d[p],d[p+1],d[p+2])-1)>.001||Math.abs(d[p+3])!==1)throw RangeError("Invalid tangent at vertex "+p/4);u.tangents=d}return u}function Sl(){return`self.onmessage = function(event) {
    try {
      const mesh = (${sa.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`}async function aa(e,{signal:t,worker:r=!0}={}){if(typeof r!="boolean")throw TypeError("worker must be boolean");if(t!==void 0&&(typeof t?.aborted!="boolean"||typeof t.addEventListener!="function"||typeof t.removeEventListener!="function"))throw TypeError("signal must be an AbortSignal");if(t?.aborted)throw t.reason;let{positions:n,indices:i,normals:o,uvs:s,tangents:a}=e,c={positions:n,indices:i,normals:o,uvs:s,tangents:a};if(r&&typeof Worker=="function"){let f,l,u,h;try{f=URL.createObjectURL(new Blob([Sl()],{type:"text/javascript"})),l=new Worker(f),h=await new Promise((d,p)=>{if(u=()=>p(t.reason),t?.addEventListener("abort",u,{once:!0}),t?.aborted)return u();l.onmessage=m=>d(m.data),l.onerror=m=>{m.preventDefault(),d(null)},l.onmessageerror=()=>d(null),l.postMessage(c)})}catch{}finally{u&&t?.removeEventListener("abort",u),l?.terminate(),f&&URL.revokeObjectURL(f)}if(t?.aborted)throw t.reason;if(h?.mesh)return h.mesh;if(h?.message){let d=h.name==="TypeError"?TypeError:RangeError;throw new d(h.message)}}if(await Promise.resolve(),t?.aborted)throw t.reason;return sa(c)}var Nl=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],qr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Gn(e,t){if(!Array.isArray(e)&&!ArrayBuffer.isView(e)||e.length!==3||![e[0],e[1],e[2]].every(Number.isFinite))throw TypeError(t+" must be three finite numbers")}function jn(e){let t=Math.hypot(...e);if(!t||!Number.isFinite(t))throw RangeError("Invalid direction");return[e[0]/t,e[1]/t,e[2]/t]}function fa(e,t,r,n){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");if(![t,r,n].every(Number.isFinite)||t<=0)throw RangeError("Expected a positive aspect and finite coordinates");let{eye:i,m:o}=Bt(e,t),s=(a,c)=>[0,4,8].map(f=>o[f+a]-c*o[f+3]);return{origin:i,direction:jn(qr(s(1,n),s(0,r)))}}var ji=6,Gi=new WeakMap,ca=new WeakMap,la=()=>[1/0,1/0,1/0,-1/0,-1/0,-1/0];function ua(e){let t=ca.get(e);if(t&&t.revision===e.revision)return t;let r=la(),n=e.positions;for(let i=0;i<n.length;i+=3)for(let o=0;o<3;o++)r[o]=Math.min(r[o],n[i+o]),r[o+3]=Math.max(r[o+3],n[i+o]);return t={box:r,revision:e.revision},ca.set(e,t),t}function ha(e,t,r){let n=ua(e.mesh).box,i=e.matrix;for(let o=0;o<3;o++){let s=i[12+o],a=s;for(let c=0;c<3;c++){let f=i[c*4+o],l=f*n[c],u=f*n[c+3];s+=Math.min(l,u),a+=Math.max(l,u)}t[r+o]=s,t[r+o+3]=a}}function Ul({positions:e,indices:t}){return da(t.length/3,(r,n,i)=>{let o=t[r*3]*3,s=t[r*3+1]*3,a=t[r*3+2]*3;for(let c=0;c<3;c++)n[i+c]=Math.min(e[o+c],e[s+c],e[a+c]),n[i+c+3]=Math.max(e[o+c],e[s+c],e[a+c])},Float32Array)}function da(e,t,r=Float64Array){let n=e,i=new r(e*6),o=new Uint32Array(e);for(let c=0;c<e;c++)t(c,i,6*c),o[c]=c;function s(c,f){let l=1/0,u=1/0,h=1/0,d=-1/0,p=-1/0,m=-1/0;for(let x=c;x<f;x++){let g=6*o[x];l=Math.min(l,i[g]),u=Math.min(u,i[g+1]),h=Math.min(h,i[g+2]),d=Math.max(d,i[g+3]),p=Math.max(p,i[g+4]),m=Math.max(m,i[g+5])}let y=[l,u,h,d,p,m];return f-c<=ji?(n-=f-c,n||(i=null),{box:y,start:c,end:f}):{box:y,start:c,end:f,left:null,right:null}}function a(c){let{box:f,start:l,end:u}=c,h=0;for(let m=1;m<3;m++)f[m+3]-f[m]>f[h+3]-f[h]&&(h=m);let d=f[h]+f[h+3],p=l;for(let m=l;m<u;m++){let y=6*o[m]+h;if(i[y]+i[y+3]<d){let x=o[m];o[m]=o[p],o[p++]=x}}Math.min(p-l,u-p)<(u-l)/8&&(p=l+Math.floor((u-l)/2)),c.left=s(l,p),c.right=s(p,u)}return{root:s(0,e),order:o,split:a}}function On(e,t,r){let n=0,i=1/0;for(let o=0;o<3;o++){if(!r[o]){if(t[o]<e[o]||t[o]>e[o+3])return 1/0;continue}let s=(e[o]-t[o])/r[o],a=(e[o+3]-t[o])/r[o];if(n=Math.max(n,Math.min(s,a)),i=Math.min(i,Math.max(s,a)),n>i)return 1/0}return n}function pa(e,t,r,n,i){function o(s,a){if(a===1/0||a>n.limit)return;if(!s.left&&s.end-s.start>ji&&e.split(s),!s.left){for(let l=s.start;l<s.end;l++)i(e.order[l]);return}let c=On(s.left.box,t,r),f=On(s.right.box,t,r);c<=f?(o(s.left,c),o(s.right,f)):(o(s.right,f),o(s.left,c))}o(e.root,On(e.root.box,t,r))}function _l(e){let t=[e[0],e[1],e[2]],r=[e[4],e[5],e[6]],n=[e[8],e[9],e[10]],i=qr(r,n),o=qr(n,t),s=qr(t,r);return[...i,...o,...s,Nl(t,i)]}function kl(e,t,r,n,i){let{mesh:o,matrix:s,material:a}=e,c=r[0]-s[12],f=r[1]-s[13],l=r[2]-s[14],u=i.o,h=i.d;for(let g=0;g<3;g++){let v=t[g*3],w=t[g*3+1],b=t[g*3+2];u[g]=(v*c+w*f+b*l)/t[9],h[g]=(v*n[0]+w*n[1]+b*n[2])/t[9]}let d=ua(o),p=On(d.box,u,h);if(p===1/0||p>i.limit)return;let{positions:m,indices:y}=o;function x(g){let v=y[g*3]*3,w=y[g*3+1]*3,b=y[g*3+2]*3,E=m[w]-m[v],M=m[w+1]-m[v+1],T=m[w+2]-m[v+2],R=m[b]-m[v],I=m[b+1]-m[v+1],_=m[b+2]-m[v+2],F=h[1]*_-h[2]*I,A=h[2]*R-h[0]*_,U=h[0]*I-h[1]*R,N=E*F+M*A+T*U;if(N===0||!a.doubleSided&&N<0)return;let L=u[0]-m[v],k=u[1]-m[v+1],P=u[2]-m[v+2],S=(L*F+k*A+P*U)/N;if(S<0||S>1)return;let z=k*T-P*M,D=P*E-L*T,B=L*M-k*E,O=(h[0]*z+h[1]*D+h[2]*B)/N;if(O<0||S+O>1)return;let X=(R*z+I*D+_*B)/N;X<0||X>i.limit||!Number.isFinite(X)||(i.limit=X,i.item=e,i.rows=t,i.t=g,i.u=S,i.v=O,i.sign=N<0?-1:1)}if(y.length<=3*ji)for(let g=0;g<y.length/3;g++)x(g);else d.tree??=Ul(o),pa(d.tree,u,h,i,x)}function Ll({item:e,rows:t,limit:r,t:n,u:i,v:o,sign:s},a,c){let{positions:f,indices:l,normals:u,uvs:h}=e.mesh,d=l[n*3],p=l[n*3+1],m=l[n*3+2],y=1-i-o;function x(w,b,E){return y*w[d*b+E]+i*w[p*b+E]+o*w[m*b+E]}let g=u&&[x(u,3,0),x(u,3,1),x(u,3,2)];if(!g||!Math.hypot(...g)){let w=b=>[f[b]-f[d*3],f[b+1]-f[d*3+1],f[b+2]-f[d*3+2]];g=qr(w(p*3),w(m*3))}let v=w=>(g[0]*t[w]+g[1]*t[w+3]+g[2]*t[w+6])*s/t[9];return{id:e.id,triangle:n,distance:r,point:[a[0]+r*c[0],a[1]+r*c[1],a[2]+r*c[2]],normal:jn([v(0),v(1),v(2)]),uv:h?[x(h,2,0),x(h,2,1)]:null,barycentric:[y,i,o]}}function ma(e,t,r,n=1/0){if(!e||typeof e.update!="function")throw TypeError("Expected a Scene");if(Gn(t,"origin"),Gn(r,"direction"),!(n===1/0||Number.isFinite(n)&&n>=0))throw RangeError("Expected nonnegative maxDistance");r=jn(r);let i=e.update();if(!i.length)return Gi.delete(e),null;let o=Gi.get(e);if(!o||e.revision===void 0||o.revision!==e.revision||o.dynamic.some(([a,c])=>a.revision!==c)){o=da(i.length,(c,f,l)=>ha(i[c],f,l)),o.revision=e.revision,o.inverses=new Array(i.length);let a=new Map;for(let{mesh:c}of i)c.revision!==void 0&&a.set(c,c.revision);o.dynamic=Array.from(a),Gi.set(e,o)}let s={limit:n,o:[0,0,0],d:[0,0,0],item:null,rows:null,t:0,u:0,v:0,sign:1};return pa(o,t,r,s,a=>kl(i[a],o.inverses[a]??=_l(i[a].matrix),t,r,s)),s.item?Ll(s,t,r):null}function ga(e,{aspect:t=1,fov:r=Math.PI/3,padding:n=1.1,direction:i=[0,.2,1],up:o=[0,1,0]}={}){if(!Number.isFinite(t)||t<=0||!Number.isFinite(n)||n<1||!Number.isFinite(r)||r<=0||r>=Math.PI)throw RangeError("Invalid camera fit settings");Gn(i,"direction"),Gn(o,"up");let s=jn(i),a=e.update();if(!a.length)throw RangeError("No visible geometry to frame");let c=la(),f=new Float64Array(6);for(let m of a){ha(m,f,0);for(let y=0;y<3;y++)c[y]=Math.min(c[y],f[y]),c[y+3]=Math.max(c[y+3],f[y+3])}let l=[0,1,2].map(m=>(c[m+3]+c[m])/2),u=Math.max(1e-6,Math.hypot(...l.map((m,y)=>m-c[y]))),h=Math.atan(Math.tan(r*.5)*Math.min(t,1)),d=u*n/Math.sin(h),p={eye:l.map((m,y)=>m+s[y]*d),target:l,up:Array.from(o),fov:r,near:Math.max(u*1e-5,(d-u)*.5),far:d+u*1.2};return Bt(p,t),p}var tt=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],at=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ye=(e,t,r)=>[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[2]*r],dr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],wa=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Xt=e=>Math.hypot(e[0],e[1],e[2]),Wr=(e,t)=>[e[t],e[t+1],e[t+2]],ya=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],_r=e=>Number.isFinite(e)&&Math.abs(e)<=1e40;function Wi(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3||!Wr(e,0).every(_r))throw TypeError(t+" must contain three finite world coordinates");return Wr(e,0)}function Vi(e,t,r){if(!_r(t)||t<1e-30)throw RangeError("Expected positive finite sphere radius in range");return[Wi(e,"center"),Wi(r,"delta")]}function Pl(e){if(!Array.isArray(e))throw TypeError("Expected terrain source array");let t=0,r=new Set;for(let c of e){let{id:f,mesh:l,matrix:u=ya}=c??{};if(typeof f!="string"||!f.trim()||r.has(f))throw TypeError("Expected unique nonempty terrain id");if(r.add(f),!(l?.positions instanceof Float32Array)||l.positions.length%3||!(l.indices instanceof Uint16Array||l.indices instanceof Uint32Array)||l.indices.length%3)throw TypeError("Expected indexed triangle geometry");if(!(Array.isArray(u)||ArrayBuffer.isView(u))||u.length!==16||!Array.from(u).every(Number.isFinite)||u[3]||u[7]||u[11]||u[15]!==1)throw TypeError("Expected finite affine matrix");if(t+=l.indices.length/3,t>1e6)throw RangeError("Terrain exceeds one million triangles")}let n=new Float64Array(t*9),i=new Uint32Array(t),o=[],s=[],a=0;for(let{id:c,mesh:f,matrix:l=ya}of e){let u=f.positions;s.push(a/9),i.fill(o.length,a/9,a/9+f.indices.length/3),o.push(c);for(let h of f.indices){let d=3*h;if(d>=u.length)throw RangeError("Terrain index outside positions");for(let p=0;p<3;p++){let m=u[d]*l[p]+u[d+1]*l[4+p]+u[d+2]*l[8+p]+l[12+p];if(!_r(m))throw RangeError("Invalid transformed terrain coordinate");n[a++]=m}}}return{data:n,owner:i,names:o,starts:s}}function Hi(e,t,r,n){if(r===n)return null;let i=[1/0,1/0,1/0],o=[-1/0,-1/0,-1/0];for(let l=r;l<n;l++)for(let u=0;u<3;u++){let h=t[l]*9+u;i[u]=Math.min(i[u],e[h],e[h+3],e[h+6]),o[u]=Math.max(o[u],e[h],e[h+3],e[h+6])}if(n-r<=8)return{lo:i,hi:o,start:r,end:n};let s=at(o,i),a=s.indexOf(Math.max(...s)),c=1.5*(i[a]+o[a]),f=r;for(let l=r;l<n;l++){let u=t[l]*9+a;if(e[u]+e[u+3]+e[u+6]<c){let h=t[l];t[l]=t[f],t[f++]=h}}return Math.min(f-r,n-f)<(n-r)/8&&(f=r+n>>1),{lo:i,hi:o,left:Hi(e,t,r,f),right:Hi(e,t,f,n)}}function Xi(e,t,r,n,i,o){let s=0,a=i;for(let c=0;c<3;c++){let f=c===1?r+o:r,l=e.lo[c]-t[c]-f,u=e.hi[c]-t[c]+f;if(n[c]){let h=l/n[c],d=u/n[c];if(s=Math.max(s,Math.min(h,d)),a=Math.min(a,Math.max(h,d)),s>a)return 1/0}else if(l>0||u<0)return 1/0}return s}function Yi(e,t,r,n){for(let i=0;i<e.length;i++){let o=at(e[(i+1)%e.length],e[i]);if(tt(wa(o,at(r,e[i])),t)<-n*Xt(o))return!1}return!0}function xa(e,t,r,n){let i=tt(t,t);if(!i)return 1/0;let o=-tt(e,t)/i;if(o<=0)return 1/0;let s=Xt(Ye(e,t,o));return s>=r-n?1/0:o-Math.sqrt((r-s)*(r+s)/i)}function va(e,t,r,n,i,o,s){let a=tt(t,at(r,e[0])),c=tt(t,i),f=a<0?-1:a>0?1:c>0?-1:1,l=Ye(r,t,-a),u=l,h=Math.abs(a),d=Yi(e,t,l,o);if(!d){h=1/0;for(let y=0;y<e.length;y++){let x=e[y],g=at(e[(y+1)%e.length],x),v=Math.max(0,Math.min(1,tt(at(r,x),g)/tt(g,g))),w=Ye(x,g,v),b=Xt(at(r,w));b<h&&(u=w,h=b)}}if(h<=n+o){let y=d||!h?dr(t,f):dr(at(r,u),1/h),x=Math.max(0,n-h);return x>o||tt(i,y)<-Number.EPSILON*8*Xt(i)?{fraction:0,point:u,normal:y,penetration:x}:null}if(c*f<0){let y=(f*n-a)/c;if(y>=0&&y<=s){let x=Ye(Ye(r,i,y),t,-f*n);if(Yi(e,t,x,o))return{fraction:y,point:x,normal:dr(t,f),penetration:0}}}let p=null;function m(y,x){let g=Ye(at(r,x),i,y),v=Xt(g);!v||tt(g,i)>=0||(s=y,p={fraction:y,point:x,normal:dr(g,1/v),penetration:0})}for(let y=0;y<e.length;y++){let x=e[y],g=at(e[(y+1)%e.length],x),v=at(r,x),w=xa(v,i,n,o);w>=0&&w<=s&&m(w,x);let b=tt(g,g),E=tt(v,g)/b,M=tt(i,g)/b,T=xa(Ye(v,g,-E),Ye(i,g,-M),n,o);if(T>=0&&T<=s){let R=E+M*T;R>=0&&R<=1&&m(T,Ye(x,g,R))}}return p}function zl(e,t,r,n,i,o,s,a,c){let f=t*9,l=e.data,u=[Wr(l,f),Wr(l,f+3),Wr(l,f+6)],h=wa(at(u[1],u[0]),at(u[2],u[0])),d=Xt(h);if(!d)return null;let p=dr(h,1/d);if(!a)return va(u,p,r,n,i,o,s);let m=u.map(([T,R,I])=>[T,R-a,I]),y=u.map(([T,R,I])=>[T,R+a,I]),x=null,g=p[1]!==0,v,w=1/0;function b(T,R,I,_){if(g){let A=I*tt(R,at(T[0],r));if(A<0)g=!1;else if(A<w){w=A;let U=dr(R,I);v={fraction:0,normal:U,point:_(Ye(r,U,A)),penetration:n+A}}}let F=va(T,R,r,n,i,o,s);!F||x&&F.fraction===s&&F.penetration<=x.penetration||(s=F.fraction,F.point=_(F.point),x=F)}let E=Math.sign(p[1]);b(m,p,-E,([T,R,I])=>[T,R+a,I]),b(y,p,E,([T,R,I])=>[T,R-a,I]);let M=c&&g&&Yi(u,p,v.point,o)?v:null;for(let T=0;T<3;T++){let R=(T+1)%3,I=u[T],_=at(u[R],I),F=Math.hypot(_[0],_[2]);if(!F)continue;let A=[-_[2]/F,0,_[0]/F];b([m[T],m[R],y[R],y[T]],A,E,([U,,N])=>{let L=((U-I[0])*_[0]+(N-I[2])*_[2])/(F*F);return Ye(I,_,Math.min(1,Math.max(0,L)))})}return g?M??v:x}function ba(e,t){if(!_r(e)||e<2*t)throw RangeError("Capsule height must be finite and at least twice the radius");return e/2-t}function qi(e,t,r,n,i,o=!1,s=0,a=!1){if(!e.root)return null;let c=null,f=1,l=Math.min(r*1e-6,Math.max(r*1e-10,8*Number.EPSILON*Xt(t)));function u(h,d){if(!(d>f)){if(i.nodesVisited++,h.left){let p=Xi(h.left,t,r+l,n,f,s),m=Xi(h.right,t,r+l,n,f,s);p<=m?(u(h.left,p),u(h.right,m)):(u(h.right,m),u(h.left,p));return}for(let p=h.start;p<h.end;p++){i.trianglesTested++;let m=e.order[p],y=e.owner[m],x=zl(e,m,t,r,n,l,f,s,a);if(!x)continue;let g=e.names[y],v=m-e.starts[y];if(c&&x.fraction===f){let w=x.penetration-c.penetration,b=o?l:0;if(w<-b)continue;if(w<=b){let E=o?x.normal[1]-c.normal[1]:0;if(E<0||E===0&&(g>c.id||g===c.id&&v>c.triangle))continue}}f=x.fraction,c={id:g,triangle:v,...x,distance:Xt(n)*f}}}}return u(e.root,Xi(e.root,t,r+l,n,1,s)),c}var kr=class e{#e;#t={nodesVisited:0,trianglesTested:0};constructor(t){let r=Pl(t),n=new Uint32Array(r.owner.length);for(let i=0;i<n.length;i++)n[i]=i;this.#e={...r,order:n,root:Hi(r.data,n,0,n.length)}}static fromScene(t,r){let n=t.update();return new e(r===void 0?n:n.filter(r))}get size(){return this.#e.order.length}get stats(){return{...this.#t}}sweep(t,r,n){let[i,o]=Vi(t,r,n);return this.#t={nodesVisited:0,trianglesTested:0},qi(this.#e,i,r,o,this.#t)}sweepCapsule(t,r,n,i){let[o,s]=Vi(t,r,i),a=ba(n,r);return this.#t={nodesVisited:0,trianglesTested:0},qi(this.#e,o,r,s,this.#t,!1,a)}move(t,r,n,i){return this.#r(t,r,0,n,i)}moveCapsule(t,r,n,i,o){return this.#r(t,r,ba(n,r),i,o)}#r(t,r,n,i,{maxSlope:o=Math.PI/4,iterations:s=8,snapDistance:a=0,stepHeight:c=0}={}){let[f,l]=Vi(t,r,i);if(!Number.isFinite(o)||o<0||o>Math.PI/2)throw RangeError("maxSlope must be in [0, pi/2]");if(!Number.isInteger(s)||s<1||s>32)throw RangeError("iterations must be an integer from 1 to 32");if(!_r(a)||a<0)throw RangeError("Invalid snapDistance");if(!_r(c)||c<0)throw RangeError("Invalid stepHeight");this.#t={nodesVisited:0,trianglesTested:0};let u=(w,b,E=!1)=>qi(this.#e,w,r,b,this.#t,E,n,!0),h=r*1e-8,d=[],p=Math.cos(o)-1e-12,m=w=>w[1]>0&&w[1]>=p;for(let w=0;w<s;w++){let b=u(f,l);if(!b){f=Ye(f,l,1);break}d.push(b);let E=b.normal;f=Ye(Ye(f,l,b.fraction),E,b.penetration),l=dr(l,1-b.fraction);let M=tt(l,E);if(M<0){let T=Ye(l,E,-M);if(E[1]>0&&!m(E)&&T[1]>Math.max(0,l[1])){let R=[E[0],0,E[2]];l=Ye(l,R,-tt(l,R)/tt(R,R)),l[1]=Math.max(0,l[1])}else l=T}}function y(w,b,E=w[1]){if(!b)return!1;let M=b.normal;if(m(M))return!0;if(!c||M[1]<=0)return!1;let T=b.point[1]+n+r;if(T>E+c+h)return!1;let R=[w[0],w[1]-b.distance,w[2]],I=[0,T-R[1],0];if(I[1]<0||u(R,I)?.fraction<1)return!1;let _=[-M[0]*r*1.1,0,-M[2]*r*1.1],F=Ye(R,I,1);if(u(F,_))return!1;let A=u(Ye(F,_,1),[0,-h,0],!0);return!!A&&m(A.normal)&&A.penetration<=h}if(c>0&&i[1]<=0&&(i[0]||i[2])&&d.some(w=>!m(w.normal)&&w.normal[1]>=0)&&!d.some(w=>w.penetration>r*1e-8)){let w=Wi(t,"center"),b=u(w,[0,-h,0],!0);if(y(w,b)){let E=[0,c,0],M=u(w,E),T=Ye(w,E,M?.fraction??1),R=[i[0],0,i[2]],I=u(T,R),_=Ye(T,R,I?.fraction??1);if(tt(at(_,f),R)>h*Xt(R)){let F=[0,w[1]-_[1]+i[1]-a-h,0],A=u(_,F,!0);A&&y(_,A,w[1])&&A.penetration<=h&&(f=Ye(_,F,A.fraction),d.length=0,M&&d.push(M),I&&d.push(I),d.push(A))}}}let x=i[1]>0?h:Math.max(h,a),g=u(f,[0,-x,0],!0),v=y(f,g);return v&&g.distance>0&&g.distance<=a&&i[1]<=0&&(f[1]-=g.distance,d.push(g)),{position:f,grounded:v,contacts:d}}};async function Ta(e,{sceneIndex:t,signal:r}={}){r?.throwIfAborted();let n;try{if(n=await Pn(e,{sceneIndex:t}),r?.throwIfAborted(),n.lights.length)throw new TypeError("Streamed GLB chunks must use scene-level lights");if(n.animations.length)throw new TypeError("Animated scenes cannot be streamed as static world chunks");let{scene:i,nodeIds:o,dispose:s}=n,a=new Map;for(let c of o)c!==null&&a.set(c,i.get(c));for(let{id:c,mesh:f}of i.update()){let l=a.get(c)??i.get(c);if(l.mesh!==f)throw new TypeError("Skinned scenes cannot be streamed as static world chunks");a.set(c,l)}if(a.size!==i.size)throw new Error("Incomplete world chunk hierarchy");return{nodes:Array.from(a.values()),dispose:s}}catch(i){throw n?.dispose(),r?.throwIfAborted(),i}}function Hr(e,t){if(!Number.isSafeInteger(e)||e<1)throw new RangeError(t+" must be a positive safe integer");return e}function $i(e,t){if(!Number.isFinite(e)||e<0)throw new RangeError(t+" must be a finite nonnegative distance");return e}function Ea(e,t){if(!(Array.isArray(e)||e instanceof Float32Array||e instanceof Float64Array)||e.length!==3||!Array.from(e).every(r=>Number.isFinite(r)&&Number.isFinite(Math.fround(r))))throw new TypeError(t+" must contain three finite float32 coordinates");return Object.freeze(Array.from(e))}function Ma(e){return typeof e=="string"&&e.trim().length>0}function Bl(e,t,r){if(!Array.isArray(r?.nodes)||r.dispose!==void 0&&typeof r.dispose!="function")throw new TypeError("Expected a world asset with a nodes array and optional dispose function");if(r.bytes!==void 0&&Hr(r.bytes,"asset.bytes")>t.bytes)throw new RangeError("Asset exceeds chunk byte reservation: "+t.id);let n=new Set,i=new Map;for(let l of r.nodes){if(!Ma(l?.id)||n.has(l.id))throw new TypeError("Invalid or duplicate local node id");n.add(l.id);let u=l.parent??null;i.has(u)||i.set(u,[]),i.get(u).push(l)}let o=i.get(null)??[];for(let l=0;l<o.length;l++){let u=i.get(o[l].id);if(u)for(let h of u)o.push(h)}if(o.length!==n.size)throw new RangeError("Missing local parent or cycle in chunk "+t.id);let s=t.id,a=l=>s+"/"+l;e.add({id:s,position:t.center});let c=e.bindTransform(s);function f(){if(e.has(s)){try{c()}catch(l){if(l instanceof RangeError)return;throw l}e.remove(s)}}try{for(let l of o)e.add({...l,id:a(l.id),parent:l.parent==null?s:a(l.parent)});e.update()}catch(l){throw f(),l}return f}var Vn=class{#e;#t=new Map;#r;#n;#o;#s;#a;#m;#u;#f;#c;#h=0;#d=0;#l;#i=new Set;#p=new Map;#g=new Map;#y=new Set;#v=0;#x=!1;#b=!1;#w=!1;#T;#E;constructor(t,{chunks:r,load:n,loadDistance:i,unloadDistance:o=i,maxBytes:s,maxChunks:a=64,concurrency:c=4,onError:f=()=>{}}){if(!(t instanceof lt))throw new TypeError("Expected a Scene");if(typeof n!="function"||typeof f!="function")throw new TypeError("load and onError must be functions");if(this.#e=t,this.#r=n,this.#n=f,this.#o=$i(i,"loadDistance"),this.#s=$i(o,"unloadDistance"),o<i)throw new RangeError("unloadDistance must be at least loadDistance");if(this.#a=Hr(s,"maxBytes"),this.#m=Hr(a,"maxChunks"),this.#u=Hr(c,"concurrency"),!Array.isArray(r))throw new TypeError("Expected a chunks array");for(let{id:l,center:u,radius:h=0,bytes:d}of r){if(!Ma(l)||l.includes("/")||this.#t.has(l)||t.has(l))throw new TypeError("Expected a unique, unused chunk id without /");if(Hr(d,"chunk.bytes")>s)throw new RangeError("Chunk exceeds maxBytes: "+l);this.#t.set(l,Object.freeze({id:l,center:Ea(u,"center"),radius:$i(h,"radius"),bytes:d}))}}#A=0;get revision(){return this.#A}get stats(){let t=0,r=0,n=0;for(let i of this.#g.keys())t+=i.bytes;for(let i of this.#p.values())i.signal.aborted&&n++;for(let i of this.#i)!this.has(i.id)&&!this.#p.has(i)&&r++;return{resident:this.#g.size,residentBytes:t,reservedBytes:this.#v,active:this.#p.size,canceling:n,queued:r,failed:this.#y.size}}has(t){return this.#g.has(this.#t.get(t))}update(t){if(this.#x)throw new Error("WorldStream is disposed");let r=Ea(t,"eye");return r.every((n,i)=>n===this.#f?.[i])?this:(this.#b||(this.#d=0,clearTimeout(this.#l),this.#l=void 0),this.#f=r,this.#c=void 0,this.#M(),this)}retry(t){if(this.#x)throw new Error("WorldStream is disposed");let r=this.#t.get(t);if(!r)throw new RangeError("Unknown chunk: "+t);return this.#y.delete(r)&&(this.#c=void 0,this.#M()),this}idle(){return this.#T??Promise.resolve()}dispose(){this.#x||(this.#x=!0,clearTimeout(this.#l),this.#l=void 0,this.#c=[],this.#t.clear(),this.#y.clear(),this.#r=null,this.#M())}#F(){let t=[];for(let r of this.#t.values()){let[n,i,o]=r.center,s=Math.max(0,Math.hypot(n-this.#f[0],i-this.#f[1],o-this.#f[2])-r.radius);s>this.#s&&this.#y.delete(r),!this.#y.has(r)&&s<=(this.#i.has(r)?this.#s:this.#o)&&t.push({chunk:r,d:s})}return t.sort((r,n)=>r.d-n.d),this.#h=0,t}#R(){let t=this.#c??=this.#F();for(;this.#h<t.length&&this.#y.has(t[this.#h].chunk);)this.#h++;this.#i.clear();let r=this.#a;for(let n=this.#h;n<t.length;n++){let{chunk:i}=t[n];if(!(this.#y.has(i)||i.bytes>r)&&(r-=i.bytes,this.#i.add(i),this.#i.size===this.#m||r===0))break}}#M(t=!0){if(this.#b){this.#w=!0;return}this.#b=!0,this.#T??=new Promise(r=>{this.#E=r});try{do{this.#w=!1,t&&this.#R(),t=!0;for(let[r,n]of this.#p)this.#i.has(r)||n.abort();for(let[r,{asset:n,detach:i}]of this.#g)this.#i.has(r)||(this.#g.delete(r),this.#A++,i(),this.#I(r,n),this.#v-=r.bytes);for(let r of this.#i){if(this.#w||this.#p.size>=this.#u||this.#p.size+this.#g.size>=this.#m)break;if(this.#g.has(r)||this.#p.has(r)||r.bytes>this.#a-this.#v)continue;if(this.#d>=16){this.#l??=setTimeout(()=>{this.#l=void 0,this.#d=0,this.#M(!1)},0);break}this.#d++;let n=new AbortController;this.#p.set(r,n),this.#v+=r.bytes,this.#U(r,n.signal)}}while(this.#w)}finally{this.#b=!1,this.#p.size===0&&this.#l===void 0&&(this.#d=0,this.#x&&(this.#e=null,this.#n=null),this.#E(),this.#T=this.#E=void 0)}}#N(t,r){try{this.#n(t,r)}catch{}}#I(t,r){try{r?.dispose?.()}catch(n){this.#N(n,t)}}async#U(t,r){let n,i=!1;try{if(n=await this.#r(t,r),r.aborted||this.#x)return;let o=Bl(this.#e,t,n);if(r.aborted||this.#x){o();return}this.#g.set(t,{asset:n,detach:o}),this.#A++}catch(o){await Promise.resolve(),!r.aborted&&!this.#x&&(i=!0,this.#y.add(t),this.#N(o,t))}finally{this.#g.has(t)||(this.#I(t,n),this.#v-=t.bytes),this.#p.delete(t),this.#M(i)}}};var Aa=[0,0,0],Zi=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ji=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Lr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],_t=(e,t,r)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],pr=e=>Math.hypot(e[0],e[1],e[2]);function Zt(e,t,r,n){if(!Number.isFinite(e)||e<t||e>r)throw RangeError(n+" must be in ["+t+", "+r+"]");return e}function Pr(e,t){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==3)throw TypeError(t+" requires three components");return[0,1,2].map(r=>Zt(e[r],-1e12,1e12,t))}function Ra(e){return{...e,position:e.position.slice(),velocity:e.velocity.slice()}}function Ki(e,t,r){let n=Ji(e.position,t.position),i=Ji(e.velocity,t.velocity),o=e.radius+t.radius;for(let d=0;d<3;d++)if(Math.abs(n[d])>o+Math.abs(i[d])*r)return null;let s=pr(n),a=pr(i);if(s<=o){let d=s?Lr(n,1/s):a?Lr(i,-1/a):[1,0,0],p=o-s;return p<=o*1e-10&&Zi(d,i)>=-1e-9?null:{a:e,b:t,time:0,normal:d,depth:p}}if(!a)return null;let c=-Zi(n,i)/(a*a);if(c<=0)return null;let f=pr(_t(n,i,c));if(f>=o)return null;let l=Math.max(0,c-Math.sqrt((o-f)*(o+f))/a);if(l>r)return null;let u=_t(n,i,l),h=pr(u);return{a:e,b:t,time:l,normal:h?Lr(u,1/h):Lr(i,-1/a),depth:0}}function Dl({a:e,b:t,normal:r,depth:n,point:i},o){let s=1/e.mass,a=t?1/t.mass:0,c=s+a;t?n>0&&(e.position=_t(e.position,r,n*s/c),t.position=_t(t.position,r,-n*a/c)):e.position=_t(i,r,e.radius);let f=Ji(e.velocity,t?t.velocity:Aa),l=-Zi(f,r);if(l<=0)return;let h=(1+(l>o?Math.min(e.restitution,t?.restitution??1):0))*l,d=_t(f,r,l),p=pr(d),m=t?Math.sqrt(e.friction*t.friction):e.friction,y=_t(Lr(r,h),d,p?-Math.min(1,m*h/p):0);e.velocity=_t(e.velocity,y,s/c),t?t.velocity=_t(t.velocity,y,-a/c):pr(e.velocity)<1e-10&&(e.velocity=[0,0,0])}function Cl(e,t){let r=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let{position:o}of e)for(let s=0;s<3;s++)r[s]=Math.min(r[s],o[s]),n[s]=Math.max(n[s],o[s]);let i=0;for(let o=1;o<3;o++)n[o]-r[o]>n[i]-r[i]&&(i=o);return e.map(o=>{let s=o.position[i],a=s+t*o.velocity[i],c=o.radius+8*Number.EPSILON*(Math.abs(s)+Math.abs(a)+o.radius);return{body:o,min:Math.min(s,a)-c,max:Math.max(s,a)+c}}).sort((o,s)=>o.min-s.min)}var Qi=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function Ol(e,t,r,n,i){let o=Math.max(1e-6,2*pr(r)*n);for(let a of e)a.velocity=_t(a.velocity,r,n);let s=n;for(let a=0;a<64&&s>0;a++){let l=function(h){!h||h.time>c||(h.time<c&&(f.length=0,c=h.time),f.push(h))},c=s,f=[];for(let h=0;h<e.length;h++){let d=e[h];if(t){let p=t.sweep(d.position,d.radius,Lr(d.velocity,s));p&&l({a:d,time:s*p.fraction,normal:p.normal,depth:p.penetration,point:p.point})}if(e.length<=16)for(let p=h+1;p<e.length;p++)l(Ki(d,e[p],c))}if(e.length>16){let h=Cl(e,s);for(let d=0;d<h.length;d++){let{body:p,max:m}=h[d];for(let y=d+1;y<h.length&&h[y].min<=m;y++){let x=h[y].body;l(p.id<x.id?Ki(p,x,c):Ki(x,p,c))}}f.length>1&&f.sort((d,p)=>Qi(d.a,p.a)||(d.b&&p.b?Qi(d.b,p.b):+!!d.b-+!!p.b))}if(c>0)for(let h of e)h.position=_t(h.position,h.velocity,c);if(s-=c,!f.length)break;let u=new Set;for(let h of f)u.has(h.a)||u.has(h.b)||(u.add(h.a),h.b&&u.add(h.b),Dl(h,o),i.contacts++)}s>0&&(i.limited=!0);for(let a of e)Pr(a.position,"position"),Pr(a.velocity,"velocity")}var Xn=class{#e=new Map;#t;#r;#n;#o;#s=0;constructor({terrain:t,gravity:r=[0,-9.81,0],fixedStep:n=1/120,maxSteps:i=8}={}){if(this.setTerrain(t),this.#r=Pr(r,"gravity"),this.#n=Zt(n,1/1e4,1,"fixedStep"),!Number.isInteger(i))throw TypeError("maxSteps must be an integer");this.#o=Zt(i,1,64,"maxSteps")}setTerrain(t){if(t!==void 0&&!(t instanceof kr))throw TypeError("Expected TerrainCollision");return this.#t=t,this}get size(){return this.#e.size}add({id:t,position:r,radius:n,velocity:i=Aa,mass:o=1,restitution:s=0,friction:a=0}){if(typeof t!="string"||!t.trim()||this.#e.has(t))throw TypeError("Expected unique nonempty sphere id");if(this.size>=256)throw RangeError("SphereWorld limit is 256 bodies");return this.#e.set(t,{id:t,position:Pr(r,"position"),velocity:Pr(i,"velocity"),radius:Zt(n,1e-6,1e9,"radius"),mass:Zt(o,1e-9,1e9,"mass"),restitution:Zt(s,0,1,"restitution"),friction:Zt(a,0,1,"friction")}),this}#a(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown sphere id");return r}get(t){return Ra(this.#a(t))}setVelocity(t,r){return this.#a(t).velocity=Pr(r,"velocity"),this}remove(t){return this.#e.delete(t)}clear(){this.#e.clear(),this.#s=0}step(t){Zt(t,0,1e9,"elapsedSeconds");let r=this.#n,n=this.#s+t,i=Math.floor(n/r+1e-10),o=Math.min(i,this.#o),s={steps:o,contacts:0,droppedTime:(i-o)*r,limited:!1};if(o){let a=Array.from(this.#e.values(),Ra).sort(Qi);for(let c=0;c<o;c++)Ol(a,this.#t,this.#r,r,s);for(let c of a)this.#e.set(c.id,c)}return this.#s=Math.max(0,n-i*r),s}};var qn=class{#e;#t;#r;#n;#o;#s;#a;#m;#u=!1;#f=[0,0,0];constructor(t,{position:r,radius:n,height:i,gravity:o=9.81,jumpSpeed:s=5,maxSlope:a,iterations:c,snapDistance:f,stepHeight:l}){if(!Number.isFinite(o)||o<0)throw RangeError("Expected nonnegative gravity");if(!Number.isFinite(s)||s<0)throw RangeError("Expected nonnegative jumpSpeed");this.#e=t,this.#t=n,this.#r=i,this.#o=o,this.#s=s,this.#n={maxSlope:a,iterations:c,snapDistance:f,stepHeight:l};let u=t.moveCapsule(r,n,i,[0,0,0],this.#n);this.#a=u.position,this.#m=u.grounded}setTerrain(t){let r=t.moveCapsule(this.#a,this.#t,this.#r,[0,0,0],this.#m?this.#n:{...this.#n,snapDistance:0,stepHeight:0});return this.#e=t,this.#a=r.position,this.#m=r.grounded&&this.#f[1]<=0,this.#m&&(this.#f[1]=0),this}get position(){return this.#a.slice()}get velocity(){return this.#f.slice()}get grounded(){return this.#m}step(t,r=[0,0],n=!1){if(!Number.isFinite(t)||t<=0)throw RangeError("Expected positive seconds");if(!(Array.isArray(r)||ArrayBuffer.isView(r))||r.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1]))throw TypeError("Expected horizontal velocity [vx, vz]");if(typeof n!="boolean")throw TypeError("Expected boolean jump");let i=this.#m&&n&&!this.#u&&this.#s>0,o=this.#m&&!i,s=i?this.#s:this.#f[1],a=o?0:s-this.#o*t,c=[r[0]*t,(s+a)*.5*t,r[1]*t],f=this.#e.moveCapsule(this.#a,this.#t,this.#r,c,o?this.#n:{...this.#n,snapDistance:0,stepHeight:0}),l=a>0&&f.contacts.some(u=>u.normal[1]<0);return this.#f=[(f.position[0]-this.#a[0])/t,f.grounded||l?0:a,(f.position[2]-this.#a[2])/t],this.#a=f.position.slice(),this.#m=f.grounded,this.#u=n,{...f,velocity:this.velocity}}};function Yr(e,t){if(!Number.isSafeInteger(e)||e<1)throw RangeError(t+" must be a positive safe integer");return e}function eo(e){return Number.isFinite(e)&&Number.isFinite(Math.fround(e))}function Gl(e,t,r,n){if(!Array.isArray(t)||!t.length)throw TypeError("Expected a nonempty pages array");let i=new Map,o=[];for(let a of t){let c={...a},{id:f,center:l,radius:u,error:h,bytes:d}=c;if(typeof f!="string"||!f.trim()||i.has(f)||e.has(r+f))throw TypeError("Expected a unique unused geometry page id");if(!(Array.isArray(l)||l instanceof Float32Array||l instanceof Float64Array)||l.length!==3||!Array.from(l).every(eo))throw TypeError("Expected three finite page center coordinates");if(!eo(u)||u<0||!eo(h)||h<0)throw RangeError("Page radius and error must be finite and nonnegative");Yr(d,"page.bytes"),c.center=Object.freeze(Array.from(l)),c.parent??=null,i.set(f,{page:Object.freeze(c),name:r+f,children:[]})}for(let a of i.values()){let{parent:c,error:f,bytes:l}=a.page;if(c===null){if(l>n)throw RangeError("Root pages exceed maxBytes");n-=l,o.push(a)}else{let u=i.get(c);if(!u)throw RangeError("Unknown page parent: "+c);if(f>u.page.error)throw RangeError("Page error must not increase down the hierarchy");u.children.push(a)}}let s=o.slice();for(let a of s)for(let c of a.children)s.push(c);if(s.length!==i.size)throw RangeError("Geometry page cycle");return{nodes:i,roots:o}}function jl(e,t,r){if(!e||typeof e!="object"||Array.isArray(e))throw TypeError("Expected a camera");let{m:n}=Bt(e,Yr(t,"width")/Yr(r,"height")),i=[];for(let a=0;a<3;a++)for(let c of[-1,1]){let f=n[3]+c*n[a],l=n[7]+c*n[a+4],u=n[11]+c*n[a+8];i.push([f,l,u,n[15]+c*n[a+12],Math.hypot(f,l,u)])}let o=e.near??.05,s=r/(2*Math.tan((e.fov??Math.PI/3)/2));return{m:n,near:o,focal:s,score({page:{center:[a,c,f],radius:l,error:u}}){for(let[d,p,m,y,x]of i)if(d*a+p*c+m*f+y<-x*l)return-1;let h=n[3]*a+n[7]*c+n[11]*f+n[15];return u*s/Math.max(o,h-l)}}}function Vl(e){let t=new Set;for(let n of[e.positions,e.indices,e.normals,e.uvs,e.tangents])n!==void 0&&t.add(n.buffer);let r=0;for(let n of t)r+=n.byteLength;return r}function to({probe:e}){try{return e(),!0}catch(t){if(t instanceof RangeError)return!1;throw t}}var ro=class{#e;#t;#r;#n;#o;#s;#a;#m;#u;#f;#c=new Set;#h=new Map;#d=new Map;#l=new Map;#i=new Map;#p=new Set;#g=new Set;#y=0;#v=0;#x=0;#b=0;#w=!1;#T=!1;#E=!1;#A;#F;#R=0;#M;constructor(t,{pages:r,load:n,maxBytes:i,concurrency:o=4,errorPixels:s=2,hysteresis:a=.15,prefix:c="pages/",onError:f=()=>{}}={}){if(!(t instanceof lt))throw TypeError("Expected a native Scene");if(typeof n!="function"||typeof f!="function")throw TypeError("Expected load and onError functions");if(typeof c!="string")throw TypeError("Expected a string prefix");if(!Number.isFinite(s)||s<=0||!Number.isFinite(a)||a<0||a>=1)throw RangeError("Expected errorPixels > 0 and 0 <= hysteresis < 1");this.#s=Yr(i,"maxBytes"),this.#a=Yr(o,"concurrency"),this.#e=t,this.#n=n,this.#o=f,this.#m=s,this.#u=a;let l=Gl(t,r,c,i);this.#t=l.nodes,this.#r=l.roots}get visibleIds(){return Array.from(this.#p,t=>t.page.id)}get stats(){let t=0,r=0,n=0,i=0;for(let o of this.#i.keys())t+=o.page.bytes;for(let o of this.#p)r+=this.#i.get(o).triangles;for(let o of this.#l.values())o.signal.aborted&&n++;for(let o of this.#c)!this.#i.has(o)&&!this.#l.has(o)&&i++;return{resident:this.#i.size,residentBytes:t,reservedBytes:this.#y,active:this.#l.size,canceling:n,queued:i,failed:this.#g.size,visible:this.#p.size,triangles:r,blocked:this.#v,evictions:this.#b,loads:this.#x}}update(t,r,n){if(this.#E)throw Error("GeometryPages is disposed");let i=jl(t,r,n),o=this.#f;return o&&i.focal===o.focal&&i.near===o.near&&i.m.every((s,a)=>s===o.m[a])?this:(this.#f=i,this.#S(!0),this)}retry(t){if(this.#E)throw Error("GeometryPages is disposed");let r=this.#t.get(t);if(!r)throw RangeError("Unknown geometry page: "+t);return this.#g.delete(r)&&this.#S(!0),this}idle(){return this.#A??Promise.resolve()}dispose(){this.#E||(this.#E=!0,this.#t.clear(),this.#r=[],this.#f=void 0,this.#g.clear(),this.#n=null,this.#S(!0))}#N(){let t=this.#h;this.#h=new Map,this.#c.clear(),this.#d.clear(),this.#v=0;let r=this.#s,n=[];for(let s of this.#r){let a=this.#f.score(s);a<0||this.#g.has(s)||(r-=s.page.bytes,this.#c.add(s),n.push({node:s,score:a}))}let i=n;for(;i.length;){let s=[];i.sort((a,c)=>c.score-a.score);for(let{node:a,score:c}of i){let f=this.#m*(t.has(a)?1-this.#u:1);if(!a.children.length||c<=f)continue;let l=0,u=!1,h=[];for(let d of a.children){let p=this.#f.score(d);if(!(p<0)){if(this.#g.has(d)){u=!0;break}l+=d.page.bytes,h.push({node:d,score:p})}}if(!(u||!h.length)){if(l>r){this.#v++;continue}r-=l,this.#h.set(a,h.map(d=>d.node));for(let d of h)this.#c.add(d.node),s.push(d)}}i=s}let o=new Set;for(let{node:s}of n)this.#i.has(s)?this.#I(s,o):this.#d.set(s,null);this.#U(o);for(let[s,a]of this.#l)this.#c.has(s)||a.abort();for(let[s,a]of this.#i)this.#c.has(s)||(this.#i.delete(s),this.#b++,to(a)&&this.#e.remove(s.name),this.#k(s,a.asset),this.#y-=s.page.bytes)}#I(t,r){let n=[t];for(;n.length;){let i=n.pop(),o=this.#h.get(i);if(o){let s={node:i,missing:0};for(let a of o)this.#i.has(a)||(this.#d.set(a,s),s.missing++);if(!s.missing){for(let a of o)n.push(a);continue}}r.add(i)}}#U(t){for(let r of this.#p)!t.has(r)&&to(this.#i.get(r))&&this.#e.set(r.name,{visible:!1});for(let r of t)this.#p.has(r)||this.#e.set(r.name,{visible:!0});this.#p=t}#L(t){if(!this.#d.has(t))return;let r=this.#d.get(t);if(this.#d.delete(t),r&&--r.missing)return;let n=new Set;this.#I(r?.node??t,n),r&&(this.#p.delete(r.node),to(this.#i.get(r.node))&&this.#e.set(r.node.name,{visible:!1}));for(let i of n)this.#p.add(i),this.#e.set(i.name,{visible:!0})}#S(t=!1){if(this.#w||=t,!this.#T){this.#T=!0,this.#A??=new Promise(r=>{this.#F=r});try{do{this.#w&&(this.#w=!1,this.#N()),(this.#E||!this.#d.size)&&(clearTimeout(this.#M),this.#M=void 0);for(let r of this.#d.keys()){if(this.#w||this.#l.size>=this.#a)break;if(this.#l.has(r)||r.page.bytes>this.#s-this.#y)continue;if(this.#R>=16){this.#M??=setTimeout(()=>{this.#R=0,this.#M=void 0,this.#S()},0);break}let n=new AbortController;this.#R++,this.#y+=r.page.bytes,this.#l.set(r,n),this.#P(r,n.signal)}}while(this.#w)}finally{this.#T=!1,!this.#l.size&&this.#M===void 0&&(this.#R=0,this.#E&&(this.#e=this.#o=null),this.#F(),this.#A=this.#F=void 0)}}}#_(t,r){try{this.#o(r,t.page)}catch{}}#k(t,r){try{r?.dispose?.()}catch(n){this.#_(t,n)}}async#P(t,r){let n,i=!1;try{if(n=await this.#n(t.page,r),r.aborted||this.#E)return;let{mesh:o,material:s=null,dispose:a}=n;if(a!==void 0&&typeof a!="function")throw TypeError("Expected an asset dispose function");if(Vl(o)>t.page.bytes)throw RangeError("Mesh exceeds page byte reservation: "+t.page.id);let c=o.indices.length/3;if(r.aborted||this.#E)return;this.#e.add({id:t.name,mesh:o,material:s,visible:!1});let f=this.#e.bindTransform(t.name);if(r.aborted||this.#E){this.#e.remove(t.name);return}this.#i.set(t,{asset:n,probe:f,triangles:c}),this.#x++,this.#L(t)}catch(o){await Promise.resolve(),!r.aborted&&!this.#E&&(i=!0,this.#g.add(t),this.#_(t,o))}finally{this.#i.has(t)||(this.#k(t,n),this.#y-=t.page.bytes),this.#l.delete(t),this.#S(i)}}};var Xl=new Uint8Array(new Uint16Array([1]).buffer)[0]===1,no=[["positions",3,0],["normals",3,1],["uvs",2,2],["tangents",4,4]];function Ia(e){let t=e.positions?.length/3;if(!Number.isInteger(t)||t<=0)throw RangeError("Invalid page vertex count");for(let[n,i]of no){let o=e[n];if(o!==void 0){if(!(o instanceof Float32Array)||o.length!==t*i||!o.every(Number.isFinite))throw RangeError("Invalid page "+n);if(n==="tangents"){for(let s=0;s<o.length;s+=4)if(Math.abs(Math.hypot(o[s],o[s+1],o[s+2])-1)>.001||Math.abs(o[s+3])!==1)throw RangeError("Invalid page tangent frame")}}}let{indices:r}=e;if(!(r instanceof Uint16Array||r instanceof Uint32Array)||!r.length||r.length%3||!r.every(n=>n<t))throw RangeError("Invalid page indices")}function Sa(e,t,r){let n=no.filter(([,,o])=>!o||r&o).map(([o,s])=>[o,Float32Array,e*s]);n.push(["indices",r&8?Uint32Array:Uint16Array,t]);let i=n.reduce((o,[,s,a])=>o+s.BYTES_PER_ELEMENT*a,16);return{fields:n,bytes:i}}function Na(e,t,r){let n={},i=new DataView(e),o=16;for(let[s,a,c]of t)if(Xl)n[s]=new a(e,o,c),r&&n[s].set(r[s]),o+=a.BYTES_PER_ELEMENT*c;else{let f=a===Float32Array?"Float32":a===Uint16Array?"Uint16":"Uint32";r||(n[s]=new a(c));for(let l=0;l<c;l++,o+=a.BYTES_PER_ELEMENT)r?i["set"+f](o,r[s][l],!0):n[s][l]=i["get"+f](o,!0)}return n}function Ua(e){Ia(e);let t=e.positions.length/3,r=e.indices.length,n=e.indices instanceof Uint32Array?8:0;for(let[c,,f]of no)e[c]&&(n|=f);let{fields:i,bytes:o}=Sa(t,r,n),s=new ArrayBuffer(o),a=new DataView(s);return[827344705,t,r,n].forEach((c,f)=>a.setUint32(f*4,c,!0)),Na(s,i,e),s}function _a(e){let t=ArrayBuffer.isView(e)?new Uint8Array(e.buffer,e.byteOffset,e.byteLength).slice().buffer:e;if(!(t instanceof ArrayBuffer)||t.byteLength<16)throw RangeError("Missing mesh page header");let r=new DataView(t),n=r.getUint32(12,!0);if(r.getUint32(0,!0)!==827344705||n>15)throw RangeError("Unsupported mesh page format");let{fields:i,bytes:o}=Sa(r.getUint32(4,!0),r.getUint32(8,!0),n);if(o!==t.byteLength)throw RangeError("Invalid mesh page length");let s=Na(t,i);return Ia(s),s}function ka(e){let t=2166136261;for(let r of new Uint8Array(e))t=Math.imul(t^r,16777619);return t>>>0}function ql(e,{material:t,fetch:r=globalThis.fetch}={}){let n=new URL(e,globalThis.location?.href);return async(i,o)=>{if(o?.throwIfAborted(),!i.url)throw TypeError("Missing mesh page URL");let s=await r(new URL(i.url,n),{signal:o});if(!s.ok)throw Error("Mesh page "+i.id+" HTTP "+s.status);let a=await s.arrayBuffer();if(o?.throwIfAborted(),a.byteLength!==i.bytes)throw RangeError("Mesh page byte count mismatch");if(i.checksum!==void 0&&ka(a)!==i.checksum)throw Error("Mesh page checksum mismatch");return{mesh:_a(a),material:t}}}function Fa(e,t,r){let n=new Float32Array(r+1);for(let i=0;i<=r;i++)if(n[i]=e+t*(i/r-.5),!Number.isFinite(n[i])||i&&n[i]<=n[i-1])throw RangeError("Heightfield coordinates exceed float32 precision");return n}function Wl(e,t){let{stride:r,heights:n,cells:i,xs:o,zs:s}=e,{x:a,z:c,step:f}=t,l=i*f,u=1/0,h=-1/0,d=0,p=0;for(let m=0;m<=l;m++){let y=c+m-m%f,x=m%f?(s[c+m]-s[y])/(s[y+f]-s[y]):0;for(let g=0;g<=l;g++){let v=(c+m)*r+a+g,w=n[v];u=Math.min(u,w),h=Math.max(h,w);let b=a+g-g%f,E=g%f?(o[a+g]-o[b])/(o[b+f]-o[b]):0;if(!E&&!x)continue;let M=v-g%f-m%f*r,T=n[M],R=f*r,I=T+(E>x?(E-x)*(n[M+f]-T):(x-E)*(n[M+R]-T))+(E&&x?Math.min(E,x)*(n[M+R+f]-T):0),_=Math.abs(w-I);d=Math.max(d,_),(!g||!m||g===l||m===l)&&(p=Math.max(p,_))}}return{low:u,high:h,error:d,edge:p}}function Hl(e,t,r){let{stride:n,heights:i,cells:o,xs:s,zs:a}=e,c=o+1,f=c*c,l=f+(r?4*o:0),u=new Float32Array(l*3),h=new Float32Array(l*3),d=new Float32Array(l*2),p=l<=65536?Uint16Array:Uint32Array,m=o*o+(r?4*o:0),y=new p(6*m),x=0;function g(w,b,E,M){y[x++]=w,y[x++]=E,y[x++]=M,y[x++]=w,y[x++]=M,y[x++]=b}let v=n-1;for(let w=0;w<c;w++)for(let b=0;b<c;b++){let E=w*c+b,M=t.x+b*t.step,T=t.z+w*t.step;u.set([s[M],i[T*n+M],a[T]],3*E),d.set([M/v,T/v],2*E);let R=Math.max(M-1,0),I=Math.min(M+1,v),_=Math.max(T-1,0),F=Math.min(T+1,v),A=(i[T*n+R]-i[T*n+I])/(s[I]-s[R]),U=(i[_*n+M]-i[F*n+M])/(a[F]-a[_]),N=Math.hypot(A,1,U);h.set([A/N,1/N,U/N],3*E),b&&w&&g(E-c-1,E-c,E-1,E)}if(r){let w=[];for(let b=0;b<o;b++)w.push(b);for(let b=0;b<o;b++)w.push(b*c+o);for(let b=0;b<o;b++)w.push(f-1-b);for(let b=0;b<o;b++)w.push((o-b)*c);for(let b=0;b<w.length;b++){let E=w[b],M=f+b,T=(b+1)%w.length;u.set(u.subarray(3*E,3*E+3),3*M),u[3*M+1]-=r,h.set(h.subarray(3*E,3*E+3),3*M),d.set(d.subarray(2*E,2*E+2),2*M),g(E,M,w[T],f+T)}}return{positions:u,normals:h,indices:y,uvs:d}}function Yl({height:e,size:t=100,center:r=[0,0],levels:n=3,cells:i=16,skirt:o}){if(typeof e!="function")throw TypeError("Expected a height function");if(!Number.isFinite(t)||t<=0||r?.length!==2||!Number.isFinite(r[0])||!Number.isFinite(r[1])||o!==void 0&&(!Number.isFinite(o)||o<0))throw RangeError("Invalid heightfield size, center or skirt");if(!Number.isInteger(n)||n<1||n>9||!Number.isInteger(i)||i<1||i*2**(n-1)>4096)throw RangeError("Invalid heightfield levels or cells");let s=2**(n-1),a=i*s,c=a+1,f=Fa(r[0],t,a),l=Fa(r[1],t,a),u=new Float32Array(c*c);for(let g=0;g<=a;g++)for(let v=0;v<=a;v++){let w=e(f[v],l[g]);if(!Number.isFinite(w)||!Number.isFinite(Math.fround(w)))throw RangeError("Invalid height at "+v+","+g);u[g*c+v]=w}let h={stride:c,heights:u,cells:i,xs:f,zs:l},d=[],p=0;function m(g,v,w,b,E){let M=g+"-"+v/(b*i)+"-"+w/(b*i),T={id:M,parent:E,x:v,z:w,step:b};if(Object.assign(T,Wl(h,T)),d.push(T),g>0&&(p=Math.max(p,T.edge)),b>1){let R=i*b/2;for(let I of[0,R])for(let _ of[0,R]){let F=m(g+1,v+_,w+I,b/2,M);T.error=Math.max(T.error,F.error)}}return T}m(0,0,0,s,null),o??=2*p+t/a*.05;let y=[],x=new Map;for(let g of d){let{id:v,parent:w,x:b,z:E,step:M,error:T,low:R,high:I}=g,_=i*M,F=Math.fround(R-o),A=[(f[b]+f[b+_])/2,(F+I)/2,(l[E]+l[E+_])/2],U=Math.hypot(f[b+_]-f[b],I-F,l[E+_]-l[E])/2;if(!Number.isFinite(Math.fround(U))||!Number.isFinite(Math.fround(T)))throw RangeError("Heightfield radius or error exceeds float32 range");let N=Ua(Hl(h,g,o)),L=v+".agp";x.set(L,N),y.push({id:v,parent:w,center:A,radius:U,error:T,url:L,bytes:N.byteLength,checksum:ka(N)})}return{pages:y,files:x}}var $r=[0,0,0],Zn=[[1,0,0],[0,1,0],[0,0,1]],Jn=[0,1,2],gt=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],oo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],kt=(e,t)=>[t*e[0],t*e[1],t*e[2]],ze=(e,t,r=1)=>[e[0]+r*t[0],e[1]+r*t[1],e[2]+r*t[2]],Lt=(e,t)=>ze(e,t,-1),Je=e=>Math.sqrt(gt(e,e)),Kn=(e,t)=>Math.min(t,Math.max(-t,e)),oi=e=>e<0?-1:1,so=(e,t)=>e.id<t.id?-1:e.id>t.id?1:0;function rt(e,t,r=-1e9,n=1e9){if(!Number.isFinite(e)||e<r||e>n)throw RangeError(t+" must be in ["+r+", "+n+"]");return e}function Wn(e,t,r){if(!Number.isInteger(e))throw TypeError(t+" must be an integer");return rt(e,t,1,r)}function Ct(e,t,r=3){if(!(Array.isArray(e)||ArrayBuffer.isView(e))||e.length!==r)throw TypeError(t+" requires "+r+" components");return Array.from(e,n=>rt(n,t))}function io(e,t){rt(e[0],t),rt(e[1],t),rt(e[2],t)}function La(e,t){if(typeof e!="string"||!e.trim()||t.has(e))throw TypeError("Expected a unique nonempty id")}function ja(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);if(!(t>1e-12))throw RangeError("Degenerate rotation");return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function ao(e,t,r){let n=Je(t);if(!n)return e;let i=n*r/2,o=Math.cos(i),s=Math.sin(i)/n,a=s*t[0],c=s*t[1],f=s*t[2];return ja([o*e[0]+e[3]*a+(c*e[2]-f*e[1]),o*e[1]+e[3]*c+(f*e[0]-a*e[2]),o*e[2]+e[3]*f+(a*e[1]-c*e[0]),e[3]*o-(a*e[0]+c*e[1]+f*e[2])])}function Qn(e){let t=e[0],r=e[1],n=e[2],i=e[3];return[[1-2*(r*r+n*n),2*(t*r+i*n),2*(t*n-i*r)],[2*(t*r-i*n),1-2*(t*t+n*n),2*(r*n+i*t)],[2*(t*n+i*r),2*(r*n-i*t),1-2*(t*t+r*r)]]}var Zr=(e,t)=>ze(ze(kt(e[0],t[0]),e[1],t[1]),e[2],t[2]),$l=(e,t)=>e.map(r=>gt(r,t));function co(e,t,r){let n=e[0],i=e[1],o=e[2],s=gt(n,r)*t[0],a=gt(i,r)*t[1],c=gt(o,r)*t[2];return[n[0]*s+i[0]*a+o[0]*c,n[1]*s+i[1]*a+o[1]*c,n[2]*s+i[2]*a+o[2]*c]}var Va=(e,t)=>co(e.frame,e.inverseInertia,t);function fo(e,t,r){let n=Ct(t,"velocity"),i=Ct(r,"angularVelocity");if(!e.mass&&(Je(n)||Je(i)))throw RangeError("Static bodies cannot move");e.velocity=n,e.angularVelocity=i}function Kl({id:e,shape:t,position:r,rotation:n=[0,0,0,1],velocity:i=$r,angularVelocity:o=$r,friction:s=.6,restitution:a=0,mass:c=1,radius:f,halfExtents:l}){let u={id:e,shape:t,position:Ct(r,"position"),rotation:ja(Ct(n,"rotation",4)),mass:rt(c,"mass",0,1e6),friction:rt(s,"friction",0,4),restitution:rt(a,"restitution",0,1)};if(u.frame=Qn(u.rotation),u.im=c?1/rt(c,"mass",1e-6,1e6):0,fo(u,i,o),t==="sphere")u.radius=rt(f,"radius",1e-5,1e6),u.inertia=Jn.map(()=>.4*c*f*f);else if(t==="box"){let h=u.halfExtents=Ct(l,"halfExtents").map(d=>rt(d,"halfExtents",1e-5,1e6));u.inertia=Jn.map(d=>c*(h[(d+1)%3]**2+h[(d+2)%3]**2)/3)}else throw TypeError("Expected sphere or box");return u.inverseInertia=u.inertia.map(h=>c?1/h:0),u.extent=u.radius??Math.min(...u.halfExtents),u.offset=0,u.correction=null,u}function Zl(e,t,r){if(Za(e.velocity,t,r),e.position=ze(e.position,e.velocity,r),!Je(e.angularVelocity))return;let n=e.angularVelocity,i;if(e.shape==="box"){i=co(e.frame,e.inertia,n);let o=Qn(ao(e.rotation,n,r/2));n=co(o,e.inverseInertia,i)}e.rotation=ao(e.rotation,n,r),e.frame=Qn(e.rotation),i&&(e.angularVelocity=Va(e,i))}function Jl(e,t){let r=Lt(t.position,e.position),n=e.radius+t.radius,i=Je(r);if(i>n)return[];let o=i?kt(r,1/i):Zn[0];return[{n:o,depth:n-i,p:ze(e.position,o,(e.radius+i-t.radius)/2)}]}function Pa(e,t){let r=e.halfExtents,n=$l(e.frame,Lt(t.position,e.position)),i=n.map((c,f)=>c-Kn(c,r[f])),o=Je(i);if(o>t.radius)return[];let s,a;if(o)s=Zr(e.frame,kt(i,1/o)),a=t.radius-o;else{let c=r.map((l,u)=>l-Math.abs(n[u])),f=c.indexOf(Math.min(...c));s=kt(e.frame[f],oi(n[f])),a=t.radius+c[f]}return[{n:s,depth:a,p:ze(t.position,s,a/2-t.radius)}]}function za(e,t,r,n){let i=e.frame[0],o=e.frame[1],s=e.frame[2],a=e.halfExtents;return Math.abs(i[0]*t+i[1]*r+i[2]*n)*a[0]+Math.abs(o[0]*t+o[1]*r+o[2]*n)*a[1]+Math.abs(s[0]*t+s[1]*r+s[2]*n)*a[2]}function Ba(e,t,r){let n=e.position;for(let i of Jn)t!==i&&(n=ze(n,e.frame[i],oi(gt(e.frame[i],r))*e.halfExtents[i]));return n}function Ql(e,t,r,n,i){let o=Ba(e,r,i),s=Ba(t,n,kt(i,-1)),a=e.frame[r],c=t.frame[n],f=Lt(s,o),l=gt(a,c),u=gt(f,a),h=gt(f,c),d=Kn((u-l*h)/(1-l*l),e.halfExtents[r]),p=Kn(l*d-h,t.halfExtents[n]);return kt(ze(ze(o,a,Kn(u+l*p,e.halfExtents[r])),ze(s,c,p)),.5)}function lo(e,t,r){return(e[0]-t[0])*r[0]+(e[1]-t[1])*r[1]+(e[2]-t[2])*r[2]}function Da(e,t,r,n){if(!e.length)return e;let i,o=e[e.length-1],s=lo(o,t,r)-n;for(let a=0;a<e.length;a++){let c=e[a],f=lo(c,t,r)-n;(f>0||f*s<0)&&(i??=e.slice(0,a)),f*s<0&&i.push(ze(o,Lt(c,o),s/(s-f))),i&&f<=0&&i.push(c),o=c,s=f}return i??e}function Ca(e,t,r,n,i){let o=Math.abs(gt(t.frame[0],n)),s=Math.abs(gt(t.frame[1],n)),a=Math.abs(gt(t.frame[2],n)),c=o>=s&&o>=a?0:s>=a?1:2,f=ze(e.position,n,e.halfExtents[r]),l=ze(t.position,t.frame[c],-oi(gt(t.frame[c],n))*t.halfExtents[c]),u=(c+1)%3,h=(c+2)%3,d=t.halfExtents[u],p=t.halfExtents[h],m=ze(l,t.frame[u],d),y=ze(l,t.frame[u],-d),x=t.frame[h],g=[ze(m,x,p),ze(y,x,p),ze(y,x,-p),ze(m,x,-p)];for(let w of Jn)w!==r&&(g=Da(g,f,e.frame[w],e.halfExtents[w]),g=Da(g,f,kt(e.frame[w],-1),e.halfExtents[w]));let v=[];for(let w of g){let b=lo(f,w,n);b>=-1e-10&&v.push({p:ze(w,n,b/2),depth:Math.max(0,b),n:i})}return v}function eu(e,t){let r=Lt(t.position,e.position),n=1/0,i,o,s,a,c,f;function l(h,d,p,m,y,x){let g=r[0]*h+r[1]*d+r[2]*p,v=za(e,h,d,p)+za(t,h,d,p)-Math.abs(g);if(v<0)return!1;if(v+(m?0:1e-6)<n){let w=oi(g);i=w*h,o=w*d,s=w*p,n=v,a=m,c=y,f=x}return!0}for(let h of[e,t])for(let d=0;d<3;d++){let p=h.frame[d];if(!l(p[0],p[1],p[2],h,d))return[]}for(let h=0;h<3;h++)for(let d=0;d<3;d++){let p=e.frame[h],m=t.frame[d],y=p[1]*m[2]-p[2]*m[1],x=p[2]*m[0]-p[0]*m[2],g=p[0]*m[1]-p[1]*m[0],v=Math.sqrt(y*y+x*x+g*g);if(v>1e-7){let w=1/v;if(!l(w*y,w*x,w*g,null,h,d))return[]}}let u=[i,o,s];return a?a===e?Ca(e,t,c,u,u):Ca(t,e,c,kt(u,-1),u):[{n:u,depth:n,p:Ql(e,t,c,f,u)}]}function Xa(e,t){return e.radius&&t.radius?Jl(e,t):t.radius?Pa(e,t):e.radius?Pa(t,e).map(r=>({...r,n:kt(r.n,-1)})):eu(e,t)}var ei=3,ti=6,ri=9,ni=12,gr=15,ct=16,Qt=10,qt=Qt+17,Ot=qt+17,mr=Ot+17,qa=0,Wa=1,Ha=2,Ya=3,ii=4,uo=5,ho=6,$a=7,po=8,mo=9;function Kr(e,t,r){return e[t]*r[0]+e[t+1]*r[1]+e[t+2]*r[2]}function Oa(e,t,r,n,i,o){let s=n.frame[0],a=n.frame[1],c=n.frame[2],f=n.inverseInertia;e[t]=i[1]*o[2]-i[2]*o[1],e[t+1]=i[2]*o[0]-i[0]*o[2],e[t+2]=i[0]*o[1]-i[1]*o[0];let l=Kr(e,t,s)*f[0],u=Kr(e,t,a)*f[1],h=Kr(e,t,c)*f[2];e[r]=s[0]*l+a[0]*u+c[0]*h,e[r+1]=s[1]*l+a[1]*u+c[1]*h,e[r+2]=s[2]*l+a[2]*u+c[2]*h}function Hn(e,t,r,n,i,o,s){e[t]=s[0],e[t+1]=s[1],e[t+2]=s[2],Oa(e,t+ei,t+ri,r,i,s),Oa(e,t+ti,t+ni,n,o,s),e[t+gr]=r.im+n.im+Jt(e,t+ei,e,t+ri)+Jt(e,t+ti,e,t+ni),e[t+ct]=0}function Jt(e,t,r,n){return e[t]*r[n]+e[t+1]*r[n+1]+e[t+2]*r[n+2]}function Ka(e,t,r,n,i){return Jt(e,t,r,i)-Jt(e,t,r,n)+Jt(e,t+ti,r,i+3)-Jt(e,t+ei,r,n+3)}function Za(e,t,r){e[0]+=t[0]*r,e[1]+=t[1]*r,e[2]+=t[2]*r}function Yn(e,t,r,n,i){e[t]+=r[n]*i,e[t+1]+=r[n+1]*i,e[t+2]+=r[n+2]*i}function tu(e,t,r,n,i,o,s,a){o&&(Yn(r,n,e,t,-o*s),Yn(r,i,e,t,o*a),Yn(r,n+3,e,t+ri,-o),Yn(r,i+3,e,t+ni,o))}function ru(e,t,r){let n=Zr(e.frame,r.anchorA),i=Zr(t.frame,r.anchorB),o=Lt(ze(t.position,i),ze(e.position,n)),s=Je(o),a=s?kt(o,1/s):Zn[0];return{a:e,b:t,r:n,s:i,n:a,bias:.65*(r.length-s)}}function nu(e,t,r,n){let{a:i,b:o,n:s,p:a}=n;if(e[t+qa]=i.offset,e[t+Wa]=o.offset,e[t+Ha]=i.im,e[t+Ya]=o.im,e[t+mo]=0,!a){Hn(e,t+Qt,i,o,n.r,n.s,s),e[t+ii]=0,e[t+uo]=n.bias;return}let c=Lt(a,i.position),f=Lt(a,o.position);Hn(e,t+Qt,i,o,c,f,s);let l=oo(s,Math.abs(s[0])<.8?Zn[0]:Zn[1]),u=kt(l,1/Je(l));Hn(e,t+qt,i,o,c,f,u),Hn(e,t+Ot,i,o,c,f,oo(s,u));let h=Jt(e,t+qt+ei,e,t+Ot+ri)+Jt(e,t+qt+ti,e,t+Ot+ni),d=Ka(e,t+Qt,r,i.offset,o.offset);e[t+$a]=h,e[t+po]=e[t+qt+gr]*e[t+Ot+gr]-h*h,e[t+ho]=Math.sqrt(i.friction*o.friction),e[t+ii]=d<-.5?-d*Math.max(i.restitution,o.restitution):0,e[t+uo]=.65*Math.max(0,n.depth-1e-4)}function At(e,t,r,n,i){return e[t]*r+e[t+1]*n+e[t+2]*i}function iu(e,t,r,n){let i=e[t+qa]|0,o=e[t+Wa]|0,s=e[t+Ha],a=e[t+Ya],c=t+Qt,f=e[c+ct],l=e[t+mo],u=r[i],h=r[i+1],d=r[i+2],p=r[o],m=r[o+1],y=r[o+2],x=r[i+3],g=r[i+4],v=r[i+5],w=r[o+3],b=r[o+4],E=r[o+5],M=f+(e[t+ii]-(At(e,c,p,m,y)-At(e,c,u,h,d)+At(e,c+6,w,b,E)-At(e,c+3,x,g,v)))/e[c+gr],T=l+(e[t+uo]-Ka(e,c,r,i+6,o+6))/e[c+gr];n&&(M=Math.max(0,M),T=Math.max(0,T)),e[c+ct]=M,e[t+mo]=T;{let I=M-f;if(I){let _=-I*s,F=I*a;u+=e[c]*_,h+=e[c+1]*_,d+=e[c+2]*_,p+=e[c]*F,m+=e[c+1]*F,y+=e[c+2]*F,x+=e[c+9]*-I,g+=e[c+10]*-I,v+=e[c+11]*-I,w+=e[c+12]*I,b+=e[c+13]*I,E+=e[c+14]*I}}let R=T-l;if(R){let I=-R*s,_=R*a;r[i+6]+=e[c]*I,r[i+7]+=e[c+1]*I,r[i+8]+=e[c+2]*I,r[o+6]+=e[c]*_,r[o+7]+=e[c+1]*_,r[o+8]+=e[c+2]*_,r[i+9]+=e[c+9]*-R,r[i+10]+=e[c+10]*-R,r[i+11]+=e[c+11]*-R,r[o+9]+=e[c+12]*R,r[o+10]+=e[c+13]*R,r[o+11]+=e[c+14]*R}if(n&&e[t+ho]&&!(e[t+po]<=0)){let I=t+qt,_=t+Ot,F=e[t+$a],A=e[t+po],U=At(e,I,p,m,y)-At(e,I,u,h,d)+At(e,I+6,w,b,E)-At(e,I+3,x,g,v),N=At(e,_,p,m,y)-At(e,_,u,h,d)+At(e,_+6,w,b,E)-At(e,_+3,x,g,v),L=e[t+ho]*M,k=e[I+ct]+(F*N-e[_+gr]*U)/A,P=e[_+ct]+(F*U-e[I+gr]*N)/A,S=k*k+P*P;if(S>L*L){let z=Math.sqrt(S);k*=L/z,P*=L/z}{let z=k-e[I+ct];if(z){let D=-z*s,B=z*a;u+=e[I]*D,h+=e[I+1]*D,d+=e[I+2]*D,p+=e[I]*B,m+=e[I+1]*B,y+=e[I+2]*B,x+=e[I+9]*-z,g+=e[I+10]*-z,v+=e[I+11]*-z,w+=e[I+12]*z,b+=e[I+13]*z,E+=e[I+14]*z}}{let z=P-e[_+ct];if(z){let D=-z*s,B=z*a;u+=e[_]*D,h+=e[_+1]*D,d+=e[_+2]*D,p+=e[_]*B,m+=e[_+1]*B,y+=e[_+2]*B,x+=e[_+9]*-z,g+=e[_+10]*-z,v+=e[_+11]*-z,w+=e[_+12]*z,b+=e[_+13]*z,E+=e[_+14]*z}}e[I+ct]=k,e[_+ct]=P}r[i]=u,r[i+1]=h,r[i+2]=d,r[o]=p,r[o+1]=m,r[o+2]=y,r[i+3]=x,r[i+4]=g,r[i+5]=v,r[o+3]=w,r[o+4]=b,r[o+5]=E}function Ga(e,t){return e?.length>=t?e:new Float64Array(Math.max(t,2*(e?.length??0)))}function $n(e,t,r){r[0]=e[t],r[1]=e[t+1],r[2]=e[t+2]}function ou(e,t,r,n,i,o){let s=o.data=Ga(o.data,mr*t.length),a=o.velocities=Ga(o.velocities,e.size*12),c=0;for(let f of e.values())f.correction&&(f.offset=c,a[c]=f.velocity[0],a[c+1]=f.velocity[1],a[c+2]=f.velocity[2],a[c+3]=f.angularVelocity[0],a[c+4]=f.angularVelocity[1],a[c+5]=f.angularVelocity[2],a[c+6]=a[c+7]=a[c+8]=a[c+9]=a[c+10]=a[c+11]=0,c+=12);for(let f=0;f<t.length;f++)nu(s,f*mr,a,t[f]);n.length&&au(t,n,s,a,r);for(let f=0;f<i;f++)for(let l=0;l<t.length*mr;l+=mr)iu(s,l,a,l>=r*mr);for(let f of e.values()){if(!f.correction)continue;let l=f.offset;$n(a,l,f.velocity),$n(a,l+3,f.angularVelocity),$n(a,l+6,f.correction.velocity),$n(a,l+9,f.correction.angularVelocity)}}function su(e){let t=e.position,r=e.frame,n=e.halfExtents,i=e.radius??Math.abs(r[0][0])*n[0]+Math.abs(r[1][0])*n[1]+Math.abs(r[2][0])*n[2],o=e.radius??Math.abs(r[0][1])*n[0]+Math.abs(r[1][1])*n[1]+Math.abs(r[2][1])*n[2],s=e.radius??Math.abs(r[0][2])*n[0]+Math.abs(r[1][2])*n[1]+Math.abs(r[2][2])*n[2];return{b:e,x0:t[0]-i,x1:t[0]+i,y0:t[1]-o,y1:t[1]+o,z0:t[2]-s,z1:t[2]+s}}function au(e,t,r,n,i){let o=new Map;for(let s of t){let a=o.get(s.a);if(!a)o.set(s.a,[s]);else if(Array.isArray(a))a[0].b===s.b?a.push(s):o.set(s.a,new Map([[a[0].b,a],[s.b,[s]]]));else{let c=a.get(s.b);c?c.push(s):a.set(s.b,[s])}}for(let s=i;s<e.length;s++){let a=s*mr;if(r[a+ii])continue;let{a:c,b:f,n:l,p:u}=e[s],h=o.get(c.id),d=Array.isArray(h)?h:h?.get(f.id);if(!d?.length||d[0].b!==f.id)continue;let p=-1,m=.2*Math.min(c.extent,f.extent);for(let x=0;x<d.length;x++){let g=d[x].point,v=g[0]-u[0],w=g[1]-u[1],b=g[2]-u[2],E=Math.sqrt(v*v+w*w+b*b);E<m&&gt(l,d[x].normal)>.98&&(p=x,m=E)}if(p<0)continue;let y=d[p];for(let x=p+1;x<d.length;x++)d[x-1]=d[x];d.pop(),r[a+Qt+ct]=y.impulse,r[a+qt+ct]=Kr(r,a+qt,y.tangent),r[a+Ot+ct]=Kr(r,a+Ot,y.tangent);for(let x=a+Qt;x<=a+Ot;x+=17)tu(r,x,n,c.offset,f.offset,r[x+ct],c.im,f.im)}}function cu(e,t){if(e===!1)return;if(e!==!0&&(!e||typeof e!="object"||Object.getPrototypeOf(e)!==Object.prototype))throw TypeError("sleep must be a boolean or an options object");let{linearThreshold:r=.05,angularThreshold:n=.05,time:i=.5}=e;return{linear:rt(r,"linearThreshold",0),angular:rt(n,"angularThreshold",0),time:rt(i,"sleep.time",0),needsSupport:Je(t)>0}}function go(e,t,r=!1){if(!t?.im)return 0;t.quiet=0;let n=t.asleep;if(!n)return 0;for(let i of n){let o=e.get(i);o.asleep=null,o.quiet=0,r&&(o.start=o.position,o.position=o.position.slice())}return n.length}function fu(e,t,r,n){let i=new Map,o=0;for(let s of e.values())s.asleep?o++:s.im&&i.set(s,[]);for(let{a:s,b:a,lambda:c}of t)(!s.im||!a.im)&&!c||(s.im&&i.get(s).push(a),a.im&&i.get(a).push(s));for(let s of i.keys()){let a=[s];s.visited=!0;let c=1/0,f=!r.needsSupport;for(let u=0;u<a.length;u++){let h=a[u];c=Math.min(c,h.quiet),(Je(h.velocity)>r.linear||Je(h.angularVelocity)>r.angular||Je(Lt(h.position,h.start))>r.linear*n||h.correction&&Je(h.correction.angularVelocity)>r.angular*n)&&(c=-1/0);for(let d of i.get(h))d.im?d.visited||(d.visited=!0,a.push(d)):f=!0;i.delete(h)}c=f&&c>=0?c+n:0;let l=c>0&&c+1e-12>=r.time?a.map(u=>u.id):null;for(let u of a)u.visited=!1,u.start=null,u.quiet=c,l&&(o++,u.asleep=l,u.velocity.fill(0),u.angularVelocity.fill(0),u.correction=null)}return o}function lu(e,t,r,n,i,o,s,a,c){let f=[];for(let g of e.values())g.asleep||(a&&g.im&&(g.start=g.position),g.im&&Zl(g,r,n),g.correction&&(g.correction.velocity.fill(0),g.correction.angularVelocity.fill(0)));let l=[],u=!1;function h(g,v){o.broadPairs++;let w=Xa(g,v);w.length&&(g.asleep||v.asleep)&&(go(e,g,!0),go(e,v,!0),u=!0);for(let{n:b,p:E,depth:M}of w)f.push({a:g,b:v,n:b,p:E,depth:M,lambda:0})}let d=[];for(let g of e.values())d.push(su(g));d.sort((g,v)=>g.x0-v.x0||so(g.b,v.b));for(let g=0;g<d.length;g++){let v=d[g];for(let w=g+1;w<d.length;w++){let b=d[w];if(b.x0>v.x1)break;if(!(v.b.im||b.b.im)||v.y1<b.y0||b.y1<v.y0||v.z1<b.z0||b.z1<v.z0)continue;let E=so(v.b,b.b)>=0,M=E?b.b:v.b,T=E?v.b:b.b;(!M.im||M.asleep)&&(!T.im||T.asleep)?l.push(M,T):h(M,T)}}for(;u&&l.length;){u=!1;let g=0;for(let v=0;v<l.length;v+=2){let w=l[v],b=l[v+1];(!w.im||w.asleep)&&(!b.im||b.asleep)?(l[g++]=w,l[g++]=b):h(w,b)}l.length=g}o.contacts+=f.length;let p=0;if(t.length){let g=[];for(let v of t){let w=e.get(v.a),b=e.get(v.b);!w.asleep&&!b.asleep&&g.push(ru(w,b,v))}p=g.length,f=g.concat(f)}for(let{a:g,b:v}of f)g.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]},v.correction??={velocity:[0,0,0],angularVelocity:[0,0,0]};let m=[];if(a?.count){let g=[];for(let v of s)e.get(v.a).asleep||e.get(v.b).asleep?m.push(v):g.push(v);s=g}f.length&&ou(e,f,p,s,i,c);for(let g of e.values())g.im&&!g.asleep&&(g.correction&&(Za(g.position,g.correction.velocity,1),Je(g.correction.angularVelocity)&&(g.rotation=ao(g.rotation,g.correction.angularVelocity,1),g.frame=Qn(g.rotation))),io(g.position,"position"),io(g.velocity,"velocity"),io(g.angularVelocity,"angularVelocity"));let y=c.data,x=[];for(let g=0;g<f.length;g++){let v=f[g],w=g*mr;if(v.lambda=y[w+Qt+ct],g<p)continue;let b=w+qt,E=w+Ot,M=y[b+ct],T=y[E+ct];x.push({tangent:[y[b]*M+y[E]*T,y[b+1]*M+y[E+1]*T,y[b+2]*M+y[E+2]*T],a:v.a.id,b:v.b.id,point:v.p,normal:v.n,depth:v.depth,impulse:v.lambda})}return a&&(a.count=fu(e,f,a,n)),m.length?x.concat(m):x}function uu(e,t,r,n,i,o){if(i===void 0)return n;let s=Je(t)*r,a=n;for(let c of e.values()){if(!c.im||c.asleep)continue;let f=c.radius??Math.min(...c.halfExtents),l=c.radius?0:Je(c.angularVelocity)*Je(c.halfExtents);if(a=Math.max(a,Math.ceil(2*r*(Je(c.velocity)+s+l)/f)),a>i)return o.substepLimited=!0,o.limited=!0,i}return a}var yo=class{#e=new Map;#t=new Map;#r=[];#n;#o;#s;#a;#m;#u;#f=0;#c;#h=0;#d=0;#l={};constructor({gravity:t=[0,-9.81,0],fixedStep:r=1/120,maxSteps:n=8,iterations:i=12,substeps:o=1,adaptiveSubsteps:s,sleep:a=!1}={}){if(this.#n=Ct(t,"gravity"),this.#c=cu(a,this.#n),this.#o=rt(r,"fixedStep",1/1e4,1),this.#s=Wn(n,"maxSteps",64),this.#a=Wn(i,"iterations",64),this.#m=Wn(o,"substeps",64),s!==void 0&&(this.#u=Wn(s,"adaptiveSubsteps",256),this.#u<this.#m))throw RangeError("adaptiveSubsteps must be at least substeps")}get size(){return this.#e.size}get sleepingCount(){return this.#h}isSleeping(t){return!!this.#i(t).asleep}wake(t){let r=this.#i(t);return this.#c&&(this.#h-=go(this.#e,r)),this}get contacts(){return this.#r.map(t=>({a:t.a,b:t.b,depth:t.depth,impulse:t.impulse,normal:t.normal.slice(),point:t.point.slice()}))}#i(t){let r=this.#e.get(t);if(!r)throw RangeError("Unknown rigid body id");return r}add(t){La(t.id,this.#e);let r=Kl(t);if(this.#c){if(r.quiet=0,r.asleep=null,r.im)this.#d++;else if(this.#h)for(let n of this.#e.values())n.asleep&&Xa(r,n).length&&this.wake(n.id)}return this.#e.set(t.id,r),this}get(t){let r=this.#i(t);return{id:t,shape:r.shape,mass:r.mass,friction:r.friction,restitution:r.restitution,position:r.position.slice(),rotation:r.rotation.slice(),velocity:r.velocity.slice(),angularVelocity:r.angularVelocity.slice(),...r.radius?{radius:r.radius}:{halfExtents:r.halfExtents.slice()}}}setVelocity(t,r,n){let i=this.#i(t);return fo(i,r,n===void 0?i.angularVelocity:n),this.wake(t)}applyImpulse(t,r,n){let i=this.#i(t),o=Ct(r,"impulse"),s=n===void 0?$r:Lt(Ct(n,"worldPoint"),i.position);return fo(i,ze(i.velocity,o,i.im),ze(i.angularVelocity,Va(i,oo(s,o)))),this.wake(t)}addJoint({id:t,a:r,b:n,anchorA:i=$r,anchorB:o=$r,length:s}){La(t,this.#t);let a=this.#i(r),c=this.#i(n);if(r===n||!(a.im||c.im))throw RangeError("Joint needs distinct bodies and at least one dynamic body");let f=Ct(i,"anchorA"),l=Ct(o,"anchorB");return s===void 0&&(s=Je(Lt(ze(a.position,Zr(a.frame,f)),ze(c.position,Zr(c.frame,l))))),this.#t.set(t,{id:t,a:r,b:n,anchorA:f,anchorB:l,length:rt(s,"length",1e-6)}),this.wake(r).wake(n)}removeJoint(t){let r=this.#t.get(t);return r?(this.wake(r.a).wake(r.b),this.#t.delete(t)):!1}remove(t){let r=this.#e.get(t);if(!r)return!1;if(this.#c){this.wake(t),r.im&&this.#d--;for(let n of this.#r)n.a===t&&this.wake(n.b),n.b===t&&this.wake(n.a)}for(let n of this.#t.values())(n.a===t||n.b===t)&&this.removeJoint(n.id);return this.#e.delete(t),this.#r=this.#r.filter(n=>n.a!==t&&n.b!==t),!0}clear(){this.#h=this.#d=0,this.#e.clear(),this.#l={},this.#t.clear(),this.#r=[],this.#f=0}step(t){let r=this.#f+rt(t,"elapsedSeconds",0),n=Math.floor(r/this.#o+1e-10),i=Math.min(n,this.#s),o={steps:i,contacts:0,broadPairs:0,substeps:0,substepLimited:!1,droppedTime:(n-i)*this.#o,limited:n>i};if(this.#c&&this.#h===this.#d)o.substeps=i*this.#m;else if(i){let s=this.#c&&{...this.#c,count:this.#h},a=new Map;for(let[l,u]of this.#e)a.set(l,{...u,correction:null,velocity:u.velocity.slice(),angularVelocity:u.angularVelocity.slice()});let c=Array.from(this.#t.values()).sort(so),f=this.#r;for(let l=0;l<i;l++){let u=uu(a,this.#n,this.#o,this.#m,this.#u,o);o.substeps+=u;for(let h=0;h<u&&s?.count!==this.#d;h++)f=lu(a,c,this.#n,this.#o/u,this.#a,o,f,s,this.#l)}s&&(this.#h=s.count),this.#r=f,this.#e=a}return this.#f=Math.max(0,r-n*this.#o),o}};var Ja={clear:[.08,0,1],clouds:[.68,0,.82],rain:[.95,.86,.58]},hu=(e,t,r)=>e+(t-e)*r,du=e=>e*e*(3-2*e);function pu({period:e=132,phase:t=0}={}){if(!Number.isFinite(e)||e<1||!Number.isFinite(t))throw RangeError("Expected a period of at least one second and a finite phase");let r=t%1;return function(i,o="cycle",s=new Float32Array(4)){if(!Number.isFinite(i)||Math.abs(i)>1e12)throw RangeError("Invalid weather time");if(!(s instanceof Float32Array)||s.length!==4)throw TypeError("Expected four weather channels");if(o==="cycle"){let a=i%e/e+r,c=u=>.5-.5*Math.cos(2*Math.PI*u),f=c(a+.02),l=du(Math.max(0,Math.min(1,(c(a-.04)-.72)/.28)));s[0]=hu(.22,.98,f),s[1]=.84*l,s[3]=1-.23*f-.21*l}else{if(typeof o!="string"||!Object.hasOwn(Ja,o))throw RangeError("Unknown weather mode");let a=Ja[o];s[0]=a[0],s[1]=a[1],s[3]=a[2]}return s[2]=i,s}}var Pt=(e,t,r)=>Math.max(t,Math.min(r,e)),Jr=Number.isFinite;function mu({heightAt:e,ceiling:t=Number.MAX_VALUE,initial:r=[0,120,0],yaw:n=0,pitch:i=0,bounds:o=[-4096,-4096,4096,4096],clearance:s=48,speed:a=90}={}){if(typeof e!="function")throw TypeError("Expected heightAt");if(!r||r.length!==3||!o||o.length!==4||![...r,...o,n,i,s,a,t].every(Jr)||a<=0||a>2e3||s<0||o[0]>=o[2]||o[1]>=o[3])throw RangeError("Invalid flight volume");let[c,f,l,u]=o,h=[...r],d,p,m,y,x,g,v,w;function b(I,_){let F=e(I,_);if(!Jr(F))throw RangeError("Expected finite terrain height");return F+s}function E(){d=Pt(h[0],c,l),m=Pt(h[2],f,u),p=Math.max(b(d,m),Math.min(t,h[1])),y=n%(2*Math.PI),x=Pt(i,-1.2,1.2),g=a,v=w=0}function M(I,_){if(!Jr(I)||!Jr(_))throw RangeError("Invalid flight rotation");y=(y+I)%(2*Math.PI),x=Pt(x+_,-1.2,1.2)}function T(){return{eye:[d,p,m],yaw:y,pitch:x,speed:g,time:w/60}}function R(I,{turn:_=0,climb:F=0,throttle:A=0}={}){if(![I,_,F,A].every(Jr)||I<0)throw RangeError("Invalid flight input");let U=Pt(_,-1,1)*1.24/60,N=Pt(F,-1,1)*.74/60,L=a*(1+Pt(A,-1,1)*(A<0?1:.85));for(v+=Math.min(I,.25)*60;v>=1-1e-9;){M(U,N),g+=(L-g)*(1-Math.exp(-3.5/60));let k=Math.sin(y)*Math.cos(x)*g,P=Math.cos(y)*Math.cos(x)*g,S=Pt(d+k/60,c,l),z=Pt(m+P/60,f,u),D=b(S,z),B=b(Pt(S+k*.82,c,l),Pt(z+P*.82,f,u)),O=p+Math.sin(x)*g/60,X=O+Math.max(0,B-O)*.06;p=Math.max(D,Math.min(t,X)),d=S,m=z,w++,v=Math.max(0,v-1)}return T()}return E(),{look:M,advance:R,reset:E,state:T}}function gu(e,t){let r=Math.imul(Math.imul(e[t],16777619)^e[t+4],2654435761),n=Math.imul(Math.imul(e[t+1],16777619)^e[t+5],2246822507),i=Math.imul(Math.imul(e[t+2],16777619)^e[t+6],3266489909),o=Math.imul(Math.imul(e[t+3],16777619)^e[t+7],668265263),s=r^n^i^o^Math.imul(e[t+8],374761393)^Math.imul(e[t+9],2221713035)^e[t+10];return s=Math.imul(s^s>>>16,2146121005),s^s>>>15}function Qa(e,t=!1){if(!(e instanceof Float32Array)||e.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let r=e.length/11,n=1;for(;n<r*1.3;)n*=2;let i=new Uint32Array(n),o=new Uint32Array(r),s=new Uint32Array(e.buffer,e.byteOffset,e.length),a=t?s:new Uint32Array(s.length),c=0;for(let f=0,l=0;f<r;f++,l+=11){let u=gu(s,l)&n-1,h=i[u]-1;for(;h>=0;){let d=h*11;if(s[l]===a[d]&&s[l+1]===a[d+1]&&s[l+2]===a[d+2]&&s[l+3]===a[d+3]&&s[l+4]===a[d+4]&&s[l+5]===a[d+5]&&s[l+6]===a[d+6]&&s[l+7]===a[d+7]&&s[l+8]===a[d+8]&&s[l+9]===a[d+9]&&s[l+10]===a[d+10])break;u=u+1&n-1,h=i[u]-1}if(h<0){h=c++,i[u]=c;let d=h*11;for(let p=0;p<11;p++)a[d+p]=s[l+p]}o[f]=h}return{data:new Float32Array(a.buffer,a.byteOffset,c*11),indices:o}}function ec(e){return e=e+16384&32767,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,(e|e<<1)&1431655765}function tc(e){return e>=21&&e<=24||e===28?e:0}function yu(e){return e===25?.2:e===19?.08:e>=21&&e<=24?.15:e>=7&&e<=9?.1:0}function xu(e,t,r){return e===28||e===10?t!==7:e>=21?(r&1<<e-21)!==0:(t&1<<e-7)!==0}function rc(e){if(e.length%33)throw RangeError("Incomplete EDEN triangle");let t=new Map,r=new Array(e.length/33),n=1;for(let c=2;c<e.length;c+=11)if(Math.abs(e[c])>64){n=1/6;break}for(let c=0;c<e.length;c+=33){let f=e[c+10],l=f>=7&&f<=14?Math.min(f,10):0,u=Math.floor((e[c]+e[c+11]+e[c+22])*n/3),h=Math.floor((e[c+2]+e[c+13]+e[c+24])*n/3),d=l?-l:ec(u)|ec(h)<<1,p=t.get(d);p||(p={key:d,special:l,first:0,count:0,cursor:0},t.set(d,p)),r[c/33]=p,p.count+=3}let i=[...t.values()].sort((c,f)=>c.key-f.key),o=new Float32Array(e.length),s=0;for(let c of i)c.first=s,c.cursor=s*11,s+=c.count;for(let c=0;c<e.length;c+=33){let f=r[c/33];for(let l=0;l<33;l++)o[f.cursor+l]=e[c+l];f.cursor+=33}let a=[];for(let c of i){let f=c.first+c.count,l=c.special?c.count:96;for(let u=c.first;u<f;){let h=c.special||tc(o[u*11+10]),d=Math.min(l,f-u);if(!c.special){for(let E=3;E<d;E+=3)if(tc(o[(u+E)*11+10])!==h){d=E;break}}let p=1/0,m=1/0,y=1/0,x=-1/0,g=-1/0,v=-1/0,w=0,b=(u+d)*11;for(let E=u*11;E<b;E+=11){let M=o[E],T=o[E+1],R=o[E+2],I=o[E+10],_=Math.abs(o[E+9]),F=.96*_,A=0,U=0,N=M,L=T;I===2&&T<2.6&&(w=Math.max(w,Math.min(.7,_*10))),I===20?(N=0,L=11,A=Math.hypot(M,T-11),F+=A):I>=7&&(A=yu(I),I===25&&(U=.15)),p=Math.min(p,N-F-U),x=Math.max(x,N+F+U),m=Math.min(m,L-A),g=Math.max(g,L+A),y=Math.min(y,R-U),v=Math.max(v,R+U)}a.push({special:h,first:u,count:d,x0:p,y0:m,z0:y,x1:x,y1:g,z1:v,push:w}),u+=d}}return{data:o,clusters:a}}function nc(e,t,r,n,i,o,s,a=0,c=576){let f=[],l=[];for(let h=0;h<6;h++){let d=h<4?n[h>>1]:h===4?1:-1,p=h>=4?0:h&1?-1:1,m=h<2?0:3;f.push([d*r[6]+p*r[m],d*r[7]+p*r[m+1],d*r[8]+p*r[m+2],h===5?418:.002])}let u;e:for(let h of e){if(h.special&&xu(h.special,s,a)){u=void 0;continue}if(h.special!==10){if(i<0&&h.y1<-.002)continue;let d=h.x0-t[0],p=h.x1-t[0],m=h.z0-t[2],y=h.z1-t[2],x=(i<0?-h.y1:h.y0)-t[1],g=(i<0?-Math.max(-.002,h.y0):h.y1)-t[1],v=Math.max(0,d,-p),w=Math.max(0,m,-y);if(o){let b=Math.max(0,x,-g);if(v*v+b*b+w*w>262.01**2)continue}else if(h.push){let b=h.push*Math.max(0,1.451-Math.sqrt(v*v+w*w));d-=b,p+=b,m-=b,y+=b}for(let b=0;b<6;b++){let E=f[b];if(E[0]*(E[0]>0?p:d)+E[1]*(E[1]>0?g:x)+E[2]*(E[2]>0?y:m)+E[3]<0)continue e}}u&&h.first-u.first-u.count<=c?u.count=h.first+h.count-u.first:l.push(u={first:h.first,count:h.count})}return l}var xo=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,vu=xo+`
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
}`,bu=xo+`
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
}`,wu=xo+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function ic(e){let t=e?.vertices,r=e?.indices;if(!(t instanceof Float32Array)||!t.length||t.length%4||!(r instanceof Uint32Array)||!r.length||r.length%3||!r.every(i=>i<t.length/4)||!t.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let n=0;for(let i=0;i<t.length;i+=4)n=Math.max(n,Math.hypot(t[i],t[i+1],t[i+2]));return n}async function oc(e,t,{coarse:r=t.mesh,background:n}={}){let{mesh:i,count:o,data:s}=t,a=Math.max(ic(i),ic(r));if(!Number.isInteger(o)||o<1||o>1048576||!(s instanceof Float32Array)||s.length<o*12||!s.subarray(0,o*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let u=0;u<o*12;u+=12)if(s[u+3]<=0||Math.abs(Math.hypot(...s.subarray(u+4,u+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let c=await globalThis.navigator?.gpu?.requestAdapter();if(!c)throw Error("WebGPU unavailable");let f=await c.requestDevice(),l=f.queue;try{let p=function(N,L,k){let P=f.createBuffer({size:N,usage:L|(k?d.COPY_DST:0)});return k&&l.writeBuffer(P,0,k),P},T=function(N,L){return f.createBindGroup({layout:N.getBindGroupLayout(0),entries:L.map((k,P)=>({binding:P,resource:{buffer:k}}))})},U=function({lodPixels:N=6,...L}){if(A)throw Error("Renderer unavailable");let{width:k,height:P}=e;if(!Number.isFinite(N)||N<0||Math.max(k,P)>f.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let S=di(L,k,P,o);if(S.set([a*1.001,N,k],21),!S.every(Number.isFinite)||S[7]<=0||S[11]<=0||S[17]<=S[16])throw RangeError("Invalid projection");l.writeBuffer(m,0,S),(F?.width!==k||F?.height!==P)&&(F?.destroy(),F=f.createTexture({size:[k,P],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let z=f.createCommandEncoder();z.clearBuffer(g,4,4),z.clearBuffer(g,24,4);let D=z.beginComputePass();D.setPipeline(w),D.setBindGroup(0,R),D.dispatchWorkgroups(Math.ceil(S[19]/128)),D.end();let B=z.beginRenderPass({colorAttachments:[{view:u.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:F.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});B.setPipeline(E);for(let[O,X]of _.entries())B.setBindGroup(0,X.group),B.setVertexBuffer(0,X.vertices),B.setIndexBuffer(X.indices,"uint32"),B.drawIndexedIndirect(g,O*20);M&&(B.setPipeline(M),B.setBindGroup(0,I),B.draw(3)),B.end(),l.submit([z.finish()])},u=e.getContext("webgpu"),h=navigator.gpu.getPreferredCanvasFormat(),d=GPUBufferUsage;u.configure({device:f,format:h,alphaMode:"opaque"});let m=p(96,d.UNIFORM|d.COPY_DST),y=p(o*48,d.STORAGE,s.subarray(0,o*12)),x=[0,1].map(()=>p(o*4,d.STORAGE)),g=p(40,d.STORAGE|d.INDIRECT|d.COPY_SRC,new Uint32Array([i.indices.length,0,0,0,0,r.indices.length,0,0,0,0])),v=N=>f.createShaderModule({code:N}),w=await f.createComputePipelineAsync({layout:"auto",compute:{module:v(vu)}}),b=(N,L=!1)=>{let k=v(N);return f.createRenderPipelineAsync({layout:"auto",vertex:{module:k,buffers:L?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:k,targets:[{format:h}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!L,depthCompare:L?"less-equal":"less"}})},E=await b(bu),M=n?await b(wu+n,!0):null,R=T(w,[m,y,...x,g]),I=M&&T(M,[m]),_=[i,r].map((N,L)=>({vertices:p(N.vertices.byteLength,d.VERTEX,N.vertices),indices:p(N.indices.byteLength,d.INDEX,N.indices),group:T(E,[m,y,x[L]])})),F,A=!1;return f.lost.then(()=>A=!0),U.inspect=async()=>{if(A)throw Error("Renderer unavailable");let N=p(40,d.MAP_READ|d.COPY_DST);try{let L=f.createCommandEncoder();L.copyBufferToBuffer(g,0,N,0,40),l.submit([L.finish()]),await N.mapAsync(GPUMapMode.READ);let k=new Uint32Array(N.getMappedRange());return{fine:k[1],coarse:k[6],submitted:k[1]+k[6],triangles:(k[1]*k[0]+k[6]*k[5])/3}}finally{N.destroy()}},U.dispose=()=>{A||(A=!0,u.unconfigure(),f.destroy())},U.lost=f.lost,U}catch(u){throw f.destroy(),u}}function sc({height:e,fovY:t,pixels:r=6,segments:n=32,...i}){if(![e,t,r,n].every(a=>Number.isFinite(a)&&a>0)||t>=Math.PI||!Number.isSafeInteger(n))throw RangeError("Invalid projection or tile resolution");let o=e/(2*Math.tan(t/2)),s=dn({...i,detail:o/(n*r)});for(let a of s.pages)a.pixelError=a.error*o/n;return s}var si=class extends Ar{constructor({gl:t,side:r,capacity:n=144,concurrency:i=3,load:o,upload:s,release:a=()=>{},onError:c}){let f=n+i;if(![r,n,i].every(p=>Number.isSafeInteger(p)&&p>0)||![o,s,a].every(p=>typeof p=="function")||f>t.getParameter(t.MAX_ARRAY_TEXTURE_LAYERS)||r>t.getParameter(t.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=t.TEXTURE_2D_ARRAY,u=t.createTexture();if(!u)throw Error("Surface texture unavailable");let h=Array.from({length:f},(p,m)=>f-1-m);function d(p){let m=t.getParameter(t.TEXTURE_BINDING_2D_ARRAY);t.bindTexture(l,u);try{p()}finally{t.bindTexture(l,m)}}d(()=>{t.texStorage3D(l,1,t.RGBA8,r,r,f);for(let p of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(l,p,t.LINEAR);for(let p of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(l,p,t.CLAMP_TO_EDGE)}),super({capacity:n,concurrency:i,onError:c,async load(p,m){let y=await o(p,m);if(m.aborted)throw Error("Surface disposed");if(!(y.pixels instanceof Uint8Array)||y.pixels.length!==r*r*4)throw RangeError("Expected one RGBA8 page");let x=h.pop();if(x===void 0)throw Error("Surface pool exhausted");try{return d(()=>t.texSubImage3D(l,0,0,0,x,r,r,1,t.RGBA,t.UNSIGNED_BYTE,y.pixels)),{mesh:s(p,y),layer:x,uv:[p.left,p.top,1/p.span,x]}}catch(g){throw h.push(x),g}},release({mesh:p,layer:m}){h.push(m),a(p)}}),this.texture=u,this.gl=t,this.textureBytes=f*r*r*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var vo={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function ac(e,t,r){if(!e||Object.getPrototypeOf(e)!==Object.prototype)throw TypeError(r+" must be an object");for(let n of Object.keys(e))if(!t.includes(n))throw TypeError(r+"."+n+" is unknown")}function cc(e,t){if(typeof e!="string"||!e.trim()||e.length>48||/[\x00-\x1f]/.test(e))throw TypeError(t+" must contain 1\u201348 printable characters")}function bo(e){if(ac(e,["version","title","levels"],"game"),e.version!==1)throw TypeError("version must be 1");if(cc(e.title,"title"),!Array.isArray(e.levels)||!e.levels.length||e.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[t,r]of e.levels.entries()){let n="levels["+t+"]";if(ac(r,["name","color","map"],n),cc(r.name,n+".name"),typeof r.color!="string"||!/^#[0-9a-f]{6}$/i.test(r.color))throw TypeError(n+".color needs #RRGGBB");let i=r.map;if(!Array.isArray(i)||i.length<3||i.length>12)throw RangeError(n+".map needs 3\u201312 rows");for(let[s,a]of i.entries())if(typeof a!="string"||a.length!==i[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(n+".map["+s+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let o=s=>i.join("").split(s).length-1;if(o("@")!==1||o("E")!==1)throw RangeError(n+" needs exactly one @ and one E");if(o("O")!==o("X")||o("O")>5)throw RangeError(n+" needs matching O and X counts, up to 5 pairs");if(o("*")>12)throw RangeError(n+" has more than 12 stars")}return e}function fc(e,t){let r=bo(e).levels[t];if(!Number.isInteger(t)||t<0||!r)throw RangeError("Invalid level number");let n=r.map.join(""),i=r.map[0].length,o=f=>Array.from({length:n.length},(l,u)=>u).filter(l=>n[l]===f),s={player:n.indexOf("@"),cubes:o("O"),stars:o("*")};function a(f){return f.stars.length===0&&f.cubes.every(l=>n[l]==="X")}function c(f,l){if(!Object.hasOwn(vo,l))throw TypeError("Use U, D, L or R");if(n[f.player]==="E")return f;let[u,h]=vo[l],d=g=>g+u+h*i,p=g=>g%i+u<0||g%i+u>=i||!n[d(g)]||n[d(g)]==="#",{player:m,stars:y,cubes:x}=f;do{let g=d(m);if(p(m)||n[g]==="E"&&!a({stars:y,cubes:x}))break;if(x.includes(g)){let v=d(g);if(p(g)||n[v]==="E"||x.includes(v))break;x=x.map(w=>w===g?v:w).sort((w,b)=>w-b)}m=g,y.includes(m)&&(y=y.filter(v=>v!==m))}while(n[m]==="~");return m===f.player?f:{player:m,stars:y,cubes:x}}return{initial:s,open:a,step:c,won:f=>n[f.player]==="E"}}function lc(e,t,r){if(!Number.isInteger(r)||r<1||r>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let n=s=>s.player+"|"+s.cubes.join(",")+"|"+s.stars.join(","),i=new Set([n(t)]),o=[{s:t,moves:""}];for(let s=0;s<o.length;s++){let{s:a,moves:c}=o[s];if(e.won(a))return{status:"solved",moves:c,visited:i.size};for(let f of Object.keys(vo)){let l=e.step(a,f);if(a===l)continue;let u=n(l);if(!i.has(u)){if(i.size>=r)return{status:"budget",visited:i.size};i.add(u),o.push({s:l,moves:c+f})}}}return{status:"impossible",visited:i.size}}function uc(e,t=0,r=5e4){let n=fc(e,t);return lc(n,n.initial,r)}function hc(e,t=0){let r=fc(e,t),n=[r.initial];function i(){let o=n.at(-1);return{player:o.player,cubes:[...o.cubes],stars:[...o.stars],moves:n.length-1,won:r.won(o),open:r.open(o)}}return{state:i,move(o){let s=n.at(-1),a=r.step(s,o);return s!==a&&n.push(a),i()},undo(){return n.length>1&&n.pop(),i()},reset(){return n.length=1,i()},hint(o=1e4){return lc(r,n.at(-1),o)}}}var er=(e,t,r)=>Math.max(t,Math.min(r,e));function Qr(e,t,r){if(!Array.isArray(e)||e.length!==t)throw new TypeError(r+" must have length "+t);for(let n of e)if(!Number.isFinite(n))throw new TypeError(r+" must be finite")}function dc(e,t,r){if(Qr(e,2,"position"),Qr(t,2,"delta"),!Number.isFinite(r)||r<=0)throw new RangeError("radius must be finite and positive");if(!Number.isFinite(Math.hypot(...t)))throw new RangeError("delta length overflow")}function pc(e){let{x:t,z:r,w:n,d:i}=e??{};Qr([t,r,n,i],4,"box.x,z,w,d");let o=[t-n/2,r-i/2,t+n/2,r+i/2];if(Qr(o,4,"box edges"),o[0]>=o[2]||o[1]>=o[3])throw new RangeError("box.w and box.d must be positive");return o}function wo(e,t,r,[n,i,o,s]){let a=e-er(e,n,o),c=t-er(t,i,s),f=Math.hypot(a,c);if(f)return[f-r,a/f,c/f];let l=Math.min(e-n,o-e,t-i,s-t);return l===e-n?[-l-r,-1,0]:l===o-e?[-l-r,1,0]:[-l-r,0,l===t-i?-1:1]}function mc(e,t,r,n,i,o){let[s,a,c,f]=o;if(Math.max(e,e+r)<s-i||Math.min(e,e+r)>c+i||Math.max(t,t+n)<a-i||Math.min(t,t+n)>f+i)return null;let l=Math.hypot(r,n),[u,h,d]=wo(e,t,i,o);if(u<=0)return u<-1e-11||r*h+n*d<-Number.EPSILON*8*l?{t:0,normal:[h,d]}:null;if(!l)return null;if(r){let y=((r>0?s-i:c+i)-e)/r,x=t+y*n;if(y>=0&&y<=1&&x>=a&&x<=f)return{t:y,normal:[r>0?-1:1,0]}}if(n){let y=((n>0?a-i:f+i)-t)/n,x=e+y*r;if(y>=0&&y<=1&&x>=s&&x<=c)return{t:y,normal:[0,n>0?-1:1]}}let p=r/l,m=n/l;for(let y of[-1,1])for(let x of[-1,1]){let g=(y<0?s:c)-e,v=(x<0?a:f)-t,w=p*v-m*g;if(Math.abs(w)>=i)continue;let b=Math.sqrt((i-Math.abs(w))*(i+Math.abs(w))),E=(p*g+m*v-b)/l;if(E<-1e-11/l||E>1)continue;let M=m*w-p*b,T=-p*w-m*b;if(M*y>=0&&T*x>=0)return{t:Math.max(0,E),normal:[M/i,T/i]}}return null}function gc(e,t,r,n){return dc(e,t,r),mc(...e,...t,r,pc(n))}function Eu(e,t,r,n,[i,o,s,a]){e=er(e,i,s),t=er(t,o,a);for(let c=0;c<16;c++){let f=!1;for(let l of n){let[u,h,d]=wo(e,t,r,l);if(u>=-1e-11)continue;let[p,m,y,x]=l,g=Math.sqrt(r*r-(t-er(t,m,x))**2),v=Math.sqrt(r*r-(e-er(e,p,y))**2),w=1/0,b=1/0,E;for(let[M,T]of[[e-u*h,t-u*d],[p-g,t],[y+g,t],[e,m-v],[e,x+v]]){if(M<i||M>s||T<o||T>a)continue;let R=Math.hypot(M-e,T-t),I=0;for(let _ of n)wo(M,T,r,_)[0]<-1e-11&&I++;(I<w||I===w&&R<b)&&(w=I,b=R,E=[M,T])}if(!E)throw new RangeError("circle cannot fit in bounds outside wall");[e,t]=E,f=!0}if(!f)return[e,t]}throw new RangeError("could not resolve initial wall overlap")}function ai(e,t,r,n,i=[-12,-9,12,9]){if(dc(e,t,r),Qr(i,4,"bounds"),!Array.isArray(n))throw new TypeError("boxes must be an array");let o=Array.from(n,pc),s=i[0]+r,a=i[1]+r,c=i[2]-r,f=i[3]-r;if(s>c||a>f)throw new RangeError("circle cannot fit in bounds");let[l,u]=Eu(...e,r,o,[s,a,c,f]),[h,d]=t;for(let p=0;p<12&&(h||d);p++){let m=1,y=0,x=0;if(h){let v=((h>0?c:s)-l)/h;v<m&&(m=v,y=h>0?-1:1)}if(d){let v=((d>0?f:a)-u)/d;v<m&&(m=v,y=0,x=d>0?-1:1)}for(let v of o){let w=mc(l,u,h,d,r,v);w&&w.t<m&&(m=w.t,[y,x]=w.normal)}if(l=er(l+m*h,s,c),u=er(u+m*d,a,f),m===1)break;let g=(d*y-h*x)*(1-m);h=-x*g,d=y*g}return[l,u]}var yc={format:"ag-play-1",title:"Lumen",objects:[{id:"landing",kind:"spawn",x:0,z:7},{id:"moonGate",kind:"exit",x:0,z:-7},{id:"willow",kind:"light",x:-9,z:6.5},{id:"lotus",kind:"light",x:-9,z:-6.5},{id:"iris",kind:"light",x:9,z:-6.5},{id:"reed",kind:"light",x:9,z:6.5},{id:"heart",kind:"light",x:0,z:0},{id:"westStair",kind:"wall",x:-4.75,z:3.5,w:5,d:1.1},{id:"eastStair",kind:"wall",x:4.75,z:3.5,w:5,d:1.1},{id:"westArch",kind:"wall",x:-4.75,z:-3.5,w:5,d:1.1},{id:"eastArch",kind:"wall",x:4.75,z:-3.5,w:5,d:1.1},{id:"westPier",kind:"wall",x:-4.5,z:0,w:1.4,d:2.5},{id:"eastPier",kind:"wall",x:4.5,z:0,w:1.4,d:2.5},{id:"westWing",kind:"wall",x:-11.25,z:0,w:1.5,d:3},{id:"eastWing",kind:"wall",x:11.25,z:0,w:1.5,d:3},{id:"westWatch",kind:"sentry",x:-8.5,z:0,axis:"x",range:1.5,speed:2.4},{id:"eastWatch",kind:"sentry",x:8.5,z:0,axis:"x",range:1.5,speed:1.9},{id:"gatekeeper",kind:"sentry",x:0,z:-3.5,axis:"x",range:1.7,speed:2.2},{id:"riverGuard",kind:"sentry",x:0,z:3.5,axis:"x",range:1.7,speed:1.6}],model:null};var xr=.34,yr=60,xc=8*1024**2;function _e(e,t,r){if(!e)throw Object.assign(new TypeError(t+": "+r),{path:t})}function Eo(e,t,r){_e(e&&typeof e=="object"&&!Array.isArray(e),t,"expected object");for(let n of r)_e(Object.hasOwn(e,n),t+"."+n,"missing field");for(let n of Object.keys(e))_e(r.includes(n),t+"."+n,"unknown field")}function Ft(e,t,r,n){return _e(Number.isFinite(e)&&e>=r&&e<=n,t,"expected number from "+r+" to "+n),e}function Mu(e){if(e===null)return null;_e(typeof e=="string"&&e.length<=4*Math.ceil(xc/3)&&e.length%4===0&&!/[^a-zA-Z0-9+/=]/.test(e),"model","expected base64 GLB up to 8 MiB");let t;try{let r=atob(e);if(r.length>xc||btoa(r)!==e)throw Error();let n=new Uint8Array(r.length);for(let c=0;c<r.length;c++)n[c]=r.charCodeAt(c);let i=new DataView(n.buffer),o=c=>i.getUint32(c,!0),s=20+o(12);if(o(0)!==1179937895||o(4)!==2||o(8)!==n.length||o(16)!==1313821514||s%4||o(s+4)!==5130562||o(s)%4||s+8+o(s)!==n.length)throw Error();t=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(20,s)));let a=t.buffers[0].byteLength;if(!Number.isSafeInteger(a)||a<=0||Math.ceil(a/4)*4!==o(s))throw Error()}catch{_e(!1,"model","invalid GLB 2.0 binary or base64 encoding")}return _e(t.asset?.version==="2.0"&&Array.isArray(t.buffers)&&t.buffers.length===1&&t.buffers[0].uri===void 0&&!t.extensionsRequired?.length&&Array.isArray(t.meshes)&&t.meshes.length&&Array.isArray(t.images??[])&&(t.images??[]).every(r=>r?.uri===void 0&&Number.isInteger(r?.bufferView)&&t.bufferViews?.[r.bufferView]),"model","expected self-contained GLB with meshes and no required extensions"),e}function To(e,t,r){Ft(e.x,r+".x",-12+xr,12-xr),Ft(e.z,r+".z",-9+xr,9-xr);for(let n of t)_e(Math.hypot(Math.max(0,Math.abs(e.x-n.x)-n.w/2),Math.max(0,Math.abs(e.z-n.z)-n.d/2))>=xr-1e-12,r,"too close to wall "+n.id)}function ci(e){Eo(e,"$",["format","title","objects","model"]);let{format:t,title:r,objects:n,model:i}=e;_e(t==="ag-play-1","format","expected ag-play-1"),_e(typeof r=="string"&&r.length<=80&&r.trim()&&!/[\x00-\x1f\x7f]/.test(r),"title","expected 1\u201380 printable characters"),_e(Array.isArray(n)&&n.length<=128,"objects","expected array of up to 128 objects");let o=new Set,s=Array.from(n,(c,f)=>{let l="objects["+f+"]",u=c?.kind;_e(["spawn","exit","wall","light","sentry"].includes(u),l+".kind","invalid object kind");let h=["id","kind","x","z"];return u==="wall"&&h.push("w","d"),u==="sentry"&&h.push("axis","range","speed"),Eo(c,l,h),_e(typeof c.id=="string"&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(c.id)&&!o.has(c.id),l+".id","invalid or duplicate ID"),o.add(c.id),Ft(c.x,l+".x",-12,12),Ft(c.z,l+".z",-9,9),u==="wall"&&(Ft(c.w,l+".w",.2,24),Ft(c.d,l+".d",.2,18),_e(Math.abs(c.x)+c.w/2<=12&&Math.abs(c.z)+c.d/2<=9,l,"wall extends outside arena")),u==="sentry"&&(To(c,[],l),_e(["x","z"].includes(c.axis),l+".axis","expected x or z"),Ft(c.range,l+".range",0,12),Ft(c.speed,l+".speed",.1,6),_e(Math.abs(c[c.axis])+c.range+xr<=(c.axis==="x"?12:9),l+".range","patrol leaves arena")),Object.fromEntries(h.map(d=>[d,c[d]]))}),a=s.filter(c=>c.kind==="wall");s.forEach((c,f)=>{c.kind!=="wall"&&c.kind!=="sentry"&&To(c,a,"objects["+f+"]")});for(let c of["spawn","exit","light"]){let f=s.filter(l=>l.kind===c).length;_e(c==="light"?f>=1&&f<=24:f===1,"objects",c==="light"?"expected 1\u201324 lights":"expected one "+c)}return{format:t,title:r,objects:s,model:Mu(i)}}function vc(){return ci(yc)}function bc(e){let{objects:t}=ci(e),r=g=>t.filter(v=>v.kind===g),[n]=r("spawn"),[i]=r("exit"),o=r("wall"),s=r("light"),a=r("sentry"),c=JSON.stringify(t),f;function l(){return f={x:n.x,z:n.z,tick:0,yaw:Math.PI,lights:[],deaths:0,won:!1,dash:0,cooldown:0,grace:0,held:!1},h()}function u(g=f.tick){return a.map(({id:v,x:w,z:b,axis:E,range:M,speed:T})=>{let R={id:v,x:w,z:b};return R[E]+=Math.sin(g/yr*T)*M,R})}function h(){let{held:g,...v}=f;return{...v,lights:[...f.lights],sentries:u(),dash:f.dash/yr,cooldown:f.cooldown/yr,grace:f.grace/yr}}function d(g,v){return Math.hypot(g.x-f.x,g.z-f.z)<=v}function p(g,v){let w=u(f.tick-1);return u().some((b,E)=>{let M=g-w[E].x,T=v-w[E].z,R=f.x-b.x-M,I=f.z-b.z-T,_=R*R+I*I,F=_?Math.max(0,Math.min(1,-(M*R+T*I)/_)):0;return Math.hypot(M+F*R,T+F*I)<=.75})}function m({x:g=0,z:v=0,dash:w=!1}={}){if(f.won)return h();Ft(g,"input.x",-1,1),Ft(v,"input.z",-1,1),_e(typeof w=="boolean","input.dash","expected boolean"),f.tick++,f.cooldown&&f.cooldown--,!f.dash&&(g||v)&&(f.yaw=Math.atan2(g,v)),w&&!f.held&&!f.cooldown&&(f.dash=12,f.cooldown=60),f.held=w;let b=5/yr/Math.max(1,Math.hypot(g,v)),E=f.dash?[Math.sin(f.yaw)*15/yr,Math.cos(f.yaw)*15/yr]:[g*b,v*b],M=f.x,T=f.z;if([f.x,f.z]=ai([f.x,f.z],E,xr,o),!f.dash&&!f.grace&&p(M,T)){let R=s.find(I=>I.id===f.lights.at(-1))??n;f.x=R.x,f.z=R.z,f.deaths++,f.grace=90,f.cooldown=0}else{f.dash&&f.dash--,f.grace&&f.grace--;for(let R of s)!f.lights.includes(R.id)&&d(R,.8)&&f.lights.push(R.id);f.won=f.lights.length===s.length&&d(i,1)}return h()}function y(){return{format:"ag-play-save-1",layout:c,...f,lights:[...f.lights]}}function x(g){Eo(g,"snapshot",Object.keys(y())),_e(g.format==="ag-play-save-1"&&g.layout===c,"snapshot.layout","different save format or level"),To(g,o,"snapshot"),Ft(g.yaw,"snapshot.yaw",-Math.PI,Math.PI);for(let[w,b]of Object.entries({tick:Number.MAX_SAFE_INTEGER-1,deaths:g.tick,dash:11,cooldown:60,grace:90}))Ft(g[w],"snapshot."+w,0,b),_e(Number.isSafeInteger(g[w]),"snapshot."+w,"expected integer");_e(g.dash===Math.max(0,g.cooldown-49),"snapshot.dash","inconsistent cooldown"),_e(typeof g.held=="boolean","snapshot.held","expected boolean");let v=g.lights;if(_e(Array.isArray(v)&&v.length<=s.length&&new Set(v).size===v.length&&Array.from(v).every(w=>s.some(b=>b.id===w)),"snapshot.lights","expected unique light IDs"),_e(typeof g.won=="boolean"&&(!g.won||v.length===s.length&&Math.hypot(i.x-g.x,i.z-g.z)<=1),"snapshot.won","invalid win"),g.tick===0&&_e(g.x===n.x&&g.z===n.z&&g.yaw===Math.PI&&!g.won&&!g.held&&!v.length&&!g.grace&&!g.cooldown,"snapshot.tick","expected initial state at tick zero"),_e(g.deaths===0?g.grace===0:g.tick>=g.deaths*91-g.grace,"snapshot.grace","inconsistent death timing"),g.cooldown){let w=60-g.cooldown;_e(w<g.tick&&(w>0||g.held)&&(g.grace===0||w<90-g.grace),"snapshot.cooldown","inconsistent dash timing")}return f=Object.fromEntries(Object.keys(f).map(w=>[w,g[w]])),f.lights=[...v],h()}return l(),{step:m,state:h,reset:l,snapshot:y,restore:x}}function Ru(e,t=[]){return Uo(e,t,ui)}return Ac(Au);})();
