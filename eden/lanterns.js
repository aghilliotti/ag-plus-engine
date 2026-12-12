import { RigidWorld } from "../src/rigid-world.js";
import { walls } from "./tide.js";
import { surfaceBuffer } from "../src/radiance.js";

// Moorings are soft springs, leaving a navigable channel down the middle.
// The inner pair catches a dash from spawn. Further pairs mark side channels.
const moorings = [
  [-1.65, 14.41],
  [1.8, 13.94],
  [-0.52, 12.58],
  [0.62, 11.76],
  [-3.32, 5],
  [3.7, 2],
  [-15, 10],
  [15, 9],
  [-14.9, -6],
  [15.2, -8],
  [-3.4, -13],
  [3.4, -13],
];
export const lanternCount = moorings.length;
const dt = 1 / 60;
const level = 0.09;

export function createLanterns() {
  const world = new RigidWorld({
    gravity: [0, 0, 0],
    fixedStep: dt,
    iterations: 4,
  });
  walls.forEach(({ x, z, w, d }, i) =>
    world.add({
      id: "pier" + i,
      shape: "box",
      mass: 0,
      halfExtents: [w / 2, 2, d / 2],
      position: [x, 0, z],
      restitution: 0.38,
    }),
  );
  const lights = new Float32Array(4 * lanternCount);
  const rotations = new Float32Array(lights.length);
  const ids = moorings.map(([x, z], i) => {
    const id = "lamp" + i;
    world.add({
      id,
      shape: "sphere",
      radius: 0.39,
      position: [x, level, z],
      restitution: 0.33,
      friction: 0.06,
    });
    lights.set([x, level, z, 0], 4 * i);
    rotations[4 * i + 3] = 1;
    return id;
  });
  let clock = 0,
    carry = 0,
    px = 0,
    pz = 19,
    previousX = px,
    previousZ = pz;
  function tick(x, z) {
    clock += dt;
    // The race controller owns the trajectory. A heavy proxy passes its
    // momentum to the floats without affecting route times or wall slides.
    world.add({
      id: "wake",
      shape: "sphere",
      radius: 0.7,
      mass: 20,
      position: [px, level, pz],
      velocity: [(x - px) / dt, 0, (z - pz) / dt],
      friction: 0.02,
      restitution: 0.17,
    });
    px = x;
    pz = z;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const {
        position: [a, y, b],
        velocity: [u, v, w],
        angularVelocity,
        rotation: [qx, qy, qz, qw],
      } = world.get(id);
      const [mx, mz] = moorings[i];
      const phase = clock * 1.93 + i * 2.4;
      const drag = 1 + dt * (1.52 + 0.48 * Math.hypot(u, w));
      // Damped buoyancy plus righting torque (current up cross world up).
      const upX = 2 * (qx * qy - qw * qz),
        upZ = 2 * (qy * qz + qw * qx);
      const [rx, ry, rz] = angularVelocity;
      world.setVelocity(
        id,
        [
          (u + dt * (1.35 * (mx - a) + 0.4 * Math.sin(0.56 * phase))) / drag,
          (v + dt * 72 * (level + 0.044 * Math.sin(phase) - y)) / (1 + dt * 7),
          (w + dt * (1.35 * (mz - b) + 0.36 * Math.cos(0.7 * phase))) / drag,
        ],
        [
          (rx + dt * (-52 * upZ + 2.1 * Math.sin(phase) + 4 * w)) /
            (1 + dt * 7),
          ry / (1 + dt * 3),
          (rz + dt * (52 * upX + 1.6 * Math.cos(phase) - 4 * u)) / (1 + dt * 7),
        ],
      );
    }
    world.step(dt);
    world.remove("wake");
    ids.forEach((id, i) => {
      const { position, velocity, rotation } = world.get(id);
      lights.set(position, 4 * i);
      lights[4 * i + 3] = Math.min(1, Math.hypot(...velocity) * 0.25);
      rotations.set(rotation, 4 * i);
    });
  }
  function advance(elapsed, { x, z }) {
    if (!elapsed) return;
    carry += elapsed;
    while (carry >= dt - 1e-10) {
      // Interpolate across slow frames instead of teleporting the proxy.
      const f = Math.min(1, 1 - (carry - dt) / elapsed);
      tick(previousX + (x - previousX) * f, previousZ + (z - previousZ) * f);
      carry -= dt;
    }
    previousX = x;
    previousZ = z;
  }
  return { lights, rotations, advance };
}

// Lathed enamel hull and gilded rings around a ribbed paper lantern.
// All floats share one instanced mesh in both the main and reflected pass.
export function lanternMesh() {
  const { tri, finish } = surfaceBuffer();
  const gold = [0.85, 0.36, 0.049],
    enamel = [0.016, 0.1, 0.115],
    paper = [1, 0.36, 0.048];
  function frustum(r, y, R, Y, tint, n = 16) {
    const point = (i, r, y) => {
      const a = (i * 2 * Math.PI) / n;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      const l = Math.hypot(Y - y, R - r);
      const normal = [
        (Math.cos(a) * (Y - y)) / l,
        (r - R) / l,
        (Math.sin(a) * (Y - y)) / l,
      ];
      const vertex = (i, r, y) => [...point(i, r, y), ...normal, ...tint];
      const A = vertex(i, r, y),
        B = vertex(i, R, Y),
        C = vertex(i + 1, R, Y),
        D = vertex(i + 1, r, y);
      if (R) tri(A, B, C, 29);
      if (r) tri(C, D, A, 29);
    }
  }
  frustum(0.23, -0.21, 0.39, 0.003, enamel);
  frustum(0.39, 0.003, 0.4, 0.04, gold);
  frustum(0.4, 0.04, 0.23, 0.086, enamel);
  frustum(0.23, 0.086, 0.2, 0.12, gold);
  frustum(0.2, 0.12, 0.215, 0.38, paper);
  frustum(0.215, 0.38, 0.22, 0.405, gold);
  frustum(0.22, 0.405, 0.28, 0.42, enamel);
  frustum(0.28, 0.42, 0.285, 0.44, gold);
  frustum(0.285, 0.44, 0.065, 0.55, enamel);
  frustum(0.065, 0.55, 0, 0.66, gold);
  return finish();
}
