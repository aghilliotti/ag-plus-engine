import { spriteBatch } from "../src/sprites.js";
import { stats } from "../src/timing.js";
export function mosaic(canvas, onStats) {
  const $ = (id) => document.getElementById(id);
  let scale = 1,
    time = 0,
    paused = false,
    pan = 0,
    vertical = 0,
    tile,
    cull = true,
    previous = 0,
    samples = [],
    elapsed = 0,
    recording = null;
  const rects = [];
  for (let x = -150; x < 150; x++)
    for (let y = -90; y < 90; y++) {
      const f =
        Math.sin(
          Math.hypot(x, y) * 0.16 +
            Math.sin(Math.atan2(y, x) * 5) * 1.9 +
            0.04 * x,
        ) +
        0.65 * Math.sin(0.11 * x + 0.08 * y);
      const t = Math.min(1, Math.max(0, (f + 0.6) * 0.46));
      const color =
        t > 0.7
          ? [1, 0.37 + t * 0.28, 0.17, 1]
          : [0.08 + 0.05 * t, 0.2 + t, 0.32 + 0.62 * t, 1];
      const size = 0.31 + 0.55 * t;
      rects.push({ x, y, w: size, h: size, color });
    }
  tile = spriteBatch(canvas, rects);
  $("category").textContent = "03 / WEBGL2";
  $("backend").textContent = "● WEBGL2";
  $("settings").hidden = true;
  $("wire").textContent = "Cull";
  $("wire").setAttribute("aria-pressed", "true");
  $("wire").onclick = () => {
    $("wire").setAttribute("aria-pressed", (cull = !cull));
  };
  $("pause").onclick = () => {
    $("pause").textContent = (paused = !paused) ? "Play" : "Pause";
  };
  $("in").onclick = () => (scale = Math.max(0.25, scale * 0.8));
  $("out").onclick = () => (scale = Math.min(2, scale * 1.25));
  $("reset").onclick = () => {
    pan = vertical = time = 0;
    scale = 1;
  };
  const zoom = (e) => {
    scale = Math.max(0.25, Math.min(2, scale * Math.exp(0.001 * e.deltaY)));
  };
  canvas.onwheel = (e) => {
    if (!recording) zoom(e);
  };
  let drag;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (drag && !recording) {
      pan -= ((e.clientX - drag.clientX) * scale * 94) / canvas.clientHeight;
      vertical +=
        ((e.clientY - drag.clientY) * scale * 94) / canvas.clientHeight;
      drag = e;
    }
  };
  function finish(result) {
    recording = null;
    document
      .querySelectorAll("nav button,#scene,#run")
      .forEach((el) => (el.disabled = false));
    $("msg").hidden = true;
    if (!result) return;
    $("title").textContent = "Mosaic · 54,000 quads";
    $("report").innerText =
      result.fps.toFixed(1) +
      " FPS average\n" +
      result.p95Ms.toFixed(2) +
      " ms p95 · " +
      result.width +
      " × " +
      result.height +
      "\nCulling " +
      (cull ? "on" : "off");
    URL.revokeObjectURL($("save").href);
    $("save").href = URL.createObjectURL(
      new Blob([JSON.stringify(result)], { type: "application/json" }),
    );
    $("result").showModal();
  }
  $("run").onclick = () => {
    $("reset").click();
    if (paused) $("pause").click();
    document
      .querySelectorAll("nav button,#scene,#run")
      .forEach((el) => (el.disabled = true));
    recording = { start: performance.now() + 1500, values: [] };
    $("msg").hidden = false;
  };
  document.onvisibilitychange = () => {
    if (recording) finish(null);
    previous = 0;
  };
  function frame(now) {
    const width = Math.round(
        canvas.clientWidth * Math.min(devicePixelRatio, 2),
      ),
      height = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2));
    if (canvas.width !== width || canvas.height !== height) {
      if (recording) finish(null);
      canvas.width = width;
      canvas.height = height;
    }
    const dt = previous ? now - previous : 0;
    if (!paused) time += dt / 1000;
    const count = tile.draw(
      pan + 24 * Math.sin(time * 0.35),
      vertical + 8 * Math.cos(time * 0.6),
      (47 * scale * width) / height,
      47 * scale,
      cull,
    );
    if (dt > 0) {
      samples.push(dt);
      elapsed += dt;
    }
    if (elapsed > 650) {
      $("count").textContent = count.toLocaleString() + " DRAWN";
      onStats({ ...stats(samples), width, height, drawCalls: count ? 1 : 0 });
      samples = [];
      elapsed = 0;
    }
    if (recording) {
      const t = now - recording.start;
      $("msg").textContent =
        t < 0
          ? "Warming up…"
          : "Measuring · " + Math.max(0, 6 - t / 1000).toFixed(1) + " s";
      if (previous >= recording.start) recording.values.push(dt);
      if (t >= 6000 && recording.values.length)
        finish({
          ...stats(recording.values),
          samples: recording.values,
          width,
          height,
          cull,
          scene: "Mosaic",
        });
    }
    previous = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
