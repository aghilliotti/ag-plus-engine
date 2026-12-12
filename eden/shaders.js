import { radianceGLSL } from "../src/radiance.js";
import { flight } from "./rays.js";
import { sky } from "./sky.js";
const base = `#version 300 es
precision highp float;
uniform float uTime,uCharge,flip,elapsed;
uniform int mask;
uniform vec3 eye;
uniform mat3 view;
uniform vec2 fov,px;
uniform sampler2D tex,noiseMap;
uniform highp sampler2DShadow shadowMap;
const vec3 light=normalize(vec3(.36,.46,-1.));
vec3 shadowCoord(vec3 p){
 vec3 x=normalize(cross(light,vec3(0,1,0)));
 return (p+vec3(0,0,3))*mat3(x,cross(x,light),-light)/vec3(36.,36.,70.);
}
vec4 project(vec3 p){
 vec3 q=(p*vec3(1,flip,1)-eye)*view;
 return vec4(q.xy/fov,q.z*1.001-.10,q.z);
}
vec4 encode(vec3 c){return vec4(sqrt(max(vec3(0),c)*.125),1);}
vec3 decode(vec2 uv){vec3 c=texture(tex,uv).rgb;return c*c*8.;}
float noiseAt(vec2 uv){return texture(noiseMap,uv).x;}
`;
export const full =
  base +
  `
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,.99999,1);}`;
const screen =
  base +
  `
in vec2 uv;out vec4 color;
vec3 ray(){return normalize(view*vec3((uv*2.-1.)*fov,1.))*vec3(1,flip,1);}`;
export const background =
  screen +
  sky +
  `
void main(){color=encode(skyColor(ray()));}`;
const attr = `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 tint;
layout(location=3) in float sway;
layout(location=4) in float id;`;
export const depth =
  base +
  attr +
  `
void main(){gl_Position=id>=6.?vec4(2,2,2,1):vec4(shadowCoord(pos),1);}`;
export const blank = base + `void main(){}`;
export const vertex =
  base +
  attr +
  `
${flight}
out vec3 p,n,b;flat out int m;
void main(){
 p=pos;n=norm;b=tint;m=int(id);
 if(m>=10){if(mask!=7){gl_Position=vec4(2,2,2,1);return;}p=fly(pos,m,elapsed);}else if(m>=7){
 if((mask & (1<<(m-7)))!=0){gl_Position=vec4(2,2,2,1);return;}
 p.y+=.1*sin(uTime*1.8+id);
 }
 p.x+=sway*(.64*sin(uTime*1.3+pos.z+pos.x*.8)+.32*sin(2.1*uTime+pos.y));
 gl_Position=project(p);
}`;
const shade = `
float sun(vec3 p){
 vec3 q=shadowCoord(p)*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.499)return .55;
 q.z-=.00062;
 return .25*(texture(shadowMap,q+vec3(.0004,.0001,0))+texture(shadowMap,q-vec3(.0004,.0001,0))+texture(shadowMap,q+vec3(.0001,-.0004,0))+texture(shadowMap,q-vec3(.0001,-.0004,0)));
}
vec3 haze(vec3 c,float dist,vec3 rd){
 float s=pow(max(0.,dot(rd,light)),6.);
 vec3 fog=mix(vec3(.09,.26,.3)+vec3(.40,.23,.085)*s,vec3(.17,.11,.36),uCharge);
 return mix(c,fog,1.-exp(-.012*max(0.,dist-2.)));
}`;
export const material =
  base +
  radianceGLSL +
  shade +
  `
in vec3 p,n,b;flat in int m;
out vec4 color;
void main(){
 if(flip<0.&&p.y<0.)discard;
 vec3 v=eye*vec3(1,flip,1)-p;float dist=length(v);v/=dist;
 vec3 N=normalize(n);if(dot(v,N)<0.)N=-N;
 vec2 st=p.xz+p.y*vec2(.43,1.3);
 vec3 grain=texture(noiseMap,st*.17).xyz-.5;
 float pat=noiseAt(st*.032)*.6+noiseAt(st*.003)*.4;
 float metal=m==5?1.:0.;
 vec3 albedo=b*(.58+.8*pat);
 if(m<=1||m==4)N=normalize(N+grain*.31);
 float shadow=sun(p+N*.018);
 vec3 lit=mix(vec3(6.8,4.95,2.75),vec3(1.35,1.45,3.7),uCharge);
 vec3 diffuse=albedo*mix(vec3(.12,.19,.23),vec3(.51,.71,.87),.5+.5*N.y);
 vec3 c=diffuse*(.55+.45*smoothstep(-.05,1.2,p.y));
 c+=agDirect(albedo,metal,m==5?.23:(m==2?.39:.52+grain.x*.31),N,v,light)*shadow*lit;
 if(m==2)c+=albedo*shadow*lit*(.22+.48*pow(max(0.,dot(-v,light)),4.))*(.35+abs(dot(N,light)));
 if(m==3)c=b*2.2;
 if(m>=6)c=b*(m==6?1.7+uCharge*4.:4.)*(1.+.2*sin(uTime*3.+p.y*4.));
 if(m==5)c+=b*pow(1.-max(0.,dot(v,N)),3.)*.7;
 if(m>=10)c=b*.78+diffuse*.32;
 float rim=length(vec2(p.x,p.y-5.))-5.;
 c+=vec3(.046,.24,.41)*uCharge*exp(-.37*abs(p.z+12.)-.33*abs(rim));
 color=encode(haze(c,dist,-v));
}`;
export const water =
  screen +
  shade +
  `
void main(){
 vec3 d=ray();if(d.y>=-.001)discard;
 float t=-eye.y/d.y;vec3 p=eye+t*d;
 if(t>40.)discard;
 vec4 clip=project(p);gl_FragDepth=.5+.5*clip.z/clip.w;
 vec2 a=p.xz*vec2(.012,.028);
 vec2 w=(texture(noiseMap,a+uTime*.004).xy+texture(noiseMap,a*2.61-uTime*.007).xy-1.);
 float r=distance(eye.xz,p.xz);
 w+=.42*cos(r*13.-uTime*6.)*exp(-r*.66)*normalize(p.xz-eye.xz+vec2(.0001));
 vec3 n=normalize(vec3(.055*w.x,1,.078*w.y));
 float f=.07+.93*pow(1.-clamp(dot(-d,n),0.,1.),3.2);
 vec3 refl=decode(clamp(uv+w*vec2(.011,.032)*min(1.,6./t),.001,.999));
 float s=sun(p);
 vec3 bed=mix(vec3(.009,.055,.062),vec3(.024,.29,.235),s)*(.7+noiseAt(p.xz*.02)*.6);
 vec3 c=mix(bed,refl,min(.96,.23+f)) + vec3(5,3,1)*s*pow(max(0.,dot(reflect(d,n),light)),310.);
 color=encode(c);
}`;
export const post =
  screen +
  radianceGLSL +
  `
void main(){
 vec3 c=decode(uv);
 vec3 q=light*view;
 vec2 dest=.5+.5*q.xy/max(.01,q.z)/fov;
 vec3 halo=vec3(0);float shafts=0.;
 for(int i=0;i<12;i++){
 float j=float(i)+.5;vec2 o=vec2(cos(j*2.4),sin(j*2.4))*j*.0035;
 vec3 t=decode(uv+o*vec2(fov.y/fov.x,1.));
 halo+=max(t-.72,0.);
 shafts+=smoothstep(.82,2.5,decode(mix(uv,dest,j*.039)).r);
 }
 c+=halo*.022+vec3(.015,.009,.003)*shafts*smoothstep(.4,.8,q.z)*(1.-uCharge);
 c*=1.-1.12*dot(uv-.5,uv-.5);
 color=vec4(agDisplay(c*1.04)+(noiseAt(gl_FragCoord.xy/256.)-.5)*.016,1.);
}`;

export const pollenVertex =
  base +
  `
out float shimmer;
float h(float x){return fract(sin(x*37.19)*4431.895);}
void main(){
 float i=float(gl_VertexID)+7.;
 vec3 p=vec3(h(i)*10.-5.,h(i+81.)*5.2,h(i+331.)*23.-13.);
 float a=uTime*(.34+h(i+4.)*.52)+i;
 p+=vec3(.47*sin(a),.34*cos(a*1.3),.28*sin(2.*a));
 gl_Position=project(p);
 gl_PointSize=clamp((.24+.6*h(i+16.))*px.y*.14/max(.01,gl_Position.w),2.,px.y*.034);
 shimmer=(.18+.82*pow(.5+.5*sin(a*3.),3.))*smoothstep(.2,1.3,gl_Position.w);
}`;
export const pollenFragment =
  base +
  `
in float shimmer;out vec4 color;
void main(){
 float d=length(gl_PointCoord-.5);
 float k=exp(-14.*d)+.18*exp(-20.*d*d);
 color=vec4(mix(vec3(1.,.79,.35),vec3(.21,.9,1.),uCharge)*shimmer*k,0.);
}`;
