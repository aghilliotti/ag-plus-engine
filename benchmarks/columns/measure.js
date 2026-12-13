import { level } from "./scene.js";
import { adapter } from "./adapters.js";
const width = 320,
  height = 180;
window.measure = async ([mode, motion]) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  document.body.append(canvas);
  const items = level(motion);
  const draw = await adapter(mode, canvas, items);
  const gl = canvas.getContext("webgl2"),
    debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = gl.getParameter(
    debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
  );
  const results = {};
  for (const range of ["wide", "near"]) {
    const n = 20,
      frames = Array.from(
        { length: n },
        () => new Uint8Array(width * height * 4),
      ),
      times = [];
    for (let i = -6; i < n; i++) {
      const t = (((i + n) % n) * Math.PI * 2) / n;
      const x = Math.sin(t) * 25,
        wide = range === "wide";
      const camera = {
        eye: [x, wide ? 41 : 8, wide ? 50 : 17],
        target: [x * 0.8, 2, wide ? 0 : 6],
        near: 0.2,
        far: 140,
        fov: wide ? 0.96 : 0.64,
      };
      const start = performance.now();
      const { drawCalls, triangles } = draw(camera, t);
      const submit = performance.now();
      gl.readPixels(
        0,
        0,
        width,
        height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        frames[Math.max(0, i)],
      );
      const end = performance.now();
      if (gl.getError() || gl.isContextLost()) throw Error("WebGL error");
      if (i >= 0)
        times.push({
          submit: submit - start,
          total: end - start,
          drawCalls,
          triangles,
        });
    }
    const hashes = [];
    for (const frame of frames) {
      if (!frame.some((v, i) => i % 4 !== 3 && v > 0))
        throw Error("Empty image");
      const hash = await crypto.subtle.digest("SHA-256", frame);
      hashes.push(
        Array.from(new Uint8Array(hash), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join(""),
      );
    }
    results[range] = { hashes, times };
  }
  return {
    renderer,
    motion,
    movers: items.filter((item) => item.moving).length,
    width: gl.drawingBufferWidth,
    height: gl.drawingBufferHeight,
    results,
    samples: gl.getParameter(gl.SAMPLES),
  };
};
