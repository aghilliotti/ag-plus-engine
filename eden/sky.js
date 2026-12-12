// HDR sky radiance, shared by the sky and its reflected view.
export const sky = `
float skyHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float skyNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(skyHash(i), skyHash(i+vec2(1,0)), f.x),
               mix(skyHash(i+vec2(0,1)), skyHash(i+1.), f.x), f.y);
}
float skyMist(vec2 p) {
    mat2 r = mat2(1.64,1.27,-1.27,1.64);
    float n = .535*skyNoise(p);
    p=r*p+7.;
    n += .266*skyNoise(p);
    p=r*p+17.;
    n += .133*skyNoise(p);
    return n+.066*skyNoise(r*p+5.);
}
vec3 skyPlanet(vec3 c, vec3 d) {
    vec3 axis = normalize(vec3(-.035,.196,-1.));
    if (dot(axis,d)<.942) return c;
    vec3 right = normalize(cross(axis,vec3(0,1,0)));
    vec3 up = cross(right,axis);
    vec2 p = vec2(dot(d,right),dot(d,up))/.133;
    p = mat2(.927,-.375,.375,.927)*p;
    float r2 = dot(p,p);
    float air = smoothstep(.025,.315,d.y);
    float charge = clamp(uCharge,0.,1.);
    // Light skims the limb. The shadow hemisphere retains a blue haze.
    if (r2<1.03) {
        float z = sqrt(max(0.,1.-r2));
        vec3 n = vec3(p,z);
        float l = dot(n,normalize(vec3(.97,.38,-.48)));
        float lat = p.y + .083*z + .02*skyNoise(p*7.);
        float bands = skyNoise(vec2(p.x*3.,lat*32.))*.18+
                      skyNoise(vec2(p.x*8.,lat*110.))*.07;
        vec3 lit = mix(vec3(2.65,1.93,1.37),vec3(1.,1.87,2.6),charge);
        vec3 dark = mix(c*vec3(.08,.19,.32),vec3(.009,.017,.067),charge);
        vec3 surface = dark + lit*(.76+bands)*pow(max(0.,l),.59);
        surface += lit*exp(-z*6.)*(.16+.73*max(0.,l));
        c=mix(c,surface,(1.-smoothstep(.976,1.03,r2))*mix(.72+.27*air,1.,charge));
    }
    // Rings behind the disc disappear along the far half of the ellipse.
    float ring = length(p*vec2(1.,5.8));
    if (ring>1.14 && ring<2.15 && (p.y<0. || r2>1.)) {
        float alpha=smoothstep(1.14,1.47,ring)*(1.-smoothstep(1.84,2.15,ring));
        alpha *= .63+.23*sin(19.*ring)+.13*cos(28.*ring);
        alpha *= smoothstep(.0,.036,abs(ring-1.74));
        c = mix(c,mix(vec3(2.6,1.68,1.07),vec3(.61,1.28,2.42),charge),
                alpha*(.46+.39*air));
    }
    return c;
}
// Sample a bank of cumulus in a shallow atmospheric shell. Each sample
// integrates optical depth and estimates illumination toward the sun.
float skyDensity(vec2 p){
    mat2 m=mat2(1.6,1.22,-1.22,1.6);
    float n=.49*textureLod(noiseMap,p/256.,0.).x;
    p=m*p+14.;
    n+=.26*textureLod(noiseMap,p/256.,0.).y;
    p=m*p+39.;
    n+=.13*textureLod(noiseMap,p/256.,0.).w;
    return n+.072*textureLod(noiseMap,m*p/256.,0.).z+.048*textureLod(noiseMap,m*m*p/256.,0.).x;
}
vec3 skyClouds(vec3 c,vec3 d,float glare){
    if(d.y<.008)return c;
    float scale=1./sqrt(d.y*d.y+.015);
    vec2 origin=eye.xz*.0011+vec2(24.82,15.66)+vec2(.006,-.002)*uTime;
    vec3 sum=vec3(0.);
    float visibility=1.;
    #ifdef AG_FAST
    const int slices=2;
    #else
    const int slices=6;
    #endif
    for(int i=0;i<slices;i++){
        float h=(float(i)+.5)/float(slices);
        vec2 u=origin+d.xz*scale*(1.86+.18*h);
        float n=skyDensity(u+vec2(.07,-.13)*h);
        float shape=n-.564+.025*(textureLod(noiseMap,u*.13,0.).x-.5)-.32*(h-.37)*(h-.37);
        if(shape>.0){
            float side=textureLod(noiseMap,(u+light.xz*.49)/256.,0.).x;
            float transmit=exp(-max(0.,shape+.096*(side-.5))*10.4*(1.-h));
            float alpha=1.-exp(-shape*scale*(8.1/float(slices)));
            vec3 ambient=mix(vec3(.078,.127,.199),vec3(.31,.43,.58),h);
            vec3 lit=ambient+vec3(1.15,.98,.82)*transmit*(.72+glare*1.4);
            sum+=lit*alpha*visibility;
            visibility*=1.-alpha;
        }
    }
    return mix(c,sum+c*visibility,smoothstep(.008,.134,d.y));
}
vec3 skyFlight(vec3 d){
    float y=max(0.,d.y);
    float ds=max(0.,1.-dot(d,light));
    float glare=exp(-ds*13.);
    if(d.y<=-.008)return vec3(.23,.37,.44)+vec3(.46,.29,.12)*glare;
    vec3 horizon=vec3(.42,.68,.9)+vec3(.68,.44,.22)*glare;
    vec3 c=mix(vec3(.004,.065,.226),horizon,exp(-y*9.6));
    c+=vec3(.10,.08,.05)*glare;
    c+=vec3(1.,.79,.55)*(.006/(ds+.0013)+30.*(1.-smoothstep(.00008,.00016,ds)));
    c=skyClouds(c,d,glare);
    // Parallax changes at each ridge. The strongest verticals sit outside
    // the flight lane so that distant hoops stay readable.
    if(y<.54){
        for(int i=0;i<3;i++){
            #ifdef AG_FAST
            if(i!=1)continue;
            #endif
            float k=float(i);
            vec2 az=normalize(d.xz+vec2(.0001)+eye.xz*(.00013+.00009*k));
            vec2 u=az*(5.1+k*1.3)+vec2(14.,43.)*k;
            float bulk=skyNoise(u);
            float ridges=abs(2.*skyNoise(u*4.7)-1.);
            float small=skyNoise(u*19.2);
            float peak=.28*bulk+.064*ridges+.031*small+.013*skyNoise(u*64.);
            float slope=clamp((skyNoise(u+vec2(.034,.0))-bulk)*16.+.5,0.,1.);
            float runout=.54+.76*smoothstep(.02,.56,abs(az.x));
            float top=.008+peak*(1.-.344*k)*runout;
            float cover=1.-smoothstep(top-.002,top+.001,d.y);
            if(cover<=0.)continue;
            float h=clamp(y/top,0.,1.);
            vec2 face=vec2(az.x+y*(.26-.74*bulk),y)*34.;
            float crevices=skyMist(face+small*.36+vec2(ridges*.56,k*19.));
            float tone=smoothstep(.18,.92,.68*crevices+.32*slope);
            tone*=.61+.39*skyNoise(face*11.);
            vec3 rock=mix(vec3(.008,.044,.068),vec3(.29,.37,.33),tone);
            float snow=smoothstep(.201,.32,y+.17*(crevices-.5)+.08*(ridges-.6));
            rock=mix(rock,vec3(.92,.93,.99)*(.27+.84*tone),snow);
            vec3 mist=vec3(.25,.45,.64)+glare*vec3(.34,.19,.085);
            float air=.46-.185*k+.23*exp(-h*3.5);
            c=mix(c,mix(rock,mist,air),cover);
        }
    }
    return mix(vec3(.23,.37,.44)+vec3(.46,.29,.12)*glare,c,smoothstep(-.008,.038,d.y));
}
vec3 skyColor(vec3 rd) {
    if(uFlight>.5)return skyFlight(rd);
    float t = clamp(uCharge,0.,1.);
    vec3 sun = normalize(vec3(.36,.46,-1.));
    float y = max(0.,rd.y);
    float ds = max(0.,1.-dot(rd,sun));
    vec3 horizon = mix(vec3(1.29,.99,.74),vec3(.29,.14,.42),t);
    vec3 zenith = mix(vec3(.029,.191,.32),vec3(.002,.004,.033),t);
    vec3 c = mix(zenith,horizon,exp(-y*6.9));
    c += vec3(1.12,.68,.33)*exp(-ds*21.)*(1.-t);
    if (t>.001) {
        vec2 star = rd.xz/(1.+y)*440.;
        float st = skyHash(floor(star));
        float pt = max(0.,1.-length(fract(star)-.5)*2.2);
        c+=t*pt*pt*2.3*smoothstep(.978,1.,st)*smoothstep(.05,.3,y);
        vec2 au = rd.xz/(y+.45);
        float fold = skyNoise(au*3.+uTime*.036);
        float a = y-.43-.17*sin(au.x*4.+uTime*.14)-fold*.14;
        float curtain = exp(-abs(a)*mix(54.,7.,step(0.,a)));
        c += t*curtain*mix(vec3(.025,1.19,.9),vec3(.52,.09,.85),smoothstep(.0,.19,a))
             *(.16+.84*skyNoise(vec2(78.*au.x+fold*12.,au.y*2.)));
    }

    if (rd.y>0.) {
        vec2 uv = rd.xz/(y+.1)*vec2(1.58,4.7)+uTime*vec2(.009,.003);
        float cloud = skyMist(uv);
        float cover = smoothstep(.485,.74,cloud)*smoothstep(.025,.145,y);
        float gold = exp(-ds*4.7);
        vec3 rim = mix(vec3(1.92,1.19,.94),vec3(3.7,2.46,1.34),gold);
        vec3 shadow = vec3(.34,.35,.47)+gold*vec3(.63,.37,.19);
        vec3 cloudLight = mix(rim,shadow,smoothstep(.535,.86,cloud));
        c = mix(c, mix(cloudLight,vec3(.088,.036,.165),t),cover*(.58-.17*t));
    }
    c += (1.-t)*vec3(1.,.74,.37)*(.004/(ds+.002)+29.*(1.-smoothstep(.00016,.00023,ds)));
    c=skyPlanet(c,rd);
    // Two layers of karst peaks with progressively warmer aerial perspective.
    if (rd.y<.54) {
        vec2 az=normalize(rd.xz+vec2(.000001));
        float a=skyNoise(az*9.);
        float b=skyNoise(az*29.);
        float rough = b*.043+.023*skyNoise(az*85.)+.008*skyNoise(az*326.);
        float spire = smoothstep(.38,.94,a)*smoothstep(.07,.47,abs(az.x));
        float h = .057 + a*.054 + .285*spire + rough;
        float line = 1.-smoothstep(h-.0015,h+.0015,rd.y);
        vec3 rock = mix(vec3(.137,.307,.342),vec3(.018,.029,.105),t);
        vec3 haze = mix(vec3(1.21,.98,.76),vec3(.19,.092,.29),t);
        float light = clamp(1.-y*2.4+.13*b,0.,1.);
        c=mix(c,mix(rock,haze,light*.66),line);
        float nearH = .017+.17*skyNoise(az*6.+8.)*smoothstep(.08,.65,abs(az.x))+rough*.67;
        float front = 1.-smoothstep(nearH-.001,nearH+.001,rd.y);
        c=mix(c,mix(rock*.45,haze,.34*exp(-y*9.)),front);
    }
    return c;
}
`;
