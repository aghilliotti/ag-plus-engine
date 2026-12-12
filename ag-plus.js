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
var AGPlus=(()=>{var Be=Object.defineProperty;var Pt=Object.getOwnPropertyDescriptor;var Dt=Object.getOwnPropertyNames;var Bt=Object.prototype.hasOwnProperty;var Qe=(r,o)=>{for(var e in o)Be(r,e,{get:o[e],enumerable:!0})},Lt=(r,o,e,t)=>{if(o&&typeof o=="object"||typeof o=="function")for(let i of Dt(o))!Bt.call(r,i)&&i!==e&&Be(r,i,{get:()=>o[i],enumerable:!(t=Pt(o,i))||t.enumerable});return r};var kt=r=>Lt(Be({},"__esModule",{value:!0}),r);var mr={};Qe(mr,{AnimationClip:()=>Ae,Clock:()=>Te,Cluster:()=>ae,FrameBudget:()=>Me,Instances:()=>be,Resolution:()=>we,Simulation:()=>Ee,Skeleton:()=>Re,TileStream:()=>Fe,basis:()=>ee,biomeGLSL:()=>_t,biomeTexture:()=>Mt,blendPoses:()=>xt,clusterScene:()=>Ut,createMeshRenderer:()=>ht,createOrbitalRenderer:()=>dt,createPathTracer:()=>Et,createRenderer:()=>dr,decodeGLB:()=>Ce,depthPages:()=>Ft,indexMesh:()=>Nt,radianceGLSL:()=>Rt,random:()=>ge,raycast:()=>lt,screenRay:()=>ct,selectTiles:()=>wt,skinPositions:()=>bt,spring:()=>at,spriteBatch:()=>Tt,stats:()=>ft,streamGLB:()=>mt,surfaceBuffer:()=>At,sweepSphere:()=>st,visibleRanges:()=>zt});var ae=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(o,e,t,i=0){let s=[o,e,t];for(let a=0;a<3;a++)this.lo[a]=Math.min(this.lo[a],s[a]),this.hi[a]=Math.max(this.hi[a],s[a]);return this.v.push(o,e,t,i),this.v.length/4-1}quad(o,e,t,i){this.i.push(o,e,t,o,t,i)}finish(){let o=this.lo.map((e,t)=>(this.hi[t]+e)/2);return{center:o,extent:o.map((e,t)=>this.hi[t]-e),radius:Math.hypot(...o.map((e,t)=>this.hi[t]-e)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function ee(r,o){let e=Math.sin(r),t=Math.cos(r),i=Math.sin(o),s=Math.cos(o);return[t,0,-e,-e*i,s,-t*i,e*s,i,t*s]}function ge(r){return()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296)}function xe(r,o,e){let t=r.slice(6),i=[[...t,-.08],[-t[0],-t[1],-t[2],450]];for(let s of[-1,1])i.push([...t.map((a,n)=>a*o+s*r[n]),0],[...t.map((a,n)=>a*e+s*r[n+3]),0]);return i}function se(r,o,e,t){let i=r.center,s=r.extent,a=i[0]-o[0],n=t*i[1]-o[1],h=i[2]-o[2];for(let c of e)if(c[0]*a+c[1]*n+c[2]*h+c[3]+Math.abs(c[0])*s[0]+Math.abs(c[1])*s[1]+Math.abs(c[2])*s[2]<-1e-4)return!1;return!0}function $e(r,o){if(r.length!==o)return!1;for(let e=0;e<o;e++)if(!Number.isFinite(r[e])||!Number.isFinite(Math.fround(r[e])))return!1;return!0}var be=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(o=64){if(!Number.isSafeInteger(o)||o<1)throw RangeError("Invalid page size");let{center:e,extent:t}=this.mesh,i=this.data,s=(n,h,c,l,m,u,f)=>{let p=i[m+l]+i[m+3]*(n*e[0]+h*e[1]+c*e[2]),d=i[m+3]*(Math.abs(n)*t[0]+Math.abs(h)*t[1]+Math.abs(c)*t[2])+.001;u[l]=Math.min(u[l],p-d),f[l]=Math.max(f[l],p+d)},a=[];for(let n=0;n<this.count;n+=o){let h=Math.min(this.count,n+o),c=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0];for(let m=12*n;m<12*h;m+=12){let u=i[m+4],f=i[m+5],p=i[m+6],d=i[m+7];s(1-2*(f*f+p*p),2*(u*f-d*p),2*(u*p+d*f),0,m,c,l),s(2*(u*f+d*p),1-2*(u*u+p*p),2*(f*p-d*u),1,m,c,l),s(2*(u*p-d*f),2*(f*p+d*u),1-2*(u*u+f*f),2,m,c,l)}a.push({start:n,count:h-n,center:c.map((m,u)=>(m+l[u])*.5),extent:c.map((m,u)=>(l[u]-m)*.5)})}return this.pages=a,this}constructor(o,e){if(!Number.isSafeInteger(e)||e<1)throw RangeError("Expected positive instance capacity");this.mesh=o,this.data=new Float32Array(e*12)}clear(){return this.pages=null,this.count=0,this}add(o,e=1,t=[0,0,0,1],i=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let a=Math.hypot(...t);if(!$e(o,3)||!$e(i,4)||t.length!==4||!(a>0)||!Number.isFinite(a)||!Number.isFinite(e)||!(Math.fround(e)>0)||!Number.isFinite(Math.fround(e)))throw RangeError("Invalid transform");this.pages=null,this.data.set(o,s),this.data[s+3]=e;for(let n=0;n<4;n++)this.data[s+4+n]=t[n]/a;return this.data.set(i,s+8),this.count++,this}};function et(r,o){let e=r.createVertexArray();r.bindVertexArray(e);function t(c,l,m){let u=r.createBuffer();return r.bindBuffer(c,u),r.bufferData(c,l,m),u}let i=t(r.ARRAY_BUFFER,o.mesh.vertices,r.STATIC_DRAW),s=t(r.ELEMENT_ARRAY_BUFFER,o.mesh.indices,r.STATIC_DRAW);r.enableVertexAttribArray(0),r.vertexAttribPointer(0,4,r.FLOAT,!1,16,0);let a=t(r.ARRAY_BUFFER,o.data.byteLength,r.DYNAMIC_DRAW);for(let c=1;c<=3;c++)r.enableVertexAttribArray(c),r.vertexAttribDivisor(c,1);r.bindVertexArray(null);let n=null,h=-1;return{upload(c=!0){return c&&o.pages&&o.pages===n?0:(r.bindBuffer(r.ARRAY_BUFFER,a),r.bufferSubData(r.ARRAY_BUFFER,0,o.data,0,o.count*12),n=o.pages,o.count*48)},draw(c,l,m,u){r.bindVertexArray(e),r.bindBuffer(r.ARRAY_BUFFER,a);function f(g,v){if(h!==g){for(let b=1;b<=3;b++)r.vertexAttribPointer(b,4,r.FLOAT,!1,48,g*48+(b-1)*16);h=g}r.drawElementsInstanced(r.TRIANGLES,o.mesh.indices.length,r.UNSIGNED_INT,0,v),u.calls++,u.submitted+=v,u.triangles+=v*o.mesh.indices.length/3}if(!o.pages||!l){f(0,o.count);return}let p=0,d=0;for(let g of o.pages)se(g,c,l,m)?(d||(p=g.start),d+=g.count):d&&(f(p,d),d=0);d&&f(p,d)},dispose(){r.deleteVertexArray(e);for(let c of[i,s,a])r.deleteBuffer(c)}}}var tt=`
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
}`,rt=`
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
}`;function ot(r,o,e){let t=r.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!t)throw Error("WebGL2 unavailable");let i=[],s=!1;function a(M,Z){let C=t.createProgram();for(let[O,$]of[[t.VERTEX_SHADER,M],[t.FRAGMENT_SHADER,Z]]){let j=t.createShader(O);if(t.shaderSource(j,e.header+$),t.compileShader(j),!t.getShaderParameter(j,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(j));t.attachShader(C,j),t.deleteShader(j)}if(t.linkProgram(C),!t.getProgramParameter(C,t.LINK_STATUS))throw Error(t.getProgramInfoLog(C));let te={};for(let O of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])te[O]=t.getUniformLocation(C,O);return{p:C,...te}}let n=e.particleVertex&&a(e.particleVertex,e.particleFragment),h=new Float32Array(16),c=new Float32Array(12),l=new Float32Array(24),m=new Float32Array(24),u=new Float32Array(24),f=a(e.screen,e.sky),p=a(e.mesh,e.rock),d=a(e.waterVertex,e.sea),g=a(e.screen,e.composite),v=ge(34),b=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,b),t.texImage2D(t.TEXTURE_2D,0,t.RG8,256,256,0,t.RG,t.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>v()*256)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.activeTexture(t.TEXTURE0);function x(M=!0,Z=!1){let C=t.createTexture(),te=t.createFramebuffer(),O=Z?t.createTexture():M?t.createRenderbuffer():null;t.bindTexture(t.TEXTURE_2D,C),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR);for(let $ of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,$,t.CLAMP_TO_EDGE);return{t:C,fb:te,depth:O,dispose(){t.deleteTexture(C),t.deleteFramebuffer(te),Z?t.deleteTexture(O):M&&t.deleteRenderbuffer(O)},size($,j){if(t.bindTexture(t.TEXTURE_2D,C),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,$,j,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,te),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,C,0),Z){t.bindTexture(t.TEXTURE_2D,O),t.texImage2D(t.TEXTURE_2D,0,t.DEPTH_COMPONENT24,$,j,0,t.DEPTH_COMPONENT,t.UNSIGNED_INT,null);for(let Ne of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,Ne,t.NEAREST);t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,O,0)}else M&&(t.bindRenderbuffer(t.RENDERBUFFER,O),t.renderbufferStorage(t.RENDERBUFFER,t.DEPTH_COMPONENT24,$,j),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,O));if(t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let y=x(),w=x(!0,!!n),T,A,F=t.createVertexArray();t.bindVertexArray(F);let _=0,N=0,H=o.map(M=>{let Z={center:M.center,extent:M.extent,radius:M.radius,count:M.indices.length,start:_*4};return _+=M.indices.length,N+=M.vertices.length,Z}),q=new Float32Array(N),K=new Uint32Array(_),U=0,V=0;for(let M of o){q.set(M.vertices,U);for(let Z of M.indices)K[V++]=Z+U/4;U+=M.vertices.length}function B(M,Z){let C=t.createBuffer();i.push(C),t.bindBuffer(M,C),t.bufferData(M,Z,t.STATIC_DRAW)}B(t.ARRAY_BUFFER,q),B(t.ELEMENT_ARRAY_BUFFER,K),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,4,t.FLOAT,!1,16,0);let z=t.getExtension("WEBGL_multi_draw"),P=new Int32Array(H.length),R=new Int32Array(H.length),D=null,L=null,W=0,S=0,Y=!1,re=new Map,_e;function he({eye:M,yaw:Z,pitch:C,fov:te,time:O,night:$,cull:j=!0,cache:Ne=!0,effects:Ve=!1,impacts:Oe=[],instances:Ie=[],instancePaging:Xe=!0,lights:oe=[]}){if(s)throw Error("Renderer disposed");let X=r.width,k=r.height,de=ee(Z,C),ie=Math.tan(te*.5),He=ie*X/k;(T!==X||A!==k)&&(y.size(X>>1,k>>1),w.size(X,k),T=X,A=k);let We=0,ce=0,Ye=0;if(oe.length>4)throw RangeError("At most four point lights");for(let E=0;E<oe.length;E++){let{position:I,radius:G,color:De}=oe[E];if(!(G>0)||!Number.isFinite(G)||I.length!==3||De.length!==3||!I.every(Number.isFinite)||!De.every(Number.isFinite))throw RangeError("Invalid point light");h.set(I,4*E),h[4*E+3]=1/(G*G),c.set(De,3*E)}let le=0,me=Ve&&n?Math.min(6,Oe.length):0;for(let E=0;E<me;E++){let I=Oe[E];l.set(I.point,4*E),l[4*E+3]=O-I.start,u.set(I.normal,4*E),u[4*E+3]=I.kind,I.kind===0&&(m.set(I.point,4*le),m[4*le+3]=O-I.start,le++)}function pe(E,I){t.useProgram(E.p),E.lampCount&&(t.uniform1i(E.lampCount,oe.length),oe.length&&(t.uniform4fv(E.lamps,h),t.uniform3fv(E.radiance,c))),E===d?(t.uniform1i(E.impactCount,le),le&&t.uniform4fv(E.sources,m)):E===n&&me&&(t.uniform4fv(E.sources,l),t.uniform4fv(E.normals,u)),t.uniform1i(E.noiseMap,1),t.uniform1i(E.tex,0),t.uniform3fv(E.eye,M),t.uniformMatrix3fv(E.basis,!1,de),t.uniform2f(E.lens,He,ie),t.uniform1f(E.flip,I),t.uniform1f(E.time,O),t.uniform1f(E.phase,$)}function Ue(E,I){pe(E,I),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),ce++}let je=[...M,Z,C,te,$,X,k,j].join(",");for(let[E,I]of re)Ie.includes(E)||(I.dispose(),re.delete(E));let ne={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},ve=0;for(let E of Ie)E.count&&(_e??=a(tt,e.instanceFragment??rt),re.has(E)||re.set(E,et(t,E)),ne.uploadedBytes+=re.get(E).upload(Xe),ne.possible+=2*E.count,ve+=E.mesh.indices.length/3*E.count);let fe=!ve&&!oe.length&&Ne&&D===je;D=ve||oe.length?null:je;let ze=xe(de,He,ie),Ke=Math.max(1,Math.min(k>>1,Math.ceil((.5-.5*Math.tan(C)/ie+.133)*(k>>1))+2)),Se=ze.slice(),St=ie*(2*Ke/(k>>1)-1);if(Se[3]=[...de.slice(6).map((E,I)=>E*St-de[I+3]),1e-4],!fe)for(let E of[-1,1]){t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,E<0?y.fb:w.fb),t.viewport(0,0,E<0?X>>1:X,E<0?k>>1:k),j&&E<0&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X>>1,Ke)),t.clear(t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.bindVertexArray(F),pe(p,E),t.enable(t.CULL_FACE),t.frontFace(E>0?t.CCW:t.CW);let I=0;for(let G of H)j&&!se(G,M,E<0?Se:ze,E)||(Ye++,We+=G.count/3,I&&P[I-1]+R[I-1]*4===G.start?R[I-1]+=G.count:(P[I]=G.start,R[I++]=G.count));if(I&&z)z.multiDrawElementsWEBGL(t.TRIANGLES,R,0,t.UNSIGNED_INT,P,0,I),ce++;else for(let G=0;G<I;G++)t.drawElements(t.TRIANGLES,R[G],t.UNSIGNED_INT,P[G]),ce++;if(t.disable(t.CULL_FACE),ve){pe(_e,E);for(let G of Ie)G.count&&re.get(G).draw(M,j&&Xe?E<0?Se:ze:null,E,ne)}t.depthFunc(t.LEQUAL),Ue(f,E),t.depthFunc(t.LESS),t.disable(t.SCISSOR_TEST)}fe&&(t.bindFramebuffer(t.FRAMEBUFFER,w.fb),t.enable(t.DEPTH_TEST)),t.depthMask(!1),t.bindTexture(t.TEXTURE_2D,y.t),Ue(d,1),t.depthMask(!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disable(t.DEPTH_TEST),t.bindTexture(t.TEXTURE_2D,w.t),t.useProgram(g.p),t.uniform2f(g.px,1/X,1/k);let Ze=Math.max(0,Math.min(k,Math.ceil(k*(.5-.5*Math.tan(C)/ie))+19));fe||(Y=!1);let Je=fe&&Ze<k*.78;Je&&(L||(L=x(!1)),(W!==X||S!==k)&&(L.size(X,k),W=X,S=k),t.bindFramebuffer(t.FRAMEBUFFER,L.fb),t.bindTexture(t.TEXTURE_2D,w.t),Y&&(t.enable(t.SCISSOR_TEST),t.scissor(0,0,X,Ze))),Ue(g,1),Je&&(t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.blitFramebuffer(0,0,X,k,0,0,X,k,t.COLOR_BUFFER_BIT,t.NEAREST),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),Y=!0);let Pe=0;return Ve&&n&&(pe(n,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,w.depth),t.uniform1i(n.surfaceDepth,2),t.uniform1f(n.viewportHeight,k),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),Pe=3072+me*1024,t.drawArrays(t.POINTS,0,Pe),ce++,t.disable(t.BLEND),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE0)),{points:Pe,active:me,cached:fe,dynamicTriangles:ne.triangles,instanceStats:ne,triangles:We,batches:ce+ne.calls,visible:Ye,available:H.length*2,fullTriangles:_*2/3,multidraw:!!z}}return he.releaseInstances=()=>{for(let M of re.values())M.dispose();re.clear()},he.dispose=()=>{if(!s){s=!0,he.releaseInstances(),t.useProgram(null),t.bindVertexArray(null),t.deleteVertexArray(F);for(let M of i)t.deleteBuffer(M);for(let M of[w,y,L])M?.dispose();for(let M of[n,_e,p,d,f,g])M&&t.deleteProgram(M.p);t.deleteTexture(b)}},he}var Le={};Qe(Le,{composite:()=>Yt,header:()=>qt,mesh:()=>Ot,particleFragment:()=>nt,particleVertex:()=>it,ray:()=>ye,rock:()=>Xt,screen:()=>Gt,sea:()=>Wt,sky:()=>Vt,waterVertex:()=>Ht});var it=`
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
}`,nt=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var qt=`#version 300 es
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
`,Gt=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,ye=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,Vt=ye+`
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
}`,Ot=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,Xt=`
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
}`,Ht=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,Wt=ye+`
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
}`,Yt=ye+`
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
}`;var Ee=class{tick=0;pending=0;dropped=0;constructor(o,{hz:e=60,capacity:t=3600,playback:i=null}={}){if(typeof o!="function"||!Number.isSafeInteger(e)||e<1||e>1e3||!Number.isSafeInteger(t)||t<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==t||i.includes(-128)))throw TypeError("Invalid replay");this.step=o,this.hz=e,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(t)}get done(){return this.tick===this.tape.length}advance(o,e=0){if(!Number.isFinite(o)||o<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let t=Math.min(o,.25);this.dropped+=o-t,this.pending+=t*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof e=="function"?e(this.tick):e;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function at(r,o,e,t,i){let s=r-e,a=o+t*s,n=Math.exp(-t*i);return[e+(s+i*a)*n,(o-t*i*a)*n]}function st(r,o,e,t){if(!Number.isFinite(t)||t<0)throw RangeError("Invalid radius");let i=o[0]-r[0],s=o[1]-r[1],a=o[2]-r[2],n=r[0]-e[0],h=r[1]-e[1],c=r[2]-e[2],l=i*i+s*s+a*a,m=i*n+s*h+a*c,u=n*n+h*h+c*c-t*t;if(u<=0)return 0;let f=s*c-a*h,p=a*n-i*c,d=i*h-s*n,g=l*t*t-(f*f+p*p+d*d);if(m>=0||g<0)return null;let v=u/(-m+Math.sqrt(g));return v<=1?v:null}function ct({yaw:r,pitch:o,fov:e},t,i,s){let a=ee(r,o),n=Math.tan(e*.5),h=(2*i-1)*n*t,c=(1-2*s)*n,l=Math.hypot(h,c,1);return[0,1,2].map(m=>(a[m]*h+a[m+3]*c+a[m+6])/l)}function jt({center:r,extent:o},e,t,i){let s=0,a=i;for(let n=0;n<3;n++){let h=r[n]-e[n];if(Math.abs(t[n])<1e-10){if(Math.abs(h)>o[n]+1e-5)return!1;continue}let c=(h-o[n]-1e-5)/t[n],l=(h+o[n]+1e-5)/t[n];if(s=Math.max(s,Math.min(c,l)),a=Math.min(a,Math.max(c,l)),a<s)return!1}return!0}function lt(r,o,e,t=450){let i=null,s=Math.hypot(e[0],e[1],e[2]);if(!(s>0)||!Number.isFinite(s))return null;let a=e[0]/s,n=e[1]/s,h=e[2]/s,c=[a,n,h];for(let l of r){if(!jt(l,o,c,t))continue;let{vertices:m,indices:u}=l;for(let f=0;f<u.length;f+=3){let p=4*u[f],d=4*u[f+1],g=4*u[f+2],v=m[d]-m[p],b=m[d+1]-m[p+1],x=m[d+2]-m[p+2],y=m[g]-m[p],w=m[g+1]-m[p+1],T=m[g+2]-m[p+2],A=n*T-h*w,F=h*y-a*T,_=a*w-n*y,N=v*A+b*F+x*_,H=Math.abs(v*A)+Math.abs(b*F)+Math.abs(x*_);if(Math.abs(N)<=8*Number.EPSILON*H)continue;let q=o[0]-m[p],K=o[1]-m[p+1],U=o[2]-m[p+2],V=(A*q+F*K+_*U)/N;if(V<0||V>1)continue;let B=K*x-U*b,z=U*v-q*x,P=q*b-K*v,R=(a*B+n*z+h*P)/N;if(R<0||V+R>1)continue;let D=(y*B+w*z+T*P)/N;if(D<.08||D>=t)continue;let L=[b*T-x*w,x*y-v*T,v*w-b*y],W=Math.hypot(...L)*Math.sign(N);t=D,i={distance:D,normal:L.map(S=>S/W),material:m[p+3],point:c.map((S,Y)=>o[Y]+D*S)}}}return i}function ft(r){if(!r.length)return null;let o=[...r].sort((t,i)=>t-i),e=r.reduce((t,i)=>t+i,0)/r.length;return{frames:r.length,fps:1e3/e,meanMs:e,p95Ms:o[Math.ceil(o.length*.95)-1]}}var we=class{scale=1;fast=0;adjust(o){return this.fast=o<17.6?this.fast+1:0,o>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Te=class{remainder=0;advance(o,e){let t=.016666666666666666;for(this.remainder+=Math.min(.1,o);this.remainder>=t;)e(t),this.remainder-=t}};var Kt=`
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
}`;function ke(r){return r?.length===3&&[0,1,2].every(o=>Number.isFinite(r[o])&&Number.isFinite(Math.fround(r[o])))}function ut(r,...o){return{arrayStride:16*o.length,stepMode:r,attributes:o.map((e,t)=>({shaderLocation:e,format:"float32x4",offset:t*16}))}}async function ht(r){let o=globalThis.navigator?.gpu,e=await o?.requestAdapter();if(!e)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let t=r.getContext("webgpu");if(!t)throw Error("WebGPU requires an unused canvas.");let i=await e.requestDevice(),s=o.getPreferredCanvasFormat(),a="depth24plus",n;try{let b=i.createShaderModule({label:"AG+ mesh shader",code:Kt});n=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:b,entryPoint:"vertex",buffers:[ut("vertex",0),ut("instance",1,2,3)]},fragment:{module:b,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:a,depthWriteEnabled:!0,depthCompare:"less"}}),t.configure({device:i,format:s,alphaMode:"opaque"})}catch(b){throw i.destroy(),b}let h=new Float32Array(48),c=i.createBuffer({size:h.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),l=i.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:c}}]}),m=new Map,u,f=!1,p=!1;i.lost.then(()=>{p=!0});function d(b,x,y){let w=i.createBuffer({size:b,usage:x|GPUBufferUsage.COPY_DST});return y&&i.queue.writeBuffer(w,0,y),w}function g(b){let{vertices:x,indices:y}=b.mesh,w=d(x.byteLength,GPUBufferUsage.VERTEX,x),T=d(y.byteLength,GPUBufferUsage.INDEX,y),A=d(b.data.byteLength,GPUBufferUsage.VERTEX);return{points:w,ids:T,records:A,pages:null,destroy(){w.destroy(),T.destroy(),A.destroy()}}}function v({eye:b,yaw:x=0,pitch:y=0,fov:w=1,instances:T=[],lights:A=[],cull:F=!0}){if(f||p)throw Error(f?"Renderer disposed":"WebGPU device lost");let{width:_,height:N}=r;if(!_||!N||Math.max(_,N)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!ke(b)||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(w)||!(w>0&&w<Math.PI))throw RangeError("Invalid camera");if(A.length>4)throw RangeError("At most four point lights");let H=ee(x,y),q=Math.tan(w*.5),K=q*_/N;if(!Number.isFinite(Math.fround(1/K))||!Number.isFinite(Math.fround(1/q)))throw RangeError("Invalid field of view");let U=xe(H,K,q);h.set(b),h[3]=A.length;for(let R=0;R<3;R++)h.set(H.slice(R*3,R*3+3),4+R*4);h[7]=1/K,h[11]=1/q;for(let R=0;R<A.length;R++){let{position:D,radius:L,color:W}=A[R]??{};if(!ke(D)||!ke(W)||!Number.isFinite(L)||L<=0||!Number.isFinite(Math.fround(1/(L*L))))throw RangeError("Invalid point light");let S=16+R*8;h.set(D,S),h[S+3]=1/(L*L),h.set(W,S+4)}i.queue.writeBuffer(c,0,h),(u?.width!==_||u?.height!==N)&&(u?.destroy(),u=i.createTexture({size:[_,N],format:a,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let V=new Set(T);for(let[R,D]of m)V.has(R)||(D.destroy(),m.delete(R));let B=i.createCommandEncoder(),z=B.beginRenderPass({colorAttachments:[{view:t.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:u.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});z.setPipeline(n),z.setBindGroup(0,l);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let R of T){let L=function(W,S){z.drawIndexed(R.mesh.indices.length,S,0,0,W),P.calls++,P.submitted+=S,P.triangles+=S*R.mesh.indices.length/3};if(!R.count||!R.mesh.indices.length)continue;P.possible+=R.count,m.has(R)||m.set(R,g(R));let D=m.get(R);if((!R.pages||R.pages!==D.pages)&&(i.queue.writeBuffer(D.records,0,R.data,0,R.count*12),D.pages=R.pages,P.uploadedBytes+=R.count*48),z.setVertexBuffer(0,D.points),z.setVertexBuffer(1,D.records),z.setIndexBuffer(D.ids,"uint32"),F&&R.pages){let W=0,S=0;for(let Y of R.pages)se(Y,b,U,1)?(S||(W=Y.start),S+=Y.count):S&&(L(W,S),S=0);S&&L(W,S)}else L(0,R.count)}return z.end(),i.queue.submit([B.finish()]),P}return v.lost=i.lost,v.dispose=()=>{if(!f){f=!0;for(let b of m.values())b.destroy();m.clear(),c.destroy(),u?.destroy(),t.unconfigure(),i.destroy()}},v}function Zt({eye:r,yaw:o=0,pitch:e=0,fov:t=1,time:i=0,exposure:s=1,near:a=.08,far:n=450,cull:h=!0,count:c},l,m,u){let f=c??u;if(!Number.isInteger(f)||f<1||f>u||!(l>0&&m>0&&a>0&&n>a&&s>0&&t>0&&t<Math.PI)||r?.length!==3)throw RangeError("Invalid orbital camera or draw count");let p=ee(o,e),d=Math.tan(t/2),g=Float32Array.of(...r,i,...p.slice(0,3),d*l/m,...p.slice(3,6),d,...p.slice(6),m,a,n,s,f,h?1:0,0,0,0);if(!g.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return g}var Jt=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,Qt=Jt+`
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
}`,$t=`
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
}`,er=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function tr(r,o,e,t){let i=await e.requestDevice(),s=!1,a=null,n,h=!1,c=null;i.lost.then(l=>{s||t?.(l.message)});try{let f=function(U,V){return i.createBuffer({size:U,usage:V})},x=function(U){return i.createShaderModule({code:U})},F=function(U,V){return i.createBindGroup({layout:U.getBindGroupLayout(0),entries:V.map((B,z)=>({binding:z,resource:B}))})},l=navigator.gpu.getPreferredCanvasFormat(),m=o.length/16,u=GPUBufferUsage;i.pushErrorScope("validation");let p=f(o.byteLength,u.STORAGE|u.COPY_DST),d=f(m*32,u.STORAGE),g=f(16,u.INDIRECT|u.STORAGE|u.COPY_DST|u.COPY_SRC),v=f(96,u.UNIFORM|u.COPY_DST),b=f(16,u.COPY_DST|u.MAP_READ);i.queue.writeBuffer(p,0,o),i.queue.writeBuffer(g,0,Uint32Array.of(4,0,0,0));let y={srcFactor:"one",dstFactor:"one",operation:"add"},[w,T,A]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:x(Qt),entryPoint:"simulate"}}),...[[$t,"sprite","shade",{format:"rgba16float",blend:{color:y,alpha:y}}],[er,"screen","film",{format:l}]].map(([U,V,B,z])=>{let P=x(U);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:V},fragment:{module:P,entryPoint:B,targets:[z]},primitive:{topology:"triangle-strip"}})})]),_=F(w,[v,p,d,g].map(U=>({buffer:U}))),N=F(T,[{buffer:d}]),H=await i.popErrorScope();if(H)throw Error(H.message);let q=r.getContext("webgpu");if(!q)throw Error("Cannot initialize WebGPU canvas");return q.configure({device:i,format:l,alphaMode:"opaque"}),{backend:"WebGPU",draw:(U,V)=>{(!a||a.width!==r.width||a.height!==r.height)&&(a?.destroy(),a=i.createTexture({size:[r.width,r.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),n=F(A,[a.createView()])),i.queue.writeBuffer(v,0,U);let B=i.createCommandEncoder();B.clearBuffer(g,4,4);let z=B.beginComputePass();z.setPipeline(w),z.setBindGroup(0,_),z.dispatchWorkgroups(Math.ceil(U[19]/128)),z.end();function P(D,L,W,S){let Y=B.beginRenderPass({colorAttachments:[{view:D,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});Y.setPipeline(L),Y.setBindGroup(0,W),S?Y.drawIndirect(g,0):Y.draw(3),Y.end()}P(a.createView(),T,N,!0),P(q.getCurrentTexture().createView(),A,n,!1);let R=V&&!h;if(R&&B.copyBufferToBuffer(g,0,b,0,16),i.queue.submit([B.finish()]),R)return h=!0,b.mapAsync(GPUMapMode.READ).then(()=>(c=new Uint32Array(b.getMappedRange())[1],b.unmap(),c)).finally(()=>{h=!1})},visible:()=>c,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){s=!0,q.unconfigure(),a?.destroy(),i.destroy()}}}catch(l){throw s=!0,i.destroy(),l}}function rr(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 unavailable");let t=!!e.getExtension("EXT_color_buffer_float"),i=[];function s(d,g){let v=e.createProgram();for(let[b,x]of[[e.VERTEX_SHADER,d],[e.FRAGMENT_SHADER,g]]){let y=e.createShader(b);if(e.shaderSource(y,`#version 300 es
precision highp float;
`+x),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(v,y),e.deleteShader(y)}if(e.linkProgram(v),!e.getProgramParameter(v,e.LINK_STATUS))throw Error(e.getProgramInfoLog(v));return i.push(v),v}let a=s(`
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
 }`),n=s(`
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,`
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`),h=e.createVertexArray(),c=e.createBuffer(),l=e.createFramebuffer(),m=e.createTexture(),u=e.getUniformLocation(a,"f[0]");e.bindVertexArray(h),e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,o,e.STATIC_DRAW);for(let d=0;d<4;d++)e.enableVertexAttribArray(d),e.vertexAttribPointer(d,4,e.FLOAT,!1,64,16*d),e.vertexAttribDivisor(d,0);e.bindVertexArray(null);let f,p;return{backend:"WebGL2",visible:()=>null,idle:async()=>e.finish(),draw(d){if(e.bindFramebuffer(e.FRAMEBUFFER,l),(f!==r.width||p!==r.height)&&(f=r.width,p=r.height,e.bindTexture(e.TEXTURE_2D,m),e.texImage2D(e.TEXTURE_2D,0,t?e.RGBA16F:e.RGBA8,f,p,0,e.RGBA,t?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,m,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");e.bindTexture(e.TEXTURE_2D,null),e.viewport(0,0,f,p),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(a),e.bindVertexArray(h),e.uniform4fv(u,d),e.drawArrays(e.POINTS,0,d[19]),e.disable(e.BLEND),e.bindVertexArray(null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,m),e.useProgram(n),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let d of i)e.deleteProgram(d);e.deleteBuffer(c),e.deleteVertexArray(h),e.deleteFramebuffer(l),e.deleteTexture(m)}}}async function dt(r,o,{backend:e="auto",onLost:t}={}){if(!(o instanceof Float32Array)||o.length<16||o.length%16||o.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(e))throw RangeError("Unknown backend");let i,s=null,a=!1;if(e!=="webgl2")try{let n=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!n)throw Error("WebGPU adapter unavailable");i=await tr(r,o,n,t)}catch(n){if(e==="webgpu")throw n;s=n.message}return i??=rr(r,o),{backend:i.backend,fallbackReason:s,visible:i.visible,idle:i.idle,draw(n,h=!1){if(a)throw Error("Renderer disposed");let c=Zt(n,r.width,r.height,o.length/16);return i.draw(c,h)},dispose(){a||(a=!0,i.dispose())}}}var J=r=>{throw new Error("GLB: "+r)};function Q(r){return(!Number.isSafeInteger(r)||r<0)&&J("invalid integer"),r}function Ce(r,{mesh:o=0,primitive:e=0,material:t=5}={}){(!(r instanceof ArrayBuffer)||r.byteLength<28||r.byteLength>128*1024**2)&&J("invalid file size");let i=new DataView(r),s=g=>i.getUint32(g,!0);(s(0)!==1179937895||s(4)!==2||s(8)!==i.byteLength)&&J("expected glTF 2.0");let a=s(12),n=28+a;(s(16)!==1313821514||a%4||n>r.byteLength||a>8*1024**2)&&J("JSON chunk"),(s(n-4)!==5130562||n+s(n-8)!==r.byteLength)&&J("binary chunk");let h=JSON.parse(new TextDecoder().decode(new Uint8Array(r,20,a)));(h.asset?.version!=="2.0"||h.extensionsRequired?.length||h.buffers?.length!==1||h.buffers[0].uri!==void 0)&&J("expected embedded uncompressed data");let c=Q(h.buffers[0].byteLength);c>s(n-8)&&J("truncated buffer");let l=h.meshes?.[Q(o)]?.primitives?.[Q(e)];(!l||(l.mode??4)!==4)&&J("expected a triangle primitive");function m(g,v,b){let x=h.accessors?.[Q(g)];(!x||x.type!==v||x.normalized||x.sparse||!Q(x.count)||x.count>b)&&J("unsupported accessor");let y=h.bufferViews?.[Q(x.bufferView)];(!y||y.buffer!==0)&&J("invalid buffer view");let w=Q(y.byteOffset??0),T=Q(x.byteOffset??0),A=Q(y.byteLength),F=v==="VEC3"?x.componentType===5126?12:0:{5121:1,5123:2,5125:4}[x.componentType]||0,_=Q(y.byteStride??F);return(!F||_<F||_>252||w+A>c||T+_*(x.count-1)+F>A)&&J("accessor out of bounds"),{at:n+w+T,stride:_,width:F,count:x.count}}let u=m(l.attributes?.POSITION,"VEC3",1e6),f=l.indices===void 0?null:m(l.indices,"SCALAR",3e6),p=f?.count??u.count;p%3&&J("incomplete triangle");let d=new ae;for(let g=0;g<u.count;g++){let v=u.at+g*u.stride,b=i.getFloat32(v,!0),x=i.getFloat32(v+4,!0),y=i.getFloat32(v+8,!0);Number.isFinite(b+x+y)||J("non-finite position"),d.point(b,x,y,t)}for(let g=0;g<p;g++){let v=f?f.at+g*f.stride:0,b=f?f.width===1?i.getUint8(v):f.width===2?i.getUint16(v,!0):s(v):g;b>=u.count&&J("invalid index"),d.i.push(b)}return d.finish()}async function*mt(r,{signal:o,onProgress:e,limit:t=64*1024**2,fetcher:i=fetch,...s}={}){if(!Array.isArray(r)||!r.length||!Q(t)||t>128*1024**2)throw RangeError("Invalid streaming settings");let a=0;for(let[n,h]of r.entries()){o?.throwIfAborted();let c=await i(h,{signal:o});if(!c.ok||!c.body)throw Error("Asset request failed ("+c.status+")");let l=c.body.getReader(),m=[],u=0,f=!1;try{for(;;){o?.throwIfAborted();let{done:g,value:v}=await l.read();if(g){f=!0;break}if(a+=v.byteLength,u+=v.byteLength,a>t)throw RangeError("Asset budget exceeded");m.push(v),e?.({level:n,loaded:a,size:u})}}finally{f||await l.cancel().catch(()=>{}),l.releaseLock()}o?.throwIfAborted();let p=new Uint8Array(u),d=0;for(let g of m)p.set(g,d),d+=g.length;yield{level:n,loaded:a,mesh:Ce(p.buffer,s)}}}var qe=(r,o)=>r&&r.length===o&&Array.from(r).every(Number.isFinite);function ue(r){for(let o=0;o<r.length;o++)if(!Number.isFinite(r[o]))throw RangeError("Pose exceeds numeric range");return r}function vt(r){if(!qe(r,4))throw TypeError("Expected XYZW rotation");let o=Math.hypot(...r);if(!(o>0&&Number.isFinite(o)))throw RangeError("Invalid rotation");return Array.from(r,e=>e/o)}function gt(r,o,e,t,i,s,a){let n=0;for(let f=0;f<4;f++)n+=e[t+f]*i[s+f];let h=n<0?-1:1;n=Math.abs(n);let c=1-a,l=a;if(n<.9995){let f=Math.acos(n),p=Math.sin(f);c=Math.sin((1-a)*f)/p,l=Math.sin(a*f)/p}let m=0;for(let f=0;f<4;f++){let p=c*e[t+f]+h*l*i[s+f];r[o+f]=p,m+=p*p}if(!(m>0))throw RangeError("Invalid quaternion");let u=1/Math.sqrt(m);for(let f=0;f<4;f++)r[o+f]*=u}function xt(r,o,e,t=new Float32Array(r.length)){if(r.length!==o.length||r.length%7||t.length!==r.length||!Number.isFinite(e)||e<0||e>1)throw RangeError("Incompatible poses or blend weight");for(let i=0;i<r.length;i+=7){for(let s=i;s<i+3;s++)t[s]=r[s]*(1-e)+o[s]*e;gt(t,i+3,r,i+3,o,i+3,e)}return ue(t)}function or(r,o,e){let t=o[e+3],i=o[e+4],s=o[e+5],a=o[e+6],n=2/(t*t+i*i+s*s+a*a);if(!Number.isFinite(n)||n<=0)throw RangeError("Invalid joint rotation");r[0]=1-(i*i+s*s)*n,r[1]=(t*i+a*s)*n,r[2]=(t*s-a*i)*n,r[4]=(t*i-a*s)*n,r[5]=1-(t*t+s*s)*n,r[6]=(i*s+a*t)*n,r[8]=(t*s+a*i)*n,r[9]=(i*s-a*t)*n,r[10]=1-(t*t+i*i)*n,r[12]=o[e],r[13]=o[e+1],r[14]=o[e+2],r[15]=1}function pt(r,o,e,t,i,s){for(let a=0;a<16;a+=4){let n=i[s+a],h=i[s+a+1],c=i[s+a+2],l=i[s+a+3];for(let m=0;m<4;m++)r[o+a+m]=e[t+m]*n+e[t+m+4]*h+e[t+m+8]*c+e[t+m+12]*l}}function ir(r,o,e){for(let t=0;t<3;t++)for(let i=0;i<3;i++)r[e+4*t+i]=o[e+4*i+t];for(let t=0;t<3;t++)r[e+12+t]=-(r[e+t]*o[e+12]+r[e+t+4]*o[e+13]+r[e+t+8]*o[e+14]);r[e+15]=1}var Re=class{constructor(o){if(!Array.isArray(o)||!o.length)throw TypeError("Empty skeleton");this.count=o.length,this.parents=new Int32Array(this.count),this.bindPose=new Float32Array(this.count*7),this.world=new Float32Array(this.count*16),this.inverseBind=new Float32Array(this.world.length),this.palette=new Float32Array(this.world.length),this.local=new Float32Array(16),o.forEach(({parent:e=-1,translation:t=[0,0,0],rotation:i=[0,0,0,1]},s)=>{if(!Number.isInteger(e)||e<-1||e>=s)throw RangeError("Parents must precede children");if(!qe(t,3))throw TypeError("Invalid translation");this.parents[s]=e,this.bindPose.set(t,7*s),this.bindPose.set(vt(i),7*s+3)}),this.update(ue(this.bindPose));for(let e=0;e<this.world.length;e+=16)ir(this.inverseBind,this.world,e);this.update(this.bindPose)}update(o){if(o.length!==this.count*7)throw RangeError("Pose size");let{parents:e,world:t,local:i,palette:s,inverseBind:a}=this;for(let n=0;n<e.length;n++){or(i,o,7*n);let h=16*n;e[n]===-1?t.set(i,h):pt(t,h,t,e[n]*16,i,0),pt(s,h,t,h,a,h)}return ue(s)}},Ae=class{constructor(o,e,{loop:t=!0}={}){this.loop=t,this.bind=o.bindPose.slice(),this.duration=0;let i=new Set;this.tracks=e.map(({joint:s,times:a,translations:n,rotations:h})=>{if(!Number.isInteger(s)||s<0||s>=o.count||i.has(s))throw RangeError("Invalid or duplicate joint");if(i.add(s),!a?.length||!n&&!h)throw TypeError("Empty track");let c=a.length,l=n?new Float32Array(c*3):null,m=h?new Float32Array(c*4):null;if(l&&n.length!==c||m&&h.length!==c)throw RangeError("Key count");for(let u=0;u<c;u++){if(!Number.isFinite(a[u])||a[u]<0||u&&a[u]<=a[u-1])throw RangeError("Key times must increase");if(l){if(!qe(n[u],3))throw TypeError("Invalid translation");l.set(n[u],u*3)}m&&m.set(vt(h[u]),u*4)}return l&&ue(l),this.duration=Math.max(this.duration,a[c-1]),{offset:7*s,times:Float64Array.from(a),p:l,q:m}})}sample(o,e=new Float32Array(this.bind.length)){if(!Number.isFinite(o)||e.length!==this.bind.length)throw RangeError("Sample arguments");let t=this.duration,i=this.loop&&t?(o%t+t)%t:o;e.set(this.bind);for(let{offset:s,times:a,p:n,q:h}of this.tracks){let c=0,l=a.length-1;for(;l-c>1;){let u=c+l>>1;i<a[u]?l=u:c=u}let m=c===l?0:Math.max(0,Math.min(1,(i-a[c])/(a[l]-a[c])));if(n)for(let u=0;u<3;u++)e[s+u]=(1-m)*n[3*c+u]+m*n[3*l+u];h&&gt(e,s+3,h,4*c,h,4*l,m)}return e}};function bt(r,o,e,t,i=new Float32Array(r.length)){if(r.length%3||i.length!==r.length||o.length!==r.length/3*4||o.length!==e.length||t.length%16)throw RangeError("Invalid skin buffers");for(let s=0,a=0;s<r.length;s+=3,a+=4){let n=r[s],h=r[s+1],c=r[s+2],l=0,m=0,u=0,f=0;for(let p=a;p<a+4;p++){let d=e[p],g=o[p];if(!Number.isFinite(d)||d<0||!Number.isInteger(g)||g<0||g>=t.length/16)throw RangeError("Invalid joint or weight");let v=g*16;l+=d,m+=d*(n*t[v]+h*t[v+4]+c*t[v+8]+t[v+12]),u+=d*(n*t[v+1]+h*t[v+5]+c*t[v+9]+t[v+13]),f+=d*(n*t[v+2]+h*t[v+6]+c*t[v+10]+t[v+14])}if(!(l>0))throw RangeError("Missing influences");i[s]=m/l,i[s+1]=u/l,i[s+2]=f/l}return ue(i)}var nr=`#version 300 es
void main(){
 vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`,yt=`#version 300 es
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
`,ar=`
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
`,sr=`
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
}`,cr=yt+`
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
}`;function lr({eye:r,target:o,sun:e,fov:t=1,depth:i=4,radius:s=.035,exposure:a=1,sunColor:n=[2.8,2.2,1.65]}){if(![r,o,e,n].every(c=>c?.length===3&&[...c].every(Number.isFinite))||!(t>0&&t<3.14)||!Number.isInteger(i)||i<1||i>6||!(a>0&&Number.isFinite(a))||!(s>=0&&s<=1))throw RangeError("Invalid path tracing parameters");let h=Math.hypot(...e);if(h<1e-8||Math.hypot(o[0]-r[0],o[2]-r[2])<1e-8)throw RangeError("Degenerate direction");return{eye:r,target:o,sun:Array.from(e,c=>c/h),sunColor:n,fov:t,depth:i,radius:s,exposure:a}}function Et(r,o){let e=r.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)throw Error("WebGL 2 required");let t=!e.getExtension("EXT_color_buffer_float"),i=[];function s(w){let T=e.createProgram();i.push(()=>e.deleteProgram(T));for(let[F,_]of[[e.VERTEX_SHADER,nr],[e.FRAGMENT_SHADER,w]]){let N=e.createShader(F);if(e.shaderSource(N,_),e.compileShader(N),!e.getShaderParameter(N,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(N));e.attachShader(T,N),e.deleteShader(N)}if(e.linkProgram(T),!e.getProgramParameter(T,e.LINK_STATUS))throw Error(e.getProgramInfoLog(T));let A={};for(let F of["accum","encoded","samples","size","eye","target","sun","tanFov","radius","depth","sunColor","frame","noiseVolume","normals","exposure"])A[F]=e.getUniformLocation(T,F);return{p:T,...A}}let a=s(yt+ar+o+sr),n=s(cr);function h(){let w=e.createTexture();return i.push(()=>e.deleteTexture(w)),w}let c=h();e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_3D,c);let l=831,m=Uint8Array.from({length:64**3},()=>(l=Math.imul(1664525,l)+1013904223>>>0,l>>>24));e.texImage3D(e.TEXTURE_3D,0,e.R8,64,64,64,0,e.RED,e.UNSIGNED_BYTE,m),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);let u=Array.from({length:2},()=>{let w=e.createFramebuffer();return i.push(()=>e.deleteFramebuffer(w)),{fb:w,image:h(),guide:h()}}),f=0,p=0,d=0,g="",v=!1;function b(){if(f=r.width,p=r.height,!f||!p)throw RangeError("Empty render target");for(let{fb:w,image:T,guide:A}of u){e.bindFramebuffer(e.FRAMEBUFFER,w);for(let[F,_]of[T,A].entries()){let N=!t&&F===0;e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,N?e.RGBA16F:e.RGBA8,f,p,0,e.RGBA,N?e.HALF_FLOAT:e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+F,e.TEXTURE_2D,_,0)}if(e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Unsupported framebuffer")}e.viewport(0,0,f,p),d=0}function x(w,T,A){e.bindFramebuffer(e.FRAMEBUFFER,T),e.useProgram(w.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,A),e.uniform1i(w.accum,0),e.uniform1i(w.encoded,t),e.uniform1f(w.samples,d),e.uniform2f(w.size,f,p)}function y(w,T=1){if(v)throw Error("Path tracer disposed");if(!Number.isInteger(T)||T<0||T>256)throw RangeError("Invalid sample count");let A=lr(w);(f!==r.width||p!==r.height)&&b();let{eye:F,target:_,sun:N,sunColor:H,depth:q,radius:K,fov:U,exposure:V}=A,B=[...F,..._,...N,...H,q,K,U].join(",");g!==B&&(g=B,d=0);let z=Math.min(512,d+Math.max(T,d?0:1));for(;d<z;)x(a,u[(d+1)%2].fb,u[d%2].image),e.uniform3fv(a.eye,F),e.uniform3fv(a.target,_),e.uniform3fv(a.sun,N),e.uniform3fv(a.sunColor,H),e.uniform1f(a.tanFov,Math.tan(U*.5)),e.uniform1f(a.radius,K),e.uniform1i(a.depth,q),e.uniform1ui(a.frame,d),e.uniform1i(a.noiseVolume,2),e.drawArrays(e.TRIANGLES,0,3),d++;let P=u[d%2];return x(n,null,P.image),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,P.guide),e.uniform1i(n.normals,1),e.uniform1f(n.exposure,V),e.drawArrays(e.TRIANGLES,0,3),e.activeTexture(e.TEXTURE0),{samples:d,format:t?"RGBA8":"RGBA16F"}}return y.dispose=()=>{if(!v)for(let w of i)w();v=!0},y}function wt({eye:r,size:o,altitude:e=0,maxLevel:t=8,budget:i=121,detail:s=1.2,origin:a=[-o/2,-o/2]}){if(!r||r.length!==2||a.length!==2||![...r,...a,o,s,e].every(Number.isFinite)||o<=0||s<=0||!Number.isInteger(t)||t<0||t>24||!Number.isSafeInteger(i)||i<1||i>1e6)throw RangeError("Invalid tile selection");function n(u,f,p){let d=o/2**u,g=a[0]+f*d,v=a[1]+p*d,b=Math.hypot(e,Math.max(0,Math.abs(r[0]-g-d/2)-d/2),Math.max(0,Math.abs(r[1]-v-d/2)-d/2)),x=d/(.05*o/2**t+b+d*.01);return{key:u+"/"+f+"/"+p,level:u,x:f,z:p,left:g,top:v,span:d,error:x,children:null}}let h=n(0,0,0),c=[h],l=[];function m(u){if(u.level>=t||u.error*s<=1)return;let f=l.length;for(;f>0;){let p=f-1>>1;if(l[p].error>=u.error)break;l[f]=l[p],f=p}l[f]=u}for(m(h);l.length&&c.length+4<=i;){let u=l[0],f=l.pop();if(l.length){let p=0;for(;p*2+1<l.length;){let d=p*2+1;if(d+1<l.length&&l[d+1].error>l[d].error&&d++,l[d].error<=f.error)break;l[p]=l[d],p=d}l[p]=f}u.children=[];for(let p=0;p<2;p++)for(let d=0;d<2;d++){let g=n(u.level+1,u.x*2+d,u.z*2+p);c.push(g),u.children.push(g),m(g)}}return{root:h,pages:c}}var Fe=class{constructor({load:o,release:e=()=>{},capacity:t=144,concurrency:i=3,onError:s=()=>{}}){if(typeof o!="function"||![t,i].every(a=>Number.isSafeInteger(a)&&a>0))throw RangeError("Invalid tile stream");Object.assign(this,{load:o,release:e,capacity:t,concurrency:i,onError:s}),this.cache=new Map,this.jobs=new Map,this.failed=new Set,this.wanted=new Map,this.loaded=0,this.evicted=0,this.disposed=!1}update({pages:o,root:e}){if(this.disposed)throw Error("Disposed tile stream");if(o.length>this.capacity)throw RangeError("Selection exceeds cache capacity");this.root=e,this.wanted=new Map(o.map(t=>[t.key,t]));for(let t of this.failed)this.wanted.has(t)||this.failed.delete(t);for(let t of this.wanted.keys())if(this.cache.has(t)){let i=this.cache.get(t);this.cache.delete(t),this.cache.set(t,i)}this.queue=o.filter(t=>!this.cache.has(t.key)&&!this.jobs.has(t.key)&&!this.failed.has(t.key)).sort((t,i)=>i.level-t.level||t.error-i.error),this.pump()}pump(){for(;!this.disposed&&this.jobs.size<this.concurrency&&this.queue.length;){let o=this.queue.pop(),e=o.key,t=new AbortController;this.jobs.set(e,t),Promise.resolve().then(()=>this.load(o,t.signal)).then(i=>{if(!this.wanted.has(e)||this.disposed){this.release(i);return}if(this.cache.size>=this.capacity){for(let[s,a]of this.cache)if(!this.wanted.has(s)){this.cache.delete(s),this.release(a),this.evicted++;break}}this.cache.set(e,i),this.loaded++}).catch(i=>{!this.disposed&&this.wanted.has(e)&&(this.failed.add(e),this.onError(i,o))}).finally(()=>{this.jobs.delete(e),this.pump()})}}retry(){this.disposed||!this.root||(this.failed.clear(),this.update({pages:[...this.wanted.values()],root:this.root}))}visible(){let o=[],e=t=>{t.children&&t.children.every(i=>this.cache.has(i.key))?t.children.forEach(e):this.cache.has(t.key)&&o.push({page:t,data:this.cache.get(t.key)})};return!this.disposed&&this.root&&e(this.root),o}get stats(){return{resident:this.cache.size,loading:this.jobs.size,queued:this.queue?.length||0,failed:this.failed.size,loaded:this.loaded,evicted:this.evicted}}dispose(){if(!this.disposed){this.disposed=!0;for(let o of this.jobs.values())o.abort();this.queue=[],this.wanted.clear(),this.failed.clear();for(let o of this.cache.values())this.release(o);this.cache.clear(),this.root=null}}};function fr(r){let o=new Float32Array(r.length*8);return r.forEach(({x:e,y:t,w:i,h:s,color:a=[1,1,1,1]},n)=>{if(!(i>0&&s>0)||a.length!==4||![e,t,i,s,...a].every(Number.isFinite))throw RangeError("Invalid sprite");o.set([e,t,i,s,...a],8*n)}),o}function ur(r,o,e,t,i,s){let a=0;for(let n=0;n<r.length;n+=8){if(Math.abs(r[n]-e)>i+r[n+2]*.5||Math.abs(r[n+1]-t)>s+r[n+3]*.5)continue;let h=n/2;o[a++]=h,o[a++]=h+1,o[a++]=h+2,o[a++]=h+2,o[a++]=h+1,o[a++]=h+3}return a/6}function Tt(r,o){let e=r.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)throw Error("WebGL2 required");let t=fr(o),i=e.createProgram();function s(d,g){let v=e.createShader(d);if(e.shaderSource(v,`#version 300 es
`+g),e.compileShader(v),!e.getShaderParameter(v,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(v));e.attachShader(i,v),e.deleteShader(v)}if(s(e.VERTEX_SHADER,`layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`),s(e.FRAGMENT_SHADER,`precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw Error(e.getProgramInfoLog(i));let a=e.getUniformLocation(i,"view"),n=e.createVertexArray();e.bindVertexArray(n);let h=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,h);let c=new Float32Array(o.length*4*6),l=o.length<16384?Uint16Array:Uint32Array,m=new l(o.length*6);for(let d=0;d<o.length;d++)for(let g=0;g<4;g++){let v=d*24+g*6;c[v]=t[d*8]+((g&1)-.5)*t[d*8+2],c[v+1]=t[d*8+1]+((g>>1)-.5)*t[d*8+3],c.set(t.subarray(d*8+4,d*8+8),v+2)}e.bufferData(e.ARRAY_BUFFER,c,e.STATIC_DRAW);for(let d=0;d<2;d++)e.enableVertexAttribArray(d),e.vertexAttribPointer(d,d?4:2,e.FLOAT,!1,24,d*8);let u=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,u),e.bufferData(e.ELEMENT_ARRAY_BUFFER,m.byteLength,e.DYNAMIC_DRAW),o.some(d=>d.color&&d.color[3]<1)?(e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA)):e.disable(e.BLEND),e.clearColor(0,0,0,1);let p=!1;return{draw(d,g,v,b,x=!0){e.viewport(0,0,r.width,r.height),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(i),e.bindVertexArray(n),e.uniform4f(a,d,g,1/v,1/b);let y=o.length;return(x||!p)&&(y=ur(t,m,d,g,x?v:1/0,x?b:1/0),y&&e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,m,0,y*6),p=y===o.length),y&&e.drawElements(e.TRIANGLES,y*6,l===Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,0),y},destroy(){e.deleteBuffer(u),e.deleteBuffer(h),e.deleteVertexArray(n),e.deleteProgram(i)}}}var Rt=`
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
}`;function At(){let r=new Float32Array(38016),o=0;function e(i,s,a,n){if(o+33>r.length){let c=new Float32Array(r.length*2);c.set(r),r=c}if(!Number.isSafeInteger(n)||n<0||n>65535)throw RangeError("Invalid surface ID");let h=o;for(let c of[i,s,a]){if(!c||c.length<9)throw o=h,RangeError("Missing vertex data");for(let l=0;l<9;l++)r[o++]=c[l];r[o++]=c[9]??0,r[o++]=n}for(let c=h;c<o;c++)if(!Number.isFinite(r[c]))throw o=h,RangeError("Invalid vertex")}function t({vertices:i,indices:s},a,n=[.5,.5,.5]){if(i.length%4||s.length%3||n.length!==3)throw RangeError("Invalid mesh layout");let h=o;try{for(let c=0;c<s.length;c+=3){let l=4*s[c],m=4*s[c+1],u=4*s[c+2],f=i[m]-i[l],p=i[m+1]-i[l+1],d=i[m+2]-i[l+2],g=i[u]-i[l],v=i[u+1]-i[l+1],b=i[u+2]-i[l+2],x=p*b-d*v,y=d*g-f*b,w=f*v-p*g,T=Math.hypot(x,y,w);if(T===0)continue;let A=F=>[i[F],i[F+1],i[F+2],x/T,y/T,w/T,...n];e(A(l),A(m),A(u),a)}}catch(c){throw o=h,c}}return{tri:e,mesh:t,finish:()=>r.subarray(0,o)}}function Ft(r,o=40){if(r.length%33||!Number.isFinite(o)||o<=0)throw RangeError("Invalid page boundaries");let e=new Map;for(let a=0;a<r.length;a+=33){let n=r[a+2],h=r[a+13],c=r[a+24],l=Math.min(n,h,c),m=Math.max(n,h,c),u=Math.floor(l/o);if(!Number.isFinite(l+m))throw RangeError("Invalid depth");e.has(u)||e.set(u,{lo:l,hi:m,indices:[]});let f=e.get(u);f.hi=Math.max(f.hi,m),f.lo=Math.min(f.lo,l),f.indices.push(a)}let t=new Float32Array(r.length),i=[],s=0;for(let{lo:a,hi:n,indices:h}of[...e.values()].sort((c,l)=>l.hi-c.hi)){i.push({lo:a,hi:n,first:s/11,count:h.length*3});for(let c of h)t.set(r.subarray(c,c+33),s),s+=33}return{data:t,pages:i}}function hr(r){let o=new Float32Array(65536),e=318753;for(let a=0;a<o.length;a++)e=Math.imul(e,1664525)+1013904223>>>0,o[a]=e/4294967296;let t=(a,n,h)=>{let c=a*h,l=n*h,m=Math.floor(c),u=Math.floor(l),f=c-m,p=l-u,d=h-1,g=m&d,v=m+1&d,b=(u&d)<<8,x=(u+1&d)<<8,y=f*f*(3-2*f),w=p*p*(3-2*p);return(1-w)*(o[g+b]+y*(o[v+b]-o[g+b]))+w*(o[g+x]+y*(o[v+x]-o[g+x]))},i=new Uint8ClampedArray(r*r*4),s=new Float32Array(r*r);for(let a=0,n=0;a<r;a++)for(let h=0;h<r;h++,n++){let c=h/r,l=a/r,m=t(c,l,8),u=t(c+.322,l+.139,16),f=t(c,l,128),p=c+.048*m+.012*u+.0019*f,d=l+.047*u+.009*m,g=t(p,d,8),v=t(p,d,32),b=t(p,d,64),x=t(c,l,256),y=Math.max(0,1-17*Math.abs(g+.21*v+.04*b-.61)),w=Math.max(0,1-10*Math.abs(v+.14*b-.55)),T=.57*g+.24*v+.12*b+.07*x,A=y*.42+w*.12;s[n]=T-A*.49+.065*f+.031*x,i[4*n+2]=255*(.58+1.04*(T-.5)-A+.2*(f-.5)),i[4*n+3]=255*(.45*m+.25*u+.16*f+.14*x)}for(let a=0,n=0;a<r;a++)for(let h=0;h<r;h++,n++){let c=r-1;i[n*4]=128+676*(s[a*r+(h+1&c)]-s[a*r+(h-1&c)]),i[n*4+1]=128+676*(s[(a+1&c)*r+h]-s[(a-1&c)*r+h])}return new Uint8Array(i.buffer)}function Mt(r){let o=r.getParameter(r.TEXTURE_BINDING_2D),e=r.createTexture();if(!e)throw Error("Cannot allocate biome texture");try{return r.bindTexture(r.TEXTURE_2D,e),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,512,512,0,r.RGBA,r.UNSIGNED_BYTE,hr(512)),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.REPEAT),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.REPEAT),r.generateMipmap(r.TEXTURE_2D),e}catch(t){throw r.deleteTexture(e),t}finally{r.bindTexture(r.TEXTURE_2D,o)}}var _t=`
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
`;var Ge={balanced:{hz:120,min:36e4,initial:145e4,max:256e4},performance:{hz:240,min:230400,initial:921600,max:2073600},quality:{hz:60,min:921600,initial:2073600,max:384e4}},Me=class{constructor(o="balanced"){this.select(o)}select(o){if(!Object.hasOwn(Ge,o))throw RangeError("Unknown graphics mode");this.mode=o,this.pixels=Ge[o].initial,this.fps=0,this.reset()}reset(){this.target=60,this.recovery=4,this.fast=this.frames=this.seconds=this.slow=0,this.peak=0}sample(o,e=1/0){if(!Number.isFinite(o)||o<=0)return!1;let t=Ge[this.mode];if(this.frames++,this.seconds+=o,this.peak=Math.max(this.peak,o),o*this.target>1.15&&this.slow++,this.frames<3||this.seconds<.5-1e-9)return!1;this.fps=this.frames/this.seconds;let i=(this.frames-1)/(this.seconds-this.peak);i>this.target*1.08&&this.target<t.hz&&(this.target=Math.min(t.hz,Math.round(i)));let s=Math.min(t.max,Math.max(1,e)),a=Math.min(t.min,s);return this.pixels=Math.min(this.pixels,s),i<this.target*.88&&this.slow>=2?(this.fast===0&&(this.recovery=Math.min(24,this.recovery*2)),this.pixels=Math.max(a,Math.floor(this.pixels*Math.max(.5,i/this.target))),this.fast=0):i>=this.target*.97?++this.fast>=this.recovery&&(this.pixels=Math.min(s,Math.ceil(this.pixels*1.15)),this.fast=0,this.recovery=Math.max(4,this.recovery-1)):this.fast=0,this.frames=this.seconds=this.slow=this.peak=0,!0}};function Nt(r,o=!1){if(!(r instanceof Float32Array)||r.length%11)throw TypeError("Expected EDEN vertices with 11 floats each");let e=r.length/11,t=1;for(;t<e*1.3;)t*=2;let i=new Uint32Array(t),s=new Uint32Array(e),a=new Uint32Array(r.buffer,r.byteOffset,r.length),n=o?a:new Uint32Array(a.length),h=0;for(let c=0;c<e;c++){let l=c*11,m=a[l];for(let f=1;f<11;f++)m=Math.imul(m^a[l+f],16777619);m=Math.imul(m^m>>>16,2146121005);let u=(m^m>>>15)&t-1;for(;i[u];){let f=(i[u]-1)*11,p=0;for(;p<11&&a[l+p]===n[f+p];)p++;if(p===11)break;u=u+1&t-1}if(!i[u]){i[u]=h+1;for(let f=0;f<11;f++)n[h*11+f]=a[l+f];h++}s[c]=i[u]-1}return{data:new Float32Array(n.buffer,n.byteOffset,h*11),indices:s}}function It(r){return r=r+16384&32767,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,(r|r<<1)&1431655765}function Ut(r){if(r.length%33)throw RangeError("Incomplete EDEN triangle");let o=new Map,e=new Int32Array(r.length/33),t=1;for(let n=2;n<r.length;n+=11)if(Math.abs(r[n])>64){t=1/6;break}for(let n=0;n<r.length;n+=33){let h=r[n+10],c=h>=7&&h<=14?Math.min(h,10):0,l=Math.floor((r[n]+r[n+11]+r[n+22])*t/3),m=Math.floor((r[n+2]+r[n+13]+r[n+24])*t/3),u=c?-c:It(l)|It(m)<<1;e[n/33]=u;let f=o.get(u);f||(f={key:u,special:c,first:0,count:0,cursor:0,x0:1/0,y0:1/0,z0:1/0,x1:-1/0,y1:-1/0,z1:-1/0,push:0},o.set(u,f)),f.count+=3;for(let p=n;p<n+33;p+=11){let d=r[p],g=r[p+1],v=r[p+2],b=Math.abs(r[p+9]),x=b*.96,y=c?.1:0;h===2&&g<2.6&&(f.push=Math.max(f.push,Math.min(.7,b*10))),f.x0=Math.min(f.x0,d-x),f.x1=Math.max(f.x1,d+x),f.y0=Math.min(f.y0,g-y),f.y1=Math.max(f.y1,g+y),f.z0=Math.min(f.z0,v),f.z1=Math.max(f.z1,v)}}let i=[...o.values()].sort((n,h)=>n.key-h.key),s=new Float32Array(r.length),a=0;for(let n of i)n.first=a,n.cursor=a*11,a+=n.count;for(let n=0;n<r.length;n+=33){let h=o.get(e[n/33]);for(let c=0;c<33;c++)s[h.cursor+c]=r[n+c];h.cursor+=33}return{data:s,clusters:i}}function zt(r,o,e,t,i,s,a){let n=[],h=[];for(let l=0;l<6;l++){let m=l<4?t[l>>1]:l===4?1:-1,u=l>=4?0:l&1?-1:1,f=l<2?0:3;n.push([m*e[6]+u*e[f],m*e[7]+u*e[f+1],m*e[8]+u*e[f+2],l===5?418:.002])}let c;e:for(let l of r){if(l.special===10){if(a!==7)continue}else{if(l.special&&a&1<<l.special-7){c=void 0;continue}if(i<0&&l.y1<-.002)continue;let m=l.x0-o[0],u=l.x1-o[0],f=l.z0-o[2],p=l.z1-o[2],d=(i<0?-l.y1:l.y0)-o[1],g=(i<0?-l.y0:l.y1)-o[1],v=Math.max(0,m,-u),b=Math.max(0,f,-p);if(s){let x=Math.max(0,d,-g);if(v*v+x*x+b*b>262.01**2)continue}else if(l.push){let x=l.push*Math.max(0,1.451-Math.sqrt(v*v+b*b));m-=x,u+=x,f-=x,p+=x}for(let x=0;x<6;x++){let y=n[x];if(y[0]*(y[0]>0?u:m)+y[1]*(y[1]>0?g:d)+y[2]*(y[2]>0?p:f)+y[3]<0)continue e}}c&&l.first-c.first-c.count<=384?c.count=l.first+l.count-c.first:h.push(c={first:l.first,count:l.count})}return h}function dr(r,o=[]){return ot(r,o,Le)}return kt(mr);})();
