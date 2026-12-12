import { field } from "./scene.js";
import { stats } from "../../src/timing.js";
const width = 512,
  height = 288;
function check(px, rects, x, y) {
  const expected = new Uint8Array(width * height * 4);
  for (let i = 3; i < expected.length; i += 4) expected[i] = 255;
  for (const r of rects) {
    const l = r.x - x + 256 - r.w / 2,
      b = r.y - y + 144 - r.h / 2;
    for (let j = Math.max(0, b); j < Math.min(height, b + r.h); j++)
      for (let i = Math.max(0, l); i < Math.min(width, l + r.w); i++) {
        const k = 4 * (j * width + i);
        for (let channel = 0; channel < 3; channel++)
          expected[k + channel] = 255 * r.color[channel];
      }
  }
  const i = px.findIndex((v, k) => expected[k] !== v);
  if (i !== -1)
    throw Error(
      "Frame differs from CPU at byte " +
        i +
        ": " +
        px[i] +
        " vs " +
        expected[i],
    );
}
export async function run(setup, scenario, frames = 36, warmup = 10) {
  const rects = field(scenario),
    canvas = document.querySelector("canvas");
  const draw = await setup(canvas, rects),
    gl = canvas.getContext("webgl2");
  if (
    gl.drawingBufferWidth !== width ||
    gl.drawingBufferHeight !== height ||
    gl.getContextAttributes().antialias
  )
    throw Error("Context mismatch");
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = debug
    ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
    : gl.getParameter(gl.RENDERER);
  const pixel = new Uint8Array(4),
    frame = new Uint8Array(width * height * 4),
    samples = [],
    checked = [];
  for (let i = -warmup; i < frames; i++) {
    await new Promise(requestAnimationFrame);
    const x = ((i * 3) % 53) - 26,
      y = ((i * 5) % 31) - 15;
    const start = performance.now();
    draw(x, y);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const ms = performance.now() - start;
    if (i >= 0) {
      samples.push(ms);
      if (i % 6 === 0) {
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, frame);
        check(frame, rects, x, y);
        checked.push(i);
      }
    }
    if (gl.getError() || gl.isContextLost()) throw Error("WebGL error");
  }
  const { meanMs, p95Ms } = stats(samples);
  return { renderer, objects: rects.length, samples, meanMs, p95Ms, checked };
}
