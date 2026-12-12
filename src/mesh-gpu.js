import { basis, planes, visibleBox } from "./landscape.js";

// Each instance is the same 48-byte record used by the WebGL2 renderer.
const source = `
struct Lamp { center: vec4f, color: vec4f }
struct Scene {
 eye: vec4f, right: vec4f, up: vec4f, forward: vec4f,
 lamps: array<Lamp,4>
}
@group(0) @binding(0) var<uniform> scene:Scene;
struct Surface {
 @builtin(position) clip:vec4f,
 @location(0) pos:vec3f,
 @location(1) @interpolate(flat) tint:vec4f,
 @location(2) @interpolate(flat) material:f32
}
@vertex fn vertex(
 @location(0) point:vec4f,
 @location(1) tr:vec4f,
 @location(2) q:vec4f,
 @location(3) tint:vec4f
)->Surface {
 let v=point.xyz*tr.w;
 let p=tr.xyz+v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);
 let rel=p-scene.eye.xyz;
 let z=dot(scene.forward.xyz,rel);
 // WebGPU maps the near and far planes to 0 and 1.
 let clip=vec4f(dot(scene.right.xyz,rel)*scene.right.w,
 dot(scene.up.xyz,rel)*scene.up.w,(z-.08)*450./449.92,z);
 return Surface(clip,p,tint,point.w);
}
fn tone(x:vec3f)->vec3f{
 let mapped=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 return pow(clamp(mapped,vec3f(0.),vec3f(1.)),vec3f(.454545));
}
fn illuminate(n:vec3f,v:vec3f,l:vec3f,albedo:vec3f)->vec3f {
 let diffuse=max(dot(n,l),0.);
 let halfVector=(l+v)*inverseSqrt(max(1e-8,dot(l+v,l+v)));
 let highlight=pow(clamp(dot(n,halfVector),0.,1.),48.);
 return diffuse*(albedo+.82*highlight);
}
@fragment fn fragment(s:Surface)->@location(0) vec4f {
 let v=normalize(scene.eye.xyz-s.pos);
 let n0=normalize(cross(dpdx(s.pos),dpdy(s.pos)));
 let n=select(n0,-n0,dot(n0,v)<0.);
 let rim=pow(max(0.,1.-dot(n,v)),3.);
 let tinted=max(s.tint.rgb*s.tint.a,vec3f(0.));
 var base=tinted;
 switch u32(s.material) {
 case 0u:{base=vec3f(.035,.055,.092);}
 case 1u:{base=vec3f(.8,.84,.93);}
 case 2u:{return vec4f(tone(tinted),1.);}
 case 3u:{base=vec3f(.99,.086,.01);}
 case 4u:{base=vec3f(.024,.15,.26);}
 default:{}
 }
 let sky=vec3f(.075,.15,.3);
 let key=normalize(vec3f(-.45,.78,-.42));
 var color=base*(sky*(.7+.5*n.y)+.04)+rim*sky;
 color+=vec3f(1.1,.9,.76)*illuminate(n,v,key,base);
 for(var i=0u;i<u32(scene.eye.w);i++){
  let lamp=scene.lamps[i];
  let d=lamp.center.xyz-s.pos;
  let square=dot(d,d);
  let fall=saturate(1.-square*lamp.center.w);
  let l=d*inverseSqrt(max(.00001,square));
  color+=lamp.color.xyz*fall*fall*illuminate(n,v,l,base);
 }
 let fog=1.-exp(-.00025*distance(s.pos,scene.eye.xyz)*distance(s.pos,scene.eye.xyz));
 return vec4f(mix(tone(color),vec3f(.026,.04,.08),fog),1.);
}`;

function finite3(value) {
  return (
    value?.length === 3 &&
    [0, 1, 2].every(
      (i) =>
        Number.isFinite(value[i]) && Number.isFinite(Math.fround(value[i])),
    )
  );
}
function layout(stepMode, ...locations) {
  return {
    arrayStride: 16 * locations.length,
    stepMode,
    attributes: locations.map((shaderLocation, i) => ({
      shaderLocation,
      format: "float32x4",
      offset: i * 16,
    })),
  };
}
export async function createMeshRenderer(canvas) {
  const gpu = globalThis.navigator?.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter)
    throw Error("WebGPU adapter unavailable. Use HTTPS and a WebGPU browser.");
  const context = canvas.getContext("webgpu");
  if (!context) throw Error("WebGPU requires an unused canvas.");
  const device = await adapter.requestDevice();
  const format = gpu.getPreferredCanvasFormat();
  const depthFormat = "depth24plus";
  let pipeline;
  try {
    const module = device.createShaderModule({
      label: "AG+ mesh shader",
      code: source,
    });
    pipeline = await device.createRenderPipelineAsync({
      label: "AG+ opaque mesh pass",
      layout: "auto",
      vertex: {
        module,
        entryPoint: "vertex",
        buffers: [layout("vertex", 0), layout("instance", 1, 2, 3)],
      },
      fragment: { module, entryPoint: "fragment", targets: [{ format }] },
      depthStencil: {
        format: depthFormat,
        depthWriteEnabled: true,
        depthCompare: "less",
      },
    });
    context.configure({ device, format, alphaMode: "opaque" });
  } catch (e) {
    device.destroy();
    throw e;
  }
  const data = new Float32Array(48);
  const globals = device.createBuffer({
    size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: globals } }],
  });
  const streams = new Map();
  let depth,
    disposed = false,
    lost = false;
  device.lost.then(() => {
    lost = true;
  });
  function buffer(bytes, usage, initial) {
    const b = device.createBuffer({
      size: bytes,
      usage: usage | GPUBufferUsage.COPY_DST,
    });
    if (initial) device.queue.writeBuffer(b, 0, initial);
    return b;
  }
  function buffers(batch) {
    const { vertices, indices } = batch.mesh;
    const points = buffer(vertices.byteLength, GPUBufferUsage.VERTEX, vertices);
    const ids = buffer(indices.byteLength, GPUBufferUsage.INDEX, indices);
    const records = buffer(batch.data.byteLength, GPUBufferUsage.VERTEX);
    return {
      points,
      ids,
      records,
      pages: null,
      destroy() {
        points.destroy();
        ids.destroy();
        records.destroy();
      },
    };
  }
  function draw({
    eye,
    yaw = 0,
    pitch = 0,
    fov = 1,
    instances = [],
    lights = [],
    cull = true,
  }) {
    if (disposed || lost)
      throw Error(disposed ? "Renderer disposed" : "WebGPU device lost");
    const { width, height } = canvas;
    if (
      !width ||
      !height ||
      Math.max(width, height) > device.limits.maxTextureDimension2D
    )
      throw RangeError("Invalid drawing buffer size");
    if (
      !finite3(eye) ||
      !Number.isFinite(yaw) ||
      !Number.isFinite(pitch) ||
      !Number.isFinite(fov) ||
      !(fov > 0 && fov < Math.PI)
    )
      throw RangeError("Invalid camera");
    if (lights.length > 4) throw RangeError("At most four point lights");
    const m = basis(yaw, pitch),
      ty = Math.tan(fov * 0.5),
      tx = (ty * width) / height;
    if (
      !Number.isFinite(Math.fround(1 / tx)) ||
      !Number.isFinite(Math.fround(1 / ty))
    )
      throw RangeError("Invalid field of view");
    const clip = planes(m, tx, ty);
    data.set(eye);
    data[3] = lights.length;
    for (let i = 0; i < 3; i++) data.set(m.slice(i * 3, i * 3 + 3), 4 + i * 4);
    data[7] = 1 / tx;
    data[11] = 1 / ty;
    for (let i = 0; i < lights.length; i++) {
      const { position, radius, color } = lights[i] ?? {};
      if (
        !finite3(position) ||
        !finite3(color) ||
        !Number.isFinite(radius) ||
        radius <= 0 ||
        !Number.isFinite(Math.fround(1 / (radius * radius)))
      )
        throw RangeError("Invalid point light");
      const base = 16 + i * 8;
      data.set(position, base);
      data[base + 3] = 1 / (radius * radius);
      data.set(color, base + 4);
    }
    device.queue.writeBuffer(globals, 0, data);
    if (depth?.width !== width || depth?.height !== height) {
      depth?.destroy();
      depth = device.createTexture({
        size: [width, height],
        format: depthFormat,
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
    }
    const keep = new Set(instances);
    for (const [batch, res] of streams)
      if (!keep.has(batch)) {
        res.destroy();
        streams.delete(batch);
      }
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          clearValue: [0.026, 0.04, 0.08, 1],
          loadOp: "clear",
          storeOp: "store",
        },
      ],
      depthStencilAttachment: {
        view: depth.createView(),
        depthClearValue: 1,
        depthLoadOp: "clear",
        depthStoreOp: "discard",
      },
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    const stats = {
      calls: 0,
      possible: 0,
      submitted: 0,
      triangles: 0,
      uploadedBytes: 0,
    };
    for (const batch of instances) {
      if (!batch.count || !batch.mesh.indices.length) continue;
      stats.possible += batch.count;
      if (!streams.has(batch)) streams.set(batch, buffers(batch));
      const res = streams.get(batch);
      if (!batch.pages || batch.pages !== res.pages) {
        device.queue.writeBuffer(
          res.records,
          0,
          batch.data,
          0,
          batch.count * 12,
        );
        res.pages = batch.pages;
        stats.uploadedBytes += batch.count * 48;
      }
      pass.setVertexBuffer(0, res.points);
      pass.setVertexBuffer(1, res.records);
      pass.setIndexBuffer(res.ids, "uint32");
      function submit(start, count) {
        pass.drawIndexed(batch.mesh.indices.length, count, 0, 0, start);
        stats.calls++;
        stats.submitted += count;
        stats.triangles += (count * batch.mesh.indices.length) / 3;
      }
      if (cull && batch.pages) {
        let first = 0,
          count = 0;
        for (const p of batch.pages) {
          if (visibleBox(p, eye, clip, 1)) {
            if (!count) first = p.start;
            count += p.count;
          } else if (count) {
            submit(first, count);
            count = 0;
          }
        }
        if (count) submit(first, count);
      } else submit(0, batch.count);
    }
    pass.end();
    device.queue.submit([encoder.finish()]);
    return stats;
  }
  draw.lost = device.lost;
  draw.dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const res of streams.values()) res.destroy();
    streams.clear();
    globals.destroy();
    depth?.destroy();
    context.unconfigure();
    device.destroy();
  };
  return draw;
}
