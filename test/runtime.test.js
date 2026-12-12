import test from "node:test";
import assert from "node:assert/strict";
import { Simulation, spring, sweepSphere } from "../src/simulation.js";
import { Instances } from "../src/instances.js";
import { Run, gates } from "../demo/slipstream.js";
import { fleet } from "../demo/models.js";
test("record at 30 Hz and play at 144 Hz with identical results", () => {
  const a = new Run();
  for (let i = 0; i < 600; i++) a.advance(1 / 30, 0, gates[a.index]?.[0] ?? 0);
  assert.equal(a.hits, 11);
  assert.equal(a.score, 3025);
  const b = new Run(a.sim.recording());
  for (let i = 0; i < 2880; i++) b.advance(1 / 144, 1);
  assert.ok(b.sim.done);
  assert.deepEqual(a.events, b.events);
  assert.deepEqual(a.pose(), b.pose());
  assert.equal(a.score, b.score);
});
test("a missed gate resets the scoring streak", () => {
  const run = new Run();
  for (let i = 0; i < 20; i++) run.advance(0.25);
  assert.equal(run.index, 2);
  assert.equal(run.chain, 0);
  assert.equal(run.score, 150);
});
test("catch-up is bounded and recording stops at capacity", () => {
  const sim = new Simulation(() => {}, { capacity: 20 });
  assert.equal(sim.advance(5, 3), 15);
  assert.equal(sim.dropped, 4.75);
  assert.equal(sim.advance(0.25, -3), 5);
  assert.equal(sim.advance(1), 0);
  const data = sim.recording();
  assert.equal(data[0], 127);
  assert.equal(data[19], -127);
  assert.throws(
    () => new Simulation(() => {}, { capacity: 1, playback: data }),
  );
  assert.throws(
    () =>
      new Simulation(() => {}, { capacity: 1, playback: Int8Array.of(-128) }),
  );
});
test("spring solution is invariant under constant-target substeps", () => {
  const [x, v] = spring(0, 4, 1, 9, 0.1);
  const q = spring(x, v, 1, 9, 0.1);
  const r = spring(0, 4, 1, 9, 0.2);
  q.forEach((a, i) => assert.ok(Math.abs(a - r[i]) < 1e-12));
});
test("continuous sphere sweep catches fast motion, overlap, tangency and misses", () => {
  const trace = (a, b) => sweepSphere(a, b, [0, 0, 0], 1);
  assert.equal(trace([-10, 0, 0], [10, 0, 0]), 0.45);
  assert.equal(trace([0, 0, 0], [0, 0, 0]), 0);
  assert.equal(trace([-2, 1, 0], [2, 1, 0]), 0.5);
  assert.equal(trace([2, 1, 0], [2, 1, 0]), null);
  assert.equal(trace([2, 0, 0], [1.5, 0, 0]), null);
});
test("instance capacity and quaternion normalization", () => {
  const b = new Instances({}, 1).add([0, 0, 0], 1, [0, 0, 3, 4]);
  assert.ok(Math.abs(b.data[6] - 0.6) < 1e-6);
  assert.throws(() => b.add([1, 0, 0]));
  assert.throws(() => b.clear().add([0, 0, 0], 1, [0, 0, 0, 0]));
});
test("fleet reuses batches and valid indexed meshes", () => {
  const draw = fleet(),
    run = new Run(),
    b = draw(run);
  assert.deepEqual(
    b.map((q) => q.count),
    [4, 1],
  );
  assert.equal(draw(run), b);
  for (const { mesh } of b)
    assert.ok(mesh.indices.every((i) => i < mesh.vertices.length / 4));
});
