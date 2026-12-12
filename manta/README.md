# Manta

Run `node manta/build.js` from the project root and open `dist/Manta.html` in a WebGL 2 browser. Everything runs offline. Tap the water or press an arrow key to make the manta dart and bank. The wings flash, nearby fish scatter and a damped spring brings the ray back to center. Drag to orbit and scroll or pinch to zoom. Pause at a wing beat, toggle Glide to crossfade poses, then enable Skeleton to see the parent-child chains.

The original procedural mesh has 65,144 triangles and 29 joints. Nine joints on each wing, eight in the tail and two in the cephalic fins descend from the body. The two 5.5-second clips each have 25 key poses. The CPU interpolates and blends the joint rotations. The vertex shader uses the resulting matrix palette and two influences per vertex. The shaders generate the water, shafts of light, sand ripples, reef and suspended particles. Two schools of instanced fish swim on paths that repeat with the 5.5-second pose loop.

## Reuse the animation module

```js
import { Skeleton, AnimationClip, blendPoses, skinPositions } from '../src/animation.js'

const rig = new Skeleton([{}, { parent: 0, translation: [2, 0, 0] }])
const swing = new AnimationClip(rig, [{
  joint: 1,
  times: [0, 1],
  rotations: [[0, 0, 0, 1], [0, 0, 1, 1]]
}], { loop: false })

const pose = rig.bindPose.slice()
function frame(seconds, strength) {
  swing.sample(seconds, pose)
  blendPoses(rig.bindPose, pose, strength, pose)
  return rig.update(pose)
}
const palette = frame(1, 1)
const tip = skinPositions([3, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0], palette)
// tip is approximately [2, 1, 0]
```

- List parents before children. Parent -1 marks a root. The local bind transform defaults to zero translation and identity rotation. Each packed pose stores seven floats per joint in XYZ then quaternion XYZW order. The rig supports rigid transforms without scale or shear.
- Supply one track per animated joint with increasing nonnegative key times in seconds and matching arrays of local translations, rotations or both. Untracked channels retain their bind values. Keys clamp outside each track. Looping defaults to true and wraps at the last key across all tracks, including for negative time.
- Sampling and blending use linear translation and shortest-path spherical rotation interpolation, with normalized linear interpolation for nearly equal rotations. Blend strength ranges from zero to one. Supply reusable Float32Array outputs to avoid allocating pose buffers.
- The rig updates `world` and returns its reusable `palette` containing column-major world times inverse bind matrices. Copy the result to keep a snapshot. Pass the palette directly to `uniformMatrix4fv` with transpose false. CPU skinning accepts XYZ positions, four valid joint indices and four nonnegative weights per vertex, normalizing each nonzero sum. It only transforms positions.

## Verification and capture

Run `node --test test/animation.test.js`. To check WebGL and controls after building, run `python manta/verify.py` with Python Playwright and Chromium installed. Set CHROME to override the browser executable path.

Open `dist/Manta.html#test` for manual frames without controls. Call `window.manta.sample(seconds, blend = 0, skeleton = false, sceneTime = seconds, offset = 0)` immediately before reading the canvas. The fourth argument drives the camera and water independently of the pose. Positive offset shifts the creature right by a fraction of the viewport width. With scene time fixed, the skeleton loops every 5.5 seconds.
