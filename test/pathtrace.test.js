import test from "node:test";
import assert from "node:assert/strict";
import { traceOptions, createPathTracer } from "../src/pathtrace.js";
const camera = { eye: [1, 1, 7], target: [1, 0, 0], sun: [0, 3, 4] };
test("normalize analytic light direction independently of scene scale", () => {
  const result = traceOptions(camera);
  assert.deepEqual(result.sun, [0, 0.6, 0.8]);
  assert.deepEqual(camera.sun, [0, 3, 4]);
  assert.equal(result.depth, 4);
});
test("invalid camera and transport settings fail before drawing", () => {
  for (const patch of [
    { eye: [1, 1, 0] },
    { eye: [NaN, 1, 7] },
    { sun: [0, 0, 0] },
    { depth: 0 },
    { depth: 7 },
    { depth: 2.5 },
    { fov: 4 },
    { exposure: 0 },
    { radius: -1 },
  ]) {
    assert.throws(() => traceOptions({ ...camera, ...patch }), RangeError);
  }
});
test("path tracer reports unsupported graphics context", () => {
  assert.throws(
    () =>
      createPathTracer(
        {
          getContext() {
            return null;
          },
        },
        "",
      ),
    /WebGL 2/,
  );
});
