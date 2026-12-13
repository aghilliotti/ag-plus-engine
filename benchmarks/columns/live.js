import { level } from "./scene.js";
import { summarize } from "../../velocity/profiler.js";
const $ = (s) => document.getElementById(s);
import { adapter } from "./adapters.js";
import { modes, orders } from "./design.json";
let items;
const views = ["wide", "near"];
const rows = [];
for (const view of views)
  for (const mode of modes) {
    const row = $("rows").insertRow();
    row.insertCell().textContent =
      (view === "wide" ? "Wide" : "Near") + " · " + mode;
    rows.push({
      mode,
      view,
      cells: [row.insertCell(), row.insertCell(), row.insertCell()],
    });
  }
function present(trials) {
  for (const { mode, view, cells } of rows) {
    const subset = trials.filter((t) => t.mode === mode && t.view === view);
    const median = (values) => {
      if (!values.length) return "—";
      values.sort((a, b) => a - b);
      return (
        (values[Math.floor(values.length / 2)] +
          values[Math.floor((values.length - 1) / 2)]) /
        2
      ).toFixed(1);
    };
    cells[0].textContent = median(subset.map((t) => t.summary.fps));
    cells[1].textContent = median(subset.map((t) => t.summary.interval.p95));
    cells[2].textContent = median(subset.map((t) => t.summary.submit.p95));
  }
}
function pose(i, view) {
  const x = Math.sin((i * Math.PI) / 30) * 25,
    wide = view === "wide";
  return {
    eye: [x, wide ? 41 : 8, wide ? 50 : 17],
    target: [x * 0.8, 2, wide ? 0 : 6],
    near: 0.2,
    far: 140,
    fov: wide ? 0.96 : 0.64,
  };
}
let active, report, release;
async function setup(mode) {
  const cleanup = release;
  release = null;
  cleanup?.();
  const canvas = document.createElement("canvas");
  canvas.width = Number($("width").value);
  canvas.height = (canvas.width * 9) / 16;
  $("screen").replaceChildren(canvas);
  const draw = await adapter(mode, canvas, items);
  const gl = canvas.getContext("webgl2");
  release = () => {
    draw.dispose?.();
    if (!gl.isContextLost())
      gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  return { draw, gl };
}
async function preview() {
  items = level($("motion").value);
  report = null;
  $("save").disabled = true;
  $("progress").value = 0;
  present([]);
  $("start").disabled = false;
  try {
    const { draw, gl } = await setup(modes[0]);
    draw(pose(6, "near"), Math.PI / 5);
    $("state").textContent = "Ready · 4,608 boxes";
    $("count").textContent =
      gl.drawingBufferWidth + " × " + gl.drawingBufferHeight;
  } catch (e) {
    $("state").textContent = e.message;
    $("start").disabled = true;
  }
}
$("motion").onchange = $("series").onchange = $("width").onchange = preview;
function cancel(message) {
  if (active) active.abort(new Error(message));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancel("Interrupted. Keep the tab visible.");
});
const tick = () => new Promise((resolve) => requestAnimationFrame(resolve));
async function run(signal) {
  const trials = [],
    hashes = {};
  const width = Number($("width").value),
    height = (width * 9) / 16;
  const rounds = orders.slice(0, Number($("series").value));
  let samples;
  if (!crypto.subtle)
    throw Error(
      "Image verification requires HTTPS, localhost or a supported local file.",
    );
  for (const [pass, order] of [orders[0], ...rounds].entries())
    for (const index of order) {
      const mode = modes[index];
      signal.throwIfAborted();
      const { gl, draw } = await setup(mode);
      samples ??= gl.getParameter(gl.SAMPLES);
      if (
        samples !== gl.getParameter(gl.SAMPLES) ||
        gl.drawingBufferWidth !== width ||
        gl.drawingBufferHeight !== height
      )
        throw Error("Inconsistent graphics settings");
      for (const view of views) {
        if (pass === 0) {
          $("state").textContent = mode + " · " + view + " · Checking images";
          await tick();
          const pixels = new Uint8Array(width * height * 4);
          for (const frame of [0, 10, 15, 45]) {
            signal.throwIfAborted();
            draw(pose(frame, view), (frame * Math.PI) / 30);
            gl.readPixels(
              0,
              0,
              width,
              height,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              pixels,
            );
            if (
              gl.getError() ||
              gl.isContextLost() ||
              !pixels.some((v, i) => i % 4 !== 3 && v)
            )
              throw Error("Invalid render");
            const digest = Array.from(
              new Uint8Array(await crypto.subtle.digest("SHA-256", pixels)),
              (n) => n.toString(16).padStart(2, "0"),
            ).join("");
            const key = view + "-" + frame;
            hashes[key] ??= digest;
            if (digest !== hashes[key])
              throw Error(
                "Pixels differ at " +
                  key +
                  " for " +
                  mode +
                  ". No comparison saved.",
              );
          }
          continue;
        }
        $("state").textContent =
          mode + " · " + view + " · Round " + pass + " / " + rounds.length;
        const frames = [];
        let last;
        for (let i = -12; i < 60; i++) {
          await tick();
          signal.throwIfAborted();
          if (gl.isContextLost()) throw Error("Graphics context lost");
          const camera = pose(i, view),
            time = performance.now();
          const stats = draw(camera, (i * Math.PI) / 30);
          const submitMs = performance.now() - time;
          if (i >= 0)
            frames.push({
              intervalMs: last === undefined ? null : time - last,
              submitMs,
              triangles: stats.triangles,
              drawCalls: stats.drawCalls,
            });
          if (i >= 0) last = time;
        }
        if (gl.getError() || gl.isContextLost())
          throw Error("Graphics error during timing");
        const { interval, submit, fps } = summarize(frames);
        trials.push({ mode, view, frames, summary: { interval, submit, fps } });
        $("progress").value =
          (100 * trials.length) / (rounds.length * modes.length * views.length);
        present(trials);
      }
    }
  return {
    schema: "ag-columns-live-3",
    motion: $("motion").value,
    movers: items.filter((item) => item.moving).length,
    build: AG_BUILD,
    three: THREE_BUILD,
    babylon: BABYLON_BUILD,
    playcanvas: PLAYCANVAS_BUILD,
    width,
    height,
    samples,
    orders: rounds,
    hashes,
    trials,
  };
}
$("start").onclick = async () => {
  if (active) return cancel("Cancelled");
  active = new AbortController();
  $("start").textContent = "Cancel";
  $("motion").disabled =
    $("series").disabled =
    $("width").disabled =
    $("save").disabled =
      true;
  report = null;
  present([]);
  $("progress").value = 0;
  try {
    report = await run(active.signal);
    $("state").textContent =
      "Complete · " + report.trials.length * 60 + " measured draws";
    $("save").disabled = false;
  } catch (e) {
    present([]);
    $("progress").value = 0;
    $("state").textContent = e.message;
  } finally {
    active = null;
    $("start").textContent = "Run test";
    $("motion").disabled = $("series").disabled = $("width").disabled = false;
  }
};
$("save").onclick = () => {
  if (!report) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report)], { type: "application/json" }),
  );
  a.download = "columns-" + report.motion + "-" + report.width + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
present([]);
preview();
