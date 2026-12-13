import { ferryArt } from "./ferry-art.js";
import { launchPoint } from "./kite.js";
import { sites, cliff } from "./voyage.js";

const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
const turn = (a) => [0, sin(a * 0.5), 0, cos(a * 0.5)];
const roll = (a) => [0, 0, sin(a * 0.5), cos(a * 0.5)];
const tilt = (a) => [sin(a * 0.5), 0, 0, cos(a * 0.5)];
const dye = (color, emissive = [0, 0, 0]) => ({ color, emissive });
const gold = dye([1, 0.54, 0.045], [0.25, 0.075, 0]),
  sun = dye([1, 0.87, 0.32], [2, 1, 0.1]);
const jade = dye([0.015, 0.17, 0.19]),
  stone = dye([0.76, 0.58, 0.38]),
  dark = dye([0.024, 0.035, 0.06]);
const white = dye([1, 0.88, 0.54]),
  russet = dye([0.37, 0.023, 0.008]),
  turquoise = dye([0.02, 0.95, 0.79], [0, 0.35, 0.26]);
const hues = {
  port: gold,
  wind: turquoise,
  shell: dye([1, 0.16, 0.08], [0.44, 0.04, 0]),
  pearl: white,
  crown: sun,
  isle: jade,
};

// Flat-shaded frustum, centered on local Y. The skirt, lantern cap and straw hat
// share this mesh, varying their silhouette through the per-instance transform.
function bell() {
  const pos = [],
    idx = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6,
      b = a + PI / 6;
    const bottom = (t) => [0.5 * cos(t), -0.5, 0.5 * sin(t)],
      top = (t) => [0.18 * cos(t), 0.5, 0.18 * sin(t)];
    const n = pos.length / 3;
    pos.push(
      ...bottom(a),
      ...top(a),
      ...top(b),
      ...bottom(b),
      0,
      0.5,
      0,
      0,
      -0.5,
      0,
    );
    idx.push(
      n,
      n + 1,
      n + 2,
      n,
      n + 2,
      n + 3,
      n + 4,
      n + 2,
      n + 1,
      n + 5,
      n,
      n + 3,
    );
  }
  return { positions: new Float32Array(pos), indices: new Uint16Array(idx) };
}
export function dress(scene, world, { boxGeometry, sphereGeometry }) {
  const box = boxGeometry(),
    ball = sphereGeometry(0.5, 8),
    cone = bell();
  let serial = 0;
  function put(parent, position, scale, material, mesh = box, rotation) {
    const id = "j" + serial++;
    scene.add({
      id,
      ...(parent && { parent }),
      position,
      scale,
      ...(rotation && { rotation }),
      mesh,
      material,
    });
    return id;
  }
  function group(position) {
    const id = "journey" + serial++;
    scene.add({ id, position });
    return id;
  }
  const tower = group([cliff.x, world.height(cliff.x, cliff.z), cliff.z]);
  const ledges = [];
  for (const [i, x] of cliff.holds.entries()) {
    put(tower, [0, i + 0.5, -1.8], [3.43, 0.98, 2.2], i % 2 ? jade : dark);
    ledges.push(put(tower, [x, i + 0.9, -0.4], [1.1, 0.2, 1.21], gold));
    for (const side of [-1, 1])
      put(tower, [side * 1.65, i + 0.5, -0.76], [0.18, 0.95, 0.36], stone);
  }
  const prize = put(
    tower,
    [0, 9, -1],
    [0.68, 0.68, 0.68],
    sun,
    box,
    roll(PI / 4),
  );
  const gems = [],
    lanterns = [];
  for (const [key, { x, z }] of Object.entries(sites)) {
    const anchor = group([x, world.height(x, z), z]),
      paint = hues[key];
    // Each shrine has a compass rose with a path of laid stones.
    for (let i = 0; i < 16; i++) {
      const a = (PI * i) / 8;
      put(
        anchor,
        [1.94 * sin(a), 0.025, 1.94 * cos(a)],
        [0.62, 0.07, i % 4 ? 0.35 : 0.63],
        i % 4 ? stone : gold,
        box,
        turn(a),
      );
    }
    for (let i = 0; i < 4; i++) {
      const z = 2.91 + i * 0.98;
      put(
        anchor,
        [0.15 * sin(i * 3.2), 0.035, z],
        [1.36, 0.072, 0.69],
        stone,
        box,
        turn(0.09 * cos(i * 4)),
      );
      put(
        anchor,
        [0.11 * sin(i * 3.2), 0.08, z],
        [0.24, 0.02, 0.24],
        jade,
        box,
        turn(PI / 4),
      );
    }
    if (key === "port") {
      // Side lanterns leave the departure route and chase camera clear.
      for (const side of [-1, 1]) {
        const l = side * 3;
        put(anchor, [l, 0.24, 0], [1, 0.52, 1], jade, cone);
        for (const h of [0.48, 1.93, 2.21])
          put(anchor, [l, h, 0], [0.31, 0.105, 0.31], gold);
        put(anchor, [l, 1.4, 0], [0.18, 3.8, 0.18], jade);
        put(anchor, [l, 2.5, 0], [0.68, 0.85, 0.68], gold, ball);
        put(anchor, [l, 3, 0], [0.85, 0.31, 0.85], jade, cone);
        put(anchor, [l, 3.22, 0], [0.22, 0.25, 0.22], sun, ball);
        put(
          anchor,
          [l + side * 0.58, 2, 0],
          [1, 0.52, 0.06],
          russet,
          box,
          roll(side * -0.17),
        );
      }
      for (let i = 0; i < 48; i++) {
        const lamp = put(
          anchor,
          [0, 0, 0],
          [0.4, 0.55, 0.4],
          i % 3 ? sun : gold,
          ball,
        );
        lanterns.push(lamp);
        scene.set(lamp, { visible: false });
      }
      continue;
    }
    const size = key === "crown" ? 1.65 : key === "isle" ? 0.52 : 1;
    for (const side of [-1, 1]) {
      const h = 3.7 * size,
        u = side * 2.6;
      for (const [y, w, t, mat] of [
        [h / 2, 0.52, h, jade],
        [h, 0.84, 0.4, stone],
        [0.15, 1, 0.5, stone],
        [h - 0.42, 0.6, 0.14, gold],
        [0.6, 0.63, 0.12, gold],
      ]) {
        put(anchor, [u, y, -0.9], [w, t, w], mat);
      }
      put(anchor, [u, h + 0.44, -0.9], [0.84, 0.62, 0.84], paint, cone);
      put(
        anchor,
        [u + side * 0.97, h * 0.29, -0.9],
        [0.58, h * 0.58, 0.58],
        stone,
      );
    }
    if (key === "isle") continue;
    // Raised fan of shells, stairs to the crown, and bent wind vanes.
    if (key === "shell" || key === "pearl") {
      for (let i = -4; i <= 4; i++) {
        put(
          anchor,
          [0.65 * i, 3.92 - 0.1 * i * i, -1.4],
          [0.32, 1.42, 0.31],
          paint,
          cone,
          roll(-0.23 * i),
        );
      }
    } else if (key === "crown") {
      for (const side of [-1, 1]) {
        for (let i = 1; i <= 3; i++) {
          put(
            anchor,
            [side * (2.6 + i * 0.89), 2.8 - i * 0.62, -2],
            [0.7, 5.6 - 1.24 * i, 0.85],
            jade,
          );
          put(
            anchor,
            [side * (2.6 + i * 0.89), 5.6 - 1.24 * i, -2],
            [0.85, 0.4, 0.96],
            gold,
          );
        }
      }
      put(anchor, [0, 6, -0.9], [6.2, 0.31, 0.7], gold);
      put(anchor, [0, 6.42, -0.9], [5.8, 0.53, 0.7], jade);
    } else {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          put(
            anchor,
            [side * (3.36 + i * 0.4), 2.1 + i * 0.81, -1],
            [1.6 + i * 0.85, 0.22, 0.38],
            paint,
            box,
            roll(side * 0.24),
          );
      }
    }
    put(anchor, [0, 0.25, -1], [2, 0.6, 2], jade, cone);
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10;
      put(
        anchor,
        [1.77 * sin(a), 2.55 + 1.77 * cos(a), -1],
        [0.48, i % 5 === 0 ? 0.44 : 0.125, 0.22],
        i % 5 === 0 ? paint : gold,
        box,
        roll(-a),
      );
    }
    const crystal = put(
      anchor,
      [0, 2.55, -1],
      [0.86, 0.86, 0.86],
      paint,
      box,
      roll(PI / 4),
    );
    const beam = put(anchor, [0, 6, -1], [0.046, 6, 0.046], paint);
    gems.push({ key, crystal, beam, lit: false });
  }
  function pilgrim(color) {
    const id = group([0, 0, 0]),
      robe = dye(color);
    const wings = [],
      feet = [];
    put(id, [0, 0.84, 0], [1.08, 1.1, 0.85], robe, cone);
    put(id, [0, 1.4, 0], [0.72, 0.72, 0.72], dark, ball);
    put(id, [0, 1.16, 0], [0.75, 0.23, 0.7], white, ball);
    put(id, [0, 1.66, 0], [1.54, 0.42, 1.54], gold, cone);
    put(id, [0, 1.89, 0], [0.35, 0.12, 0.35], russet, cone);
    put(id, [0, 0.8, 0.33], [0.28, 0.28, 0.09], sun, box, roll(PI / 4));
    for (const side of [-1, 1]) {
      put(id, [side * 0.14, 1.42, -0.32], [0.07, 0.12, 0.06], sun, ball);
      feet.push(put(id, [side * 0.19, 0.2, 0], [0.19, 0.44, 0.23], dark));
      wings.push(put(id, [side * 0.53, 1, 0], [0.36, 0.66, 0.57], robe, cone));
    }
    const star = put(
      id,
      [0, 2.55, 0],
      [0.34, 0.34, 0.34],
      sun,
      box,
      roll(PI / 4),
    );
    scene.set(star, { visible: false });
    let carried = false,
      boosted = false;
    return {
      id,
      move({ x, y, z, yaw }, time, mode = {}, light = false) {
        scene.set(id, { position: [x, y, z], rotation: turn(yaw) });
        const boost = mode.flying
          ? mode.beacon
            ? turquoise
            : mode.laurel
              ? gold
              : null
          : null;
        if (boost !== boosted) {
          for (const id of wings) scene.set(id, { material: boost || robe });
          boosted = boost;
        }
        if (carried !== light) {
          carried = light;
          scene.set(star, { visible: light });
        }
        for (let i = 0; i < 2; i++) {
          const side = i * 2 - 1;
          if (mode.rung !== undefined) {
            const reach =
              side * (mode.moving ? sin(time * 9) : mode.rung % 2 ? 1 : -1);
            scene.set(feet[i], {
              position: [side * 0.23, 0.34 - reach * 0.14, -0.14],
              rotation: tilt(-0.35),
            });
            scene.set(wings[i], {
              position: [side * 0.44, 1.14 + reach * 0.27, -0.26],
              scale: [0.34, 0.94, 0.35],
              rotation: tilt(-0.86),
            });
            continue;
          }
          const angle =
            mode.moving && !mode.flying ? side * sin(time * 12) * 0.68 : 0;
          scene.set(feet[i], {
            position: [side * 0.19, 0.21, 0.2 * angle],
            rotation: tilt(-angle),
          });
          const spread = mode.flying
            ? 1.5 + 0.14 * sin(time * 8)
            : mode.swimming
              ? 1 + 0.24 * sin(time * 7)
              : 0.28;
          scene.set(wings[i], {
            position: [side * (mode.flying ? 1.18 : 0.53), 1, 0],
            scale: mode.flying ? [0.46, 1.88, 0.94] : [0.36, 0.66, 0.57],
            rotation: roll(side * spread),
          });
        }
      },
    };
  }
  const dock = group([
    launchPoint.x,
    world.height(launchPoint.x, launchPoint.z),
    launchPoint.z,
  ]);
  put(dock, [0, 1.6, 0], [0.09, 3.2, 0.09], jade);
  put(dock, [0, 3.22, 0], [1.02, 1.02, 0.22], gold, box, roll(PI / 4));
  put(dock, [0, 3.22, 0.12], [0.55, 0.55, 0.12], turquoise, box, roll(PI / 4));
  for (let i = 0; i < 3; i++)
    put(
      dock,
      [0.28, 0.89 + i * 0.6, 0],
      [0.51, 0.31, 0.12],
      russet,
      box,
      roll(0.19),
    );
  // Reposition just two hoops as each gate is crossed. The first is lit,
  // the second shows the turn beyond it. The ghost is a translucent kite.
  const racer = group([0, 0, 0]);
  scene.set(racer, { visible: false });
  const kite = { ...turquoise, opacity: 0.47, alphaMode: "BLEND" };
  put(racer, [0, 0.92, 0], [0.66, 0.66, 0.66], kite, box, roll(PI / 4));
  for (const sign of [-1, 1]) {
    put(
      racer,
      [sign * 0.87, 0.94, 0],
      [1.33, 0.16, 0.7],
      kite,
      box,
      roll(sign * 0.22),
    );
    put(racer, [sign * 0.21, 0.96, 0.95], [0.07, 0.07, 1.76], kite);
  }
  const hoops = [0, 1].map((preview) => {
    const id = group([0, 0, 0]);
    scene.set(id, { visible: false });
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12;
      if (preview && i % 2) continue;
      put(
        id,
        [2.65 * sin(a), 2.65 * cos(a), 0],
        [0.655, i % 6 ? 0.155 : 0.36, 0.22],
        preview ? turquoise : i % 3 ? gold : sun,
        box,
        roll(-a),
      );
    }
    if (!preview)
      for (const sign of [-1, 1])
        put(
          id,
          [sign * 0.21, 3.49, 0],
          [0.72, 0.23, 0.2],
          sun,
          box,
          roll(sign * 0.72),
        );
    return id;
  });
  let lastGate,
    ghostVisible = false;
  function showCourse(mode) {
    const trial = mode.trial;
    const gate = trial?.gates[trial.gate];
    if (lastGate !== gate) {
      lastGate = gate;
      for (let i = 0; i < 2; i++) {
        const point = trial?.gates[trial.gate + i];
        if (!point) {
          scene.set(hoops[i], { visible: false });
          continue;
        }
        const previous = trial.gates[trial.gate + i - 1] ?? launchPoint;
        const a = Math.atan2(point.x - previous.x, point.z - previous.z);
        scene.set(hoops[i], {
          position: [point.x, 7, point.z],
          visible: true,
          rotation: turn(a),
        });
      }
    }
    const ghost = mode.ghost;
    if (ghost)
      scene.set(racer, {
        visible: true,
        position: [ghost.x, 6, ghost.z],
        rotation: turn(ghost.yaw),
      });
    else if (ghostVisible) scene.set(racer, { visible: false });
    ghostVisible = !!ghost;
  }
  const showFerry = ferryArt(scene, world, {
    put,
    group,
    turn,
    roll,
    ball,
    box,
    cone,
    dark,
    white,
    stone,
    jade,
    russet,
    gold,
    sun,
    turquoise,
  });
  const self = pilgrim([1, 0.044, 0.012]);
  const shadow = put(
    undefined,
    [0, 0.1, 0],
    [1, 0.012, 0.6],
    { ...dark, alphaMode: "BLEND", opacity: 0.28 },
    ball,
  );
  const others = new Map();
  let launched,
    previousRung,
    previousSummit,
    behindTower = false;
  return (run, y, t, mode, neighbors) => {
    showCourse(mode);
    showFerry(run.ferry, mode.boat, t);
    // Cut away the tower while the chase camera passes through its back.
    const blocked =
      run.z < cliff.z - 1 &&
      run.z > cliff.z - 13 &&
      Math.abs(run.x - cliff.x) < 2.38;
    if (blocked !== behindTower) {
      scene.set(tower, { visible: !blocked });
      behindTower = blocked;
    }
    if (previousSummit !== run.summit || previousRung !== mode.rung) {
      previousRung = mode.rung;
      previousSummit = run.summit;
      scene.set(prize, { visible: !run.summit });
      ledges.forEach((id, i) =>
        scene.set(id, {
          material:
            i === mode.rung
              ? sun
              : i < mode.rung || run.summit
                ? turquoise
                : gold,
        }),
      );
    }
    if (run.done) {
      if (launched === undefined) {
        launched = t;
        for (const id of lanterns) scene.set(id, { visible: true });
      }
      lanterns.forEach((id, i) => {
        const a = i * 2.4,
          age = (t - launched + i * 0.51) % 24,
          r = 3 + age * 0.58;
        scene.set(id, {
          position: [
            sin(a) * r + 0.29 * sin(age),
            1 + age * 0.71,
            cos(a) * r - 5,
          ],
        });
      });
    } else if (launched !== undefined) {
      for (const id of lanterns) scene.set(id, { visible: false });
      launched = undefined;
    }
    self.move({ ...run, y }, t, mode, !run.done && run.route.includes("crown"));
    scene.set(shadow, {
      position: [run.x, world.height(run.x, run.z) + 0.055, run.z],
    });
    for (const { key, crystal, beam } of gems) {
      const lit = run.route.includes(key);
      scene.set(crystal, {
        position: [0, 2.55 + 0.25 * sin(t * 2), -1],
        rotation: roll(PI / 4 + t * 0.5),
        material: lit ? sun : hues[key],
      });
      scene.set(beam, { visible: !lit });
    }
    for (const [id, peer] of others) {
      if (!neighbors.some((n) => n.id === id)) {
        scene.remove(peer.id);
        others.delete(id);
      }
    }
    for (const p of neighbors) {
      if (!others.has(p.id)) others.set(p.id, pilgrim(p.color));
      others.get(p.id).move(p, t);
    }
  };
}
