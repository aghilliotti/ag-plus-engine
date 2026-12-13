import { test } from "node:test";
import assert from "node:assert/strict";
import {
  begin,
  restore,
  sites,
  discover,
  islands,
  chartState,
} from "../journey/voyage.js";
import { location, chartPoint, contour } from "../journey/atlas.js";
import { heightAt } from "../world/living.js";
import { channel, pier } from "../journey/ferry.js";
import { controller } from "../journey/access.js";

test("A fresh island chart reveals the hidden cove name only on arrival", () => {
  let run = begin();
  discover(run);
  assert.deepEqual(run.chart.visited, ["port"]);
  assert.equal(location("pearl", run).name, "Unknown cove");
  for (const id of islands.slice(1)) {
    assert.equal(discover(run, sites[id]), id);
    assert.equal(discover(run, sites[id]), null);
    run.chart.pin = id;
    run = restore(JSON.stringify(run));
    assert.equal(run.chart.pin, id);
    assert.equal(location(id, run).name, sites[id].name);
  }
  assert.equal(run.chart.visited.length, 6);
  assert.deepEqual(run.route, []);
});
test("Old saves infer island visits from songs and climbing. New saves discard invalid chart fields", () => {
  const run = { ...begin(), route: ["shell"], summit: true };
  discover(run);
  assert.deepEqual(run.chart.visited, ["port", "shell", "isle"]);
  for (const pin of [
    "constructor",
    "__proto__",
    false,
    { x: 45, z: 0 },
    { x: 1, z: 3.4 },
    [],
    { x: null, z: 0 },
  ]) {
    const data = {
      ...run,
      chart: { pin, visited: ["wind", "wind", "__proto__"] },
    };
    const back = restore(JSON.stringify(data));
    assert.equal(back.chart.pin, null);
    assert.deepEqual(back.chart.visited, ["port", "shell", "isle", "wind"]);
    assert.deepEqual(back.route, run.route);
  }
});
test("Custom pins are bounded to navigable world coordinates and never preserve display text", () => {
  const run = begin();
  assert.deepEqual(chartPoint(300, 270), { x: 0, z: 0 });
  assert.deepEqual(chartPoint(0, 540), { x: -42, z: 38 });
  assert.deepEqual(
    chartState({ pin: { x: 2, z: -3, name: "unknown" } }, run).pin,
    { x: 2, z: -3 },
  );
});
test("Ferry pins follow the actual quest stage; a new voyage resets discovery", () => {
  const run = begin();
  discover(run);
  run.chart.pin = "ferry";
  for (const [stage, target] of [
    [0, pier],
    [1, channel[3]],
    [2, channel[0]],
    [5, channel[3]],
    [7, pier],
  ]) {
    run.ferry = stage;
    const loaded = restore(JSON.stringify(run));
    assert.equal(location(loaded.chart.pin, loaded).z, target.z);
  }
  const next = begin();
  discover(next);
  assert.equal(next.chart.pin, null);
});
test("Every sampled coastline lies between dry terrain and water", () => {
  for (const site of Object.values(sites)) {
    for (const [dx, dz] of contour(site, heightAt)) {
      assert.ok(
        heightAt(site.x + (dx / 6.25) * 0.997, site.z + (dz / 6.25) * 0.997) >
          0,
      );
      assert.equal(
        heightAt(site.x + (dx / 6.25) * 1.003, site.z + (dz / 6.25) * 1.003),
        0,
      );
    }
  }
});
test("Holding View opens the chart once", () => {
  const read = controller();
  const pad = {
    mapping: "standard",
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 8 })),
  };
  assert.equal(read([pad]).map, true);
  assert.equal(read([pad]).map, false);
});
