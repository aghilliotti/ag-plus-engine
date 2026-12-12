# Fixed ticks and named actions

`Runtime` runs without a DOM. Supply elapsed seconds with `advance`, or use `start` to schedule animation frames. Use one clock at a time.

```js
import { Runtime } from "../src/runtime.js";

let offset = 0;
const runtime = new Runtime({
  hz: 60,
  step(dt, actions, tick) {
    offset += dt * (actions.pan ?? 0);
  },
});
runtime.advance(1 / 30, { pan: 0.5 }); // Two steps, ticks 0 and 1
const recording = JSON.stringify(runtime.recording());

let copy = 0;
const replay = new Runtime({
  playback: JSON.parse(recording),
  step(dt, actions) {
    copy += dt * (actions.pan ?? 0);
  },
});
while (!replay.done) replay.advance(1 / 144);
console.assert(copy === offset);
runtime.dispose();
replay.dispose();
```

## Timing and replay

- `advance(seconds, actions)` returns the number of completed ticks in this call. Pass a plain object or a function of the zero-based tick index. The provider is sampled once per tick. An optional `render(alpha)` runs once per active advance, including frames without a tick. Interpolate between previous and current transforms with `alpha` in [0, 1).
- The rate defaults to 60 Hz and accepts integers from 1 to 1,000. At most `maxSteps` ticks run per advance (default 8, range 1–10,000). Excess whole ticks are discarded, their duration accumulates in `dropped` seconds, and the fractional tick survives. Use smaller intervals when simulating long periods.
- Up to 32 own enumerable string keys identify actions. Use nonblank names of at most 64 UTF-16 code units. Object prototype names and `prototype` are reserved. Values must be finite numbers. Each is clamped to [−1, 1], rounded to the nearest signed multiple of 1/32767, then passed to the step in a frozen object. Explicit zeros and missing keys stay distinct.
- `recording()` copies a JSON-safe prefix. Recording defaults to 3,600 ticks. Set `capacity` to 0 to disable it or up to 216,000 to retain longer runs. Once the tick budget or the recording's 32-name dictionary fills, simulation continues and `truncated` indicates omitted ticks. The live tape stores one 16-bit count plus two 16-bit words per supplied action per tick, at most 130 bytes per recorded tick. Exporting plain arrays and JSON allocates additional memory.
- Replay version 1 stores `hz`, `ticks`, `names`, and a flat `data` array of counts followed by that many channel-index/value pairs per tick. Playback validates and copies the input, adopts its rate unless an equal one is specified, ignores live input and stops at `done`. A replay contains inputs only. Use identical initial state and deterministic steps, including any random seed. Rendering, event arrival times and wall-clock stalls are outside the recording.

## Browser input

```js
import { Runtime, bindActions } from "../src/runtime.js";

const actions = bindActions({
  keys: { KeyA: { pan: -1 }, KeyD: "pan", Space: "select" },
  axes: { 0: "pan" },
  buttons: { 0: "select" },
  touch: { select: document.querySelector("#select") },
});
let offset = 0;
const loop = new Runtime({
  step(dt, a) {
    offset += a.pan * dt;
  },
});
loop.start(actions);
// On teardown, release both independently owned resources.
function destroy() {
  loop.dispose();
  actions.dispose();
}
```

Keyboard bindings use physical `KeyboardEvent.code`. A string contributes +1, and an object can weight multiple actions in [−1, 1]. To give two elements opposite directions use `touch: [{ element: left, action: { pan: -1 } }, { element: right, action: "pan" }]`. Use `touch-action: none` on those elements to avoid browser gesture cancellation. Controls report held values. Taps entirely between polls can be missed. Bindings sum and clamp at the end. Mapped inputs prevent default browser actions unless `preventDefault: false`. Keyboard shortcuts skip form controls and modified Ctrl, Alt or Meta input.

The provider polls gamepad index `gamepad` (default 0), with analog button values and linearly rescaled axes outside `deadzone` (default 0.15). Controller layouts vary. Disconnected or inaccessible devices contribute zero. Blur and document visibility changes clear held keys and pointers. Polling while blurred, hidden or disposed returns zeros. The default event target is `window`.

`pause()` freezes manual steps and suspends scheduling. `resume()` starts a fresh frame timestamp without counting paused time. `running` stays true while a started loop is paused. `stop()` cancels automatic frames and retains simulation state for manual steps or another `start`. The first scheduled frame renders with zero elapsed seconds. For an alternate host supply `frames` with asynchronous `requestAnimationFrame(callback)` and `cancelAnimationFrame(id)` using milliseconds. Callbacks must run synchronously and may not call `advance` recursively. If a scheduled callback throws, the loop stops. `dispose` is idempotent and releases callbacks and tape storage. Export any recording before disposal.
