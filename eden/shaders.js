import { lanternCount } from "./lanterns.js";
import { tideVertex, tideMaterial, tideBed, tideRipples } from "./tide-glsl.js";
import { weather, stormSky, rain } from "./weather.js";
import { biomeGLSL } from "../src/biome.js";
import { ocean } from "./ocean.js";
import { radianceGLSL } from "../src/radiance.js";
import { flight } from "./rays.js";
import { sky } from "./sky.js";
const base = `#version 300 es
precision highp float;precision highp int;
uniform float uTime,uCharge,flip,elapsed;
// Cloud coverage, rainfall, elapsed seconds and daylight.
uniform vec4 agWeather;
uniform int mask,uPearls;
#ifdef AG_TIDE
const float uTide=1.;
const int lampCount=${lanternCount};
uniform vec4 lights[lampCount],rotations[lampCount];
#else
const float uTide=0.;
#endif
uniform float uFlight,uBoost,indirect;
uniform vec3 origin,steps[4];
uniform sampler2D flux;
vec3 extent(){return mix(vec3(36,36,70),vec3(210,210,420),uFlight);}

uniform vec3 eye;
uniform mat3 view;
uniform vec2 fov,px;
uniform sampler2D tex,noiseMap;
uniform highp sampler2DShadow shadowMap;
const vec3 light=normalize(vec3(.36,.46,-1.));
vec3 shadowCoord(vec3 p){
 vec3 x=normalize(cross(light,vec3(0,1,0)));
 return (p-origin)*mat3(x,cross(x,light),-light)/extent();
}
vec4 project(vec3 p){
 vec3 q=(p*vec3(1,flip,1)-eye)*view;
 return vec4(q.xy/fov,q.z*1.00024-.10,q.z);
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
// Low clouds occupy a horizontal sheet below the high cirrus. Evaluate its
// optical depth in world coordinates, both from the eye and toward the sun.
// The two broad octaves also drive shadows, without another shadow texture.
const banks = `
vec2 agCloudUV(vec3 P,vec3 D){
 float scale=mix(1.,5.,uFlight);
 vec2 hit=P.xz+D.xz*max(0.,49.*scale-P.y)/max(.07,D.y);
 return (hit/(26.*scale)+vec2(.047,-.019)*agWeather.z+vec2(7.23,24.61))/256.;
}
float agDensity(vec2 q){
 float a=textureLod(noiseMap,q,0.).r;
 #ifndef AG_FAST
 float b=textureLod(noiseMap,mat2(1.8,1.14,-1.14,1.8)*q,0.).g;
 a=mix(a,b,.32);
 #endif
 return a-.87+.68*agWeather.x;
}
float agTransmission(vec3 P){
 if(agWeather.x<=0.)return 1.;
 float depth=agDensity(agCloudUV(P,light));
 float occlusion=smoothstep(-.12,.22,depth)*smoothstep(0.,.28,agWeather.x);
 return 1.-occlusion*(.56+.22*agWeather.y);
}
`;
// Composite in front of the planet but behind distant ridges. Keep the
// original high clouds visible through breaks in the low deck.
const cloudSky = `
vec3 agCloudLight(vec3 c,vec3 d){
 if(agWeather.x<=0.||d.y<=.055)return c;
 vec2 q=agCloudUV(eye*vec3(1.,flip,1.),d);
 float depth=agDensity(q);
 #ifndef AG_FAST
 vec2 drift=vec2(.00031,.00014)*agWeather.z;
 depth+=.16*(textureLod(noiseMap,q*5.4+drift,0.).b-.5);
 depth+=.075*(textureLod(noiseMap,q*12.7+drift,0.).a-.5);
 #endif
 float mass=max(0.,depth+.085);
 float alpha=(1.-exp(-mass*6.8))*smoothstep(.055,.22,d.y)*smoothstep(0.,.28,agWeather.x);
 float forward=pow(clamp(dot(d,light),0.,1.),14.);
 float sunward=textureLod(noiseMap,q+light.xz*(.39/256.),0.).r;
 float rim=exp(-max(0.,mass+.33*(sunward-.5))*5.5);
 vec3 fill=mix(vec3(.26,.38,.49),vec3(.053,.092,.16),smoothstep(.02,.55,mass));
 vec3 silver=vec3(1.46,1.16,.83)*(.64+2.35*forward)*rim;
 vec3 bank=fill+silver*(1.-.63*agWeather.y);
 bank=mix(vec3(.079,.065,.16)+.13*bank,bank,agWeather.w*(1.-uCharge));
 return mix(c,bank,alpha);
}
`;
const weatherSky = sky
  .replace("c=skyClouds(c,d,glare);", "c=agCloudLight(skyClouds(c,d,glare),d);")
  .replace("c=skyPlanet(c,rd);", "c=agCloudLight(skyPlanet(c,rd),rd);");
export const background =
  screen +
  banks +
  cloudSky +
  weatherSky +
  weather +
  stormSky +
  `
void main(){color=encode(uStorm>0.?stormSky(ray()):skyColor(ray()));}`;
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
out vec3 reflected;
void main(){
 reflected=clamp(tint,0.,1.)*abs(dot(normalize(norm),light));
 gl_Position=(id>=6.&&id<15.)||id==16.||id==17.||(id>=20.&&id<=25.)||id==27.||id==28.?vec4(2,2,2,1):vec4(shadowCoord(pos),1);
}`;
export const blank =
  base +
  `in vec3 reflected;out vec4 rgbz;void main(){rgbz=vec4(sqrt(reflected),gl_FragCoord.z);}`;
export const vertex =
  base +
  attr +
  `
${flight}
out vec3 p,n,b,local;flat out int m;
void main(){
 p=pos;local=pos;n=norm;b=tint;m=int(id);
 #ifdef AG_TIDE
 {
 ${tideVertex}
 }
 #endif
 if(m>=10&&m<=14){if(mask!=7){gl_Position=vec4(2,2,2,1);return;}p=fly(pos,m,elapsed);}else if(m>=7&&m<=9){
 if((mask & (1<<(m-7)))!=0){gl_Position=vec4(2,2,2,1);return;}
 p.y+=.1*sin(uTime*1.8+id);
 }
 p.x+=sway*(.64*sin(uTime*1.3+pos.z+pos.x*.8)+.32*sin(2.1*uTime+pos.y));
 if(m==2&&uFlight<.5){
 vec2 offset=p.xz-eye.xz;
 p.xz+=normalize(offset+.0001)*max(0.,1.45-length(offset))*min(.7,abs(sway)*10.)*(1.-smoothstep(1.,2.6,p.y));
 }
 gl_Position=project(p);
}`;
const shade =
  banks +
  weather +
  `
float sun(vec3 p){
 vec3 q=shadowCoord(p)*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.499)return .55;
 q.z-=.00062;
 return .25*(texture(shadowMap,q+vec3(.0004,.0001,0))+texture(shadowMap,q-vec3(.0004,.0001,0))+texture(shadowMap,q+vec3(.0001,-.0004,0))+texture(shadowMap,q-vec3(.0001,-.0004,0)));
}
vec3 haze(vec3 c,float dist,vec3 rd){
 if(uStorm>0.){
   float depth=exp(-mix(.033,.009,uFlight)*max(0.,dist-5.));
   return mix(squall(rd),c,depth*(1.-smoothstep(155.,255.,dist)));
 }
 float s=pow(max(0.,dot(rd,light)),6.);
 if(uFlight>.5){
 vec3 air=vec3(.22,.41,.56)+vec3(.20,.13,.05)*s;
 return mix(c,air,1.-exp(-.0050*max(0.,dist-8.))*(1.-smoothstep(155.,255.,dist)));
 }
 vec3 fog=mix(vec3(.09,.26,.3)+vec3(.40,.23,.085)*s,vec3(.17,.11,.36),uCharge);
 #ifdef AG_TIDE
 fog=mix(vec3(.044,.164,.19)+vec3(.43,.232,.067)*s,vec3(.13,.081,.34),uCharge);
 return mix(c,fog,1.-exp(-.010*max(0.,dist-5.)));
 #else
 return mix(c,fog,1.-exp(-.012*max(0.,dist-2.)));
 #endif
}`;
export const material =
  base +
  radianceGLSL +
  shade +
  `
${biomeGLSL}
in vec3 p,n,b,local;flat in int m;
// Gather an approximate single diffuse bounce from the sun's reflective shadow map.
vec3 bounce(vec3 P,vec3 N){
 vec3 x=normalize(cross(light,vec3(0,1,0)));
 mat3 axes=mat3(x,cross(x,light),-light);
 vec3 q=shadowCoord(P)*.5+.5;
 vec3 sum=vec3(0);
 for(int i=0;i<9;i++){
  float f=float(i)+.5;
  vec2 o=vec2(cos(f*2.4),sin(f*2.4))*.036*sqrt(f);
  vec2 tc=q.xy+o;
  if(any(greaterThan(abs(tc-.5),vec2(.498))))continue;
  vec4 hit=texture(flux,tc);
  vec3 delta=axes*(vec3(o,hit.a-q.z)*extent());
  float d=length(delta);
  sum+=hit.rgb*hit.rgb*max(0.,dot(delta,N)/max(.01,d))/(1.+.3*d*d);
 }
 return sum*.38;
}
out vec4 color;
void main(){
 #ifndef OPAQUE
 if(flip<0.&&p.y<0.)discard;
 #endif
 vec3 v=eye*vec3(1,flip,1)-p;float dist=length(v);v/=dist;
 #ifndef OPAQUE
 if(uFlight>.5&&dist>195.&&(dist>262.||noiseAt(gl_FragCoord.xy/256.)<smoothstep(195.,262.,dist)))discard;
 #endif
 vec3 N=normalize(n);if(dot(v,N)<0.)N=-N;
 vec2 st=p.xz+p.y*vec2(.43,1.3);
 vec3 grain=texture(noiseMap,st*.17).xyz-.5;
 float pat=noiseAt(st*.032)*.6+noiseAt(st*.003)*.4;
 float metal=m==5?1.:0.;
 vec3 albedo=b*(.58+.8*pat);
 float rough=.51;
 #ifdef AG_FAST
 vec2 pair=texture(biome,st*.24).ra;
 albedo*=.65+.65*pair.x;
 rough=.34+.26*pair.y;
 #else
 detail(m,local,N,albedo,rough);
 #endif
 if(m==19)albedo*=1.1+.85*noiseAt(vec2(p.x+p.z,p.y*.055+uTime*.52)*.085);
 #ifdef AG_FAST
 vec3 lookup=shadowCoord(p+N*.018)*.5+.5;
 lookup.z-=.00062;
 float shadow=texture(shadowMap,lookup);
 #else
 float shadow=sun(p+N*.018);
 #endif
 vec3 lit=mix(vec3(6.8,4.95,2.75),vec3(1.35,1.45,3.7),uCharge);
 if(uStorm>0.){
   float wet=.52+.32*max(0.,N.y);
   rough=mix(rough,.13,wet);
   lit=vec3(2.6,1.26,.57)+ion()*2.;
   albedo*=vec3(.57,.73,.83);
 }
 // Rain collects on upward-facing surfaces. The noise already sampled
 // for albedo breaks the film into dry islands and runoff.
 float film=0.;
 if(agWeather.y>0.&&(m<=2||m==4||m==15)){
   float pool=smoothstep(.23,.91,N.y+.37*(pat-.5));
   film=agWeather.y*(.26+.74*pool)*clamp(.91+.43*grain.z,.52,1.);
   albedo*=mix(vec3(1.),vec3(.59,.69,.74),film);
   rough=mix(rough,min(rough,m==2?.19:.12),film);
 }
 lit*=agTransmission(p);
 vec3 diffuse=albedo*mix(vec3(.12,.19,.23),vec3(.51,.71,.87),.5+.5*N.y);
 vec3 c=diffuse*(.55+.45*smoothstep(-.05,1.2,p.y));
 c+=agDirect(albedo,metal,rough,N,v,light)*shadow*lit;
 if(m==2)c+=albedo*shadow*lit*(.22+.48*pow(max(0.,dot(-v,light)),4.))*(.35+abs(dot(N,light)));
 #ifndef AG_FAST
 if(film>0.){
   float grazing=1.-clamp(dot(v,N),0.,1.);
   float skyView=smoothstep(-.12,.68,reflect(-v,N).y);
   vec3 overcast=mix(vec3(.06,.09,.22),vec3(.42,.61,.78),agWeather.w);
   c+=film*skyView*overcast*(.035+.57*pow(grazing,5.));
 }
 #endif
 if(m==3)c=b*2.2;
 if(m>=6&&m<=9)c=b*(m==6?1.7+uCharge*4.:4.)*(1.+.2*sin(uTime*3.+p.y*4.));
 if(m==5)c+=b*pow(1.-max(0.,dot(v,N)),3.)*.7;
 if(m>=10&&m<=14)c=b*.78+diffuse*.32;
 if(m==16||m==17)c=b*(1.+.27*sin(p.z+uTime*4.));
 if(m==19)c+=albedo*.68;
 #ifndef AG_FAST
 if(indirect>.5&&flip>0.&&dist<48.&&m!=16&&m!=17)c+=albedo*bounce(p,N)*lit*(1.-smoothstep(29.,48.,dist));
 if(uFlight<.5&&uTide<.5&&indirect>.5){
 for(int i=0;i<3;i++){
 if((mask&(1<<i))!=0)continue;
 vec3 ls=(i==0?vec3(-2.4,1.05,5.):i==1?vec3(2.6,1.05,0.):vec3(-1.6,1.05,-5.))-p;
 c+=albedo*vec3(3.,1.35,.32)*max(0.,dot(normalize(ls),N))/(.3+dot(ls,ls));
 }
 }
 #endif
 float rim=length(vec2(p.x,p.y-5.))-5.;
 if(uTide<.5)c+=vec3(.046,.24,.41)*uCharge*exp(-.37*abs(p.z+12.)-.33*abs(rim));
 if(uStorm>0. && m!=16 && m!=17 && (m<6||m>14)){
   float fresnel=pow(1.-clamp(dot(v,N),0.,1.),4.);
   c*=vec3(.58,.72,.87);
   c+=albedo*ion()*(.48+.44*N.y);
   c+=squall(reflect(-v,N))*(.04+.46*fresnel)*max(0.,N.y+.18);
 }
 #ifdef AG_TIDE
 {
 ${tideMaterial}
 }
 #endif
 color=encode(haze(c,dist,-v));if(flip<0.&&uFlight>.5)color.a=clamp(p.y*.2,0.,1.);
}`;
// Remove discard from the opaque grove pass so hardware can reject hidden fragments early.
export const opaque = material.replace(
  "#version 300 es",
  "#version 300 es\n#define OPAQUE",
);
export const water =
  screen +
  shade +
  ocean.replace(
    "float shadow=mix(sun(p),.85,smoothstep(60.,135.,t));",
    "float shadow=mix(sun(p),.85,smoothstep(60.,135.,t))*agTransmission(p);",
  ) +
  `
void main(){
 vec3 d=ray();if(d.y>=-.001)discard;
 float t=-eye.y/d.y;vec3 p=eye+t*d;
 if(t>mix(40.+uTide*42.,410.,uFlight))discard;
 vec4 clip=project(p);gl_FragDepth=.5+.5*clip.z/clip.w;
 if(uFlight>.5){
   vec3 sea=oceanColor(p,d,uv,t);
   if(uStorm>0.){
     float glint=pow(max(0.,dot(reflect(d,vec3(0,1,0)),normalize(vec3(boltX(),.22,-1.)))),72.);
     sea*=vec3(.28,.44,.58);
     sea+=ion()*(.018+glint*(.12+.9*noiseAt(p.xz*.02)));
     sea=mix(sea,squall(d),smoothstep(55.,295.,t));
   }
   color=encode(sea);return;
 }
 vec2 a=p.xz*vec2(.012,.028);
 vec2 w=(texture(noiseMap,a+uTime*.004).xy+texture(noiseMap,a*2.61-uTime*.007).xy-1.);
 for(int i=0;i<4;i++){
 float age=uTime-steps[i].z;
 vec2 dv=p.xz-steps[i].xy;float diff=length(dv)-age*1.55;
 w+=normalize(dv+.0001)*.61*sin(diff*27.)*exp(-10.*abs(diff)-age*1.22);
 }
 float r=distance(eye.xz,p.xz);
 w+=.42*cos(r*13.-uTime*6.)*exp(-r*.66)*normalize(p.xz-eye.xz+vec2(.0001));
 #ifdef AG_TIDE
 // A light breeze crosses the current. Fade short waves with distance.
 vec2 wind=vec2(.008,-.0021)*uTime;
 vec2 ripples=(texture(noiseMap,p.xz*vec2(.027,.093)+wind).xy-.5);
 w=.49*w+(.53-.35*smoothstep(2.,18.,t))*ripples;
 ${tideRipples}
 w.y+=.16*sin(1.9*p.x+4.4*p.z+uTime*1.4);
 w+=vec2(.05,.13)*sin(2.3*p.x-5.4*p.z+uTime*2.1+w.y);
 #endif
 #ifndef AG_FAST
 // Expand a short-lived capillary ring at each seeded impact. The gradient
 // perturbs both the reflection and the sun lobe, fading before aliasing.
 if(agWeather.y>0.&&t<15.){
   vec2 cellUV=p.xz*2.45;
   vec3 drop=textureLod(noiseMap,(floor(cellUV)+.5)/256.,0.).rgb;
   vec2 radial=fract(cellUV)-.5-.35*(drop.xy-.5);
   float age=fract(agWeather.z*1.81+drop.z);
   float phase=length(radial)-.29*age;
   float wave=sin(phase*79.)*exp(-abs(phase)*29.);
   float fade=agWeather.y*age*(1.-age)*(1.-smoothstep(4.,15.,t));
   w+=3.8*fade*wave*radial/max(.01,length(radial));
 }
 #endif
 vec3 n=normalize(vec3(.055*w.x,1,.078*w.y));
 float f=.07+.93*pow(1.-clamp(dot(-d,n),0.,1.),3.2);
 vec3 refl=decode(clamp(uv+w*vec2(.011,.032)*min(1.,6./t),.001,.999));
 float s=sun(p)*agTransmission(p);
 vec3 bed=mix(vec3(.009,.055,.062),vec3(.024,.29,.235),s)*(.7+noiseAt(p.xz*.02)*.6);
 #ifdef AG_TIDE
 {
 ${tideBed}
 }
 float ndl=max(0.,dot(reflect(d,n),light));
 bed*=vec3(.54,.84,.94);
 vec3 c=mix(bed,refl*vec3(.92,1.,1.04),min(.97,.19+f));
 c+=vec3(1.42,.39,.038)*scatter+vec3(.52,1.25,1.4)*foam;
 c+=vec3(6.4,3.72,1.43)*s*pow(ndl,412.)*(1.-uCharge);
 c=mix(c,vec3(.055,.17,.19),smoothstep(32.,84.,t)*.34);
 #else
 vec3 c=mix(bed,refl,min(.96,.23+f)) + vec3(5,3,1)*s*pow(max(0.,dot(reflect(d,n),light)),310.);
 #endif
 color=encode(uStorm>0.?c*vec3(.45,.7,.88)+ion()*.035:c);
}`;
export const post =
  screen +
  weather +
  // Preserve the lightning clock. Ordinary rain follows the weather clock,
  // which can be frozen independently for reduced motion.
  rain.replaceAll("uTime", "(uStorm>0.?uTime:agWeather.z)") +
  radianceGLSL +
  `
void main(){
 vec3 c=decode(uv);
 vec3 q=light*view;
 vec2 dest=.5+.5*q.xy/max(.01,q.z)/fov;
 vec3 halo=vec3(0);float shafts=0.;
 #ifdef AG_FAST
 const int taps=4;
 #else
 const int taps=12;
 #endif
 for(int i=0;i<taps;i++){
 float j=(float(i)+.5)*(12./float(taps));vec2 o=vec2(cos(j*2.4),sin(j*2.4))*j*.0035;
 vec3 t=decode(uv+o*vec2(fov.y/fov.x,1.));
 halo+=max(t-.72,0.);
 shafts+=smoothstep(.82,2.5,decode(mix(uv,dest,j*.039)).r);
 }
 halo*=12./float(taps);shafts*=12./float(taps);
 c+=halo*.014+vec3(.015,.009,.003)*shafts*(1.-.8*uFlight)*smoothstep(.4,.8,q.z)*(1.-uCharge);
 if(uBoost>.05){
 vec2 r=uv-.5;float intensity=uBoost*smoothstep(.2,.64,length(r));
 c=mix(c,(decode(uv-.028*r)+decode(uv-.056*r)+decode(uv-.084*r))/3.,intensity*.68);
 }
 if(uStorm>0.)c=gradeStorm(c);
 else if(agWeather.y>0.){
   vec2 screenPos=(uv-.5)*vec2(px.x/px.y,1.);
   c+=agWeather.y*streaks(screenPos,1.)*vec3(.18,.29,.39);
 }
 #ifdef AG_TIDE
 // Filmic split toning. Retain warm highlights against cool water shadows.
 // Increase local contrast around the sunlit arch and blue-hour reflections.
 c=max(vec3(0.),c-vec3(.018,.024,.021));
 c*=mix(vec3(.71,.80,.88),vec3(1.09,1.053,1.),smoothstep(.025,.6,c.g));
 float luma=dot(c,vec3(.2126,.7152,.0722));
 c*=mix(vec3(.87,.974,1.035),vec3(1.10,1.015,.91),smoothstep(.045,.48,luma)*(1.-uCharge));
 c=mix(vec3(luma),c,1.09);
 #endif
 c*=1.-1.24*dot(uv-.5,uv-.5);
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
 if(uTide>.5)p=vec3(h(i)*50.-25.,h(i+81.)*8.,h(i+331.)*44.-22.);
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
