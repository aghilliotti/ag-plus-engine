// Terrain-following arcade flight. Y is up, with yaw zero facing positive Z.
// Integrate fixed ticks so holding the same controls is independent of display Hz.
const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
const finite = Number.isFinite;
export function createFlightMotor({
  heightAt, ceiling = Number.MAX_VALUE, initial = [0, 120, 0], yaw = 0, pitch = 0,
  bounds = [-4096, -4096, 4096, 4096], clearance = 48, speed = 90,
} = {}) {
  if (typeof heightAt !== "function") throw TypeError("Expected heightAt");
  if (!initial || initial.length !== 3 || !bounds || bounds.length !== 4 ||
      ![...initial, ...bounds, yaw, pitch, clearance, speed, ceiling].every(finite) ||
      speed <= 0 || speed > 2000 || clearance < 0 ||
      bounds[0] >= bounds[2] || bounds[1] >= bounds[3])
    throw RangeError("Invalid flight volume");
  const [west, south, east, north] = bounds;
  const spawn = [...initial];
  let x, y, z, heading, elevation, velocity, remainder, ticks;
  function floor(xx, zz) {
    const ground = heightAt(xx, zz);
    if (!finite(ground)) throw RangeError("Expected finite terrain height");
    return ground + clearance;
  }
  function reset() {
    x = clamp(spawn[0], west, east);
    z = clamp(spawn[2], south, north);
    y = Math.max(floor(x, z), Math.min(ceiling, spawn[1]));
    heading = yaw % (2 * Math.PI);
    elevation = clamp(pitch, -1.2, 1.2);
    velocity = speed;
    remainder = ticks = 0;
  }
  function look(turn, climb) {
    if (!finite(turn) || !finite(climb)) throw RangeError("Invalid flight rotation");
    heading = (heading + turn) % (2 * Math.PI);
    elevation = clamp(elevation + climb, -1.2, 1.2);
  }
  function state() {
    return { eye: [x, y, z], yaw: heading, pitch: elevation,
      speed: velocity, time: ticks / 60 };
  }
  function advance(seconds, { turn = 0, climb = 0, throttle = 0 } = {}) {
    if (![seconds, turn, climb, throttle].every(finite) || seconds < 0)
      throw RangeError("Invalid flight input");
    const dr = clamp(turn, -1, 1) * 1.24 / 60;
    const dp = clamp(climb, -1, 1) * 0.74 / 60;
    const target = speed * (1 + clamp(throttle, -1, 1) * (throttle < 0 ? 1 : 0.85));
    // Stop a long stall or suspended tab from teleporting across the map.
    remainder += Math.min(seconds, 0.25) * 60;
    while (remainder >= 1 - 1e-9) {
      look(dr, dp);
      velocity += (target - velocity) * (1 - Math.exp(-3.5 / 60));
      const dx = Math.sin(heading) * Math.cos(elevation) * velocity;
      const dz = Math.cos(heading) * Math.cos(elevation) * velocity;
      const nextX = clamp(x + dx / 60, west, east);
      const nextZ = clamp(z + dz / 60, south, north);
      const surface = floor(nextX, nextZ);
      // Ease into an ascent before crossing the ridge. The current floor
      // remains authoritative for sharp rises that the lookahead misses.
      const ahead = floor(clamp(nextX + dx * 0.82, west, east),
                          clamp(nextZ + dz * 0.82, south, north));
      const predicted = y + Math.sin(elevation) * velocity / 60;
      // In a tight valley terrain clearance takes priority over the ceiling.
      const ascent = predicted + Math.max(0, ahead - predicted) * 0.06;
      y = Math.max(surface, Math.min(ceiling, ascent));
      x = nextX;
      z = nextZ;
      ticks++;
      remainder = Math.max(0, remainder - 1);
    }
    return state();
  }
  reset();
  return { look, advance, reset, state };
}
