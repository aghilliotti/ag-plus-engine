const limit = 16;
const origin = [0, 0, 0],
  forward = [0, 0, -1],
  white = [1, 1, 1];

// Three vec4s per light: position/range, emitted direction/inner cone,
// linear RGB times intensity/outer cone. Negative range denotes a
// directional light, zero range an unbounded local light.
export const lightGLSL = `
uniform int agLightCount;
uniform vec4 agLightData[${limit * 3}];
vec3 agLights(vec3 P,vec3 n,vec3 v,vec3 color,float metallic,float roughness){
  vec3 sum=vec3(0.);
  for(int i=0;i<agLightCount;i++){
    vec4 source=agLightData[i*3];
    vec4 axis=agLightData[i*3+1];
    vec4 energy=agLightData[i*3+2];
    vec3 L=-axis.xyz;
    float attenuation=1.;
    if(source.w>=0.){
      vec3 delta=source.xyz-P;
      float d2=dot(delta,delta);
      if(d2<=0.) continue;
      float d=sqrt(d2);
      if(source.w>0.){
        if(d>=source.w) continue;
        float q=d/source.w;
        attenuation=1.-q*q*q*q;
      }
      L=delta/d;
      attenuation/=max(d2,.0001);
      if(energy.w>0.){
        vec3 chord=axis.xyz+L;
        attenuation*=1.-smoothstep(axis.w,energy.w,dot(chord,chord));
      }
    }
    if(attenuation>0. && dot(n,L)>0.)
      sum+=agDirect(color,metallic,roughness,n,v,L)*energy.rgb*attenuation;
  }
  return sum;
}`;

function finite(x) {
  return Number.isFinite(x) && Number.isFinite(Math.fround(x));
}
function triple(value, field) {
  if (
    !(
      Array.isArray(value) ||
      value instanceof Float32Array ||
      value instanceof Float64Array
    ) ||
    value.length !== 3 ||
    !finite(value[0]) ||
    !finite(value[1]) ||
    !finite(value[2])
  )
    throw RangeError("Invalid light " + field);
}

// Squared chord = 2 - 2 cos(angle), evaluated without cancellation in
// narrow cones. This gives the same interpolation as a cosine ramp.
function cone(angle) {
  return Math.fround(4 * Math.sin(angle * 0.5) ** 2);
}

function pack(data, offset, light, scene) {
  if (!light || typeof light !== "object") throw TypeError("Invalid light");
  const {
    type,
    node,
    position = origin,
    direction = forward,
    color = white,
    intensity = 1,
    range,
    innerConeAngle = 0,
    outerConeAngle = Math.PI / 4,
  } = light;
  if (type !== "point" && type !== "spot" && type !== "directional")
    throw RangeError("Invalid light type");
  if (node !== undefined && (typeof node !== "string" || !node.length))
    throw TypeError("Invalid light node");
  triple(position, "position");
  triple(direction, "direction");
  triple(color, "color");
  if (!finite(intensity) || intensity < 0)
    throw RangeError("Invalid light intensity");
  if (
    range !== undefined &&
    (type === "directional" || !finite(range) || Math.fround(range) <= 0)
  )
    throw RangeError("Invalid light range");
  if (
    type !== "spot" &&
    (light.innerConeAngle !== undefined || light.outerConeAngle !== undefined)
  )
    throw RangeError("Cone angles require a spot light");
  if (
    type === "spot" &&
    (!finite(innerConeAngle) ||
      !finite(outerConeAngle) ||
      innerConeAngle < 0 ||
      outerConeAngle > Math.PI / 2 ||
      innerConeAngle >= outerConeAngle ||
      cone(innerConeAngle) >= cone(outerConeAngle))
  )
    throw RangeError("Invalid spot light cone angles");

  const m = node !== undefined && scene ? scene.worldMatrix(node) : null;
  for (let j = 0; j < 3; j++) {
    const p = m
      ? m[j] * position[0] +
        m[j + 4] * position[1] +
        m[j + 8] * position[2] +
        m[j + 12]
      : position[j];
    const d = m
      ? m[j] * direction[0] + m[j + 4] * direction[1] + m[j + 8] * direction[2]
      : direction[j];
    if (!finite(p)) throw RangeError("Invalid world light position");
    if (color[j] < 0 || !finite(color[j] * intensity))
      throw RangeError("Invalid light color");
    data[offset + j] = p;
    data[offset + 4 + j] = d;
    data[offset + 8 + j] = color[j] * intensity;
  }
  const length = Math.hypot(
    data[offset + 4],
    data[offset + 5],
    data[offset + 6],
  );
  if (!Number.isFinite(length) || !length)
    throw RangeError("Invalid light direction");
  for (let j = 4; j < 7; j++) data[offset + j] /= length;
  data[offset + 3] = type === "directional" ? -1 : (range ?? 0);
  data[offset + 7] = type === "spot" ? cone(innerConeAngle) : 0;
  data[offset + 11] = type === "spot" ? cone(outerConeAngle) : 0;
}

export function prepareLightData(lights = []) {
  if (!Array.isArray(lights)) throw TypeError("Expected lights array");
  const data = new Float32Array(limit * 12);
  let active;
  function collect(scene) {
    if (lights.length > limit)
      throw RangeError("Expected at most " + limit + " lights");
    for (let i = 0; i < lights.length; i++)
      pack(data, i * 12, lights[i], scene);
    if (active?.length !== lights.length * 12)
      active = data.subarray(0, lights.length * 12);
    return active;
  }
  collect();
  return collect;
}

export function prepareLights(lights = []) {
  const collect = prepareLightData(lights);
  let previous, count, values, active;
  return (gl, program, scene) => {
    const data = collect(scene);
    if (previous !== program) {
      count = gl.getUniformLocation(program, "agLightCount");
      values = gl.getUniformLocation(program, "agLightData[0]");
      previous = program;
    }
    // All entries have been validated and transformed. Drop only sources
    // whose three packed energy channels are exactly zero. Keep addition
    // order and use the same active prefix for reflection cache keys.
    let length = 0;
    for (let i = 0; i < data.length; i += 12) {
      if (!data[i + 8] && !data[i + 9] && !data[i + 10]) continue;
      if (length !== i) data.copyWithin(length, i, i + 12);
      length += 12;
    }
    gl.uniform1i(count, length / 12);
    if (length) gl.uniform4fv(values, data, 0, length);
    if (length === data.length) return data;
    if (active?.length !== length) active = data.subarray(0, length);
    return active;
  };
}
