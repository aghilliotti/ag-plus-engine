import { center, glider, rings } from "./course.js";

// Moving encounters sit halfway between the fixed gates. Rendering and swept
// crossings evaluate the same trajectory, independent of display refresh.
export const stormCells = rings.slice(0, -1).map(([, , z], i) => {
  const plane = z - 17.5;
  const [x, y] = center(plane);
  return {
    x,
    y,
    z: plane,
    side: i % 3 === 1 || i % 5 === 0 ? 1 : -1,
    phase: i * 2.37,
    rate: 1.1 + i * 0.045,
  };
});
export function encounter(cell, time) {
  const { x, y, z, side, phase, rate } = cell;
  const wave = phase + time * rate;
  return [
    [
      x + side * (1.9 * Math.sin(wave) - 0.85),
      y + 1.5 * Math.cos(wave * 0.82),
      z,
      2.25,
    ],
    [x + side * 4.65, y + 1.3 * Math.sin(wave * 0.65), z, 1.95],
  ];
}

export function stormRun() {
  const base = glider();
  let health = 3,
    collected = 0,
    chain = 0,
    bonus = 0,
    cursor = 0,
    age = 10,
    message = "",
    warning = false;
  let current = base.state();
  function notify(text, harm = false) {
    message = text;
    age = 0;
    warning = harm;
  }
  function damage(label) {
    health--;
    chain = 0;
    notify(label + "  −1 shield", true);
  }
  function state() {
    const s = {
      ...current,
      storm: true,
      health,
      collected,
      chain,
      cursor,
      bonus,
      points: current.points + bonus,
      failed: health === 0,
    };
    if (age < 0.65)
      Object.assign(s, { event: message, eventAge: age, warning });
    if (!health) Object.assign(s, { speed: 0, boost: 0, won: false });
    return s;
  }
  function advance(dt, h, v, power, assist) {
    if (!Number.isFinite(dt) || dt < 0 || dt > 1)
      throw RangeError("Invalid timestep");
    const steps = Math.ceil(dt * 120);
    for (let j = 0; j < steps && health && !current.won; j++) {
      const prev = current;
      current = base.advance(dt / steps, h, v, power, assist);
      age += dt / steps;
      if (current.next !== prev.next && current.hits === prev.hits)
        damage("Missed gate");
      const cell = stormCells[cursor];
      if (!cell || current.eye[2] > cell.z) continue;
      const u = (prev.eye[2] - cell.z) / (prev.eye[2] - current.eye[2]);
      const cross = (a, b) => a + (b - a) * u;
      const [bolt, crystal] = encounter(cell, cross(prev.time, current.time));
      const x = cross(prev.eye[0], current.eye[0]),
        y = cross(prev.eye[1], current.eye[1]);
      const inside = ([cx, cy, , radius]) =>
        Math.hypot(x - cx, y - cy) <= radius;
      cursor++;
      if (inside(bolt)) damage("Storm strike");
      else if (inside(crystal)) {
        const repair = health < 3;
        health = Math.min(3, health + 1);
        collected++;
        chain++;
        const gain = 250 * Math.min(chain, 5);
        bonus += gain;
        notify(
          (repair ? "Shield restored" : "Crystal ×" + chain) + "  +" + gain,
        );
      } else chain = 0;
    }
    return state();
  }
  return { state, advance };
}
