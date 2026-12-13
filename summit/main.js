import { selectScreenTiles, VirtualSurface } from "../src/virtual.js";
import { createView } from "./render.js";
import { surface, river, side } from "./terrain.js";
import { basis } from "../src/landscape.js";
import { createWeatherCycle } from "../src/weather-cycle.js";
import { createFrameGovernor } from "../src/frame-governor.js";
import { alpineRun } from "./route.js";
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
const run = alpineRun();
const sky = createWeatherCycle({ period: 68, phase: 0.09 });
const modes = ["cycle", "clear", "clouds", "rain"];
const names = ["Live sky", "Clear", "Clouds", "Rain"];
const pacing = createFrameGovernor({ maxPixels: 1800000, maxDPR: 1.5, minScale: 0.55 });
const keys = new Set();
const still = matchMedia("(prefers-reduced-motion:reduce)");
let free = false, skyIndex = 0;
function controls() {
  const key = (...codes) => codes.some(code => keys.has(code)) ? 1 : 0;
  return {
    turn: key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
    climb: key("KeyW", "ArrowUp") - key("KeyS", "ArrowDown"),
    throttle: key("ShiftLeft", "ShiftRight", "boost") - key("Space", "brake"),
  };
}
function clearControls() {
  keys.clear();
  for (const id of ["brake", "boost"]) $(id).setAttribute("aria-pressed", "false");
}
function toggleMode() {
  free = !free;
  $("mode").setAttribute("aria-pressed", String(free));
  $("mode").textContent = free ? "Tour" : "Fly";
  $("mission").hidden = $("pilot").hidden = $("missionText").hidden = !free;
  $("title").hidden = $("flight").hidden = free;
  $("guide").textContent = free
    ? "Steer through six markers · Drag or use arrows"
    : "Drag to look · Scroll or pinch to zoom";
  $("label").textContent = free ? "ALPINE RUN" : "STREAMED TERRAIN";
  $("home").click();
  if (paused) $("pause").click();
  if (free) canvas.focus({preventScroll:true});
}
$("mode").onclick = toggleMode;
$("weather").onclick = () => {
  skyIndex = (skyIndex + 1) % modes.length;
  $("weather").textContent = names[skyIndex];
  $("weather").setAttribute("aria-label", "Change weather, " + names[skyIndex]);
  dirty = true;
};
for (const id of ["brake", "boost"]) {
  $(id).onpointerdown = e => {
    e.currentTarget.setPointerCapture(e.pointerId);
    keys.add(id);
    $(id).setAttribute("aria-pressed", "true");
  };
  $(id).onlostpointercapture = () => {
    keys.delete(id);
    $(id).setAttribute("aria-pressed", "false");
  };
}
window.addEventListener("keydown", e => {
  if (!free || e.altKey || e.ctrlKey || e.metaKey) return;
  if (["KeyW","KeyA","KeyS","KeyD","ArrowLeft","ArrowRight","ArrowUp","ArrowDown",
       "ShiftLeft","ShiftRight","Space"].includes(e.code)) {
    if (e.code === "Space" && e.target.tagName === "BUTTON") return;
    e.preventDefault();
    keys.add(e.code);
  }
});
window.addEventListener("keyup", e => keys.delete(e.code));
window.addEventListener("blur", clearControls);
function marker(cam) {
  const { count, total, point, time } = run.target();
  const mark = $("marker");
  mark.hidden = !point;
  if (!point) {
    $("missionText").textContent = "Route complete · " + time.toFixed(1) + " s";
    $("guide").textContent = "Keep exploring or reset for another run";
    return;
  }
  const m = basis(cam.yaw, cam.pitch);
  const x = point[0] - cam.eye[0], y = point[1] - cam.eye[1], z = point[2] - cam.eye[2];
  const dot = k => x * m[k] + y * m[k+1] + z * m[k+2];
  const depth = dot(6), w = innerWidth, h = innerHeight;
  const focal = h * zoom / (2 * Math.max(0.45, 0.415 * h / w));
  const u = dot(0) * focal / Math.max(depth, 1);
  const v = -dot(3) * focal / Math.max(depth, 1);
  const limitX = Math.max(20, w/2 - 52), limitY = Math.max(20, h/2 - 112);
  const factor = Math.max(1, Math.abs(u)/limitX, Math.abs(v)/limitY);
  const outside = depth <= 0 || factor > 1;
  const sign = u < 0 ? -1 : 1;
  const cx = w/2 + (depth <= 0 ? sign * limitX : u/factor);
  const cy = h/2 + (depth <= 0 ? 0 : v/factor);
  const size = outside ? 56 : Math.min(0.32*h, Math.max(56, focal*100/depth));
  mark.style.width = mark.style.height = size + "px";
  mark.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
  mark.classList.toggle("turn", outside);
  const distance = Math.round(Math.hypot(x,y,z));
  mark.firstElementChild.textContent = (outside ? (depth <= 0 ? (sign > 0 ? "Right" : "Left") :
    Math.abs(v) > Math.abs(u) ? (v > 0 ? "Down" : "Up") : (sign > 0 ? "Right" : "Left")) + " · " : "") + distance + " m";
  $("missionText").textContent = count + " / " + total + " · " + cam.time.toFixed(1) + " s";
}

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
  const weather = sky(still.matches ? 0 : time, modes[skyIndex]);
  if (free) return { ...run.state(), zoom, weather, night: Number(night) };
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
    weather,
    night: Number(night),
  };
}
function selection({ eye, yaw: direction }) {
  const q = eye.map((x) => Math.round(x / 48) * 48),
    fx = free ? Math.round(Math.sin(direction)*6)*32 : 0,
    fz = free ? Math.round(Math.cos(direction)*6)*32 : 440,
    key = [...q, fx, fz, Math.round(zoom*8), canvas.width, canvas.height].join(",");
  if (key === focus) return;
  focus = key;
  stream.update(
    selectScreenTiles({
      eye: [q[0] + fx, q[2] + fz],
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
  if (free && !$("hud").hidden) marker(cam);
  $("loading").hidden = true;
  dirty = false;
  return info;
}
function frame(ms) {
  const dt = prev ? Math.min(0.15, (ms - prev) / 1000) : 0;
  prev = ms;
  if (!paused && info && !seeking) {
    elapsed += dt;
    if (free) run.advance(dt, controls());
    if (pacing.sample(dt * 1000)) resize();
  }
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
  const size = pacing.size(Math.max(2,canvas.clientWidth), Math.max(2,canvas.clientHeight), devicePixelRatio || 1);
  canvas.width = Math.max(2, size.width);
  canvas.height = Math.max(2, size.height);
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
  if (free) {
    run.look((drag.clientX - e.clientX) * 0.004 / zoom,
      (e.clientY - drag.clientY) * 0.004 / zoom);
    pointers.set(e.pointerId, e);
    dirty = true;
    return;
  }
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
  pacing.reset(pacing.scale);
  clearControls();
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("home").onclick = () => {
  run.reset();
  clearControls();
  if (free) $("guide").textContent = "Steer through six markers · Drag or use arrows";
  seeking = false;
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
document.onvisibilitychange = () => {
  prev = 0;
  pacing.reset(pacing.scale);
  clearControls();
};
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
  window.summit = { inspect: () => info && ({ ...info,
    mode: free ? "flight" : "tour", sky: modes[skyIndex], scale: pacing.scale,
    run: free ? { ...run.target(), ...run.state() } : null,
  }) };
  if (!test && location.hash === "#fly") toggleMode();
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
  $("loading").hidden = $("hud").hidden = true;
  if (e.name !== "NotSupportedError") {
    fail(e);
    throw e;
  }
  canvas.hidden = true;
  $("unsupported").hidden = false;
  if (window.frameElement?.hasAttribute("data-arcade")) {
    $("cpu").onclick = (event) => {
      event.preventDefault();
      parent.postMessage("play-lux", "*");
    };
  } else if (location.protocol === "file:") {
    $("cpu").textContent = "Play LUX online";
  } else {
    $("cpu").href = "Lux.html?renderer=cpu";
  }
  $("cpu").focus();
}
