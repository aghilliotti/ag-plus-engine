import { test } from "node:test";
import assert from "node:assert/strict";
import { pack, visible } from "../src/sprites.js";
const quad = (x, y) => ({ x, y, w: 2, h: 2 });
test("clip offscreen rectangles while preserving painter order", () => {
  const input = pack([quad(2, 0), quad(-3, 2), quad(0, 0)]);
  const out = new Uint16Array(12);
  assert.equal(visible(input, out, 0, 0, 1, 1), 2);
  assert.deepEqual([...out], [0, 1, 2, 2, 1, 3, 8, 9, 10, 10, 9, 11]);
});
test("empty and invalid batches", () => {
  assert.equal(visible(pack([]), [], 0, 0, 2, 2), 0);
  assert.throws(() => pack([quad(0, NaN)]));
  assert.throws(() => pack([{ ...quad(0, 0), w: 0 }]));
});
test("large scenes address vertices above the 16-bit limit", () => {
  const input = pack([...Array(17000).fill(quad(1000, 1000)), quad(0, 0)]);
  const out = new Uint32Array(6);
  assert.equal(visible(input, out, 0, 0, 1, 1), 1);
  assert.equal(out[5], 68003);
});
test("translated camera agrees with rectangle intersection", () => {
  const scene = Array.from({ length: 101 }, (_, i) =>
    quad(i - 50, ((i * 113) % 17) - 8),
  );
  const out = new Uint16Array(606);
  for (let x = -40; x <= 40; x++) {
    const n = visible(pack(scene), out, x, 2, 10, 4);
    assert.equal(
      n,
      scene.filter(
        (p) =>
          p.x + 1 >= x - 10 &&
          p.x - 1 <= x + 10 &&
          p.y + 1 >= -2 &&
          p.y - 1 <= 6,
      ).length,
    );
  }
});
