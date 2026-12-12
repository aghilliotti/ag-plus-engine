import { view } from "./stage.js";

// Transpose the combined matrix to get clip half-spaces in local coordinates.
// The support function of the local box works even under reflection and shear.
const shared = `
struct Frame {
  camera:mat4x4f, eye:vec3f, count:u32, sun:vec3f, ambient:f32
}
struct Item {
  color:vec4f, emission:vec4f,
  center:vec3f, batch:u32, extent:vec3f, start:u32,
  sign:f32, flatNormal:f32, twoSided:f32, pad:f32
}
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var<storage,read> items:array<Item>;
@group(0) @binding(4) var<storage,read> models:array<mat4x4f>;
`;
// The visibility list is empty before culling. Reuse its allocation to
// scatter compact transform patches, then overwrite it with survivor IDs.
const scatter = `
@group(0) @binding(0) var<storage,read> edits:array<u32>;
@group(0) @binding(1) var<storage,read_write> models:array<mat4x4f>;
fn column(i:u32)->vec4f {
  return bitcast<vec4f>(vec4u(edits[i],edits[i+1u],edits[i+2u],edits[i+3u]));
}
@compute @workgroup_size(64)
fn scatterModels(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=edits[0]){return;}
  let p=id.x*17u+1u;
  models[edits[p]]=mat4x4f(column(p+1u),column(p+5u),column(p+9u),column(p+13u));
}`;
const compute =
  shared +
  `
struct Command { indices:u32, count:atomic<u32>, first:u32, base:i32, firstInstance:u32 }
@group(0) @binding(2) var<storage,read_write> commands:array<Command>;
@group(0) @binding(3) var<storage,read_write> ids:array<u32>;
fn outside(p:vec4f, center:vec3f, extent:vec3f)->bool {
  let radius = dot(abs(p.xyz), extent);
  let distance = dot(p.xyz, center) + p.w;
  let tolerance = 1e-5 * (1. + abs(p.w) + dot(abs(p.xyz), abs(center)) + radius);
  return distance + radius < -tolerance;
}
@compute @workgroup_size(64)
fn cull(@builtin(global_invocation_id) id:vec3u) {
  if(id.x>=frame.count){return;}
  let item=items[id.x];
  let m=transpose(frame.camera*models[id.x]);
  for(var i=0;i<3;i++){
    if(outside(m[3]+m[i],item.center,item.extent) ||
       outside(m[3]-m[i],item.center,item.extent)){return;}
  }
  ids[item.start+atomicAdd(&commands[item.batch].count,1u)]=id.x;
}`;
const render =
  shared +
  `
struct Surface {
  @builtin(position) clip:vec4f,
  @location(0) pos:vec3f,
  @location(1) normal:vec3f,
  @location(2) color:vec4f,
  @location(3) emission:vec4f,
  @location(4) flags:vec3f
}
@vertex fn vertex(@location(0) p:vec3f,@location(1) normal:vec3f,@location(2) id:u32)->Surface {
  let item=items[id];
  let model=models[id];
  let world=model*vec4f(p,1.);
  let clip=frame.camera*world;
  let a=model[0].xyz;
  let b=model[1].xyz;
  let c=model[2].xyz;
  let cofactor=mat3x3f(cross(b,c),cross(c,a),cross(a,b));
  return Surface(vec4f(clip.xy,.5*(clip.z+clip.w),clip.w),world.xyz,
    item.sign*(cofactor*normal),item.color,item.emission,
    vec3f(item.sign,item.flatNormal,item.twoSided));
}
@fragment fn fragment(s:Surface,@builtin(front_facing) front:bool)->@location(0) vec4f {
  let face=cross(dpdy(s.pos),dpdx(s.pos));
  let back=front==(s.flags.x<0.);
  if(back && s.flags.z==0.){discard;}
  let n=normalize(select(select(s.normal,-s.normal,back),face,s.flags.y>0.));
  let v=normalize(frame.eye-s.pos);
  let l=frame.sun;
  let h=normalize(v+l+vec3f(.000001));
  let base=s.color.rgb;
  let metal=s.color.a;
  let rough=s.emission.a;
  let nl=max(dot(n,l),0.);
  let nv=max(dot(n,v),.0001);
  let nh=saturate(dot(n,h));
  let vh=saturate(dot(v,h));
  let a2=pow(max(.065,rough),4.);
  let d=nh*nh*(a2-1.)+1.;
  let distribution=a2/(3.14159265*d*d);
  let g=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  let f0=mix(vec3f(.04),base,metal);
  let f=mix(f0,vec3f(1.),pow(1.-vh,5.));
  let direct=nl*((1.-f)*(1.-metal)*base*.318309886+f*distribution*g);
  let sky=mix(vec3f(.32,.28,.26),vec3f(.89,.95,1.),.5+.5*n.y);
  let spec=mix(f0,vec3f(1.),pow(1.-saturate(nv),5.))*(1.-.53*rough)*(.81+.48*reflect(-v,n).y);
  let c=clamp(s.emission.rgb+direct*vec3f(3.9,3.75,3.55)+
      frame.ambient*(sky*base*(1.-metal)+spec),vec3f(0.),vec3f(16384.));
  let x=saturate(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
  return vec4f(select(12.92*x,1.055*pow(x,vec3f(1./2.4))-.055,x>=vec3f(.0031308)),1.);
}`;

const stride = 144,
  attributes = 80;
const aligned = (n) => 4 * Math.ceil(n / 4);
function finite(x) {
  if (!Number.isFinite(x) || !Number.isFinite(Math.fround(x)))
    throw RangeError("Expected finite float32");
  return x;
}
function triple(v, name) {
  if (!v || v.length !== 3 || (!Array.isArray(v) && !ArrayBuffer.isView(v)))
    throw TypeError(name + " requires three components");
  return Array.from(v, finite);
}
function display(x) {
  if (x < 0) throw RangeError("Negative background");
  x = Math.min(x, 16384);
  const y = Math.min(
    1,
    (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14),
  );
  return y < 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055;
}
function bounds(positions) {
  const result = [];
  for (let i = 0; i < 3; i++) {
    let lo = Infinity,
      hi = -Infinity;
    for (let j = i; j < positions.length; j += 3) {
      lo = Math.min(lo, positions[j]);
      hi = Math.max(hi, positions[j]);
    }
    result[i] = finite((lo + hi) / 2);
    result[i + 3] = finite((hi - lo) / 2);
  }
  return result;
}
function pack(data, words, index, { matrix: m, material, mesh }, batch) {
  const d =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (!Math.fround(finite(d))) throw RangeError("Singular world transform");
  const i = index * (attributes / 4);
  data.set(material.color ?? [0.8, 0.8, 0.8], i);
  data[i + 3] = material.metallic ?? 0;
  data.set(material.emissive ?? [0, 0, 0], i + 4);
  data[i + 7] = material.roughness ?? 0.5;
  for (let k = 0; k < 3; k++) {
    data[i + 8 + k] = batch.box[k];
    data[i + 12 + k] = batch.box[k + 3];
  }
  words[i + 11] = batch.index;
  words[i + 15] = batch.start;
  data[i + 16] = Math.sign(d);
  data[i + 17] = mesh.normals ? 0 : 1;
  data[i + 18] = material.doubleSided ? 1 : 0;
}

export async function createGPUStage(
  canvas,
  {
    background = [0.02, 0.025, 0.035],
    sun = [0.45, 0.85, 0.4],
    ambient = 0.3,
    shadows = false,
    maxBytes = 256 * 1024 ** 2,
  } = {},
) {
  if (typeof canvas?.getContext !== "function")
    throw TypeError("Expected canvas");
  if (shadows !== false)
    throw RangeError("WebGPU stage does not support shadows");
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0)
    throw RangeError("Invalid maxBytes");
  const clearValue = [...triple(background, "background").map(display), 1];
  const direction = triple(sun, "sun"),
    length = Math.hypot(...direction);
  if (!length || finite(ambient) < 0)
    throw RangeError("Invalid sun or ambient");
  const gpu = globalThis.navigator?.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) throw Error("WebGPU adapter unavailable");
  const device = await adapter.requestDevice();
  try {
    const format = gpu.getPreferredCanvasFormat();
    const module = device.createShaderModule({ code: render });
    const [patch, filter, pipeline] = await Promise.all([
      device.createComputePipelineAsync({
        layout: "auto",
        compute: {
          module: device.createShaderModule({ code: scatter }),
          entryPoint: "scatterModels",
        },
      }),
      device.createComputePipelineAsync({
        layout: "auto",
        compute: {
          module: device.createShaderModule({ code: compute }),
          entryPoint: "cull",
        },
      }),
      device.createRenderPipelineAsync({
        layout: "auto",
        vertex: {
          module,
          entryPoint: "vertex",
          buffers: [0, 1, 2].map((i) => ({
            arrayStride: i === 2 ? 4 : 12,
            stepMode: i === 2 ? "instance" : "vertex",
            attributes: [
              {
                shaderLocation: i,
                offset: 0,
                format: i === 2 ? "uint32" : "float32x3",
              },
            ],
          })),
        },
        fragment: { module, entryPoint: "fragment", targets: [{ format }] },
        depthStencil: {
          format: "depth24plus",
          depthWriteEnabled: true,
          depthCompare: "less",
        },
      }),
    ]);
    const context = canvas.getContext("webgpu");
    if (!context) throw Error("WebGPU canvas unavailable");
    context.configure({ device, format, alphaMode: "opaque" });
    const frame = new Float32Array(24);
    frame.set(
      direction.map((x) => x / length),
      20,
    );
    frame[23] = ambient;
    return stage(
      canvas,
      context,
      device,
      patch,
      filter,
      pipeline,
      frame,
      clearValue,
      maxBytes,
    );
  } catch (error) {
    device.destroy();
    throw error;
  }
}

function stage(
  canvas,
  context,
  device,
  patch,
  filter,
  pipeline,
  frame,
  clearValue,
  maxBytes,
) {
  const { limits, queue } = device,
    U = GPUBufferUsage;
  const buffer = (size, usage) =>
    device.createBuffer({ size, usage: usage | U.COPY_DST });
  const uniform = buffer(frame.byteLength, U.UNIFORM);
  const whenLost = device.lost.then(() => {
    lost = true;
  });
  let lost = false,
    dead = false,
    pendingBytes = 0,
    depth,
    storage,
    previous,
    revision,
    uploaded,
    frameReady = false;
  let batches = new Map();
  function ready() {
    if (dead || lost)
      throw Error(dead ? "WebGPU stage disposed" : "WebGPU device lost");
  }
  function check(size) {
    if (size > maxBytes) throw RangeError("WebGPU stage maxBytes exceeded");
  }
  function write(target, data) {
    queue.writeBuffer(target, 0, data);
    uploaded += data.byteLength;
  }
  function destroy(mesh) {
    mesh.position.destroy();
    mesh.normal?.destroy();
    mesh.indexBuffer.destroy();
  }
  function resize(count, n) {
    if (storage?.count === count && storage?.n === n) return;
    storage?.models.destroy();
    storage?.objects.destroy();
    storage?.ids.destroy();
    storage?.args.destroy();
    storage = null;
    if (!count) return;
    const objects = buffer(count * attributes, U.STORAGE);
    const models = buffer(count * 64, U.STORAGE);
    const ids = buffer(count * 4, U.STORAGE | U.VERTEX);
    const args = buffer(n * 20, U.STORAGE | U.INDIRECT | U.COPY_SRC);
    function bind(pass, buffers) {
      return device.createBindGroup({
        layout: pass.getBindGroupLayout(0),
        entries: buffers.map(([binding, buffer]) => ({
          binding,
          resource: { buffer },
        })),
      });
    }
    storage = {
      objects,
      ids,
      args,
      count,
      n,
      models,
      matrices: new Float32Array(count * 16),
      patches: new Uint32Array(count),
      edited: new Uint32Array(count),
      changed: new Uint32Array(count),
      data: new Float32Array((count * attributes) / 4),
      records: new Array(count),
      commands: new Uint32Array(n * 5),
      patchGroup: bind(patch, [
        [0, ids],
        [1, models],
      ]),
      computeGroup: bind(filter, [
        [0, uniform],
        [1, objects],
        [2, args],
        [3, ids],
        [4, models],
      ]),
      renderGroup: bind(pipeline, [
        [0, uniform],
        [1, objects],
        [4, models],
      ]),
    };
  }
  function uploadRanges(target, data, bytes, slots, count) {
    // Consecutive edits share one write. Bound queue overhead for fragmented edits.
    let start = 0,
      calls = 0;
    for (let i = 1; i <= count; i++) {
      if (i < count && (slots[i] === slots[i - 1] + 1 || calls >= 63)) continue;
      const offset = slots[start] * bytes,
        size = (slots[i - 1] + 1) * bytes - offset;
      queue.writeBuffer(target, offset, data.buffer, offset, size);
      uploaded += size;
      start = i;
      calls++;
    }
  }
  let scattered = 0;
  function prepare(items, base) {
    const count = items.length;
    if (
      count * stride >
        Math.min(limits.maxStorageBufferBindingSize, limits.maxBufferSize) ||
      Math.ceil(count / 64) > limits.maxComputeWorkgroupsPerDimension
    )
      throw RangeError("WebGPU instance limit exceeded");
    let bytes = base + count * (stride + 4);
    check(bytes);
    const next = new Map();
    for (const { mesh, material } of items) {
      if (
        material.baseColorTexture ||
        material.normalTexture ||
        material.metallicRoughnessTexture ||
        material.occlusionTexture ||
        material.emissiveTexture
      )
        throw TypeError("WebGPU stage does not support textures");
      let batch = next.get(mesh);
      if (!batch) {
        const { positions, normals, indices } = mesh;
        const indexSize = aligned(indices.byteLength);
        if (Math.max(indexSize, positions.byteLength) > limits.maxBufferSize)
          throw RangeError("WebGPU geometry limit exceeded");
        // Include room for one optional indirect readback.
        bytes +=
          40 + positions.byteLength + (normals?.byteLength ?? 0) + indexSize;
        check(bytes);
        const old = batches.get(mesh);
        const changed = !old || old.version !== mesh.revision;
        batch = {
          ...old,
          changed,
          index: next.size,
          count: 0,
          indexSize,
          version: mesh.revision,
          box: changed ? bounds(positions) : old.box,
        };
        next.set(mesh, batch);
      }
      batch.count++;
    }
    check(bytes + Math.max(0, pendingBytes - 20 * next.size));
    let start = 0;
    for (const batch of next.values()) {
      batch.start = start;
      start += batch.count;
    }
    // A failed refresh must never permit a stale scene cache hit.
    previous = null;
    frameReady = false;
    resize(count, next.size);
    if (count) {
      const {
        data,
        records,
        objects,
        matrices,
        models,
        patches,
        edited,
        changed,
      } = storage;
      const words = new Uint32Array(data.buffer);
      // A record retains its identity until a transform or material edit.
      // Batch offsets and geometry bounds can change independently.
      let edits = 0,
        updates = 0,
        runs = 0;
      for (let i = 0; i < count; i++) {
        const item = items[i],
          old = records[i],
          batch = next.get(item.mesh),
          before = batches.get(item.mesh);
        const stable =
          before &&
          !batch.changed &&
          before.start === batch.start &&
          before.index === batch.index;
        if (stable && old === item) continue;
        const sign = data[i * (attributes / 4) + 16];
        pack(data, words, i, item, batch);
        if (
          !stable ||
          old?.mesh !== item.mesh ||
          old.material !== item.material ||
          data[i * (attributes / 4) + 16] !== sign
        )
          changed[updates++] = i;
        if (old?.matrix !== item.matrix) {
          matrices.set(item.matrix, i * 16);
          if (!edits || edited[edits - 1] !== i - 1) runs++;
          edited[edits++] = i;
        }
        records[i] = item;
      }
      uploadRanges(objects, data, attributes, changed, updates);
      const size = 1 + edits * 17;
      if (runs > 16 && size <= patches.length) {
        patches[0] = scattered = edits;
        const raw = new Uint32Array(matrices.buffer);
        for (let k = 0; k < edits; k++) {
          const i = edited[k],
            offset = 1 + k * 17;
          patches[offset] = i;
          for (let j = 0; j < 16; j++)
            patches[offset + 1 + j] = raw[i * 16 + j];
        }
        write(storage.ids, patches.subarray(0, size));
      } else uploadRanges(models, matrices, 64, edited, edits);
    }
    for (const [mesh, batch] of batches) if (!next.has(mesh)) destroy(batch);
    for (const [mesh, batch] of next) {
      const { positions, normals, indices } = mesh;
      storage.commands[5 * batch.index] = indices.length;
      if (!batch.position) {
        batch.position = buffer(positions.byteLength, U.VERTEX);
        if (normals) batch.normal = buffer(normals.byteLength, U.VERTEX);
        batch.indexBuffer = buffer(batch.indexSize, U.INDEX);
        if (batch.indexSize === indices.byteLength)
          write(batch.indexBuffer, indices);
        else {
          const padded = new Uint16Array(indices.length + 1);
          padded.set(indices);
          write(batch.indexBuffer, padded);
        }
      }
      if (batch.changed) {
        write(batch.position, positions);
        if (normals) write(batch.normal, normals);
      }
    }
    batches = next;
    return bytes - base;
  }
  let resident = 0;
  function draw(scene, camera = {}) {
    ready();
    const { width, height } = canvas;
    if (
      ![width, height].every(
        (x) =>
          Number.isInteger(x) && x > 0 && x <= limits.maxTextureDimension2D,
      )
    )
      throw RangeError("Invalid canvas dimensions");
    const base = width * height * 4 + frame.byteLength;
    check(base);
    const { m, eye } = view(camera, width / height);
    const items = scene.update();
    uploaded = scattered = 0;
    let refresh = previous !== scene || revision !== scene.revision;
    if (!refresh)
      for (const [mesh, batch] of batches)
        if (mesh.revision !== batch.version) {
          refresh = true;
          break;
        }
    if (refresh) {
      try {
        resident = prepare(items, base);
      } catch (error) {
        if (storage) storage.records.fill(undefined);
        previous = null;
        frameReady = false;
        throw error;
      }
      previous = scene;
      revision = scene.revision;
    } else
      check(base + resident + Math.max(0, pendingBytes - 20 * batches.size));
    if (depth?.width !== width || depth.height !== height) {
      depth?.destroy();
      depth = device.createTexture({
        size: [width, height],
        format: "depth24plus",
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
    }
    frame.set(m);
    frame.set(eye, 16);
    new Uint32Array(frame.buffer)[19] = items.length;
    write(uniform, frame);
    const encoder = device.createCommandEncoder();
    if (storage) {
      write(storage.args, storage.commands);
      if (scattered) {
        const update = encoder.beginComputePass();
        update.setPipeline(patch);
        update.setBindGroup(0, storage.patchGroup);
        update.dispatchWorkgroups(Math.ceil(scattered / 64));
        update.end();
      }
      const pass = encoder.beginComputePass();
      pass.setPipeline(filter);
      pass.setBindGroup(0, storage.computeGroup);
      pass.dispatchWorkgroups(Math.ceil(items.length / 64));
      pass.end();
    }
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: "clear",
          clearValue,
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
    if (storage) {
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, storage.renderGroup);
      for (const [mesh, batch] of batches) {
        pass.setVertexBuffer(0, batch.position);
        pass.setVertexBuffer(1, batch.normal ?? batch.position);
        pass.setVertexBuffer(2, storage.ids, batch.start * 4, batch.count * 4);
        pass.setIndexBuffer(
          batch.indexBuffer,
          mesh.indices instanceof Uint16Array ? "uint16" : "uint32",
        );
        pass.drawIndexedIndirect(storage.args, batch.index * 20);
      }
    }
    pass.end();
    queue.submit([encoder.finish()]);
    frameReady = true;
    return {
      instances: items.length,
      batches: batches.size,
      meshes: batches.size,
      uploadedBytes: uploaded,
    };
  }
  async function visibleCount() {
    ready();
    if (pendingBytes) throw Error("Visibility readback already pending");
    if (!frameReady) throw Error("Draw a frame before reading visibility");
    if (!storage) return 0;
    const size = storage.args.size;
    const copy = device.createBuffer({ size, usage: U.MAP_READ | U.COPY_DST });
    pendingBytes = size;
    try {
      const encoder = device.createCommandEncoder();
      encoder.copyBufferToBuffer(storage.args, 0, copy, 0, size);
      queue.submit([encoder.finish()]);
      await copy.mapAsync(GPUMapMode.READ);
      ready();
      const data = new Uint32Array(copy.getMappedRange());
      let sum = 0;
      for (let i = 1; i < data.length; i += 5) sum += data[i];
      return sum;
    } finally {
      copy.destroy();
      pendingBytes = 0;
    }
  }
  return {
    draw,
    visibleCount,
    whenLost,
    get lost() {
      return lost;
    },
    dispose() {
      if (dead) return;
      dead = true;
      previous = null;
      batches.clear();
      storage = null;
      context.unconfigure();
      device.destroy();
    },
  };
}
