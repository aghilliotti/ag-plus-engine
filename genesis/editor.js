import { single, archive, gameAssets, openGame, editLevels } from "./levels.js";
import { setupPreview } from "./preview.js";
import { levelMenu } from "./level-menu.js";
import { editLogic } from "./logic.js";
import { tideLock, copyDoors } from "./doors.js";
import { refineScene } from "../creation/refine.js";
import {
  compileGenesis,
  linkCopies,
  decodeAssets,
  encodeAsset,
  placeModel,
} from "./assets.js";
import {
  beacon,
  terrain,
  groundTile,
  sculpt,
  loadProject,
  unique,
  privateMaterial,
  branch,
} from "./project.js";
import { runGame, stageFor, standalone, pose } from "./player.js";
import { profileStage } from "../velocity/profiler.js";
import { generateScene, aiAvailability } from "../creation/generate.js";

const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const cache = new Map();
let importing = false;
const storage = "ag-genesis-1",
  undo = [],
  redo = [];
let campaign,
  project,
  world,
  stage,
  selected,
  view,
  stop,
  drag,
  moving = false,
  sculpting = false,
  revision = 0;
const clone = structuredClone;
function status(message = "") {
  $("status").textContent = message;
}
function el(parent, type, text = "") {
  const node = document.createElement(type);
  node.textContent = text;
  parent.append(node);
  return node;
}
function button(parent, text, fn) {
  const b = el(parent, "button", text);
  b.onclick = fn;
  return b;
}

function snapshot() {
  return { campaign, selected, view: clone(view) };
}
function install(data, id, customView, replacement) {
  const loaded = loadProject(data, AGPlus, cache);
  const game =
    replacement ??
    (campaign
      ? editLevels(campaign, "replace", campaign.active, loaded.project)
      : single(loaded.project));
  if (
    !stage ||
    JSON.stringify(loaded.compiled.lights) !== JSON.stringify(world.lights) ||
    ["Horizon moon", "Horizon sunset"].some(
      (id) => loaded.compiled.scene.has(id) !== world.scene.has(id),
    )
  ) {
    const next = profileStage(
      stageFor(canvas, loaded.compiled),
      canvas,
      "Genesis",
      "webgl2",
    );
    stage?.dispose();
    stage = next;
  }
  campaign = game;
  project = loaded.project;
  world = loaded.compiled;
  selected = id && world.scene.has(id) ? id : project.scene.nodes[0]?.id;
  view = customView ?? clone(world.camera);
  revision++;
  drag = null;
  clearTime();
}
function render(save = true) {
  $("title").value = project.title;
  $("level-select").replaceChildren(
    ...campaign.levels.map(
      (l, i) => new Option(i + 1 + " · " + l.title, String(i)),
    ),
  );
  $("level-select").value = String(campaign.active);
  $("level-select").disabled = campaign.levels.length < 2;
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
  $("count").textContent = world.scene.size;
  $("logic").textContent = project.doors?.length
    ? "Logic · " + project.doors.length
    : "Logic";
  if (save) {
    try {
      localStorage.setItem(storage, JSON.stringify(archive(campaign)));
      $("saved").textContent = "Saved locally";
    } catch {
      $("saved").textContent = "Unsaved · Save JSON";
    }
  }
  hierarchy();
  inspector();
  draw();
  library();
}
function library() {
  $("library").hidden = !project.assets?.length;
  $("models").replaceChildren();
  for (const [index, asset] of (project.assets ?? []).entries()) {
    const node = project.scene.nodes.find((n) =>
      asset.parts.some((m) => m.mesh === n.mesh),
    );
    if (!node) continue;
    const b = button($("models"), asset.name, () => {
      $("filter").value = "";
      select(node.id);
      $("focus").click();
    });
    b.title =
      asset.parts.length +
      " primitives · " +
      Math.ceil((asset.data.length * 0.75) / 1024) +
      " KiB · Locate in scene";
    const clips = cache.get(asset.data).animations;
    if (!clips.length || !asset.links) continue;
    const choice = el($("models"), "select");
    choice.setAttribute("aria-label", "Clip for " + asset.name);
    choice.add(new Option("Rest pose", ""));
    clips.forEach((clip, i) =>
      choice.add(
        new Option(
          (clip.name || "Clip " + (i + 1)) +
            " · " +
            clip.duration.toFixed(2) +
            "s",
          String(i),
        ),
      ),
    );
    choice.value = asset.clip == null ? "" : String(asset.clip);
    choice.onchange = () =>
      change((p) => {
        p.assets[index].clip =
          choice.value === "" ? null : Number(choice.value);
      });
    if (asset.clip == null) continue;
    const controls = el($("models"), "div");
    controls.className = "row";
    const speed = el(controls, "select");
    speed.setAttribute("aria-label", "Speed for " + asset.name);
    for (const v of [0.25, 0.5, 1, 1.5, 2, 3, 4])
      speed.add(new Option(v + "×", String(v)));
    speed.value = String(asset.speed ?? 1);
    speed.onchange = () =>
      change((p) => {
        p.assets[index].speed = +speed.value;
      });
    const loop = el(el(controls, "label", "Loop"), "input");
    loop.type = "checkbox";
    loop.checked = asset.loop ?? true;
    loop.onchange = () =>
      change((p) => {
        p.assets[index].loop = loop.checked;
      });
  }
  if (importing) return;
  // Keep decoded image resources alive for both history stacks.
  const used = new Set(
    [
      campaign,
      ...undo.map((s) => s.campaign),
      ...redo.map((s) => s.campaign),
    ].flatMap((g) => gameAssets(g).map((a) => a.data)),
  );
  for (const [data, model] of cache)
    if (!used.has(data)) {
      model.dispose();
      cache.delete(data);
    }
}
function commit(next, id, customView, replacement) {
  if (stop) return;
  const prev = snapshot();
  try {
    install(next, id, customView, replacement);
  } catch (e) {
    status(e.message);
    inspector();
    draw();
    return false;
  }
  undo.push(prev);
  if (undo.length > 50) undo.shift();
  // Repeated edits of one scene share its GLB decodes. Retain at most two
  // distinct model collections so high-resolution maps don't fill memory.
  const kept = new Set(gameAssets(campaign).map((a) => a.data));
  let collections = 1;
  for (let i = undo.length - 1; i >= 0; i--) {
    const assets = gameAssets(undo[i].campaign);
    if (assets.some((a) => !kept.has(a.data)) && ++collections > 2) {
      undo.splice(0, i + 1);
      break;
    }
    for (const a of assets) kept.add(a.data);
  }
  redo.length = 0;
  if (!customView) {
    $("filter").value = "";
    mode(false);
  }
  status();
  render();
  return true;
}
function history(from, to) {
  if (!from.length || stop) return;
  $("filter").value = "";
  const prev = snapshot(),
    item = from.at(-1);
  install(
    item.campaign.levels[item.campaign.active],
    item.selected,
    item.view,
    item.campaign,
  );
  from.pop();
  to.push(prev);
  status();
  render();
}
function change(fn) {
  if (stop) return;
  const p = clone(project),
    node = p.scene.nodes.find((n) => n.id === selected);
  let id;
  try {
    id = fn(p, node);
  } catch (e) {
    status(e.message);
    return;
  }
  commit(p, typeof id === "string" ? id : selected, view);
}
function select(id) {
  selected = id;
  hierarchy();
  inspector();
  draw();
}
function hierarchy() {
  const root = $("tree"),
    q = $("filter").value.toLowerCase();
  root.replaceChildren();
  const children = new Map();
  for (const n of project.scene.nodes) {
    const key = n.parent ?? null;
    if (!children.has(key)) children.set(key, []);
    children.get(key).push(n);
  }
  const stack = (children.get(null) || []).map((n) => [n, 0]).reverse();
  let active;
  while (stack.length) {
    const [node, depth] = stack.pop();
    for (const child of [...(children.get(node.id) || [])].reverse())
      stack.push([child, depth + 1]);
    if (!node.id.toLowerCase().includes(q)) continue;
    const b = button(root, "", () => select(node.id));
    b.style.paddingLeft = 8 + Math.min(5, depth) * 13 + "px";
    b.title = node.id;
    el(
      b,
      "i",
      node.visible === false
        ? "⊘"
        : children.has(node.id)
          ? "⌄"
          : node.mesh
            ? "◇"
            : "✳",
    );
    b.append(node.id);
    if (node.id === selected) {
      b.className = "active";
      active = b;
    }
  }
  active?.scrollIntoView({ block: "nearest" });
}

function inspector() {
  const root = $("props");
  root.replaceChildren();
  if (!selected) {
    el(root, "small", "Pick an object or add one to begin.");
    return;
  }
  const s = project.scene,
    node = s.nodes.find((n) => n.id === selected),
    transform = world.scene.get(selected);
  const row = () => {
    const div = el(root, "div");
    div.className = "row";
    return div;
  };
  function input(parent, label, value, apply, type = "number") {
    const wrap = el(parent, "label", label),
      field = el(wrap, "input");
    field.type = type;
    if (type === "checkbox") field.checked = value;
    else if (type === "number") {
      field.step = "any";
      field.value = Number(value.toFixed(5));
    } else field.value = value;
    field.onchange = () => {
      if (type === "number" && !Number.isFinite(field.valueAsNumber)) {
        inspector();
        return;
      }
      change((p, n) => {
        apply(
          p,
          n,
          type === "checkbox"
            ? field.checked
            : type === "number"
              ? field.valueAsNumber
              : field.value,
        );
      });
    };
    return field;
  }
  function color(label, rgb, fn) {
    input(
      root,
      label,
      "#" +
        rgb
          .map((v) =>
            Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2))
              .toString(16)
              .padStart(2, "0"),
          )
          .join(""),
      (p, n, v) =>
        fn(
          p,
          n,
          v
            .slice(1)
            .match(/../g)
            .map((hex) => Math.pow(parseInt(hex, 16) / 255, 2.2)),
        ),
      "color",
    );
  }
  el(root, "b", selected);
  const rule = project.doors?.find(
    (r) => r.door === selected || r.switches.includes(selected),
  );
  if (rule)
    button(
      root,
      rule.door === selected ? "Edit door logic" : "Switch → " + rule.door,
      () => $("logic").click(),
    ).className = "inspect-link";
  const tools = row();
  button(tools, "Duplicate", () => change((p) => branch(p, selected, true)));
  button(tools, "Delete", () => change((p) => branch(p, selected, false)));
  input(
    root,
    "Visible",
    transform.visible,
    (p, n, v) => (n.visible = v),
    "checkbox",
  );
  for (const key of ["position", "scale", "rotation"]) {
    el(
      root,
      "h3",
      key === "rotation"
        ? "Rotation · quaternion"
        : key === "position"
          ? "Local position"
          : "Scale",
    );
    const div = row();
    transform[key].forEach((v, i) => {
      input(div, "XYZW"[i], v, (p, n, x) => {
        const list = (n[key] = [...transform[key]]);
        list[i] = x;
        if (key === "rotation")
          n[key] = list.map((k) => k / Math.hypot(...list));
      }).setAttribute("aria-label", key + " " + "XYZW"[i]);
    });
  }
  if (node.mesh) {
    const mat = s.materials?.find((m) => m.id === node.material) || {};
    el(root, "h3", "Material");
    color(
      "Base color",
      mat.color || [1, 1, 1],
      (p, n, c) => (privateMaterial(p.scene, n).color = c),
    );
    for (const [k, v] of [
      ["roughness", 0.5],
      ["metallic", 0],
    ]) {
      const field = input(
        root,
        k[0].toUpperCase() + k.slice(1),
        mat[k] ?? v,
        (p, n, val) => (privateMaterial(p.scene, n)[k] = val),
      );
      field.min = 0;
      field.max = 1;
      field.step = 0.05;
    }
    el(root, "h3", "Gameplay");
    input(
      root,
      "Solid collider",
      !!node.solid,
      (p, n, v) => (n.solid = v),
      "checkbox",
    );
    const action = project.actions.find((a) => a.id === selected);
    const choice = el(root, "select");
    choice.setAttribute("aria-label", "Behavior");
    for (const [v, name] of [
      ["", "No behavior"],
      ["float", "Float"],
      ["spin", "Spin"],
      ["collect", "Collect on click"],
    ])
      choice.add(new Option(name, v));
    const branches = new Set(s.nodes.map((n) => n.parent));
    const collectibles = new Set(
      project.actions.filter((a) => a.type === "collect").map((a) => a.id),
    );
    const targets = s.nodes.filter(
      (n) =>
        n.mesh &&
        !n.solid &&
        !branches.has(n.id) &&
        !collectibles.has(n.id) &&
        n.id !== selected,
    );
    if (targets.length)
      choice.add(new Option("Click → toggle visibility", "switch"));
    choice.value = action?.type || "";
    choice.disabled =
      !!rule || !!node.solid || s.nodes.some((n) => n.parent === selected);
    if (choice.disabled)
      el(
        root,
        "small",
        rule
          ? "Remove this connection in Logic before adding another behavior."
          : "Behaviors require a non-solid mesh without children.",
      );
    choice.onchange = () =>
      change((p) => {
        p.actions = p.actions.filter((a) => a.id !== selected);
        if (choice.value)
          p.actions.push({
            id: selected,
            type: choice.value,
            speed: 1,
            ...(choice.value === "switch" ? { target: targets[0].id } : {}),
          });
      });
    if (action?.type === "switch") {
      el(root, "small", "↓ Toggle this object");
      const target = el(root, "select");
      target.setAttribute("aria-label", "Switch target");
      for (const n of targets) target.add(new Option(n.id, n.id));
      target.value = action.target;
      target.onchange = () =>
        change((p) => {
          p.actions.find((a) => a.id === selected).target = target.value;
        });
    } else if (action)
      input(
        root,
        "Speed",
        action.speed,
        (p, n, x) => (p.actions.find((a) => a.id === selected).speed = x),
      );
  }
  s.lights?.forEach((l, i) => {
    if (l.node !== selected) return;
    el(root, "h3", "Light");
    color(
      "Color",
      l.color || [1, 1, 1],
      (p, n, x) => (p.scene.lights[i].color = x),
    );
    input(
      root,
      "Intensity",
      l.intensity ?? 1,
      (p, n, x) => (p.scene.lights[i].intensity = x),
    );
  });
}

function add(kind) {
  $("filter").value = "";
  change((p) => {
    const scene = p.scene;
    const id = unique(
      scene.nodes,
      { box: "Box", sphere: "Orb", point: "Light" }[kind],
    );
    const toward = norm(sub(view.eye, view.target));
    const n = {
      id,
      position: view.target.map(
        (v, i) =>
          v +
          toward[i] *
            Math.min(2, 0.32 * Math.hypot(...sub(view.eye, view.target))),
      ),
    };
    if (kind === "point") {
      (scene.lights ??= []).push({ node: id, type: "point", intensity: 5 });
      n.position[1] += 2;
    } else {
      n.mesh = unique(scene.meshes, id);
      scene.meshes.push({
        id: n.mesh,
        type: kind,
        ...(kind === "sphere" ? { radius: 0.5 } : {}),
      });
    }
    scene.nodes.push(n);
    return id;
  });
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
const cross = ([x, y, z], [a, b, c]) => [
  y * c - z * b,
  z * a - x * c,
  x * b - y * a,
];
const norm = (a) => a.map((v) => v / Math.hypot(...a));
function position() {
  return [...world.scene.worldMatrix(selected).slice(12, 15)];
}
let preview, scrubFrame;
function pauseScrub() {
  cancelAnimationFrame(scrubFrame);
  scrubFrame = undefined;
  $("scrub").textContent = "▶︎";
  $("scrub").setAttribute("aria-label", "Play motion preview");
}
$("scrub").onclick = () => {
  if (scrubFrame !== undefined) return pauseScrub();
  $("scrub").textContent = "Ⅱ";
  $("scrub").setAttribute("aria-label", "Pause motion preview");
  let start = performance.now(),
    at = Number($("time").value);
  if (at >= Number($("time").max)) at = 0;
  function tick(now) {
    $("time").value = at + Math.max(0, now - start) / 1000;
    $("time").oninput();
    if (Number($("time").value) >= Number($("time").max)) pauseScrub();
    else scrubFrame = requestAnimationFrame(tick);
  }
  scrubFrame = requestAnimationFrame(tick);
};
$("time").onpointerdown = pauseScrub;
$("time").onkeydown = pauseScrub;
$("time").oninput = () => {
  const seconds = Number($("time").value);
  $("seconds").textContent = seconds.toFixed(2) + " s";
  if (!seconds) preview = null;
  else {
    if (!preview) {
      const { scene, seekModels } = compileGenesis(project, AGPlus, cache);
      const actions = project.actions.map((a) => ({
        ...scene.get(a.id),
        ...a,
        write: scene.bindTransform(a.id),
      }));
      preview = { scene, actions, seekModels };
    }
    preview.seekModels?.(seconds);
    pose(preview.actions, seconds);
  }
  draw();
};
function clearTime() {
  pauseScrub();
  preview = null;
  $("time").value = 0;
  $("seconds").textContent = "0.00 s";
  $("scrub").disabled = $("time").disabled =
    !project.actions.length && !world.seekModels;
  $("time").max = Math.max(
    10,
    ...(project.assets ?? []).map((a) =>
      a.clip == null
        ? 0
        : cache.get(a.data).animations[a.clip].duration / (a.speed ?? 1),
    ),
  );
}
function draw() {
  if (stop || !world) return;
  const stats = stage.draw(preview?.scene ?? world.scene, view);
  $("stats").textContent =
    stats.drawCalls + " calls · " + stats.triangles.toLocaleString() + " tris";
  const tag = $("tag");
  tag.hidden = true;
  if (preview) return;
  if (!selected) return;
  const f = norm(sub(view.target, view.eye)),
    right = norm(cross(f, view.up)),
    up = cross(right, f),
    d = sub(position(), view.eye),
    z = dot(d, f);
  if (z <= view.near) return;
  const scale = canvas.clientHeight / (2 * Math.tan(view.fov / 2) * z);
  tag.style.left = canvas.clientWidth / 2 + dot(d, right) * scale + "px";
  tag.style.top = canvas.clientHeight / 2 - dot(d, up) * scale + "px";
  tag.textContent = selected;
  tag.hidden = false;
}
new ResizeObserver(() => {
  canvas.width = Math.max(1, canvas.clientWidth);
  canvas.height = Math.max(1, canvas.clientHeight);
  draw();
}).observe(canvas);
$("terrain").onclick = () => {
  $("filter").value = "";
  change((p) =>
    terrain(p.scene, [view.target[0], view.target[1] - 0.5, view.target[2]]),
  );
  mode(false, true);
};
function mode(move, brush = false) {
  sculpting = brush;
  $("sculpt").setAttribute("aria-pressed", brush);
  $("brush").hidden = !brush;
  moving = move;
  $("orbit").setAttribute("aria-pressed", !move && !brush);
  $("move").setAttribute("aria-pressed", move);
  $("guide").textContent = brush
    ? "Click a terrain tile to raise · Shift to lower"
    : move
      ? "Drag an object along X/Z · Shift to lift"
      : "Click to select · Drag to orbit · Scroll to zoom";
}
$("orbit").onclick = () => mode(false);
$("move").onclick = () => mode(true);
$("sculpt").onclick = () => {
  if (!project.scene.nodes.some(groundTile))
    return status("Add a terrain patch first.");
  mode(false, true);
};
canvas.onpointerdown = (e) => {
  if (stop) return;
  if (preview) {
    clearTime();
    draw();
  }
  canvas.setPointerCapture(e.pointerId);
  const ray = AGPlus.cameraRay(
    view,
    canvas.width / canvas.height,
    (2 * e.offsetX) / canvas.clientWidth - 1,
    1 - (2 * e.offsetY) / canvas.clientHeight,
  );
  const id = AGPlus.pick(world.scene, ray.origin, ray.direction)?.id;
  if (sculpting && id) {
    const center = project.scene.nodes.find((n) => n.id === id);
    if (!groundTile(center)) return status("Choose a terrain tile to sculpt.");
    selected = id;
    change((p, n) =>
      sculpt(
        p.scene,
        n,
        e.shiftKey || $("lower").checked ? -0.45 : 0.45,
        +$("radius").value,
      ),
    );
    return;
  }
  if (moving && id) select(id);
  drag = {
    id,
    x: e.clientX,
    y: e.clientY,
    offset: sub(view.eye, view.target),
    node: moving && id ? world.scene.get(id) : null,
  };
};
canvas.onpointermove = (e) => {
  if (!drag || stop) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y,
    [x, y, z] = drag.offset;
  const radius = Math.hypot(x, y, z),
    yaw = Math.atan2(x, z);
  if (Math.hypot(dx, dy) < 3 && !drag.moved) return;
  drag.moved = true;
  if (drag.node) {
    const a = (2 * radius * Math.tan(view.fov / 2)) / canvas.clientHeight;
    const delta = e.shiftKey
      ? [0, -dy, 0]
      : [
          Math.cos(yaw) * dx + Math.sin(yaw) * dy,
          0,
          Math.cos(yaw) * dy - Math.sin(yaw) * dx,
        ];
    if (drag.node.parent) {
      const inv = new DOMMatrix([
        ...world.scene.worldMatrix(drag.node.parent),
      ]).inverse();
      const v = inv.transformPoint(new DOMPoint(...delta, 0));
      delta.splice(0, 3, v.x, v.y, v.z);
    }
    drag.position = drag.node.position.map(
      (v, i) => +(v + a * delta[i]).toFixed(3),
    );
    world.scene.set(drag.id, { position: drag.position });
  } else {
    const pitch = Math.max(
        -1.54,
        Math.min(1.54, Math.asin(y / radius) + dy * 0.008),
      ),
      angle = yaw - dx * 0.008;
    view.up = [0, 1, 0];
    view.eye = view.target.map(
      (v, i) =>
        v +
        radius *
          [
            Math.sin(angle) * Math.cos(pitch),
            Math.sin(pitch),
            Math.cos(angle) * Math.cos(pitch),
          ][i],
    );
  }
  draw();
};
canvas.onpointerup = () => {
  const d = drag;
  drag = null;
  if (!d) return;
  if (d.position)
    change((p, n) => {
      n.position = d.position;
    });
  else if (!d.moved) select(d.id);
};
canvas.onpointercancel = () => {
  if (drag?.node) world.scene.set(drag.id, { position: drag.node.position });
  drag = null;
  draw();
};
canvas.onwheel = (e) => {
  if (stop) return;
  e.preventDefault();
  const offset = sub(view.eye, view.target),
    len = Math.hypot(...offset);
  const radius = Math.max(
    0.25,
    Math.min(view.far * 0.95, len * Math.exp(e.deltaY * 0.001)),
  );
  view.eye = view.target.map((v, i) => v + (offset[i] * radius) / len);
  draw();
};
$("home").onclick = () => {
  view = clone(world.camera);
  draw();
};
$("capture").onclick = () =>
  change((p) => {
    p.scene.camera = clone(view);
  });
$("focus").onclick = () => {
  if (!selected) return status("Select an object first.");
  const d = norm(sub(view.eye, view.target));
  view.target = position();
  view.eye = view.target.map((v, i) => v + d[i] * 5);
  draw();
};
function navigate(index) {
  if (stop) return;
  const game = editLevels(campaign, "edit", index);
  install(game.levels[index], undefined, undefined, game);
  $("filter").value = "";
  status();
  mode(false);
  render();
}
function applyCampaign(game) {
  return commit(game.levels[game.active], undefined, undefined, game);
}
function manage() {
  pauseScrub();
  const dialog = $("level-menu");
  levelMenu(campaign, (op, index, value) => {
    if (op === "edit") {
      navigate(index);
      dialog.close();
      return;
    }
    if (op === "play") {
      dialog.close();
      startPlay(0);
      return;
    }
    if (op === "import") {
      $("level-file").click();
      return;
    }
    try {
      const game = editLevels(campaign, op, index, value);
      if (!applyCampaign(game)) throw Error($("status").textContent);
      if (op === "append" || op === "duplicate") dialog.close();
      else if (op !== "title" && op !== "checkpoints") manage();
    } catch (error) {
      dialog.querySelector(".level-warning").textContent = error.message;
    }
  });
}
$("level-select").onchange = () => navigate(Number($("level-select").value));
$("levels").onclick = manage;
$("level-file").onchange = () => {
  const f = $("level-file").files[0];
  $("level-file").value = "";
  if (!f) return;
  $("level-menu").close();
  openFile(f, false, true);
};

$("play").onclick = () => startPlay(campaign.active);
function startPlay(index) {
  drag = null;
  clearTime();
  if (stop) {
    stop();
    stop = null;
    $("play").textContent = "▶︎ Play";
    mode(moving, sculpting);
  } else {
    stop = runGame(
      canvas,
      campaign,
      cache,
      $("run"),
      (text) => ($("objective").textContent = text),
      index,
      index === campaign.active ? stage : null,
    );
    $("play").textContent = "■ Stop";
    $("guide").textContent =
      "Drag to look · WASD to fly · Q/E down/up · Esc to stop";
  }
  document.body.classList.toggle("playing", !!stop);
  $("title").disabled = !!stop;
  draw();
}
$("title").onchange = () =>
  change((p) => {
    p.title = $("title").value.trim() || "Untitled";
  });
$("filter").oninput = hierarchy;
$("undo").onclick = () => history(undo, redo);
$("redo").onclick = () => history(redo, undo);
window.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (stop && e.key === "Escape") $("play").click();
  if (stop || /INPUT|SELECT/.test(e.target.tagName)) return;
  if ((e.metaKey || e.ctrlKey) && e.code === "KeyZ") {
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  }
});
for (const b of document.querySelectorAll("[data-add]"))
  b.onclick = () => add(b.dataset.add);
$("logic").onclick = () => {
  const start = revision;
  pauseScrub();
  editLogic(project, selected, (next, id) => {
    if (revision !== start) return "The scene has changed. Reopen Logic.";
    if (JSON.stringify(next.doors) !== JSON.stringify(project.doors))
      delete next.hint;
    if (!commit(next, id, view)) return $("status").textContent;
    status("Logic saved · Press Play to test.");
  });
};
$("vault").onclick = () => commit(tideLock(), "Vault door");
$("sample").onclick = () => commit(beacon(), "Lantern");
$("blank").onclick = () =>
  commit({ format: "ag-scene-1", nodes: [], meshes: [] });
$("open").onclick = () => $("file").click();
$("import").onclick = () => $("model").click();
async function openFile(file, isModel, append = false) {
  if (!file || importing || stop) return;
  const before = revision;
  importing = true;
  status("Reading " + file.name + "…");
  try {
    if (file.size > (isModel ? 3 : 16) * 1024 * 1024)
      throw Error(
        isModel ? "Choose a GLB up to 3 MiB." : "Project exceeds 16 MiB.",
      );
    if (!isModel) {
      const data = JSON.parse(await file.text());
      if (append && data?.format === "genesis-game-1")
        throw Error("Choose a single-level file to append.");
      const imported = await openGame(data, AGPlus, cache);
      const game = append
        ? editLevels(campaign, "append", campaign.active, imported.levels[0])
        : imported;
      if (append) await decodeAssets(gameAssets(game), AGPlus, cache);
      if (before !== revision || stop)
        throw Error("Scene changed. Open the project again.");
      applyCampaign(game);
      return;
    }
    const asset = {
      name: file.name,
      data: encodeAsset(await file.arrayBuffer()),
      parts: [],
    };
    await decodeAssets([...gameAssets(campaign), asset], AGPlus, cache);
    if (before !== revision || stop)
      throw Error("Scene changed. Import again.");
    const model = cache.get(asset.data);
    const p = clone(project),
      distance = Math.hypot(...sub(view.eye, view.target));
    const position = view.target.map((v, i) => v + (view.eye[i] - v) * 0.25);
    const id = placeModel(
      p,
      asset,
      model,
      position,
      Math.max(0.01, 0.21 * distance),
      unique,
    );
    $("filter").value = "";
    if (commit(p, id, view)) {
      mode(false);
      status(
        asset.parts.length +
          " GLB primitives · " +
          (model.animations.length
            ? model.animations.length + " animation clips"
            : "Static pose"),
      );
    }
  } catch (error) {
    status(error.message);
  } finally {
    importing = false;
    if (project) library();
  }
}
for (const id of ["file", "model"])
  $(id).onchange = () => {
    const file = $(id).files[0];
    $(id).value = "";
    openFile(file, id === "model");
  };
canvas.ondragover = (e) => e.preventDefault();
canvas.ondrop = (e) => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  if (file) openFile(file, /\.glb$/i.test(file.name));
};
function download(name, str, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([str], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("save").onclick = () =>
  download(
    campaign.title + ".json",
    JSON.stringify(archive(campaign)),
    "application/json",
  );
async function buildHTML(data) {
  const embedded = $("native-bundle")?.textContent;
  if (embedded) return standalone(data, embedded);
  const response = await fetch("ag-native.js");
  if (!response.ok) throw Error("Unable to read the local SDK.");
  return standalone(data, await response.text());
}
$("export").onclick = async () => {
  const data = archive(campaign);
  try {
    download(data.title + ".html", await buildHTML(data), "text/html");
  } catch (e) {
    status(e.message);
  }
};
setupPreview(() => {
  pauseScrub();
  const data = archive(campaign);
  return buildHTML(data.checkpoints ? { ...data, checkpoints: false } : data);
});
aiAvailability().then((value) => {
  $("availability").textContent =
    value === "unavailable"
      ? "Offline templates only"
      : value === "available"
        ? "Ready"
        : "Model download required";
  $("ai").disabled = value === "unavailable";
});
document.querySelector("form").onsubmit = async (e) => {
  e.preventDefault();
  const current = revision,
    prompt = $("prompt").value;
  $("make").disabled = $("refine").disabled = true;
  status("Building scene…");
  try {
    if (e.submitter?.id === "refine") {
      const result = await refineScene(project.scene, prompt, {
        useAI: $("ai").checked,
        selectedId: selected,
        selectedIds: selected ? [selected] : [],
        actions: project.actions,
      });
      if (current !== revision || stop)
        return status("Scene changed. Refine again to apply this edit.");
      $("filter").value = "";
      const refined = {
        ...project,
        scene: result.scene,
        actions: result.actions ?? project.actions,
        assets: clone(project.assets),
        doors: clone(project.doors),
      };
      linkCopies(refined, result.copies ?? []);
      copyDoors(refined, result.copies ?? []);
      if (commit(refined, result.targetId, view))
        status(result.warning || result.summary);
      return;
    }
    const result = await generateScene(prompt, { useAI: $("ai").checked });
    if (current !== revision || stop)
      return status("Scene changed. Generate again to replace it.");
    $("filter").value = "";
    if (
      commit({
        format: "genesis-1",
        title: prompt.trim().slice(0, 70),
        scene: result.scene,
        actions: result.actions ?? [],
        ...(result.doors?.length
          ? { doors: result.doors, hint: result.hint }
          : {}),
      })
    )
      status(
        result.warning ||
          (result.mode === "ai" ? "On-device AI" : "Offline generator"),
      );
  } catch (e) {
    status(e.message);
  } finally {
    $("make").disabled = $("refine").disabled = false;
  }
};
async function boot() {
  document.body.inert = true;
  try {
    const saved = localStorage.getItem(storage);
    const data = saved ? JSON.parse(saved) : beacon();
    const game = await openGame(data, AGPlus, cache);
    install(
      game.levels[game.active],
      saved ? undefined : "Lantern",
      undefined,
      game,
    );
    render(false);
    if (saved) $("saved").textContent = "Restored";
  } catch (e) {
    status(e.message);
    try {
      install(beacon(), "Lantern");
      render(false);
    } catch (error) {
      status(error.message);
    }
  } finally {
    document.body.inert = false;
  }
}
boot();
