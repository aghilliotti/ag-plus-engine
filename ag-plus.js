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
var AGPlus=(()=>{var ze=Object.defineProperty;var nt=Object.getOwnPropertyDescriptor;var at=Object.getOwnPropertyNames;var st=Object.prototype.hasOwnProperty;var Oe=(o,r)=>{for(var t in r)ze(o,t,{get:r[t],enumerable:!0})},ct=(o,r,t,e)=>{if(r&&typeof r=="object"||typeof r=="function")for(let i of at(r))!st.call(o,i)&&i!==t&&ze(o,i,{get:()=>r[i],enumerable:!(e=nt(r,i))||e.enumerable});return o};var lt=o=>ct(ze({},"__esModule",{value:!0}),o);var zt={};Oe(zt,{Clock:()=>Ee,Cluster:()=>pe,Instances:()=>ve,Resolution:()=>be,Simulation:()=>xe,basis:()=>J,createMeshRenderer:()=>rt,createOrbitalRenderer:()=>ot,createRenderer:()=>Mt,random:()=>me,raycast:()=>$e,screenRay:()=>Je,spring:()=>Ke,stats:()=>et,sweepSphere:()=>Qe});var pe=class{constructor(){this.v=[],this.i=[],this.lo=[1/0,1/0,1/0],this.hi=[-1/0,-1/0,-1/0]}point(r,t,e,i=0){let s=[r,t,e];for(let a=0;a<3;a++)this.lo[a]=Math.min(this.lo[a],s[a]),this.hi[a]=Math.max(this.hi[a],s[a]);return this.v.push(r,t,e,i),this.v.length/4-1}quad(r,t,e,i){this.i.push(r,t,e,r,e,i)}finish(){let r=this.lo.map((t,e)=>(this.hi[e]+t)/2);return{center:r,extent:r.map((t,e)=>this.hi[e]-t),radius:Math.hypot(...r.map((t,e)=>this.hi[e]-t)),vertices:new Float32Array(this.v),indices:new Uint32Array(this.i)}}};function J(o,r){let t=Math.sin(o),e=Math.cos(o),i=Math.sin(r),s=Math.cos(r);return[e,0,-t,-t*i,s,-e*i,t*s,i,e*s]}function me(o){return()=>(o=Math.imul(o,1664525)+1013904223>>>0,o/4294967296)}function he(o,r,t){let e=o.slice(6),i=[[...e,-.08],[-e[0],-e[1],-e[2],450]];for(let s of[-1,1])i.push([...e.map((a,n)=>a*r+s*o[n]),0],[...e.map((a,n)=>a*t+s*o[n+3]),0]);return i}function ie(o,r,t,e){let i=o.center,s=o.extent,a=i[0]-r[0],n=e*i[1]-r[1],d=i[2]-r[2];for(let l of t)if(l[0]*a+l[1]*n+l[2]*d+l[3]+Math.abs(l[0])*s[0]+Math.abs(l[1])*s[1]+Math.abs(l[2])*s[2]<-1e-4)return!1;return!0}function qe(o,r){if(o.length!==r)return!1;for(let t=0;t<r;t++)if(!Number.isFinite(o[t])||!Number.isFinite(Math.fround(o[t])))return!1;return!0}var ve=class{count=0;pages=null;unseal(){return this.pages=null,this}seal(r=64){if(!Number.isSafeInteger(r)||r<1)throw RangeError("Invalid page size");let{center:t,extent:e}=this.mesh,i=this.data,s=(n,d,l,v,c,u,m)=>{let h=i[c+v]+i[c+3]*(n*t[0]+d*t[1]+l*t[2]),p=i[c+3]*(Math.abs(n)*e[0]+Math.abs(d)*e[1]+Math.abs(l)*e[2])+.001;u[v]=Math.min(u[v],h-p),m[v]=Math.max(m[v],h+p)},a=[];for(let n=0;n<this.count;n+=r){let d=Math.min(this.count,n+r),l=[1/0,1/0,1/0],v=[-1/0,-1/0,-1/0];for(let c=12*n;c<12*d;c+=12){let u=i[c+4],m=i[c+5],h=i[c+6],p=i[c+7];s(1-2*(m*m+h*h),2*(u*m-p*h),2*(u*h+p*m),0,c,l,v),s(2*(u*m+p*h),1-2*(u*u+h*h),2*(m*h-p*u),1,c,l,v),s(2*(u*h-p*m),2*(m*h+p*u),1-2*(u*u+m*m),2,c,l,v)}a.push({start:n,count:d-n,center:l.map((c,u)=>(c+v[u])*.5),extent:l.map((c,u)=>(v[u]-c)*.5)})}return this.pages=a,this}constructor(r,t){if(!Number.isSafeInteger(t)||t<1)throw RangeError("Expected positive instance capacity");this.mesh=r,this.data=new Float32Array(t*12)}clear(){return this.pages=null,this.count=0,this}add(r,t=1,e=[0,0,0,1],i=[1,1,1,1]){let s=this.count*12;if(s>=this.data.length)throw RangeError("Instance batch full");let a=Math.hypot(...e);if(!qe(r,3)||!qe(i,4)||e.length!==4||!(a>0)||!Number.isFinite(a)||!Number.isFinite(t)||!(Math.fround(t)>0)||!Number.isFinite(Math.fround(t)))throw RangeError("Invalid transform");this.pages=null,this.data.set(r,s),this.data[s+3]=t;for(let n=0;n<4;n++)this.data[s+4+n]=e[n]/a;return this.data.set(i,s+8),this.count++,this}};function Xe(o,r){let t=o.createVertexArray();o.bindVertexArray(t);function e(l,v,c){let u=o.createBuffer();return o.bindBuffer(l,u),o.bufferData(l,v,c),u}let i=e(o.ARRAY_BUFFER,r.mesh.vertices,o.STATIC_DRAW),s=e(o.ELEMENT_ARRAY_BUFFER,r.mesh.indices,o.STATIC_DRAW);o.enableVertexAttribArray(0),o.vertexAttribPointer(0,4,o.FLOAT,!1,16,0);let a=e(o.ARRAY_BUFFER,r.data.byteLength,o.DYNAMIC_DRAW);for(let l=1;l<=3;l++)o.enableVertexAttribArray(l),o.vertexAttribDivisor(l,1);o.bindVertexArray(null);let n=null,d=-1;return{upload(l=!0){return l&&r.pages&&r.pages===n?0:(o.bindBuffer(o.ARRAY_BUFFER,a),o.bufferSubData(o.ARRAY_BUFFER,0,r.data,0,r.count*12),n=r.pages,r.count*48)},draw(l,v,c,u){o.bindVertexArray(t),o.bindBuffer(o.ARRAY_BUFFER,a);function m(E,y){if(d!==E){for(let x=1;x<=3;x++)o.vertexAttribPointer(x,4,o.FLOAT,!1,48,E*48+(x-1)*16);d=E}o.drawElementsInstanced(o.TRIANGLES,r.mesh.indices.length,o.UNSIGNED_INT,0,y),u.calls++,u.submitted+=y,u.triangles+=y*r.mesh.indices.length/3}if(!r.pages||!v){m(0,r.count);return}let h=0,p=0;for(let E of r.pages)ie(E,l,v,c)?(p||(h=E.start),p+=E.count):p&&(m(h,p),p=0);p&&m(h,p)},dispose(){o.deleteVertexArray(t);for(let l of[i,s,a])o.deleteBuffer(l)}}}var We=`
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
}`,He=`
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
}`;function Ye(o,r,t){let e=o.getContext("webgl2",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!e)throw Error("WebGL2 unavailable");let i=[],s=!1;function a(b,Y){let S=e.createProgram();for(let[k,Q]of[[e.VERTEX_SHADER,b],[e.FRAGMENT_SHADER,Y]]){let H=e.createShader(k);if(e.shaderSource(H,t.header+Q),e.compileShader(H),!e.getShaderParameter(H,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(H));e.attachShader(S,H),e.deleteShader(H)}if(e.linkProgram(S),!e.getProgramParameter(S,e.LINK_STATUS))throw Error(e.getProgramInfoLog(S));let $={};for(let k of["eye","basis","lens","flip","time","phase","tex","noiseMap","px","sources","normals","impactCount","lampCount","lamps","radiance","viewportHeight","surfaceDepth"])$[k]=e.getUniformLocation(S,k);return{p:S,...$}}let n=t.particleVertex&&a(t.particleVertex,t.particleFragment),d=new Float32Array(16),l=new Float32Array(12),v=new Float32Array(24),c=new Float32Array(24),u=new Float32Array(24),m=a(t.screen,t.sky),h=a(t.mesh,t.rock),p=a(t.waterVertex,t.sea),E=a(t.screen,t.composite),y=me(34),x=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,x),e.texImage2D(e.TEXTURE_2D,0,e.RG8,256,256,0,e.RG,e.UNSIGNED_BYTE,Uint8Array.from({length:131072},()=>y()*256)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0);function F(b=!0,Y=!1){let S=e.createTexture(),$=e.createFramebuffer(),k=Y?e.createTexture():b?e.createRenderbuffer():null;e.bindTexture(e.TEXTURE_2D,S),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);for(let Q of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,Q,e.CLAMP_TO_EDGE);return{t:S,fb:$,depth:k,dispose(){e.deleteTexture(S),e.deleteFramebuffer($),Y?e.deleteTexture(k):b&&e.deleteRenderbuffer(k)},size(Q,H){if(e.bindTexture(e.TEXTURE_2D,S),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,Q,H,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,$),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,S,0),Y){e.bindTexture(e.TEXTURE_2D,k),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,Q,H,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null);for(let Te of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,Te,e.NEAREST);e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,k,0)}else b&&(e.bindRenderbuffer(e.RENDERBUFFER,k),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,Q,H),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,k));if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Render target incomplete")}}}let T=F(),R=F(!0,!!n),B,C,j=e.createVertexArray();e.bindVertexArray(j);let L=0,V=0,Z=r.map(b=>{let Y={center:b.center,extent:b.extent,radius:b.radius,count:b.indices.length,start:L*4};return L+=b.indices.length,V+=b.vertices.length,Y}),G=new Float32Array(V),K=new Uint32Array(L),M=0,q=0;for(let b of r){G.set(b.vertices,M);for(let Y of b.indices)K[q++]=Y+M/4;M+=b.vertices.length}function D(b,Y){let S=e.createBuffer();i.push(S),e.bindBuffer(b,S),e.bufferData(b,Y,e.STATIC_DRAW)}D(e.ARRAY_BUFFER,G),D(e.ELEMENT_ARRAY_BUFFER,K),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,16,0);let _=e.getExtension("WEBGL_multi_draw"),P=new Int32Array(Z.length),g=new Int32Array(Z.length),z=null,U=null,X=0,A=0,W=!1,ee=new Map,ye;function ce({eye:b,yaw:Y,pitch:S,fov:$,time:k,night:Q,cull:H=!0,cache:Te=!0,effects:Pe=!1,impacts:Se=[],instances:we=[],instancePaging:Ie=!0,lights:te=[]}){if(s)throw Error("Renderer disposed");let O=o.width,N=o.height,le=J(Y,S),re=Math.tan($*.5),De=re*O/N;(B!==O||C!==N)&&(T.size(O>>1,N>>1),R.size(O,N),B=O,C=N);let Be=0,ne=0,Ce=0;if(te.length>4)throw RangeError("At most four point lights");for(let f=0;f<te.length;f++){let{position:w,radius:I,color:Me}=te[f];if(!(I>0)||!Number.isFinite(I)||w.length!==3||Me.length!==3||!w.every(Number.isFinite)||!Me.every(Number.isFinite))throw RangeError("Invalid point light");d.set(w,4*f),d[4*f+3]=1/(I*I),l.set(Me,3*f)}let ae=0,fe=Pe&&n?Math.min(6,Se.length):0;for(let f=0;f<fe;f++){let w=Se[f];v.set(w.point,4*f),v[4*f+3]=k-w.start,u.set(w.normal,4*f),u[4*f+3]=w.kind,w.kind===0&&(c.set(w.point,4*ae),c[4*ae+3]=k-w.start,ae++)}function ue(f,w){e.useProgram(f.p),f.lampCount&&(e.uniform1i(f.lampCount,te.length),te.length&&(e.uniform4fv(f.lamps,d),e.uniform3fv(f.radiance,l))),f===p?(e.uniform1i(f.impactCount,ae),ae&&e.uniform4fv(f.sources,c)):f===n&&fe&&(e.uniform4fv(f.sources,v),e.uniform4fv(f.normals,u)),e.uniform1i(f.noiseMap,1),e.uniform1i(f.tex,0),e.uniform3fv(f.eye,b),e.uniformMatrix3fv(f.basis,!1,le),e.uniform2f(f.lens,De,re),e.uniform1f(f.flip,w),e.uniform1f(f.time,k),e.uniform1f(f.phase,Q)}function Re(f,w){ue(f,w),e.bindVertexArray(null),e.drawArrays(e.TRIANGLES,0,3),ne++}let Le=[...b,Y,S,$,Q,O,N,H].join(",");for(let[f,w]of ee)we.includes(f)||(w.dispose(),ee.delete(f));let oe={calls:0,submitted:0,triangles:0,uploadedBytes:0,possible:0},de=0;for(let f of we)f.count&&(ye??=a(We,t.instanceFragment??He),ee.has(f)||ee.set(f,Xe(e,f)),oe.uploadedBytes+=ee.get(f).upload(Ie),oe.possible+=2*f.count,de+=f.mesh.indices.length/3*f.count);let se=!de&&!te.length&&Te&&z===Le;z=de||te.length?null:Le;let Ae=he(le,De,re),Ve=Math.max(1,Math.min(N>>1,Math.ceil((.5-.5*Math.tan(S)/re+.133)*(N>>1))+2)),Fe=Ae.slice(),it=re*(2*Ve/(N>>1)-1);if(Fe[3]=[...le.slice(6).map((f,w)=>f*it-le[w+3]),1e-4],!se)for(let f of[-1,1]){e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,f<0?T.fb:R.fb),e.viewport(0,0,f<0?O>>1:O,f<0?N>>1:N),H&&f<0&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,O>>1,Ve)),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.bindVertexArray(j),ue(h,f),e.enable(e.CULL_FACE),e.frontFace(f>0?e.CCW:e.CW);let w=0;for(let I of Z)H&&!ie(I,b,f<0?Fe:Ae,f)||(Ce++,Be+=I.count/3,w&&P[w-1]+g[w-1]*4===I.start?g[w-1]+=I.count:(P[w]=I.start,g[w++]=I.count));if(w&&_)_.multiDrawElementsWEBGL(e.TRIANGLES,g,0,e.UNSIGNED_INT,P,0,w),ne++;else for(let I=0;I<w;I++)e.drawElements(e.TRIANGLES,g[I],e.UNSIGNED_INT,P[I]),ne++;if(e.disable(e.CULL_FACE),de){ue(ye,f);for(let I of we)I.count&&ee.get(I).draw(b,H&&Ie?f<0?Fe:Ae:null,f,oe)}e.depthFunc(e.LEQUAL),Re(m,f),e.depthFunc(e.LESS),e.disable(e.SCISSOR_TEST)}se&&(e.bindFramebuffer(e.FRAMEBUFFER,R.fb),e.enable(e.DEPTH_TEST)),e.depthMask(!1),e.bindTexture(e.TEXTURE_2D,T.t),Re(p,1),e.depthMask(!0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disable(e.DEPTH_TEST),e.bindTexture(e.TEXTURE_2D,R.t),e.useProgram(E.p),e.uniform2f(E.px,1/O,1/N);let Ge=Math.max(0,Math.min(N,Math.ceil(N*(.5-.5*Math.tan(S)/re))+19));se||(W=!1);let ke=se&&Ge<N*.78;ke&&(U||(U=F(!1)),(X!==O||A!==N)&&(U.size(O,N),X=O,A=N),e.bindFramebuffer(e.FRAMEBUFFER,U.fb),e.bindTexture(e.TEXTURE_2D,R.t),W&&(e.enable(e.SCISSOR_TEST),e.scissor(0,0,O,Ge))),Re(E,1),ke&&(e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.blitFramebuffer(0,0,O,N,0,0,O,N,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),W=!0);let _e=0;return Pe&&n&&(ue(n,1),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,R.depth),e.uniform1i(n.surfaceDepth,2),e.uniform1f(n.viewportHeight,N),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),_e=3072+fe*1024,e.drawArrays(e.POINTS,0,_e),ne++,e.disable(e.BLEND),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE0)),{points:_e,active:fe,cached:se,dynamicTriangles:oe.triangles,instanceStats:oe,triangles:Be,batches:ne+oe.calls,visible:Ce,available:Z.length*2,fullTriangles:L*2/3,multidraw:!!_}}return ce.releaseInstances=()=>{for(let b of ee.values())b.dispose();ee.clear()},ce.dispose=()=>{if(!s){s=!0,ce.releaseInstances(),e.useProgram(null),e.bindVertexArray(null),e.deleteVertexArray(j);for(let b of i)e.deleteBuffer(b);for(let b of[R,T,U])b?.dispose();for(let b of[n,ye,h,p,m,E])b&&e.deleteProgram(b.p);e.deleteTexture(x)}},ce}var Ue={};Oe(Ue,{composite:()=>xt,header:()=>ut,mesh:()=>mt,particleFragment:()=>Ze,particleVertex:()=>je,ray:()=>ge,rock:()=>ht,screen:()=>dt,sea:()=>gt,sky:()=>pt,waterVertex:()=>vt});var je=`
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
}`,Ze=`
uniform highp sampler2D surfaceDepth;
in vec4 tint;
out vec4 color;
void main(){
 vec2 v=2.*gl_PointCoord-1.;
 float r=dot(v,v);
 if(r>=1.||gl_FragCoord.z>texelFetch(surfaceDepth,ivec2(gl_FragCoord.xy),0).r+.000001)discard;
 float core=exp(-r*19.);
 color=vec4((tint.rgb*(core+.34*exp(-r*4.))+vec3(.58)*core*core)*tint.a,0.);
}`;var ut=`#version 300 es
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
`,dt=`
out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;gl_Position=vec4(p*2.-1.,1.,1.);
}`,ge=`
in vec2 uv;
out vec4 result;
vec3 direction(){return normalize(basis*vec3((uv*2.-1.)*lens,1.));}
`,pt=ge+`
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
}`,mt=`
layout(location=0) in vec4 vertex;
out vec3 pos;
flat out float material;
void main(){
 pos=vertex.xyz;material=vertex.w;
 vec3 q=transpose(basis)*(pos*vec3(1.,flip,1.)-eye);
 gl_Position=vec4(q.xy/lens,clipZ(q.z),q.z);
}`,ht=`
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
}`,vt=`out vec2 uv;
void main(){
 vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;
 uv=p;
 vec2 xy=p*2.-1.;
 float slope=xy.y*lens.y*basis[1].y+basis[2].y;
 gl_Position=vec4(xy,(far+near+2.*far*near*slope/eye.y)/(far-near),1.);
}`,gt=ge+`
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
}`,xt=ge+`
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
}`;var xe=class{tick=0;pending=0;dropped=0;constructor(r,{hz:t=60,capacity:e=3600,playback:i=null}={}){if(typeof r!="function"||!Number.isSafeInteger(t)||t<1||t>1e3||!Number.isSafeInteger(e)||e<1)throw RangeError("Invalid simulation settings");if(i!==null&&(!(i instanceof Int8Array)||i.length!==e||i.includes(-128)))throw TypeError("Invalid replay");this.step=r,this.hz=t,this.replaying=i!==null,this.tape=i?i.slice():new Int8Array(e)}get done(){return this.tick===this.tape.length}advance(r,t=0){if(!Number.isFinite(r)||r<0)throw RangeError("Invalid elapsed time");if(this.done)return 0;let e=Math.min(r,.25);this.dropped+=r-e,this.pending+=e*this.hz;let i=0;for(;this.pending>=1-1e-9&&!this.done;){if(!this.replaying){let s=typeof t=="function"?t(this.tick):t;if(!Number.isFinite(s))throw TypeError("Invalid input");this.tape[this.tick]=Math.round(Math.max(-1,Math.min(1,s))*127)}this.step(this.tape[this.tick]/127,1/this.hz,this.tick),this.tick++,i++,this.pending=Math.max(0,this.pending-1)}return i}recording(){return this.tape.slice(0,this.tick)}};function Ke(o,r,t,e,i){let s=o-t,a=r+e*s,n=Math.exp(-e*i);return[t+(s+i*a)*n,(r-e*i*a)*n]}function Qe(o,r,t,e){if(!Number.isFinite(e)||e<0)throw RangeError("Invalid radius");let i=r[0]-o[0],s=r[1]-o[1],a=r[2]-o[2],n=o[0]-t[0],d=o[1]-t[1],l=o[2]-t[2],v=i*i+s*s+a*a,c=i*n+s*d+a*l,u=n*n+d*d+l*l-e*e;if(u<=0)return 0;let m=s*l-a*d,h=a*n-i*l,p=i*d-s*n,E=v*e*e-(m*m+h*h+p*p);if(c>=0||E<0)return null;let y=u/(-c+Math.sqrt(E));return y<=1?y:null}function Je({yaw:o,pitch:r,fov:t},e,i,s){let a=J(o,r),n=Math.tan(t*.5),d=(2*i-1)*n*e,l=(1-2*s)*n,v=Math.hypot(d,l,1);return[0,1,2].map(c=>(a[c]*d+a[c+3]*l+a[c+6])/v)}function bt({center:o,extent:r},t,e,i){let s=0,a=i;for(let n=0;n<3;n++){let d=o[n]-t[n];if(Math.abs(e[n])<1e-10){if(Math.abs(d)>r[n]+1e-5)return!1;continue}let l=(d-r[n]-1e-5)/e[n],v=(d+r[n]+1e-5)/e[n];if(s=Math.max(s,Math.min(l,v)),a=Math.min(a,Math.max(l,v)),a<s)return!1}return!0}function $e(o,r,t,e=450){let i=null,s=Math.hypot(t[0],t[1],t[2]);if(!(s>0)||!Number.isFinite(s))return null;let a=t[0]/s,n=t[1]/s,d=t[2]/s,l=[a,n,d];for(let v of o){if(!bt(v,r,l,e))continue;let{vertices:c,indices:u}=v;for(let m=0;m<u.length;m+=3){let h=4*u[m],p=4*u[m+1],E=4*u[m+2],y=c[p]-c[h],x=c[p+1]-c[h+1],F=c[p+2]-c[h+2],T=c[E]-c[h],R=c[E+1]-c[h+1],B=c[E+2]-c[h+2],C=n*B-d*R,j=d*T-a*B,L=a*R-n*T,V=y*C+x*j+F*L,Z=Math.abs(y*C)+Math.abs(x*j)+Math.abs(F*L);if(Math.abs(V)<=8*Number.EPSILON*Z)continue;let G=r[0]-c[h],K=r[1]-c[h+1],M=r[2]-c[h+2],q=(C*G+j*K+L*M)/V;if(q<0||q>1)continue;let D=K*F-M*x,_=M*y-G*F,P=G*x-K*y,g=(a*D+n*_+d*P)/V;if(g<0||q+g>1)continue;let z=(T*D+R*_+B*P)/V;if(z<.08||z>=e)continue;let U=[x*B-F*R,F*T-y*B,y*R-x*T],X=Math.hypot(...U)*Math.sign(V);e=z,i={distance:z,normal:U.map(A=>A/X),material:c[h+3],point:l.map((A,W)=>r[W]+z*A)}}}return i}function et(o){if(!o.length)return null;let r=[...o].sort((e,i)=>e-i),t=o.reduce((e,i)=>e+i,0)/o.length;return{frames:o.length,fps:1e3/t,meanMs:t,p95Ms:r[Math.ceil(r.length*.95)-1]}}var be=class{scale=1;fast=0;adjust(r){return this.fast=r<17.6?this.fast+1:0,r>21?this.scale=Math.max(.55,this.scale-.1):this.fast>=3&&(this.scale=Math.min(1,this.scale+.05),this.fast=0),this.scale}},Ee=class{remainder=0;advance(r,t){let e=.016666666666666666;for(this.remainder+=Math.min(.1,r);this.remainder>=e;)t(e),this.remainder-=e}};var Et=`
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
}`;function Ne(o){return o?.length===3&&[0,1,2].every(r=>Number.isFinite(o[r])&&Number.isFinite(Math.fround(o[r])))}function tt(o,...r){return{arrayStride:16*r.length,stepMode:o,attributes:r.map((t,e)=>({shaderLocation:t,format:"float32x4",offset:e*16}))}}async function rt(o){let r=globalThis.navigator?.gpu,t=await r?.requestAdapter();if(!t)throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");let e=o.getContext("webgpu");if(!e)throw Error("WebGPU requires an unused canvas.");let i=await t.requestDevice(),s=r.getPreferredCanvasFormat(),a="depth24plus",n;try{let x=i.createShaderModule({label:"AG+ mesh shader",code:Et});n=await i.createRenderPipelineAsync({label:"AG+ opaque mesh pass",layout:"auto",vertex:{module:x,entryPoint:"vertex",buffers:[tt("vertex",0),tt("instance",1,2,3)]},fragment:{module:x,entryPoint:"fragment",targets:[{format:s}]},depthStencil:{format:a,depthWriteEnabled:!0,depthCompare:"less"}}),e.configure({device:i,format:s,alphaMode:"opaque"})}catch(x){throw i.destroy(),x}let d=new Float32Array(48),l=i.createBuffer({size:d.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),v=i.createBindGroup({layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:l}}]}),c=new Map,u,m=!1,h=!1;i.lost.then(()=>{h=!0});function p(x,F,T){let R=i.createBuffer({size:x,usage:F|GPUBufferUsage.COPY_DST});return T&&i.queue.writeBuffer(R,0,T),R}function E(x){let{vertices:F,indices:T}=x.mesh,R=p(F.byteLength,GPUBufferUsage.VERTEX,F),B=p(T.byteLength,GPUBufferUsage.INDEX,T),C=p(x.data.byteLength,GPUBufferUsage.VERTEX);return{points:R,ids:B,records:C,pages:null,destroy(){R.destroy(),B.destroy(),C.destroy()}}}function y({eye:x,yaw:F=0,pitch:T=0,fov:R=1,instances:B=[],lights:C=[],cull:j=!0}){if(m||h)throw Error(m?"Renderer disposed":"WebGPU device lost");let{width:L,height:V}=o;if(!L||!V||Math.max(L,V)>i.limits.maxTextureDimension2D)throw RangeError("Invalid drawing buffer size");if(!Ne(x)||!Number.isFinite(F)||!Number.isFinite(T)||!Number.isFinite(R)||!(R>0&&R<Math.PI))throw RangeError("Invalid camera");if(C.length>4)throw RangeError("At most four point lights");let Z=J(F,T),G=Math.tan(R*.5),K=G*L/V;if(!Number.isFinite(Math.fround(1/K))||!Number.isFinite(Math.fround(1/G)))throw RangeError("Invalid field of view");let M=he(Z,K,G);d.set(x),d[3]=C.length;for(let g=0;g<3;g++)d.set(Z.slice(g*3,g*3+3),4+g*4);d[7]=1/K,d[11]=1/G;for(let g=0;g<C.length;g++){let{position:z,radius:U,color:X}=C[g]??{};if(!Ne(z)||!Ne(X)||!Number.isFinite(U)||U<=0||!Number.isFinite(Math.fround(1/(U*U))))throw RangeError("Invalid point light");let A=16+g*8;d.set(z,A),d[A+3]=1/(U*U),d.set(X,A+4)}i.queue.writeBuffer(l,0,d),(u?.width!==L||u?.height!==V)&&(u?.destroy(),u=i.createTexture({size:[L,V],format:a,usage:GPUTextureUsage.RENDER_ATTACHMENT}));let q=new Set(B);for(let[g,z]of c)q.has(g)||(z.destroy(),c.delete(g));let D=i.createCommandEncoder(),_=D.beginRenderPass({colorAttachments:[{view:e.getCurrentTexture().createView(),clearValue:[.026,.04,.08,1],loadOp:"clear",storeOp:"store"}],depthStencilAttachment:{view:u.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});_.setPipeline(n),_.setBindGroup(0,v);let P={calls:0,possible:0,submitted:0,triangles:0,uploadedBytes:0};for(let g of B){let U=function(X,A){_.drawIndexed(g.mesh.indices.length,A,0,0,X),P.calls++,P.submitted+=A,P.triangles+=A*g.mesh.indices.length/3};if(!g.count||!g.mesh.indices.length)continue;P.possible+=g.count,c.has(g)||c.set(g,E(g));let z=c.get(g);if((!g.pages||g.pages!==z.pages)&&(i.queue.writeBuffer(z.records,0,g.data,0,g.count*12),z.pages=g.pages,P.uploadedBytes+=g.count*48),_.setVertexBuffer(0,z.points),_.setVertexBuffer(1,z.records),_.setIndexBuffer(z.ids,"uint32"),j&&g.pages){let X=0,A=0;for(let W of g.pages)ie(W,x,M,1)?(A||(X=W.start),A+=W.count):A&&(U(X,A),A=0);A&&U(X,A)}else U(0,g.count)}return _.end(),i.queue.submit([D.finish()]),P}return y.lost=i.lost,y.dispose=()=>{if(!m){m=!0;for(let x of c.values())x.destroy();c.clear(),l.destroy(),u?.destroy(),e.unconfigure(),i.destroy()}},y}function yt({eye:o,yaw:r=0,pitch:t=0,fov:e=1,time:i=0,exposure:s=1,near:a=.08,far:n=450,cull:d=!0,count:l},v,c,u){let m=l??u;if(!Number.isInteger(m)||m<1||m>u||!(v>0&&c>0&&a>0&&n>a&&s>0&&e>0&&e<Math.PI)||o?.length!==3)throw RangeError("Invalid orbital camera or draw count");let h=J(r,t),p=Math.tan(e/2),E=Float32Array.of(...o,i,...h.slice(0,3),p*v/c,...h.slice(3,6),p,...h.slice(6),c,a,n,s,m,d?1:0,0,0,0);if(!E.every(Number.isFinite))throw RangeError("Non-finite orbital camera");return E}var Tt=`
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`,wt=Tt+`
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
}`,Rt=`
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
}`,At=`
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;async function Ft(o,r,t,e){let i=await t.requestDevice(),s=!1,a=null,n,d=!1,l=null;i.lost.then(v=>{s||e?.(v.message)});try{let m=function(M,q){return i.createBuffer({size:M,usage:q})},F=function(M){return i.createShaderModule({code:M})},j=function(M,q){return i.createBindGroup({layout:M.getBindGroupLayout(0),entries:q.map((D,_)=>({binding:_,resource:D}))})},v=navigator.gpu.getPreferredCanvasFormat(),c=r.length/16,u=GPUBufferUsage;i.pushErrorScope("validation");let h=m(r.byteLength,u.STORAGE|u.COPY_DST),p=m(c*32,u.STORAGE),E=m(16,u.INDIRECT|u.STORAGE|u.COPY_DST|u.COPY_SRC),y=m(96,u.UNIFORM|u.COPY_DST),x=m(16,u.COPY_DST|u.MAP_READ);i.queue.writeBuffer(h,0,r),i.queue.writeBuffer(E,0,Uint32Array.of(4,0,0,0));let T={srcFactor:"one",dstFactor:"one",operation:"add"},[R,B,C]=await Promise.all([i.createComputePipelineAsync({layout:"auto",compute:{module:F(wt),entryPoint:"simulate"}}),...[[Rt,"sprite","shade",{format:"rgba16float",blend:{color:T,alpha:T}}],[At,"screen","film",{format:v}]].map(([M,q,D,_])=>{let P=F(M);return i.createRenderPipelineAsync({layout:"auto",vertex:{module:P,entryPoint:q},fragment:{module:P,entryPoint:D,targets:[_]},primitive:{topology:"triangle-strip"}})})]),L=j(R,[y,h,p,E].map(M=>({buffer:M}))),V=j(B,[{buffer:p}]),Z=await i.popErrorScope();if(Z)throw Error(Z.message);let G=o.getContext("webgpu");if(!G)throw Error("Cannot initialize WebGPU canvas");return G.configure({device:i,format:v,alphaMode:"opaque"}),{backend:"WebGPU",draw:(M,q)=>{(!a||a.width!==o.width||a.height!==o.height)&&(a?.destroy(),a=i.createTexture({size:[o.width,o.height],format:"rgba16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),n=j(C,[a.createView()])),i.queue.writeBuffer(y,0,M);let D=i.createCommandEncoder();D.clearBuffer(E,4,4);let _=D.beginComputePass();_.setPipeline(R),_.setBindGroup(0,L),_.dispatchWorkgroups(Math.ceil(M[19]/128)),_.end();function P(z,U,X,A){let W=D.beginRenderPass({colorAttachments:[{view:z,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});W.setPipeline(U),W.setBindGroup(0,X),A?W.drawIndirect(E,0):W.draw(3),W.end()}P(a.createView(),B,V,!0),P(G.getCurrentTexture().createView(),C,n,!1);let g=q&&!d;if(g&&D.copyBufferToBuffer(E,0,x,0,16),i.queue.submit([D.finish()]),g)return d=!0,x.mapAsync(GPUMapMode.READ).then(()=>(l=new Uint32Array(x.getMappedRange())[1],x.unmap(),l)).finally(()=>{d=!1})},visible:()=>l,idle:()=>i.queue.onSubmittedWorkDone(),dispose(){s=!0,G.unconfigure(),a?.destroy(),i.destroy()}}}catch(v){throw s=!0,i.destroy(),v}}function _t(o,r){let t=o.getContext("webgl2",{antialias:!1,alpha:!1});if(!t)throw Error("WebGL2 unavailable");let e=!!t.getExtension("EXT_color_buffer_float"),i=[];function s(p,E){let y=t.createProgram();for(let[x,F]of[[t.VERTEX_SHADER,p],[t.FRAGMENT_SHADER,E]]){let T=t.createShader(x);if(t.shaderSource(T,`#version 300 es
precision highp float;
`+F),t.compileShader(T),!t.getShaderParameter(T,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(T));t.attachShader(y,T),t.deleteShader(T)}if(t.linkProgram(y),!t.getProgramParameter(y,t.LINK_STATUS))throw Error(t.getProgramInfoLog(y));return i.push(y),y}let a=s(`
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
 }`),d=t.createVertexArray(),l=t.createBuffer(),v=t.createFramebuffer(),c=t.createTexture(),u=t.getUniformLocation(a,"f[0]");t.bindVertexArray(d),t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,r,t.STATIC_DRAW);for(let p=0;p<4;p++)t.enableVertexAttribArray(p),t.vertexAttribPointer(p,4,t.FLOAT,!1,64,16*p),t.vertexAttribDivisor(p,0);t.bindVertexArray(null);let m,h;return{backend:"WebGL2",visible:()=>null,idle:async()=>t.finish(),draw(p){if(t.bindFramebuffer(t.FRAMEBUFFER,v),(m!==o.width||h!==o.height)&&(m=o.width,h=o.height,t.bindTexture(t.TEXTURE_2D,c),t.texImage2D(t.TEXTURE_2D,0,e?t.RGBA16F:t.RGBA8,m,h,0,t.RGBA,e?t.HALF_FLOAT:t.UNSIGNED_BYTE,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,c,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Incomplete star buffer");t.bindTexture(t.TEXTURE_2D,null),t.viewport(0,0,m,h),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE),t.useProgram(a),t.bindVertexArray(d),t.uniform4fv(u,p),t.drawArrays(t.POINTS,0,p[19]),t.disable(t.BLEND),t.bindVertexArray(null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindTexture(t.TEXTURE_2D,c),t.useProgram(n),t.drawArrays(t.TRIANGLES,0,3)},dispose(){for(let p of i)t.deleteProgram(p);t.deleteBuffer(l),t.deleteVertexArray(d),t.deleteFramebuffer(v),t.deleteTexture(c)}}}async function ot(o,r,{backend:t="auto",onLost:e}={}){if(!(r instanceof Float32Array)||r.length<16||r.length%16||r.length>16*1048576)throw RangeError("Expected 1 to 1,048,576 records of 16 floats");if(!["auto","webgpu","webgl2"].includes(t))throw RangeError("Unknown backend");let i,s=null,a=!1;if(t!=="webgl2")try{let n=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!n)throw Error("WebGPU adapter unavailable");i=await Ft(o,r,n,e)}catch(n){if(t==="webgpu")throw n;s=n.message}return i??=_t(o,r),{backend:i.backend,fallbackReason:s,visible:i.visible,idle:i.idle,draw(n,d=!1){if(a)throw Error("Renderer disposed");let l=yt(n,o.width,o.height,r.length/16);return i.draw(l,d)},dispose(){a||(a=!0,i.dispose())}}}function Mt(o,r=[]){return Ye(o,r,Ue)}return lt(zt);})();
