import { arrived, channel, mooring, pier } from "./ferry.js";

// Share geometry and materials with Journey's other props. Static groups
// change only on quest milestones. The ferry is one moving transform.
export function ferryArt(scene, world, tools) {
  const {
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
  } = tools;
  const timber = { color: [0.28, 0.098, 0.034], roughness: 0.96 };
  const red = { color: [0.95, 0.053, 0.018] };
  const blue = { color: [0.04, 0.21, 0.85] };
  const shore = group([pier.x, world.height(pier.x, pier.z), pier.z]);
  function neighbor(parent, x, y, z, size, cloth) {
    put(
      parent,
      [x, y + 0.48 * size, z],
      [0.74 * size, 0.9 * size, 0.65 * size],
      cloth,
      cone,
    );
    put(
      parent,
      [x, y + 1.08 * size, z],
      [0.56 * size, 0.6 * size, 0.56 * size],
      dark,
      ball,
    );
    put(
      parent,
      [x, y + 1.31 * size, z],
      [0.83 * size, 0.32 * size, 0.81 * size],
      gold,
      cone,
    );
    for (const side of [-1, 1])
      put(
        parent,
        [x + side * 0.11 * size, y + 1.1 * size, z + 0.255 * size],
        [0.052 * size, 0.082 * size, 0.05 * size],
        sun,
        ball,
      );
  }
  neighbor(shore, -0.3, 0, 0.4, 0.81, blue);
  // A bell rope cut for a child. The two bowls stand beside an empty seat.
  for (const x of [-1.07, 0.15])
    put(shore, [x, 1.32, -0.42], [0.14, 2.72, 0.16], timber);
  put(shore, [-0.46, 2.7, -0.42], [1.77, 0.17, 0.28], timber);
  put(shore, [-0.46, 2.24, -0.42], [0.83, 0.7, 0.83], gold, cone);
  put(shore, [-0.46, 1.89, -0.42], [0.22, 0.27, 0.22], dark, ball);
  put(shore, [-0.46, 1.44, -0.42], [0.035, 0.83, 0.035], stone);
  put(shore, [0.99, 0.43, 0.15], [1.42, 0.13, 0.89], timber);
  for (const x of [0.55, 1.47]) {
    put(shore, [x, 0.22, 0.15], [0.12, 0.46, 0.61], timber);
    put(shore, [x, 0.58, 0.15], [0.36, 0.21, 0.36], stone, ball);
  }
  const feast = group([pier.x, world.height(pier.x, pier.z), pier.z]);
  neighbor(feast, -1.18, 0, 0.5, 1.05, russet);
  for (let i = 0; i < 6; i++)
    put(
      feast,
      [0.53 + (i % 3) * 0.45, 0.6, Math.floor(i / 3) * 0.54 - 0.12],
      [0.3, 0.18, 0.3],
      white,
      ball,
    );
  put(feast, [0.68, 0.11, 0.91], [0.25, 0.14, 0.25], gold, ball);
  put(feast, [1.17, 0.25, 0.94], [0.54, 0.53, 0.5], dark, ball);
  for (const side of [-1, 1]) {
    put(
      feast,
      [1.17 + side * 0.15, 0.48, 0.94],
      [0.16, 0.23, 0.17],
      dark,
      cone,
    );
    put(feast, [1.17 + side * 0.1, 0.29, 1.16], [0.04, 0.06, 0.04], sun, ball);
  }
  const beacons = channel.slice(1).map(({ x, z }, index) => {
    const anchor = group([x + 1.18, 0.05, z]);
    put(anchor, [0, 0.08, 0], [0.89, 0.43, 0.89], jade, ball);
    put(anchor, [0, 1.17, 0], [0.095, 2.4, 0.095], timber);
    put(anchor, [0, 2.24, 0], [0.71, 0.27, 0.71], gold, cone);
    for (let i = 0; i <= index; i++)
      put(anchor, [0, 0.47 + i * 0.18, 0], [0.14, 0.085, 0.14], white);
    return put(anchor, [0, 1.86, 0], [0.46, 0.61, 0.46], dark, ball);
  });
  const torn = group([channel[3].x, 0.4, channel[3].z]);
  for (let i = 0; i < 5; i++)
    put(
      torn,
      [0.17 * i, 1.02 - 0.13 * i, 0],
      [0.24, 1.18 - 0.11 * i, 0.09],
      i === 2 ? white : red,
      box,
      roll(-0.15),
    );
  // The trail stays in the navigable channel and can be followed without
  // the journal. It disappears when the ferry is repaired.
  const drift = group([0, 0.035, 0]);
  for (const [i, [x, z]] of [
    [-12.9, 4],
    [-12.4, 0.6],
    [-13.2, -1.9],
    [-12.7, -7],
    [-13.1, -10.8],
    [-14.4, -14.6],
    [-17.5, -16.4],
    [-20.8, -17.1],
  ].entries()) {
    put(
      drift,
      [x, 0, z],
      [0.14, 0.072, 0.76],
      timber,
      box,
      turn(0.67 * Math.sin(i * 3.61)),
    );
    if (i % 2 === 0)
      put(
        drift,
        [x + 0.28, 0.01, z + 0.2],
        [0.17, 0.06, 0.34],
        red,
        box,
        turn(0.82),
      );
  }
  put(
    torn,
    [0.29, 0.78, 0.09],
    [0.24, 0.24, 0.054],
    blue,
    box,
    roll(Math.PI / 4),
  );
  const boat = group([0, 0, 0]);
  put(boat, [0, 0.14, 0], [1.86, 0.86, 3.6], timber, ball);
  put(boat, [0, 0.44, 0], [1.48, 0.24, 2.75], stone);
  for (const side of [-1, 1]) {
    put(boat, [side * 0.73, 0.56, 0], [0.14, 0.31, 2.82], jade);
    put(boat, [side * 0.73, 0.7, 0], [0.18, 0.1, 2.88], gold);
    put(boat, [side * 0.81, 0.48, 0.49], [0.16, 0.41, 0.41], white, ball);
  }
  put(boat, [0, 0.62, -1.31], [1.27, 0.2, 0.13], jade);
  put(boat, [0, 0.62, 1.31], [1.27, 0.2, 0.13], jade);
  const broken = put(
    boat,
    [0.48, 1.22, -0.88],
    [0.12, 1.99, 0.12],
    timber,
    box,
    roll(-0.91),
  );
  const mast = "journey-ferry-mast";
  scene.add({ id: mast, parent: boat, position: [0, 0.53, -0.85] });
  put(mast, [0, 1.83, 0], [0.1, 3.72, 0.1], timber);
  put(mast, [0, 3.68, 0], [0.21, 0.32, 0.21], sun, ball);
  const canvas = "journey-ferry-canvas";
  scene.add({ id: canvas, parent: mast });
  // A scarlet lateen sail patched with a small blue star.
  for (let i = 0; i < 8; i++)
    put(
      canvas,
      [0.68 - i * 0.185, 1.2 + i * 0.134, 0],
      [0.2, 0.37 + i * 0.268, 0.085],
      i === 2 ? white : red,
    );
  for (const side of [-1, 1])
    put(
      canvas,
      [-0.34, 1.56, 0.054 * side],
      [0.38, 0.38, 0.04],
      blue,
      box,
      roll(Math.PI / 4),
    );
  const captain = "journey-ferryman";
  scene.add({ id: captain, parent: boat });
  neighbor(captain, 0.39, 0.55, 0.91, 0.67, russet);
  const wake = "journey-ferry-wake";
  scene.add({ id: wake, parent: boat });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      put(
        wake,
        [side * (0.67 + i * 0.25), 0.08, 1.1 + i * 0.64],
        [0.19 - i * 0.029, 0.062, 0.83 - i * 0.085],
        i % 2 === 0 ? white : turquoise,
        ball,
        turn(side * 0.4),
      );
    }
  }
  let raised, wakeVisible;
  let last = -1,
    wasMoving = false;
  return (stage = 0, pilot, t) => {
    if (stage !== last) {
      scene.set(feast, { visible: stage === arrived });
      scene.set(torn, { visible: stage < 2 });
      scene.set(captain, { visible: stage !== arrived });
      beacons.forEach((id, i) =>
        scene.set(id, {
          material: stage >= i + 3 ? sun : stage === i + 2 ? turquoise : dark,
        }),
      );
    }
    const moving = !!pilot && Math.hypot(pilot.vx, pilot.vz) > 1.6;
    if (wakeVisible !== moving) {
      scene.set(wake, { visible: moving });
      wakeVisible = moving;
    }
    const full = !!pilot?.sail;
    if (raised !== full) {
      scene.set(
        canvas,
        full
          ? { position: [0, 0, 0], scale: [1, 1, 1] }
          : { position: [0, 0.64, 0], scale: [1, 0.4, 1] },
      );
      raised = full;
    }
    if (stage !== last || !!pilot !== wasMoving) {
      const repaired = stage > 2 || !!pilot;
      scene.set(drift, { visible: !repaired });
      scene.set(broken, { visible: !repaired });
      scene.set(mast, { visible: repaired });
    }
    if (pilot || stage !== last || wasMoving) {
      const { x, z, yaw } = pilot ?? mooring(stage);
      scene.set(boat, {
        position: [x, pilot ? 0.035 * Math.sin(2 * t) : 0, z],
        rotation: turn(yaw ?? Math.PI * 0.7),
      });
    }
    last = stage;
    wasMoving = !!pilot;
  };
}
