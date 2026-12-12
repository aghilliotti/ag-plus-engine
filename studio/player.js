import { mount } from "./view.js";
import { clamp } from "./scene.js";
const scene = JSON.parse(document.getElementById("data").textContent);
const canvas = document.querySelector("canvas");
const view = mount(canvas);
const home = structuredClone(scene.camera);
window.onresize = view.resize;
let pointer = null;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointer = e;
};
canvas.onpointermove = (e) => {
  if (pointer?.pointerId !== e.pointerId) return;
  scene.camera.yaw -= (e.clientX - pointer.clientX) * 0.007;
  scene.camera.pitch = clamp(
    scene.camera.pitch + (e.clientY - pointer.clientY) * 0.006,
    -1.38,
    0.16,
  );
  pointer = e;
};
canvas.onlostpointercapture = () => (pointer = null);
canvas.onwheel = (e) =>
  (scene.camera.distance = clamp(
    scene.camera.distance * Math.exp(e.deltaY * 0.001),
    2,
    90,
  ));
canvas.ondblclick = () => (scene.camera = { ...home });
function frame(t) {
  view.draw(scene, t / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
