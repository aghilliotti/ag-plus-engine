import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { build } from "esbuild";

// Compare the fast path to the full shader on a separate WebGL context.
// A zero-cutoff mask retains all fragments but requires the full path.
// Splitting reference materials keeps each batch below the plane-mask threshold.
function verify(createStage, Scene, boxGeometry) {
  const mesh = boxGeometry(0.75, 0.75, 0.75);
  function setup(reference) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 144;
    const stage = createStage(canvas, { ambient: 0, sunIntensity: 0 });
    const gl = canvas.getContext("webgl2");
    const scene = new Scene();
    const materials = Array.from({ length: reference ? 8 : 1 }, () => ({
      emissive: [0.000214, 0.173, 1.067],
      ...(reference ? { alphaMode: "MASK", alphaCutoff: 0 } : {}),
    }));
    for (let i = 0; i < 384; i++)
      scene.add({
        id: String(i),
        mesh,
        material: materials[i % materials.length],
        position: [(i % 24) - 11.5, Math.floor(i / 24) - 7.5, 0],
        scale: [i % 2 ? -1 : 1, 1, 1],
      });
    scene.add({
      id: "mask",
      mesh,
      visible: false,
      position: [0, 0, 2],
      material: {
        alphaMode: "MASK",
        opacity: 0,
        alphaCutoff: 0.5,
        emissive: [1, 0, 1],
      },
    });
    const original = gl.drawElementsInstanced.bind(gl);
    const counts = [];
    gl.drawElementsInstanced = (...args) => {
      const indices = new Uint16Array(36);
      gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, indices);
      counts.push(new Set(indices).size);
      original(...args);
    };
    return {
      scene,
      stage,
      counts,
      draw(camera) {
        counts.length = 0;
        const stats = stage.draw(scene, camera);
        const pixels = new Uint8Array(canvas.width * canvas.height * 4);
        gl.readPixels(
          0,
          0,
          canvas.width,
          canvas.height,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixels,
        );
        if (gl.getError()) throw Error("WebGL error");
        return { stats, pixels };
      },
    };
  }
  const candidate = setup(false),
    reference = setup(true);
  const stats = [];
  for (let i = 0; i < 16; i++) {
    for (const { scene } of [candidate, reference]) {
      if (i === 1) scene.set("114", { position: [1, 2, 4] });
      if (i === 2) scene.set("114", { scale: [-1, 1, 1] });
      if (i === 3)
        scene.set("114", {
          material: {
            emissive: [0, 1, 1],
            ...(scene === reference.scene
              ? { alphaMode: "MASK", alphaCutoff: 0 }
              : {}),
          },
        });
      if (i === 4) scene.set("mask", { visible: true });
      if (i === 6) scene.set("mask", { visible: false });
      if (i === 8) scene.set("176", { position: [900, 0, 0] });
      if (i === 10) scene.set("176", { position: [-3.5, -0.5, 0] });
    }
    reference.scene.set("383", {
      material: {
        alphaMode: "MASK",
        alphaCutoff: 0,
        emissive: [0.000214, 0.173, 1.067],
      },
    });
    const x = Math.sin(i) * 0.4;
    const camera = { eye: [x, 0, i < 12 ? 19 : 5], target: [x, 0, 0], fov: 1 };
    const a = candidate.draw(camera),
      b = reference.draw(camera);
    if (
      a.stats.visible !== b.stats.visible ||
      a.stats.triangles !== b.stats.triangles
    )
      throw Error("Visibility mismatch on draw " + i);
    if (!a.pixels.every((v, j) => v === b.pixels[j]))
      throw Error("Color mismatch on draw " + i);
    if (
      !candidate.counts.length ||
      (i === 4 || i === 5
        ? !candidate.counts.every((n) => n === 24)
        : !candidate.counts.includes(8) ||
          candidate.counts.filter((n) => n !== 8).length > (i >= 3 ? 1 : 0))
    )
      throw Error(
        "Incorrect seam index binding on draw " + i + " " + candidate.counts,
      );
    if (!reference.counts.every((n) => n === 24))
      throw Error("Incorrect full shader indices");
    stats.push(a.stats.visible);
  }
  candidate.stage.dispose();
  reference.stage.dispose();
  return stats;
}

test(
  "solid batches reuse positions and prune planes without altering full-shader pixels or counts",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
      import {createStage, Scene, boxGeometry} from "./src/native.js";
      window.run = () => (${verify})(createStage,Scene,boxGeometry);
    `,
      },
      bundle: true,
      write: false,
    });
    const run = spawnSync(
      "python3",
      [
        "-c",
        `
from playwright.sync_api import sync_playwright
import json,os,sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    page=browser.new_page()
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("run()")))
    browser.close()
`,
      ],
      { input: outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.equal(run.status, 0, run.stderr);
    const counts = JSON.parse(run.stdout);
    assert.equal(counts[0], 384);
    assert.equal(counts[9], 383);
    assert.equal(counts[11], 384);
    assert.ok(counts[15] < counts[0]);
  },
);
