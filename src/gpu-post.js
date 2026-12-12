import { hdrSettings } from "./post.js";

// The fullscreen triangle has top-left UV origin. Each draw uses firstInstance
// to pass the source level (or level count for resolve) without buffer writes.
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
@group(0) @binding(2) var glow: texture_2d<f32>;
override exposure: f32 = 1;
override bloom: f32 = 0;
override threshold: f32 = 1;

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
@fragment fn resolve(v: Vertex) -> @location(0) vec4f {
  var c = textureSampleLevel(source, linearSampler, v.uv, 0).rgb;
  if (bloom > 0.) {
    c += (bloom / f32(max(v.level,1u))) * textureSampleLevel(glow, linearSampler, v.uv, 0).rgb;
  }
  c = clamp(c * exposure, vec3f(0), vec3f(16384));
  c = saturate(c * (2.51*c + 0.03) / (c * (2.43*c + 0.59) + 0.14));
  return vec4f(select(12.92*c, 1.055*pow(c, vec3f(1./2.4))-0.055, c >= vec3f(0.0031308)), 1);
}`;

export function gpuHDRSettings(hdr) {
  const settings = hdrSettings(hdr);
  if (settings?.taa) throw RangeError("WebGPU HDR does not support taa");
  return settings;
}

export async function createGPUPost(device, format, hdr) {
  const settings = gpuHDRSettings(hdr);
  if (!settings) return null;
  const { exposure, bloom, threshold, levels, maxBytes } = settings;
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
  const [resolve, down, up] = await Promise.all([
    pipeline("resolve", { format }, { exposure, bloom }),
    bloom && pipeline("reduce", { format: color }, { threshold }),
    bloom &&
      levels > 1 &&
      pipeline("expand", {
        format: color,
        blend: { color: additive, alpha: additive },
      }),
  ]);

  const textures = [],
    passes = [];
  let scene;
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
    let total = depth * 2;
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
    textures.length = passes.length = 0;
    scene = undefined;
  }
  function plan(pipeline, level, destination, ...inputs) {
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
      const views = sizes.map((size) => {
        const texture = device.createTexture({
          format: color,
          size,
          usage:
            GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        });
        textures.push(texture);
        return texture.createView();
      });
      scene = views[0];
      const last = views.length - 1;
      for (let i = 0; i < last; i++) plan(down, i, views[i + 1], views[i]);
      for (let i = last; i > 1; i--) plan(up, i, views[i - 1], views[i]);
      plan(resolve, last, null, scene, views[1] ?? scene);
      return scene;
    } catch (error) {
      dispose();
      throw error;
    }
  }
  function end(encoder, outputView) {
    for (const { pipeline, group, level, destination } of passes) {
      const pass = encoder.beginRenderPass({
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
      pass.draw(3, 1, 0, level);
      pass.end();
    }
    return passes.length;
  }
  return { bytes, begin, end, dispose };
}
