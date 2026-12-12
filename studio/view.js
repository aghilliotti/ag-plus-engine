import {
  Cluster,
  Instances,
  createRenderer,
  basis,
  screenRay,
  raycast,
} from "../src/index.js";
import { limit, quat, rotate, clamp } from "./scene.js";
function shape(type, mat) {
  const mesh = new Cluster();
  const point = (x, y, z) => mesh.point(x, y, z, mat);
  const tau = Math.PI * 2;
  if (type === "Ring") {
    for (let i = 0; i < 113; i++)
      for (let j = 0; j < 8; j++) {
        const a = (i * tau) / 112,
          b = (j * tau) / 8,
          r = 1 + 0.016 * Math.cos(b);
        const p = point(r * Math.cos(a), r * Math.sin(a), 0.016 * Math.sin(b));
        const next = j === 7 ? p - 7 : p + 1;
        if (i) mesh.quad(p - 8, next - 8, next, p);
      }
  } else {
    const sphere = type === "Ball" || type === "Light";
    const n = sphere ? 32 : type === "Box" ? 4 : type === "Disc" ? 64 : 8;
    const r = type === "Box" ? Math.SQRT2 * 0.68 : type === "Prism" ? 0.29 : 1;
    const sections = sphere
      ? Array.from({ length: 21 }, (_, i) => [
          -Math.cos((i * Math.PI) / 20),
          Math.sin((i * Math.PI) / 20),
        ])
      : type === "Diamond"
        ? [
            [-1.3, 0],
            [-0.14, 0.92],
            [0.14, 0.92],
            [1.3, 0],
          ]
        : type === "Disc"
          ? [
              [-0.14, 0.93],
              [-0.09, 1],
              [0.11, 1],
              [0.14, 0.95],
            ]
          : [
              [-1, r],
              [1, r],
            ];
    sections.forEach(([y, radius], i) => {
      for (let j = 0; j < n; j++) {
        const angle = ((j + 0.5) * tau) / n;
        const p = point(radius * Math.cos(angle), y, radius * Math.sin(angle)),
          next = j === n - 1 ? p - n + 1 : p + 1;
        if (i) mesh.quad(p - n, next - n, next, p);
        if ((i === 0 || i === sections.length - 1) && j >= 2)
          mesh.i.push(p - j, p - 1, p);
      }
    });
  }
  return mesh.finish();
}
export function mount(canvas) {
  const render = createRenderer(canvas),
    batches = new Map();
  function get(o) {
    const id = o.shape + (o.glow || o.shape === "Light" ? "lit" : "matte");
    if (!batches.has(id))
      batches.set(
        id,
        new Instances(shape(o.shape, id.endsWith("lit") ? 2 : 5), limit),
      );
    return batches.get(id);
  }
  function pose(scene) {
    const { target, yaw, distance } = scene.camera;
    const pitch = Math.min(
      scene.camera.pitch,
      Math.asin(clamp((target[1] - 0.15) / distance, -1, 1)),
    );
    const m = basis(yaw, pitch);
    const eye = target.map((v, i) => v - distance * m[i + 6]);
    eye[1] = Math.max(0.15, eye[1]);
    return {
      eye,
      pitch,
      yaw,
      fov: 2 * Math.atan(Math.max(0.5, (0.44 * canvas.height) / canvas.width)),
    };
  }
  function scale(o) {
    return o.shape === "Light" ? 0.115 : o.scale;
  }
  function draw(scene, time) {
    const lights = [];
    batches.forEach((b) => b.clear());
    for (const o of scene.objects) {
      if (o.hidden) continue;
      const rgb = o.color
        .slice(1)
        .match(/../g)
        .map((p) => parseInt(p, 16) / 255);
      if (o.shape === "Light")
        lights.push({
          position: o.position,
          color: rgb.map((x) => x * o.strength),
          radius: o.scale,
        });
      get(o).add(o.position, scale(o), quat(o.rotation), [...rgb, o.strength]);
    }
    return render({
      ...pose(scene),
      night: scene.night,
      time,
      lights,
      instances: [...batches.values()].filter((b) => b.count),
    });
  }
  function pick(scene, x, y) {
    const p = pose(scene),
      dir = screenRay(p, canvas.width / canvas.height, x, y);
    let nearest = dir[1] < 0 ? Math.min(450, -p.eye[1] / dir[1]) : 450,
      id = -1;
    scene.objects.forEach((o, i) => {
      if (o.hidden) return;
      const q = quat(o.rotation);
      q[3] *= -1;
      const s = scale(o);
      const origin = rotate(
        p.eye.map((v, k) => (v - o.position[k]) / s),
        q,
      );
      const hit = raycast([get(o).mesh], origin, rotate(dir, q), nearest / s);
      if (hit && hit.distance * s >= 0.08) {
        nearest = hit.distance * s;
        id = i;
      }
    });
    return id;
  }
  function project(scene, position) {
    const p = pose(scene),
      m = basis(p.yaw, p.pitch),
      v = position.map((x, i) => x - p.eye[i]);
    const dot = (i) => v[0] * m[i] + v[1] * m[i + 1] + v[2] * m[i + 2];
    const depth = dot(6),
      factor = canvas.clientHeight / (2 * Math.tan(p.fov * 0.5) * depth);
    return [
      canvas.clientWidth / 2 + dot(0) * factor,
      canvas.clientHeight / 2 - dot(3) * factor,
      depth,
    ];
  }
  function resize() {
    const d = Math.min(
      devicePixelRatio,
      1.6,
      Math.sqrt(1500000 / (canvas.clientWidth * canvas.clientHeight)),
    );
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * d));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * d));
  }
  resize();
  return { draw, resize, pick, project, pose };
}
