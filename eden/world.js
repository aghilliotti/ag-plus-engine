import { surfaceBuffer } from "../src/radiance.js";
import { forest } from "./forest.js";
import { rays } from "./rays.js";
import { relic } from "./relic.js";
export function height(x, z) {
  const bank =
    Math.abs(x) -
    3.55 +
    0.54 * Math.sin(z * 1.1 + x * 0.3) +
    0.3 * Math.cos(z * 1.6);
  return (
    -0.27 +
    Math.max(0, bank + 0.75) * (0.37 + 0.09 * Math.sin(x * 2 + z * 1.7)) +
    0.1 * Math.sin(x * 3 + z) * Math.cos(z * 2.6) +
    Math.max(0, -z - 15) * 0.45
  );
}
export function world() {
  let s = 4587;
  const random = () =>
    (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
  const { tri, finish } = surfaceBuffer();
  function v(x, z) {
    let y = height(x, z),
      nx = height(x - 0.04, z) - height(x + 0.04, z),
      nz = height(x, z - 0.04) - height(x, z + 0.04);
    const k = 0.6 + 0.35 * Math.cos(z * 5 - x * 2) * Math.sin(x * 4 + z * 3);
    return [x, y, z, nx, 0.08, nz, 0.054 * k, 0.105 * k, 0.052 * k];
  }
  for (let i = -38; i < 38; i++)
    for (let j = -93; j < 52; j++) {
      let x = i * 0.28,
        z = j * 0.28,
        a = v(x, z),
        b = v(x + 0.28, z),
        c = v(x + 0.28, z + 0.28),
        d = v(x, z + 0.28);
      tri(a, c, b, 0);
      tri(a, d, c, 0);
    }
  const api = { tri, height, random };
  forest(api);
  relic(api);
  rays(api);
  return finish();
}
