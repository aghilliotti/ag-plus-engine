// Standalone browser harness for the public SDK. All results stay local.
(() => {
  const $ = (id) => document.getElementById(id);
  const start = $("nativeStart"),
    save = $("nativeSave"),
    info = $("nativeInfo"),
    backend = $("nativeBackend");
  let cancel, url;
  const modes = [0, 100, 10000];
  const place = (i, t) => {
    const x = (i % 125) - 62,
      y = Math.floor(i / 125) - 39.5;
    const r = Math.sqrt((x + 12) ** 2 + (y - 4) ** 2);
    return [
      x * 0.11,
      y * 0.099,
      Math.sin(r * 0.28 - t) * 0.44 + Math.sin(x * 0.19 + y * 0.15 + t) * 0.19,
    ];
  };
  const quantile = (series, p) =>
    [...series].sort((a, b) => a - b)[Math.ceil(p * series.length) - 1];
  async function run() {
    if (cancel) {
      cancel("Stopped. Run again to start a fresh sample.");
      return;
    }
    if (document.hidden) {
      info.textContent = "Keep this page visible to measure frame intervals.";
      return;
    }
    if (url) URL.revokeObjectURL(url);
    url = null;
    save.hidden = true;
    save.removeAttribute("href");
    const webgpu = backend?.value === "webgpu";
    if (backend) backend.disabled = true;
    if ($("skinStart")) $("skinStart").disabled = true;
    // A canvas cannot switch context types between runs.
    const old = $("nativeView"),
      canvas = old.cloneNode(false);
    old.replaceWith(canvas);
    canvas.hidden = false;
    info.textContent = webgpu ? "Requesting WebGPU…" : "Preparing scene…";
    const rows = [];
    let stage,
      frame,
      dead = false;
    const hidden = () => {
      if (document.hidden)
        finish("Page hidden. Run again for an uninterrupted sample.");
    };
    const lost = () => finish("WebGL context lost. Run again after recovery.");
    function finish(message) {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", hidden);
      canvas.removeEventListener("webglcontextlost", lost);
      stage?.dispose();
      start.textContent = "Run native test";
      if (backend) backend.disabled = false;
      if ($("skinStart")) $("skinStart").disabled = false;
      cancel = null;
      info.textContent = message;
    }
    try {
      start.textContent = "Stop test";
      cancel = finish;
      document.addEventListener("visibilitychange", hidden);
      window.addEventListener("pagehide", hidden);
      const { Scene, boxGeometry, createStage } = AGPlus;
      const scene = new Scene(),
        mesh = boxGeometry(0.085, 0.079, 0.21),
        material = {
          color: [0.08, 0.68, 0.65],
          metallic: 0.45,
          roughness: 0.27,
        };
      try {
        const opts = { sun: [0.6, 0.3, 0.7], ambient: 0.4 };
        stage = webgpu
          ? await AGPlus.createGPUStage(canvas, opts)
          : createStage(canvas, opts);
        if (dead) return stage.dispose();
        if (webgpu)
          stage.whenLost.then(() =>
            finish("WebGPU device lost. Run again to reconnect."),
          );
      } catch (error) {
        if (webgpu) {
          if (dead) return;
          canvas.hidden = true;
          if ($("nativeCaption")) $("nativeCaption").textContent = "";
          return finish(
            "WebGPU unavailable. Select WebGL 2 to run the standard test.",
          );
        }
        if (error.message !== "Stage requires WebGL 2") throw error;
      }
      const cpuOnly = !stage;
      canvas.hidden = cpuOnly;
      if ($("nativeCaption"))
        $("nativeCaption").textContent = cpuOnly
          ? "WebGL 2 unavailable. Only scene updates are measured. This test excludes drawing, animation frame intervals and GPU work."
          : "The engine submits 120,000 triangles per frame. All boxes share geometry and material. Shadows are off.";
      const label = cpuOnly
        ? "CPU only · "
        : webgpu
          ? "WebGPU · "
          : "WebGL 2 · ";

      const write = [];
      for (let i = 0; i < 10000; i++) {
        const id = String(i);
        scene.add({ id, mesh, material, position: place(i, 0) });
        write.push(scene.bindTransform(id));
      }
      const camera = { eye: [0, -4, 8.3], target: [0, 0, 0] };
      let mode = 0,
        begin,
        prev,
        series = [],
        bytes = 0,
        firstDraw;
      const draw = async (stamp) => {
        try {
          if (dead) return;
          if (document.hidden) return hidden();
          if (begin == null) {
            begin = stamp;
            info.textContent =
              label +
              "Pass " +
              (mode + 1) +
              " of 3 · " +
              modes[mode].toLocaleString("en-US") +
              " moving objects";
          }
          const elapsed = stamp - begin;
          const startTime = performance.now();
          for (let i = 0; i < modes[mode]; i++) {
            const k = (i * 79) % 10000;
            write[k](place(k, elapsed * 0.0025));
          }
          if (cpuOnly) scene.update();
          const stats = stage?.draw(scene, camera);
          const updateMs = performance.now() - startTime;
          if (cpuOnly && scene.stats.renderable !== 10000)
            throw Error("Incorrect scene size");
          if (
            !cpuOnly &&
            (webgpu
              ? stats.instances !== 10000 || stats.batches !== 1
              : stats.contextLost ||
                stats.visible !== 10000 ||
                stats.drawCalls !== 1 ||
                stats.triangles !== 120000)
          )
            throw Error("Unexpected renderer counters, sample discarded.");
          firstDraw ??= stats;
          // Each interval ends with this callback, before its drawing work.
          if (prev !== undefined && prev - begin >= 1000) {
            series.push(cpuOnly ? updateMs : stamp - prev);
            if (!cpuOnly) bytes += stats.uploadedBytes;
          }
          prev = stamp;
          if (elapsed >= 4000 && series.length) {
            if (webgpu) {
              // Read back outside the timed pass. The next pass starts with fresh warmup.
              const survivors = await stage.visibleCount();
              if (dead) return;
              if (survivors !== 10000)
                throw Error("Unexpected culling, sample discarded.");
            }
            rows.push({
              moving: modes[mode],
              p50Ms: quantile(series, 0.5),
              p95Ms: quantile(series, 0.95),
              ...(cpuOnly
                ? { updateMs: series }
                : {
                    stallsOver50ms: series.filter((x) => x > 50).length,
                    meanUploadBytes: bytes / series.length,
                    intervalsMs: series,
                  }),
            });
            mode++;
            series = [];
            bytes = 0;
            begin = prev = undefined;
            if (mode === modes.length) {
              const report = {
                backend: cpuOnly ? "cpu" : webgpu ? "webgpu" : "webgl2",
                format: webgpu
                  ? "ag-native-webgpu-1"
                  : cpuOnly
                    ? "ag-native-cpu-1"
                    : "ag-native-device-1",
                startedUTC: startUTC,
                method: cpuOnly
                  ? "CPU time for motion generation, bound transform writes and Scene.update. No graphics context. 1 second warmup before sampling."
                  : "One shared box mesh, 10,000 world transforms, one material. 1 s warmup and at least 3 s of animation frame intervals per pass. Includes display scheduling. No GPU timer.",
                ...(cpuOnly
                  ? {}
                  : { width: canvas.width, height: canvas.height, firstDraw }),
                rows,
              };
              url = URL.createObjectURL(
                new Blob([JSON.stringify(report, null, 2)], {
                  type: "application/json",
                }),
              );
              save.href = url;
              save.hidden = false;
              finish(
                label +
                  "milliseconds" +
                  "\n" +
                  rows
                    .map(
                      (r) =>
                        r.moving.toLocaleString("en-US") +
                        " moving · " +
                        r.p50Ms.toFixed(1) +
                        " ms median · " +
                        r.p95Ms.toFixed(1) +
                        " ms p95",
                    )
                    .join("\n"),
              );
              return;
            }
          }
          frame = requestAnimationFrame(draw);
        } catch (e) {
          finish(e.message);
        }
      };
      const startUTC = new Date().toISOString();
      canvas.addEventListener("webglcontextlost", lost);
      frame = requestAnimationFrame(draw);
    } catch (e) {
      finish(e.message);
    }
  }
  start.addEventListener("click", run);
})();
