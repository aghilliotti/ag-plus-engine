// Latitude-longitude maps, north (+Y) first. Longitude runs from -π to π
// around Y, with +X at the middle and +Z at three quarters of the width.
const pi = Math.PI,
  tau = 2 * pi;

function dimensions(size, levels) {
  if (!Number.isInteger(size) || size < 8 || size > 256 || size & (size - 1))
    throw RangeError("Environment size must be a power of two from 8 to 256");
  if (!Number.isInteger(levels) || levels < 2 || levels > 16)
    throw RangeError("Expected 2 to 16 environment levels");
  return 6 * size * size * (levels + 1);
}

function validate(width, height, data) {
  if (
    !Number.isSafeInteger(width) ||
    width < 1 ||
    !Number.isSafeInteger(height) ||
    height < 1 ||
    !(data instanceof Float32Array) ||
    data.length !== width * height * 3
  )
    throw RangeError("Expected environment dimensions and packed Float32 RGB");
  for (let i = 0; i < data.length; i++)
    if (!(data[i] >= 0 && data[i] <= 65504))
      throw RangeError("Environment channels must be in [0,65504]");
}

// Integrate the overlapping texel areas on the sphere when shrinking.
// Bilinear enlargement wraps in longitude and clamps in latitude.
function taps(source, target, latitude) {
  const measure = latitude ? (x) => -Math.cos((pi * x) / source) : (x) => x;
  return Array.from({ length: target }, (_, i) => {
    const a = (i * source) / target,
      b = ((i + 1) * source) / target;
    if (source < target) {
      const x = (a + b - 1) / 2,
        j = Math.floor(x);
      const edge = (k) =>
        latitude ? Math.max(0, Math.min(source - 1, k)) : (k + source) % source;
      return [
        [edge(j), 1 - (x - j)],
        [edge(j + 1), x - j],
      ];
    }
    const weights = [];
    for (let j = Math.floor(a); j < b; j++)
      weights.push([
        j,
        (measure(Math.min(j + 1, b)) - measure(Math.max(j, a))) /
          (measure(b) - measure(a)),
      ]);
    return weights;
  });
}

function resample(width, height, data, size) {
  const columns = taps(width, size * 2, false),
    rows = taps(height, size, true);
  const result = new Float32Array(6 * size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < 2 * size; x++) {
      let r = 0,
        g = 0,
        b = 0;
      for (const [j, wy] of rows[y])
        for (const [i, wx] of columns[x]) {
          const k = 3 * (j * width + i),
            weight = wx * wy;
          r += weight * data[k];
          g += weight * data[k + 1];
          b += weight * data[k + 2];
        }
      result.set([r, g, b], 3 * (y * size * 2 + x));
    }
  return result;
}

function accumulate(sum, map, width, u, v, weight) {
  const x = u * width - 0.5,
    y = Math.max(0, Math.min(width / 2 - 1, (v * width) / 2 - 0.5));
  const i = Math.floor(x),
    j = Math.floor(y),
    fx = x - i,
    fy = y - j;
  const a = 3 * (j * width + ((i + width) % width)),
    b = 3 * (j * width + ((i + 1) % width));
  const step = j + 1 < width / 2 ? 3 * width : 0;
  for (let c = 0; c < 3; c++) {
    const top = map[a + c] * (1 - fx) + map[b + c] * fx;
    const bottom = map[a + c + step] * (1 - fx) + map[b + c + step] * fx;
    sum[c] += weight * (top * (1 - fy) + bottom * fy);
  }
}

// Hammersley points. Precompute the azimuth once for all kernels.
function sequence(count) {
  return Array.from({ length: count }, (_, i) => {
    let t = 0;
    for (let k = i, bit = 0.5; k; k >>= 1, bit *= 0.5) t += (k & 1) * bit;
    return [(i + 0.5) / count, Math.cos(t * tau), Math.sin(t * tau)];
  });
}

// Split-sum prefilter assumes V=N. Sample GGX half vectors, reflect V,
// and normalize by total N·L. For alpha=1 the reflected PDF is uniform,
// so directly sampling the cosine lobe gives the same integral.
function kernel(points, roughness, size) {
  const list = [],
    a2 = roughness ** 4;
  let total = 0;
  for (const [t, x, y] of points) {
    const z =
      a2 === 1 ? Math.sqrt(1 - t) : (2 * (1 - t)) / (1 + (a2 - 1) * t) - 1;
    if (z <= 0) continue;
    const radius = Math.sqrt(1 - z * z);
    const pdf =
      a2 === 1 ? z / pi : a2 / (4 * pi * (1 + ((a2 - 1) * (z + 1)) / 2) ** 2);
    const weight = a2 === 1 ? 1 : z;
    // Sample solid angle divided by an equatorial texel's solid angle.
    const footprint = (size * size) / (pi * pi * points.length * pdf);
    list.push([x * radius, y * radius, z, weight, footprint]);
    total += weight;
  }
  for (const sample of list) sample[3] /= total;
  return list;
}

function convolve(output, size, pyramid, samples) {
  const sum = [0, 0, 0];
  for (let y = 0; y < size; y++) {
    const theta = (pi * (y + 0.5)) / size,
      ny = Math.cos(theta),
      horizontal = Math.sin(theta);
    for (let x = 0; x < 2 * size; x++) {
      const phi = pi * ((x + 0.5) / size - 1),
        cos = Math.cos(phi),
        sin = Math.sin(phi);
      sum.fill(0);
      for (const [east, north, forward, weight, area] of samples) {
        const radial = horizontal * forward - ny * north;
        const ly = ny * forward + horizontal * north;
        const u =
          0.5 +
          Math.atan2(radial * sin + east * cos, radial * cos - east * sin) /
            tau;
        const v = Math.acos(Math.min(1, Math.max(-1, ly))) / pi;
        // Pick a mip for each sample to reduce noise from small bright lights.
        const lod = Math.min(
          pyramid.length - 1,
          Math.max(
            0,
            0.5 *
              Math.log2(
                area / Math.max(1 / size, Math.sqrt(Math.max(0, 1 - ly * ly))),
              ),
          ),
        );
        const level = Math.floor(lod),
          blend = lod - level;
        accumulate(
          sum,
          pyramid[level],
          (2 * size) >> level,
          u,
          v,
          weight * (1 - blend),
        );
        if (blend)
          accumulate(
            sum,
            pyramid[level + 1],
            size >> level,
            u,
            v,
            weight * blend,
          );
      }
      output.set(sum, 3 * (2 * size * y + x));
    }
  }
}

// Integrate Schlick scale and bias with the correlated Smith visibility
// used in agDirect. Sample visible GGX normals via a spherical cap around
// the stretched view (Dupuy & Benyoub). G2/G1 remains bounded at grazing.
function integrateBRDF(output, size) {
  const points = sequence(256);
  for (let y = 0; y < size; y++) {
    const alpha = Math.max(0.065, y / (size - 1)) ** 2;
    for (let x = 0; x < 2 * size; x++) {
      const nv = Math.max(0.0001, x / (2 * size - 1)),
        vx = Math.sqrt(1 - nv * nv);
      const len = Math.sqrt(alpha * alpha * vx * vx + nv * nv),
        sx = (alpha * vx) / len,
        sz = nv / len;
      let scale = 0,
        bias = 0;
      for (const [t, c, s] of points) {
        const z = 1 - t * (1 + sz),
          radius = Math.sqrt(1 - z * z);
        const hx = alpha * (sx + c * radius),
          hy = alpha * s * radius,
          hz = sz + z;
        const inverse = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz);
        const vh = Math.min(1, (vx * hx + nv * hz) * inverse);
        const nl = 2 * vh * hz * inverse - nv;
        if (nl <= 0) continue;
        const visibility =
          (nl * (nv + len)) /
          (nl * len +
            nv * Math.sqrt(nl * nl * (1 - alpha * alpha) + alpha * alpha));
        const f = (1 - vh) ** 5;
        scale += visibility * (1 - f);
        bias += visibility * f;
      }
      output.set(
        [scale / points.length, bias / points.length, 0],
        3 * (y * size * 2 + x),
      );
    }
  }
}

export function bakeEnvironment(
  { width, height, data },
  { size = 32, levels = 6, samples = 128 } = {},
) {
  const length = dimensions(size, levels);
  if (!Number.isInteger(samples) || samples < 16 || samples > 2048)
    throw RangeError("Expected 16 to 2048 environment samples");
  validate(width, height, data);
  const result = new Float32Array(length),
    stride = size * size * 6;
  const pyramid = [resample(width, height, data, size)];
  for (let h = size; h > 1; h /= 2)
    pyramid.push(resample(2 * h, h, pyramid.at(-1), h / 2));
  result.set(pyramid[0]);
  const points = sequence(samples);
  for (let i = 1; i < levels; i++)
    convolve(
      result.subarray(i * stride),
      size,
      pyramid,
      kernel(points, i / (levels - 1), size),
    );
  integrateBRDF(result.subarray(levels * stride), size);
  return { size, levels, data: result };
}

export const environmentGLSL = `
uniform highp sampler2DArray agProbe;
vec2 agLatLong(vec3 d){
  float phi=abs(d.x)<1e-7?sign(d.z)*1.57079632679:atan(d.z,d.x);
  return vec2(.5+phi*.15915494309,acos(clamp(d.y,-1.,1.))*.31830988618);
}
vec3 agEnvironment(vec3 n,vec3 v,vec3 color,float metallic,float roughness){
  ivec3 dims=textureSize(agProbe,0);
  float last=float(dims.z-2);
  vec3 diffuse=texture(agProbe,vec3(agLatLong(n),last)).rgb;
  vec2 uv=agLatLong(reflect(-v,n));
  float level=clamp(roughness,0.,1.)*last;
  vec3 spec=mix(texture(agProbe,vec3(uv,floor(level))).rgb,
                texture(agProbe,vec3(uv,ceil(level))).rgb,fract(level));
  vec2 lut=clamp(vec2(dot(n,v),roughness),0.,1.);
  lut=(lut*(vec2(dims.xy)-1.)+.5)/vec2(dims.xy);
  vec2 ab=texture(agProbe,vec3(lut,last+1.)).rg;
  vec3 response=mix(vec3(.04),color,metallic)*ab.x+ab.y;
  return diffuse*color*(1.-metallic)*(1.-response)+spec*response;
}`;

export function bindEnvironment(
  gl,
  program,
  { size, levels, data },
  unit,
  owner,
) {
  dimensions(size, levels);
  validate(2 * size, size * (levels + 1), data);
  const target = gl.TEXTURE_2D_ARRAY,
    previous = gl.getParameter(gl.ACTIVE_TEXTURE);
  gl.activeTexture(gl.TEXTURE0 + unit);
  try {
    gl.bindTexture(target, owner.make("Texture"));
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage3D(
      target,
      0,
      gl.RGB16F,
      2 * size,
      size,
      levels + 1,
      0,
      gl.RGB,
      gl.FLOAT,
      data,
    );
    gl.uniform1i(gl.getUniformLocation(program, "agProbe"), unit);
  } finally {
    gl.activeTexture(previous);
  }
  return data.length * 2;
}
