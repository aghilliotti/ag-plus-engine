import { starter, object, shapes, limit, clamp, validate } from "./scene.js";
import { mount } from "./view.js";
import { basis } from "../src/index.js";
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
let scene = starter(),
  selected = 0,
  view,
  dirty = true,
  preview = false,
  moving = false,
  initialCamera,
  notice;
const past = [],
  future = [];
const current = () => scene.objects[selected];
const copy = structuredClone.bind(window);
const fmt = (n) => Number(n.toFixed(3));
const key = "agplus.studio.1";
function toast(message) {
  $("notice").textContent = message;
  $("notice").hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => ($("notice").hidden = true), 3200);
}
try {
  view = mount(canvas);
} catch (e) {
  $("notice").textContent =
    "WebGL 2 is required. Enable hardware acceleration and reload.";
  $("notice").hidden = false;
  throw e;
}
function snap() {
  return { scene: copy(scene), selected };
}
function remember(before) {
  if (JSON.stringify(before.scene) === JSON.stringify(scene)) return;
  past.push(before);
  if (past.length > 75) past.shift();
  future.length = 0;
  dirty = true;
}
function modify(fn) {
  const before = snap();
  fn();
  remember(before);
  refresh();
}
function history(src, dest) {
  if (!src.length) return;
  dest.push(snap());
  ({ scene, selected } = src.pop());
  refresh();
}
$("undo").onclick = () => history(past, future);
$("redo").onclick = () => history(future, past);
function panel(value) {
  $("workspace").classList.toggle("inspect", value);
  $("showScene").classList.toggle("active", !value);
  $("showInspector").classList.toggle("active", value);
}
$("showScene").onclick = () => panel(false);
$("showInspector").onclick = () => panel(true);
panel(false);
const eye = (hidden) =>
  '<svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>' +
  (hidden ? '<path d="M2 2L22 22"/>' : "") +
  "</svg>";
function select(index) {
  selected = index;
  if (index >= 0) {
    panel(true);
    $("inspector").scrollTop = 0;
  }
  refresh();
}
function tree() {
  const list = $("list"),
    y = list.scrollTop;
  list.replaceChildren();
  scene.objects.forEach((o, i) => {
    const row = document.createElement("div");
    row.className =
      "item" + (selected === i ? " chosen" : "") + (o.hidden ? " dim" : "");
    const label = document.createElement("button");
    const chip = document.createElement("span");
    chip.className =
      "swatch " +
      (["Ball", "Ring", "Disc", "Light"].includes(o.shape)
        ? "round"
        : o.shape === "Diamond"
          ? "diamond"
          : "");
    chip.style.background = o.color;
    label.append(chip, o.name);
    label.title = o.name;
    label.onclick = () => select(i);
    const visible = document.createElement("button");
    visible.innerHTML = eye(o.hidden);
    visible.setAttribute("aria-label", (o.hidden ? "Show " : "Hide ") + o.name);
    visible.onclick = () => modify(() => (o.hidden = !o.hidden));
    row.append(label, visible);
    list.append(row);
  });
  list.scrollTop = y;
  $("count").textContent = scene.objects.length;
}
function fields() {
  const o = current();
  $("kind").textContent = o?.shape || "";
  $("empty").hidden = !!o;
  $("properties").hidden = !o;
  $("move").disabled = $("focus").disabled = !o || o.hidden;
  $("night").value = scene.night;
  $("sky").value = Math.round(scene.night * 100) + "%";
  if (!o) return;
  for (const prop of ["position", "rotation"])
    o[prop].forEach((n, i) => ($(prop + i).value = fmt(n)));
  for (const prop of ["name", "scale", "color", "strength"])
    $(prop).value = o[prop];
  $("power").value = fmt(o.strength);
  $("glow").checked = o.glow;
  $("glowLabel").hidden = o.shape === "Light";
  $("scaleLabel").textContent = o.shape === "Light" ? "Light radius" : "Scale";
}
function refresh() {
  dirty = true;
  tree();
  fields();
  if (!current() || current().hidden) setMode(false);
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
}
for (const prop of ["position", "rotation"]) {
  for (let j = 0; j < 3; j++) {
    const axis = "XYZ"[j];
    const label = document.createElement("label");
    label.textContent = axis;
    const input = document.createElement("input");
    input.id = prop + j;
    input.type = "number";
    input.step = prop === "position" ? 0.1 : 5;
    input.setAttribute("aria-label", prop + " " + axis);
    const max = prop === "position" ? 100 : 360;
    input.min = -max;
    input.max = max;
    input.onchange = () =>
      modify(() => (current()[prop][j] = clamp(+input.value, -max, max)));
    label.append(input);
    $(prop).append(label);
  }
}
$("name").onchange = () =>
  modify(() => (current().name = $("name").value.trim() || current().shape));
$("scale").onchange = () =>
  modify(() => (current().scale = clamp(+$("scale").value, 0.05, 40)));
$("glow").onchange = () => modify(() => (current().glow = $("glow").checked));
for (const prop of ["color", "strength", "night"]) {
  const input = $(prop);
  let before;
  input.oninput = () => {
    before ??= snap();
    const obj = prop === "night" ? scene : current();
    obj[prop] = prop === "color" ? input.value : +input.value;
    if (prop === "strength") $("power").value = obj.strength;
    if (prop === "night") $("sky").value = Math.round(obj.night * 100) + "%";
    dirty = true;
  };
  input.onchange = () => {
    if (before) {
      remember(before);
      before = null;
      refresh();
    }
  };
}
for (const s of shapes) $("shape").add(new Option(s, s));
function insert(o) {
  if (scene.objects.length >= limit) return toast("128 object limit");
  if (
    o.shape === "Light" &&
    scene.objects.filter((x) => x.shape === "Light").length >= 4
  )
    return toast("Four light limit");
  modify(() => {
    selected = scene.objects.push(o) - 1;
  });
  panel(true);
  $("inspector").scrollTop = 0;
  $("list").scrollTop = $("list").scrollHeight;
}
$("add").onclick = () => {
  const type = $("shape").value;
  insert(
    object(
      type,
      type + " " + (scene.objects.length + 1),
      scene.camera.target.map((v, i) => clamp(v + [1, 0, -1][i], -100, 100)),
      type === "Light" ? 6 : 1,
    ),
  );
};
$("duplicate").onclick = () => {
  if (!current()) return;
  const o = copy(current());
  o.name = o.name.slice(0, 41) + " copy";
  o.position[0] = clamp(o.position[0] + 1, -100, 100);
  o.hidden = false;
  insert(o);
};
$("remove").onclick = () => {
  if (!current()) return;
  modify(() => {
    scene.objects.splice(selected, 1);
    selected = Math.min(selected, scene.objects.length - 1);
  });
};
function fileMenu(open) {
  $("menu").hidden = !open;
  $("file").setAttribute("aria-expanded", open);
}
$("file").onclick = () => fileMenu($("menu").hidden);
document.addEventListener("click", (e) => {
  if (e.target !== $("file")) fileMenu(false);
});
$("save").onclick = $("local").onclick = () => {
  try {
    localStorage.setItem(key, JSON.stringify(scene));
    toast("Scene saved in this browser");
  } catch {
    toast("Storage unavailable. Export JSON to save.");
  }
};
function replace(next) {
  modify(() => {
    scene = next;
    selected = scene.objects.length ? 0 : -1;
  });
  panel(false);
}
$("restore").onclick = () => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return toast("No browser save yet");
    replace(validate(JSON.parse(raw)));
    toast("Browser save loaded");
  } catch {
    toast("Cannot load browser save");
  }
};
$("reset").onclick = () => replace(starter());
$("blank").onclick = () => replace({ ...starter(), objects: [] });
$("open").onclick = () => $("upload").click();
$("upload").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    if (f.size > 512000) throw Error();
    const next = validate(JSON.parse(await f.text()));
    replace(next);
    toast("Scene imported");
  } catch {
    toast("Invalid scene. Choose an AG+ Studio JSON file.");
  }
};
function download(name, data, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("json").onclick = () =>
  download("AG-Scene.json", JSON.stringify(scene, null, 2), "application/json");
$("html").onclick = () => {
  const payload = JSON.stringify(scene).replaceAll("<", "\\u003c");
  const source = PLAYER_HTML.replace("SCENEDATA", () => payload);
  download("AG-Scene.html", source, "text/html");
};
function setMode(move) {
  moving = move;
  $("orbit").setAttribute("aria-pressed", !move);
  $("move").setAttribute("aria-pressed", move);
  $("guide").textContent = move
    ? "Drag to move selection · Use inspector for depth"
    : "Drag to orbit · Pinch or scroll to zoom · Tap to select";
}
$("move").onclick = () => setMode(true);
$("orbit").onclick = () => setMode(false);
$("focus").onclick = () => {
  const o = current();
  if (!o) return;
  scene.camera.target = o.position.slice();
  scene.camera.distance = clamp(o.scale * 4, 3, 70);
  dirty = true;
};
$("home").onclick = () => {
  scene.camera = starter().camera;
  dirty = true;
};
function zoom(factor) {
  scene.camera.distance = clamp(scene.camera.distance * factor, 2, 90);
  dirty = true;
}
$("minus").onclick = () => zoom(1.18);
$("plus").onclick = () => zoom(1 / 1.18);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(clamp(e.deltaY, -260, 260) * 0.0015));
};
const pointers = new Map();
let gesture;
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, e);
  if (pointers.size > 1) {
    if (gesture?.before) remember(gesture.before);
    gesture = null;
    return;
  }
  gesture = {
    x: e.clientX,
    y: e.clientY,
    moved: false,
    before: moving && !preview ? snap() : null,
  };
};
canvas.onpointermove = (e) => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX - prev.clientX,
    dy = e.clientY - prev.clientY;
  if (pointers.size > 1) {
    const other = [...pointers.values()].find(
      (q) => q.pointerId !== e.pointerId,
    );
    const dist = (t) =>
      Math.hypot(t.clientX - other.clientX, t.clientY - other.clientY);
    zoom(Math.max(1, dist(prev)) / Math.max(1, dist(e)));
  } else if (gesture) {
    if (
      !gesture.moved &&
      Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < 4
    )
      return;
    gesture.moved = true;
    const o = current();
    if (gesture.before && o) {
      const p = view.pose(scene);
      const depth = view.project(scene, o.position)[2];
      const step =
        (2 * Math.tan(p.fov * 0.5) * Math.max(1, depth)) / canvas.clientHeight;
      const m = basis(p.yaw, p.pitch);
      o.position = o.position.map((v, i) =>
        clamp(v + step * (dx * m[i] - dy * m[3 + i]), -100, 100),
      );
      fields();
    } else {
      scene.camera.yaw = clamp(scene.camera.yaw - dx * 0.007, -1e5, 1e5);
      scene.camera.pitch = clamp(scene.camera.pitch + dy * 0.006, -1.38, 0.16);
    }
    dirty = true;
  }
  pointers.set(e.pointerId, e);
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      if (!pointers.delete(e.pointerId)) return;
      if (gesture?.before) {
        remember(gesture.before);
        refresh();
      }
      if (gesture && !gesture.moved && e.type === "pointerup" && !preview) {
        const box = canvas.getBoundingClientRect();
        select(
          view.pick(
            scene,
            (e.clientX - box.left) / box.width,
            (e.clientY - box.top) / box.height,
          ),
        );
      }
      gesture = null;
    };
function togglePreview() {
  if (preview) scene.camera = initialCamera;
  else initialCamera = copy(scene.camera);
  preview = !preview;
  document.body.classList.toggle("preview", preview);
  dirty = true;
}
$("preview").onclick = $("back").onclick = togglePreview;
window.onkeydown = (e) => {
  if (e.key === "Escape") {
    fileMenu(false);
    if (preview) togglePreview();
    else setMode(false);
    return;
  }
  if (preview || /INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key === "Delete") $("remove").click();
  if (e.key === "f") $("focus").click();
  if (e.ctrlKey || e.metaKey) {
    const a = {
      z: e.shiftKey ? "redo" : "undo",
      s: "save",
      y: "redo",
      d: "duplicate",
    }[e.key.toLowerCase()];
    if (a) {
      e.preventDefault();
      $(a).click();
    }
  }
};
new ResizeObserver(() => {
  view.resize();
  dirty = true;
}).observe(canvas);
function loop(ms) {
  if (dirty || preview) {
    const info = view.draw(scene, preview ? ms / 1000 : 0);
    const o = current();
    $("pin").hidden = true;
    if (o && !o.hidden && !preview) {
      const [x, y, depth] = view.project(scene, o.position);
      if (
        depth > 0.08 &&
        x > 0 &&
        x < canvas.clientWidth &&
        y > 0 &&
        y < canvas.clientHeight
      ) {
        $("pin").hidden = false;
        $("pin").style.left = x + "px";
        $("pin").style.top = y + "px";
        $("pin").dataset.name = o.name;
      }
    }
    $("summary").textContent =
      scene.objects.filter((o) => !o.hidden).length +
      " visible objects · " +
      info.dynamicTriangles.toLocaleString() +
      " triangles across both passes";
    $("status").textContent =
      canvas.width + " × " + canvas.height + "   /   WebGL 2";
    dirty = false;
  }
  requestAnimationFrame(loop);
}
canvas.onwebglcontextlost = (e) => {
  e.preventDefault();
  $("notice").hidden = false;
  $("notice").textContent = "Graphics interrupted. Export JSON and reload.";
};
setMode(false);
refresh();
requestAnimationFrame(loop);
