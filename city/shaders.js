import { ray } from "../demo/shaders.js";
export {
  screen,
  header,
  mesh,
  rock,
  waterVertex,
  sea,
  composite,
} from "../demo/shaders.js";
export const sky =
  ray +
  `
void main(){
 vec3 d=direction();d.y*=flip;
 vec3 c=mix(vec3(.97,.33,.22),vec3(.26,.11,.39),smoothstep(-.05,.24,d.y));
 c=mix(c,vec3(.014,.024,.117),smoothstep(.15,.62,d.y));
 float sd=distance(d,normalize(vec3(.016,.165,1.)));
 vec2 q=d.xz/max(.05,d.y+.12);
 float cloud=fbm(q*vec2(1.1,6.)+vec2(12.,34.));
 c+=vec3(.28,.16,.21)*smoothstep(.43,.8,cloud);
 c+=vec3(1.,.42,.1)*exp(-sd*7.);
 float disc=1.-smoothstep(.093,.095,sd);
 float bars=smoothstep(.04,.13,d.y)+step(.23,fract(d.y*73.));
 c=mix(c,vec3(1.,.94,.64),disc*min(bars,1.));
 c+=step(.997,n(floor(d.xy*860.)+.5))*smoothstep(.22,.5,d.y);
 result=vec4(c,1.);
}`;
export const instanceFragment = `
in vec3 pos;
flat in vec4 tint;
flat in float material;
out vec4 result;
void main(){
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 float dist=distance(pos,eye*vec3(1.,flip,1.));
 float x=abs(N.x)>.5?pos.z:pos.x;
 vec2 p=vec2(x*2.45,pos.y*2.24);
 vec2 cell=fract(p);
 float id=tint.a;
 float w=n(floor(p)+.5+floor(id*256.));
 vec3 light=mix(tint.rgb,vec3(1.,.81,.55),step(.88,w));
 float lit=step(.68+.16*sin(id*132.),w);
 float mask=step(.19,cell.x)*step(.26,cell.y)*step(cell.y,.83);
 float edge=smoothstep(.18,.81,abs(N.x));
 vec3 c=mix(vec3(.017,.035,.082),vec3(.106,.082,.19),edge);
 c+=vec3(.22,.07,.145)*smoothstep(4.,36.,pos.y);
 c+=tint.rgb*.04*sin(floor(p.x)*2.+id*32.);
 if(abs(N.y)>.55)c=vec3(.165,.118,.24);
 else {
  c+=light*lit*mask*(.45+.58*id);
  float line=step(.93,fract(pos.y*.32+id))*step(.68,id);
  c+=line*tint.rgb*.92;
  if(material==1.)c+=tint.rgb*(.12+.76*step(.75,fract(pos.y*1.3)));
  if(material==2.)c=vec3(1.,.18,.13);
 }
 c+=tint.rgb*.45*exp(-pos.y*2.);
 float foggy=1.-exp(-max(0.,dist-14.)*.008);
 c=mix(c,vec3(.68,.265,.365),foggy);
 result=vec4(c,1.);
}`;
