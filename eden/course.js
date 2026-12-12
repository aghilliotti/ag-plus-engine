// 630 m course. The center line is shared by scenery, navigation and control.
export const rings = [
  [0, 13, -50],
  [7, 11, -85],
  [18, 8, -120],
  [23, 12, -155],
  [17, 18, -190],
  [3, 23, -225],
  [-11, 21, -260],
  [-20, 14, -295],
  [-18, 8, -330],
  [-6, 6, -365],
  [10, 10, -400],
  [19, 17, -435],
  [14, 21, -470],
  [1, 16, -505],
  [-14, 10, -540],
  [-21, 12, -575],
  [-14, 19, -610],
  [0, 24, -645],
];
const axis = [[0, 13, -15], ...rings];
export function center(z) {
  const t = Math.max(0, Math.min(rings.length, (-z - 15) / 35));
  const i = Math.min(rings.length - 1, Math.floor(t)),
    u = t - i;
  return [0, 1].map((k) => axis[i][k] * (1 - u) + axis[i + 1][k] * u);
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
// At most one gate can be crossed per substep. Test the exact intersection,
// so boosting past a ring is scored the same at 30 and 120 fps.
export function glider() {
  let x = 0,
    y = 13,
    z = -15,
    vx = 0,
    vy = 0,
    speed = 0,
    time = -2,
    next = 0,
    hits = 0,
    combo = 0,
    peak = 0,
    points = 0,
    energy = 1,
    boost = 0,
    bank = 0,
    won = false,
    event = "",
    eventAge = 1;
  function step(dt, h, v, power, assist) {
    if (won) return;
    if (time < 0) {
      time += dt;
      dt = Math.max(0, time);
      if (!dt) return;
      time = 0;
    }
    time += dt;
    eventAge += dt;
    const thrust = power && energy > 0;
    boost += ((thrust ? 1 : 0) - boost) * (1 - Math.exp(-dt * 7));
    energy = clamp(energy + dt * (thrust ? -0.36 : power ? 0 : 0.034), 0, 1);
    const pace = 18 + boost * 13 + Math.min(3, combo * 0.55);
    speed += (pace - speed) * (1 - Math.exp(-dt * 3.7));
    const [tx, ty, tz] = rings[next],
      dist = z - tz;
    // Optional magnetic steering only engages near a target, allowing a miss.
    const magnet = assist ? clamp((23 - dist) / 13, 0, 1) : 0;
    const follow = (error, input, limit) =>
      clamp(
        input * limit +
          magnet * (1 - Math.abs(input)) * clamp(error * 2, -8, 8),
        -limit,
        limit,
      );
    const response = 1 - Math.exp(-dt * 8);
    vx += (follow(tx - x, h, 20 + boost * 5) - vx) * response;
    vy += (follow(ty - y, v, 14 + boost * 4) - vy) * response;
    bank += (-vx * 0.014 - bank) * (1 - Math.exp(-dt * 5));
    const prevX = x,
      prevY = y;
    z -= speed * dt;
    const [cx, cy] = center(z);
    x = clamp(x + dt * vx, cx - 10, cx + 10);
    y = clamp(y + dt * vy, Math.max(2.5, cy - 7), cy + 7);
    if (z > tz) return;
    const along = dist / (dt * speed);
    const offset = Math.hypot(
      prevX + (x - prevX) * along - tx,
      prevY + (y - prevY) * along - ty,
    );
    eventAge = 0;
    if (offset <= 5) {
      const perfect = offset < 1.65;
      hits++;
      combo++;
      peak = Math.max(combo, peak);
      const gain =
        (perfect ? 350 : 180) +
        Math.min(combo - 1, 10) * 35 +
        Math.round(boost * 160);
      points += gain;
      energy = Math.min(1, energy + (perfect ? 0.34 : 0.18));
      event = (perfect ? "Bullseye" : "Gate") + "  +" + gain;
    } else {
      event = "Missed gate";
      combo = 0;
      speed *= 0.73;
      boost *= 0.5;
    }
    next++;
    if (next === rings.length) {
      won = true;
      time -= dt * (1 - along);
      z = tz;
      points += Math.max(
        0,
        Math.round(((37 - time) * 50 * hits) / rings.length),
      );
      speed = boost = bank = 0;
    }
  }
  function state() {
    const [ax, ay] = center(z - 26);
    return {
      eye: [x, y, z],
      yaw: Math.atan2(ax - x, 26) * 0.68,
      pitch: Math.atan2(ay - y, 26) * 0.68,
      next,
      hits,
      combo,
      peak,
      points,
      energy,
      time,
      speed,
      boost,
      bank,
      won,
      event,
      eventAge,
      elapsed: Math.max(0, time),
      flight: true,
      mask: 7,
      charge: 0,
    };
  }
  return {
    state,
    advance(dt, h = 0, v = 0, power = false, assist = true) {
      if (!Number.isFinite(dt) || dt < 0 || dt > 1)
        throw RangeError("Invalid timestep");
      if (!Number.isFinite(h) || !Number.isFinite(v))
        throw RangeError("Invalid steering");
      const n = Math.ceil(dt * 120);
      for (let i = 0; i < n; i++)
        step(dt / n, clamp(h, -1, 1), clamp(v, -1, 1), power, assist);
      return state();
    },
  };
}
