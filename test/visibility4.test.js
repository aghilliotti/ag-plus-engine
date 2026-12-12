import test from "node:test";
import assert from "node:assert/strict";
import { clusterScene, visibleRanges } from "../src/visibility.js";
import { world } from "../eden/world.js";
import { islands } from "../eden/islands.js";

const view = [1, 0, 0, 0, 1, 0, 0, 0, -1];
function triangle(x, y, z, id = 1, sway = 0) {
  const vertex = [x, y, z, 0, 1, 0, 1, 1, 1, sway, id];
  return [...vertex, ...vertex, ...vertex];
}
function count(data, flip = 1, mask = 0) {
  return visibleRanges(
    clusterScene(Float32Array.from(data)).clusters,
    [0, 0, 0],
    view,
    [1, 1],
    flip,
    false,
    mask,
  ).reduce((n, r) => n + r.count, 0);
}
test("EDEN bounds include animated positions, mirrors and crossing triangles", () => {
  assert.equal(count(triangle(2.5, 0, -2)), 0);
  assert.equal(count(triangle(2.5, 0, -2, 2, 1)), 3);
  assert.equal(count(triangle(0, 2.08, -2, 7)), 3);
  assert.equal(count(triangle(0, -1, -2), -1), 0);
  assert.equal(count(triangle(0, 1, -2), -1), 3);
  const cross = triangle(20, 0, 5);
  cross[0] = 0;
  cross[2] = -5;
  assert.equal(count(cross), 3);
  const migrators = [...triangle(100, 0, 40, 11), ...triangle(0, 0, -4, 8)];
  assert.equal(count(migrators, 1, 0), 3);
  assert.equal(count(migrators, 1, 2), 0);
  assert.equal(count(migrators, 1, 7), 3);
});
test("EDEN fixed-camera geometry submission budget", (t) => {
  for (const flight of [false, true]) {
    const source = flight ? islands() : { data: world() };
    const { data, clusters } = clusterScene(source.data);
    assert.equal(data.length, source.data.length);
    const eye = flight ? [0, 18, -180] : [0, 1.6, 0];
    const before = flight
      ? source.pages
          .filter((p) => p.hi >= eye[2] - 275 && p.lo <= eye[2] + 45)
          .reduce((n, p) => n + p.count, 0)
      : data.length / 11;
    const ranges = visibleRanges(
      clusters,
      eye,
      view,
      [1, 0.56],
      1,
      flight,
      flight ? 7 : 0,
    );
    let end = 0,
      after = 0;
    for (const { first, count } of ranges) {
      assert.ok(first >= end && first % 3 === 0 && count % 3 === 0);
      end = first + count;
      assert.ok(end <= data.length / 11);
      after += count;
    }
    t.diagnostic(
      `${flight ? "Flight" : "Grove"}: ${before / 3} → ${after / 3} triangles, ${ranges.length} ranges`,
    );
    assert.ok(after > 0 && after < before * 0.85 && ranges.length < 48);
  }
});

test("A hidden seed does not get merged between visible ranges", () => {
  const seeds = [7, 8, 9].flatMap((id) => triangle(0, 1, -2, id));
  assert.equal(count(seeds, 1, 2), 6);
});
