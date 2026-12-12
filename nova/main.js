import { camera, field } from "./scene.js";
import { createOrbitalRenderer } from "../src/gpu.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const params = new URLSearchParams(location.search);
const manual = location.hash === "#test";
let failed = false,
  pending = 0,
  time = 0,
  turn = 0,
  tilt = 0,
  distance = 1,
  last = 0,
  paused = false,
  dirty = true,
  frame = 0,
  engine,
  t0 = 0;
const clamp = (a, b, c) => Math.max(b, Math.min(c, a));
const touch = new Map();
function resize() {
  const scale = Math.min(
    devicePixelRatio,
    2,
    Math.sqrt(1800000 / (innerWidth * innerHeight)),
  );
  canvas.width = Math.max(2, Math.round(canvas.clientWidth * scale));
  canvas.height = Math.max(2, Math.round(canvas.clientHeight * scale));
  dirty = true;
}
function reset() {
  time = 0;
  turn = 0;
  tilt = 0;
  distance = 1;
  dirty = true;
}
function hide() {
  $("hud").hidden = !$("hud").hidden;
  $("show").hidden = !$("hud").hidden;
}
$("reset").onclick = reset;
$("hide").onclick = $("show").onclick = hide;
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
  dirty = true;
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  touch.set(e.pointerId, e);
};
canvas.onpointercancel =
  canvas.onpointerup =
  canvas.onlostpointercapture =
    (e) => touch.delete(e.pointerId);
canvas.onpointermove = (e) => {
  const p = touch.get(e.pointerId);
  if (!p) return;
  if (touch.size === 1) {
    turn -= (e.clientX - p.clientX) * 0.005;
    tilt = clamp(tilt + (e.clientY - p.clientY) * 0.005, -1.25, 1.25);
  } else {
    const other = [...touch.values()].find((q) => q.pointerId !== e.pointerId);
    const dist = (a) =>
      Math.hypot(a.clientX - other.clientX, a.clientY - other.clientY);
    distance = clamp((distance * dist(p)) / Math.max(1, dist(e)), 0.28, 2.8);
  }
  touch.set(e.pointerId, e);
  dirty = true;
};
canvas.onwheel = (e) => {
  distance = clamp(distance * Math.exp(e.deltaY * 0.001), 0.28, 2.8);
  dirty = true;
};
window.onresize = resize;
document.onvisibilitychange = () => {
  last = 0;
  frame = 0;
};
function fail(error) {
  failed = true;
  $("hud").hidden = false;
  $("show").hidden = true;
  $("stats").textContent = "Renderer unavailable";
  $("hint").textContent = error.message || String(error);
}
resize();
const count = Number(params.get("count"));
if ([65536, 262144, 1048576].includes(count)) $("count").value = String(count);
else if (innerWidth < 700) $("count").value = "65536";
$("count").onchange = () => {
  const url = new URL(location.href);
  url.searchParams.set("count", $("count").value);
  location.replace(url.href);
};
const n = +$("count").value;
function draw(t, measure, cull = true) {
  return engine.draw(
    {
      ...camera(t, canvas.width / canvas.height, turn, tilt, distance),
      cull,
      exposure: (262144 / n) ** 0.74,
    },
    measure,
  );
}
function live(now) {
  if (failed) return;
  if (pending >= 2) {
    requestAnimationFrame(live);
    return;
  }
  if (!last) t0 = now;
  if (!paused && last) time += Math.min(0.12, (now - last) / 1000);
  last = now;
  if (!paused || dirty) {
    const report = frame === 0 || now - t0 > 750;
    draw(time, report)?.catch(fail);
    if (engine.backend === "WebGPU") {
      pending++;
      engine
        .idle()
        .catch(fail)
        .finally(() => pending--);
    }
    if (report) {
      const visible = engine.visible();
      $("stats").textContent = [
        engine.backend +
          (engine.backend === "WebGPU" ? " · compute + indirect" : " · points"),
        visible !== null
          ? visible.toLocaleString() + " in view"
          : n.toLocaleString() + " particles",
        paused
          ? "Paused"
          : frame
            ? ((1000 * frame) / (now - t0)).toFixed(1) + " FPS"
            : "",
      ].join("\n");
      frame = 0;
      t0 = now;
    }
    dirty = false;
    frame++;
  } else {
    frame = 0;
    t0 = now;
  }
  requestAnimationFrame(live);
}
async function init() {
  engine = await createOrbitalRenderer(canvas, field(n), {
    backend: params.get("backend") || "auto",
    onLost: fail,
  });
  if (manual) {
    hide();
    $("show").hidden = true;
    window.nova = {
      backend: engine.backend,
      reason: engine.fallbackReason,
      count: n,
      async sample(t, cull = true) {
        const visible = await draw(t, true, cull);
        await engine.idle();
        return visible;
      },
    };
    await window.nova.sample(0);
    window.nova.ready = true;
  } else requestAnimationFrame(live);
}
init().catch(fail);
