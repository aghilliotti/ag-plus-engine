// Local, opt-in comparison. Each trial starts with an empty reflection target.
(() => {
  const get = (name) => document.getElementById("mirror" + name);
  const start = get("Start"),
    backend = get("Backend"),
    info = get("Info"),
    save = get("Save"),
    results = get("Results");
  const camera = { eye: [0, 2.2, 7], target: [0, 0.38, 0], fov: 0.74 };
  const warmup = 8,
    samples = 60;
  const cases = [
    { moving: false, cache: false },
    { moving: false, cache: true },
    { moving: true, cache: false },
    { moving: true, cache: true },
  ];
  const order = [...cases, ...cases.slice().reverse()];
  const label = ({ moving, cache }) =>
    (moving ? "Moving" : "Still") + (cache ? " · on" : " · off");
  let stop;

  function buildScene() {
    const { Scene, sphereGeometry, boxGeometry } = AGPlus;
    const scene = new Scene();
    scene.add({
      id: "floor",
      mesh: boxGeometry(24, 0.1, 24),
      position: [0, -0.05, 0],
      material: { color: [0.018, 0.032, 0.055], roughness: 0.04 },
    });
    const mesh = boxGeometry(0.26, 1, 0.26);
    const material = {
      color: [0.04, 0.42, 0.65],
      metallic: 0.38,
      roughness: 0.23,
    };
    for (let i = 0; i < 96; i++) {
      const x = (i % 24) - 11.5,
        z = Math.floor(i / 24);
      const h = 0.35 + 1.4 * (1 - Math.cos(x * 0.36)) + z * 0.28;
      scene.add({
        id: String(i),
        mesh,
        material,
        scale: [1, h, 1],
        position: [x * 0.38, h / 2, -1 - z * 0.58],
      });
    }
    scene.add({
      id: "orb",
      mesh: sphereGeometry(0.78, 64),
      position: [0, 1.04, 0.45],
      material: {
        color: [1, 0.45, 0.04],
        emissive: [0.36, 0.08, 0],
        roughness: 0.2,
      },
    });
    return { scene, move: scene.bindTransform("orb") };
  }

  function summarize(trials) {
    get("Rows").replaceChildren();
    return cases.map((mode) => {
      const pair = trials.filter(
        (t) => t.cache === mode.cache && t.moving === mode.moving,
      );
      const times = pair.flatMap((t) => t.intervalsMs).sort((a, b) => a - b);
      const firstMs = pair.map((t) => t.first.intervalMs);
      const p50Ms = (times[times.length / 2 - 1] + times[times.length / 2]) / 2;
      const p95Ms = times[Math.ceil(times.length * 0.95) - 1];
      const reflectionTriangles = pair.reduce(
        (n, t) => n + t.reflectionTriangles,
        0,
      );
      const row = get("Rows").insertRow();
      const title = document.createElement("th");
      title.scope = "row";
      title.textContent = label(mode);
      row.append(title);
      for (const value of [
        firstMs.map((v) => v.toFixed(1)).join(" / "),
        p50Ms.toFixed(1),
        p95Ms.toFixed(1),
        reflectionTriangles.toLocaleString("en-US"),
      ])
        row.insertCell().textContent = value;
      return { ...mode, firstMs, p50Ms, p95Ms, reflectionTriangles };
    });
  }

  start.onclick = async () => {
    if (stop) return stop("Stopped. No sample saved.");
    const peers = [
      ...document.querySelectorAll(
        "#labStart,#nativeStart,#skinStart,#deviceStart,#rigidStart",
      ),
    ];
    if (peers.some((button) => button.disabled)) {
      info.textContent = "Finish the other benchmark first.";
      return;
    }
    if (document.hidden) return;
    const gpu = backend.value === "webgpu";
    const name = gpu ? "WebGPU" : "WebGL 2";
    const startedUTC = new Date().toISOString();
    const trials = [];
    let canvas,
      stage,
      frame,
      dead = false;
    function release() {
      canvas?.removeEventListener("webglcontextlost", lost);
      stage?.dispose();
      // Each pass owns its canvas. Retire the context before opening another.
      if (stage && !gpu)
        canvas
          .getContext("webgl2")
          ?.getExtension("WEBGL_lose_context")
          ?.loseContext();
      stage = null;
    }
    function finish(message) {
      if (dead) return;
      dead = true;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", interrupted);
      release();
      for (const control of [backend, ...peers]) control.disabled = false;
      start.textContent = "Compare mirrors";
      stop = null;
      info.textContent = message;
      if (canvas) canvas.hidden = results.hidden;
    }
    const lost = () => finish(name + " connection lost. Retry after recovery.");
    const interrupted = () =>
      finish("Page hidden. Run again for an uninterrupted sample.");
    const hidden = () => {
      if (document.hidden) interrupted();
    };
    const timeout = setTimeout(
      () => finish("Test timed out after two minutes. No sample saved."),
      120000,
    );
    const nextFrame = () =>
      new Promise((resolve) => {
        frame = requestAnimationFrame(resolve);
      });
    stop = finish;
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", interrupted);
    for (const control of [backend, ...peers]) control.disabled = true;
    start.textContent = "Stop comparison";
    if (save.hasAttribute("href")) URL.revokeObjectURL(save.href);
    save.removeAttribute("href");
    results.hidden = save.hidden = true;
    try {
      for (const mode of order) {
        info.textContent =
          name + " · Pass " + (trials.length + 1) + " of 8 · " + label(mode);
        const old = get("View");
        canvas = old.cloneNode(false);
        old.replaceWith(canvas);
        canvas.hidden = false;
        canvas.addEventListener("webglcontextlost", lost);
        const { scene, move } = buildScene();
        const options = {
          hdr: true,
          reflection: { height: 0, scale: 0.5, cache: mode.cache },
        };
        try {
          stage = gpu
            ? await AGPlus.createGPUStage(canvas, options)
            : AGPlus.createStage(canvas, options);
        } catch {
          return finish(
            gpu
              ? "WebGPU unavailable. Try WebGL 2."
              : "WebGL 2 with HDR unavailable. Check graphics support or try WebGPU.",
          );
        }
        if (dead) return release();
        const active = stage;
        if (gpu)
          active.whenLost.then(() => {
            if (stage === active) lost();
          });
        const trial = {
          ...mode,
          intervalsMs: [],
          reflectionTriangles: 0,
          reusedFrames: 0,
        };
        let stamp = await nextFrame();
        // Pair each submission with the interval ending at the NEXT callback.
        for (let i = 0; i < warmup + samples; i++) {
          if (dead) return;
          if (document.hidden) return interrupted();
          if (mode.moving && i) move([1.9 * Math.sin(i * 0.09), 1.04, 0.45]);
          const { reflectionTriangles, reflectionReused, contextLost } =
            stage.draw(scene, camera);
          if (contextLost) return lost();
          const hit = mode.cache && !mode.moving && i > 0;
          if (
            reflectionReused !== hit ||
            !Number.isSafeInteger(reflectionTriangles) ||
            (hit ? reflectionTriangles !== 0 : reflectionTriangles <= 0)
          )
            throw Error("Unexpected mirror counters. Sample discarded.");
          const end = await nextFrame();
          if (dead) return;
          const intervalMs = end - stamp;
          stamp = end;
          if (i === 0)
            trial.first = { intervalMs, reflectionTriangles, reflectionReused };
          if (i >= warmup) {
            trial.intervalsMs.push(intervalMs);
            trial.reflectionTriangles += reflectionTriangles;
            if (reflectionReused) trial.reusedFrames++;
          }
        }
        trials.push(trial);
        // Disposal can blank the drawing buffer. Preserve a still outside timing.
        if (trials.length === order.length) {
          const poster = canvas.cloneNode(false);
          const copy = poster.getContext("2d");
          if (copy) {
            stage.draw(scene, camera);
            copy.drawImage(canvas, 0, 0);
            canvas.replaceWith(poster);
          }
        }
        release();
      }
      const report = {
        format: "ag-mirror-device-1",
        backend: backend.value,
        startedUTC,
        width: canvas.width,
        height: canvas.height,
        reflectionScale: 0.5,
        method:
          "Each fresh stage draws one first frame, seven more warmup frames and 60 measured frames. Animation frame intervals include display scheduling, not GPU timings. Steady totals exclude warmup. Median and nearest-rank p95 pool both passes.",
        trials,
        summary: summarize(trials),
      };
      save.href = URL.createObjectURL(
        new Blob([JSON.stringify(report, null, 2)], {
          type: "application/json",
        }),
      );
      results.hidden = save.hidden = false;
      finish(
        name +
          " · The cache reused all 120 still frames and refreshed all 120 moving frames after warmup.",
      );
    } catch (error) {
      finish(error.message);
    }
  };
})();
