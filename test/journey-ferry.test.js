import { test } from "node:test";
import assert from "node:assert/strict";
import { heightAt } from "../world/living.js";
import { begin, restore, travel, available } from "../journey/voyage.js";
import {
  pier,
  channel,
  arrived,
  acceptClue,
  board,
  returnHome,
  ferryAction,
  ferryTarget,
  steer,
  mooring,
} from "../journey/ferry.js";

function walk(run, target) {
  for (
    let i = 0;
    i < 2000 && Math.hypot(target.x - run.x, target.z - run.z) > 1.4;
    i++
  )
    travel(
      run,
      1 / 60,
      target.x - run.x,
      target.z - run.z,
      i % 180 < 110,
      heightAt,
    );
  assert.ok(ferryAction(run));
}
function depart() {
  const run = begin();
  assert.equal(acceptClue(run), false);
  assert.equal(board(run), null);
  assert.equal(returnHome(run), false);
  walk(run, pier);
  assert.ok(acceptClue(run));
  assert.equal(run.ferry, 1);
  assert.equal(acceptClue(run), false);
  walk(run, channel[3]);
  assert.ok(acceptClue(run));
  assert.equal(run.ferry, 2);
  assert.equal(board(run), null);
  walk(run, channel[0]);
  const boat = board(run);
  assert.ok(boat);
  return { run, boat };
}
for (const dt of [1 / 60, 0.1])
  test(
    "The Last Ferry crosses all five bells, saves each one and returns to port at dt " +
      dt,
    () => {
      let { run, boat } = depart();
      for (let i = 0; i < 10000 && run.ferry < arrived; i++) {
        const next = ferryTarget(run.ferry, true);
        const value = steer(
          run,
          boat,
          dt,
          next.x - boat.x,
          next.z - boat.z,
          true,
          heightAt,
        );
        assert.equal(heightAt(boat.x, boat.z), 0);
        if (value === "bell") {
          run = restore(JSON.stringify(run));
          assert.equal(mooring(run.ferry), next);
          boat = board(run);
          assert.ok(boat);
        }
      }
      assert.equal(run.ferry, arrived, JSON.stringify(boat));
      assert.equal(run.follow, false);
      assert.equal(board(run), null);
      assert.ok(heightAt(run.x, run.z) > 0);
      assert.deepEqual(available(run), ["shell", "wind"]);
      const restored = restore(
        JSON.stringify({ ...run, x: 25, z: 0, energy: 0 }),
      );
      assert.ok(returnHome(restored));
      assert.equal(restored.x, pier.x);
      assert.equal(restored.energy, 1);
    },
  );
test("A damaged optional save cannot delete the main quest or enable the ferry pass", () => {
  const s = { ...begin(), route: ["shell"], follow: true };
  for (const ferry of [undefined, null, [], {}, true, 2.5, 9, -1, "7"]) {
    const run = restore(JSON.stringify({ ...s, ferry }));
    assert.deepEqual(run.route, ["shell"]);
    assert.equal(run.ferry, 0);
    assert.equal(returnHome(run), false);
  }
});
test("The hull stops against Shell Temple and can turn back into clear water", () => {
  const { run, boat } = depart();
  let blocked = false;
  for (let i = 0; i < 60; i++) {
    if (steer(run, boat, 0.1, 0, 1, true, heightAt) === "shore") blocked = true;
  }
  assert.equal(blocked, true);
  assert.equal(run.ferry, 2);
  const at = boat.z;
  for (let i = 0; i < 15; i++) steer(run, boat, 0.1, 0, -1, false, heightAt);
  assert.ok(boat.z < at - 2);
});

test("Milestones replace the broken mast with working sail and move the captain ashore", async () => {
  const AG = await import("../src/native.js");
  const { dress } = await import("../journey/art.js");
  const scene = new AG.Scene(),
    draw = dress(scene, { height: heightAt }, AG);
  const { run, boat } = depart();
  const render = (mode = {}) => {
    draw(run, 0.56, 0, mode, []);
    scene.update();
  };
  render();
  assert.equal(scene.get("journey-ferry-mast").visible, false);
  assert.equal(scene.get("journey-ferryman").visible, true);
  steer(run, boat, 0.25, 1, 0, true, heightAt);
  render({ boat });
  assert.equal(scene.get("journey-ferry-mast").visible, true);
  assert.equal(scene.get("journey-ferry-canvas").scale[1], 1);
  assert.equal(scene.get("journey-ferry-wake").visible, true);
  steer(run, boat, 0.25, 0, 0, false, heightAt);
  render({ boat });
  assert.ok(scene.get("journey-ferry-canvas").scale[1] < 1);
  run.ferry = arrived;
  render();
  assert.equal(scene.get("journey-ferry-wake").visible, false);
  assert.equal(scene.get("journey-ferryman").visible, false);
  render();
  Object.assign(run, begin());
  render();
  assert.equal(scene.get("journey-ferry-mast").visible, false);
  assert.equal(scene.get("journey-ferryman").visible, true);
});

test("Older voyage saves keep their position, tower and temple progress", () => {
  const legacy = {
    version: 1,
    x: 4,
    z: 7,
    yaw: 1,
    time: 902,
    energy: 0.6,
    route: ["wind", "shell"],
    done: false,
    summit: true,
  };
  assert.deepEqual(restore(JSON.stringify(legacy)), {
    ...legacy,
    ferry: 0,
    follow: false,
  });
});
