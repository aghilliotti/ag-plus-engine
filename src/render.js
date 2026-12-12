import { random, inView, basis } from "./landscape.js";
export function renderer(canvas, chunks, s) {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) throw Error("WebGL2 unavailable");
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
      "night",
      "tex",
      "noiseMap",
      "px",
    ])
      uniforms[key] = gl.getUniformLocation(p, key);
    return { p, ...uniforms };
  }
  const sky = program(s.screen, s.sky),
    rock = program(s.mesh, s.rock),
    sea = program(s.screen, s.sea),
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
  function target() {
    const t = gl.createTexture(),
      fb = gl.createFramebuffer(),
      depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    return {
      t,
      fb,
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
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(
          gl.FRAMEBUFFER,
          gl.DEPTH_ATTACHMENT,
          gl.RENDERBUFFER,
          depth,
        );
        if (
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
        )
          throw Error("Render target incomplete");
      },
    };
  }
  const mirror = target(),
    main = target();
  let width, height;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let count = 0,
    total = 0;
  const list = chunks.map((c) => {
    const range = {
      center: c.center,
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
  return function draw({ eye, yaw, pitch, fov, time, night, cull = true }) {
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
    function use(p, flip) {
      gl.useProgram(p.p);
      gl.uniform1i(p.noiseMap, 1);
      gl.uniform1i(p.tex, 0);
      gl.uniform3fv(p.eye, eye);
      gl.uniformMatrix3fv(p.basis, false, m);
      gl.uniform2f(p.lens, tx, ty);
      gl.uniform1f(p.flip, flip);
      gl.uniform1f(p.time, time);
      gl.uniform1f(p.night, night);
    }
    function full(p, flip) {
      use(p, flip);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      batches++;
    }
    for (const flip of [-1, 1]) {
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, flip < 0 ? mirror.fb : main.fb);
      gl.viewport(0, 0, flip < 0 ? w >> 1 : w, flip < 0 ? h >> 1 : h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      full(sky, flip);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(vao);
      use(rock, flip);
      let n = 0;
      for (const c of list) {
        if (cull && !inView(c, eye, m, tx, ty, flip)) continue;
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
          gl.drawElements(gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, offsets[i]);
          batches++;
        }
    }
    gl.bindTexture(gl.TEXTURE_2D, mirror.t);
    full(sea, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindTexture(gl.TEXTURE_2D, main.t);
    gl.useProgram(post.p);
    gl.uniform2f(post.px, 1 / w, 1 / h);
    full(post, 1);
    return {
      triangles,
      batches,
      visible,
      available: list.length * 2,
      fullTriangles: (count * 2) / 3,
      multidraw: !!multi,
    };
  };
}
