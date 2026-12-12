import { selectTiles, TileStream } from "../src/streaming.js";
import { createView } from "./render.js";
import { terrain, river } from "./terrain.js";
const $ = (s) => document.getElementById(s),
  canvas = $("mountains"),
  test = location.hash === "#test";
let draw,
  stream,
  paused = false,
  dirty = true,
  elapsed = 0,
  prev = 0,
  yaw = 0,
  pitch = 0,
  drag,
  focus = "",
  info;
const capacity = 160;
let workers = [],
  url,
  threaded = true;
function fail(e) {
  $("error").textContent = e.message || String(e);
}
function createPool() {
  try {
    url = URL.createObjectURL(
      new Blob([SUMMIT_WORKER], { type: "text/javascript" }),
    );
    for (let i = 0; i < 3; i++) workers.push(new Worker(url));
  } catch {
    threaded = false;
  }
}
async function build(tile) {
  const worker = workers.pop();
  if (!threaded || !worker)
    return new Promise((resolve) =>
      setTimeout(() => resolve(terrain(tile)), 0),
    );
  try {
    const { left, top, span } = tile;
    return await new Promise((resolve, reject) => {
      worker.onmessage = (e) => resolve(e.data);
      worker.onerror = (e) => {
        e.preventDefault();
        reject(Error("Worker unavailable"));
      };
      worker.postMessage({ left, top, span });
    });
  } catch {
    threaded = false;
    return terrain(tile);
  } finally {
    workers.push(worker);
  }
}
function camera(time) {
  const f = (time * Math.PI) / 34;
  const z = -3420 + 1190 * (1 - Math.cos(f));
  return {
    eye: [
      river(z) * 0.41 + 78 * Math.sin(2 * f),
      314 + 189 * (1 - Math.cos(f)) + 0.04 * (z + 3420),
      z,
    ],
    yaw: yaw + 0.07 * Math.sin(f),
    pitch: pitch - 0.04 - 0.095 * (1 - Math.cos(f)),
    time,
  };
}
function selection({ eye }) {
  const q = eye.map((x) => Math.round(x / 48) * 48),
    key = q.join(",");
  if (key === focus) return;
  focus = key;
  stream.update(
    selectTiles({
      eye: [q[0], q[2] + 440],
      altitude: q[1] * 0.43,
      size: 8192,
      budget: 137,
      maxLevel: 8,
      detail: 2.3,
    }),
  );
  dirty = true;
}
function paint(cam) {
  const tiles = stream.visible();
  if (!tiles.length) return;
  info = {
    ...stream.stats,
    ...draw.draw(tiles, cam),
    time: cam.time,
    pages: tiles.length,
    capacity,
    workers: threaded,
    level: Math.max(...tiles.map((t) => t.page.level)),
    bufferBytes: [...stream.cache.values()].reduce(
      (sum, b) => sum + b.bytes,
      0,
    ),
  };
  $("readout").textContent = [
    info.pages + " terrain tiles · LOD " + info.level,
    info.resident + " / " + capacity + " cached",
    info.triangles.toLocaleString() + " triangles",
    info.loaded + " loaded · " + info.evicted + " evicted",
  ].join("\n");
  $("loading").hidden = true;
  dirty = false;
  return info;
}
function frame(ms) {
  const dt = prev ? Math.min(0.15, (ms - prev) / 1000) : 0;
  prev = ms;
  if (!paused && info) elapsed += dt;
  const cam = camera(elapsed);
  selection(cam);
  if (!paused || dirty) paint(cam);
  requestAnimationFrame(frame);
}
function resize() {
  const scale = Math.min(
    devicePixelRatio,
    1.5,
    Math.sqrt(1800000 / (innerWidth * innerHeight)),
  );
  canvas.width = Math.max(2, Math.round(canvas.clientWidth * scale));
  canvas.height = Math.max(2, Math.round(canvas.clientHeight * scale));
  dirty = true;
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = e;
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onpointermove = (e) => {
  if (!drag) return;
  yaw = Math.max(
    -0.68,
    Math.min(0.68, yaw + (drag.clientX - e.clientX) * 0.003),
  );
  pitch = Math.max(
    -0.26,
    Math.min(0.32, pitch + (e.clientY - drag.clientY) * 0.003),
  );
  dirty = true;
  drag = e;
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("home").onclick = () => {
  yaw = pitch = elapsed = 0;
  dirty = true;
};
$("stats").onclick = () => {
  $("readout").hidden = !$("readout").hidden;
  $("stats").setAttribute("aria-pressed", !$("readout").hidden);
};
function hide() {
  $("hud").hidden = !$("hud").hidden;
  $("show").hidden = !$("hud").hidden;
}
$("hide").onclick = $("show").onclick = hide;
window.onresize = resize;
document.onvisibilitychange = () => (prev = 0);
canvas.onwebglcontextlost = (e) => {
  e.preventDefault();
  fail(Error("Graphics interrupted. Restoring…"));
};
canvas.onwebglcontextrestored = () => location.reload();
try {
  resize();
  draw = createView(canvas);
  createPool();
  stream = new TileStream({
    capacity,
    concurrency: 3,
    load: async (page) => {
      const data = await build(page);
      dirty = true;
      return draw.upload(page, data);
    },
    release: draw.release,
    onError: fail,
  });
  window.summit = { inspect: () => info };
  if (test) {
    hide();
    $("show").hidden = true;
    window.summit.sample = async (time, angle = 0) => {
      yaw = angle;
      const cam = camera(time);
      selection(cam);
      while (stream.stats.loading || stream.stats.queued)
        await new Promise((r) => setTimeout(r, 10));
      if (stream.stats.failed) throw Error("Failed tile upload");
      return paint(cam);
    };
  } else requestAnimationFrame(frame);
} catch (e) {
  fail(e);
  throw e;
}
