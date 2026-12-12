import { createPathTracer } from "../src/pathtrace.js";
import { gallery } from "./gallery.js";
const $ = (id) => document.getElementById(id),
  canvas = $("view");
const manual = location.hash === "#test";
let draw;
try {
  draw = createPathTracer(canvas, gallery);
} catch (error) {
  $("info").textContent = error.message;
  throw error;
}
let angle = -0.135,
  height = 1.63,
  distance = 7.3,
  depth = 5,
  drag = null,
  queued = false,
  light = 0;
function size() {
  const ratio = manual
    ? 1
    : Math.min(
        devicePixelRatio,
        1.5,
        Math.sqrt((drag ? 64000 : 730000) / (innerWidth * innerHeight)),
      );
  canvas.width = Math.max(2, Math.round(innerWidth * ratio));
  canvas.height = Math.max(2, Math.round(innerHeight * ratio));
}
function camera() {
  return {
    eye: [0.2 + Math.sin(angle) * distance, height, Math.cos(angle) * distance],
    target: [0.2, 1.59, 0],
    sun: [
      [-0.67, 0.54, -1],
      [-0.36, 0.29, -1],
      [0.44, 0.49, -1],
    ][light],
    sunColor: [
      [3.6, 2.9, 2.15],
      [4.5, 2.09, 0.84],
      [2.84, 2.95, 3.13],
    ][light],
    radius: 0.035,
    depth,
    fov: 2 * Math.atan(Math.max(0.33, (0.324 * canvas.height) / canvas.width)),
    exposure: 0.93,
  };
}
function request() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const info = draw(camera());
    $("info").textContent =
      info.samples +
      " spp · " +
      (depth === 1 ? "Direct" : depth - 1 + " bounces") +
      " · " +
      info.format;
    if (!drag && info.samples < 192 && !document.hidden) request();
  });
}
size();
if (manual) {
  $("hud").hidden = true;
  window.solstice = {
    sample: (n = 1, opt = {}) => draw({ ...camera(), ...opt }, n),
    camera,
    dispose: draw.dispose,
  };
} else {
  request();
  window.onresize = () => {
    size();
    request();
  };
  document.onvisibilitychange = () => {
    if (!document.hidden) request();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e;
    size();
    request();
  };
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    angle = Math.max(
      -0.53,
      Math.min(0.53, angle - (e.clientX - drag.clientX) * 0.004),
    );
    height = Math.max(
      0.55,
      Math.min(4.65, height + (e.clientY - drag.clientY) * 0.011),
    );
    drag = e;
    request();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    size();
    request();
  };
  canvas.onwheel = (e) => {
    distance = Math.max(5, Math.min(9, distance + e.deltaY * 0.005));
    request();
  };
  $("light").onclick = () => {
    light = (light + 1) % 3;
    $("light").textContent = ["Noon", "Sunset", "Dawn"][light];
    request();
  };
  $("gi").onclick = () => {
    depth = depth === 1 ? 5 : 1;
    $("gi").textContent = depth === 1 ? "GI off" : "GI on";
    request();
  };
  $("home").onclick = () => {
    angle = -0.135;
    height = 1.63;
    distance = 7.3;
    request();
  };
  $("hide").onclick = $("show").onclick = () => {
    $("hud").hidden = !$("hud").hidden;
    $("show").hidden = !$("hud").hidden;
  };
}
