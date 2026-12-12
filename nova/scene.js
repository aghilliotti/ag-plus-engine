import { random } from "../src/landscape.js";
const tau = Math.PI * 2;
export function field(count) {
  const rng = random(339),
    data = new Float32Array(count * 16);
  const gauss = () => rng() + rng() + rng() + rng() - 2;
  for (let i = 0; i < count; i++) {
    let at = i * 16;
    function record(
      x,
      y,
      z,
      flare,
      dx,
      dy,
      dz,
      rate,
      ax,
      ay,
      az,
      size,
      r,
      g,
      b,
      power,
    ) {
      data[at++] = x;
      data[at++] = y;
      data[at++] = z;
      data[at++] = flare;
      data[at++] = dx;
      data[at++] = dy;
      data[at++] = dz;
      data[at++] = rate;
      data[at++] = ax;
      data[at++] = ay;
      data[at++] = az;
      data[at++] = size;
      data[at++] = r;
      data[at++] = g;
      data[at++] = b;
      data[at++] = power;
    }
    if (rng() < 0.12) {
      const a = tau * rng(),
        m = 2 * rng() - 1,
        r = Math.sqrt(1 - m * m),
        s = rng() ** 22;
      record(
        0,
        0,
        0,
        s,
        120 * r * Math.cos(a),
        120 * m,
        120 * r * Math.sin(a),
        0.001,
        0,
        1,
        0,
        0.26 + 2.5 * s,
        0.45,
        0.68,
        1,
        0.065 + s * 0.62,
      );
      continue;
    }
    const cool = rng() < 0.61;
    const cx = cool ? -6.4 : 7.4,
      cy = cool ? -1.28 : 1.9,
      cz = cool ? -0.82 : 4.9;
    const tilt = cool ? 0.46 : -0.54,
      roll = cool ? 0.32 : -0.47;
    const radius = Math.pow(rng(), 1.42) * (cool ? 14 : 10);
    const arm = Math.floor(rng() * 3);
    const phi =
      (arm * tau) / 3 +
      (cool ? 1 : -1) * (Math.log(1 + radius) * 3.38) +
      gauss() * (0.35 + (rng() < 0.18 ? 2.4 : 0.1));
    const x = radius * Math.cos(phi),
      z = radius * Math.sin(phi),
      y = gauss() * (0.28 + 0.65 * Math.exp(-radius * 0.2) + radius * 0.026);
    const u = y * Math.cos(tilt) - z * Math.sin(tilt);
    const dx = x * Math.cos(roll) - u * Math.sin(roll),
      dy = x * Math.sin(roll) + u * Math.cos(roll),
      dz = y * Math.sin(tilt) + z * Math.cos(tilt);
    const ax = -Math.sin(roll) * Math.cos(tilt),
      ay = Math.cos(roll) * Math.cos(tilt),
      az = Math.sin(tilt);
    const haze = rng() < 0.11,
      hot = Math.exp(-radius * 0.92),
      star = rng() ** 50;
    const red = cool ? 0.07 + hot : 0.98,
      green = cool ? 0.44 + hot * 0.67 : 0.26 + hot * 0.65,
      blue = cool ? 1 : 0.085 + hot * 0.63;
    const size = haze ? 0.3 + 1.29 * rng() : 0.055 + 0.04 * rng() + star * 0.35;
    const power = haze ? 0.0025 : 0.035 + star * 0.85;
    record(
      cx,
      cy,
      cz,
      haze ? 0 : star,
      dx,
      dy,
      dz,
      (cool ? 1 : -1) * (0.07 + 0.18 / (1 + radius * 0.54)),
      ax,
      ay,
      az,
      size,
      red,
      green,
      blue,
      power,
    );
  }
  return data;
}
export function camera(
  time,
  aspect,
  yawOffset = 0,
  pitchOffset = 0,
  distance = 1,
) {
  const angle = 0.17 * Math.sin(time * 0.29) + yawOffset;
  const pitch = 0.15 * Math.sin(time * 0.27) + pitchOffset;
  const r = (32 - 19 * (0.5 - 0.5 * Math.cos(time * 0.22))) * distance;
  return {
    eye: [
      -r * Math.sin(angle) * Math.cos(pitch),
      -r * Math.sin(pitch),
      -r * Math.cos(angle) * Math.cos(pitch),
    ],
    yaw: angle,
    pitch,
    fov: 2 * Math.atan(Math.max(0.35, 0.46 / aspect)),
    time,
  };
}
