import { manta } from "./model.js";
import * as s from "./shaders.js";
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
function run() {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
  if (!gl) throw Error("This scene requires WebGL 2.");
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, s.common + src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    const locations = {};
    for (const name of [
      "eye",
      "camera",
      "lens",
      "time",
      "skin",
      "size",
      "wire",
      "offset",
      "pulse",
      "cycle",
    ])
      locations[name] = gl.getUniformLocation(p, name);
    return { p, ...locations };
  }
  const sea = program(s.screen, s.sea),
    body = program(s.body, s.skin),
    fish = program(s.shoal, s.silhouette),
    motes = program(s.mote, s.sparkle),
    rig = program(s.joint, s.bone);
  const model = manta(),
    skeleton = model.skeleton;
  const mesh = gl.createVertexArray();
  gl.bindVertexArray(mesh);
  function buffer(type, data, usage = gl.STATIC_DRAW) {
    const b = gl.createBuffer();
    gl.bindBuffer(type, b);
    gl.bufferData(type, data, usage);
    return b;
  }
  buffer(gl.ARRAY_BUFFER, model.vertices);
  buffer(gl.ELEMENT_ARRAY_BUFFER, model.indices);
  for (const [i, n, o] of [
    [0, 3, 0],
    [1, 4, 12],
    [2, 3, 28],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o);
  }
  const bones = gl.createVertexArray();
  gl.bindVertexArray(bones);
  const lines = new Float32Array(6 * (skeleton.count - 1));
  const lineBuffer = buffer(gl.ARRAY_BUFFER, lines, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
  gl.bindVertexArray(null);
  let yaw = 0.46,
    pitch = 0.49,
    dist = 7.65,
    dirty = true,
    wire = false,
    paused = false,
    glide = false,
    mix = 0,
    now = 0.32,
    last = 0;
  const clamp = (a, l, h) => Math.max(l, Math.min(h, a));
  const manual = location.hash === "#test";
  function resize() {
    const ratio = Math.min(
      2,
      devicePixelRatio,
      Math.sqrt(
        (matchMedia("(pointer:coarse)").matches ? 1050000 : 2304000) /
          (innerWidth * innerHeight),
      ),
    );
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  }
  resize();
  window.addEventListener("resize", resize);
  const drift = [0, 0, 0],
    velocity = [0, 0, 0],
    pulse = [0, 0, 0];
  let roll = 0,
    spin = 0,
    age = Infinity,
    tap;
  function steer(x, y) {
    if (paused || manual) return;
    const r = yaw + 0.15 * Math.sin(now * 0.35);
    const sn = Math.sin(r),
      cs = Math.cos(r);
    const vx = clampedImpulse(x),
      vy = clampedImpulse(y);
    velocity[0] = cs * vx;
    velocity[1] = vy * 0.73;
    velocity[2] = -sn * vx;
    spin = -cs * vx * 0.49;
    pulse[0] = (x * canvas.width) / canvas.height;
    pulse[1] = y;
    age = 0;
  }
  function clampedImpulse(v) {
    return clamp(v * 7, -3, 3);
  }
  function integrate(dt) {
    age += dt;
    pulse[2] = Math.min(8, age);
    const damping = Math.exp(-4.5 * dt);
    for (let i = 0; i < 3; i++) {
      velocity[i] = (velocity[i] - 13 * drift[i] * dt) * damping;
      drift[i] += velocity[i] * dt;
    }
    spin = (spin - 20 * roll * dt) * damping;
    roll += spin * dt;
  }
  function draw(t, blend, time = t, offset = 0) {
    const r = yaw + 0.15 * Math.sin(time * 0.35),
      a = pitch + 0.075 * Math.cos(time * 0.42);
    const sn = Math.sin(r),
      cs = Math.cos(r),
      up = Math.sin(a),
      flat = Math.cos(a);
    const right = [cs, 0, -sn],
      top = [-sn * up, flat, -cs * up],
      forward = [-sn * flat, -up, -cs * flat];
    const eye = forward.map((v, i) => -v * dist + (i === 2 ? -0.12 : 0));
    const m = [...right, ...top, ...forward];
    const aspect = canvas.width / canvas.height,
      ty = Math.max(0.321, 0.5 / aspect),
      tx = ty * aspect;
    function use(p) {
      gl.useProgram(p.p);
      gl.uniform1f(p.offset, offset);
      gl.uniform3fv(p.pulse, pulse);
      gl.uniform3fv(p.eye, eye);
      gl.uniform2f(p.lens, tx, ty);
      gl.uniformMatrix3fv(p.camera, false, m);
      gl.uniform1f(p.time, time);
      gl.uniform1f(p.wire, wire ? 1 : 0);
    }
    use(sea);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(sea.size, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    use(fish);
    gl.uniform1f(fish.cycle, (t % 5.5) * ((2 * Math.PI) / 5.5));
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 15, 78);
    gl.enable(gl.DEPTH_TEST);
    use(body);
    gl.uniformMatrix4fv(body.skin, false, model.animate(t, blend, drift, roll));
    gl.bindVertexArray(mesh);
    gl.drawElements(gl.TRIANGLES, model.indices.length, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
    use(motes);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, 2304);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    if (wire) {
      use(rig);
      let n = 0;
      for (let i = 1; i < skeleton.count; i++)
        for (const b of [skeleton.parents[i], i])
          for (let k = 0; k < 3; k++)
            lines[n++] = skeleton.world[b * 16 + 12 + k];
      gl.bindVertexArray(bones);
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lines);
      gl.drawArrays(gl.LINES, 0, n / 3);
      gl.drawArrays(gl.POINTS, 0, n / 3);
      gl.bindVertexArray(null);
    }
  }
  function frame(t) {
    const dt = Math.min(0.1, (t - last) * 0.001);
    last = t;
    const target = Number(glide);
    if (!paused) {
      integrate(dt);
      now += dt * (1 - mix * 0.42 + 1.65 * Math.exp(-age * 2.4));
    }
    if (!paused || dirty || mix !== target) {
      mix +=
        Math.sign(target - mix) * Math.min(Math.abs(target - mix), dt * 1.25);
      draw(now, mix);
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  const touches = new Map();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, e);
    tap = touches.size === 1 ? e : null;
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    touches.delete(e.pointerId);
    tap = null;
  };
  canvas.onpointerup = (e) => {
    if (tap && tap.pointerId === e.pointerId)
      steer(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      );
    touches.delete(e.pointerId);
    tap = null;
  };
  canvas.onpointermove = (e) => {
    const p = touches.get(e.pointerId);
    if (!p) return;
    if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 6)
      return;
    tap = null;
    if (touches.size === 1) {
      yaw -= (e.clientX - p.clientX) * 0.006;
      pitch = clamp(pitch + (e.clientY - p.clientY) * 0.006, -1.28, 1.28);
    } else {
      const other = [...touches.values()].find(
        (t) => t.pointerId !== e.pointerId,
      );
      const d = (t) =>
        Math.hypot(t.clientX - other.clientX, t.clientY - other.clientY);
      dist = clamp((dist * d(p)) / Math.max(1, d(e)), 4.95, 11.5);
    }
    touches.set(e.pointerId, e);
    dirty = true;
  };
  window.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const arrow = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[e.key];
    if (arrow) {
      steer(...arrow);
      e.preventDefault();
    }
  });
  canvas.onwheel = (e) => {
    dist = clamp(dist * Math.exp(e.deltaY * 0.001), 4.95, 11.5);
    dirty = true;
  };
  $("pause").onclick = () => {
    paused = !paused;
    $("pause").textContent = paused ? "Resume" : "Pause";
  };
  $("glide").onclick = () => {
    glide = !glide;
    $("glide").setAttribute("aria-pressed", glide);
  };
  $("rig").onclick = () => {
    wire = !wire;
    $("rig").setAttribute("aria-pressed", wire);
    dirty = true;
  };
  $("hide").onclick = $("show").onclick = () => {
    $("hud").hidden = !$("hud").hidden;
    $("show").hidden = !$("hud").hidden;
  };
  $("info").textContent = "WebGL 2 · " + skeleton.count + " joints";
  if (matchMedia("(pointer:coarse)").matches)
    $("hint").textContent = "Tap to steer · Drag to orbit · Pinch to zoom";
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    $("error").textContent = "Restoring graphics…";
  };
  canvas.onwebglcontextrestored = () => location.reload();
  window.manta = {
    inspect: () => ({
      time: now,
      blend: mix,
      yaw,
      dist,
      wire,
      paused,
      bank: roll,
      drift: [...drift],
      joints: skeleton.count,
      triangles: model.indices.length / 3,
    }),
  };
  if (manual) {
    $("hud").hidden = true;
    window.manta.sample = (
      t,
      b = 0,
      show = false,
      sceneTime = t,
      offset = 0,
    ) => {
      wire = show;
      draw(t, b, sceneTime, offset);
    };
    draw(now, 0);
  } else requestAnimationFrame(frame);
}
try {
  run();
} catch (e) {
  $("error").textContent = e.message;
  throw e;
}
