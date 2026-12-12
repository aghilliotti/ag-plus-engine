import {
  calculateNormals,
  Entity,
  Color,
  Mesh,
  MeshInstance,
  StandardMaterial,
  PROJECTION_ORTHOGRAPHIC,
  BLEND_ADDITIVEALPHA,
  BLEND_NORMAL,
  CULLFACE_NONE,
} from "playcanvas";
import { createSceneApp } from "../src/scene-app.js";
import { moth } from "../scene-app/moth.js";
import { createGarden } from "./art.js";

const { sin, cos, PI } = Math,
  tau = 2 * PI,
  pitch = (59 * PI) / 180,
  flight = 0.55;
const polar = (r, a, y = 0) => [r * cos(a), y, r * sin(a)];
// Each sculpted piece uses a single mesh with flat normals and painted facets.
function sculpture(device) {
  const positions = [],
    colors = [],
    indices = [];
  function face(color, ...points) {
    const i = positions.length / 3;
    for (const p of points) {
      positions.push(p[0], p[1], p[2]);
      colors.push(
        (color >> 16) & 255,
        (color >> 8) & 255,
        color & 255,
        Math.round((p[3] ?? 1) * 255),
      );
    }
    indices.push(i, i + 1, i + 2);
    if (points.length === 4) indices.push(i, i + 2, i + 3);
  }
  function ring(color, r, width, y, n = 48, start = 0, end = tau) {
    for (let i = 0; i < n; i++) {
      const a = start + (i * (end - start)) / n,
        b = start + ((i + 1) * (end - start)) / n;
      face(
        color,
        polar(r, a, y),
        polar(r - width, a, y),
        polar(r - width, b, y),
        polar(r, b, y),
      );
    }
  }
  function gem(color, x, y, z, w, h, d, n = 6, angle = 0) {
    const edge = (a) => [x + w * cos(a), y, z + d * sin(a)];
    for (let i = 0; i < n; i++) {
      const a = edge(angle + (i * tau) / n),
        b = edge(angle + ((i + 1) * tau) / n);
      face(color, [x, y + h, z], b, a);
      face(color, [x, y - h, z], a, b);
    }
  }
  function block(color, x, z, w, d, y, h, bevel = 0.06) {
    const a = w / 2,
      b = d / 2,
      k = Math.min(bevel, a * 0.42, b * 0.42, h * 0.4);
    const edge = (s, t) =>
      [
        [-a + k, -b + s],
        [a - k, -b + s],
        [a - s, -b + k],
        [a - s, b - k],
        [a - k, b - s],
        [-a + k, b - s],
        [-a + s, b - k],
        [-a + s, -b + k],
      ].map(([u, v]) => [x + u, t, z + v]);
    const base = edge(0, y),
      mid = edge(0, y + h - k),
      top = edge(k * 0.8, y + h);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      face(color, base[i], mid[i], mid[j], base[j]);
      face(color, mid[i], top[i], top[j], mid[j]);
      face(color, [x, y + h, z], top[j], top[i]);
    }
  }
  function mount(parent, material) {
    const mesh = new Mesh(device);
    mesh.setPositions(positions);
    mesh.setNormals(calculateNormals(positions, indices));
    // PlayCanvas multiplies by vertex RGB in linear space. Keep alpha linear.
    mesh.setColors32(
      colors.map((v, i) =>
        i % 4 === 3 ? v : Math.round(255 * (v / 255) ** 2.1),
      ),
    );
    mesh.setIndices(indices);
    mesh.update();
    parent.addComponent("render", {
      meshInstances: [new MeshInstance(mesh, material, parent)],
      castShadows: false,
    });
  }
  return { face, ring, gem, block, mount };
}

function masonry(device, { w, d }, seed) {
  const s = sculpture(device);
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  s.block(0x142036, 0, 0, w, d, -0.12, 0.45);
  s.block(0x99774a, 0, 0, w * 0.97, d * 0.97, 0.3, 0.065);
  const nx = Math.max(1, Math.round(w / 1.25)),
    nz = Math.max(1, Math.round(d / 1.25));
  const dx = w / nx,
    dz = d / nz;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = (i + 0.5) * dx - w / 2,
        z = (j + 0.5) * dz - d / 2,
        h = 0.56 + random() * 0.15;
      s.block(
        [0x36445d, 0x425571, 0x344d60, 0x4c6072][Math.floor(random() * 4)],
        x,
        z,
        dx * 0.98,
        dz * 0.98,
        0.36,
        h - 0.36,
        0.095,
      );
      if ((i === 0 && j === 0) || (i === nx - 1 && j === nz - 1)) {
        const r = Math.min(dx, dz) * 0.26;
        s.gem(0xdda665, x, h + 0.015, z, r, 0.06, r, 4);
        s.gem(0x44cdba, x, h + 0.07, z, r * 0.56, 0.085, r * 0.56, 4);
      }
      const corner = random() > 0.5 ? 1 : -1;
      for (let k = 0; k < 7; k++) {
        const u = x + corner * (0.24 + random() * 0.17) * dx,
          v = z + (random() - 0.5) * dz * 0.87,
          r = Math.min(dx, dz) * (0.04 + random() * 0.15);
        s.gem(
          [0x11605b, 0x288370, 0x539979][k % 3],
          u,
          h,
          v,
          r,
          r * 0.68,
          r * 0.78,
          5,
        );
      }
    }
  return s;
}

export async function createView(canvas, doc, { follow = false } = {}) {
  const scene = createSceneApp(canvas, {
    background: [0.018, 0.044, 0.08, 1],
    maxPixelRatio: 1.75,
  });
  const { app, camera, key, fill } = scene;
  const device = app.graphicsDevice;
  const materials = [];
  let garden,
    resizeListener,
    disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    resizeListener?.off();
    const lose = app.graphicsDevice.gl?.getExtension("WEBGL_lose_context");
    garden?.dispose();
    for (const m of materials) m.destroy();
    scene.dispose();
    lose?.loseContext();
  }
  try {
    app.autoRender = false;
    camera.camera.projection = PROJECTION_ORTHOGRAPHIC;
    camera.setPosition(0, flight + 32 * sin(pitch), 32 * cos(pitch));
    camera.setEulerAngles(-59, 0, 0);
    key.setEulerAngles(40, 32, 0);
    key.light.color = new Color(1, 0.91, 0.77);
    key.light.intensity = 1.6;
    fill.setEulerAngles(-143, 28, 0);
    fill.light.color = new Color(0.48, 0.63, 1);
    fill.light.intensity = 1.15;
    app.scene.ambientLight = new Color(0.39, 0.46, 0.59);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function node(name, parent = app.root, x = 0, y = 0, z = 0) {
      const e = new Entity(name, app);
      parent.addChild(e);
      e.setLocalPosition(x, y, z);
      return e;
    }
    function paint(lit, blend) {
      const m = new StandardMaterial();
      m.cull = CULLFACE_NONE;
      m.useLighting = lit;
      if (lit) {
        m.diffuseVertexColor = true;
      } else {
        m.diffuse = new Color(0, 0, 0);
        m.emissive = new Color(1, 1, 1);
        m.emissiveVertexColor = true;
      }
      if (blend) {
        m.opacityVertexColor = true;
        m.blendType = blend;
        m.depthWrite = false;
      }
      m.update();
      materials.push(m);
      return m;
    }
    const stone = paint(true),
      bright = paint(false),
      shine = paint(false, BLEND_ADDITIVEALPHA),
      shade = paint(false, BLEND_NORMAL);
    function halo(parent, color, y, w, d = w, opacity = 0.9) {
      const e = node("Pool", parent, 0, y);
      e.setLocalScale(w, 1, d);
      const s = sculpture(device);
      const point = (r, a) => [...polar(r * 0.5, a), opacity * (1 - r) ** 3];
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 8; j++) {
          const a = (tau * i) / 24,
            b = (tau * (i + 1)) / 24,
            l = j / 8,
            r = (j + 1) / 8;
          if (j === 0) s.face(color, point(l, a), point(r, b), point(r, a));
          else
            s.face(color, point(l, a), point(l, b), point(r, b), point(r, a));
        }
      s.mount(e, color ? shine : shade);
      return e;
    }
    const buffer = doc.model
      ? Uint8Array.from(atob(doc.model), (c) => c.charCodeAt(0)).buffer
      : moth();
    const model = await scene.loadGLB(buffer);
    // Advance the clip only from the caller’s clock, so pause and replay stay in sync.
    const anim = model.root.anim;
    if (anim) anim.playing = false;
    let previousTime;
    for (const light of model.root.findComponents("light"))
      light.enabled = false;
    const meshes = model.root
      .findComponents("render")
      .flatMap((r) => r.meshInstances);
    if (!meshes.length) throw Error("Model has no visible mesh");
    const bounds = meshes[0].aabb.clone();
    for (const m of meshes.slice(1)) bounds.add(m.aabb);
    const { x, y, z } = bounds.halfExtents;
    const scale = 1.05 / Math.max(x, y, z);
    if (!Number.isFinite(scale)) throw Error("Model has no size");
    const isMoth =
      !doc.model ||
      (model.clips[0] === "Wingbeat" &&
        meshes.some((m) => m.material.name === "Scales"));
    const player = node("Traveler");
    const pivot = node("Model pivot", player);
    pivot.setLocalScale(scale, scale, scale);
    if (isMoth) pivot.setLocalEulerAngles(-90, 0, 0);
    model.root.reparent(pivot);
    model.root.setLocalPosition(
      model.root.getLocalPosition().clone().sub(bounds.center),
    );
    if (isMoth)
      for (const { material: m } of meshes) {
        m.emissive = m.diffuse.clone();
        m.emissiveMap = m.diffuseMap;
        m.emissiveIntensity = 1.5;
        m.update();
      }
    const aura = halo(player, 0x28eaff, -0.25, 3.6);
    halo(player, 0xcfffff, 0.18, 1, 1, 0.38);
    garden = createGarden(scene, doc);
    const objects = new Map(),
      lamps = [],
      guards = [];
    let gate,
      total = 0;
    for (const [index, o] of doc.objects.entries()) {
      const e = node(o.id, app.root, o.x, 0, o.z);
      objects.set(o.id, e);
      const s = sculpture(device);
      if (o.kind === "wall") {
        masonry(device, o, index + 1).mount(e, stone);
        halo(e, 0, 0.026, o.w + 3.5, o.d + 3.5);
        continue;
      }
      if (o.kind === "light") {
        total++;
        lamps.push({ e, id: o.id, index });
        halo(e, 0xff9a11, 0.12, 4.6);
        halo(e, 0xffb824, 0.84, 2.4);
        s.ring(0xffb843, 0.49, 0.03, 0.08);
        s.gem(0xffae1a, 0, 0.48, 0, 0.28, 0.47, 0.28);
        s.gem(0xfff9af, 0, 0.69, 0, 0.21, 0.35, 0.21);
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2;
          s.gem(0xffdb70, 0.48 * cos(a), 0.47, 0.48 * sin(a), 0.05, 0.1, 0.05);
        }
      } else if (o.kind === "sentry") {
        guards.push({ e, id: o.id });
        halo(e, 0xff123e, 0.2, 3.3);
        s.ring(0xfc3950, 0.48, 0.048, 0.46);
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4;
          s.face(
            0xff243d,
            polar(0.36, a - 0.36, 0.49),
            polar(0.66, a, 0.63),
            polar(0.36, a + 0.36, 0.49),
          );
        }
        s.gem(0x480f35, 0, 0.53, 0, 0.406, 0.12, 0.406, 12);
        s.gem(0xff4260, 0, 0.66, 0, 0.33, 0.09, 0.24, 12);
        s.gem(0xffefe2, 0, 0.745, 0, 0.19, 0.055, 0.16, 12);
        s.gem(0x440932, 0, 0.795, 0, 0.055, 0.03, 0.15, 8);
      } else if (o.kind === "exit") {
        const open = node("Threshold", e),
          portal = sculpture(device);
        gate = { open, e };
        halo(e, 0x04cfed, 0.08, 4);
        halo(open, 0x2dffca, 0.3, 5);
        for (let i = 0; i < 12; i++) {
          const a = (i * tau) / 12;
          s.ring(0x33647b, 1.12, 0.22, 0.1, 6, a, a + 0.48);
          s.ring(0xc4955a, 1.06, 0.04, 0.11, 6, a, a + 0.48);
          s.gem(0xffce82, cos(a), 0.14, sin(a), 0.07, 0.2, 0.07);
        }
        s.ring(0x37ddf2, 0.85, 0.052, 0.18);
        s.ring(0x2092b3, 0.69, 0.02, 0.17);
        portal.ring(0xd3fff1, 0.77, 0.1, 0.26);
        portal.gem(0xb4ffff, 0, 0.45, 0, 0.36, 0.63, 0.36, 5);
        portal.mount(open, bright);
      } else {
        s.ring(0x5bbbc6, 0.58, 0.022, 0.055);
      }
      s.mount(e, bright);
    }
    const select = node("Selected"),
      outline = sculpture(device),
      box = node("Wall outline"),
      brackets = sculpture(device);
    for (const sign of [-1, 1]) {
      brackets.block(0xffffff, sign * 0.5, 0, 0.028, 1, 0.8, 0.027);
      brackets.block(0xffffff, 0, sign * 0.5, 1, 0.027, 0.8, 0.027);
    }
    brackets.mount(box, bright);
    for (let i = 0; i < 4; i++)
      outline.ring(
        0xffffff,
        1,
        0.05,
        1.22,
        10,
        (i * PI) / 2 + 0.22,
        ((i + 1) * PI) / 2 - 0.22,
      );
    outline.mount(select, bright);
    let focus = 0,
      cameraX = 0,
      limit = 0;
    function pan(delta = -1) {
      const target = Math.max(-limit, Math.min(limit, focus));
      // Ease short flights. Snap on resize, restart and checkpoint teleports.
      const ease =
        delta >= 0 && Math.abs(target - cameraX) < 4
          ? 1 - Math.exp(-10 * delta)
          : 1;
      cameraX += (target - cameraX) * ease;
      camera.setPosition(cameraX, flight + 32 * sin(pitch), 32 * cos(pitch));
    }
    function frame() {
      const aspect = device.width / device.height;
      const close = follow && aspect < 0.9;
      const height = close
        ? Math.max(25.8, 16 / aspect)
        : Math.max(18.8, 26.4 / aspect);
      limit = close ? Math.max(0, 13.2 - (height * aspect) / 2) : 0;
      camera.camera.orthoHeight = height / 2;
      pan();
      app.renderNextFrame = true;
    }
    function setFollow(enabled) {
      if (disposed) return;
      follow = enabled;
      frame();
    }
    resizeListener = device.on("resizecanvas", frame);
    frame();
    function pick(clientX, clientY) {
      const b = canvas.getBoundingClientRect();
      if (!b.width || !b.height) return null;
      const units = (2 * camera.camera.orthoHeight) / b.height;
      const x = cameraX + (clientX - b.left - b.width / 2) * units,
        z = ((clientY - b.top - b.height / 2) * units) / sin(pitch);
      return Math.abs(x) <= 12 && Math.abs(z) <= 9 ? [x, z] : null;
    }
    // The editor passes validated projects and draws a fresh simulation state
    // immediately afterward. The garden is fixed, and each prop owns its halo.
    function reposition(candidate) {
      if (
        disposed ||
        candidate.format !== doc.format ||
        candidate.model !== doc.model ||
        candidate.objects.length !== doc.objects.length
      )
        return false;
      let changed = false;
      for (const [index, next] of candidate.objects.entries()) {
        const old = doc.objects[index];
        if (
          next.id !== old.id ||
          next.kind !== old.kind ||
          next.w !== old.w ||
          next.d !== old.d
        )
          return false;
        changed ||=
          next.x !== old.x ||
          next.z !== old.z ||
          next.axis !== old.axis ||
          next.range !== old.range ||
          next.speed !== old.speed;
      }
      if (!changed) return false;
      for (const { id, x, z } of candidate.objects) {
        const e = objects.get(id);
        e.setLocalPosition(x, e.getLocalPosition().y, z);
      }
      doc = candidate;
      return true;
    }
    function draw(state, time, selectedId = null) {
      if (disposed) return;

      const t = reduced.matches ? 0 : time;
      focus = state.x;
      if (limit)
        pan(
          reduced.matches || previousTime === undefined ? -1 : t - previousTime,
        );
      if (anim && !reduced.matches)
        anim.update(Math.max(0, Math.min(0.25, t - (previousTime ?? t))));
      previousTime = t;
      player.setPosition(state.x, flight + 0.08 + 0.04 * sin(t * 3), state.z);
      player.setEulerAngles(0, (state.yaw * 180) / PI - 180, 0);
      const glow = state.dash ? 6 : state.grace ? 4.5 : 3.6;
      aura.setLocalScale(glow, 1, glow);
      for (const { e, id, index } of lamps) {
        e.enabled = !state.lights.includes(id);
        e.setLocalPosition(
          e.getLocalPosition().x,
          0.055 + 0.05 * sin(3 * t + index),
          e.getLocalPosition().z,
        );
        e.setEulerAngles(0, t * 38 + index * 55, 0);
      }
      for (const { e, id } of guards) {
        const p = state.sentries.find((s) => s.id === id);
        if (p) e.setPosition(p.x, 0, p.z);
        e.setEulerAngles(0, 22 * sin(t * 2), 0);
      }
      gate.open.enabled = state.lights.length === total;
      gate.e.setEulerAngles(0, t * (gate.open.enabled ? 42 : 9), 0);
      const selected = doc.objects.find((o) => o.id === selectedId);
      box.enabled = selected?.kind === "wall";
      select.enabled = !!selected && !box.enabled;
      if (selected) {
        const p = objects.get(selectedId).getPosition();
        box.setPosition(p.x, 0, p.z);
        box.setLocalScale(
          (selected.w || 1) + 0.18,
          1,
          (selected.d || 1) + 0.18,
        );
        select.setPosition(p.x, -0.65, p.z);
        select.setLocalScale(
          selected.kind === "exit" ? 1.33 : 0.9,
          1,
          selected.kind === "exit" ? 1.33 : 0.9,
        );
      }
      garden.update(state, t, selectedId);
      app.renderNextFrame = true;
    }
    return { draw, pick, reposition, setFollow, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
