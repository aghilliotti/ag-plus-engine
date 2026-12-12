import { renderer } from "../src/render.js";
import { world } from "./world.js";
import * as shaders from "./shaders.js";
import { flight } from "./flight.js";
import { stats } from "../src/timing.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
let draw;
try {
  draw = renderer(canvas, world(), shaders);
} catch (e) {
  $("error").textContent = e.message;
  throw e;
}
const state = { ...flight(0), fov: 0.94, time: 0, cull: true };
let route = null,
  paused = false,
  night = 0,
  previous = 0,
  auto = 1,
  fast = 0,
  last = 0,
  metrics,
  frames = [],
  history = [],
  manual = location.hash.includes("test");
const keys = new Set(),
  touches = new Map();
function resize() {
  const ratio =
    Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(3400000 / (innerWidth * innerHeight)),
    ) * (+$("quality").value || auto);
  canvas.width = Math.max(2, Math.round(canvas.clientWidth * ratio));
  canvas.height = Math.max(2, Math.round(canvas.clientHeight * ratio));
  state.fov =
    2 * Math.atan(Math.max(0.495, (0.315 * canvas.height) / canvas.width));
  frames = [];
  previous = 0;
}
resize();
window.addEventListener("resize", resize);
$("quality").onchange = resize;
$("stats").onclick = () => {
  $("panel").hidden = !$("panel").hidden;
  $("stats").setAttribute("aria-pressed", !$("panel").hidden);
};
$("culling").onclick = () => {
  state.cull = !state.cull;
  $("culling").textContent = "Culling " + (state.cull ? "on" : "off");
};
function hide() {
  $("hud").hidden = !$("hud").hidden;
  $("show").hidden = !$("hud").hidden;
}
$("hide").onclick = $("show").onclick = hide;
if (matchMedia("(pointer: coarse)").matches)
  $("hint").textContent = "Drag to look · Pinch to move";
function stop() {
  if (route !== null) night = Math.round(state.night);
  route = null;
  $("fly").innerHTML = "&#9654;&#65038; &nbsp; Fly through";
  $("bar").style.width = "0";
  label();
}
function label() {
  $("mode").textContent = night ? "Sunrise" : "Night";
}
function reset() {
  stop();
  Object.assign(state, flight(0), { time: 0, night });
  keys.clear();
}
$("home").onclick = reset;
$("mode").onclick = () => {
  stop();
  night = 1 - night;
  label();
  if (paused) state.night = night;
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("fly").onclick = () => {
  if (route !== null) {
    stop();
    return;
  }
  reset();
  route = 0;
  night = 0;
  label();
  if (paused) $("pause").click();
  $("fly").textContent = "Stop flight";
};
function move(d, side = 0) {
  stop();
  const [x, y, z] = state.eye,
    a = state.yaw;
  state.eye = [
    clamp(x + Math.sin(a) * d + Math.cos(a) * side, -4, 4),
    clamp(y + Math.sin(state.pitch) * d, 1, 24),
    clamp(z + Math.cos(a) * d - Math.sin(a) * side, -9, 67),
  ];
}
canvas.onwheel = (e) => {
  move(clamp(-e.deltaY * 0.023, -3, 3));
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
};
canvas.onlostpointercapture = (e) => touches.delete(e.pointerId);
canvas.onpointermove = (e) => {
  const last = touches.get(e.pointerId);
  if (!last) return;
  stop();
  if (touches.size === 1) {
    state.yaw -= (e.clientX - last.clientX) * 0.004;
    state.pitch = clamp(
      state.pitch + (e.clientY - last.clientY) * 0.004,
      -1.38,
      1.38,
    );
  } else {
    const other = [...touches.values()].find(
      (v) => v.pointerId !== e.pointerId,
    );
    const dist = (p) =>
      Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    move((dist(e) - dist(last)) * 0.055);
  }
  touches.set(e.pointerId, e);
};
window.onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (e.target.tagName === "SELECT") return;
  if (k === "h" && !e.repeat) hide();
  if (k === "escape") {
    if ($("hud").hidden) hide();
    stop();
  }
  if (
    [
      "w",
      "s",
      "a",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].includes(k)
  ) {
    keys.add(k);
    e.preventDefault();
  }
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => keys.clear();
document.onvisibilitychange = () => {
  previous = 0;
  frames = [];
};
function update(dt) {
  const held = (a, b) => Number(keys.has(a) || keys.has(b));
  if (keys.size)
    move(
      (held("w", "arrowup") - held("s", "arrowdown")) * dt * 9,
      (held("d", "arrowright") - held("a", "arrowleft")) * dt * 9,
    );
  if (paused) return;
  state.time += dt;
  if (route !== null) {
    route = Math.min(36, route + dt);
    Object.assign(state, flight(route));
    night = Math.round(state.night);
    label();
    $("bar").style.width = (100 * route) / 36 + "%";
    if (route >= 36) {
      state.yaw = 0;
      stop();
    }
  } else state.night += (night - state.night) * (1 - Math.exp(-dt * 2.4));
}
function render(now) {
  const ms = previous ? now - previous : 0;
  previous = now;
  update(Math.min(0.15, ms / 1000));
  metrics = draw(state);
  if (ms > 0) frames.push(ms);
  if (now - last > 1100 && frames.length) {
    last = now;
    const sample = stats(frames);
    const { fps, p95Ms } = sample,
      { triangles, fullTriangles, batches } = metrics;
    history.push({
      ...sample,
      ...metrics,
      width: canvas.width,
      height: canvas.height,
      time: state.time,
      cull: state.cull,
      intervals: frames,
    });
    if (history.length > 120) history.shift();
    $("data").textContent = [
      fps.toFixed(1) + " FPS   " + p95Ms.toFixed(1) + " ms p95",
      canvas.width + " × " + canvas.height,
      triangles.toLocaleString() + " triangles",
      Math.round(100 * (1 - triangles / fullTriangles)) +
        "% skipped · " +
        batches +
        " calls",
    ].join("\n");
    frames = [];
    if (!+$("quality").value) {
      fast = fps > 55 ? fast + 1 : 0;
      const next = clamp(
        auto + (fps < 36 ? -0.1 : fast >= 3 ? 0.05 : 0),
        0.55,
        1,
      );
      if (next !== auto) {
        auto = next;
        resize();
        fast = 0;
      }
    }
  }
  if (!manual) requestAnimationFrame(render);
}
$("save").onclick = () => {
  const a = document.createElement("a");
  a.download = "Meridian-frames.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(history)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
canvas.onwebglcontextlost = (e) => {
  e.preventDefault();
  manual = true;
  $("error").textContent = "Graphics interrupted. Restoring scene…";
};
canvas.onwebglcontextrestored = () => location.reload();
window.meridian = { inspect: () => ({ ...state, ...metrics, route, paused }) };
if (manual) {
  hide();
  $("show").hidden = true;
  window.meridian.sample = (t, cull = true) =>
    draw({ ...state, ...flight(t), time: t, cull });
  window.meridian.sample(0);
} else requestAnimationFrame(render);
