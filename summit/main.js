import { selectScreenTiles, VirtualSurface } from "../src/virtual.js";
import { createView } from "./render.js";
import { surface, river, side } from "./terrain.js";
const $ = (s) => document.getElementById(s),
  canvas = $("mountains"),
  test = location.hash === "#test";
let draw,
  stream,
  night = false,
  paused = false,
  dirty = true,
  elapsed = 0,
  prev = 0,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  targetZoom = 1,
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
      setTimeout(() => resolve(surface(tile)), 0),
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
    return surface(tile);
  } finally {
    workers.push(worker);
  }
}
function camera(time) {
  const f = (time * Math.PI) / 34;
  const z = -3420 + 1190 * (1 - Math.cos(f));
  return {
    eye: [
      river(z) * 0.78 + 78 * Math.sin(2 * f),
      140 + 295 * (1 - Math.cos(f)) + 0.04 * (z + 3420),
      z,
    ],
    yaw: yaw + 0.07 * Math.sin(f),
    pitch: pitch + 0.063 - 0.061 * (1 - Math.cos(f)),
    time,
    zoom,
    night: Number(night),
  };
}
function selection({ eye }) {
  const q = eye.map((x) => Math.round(x / 48) * 48),
    key = [...q, canvas.width, canvas.height].join(",");
  if (key === focus) return;
  focus = key;
  stream.update(
    selectScreenTiles({
      eye: [q[0], q[2] + 440],
      altitude: q[1] * 0.43,
      size: 8192,
      budget: 137,
      maxLevel: 8,
      height: canvas.height,
      fovY:
        2 *
        Math.atan(
          Math.max(0.45, (0.415 * canvas.height) / canvas.width) / zoom,
        ),
      pixels: 4.5,
    }),
  );
  dirty = true;
}
function paint(cam) {
  const tiles = stream.visible();
  if (!tiles.length) return;
  info = {
    ...stream.stats,
    ...draw.draw(tiles, cam, stream.texture),
    time: cam.time,
    pages: tiles.length,
    capacity,
    workers: threaded,
    level: Math.max(...tiles.map((t) => t.page.level)),
    textureBytes: stream.textureBytes,
    maxPixelError: Math.max(...tiles.map((t) => t.page.pixelError)),
    zoom,
    treeBytes: [...stream.cache.values()].reduce(
      (sum, b) => sum + b.mesh.treeBytes,
      0,
    ),
    bufferBytes: [...stream.cache.values()].reduce(
      (sum, b) => sum + b.mesh.bytes,
      0,
    ),
  };
  $("readout").textContent = [
    (info.textureBytes / 1048576).toFixed(2) +
      " MiB atlas · " +
      info.maxPixelError.toFixed(1) +
      " px",
    info.pages + " terrain tiles · LOD " + info.level,
    info.resident + " / " + capacity + " cached",
    info.triangles.toLocaleString() + " terrain triangles",
    info.trees.toLocaleString() + " conifers",
    info.loaded + " loaded · " + info.evicted + " evicted",
  ].join("\n");
  $("loading").hidden = true;
  dirty = false;
  return info;
}
function frame(ms) {
  const dt = prev ? Math.min(0.15, (ms - prev) / 1000) : 0;
  prev = ms;
  if (!paused && info && !seeking) elapsed += dt;
  if (!seeking) $("flight").value = elapsed % 68;
  if (zoom !== targetZoom) {
    zoom += (targetZoom - zoom) * (1 - Math.exp(-dt * 14));
    if (Math.abs(targetZoom - zoom) < 0.001) zoom = targetZoom;
    dirty = true;
  }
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
const pointers = new Map();
const distance = () => {
  const [a, b] = pointers.values();
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
};
function magnify(factor) {
  targetZoom = Math.min(2.4, Math.max(0.85, targetZoom * factor));
}
canvas.onwheel = (e) => {
  e.preventDefault();
  magnify(Math.exp(-0.0015 * e.deltaY * (e.deltaMode ? 16 : 1)));
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, e);
};
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
canvas.onpointermove = (e) => {
  const drag = pointers.get(e.pointerId);
  if (!drag) return;
  if (pointers.size === 2) {
    const before = distance();
    pointers.set(e.pointerId, e);
    if (before > 1) magnify(distance() / before);
    return;
  }
  pointers.set(e.pointerId, e);
  yaw = Math.max(
    -0.68,
    Math.min(0.68, yaw + ((drag.clientX - e.clientX) * 0.003) / zoom),
  );
  pitch = Math.max(
    -0.26,
    Math.min(0.32, pitch + ((e.clientY - drag.clientY) * 0.003) / zoom),
  );
  dirty = true;
};
let seeking = false;
$("flight").onpointerdown = (e) => {
  e.target.setPointerCapture(e.pointerId);
  seeking = true;
};
$("flight").onlostpointercapture = () => (seeking = false);
$("flight").oninput = (e) => {
  elapsed = Number(e.target.value);
  dirty = true;
};
$("night").onclick = () => {
  night = !night;
  dirty = true;
  $("night").setAttribute("aria-pressed", night);
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("home").onclick = () => {
  yaw = pitch = elapsed = 0;
  zoom = targetZoom = 1;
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
  stream = new VirtualSurface({
    gl: canvas.getContext("webgl2"),
    side,
    upload: draw.upload,
    capacity,
    concurrency: 3,
    load: async (page) => {
      const data = await build(page);
      dirty = true;
      return data;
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
