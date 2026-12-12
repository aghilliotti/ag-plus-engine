import { world, height } from "./world.js";
import { pilot } from "./pilot.js";
import { soundscape } from "./audio.js";
import * as shader from "./shaders.js";
const canvas = document.querySelector("canvas"),
  loading = document.querySelector("#loading");
const test = location.hash === "#test";
function start() {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: test,
  });
  if (!gl) {
    canvas.remove();
    loading.remove();
    const online = location.protocol.startsWith("http");
    const site = "https://ag-plus-engine.aghilliotti.chatgpt.site/";
    document.body.innerHTML = `<main style="height:100dvh;display:grid;place-content:center;text-align:center;padding:24px">
    ${online ? '<video style="width:min(92vw,960px);max-height:60vh;border-radius:12px" src="eden.mp4" poster="eden.jpg" muted playsinline loop controls autoplay></video>' : ""}
    <h1 style="font-weight:400;letter-spacing:.25em;font-size:24px">EDEN ${online ? " · FILM" : ""}</h1>
    <p style="margin:auto;max-width:460px;line-height:1.5">This browser has WebGL 2 disabled or unavailable. To play, open this page in a browser with hardware acceleration enabled.</p>
    <p><a style="color:#ffda95" href="${site}">AG+ Engine</a></p></main>`;
    return;
  }
  const pilotInput = pilot(canvas, height),
    audio = soundscape();
  const data = world();
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    const u = {};
    for (const name of [
      "px",
      "eye",
      "fov",
      "view",
      "flip",
      "uTime",
      "uCharge",
      "elapsed",
      "mask",
      "tex",
      "noiseMap",
      "shadowMap",
    ])
      u[name] = gl.getUniformLocation(p, name);
    return { p, u };
  }
  const pollen = program(shader.pollenVertex, shader.pollenFragment),
    scene = program(shader.vertex, shader.material),
    sun = program(shader.depth, shader.blank),
    sky = program(shader.full, shader.background),
    water = program(shader.full, shader.water),
    post = program(shader.full, shader.post);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [i, n, off] of [
    [0, 3, 0],
    [1, 3, 3],
    [2, 3, 6],
    [3, 1, 9],
    [4, 1, 10],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, off * 4);
  }
  const bind = (unit, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };
  const param = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v);
  let seed = 6789;
  bind(1, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    256,
    256,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    Uint8Array.from(
      { length: 256 * 256 * 4 },
      () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 24,
    ),
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  function target(w, h, depth = false) {
    const t = gl.createTexture(),
      fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    bind(0, t);
    gl.texStorage2D(
      gl.TEXTURE_2D,
      1,
      depth ? gl.DEPTH_COMPONENT24 : gl.RGBA8,
      w,
      h,
    );
    param(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    param(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    param(gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    param(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      t,
      0,
    );
    let rb;
    if (depth) {
      param(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
    } else {
      rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        rb,
      );
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error("Render target unavailable");
    return {
      t,
      fb,
      w,
      h,
      free() {
        gl.deleteTexture(t);
        gl.deleteFramebuffer(fb);
        if (rb) gl.deleteRenderbuffer(rb);
      },
    };
  }
  function useTarget({ w, h, fb }) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  }
  const depth = target(1536, 1536, true);
  useTarget(depth);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(sun.p);
  gl.drawArrays(gl.TRIANGLES, 0, data.length / 11);
  bind(2, depth.t);
  let main, mirror;
  function draw(state, time, w, h) {
    if (!main || w !== main.w || h !== main.h) {
      main?.free();
      mirror?.free();
      canvas.width = w;
      canvas.height = h;
      main = target(w, h);
      mirror = target(Math.ceil(w * 0.53), Math.ceil(h * 0.53));
    }
    const { eye, yaw, pitch, charge, mask } = state;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      b = Math.cos(pitch),
      a = Math.sin(pitch);
    const mat = [c, 0, s, -s * a, b, c * a, s * b, a, -c * b];
    const sy = Math.max(0.56, (0.47 * h) / w);
    function run({ p, u }, flip, n = 3) {
      gl.useProgram(p);
      gl.uniform2f(u.px, w, h);
      gl.uniform3fv(u.eye, eye);
      gl.uniformMatrix3fv(u.view, false, mat);
      gl.uniform2f(u.fov, (sy * w) / h, sy);
      gl.uniform1f(u.flip, flip);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.elapsed, state.elapsed ?? time);
      gl.uniform1f(u.uCharge, charge);
      gl.uniform1i(u.mask, mask);
      gl.uniform1i(u.tex, 0);
      gl.uniform1i(u.noiseMap, 1);
      gl.uniform1i(u.shadowMap, 2);
      gl.drawArrays(p === pollen.p ? gl.POINTS : gl.TRIANGLES, 0, n);
    }
    for (const flip of [-1, 1]) {
      useTarget(flip < 0 ? mirror : main);
      bind(0, null);
      run(scene, flip, data.length / 11);
      run(sky, flip);
    }
    bind(0, mirror.t);
    run(water, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    run(pollen, 1, 470);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    useTarget({ w, h, fb: null });
    bind(0, main.t);
    run(post, 1);
    loading.hidden = true;
  }
  if (test) {
    window.eden = {
      ...pilotInput,
      draw: (state = {}, time = 1, w = 800, h = 450) => {
        draw({ ...pilotInput.state(), ...state }, time, w, h);
        return { triangles: data.length / 33, error: gl.getError() };
      },
    };
    return;
  }
  let last = performance.now(),
    time = 0,
    budget = 1450000,
    frames = 0,
    elapsed = 0;
  function frame(now) {
    let dt = (now - last) * 0.001;
    last = now;
    if (document.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    if (dt > 0 && dt < 1) {
      elapsed += dt;
      frames++;
    }
    if (frames >= 35) {
      budget = Math.min(
        2073600,
        Math.max(
          265000,
          elapsed > 1.07
            ? budget * 0.76
            : elapsed < 0.68
              ? budget * 1.09
              : budget,
        ),
      );
      elapsed = frames = 0;
    }
    const scale = Math.min(
      devicePixelRatio,
      Math.sqrt(budget / (innerWidth * innerHeight)),
    );
    dt = Math.min(0.08, dt);
    time += dt;
    const state = pilotInput.tick(dt);
    audio(state.mask, state.charge, state.won);
    draw(
      state,
      time,
      Math.max(1, Math.round(innerWidth * scale)),
      Math.max(1, Math.round(innerHeight * scale)),
    );
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
try {
  start();
} catch (e) {
  loading.textContent = e.message;
  throw e;
}
