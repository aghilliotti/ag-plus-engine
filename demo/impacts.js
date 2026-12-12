import { raycast, screenRay } from "../src/picking.js";
export function pick(chunks, state, aspect, u, v) {
  const d = screenRay(state, aspect, u, v),
    o = state.eye;
  const at = (t) => o.map((x, i) => x + d[i] * t);
  const water = d[1] < 0 ? -o[1] / d[1] : Infinity;
  const gate = (44 + 0.17 * o[0] - o[2]) / (d[2] - 0.17 * d[0]);
  const [x, y] = at(gate);
  const portal = gate > 0.08 && Math.hypot(x, y - 10) < 8.72 ? gate : Infinity;
  const max = Math.min(water, portal, 450);
  const hit = raycast(chunks, o, d, max);
  if (hit) return { ...hit, type: hit.material >= 2 ? "portal" : "rock" };
  if (max === water)
    return { type: "water", point: at(water), normal: [0, 1, 0] };
  if (max === portal)
    return { type: "portal", point: at(portal), normal: [0.17, 0, -1] };
  return { type: "sky", point: at(35), normal: d.map((q) => -q) };
}
export const kinds = { water: 0, rock: 1, portal: 2, sky: 3 };
export class Impacts {
  events = [];
  push(hit, time) {
    this.events.push({ ...hit, kind: kinds[hit.type], start: time });
    if (this.events.length > 6) this.events.shift();
  }
  sample(t) {
    this.events = this.events.filter((e) => t - e.start < 2.6 && t >= e.start);
    return this.events;
  }
}
