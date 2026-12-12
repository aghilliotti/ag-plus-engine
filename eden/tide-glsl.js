// Inserted in the common EDEN programs only for the flooded observatory.
// Lens bobbing and visibility use the same mask as the grove.
export const tideVertex = `
if(m==29) {
  vec4 q=rotations[gl_InstanceID];
  p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);
  n+=2.*cross(q.xyz,cross(q.xyz,n)+q.w*n);
  p+=lights[gl_InstanceID].xyz;
} else if(m==20) {
  float a=.037*uTime;
  mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
  p.xy=turn*(p.xy-vec2(0.,11.))+vec2(0.,11.);
  n.xy=turn*n.xy;
} else if(m>=21 && m<=24) {
  if((uPearls & (1<<(m-21)))!=0){gl_Position=vec4(2,2,2,1);return;}
  p.y+=.115*sin(uTime*1.55+id);
} else if(m==25) {
  vec3 phase=uTime*vec3(.67,.86,.49)+pos.zxy*1.61;
  p+=vec3(.14,.19,.14)*sin(phase);
} else if(m==19) {
  float spray=smoothstep(.62,.81,b.r);
  p.y+=.076*spray*sin(p.x*4.+p.z*5.+uTime*6.);
} else if(m==28 && mask!=7) {
  gl_Position=vec4(2,2,2,1);return;
}
`;

export const tideMaterial = `
float edge=pow(1.-clamp(dot(N,v),0.,1.),3.);
if(m==29) {
  float spokes=cos(8.*atan(local.x,local.z+.00001));
  if(b.r>.95) {
    float wick=1.-smoothstep(.01,.14,abs(local.y-.235));
    float ribs=smoothstep(.82,.98,spokes);
    float scallop=abs(local.y-.25)+.04*spokes;
    float lattice=1.-smoothstep(.003,.016,abs(scallop-.12));
    c=mix(vec3(2.9,.31,.022),vec3(8.,3.04,.57),wick)
      * (1.-.96*max(ribs,lattice))*(.94+.06*sin(6.4*uTime+3.*p.x));
  } else {
    float gilding=smoothstep(.965,1.,abs(spokes));
    vec3 enamel=mix(b,vec3(.75,.31,.056),gilding);
    c=enamel*(.23+.82*edge+.53*max(0.,N.y))
      + agDirect(enamel,.87,.25,N,v,light)*lit*shadow;
    c+=enamel*max(0.,dot(reflect(-v,N),normalize(vec3(-.6,.35,.5))))*1.3;
    c+=vec3(.24,.062,.006)*(1.-smoothstep(.12,.24,abs(local.y-.25)));
  }
} else if(m==19) {
  // Two speeds of stretched noise and a turbulent collision zone at the foot.
  vec2 fall=vec2(p.x+p.z,p.y+uTime*4.7);
  float ribbons=noiseAt(fall*vec2(.051,.0027));
  float mist=noiseAt(vec2(fall.x*.011,fall.y*.007+uTime*.017));
  float crest=smoothstep(.62,.81,b.r);
  float foam=max(crest,1.-smoothstep(.08,1.55,p.y+.82*(mist-.45)));
  float streak=smoothstep(.29,.89,.66*ribbons+.34*mist);
  vec3 sheet=mix(vec3(.046,.25,.28),b*1.42,streak);
  c=mix(sheet,vec3(.82,.98,1.02)*(.6+.67*mist),foam);
  c*=vec3(.55,.72,.86)+shadow*vec3(.98,.77,.49);
  c+=vec3(1.,.86,.58)*(edge*.23+pow(streak,6.)*.46+crest*.26)*(.42+shadow);
} else if(m==26) {
  // Split limestone, tide marks, and algae in the splash zone.
  vec4 pores=texture(biome,(p.xz+vec2(.73,.62)*p.y)*.26);
  float moss=smoothstep(.52,.77,pores.a+.1*N.y);
  float wet=1.-smoothstep(.18,1.75,p.y+.8*(pat-.5));
  c*=mix(vec3(.56,.84,.61),vec3(1.05,1.,.93),1.-moss);
  c*=.54+.76*pores.b;
  c=mix(c,c*vec3(.32,.57,.62)+vec3(.013,.037,.042),wet);
  c+=b*vec3(.09,.12,.09)*max(0.,-N.y);
  c+=vec3(.04,.21,.18)*wet*pow(max(0.,sin(13.*p.y+st.x*3.+pat*9.+2.*uTime)),8.);
} else if(m==20) {
  vec3 mirror=reflect(-v,N);
  float glint=pow(max(0.,dot(mirror,light)),26.);
  float high=smoothstep(-.18,.65,mirror.y);
  c=agDirect(b,1.,.24,N,v,light)*lit*shadow
    + b*(.23+.71*high+1.18*edge+3.4*glint);
  c+=vec3(.02,.084,.096)*(1.-high);
} else if(m>=7 && m<=9) {
  // Blue-green enamel, sun gold, and a hot inner optic share one visibility id.
  if(b.r>.94) {
    float facing=clamp(dot(v,N),0.,1.);
    float heart=smoothstep(.51,1.,facing);
    float halo=1.-smoothstep(.0,.065,abs(facing-.58));
    float swirl=.5+.5*sin(N.y*13.+N.x*5.+uTime*1.7+2.*sin(N.z*7.));
    c=mix(vec3(.6,.086,.003),b*3.68,heart*heart)
      +vec3(1.5,.52,.016)*(halo+.24*swirl+1.13*edge);
  }
  else c=b*(.46+1.9*edge+.53*abs(dot(N,light)))
      +agDirect(b,.86,.19,N,v,light)*lit+vec3(.055,.12,.1)*edge;
} else if(m>=21 && m<=24) {
  float band=dot(v,N)*6.+uTime*.74+p.y*5.;
  vec3 nacre=.72+.26*cos(vec3(.14,2.1,4.2)+band);
  vec3 studio=normalize(vec3(-.5,.82,.39));
  float gloss=pow(max(0.,dot(reflect(-v,N),studio)),18.);
  c=b*nacre*(.31+1.4*max(0.,dot(N,studio))+3.65*edge)
    +vec3(.021,.055,.21)+vec3(.96,.92,1.)*gloss*4.;
} else if(m==25) {
  c=b*(.62+3.9*pow(.5+.5*sin(2.3*uTime+local.x*3.4+local.z),3.));
} else if(m==27 || m==28) {
  float wave=.5+.5*cos(length(p.xz-vec2(0.,-4.))*9.-uTime*3.);
  c=b*(mask==7 ? 1.52+wave*1.58 : .33+wave*.41);
}
`;

// Project an inlaid chart onto the submerged floor, keeping reflection and
// refraction in the existing single water pass. Fade fine marks at a distance.
export const tideBed = `
vec2 floorPos=p.xz+.075*w+d.xz*(.34/max(.38,-d.y));
vec2 center=floorPos-vec2(0.,-4.);
float chart=length(center);
float detailWeight=1.-smoothstep(7.,20.,t);
vec2 grid=abs(fract(floorPos*1.86)-.5);
float seam=smoothstep(.43,.495,max(grid.x,grid.y));
float path=min(abs(center.x),abs(center.y));
float paved=1.-smoothstep(1.36,1.7,path);
float band=1.-smoothstep(.033,.092,abs(path-1.21));
float dial=1.-smoothstep(.042,.09,abs(chart-3.26));
float inlay=max(band,dial);
bed=mix(bed,vec3(.034,.21,.172)*(.41+.85*s)*(1.-.46*seam),paved*detailWeight);
bed+=vec3(.33,.188,.054)*inlay*detailWeight*(.45+s);
#ifndef AG_FAST
vec2 lensUV=texture(noiseMap,floorPos*.0042+uTime*.0018).xy;
float caustic=1.-smoothstep(.014,.081,abs(lensUV.x+.4*lensUV.y-.69));
bed+=vec3(.09,.24,.19)*caustic*detailWeight*(.18+.82*s);
#endif
for(int j=0;j<3;j++) {
  if((mask & (1<<j))!=0)continue;
  vec2 delta=p.xz-(j==0?vec2(-18.,8.):j==1?vec2(17.,5.):vec2(0.,-17.));
  bed+=vec3(1.36,.61,.07)/(.8+dot(delta,delta)*2.2);
}
if(mask==7)bed+=vec3(.25,1.,.81)/(1.+chart*chart*.6);
`;

// Evaluate expensive wave terms only inside the local pool of each lamp.
// The same solved positions drive the hulls, the reflected pass and water.
export const tideRipples = `
float scatter=0., foam=0.;
for(int j=0;j<lampCount;j++){
  vec2 delta=p.xz-lights[j].xz;
  float d2=dot(delta,delta);
  if(d2<5.76) {
    float radius=sqrt(d2);
    float speed=lights[j].w;
    float edge=1.-smoothstep(.42,2.4,radius);
    float wave=sin(18.*radius-4.7*uTime+float(j));
    w+=delta/max(radius,.02)*edge*(.18+speed*.8)*wave;
    scatter+=edge*(.47+.19*wave)/(.36+d2*2.9);
    foam+=speed*edge*max(0.,wave-.42);
  }
}
`;
