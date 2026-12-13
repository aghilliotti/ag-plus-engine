import { createWeatherCycle } from "../src/weather-cycle.js";
import { lanternMesh, lanternCount } from "./lanterns.js";
import { tideWorld } from "./tide-world.js";
import { stormRenderer } from "./cells.js";
import { performanceHud } from "./performance.js";
import { clusterScene, visibleRanges } from "../src/visibility.js";
import { indexMesh } from "../src/index-mesh.js";
import { compat } from "./compat.js";
import { biomeTexture } from "../src/biome.js";
import { prepareFlight } from "./prepare.js";
import { scenePrograms } from "./speed.js";
import { world, height } from "./world.js";
import { pilot } from "./pilot.js";
import { soundscape } from "./audio.js";
import * as shader from "./shaders.js";
const canvas = document.querySelector("canvas"),
  loading = document.querySelector("#loading");
const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)");
const test = location.hash === "#test";
function start() {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: test,
  });
  if (!gl) {
    canvas.hidden = true;
    canvas.style.display = "none";
    loading.remove();
    const online = location.protocol.startsWith("http");
    const clip = location.hash === "#tide" ? "tide" : "eden";
    const site = "https://ag-plus-engine.aghilliotti.chatgpt.site/";
    const fallback = document.createElement("section");
    document.body.append(fallback);
    fallback.innerHTML = `<main style="height:100dvh;overflow:auto;display:grid;place-content:safe center;text-align:center;padding:24px">
    ${online ? '<video style="width:min(92vw,960px);max-height:47vh;border-radius:12px" src="${clip}.mp4" poster="${clip}.jpg" muted playsinline loop controls autoplay></video>' : ""}
    <h1 style="font-weight:400;letter-spacing:.25em;font-size:24px">EDEN ${online ? " · FILM" : ""}</h1>
    <p style="margin:auto;max-width:460px;line-height:1.5">WebGL 2 is unavailable here. Try the 2D flight course below, or enable hardware acceleration in a compatible browser for the full 3D world.</p>
    <button style="margin:18px auto 0;background:#ffda95;color:#0d1c1f;padding:15px 28px;border:0;border-radius:4px;font-size:16px;cursor:pointer" id="lite">Play 2D flight</button><p><a style="color:#ffda95" href="${site}">AG+ Engine</a></p></main>`;
    document.getElementById("lite").onclick = () => {
      fallback.remove();
      canvas.hidden = false;
      canvas.style.display = "block";
      compat(canvas, pilot(canvas, height), soundscape(), advance);
    };
    return;
  }
  const pilotInput = pilot(canvas, height),
    audio = soundscape();
  if (location.hash === "#flight") pilotInput.launch();
  // Keep input, sound, race history and water impulses alive across GPU resets.
  const steps = new Float32Array(12).fill(-100),
    lastStep = [0, 9];
  const hud = test ? null : performanceHud();
  let renderer,
    last,
    time = 0,
    submitted = 0,
    pending;
  function suspend() {
    cancelAnimationFrame(pending);
    last = undefined;
  }
  function requestFrame() {
    if (!test && renderer && !document.hidden)
      pending = requestAnimationFrame(frame);
  }
  function restore() {
    try {
      renderer = createRenderer(gl, pilotInput, steps, lastStep);
      submitted = 0;
      last = undefined;
      requestFrame();
    } catch (e) {
      if (gl.isContextLost()) return;
      loading.hidden = false;
      loading.textContent = "Graphics initialization failed. Reload to retry.";
      throw e;
    }
  }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    suspend();
    renderer?.dispose();
    renderer = null;
    loading.hidden = false;
    loading.textContent = "Restoring graphics…";
  });
  canvas.addEventListener("webglcontextrestored", restore);
  document.addEventListener("visibilitychange", () => {
    suspend();
    requestFrame();
  });
  restore();
  if (test) {
    window.eden = {
      ...pilotInput,
      advance: (dt) => advance(pilotInput, dt),
      draw: (state = {}, time = 1, w = 800, h = 450) => {
        if (!renderer || gl.isContextLost())
          return { triangles: 0, submitted: 0, error: gl.CONTEXT_LOST_WEBGL };
        const info = renderer.draw(
          { ...pilotInput.state(), ...state },
          time,
          w,
          h,
        );
        return { ...info, error: gl.getError() };
      },
    };
  }
  function frame(now) {
    if (!renderer || document.hidden || gl.isContextLost()) return;
    const dt = last === undefined ? 0 : Math.max(0, (now - last) * 0.001);
    last = now;
    const scale = hud.sample(dt, submitted);
    const elapsed = Math.min(dt, 1);
    const state = advance(pilotInput, elapsed);
    state.fast = hud.fast;
    state.skyMode = hud.skyMode;
    if (!state.flight && !state.tide && state.mask) renderer.prefetch();
    if (!state.paused) time += elapsed;
    state.weatherTime = time;
    audio(state.mask, state.charge, state.qualified, state);
    try {
      submitted = renderer.draw(
        state,
        time,
        Math.max(1, Math.round(innerWidth * scale)),
        Math.max(1, Math.round(innerHeight * scale)),
      ).submitted;
    } catch (e) {
      // The browser can revoke resources in the middle of a draw, before
      // delivering webglcontextlost. Resume from the event handlers above.
      if (gl.isContextLost()) return;
      throw e;
    }
    requestFrame();
  }
}

// One visible frame may span many simulation steps. Avoid discarding ordinary
// slow frames while bounding catch-up after a long process or shader stall.
function advance(controller, dt) {
  if (!Number.isFinite(dt) || dt < 0)
    throw RangeError("Invalid frame duration");
  const elapsed = Math.min(dt, 1);
  if (!elapsed) return controller.state();
  const n = Math.ceil(elapsed * 60);
  let state;
  for (let i = 0; i < n; i++) state = controller.tick(elapsed / n);
  return state;
}

function createRenderer(gl, pilotInput, steps, lastStep) {
  let total = 0,
    submitted = 0,
    active = null;
  const worlds = [];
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
      "agWeather",
      "uPearls",
      "lights[0]",
      "rotations[0]",
      "uCharge",
      "elapsed",
      "mask",
      "tex",
      "noiseMap",
      "shadowMap",
      "biome",
      "uFlight",
      "uStorm",
      "uBoost",
      "flux",
      "origin",
      "steps[0]",
      "indirect",
    ])
      u[name] = gl.getUniformLocation(p, name);
    gl.useProgram(p);
    for (const [unit, name] of [
      "tex",
      "noiseMap",
      "shadowMap",
      "biome",
      "flux",
    ].entries())
      if (u[name]) gl.uniform1i(u[name], unit);
    return { p, u };
  }
  const pollen = program(shader.pollenVertex, shader.pollenFragment),
    variantFor = scenePrograms(program, shader),
    sun = program(shader.depth, shader.blank);
  let tidePollen,
    drawCells,
    prepared,
    worker,
    attempted = false;
  function prefetch() {
    if (
      attempted ||
      worlds[1] ||
      navigator.connection?.saveData ||
      (navigator.deviceMemory || 8) < 4 ||
      typeof AG_PRELOAD === "undefined"
    )
      return;
    attempted = true;
    let url;
    try {
      url = URL.createObjectURL(
        new Blob([AG_PRELOAD], { type: "text/javascript" }),
      );
      worker = new Worker(url);
      worker.onmessage = (e) => {
        if (!worlds[1]) prepared = e.data;
        worker?.terminate();
        worker = null;
      };
      worker.onerror = () => {
        worker?.terminate();
        worker = null;
      };
    } catch {
      worker = null;
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  }
  function geometry(index) {
    let mesh;
    if (index === 1) {
      worker?.terminate();
      worker = null;
      mesh = prepared ?? prepareFlight();
      prepared = null;
    } else {
      const { data, clusters } = clusterScene(
        index === 2 ? tideWorld() : world(),
      );
      mesh = { clusters, ...indexMesh(data, true) };
    }
    return upload(mesh);
  }
  function upload(mesh) {
    const { data, indices, clusters } = mesh;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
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
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return {
      vao,
      clusters,
      count: indices.length,
      bytes: data.byteLength + indices.byteLength,
    };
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
  bind(3, biomeTexture(gl));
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
  const flux = gl.createTexture();
  bind(4, flux);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, depth.w, depth.h);
  param(gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  param(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    flux,
    0,
  );
  gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
  gl.enable(gl.DEPTH_TEST);
  let origin = [0, 0, -3];
  const multi = gl.getExtension("WEBGL_multi_draw");
  let counts = new Int32Array(64),
    offsets = new Int32Array(64);
  function submit(ranges) {
    if (ranges.length > counts.length) {
      counts = new Int32Array(ranges.length * 2);
      offsets = new Int32Array(counts.length);
    }
    let count = 0;
    for (let i = 0; i < ranges.length; i++) {
      const r = ranges[i];
      counts[i] = r.count;
      offsets[i] = r.first * 4;
      count += r.count;
      if (!multi)
        gl.drawElements(gl.TRIANGLES, r.count, gl.UNSIGNED_INT, r.first * 4);
    }
    calls += multi ? Number(ranges.length > 0) : ranges.length;
    if (multi && ranges.length)
      multi.multiDrawElementsWEBGL(
        gl.TRIANGLES,
        counts,
        0,
        gl.UNSIGNED_INT,
        offsets,
        0,
        ranges.length,
      );
    return count;
  }
  const front = createWeatherCycle({ period: 154, phase: 0.12 });
  const weatherChannels = new Float32Array(4);
  let lamps, main, mirror, reflectionScale, reflected, calls;
  function draw(state, time, w, h) {
    calls = reflected = 0;
    const tide = !!state.tide && !state.flight;
    front(reducedMotion.matches ? 0 : time,
      state.storm ? "rain" : state.skyMode ?? (state.fast ? "clear" : "cycle"),
      weatherChannels);
    const { scene, sky, water, post, opaque } = variantFor(
      state.fast,
      state.storm,
      tide,
    );
    if (tide)
      tidePollen ??= program(
        shader.pollenVertex.replace(
          "#version 300 es",
          "#version 300 es\n#define AG_TIDE",
        ),
        shader.pollenFragment,
      );
    const mainScene = state.flight || state.storm ? scene : opaque();
    const scale = state.fast ? 0.32 : 0.53;
    if (!main || w !== main.w || h !== main.h || scale !== reflectionScale) {
      reflectionScale = scale;
      main?.free();
      mirror?.free();
      canvas.width = w;
      canvas.height = h;
      main = target(w, h);
      mirror = target(Math.ceil(w * scale), Math.ceil(h * scale));
    }
    const { eye, yaw, pitch, charge, mask } = state;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      b = Math.cos(pitch),
      a = Math.sin(pitch);
    const flight = state.flight ? 1 : 0;
    const region = tide ? 2 : flight;
    const layer = (worlds[region] ??= geometry(region));
    if (tide) lamps ??= upload(indexMesh(lanternMesh(), true));
    const extras = tide ? (lamps.count * lanternCount) / 3 : 0;
    total = layer.count / 3 + extras;
    gl.bindVertexArray(layer.vao);
    if (
      active !== region ||
      (flight && Math.abs(eye[2] - origin[2] - 60) > 24)
    ) {
      if (active !== region) {
        steps.fill(-100);
        lastStep[0] = eye[0];
        lastStep[1] = eye[2];
      }
      active = region;
      origin = flight ? [0, 18, eye[2] - 60] : [0, 0, -3];
      useTarget(depth);
      gl.useProgram(sun.p);
      gl.uniform3fv(sun.u.origin, origin);
      gl.uniform1f(sun.u.uFlight, flight);
      if (flight) {
        const ranges = [];
        for (const c of layer.clusters) {
          if (c.z1 < origin[2] - 210 || c.z0 > origin[2] + 180) continue;
          const prev = ranges.at(-1);
          if (prev && prev.first + prev.count === c.first)
            prev.count += c.count;
          else ranges.push({ first: c.first, count: c.count });
        }
        submit(ranges);
      } else gl.drawElements(gl.TRIANGLES, layer.count, gl.UNSIGNED_INT, 0);
      bind(2, depth.t);
    }
    if (!flight && !test) {
      if (Math.hypot(eye[0] - lastStep[0], eye[2] - lastStep[1]) > 0.84) {
        steps.copyWithin(3, 0, 9);
        steps.set([eye[0], eye[2], time]);
        lastStep[0] = eye[0];
        lastStep[1] = eye[2];
      }
    }
    const r = state.bank || 0,
      ca = Math.cos(r),
      sa = Math.sin(r);
    const mat = [
      c * ca - s * a * sa,
      b * sa,
      s * ca + c * a * sa,
      -c * sa - s * a * ca,
      b * ca,
      -s * sa + c * a * ca,
      s * b,
      a,
      -c * b,
    ];
    const sy =
      Math.max(0.56, (0.55 * h) / w) *
      (1 + flight * 0.105 + 0.09 * (state.boost || 0));
    if (flight) pilotInput.projectGhost(state, mat, sy);
    const fov = [(sy * w) / h, sy];
    function run({ p, u }, flip, n = 3) {
      gl.useProgram(p);
      gl.uniform2f(u.px, w, h);
      gl.uniform3fv(u.eye, eye);
      gl.uniformMatrix3fv(u.view, false, mat);
      gl.uniform2f(u.fov, (sy * w) / h, sy);
      gl.uniform1f(u.flip, flip);
      gl.uniform1f(u.uTime, time);
      gl.uniform4fv(u.agWeather, weatherChannels);
      gl.uniform1f(u.elapsed, state.elapsed ?? time);
      gl.uniform1f(u.uCharge, charge);
      gl.uniform1i(u.mask, mask);
      gl.uniform1i(u.uPearls, state.pearls ?? 0);
      gl.uniform1f(u.uFlight, flight);
      gl.uniform1f(
        u.uStorm,
        state.storm ? (reducedMotion.matches ? 0.5 : 1) : 0,
      );
      gl.uniform1f(u.uBoost, state.boost || 0);
      gl.uniform1f(u.indirect, state.fast || state.indirect === false ? 0 : 1);
      gl.uniform3fv(u.origin, origin);
      gl.uniform3fv(u["steps[0]"], steps);
      if (p === scene.p || p === mainScene.p) {
        submitted =
          submit(
            visibleRanges(
              layer.clusters,
              eye,
              mat,
              fov,
              flip,
              flight,
              mask,
              state.pearls ?? 0,
              multi ? 48 : 576,
            ),
          ) / 3;
        if (tide) {
          gl.uniform4fv(u["lights[0]"], state.lights);
          gl.uniform4fv(u["rotations[0]"], state.rotations);
          gl.bindVertexArray(lamps.vao);
          gl.drawElementsInstanced(
            gl.TRIANGLES,
            lamps.count,
            gl.UNSIGNED_INT,
            0,
            lanternCount,
          );
          gl.bindVertexArray(layer.vao);
          submitted += extras;
          calls++;
        }
        if (flip < 0) reflected = submitted;
        return;
      }
      if (tide && p === water.p) gl.uniform4fv(u["lights[0]"], state.lights);
      gl.drawArrays(
        p === pollen.p || p === tidePollen?.p ? gl.POINTS : gl.TRIANGLES,
        0,
        n,
      );
    }
    for (const flip of [-1, 1]) {
      useTarget(flip < 0 ? mirror : main);
      bind(0, null);
      if (flip < 0 && mat[4] > 0) {
        // Highest ray that can hit the ocean plus the maximum ripple offset.
        const horizon =
          0.5 +
          (0.5 * (Math.abs(mat[1]) * fov[0] - mat[7])) / (fov[1] * mat[4]);
        const rows =
          Math.ceil(mirror.h * (horizon + (flight ? 0.1 : 0.13))) + 2;
        if (rows <= 0) continue;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, 0, mirror.w, rows);
      }
      run(flip > 0 ? mainScene : scene, flip);
      run(sky, flip);
      if (flip < 0) gl.disable(gl.SCISSOR_TEST);
    }

    bind(0, mirror.t);
    run(water, 1);
    if (state.storm) {
      drawCells ??= stormRenderer(gl);
      drawCells(state, mat, fov);
      gl.bindVertexArray(layer.vao);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    run(tide ? tidePollen : pollen, 1, tide ? 1100 : 470);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    useTarget({ w, h, fb: null });
    bind(0, main.t);
    run(post, 1);
    loading.hidden = true;
    return {
      triangles: total,
      submitted,
      reflected,
      meshBytes: layer.bytes + (tide ? lamps.bytes : 0),
      meshCalls: calls,
    };
  }
  return {
    draw,
    prefetch,
    dispose() {
      worker?.terminate();
    },
  };
}
try {
  start();
} catch (e) {
  loading.textContent = e.message;
  throw e;
}
