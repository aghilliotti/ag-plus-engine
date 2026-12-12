import * as instancing from "./instances.js";
import { random, planes, visibleBox, basis } from "./landscape.js";
export function renderer(canvas, chunks, s) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) throw Error("WebGL2 unavailable");
  const buffers = [];
  let disposed = false;
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, s.header + src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    const uniforms = {};
    for (const key of [
      "eye",
      "basis",
      "lens",
      "flip",
      "time",
      "phase",
      "tex",
      "noiseMap",
      "px",
      "sources",
      "normals",
      "impactCount",
      "lampCount",
      "lamps",
      "radiance",
      "viewportHeight",
      "surfaceDepth",
    ])
      uniforms[key] = gl.getUniformLocation(p, key);
    return { p, ...uniforms };
  }
  const particles =
    s.particleVertex && program(s.particleVertex, s.particleFragment);
  const lamps = new Float32Array(16),
    radiance = new Float32Array(12);
  const sources = new Float32Array(24),
    waterSources = new Float32Array(24),
    normals = new Float32Array(24);
  const sky = program(s.screen, s.sky),
    rock = program(s.mesh, s.rock),
    sea = program(s.waterVertex, s.sea),
    post = program(s.screen, s.composite);
  const randomNumber = random(34);
  const noise = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, noise);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG8,
    256,
    256,
    0,
    gl.RG,
    gl.UNSIGNED_BYTE,
    Uint8Array.from({ length: 131072 }, () => randomNumber() * 256),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  function target(withDepth = true, readable = false) {
    const t = gl.createTexture(),
      fb = gl.createFramebuffer(),
      depth = readable
        ? gl.createTexture()
        : withDepth
          ? gl.createRenderbuffer()
          : null;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    return {
      t,
      fb,
      depth,
      dispose() {
        gl.deleteTexture(t);
        gl.deleteFramebuffer(fb);
        if (readable) gl.deleteTexture(depth);
        else if (withDepth) gl.deleteRenderbuffer(depth);
      },
      size(w, h) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          w,
          h,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          t,
          0,
        );
        if (readable) {
          gl.bindTexture(gl.TEXTURE_2D, depth);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.DEPTH_COMPONENT24,
            w,
            h,
            0,
            gl.DEPTH_COMPONENT,
            gl.UNSIGNED_INT,
            null,
          );
          for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST);
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER,
            gl.DEPTH_ATTACHMENT,
            gl.TEXTURE_2D,
            depth,
            0,
          );
        } else if (withDepth) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(
            gl.FRAMEBUFFER,
            gl.DEPTH_ATTACHMENT,
            gl.RENDERBUFFER,
            depth,
          );
        }
        if (
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
        )
          throw Error("Render target incomplete");
      },
    };
  }
  const mirror = target(),
    main = target(true, !!particles);
  let width, height;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let count = 0,
    total = 0;
  const list = chunks.map((c) => {
    const range = {
      center: c.center,
      extent: c.extent,
      radius: c.radius,
      count: c.indices.length,
      start: count * 4,
    };
    count += c.indices.length;
    total += c.vertices.length;
    return range;
  });
  const verts = new Float32Array(total),
    ids = new Uint32Array(count);
  let k = 0,
    l = 0;
  for (const c of chunks) {
    verts.set(c.vertices, k);
    for (const i of c.indices) ids[l++] = i + k / 4;
    k += c.vertices.length;
  }
  function upload(type, data) {
    const b = gl.createBuffer();
    buffers.push(b);
    gl.bindBuffer(type, b);
    gl.bufferData(type, data, gl.STATIC_DRAW);
  }
  upload(gl.ARRAY_BUFFER, verts);
  upload(gl.ELEMENT_ARRAY_BUFFER, ids);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  const multi = gl.getExtension("WEBGL_multi_draw");
  const offsets = new Int32Array(list.length),
    counts = new Int32Array(list.length);
  let lastKey = null;
  // The upper part of the composite is static above the water plus bloom kernel.
  // Allocate only when the user holds the camera still.
  let band = null,
    bandW = 0,
    bandH = 0,
    ready = false;

  const streams = new Map();
  let modelProgram;
  function draw({
    eye,
    yaw,
    pitch,
    fov,
    time,
    night,
    cull = true,
    cache = true,
    effects = false,
    impacts = [],
    instances = [],
    instancePaging = true,
    lights = [],
  }) {
    if (disposed) throw Error("Renderer disposed");
    const w = canvas.width,
      h = canvas.height,
      m = basis(yaw, pitch),
      ty = Math.tan(fov * 0.5),
      tx = (ty * w) / h;
    if (width !== w || height !== h) {
      mirror.size(w >> 1, h >> 1);
      main.size(w, h);
      width = w;
      height = h;
    }
    let triangles = 0,
      batches = 0,
      visible = 0;
    if (lights.length > 4) throw RangeError("At most four point lights");
    for (let i = 0; i < lights.length; i++) {
      const { position, radius, color } = lights[i];
      if (
        !(radius > 0) ||
        !Number.isFinite(radius) ||
        position.length !== 3 ||
        color.length !== 3 ||
        !position.every(Number.isFinite) ||
        !color.every(Number.isFinite)
      )
        throw RangeError("Invalid point light");
      lamps.set(position, 4 * i);
      lamps[4 * i + 3] = 1 / (radius * radius);
      radiance.set(color, 3 * i);
    }
    let splashes = 0;
    const active = effects && particles ? Math.min(6, impacts.length) : 0;
    for (let i = 0; i < active; i++) {
      const hit = impacts[i];
      sources.set(hit.point, 4 * i);
      sources[4 * i + 3] = time - hit.start;
      normals.set(hit.normal, 4 * i);
      normals[4 * i + 3] = hit.kind;
      if (hit.kind === 0) {
        waterSources.set(hit.point, 4 * splashes);
        waterSources[4 * splashes + 3] = time - hit.start;
        splashes++;
      }
    }
    function use(p, flip) {
      gl.useProgram(p.p);
      if (p.lampCount) {
        gl.uniform1i(p.lampCount, lights.length);
        if (lights.length) {
          gl.uniform4fv(p.lamps, lamps);
          gl.uniform3fv(p.radiance, radiance);
        }
      }
      if (p === sea) {
        gl.uniform1i(p.impactCount, splashes);
        if (splashes) gl.uniform4fv(p.sources, waterSources);
      } else if (p === particles) {
        if (active) {
          gl.uniform4fv(p.sources, sources);
          gl.uniform4fv(p.normals, normals);
        }
      }
      gl.uniform1i(p.noiseMap, 1);
      gl.uniform1i(p.tex, 0);
      gl.uniform3fv(p.eye, eye);
      gl.uniformMatrix3fv(p.basis, false, m);
      gl.uniform2f(p.lens, tx, ty);
      gl.uniform1f(p.flip, flip);
      gl.uniform1f(p.time, time);
      gl.uniform1f(p.phase, night);
    }
    function full(p, flip) {
      use(p, flip);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      batches++;
    }
    // The terrain and reflected sky are time independent. Water overwrites
    // the same covered pixels with depth writes disabled on every frame.
    const key = [...eye, yaw, pitch, fov, night, w, h, cull].join(",");
    for (const [batch, stream] of streams) {
      if (!instances.includes(batch)) {
        stream.dispose();
        streams.delete(batch);
      }
    }
    const instanceStats = {
      calls: 0,
      submitted: 0,
      triangles: 0,
      uploadedBytes: 0,
      possible: 0,
    };
    let dynamicTriangles = 0;
    for (const batch of instances) {
      if (!batch.count) continue;
      modelProgram ??= program(
        instancing.vertex,
        s.instanceFragment ?? instancing.fragment,
      );
      if (!streams.has(batch))
        streams.set(batch, instancing.instanceBuffer(gl, batch));
      instanceStats.uploadedBytes += streams.get(batch).upload(instancePaging);
      instanceStats.possible += 2 * batch.count;
      dynamicTriangles += (batch.mesh.indices.length / 3) * batch.count;
    }
    const cached =
      !dynamicTriangles && !lights.length && cache && lastKey === key;
    lastKey = dynamicTriangles || lights.length ? null : key;
    const clipping = planes(m, tx, ty);
    // A water sample moves at most 0.132 UV units plus the bilinear footprint.
    const reflectionRows = Math.max(
      1,
      Math.min(
        h >> 1,
        Math.ceil((0.5 - (0.5 * Math.tan(pitch)) / ty + 0.133) * (h >> 1)) + 2,
      ),
    );
    const mirrorPlanes = clipping.slice();
    const yEdge = ty * ((2 * reflectionRows) / (h >> 1) - 1);
    mirrorPlanes[3] = [
      ...m.slice(6).map((v, i) => v * yEdge - m[i + 3]),
      0.0001,
    ];
    if (!cached)
      for (const flip of [-1, 1]) {
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, flip < 0 ? mirror.fb : main.fb);
        gl.viewport(0, 0, flip < 0 ? w >> 1 : w, flip < 0 ? h >> 1 : h);
        if (cull && flip < 0) {
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(0, 0, w >> 1, reflectionRows);
        }
        gl.clear(gl.DEPTH_BUFFER_BIT);

        gl.enable(gl.DEPTH_TEST);
        gl.bindVertexArray(vao);
        use(rock, flip);
        gl.enable(gl.CULL_FACE);
        gl.frontFace(flip > 0 ? gl.CCW : gl.CW);
        let n = 0;
        for (const c of list) {
          if (
            cull &&
            !visibleBox(c, eye, flip < 0 ? mirrorPlanes : clipping, flip)
          )
            continue;
          visible++;
          triangles += c.count / 3;
          if (n && offsets[n - 1] + counts[n - 1] * 4 === c.start)
            counts[n - 1] += c.count;
          else {
            offsets[n] = c.start;
            counts[n++] = c.count;
          }
        }
        if (n && multi) {
          multi.multiDrawElementsWEBGL(
            gl.TRIANGLES,
            counts,
            0,
            gl.UNSIGNED_INT,
            offsets,
            0,
            n,
          );
          batches++;
        } else
          for (let i = 0; i < n; i++) {
            gl.drawElements(
              gl.TRIANGLES,
              counts[i],
              gl.UNSIGNED_INT,
              offsets[i],
            );
            batches++;
          }
        gl.disable(gl.CULL_FACE);
        if (dynamicTriangles) {
          use(modelProgram, flip);
          for (const batch of instances)
            if (batch.count) {
              streams
                .get(batch)
                .draw(
                  eye,
                  cull && instancePaging
                    ? flip < 0
                      ? mirrorPlanes
                      : clipping
                    : null,
                  flip,
                  instanceStats,
                );
            }
        }
        gl.depthFunc(gl.LEQUAL);
        full(sky, flip);
        gl.depthFunc(gl.LESS);
        gl.disable(gl.SCISSOR_TEST);
      }
    if (cached) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
      gl.enable(gl.DEPTH_TEST);
    }
    gl.depthMask(false);
    gl.bindTexture(gl.TEXTURE_2D, mirror.t);
    full(sea, 1);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindTexture(gl.TEXTURE_2D, main.t);
    gl.useProgram(post.p);
    gl.uniform2f(post.px, 1 / w, 1 / h);
    const stop = Math.max(
      0,
      Math.min(h, Math.ceil(h * (0.5 - (0.5 * Math.tan(pitch)) / ty)) + 19),
    );
    if (!cached) ready = false;
    const canReuse = cached && stop < h * 0.78;
    if (canReuse) {
      if (!band) band = target(false);
      if (bandW !== w || bandH !== h) {
        band.size(w, h);
        bandW = w;
        bandH = h;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, band.fb);
      gl.bindTexture(gl.TEXTURE_2D, main.t);
      if (ready) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, 0, w, stop);
      }
    }
    full(post, 1);
    if (canReuse) {
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(
        0,
        0,
        w,
        h,
        0,
        0,
        w,
        h,
        gl.COLOR_BUFFER_BIT,
        gl.NEAREST,
      );
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      ready = true;
    }
    let points = 0;
    if (effects && particles) {
      use(particles, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, main.depth);
      gl.uniform1i(particles.surfaceDepth, 2);
      gl.uniform1f(particles.viewportHeight, h);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      points = 3072 + active * 1024;
      gl.drawArrays(gl.POINTS, 0, points);
      batches++;
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
    }
    return {
      points,
      active,
      cached,
      dynamicTriangles: instanceStats.triangles,
      instanceStats,
      triangles,
      batches: batches + instanceStats.calls,
      visible,
      available: list.length * 2,
      fullTriangles: (count * 2) / 3,
      multidraw: !!multi,
    };
  }
  draw.releaseInstances = () => {
    for (const stream of streams.values()) stream.dispose();
    streams.clear();
  };
  draw.dispose = () => {
    if (disposed) return;
    disposed = true;
    draw.releaseInstances();
    gl.useProgram(null);
    gl.bindVertexArray(null);
    gl.deleteVertexArray(vao);
    for (const b of buffers) gl.deleteBuffer(b);
    for (const t of [main, mirror, band]) t?.dispose();
    for (const p of [particles, modelProgram, rock, sea, sky, post])
      if (p) gl.deleteProgram(p.p);
    gl.deleteTexture(noise);
  };
  return draw;
}
