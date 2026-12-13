import { createFlightMotor } from "../src/native.js";
import test from "node:test";
import assert from "node:assert/strict";

test("a held line is identical at 30, 60, 90 and 144 Hz", () => {
  const samples = [30, 60, 90, 144].map(hz => {
    const motor = createFlightMotor({heightAt: (x,z) => x * 0.1 + z * 0.2});
    for (let frame=0; frame<hz * 8; frame++)
      motor.advance(1 / hz, { turn: 0.22, throttle: 0.8, climb: -0.1 });
    return motor.state();
  });
  for (const frame of samples) {
    assert.equal(frame.time, 8);
    assert.deepEqual(frame, samples[0]);
  }
});

test("the glider respects bounds, abrupt ledges, water and held brakes", () => {
  const motor = createFlightMotor({heightAt: (_,z) => z >= 50 ? 100 : 0,
    bounds: [-5,0,5,100], initial: [0,0,0], clearance: 12});
  const initial = motor.state();
  assert.equal(initial.eye[1], 12);
  assert.equal(motor.advance(10).time, 0.25);
  motor.look(0.2,-0.25);
  for (let i=0; i<240; i++) {
    const {eye: [x,y,z]} = motor.advance(1/60);
    assert.ok(x <= 5 && z <= 100);
    assert.ok(y >= (z >= 50 ? 112 : 12));
  }
  for (let i=0; i<24; i++) motor.advance(0.25, {throttle:-1});
  assert.ok(motor.state().speed < 0.001);
  motor.reset();
  assert.deepEqual(motor.state(), initial);
});

test("invalid navigation data is rejected", () => {
  assert.throws(() => createFlightMotor(), TypeError);
  assert.throws(() => createFlightMotor({heightAt: () => NaN}), RangeError);
  const motor = createFlightMotor({heightAt: () => 0});
  assert.throws(() => motor.advance(-1), RangeError);
  assert.throws(() => motor.look(0, Infinity), RangeError);
  assert.throws(() => motor.advance(0.1, {turn: NaN}), RangeError);
});

test("terrain clearance takes priority over a configured ceiling", () => {
  const motor = createFlightMotor({
    heightAt: (x,z) => z > 4 ? 130 : 0,
    initial: [0,300,0], ceiling:100, clearance:12,
  });
  assert.equal(motor.state().eye[1], 100);
  assert.equal(motor.advance(0.2).eye[1], 142);
  assert.throws(() => createFlightMotor({heightAt: () => 0, ceiling:NaN}),RangeError);
});
