import { packCamera } from "./gpu.js";
const shared = `
struct Camera { eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, opts:vec4f }
struct Instance { tr: vec4f, q:vec4f, color:vec4f }
@group(0) @binding(0) var<uniform> f:Camera;
@group(0) @binding(1) var<storage,read> objects:array<Instance>;
`;
const compute =
  shared +
  `
struct Command { indices:u32, count:atomic<u32>, first:u32, base:i32, instance:u32 }
@group(0) @binding(2) var<storage, read_write> nearIds:array<u32>;
@group(0) @binding(3) var<storage, read_write> farIds:array<u32>;
@group(0) @binding(4) var<storage, read_write> args:array<Command,2>;
@compute @workgroup_size(128)
fn filterScene(@builtin(global_invocation_id) gid:vec3u) {
 let id=gid.x;
 if(id>=u32(f.limits.w)){return;}
 let tr=objects[id].tr;
 let offset=tr.xyz-f.eye.xyz;
 let local=vec3f(dot(f.right.xyz,offset),dot(f.up.xyz,offset),dot(f.forward.xyz,offset));
 let lens=vec2f(f.right.w,f.up.w);
 let r=f.opts.y*tr.w+.0001;
 if(f.opts.x>0. && (local.z+r<f.limits.x || local.z-r>f.limits.y || any(abs(local.xy)>local.z*lens+r*sqrt(1.+lens*lens)))) {return;}
 if(r*f.forward.w < f.opts.z*f.up.w*max(local.z-r,0.)){
   farIds[atomicAdd(&args[1].count,1u)]=id;
 }else{
   nearIds[atomicAdd(&args[0].count,1u)]=id;
 }
}`;
const geometry =
  shared +
  `
@group(0) @binding(2) var<storage,read> ids:array<u32>;
struct Surface { @builtin(position) clip:vec4f, @location(0) pos:vec3f, @location(1) color:vec4f }
@vertex fn vertex(@location(0) point:vec4f,@builtin(instance_index) index:u32)->Surface {
 let item=objects[ids[index]];
 let p=point.xyz*item.tr.w;
 let q=item.q;
 let rel=p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+item.tr.xyz-f.eye.xyz;
 let z=dot(f.forward.xyz,rel);
 let clip=vec4f(dot(f.right.xyz,rel)/f.right.w,dot(f.up.xyz,rel)/f.up.w,(z-f.limits.x)*f.limits.y/(f.limits.y-f.limits.x),z);
 return Surface(clip,rel,item.color);
}
@fragment fn fragment(s:Surface)->@location(0) vec4f {
 let v=normalize(-s.pos);
 let n0=normalize(cross(dpdx(s.pos),dpdy(s.pos)));
 let n=select(n0,-n0,dot(n0,v)<0.);
 let sun=normalize(vec3f(.46,.285,.86));
 let key=max(dot(n,sun),0.);
 let edge=pow(1.-saturate(dot(n,v)),3.);
 let glow=pow(saturate(dot(reflect(-sun,n),v)),8.);
 let fill=vec3f(.023,.047,.12)*(.8+.5*n.y);
 let tint=s.color.rgb*s.color.a;
 let c=(tint*(fill+key*vec3f(2.2,1.4,.73)) + vec3f(.35,.5,.79)*(.14*edge+.55*glow))*f.limits.z;
 return vec4f(sqrt(max(vec3f(0.),c)/(1.+c)),1.);
}`;
const sky =
  shared +
  `
@vertex fn fullscreen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,1.,1.);
}
@fragment fn environment(@builtin(position) p:vec4f)->@location(0) vec4f {
 let uv=vec2f(2.*p.x/f.opts.w-1.,1.-2.*p.y/f.forward.w);
 let ray=normalize(f.forward.xyz+f.right.xyz*uv.x*f.right.w+f.up.xyz*uv.y*f.up.w);
 return vec4f(background(ray,f.eye.w),1.);
}
`;
export function meshRadius(mesh) {
  const v = mesh?.vertices,
    i = mesh?.indices;
  if (
    !(v instanceof Float32Array) ||
    !v.length ||
    v.length % 4 ||
    !(i instanceof Uint32Array) ||
    !i.length ||
    i.length % 3 ||
    !i.every((x) => x < v.length / 4) ||
    !v.every(Number.isFinite)
  )
    throw RangeError("Invalid indexed mesh");
  let r = 0;
  for (let j = 0; j < v.length; j += 4)
    r = Math.max(r, Math.hypot(v[j], v[j + 1], v[j + 2]));
  return r;
}

export async function createIndirectRenderer(
  canvas,
  batch,
  { coarse = batch.mesh, background } = {},
) {
  const { mesh, count, data } = batch;
  const radius = Math.max(meshRadius(mesh), meshRadius(coarse));
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 1048576 ||
    !(data instanceof Float32Array) ||
    data.length < count * 12 ||
    !data.subarray(0, count * 12).every(Number.isFinite)
  )
    throw RangeError("Invalid instance batch");
  for (let i = 0; i < count * 12; i += 12) {
    if (
      data[i + 3] <= 0 ||
      Math.abs(Math.hypot(...data.subarray(i + 4, i + 8)) - 1) > 0.0001
    )
      throw RangeError("Expected positive scale and unit quaternion");
  }
  const adapter = await globalThis.navigator?.gpu?.requestAdapter();
  if (!adapter) throw Error("WebGPU unavailable");
  const device = await adapter.requestDevice(),
    queue = device.queue;
  try {
    const context = canvas.getContext("webgpu");
    const format = navigator.gpu.getPreferredCanvasFormat(),
      usage = GPUBufferUsage;
    context.configure({ device, format, alphaMode: "opaque" });
    function buffer(size, flags, init) {
      const b = device.createBuffer({
        size,
        usage: flags | (init ? usage.COPY_DST : 0),
      });
      if (init) queue.writeBuffer(b, 0, init);
      return b;
    }
    const globals = buffer(96, usage.UNIFORM | usage.COPY_DST);
    const instances = buffer(
      count * 48,
      usage.STORAGE,
      data.subarray(0, count * 12),
    );
    const ids = [0, 1].map(() => buffer(count * 4, usage.STORAGE));
    const commands = buffer(
      40,
      usage.STORAGE | usage.INDIRECT | usage.COPY_SRC,
      new Uint32Array([
        mesh.indices.length,
        0,
        0,
        0,
        0,
        coarse.indices.length,
        0,
        0,
        0,
        0,
      ]),
    );
    const module = (code) => device.createShaderModule({ code });
    const select = await device.createComputePipelineAsync({
      layout: "auto",
      compute: { module: module(compute) },
    });
    const render = (source, isSky = false) => {
      const shader = module(source);
      return device.createRenderPipelineAsync({
        layout: "auto",
        vertex: {
          module: shader,
          buffers: isSky
            ? []
            : [
                {
                  arrayStride: 16,
                  attributes: [
                    { shaderLocation: 0, offset: 0, format: "float32x4" },
                  ],
                },
              ],
        },
        fragment: { module: shader, targets: [{ format }] },
        depthStencil: {
          format: "depth24plus",
          depthWriteEnabled: !isSky,
          depthCompare: isSky ? "less-equal" : "less",
        },
      });
    };
    const surface = await render(geometry),
      env = background ? await render(sky + background, true) : null;
    function group(p, buffers) {
      return device.createBindGroup({
        layout: p.getBindGroupLayout(0),
        entries: buffers.map((buffer, binding) => ({
          binding,
          resource: { buffer },
        })),
      });
    }
    const filterGroup = group(select, [globals, instances, ...ids, commands]);
    const environment = env && group(env, [globals]);
    const streams = [mesh, coarse].map((m, i) => ({
      vertices: buffer(m.vertices.byteLength, usage.VERTEX, m.vertices),
      indices: buffer(m.indices.byteLength, usage.INDEX, m.indices),
      group: group(surface, [globals, instances, ids[i]]),
    }));
    let depth,
      dead = false;
    device.lost.then(() => (dead = true));
    function draw({ lodPixels = 6, ...camera }) {
      if (dead) throw Error("Renderer unavailable");
      const { width, height } = canvas;
      if (
        !Number.isFinite(lodPixels) ||
        lodPixels < 0 ||
        Math.max(width, height) > device.limits.maxTextureDimension2D
      )
        throw RangeError("Invalid viewport or detail cutoff");
      const frame = packCamera(camera, width, height, count);
      frame.set([radius * 1.001, lodPixels, width], 21);
      if (
        !frame.every(Number.isFinite) ||
        frame[7] <= 0 ||
        frame[11] <= 0 ||
        frame[17] <= frame[16]
      )
        throw RangeError("Invalid projection");
      queue.writeBuffer(globals, 0, frame);
      if (depth?.width !== width || depth?.height !== height) {
        depth?.destroy();
        depth = device.createTexture({
          size: [width, height],
          format: "depth24plus",
          usage: GPUTextureUsage.RENDER_ATTACHMENT,
        });
      }
      const encoder = device.createCommandEncoder();
      encoder.clearBuffer(commands, 4, 4);
      encoder.clearBuffer(commands, 24, 4);
      const pass = encoder.beginComputePass();
      pass.setPipeline(select);
      pass.setBindGroup(0, filterGroup);
      pass.dispatchWorkgroups(Math.ceil(frame[19] / 128));
      pass.end();
      const main = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: context.getCurrentTexture().createView(),
            clearValue: [0.015, 0.025, 0.06, 1],
            loadOp: "clear",
            storeOp: "store",
          },
        ],
        depthStencilAttachment: {
          view: depth.createView(),
          depthLoadOp: "clear",
          depthClearValue: 1,
          depthStoreOp: "discard",
        },
      });
      main.setPipeline(surface);
      for (const [i, s] of streams.entries()) {
        main.setBindGroup(0, s.group);
        main.setVertexBuffer(0, s.vertices);
        main.setIndexBuffer(s.indices, "uint32");
        main.drawIndexedIndirect(commands, i * 20);
      }
      if (env) {
        main.setPipeline(env);
        main.setBindGroup(0, environment);
        main.draw(3);
      }
      main.end();
      queue.submit([encoder.finish()]);
    }
    draw.inspect = async () => {
      if (dead) throw Error("Renderer unavailable");
      const target = buffer(40, usage.MAP_READ | usage.COPY_DST);
      try {
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(commands, 0, target, 0, 40);
        queue.submit([encoder.finish()]);
        await target.mapAsync(GPUMapMode.READ);
        const d = new Uint32Array(target.getMappedRange());
        return {
          fine: d[1],
          coarse: d[6],
          submitted: d[1] + d[6],
          triangles: (d[1] * d[0] + d[6] * d[5]) / 3,
        };
      } finally {
        target.destroy();
      }
    };
    draw.dispose = () => {
      if (!dead) {
        dead = true;
        context.unconfigure();
        device.destroy();
      }
    };
    draw.lost = device.lost;
    return draw;
  } catch (error) {
    device.destroy();
    throw error;
  }
}
