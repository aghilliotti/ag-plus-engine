import { hdrSettings, jitter } from "./post.js";

// The fullscreen triangle has top-left UV origin. Each draw uses firstInstance
// to pass a bloom level, level count or history age without buffer writes.
const shader = `
struct Vertex {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
  @location(1) @interpolate(flat) level: u32,
}
@vertex fn fullscreen(@builtin(vertex_index) i: u32, @builtin(instance_index) level: u32) -> Vertex {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Vertex(vec4f(uv * vec2f(2,-2) + vec2f(-1,1), 0, 1), uv, level);
}
@group(0) @binding(0) var linearSampler: sampler;
@group(0) @binding(1) var source: texture_2d<f32>;
@group(0) @binding(2) var auxiliary: texture_2d<f32>;
@group(0) @binding(3) var velocity: texture_2d<f32>;
@fragment fn accumulate(v: Vertex) -> @location(0) vec4f {
  let p = vec2i(v.position.xy);
  let size = vec2i(textureDimensions(source));
  let motion = textureLoad(velocity, p, 0);
  let current = textureLoad(source, p, 0).rgb;
  // A transparent fragment cannot supply a single depth for the composite.
  let fresh = vec4f(current, motion.w);
  let prev = v.uv - motion.xy;
  if (v.level == 0u || motion.z < 0. || any(prev < vec2f(0)) || any(prev >= vec2f(1))) {
    return fresh;
  }
  let speed = length(motion.xy * vec2f(size));
  let depth = textureLoad(auxiliary, min(vec2i(prev * vec2f(size)), size-1), 0).a;
  // Keep subpixel coverage at rest, but reject disocclusions during motion.
  if (depth < 0. || (speed > .1 && abs(depth-motion.z) > .025*max(.0001,max(depth,motion.z)))) {
    return fresh;
  }
  var lo = current;
  var hi = current;
  for (var x = -1; x <= 1; x++) {
    for (var y = -1; y <= 1; y++) {
      let c = textureLoad(source, clamp(p+vec2i(x,y),vec2i(0),size-1), 0).rgb;
      lo = min(lo,c);
      hi = max(hi,c);
    }
  }
  let prior = clamp(textureSampleLevel(auxiliary,linearSampler,prev,0).rgb,lo,hi);
  let weight = f32(v.level)/f32(v.level+1u) * clamp(1.-speed*.055,.15,1.);
  return vec4f(mix(current,prior,weight),motion.w);
}
override exposure: f32 = 1;
override bloom: f32 = 0;
override threshold: f32 = 1;
override occlusion: f32 = 0;
override sharpen: f32 = 0;
override contrast: f32 = 1;
override saturation: f32 = 1;
override vignette: f32 = 0;

fn sampleLight(at: vec2f, t: f32) -> vec3f {
  let c = textureSampleLevel(source, linearSampler, at, 0).rgb;
  if (t == 0) { return c; }
  let brightness = max(c.r, max(c.g, c.b));
  let knee = max(0.0001, t * 0.5);
  let soft = clamp(brightness - t + knee, 0., 2. * knee);
  let contribution = max(brightness - t, soft * soft / (4. * knee));
  return c * (contribution / max(0.0001, brightness));
}
@fragment fn reduce(v: Vertex) -> @location(0) vec4f {
  let t = select(0., threshold, v.level == 0u);
  let d = 0.5 / vec2f(textureDimensions(source));
  let e = vec2f(d.x, -d.y);
  let c = sampleLight(v.uv+d,t) + sampleLight(v.uv-d,t)
        + sampleLight(v.uv+e,t) + sampleLight(v.uv-e,t);
  return vec4f(min(c * 0.25, vec3f(8192)), 1);
}
@fragment fn expand(v: Vertex) -> @location(0) vec4f {
  let d = 1. / vec2f(textureDimensions(source));
  var c = vec3f(0);
  for (var i = -1; i <= 1; i++) {
    for (var j = -1; j <= 1; j++) {
      let weight = f32((2-abs(i)) * (2-abs(j)));
      c += textureSampleLevel(source, linearSampler, v.uv + vec2f(f32(i),f32(j))*d, 0).rgb * weight;
    }
  }
  return vec4f(c / 16., 0);
}
// Opposing reciprocal-depth samples cancel planar slopes (see post.js).
fn cavity(p: vec2i, d: vec2i, size: vec2i, z: f32) -> f32 {
  if (any(p < abs(d)) || any(p+abs(d) >= size)) { return 0.; }
  let pairZ = vec2f(textureLoad(source,p+d,0).w,textureLoad(source,p-d,0).w);
  if (min(pairZ.x,pairZ.y) <= 0.) { return 0.; }
  let delta = z/pairZ-1.;
  let jump = max(abs(delta.x),abs(delta.y));
  return smoothstep(.002,.026,delta.x+delta.y)*(1.-smoothstep(.04,.14,jump));
}
@fragment fn resolve(v: Vertex) -> @location(0) vec4f {
  var c = textureSampleLevel(source, linearSampler, v.uv, 0).rgb;
  let p = vec2i(v.position.xy);
  let size = vec2i(textureDimensions(source));
  if (sharpen > 0.) {
    let a = textureLoad(source,max(p-vec2i(1,0),vec2i(0)),0).rgb;
    let b = textureLoad(source,min(p+vec2i(1,0),size-1),0).rgb;
    let l = textureLoad(source,max(p-vec2i(0,1),vec2i(0)),0).rgb;
    let r = textureLoad(source,min(p+vec2i(0,1),size-1),0).rgb;
    let lo = min(c,min(min(a,b),min(l,r)));
    let hi = max(c,max(max(a,b),max(l,r)));
    c = clamp(c+sharpen*(c-.25*(a+b+l+r)),lo,hi);
  }
  if (occlusion > 0.) {
    let z = textureLoad(source,p,0).w;
    if (z > 0.) {
      let radius = max(1,i32(floor(f32(size.y)/240.+.5)));
      var shade = 0.;
      for (var i = 0; i < 2; i++) {
        let d = radius*(1+2*i);
        shade += cavity(p,vec2i(d,0),size,z)+cavity(p,vec2i(0,d),size,z)
               + cavity(p,vec2i(d,d),size,z)+cavity(p,vec2i(d,-d),size,z);
      }
      c *= 1.-.045*occlusion*shade*(1.-smoothstep(.65,2.,max(c.r,max(c.g,c.b))));
    }
  }
  if (bloom > 0.) {
    c += (bloom / f32(max(v.level,1u))) * textureSampleLevel(auxiliary, linearSampler, v.uv, 0).rgb;
  }
  c = clamp(c * exposure, vec3f(0), vec3f(16384));
  c = saturate(c * (2.51*c + 0.03) / (c * (2.43*c + 0.59) + 0.14));
  if (contrast != 1.) { c += 2.*(contrast-1.)*c*(1.-c)*(c-.5); }
  if (saturation != 1.) { c = saturate(mix(vec3f(dot(c,vec3f(.2126,.7152,.0722))),c,saturation)); }
  if (vignette > 0.) {
    let q = v.uv*2.-1.;
    c *= 1.-.65*vignette*smoothstep(.15,2.,dot(q,q));
  }
  return vec4f(select(12.92*c, 1.055*pow(c, vec3f(1./2.4))-0.055, c >= vec3f(0.0031308)), 1);
}`;

export const gpuHDRSettings = hdrSettings;

export async function createGPUPost(device, format, hdr) {
  const settings = gpuHDRSettings(hdr);
  if (!settings) return null;
  const { exposure, bloom, threshold, levels, maxBytes, taa } = settings;
  const { occlusion, sharpen, contrast, saturation, vignette } = settings;
  const color = "rgba16float";
  const module = device.createShaderModule({ code: shader });
  const sampler = device.createSampler({
    minFilter: "linear",
    magFilter: "linear",
  });
  const additive = { srcFactor: "one", dstFactor: "one" };
  function pipeline(entryPoint, target, constants = {}) {
    return device.createRenderPipelineAsync({
      layout: "auto",
      vertex: { module, entryPoint: "fullscreen" },
      fragment: { module, entryPoint, constants, targets: [target] },
    });
  }
  const [resolve, down, up, temporal] = await Promise.all([
    pipeline(
      "resolve",
      { format },
      { exposure, bloom, occlusion, sharpen, contrast, saturation, vignette },
    ),
    bloom && pipeline("reduce", { format: color }, { threshold }),
    bloom &&
      levels > 1 &&
      pipeline("expand", {
        format: color,
        blend: { color: additive, alpha: additive },
      }),
    taa && pipeline("accumulate", { format: color }),
  ]);

  const textures = [],
    plans = [];
  let scene,
    motion,
    previous,
    frame = 0;
  function reset() {
    previous = undefined;
    frame = 0;
  }
  function project(camera, width, height, write, uniform) {
    if (
      previous &&
      previous[3] * camera[3] +
        previous[7] * camera[7] +
        previous[11] * camera[11] <
        0.8
    )
      reset();
    const [x, y] = jitter[frame % jitter.length];
    const dx = x / (16 * width),
      dy = y / (16 * height);
    const data = new Float32Array(20);
    data.set(previous ?? camera);
    data.set([1 / width, 1 / height, dx, -dy], 16);
    write(uniform, data);
    const raster = camera.slice();
    for (let i = 0; i < 16; i += 4) {
      raster[i] += 2 * dx * camera[i + 3];
      raster[i + 1] += 2 * dy * camera[i + 3];
    }
    return raster;
  }
  function bytes(width, height, sizes) {
    if (
      ![width, height].every(
        (n) =>
          Number.isInteger(n) &&
          n > 0 &&
          n <= device.limits.maxTextureDimension2D,
      )
    )
      throw RangeError("Invalid HDR dimensions");
    const depth = width * height * 4;
    let total = depth * (taa ? 8 : 2);
    sizes?.push([width, height]);
    if (bloom)
      for (let i = 0; i < levels; i++) {
        width = Math.ceil(width / 2);
        height = Math.ceil(height / 2);
        total += width * height * 8;
        sizes?.push([width, height]);
        if (width === 1 && height === 1) break;
      }
    if (total + depth > maxBytes)
      throw RangeError("HDR target exceeds maxBytes");
    return total;
  }
  function dispose() {
    for (const texture of textures) texture.destroy();
    textures.length = plans.length = 0;
    scene = motion = undefined;
    reset();
  }
  function plan(passes, pipeline, level, destination, ...inputs) {
    const group = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [sampler, ...inputs].map((resource, binding) => ({
        binding,
        resource,
      })),
    });
    passes.push({ pipeline, group, level, destination });
  }
  function begin(width, height) {
    if (textures[0]?.width === width && textures[0].height === height)
      return scene;
    const sizes = [];
    bytes(width, height, sizes);
    dispose();
    try {
      function target(size) {
        const texture = device.createTexture({
          format: color,
          size,
          usage:
            GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        });
        textures.push(texture);
        return texture.createView();
      }
      const views = sizes.map(target);
      scene = views[0];
      const last = views.length - 1;
      if (taa) motion = target(sizes[0]);
      const history = taa ? [target(sizes[0]), target(sizes[0])] : [scene];
      for (const [i, input] of history.entries()) {
        const passes = [];
        plans.push(passes);
        if (taa)
          plan(passes, temporal, 0, input, scene, history[1 - i], motion);
        views[0] = input;
        for (let j = 0; j < last; j++)
          plan(passes, down, j, views[j + 1], views[j]);
        for (let j = last; j > 1; j--)
          plan(passes, up, j, views[j - 1], views[j]);
        plan(passes, resolve, last, null, input, views[1] ?? input);
      }
      return scene;
    } catch (error) {
      dispose();
      throw error;
    }
  }
  function end(encoder, outputView, finalTimestamp) {
    const passes = plans[taa ? frame % 2 : 0];
    for (const { pipeline, group, level, destination } of passes) {
      const pass = encoder.beginRenderPass({
        timestampWrites: destination ? undefined : finalTimestamp,
        colorAttachments: [
          {
            view: destination ?? outputView,
            loadOp: pipeline === up ? "load" : "clear",
            storeOp: "store",
          },
        ],
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, group);
      pass.draw(
        3,
        1,
        0,
        pipeline === temporal ? Math.min(frame, jitter.length - 1) : level,
      );
      pass.end();
    }
    return passes.length;
  }
  function commit(camera) {
    if (!taa) return 0;
    previous = camera;
    return Math.min(++frame, jitter.length);
  }
  return {
    taa,
    bytes,
    begin,
    project,
    get motion() {
      return motion;
    },
    end,
    commit,
    reset,
    dispose,
  };
}
