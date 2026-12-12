import { Simulation, spring } from "../src/simulation.js";
export const gates = [
  0, -1.7, 1.8, 0.4, -2.4, 2.1, -1.6, 0, 2.35, -2.25, 0,
].map((x, i) => [x, 3.8, 8 + 5 * i]);
const clamp = (x) => Math.max(-3.25, Math.min(3.25, x));
export const ticks = 1200;
export class Run {
  x = 0;
  v = 0;
  target = 0;
  z = 0;
  index = 0;
  score = 0;
  chain = 0;
  hits = 0;
  events = [];
  constructor(playback = null) {
    this.sim = new Simulation(
      (input, dt, tick) => {
        const oldX = this.x,
          oldZ = this.z;
        this.target = clamp(input * 3.25);
        [this.x, this.v] = spring(this.x, this.v, this.target, 15, dt);
        this.z = (tick + 1) / 20;
        const gate = gates[this.index];
        if (!gate || this.z < gate[2]) return;
        // Intersect the swept center with the gate plane.
        const x = oldX + ((this.x - oldX) * (gate[2] - oldZ)) / (this.z - oldZ);
        const offset = Math.abs(x - gate[0]),
          hit = offset <= 1.1,
          perfect = offset < 0.32;
        this.chain = hit ? this.chain + 1 : 0;
        if (hit) this.hits++;
        const bonus = hit
          ? 100 + 25 * (this.chain - 1) + (perfect ? 50 : 0)
          : 0;
        this.score += bonus;
        this.events.push({ tick: tick + 1, gate, hit, bonus, perfect });
        this.index++;
      },
      { capacity: ticks, playback },
    );
  }
  advance(dt, axis = 0, pointer = null) {
    this.sim.advance(
      dt,
      () => clamp(pointer ?? this.target + axis * 0.105) / 3.25,
    );
  }
  get time() {
    return this.sim.tick / 60;
  }
  pose() {
    const eye = [this.x * 0.82, 4.86, this.z - 4.6];
    return {
      eye,
      pitch: -0.073,
      yaw: 0,
      night: Number(eye[2] > 44 + 0.17 * eye[0]),
      time: this.time,
    };
  }
}
