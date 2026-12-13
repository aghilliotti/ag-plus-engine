import test from "node:test";
import assert from "node:assert/strict";
import { createWeatherCycle } from "../src/native.js";

test("weather scrubbing and looping keep fronts independent of frame cadence", () => {
  const sky = createWeatherCycle({ period: 96, phase: -0.25 });
  const out = new Float32Array(4);
  for (let tick = -400; tick <= 400; tick++) {
    const time = tick / 4;
    const expected = sky(time);
    const repeated = sky(time + 96);
    assert.equal(sky(time, "cycle", out), out);
    assert.deepEqual(out, expected);
    assert.equal(out[2], time);
    for (const channel of [0, 1, 3]) {
      assert.ok(out[channel] >= 0 && out[channel] <= 1);
      assert.equal(repeated[channel], out[channel]);
    }
    if (out[1] > 0) assert.ok(out[0] > 0.6);
  }
});

test("switching presets never leaks channels from another frame", () => {
  const sky = createWeatherCycle(), out = sky(13, "rain");
  assert.ok(out[1] > 0.8);
  sky(20, "clear", out);
  assert.deepEqual(out, new Float32Array([0.08, 0, 20, 1]));
  const overcast = sky(1, "clouds");
  assert.ok(overcast[0] > 0.6 && overcast[1] === 0);
  assert.throws(() => sky(0, "__proto__"), RangeError);
  assert.throws(() => sky(0, "rain", new Float32Array(3)), TypeError);
  assert.throws(() => sky(Infinity), RangeError);
  assert.throws(() => createWeatherCycle({ period: 0 }), RangeError);
});
