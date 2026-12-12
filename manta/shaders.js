export const common = `#version 300 es
precision highp float;
uniform mat3 camera;
uniform vec3 eye;
uniform vec2 lens;
uniform float time;
uniform float wire,offset;
vec4 project(vec3 p){
 vec3 q=transpose(camera)*(p-eye);
 return vec4(q.xy/lens+vec2(2.*offset*q.z,0.),q.z*1.002-.2,q.z);
}
float rand(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);
}
float caustic(vec2 p,float t){
 p=mat2(.82,.57,-.57,.82)*p;
 p+=.68*sin(p.yx*1.7+.53*t+vec2(.1,2.));
 p+=.33*sin(p.yx*3.2-.65*t);
 float a=sin(p.x*2.+t*.78)+cos(p.y*2.-t*.47)+.63*sin(p.x+p.y*2.9-t*.39);
 return pow(max(.0,1.-abs(a)*.78),4.);
}
`;
export const screen = `void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,1.,1.);
}`;
export const sea = `
uniform vec2 size;
out vec4 outColor;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec2 p=(uv-.5)*2.;
 vec2 q=vec2(p.x*lens.x/lens.y,p.y);
 vec2 sun=vec2(.46,1.36);
 float d=distance(q,sun);
 vec3 c=mix(vec3(.003,.022,.065),vec3(.016,.395,.495),pow(uv.y,1.56));
 float t=time*.23+eye.x*.4;
 vec2 water=vec2(q.x/(2.32-q.y),3./(2.32-q.y));
 float w=noise(water*vec2(8.,37.)+t*.4)+.5*noise(water*vec2(14.,95.)-t*.56);
 float surface=smoothstep(.46,1.25,q.y+.12*w);
 c+=vec3(.12,.64,.61)*surface*w;
 float a=atan(q.x-sun.x,sun.y-q.y);
 float shaft=pow(noise(vec2(a*16.+t*.16,t*.13)),3.)+.36*pow(noise(vec2(a*51.-t*.2,t*.4)),3.);
 shaft+=.14*noise(vec2(a*176.+t,t*.47));
 c+=vec3(.32,.95,.92)*shaft*exp(-d*1.36);
 c+=vec3(.25,.59,.51)*exp(-d*1.46);
 c+=vec3(.78,.85,.74)*exp(-d*d*3.);
 // Distant reef ridges in several depth bands.
 for(int k=0;k<3;k++){
 float f=float(k);
 float x=q.x+f*44.+eye.x*.09*f;
 float reef=.54*noise(vec2(x*2.,f))+.19*noise(vec2(x*7.,f))+.11*noise(vec2(x*30.,f))+.045*noise(vec2(x*90.,f));
 float edge=-1.38-f*.22+reef+.28*abs(q.x);
 c=mix(c,vec3(.005,.11,.18)*(1.-.39*f),.63*(1.-smoothstep(edge-.014,edge+.015,q.y)));
 }
 c*=1.-.20*dot(p,p);
 c+=vec3((rand(gl_FragCoord.xy)-.5)/190.);
 outColor=vec4(c,1.);
}`;
export const body = `
layout(location=0)in vec3 aPosition;
layout(location=1)in vec4 aData;
layout(location=2)in vec3 aRig;
uniform mat4 skin[29];
out vec3 pos;
out vec3 rest;
out vec4 data;
void main(){
 mat4 m=skin[int(aRig.x)]*(1.-aRig.z)+skin[int(aRig.y)]*aRig.z;
 pos=(m*vec4(aPosition,1.)).xyz;
 rest=aPosition;
 data=aData;
 gl_Position=project(pos);
}`;
export const skin = `
in vec3 pos;
in vec3 rest;
in vec4 data;
out vec4 color;
float spots(vec2 p,float scale,float radius,float threshold){
 vec2 cell=floor(p*scale),delta=fract(p*scale)-.5;
 float r=rand(cell);
 delta+=vec2(rand(cell+19.),rand(cell+41.))*.57-.285;
 float aa=clamp(length(fwidth(p*scale)),.01,.2);
 return smoothstep(threshold,threshold+.16,r)*(1.-smoothstep(radius*.5,radius+aa,length(delta)));
}
void main(){
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 v=normalize(eye-pos);
 if(dot(n,v)<0.)n=-n;
 vec3 light=normalize(vec3(-.45,.81,-.28));
 float diff=max(0.,dot(light,n));
 float rim=pow(1.-abs(dot(n,v)),2.4);
 float spec=pow(max(0.,dot(n,normalize(light+v))),28.);
 vec2 q=vec2(abs(rest.x),rest.z);
 float u=data.z,f=data.w;
 float dorsal=smoothstep(-.14,.02,data.y);
 float s=caustic(pos.xz*1.9,time);
 float cloud=noise(q*4.8)+.56*noise(q*12.)+.14*noise(q*47.);
 vec3 c=mix(vec3(.012,.052,.143),vec3(.024,.31,.41),cloud*.78);
 c+=vec3(.125,.06,.26)*smoothstep(.65,1.,u);
 if(data.x<.5){
 float ribs=abs(sin(54.*q.x+4.*q.y+3.*q.y*q.y+cloud));
 c*=.78+.22*ribs;
 float mark=abs(f-.14-.24*sin(u*5.4+.36)+.05*cloud);
 float shoulder=(1.-smoothstep(.02,.16,mark))*smoothstep(.16,.71,q.x)*(1.-smoothstep(.43,.79,u));
 float mantle=exp(-abs(f-.27-.37*pow(u,1.21))*11.)*smoothstep(.2,.64,q.x);
 c+=shoulder*vec3(.14,.31,.37)+mantle*vec3(.048,.135,.21);
 float waves=exp(-abs(f-.65-.14*sin(u*12.+cloud)) *18.);
 c+=waves*vec3(.012,.068,.15);
 float stars=spots(q,8.5,.135,.54)+.48*spots(q,22.,.086,.66);
 float glow=spots(q,5.,.15,.29)*mantle;
 c+=(stars*(.26+.78*mantle)+glow)*vec3(.5,1.,1.);
 c+=vec3(.07,.65,.87)*(.35+.65*cloud)*(exp(-f*70.)+.65*exp((f-1.)*58.));
 c+=vec3(.27,.62,.88)*smoothstep(.88,1.,u);
 }
 c=mix(vec3(.29,.59,.6),c,dorsal);
 c*=.56+.67*diff;
 c+=diff*vec3(.14,.36,.4)*s;
 c+=vec3(.047,.245,.32)*rim+.16*spec*vec3(.31,.83,1.);
 if(data.x>1.5)c=vec3(.003,.013,.036)+rim*vec3(.03,.19,.29)+spec*.1;
 if(data.x>2.5)c=vec3(.91,.64,.21);
 if(data.x>3.5)c=vec3(.9,1.,1.);
 c=mix(c,vec3(.028,.19,.27),smoothstep(7.,14.,distance(pos,eye))*.6);
 c=mix(c,c*.32,wire);
 color=vec4(c,1.);
}`;
export const mote = `
out float shine;
void main(){
 float i=float(gl_VertexID);
 float a=rand(vec2(i,1.)),b=rand(vec2(i,2.)),c=rand(vec2(i,3.));
 vec3 p=vec3(a*19.-9.5,mod(b*14.+time*(.025+.06*c),14.)-7.,c*18.-10.);
 p.x+=.14*sin(time*.45+i);
 gl_Position=project(p);
 gl_PointSize=clamp(10./max(.1,gl_Position.w),1.,6.);
 shine=(.06+.36*rand(vec2(i,4.)))*(.65+.35*sin(time*1.44+i));
}`;
export const sparkle = `
in float shine;
out vec4 color;
void main(){
 float r=length(2.*gl_PointCoord-1.);
 color=vec4(vec3(.64,1.,1.)*max(0.,1.-r)*shine,0.);
}`;
export const joint = `
layout(location=0) in vec3 p;
void main(){gl_Position=project(p);gl_PointSize=8.;}`;
export const bone = `
out vec4 color;
void main(){color=vec4(1.,.76,.35,1.);}`;
