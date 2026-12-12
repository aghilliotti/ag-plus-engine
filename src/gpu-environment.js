// Same latitude/longitude convention and split-sum BRDF as environmentGLSL.
// Sample level zero explicitly because fragments may already have discarded.
export const environmentWGSL = `
@group(0) @binding(7) var agProbe:texture_2d_array<f32>;
@group(0) @binding(8) var agProbeSampler:sampler;
fn agLatLong(d:vec3f)->vec2f {
  var phi=sign(d.z)*1.57079632679;
  if(abs(d.x)>=1e-7){phi=atan2(d.z,d.x);}
  return vec2f(.5+phi*.15915494309,acos(clamp(d.y,-1.,1.))*.31830988618);
}
fn agLayer(uv:vec2f,layer:i32)->vec3f {
  return textureSampleLevel(agProbe,agProbeSampler,uv,layer,0.).rgb;
}
fn agEnvironment(n:vec3f,v:vec3f,color:vec3f,metal:f32,rough:f32)->vec3f {
  let last=i32(textureNumLayers(agProbe))-2;
  let diffuse=agLayer(agLatLong(n),last);
  let uv=agLatLong(reflect(-v,n));
  let level=saturate(rough)*f32(last);
  let spec=mix(agLayer(uv,i32(floor(level))),agLayer(uv,i32(ceil(level))),fract(level));
  let dims=vec2f(textureDimensions(agProbe,0));
  let lut=(saturate(vec2f(dot(n,v),rough))*(dims-1.)+.5)/dims;
  let ab=agLayer(lut,last+1).rg;
  let response=mix(vec3f(.04),color,metal)*ab.x+ab.y;
  return diffuse*color*(1.-metal)*(1.-response)+spec*response;
}`;

export function gpuEnvironmentBytes(environment) {
  if (environment == null) return 0;
  const { size, levels, data } = environment;
  if (
    !Number.isInteger(size) ||
    size < 8 ||
    size > 256 ||
    size & (size - 1) ||
    !Number.isInteger(levels) ||
    levels < 2 ||
    levels > 16 ||
    !(data instanceof Float32Array) ||
    data.length !== 6 * size * size * (levels + 1)
  )
    throw RangeError("Expected a baked environment");
  for (let i = 0; i < data.length; i++)
    if (!(data[i] >= 0 && data[i] <= 65504))
      throw RangeError("Environment channels must be in [0,65504]");
  return 16 * size * size * (levels + 1);
}

// Positive finite Float32 -> binary16, rounding to nearest even. For half
// subnormals the spacing is 2^-24, exactly the Float32 spacing at 0.5.
function pack(data, bytes) {
  const rgba = new Uint16Array(bytes / 2);
  const bits = new Uint32Array(data.buffer, data.byteOffset, data.length);
  const scratch = new Float32Array(1);
  const rounded = new Uint32Array(scratch.buffer);
  let j = 0;
  for (let i = 0; i < data.length;) {
    for (let c = 0; c < 3; c++, i++) {
      if (data[i] < 2 ** -14) {
        scratch[0] = 0.5 + data[i];
        rgba[j++] = rounded[0] - 0x3f000000;
      } else {
        const b = bits[i];
        rgba[j++] = ((b + 4095 + ((b >> 13) & 1)) >> 13) - 0x1c000;
      }
    }
    rgba[j++] = 0x3c00;
  }
  return rgba;
}

export function createGPUEnvironment(device, { size, levels, data }) {
  const bytes = gpuEnvironmentBytes({ size, levels, data });
  const extent = [2 * size, size, levels + 1];
  const texture = device.createTexture({
    size: extent,
    format: "rgba16float",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  try {
    device.queue.writeTexture(
      { texture },
      pack(data, bytes),
      { bytesPerRow: size * 16, rowsPerImage: size },
      extent,
    );
    const sampler = device.createSampler({
      addressModeU: "repeat",
      minFilter: "linear",
      magFilter: "linear",
    });
    return {
      entries: [
        { binding: 7, resource: texture.createView({ dimension: "2d-array" }) },
        { binding: 8, resource: sampler },
      ],
      bytes,
      payloadBytes: bytes,
      dispose: () => texture.destroy(),
    };
  } catch (error) {
    texture.destroy();
    throw error;
  }
}
