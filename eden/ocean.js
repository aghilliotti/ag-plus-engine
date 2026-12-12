// Linear radiance returned before the common tone mapping pass. The two
// crossed swell systems keep a world-space phase as the pilot passes over.
export const ocean = `
vec3 oceanColor(vec3 p,vec3 d,vec2 uv,float t){
    vec2 q=p.xz;
    float time=mod(uTime,7200.);
    mat2 rot=mat2(.8,.6,-.6,.8);
    vec2 r=rot*q;
    vec2 swell=vec2(.042,.02)*cos(dot(q,vec2(.59,.28))-time*2.43)
              +vec2(-.014,.024)*cos(dot(q,vec2(-.62,1.06))-time*3.34);
    vec2 warp=texture(noiseMap,r*.00033+time*.00018).xy-.5;
    vec2 v=r+warp*1.8;
    vec2 chop=texture(noiseMap,v*vec2(.002,.0043)+vec2(.001,-.0027)*time).xy-.5;
    vec2 ripples=texture(noiseMap,(q+.23*chop)*vec2(.009,.022)+vec2(-.004,.008)*time).zw-.5;
    vec2 fine=texture(noiseMap,(rot*r+.05*ripples)*vec2(.041,.077)-vec2(.019,.023)*time).xy-.5;
    vec2 slope=swell+.071*chop+.096*ripples+.092*fine;
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    // Broken reef seen through varying water depths. The two drifting
    // interference bands only contribute in shallow, sunlit patches.
    float reef=texture(noiseMap,q*.000105+warp*.006).y*.68
              +texture(noiseMap,q*.00078).w*.21
              +texture(noiseMap,q*.0023).x*.11;
    float shelf=smoothstep(.28,.73,reef);
    vec2 cells=texture(noiseMap,(rot*v+.79*chop+.14*ripples)*.0068+time*.00083).xz;
    float focal=abs(cells.x+cells.y-1.)*2.87;
    float caustic=(1.-smoothstep(.02,.21,focal))*(1.-smoothstep(24.,75.,t));
    vec3 bed=mix(vec3(.003,.046,.098),vec3(.013,.34,.316),shelf);
    bed+=vec3(.13,.23,.145)*smoothstep(.63,.91,reef);
    bed*=.86+warp.x*.31+.43*caustic*shelf;
    // Alpha holds height on the reflected bank. Divide by the eye-ray
    // elevation to estimate the water distance to that bank.
    float elevation=texture(tex,uv).a;
    float gap=5.*elevation/max(.16,-d.y);
    float shelfGlow=1.-smoothstep(.1,4.,gap);
    float shadow=mix(sun(p),.85,smoothstep(60.,135.,t));
    bed+=vec3(.027,.25,.20)*shelfGlow;
    bed*=mix(vec3(.35,.54,.63),vec3(1.),shadow);
    float angle=clamp(dot(-d,n),0.,1.);
    float fresnel=.024+.976*pow(1.-angle,5.);
    vec2 offset=slope*vec2(.18,.49)*mix(.22,1.,smoothstep(.04,.36,-d.y));
    vec3 reflected=decode(clamp(uv+offset,.001,.999));
    // Approximate sun disc filtered by a rough specular lobe.
    vec3 h=normalize(light-d);
    float nh=clamp(dot(n,h),0.,1.);
    float a=.016+.037*smoothstep(20.,130.,t);
    float lobe=a*a/pow(max(.00001,1.-nh*nh*(1.-a*a)),2.);
    vec3 c=mix(bed,reflected,fresnel);
    c+=vec3(1.,.79,.51)*min(9.,lobe*.033)*shadow;
    float edge=gap+.22*chop.y+.08*ripples.x;
    float wake=.56+.25*sin(2.6*time+q.x*.66+q.y*.83);
    float lace=1.-smoothstep(.06,.28,abs(edge-wake));
    float foam=(.88*(1.-smoothstep(.09,1.15,edge))+.35*lace)*
               smoothstep(-.29,.27,chop.x+ripples.y+fine.x);
    c=mix(c,vec3(.62,.83,.92)*(.65+.53*shadow),min(1.,foam));
    float glare=pow(max(0.,dot(light,d)),13.);
    vec3 distanceColor=vec3(.23,.37,.44)+vec3(.46,.29,.12)*glare;
    return mix(c,distanceColor,1.-exp(-.0038*max(0.,t-18.)));
}
`;
