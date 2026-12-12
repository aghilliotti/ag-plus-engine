export const gallery = `
const vec3 up=vec3(0,1,0);
Hit scene(vec3 o,vec3 d){
 Hit h=Hit(1.e5,up,0);
 if(d.y<0.&&o.z-o.y*d.z/d.y> -4.8)update(h,-o.y/d.y,up,1);
 // Stone arcade, with deep round-headed openings.
 for(int j=0;j<2;j++){
  float t=(-3.5-float(j)*.54-o.z)/d.z;
  if(t>EPS&&t<h.t){
   vec3 p=o+t*d;
   float x=mod(p.x+2.25,4.5)-2.25;
   if(length(vec2(x,max(0.,p.y-2.45)))>1.84)update(h,t,vec3(0,0,1),3);
  }
 }
 for(int j=-2;j<=2;j++){
  float x=float(j)*4.5+2.25;
  box(h,o,d,vec3(x,1.24,-3.78),vec3(.41,1.24,.28),3);
  box(h,o,d,vec3(x,.19,-3.74),vec3(.52,.19,.45),2);
  box(h,o,d,vec3(x,2.44,-3.74),vec3(.48,.075,.36),2);
 }
 if(d.x>0.&&o.z+(4.45-o.x)*d.z/d.x> -4.)update(h,(4.45-o.x)/d.x,vec3(-1,0,0),3);
 if(d.y>0.&&o.z+(5.5-o.y)*d.z/d.y> -4.)update(h,(5.5-o.y)/d.y,-up,3);
 box(h,o,d,vec3(3.8,.23,-.2),vec3(.65,.23,3.3),2);
 box(h,o,d,vec3(4.14,.67,-.2),vec3(.31,.22,3.3),2);
 vec3 center=vec3(.5,2.03,0);
 tube(h,o,d,vec3(.5,.08,0),up,1.44,0.,.08,4);
 tube(h,o,d,vec3(.5,.35,0),up,1.04,0.,.19,2);
 tube(h,o,d,vec3(.5,.57,0),up,1.1,0.,.038,5);
 tube(h,o,d,center,normalize(vec3(.48,-.39,.83)),1.48,1.27,.135,5);
 sphere(h,o,d,center,.88,4);
 tube(h,o,d,center,normalize(vec3(-.31,.85,.28)),1.14,1.06,.045,5);
 sphere(h,o,d,vec3(-1.23,.56,.87),.56,6);
 sphere(h,o,d,vec3(-1.94,.24,1.33),.24,5);
 sphere(h,o,d,vec3(2.02,.34,1.14),.34,7);
 return h;
}
vec3 environment(vec3 d){
 float a=atan(d.x,d.z);
 vec3 sky=mix(vec3(1.02,.86,.71),vec3(.09,.38,.79),smoothstep(.0,.33,d.y));
 float clouds=fbm(vec3(a*6.,d.y*33.,0.));
 sky+=vec3(.33,.235,.165)*smoothstep(.49,.75,clouds);
 for(int i=0;i<3;i++){
  float u=a+float(i)*3.;
  float ridge=fbm(vec3(u*14.,1.,1.))+.09*noise3(vec3(u*206.,.5,2.))+.04*noise3(vec3(u*871.,0.,0.));
  float hill=(.03+.095*sin(5.*u)+.04*sin(13.*u)+.21*ridge)*(.79-.26*float(i));
  float cliff=fbm(vec3(u*49.,d.y*18.,3.));
  if(d.y<hill)sky=mix(vec3(.052,.12,.155),vec3(.61,.53,.45),.72-.26*float(i)+.24*cliff);
 }
 if(d.y<.002)sky=vec3(.026,.22,.29)*(.55+.85*noise3(vec3(a*12.,d.y*2080.,0)));
 sky+=vec3(1.,.75,.41)*pow(max(0.,dot(sun,d)),14.)*.39;
 return sky;
}
Surface material(int id,vec3 p,inout vec3 n){
 float coarse=fbm(p*1.8),fine=noise3(p*270.);
 vec3 stone=vec3(.86,.71,.53)*(.59+.53*coarse+.21*fine);
 float vein=abs(sin(p.y*3.6-p.x*2.+2.*coarse+fbm(p*4.)*3.));
 if(id==5)return Surface(vec3(.98,.68,.265),1.,.046);
 if(id==4){
 vec3 c=vec3(.047,.098,.095)*(.55+coarse);
 c+=vec3(.44,.37,.24)*pow(1.-vein,26.);
 return Surface(c,.19,.065);
 }
 if(id==6)return Surface(vec3(.94,.86,.68)*(.92+.08*fine-.38*pow(1.-vein,8.)),0.,.19);
 if(id==7)return Surface(vec3(.53,.095,.04),0.,.35);
 if(id==3)return Surface(vec3(.65,.33,.21)*(.75+.36*coarse+.14*fine),0.,.72);
 if(id==1){
 vec2 grid=abs(fract(p.xz*.6)-.5);
 float seam=smoothstep(.495,.5,max(grid.x,grid.y));
 return Surface(stone*(.76-.34*seam-.13*pow(1.-vein,5.)),0.,.42);
 }
 return Surface(stone*(.94-.23*pow(1.-vein,6.)),0.,.5);
}`;
