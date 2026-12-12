export const common = `#version 300 es
precision highp float;
uniform mat3 camera;
uniform vec3 eye;
uniform vec2 lens;
uniform float time;
uniform float wire,offset;
uniform vec3 pulse;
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
float beams(float a,float t) {
 float v=noise(vec2(12.*a+t*.17,t*.13));
 float w=noise(vec2(52.*a-t*.16,t*.26));
 return v*v*v+.53*w*w+.18*noise(vec2(170.*a+t,t*.47));
}
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec2 p=(uv-.5)*2.;
 vec2 q=vec2(p.x*lens.x/lens.y,p.y);
 float t=time*.26+eye.x*.38;
 vec2 sun=vec2(.46,1.33);
 float d=distance(q,sun);
 float shaft=beams(atan(q.x-sun.x,sun.y-q.y),t);
 vec3 c=mix(vec3(.008,.042,.135),vec3(.01,.46,.61),pow(uv.y,1.25));
 vec2 water=vec2(q.x,2.8)/(1.7-q.y);
 float w=noise(water*vec2(5.,12.)+t*.4);
 water+=.035*w;
 w+=.53*noise(water*vec2(13.,34.)-t*.56)+.19*noise(water*vec2(32.,69.)+t);
 float surface=smoothstep(.48,1.23,q.y+.12*w);
 c+=vec3(.23,.69,.62)*surface*(w*w*.68-.16);
 c+=vec3(.21,.55,.44)*exp(-d*1.59);
 c+=vec3(1.,.84,.69)*exp(-d*d*3.);
 // Receding sand waves. Horizon sinks as the camera dives under the animal.
 float h=-q.y-.58-.95*camera[2].y;
 if(h>.0) {
   vec2 floorUV=vec2(q.x,1.8)/(h+.35)+vec2(eye.x*.23,time*.32);
   float dunes=noise(floorUV*1.5);
   float ridges=sin(54.*floorUV.y+3.*floorUV.x+dunes*9.);
   float light=caustic(floorUV*1.72,time)+.4*caustic(floorUV*2.95,-time*.7);
   float shade=exp(-4.*dot(q*vec2(.73,1.9)+vec2(-offset*2.,1.24),q*vec2(.73,1.9)+vec2(-offset*2.,1.24)));
   vec3 sand=vec3(.035,.38,.45)*(.54+.39*dunes+.043*ridges)+vec3(.27,.61,.51)*light*.62;
   sand*=.68+.6*shaft-.52*shade;
   c=mix(c,sand,smoothstep(.02,.68,h));
 }
 // Staggered canyon walls catch a rim of sunlight.
 for(int k=0;k<3;k++){
   float f=float(k);
   float x=q.x+f*44.+eye.x*(.025+.025*f);
   float rough=noise(vec2(x*27.,f))+.52*noise(vec2(x*90.,f))+.28*noise(vec2(x*192.,f));
   float reef=.43*noise(vec2(x*2.,f))+.17*noise(vec2(x*7.,f))+.119*rough;
   float edge=-1.17-f*.23+reef+.48*abs(q.x)/min(1.,lens.x/lens.y)+.58*(camera[2].y+.5);
   float depth=edge-q.y;
   float rock=noise(vec2(x*13.,q.y*9.))+.34*noise(vec2(x*55.,q.y*39.));
   vec3 wall=mix(vec3(.003,.16,.25),vec3(.003,.016,.063),f*.5);
   wall+=vec3(.023,.163,.143)*exp(-max(depth,0.)*6.)*rock*(.4+rough);
   c=mix(c,wall,(.72+.13*f)*smoothstep(-.009,.009,depth));
 }
 c+=vec3(.44,1.,.94)*shaft*exp(-d*1.27);
 c*=1.-.23*dot(p,p);
 c+=vec3((rand(gl_FragCoord.xy)-.5)/146.);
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
 vec3 c=mix(vec3(.008,.014,.094),vec3(.044,.215,.405),cloud*.72);
 c+=vec3(.185,.05,.29)*smoothstep(.65,1.,u);
 if(data.x<.5){
 float ribs=abs(sin(54.*q.x+4.*q.y+3.*q.y*q.y+cloud));
 c*=.78+.22*ribs;
 float mark=abs(f-.14-.24*sin(u*5.4+.36)+.05*cloud);
 float shoulder=(1.-smoothstep(.02,.16,mark))*smoothstep(.16,.71,q.x)*(1.-smoothstep(.43,.79,u));
 float mantle=exp(-abs(f-.27-.37*pow(u,1.21))*11.)*smoothstep(.2,.64,q.x);
 c+=shoulder*vec3(.24,.52,.58)+mantle*vec3(.048,.135,.21);
 float waves=exp(-abs(f-.65-.14*sin(u*12.+cloud)) *18.);
 c+=waves*vec3(.012,.068,.15);
 float stars=spots(q,8.5,.135,.54)+.48*spots(q,22.,.086,.66);
 float glow=spots(q,5.,.15,.29)*mantle;
 float flash=exp(-abs(q.x-4.*pulse.z)*5.)*step(.001,pulse.z);
 float flecks=stars*(.31+.78*mantle)+glow;
 c+=flecks*vec3(.59,1.,1.)*(1.+flash*2.);
 c+=vec3(.07,.59,.72)*flash*(.45+mantle);
 // Amber photophores follow the leading edge.
 float line=f-.056-.035*sin(u*11.+cloud);
 float beads=pow(.5+.5*cos(72.*q.x+cloud),3.);
 c+=vec3(1.,.49,.115)*exp(-abs(line)*49.)*(.24+1.65*beads)*smoothstep(.46,.96,q.x);
 c+=vec3(.07,.65,.87)*(.35+.65*cloud)*(exp(-f*70.)+.65*exp((f-1.)*58.));
 c+=vec3(.27,.62,.88)*smoothstep(.88,1.,u);
 }
 c=mix(vec3(.29,.59,.6),c,dorsal);
 c*=.56+.67*diff;
 c+=diff*vec3(.19,.45,.5)*s;
 c+=vec3(.24,.56,.59)*pow(max(0.,dot(n,normalize(vec3(.16,.36,-.92)))),4.)*diff;
 c+=vec3(.104,.54,.62)*rim+.54*spec*vec3(.54,.91,1.);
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
 gl_PointSize=clamp(19./max(.1,gl_Position.w),1.,16.);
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

// A pair of schools follows closed paths through the canyon. Each fish
// flexes its tail independently and steers away from a disturbance.
export const shoal = `
uniform float cycle;
out vec3 tint;
void main(){
 const vec2 fish[15]=vec2[](
 vec2(.62,0),vec2(-.02,.21),vec2(-.42,0),
 vec2(.62,0),vec2(-.02,-.17),vec2(-.42,0),
 vec2(-.35,0),vec2(-.68,.18),vec2(-.68,-.18),
 vec2(.07,.11),vec2(-.18,.28),vec2(-.14,.1),
 vec2(.05,-.12),vec2(-.19,-.24),vec2(-.17,-.08));
 float id=float(gl_InstanceID);
 float a=rand(vec2(id,5.)),b=rand(vec2(id,8.)),z=rand(vec2(id,1.));
 float side=id<43.?-1.:1.;
 vec2 center=vec2(side*(1.13+.82*(a-.5)),side*.24+.14+(b-.5)*.35);
 center+=vec2(.18*cos(cycle+a),.087*sin(cycle+2.*a))+vec2(eye.x*.045,0.);
 float aspect=lens.x/lens.y;
 float portrait=1.-smoothstep(.55,1.45,aspect);
 center.x*=min(1.,aspect*.59);
 center.y+=portrait*side*.31;
 vec2 delta=center-pulse.xy;
 center+=delta/max(.1,length(delta))*pulse.z*exp(-pulse.z*2.-length(delta)*1.1)*2.;
 vec2 v=fish[gl_VertexID];
 v.x+=min(v.x,0.)*.24*sin(6.*cycle+31.*z);
 v.x*=-side;
 v.y+=v.x*(.38*sin(cycle+2.*a)+.09*cos(z*56.));
 center+=v*(.024+.06*z*z)*(1.-.48*portrait);
 gl_Position=vec4(center.x*lens.y/lens.x,center.y,.996,1.);
 tint=mix(vec3(.058,.36,.43),vec3(.002,.066,.142),z)*(.9+.22*side);
 tint+=vec3(.24,.46,.36)*max(0.,v.y)*(.5+.5*sin(cycle*3.+a*38.));
}`;
export const silhouette = `
in vec3 tint;
out vec4 color;
void main(){color=vec4(tint,1.);}`;
