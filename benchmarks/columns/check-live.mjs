import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summarize } from "../../velocity/profiler.js";

const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
assert.equal(data.schema, "ag-columns-live-3");
assert.ok(["partial", "full", "static"].includes(data.motion));
assert.equal(data.movers, { partial: 288, full: 4608, static: 0 }[data.motion]);
for (const version of [data.build, data.three, data.babylon, data.playcanvas])
  assert.match(version, /^\d+\.\d+\.\d+/);
assert.ok([320, 960, 1280, 1920].includes(data.width));
assert.equal(data.height, (data.width * 9) / 16);
assert.ok(Number.isInteger(data.samples) && data.samples >= 0);
const { orders, modes } = JSON.parse(
  readFileSync(new URL("./design.json", import.meta.url)),
);
assert.ok([1, orders.length].includes(data.orders.length));
assert.deepEqual(data.orders, orders.slice(0, data.orders.length));
const views = ["wide", "near"];
for (const view of views) {
  const hashes = [0, 10, 15, 45].map((i) => data.hashes[view + "-" + i]);
  for (const hash of hashes) assert.match(hash, /^[0-9a-f]{64}$/);
  assert.equal(new Set(hashes).size, 4);
}
assert.equal(data.trials.length, data.orders.length * modes.length * 2);
let n = 0;
for (const index of data.orders.flat())
  for (const view of views) {
    const row = data.trials[n++];
    assert.equal(row.view, view);
    assert.equal(row.mode, modes[index]);
    assert.equal(row.frames.length, 60);
    for (const [i, f] of row.frames.entries()) {
      assert.ok(
        i === 0
          ? f.intervalMs === null
          : Number.isFinite(f.intervalMs) && f.intervalMs >= 0,
      );
      assert.ok(Number.isFinite(f.submitMs) && f.submitMs >= 0);
      assert.ok(
        Number.isInteger(f.drawCalls) && f.drawCalls > 0 && f.drawCalls <= 96,
      );
      assert.ok(
        Number.isInteger(f.triangles) &&
          f.triangles > 0 &&
          f.triangles <= 55296 &&
          f.triangles % 12 === 0,
      );
    }
    const { interval, submit, fps } = summarize(row.frames);
    assert.ok(interval.mean > 0);
    assert.deepEqual(row.summary, { interval, submit, fps });
  }
console.log(
  "Validated",
  n * 60,
  "draws at",
  data.width,
  "×",
  data.height,
  "for AG+",
  data.build,
  "Babylon.js",
  data.babylon,
  "PlayCanvas",
  data.playcanvas,
  "Three.js",
  data.three,
);
