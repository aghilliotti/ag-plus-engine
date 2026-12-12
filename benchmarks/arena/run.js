import { stats } from "../../src/timing.js";
export async function run(setup) {
  const scenario = location.hash.slice(1);
  const spacing = { dense: 4, sparse: 20, overdraw: 8 }[scenario];
  const rects = [];
  const size = scenario === "overdraw" ? 20 : spacing === 4 ? 3 : 9;
  for (let i = -64; i < 64; i++)
    for (let j = -36; j < 36; j++) {
      if (scenario === "overdraw" && (i * i + j * j) % 113 < 66) continue;
      rects.push({
        x: i * spacing,
        y: j * spacing,
        w: size - (i % 2 === 0 ? 1 : 0),
        h: size,
      });
    }
  const canvas = document.querySelector("canvas");
  const draw = setup(canvas, rects);
  const gl = canvas.getContext("webgl2");
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const pixel = new Uint8Array(4);
  function render(i) {
    draw(((i * 3) % 53) - 26, ((i * 5) % 31) - 15);
    // Include a synchronous one-pixel read in every timed interval to drain the GPU queue.
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  }
  for (let i = 0; i < 10; i++) {
    await frame();
    render(i);
  }
  const samples = [],
    hashes = [];
  for (let i = 0; i < 36; i++) {
    await frame();
    const start = performance.now();
    render(i);
    samples.push(performance.now() - start);
    if (i % 12 === 0) {
      const px = new Uint8Array(512 * 288 * 4);
      gl.readPixels(0, 0, 512, 288, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let white = 0,
        hash = 2166136261;
      for (let j = 0; j < px.length; j += 4) {
        white += px[j] === 255;
        hash = Math.imul(hash ^ px[j], 16777619);
      }
      if (!white || white === 512 * 288) throw Error("Blank frame");
      hashes.push([white, hash >>> 0]);
    }
  }
  if (gl.getError() || gl.isContextLost()) throw Error("Graphics error");
  const { meanMs, p95Ms } = stats(samples);
  return { scenario, objects: rects.length, meanMs, p95Ms, hashes, samples };
}
