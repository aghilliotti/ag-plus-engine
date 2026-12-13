import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

import {
  prepareReflection,
  reflectionSize,
  reflectCamera,
} from "../src/reflection.js";
import { hdrSettings } from "../src/post.js";
import { createStage, createGPUStage } from "../src/native.js";
test("mirror camera reflects an arbitrary view across elevated water without changing its source", () => {
  const input = Float32Array.of(
    1,
    4,
    2,
    0,
    5,
    2,
    4,
    -1,
    3,
    9,
    2,
    -1,
    5,
    7,
    2,
    0,
  );
  const eye = [2, 8, 4],
    copy = input.slice(),
    a = reflectCamera(input, eye, 2.5),
    b = reflectCamera(a.m, a.eye, 2.5);
  assert.deepEqual(input, copy);
  assert.deepEqual(eye, [2, 8, 4]);
  assert.deepEqual(Array.from(a.eye), [2, -3, 4]);
  assert.deepEqual(b.m, input);
  assert.deepEqual(Array.from(b.eye), eye);
  for (let i = 0; i < 4; i++)
    assert.equal(
      a.m[i + 12] + a.m[i + 4] * 2.5,
      input[i + 12] + input[i + 4] * 2.5,
    );
});
test("reflection budgets, shadow resolutions and HDR settings reject invalid values before acquiring a canvas", async () => {
  assert.equal(prepareReflection(false), null);
  const r = prepareReflection({ scale: 0.5, maxBytes: 96 });
  assert.deepEqual(reflectionSize(r, 7, 3), { width: 4, height: 2, bytes: 96 });
  assert.throws(() => reflectionSize(r, 8, 5), /maxBytes/);
  assert.equal(r.clipBias, 0.01);
  assert.equal(r.cache, false);
  assert.equal(prepareReflection({cache: true}).cache, true);
  assert.equal(prepareReflection({tolerance: 0.005}).clipBias, 0.002);
  assert.equal(prepareReflection({clipBias: 0}).clipBias, 0);
  let calls = 0;
  const canvas = {
    width: 32,
    height: 32,
    getContext() {
      calls++;
      throw Error("Unexpected canvas access");
    },
    addEventListener() {},
    removeEventListener() {},
  };
  for (const options of [
    { shadowSize: 768 },
    { reflection: {} },
    { hdr: true, reflection: { scale: 0.01 } },
    { hdr: true, reflection: { maxBytes: 0 } },
    { hdr: true, reflection: { height: NaN } },
    { hdr: true, reflection: { roughness: 2 } },
    { hdr: true, reflection: { tolerance: 0 } },
    { hdr: true, reflection: { clipBias: -1 } },
    { hdr: true, reflection: { cache: 1 } },
    { hdr: { occlusion: 1 } },
    { hdr: { contrast: 0 } },
    { hdr: { saturation: 3 } },
    { hdr: { vignette: -1 } },
    { hdr: { sharpen: NaN } },
  ]) {
    assert.throws(() => createStage(canvas, options), RangeError);
    await assert.rejects(createGPUStage(canvas, options), RangeError);
  }
  assert.equal(calls, 0);
  assert.equal(hdrSettings(true).occlusion, 0);
});
async function exercise(create, Scene, boxGeometry, webgl) {
  const canvas = document.createElement("canvas"),
    copy = document.createElement("canvas");
  const ctx = copy.getContext("2d", { willReadFrequently: true });
  const camera = { eye: [0, 2, 5], target: [0, -0.95, 0], fov: 0.66 };
  const scene = new Scene()
    .add({
      id: "plane",
      mesh: boxGeometry(12, 0.1, 12),
      position: [0, -0.05, 0],
      material: { color: [0, 0, 0], roughness: 0 },
    })
    .add({
      id: "floating",
      mesh: boxGeometry(1, 0.62, 0.6),
      position: [0, 2.1, 0],
      scale: [-1, 1, 1],
      material: { emissive: [2, 0, 0] },
    })
    .add({
      id: "below",
      mesh: boxGeometry(2, 0.46, 2),
      position: [0, -0.8, 0],
      material: { emissive: [0, 5, 0] },
    })
    .add({
      id: "crest",
      mesh: boxGeometry(2, 0.03, 1.5),
      position: [0, 0.065, -9],
      material: { emissive: [0, 5, 0] },
    })
    .add({
      id: "glass",
      mesh: boxGeometry(),
      position: [0, 2.1, 1],
      material: { alphaMode: "BLEND", emissive: [0, 4, 0], opacity: 0.7 },
    });
  const result = {};
  for (const pass of ["off", "on", "combined"]) {
    canvas.width = canvas.height = 96;
    const light = {type: "point", position: [0, 3, 3], intensity: 0};
    const stage = await create(canvas, {
      lights: [light],
      ambient: 0,
      sunIntensity: 0,
      background: [0, 0, 0],
      hdr:
        pass === "combined"
          ? {
              taa: true,
              occlusion: 1,
              contrast: 1.05,
              saturation: 1.05,
              vignette: 0.18,
              sharpen: 0.22,
            }
          : true,
      shadows: pass === "combined",
      shadowSize: 512,
      atmosphere:
        pass === "combined" ? { density: 0.008, color: [0, 0, 0] } : undefined,
      reflection:
        pass === "off"
          ? undefined
          : { scale: 0.5, roughness: 0, strength: 0.9, clipBias: 0.12, cache: pass === "combined" },
    });
    function read(name) {
      const stats = stage.draw(scene, camera);
      if (webgl && canvas.getContext("webgl2").getError())
        throw Error("GL draw error");
      ctx.drawImage(canvas, 0, 0);
      const col = ctx.getImageData(canvas.width >> 1, 0, 1, 96).data;
      const peak = (channel, lo, hi) => {
        let m = 0;
        for (let i = lo; i < hi; i++) m = Math.max(m, col[i * 4 + channel]);
        return m;
      };
      result[name] = {
        upper: peak(0, 0, 42),
        red: peak(0, 42, 96),
        green: peak(1, 0, 96),
        blue: peak(2, 42, 96),
        bytes: stats.reflectionBytes,
        draws: stats.reflectionDrawCalls,
        triangles: stats.reflectionTriangles,
        history: stats.temporalSamples,
        reused: stats.reflectionReused,
      };
    }
    read(pass);
    if (pass === "on") read("uncached");
    if (pass === "combined") {
      read("again");
      scene.set("floating", { material: { emissive: [0, 0, 2] } });
      read("color");
      canvas.width = 127;
      read("resize");
      read("steady");
      light.intensity = 0.01;
      read("relit");
      camera.eye[0] = 0.01;
      read("camera");
      camera.eye[0] = 0;
      light.intensity = 0;
      scene.set("floating", { position: [8, 2.1, 0] });
      read("moved");
    }
    stage.dispose();
  }
  return result;
}
for (const backend of ["createStage", "createGPUStage"]) {
  test(
    backend +
      " reflects an off-camera emitter, clips submerged geometry and resizes history",
    { skip: !process.env.CHROME },
    async () => {
      const { outputFiles } = await build({
        stdin: {
          contents: `
            import {${backend}, Scene, boxGeometry} from "./src/native.js";
            window.run=()=> (${exercise})(${backend}, Scene, boxGeometry, ${backend === "createStage"})`,
          resolveDir: process.cwd(),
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
import os,sys,json
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-webgpu","--enable-unsafe-swiftshader","--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"])
  page=b.new_page()
  page.on("console",lambda msg: print(msg.text,file=sys.stderr))
  page.route("http://localhost/", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
  page.goto("http://localhost/")
  page.add_script_tag(content=sys.stdin.read())
  print(json.dumps(page.evaluate("run()")))
  b.close()
`,
        ],
        { input: outputFiles[0].text, encoding: "utf8", timeout: 120000 },
      );
      assert.equal(run.status, 0, run.stderr);
      assert.doesNotMatch(
        run.stderr,
        /validation error|invalid command|uncaptured/i,
      );
      const { off, on, combined, again, color, resize, moved } = JSON.parse(
        run.stdout,
      );
      assert.deepEqual(
        [off.red, off.upper, off.draws, off.bytes],
        [0, 0, 0, 0],
        run.stdout,
      );
      const frames = JSON.parse(run.stdout);
      for (const frame of [on, frames.uncached, combined, color, resize, frames.relit, frames.camera]) {
        assert.equal(frame.reused, false, run.stdout);
        assert.equal(frame.triangles, 12);
        assert.equal(frame.draws, 1);
      }
      for (const frame of [again, frames.steady]) {
        assert.equal(frame.reused, true, run.stdout);
        assert.deepEqual([frame.draws, frame.triangles], [0, 0]);
      }
      assert.ok(frames.steady.blue > 140);
      assert.equal(moved.reused, false);
      for (const frame of [on, combined, again]) {
        assert.ok(
          frame.red > 140 && frame.upper === 0 && frame.green === 0,
          run.stdout,
        );
        assert.equal(frame.bytes, 48 * 48 * 12);
        // Reusing the capture should still light the floor.
      }
      assert.deepEqual(
        [combined.history, again.history, resize.history],
        [1, 2, 1],
      );
      assert.equal(resize.bytes, 64 * 48 * 12);
      assert.deepEqual([moved.triangles, moved.draws], [0, 0]);
      assert.ok(
        color.blue > 140 && resize.blue > 140 && moved.blue === 0,
        run.stdout,
      );
    },
  );
}
