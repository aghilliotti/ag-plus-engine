# Animate scene nodes

A `SceneClip` applies local transforms to the scene at an absolute time in seconds. Use the same clip with a simulation clock, a timeline slider or a second scene with matching node IDs.

```js
import { Scene } from "../src/scene.js";
import { SceneClip } from "../src/scene-clip.js";

const scene = new Scene().add({ id: "lift" });
const rise = new SceneClip(
  [
    {
      node: "lift",
      path: "position",
      times: [0, 1, 2],
      values: [0, 0, 0, 0, 3, 0, 0, 0, 0],
    },
  ],
  { name: "Rise" },
);

rise.seek(scene, 2.5, { loop: true }); // samples 0.5 seconds
console.log(scene.get("lift").position); // [0, 1.5, 0]
```

Use `model.animations[0]?.seek(model.scene, seconds, { loop: true })` to play the first [imported GLB clip](model.md). A seek returns the sampled time. By default it clamps to the interval from zero through `clip.duration`, the last key time. Looping wraps negative times too. At an exact loop boundary, sampling returns to zero. Zero-duration clips hold their only pose.

Each track supplies a flat array of XYZ triples for `position` or `scale`, or unit XYZW quaternions for `rotation`. Set `interpolation` to `"STEP"` to hold each key until the next. The default `"LINEAR"` uses linear vector interpolation and shortest-path spherical interpolation for rotations. Tracks with different time ranges hold their endpoints. Only targeted properties change. Removing a target makes the next seek fail before any writes.

Inputs are copied at construction. Key times must be finite, nonnegative and strictly increasing within each track. Scales cannot be zero or cross zero under linear interpolation. A clip accepts at most 16,384 distinct node/property pairs and 1,000,000 total keys. This API does not animate skin weights, morph targets or materials.

Run `node --test test/scene-clip.test.js test/model.test.js` for playback and import tests.
