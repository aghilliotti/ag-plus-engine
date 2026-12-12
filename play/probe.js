import { createAdventure, exampleAdventure } from "../src/adventure.js";
import { createView } from "./render.js";
import route from "./route.json" with { type: "json" };

const $ = (id) => document.getElementById(id);
$("root").innerHTML = `
<style>
*{box-sizing:border-box}
#root{background:radial-gradient(ellipse at 40% 5%,#113b47,#05131f 70%);display:grid;place-items:center;overflow:auto;padding:20px;color:#eafff9}
section{width:min(100%,32rem);border:1px solid #32505b;background:#0b202ded;padding:clamp(18px,5vw,34px);border-radius:22px;box-shadow:0 22px 68px #0005}
small{color:#86edda;font-weight:650;letter-spacing:.15em}
h1{font:normal clamp(32px,8vw,48px) Georgia,serif;letter-spacing:-.03em;margin:18px 0 10px}
p{color:#bdd2d7;line-height:1.5;margin:12px 0 22px}
button{font:600 15px system-ui;color:#dffdf8;background:#163942;border:1px solid #3d656c;border-radius:12px;padding:13px;cursor:pointer}
button:hover{filter:brightness(1.13)}button:focus-visible{outline:3px solid #fff;outline-offset:3px}
#short,#save{background:#8af1d5;color:#052a2d}
#controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}
#save{margin:0 0 18px;width:100%}
canvas{position:absolute;inset:0;width:100%;height:100%}
aside{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;align-items:center;justify-content:space-between;gap:8px}
aside span{background:#04121feb;padding:12px;border-radius:12px;font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
dl{display:grid;grid-template-columns:1fr auto;gap:8px;font-variant-numeric:tabular-nums}dd{color:#95f3d4}
footer{font-size:13px;line-height:1.5;color:#a4bcc4;margin-top:18px}
</style>
<section id="panel">
<small>AG+ &nbsp; / &nbsp; LUMEN</small>
<h1 id="heading">Device test</h1>
<p id="details">Watch the moth follow a fixed route through the garden. Keep this tab active and the window size unchanged. Each run starts with a 3-second warmup.</p>
<dl id="stats" hidden></dl>
<button id="save" hidden>Download raw JSON</button>
<div id="controls"><button id="short">Run 20 seconds</button><button id="long">Run 20 minutes</button></div>
<footer>Measures browser animation frame intervals, not GPU time. Results include browser and display details and stay on this device.</footer>
</section>
<aside id="hud" hidden><span id="progress"></span><button id="stop">Stop</button></aside>`;

const inputs = route.flatMap((c) => Array(c.ticks).fill(c));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const warmup = 3000;
let result;
$("short").onclick = () => start(20000);
$("long").onclick = () => start(1200000);
$("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(result)], { type: "application/json" }),
  );
  link.download = "Lumen-" + result.startedAt.replaceAll(":", "-") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};

function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const p = (q) => sorted[Math.ceil(q * sorted.length) - 1] ?? null;
  return {
    intervals: samples.length,
    p50Ms: p(0.5),
    p95Ms: p(0.95),
    p99Ms: p(0.99),
    over50Ms: samples.filter((x) => x > 50).length,
  };
}
function display(data) {
  const { summary: s, valid } = data;
  $("heading").textContent = valid ? "Run complete" : "Run invalid";
  $("details").textContent = valid
    ? `${s.intervals} intervals over ${(data.measuredMs / 1000).toFixed(1)} seconds at ${data.buffer.join(" × ")} pixels. Warmup excluded.`
    : data.reason + " Partial data is available for diagnosis.";
  $("stats").hidden = !valid;
  if (valid)
    $("stats").innerHTML =
      `<dt>Median</dt><dd>${s.p50Ms.toFixed(2)} ms</dd><dt>95th percentile</dt><dd>${s.p95Ms.toFixed(2)} ms</dd><dt>99th percentile</dt><dd>${s.p99Ms.toFixed(2)} ms</dd><dt>Over 50 ms</dt><dd>${s.over50Ms}</dd>`;
  $("hud").hidden = true;
  $("save").hidden = false;
  $("panel").hidden = false;
  $("short").focus();
}

async function start(durationMs) {
  const canvas = document.createElement("canvas");
  $("root").prepend(canvas);
  $("panel").hidden = true;
  $("hud").hidden = false;
  $("progress").textContent = "Preparing garden…";
  const controller = new AbortController();
  const { signal } = controller;
  const samples = [];
  const data = {
    format: "ag-play-probe-1",
    bundleSha256: document.body.dataset.sha256,
    variant: "Lumen · built-in moth · 60 Hz looping replay",
    route,
    startedAt: new Date().toISOString(),
    durationMs,
    warmupMs: warmup,
    browser: navigator.userAgent,
    viewport: [innerWidth, innerHeight],
    dpr: devicePixelRatio,
    reducedMotion: reduced.matches,
    orientation: screen.orientation?.type ?? null,
    metric:
      "requestAnimationFrame timestamp deltas in ms, nearest-rank percentiles",
    intervalsMs: samples,
    measuredMs: 0,
    wins: 0,
    simulatedTicks: 0,
  };
  let view, frameId, gl;
  function finish(reason) {
    if (signal.aborted) return;
    controller.abort();
    cancelAnimationFrame(frameId);
    try {
      view?.dispose();
    } catch (e) {
      reason ??= e.message;
    }
    canvas.remove();
    data.finishedAt = new Date().toISOString();
    data.valid = reason == null;
    data.reason = reason ?? null;
    data.summary = summarize(samples);
    result = data;
    display(data);
  }
  const abort = (target, event, reason) =>
    target?.addEventListener(event, () => finish(reason), { signal });
  abort(window, "blur", "The window lost focus.");
  abort(window, "resize", "Window size changed.");
  abort(window, "pagehide", "Page was hidden.");
  abort(window, "orientationchange", "Orientation changed.");
  abort(screen.orientation, "change", "Orientation changed.");
  abort(document, "visibilitychange", "Tab visibility changed.");
  abort(reduced, "change", "Motion preference changed.");
  abort(canvas, "webglcontextlost", "WebGL context lost.");
  abort($("stop"), "click", "Stopped by user.");
  window.addEventListener(
    "error",
    (e) => finish(e.message || "Browser error."),
    { signal },
  );
  window.addEventListener(
    "unhandledrejection",
    (e) => finish(String(e.reason)),
    { signal },
  );
  try {
    const doc = exampleAdventure(),
      sim = createAdventure(doc);
    view = await createView(canvas, doc);
    if (signal.aborted) {
      view.dispose();
      return;
    }
    gl = canvas.getContext("webgl2");
    if (!gl || gl.isContextLost()) throw Error("WebGL 2 unavailable.");
    data.context = {
      version: gl.getParameter(gl.VERSION),
      renderer: gl.getParameter(gl.RENDERER),
      vendor: gl.getParameter(gl.VENDOR),
      attributes: gl.getContextAttributes(),
    };
    data.buffer = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    let first,
      baseline,
      last,
      shown,
      steps = 0;
    function frame(now) {
      try {
        if (document.hidden || !document.hasFocus())
          return finish("Page is not active.");
        if (gl.isContextLost()) return finish("WebGL context lost.");
        if (
          devicePixelRatio !== data.dpr ||
          gl.drawingBufferWidth !== data.buffer[0] ||
          gl.drawingBufferHeight !== data.buffer[1]
        )
          return finish("Drawing buffer changed.");
        first ??= now;
        const elapsed = now - first;
        if (elapsed >= warmup && baseline === undefined) {
          data.actualWarmupMs = elapsed;
          baseline = now;
          sim.reset();
          steps = 0;
        }
        if (baseline !== undefined) {
          if (last !== undefined) samples.push(now - last);
          last = now;
          data.measuredMs = now - baseline;
        }
        const target = Math.floor(
          ((baseline === undefined ? elapsed : data.measuredMs) * 60) / 1000,
        );
        while (steps < target) {
          const step = sim.step(inputs[steps % data.ticksPerWin]);
          steps++;
          if (step.won) {
            if (baseline !== undefined) data.wins++;
            sim.reset();
          } else if (steps % data.ticksPerWin === 0)
            throw Error("Replay failed to reach the portal.");
        }
        if (baseline !== undefined) data.simulatedTicks = steps;
        view.draw(sim.state(), elapsed / 1000);
        if (data.measuredMs >= durationMs)
          return finish(
            data.wins && samples.length >= 2
              ? null
              : "Insufficient replay samples.",
          );
        const status =
          baseline === undefined
            ? "Warming up…"
            : `Recording · ${Math.ceil((durationMs - data.measuredMs) / 1000)} s left`;
        if (shown !== status) $("progress").textContent = shown = status;
        frameId = requestAnimationFrame(frame);
      } catch (e) {
        finish(String(e));
      }
    }
    const reference = createAdventure(doc);
    for (const input of inputs) if (reference.step(input).won) break;
    if (!reference.state().won) throw Error("Route does not win.");
    data.ticksPerWin = reference.state().tick;
    frameId = requestAnimationFrame(frame);
  } catch (e) {
    finish(String(e));
  }
}
