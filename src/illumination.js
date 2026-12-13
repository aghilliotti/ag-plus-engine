import { prepareLightData } from "./lights.js";

function scalar(x, min, max, key) {
  if (!Number.isFinite(x) || x < min || x > max)
    throw RangeError("Invalid " + key);
  return x;
}
function triple(x, min, max, key) {
  if (!(Array.isArray(x) || ArrayBuffer.isView(x)) || x.length !== 3)
    throw TypeError("Expected three values for " + key);
  return [0, 1, 2].map((i) => scalar(x[i], min, max, key));
}
export function prepareAtmosphere(options) {
  if (options === undefined || options === false) return null;
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw TypeError("Invalid atmosphere");
  const {
    density = 0.035,
    color = [0.13, 0.19, 0.28],
    sunColor = [1, 0.76, 0.44],
    strength = 0.5,
    anisotropy = 0.42,
    heightFalloff = 0.08,
    baseHeight = 0,
    steps = 8,
    maxDistance = 100,
  } = options;
  if (!Number.isInteger(steps)) throw RangeError("Invalid steps");
  return new Float32Array([
    ...triple(color, 0, 32, "color"),
    scalar(density, 0, 100, "density"),
    ...triple(sunColor, 0, 32, "sunColor").map(
      (c) => c * scalar(strength, 0, 128, "strength"),
    ),
    scalar(maxDistance, 0.001, 1e6, "maxDistance"),
    scalar(anisotropy, 0, 0.95, "anisotropy"),
    scalar(heightFalloff, 0, 100, "heightFalloff"),
    scalar(baseHeight, -1e6, 1e6, "baseHeight"),
    scalar(steps, 1, 32, "steps"),
  ]);
}

// Both stages sample the same normalized texture and decode its square-root
// encoding after interpolation. Bias away from the surface into free space.
export const volumeGLSL = `
uniform highp sampler3D agField;
uniform vec4 agGrid[2];
vec3 agBounce(vec3 p,vec3 n){
  vec3 uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/vec3(textureSize(agField,0));
  vec3 edge=min(uv,1.-uv)*vec3(textureSize(agField,0));
  float fade=clamp(min(edge.x,min(edge.y,edge.z)),0.,1.);
  vec3 c=textureLod(agField,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`;
export const volumeWGSL = `
fn agBounce(p:vec3f,n:vec3f)->vec3f {
  let dims=vec3f(textureDimensions(agField,0));
  let uv=(p-agGrid[0].xyz)*agGrid[1].xyz+n*agGrid[1].w/dims;
  let edge=min(uv,1.-uv)*dims;
  let fade=saturate(min(edge.x,min(edge.y,edge.z)));
  let c=textureSampleLevel(agField,agSampler,uv,0.).rgb;
  return c*c*(agGrid[0].w*fade);
}`;

// Integrate front to back with a stratified ray offset, exponential height
// density and a Henyey-Greenstein phase normalized to 1 at isotropy.
export const atmosphereGLSL = `
uniform vec4 agFog[3];
vec3 agScatter(vec3 c,vec3 p,vec3 origin,vec3 l,float power){
  vec3 delta=p-origin;
  float dist=max(length(delta),1e-5);
  vec3 ray=delta/dist;
  vec4 a=agFog[2];
  int count=int(a.w);
  float dt=min(dist,agFog[1].w)/float(count);
  float phase=(1.-a.x*a.x)*pow(max(.002,1.+a.x*a.x-2.*a.x*dot(ray,l)),-1.5);
  float t=1., scatter=0.;
  float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  #ifdef TEMPORAL
  offset=fract(offset+jitterOffset.x/pixelSize.x);
  #endif
  for(int i=0;i<count;i++){
    vec3 pos=origin+ray*((float(i)+offset)*dt);
    float tau=dt*agFog[0].w*exp(-max(0.,pos.y-a.z)*a.y);
    float nextT=t*exp(-tau);
    float lit=1.;
    #ifdef SHADOW
    vec3 q=(lightVP*vec4(pos,1.)).xyz*.5+.5;
    if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.))))lit=textureLod(depthMap,q-vec3(0.,0.,.0002),0.);
    #endif
    scatter+=(t-nextT)*lit;
    t=nextT;
  }
  return min(vec3(16384.),c*t+agFog[0].rgb*(1.-t)+agFog[1].rgb*(scatter*phase*power));
}`;
export const atmosphereWGSL = (shadows, temporal) => `
fn agScatter(c:vec3f,p:vec3f,origin:vec3f,l:vec3f,power:f32,pixel:vec2f)->vec3f{
  let delta=p-origin;
  let dist=max(length(delta),.00001);
  let ray=delta/dist;
  let a=agFog[2];
  let count=i32(a.w);
  let dt=min(dist,agFog[1].w)/f32(count);
  let phase=(1.-a.x*a.x)*pow(max(.002,1.+a.x*a.x-2.*a.x*dot(ray,l)),-1.5);
  var t=1.; var scatter=0.;
  var offset=fract(52.982*fract(dot(pixel,vec2f(.06711056,.00583715))));
  ${temporal ? "offset=fract(offset+history.jitter.x/history.pixel.x);" : ""}
  for(var i=0;i<count;i++){
    let pos=origin+ray*((f32(i)+offset)*dt);
    let tau=dt*agFog[0].w*exp(-max(0.,pos.y-a.z)*a.y);
    let nextT=t*exp(-tau);
    var lit=1.;
    ${
      shadows
        ? `let q=(lightVP*vec4f(pos,1.)).xyz*vec3f(.5,-.5,.5)+.5;
    if(all(q>vec3f(0.)) && all(q<vec3f(1.))){lit=textureSampleCompareLevel(shadowMap,shadowSampler,q.xy,q.z-.0002);}`
        : ""
    }
    scatter+=(t-nextT)*lit;
    t=nextT;
  }
  return min(vec3f(16384.),c*t+agFog[0].rgb*(1.-t)+agFog[1].rgb*(scatter*phase*power));
}`;
const volumes = new WeakSet();
export function checkVolume(v) {
  if (v === undefined) return null;
  if (!volumes.has(v) || !v.data.byteLength || v.uniforms.length !== 8)
    throw TypeError("Invalid irradiance volume");
  return v;
}

// Rasterize into the dominant projection of each triangle. Split work into
// a topology pass and a light pass so moving lights can reuse the voxel shell.
function raster(volume, item, budget) {
  const { dims, lo, scale, solid, surface, emission } = volume;
  const {
    mesh: { positions, indices },
    matrix: m,
    material: mat,
  } = item;
  const color = mat.color ?? [0.8, 0.8, 0.8],
    glow = mat.emissive ?? [0, 0, 0];
  const diffuse = 1 - (mat.metallic ?? 0);
  const p = volume.vertices;
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++)
      p[i + k] =
        (m[k] * positions[i] +
          m[k + 4] * positions[i + 1] +
          m[k + 8] * positions[i + 2] +
          m[k + 12] -
          lo[k]) *
        scale[k];
  }
  const strides = [1, dims[0], dims[0] * dims[1]];
  const n = [0, 0, 0];
  for (let t = 0; t < indices.length; t += 3) {
    const a = 3 * indices[t],
      b = 3 * indices[t + 1],
      c = 3 * indices[t + 2];
    const x = p[b] - p[a],
      y = p[b + 1] - p[a + 1],
      z = p[b + 2] - p[a + 2];
    const u = p[c] - p[a],
      v = p[c + 1] - p[a + 1],
      w = p[c + 2] - p[a + 2];
    n[0] = y * w - z * v;
    n[1] = z * u - x * w;
    n[2] = x * v - y * u;
    let k = Math.abs(n[0]) > Math.abs(n[1]) ? 0 : 1;
    if (Math.abs(n[2]) > Math.abs(n[k])) k = 2;
    if (!n[k]) continue;
    const i = (k + 1) % 3,
      j = (k + 2) % 3;
    const ax = p[a + i],
      ay = p[a + j],
      bx = p[b + i],
      by = p[b + j],
      cx = p[c + i],
      cy = p[c + j];
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
      x1 = Math.min(dims[i] - 1, Math.floor(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))),
      y1 = Math.min(dims[j] - 1, Math.floor(Math.max(ay, by, cy)));
    if (x1 < x0 || y1 < y0) continue;
    budget.samples += (x1 - x0 + 1) * (y1 - y0 + 1);
    if (budget.samples > 24000000)
      throw RangeError("Irradiance raster budget exceeded");
    const dx = -n[i] / n[k],
      dy = -n[j] / n[k],
      s = Math.sign(n[k]);
    const e0 = 0.5 * (Math.abs(bx - ax) + Math.abs(by - ay)),
      e1 = 0.5 * (Math.abs(cx - bx) + Math.abs(cy - by)),
      e2 = 0.5 * (Math.abs(ax - cx) + Math.abs(ay - cy));
    for (let py = y0; py <= y1; py++)
      for (let px = x0; px <= x1; px++) {
        const X = px + 0.5,
          Y = py + 0.5;
        if (
          s * ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) < -e0 ||
          s * ((cx - bx) * (Y - by) - (cy - by) * (X - bx)) < -e1 ||
          s * ((ax - cx) * (Y - cy) - (ay - cy) * (X - cx)) < -e2
        )
          continue;
        const z = Math.floor(p[a + k] + dx * (X - ax) + dy * (Y - ay));
        if (z < 0 || z >= dims[k]) continue;
        const cell = px * strides[i] + py * strides[j] + z * strides[k];
        if (!solid[cell]) {
          solid[cell] = 1;
          budget.occupied++;
        }
        for (let l = 0; l < 3; l++) {
          surface[cell * 3 + l] = color[l] * diffuse;
          emission[cell * 3 + l] = Math.max(
            emission[cell * 3 + l],
            Math.min(64, glow[l]),
          );
        }
      }
  }
}

// Test the segment from the free cell at a surface to the light against
// occupied cells. The grid has finite extent, so leaving it ends the test.
function blocked(g, x, y, z, dx, dy, dz) {
  const { dims, solid, scale } = g;
  dx *= scale[0];
  dy *= scale[1];
  dz *= scale[2];
  const length = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  if (length < 0.5) return false;
  const steps = Math.ceil(1.5 * length);
  for (let t = 1; t < steps; t++) {
    const u = t / steps;
    const i = Math.floor(x + 0.5 + u * dx),
      j = Math.floor(y + 0.5 + u * dy),
      k = Math.floor(z + 0.5 + u * dz);
    if (i < 0 || i >= dims[0] || j < 0 || j >= dims[1] || k < 0 || k >= dims[2])
      break;
    if (solid[(k * dims[1] + j) * dims[0] + i]) return true;
  }
  return false;
}
function transport(g, packed, iterations, retention) {
  const {
    dims: [nx, ny, nz],
    lo,
    scale,
    solid,
    surface,
    emission,
    seed,
    buffer,
    other,
  } = g;
  seed.fill(0);
  const offsets = [-1, 1, -nx, nx, -nx * ny, nx * ny],
    pos = [0, 0, 0];
  let faces = 0;
  for (let z = 0, id = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++, id++) {
        if (solid[id]) continue;
        pos[0] = x;
        pos[1] = y;
        pos[2] = z;
        const a = id * 3;
        for (let face = 0; face < 6; face++) {
          const axis = face >> 1,
            sign = face & 1 ? 1 : -1;
          if (pos[axis] + sign < 0 || pos[axis] + sign >= g.dims[axis])
            continue;
          const b = id + offsets[face];
          if (!solid[b]) continue;
          faces++;
          const q = b * 3;
          for (let k = 0; k < 3; k++) seed[a + k] += 0.32 * emission[q + k];
          for (let j = 0; j < packed.length; j += 12) {
            const r = packed[j + 3],
              directional = r < 0;
            const dx = directional
              ? -packed[j + 4]
              : packed[j] - lo[0] - (x + 0.5) / scale[0];
            const dy = directional
              ? -packed[j + 5]
              : packed[j + 1] - lo[1] - (y + 0.5) / scale[1];
            const dz = directional
              ? -packed[j + 6]
              : packed[j + 2] - lo[2] - (z + 0.5) / scale[2];
            const d2 = dx * dx + dy * dy + dz * dz;
            if (r > 0 && d2 >= r * r) continue;
            const half = 0.5 / scale[axis],
              distance = Math.sqrt(d2);
            const cosine = Math.min(
              1,
              ((directional ? 0 : half) -
                sign * (axis === 0 ? dx : axis === 1 ? dy : dz)) /
                Math.max(0.0001, distance),
            );
            if (cosine <= 0) continue;
            let f = cosine * 0.18;
            if (!directional) {
              f /= Math.max(half * half, d2, 0.01);
              if (r > 0) f *= (1 - (d2 / (r * r)) ** 2) ** 2;
              if (packed[j + 11] > 0) {
                const chord =
                  2 -
                  (2 *
                    (dx * packed[j + 4] +
                      dy * packed[j + 5] +
                      dz * packed[j + 6])) /
                    -Math.max(0.00001, distance);
                const t = Math.min(
                  1,
                  Math.max(
                    0,
                    (packed[j + 11] - chord) / (packed[j + 11] - packed[j + 7]),
                  ),
                );
                f *= t * t * (3 - 2 * t);
              }
            }
            if (f <= 0) continue;
            const far = directional ? g.diagonal : 1;
            if (blocked(g, x, y, z, dx * far, dy * far, dz * far)) continue;
            for (let k = 0; k < 3; k++)
              seed[a + k] += Math.min(
                32,
                surface[q + k] * packed[j + 8 + k] * f,
              );
          }
          for (let k = 0; k < 3; k++) seed[a + k] = Math.min(32, seed[a + k]);
        }
      }
  let src = buffer,
    dst = other;
  src.set(seed);
  const stride = nx * 3,
    plane = stride * ny,
    spread = retention / 6;
  for (let pass = 0; pass < iterations; pass++) {
    for (let z = 0, id = 0; z < nz; z++)
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++, id++) {
          const a = id * 3;
          if (solid[id]) {
            dst[a] = dst[a + 1] = dst[a + 2] = 0;
            continue;
          }
          for (let i = a; i < a + 3; i++)
            dst[i] =
              seed[i] +
              spread *
                ((x ? src[i - 3] : 0) +
                  (x + 1 < nx ? src[i + 3] : 0) +
                  (y ? src[i - stride] : 0) +
                  (y + 1 < ny ? src[i + stride] : 0) +
                  (z ? src[i - plane] : 0) +
                  (z + 1 < nz ? src[i + plane] : 0));
        }
    const tmp = src;
    src = dst;
    dst = tmp;
  }
  return { values: src, faces };
}

function makeGrid(dims, lo, extent) {
  const cells = dims[0] * dims[1] * dims[2];
  const field = () => new Float32Array(3 * cells);
  return {
    dims,
    lo,
    scale: dims.map((n, i) => n / extent[i]),
    diagonal: Math.hypot(...extent),
    solid: new Uint8Array(cells),
    surface: field(),
    emission: field(),
    seed: field(),
    buffer: field(),
    other: field(),
    vertices: new Float32Array(0),
  };
}
export function createIrradianceVolume({
  size = [24, 16, 24],
  min = [-8, -2, -8],
  max = [8, 8, 8],
  intensity = 1,
  normalBias = 0.9,
} = {}) {
  const dims = Object.freeze(triple(size, 2, 128, "volume size"));
  const cells = dims[0] * dims[1] * dims[2];
  if (!dims.every(Number.isInteger) || cells > 262144)
    throw RangeError("Invalid irradiance cell count");
  const lo = triple(min, -1e6, 1e6, "volume minimum"),
    hi = triple(max, -1e6, 1e6, "volume maximum");
  const extent = hi.map((x, k) =>
    scalar(x - lo[k], 0.001, 2e6, "volume extent"),
  );
  const uniforms = new Float32Array([
    ...lo,
    4 * scalar(intensity, 0, 64, "intensity"),
    ...extent.map((e) => 1 / e),
    scalar(normalBias, 0, 3, "normalBias"),
  ]);
  const data = new Uint8Array(cells * 4);
  let g,
    revision = 0,
    geometry,
    busy = false;
  const volume = Object.freeze({
    size: dims,
    data,
    uniforms,
    get revision() {
      return revision;
    },
    setIntensity(value) {
      if (busy) throw Error("Volume update in progress");
      const next = Math.fround(4 * scalar(value, 0, 64, "intensity"));
      if (next !== uniforms[3]) {
        uniforms[3] = next;
        revision++;
      }
    },
    update(
      scene,
      {
        lights = [],
        iterations = 5,
        retention = 0.84,
        occluders,
        reuseGeometry = false,
      } = {},
    ) {
      if (busy) throw Error("Volume update in progress");
      if (!Number.isInteger(iterations) || iterations < 0 || iterations > 24)
        throw RangeError("Invalid propagation iterations");
      scalar(retention, 0, 0.98, "retention");
      if (!scene || typeof scene.update !== "function")
        throw TypeError("Expected a Scene");
      if (occluders !== undefined && typeof occluders !== "function")
        throw TypeError("Invalid occluders");
      if (
        typeof reuseGeometry !== "boolean" ||
        (reuseGeometry &&
          (geometry?.scene !== scene || occluders !== undefined))
      )
        throw RangeError("No compatible geometry snapshot");
      busy = true;
      try {
        const items = scene.update();
        const packed = prepareLightData(lights)(scene);
        g ??= makeGrid(dims, lo, extent);
        if (!reuseGeometry) {
          geometry = null;
          g.solid.fill(0);
          g.emission.fill(0);
          const budget = { occupied: 0, samples: 0, triangles: 0, vertices: 0 };
          for (const item of items) {
            if (
              item.material.alphaMode === "BLEND" ||
              (occluders && !occluders(item))
            )
              continue;
            budget.triangles += item.mesh.indices.length / 3;
            budget.vertices += item.mesh.positions.length / 3;
            if (budget.triangles > 1000000 || budget.vertices > 1000000)
              throw RangeError("Irradiance geometry budget exceeded");
            const length = item.mesh.positions.length;
            if (length > g.vertices.length)
              g.vertices = new Float32Array(
                Math.max(length, Math.min(3000000, g.vertices.length * 2)),
              );
            raster(g, item, budget);
          }
          geometry = { scene, ...budget };
        }
        const { values, faces } = transport(g, packed, iterations, retention);
        let changed = false,
          lit = 0;
        for (let id = 0; id < cells; id++) {
          const a = id * 4;
          for (let k = 0; k < 3; k++) {
            const value = Math.round(
              255 * Math.sqrt(Math.min(1, 0.25 * values[id * 3 + k])),
            );
            if (value !== data[a + k]) {
              data[a + k] = value;
              changed = true;
            }
          }
          const alpha = g.solid[id] ? 255 : 0;
          if (data[a + 3] !== alpha) {
            data[a + 3] = alpha;
            changed = true;
          }
          if (data[a] || data[a + 1] || data[a + 2]) lit++;
        }
        if (changed) revision++;
        return {
          cells,
          occupied: geometry.occupied,
          triangles: geometry.triangles,
          faces,
          lit,
          iterations,
          reused: reuseGeometry,
          revision,
          bytes: data.byteLength,
        };
      } finally {
        busy = false;
      }
    },
  });
  volumes.add(volume);
  return volume;
}
