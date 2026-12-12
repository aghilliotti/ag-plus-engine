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
var AGPlus=(()=>{var ke=Object.defineProperty;var Yt=Object.getOwnPropertyDescriptor;var Kt=Object.getOwnPropertyNames;var Zt=Object.prototype.hasOwnProperty;var nt=(r,o)=>{for(var e in o)ke(r,e,{get:o[e],enumerable:!0})},Jt=(r,o,e,t)=>{if(o&&typeof o=="object"||typeof o=="function")for(let n of Kt(o))!Zt.call(r,n)&&n!==e&&ke(r,n,{get:()=>o[n],enumerable:!(t=Yt(o,n))||t.enumerable});return r};var $t=r=>Jt(ke({},"__esModule",{value:!0}),r);var zr={};nt(zr,{AnimationClip:()=>Fe,Clock:()=>Re,Cluster:()=>ae,FrameBudget:()=>Me,Instances:()=>ye,Resolution:()=>Te,Simulation:()=>we,Skeleton:()=>Ae,TileStream:()=>ce,VirtualSurface:()=>Ie,basis:()=>ee,biomeGLSL:()=>St,biomeTexture:()=>Ut,blendPoses:()=>Rt,clusterScene:()=>Bt,createBlueprint:()=>jt,createIndirectRenderer:()=>Ct,createMeshRenderer:()=>xt,createOrbitalRenderer:()=>bt,createPathTracer:()=>_t,createRenderer:()=>Ir,decodeGLB:()=>Oe,depthPages:()=>Nt,indexMesh:()=>Pt,radianceGLSL:()=>It,random:()=>xe,raycast:()=>mt,screenRay:()=>pt,selectScreenTiles:()=>qt,selectTiles:()=>_e,skinPositions:()=>At,solveBlueprint:()=>Ht,spring:()=>dt,spriteBatch:()=>Mt,stats:()=>vt,streamGLB:()=>yt,surfaceBuffer:()=>zt,sweepSphere:()=>ht,validateBlueprint:()=>We,visibleRanges:()=>Lt});var ae=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(o,e,t,n=0){let s=[o,e,t];for(let i=0;i<3;i++)this.lo[i]=Math.min(this.lo[i],s[i]),this.hi[i]=Math.max(this.hi[i],s[i]);return this.v.push(o,e,t,n),this.v.length/4-1}quad(o,e,t,n){this.i.push(o,e,t,o,t,n)}finish(){let o=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:o,extent:o.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...o.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function ee(r,o){let e=Math.sin(r),t=Math.cos(r),n=Math.sin(o),s=Math.cos(o);return[t,0,-e,-e*n,s,-t*n,e*s,n,t*s]}function xe(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function be(r,o,e){let t=r.slice(6),n=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let s of[-1,1])n.push([...t.map((i,a)=>i*o+s*r[a]),0],[...t.map((i,a)=>i*e+s*r[a+3]),0]);return n}function se(r,o,e,t){let n=r.center,s=r.extent,i=n[0]-o[0],a=t*n[1]-o[1],p=n[2]-o[2];for(let c of e)if(c[0]*i+c[1]*a+c[2]*p+c[3]+Math.abs(c[0])*s[0]+Math.abs(c[1])*s[1]+Math.abs(c[2])*s[2]<-1e-4)return!1;return!0}function it(r,o){if(r.length!==o)return!1;for(let e=0;e<o;e++)if(!Number.isFinite(r[e])||!Number.isFinite(Math.fround(r[e])))return!1;return!0}var ye=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(o=64){if(!Number.isSafeInteger(o)||o<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,n=this.data,s=(a,p,c,l,d,u,f)=>{let m=n[d+l]+n[d+3]*(a*e[0]+p*e[1]+c*e[2]),h=n[d+3]*(Math.abs(a)*t[0]+Math.abs(p)*t[1]+Math.abs(c)*t[2])+.001;u[l]=Math.min(u[l],m-h),f[l]=Math.max(f[l],m+h)},i=[];for(let a=0;a<this.count;a+=o){let p=Math.min(this.count,a+o),c=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let d=12*a;d<12*p;d+=12){let u=n[d+4],f=n[d+5],m=n[d+6],h=n[d+7];s(1-2*(f*f+m*m),2*(u*f-h*m),2*(u*m+h*f),0,d,c,l),s(2*(u*f+h*m),1-2*(u*u+m*m),2*(f*m-h*u),1,d,c,l),s(2*(u*m-h*f),2*(f*m+h*u),1-2*(u*u+f*f),2,d,c,l)}i.push({start:a,count:p-a,center:c.map((d,u)=>(d+l[u])*.5),extent:c.map((d,u)=>(l[u]-d)*.5)})}return this.pages=i,this}constructor(o,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=o,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(o,e=1,t=[0,0,0,1],n=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let i=Math.hypot(...t);if(!it(o,3)||!it(n,4)||t.length!==4||!(i>0)||!Number.isFinite(i)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(o,s),this.data[s+3]=e;for(let a=0;a<4;a++)this.data[s+4+a]=t[a]/i;return this.data.set(n,s+8),this.count++,this}};function at(r,o){let e=r.createVertexArray();r.bindVertexArray(e);function t(c,l,d){let u=r.createBuffer();return r.bindBuffer(c,u),r.bufferData(c,l,d),u}let n=t(r.ARRAY_BUFFER,o.mesh.vertices,r.STATIC_DRAW),s=t(r.ELEMENT_ARRAY_BUFFER,o.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let i=t(r.ARRAY_BUFFER,o.data.byteLength,r.DYNAMIC_DRAW);for(let c=1;c<=3;c++)r.enableVertexAttribArray(c),r.vertexAttribDivisor(c,1);r.bindVertexArray(null);let a=null,p=-1;return{upload(c=!0){return c&&o.pages&&o.pages===a?0:(r.bindBuffer(r.ARRAY_BUFFER,i),r.bufferSubData(r.ARRAY_BUFFER,0,o.data,0,o.count*12),a=o.pages,o.count*48)},draw(c,l,d,u){r.bindVertexArray(e),r.bindBuffer(r.ARRAY_BUFFER,i);function f(g,v){if(p!==g){for(let x=1;x<=3;x++)r.vertexAttribPointer(x,4,r.FLOAT,!1,48,g*48+(x-1)*16);p=g}r.drawElementsInstanced(r.TRIANGLES,o.mesh.indices.length,r.UNSIGNED_INT,0,v),u.calls++,u.submitted+=v,u.triangles+=v*o.mesh.indices.length/3}if(!o.pages||!l){f(0,o.count);return}let m=0,h=0;for(let g of o.pages)se(g,c,l,d)?(h||(m=g.start),h+=g.count):h&&(f(m,h),h=0);h&&f(m,h)},dispose(){r.deleteVertexArray(e);for(let c of[n,s,i])r.deleteBuffer(c)}}}var st=`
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
}`,ct=`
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
}`;function lt(r,o,e){let t=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let n=[],s=!1;function i(N,Z){let X=t.createProgram();for(let[W,Q]of[[t.VERTEX_SHADER,N],[t.FRAGMENT_SHADER,Z]]){let K=t.createShader(W);if(t.shaderSource(K,e.header+Q),t.compileShader(K),!t.getShaderParameter(K,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(K));t.attachShader(X,K),t.deleteShader(K)}if(t.linkProgram(X),!t.getProgramParameter(X,t.LINK_STATUS))throw Error(t.getProgramInfoLog(X));let te={};for(let W of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])te[W]=t.getUniformLocation(X,W);return{p:X,...te}}let a=e.particleVertex&&i(e.particleVertex,e.particleFragment),p=new Float32Array(16),c=new Float32Array(12),l=new Float32Array(24),d=new Float32Array(24),u=new Float32Array(24),f=i(e.screen,e.sky),m=i(e.mesh,e.rock),h=i(e.waterVertex,e.sea),g=i(e.screen,e.composite),v=xe(34),x=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,x),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>v()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function b(N=!0,Z=!1){let X=t.createTexture(),te=t.createFramebuffer(),W=Z?t.createTexture():N?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,X),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let Q of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,Q,t.CLAMP_TO_EDGE);return{t:X,fb:te,depth:W,dispose(){t.deleteTexture(X),t.deleteFramebuffer(te),Z?t.deleteTexture(W):N&&t.deleteRenderbuffer(W)},size(Q,K){if(t.bindTexture(t.TEXTURE_2D,X),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,Q,K,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,te),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,X,0),Z){t.bindTexture(t.TEXTURE_2D,W),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,Q,K,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Ne of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Ne,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,W,0)}else N&&(t.bindRenderbuffer(t.RENDERBUFFER,W),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,Q,K),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,W));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=b(),E=b(!0,!!a),A,F,M=t.createVertexArray();t.bindVertexArray(M);let U=0,S=0,j=o.map(N=>{let Z={center:N.center,extent:N.extent,radius:N.radius,count:N.indices.length,start:U*4};return U+=N.indices.length,S+=N.vertices.length,Z}),C=new Float32Array(S),O=new Uint32Array(U),P=0,_=0;for(let N of o){C.set(N.vertices,P);for(let Z of N.indices)O[_++]=Z+P/4;P+=N.vertices.length}function I(N,Z){let X=t.createBuffer();n.push(X),t.bindBuffer(N,X),t.bufferData(N,Z,t.STATIC_DRAW)}I(t.ARRAY_BUFFER,C),I(t.ELEMENT_ARRAY_BUFFER,O),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let R=t.getExtension("WEBGL_multi_draw"),z=new Int32Array(j.length),T=new Int32Array(j.length),B=null,L=null,q=0,k=0,V=!1,re=new Map,ze;function he({eye:N,yaw:Z,pitch:X,fov:te,time:W,night:Q,cull:K=!0,cache:Ne=!0,effects:Ye=!1,impacts:Ke=[],instances:Ue=[],instancePaging:Ze=!0,lights:oe=[]}){if(s)throw Error("Renderer disposed");let Y=r.width,G=r.height,pe=ee(Z,X),ne=Math.tan(te*.5),Je=ne*Y/G;(A!==Y||F!==G)&&(y.size(Y>>1,G>>1),E.size(Y,G),A=Y,F=G);let $e=0,le=0,Qe=0;if(oe.length>4)throw RangeError("At most four point lights");for(let w=0;w<oe.length;w++){let{position:D,radius:H,color:Le}=oe[w];if(!(H>0)||!Number.isFinite(H)||D.length!==3||Le.length!==3||!D.every(Number.isFinite)||!Le.every(Number.isFinite))throw RangeError("Invalid point light");p.set(D,4*w),p[4*w+3]=1/(H*H),c.set(Le,3*w)}let fe=0,me=Ye&&a?Math.min(6,Ke.length):0;for(let w=0;w<me;w++){let D=Ke[w];l.set(D.point,4*w),l[4*w+3]=W-D.start,u.set(D.normal,4*w),u[4*w+3]=D.kind,D.kind===0&&(d.set(D.point,4*fe),d[4*fe+3]=W-D.start,fe++)}function ve(w,D){t.useProgram(w.p),w.lampCount&&(t.uniform1i(w.lampCount,oe.length),oe.length&&(t.uniform4fv(w.lamps,p),t.uniform3fv(w.radiance,c))),w===h?(t.uniform1i(w.impactCount,fe),fe&&t.uniform4fv(w.sources,d)):w===a&&me&&(t.uniform4fv(w.sources,l),t.uniform4fv(w.normals,u)),t.uniform1i(w.noiseMap,1),t.uniform1i(w.tex,0),t.uniform3fv(w.eye,N),t.uniformMatrix3fv(w.basis,!1,pe),t.uniform2f(w.lens,Je,ne),t.uniform1f(w.flip,D),t.uniform1f(w.time,W),t.uniform1f(w.phase,Q)}function Se(w,D){ve(w,D),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),le++}let et=[...N,Z,X,te,Q,Y,G,K].join(",");for(let[w,D]of re)Ue.includes(w)||(D.dispose(),re.delete(w));let ie={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ge=0;for(let w of Ue)w.count&&(ze??=i(st,e.instanceFragment??ct),re.has(w)||re.set(w,at(t,w)),ie.uploadedBytes+=re.get(w).upload(Ze),ie.possible+=2*w.count,ge+=w.mesh.indices.length/3*w.count);let ue=!ge&&!oe.length&&Ne&&B===et;B=ge||oe.length?null:et;let Pe=be(pe,Je,ne),tt=Math.max(1,Math.min(G>>1,Math.ceil((.5-.5*Math.tan(X)/ne+.133)*(G>>1))+2)),De=Pe.slice(),Wt=ne*(2*tt/(G>>1)-1);if(De[3]=[...pe.slice(6).map((w,D)=>w*Wt-pe[D+3]),1e-4],!ue)for(let w of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,w<0?y.fb:E.fb),t.viewport(0,0,w<0?Y>>1:Y,w<0?G>>1:G),K&&w<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Y>>1,tt)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(M),ve(m,w),t.enable(t.CULL_FACE),t.frontFace(w>0?t.CCW:t.CW);let D=0;for(let H of j)K&&!se(H,N,w<0?De:Pe,w)||(Qe++,$e+=H.count/3,D&&z[D-1]+T[D-1]*4===H.start?T[D-1]+=H.count:(z[D]=H.start,T[D++]=H.count));if(D&&R)R.multiDrawElementsWEBGL(t.TRIANGLES,T,0,t.UNSIGNED_INT,z,0,D),le++;else for(let H=0;H<D;H++)t.drawElements(t.TRIANGLES,T[H],t.UNSIGNED_INT,z[H]),le++;if(t.disable(t.CULL_FACE),ge){ve(ze,w);for(let H of Ue)H.count&&re.get(H).draw(N,K&&Ze?w<0?De:Pe:null,w,ie)}t.depthFunc(t.LEQUAL),Se(f,w),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}ue&&(t.bindFramebuffer(t.FRAMEBUFFER,E.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Se(h,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,E.t),t.useProgram(g.p),t.uniform2f(g.px,1/Y,1/G);let rt=Math.max(0,Math.min(G,Math.ceil(G*(.5-.5*Math.tan(X)/ne))+19));ue||(V=!1);let ot=ue&&rt<G*.78;ot&&(L||(L=b(!1)),(q!==Y||k!==G)&&(L.size(Y,G),q=Y,k=G),t.bindFramebuffer(t.FRAMEBUFFER,L.fb),t.bindTexture(t.TEXTURE_2D,E.t),V&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,Y,rt))),Se(g,1),ot&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,Y,G,0,0,Y,G,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),V=!0);let Be=0;return Ye&&a&&(ve(a,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,E.depth),t.uniform1i(a.surfaceDepth,2),t.uniform1f(a.viewportHeight,G),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Be=3072+me*1024,t.drawArrays(t.POINTS,0,Be),le++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Be,active:me,cached:ue,dynamicTriangles:ie.triangles,instanceStats:ie,triangles:$e,batches:le+ie.calls,visible:Qe,available:j.length*2,fullTriangles:U*2/3,multidraw:!!R}}return he.releaseInstances=()=>{for(let N of re.values())N.dispose();re.clear()},he.dispose=()=>{if(!s){s=!0,he.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(M);for(let N of n)t.deleteBuffer(N);for(let N of[E,y,L])N?.dispose();for(let N of[a,ze,m,h,f,g])N&&t.deleteProgram(N.p);t.deleteTexture(x)}},he}var Ce={};nt(Ce,{composite:()=>sr,header:()=>er,mesh:()=>or,particleFragment:()=>ut,particleVertex:()=>ft,ray:()=>Ee,rock:()=>nr,screen:()=>tr,sea:()=>ar,sky:()=>rr,waterVertex:()=>ir});var ft=`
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
}`,ut=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var er=`#version 300 es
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
`,tr=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,Ee=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,rr=Ee+`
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
}`,or=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,nr=`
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
}`,ir=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,ar=Ee+`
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
}`,sr=Ee+`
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
}`;var we=class{tick=0;pending=0;dropped=0;constructor(o,{hz:e=60,capacity:t=3600,playback:n=null}={}){if(typeof o!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(n!==null&&(!(n instanceof Int8Array)||n.length!==t||n.includes(-128)))throw TypeError("Invalid replay");this.step=o,this.hz=e,this.replaying=n!==null,this.tape=n?n.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(o,e=0){if(!Number.isFinite(o)||o<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(o,.25);this.dropped+=o-t,this.pending+=t*this.hz;let n=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,n++,this.pending=Math.max(0,this.pending-1)}return n}recording(){return this.tape.slice(0,this.tick)}};function dt(r,o,e,t,n){let s=r-e,i=o+t*s,a=Math.exp(-t*n);return[e+(s+n*i)*a,(o-t*n*i)*a]}function ht(r,o,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let n=o[0]-r[0],s=o[1]-r[1],i=o[2]-r[2],a=r[0]-e[0],p=r[1]-e[1],c=r[2]-e[2],l=n*n+s*s+i*i,d=n*a+s*p+i*c,u=a*a+p*p+c*c-t*t;if(u<=0)return 0;let f=s*c-i*p,m=i*a-n*c,h=n*p-s*a,g=l*t*t-(f*f+m*m+h*h);if(d>=0||g<0)return null;let v=u/(-d+Math.sqrt(g));return v<=1?v:null}function pt({yaw:r,pitch:o,fov:e},t,n,s){let i=ee(r,o),a=Math.tan(e*.5),p=(2*n-1)*a*t,c=(1-2*s)*a,l=Math.hypot(p,c,1);return[0,1,2].map(d=>(i[d]*p+i[d+3]*c+i[d+6])/l)}function cr({center:r,extent:o},e,t,n){let s=0,i=n;for(let a=0;a<3;a++){let p=r[a]-e[a];if(Math.abs(t[a])<1e-10){if(Math.abs(p)>o[a]+1e-5)return!1;continue}let c=(p-o[a]-1e-5)/t[a],l=(p+o[a]+1e-5)/t[a];if(s=Math.max(s,Math.min(c,l)),i=Math.min(i,Math.max(c,l)),i<s)return!1}return!0}function mt(r,o,e,t=450){let n=null,s=Math.hypot(e[0],e[1],e[2]);if(!(s>0)||!Number.isFinite(s))return null;let i=e[0]/s,a=e[1]/s,p=e[2]/s,c=[i,a,p];for(let l of r){if(!cr(l,o,c,t))continue;let{vertices:d,indices:u}=l;for(let f=0;f<u.length;f+=3){let m=4*u[f],h=4*u[f+1],g=4*u[f+2],v=d[h]-d[m],x=d[h+1]-d[m+1],b=d[h+2]-d[m+2],y=d[g]-d[m],E=d[g+1]-d[m+1],A=d[g+2]-d[m+2],F=a*A-p*E,M=p*y-i*A,U=i*E-a*y,S=v*F+x*M+b*U,j=Math.abs(v*F)+Math.abs(x*M)+Math.abs(b*U);if(Math.abs(S)<=8*Number.EPSILON*j)continue;let C=o[0]-d[m],O=o[1]-d[m+1],P=o[2]-d[m+2],_=(F*C+M*O+U*P)/S;if(_<0||_>1)continue;let I=O*b-P*x,R=P*v-C*b,z=C*x-O*v,T=(i*I+a*R+p*z)/S;if(T<0||_+T>1)continue;let B=(y*I+E*R+A*z)/S;if(B<.08||B>=t)continue;let L=[x*A-b*E,b*y-v*A,v*E-x*y],q=Math.hypot(...L)*Math.sign(S);t=B,n={distance:B,normal:L.map(k=>k/q),material:d[m+3],point:c.map((k,V)=>o[V]+B*k)}}}return n}function vt(r){if(!r.length)return null;let o=[...r].sort((t,n)=>t-n),e=r.reduce((t,n)=>t+n,0)/r.length;return{frames:r.length,fps:1e3/e,meanMs:e,p95Ms:o[Math.ceil(o.length*.95)-1]}}var Te=class{scale=1;fast=0;adjust(o){return this.fast=o<17.6?this.fast+1:0,o>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Re=class{remainder=0;advance(o,e){if(!Number.isFinite(o)||o<=0)return;let t=1/60,n=1e-12;for(this.remainder+=Math.min(.1,o);this.remainder>=t-n;)e(t),this.remainder-=t,Math.abs(this.remainder)<n&&(this.remainder=0)}};var lr=`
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
}`;function qe(r){return r?.length===3&&[0,1,2].every(o=>Number.isFinite(r[o])&&Number.isFinite(Math.fround(r[o])))}function gt(r,...o){return{arrayStride:16*o.length,stepMode:r,attributes:o.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function xt(r){let o=globalThis.navigator?.gpu,e=await o?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=r.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let n=await e.requestDevice(),s=o.getPreferredCanvasFormat(),i="depth24plus",a;try{let x=n.createShaderModule({label:"AG+ mesh shader",code:lr});a=await n.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:x,entryPoint:"vertex",buffers:[gt("vertex",0),gt("instance",1,2,3)]},fragment:{module:x,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:i,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:n,format:s,alphaMode:"opaque"})}catch(x){throw n.destroy(),x}let p=new Float32Array(48),c=n.createBuffer({size:p.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=n.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:c}}]}),d=new Map,u,f=!1,m=!1;n.lost.then(()=>{m=!0});function h(x,b,y){let E=n.createBuffer({size:x,usage:b|GPUBufferUsage.COPY_DST});return y&&n.queue.writeBuffer(E,0,y),E}function g(x){let{vertices:b,indices:y}=x.mesh,E=h(b.byteLength,GPUBufferUsage.VERTEX,b),A=h(y.byteLength,GPUBufferUsage.INDEX,y),F=h(x.data.byteLength,GPUBufferUsage.VERTEX);return{points:E,ids:A,records:F,pages:null,destroy(){E.destroy(),A.destroy(),F.destroy()}}}function v({eye:x,yaw:b=0,pitch:y=0,fov:E=1,instances:A=[],lights:F=[],cull:M=!0}){if(f||m)throw Error(f?"Renderer disposed":"WebGPU device lost");let{width:U,height:S}=r;if(!U||!S||Math.max(U,S)>n.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!qe(x)||!Number.isFinite(b)||!Number.isFinite(y)||!Number.isFinite(E)||!(E>0&&E<Math.PI))throw RangeError("Invalid camera");if(F.length>4)throw RangeError("At most four point lights");let j=ee(b,y),C=Math.tan(E*.5),O=C*U/S;if(!Number.isFinite(Math.fround(1/O))||!Number.isFinite(Math.fround(1/C)))throw RangeError("Invalid field of view");let P=be(j,O,C);p.set(x),p[3]=F.length;for(let T=0;T<3;T++)p.set(j.slice(T*3,T*3+3),4+T*4);p[7]=1/O,p[11]=1/C;for(let T=0;T<F.length;T++){let{position:B,radius:L,color:q}=F[T]??{};if(!qe(B)||!qe(q)||!Number.isFinite(L)||L<=0||!Number.isFinite(Math.fround(1/(L*L))))throw RangeError("Invalid point light");let k=16+T*8;p.set(B,k),p[k+3]=1/(L*L),p.set(q,k+4)}n.queue.writeBuffer(c,0,p),(u?.width!==U||u?.height!==S)&&(u?.destroy(),u=n.createTexture({size:[U,S],format:i,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let _=new Set(A);for(let[T,B]of d)_.has(T)||(B.destroy(),d.delete(T));let I=n.createCommandEncoder(),R=I.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:u.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});R.setPipeline(a),R.setBindGroup(0,l);let z={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let T of A){let L=function(q,k){R.drawIndexed(T.mesh.indices.length,k,0,0,q),z.calls++,z.submitted+=k,z.triangles+=k*T.mesh.indices.length/3};if(!T.count||!T.mesh.indices.length)continue;z.possible+=T.count,d.has(T)||d.set(T,g(T));let B=d.get(T);if((!T.pages||T.pages!==B.pages)&&(n.queue.writeBuffer(B.records,0,T.data,0,T.count*12),B.pages=T.pages,z.uploadedBytes+=T.count*48),R.setVertexBuffer(0,B.points),R.setVertexBuffer(1,B.records),R.setIndexBuffer(B.ids,"uint32"),M&&T.pages){let q=0,k=0;for(let V of T.pages)se(V,x,P,1)?(k||(q=V.start),k+=V.count):k&&(L(q,k),k=0);k&&L(q,k)}else L(0,T.count)}return R.end(),n.queue.submit([I.finish()]),z}return v.lost=n.lost,v.dispose=()=>{if(!f){f=!0;for(let x of d.values())x.destroy();d.clear(),c.destroy(),u?.destroy(),t.unconfigure(),n.destroy()}},v}function Ge({eye:r,yaw:o=0,pitch:e=0,fov:t=1,time:n=0,exposure:s=1,near:i=.08,far:a=450,cull:p=!0,count:c},l,d,u){let f=c??u;if(!Number.isInteger(f)||f<1||f>u||!(l>0&&d>0&&i>0&&a>i&&s>0&&t>0&&t<Math.PI)||r?.length!==3)throw RangeError("Invalid orbital camera or draw count");let m=ee(o,e),h=Math.tan(t/2),g=Float32Array.of(...r,n,...m.slice(0,3),h*l/d,...m.slice(3,6),h,...m.slice(6),d,i,a,s,f,p?1:0,0,0,0);if(!g.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return g}var fr=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,ur=fr+`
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
}`,dr=`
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
}`,hr=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function pr(r,o,e,t){let n=await e.requestDevice(),s=!1,i=null,a,p=!1,c=null;n.lost.then(l=>{s||t?.(l.message)});try{let f=function(P,_){return n.createBuffer({size:P,usage:_})},b=function(P){return n.createShaderModule({code:P})},M=function(P,_){return n.createBindGroup({layout:P.getBindGroupLayout(0),entries:_.map((I,R)=>({binding:R,resource:I}))})},l=navigator.gpu.getPreferredCanvasFormat(),d=o.length/16,u=GPUBufferUsage;n.pushErrorScope("validation");let m=f(o.byteLength,u.STORAGE|u.COPY_DST),h=f(d*32,u.STORAGE),g=f(16,u.INDIRECT|u.STORAGE|u.COPY_DST|u.COPY_SRC),v=f(96,u.UNIFORM|u.COPY_DST),x=f(16,u.COPY_DST|u.MAP_READ);n.queue.writeBuffer(m,0,o),n.queue.writeBuffer(g,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[E,A,F]=await Promise.all([n.createComputePipelineAsync({layout:"auto",compute:{module:b(ur),entryPoint:"simulate"}}),...[[dr,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[hr,"screen","film",{format:l}]].map(([P,_,I,R])=>{let z=b(P);return n.createRenderPipelineAsync({layout:"auto",vertex:{module:z,entryPoint:_},fragment:{module:z,entryPoint:I,targets:[R]},primitive:{topology:"triangle-strip"}})})]),U=M(E,[v,m,h,g].map(P=>({buffer:P}))),S=M(A,[{buffer:h}]),j=await n.popErrorScope();if(j)throw Error(j.message);let C=r.getContext("webgpu");if(!C)throw Error("Cannot initialize WebGPU canvas");return C.configure({device:n,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(P,_)=>{(!i||i.width!==r.width||i.height!==r.height)&&(i?.destroy(),i=n.createTexture({size:[r.width,r.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),a=M(F,[i.createView()])),n.queue.writeBuffer(v,0,P);let I=n.createCommandEncoder();I.clearBuffer(g,4,4);let R=I.beginComputePass();R.setPipeline(E),R.setBindGroup(0,U),R.dispatchWorkgroups(Math.ceil(P[19]/128)),R.end();function z(B,L,q,k){let V=I.beginRenderPass({colorAttachments:[{view:B,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});V.setPipeline(L),V.setBindGroup(0,q),k?V.drawIndirect(g,0):V.draw(3),V.end()}z(i.createView(),A,S,!0),z(C.getCurrentTexture().createView(),F,a,!1);let T=_&&!p;if(T&&I.copyBufferToBuffer(g,0,x,0,16),n.queue.submit([I.finish()]),T)return p=!0,x.mapAsync(GPUMapMode.READ).then(()=>(c=new Uint32Array(x.getMappedRange())[1],x.unmap(),c)).finally(()=>{p=!1})},visible:()=>c,idle:()=>n.queue.onSubmittedWorkDone(),dispose(){s=!0,C.unconfigure(),i?.destroy(),n.destroy()}}}catch(l){throw s=!0,n.destroy(),l}}function mr(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),n=[];function s(h,g){let v=e.createProgram();for(let[x,b]of[[e.VERTEX_SHADER,h],[e.FRAGMENT_SHADER,g]]){let y=e.createShader(x);if(e.shaderSource(y,`#version 300 es
precision highp float;
`+b),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(v,y),e.deleteShader(y)}if(e.linkProgram(v),!e.getProgramParameter(v,e.LINK_STATUS))throw Error(e.getProgramInfoLog(v));return n.push(v),v}let i=s(`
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
 }`),p=e.createVertexArray(),c=e.createBuffer(),l=e.createFramebuffer(),d=e.createTexture(),u=e.getUniformLocation(i,"f[0]");e.bindVertexArray(p),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,o,e.STATIC_DRAW);for(let h=0;h<4;h++)e.enableVertexAttribArray(h),e.vertexAttribPointer(h,4,e.FLOAT,!1,64,16*h),e.vertexAttribDivisor(h,0);e.bindVertexArray(null);let f,m;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(h){if(e.bindFramebuffer(e.FRAMEBUFFER,l),(f!==r.width||m!==r.height)&&(f=r.width,m=r.height,e.bindTexture(e.TEXTURE_2D,d),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,f,m,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,f,m),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(i),e.bindVertexArray(p),e.uniform4fv(u,h),e.drawArrays(e.POINTS,0,h[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,d),e.useProgram(a),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let h of n)e.deleteProgram(h);e.deleteBuffer(c),e.deleteVertexArray(p),e.deleteFramebuffer(l),e.deleteTexture(d)}}}async function bt(r,o,{backend:e="auto",onLost:t}={}){if(!(o instanceof Float32Array)||o.length<16||o.length%16||o.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let n,s=null,i=!1;if(e!=="webgl2")try{let a=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!a)throw Error("WebGPU adapter unavailable");n=await pr(r,o,a,t)}catch(a){if(e==="webgpu")throw a;s=a.message}return n??=mr(r,o),{backend:n.backend,fallbackReason:s,visible:n.visible,idle:n.idle,draw(a,p=!1){if(i)throw Error("Renderer disposed");let c=Ge(a,r.width,r.height,o.length/16);return n.draw(c,p)},dispose(){i||(i=!0,n.dispose())}}}var J=r=>{throw new Error("GLB: "+r)};function $(r){return(!Number.isSafeInteger(r)||r<0)&&J("invalid integer"),r}function Oe(r,{mesh:o=0,primitive:e=0,material:t=5}={}){(!(r instanceof ArrayBuffer)||r.byteLength<28||r.byteLength>128*1024**2)&&J("invalid file size");let n=new DataView(r),s=g=>n.getUint32(g,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==n.byteLength)&&J("expected glTF 2.0");let i=s(12),a=28+i;(s(16)!==1313821514||i%4||a>r.byteLength||i>8*1024**2)&&J("JSON chunk"),(s(a-4)!==5130562||a+s(a-8)!==r.byteLength)&&J("binary chunk");let p=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,i)));(p.asset?.version!=="2.0"||p.extensionsRequired?.length||p.buffers?.length!==1||p.buffers[0].uri!==void 0)&&J("expected embedded uncompressed data");let c=$(p.buffers[0].byteLength);c>s(a-8)&&J("truncated buffer");let l=p.meshes?.[$(o)]?.primitives?.[$(e)];(!l||(l.mode??4)!==4)&&J("expected a triangle primitive");function d(g,v,x){let b=p.accessors?.[$(g)];(!b||b.type!==v||b.normalized||b.sparse||!$(b.count)||b.count>x)&&J("unsupported accessor");let y=p.bufferViews?.[$(b.bufferView)];(!y||y.buffer!==0)&&J("invalid buffer view");let E=$(y.byteOffset??0),A=$(b.byteOffset??0),F=$(y.byteLength),M=v==="VEC3"?b.componentType===5126?12:0:{5121:1,5123:2,5125:4}[b.componentType]||0,U=$(y.byteStride??M);return(!M||U<M||U>252||E+F>c||A+U*(b.count-1)+M>F)&&J("accessor out of bounds"),{at:a+E+A,stride:U,width:M,count:b.count}}let u=d(l.attributes?.POSITION,"VEC3",1e6),f=l.indices===void 0?null:d(l.indices,"SCALAR",3e6),m=f?.count??u.count;m%3&&J("incomplete triangle");let h=new ae;for(let g=0;g<u.count;g++){let v=u.at+g*u.stride,x=n.getFloat32(v,!0),b=n.getFloat32(v+4,!0),y=n.getFloat32(v+8,!0);Number.isFinite(x+b+y)||J("non-finite position"),h.point(x,b,y,t)}for(let g=0;g<m;g++){let v=f?f.at+g*f.stride:0,x=f?f.width===1?n.getUint8(v):f.width===2?n.getUint16(v,!0):s(v):g;x>=u.count&&J("invalid index"),h.i.push(x)}return h.finish()}async function*yt(r,{signal:o,onProgress:e,limit:t=64*1024**2,fetcher:n=fetch,...s}={}){if(!Array.isArray(r)||!r.length||!$(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let i=0;for(let[a,p]of r.entries()){o?.throwIfAborted();let c=await n(p,{signal:o});if(!c.ok||!c.body)throw Error("Asset request failed ("+c.status+")");let l=c.body.getReader(),d=[],u=0,f=!1;try{for(;;){o?.throwIfAborted();let{done:g,value:v}=await l.read();if(g){f=!0;break}if(i+=v.byteLength,u+=v.byteLength,i>t)throw RangeError("Asset budget exceeded");d.push(v),e?.({level:a,loaded:i,size:u})}}finally{f||await l.cancel().catch(()=>{}),l.releaseLock()}o?.throwIfAborted();let m=new Uint8Array(u),h=0;for(let g of d)m.set(g,h),h+=g.length;yield{level:a,loaded:i,mesh:Oe(m.buffer,s)}}}var Xe=(r,o)=>r&&r.length===o&&Array.from(r).every(Number.isFinite);function de(r){for(let o=0;o<r.length;o++)if(!Number.isFinite(r[o]))throw RangeError("Pose exceeds numeric range");return r}function wt(r){if(!Xe(r,4))throw TypeError("Expected XYZW rotation");let o=Math.hypot(...r);if(!(o>0&&Number.isFinite(o)))throw RangeError("Invalid rotation");return Array.from(r,e=>e/o)}function Tt(r,o,e,t,n,s,i){let a=0;for(let f=0;f<4;f++)a+=e[t+f]*n[s+f];let p=a<0?-1:1;a=Math.abs(a);let c=1-i,l=i;if(a<.9995){let f=Math.acos(a),m=Math.sin(f);c=Math.sin((1-i)*f)/m,l=Math.sin(i*f)/m}let d=0;for(let f=0;f<4;f++){let m=c*e[t+f]+p*l*n[s+f];r[o+f]=m,d+=m*m}if(!(d>0))throw RangeError("Invalid quaternion");let u=1/Math.sqrt(d);for(let f=0;f<4;f++)r[o+f]*=u}function Rt(r,o,e,t=new Float32Array(r.length)){if(r.length!==o.length||r.length%7||t.length!==r.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let n=0;n<r.length;n+=7){for(let s=n;s<n+3;s++)t[s]=r[s]*(1-e)+o[s]*e;Tt(t,n+3,r,n+3,o,n+3,e)}return de(t)}function vr(r,o,e){let t=o[e+3],n=o[e+4],s=o[e+5],i=o[e+6],a=2/(t*t+n*n+s*s+i*i);if(!Number.isFinite(a)||a<=0)throw RangeError("Invalid joint rotation");r[0]=1-(n*n+s*s)*a,r[1]=(t*n+i*s)*a,r[2]=(t*s-i*n)*a,r[4]=(t*n-i*s)*a,r[5]=1-(t*t+s*s)*a,r[6]=(n*s+i*t)*a,r[8]=(t*s+i*n)*a,r[9]=(n*s-i*t)*a,r[10]=1-(t*t+n*n)*a,r[12]=o[e],r[13]=o[e+1],r[14]=o[e+2],r[15]=1}function Et(r,o,e,t,n,s){for(let i=0;i<16;i+=4){let a=n[s+i],p=n[s+i+1],c=n[s+i+2],l=n[s+i+3];for(let d=0;d<4;d++)r[o+i+d]=e[t+d]*a+e[t+d+4]*p+e[t+d+8]*c+e[t+d+12]*l}}function gr(r,o,e){for(let t=0;t<3;t++)for(let n=0;n<3;n++)r[e+4*t+n]=o[e+4*n+t];for(let t=0;t<3;t++)r[e+12+t]=-(r[e+t]*o[e+12]+r[e+t+4]*o[e+13]+r[e+t+8]*o[e+14]);r[e+15]=1}var Ae=class{constructor(o){if(!Array.isArray(o)||!o.length)throw TypeError("Empty skeleton");this.count=o.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),o.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:n=[0,0,0,1]},s)=>{if(!Number.isInteger(e)||e<-1||e>=s)throw RangeError("Parents must precede children");if(!Xe(t,3))throw TypeError("Invalid translation");this.parents[s]=e,this.bindPose.set(t,7*s),this.bindPose.set(wt(n),7*s+3)}),this.update(de(this.bindPose));for(let e=0;e<this.world.length;e+=16)gr(this.inverseBind,this.world,e);this.update(this.bindPose)}update(o){if(o.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:n,palette:s,inverseBind:i}=this;for(let a=0;a<e.length;a++){vr(n,o,7*a);let p=16*a;e[a]===-1?t.set(n,p):Et(t,p,t,e[a]*16,n,0),Et(s,p,t,p,i,p)}return de(s)}},Fe=class{constructor(o,e,{loop:t=!0}={}){this.loop=t,this.bind=o.bindPose.slice(),this.duration=0;let n=new Set;this.tracks=e.map(({joint:s,times:i,translations:a,rotations:p})=>{if(!Number.isInteger(s)||s<0||s>=o.count||n.has(s))throw RangeError("Invalid or duplicate joint");if(n.add(s),!i?.length||!a&&!p)throw TypeError("Empty track");let c=i.length,l=a?new Float32Array(c*3):null,d=p?new Float32Array(c*4):null;if(l&&a.length!==c||d&&p.length!==c)throw RangeError("Key count");for(let u=0;u<c;u++){if(!Number.isFinite(i[u])||i[u]<0||u&&i[u]<=i[u-1])throw RangeError("Key times must increase");if(l){if(!Xe(a[u],3))throw TypeError("Invalid translation");l.set(a[u],u*3)}d&&d.set(wt(p[u]),u*4)}return l&&de(l),this.duration=Math.max(this.duration,i[c-1]),{offset:7*s,times:Float64Array.from(i),p:l,q:d}})}sample(o,e=new Float32Array(this.bind.length)){if(!Number.isFinite(o)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,n=this.loop&&t?(o%t+t)%t:o;e.set(this.bind);for(let{offset:s,times:i,p:a,q:p}of this.tracks){let c=0,l=i.length-1;for(;l-c>1;){let u=c+l>>1;n<i[u]?l=u:c=u}let d=c===l?0:Math.max(0,Math.min(1,(n-i[c])/(i[l]-i[c])));if(a)for(let u=0;u<3;u++)e[s+u]=(1-d)*a[3*c+u]+d*a[3*l+u];p&&Tt(e,s+3,p,4*c,p,4*l,d)}return e}};function At(r,o,e,t,n=new Float32Array(r.length)){if(r.length%3||n.length!==r.length||o.length!==r.length/3*4||o.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let s=0,i=0;s<r.length;s+=3,i+=4){let a=r[s],p=r[s+1],c=r[s+2],l=0,d=0,u=0,f=0;for(let m=i;m<i+4;m++){let h=e[m],g=o[m];if(!Number.isFinite(h)||h<0||!Number.isInteger(g)||g<0||g>=t.length/16)throw RangeError("Invalid joint or weight");let v=g*16;l+=h,d+=h*(a*t[v]+p*t[v+4]+c*t[v+8]+t[v+12]),u+=h*(a*t[v+1]+p*t[v+5]+c*t[v+9]+t[v+13]),f+=h*(a*t[v+2]+p*t[v+6]+c*t[v+10]+t[v+14])}if(!(l>0))throw RangeError("Missing influences");n[s]=d/l,n[s+1]=u/l,n[s+2]=f/l}return de(n)}var xr=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,Ft=`#version 300 es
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
`,br=`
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
`,yr=`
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
}`,Er=Ft+`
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
}`;function wr({eye:r,target:o,sun:e,fov:t=1,depth:n=4,radius:s=.035,exposure:i=1,sunColor:a=[2.8,2.2,1.65]}){if(![r,o,e,a].every(c=>c?.length===3&&[...c].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(n)||n<1||n>6||!(i>0&&Number.isFinite(i))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let p=Math.hypot(...e);if(p<1e-8||Math.hypot(o[0]-r[0],o[2]-r[2])<1e-8)throw RangeError("Degenerate direction");return{eye:r,target:o,sun:Array.from(e,c=>c/p),sunColor:a,fov:t,depth:n,radius:s,exposure:i}}function _t(r,o){let e=r.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),n=[];function s(E){let A=e.createProgram();n.push(()=>e.deleteProgram(A));for(let[M,U]of[[e.VERTEX_SHADER,xr],[e.FRAGMENT_SHADER,E]]){let S=e.createShader(M);if(e.shaderSource(S,U),e.compileShader(S),!e.getShaderParameter(S,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(S));e.attachShader(A,S),e.deleteShader(S)}if(e.linkProgram(A),!e.getProgramParameter(A,e.LINK_STATUS))throw Error(e.getProgramInfoLog(A));let F={};for(let M of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])F[M]=e.getUniformLocation(A,M);return{p:A,...F}}let i=s(Ft+br+o+yr),a=s(Er);function p(){let E=e.createTexture();return n.push(()=>e.deleteTexture(E)),E}let c=p();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,c);let l=831,d=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,d),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let u=Array.from({length:2},()=>{let E=e.createFramebuffer();return n.push(()=>e.deleteFramebuffer(E)),{fb:E,image:p(),guide:p()}}),f=0,m=0,h=0,g="",v=!1;function x(){if(f=r.width,m=r.height,!f||!m)throw RangeError("Empty render target");for(let{fb:E,image:A,guide:F}of u){e.bindFramebuffer(e.FRAMEBUFFER,E);for(let[M,U]of[A,F].entries()){let S=!t&&M===0;e.bindTexture(e.TEXTURE_2D,U),e.texImage2D(e.TEXTURE_2D,0,S?e.RGBA16F:e.RGBA8,f,m,0,e.RGBA,S?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+M,e.TEXTURE_2D,U,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,f,m),h=0}function b(E,A,F){e.bindFramebuffer(e.FRAMEBUFFER,A),e.useProgram(E.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,F),e.uniform1i(E.accum,0),e.uniform1i(E.encoded,t),e.uniform1f(E.samples,h),e.uniform2f(E.size,f,m)}function y(E,A=1){if(v)throw Error("Path tracer disposed");if(!Number.isInteger(A)||A<0||A>256)throw RangeError("Invalid sample count");let F=wr(E);(f!==r.width||m!==r.height)&&x();let{eye:M,target:U,sun:S,sunColor:j,depth:C,radius:O,fov:P,exposure:_}=F,I=[...M,...U,...S,...j,C,O,P].join(",");g!==I&&(g=I,h=0);let R=Math.min(512,h+Math.max(A,h?0:1));for(;h<R;)b(i,u[(h+1)%2].fb,u[h%2].image),e.uniform3fv(i.eye,M),e.uniform3fv(i.target,U),e.uniform3fv(i.sun,S),e.uniform3fv(i.sunColor,j),e.uniform1f(i.tanFov,Math.tan(P*.5)),e.uniform1f(i.radius,O),e.uniform1i(i.depth,C),e.uniform1ui(i.frame,h),e.uniform1i(i.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),h++;let z=u[h%2];return b(a,null,z.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,z.guide),e.uniform1i(a.normals,1),e.uniform1f(a.exposure,_),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:h,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!v)for(let E of n)E();v=!0},y}function _e({eye:r,size:o,altitude:e=0,maxLevel:t=8,budget:n=121,detail:s=1.2,origin:i=[-o/2,-o/2]}){if(!r||r.length!==2||i.length!==2||![...r,...i,o,s,e].every(Number.isFinite)||o<=0||s<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(n)||n<1||n>1e6)throw RangeError("Invalid tile selection");function a(u,f,m){let h=o/2**u,g=i[0]+f*h,v=i[1]+m*h,x=Math.hypot(e,Math.max(0,Math.abs(r[0]-g-h/2)-h/2),Math.max(0,Math.abs(r[1]-v-h/2)-h/2)),b=h/(.05*o/2**t+x+h*.01);return{key:u+"/"+f+"/"+m,level:u,x:f,z:m,left:g,top:v,span:h,error:b,children:null}}let p=a(0,0,0),c=[p],l=[];function d(u){if(u.level>=t||u.error*s<=1)return;let f=l.length;for(;f>0;){let m=f-1>>1;if(l[m].error>=u.error)break;l[f]=l[m],f=m}l[f]=u}for(d(p);l.length&&c.length+4<=n;){let u=l[0],f=l.pop();if(l.length){let m=0;for(;m*2+1<l.length;){let h=m*2+1;if(h+1<l.length&&l[h+1].error>l[h].error&&h++,l[h].error<=f.error)break;l[m]=l[h],m=h}l[m]=f}u.children=[];for(let m=0;m<2;m++)for(let h=0;h<2;h++){let g=a(u.level+1,u.x*2+h,u.z*2+m);c.push(g),u.children.push(g),d(g)}}return{root:p,pages:c}}var ce=class{constructor({load:o,release:e=()=>{},capacity:t=144,concurrency:n=3,onError:s=()=>{}}){if(typeof o!="function"||![t,n].every(i=>Number.isSafeInteger(i)&&i>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:o,release:e,capacity:t,concurrency:n,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:o,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(o.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(o.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let n=this.cache.get(t);this.cache.delete(t),this.cache.set(t,n)}this.queue=o.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,n)=>n.level-t.level||t.error-n.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let o=this.queue.pop(),e=o.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(o,t.signal)).then(n=>{if(!this.wanted.has(e)||this.disposed){this.release(n);return}if(this.cache.size>=this.capacity){for(let[s,i]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(i),this.evicted++;break}}this.cache.set(e,n),this.loaded++}).catch(n=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(n,o))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let o=[],e=t=>{t.children&&t.children.every(n=>this.cache.has(n.key))?t.children.forEach(e):this.cache.has(t.key)&&o.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),o}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let o of this.jobs.values())o.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let o of this.cache.values())this.release(o);this.cache.clear(),this.root=null}}};function Tr(r){let o=new Float32Array(r.length*8);return r.forEach(({x:e,y:t,w:n,h:s,color:i=[1,1,1,1]},a)=>{if(!(n>0&&s>0)||i.length!==4||![e,t,n,s,...i].every(Number.isFinite))throw RangeError("Invalid sprite");o.set([e,t,n,s,...i],8*a)}),o}function Rr(r,o,e,t,n,s){let i=0;for(let a=0;a<r.length;a+=8){if(Math.abs(r[a]-e)>n+r[a+2]*.5||Math.abs(r[a+1]-t)>s+r[a+3]*.5)continue;let p=a/2;o[i++]=p,o[i++]=p+1,o[i++]=p+2,o[i++]=p+2,o[i++]=p+1,o[i++]=p+3}return i/6}function Mt(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=Tr(o),n=e.createProgram();function s(h,g){let v=e.createShader(h);if(e.shaderSource(v,`#version 300 es
`+g),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(v));e.attachShader(n,v),e.deleteShader(v)}if(s(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(e.getProgramInfoLog(n));let i=e.getUniformLocation(n,"view"),a=e.createVertexArray();e.bindVertexArray(a);let p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p);let c=new Float32Array(o.length*4*6),l=o.length<16384?Uint16Array:Uint32Array,d=new l(o.length*6);for(let h=0;h<o.length;h++)for(let g=0;g<4;g++){let v=h*24+g*6;c[v]=t[h*8]+((g&1)-.5)*t[h*8+2],c[v+1]=t[h*8+1]+((g>>1)-.5)*t[h*8+3],c.set(t.subarray(h*8+4,h*8+8),v+2)}e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW);for(let h=0;h<2;h++)e.enableVertexAttribArray(h),e.vertexAttribPointer(h,h?4:2,e.FLOAT,!1,24,h*8);let u=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,u),e.bufferData(e.ELEMENT_ARRAY_BUFFER,d.byteLength,e.DYNAMIC_DRAW);let f=o.some(h=>h.color&&h.color[3]<1),m=!1;return{draw(h,g,v,x,b=!0){f?(e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1),e.viewport(0,0,r.width,r.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(n),e.bindVertexArray(a),e.uniform4f(i,h,g,1/v,1/x);let y=o.length;return(b||!m)&&(y=Rr(t,d,h,g,b?v:1/0,b?x:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,d,0,y*6),m=y===o.length),y&&e.drawElements(e.TRIANGLES,y*6,l===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(u),e.deleteBuffer(p),e.deleteVertexArray(a),e.deleteProgram(n)}}}var It=`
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
}`;function zt(){let r=new Float32Array(38016),o=0;function e(n,s,i,a){if(o+33>r.length){let c=new Float32Array(r.length*2);c.set(r),r=c}if(!Number.isSafeInteger(a)||a<0||a>65535)throw RangeError("Invalid surface ID");let p=o;for(let c of[n,s,i]){if(!c||c.length<9)throw o=p,RangeError("Missing vertex data");for(let l=0;l<9;l++)r[o++]=c[l];r[o++]=c[9]??0,r[o++]=a}for(let c=p;c<o;c++)if(!Number.isFinite(r[c]))throw o=p,RangeError("Invalid vertex")}function t({vertices:n,indices:s},i,a=[.5,.5,.5]){if(n.length%4||s.length%3||a.length!==3)throw RangeError("Invalid mesh layout");let p=o;try{for(let c=0;c<s.length;c+=3){let l=4*s[c],d=4*s[c+1],u=4*s[c+2],f=n[d]-n[l],m=n[d+1]-n[l+1],h=n[d+2]-n[l+2],g=n[u]-n[l],v=n[u+1]-n[l+1],x=n[u+2]-n[l+2],b=m*x-h*v,y=h*g-f*x,E=f*v-m*g,A=Math.hypot(b,y,E);if(A===0)continue;let F=M=>[n[M],n[M+1],n[M+2],b/A,y/A,E/A,...a];e(F(l),F(d),F(u),i)}}catch(c){throw o=p,c}}return{tri:e,mesh:t,finish:()=>r.subarray(0,o)}}function Nt(r,o=40){if(r.length%33||!Number.isFinite(o)||o<=0)throw RangeError("Invalid page boundaries");let e=new Map;for(let i=0;i<r.length;i+=33){let a=r[i+2],p=r[i+13],c=r[i+24],l=Math.min(a,p,c),d=Math.max(a,p,c),u=Math.floor(l/o);if(!Number.isFinite(l+d))throw RangeError("Invalid depth");e.has(u)||e.set(u,{lo:l,hi:d,indices:[]});let f=e.get(u);f.hi=Math.max(f.hi,d),f.lo=Math.min(f.lo,l),f.indices.push(i)}let t=new Float32Array(r.length),n=[],s=0;for(let{lo:i,hi:a,indices:p}of[...e.values()].sort((c,l)=>l.hi-c.hi)){n.push({lo:i,hi:a,first:s/11,count:p.length*3});for(let c of p)t.set(r.subarray(c,c+33),s),s+=33}return{data:t,pages:n}}function Ar(r){let o=new Float32Array(65536),e=318753;for(let i=0;i<o.length;i++)e=Math.imul(e,1664525)+1013904223>>>0,o[i]=e/4294967296;let t=(i,a,p)=>{let c=i*p,l=a*p,d=Math.floor(c),u=Math.floor(l),f=c-d,m=l-u,h=p-1,g=d&h,v=d+1&h,x=(u&h)<<8,b=(u+1&h)<<8,y=f*f*(3-2*f),E=m*m*(3-2*m);return(1-E)*(o[g+x]+y*(o[v+x]-o[g+x]))+E*(o[g+b]+y*(o[v+b]-o[g+b]))},n=new Uint8ClampedArray(r*r*4),s=new Float32Array(r*r);for(let i=0,a=0;i<r;i++)for(let p=0;p<r;p++,a++){let c=p/r,l=i/r,d=t(c,l,8),u=t(c+.322,l+.139,16),f=t(c,l,128),m=c+.048*d+.012*u+.0019*f,h=l+.047*u+.009*d,g=t(m,h,8),v=t(m,h,32),x=t(m,h,64),b=t(c,l,256),y=Math.max(0,1-17*Math.abs(g+.21*v+.04*x-.61)),E=Math.max(0,1-10*Math.abs(v+.14*x-.55)),A=.57*g+.24*v+.12*x+.07*b,F=y*.42+E*.12;s[a]=A-F*.49+.065*f+.031*b,n[4*a+2]=255*(.58+1.04*(A-.5)-F+.2*(f-.5)),n[4*a+3]=255*(.45*d+.25*u+.16*f+.14*b)}for(let i=0,a=0;i<r;i++)for(let p=0;p<r;p++,a++){let c=r-1;n[a*4]=128+676*(s[i*r+(p+1&c)]-s[i*r+(p-1&c)]),n[a*4+1]=128+676*(s[(i+1&c)*r+p]-s[(i-1&c)*r+p])}return new Uint8Array(n.buffer)}function Ut(r){let o=r.getParameter(r.TEXTURE_BINDING_2D),e=r.createTexture();if(!e)throw Error("Cannot allocate biome texture");try{return r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,512,512,0,r.RGBA,r.UNSIGNED_BYTE,Ar(512)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT),r.generateMipmap(r.TEXTURE_2D),e}catch(t){throw r.deleteTexture(e),t}finally{r.bindTexture(r.TEXTURE_2D,o)}}var St=`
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
`;var Ve={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},Me=class{constructor(o="balanced"){this.select(o)}select(o){if(!Object.hasOwn(Ve,o))throw RangeError("Unknown graphics mode");this.mode=o,this.pixels=Ve[o].initial,this.fps=0,this.reset()}reset(){this.target=60,this.belowTarget=0,this.bestCadence=0,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(o,e=1/0){if(!Number.isFinite(o)||o<=0)return!1;let t=Ve[this.mode];if(this.frames++,this.seconds+=o,this.peak=Math.max(this.peak,o),o*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let n=(this.frames-1)/(this.seconds-this.peak);n>this.target*1.08&&this.target<t.hz&&(this.target=Math.min(t.hz,Math.round(n))),this.target>60&&n<this.target*.97?(this.bestCadence=Math.max(this.bestCadence,n),++this.belowTarget===4&&(this.target=Math.max(60,Math.round(this.bestCadence)),this.belowTarget=this.bestCadence=0,this.recovery=4,this.fast=0)):this.belowTarget=this.bestCadence=0;let s=Math.min(t.max,Math.max(1,e)),i=Math.min(t.min,s);return this.pixels=Math.min(this.pixels,s),n<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(i,Math.floor(this.pixels*Math.max(.5,n/this.target))),this.fast=0):n>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(s,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function Pt(r,o=!1){if(!(r instanceof Float32Array)||r.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let e=r.length/11,t=1;for(;t<e*1.3;)t*=2;let n=new Uint32Array(t),s=new Uint32Array(e),i=new Uint32Array(r.buffer,r.byteOffset,r.length),a=o?i:new Uint32Array(i.length),p=0;for(let c=0;c<e;c++){let l=c*11,d=i[l];for(let f=1;f<11;f++)d=Math.imul(d^i[l+f],16777619);d=Math.imul(d^d>>>16,2146121005);let u=(d^d>>>15)&t-1;for(;n[u];){let f=(n[u]-1)*11,m=0;for(;m<11&&i[l+m]===a[f+m];)m++;if(m===11)break;u=u+1&t-1}if(!n[u]){n[u]=p+1;for(let f=0;f<11;f++)a[p*11+f]=i[l+f];p++}s[c]=n[u]-1}return{data:new Float32Array(a.buffer,a.byteOffset,p*11),indices:s}}function Dt(r){return r=r+16384&32767,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,(r|r<<1)&1431655765}function Bt(r){if(r.length%33)throw RangeError("Incomplete EDEN triangle");let o=new Map,e=new Int32Array(r.length/33),t=1;for(let a=2;a<r.length;a+=11)if(Math.abs(r[a])>64){t=1/6;break}for(let a=0;a<r.length;a+=33){let p=r[a+10],c=p>=7&&p<=14?Math.min(p,10):0,l=Math.floor((r[a]+r[a+11]+r[a+22])*t/3),d=Math.floor((r[a+2]+r[a+13]+r[a+24])*t/3),u=c?-c:Dt(l)|Dt(d)<<1;e[a/33]=u;let f=o.get(u);f||(f={key:u,special:c,first:0,count:0,cursor:0,x0:1/0,y0:1/0,z0:1/0,x1:-1/0,y1:-1/0,z1:-1/0,push:0},o.set(u,f)),f.count+=3;for(let m=a;m<a+33;m+=11){let h=r[m],g=r[m+1],v=r[m+2],x=Math.abs(r[m+9]),b=x*.96,y=c?.1:0;p===2&&g<2.6&&(f.push=Math.max(f.push,Math.min(.7,x*10))),f.x0=Math.min(f.x0,h-b),f.x1=Math.max(f.x1,h+b),f.y0=Math.min(f.y0,g-y),f.y1=Math.max(f.y1,g+y),f.z0=Math.min(f.z0,v),f.z1=Math.max(f.z1,v)}}let n=[...o.values()].sort((a,p)=>a.key-p.key),s=new Float32Array(r.length),i=0;for(let a of n)a.first=i,a.cursor=i*11,i+=a.count;for(let a=0;a<r.length;a+=33){let p=o.get(e[a/33]);for(let c=0;c<33;c++)s[p.cursor+c]=r[a+c];p.cursor+=33}return{data:s,clusters:n}}function Lt(r,o,e,t,n,s,i){let a=[],p=[];for(let l=0;l<6;l++){let d=l<4?t[l>>1]:l===4?1:-1,u=l>=4?0:l&1?-1:1,f=l<2?0:3;a.push([d*e[6]+u*e[f],d*e[7]+u*e[f+1],d*e[8]+u*e[f+2],l===5?418:.002])}let c;e:for(let l of r){if(l.special===10){if(i!==7)continue}else{if(l.special&&i&1<<l.special-7){c=void 0;continue}if(n<0&&l.y1<-.002)continue;let d=l.x0-o[0],u=l.x1-o[0],f=l.z0-o[2],m=l.z1-o[2],h=(n<0?-l.y1:l.y0)-o[1],g=(n<0?-l.y0:l.y1)-o[1],v=Math.max(0,d,-u),x=Math.max(0,f,-m);if(s){let b=Math.max(0,h,-g);if(v*v+b*b+x*x>262.01**2)continue}else if(l.push){let b=l.push*Math.max(0,1.451-Math.sqrt(v*v+x*x));d-=b,u+=b,f-=b,m+=b}for(let b=0;b<6;b++){let y=a[b];if(y[0]*(y[0]>0?u:d)+y[1]*(y[1]>0?g:h)+y[2]*(y[2]>0?m:f)+y[3]<0)continue e}}c&&l.first-c.first-c.count<=384?c.count=l.first+l.count-c.first:p.push(c={first:l.first,count:l.count})}return p}var He=`
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`,Fr=He+`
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
}`,_r=He+`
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
}`,Mr=He+`
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;function kt(r){let o=r?.vertices,e=r?.indices;if(!(o instanceof Float32Array)||!o.length||o.length%4||!(e instanceof Uint32Array)||!e.length||e.length%3||!e.every(n=>n<o.length/4)||!o.every(Number.isFinite))throw RangeError("Invalid indexed mesh");let t=0;for(let n=0;n<o.length;n+=4)t=Math.max(t,Math.hypot(o[n],o[n+1],o[n+2]));return t}async function Ct(r,o,{coarse:e=o.mesh,background:t}={}){let{mesh:n,count:s,data:i}=o,a=Math.max(kt(n),kt(e));if(!Number.isInteger(s)||s<1||s>1048576||!(i instanceof Float32Array)||i.length<s*12||!i.subarray(0,s*12).every(Number.isFinite))throw RangeError("Invalid instance batch");for(let d=0;d<s*12;d+=12)if(i[d+3]<=0||Math.abs(Math.hypot(...i.subarray(d+4,d+8))-1)>1e-4)throw RangeError("Expected positive scale and unit quaternion");let p=await globalThis.navigator?.gpu?.requestAdapter();if(!p)throw Error("WebGPU unavailable");let c=await p.requestDevice(),l=c.queue;try{let m=function(_,I,R){let z=c.createBuffer({size:_,usage:I|(R?f.COPY_DST:0)});return R&&l.writeBuffer(z,0,R),z},M=function(_,I){return c.createBindGroup({layout:_.getBindGroupLayout(0),entries:I.map((R,z)=>({binding:z,resource:{buffer:R}}))})},P=function({lodPixels:_=6,...I}){if(O)throw Error("Renderer unavailable");let{width:R,height:z}=r;if(!Number.isFinite(_)||_<0||Math.max(R,z)>c.limits.maxTextureDimension2D)throw RangeError("Invalid viewport or detail cutoff");let T=Ge(I,R,z,s);if(T.set([a*1.001,_,R],21),!T.every(Number.isFinite)||T[7]<=0||T[11]<=0||T[17]<=T[16])throw RangeError("Invalid projection");l.writeBuffer(h,0,T),(C?.width!==R||C?.height!==z)&&(C?.destroy(),C=c.createTexture({size:[R,z],format:"depth24plus",usage:GPUTextureUsage.RENDER_ATTACHMENT}));let B=c.createCommandEncoder();B.clearBuffer(x,4,4),B.clearBuffer(x,24,4);let L=B.beginComputePass();L.setPipeline(y),L.setBindGroup(0,U),L.dispatchWorkgroups(Math.ceil(T[19]/128)),L.end();let q=B.beginRenderPass({colorAttachments:[{view:d.getCurrentTexture().createView(),clearValue:[.015,.025,.06,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:C.createView(),depthLoadOp:"clear",depthClearValue:1,depthStoreOp:"discard"}});q.setPipeline(A);for(let[k,V]of j.entries())q.setBindGroup(0,V.group),q.setVertexBuffer(0,V.vertices),q.setIndexBuffer(V.indices,"uint32"),q.drawIndexedIndirect(x,k*20);F&&(q.setPipeline(F),q.setBindGroup(0,S),q.draw(3)),q.end(),l.submit([B.finish()])},d=r.getContext("webgpu"),u=navigator.gpu.getPreferredCanvasFormat(),f=GPUBufferUsage;d.configure({device:c,format:u,alphaMode:"opaque"});let h=m(96,f.UNIFORM|f.COPY_DST),g=m(s*48,f.STORAGE,i.subarray(0,s*12)),v=[0,1].map(()=>m(s*4,f.STORAGE)),x=m(40,f.STORAGE|f.INDIRECT|f.COPY_SRC,new Uint32Array([n.indices.length,0,0,0,0,e.indices.length,0,0,0,0])),b=_=>c.createShaderModule({code:_}),y=await c.createComputePipelineAsync({layout:"auto",compute:{module:b(Fr)}}),E=(_,I=!1)=>{let R=b(_);return c.createRenderPipelineAsync({layout:"auto",vertex:{module:R,buffers:I?[]:[{arrayStride:16,attributes:[{shaderLocation:0,offset:0,format:"float32x4"}]}]},fragment:{module:R,targets:[{format:u}]},depthStencil:{format:"depth24plus",depthWriteEnabled:!I,depthCompare:I?"less-equal":"less"}})},A=await E(_r),F=t?await E(Mr+t,!0):null,U=M(y,[h,g,...v,x]),S=F&&M(F,[h]),j=[n,e].map((_,I)=>({vertices:m(_.vertices.byteLength,f.VERTEX,_.vertices),indices:m(_.indices.byteLength,f.INDEX,_.indices),group:M(A,[h,g,v[I]])})),C,O=!1;return c.lost.then(()=>O=!0),P.inspect=async()=>{if(O)throw Error("Renderer unavailable");let _=m(40,f.MAP_READ|f.COPY_DST);try{let I=c.createCommandEncoder();I.copyBufferToBuffer(x,0,_,0,40),l.submit([I.finish()]),await _.mapAsync(GPUMapMode.READ);let R=new Uint32Array(_.getMappedRange());return{fine:R[1],coarse:R[6],submitted:R[1]+R[6],triangles:(R[1]*R[0]+R[6]*R[5])/3}}finally{_.destroy()}},P.dispose=()=>{O||(O=!0,d.unconfigure(),c.destroy())},P.lost=c.lost,P}catch(d){throw c.destroy(),d}}function qt({height:r,fovY:o,pixels:e=6,segments:t=32,...n}){if(![r,o,e,t].every(a=>Number.isFinite(a)&&a>0)||o>=Math.PI||!Number.isSafeInteger(t))throw RangeError("Invalid projection or tile resolution");let s=r/(2*Math.tan(o/2)),i=_e({...n,detail:s/(t*e)});for(let a of i.pages)a.pixelError=a.error*s/t;return i}var Ie=class extends ce{constructor({gl:o,side:e,capacity:t=144,concurrency:n=3,load:s,upload:i,release:a=()=>{},onError:p}){let c=t+n;if(![e,t,n].every(m=>Number.isSafeInteger(m)&&m>0)||![s,i,a].every(m=>typeof m=="function")||c>o.getParameter(o.MAX_ARRAY_TEXTURE_LAYERS)||e>o.getParameter(o.MAX_TEXTURE_SIZE))throw RangeError("Invalid surface dimensions, callbacks or array capacity");let l=o.TEXTURE_2D_ARRAY,d=o.createTexture();if(!d)throw Error("Surface texture unavailable");let u=Array.from({length:c},(m,h)=>c-1-h);function f(m){let h=o.getParameter(o.TEXTURE_BINDING_2D_ARRAY);o.bindTexture(l,d);try{m()}finally{o.bindTexture(l,h)}}f(()=>{o.texStorage3D(l,1,o.RGBA8,e,e,c);for(let m of[o.TEXTURE_MIN_FILTER,o.TEXTURE_MAG_FILTER])o.texParameteri(l,m,o.LINEAR);for(let m of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T])o.texParameteri(l,m,o.CLAMP_TO_EDGE)}),super({capacity:t,concurrency:n,onError:p,async load(m,h){let g=await s(m,h);if(h.aborted)throw Error("Surface disposed");if(!(g.pixels instanceof Uint8Array)||g.pixels.length!==e*e*4)throw RangeError("Expected one RGBA8 page");let v=u.pop();if(v===void 0)throw Error("Surface pool exhausted");try{return f(()=>o.texSubImage3D(l,0,0,0,v,e,e,1,o.RGBA,o.UNSIGNED_BYTE,g.pixels)),{mesh:i(m,g),layer:v,uv:[m.left,m.top,1/m.span,v]}}catch(x){throw u.push(v),x}},release({mesh:m,layer:h}){u.push(h),a(m)}}),this.texture=d,this.gl=o,this.textureBytes=c*e*e*4}dispose(){this.disposed||(super.dispose(),this.gl.deleteTexture(this.texture),this.texture=null)}};var je={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};function Gt(r,o,e){if(!r||Object.getPrototypeOf(r)!==Object.prototype)throw TypeError(e+" must be an object");for(let t of Object.keys(r))if(!o.includes(t))throw TypeError(e+"."+t+" is unknown")}function Ot(r,o){if(typeof r!="string"||!r.trim()||r.length>48||/[\x00-\x1f]/.test(r))throw TypeError(o+" must contain 1\u201348 printable characters")}function We(r){if(Gt(r,["version","title","levels"],"game"),r.version!==1)throw TypeError("version must be 1");if(Ot(r.title,"title"),!Array.isArray(r.levels)||!r.levels.length||r.levels.length>32)throw RangeError("levels must contain 1\u201332 entries");for(let[o,e]of r.levels.entries()){let t="levels["+o+"]";if(Gt(e,["name","color","map"],t),Ot(e.name,t+".name"),typeof e.color!="string"||!/^#[0-9a-f]{6}$/i.test(e.color))throw TypeError(t+".color needs #RRGGBB");let n=e.map;if(!Array.isArray(n)||n.length<3||n.length>12)throw RangeError(t+".map needs 3\u201312 rows");for(let[i,a]of n.entries())if(typeof a!="string"||a.length!==n[0].length||!/^[.#@*OX~E]{3,12}$/.test(a))throw TypeError(t+".map["+i+"] needs 3\u201312 tiles, equal width, using .#@*OX~E");let s=i=>n.join("").split(i).length-1;if(s("@")!==1||s("E")!==1)throw RangeError(t+" needs exactly one @ and one E");if(s("O")!==s("X")||s("O")>5)throw RangeError(t+" needs matching O and X counts, up to 5 pairs");if(s("*")>12)throw RangeError(t+" has more than 12 stars")}return r}function Xt(r,o){let e=We(r).levels[o];if(!Number.isInteger(o)||o<0||!e)throw RangeError("Invalid level number");let t=e.map.join(""),n=e.map[0].length,s=c=>Array.from({length:t.length},(l,d)=>d).filter(l=>t[l]===c),i={player:t.indexOf("@"),cubes:s("O"),stars:s("*")};function a(c){return c.stars.length===0&&c.cubes.every(l=>t[l]==="X")}function p(c,l){if(!Object.hasOwn(je,l))throw TypeError("Use U, D, L or R");if(t[c.player]==="E")return c;let[d,u]=je[l],f=x=>x+d+u*n,m=x=>x%n+d<0||x%n+d>=n||!t[f(x)]||t[f(x)]==="#",{player:h,stars:g,cubes:v}=c;do{let x=f(h);if(m(h)||t[x]==="E"&&!a({stars:g,cubes:v}))break;if(v.includes(x)){let b=f(x);if(m(x)||t[b]==="E"||v.includes(b))break;v=v.map(y=>y===x?b:y).sort((y,E)=>y-E)}h=x,g.includes(h)&&(g=g.filter(b=>b!==h))}while(t[h]==="~");return h===c.player?c:{player:h,stars:g,cubes:v}}return{initial:i,open:a,step:p,won:c=>t[c.player]==="E"}}function Vt(r,o,e){if(!Number.isInteger(e)||e<1||e>25e4)throw RangeError("Search budget must be 1\u2013250000 states");let t=i=>i.player+"|"+i.cubes.join(",")+"|"+i.stars.join(","),n=new Set([t(o)]),s=[{s:o,moves:""}];for(let i=0;i<s.length;i++){let{s:a,moves:p}=s[i];if(r.won(a))return{status:"solved",moves:p,visited:n.size};for(let c of Object.keys(je)){let l=r.step(a,c);if(a===l)continue;let d=t(l);if(!n.has(d)){if(n.size>=e)return{status:"budget",visited:n.size};n.add(d),s.push({s:l,moves:p+c})}}}return{status:"impossible",visited:n.size}}function Ht(r,o=0,e=5e4){let t=Xt(r,o);return Vt(t,t.initial,e)}function jt(r,o=0){let e=Xt(r,o),t=[e.initial];function n(){let s=t.at(-1);return{player:s.player,cubes:[...s.cubes],stars:[...s.stars],moves:t.length-1,won:e.won(s),open:e.open(s)}}return{state:n,move(s){let i=t.at(-1),a=e.step(i,s);return i!==a&&t.push(a),n()},undo(){return t.length>1&&t.pop(),n()},reset(){return t.length=1,n()},hint(s=1e4){return Vt(e,t.at(-1),s)}}}function Ir(r,o=[]){return lt(r,o,Ce)}return $t(zr);})();
