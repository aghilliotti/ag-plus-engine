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

import { Runtime, bindActions } from "../src/runtime.js";

test("Runtime records per tick and replays bit-exact sparse actions across cadences", () => {
  function capture() {
    const rows = [];
    return {
      rows,
      step(dt, a, tick) {
        assert.equal(dt, 1 / 120);
        assert.equal(tick, rows.length);
        assert.ok(Object.isFrozen(a));
        rows.push([Object.keys(a), ...Object.values(a)]);
      },
    };
  }
  const live = capture();
  const runtime = new Runtime({ hz: 120, step: live.step });
  for (let frame = 0; frame < 600; frame++) {
    assert.equal(
      runtime.advance(1 / 30, (i) =>
        i % 5 === 0
          ? {}
          : {
              pan: Math.sin(i),
              rise: -i / 750,
              pressure: 0,
              ["channel" + (i % 20)]: i % 2 ? 1.1 : -2,
            },
      ),
      4,
    );
  }
  const tape = JSON.parse(JSON.stringify(runtime.recording()));
  assert.equal(tape.ticks, 2400);
  assert.equal(live.rows[1].at(-1), 1);
  assert.equal(live.rows[2].at(-1), -1);
  for (const fps of [30, 59, 90, 144, 240]) {
    const played = capture();
    const r = new Runtime({ step: played.step, playback: tape });
    for (let frame = 0; frame < fps * 20; frame++)
      r.advance(1 / fps, () => assert.fail("replay polled input"));
    assert.equal(r.done, true);
    assert.equal(r.advance(1), 0);
    assert.equal(r.dropped, 0);
    assert.deepEqual(played.rows, live.rows);
    assert.deepEqual(r.recording(), tape);
  }
});
test("Runtime bounds catch-up and memory independently while retaining fractional ticks", () => {
  const alphas = [];
  const r = new Runtime({
    hz: 4,
    capacity: 2,
    maxSteps: 3,
    step() {},
    render: (a) => alphas.push(a),
  });
  assert.equal(r.advance(0.125), 0);
  assert.equal(r.advance(10), 3);
  assert.equal(r.dropped, 9.25);
  assert.equal(r.advance(0.125), 1);
  assert.equal(r.tick, 4);
  assert.deepEqual(alphas, [0.5, 0.5, 0]);
  assert.equal(r.truncated, true);
  assert.equal(r.recording().ticks, 2);
  assert.deepEqual(r.recording().data, [0, 0]);
  const disabled = new Runtime({ step() {}, capacity: 0 });
  disabled.advance(1);
  assert.equal(disabled.recording().ticks, 0);
  const many = new Runtime({ step() {} });
  for (let i = 0; i < 100; i++) many.advance(1 / 60, { ["action" + i]: 1 });
  assert.equal(many.recording().ticks, 32);
  assert.equal(many.tick, 100);
  assert.ok(many.truncated);
});
test("Runtime validates configuration, sample types and corrupt recording words", () => {
  const make = (opts) => new Runtime({ step() {}, ...opts });
  for (const opts of [
    { hz: 0 },
    { hz: NaN },
    { maxSteps: Infinity },
    { maxSteps: 1.2 },
    { capacity: 216001 },
    { capacity: -1 },
    { step: null },
    { render: 5 },
  ])
    assert.throws(() => make(opts));
  const r = make();
  for (const dt of [-1, NaN, Infinity, Number.MAX_VALUE])
    assert.throws(() => r.advance(dt));
  for (const a of [
    null,
    [],
    { x: NaN },
    { x: Infinity },
    { x: "1" },
    { constructor: 1 },
    { "": 1 },
    JSON.parse('{"__proto__":1}'),
    Object.fromEntries(Array.from({ length: 33 }, (_, i) => [i, 0])),
  ])
    assert.throws(() => r.advance(1 / 60, a));
  assert.equal(r.tick, 0);
  r.advance(1 / 60, { x: 1, y: -1 });
  const good = r.recording();
  for (const changes of [
    { hz: -1 },
    { version: 2 },
    { ticks: 2 },
    { ticks: -1 },
    { names: ["x", "x"] },
    { names: ["x", "__proto__"] },
    { data: null },
    { data: [1] },
    { data: [1, 0, 1, 0] },
    { data: [2, 0, 20, 0, 22] },
    { data: [1, 2, 42] },
    { data: [1, 0, -32768] },
    { data: [1, 0, NaN] },
    { data: [1, 0, 1.5] },
  ])
    assert.throws(() => make({ playback: { ...good, ...changes } }));
  assert.throws(() => make({ hz: 90, playback: good }));
  const played = make({
    playback: good,
    step: (_, a) => assert.deepEqual(a, { x: 1, y: -1 }),
  });
  good.data.fill(0);
  good.names.length = 0;
  assert.equal(played.advance(1 / 60), 1);
  assert.equal(r.recording().data[0], 2);
});
function fakeFrames() {
  let id = 0;
  const work = new Map();
  return {
    work,
    requestAnimationFrame(fn) {
      work.set(id, fn);
      return id++;
    },
    cancelAnimationFrame(id) {
      work.delete(id);
    },
    fire(now) {
      assert.equal(work.size, 1);
      const [key, fn] = work.entries().next().value;
      work.delete(key);
      fn(now);
    },
  };
}
test("Runtime lifecycle cancels pending work, ignores stale callbacks and excludes suspended time", () => {
  const frames = fakeFrames();
  const r = new Runtime({
    frames,
    hz: 10,
    step: (_, a, tick) => assert.equal(a.go, tick),
  });
  r.start((i) => ({ go: i }));
  r.start();
  frames.fire(0);
  frames.fire(150);
  assert.equal(r.tick, 1);
  const stale = frames.work.values().next().value;
  r.pause();
  r.pause();
  assert.equal(frames.work.size, 0);
  assert.equal(r.advance(10), 0);
  r.resume();
  r.resume();
  stale(200);
  frames.fire(10000);
  frames.fire(10050);
  assert.equal(r.tick, 2);
  assert.equal(r.dropped, 0);
  r.stop();
  r.stop();
  assert.equal(frames.work.size, 0);
  assert.equal(r.running, false);
  r.start();
  r.dispose();
  r.dispose();
  assert.equal(frames.work.size, 0);
  assert.equal(r.disposed, true);
  assert.throws(() => r.start());
  assert.throws(() => r.advance(0));
  assert.throws(() => r.resume());
  assert.throws(() => r.recording());
});
test("Runtime stops scheduling on failure, disposal, and replay exhaustion", () => {
  const frames = fakeFrames();
  const failed = new Runtime({
    frames,
    step() {
      throw Error("failure");
    },
  });
  failed.start();
  frames.fire(0);
  assert.throws(() => frames.fire(20), /failure/);
  assert.equal(failed.running, false);
  assert.equal(failed.tick, 0);
  assert.equal(frames.work.size, 0);
  const live = new Runtime({
    step() {
      assert.throws(() => live.advance(1), /recursively/);
    },
  });
  live.advance(1 / 60);
  const replay = new Runtime({ frames, playback: live.recording(), step() {} });
  replay.start();
  frames.fire(0);
  frames.fire(100);
  assert.ok(replay.done && !replay.running);
  assert.equal(frames.work.size, 0);
  const one = new Runtime({
    step() {
      one.dispose();
    },
  });
  assert.equal(one.advance(1), 1);
  assert.ok(one.disposed);
});
function send(target, type, fields = {}) {
  const event = Object.assign(new Event(type, { cancelable: true }), fields);
  target.dispatchEvent(event);
  return event;
}
test("Bindings mix opposing keys, gamepad and independent pointers then release on blur, hide or disposal", () => {
  const target = new EventTarget(),
    doc = (target.document = new EventTarget()),
    pad = { buttons: [{ value: 0.6 }], axes: [0.625] },
    left = new EventTarget(),
    right = new EventTarget();
  target.navigator = { getGamepads: () => [null, pad] };
  const poll = bindActions({
    target,
    keys: { KeyA: { x: -1 }, KeyD: "x" },
    buttons: { 0: "press" },
    axes: { 0: "x" },
    deadzone: 0.25,
    gamepad: 1,
    touch: [
      { element: left, action: { x: -1 } },
      { element: right, action: "x" },
    ],
  });
  assert.deepEqual(poll(), { x: 0.5, press: 0.6 });
  assert.ok(send(target, "keydown", { code: "KeyD" }).defaultPrevented);
  assert.equal(poll().x, 1);
  send(target, "keydown", { code: "KeyA" });
  assert.equal(poll().x, 0.5);
  send(target, "keyup", { code: "KeyD" });
  assert.equal(poll().x, -0.5);
  pad.connected = false;
  assert.deepEqual(poll(), { x: -1, press: 0 });
  send(target, "keyup", { code: "KeyA" });
  send(left, "pointerdown", { button: 0, pointerId: 4 });
  send(right, "pointerdown", { button: 0, pointerId: 5 });
  assert.equal(poll().x, 0);
  send(right, "lostpointercapture", { pointerId: 5 });
  assert.equal(poll().x, -1);
  send(target, "blur");
  pad.connected = true;
  assert.deepEqual(poll(), { x: 0, press: 0 });
  send(target, "focus");
  assert.equal(poll().x, 0.5);
  send(target, "keydown", { code: "KeyD" });
  doc.hidden = true;
  send(doc, "visibilitychange");
  assert.deepEqual(poll(), { x: 0, press: 0 });
  doc.hidden = false;
  send(doc, "visibilitychange");
  assert.equal(poll().x, 0.5);
  target.navigator.getGamepads = () => {
    throw new Error("permission denied");
  };
  assert.deepEqual(poll(), { x: 0, press: 0 });
  poll.dispose();
  poll.dispose();
  assert.ok(!send(target, "keydown", { code: "KeyD" }).defaultPrevented);
  assert.deepEqual(poll(), { x: 0, press: 0 });
});
test("Named touch targets, cancellation and failed binding cleanup", () => {
  const target = new EventTarget(),
    element = new EventTarget();
  for (const opts of [
    { deadzone: 1 },
    { axes: { bad: "x" } },
    { keys: { K: { x: 2 } } },
    { touch: { ok: element, bad: {} } },
  ])
    assert.throws(() =>
      bindActions({ target, keys: { KeyA: "foo" }, ...opts }),
    );
  assert.ok(!send(target, "keydown", { code: "KeyA" }).defaultPrevented);
  const poll = bindActions({ target, touch: { zoom: element } });
  send(element, "pointerdown", { button: 0, pointerId: 0 });
  assert.deepEqual(poll(), { zoom: 1 });
  send(target, "pointercancel", { pointerId: 0 });
  assert.deepEqual(poll(), { zoom: 0 });
  poll.dispose();
});

test("Runtime stop within a catch-up step cancels further ticks and rendering", () => {
  let renders = 0;
  const r = new Runtime({
    step: () => r.stop(),
    render() {
      renders++;
    },
  });
  assert.equal(r.advance(0.1), 1);
  assert.equal(r.recording().ticks, 1);
  assert.equal(renders, 0);
  const frames = fakeFrames();
  const clock = new Runtime({ frames, step() {} });
  clock.start();
  assert.throws(() => frames.fire(NaN), /timestamp/);
  assert.ok(!clock.running);
});
test("One shared pointer can drive multiple actions and releases capture on disposal", () => {
  const target = new EventTarget(),
    element = new EventTarget();
  let owner = null;
  element.setPointerCapture = (id) => {
    owner = id;
  };
  element.hasPointerCapture = (id) => owner === id;
  element.releasePointerCapture = (id) => {
    assert.equal(id, owner);
    owner = null;
  };
  const poll = bindActions({ target, touch: { lift: element, tilt: element } });
  send(element, "pointerdown", { button: 0, pointerId: 42 });
  assert.deepEqual(poll(), { lift: 1, tilt: 1 });
  assert.equal(owner, 42);
  poll.dispose();
  assert.equal(owner, null);
});
