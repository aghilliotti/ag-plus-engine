import { createFlightMotor } from "../src/flight-motor.js";
import { river, height } from "./terrain.js";

const altitude = (x, z) => Math.max(0, height(x, z));
const startZ = -3420;
const checkpoints = [-2890, -2180, -1470, -750, 15, 720].map((z, i) => {
  const x = river(z) * 0.84 + (i % 2 ? 65 : -35);
  return [x, Math.max(130, altitude(x, z) + 100), z];
});

// Check proximity to the segment, so the result holds on a slow frame.
function distance(a, b, target) {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
  const u = target[0] - a[0], v = target[1] - a[1], w = target[2] - a[2];
  const dot = x * u + y * v + z * w;
  const t = Math.min(1, Math.max(0, dot / (x*x + y*y + z*z || 1)));
  return Math.hypot(u - x*t, v - y*t, w - z*t);
}

export function alpineRun() {
  const motor = createFlightMotor({
    heightAt: altitude,
    initial: [river(startZ)*0.78, 140, startZ],
    ceiling: 2300,
    bounds: [-3890,-3890,3890,3890], speed: 104, clearance: 76,
  });
  let next = 0, done = null;
  function advance(dt, controls) {
    const from = motor.state().eye;
    const frame = motor.advance(dt, controls);
    if (next < checkpoints.length && distance(from, frame.eye, checkpoints[next]) <= 142) {
      next++;
      if (next === checkpoints.length) done = frame.time;
    }
    return frame;
  }
  function target() {
    return { count: next, total: checkpoints.length, time: done,
      point: checkpoints[next]?.slice() ?? null };
  }
  function reset() {
    next = 0;
    done = null;
    motor.reset();
  }
  return { advance, state: motor.state, look: motor.look, target, reset };
}
