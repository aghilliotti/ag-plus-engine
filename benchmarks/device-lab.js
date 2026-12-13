// Loaded beside the public AGPlus script on the benchmarks page.
const count = 10000;
const warmup = 2000;
const loop = 20000;
const standard = { sun: [0.7, 0.6, -0.35], ambient: 0.25, shadows: false };

function summary(intervals, uploads) {
  const sorted = intervals.slice().sort((a, b) => a - b);
  const frames = sorted.length;
  const sum = (array) => array.reduce((a, b) => a + b, 0);
  const elapsedMs = sum(intervals);
  const uploadedBytes = sum(uploads);
  return {
    frames,
    elapsedMs,
    fps: (frames * 1000) / elapsedMs,
    p50Ms: sorted[Math.ceil(frames * 0.5) - 1],
    p95Ms: sorted[Math.ceil(frames * 0.95) - 1],
    over50Ms: intervals.filter((dt) => dt > 50).length,
    uploadedBytes,
    meanUploadBytes: uploadedBytes / frames,
  };
}

// Keep each complete interval with the draw that started it, even across a boundary.
export function summarize(intervalsMs, uploads, windowMs) {
  const windows = [];
  let elapsed = 0,
    first = 0,
    bucket = 0;
  for (let i = 0; i < intervalsMs.length; i++) {
    elapsed += intervalsMs[i];
    const next = Math.floor(elapsed / windowMs);
    if (next !== bucket || i === intervalsMs.length - 1) {
      windows.push({
        startMs: bucket * windowMs,
        firstFrame: first,
        ...summary(
          intervalsMs.slice(first, i + 1),
          uploads.slice(first, i + 1),
        ),
      });
      bucket = next;
      first = i + 1;
    }
  }
  return { ...summary(intervalsMs, uploads), windows };
}

function field(sdk) {
  const scene = new sdk.Scene();
  const mesh = sdk.boxGeometry(0.85, 8, 0.85);
  const material = {
    color: [0.055, 0.63, 0.58],
    metallic: 0.25,
    roughness: 0.32,
  };
  const columns = Array.from({ length: count }, (_, i) => {
    const x = (i % 100) - 49.5,
      z = Math.floor(i / 100) - 49.5;
    const id = String(i);
    const position = [x, 0, z];
    scene.add({ id, mesh, material, position });
    return {
      write: scene.bindTransform(id),
      position,
      phase: Math.hypot(x + 12, z - 5) * 0.29,
    };
  });
  return (stage, ms) => {
    const angle = (ms / loop) * 2 * Math.PI;
    for (const { position, write, phase } of columns) {
      position[1] =
        2.6 * Math.cos(phase - 4 * angle) +
        1.3 * Math.sin(position[0] * 0.18 + position[2] * 0.14 + 3 * angle);
      write(position);
    }
    return stage.draw(scene, {
      eye: [
        61 * Math.sin(angle),
        37 + 12 * Math.cos(angle * 2),
        61 * Math.cos(angle),
      ],
      target: [0, 0, 0],
      near: 1,
      far: 180,
      fov: Math.PI / 3,
    });
  };
}

function mount(root) {
  root.classList.add("wide");
  root.innerHTML = `
<style>
#device-lab {scroll-margin-top:5rem}
#device-lab [hidden] {display:none}
#device-lab .split > div {min-width:0}
#device-lab .buttons {flex-wrap:wrap; margin:1rem 0}
#device-lab :disabled {opacity:.55;cursor:default}
#device-lab label {display:grid;gap:.45rem;color:var(--muted);font-size:1rem;flex:1;min-width:min(100%,11rem)}
#device-lab select {width:100%;min-width:0}
#device-lab canvas {display:block;width:100%;height:auto;border-radius:10px;background:#0b0a0f}
#device-lab progress {width:100%;height:.55rem;accent-color:var(--accent)}
#device-lab dl {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin:1.25rem 0}
#device-lab dt {border-top:1px solid var(--line);padding-top:1rem;color:var(--muted)}
#device-lab dd {font-size:clamp(1.35rem,2.4vw,2rem);font-variant-numeric:tabular-nums;margin:.3rem 0}
</style>
<div class="wrap split">
 <div>
  <div class="eyebrow">Device lab / Frame pacing</div>
  <h2>Orbit 10,000 boxes.</h2>
  <p>Move every box as the camera circles the field. Run one orbit or compare 20 minutes of motion, minute by minute. Keep the tab visible and the screen awake.</p>
  <div class="buttons">
   <label>Renderer<select id="labBackend"><option value="webgl2">WebGL 2</option><option value="webgpu">WebGPU</option></select></label>
   <label>Effects<select id="labEffects"><option value="standard">Basic</option><option value="quality">Shadows + HDR + TAA</option></select></label>
   <label>Sample duration<select id="labDuration"><option value="20">20 seconds</option><option value="1200">20 minutes</option></select></label>
  </div>
  <div class="buttons"><button type="button" class="button hot" id="labStart">Run orbit</button>
  <a id="labSave" class="button glass" hidden download>Save JSON</a></div>
  <p class="probe-caption">960 × 540 pixels · 2 seconds of warmup. The download includes frame intervals, uploads, browser family and pixel ratio. Results stay on this device.</p>
 </div>
 <div>
  <canvas id="labView" width="960" height="540" aria-label="Camera orbit over animated columns" hidden></canvas>
  <p id="labInfo" class="probe-caption" role="status">Ready to measure time between animation frames.</p>
  <progress value="0" max="1" aria-label="Measured duration"></progress>
  <dl>
   <div><dt>Median</dt><dd id="labMedian">—</dd></div>
   <div><dt>95th percentile</dt><dd id="labTail">—</dd></div>
   <div><dt>Over 50 ms</dt><dd id="labLong">—</dd></div>
   <div><dt>Upload per frame</dt><dd id="labBytes">—</dd></div>
  </dl>
  <p class="probe-caption" id="labNote">Intervals include display scheduling. The 95th percentile shows how long all but the slowest 5% of frames took.</p>
 </div>
</div>`;
  const $ = (id) => root.querySelector("#lab" + id);
  const button = $("Start"),
    backend = $("Backend"),
    effects = $("Effects"),
    duration = $("Duration");
  const save = $("Save"),
    info = $("Info"),
    note = $("Note");
  const progress = root.querySelector("progress");
  const ready = note.textContent;
  const peers = Array.from(
    document.querySelectorAll("#nativeStart,#skinStart,#deviceStart"),
  );
  let cancel;
  function display(stats) {
    $("Median").textContent = stats ? stats.p50Ms.toFixed(1) + " ms" : "—";
    $("Tail").textContent = stats ? stats.p95Ms.toFixed(1) + " ms" : "—";
    $("Long").textContent = stats ? stats.over50Ms.toLocaleString() : "—";
    $("Bytes").textContent = stats
      ? Math.round(stats.meanUploadBytes / 1024) + " KiB"
      : "—";
  }

  button.onclick = async () => {
    if (cancel) return cancel("Stopped. No sample saved.");
    if (peers.some((peer) => peer.disabled)) {
      info.textContent = "Finish the other benchmark first.";
      return;
    }
    if (document.hidden) return;
    const gpu = backend.value === "webgpu";
    const quality = effects.value === "quality";
    const graphics = quality
      ? {
          ...standard,
          shadows: true,
          hdr: { taa: true, bloom: 0.12, levels: 4 },
        }
      : standard;
    const targetMs = Number(duration.value) * 1000;
    const windowMs = targetMs === loop ? 5000 : 60000;
    const canvas = $("View").cloneNode(false);
    $("View").replaceWith(canvas);
    const intervalsMs = [],
      uploads = [];
    let stage,
      request,
      closed = false;
    const hidden = () => {
      if (document.hidden) interrupted();
    };
    const interrupted = () =>
      end("Page hidden. Start again for an uninterrupted sample.");
    const lost = () =>
      end("Graphics connection lost. Start again to reconnect.");
    function end(message, complete = false) {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(request);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", interrupted);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.hidden = true;
      cancel = null;
      button.textContent = "Run orbit";
      for (const control of [duration, backend, effects, ...peers])
        control.disabled = false;
      if (!complete) {
        progress.value = 0;
        display();
        note.textContent = ready;
      }
      info.textContent = message;
      stage?.dispose();
    }
    function fail(error) {
      end(
        stage
          ? "Run discarded. " + error.message
          : quality
            ? "These effects could not start on this device. Try the Basic setting."
            : gpu
              ? "WebGPU unavailable. Try WebGL 2."
              : "WebGL 2 unavailable. Check graphics support and retry.",
      );
    }
    cancel = end;
    if (save.hasAttribute("href")) URL.revokeObjectURL(save.href);
    save.removeAttribute("href");
    save.hidden = true;
    progress.value = 0;
    display();
    note.textContent = ready;
    for (const control of [duration, backend, effects, ...peers])
      control.disabled = true;
    button.textContent = "Stop orbit";
    info.textContent = "Preparing scene…";
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", interrupted);
    canvas.addEventListener("webglcontextlost", lost);
    try {
      const sdk = globalThis.AGPlus;
      if (!sdk)
        return end("Native SDK unavailable. Reload the page and retry.");
      stage = gpu
        ? await sdk.createGPUStage(canvas, graphics)
        : sdk.createStage(canvas, graphics);
      if (closed) return stage.dispose();
      if (gpu) stage.whenLost.then(lost);
      const draw = field(sdk);
      const label =
        backend.selectedOptions[0].textContent +
        " · " +
        effects.selectedOptions[0].textContent;
      const settings = {
        backend: backend.value,
        effects: effects.value,
        width: canvas.width,
        height: canvas.height,
        antialias:
          !gpu && canvas.getContext("webgl2").getContextAttributes().antialias,
        ...graphics,
        instances: count,
        moving: count,
        orbitMs: loop,
        warmupMs: warmup,
        targetMs,
        windowMs,
      };
      const device = {
        browser: /Edg\//.test(navigator.userAgent)
          ? "Edge"
          : (navigator.userAgent.match(
              /Firefox|FxiOS|CriOS|Chrome|Safari/,
            )?.[0] ?? "Other"),
        pixelRatio: window.devicePixelRatio,
      };
      canvas.hidden = false;
      info.textContent = label + " · warming up…";
      let first,
        start,
        previous,
        lastUpdate = -1000,
        liveStart = 0,
        stats;
      async function tick(now) {
        if (closed) return;
        if (document.hidden) return interrupted();
        try {
          first ??= now;
          if (now - first >= warmup) start ??= now;
          const elapsed = now - (start ?? first + warmup);
          if (previous !== undefined) {
            if (now === previous) {
              request = requestAnimationFrame(tick);
              return;
            }
            if (now < previous) throw Error("Animation clock moved backwards.");
            intervalsMs.push(now - previous);
            uploads.push(stats.uploadedBytes);
          }
          if (elapsed >= targetMs) {
            const visible = gpu ? await stage.visibleCount() : stats.visible;
            if (closed) return;
            if (document.hidden) return interrupted();
            if (!visible || visible > count)
              throw Error("Invalid visible count.");
            const result = summarize(intervalsMs, uploads, windowMs);
            const report = {
              format: "ag-orbit-1",
              sdk: "10.9.0-alpha.6",
              ...(navigator.webdriver && { source: "synthetic" }),
              settings,
              device,
              finalVisible: visible,
              finalPasses: {
                shadowDrawCalls: stats.shadowDrawCalls,
                postDrawCalls: stats.postDrawCalls,
                temporalSamples: stats.temporalSamples,
                hdrBytes: stats.hdrBytes,
              },
              result,
              intervalsMs,
              uploads,
            };
            save.href = URL.createObjectURL(
              new Blob([JSON.stringify(report)], { type: "application/json" }),
            );
            save.download =
              "AG-orbit-" +
              settings.backend +
              "-" +
              settings.effects +
              "-" +
              duration.value +
              "s.json";
            save.hidden = false;
            progress.value = 1;
            display(result);

            note.textContent =
              windowMs === 5000
                ? "The download groups frames into 5-second windows. Each covers a different part of the orbit."
                : "95th percentile · first minute " +
                  result.windows[0].p95Ms.toFixed(1) +
                  " ms · last minute " +
                  result.windows.at(-1).p95Ms.toFixed(1) +
                  " ms";
            return end(
              label +
                " · " +
                result.frames.toLocaleString() +
                " frames in " +
                (result.elapsedMs / 1000).toFixed(1) +
                " s · " +
                result.fps.toFixed(1) +
                " fps",
              true,
            );
          }
          stats = draw(stage, elapsed);
          if (
            stats.contextLost ||
            stats.instances !== count ||
            stats.batches !== 1 ||
            (!gpu &&
              (stats.drawCalls - stats.shadowDrawCalls - stats.postDrawCalls !==
                1 ||
                !stats.visible)) ||
            (quality &&
              !(
                stats.hdrBytes > 0 &&
                stats.temporalSamples >= 1 &&
                stats.postDrawCalls > 1 &&
                stats.shadowDrawCalls === 1
              )) ||
            !Number.isSafeInteger(stats.uploadedBytes) ||
            stats.uploadedBytes < 0
          )
            throw Error("Unexpected draw counters.");
          if (start !== undefined) {
            previous = now;
            if (elapsed - lastUpdate >= 1000) {
              lastUpdate = elapsed;
              progress.value = elapsed / targetMs;
              if (intervalsMs.length > liveStart) {
                display(
                  summary(
                    intervalsMs.slice(liveStart),
                    uploads.slice(liveStart),
                  ),
                );
                liveStart = intervalsMs.length;
                note.textContent =
                  "Live readings cover the latest second. Final readings cover the full run.";
              }
              info.textContent =
                label +
                " · " +
                Math.ceil((targetMs - elapsed) / 1000) +
                " s remaining";
            }
          }
          request = requestAnimationFrame(tick);
        } catch (error) {
          fail(error);
        }
      }
      request = requestAnimationFrame(tick);
    } catch (error) {
      fail(error);
    }
  };
}

if (typeof document !== "undefined") {
  const root = document.getElementById("device-lab");
  if (root) mount(root);
}
