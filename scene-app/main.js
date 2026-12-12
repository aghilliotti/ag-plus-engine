import { createSceneApp } from "../src/scene-app.js";
import { moth } from "./moth.js";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  status = $("#info"),
  play = $("#play"),
  clips = $("#clips");
let model,
  rx = 0,
  ry = 0,
  drag = false,
  distance = 6,
  center,
  source,
  title;
try {
  const scene = createSceneApp(canvas, {
    background: [0, 0, 0, 0],
    onInput(e) {
      if (e.type === "pointerdown") {
        canvas.setPointerCapture(e.pointerId);
        drag = true;
      }
      if (e.type === "pointerup" || e.type === "pointercancel") drag = false;
      if (e.type === "pointermove" && drag) {
        rx -= e.movementX * 0.009;
        ry += e.movementY * 0.009;
      }
      if (e.type === "keydown") {
        rx += 0.13 * ((e.key === "ArrowRight") - (e.key === "ArrowLeft"));
        ry += 0.13 * ((e.key === "ArrowUp") - (e.key === "ArrowDown"));
      }
    },
    onUpdate(dt) {
      if (!model) return;
      ry = Math.max(-1.45, Math.min(1.45, ry));
      const d =
        distance *
        Math.max(0.88, canvas.clientHeight / canvas.clientWidth) *
        1.05;
      scene.camera.setPosition(
        center.x + d * Math.sin(rx) * Math.cos(ry),
        center.y + d * Math.sin(ry),
        center.z + d * Math.cos(rx) * Math.cos(ry),
      );
      scene.camera.lookAt(center);
    },
  });
  async function show(bytes, name) {
    $("#example").disabled = $("#open").disabled = true;
    status.textContent = "Importing…";
    let next;
    try {
      next = await scene.loadGLB(bytes);
      const meshes = next.root
        .findComponents("render")
        .flatMap((r) => r.meshInstances);
      if (!meshes.length) throw Error("No triangle meshes");
      const box = meshes[0].aabb.clone();
      meshes.slice(1).forEach((m) => box.add(m.aabb));
      distance = Math.max(
        0.01,
        Math.max(box.halfExtents.x, box.halfExtents.y, box.halfExtents.z) * 3.1,
      );
      center = box.center.clone();
      rx = ry = 0;
      scene.camera.camera.nearClip = distance * 0.001;
      scene.camera.camera.farClip = distance * 20;
      model?.dispose();
      model = next;
      source = bytes;
      title = name;
      $("#name").textContent = name.slice(0, 28);
      clips.replaceChildren(
        ...model.clips.map((clip, i) => new Option(clip, i)),
      );
      clips.hidden = model.clips.length < 2;
      play.hidden = !model.clips.length;
      play.textContent = "Pause";
      status.textContent = [
        meshes.length + (meshes.length === 1 ? " mesh" : " meshes"),
        model.textures + (model.textures === 1 ? " texture" : " textures"),
        meshes.filter((m) => m.skinInstance).length + " skinned",
        model.clips.length + (model.clips.length === 1 ? " clip" : " clips"),
      ].join("  ·  ");
    } catch (e) {
      if (next && model !== next) next.dispose();
      status.textContent = e.message;
    } finally {
      $("#example").disabled = $("#open").disabled = false;
    }
  }
  play.onclick = () => {
    const a = model.root.anim;
    a.speed = a.speed ? 0 : 1;
    play.textContent = a.speed ? "Pause" : "Resume";
  };
  clips.onchange = () => {
    model.play(+clips.value);
    play.textContent = "Pause";
  };
  $("#open").onclick = () => $("#file").click();
  $("#file").onchange = (e) => {
    const f = e.target.files[0];
    if (f) show(f, f.name.replace(/\.glb$/i, ""));
    e.target.value = "";
  };
  $("#example").onclick = () => show(moth(), "Luna");
  $("#save").onclick = () => {
    if (!source) return;
    const a = document.createElement("a");
    a.download = title + ".glb";
    a.href = URL.createObjectURL(
      new Blob([source], { type: "model/gltf-binary" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  if (location.hash === "#test")
    window.check = {
      scene,
      get model() {
        return model;
      },
    };
  $("#example").click();
} catch (e) {
  status.textContent = "WebGL 2 is required. " + e.message;
}
