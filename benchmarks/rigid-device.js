// Load the same classic script in a dedicated worker to keep Stop responsive.
// No network writes, GPU work or display scheduling inside the measurement.
(() => {
  if (typeof document === "undefined") {
    importScripts("ag-native.js");
    self.onmessage = ({ data: n }) => {
      if (n !== 100 && n !== 1000)
        throw RangeError("Expected 100 or 1000 boxes");
      const world = new AGPlus.RigidWorld({ sleep: true });
      const width = Math.ceil(Math.sqrt(n / 5));
      world.add({
        id: "floor",
        mass: 0,
        shape: "box",
        halfExtents: [2 * width, 0.5, 2 * width],
        position: [0, -0.5, 0],
      });
      for (let i = 0; i < n; i++) {
        const column = Math.floor(i / 5);
        world.add({
          id: String(i),
          shape: "box",
          halfExtents: [0.5, 0.5, 0.5],
          position: [
            (column % width) * 1.05,
            0.5 + (i % 5),
            Math.floor(column / width) * 1.05,
          ],
        });
      }
      const step = () => {
        const start = performance.now();
        const result = world.step(1 / 120);
        const elapsed = performance.now() - start;
        if (result.steps !== 1 || result.limited) throw Error("Limited step");
        return elapsed;
      };
      function measure(phase) {
        const ticks = [];
        for (let i = 0; i < 40; i++) {
          ticks.push(step());
          if (i % 10 === 9)
            self.postMessage({ status: phase + " · " + (i + 1) + " / 40" });
        }
        const sorted = ticks.slice().sort((a, b) => a - b);
        return {
          phase,
          median: sorted[19],
          p95: sorted[37],
          overBudget: ticks.filter((x) => x > 1000 / 120).length,
          ticks,
        };
      }
      for (let i = 0; i < 12; i++) step();
      const active = measure("Settling");
      if (world.sleepingCount) throw Error("Early sleep");
      for (let i = 52; i < 120; i++) step();
      if (world.sleepingCount !== n) throw Error("Some stacks stayed awake");
      const idle = measure("At rest");
      const before = world.get("4").position[1];
      world.applyImpulse("4", [0, 2, 0]);
      const woken = n - world.sleepingCount;
      if (woken !== 5) throw Error("Unexpected wake count");
      const impact = measure("After impact");
      if (
        !(world.get("4").position[1] > before) ||
        world.sleepingCount !== n - 5
      )
        throw Error("Impact verification failed");
      self.postMessage({
        report: {
          sdk: "10.5.0",
          boxes: n,
          tickHz: 120,
          woken,
          rows: [active, idle, impact],
          method:
            "CPU worker, sleep on, 12 warmups. Steps 13–52, 121–160 and 161–200. Upward impulse before step 161. Nearest-rank milliseconds. No rendering.",
        },
      });
    };
    return;
  }
  const script = document.currentScript.src;
  const get = (id) => document.getElementById(id);
  const start = get("rigidStart"),
    size = get("rigidCount"),
    save = get("rigidSave"),
    message = get("rigidInfo"),
    table = get("rigidResult");
  let worker,
    url,
    peers = [];
  const stop = (text) => {
    worker?.terminate();
    worker = null;
    start.textContent = "Run physics";
    size.disabled = false;
    for (const peer of peers) peer.disabled = false;
    peers = [];
    message.textContent = text;
  };
  const ms = (x) =>
    x === 0
      ? "0 ms*"
      : x < 0.01
        ? "<0.01 ms"
        : x.toFixed(2) + " ms";
  start.onclick = () => {
    if (worker) return stop("Stopped. No sample saved.");
    const tests = [
      ...document.querySelectorAll(
        "#labStart,#nativeStart,#skinStart,#deviceStart",
      ),
    ];
    if (tests.some((b) => b.disabled)) {
      message.textContent =
        "Finish the other benchmark before starting this one.";
      return;
    }
    peers = tests;
    for (const peer of peers) peer.disabled = true;
    size.disabled = true;
    start.textContent = "Stop";
    message.textContent = "Warming up the solver…";
    if (url) URL.revokeObjectURL(url);
    table.hidden = save.hidden = true;
    save.removeAttribute("href");
    const fail = () =>
      stop("Physics test unavailable or verification failed. No result saved.");
    try {
      const current = (worker = new Worker(script));
      current.onerror = (e) => {
        if (current === worker) fail();
      };
      current.onmessage = ({ data }) => {
        if (current !== worker) return;
        if (data.status) {
          message.textContent = data.status;
          return;
        }
        const r = data.report;
        const body = table.tBodies[0];
        body.replaceChildren();
        for (const { phase, median, p95, overBudget } of r.rows) {
          const tr = body.insertRow();
          for (const label of [
            phase,
            ms(median),
            ms(p95),
            overBudget + " / 40",
          ])
            tr.insertCell().textContent = label;
        }
        url = URL.createObjectURL(
          new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }),
        );
        save.href = url;
        save.hidden = table.hidden = false;
        stop(
          r.boxes.toLocaleString("en-US") +
            " boxes tested. The impact woke " +
            r.woken +
            " boxes. Zero means below the browser clock resolution.",
        );
      };
      current.postMessage(Number(size.value));
    } catch {
      fail();
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (worker && document.hidden)
      stop("The tab was hidden. Run again to measure foreground work.");
  });
  addEventListener("pagehide", () => {
    if (worker) stop("Interrupted. No sample saved.");
  });
})();
