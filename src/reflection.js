// A shared horizontal reflection plane. Both graphics APIs use the same
// column-major clip transform. Only the texture Y origin differs.
function range(x, low, high, name) {
  if (!Number.isFinite(x) || x < low || x > high)
    throw RangeError("Invalid reflection " + name);
  return x;
}
export function prepareReflection(options) {
  if (options === undefined || options === false) return null;
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw TypeError("Expected reflection options");
  const {
    cache = false,
    height = 0,
    scale = 0.5,
    strength = 0.65,
    roughness = 0.18,
    distortion = 0.018,
    tolerance = 0.06,
    clipBias,
    maxBytes = 64 * 1024 * 1024,
  } = options;
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0)
    throw RangeError("Invalid reflection maxBytes");
  if (typeof cache !== "boolean") throw RangeError("Invalid reflection cache");
  return Object.freeze({
    cache,
    height: range(height, -1e6, 1e6, "height"),
    scale: range(scale, 0.125, 1, "scale"),
    strength: range(strength, 0, 1, "strength"),
    roughness: range(roughness, 0, 1, "roughness"),
    distortion: range(distortion, 0, 0.5, "distortion"),
    tolerance: range(tolerance, 0.0001, 10, "tolerance"),
    clipBias: clipBias === undefined ? Math.min(0.01, tolerance * 0.4) :
      range(clipBias, 0, 10, "clipBias"),
    maxBytes,
  });
}
export function reflectionSize(spec, width, height) {
  if (![width, height].every((x) => Number.isSafeInteger(x) && x > 0))
    throw RangeError("Invalid reflection dimensions");
  width = Math.ceil(width * spec.scale);
  height = Math.ceil(height * spec.scale);
  const bytes = width * height * 12;
  if (!Number.isSafeInteger(bytes) || bytes > spec.maxBytes)
    throw RangeError("Reflection target exceeds maxBytes");
  return { width, height, bytes };
}
export function reflectCamera(matrix, eye, height) {
  const m = new Float32Array(matrix);
  for (let i = 0; i < 4; i++) {
    m[12 + i] += 2 * height * matrix[4 + i];
    m[4 + i] = -matrix[4 + i];
  }
  return { m, eye: new Float32Array([eye[0], 2 * height - eye[1], eye[2]]) };
}
// Match a slightly uneven, upward facing surface. Sample the reflected
// radiance before the display transform and taper the contribution at edges.
// Separate the material's reflectance from the blur radius of the surface.
export const reflectionGLSL = `
uniform highp sampler2D mirrorMap;
uniform mat4 mirrorVP;
uniform vec4 mirrorSettings;
uniform vec2 mirrorDetails;
uniform bool mirrorPass;
vec3 agMirror(vec3 original, vec3 p, vec3 n, vec3 v, float roughness) {
 float gap=abs(p.y-mirrorSettings.x);
 if(mirrorPass || gap>=mirrorDetails.x || n.y<.66 || v.y<=0.) return original;
 vec4 q=mirrorVP*vec4(p.x,mirrorSettings.x,p.z,1.);
 if(q.w<=.0001)return original;
 vec2 at=q.xy/q.w*.5+.5+n.xz*mirrorSettings.w;
 vec2 border=min(at,1.-at);
 float fade=smoothstep(0.,.036,min(border.x,border.y));
 float a=clamp(roughness,0.,1.);
 float blur=mirrorSettings.z*(.5+2.*a);
 vec2 px=vec2(.72,1.)*blur*.006;
 vec3 c=textureLod(mirrorMap,at,0.).rgb*4.;
 for(int i=0;i<4;i++){
   vec2 signXY=vec2(i<2?-1.:1.,(i%2)==0?-1.:1.);
   c+=textureLod(mirrorMap,at+px*signXY,0.).rgb;
   c+=textureLod(mirrorMap,at+px*vec2(signXY.x*2.,signXY.y*.45),0.).rgb*.5;
   c+=textureLod(mirrorMap,at+px*vec2(signXY.x*.45,signXY.y*2.),0.).rgb*.5;
 }
 float grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float f=fade*smoothstep(.66,.93,n.y)*(1.-smoothstep(.6,1.,gap/mirrorDetails.x));
 float weight=mirrorSettings.y*f*mix(.32,1.,grazing)*(1.-.8*a*a);
 return mix(original,c/12.,weight);
}
`;
export const reflectionWGSL = `
fn agMirror(original:vec3f,p:vec3f,n:vec3f,v:vec3f,roughness:f32)->vec3f {
 let gap=abs(p.y-mirror.settings.x);
 if(gap>=mirror.details.x || n.y<.66 || v.y<=0.){return original;}
 let q=mirror.vp*vec4f(p.x,mirror.settings.x,p.z,1.);
 if(q.w<=.0001){return original;}
 let at=q.xy/q.w*vec2f(.5,-.5)+.5+n.xz*vec2f(1.,-1.)*mirror.settings.w;
 let border=min(at,1.-at);
 let fade=smoothstep(0.,.036,min(border.x,border.y));
 let a=clamp(roughness,0.,1.);
 let blur=mirror.settings.z*(.5+2.*a);
 let px=vec2f(.72,1.)*blur*.006;
 var c=textureSampleLevel(mirrorMap,mirrorSampler,at,0.).rgb*4.;
 for(var i=0;i<4;i++){
   let signXY=vec2f(select(1.,-1.,i<2),select(1.,-1.,(i%2)==0));
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*signXY,0.).rgb;
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*vec2f(signXY.x*2.,signXY.y*.45),0.).rgb*.5;
   c+=textureSampleLevel(mirrorMap,mirrorSampler,at+px*vec2f(signXY.x*.45,signXY.y*2.),0.).rgb*.5;
 }
 let grazing=pow(1.-clamp(dot(n,v),0.,1.),4.);
 let f=fade*smoothstep(.66,.93,n.y)*(1.-smoothstep(.6,1.,gap/mirror.details.x));
 let weight=mirror.settings.y*f*mix(.32,1.,grazing)*(1.-.8*a*a);
 return mix(original,c/12.,weight);
}
`;
