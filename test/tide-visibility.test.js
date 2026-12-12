import assert from "node:assert/strict";
import test from "node:test";
import { clusterScene, visibleRanges } from "../src/visibility.js";
import { world } from "../eden/world.js";
import { islands } from "../eden/islands.js";

const look = [1, 0, 0, 0, 1, 0, 0, 0, -1];
function tri(id, x, y, z) {
  const v = [x, y, z, 0, 1, 0, 1, 1, 1, 0, id];
  return [...v, ...v, ...v];
}
function visible(tris, flip = 1, mask = 0, pearls = 0, bridge = 576) {
  const { clusters, data } = clusterScene(Float32Array.from(tris));
  const ids = [];
  for (const { first, count } of visibleRanges(
    clusters,
    [0, 0, 0],
    look,
    [1, 1],
    flip,
    false,
    mask,
    pearls,
    bridge,
  )) {
    for (let i = first; i < first + count; i += 3) ids.push(data[i * 11 + 10]);
  }
  return ids;
}

test("Tidefall sweeps the orrery around its true pivot and bounds spray, pearls and motes", () => {
  for (const flip of [1, -1]) {
    // A rotating point initially above the frustum passes through y=1.
    assert.deepEqual(visible(tri(20, 10, 11, -2), flip), [20]);
    assert.deepEqual(visible(tri(21, 0, 2.11, -2), flip), [21]);
    assert.deepEqual(visible(tri(25, 2.24, 2.16, -2), flip), [25]);
  }
  assert.deepEqual(visible(tri(19, 0, -0.07, -2), -1), [19]);
  assert.deepEqual(visible(tri(26, 0, -0.07, -2), -1), []);
});
test("merges cannot bridge hidden pearls or inactive altar even within one Morton cell", () => {
  const ids = [26, 21, 22, 23, 24, 28, 26];
  const data = ids.flatMap((id) => tri(id, 0.1, 1, -3));
  for (const bridge of [0, 48, 576]) {
    assert.deepEqual(visible(data, 1, 0, 5, bridge), [26, 22, 24, 26]);
    assert.deepEqual(visible(data, -1, 7, 10, bridge), [26, 21, 23, 28, 26]);
    assert.deepEqual(visible(data, 1, 7, 0, bridge), ids);
  }
});
test("a tall tile can reject a hidden middle run without disturbing surface order", () => {
  const input = Float32Array.from(
    Array.from({ length: 320 }, (_, i) =>
      tri(1, 0.5, i < 32 || i >= 288 ? 1 : 18, -3),
    ).flat(),
  );
  const { clusters, data } = clusterScene(input);
  assert.deepEqual(data, input);
  assert.deepEqual(
    visibleRanges(clusters, [0, 0, 0], look, [1, 1], 1, false, 0),
    [
      { first: 0, count: 96 },
      { first: 864, count: 96 },
    ],
  );
});

// Pre-change counts from 66ea3b5 with identical camera, mesh and projection.
// These are submissions per pass, independent of device and frame rate.
test("fixed grove and flight cameras submit fewer triangles in both passes", (t) => {
  for (const [flight, source, eye, baseline] of [
    [false, () => world(), [0, 1.6, 0], [74171, 73267]],
    [true, () => islands(false).data, [0, 18, -180], [43581, 42642]],
  ]) {
    const { clusters, data } = clusterScene(source());
    for (const bridge of [48, 576]) {
      for (const [i, flip] of [1, -1].entries()) {
        const ranges = visibleRanges(
          clusters,
          eye,
          look,
          [1, 0.56],
          flip,
          flight,
          flight ? 7 : 0,
          0,
          bridge,
        );
        let submitted = 0,
          end = 0;
        for (const r of ranges) {
          assert.ok(
            r.first >= end &&
              r.count > 0 &&
              r.first % 3 === 0 &&
              r.count % 3 === 0,
          );
          end = r.first + r.count;
          assert.ok(end <= data.length / 11);
          submitted += r.count / 3;
        }
        assert.ok(submitted > 0 && submitted < baseline[i]);
        if (bridge === 576) assert.ok(ranges.length < 48);
        t.diagnostic(
          `${flight ? "Flight" : "Grove"} ${flip === 1 ? "main" : "mirror"} gap ${bridge}, ${baseline[i]} → ${submitted} triangles in ${ranges.length} ranges`,
        );
      }
    }
  }
});
