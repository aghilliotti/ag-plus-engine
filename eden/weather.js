// Shared lightning clock. A single soft pulse per cell illuminates sky, rock,
// rain and ocean together. Reduced-motion mode (0.5) has no pulse or streaks.
export const weather = `
#ifdef AG_STORM
uniform float uStorm;
#else
const float uStorm=0.;
#endif
float cell(){return floor((uTime+2.4)/6.7);}
float discharge(){
 if(uStorm<.75)return 0.;
 float phase=mod(uTime+2.4,6.7)-3.1;
 return exp(-abs(phase)*(phase>0.?4.:15.));
}
vec3 ion(){return vec3(.32,.56,1.05)*discharge();}
float boltX(){return mix(-.34,.37,mod(cell(),2.))+.05*sin(3.83*cell());}
vec3 squall(vec3 d){
 float lo=pow(max(0.,dot(d,normalize(vec3(.47,.13,-1.)))),14.);
 return vec3(.071,.136,.192)+vec3(.49,.156,.042)*lo+ion()*.27;
}
`;

// High anvil and low scud drift at different speeds. Noise is sampled at a
// fixed mip for consistent density in the main view and its reflection.
export const stormSky = `
float fray(vec2 p) {
 mat2 m=mat2(1.62,1.29,-1.29,1.62);
 float f=.51*textureLod(noiseMap,p/256.,0.).r;
 p=m*p+2.3;
 f+=.27*textureLod(noiseMap,p/256.,0.).g;
 p=m*p+7.7;
 f+=.14*textureLod(noiseMap,p/256.,0.).b;
 return f+.08*textureLod(noiseMap,m*p/256.,0.).a;
}
float strike(float y,float seed){
 vec2 v=vec2(seed,y*9.);
 return .16*(skyNoise(v)-.5)+.053*(skyNoise(v*4.)-.5)+.021*(skyNoise(v*13.)-.5);
}
vec3 stormSky(vec3 d){
 vec2 heading=normalize(d.xz+vec2(.0001));
 float h=max(0.,d.y);
 vec2 q=d.xz/(h+.19)+eye.xz*.001;
 float t=uTime*.044;
 float top=fray(q*2.2+vec2(t,3.2));
 float base=fray(q*4.3+vec2(t*3.,-t)+top);
 float core=pow(max(0.,dot(d,normalize(vec3(.47,.14,-1.)))),29.);
 float density=.70*top+.3*base+.15*h;
 float cover=smoothstep(.29,.59,density);
 vec3 cloud=mix(vec3(.16,.255,.34),vec3(.009,.019,.04),cover);
 cloud+=vec3(1.36,.48,.124)*core*(1.2-cover)*(1.-smoothstep(.15,.42,h));
 cloud+=vec3(.22,.16,.17)*exp(-abs(density-.38)*30.)*core;
 float shaft=fray(heading*vec2(34.,6.)+vec2(t,h*1.5));
 cloud+=vec3(.55,.25,.112)*core*shaft*shaft*(1.-smoothstep(.15,.48,h));
 vec3 c=mix(squall(d),cloud,smoothstep(.02,.23,h));
 if(discharge()>.001 && d.z<-.1){
   vec2 a=d.xy/-d.z;
   float x=a.x-boltX();
   float channel=strike(a.y,5.7+cell());
   float mainGap=abs(x-channel);
   float forkGap=abs(x-channel-.62*(.33-a.y)-.38*strike(a.y,34.+cell()));
   float fork=exp(-240.*forkGap)*smoothstep(.11,.24,a.y)*(1.-smoothstep(.30,.34,a.y));
   float bolt=exp(-335.*mainGap)*6.+.75*exp(-60.*mainGap)+fork;
   c+=ion()*((.33+.94*base)*exp(-6.*abs(x))+
      bolt*smoothstep(.04,.18,a.y)*(1.-smoothstep(.43,.69,a.y)));
 }
 // Dark ridgelines silhouette the rain curtain.
 if(d.y<.48){
  for(int i=0;i<3;i++){
   float k=float(i);
   vec2 v=heading*(7.+k*3.)+34.*k;
   float peak=.024+.33*fray(v)*(.58+.65*abs(heading.x))*(1.-.24*k);
   float mountain=1.-smoothstep(peak-.002,peak+.002,d.y);
   vec3 rock=mix(vec3(.008,.025,.047),squall(d),.63-.24*k+.18*exp(-16.*h));
   c=mix(c,rock,mountain);
  }
 }
 return c;
}
`;

export const rain = `
float streaks(vec2 p,float layer){
 // Perspective stretch and crosswind, in screen-height units.
 p.x-=p.y*(.23+.06*sin(.74*uTime)+.47*p.x*uFlight);
 p*=vec2(105.,8.)*layer;
 p.y+=uTime*(9.+layer*3.+3.*uBoost);
 p.y+=fract(floor(p.x)*.61803)*10.;
 vec2 seed=textureLod(noiseMap,(floor(p)+.5)/256.,0.).rg;
 vec2 d=fract(p)-vec2(.2+.6*seed.x,.5);
 float feather=max(.035,55.*layer/px.y);
 float line=1.-smoothstep(.0,feather,abs(d.x));
 return max(0.,1.-3.*abs(d.y))*line*smoothstep(.8,1.,seed.y)*min(1.,.08/feather);
}
vec3 gradeStorm(vec3 c){
 vec2 p=(uv-.5)*vec2(px.x/px.y,1.);
 float drops=0.;
 if(uStorm>.75)drops=.53*streaks(p,1.65)+streaks(p,1.);
 float luma=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(luma),c,1.07);
 c+=vec3(.004,.009,.013)*exp(-luma*7.);
 c+=drops*(vec3(.26,.4,.53)+ion());
 return c;
}
`;
