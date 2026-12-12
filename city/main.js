import { city, camera } from "./world.js";
import * as shaders from "./shaders.js";
import { renderer } from "../src/render.js";
import { stats } from "../src/timing.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  manual = location.hash === "#test";
let draw;
try {
  draw = renderer(canvas, [], shaders);
} catch (e) {
  $("status").textContent = e.message;
  throw e;
}
const gl = canvas.getContext("webgl2");
let blocks,
  side,
  paused = false,
  busy = false,
  dirty = true,
  aborted = false,
  last = 0,
  t = 0,
  turn = 0,
  drag = null,
  report,
  epoch = 0,
  frames = [];
function resize() {
  dirty = true;
  epoch++;
  const ratio = Math.min(
    1.5,
    devicePixelRatio,
    Math.sqrt(1500000 / (innerWidth * innerHeight)),
  );
  canvas.width = Math.max(2, Math.round(innerWidth * ratio));
  canvas.height = Math.max(2, Math.round(innerHeight * ratio));
  frames = [];
  last = 0;
}
function select(n) {
  dirty = true;
  side = n;
  blocks = city(n);
  report = null;
  $("save").hidden = true;
  $("status").textContent =
    "Drag to look around · Benchmark locks the camera path";
}
function render(clock, paged = true, angle = 0) {
  const pose = camera(clock, canvas.width / canvas.height);
  pose.yaw += angle;
  return draw({ ...pose, instances: blocks, instancePaging: paged })
    .instanceStats;
}
function live(now) {
  if (!busy && (!paused || dirty)) {
    dirty = false;
    const ms = last ? now - last : 0;
    if (!paused) t += Math.min(0.15, ms / 1000);
    const info = render(t, true, turn);
    if (ms > 0) frames.push(ms);
    if (!last || frames.length >= 15) {
      const speed = stats(frames);
      $("stats").textContent = [
        side * side + " buildings",
        (100 - (100 * info.submitted) / info.possible).toFixed(1) +
          "% submissions skipped",
        info.calls + " model draws · " + info.uploadedBytes + " B uploaded",
        speed
          ? speed.fps.toFixed(1) +
            " FPS · " +
            speed.p95Ms.toFixed(1) +
            " ms p95"
          : "",
      ].join("\n");
      frames = [];
    }
    last = now;
  }
  requestAnimationFrame(live);
}
function hide() {
  if (busy) return;
  $("hud").hidden = !$("hud").hidden;
  $("restore").hidden = !$("hud").hidden;
}
$("hide").onclick = $("restore").onclick = hide;
$("pause").onclick = () => {
  paused = !paused;
  dirty = true;
  frames = [];
  last = 0;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("size").onchange = () => select(+$("size").value);
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = e.clientX;
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onpointermove = (e) => {
  if (!busy && drag !== null) {
    dirty = true;
    turn += (drag - e.clientX) * 0.004;
    drag = e.clientX;
  }
};
window.onresize = resize;
document.onvisibilitychange = () => {
  epoch++;
  last = 0;
};
resize();
select(+$("size").value);
const next = () => new Promise((resolve) => requestAnimationFrame(resolve));
async function benchmark(poses = 12, rounds = 2) {
  if (busy) return;
  busy = true;
  aborted = false;
  const stamp = epoch,
    w = canvas.width,
    h = canvas.height,
    pixel = new Uint8Array(4);
  const capture = () => {
    const rgba = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    check();
    return rgba;
  };
  function check() {
    if (aborted) throw Error("Benchmark cancelled");
    if (epoch !== stamp || document.hidden)
      throw Error("Viewport or tab changed. Run again.");
    if (gl.isContextLost() || gl.getError())
      throw Error("Graphics error. Run again.");
  }
  const result = {
    version: "10.0.0",
    browser: navigator.userAgent,
    width: w,
    height: h,
    buildings: side * side,
    poses,
    rounds,
    runs: [],
    matched: 0,
  };
  report = null;
  $("save").hidden = true;
  document.querySelectorAll("nav>*").forEach((el) => (el.disabled = true));
  $("bench").disabled = false;
  $("bench").textContent = "Cancel";
  try {
    const clock = (i) => (52 * i) / poses;
    $("stats").textContent = "Checking pixels";
    for (let i = 0; i < poses; i++) {
      await next();
      check();
      render(clock(i), false);
      const base = capture();
      render(clock(i), true);
      const fast = capture();
      if (
        !base.some((v, j) => j % 4 !== 3 && v > 0) ||
        !base.every((v, j) => fast[j] === v)
      )
        throw Error("Image mismatch at pose " + i);
      result.matched++;
      $("status").textContent = "Matching frames · " + (i + 1) + " / " + poses;
    }
    for (let r = 0; r < rounds; r++)
      for (const paged of r % 2 ? [true, false] : [false, true]) {
        const samples = [];
        $("stats").textContent =
          (paged ? "Paged" : "Full") + " · Round " + (r + 1) + " / " + rounds;
        for (let i = -3; i < poses; i++) {
          await next();
          check();
          const start = performance.now();
          const info = render(clock(Math.max(i, 0)), paged);
          const sent = performance.now();
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          const elapsed = performance.now() - start;
          check();
          if (i >= 0)
            samples.push({ i, ms: elapsed, submitMs: sent - start, ...info });
          $("status").textContent =
            i < 0 ? "Warming up" : "Measuring · " + (i + 1) + " / " + poses;
        }
        result.runs.push({ r, paged, samples });
      }
    for (const name of ["full", "paged"]) {
      const rows = result.runs
        .filter((row) => row.paged === (name === "paged"))
        .flatMap((row) => row.samples);
      result[name] = {
        ...stats(rows.map((s) => s.ms)),
        submitted: rows.reduce((a, b) => a + b.submitted, 0),
        uploadedBytes: rows.reduce((a, b) => a + b.uploadedBytes, 0),
      };
    }
    report = result;
    $("status").textContent =
      "Full " +
      result.full.meanMs.toFixed(2) +
      " ms · Paged " +
      result.paged.meanMs.toFixed(2) +
      " ms · " +
      result.matched +
      " frames matched";
    $("save").hidden = false;
    return result;
  } finally {
    document.querySelectorAll("nav>*").forEach((el) => (el.disabled = false));
    busy = false;
    dirty = true;
    $("bench").textContent = "Benchmark";
    last = 0;
    frames = [];
  }
}
$("bench").onclick = () => {
  if (busy) {
    aborted = true;
    return;
  }
  benchmark().catch((e) => ($("status").textContent = e.message));
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
  );
  a.download = "Afterlight-" + report.buildings + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
if (manual) {
  hide();
  $("restore").hidden = true;
  window.afterlight = { render, benchmark, select };
} else requestAnimationFrame(live);
