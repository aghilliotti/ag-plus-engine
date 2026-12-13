// All diagnostics are opt-in. A trace retains the most recent draws only.
export function summarize(frames, target = 60) {
  function distribution(field) {
    const sorted = frames
      .map((f) => f[field])
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    const n = sorted.length;
    if (!n) return null;
    const percentile = (p) => sorted[Math.ceil(p * n) - 1];
    return {
      samples: n,
      mean: sorted.reduce((a, b) => a + b, 0) / n,
      p50: percentile(0.5),
      p95: percentile(0.95),
      p99: percentile(0.99),
      max: sorted[n - 1],
    };
  }
  const interval = distribution("intervalMs");
  return {
    interval,
    submit: distribution("submitMs"),
    gpu: distribution("gpuMs"),
    fps: interval?.mean ? 1000 / interval.mean : null,
    overBudget: frames.filter((f) => f.intervalMs > 1000 / target).length,
    totalUploaded: frames.reduce((s, f) => s + f.uploadedBytes, 0),
  };
}

export function createTrace(capacity = 3600) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000)
    throw RangeError("Invalid capacity");
  const ring = new Array(capacity);
  let count = 0,
    previous;
  return {
    record(time, submitMs, stats, width, height) {
      const frame = {
        id: count,
        time,
        intervalMs: previous === undefined ? null : time - previous,
        submitMs,
        gpuMs: null,
        width,
        height,
        ...stats,
      };
      previous = time;
      ring[count++ % capacity] = frame;
      return frame;
    },
    read(limit = capacity) {
      const n = Math.min(limit, count, capacity);
      return Array.from(
        { length: n },
        (_, i) => ring[(count - n + i) % capacity],
      );
    },
    breakSequence() {
      previous = undefined;
    },
    reset() {
      count = 0;
      previous = undefined;
      ring.fill(undefined);
    },
    get count() {
      return count;
    },
  };
}

// Never wait for completion. Ignore unavailable samples and invalidate all
// outstanding queries if the driver clock has changed.
export function gpuTimer(gl) {
  const ext = gl?.getExtension("EXT_disjoint_timer_query_webgl2");
  if (!ext) return null;
  const pending = [];
  let open;
  function clear() {
    for (const { q } of pending) gl.deleteQuery(q);
    pending.length = 0;
  }
  return {
    clear,
    begin() {
      if (gl.isContextLost()) {
        pending.length = 0;
        return;
      }
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) clear();
      while (
        pending.length &&
        gl.getQueryParameter(pending[0].q, gl.QUERY_RESULT_AVAILABLE)
      ) {
        const { q, frame } = pending.shift();
        const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
        if (Number.isFinite(ns) && ns >= 0) frame.gpuMs = ns / 1e6;
        gl.deleteQuery(q);
      }
      if (
        pending.length >= 8 ||
        gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)
      )
        return;
      open = gl.createQuery();
      if (open) gl.beginQuery(ext.TIME_ELAPSED_EXT, open);
    },
    end(frame) {
      if (!open) return;
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      if (frame) pending.push({ q: open, frame });
      else gl.deleteQuery(open);
      open = null;
    },
  };
}

export function instrument(stage, canvas, backend = "webgl2", capacity) {
  const trace = createTrace(capacity);
  const pending = new Set();
  const timer = () =>
    backend === "webgl2" ? gpuTimer(canvas.getContext("webgl2")) : null;
  let gpu = timer(),
    disposed = false;
  const life = new AbortController();
  const on = (element, type, cb) =>
    element.addEventListener(type, cb, { signal: life.signal });
  on(document, "visibilitychange", () => trace.breakSequence());
  on(canvas, "webglcontextlost", () => {
    gpu = null;
    trace.breakSequence();
  });
  on(canvas, "webglcontextrestored", () => {
    gpu = timer();
    trace.breakSequence();
  });
  const wrapped = Object.create(stage);
  wrapped.draw = (...args) => {
    if (disposed) throw Error("Profiler disposed");
    if (document.hidden) return stage.draw(...args);
    const time = performance.now();
    gpu?.begin();
    const start = performance.now();
    let frame;
    try {
      const stats = stage.draw(...args);
      if (!stats.contextLost)
        frame = trace.record(
          time,
          performance.now() - start,
          stats,
          canvas.width,
          canvas.height,
        );
      if (frame && backend === "webgpu" && stats.gpuTime) {
        // Retain the frame object rather than a ring index. Late results
        // cannot overwrite a reused slot after reset or rollover.
        const query = stats.gpuTime.then(
          (ms) => {
            if (!disposed && Number.isFinite(ms) && ms > 0) frame.gpuMs = ms;
          },
          () => {},
        );
        pending.add(query);
        query.then(() => pending.delete(query));
      }
      return stats;
    } finally {
      gpu?.end(frame);
    }
  };
  wrapped.dispose = () => {
    if (disposed) return;
    disposed = true;
    life.abort();
    gpu?.clear();
    stage.dispose();
  };
  return {
    stage: wrapped,
    trace,
    // Optional drain after the last draw. Never block the rendering loop.
    async flush(timeout = 1000) {
      if (!pending.size) return;
      let alarm;
      try {
        await Promise.race([
          Promise.all(pending),
          new Promise((resolve) => {
            alarm = setTimeout(resolve, timeout);
          }),
        ]);
      } finally {
        clearTimeout(alarm);
      }
    },
    report(label, target = 60) {
      const frames = trace.read().map((frame) => ({ ...frame }));
      return {
        schema: "ag-velocity/1",
        label,
        backend,
        gpuSource: gpu
          ? "webgl2-time-elapsed"
          : backend === "webgpu" && stage.timestamps
            ? "webgpu-timestamp-query"
            : null,
        target,
        userAgent: navigator.userAgent,
        capturedAt: new Date().toISOString(),
        totalDraws: trace.count,
        summary: summarize(frames, target),
        frames,
      };
    },
  };
}

export function downloadTrace(report) {
  const link = document.createElement("a");
  link.download = "ag-velocity-" + Date.now() + ".json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(report)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function profileStage(stage, canvas, label, backend = "webgl2") {
  if (!new URLSearchParams(location.search).has("profile")) return stage;
  const profile = instrument(stage, canvas, backend);
  const host = document.createElement("aside");
  host.style.cssText =
    "position:fixed;bottom:12px;left:12px;z-index:2147483647";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML =
    "<style>section{background:#10191df2;color:#edfcfa;padding:10px 12px;border:1px solid #40595a;border-radius:10px;font:12px/1.6 monospace}button{background:#b4f7bc;color:#172b2c;border:none;padding:5px 9px;cursor:pointer;border-radius:5px}pre{margin:0 0 6px}</style><section><pre>Waiting for frames…</pre><button>Save trace</button> <button>Reset</button> <button>Close</button></section>";
  document.body.append(host);
  const ms = (x) => x?.p95.toFixed(1) ?? "—";
  const interval = setInterval(() => {
    const rows = profile.trace.read(180),
      f = rows.at(-1);
    if (!f) return;
    const s = summarize(rows);
    root.querySelector("pre").textContent = [
      label + "  " + backend + "  " + f.width + "×" + f.height,
      (s.fps?.toFixed(1) ?? "—") + " draws/s   p95 " + ms(s.interval) + " ms",
      "p95 submit " + ms(s.submit) + "   GPU " + ms(s.gpu) + " ms",
      f.instances + " instances   " + f.uploadedBytes + " B uploaded",
    ].join("\n");
  }, 500);
  const [save, reset, close] = root.querySelectorAll("button");
  save.onclick = () => downloadTrace(profile.report(label));
  reset.onclick = () => profile.trace.reset();
  const remove = () => {
    clearInterval(interval);
    host.remove();
  };
  close.onclick = () => {
    remove();
    profile.stage.draw = (...args) => stage.draw(...args);
  };
  const dispose = profile.stage.dispose;
  profile.stage.dispose = () => {
    remove();
    dispose();
  };
  return profile.stage;
}
