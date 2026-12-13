import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createStage } from "../src/stage.js";

test("WebGL stage validates antialiasing before allocating the context", () => {
  const canvas = {
    getContext() {
      throw Error("acquired too soon");
    },
    addEventListener() {},
    removeEventListener() {},
  };
  for (const antialias of [null, 0, 1, "yes", {}])
    assert.throws(
      () => createStage(canvas, { antialias }),
      /Invalid antialias/,
    );
});

// A mask with cutoff zero forces the full shader without changing coverage.
function frames() {
  const { createStage, Scene, boxGeometry } = window.AGPlus;
  const mesh = boxGeometry();
  function setup(reference) {
    const canvas = document.createElement("canvas");
    canvas.width = 120;
    canvas.height = 90;
    const lights = [
      { type: "point", position: [1, 2, 1], intensity: 0, range: 6 },
      { type: "directional", direction: [0.2, -0.8, -0.5], intensity: 1.8 },
    ];
    const stage = createStage(canvas, {
      lights,
      antialias: false,
      atmosphere: { steps: 2 },
    });
    const gl = canvas.getContext("webgl2");
    if (gl.getContextAttributes().antialias)
      throw Error("Unexpected multisampling");
    const scene = new Scene();
    scene.add({
      id: "surface",
      mesh,
      scale: [2, 2, 1],
      material: {
        color: [0.4, 0.5, 0.8],
        ...(reference ? { alphaMode: "MASK", alphaCutoff: 0 } : {}),
      },
    });
    scene.add({
      id: "glass",
      mesh,
      position: [0, 0, 1],
      material: { alphaMode: "BLEND", opacity: 0.5, color: [1, 0.2, 0.04] },
    });
    scene.add({
      id: "cutout",
      mesh,
      visible: false,
      position: [0, 0, 2],
      material: { alphaMode: "MASK", alphaCutoff: 0.5, opacity: 0 },
    });
    const programs = new Set();
    const original = gl.drawElementsInstanced.bind(gl);
    gl.drawElementsInstanced = (...args) => {
      programs.add(gl.getParameter(gl.CURRENT_PROGRAM));
      original(...args);
    };
    return {
      stage,
      programs,
      render(i) {
        lights[0].intensity = i % 2 ? 4 : 0;
        scene.set("cutout", { visible: i === 2 });
        scene.set("glass", {
          material: {
            alphaMode: "BLEND",
            opacity: i === 4 ? 0 : 0.5,
            color: [1, 0.2, 0.04],
          },
        });
        stage.draw(scene, { eye: [0, 0, 5], target: [0, 0, 0] });
        const bytes = new Uint8Array(120 * 90 * 4);
        gl.readPixels(0, 0, 120, 90, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        if (gl.getError()) throw Error("WebGL error");
        return bytes;
      },
    };
  }
  const a = setup(false),
    b = setup(true),
    colors = new Set();
  for (let i = 0; i < 6; i++) {
    const x = a.render(i),
      y = b.render(i);
    if (!x.every((v, j) => v === y[j]))
      throw Error("Mismatched lighting on frame " + i);
    colors.add(x.slice((45 * 120 + 60) * 4, (45 * 120 + 61) * 4).join(","));
  }
  a.stage.dispose();
  b.stage.dispose();
  return [a.programs.size, b.programs.size, colors.size];
}
test(
  "lit shaders preserve pixels with cutouts, constant blends, fog and changing lights",
  { skip: !process.env.CHROME },
  () => {
    const result = spawnSync(
      "python3",
      [
        "-c",
        `from playwright.sync_api import sync_playwright
import os,json,sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader"])
    page=browser.new_page()
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("run()")))
    browser.close()`,
      ],
      {
        input:
          readFileSync("ag-native.js", "utf8") + "\nwindow.run=" + frames + ";",
        encoding: "utf8",
        timeout: 60000,
      },
    );
    assert.equal(result.status, 0, result.stderr);
    const [fast, full, colors] = JSON.parse(result.stdout);
    assert.equal(fast, 2);
    assert.equal(full, 1);
    assert.ok(colors >= 3);
  },
);
