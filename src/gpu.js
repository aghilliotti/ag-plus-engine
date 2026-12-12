import { basis } from "./landscape.js";

// 16 scalar lanes per record: center + flare, offset + angular speed,
// normalized orbit axis + world radius, linear RGB + energy.
export function packCamera(
  {
    eye,
    yaw = 0,
    pitch = 0,
    fov = 1,
    time = 0,
    exposure = 1,
    near = 0.08,
    far = 450,
    cull = true,
    count,
  },
  width,
  height,
  capacity,
) {
  const n = count ?? capacity;
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > capacity ||
    !(
      width > 0 &&
      height > 0 &&
      near > 0 &&
      far > near &&
      exposure > 0 &&
      fov > 0 &&
      fov < Math.PI
    ) ||
    eye?.length !== 3
  )
    throw RangeError("Invalid orbital camera or draw count");
  const m = basis(yaw, pitch),
    ty = Math.tan(fov / 2);
  const frame = Float32Array.of(
    ...eye,
    time,
    ...m.slice(0, 3),
    (ty * width) / height,
    ...m.slice(3, 6),
    ty,
    ...m.slice(6),
    height,
    near,
    far,
    exposure,
    n,
    cull ? 1 : 0,
    0,
    0,
    0,
  );
  if (!frame.every(Number.isFinite))
    throw RangeError("Non-finite orbital camera");
  return frame;
}

const common = `
struct Frame {eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, limits:vec4f, options:vec4f}
struct Particle {center:vec4f, local:vec4f, axis:vec4f, tint:vec4f}
struct Projected {box:vec4f, light:vec4f}
@group(0) @binding(0) var<uniform> f:Frame;`;
const compute =
  common +
  `
struct Args { vertices:u32, total:atomic<u32>, first:u32, base:u32 }
@group(0) @binding(1) var<storage,read> field:array<Particle>;
@group(0) @binding(2) var<storage,read_write> compact:array<Projected>;
@group(0) @binding(3) var<storage,read_write> args:Args;
@compute @workgroup_size(128)
fn simulate(@builtin(global_invocation_id) id:vec3u){
 if(id.x>=u32(f.limits.w)){return;}
 let p=field[id.x];
 let a=p.local.w*f.eye.w;
 let c=cos(a);
 let k=p.axis.xyz;
 let v=p.local.xyz;
 let w=p.center.xyz-f.eye.xyz+v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);
 let z=dot(w,f.forward.xyz);
 if(z<f.limits.x||z>f.limits.y){return;}
 let lens=vec2f(f.right.w,f.up.w);
 let xy=vec2f(dot(w,f.right.xyz),dot(w,f.up.xyz))/(lens*z);
 let r=clamp(p.axis.w*f.forward.w/(2.*lens.y*z),1.45,f.forward.w*.55);
 let halfSize=r*2.*f.up.w/(f.forward.w*lens);
 if(f.options.x>0.&&any(abs(xy)>1.+halfSize)){return;}
 let slot=atomicAdd(&args.total,1u);
 compact[slot]=Projected(vec4f(xy,halfSize),vec4f(p.tint.rgb*p.tint.a*f.limits.z,p.center.w));
}`;
const render = `
struct Projected {box:vec4f, light:vec4f}
struct Out {@builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) light:vec4f}
@group(0) @binding(0) var<storage,read> compact:array<Projected>;
@vertex fn sprite(@builtin(vertex_index) i:u32,@builtin(instance_index) j:u32)->Out {
 let p=compact[j];
 let q=vec2f(f32(i&1u),f32(i>>1u))*2.-1.;
 return Out(vec4f(p.box.xy+p.box.zw*q,0.,1.),q,p.light);
}
@fragment fn shade(s:Out)->@location(0) vec4f{
 let v=abs(s.uv);
 let r2=dot(v,v);
 let spike=exp(-min(v.x,v.y)*85.)*exp(-max(v.x,v.y)*4.);
 let glow=exp(-r2*16.)+.14*exp(-r2*4.)+s.light.w*(spike+3.*exp(-r2*130.));
 return vec4f(s.light.rgb*glow*max(0.,1.-r2),0.);
}`;
const post = `
@group(0) @binding(0) var hdr:texture_2d<f32>;
@vertex fn screen(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
@fragment fn film(@builtin(position) p:vec4f)->@location(0) vec4f{
 let uv=p.xy/vec2f(textureDimensions(hdr))-.5;
 let col=textureLoad(hdr,vec2i(p.xy),0).rgb*(1.-.85*dot(uv,uv));
 return vec4f(pow(1.-exp(-col),vec3f(.52))+vec3f(.009,.012,.036),1.);
}`;

async function webgpu(canvas, particles, adapter, onLost) {
  const device = await adapter.requestDevice();
  let disposed = false,
    target = null,
    resolveGroup,
    reading = false,
    visible = null;
  device.lost.then((info) => {
    if (!disposed) onLost?.(info.message);
  });
  try {
    const format = navigator.gpu.getPreferredCanvasFormat();
    const cap = particles.length / 16;
    const U = GPUBufferUsage;
    function buffer(size, usage) {
      return device.createBuffer({ size, usage });
    }
    device.pushErrorScope("validation");
    const source = buffer(particles.byteLength, U.STORAGE | U.COPY_DST);
    const outputs = buffer(cap * 32, U.STORAGE);
    const args = buffer(16, U.INDIRECT | U.STORAGE | U.COPY_DST | U.COPY_SRC);
    const frame = buffer(96, U.UNIFORM | U.COPY_DST);
    const read = buffer(16, U.COPY_DST | U.MAP_READ);
    device.queue.writeBuffer(source, 0, particles);
    device.queue.writeBuffer(args, 0, Uint32Array.of(4, 0, 0, 0));
    function module(code) {
      return device.createShaderModule({ code });
    }
    const add = { srcFactor: "one", dstFactor: "one", operation: "add" };
    const [cull, sprites, film] = await Promise.all([
      device.createComputePipelineAsync({
        layout: "auto",
        compute: { module: module(compute), entryPoint: "simulate" },
      }),
      ...[
        [
          render,
          "sprite",
          "shade",
          { format: "rgba16float", blend: { color: add, alpha: add } },
        ],
        [post, "screen", "film", { format }],
      ].map(([code, v, f, target]) => {
        const m = module(code);
        return device.createRenderPipelineAsync({
          layout: "auto",
          vertex: { module: m, entryPoint: v },
          fragment: { module: m, entryPoint: f, targets: [target] },
          primitive: { topology: "triangle-strip" },
        });
      }),
    ]);
    function group(pipeline, resources) {
      return device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: resources.map((resource, binding) => ({ binding, resource })),
      });
    }
    const cg = group(
      cull,
      [frame, source, outputs, args].map((buffer) => ({ buffer })),
    );
    const rg = group(sprites, [{ buffer: outputs }]);
    const error = await device.popErrorScope();
    if (error) throw Error(error.message);
    const context = canvas.getContext("webgpu");
    if (!context) throw Error("Cannot initialize WebGPU canvas");
    context.configure({ device, format, alphaMode: "opaque" });
    const draw = (f, measure) => {
      if (
        !target ||
        target.width !== canvas.width ||
        target.height !== canvas.height
      ) {
        target?.destroy();
        target = device.createTexture({
          size: [canvas.width, canvas.height],
          format: "rgba16float",
          usage:
            GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
        });
        resolveGroup = group(film, [target.createView()]);
      }
      device.queue.writeBuffer(frame, 0, f);
      const encoder = device.createCommandEncoder();
      encoder.clearBuffer(args, 4, 4);
      const pass = encoder.beginComputePass();
      pass.setPipeline(cull);
      pass.setBindGroup(0, cg);
      pass.dispatchWorkgroups(Math.ceil(f[19] / 128));
      pass.end();
      function colorPass(view, pipeline, bg, indirect) {
        const r = encoder.beginRenderPass({
          colorAttachments: [
            {
              view,
              loadOp: "clear",
              storeOp: "store",
              clearValue: [0, 0, 0, 1],
            },
          ],
        });
        r.setPipeline(pipeline);
        r.setBindGroup(0, bg);
        if (indirect) r.drawIndirect(args, 0);
        else r.draw(3);
        r.end();
      }
      colorPass(target.createView(), sprites, rg, true);
      colorPass(
        context.getCurrentTexture().createView(),
        film,
        resolveGroup,
        false,
      );
      const sample = measure && !reading;
      if (sample) encoder.copyBufferToBuffer(args, 0, read, 0, 16);
      device.queue.submit([encoder.finish()]);
      if (sample) {
        reading = true;
        return read
          .mapAsync(GPUMapMode.READ)
          .then(() => {
            visible = new Uint32Array(read.getMappedRange())[1];
            read.unmap();
            return visible;
          })
          .finally(() => {
            reading = false;
          });
      }
    };
    return {
      backend: "WebGPU",
      draw,
      visible: () => visible,
      idle: () => device.queue.onSubmittedWorkDone(),
      dispose() {
        disposed = true;
        context.unconfigure();
        target?.destroy();
        device.destroy();
      },
    };
  } catch (error) {
    disposed = true;
    device.destroy();
    throw error;
  }
}

function webgl(canvas, particles) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) throw Error("WebGL2 unavailable");
  const float = !!gl.getExtension("EXT_color_buffer_float");
  const shaders = [];
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, "#version 300 es\nprecision highp float;\n" + src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    shaders.push(p);
    return p;
  }
  const sprites = program(
    `
 layout(location=0) in vec4 center;
 layout(location=1) in vec4 local;
 layout(location=2) in vec4 axis;
 layout(location=3) in vec4 tint;
 uniform vec4 f[6];
 out vec4 light;
 void main(){
 float a=local.w*f[0].w,c=cos(a);
 vec3 k=axis.xyz,v=local.xyz;
 vec3 w=center.xyz-f[0].xyz+v*c+cross(k,v)*sin(a)+k*dot(k,v)*(1.-c);
 float z=dot(w,f[3].xyz);
 vec2 lens=vec2(f[1].w,f[2].w);
 vec2 xy=vec2(dot(w,f[1].xyz),dot(w,f[2].xyz))/(lens*max(.0001,z));
 float r=clamp(axis.w*f[3].w/(2.*lens.y*max(.0001,z)),1.45,f[3].w*.55);
 vec2 halfSize=r*2.*f[2].w/(f[3].w*lens);
 gl_PointSize=2.*r;
 light=vec4(tint.rgb*tint.a*f[4].z,center.w);
 gl_Position=vec4(xy,0.,1.);
 if(z<f[4].x||z>f[4].y)gl_Position=vec4(2.,2.,0.,1.);
 }`,
    `
 in vec4 light;
 out vec4 result;
 void main(){
 vec2 v=abs(gl_PointCoord*2.-1.);
 float r2=dot(v,v);
 float spike=exp(-min(v.x,v.y)*85.)*exp(-max(v.x,v.y)*4.);
 float glow=exp(-r2*16.)+.14*exp(-r2*4.)+light.w*(spike+3.*exp(-r2*130.));
 result=vec4(light.rgb*glow*max(0.,1.-r2),0.);
 }`,
  );
  const film = program(
    `
 out vec2 uv;
 void main(){uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`,
    `
 in vec2 uv;
 uniform highp sampler2D hdr;
 out vec4 result;
 void main(){
 vec2 q=uv-.5;
 vec3 col=texture(hdr,uv).rgb*(1.-.85*dot(q,q));
 result=vec4(pow(1.-exp(-col),vec3(.52))+vec3(.009,.012,.036),1.);
 }`,
  );
  const vao = gl.createVertexArray(),
    buf = gl.createBuffer(),
    fb = gl.createFramebuffer(),
    tex = gl.createTexture(),
    frame = gl.getUniformLocation(sprites, "f[0]");
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, particles, gl.STATIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, 16 * i);
    gl.vertexAttribDivisor(i, 0);
  }
  gl.bindVertexArray(null);
  let w, h;
  return {
    backend: "WebGL2",
    visible: () => null,
    idle: async () => gl.finish(),
    draw(f) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      if (w !== canvas.width || h !== canvas.height) {
        w = canvas.width;
        h = canvas.height;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          float ? gl.RGBA16F : gl.RGBA8,
          w,
          h,
          0,
          gl.RGBA,
          float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          null,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          tex,
          0,
        );
        if (
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
        )
          throw Error("Incomplete star buffer");
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(sprites);
      gl.bindVertexArray(vao);
      gl.uniform4fv(frame, f);
      gl.drawArrays(gl.POINTS, 0, f[19]);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.useProgram(film);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      for (const p of shaders) gl.deleteProgram(p);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteFramebuffer(fb);
      gl.deleteTexture(tex);
    },
  };
}

export async function createOrbitalRenderer(
  canvas,
  particles,
  { backend = "auto", onLost } = {},
) {
  if (
    !(particles instanceof Float32Array) ||
    particles.length < 16 ||
    particles.length % 16 ||
    particles.length > 16 * 1048576
  )
    throw RangeError("Expected 1 to 1,048,576 records of 16 floats");
  if (!["auto", "webgpu", "webgl2"].includes(backend))
    throw RangeError("Unknown backend");
  let engine,
    reason = null,
    disposed = false;
  if (backend !== "webgl2") {
    try {
      const adapter = await navigator.gpu?.requestAdapter({
        powerPreference: "high-performance",
      });
      if (!adapter) throw Error("WebGPU adapter unavailable");
      engine = await webgpu(canvas, particles, adapter, onLost);
    } catch (e) {
      if (backend === "webgpu") throw e;
      reason = e.message;
    }
  }
  engine ??= webgl(canvas, particles);
  return {
    backend: engine.backend,
    fallbackReason: reason,
    visible: engine.visible,
    idle: engine.idle,
    draw(camera, measure = false) {
      if (disposed) throw Error("Renderer disposed");
      const f = packCamera(
        camera,
        canvas.width,
        canvas.height,
        particles.length / 16,
      );
      return engine.draw(f, measure);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      engine.dispose();
    },
  };
}
