import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

async function exercise(
  create,
  Scene,
  boxGeometry,
  createIrradianceVolume,
  webgl,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  });
  const camera = { eye: [0, 0, 5], target: [0, 0, 0], fov: Math.PI / 3 };
  const scene = new Scene().add({
    id: "receiver",
    mesh: boxGeometry(4, 4, 0.25),
    position: [0, 0, -0.125],
    material: { color: [1, 1, 1], roughness: 1 },
  });
  const result = {};
  let stage;
  async function setup(options) {
    stage?.dispose();
    stage = await create(canvas, {
      background: [0, 0, 0],
      ambient: 0,
      sun: [0, 1, 0],
      ...options,
    });
  }
  function sample(name) {
    const stats = stage.draw(scene, camera);
    ctx.drawImage(canvas, 0, 0);
    if (webgl && canvas.getContext("webgl2").getError())
      throw Error("GL error on " + name);
    result[name] = {
      rgb: Array.from(ctx.getImageData(48, 48, 1, 1).data.slice(0, 3)),
      bytes: stats.irradianceBytes,
      shadows: stats.shadowDrawCalls,
      samples: stats.temporalSamples,
    };
  }

  // The sun grazes the wall, so a roof outside the camera can only change
  // this pixel by shadowing the camera-to-wall segment through the medium.
  const atmosphere = {
    density: 0.08,
    color: [0.1, 0.2, 0.4],
    sunColor: [1, 0.6, 0.3],
    strength: 1,
    anisotropy: 0.4,
    heightFalloff: 0,
    baseHeight: 0,
    steps: 8,
    maxDistance: 35,
  };
  await setup({});
  sample("bare");
  await setup({ atmosphere });
  sample("haze");
  scene.add({
    id: "roof",
    mesh: boxGeometry(6, 0.25, 7),
    position: [0, 5, 2.5],
  });
  await setup({ atmosphere, shadows: true });
  sample("blocked");
  sample("cached");
  scene.set("roof", { position: [10, 5, 2.5] });
  sample("open");
  scene.remove("roof");

  // Only the volume sees the point light. The stage has no direct or
  // ambient light, and no geometry edits occur between these samples.
  const irradiance = createIrradianceVolume({
    size: [12, 12, 12],
    min: [-3, -3, -3],
    max: [3, 3, 3],
    intensity: 1,
  });
  function inject(color) {
    irradiance.update(scene, {
      lights: [
        { type: "point", position: [0, 1, 1], color, intensity: 8, range: 4 },
      ],
      iterations: 4,
    });
  }
  inject([1, 0, 0]);
  await setup({ sunIntensity: 0, irradiance });
  sample("red");
  sample("repeat");
  inject([0, 0, 1]);
  sample("blue");
  sample("stable");
  irradiance.setIntensity(0.1);
  sample("dim");
  irradiance.setIntensity(1);
  await setup({ atmosphere, shadows: true, irradiance, hdr: { taa: true } });
  sample("combined");
  sample("history");
  stage.dispose();
  return result;
}

for (const backend of ["createStage", "createGPUStage"]) {
  test(
    backend +
      " renders shadowed atmosphere and live irradiance with and without TAA",
    { skip: !process.env.CHROME },
    async () => {
      const { outputFiles } = await build({
        stdin: {
          contents: `
            import {${backend}, Scene, boxGeometry, createIrradianceVolume} from "./src/native.js";
            window.run=()=> (${exercise})(${backend}, Scene, boxGeometry, createIrradianceVolume, ${backend === "createStage"})`,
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
        { input: outputFiles[0].text, encoding: "utf8", timeout: 60000 },
      );
      assert.equal(run.status, 0, run.stderr);
      assert.doesNotMatch(
        run.stderr,
        /validation error|invalid command|uncaptured/i,
      );
      const {
        bare,
        haze,
        blocked,
        cached,
        open,
        red,
        repeat,
        blue,
        stable,
        dim,
        combined,
        history,
      } = JSON.parse(run.stdout);
      assert.deepEqual(bare.rgb, [0, 0, 0]);
      assert.equal(bare.bytes, 0);
      // Five units at density .08 gives 1-exp(-.4) scattered light.
      // Allow two display codes for phase, quantization and dithering.
      for (const [frame, expected] of [
        [blocked, [42, 74, 119]],
        [open, [165, 148, 148]],
      ])
        assert.ok(
          frame.rgb.every((v, i) => Math.abs(v - expected[i]) <= 2),
          run.stdout,
        );
      assert.deepEqual(open.rgb, haze.rgb);
      assert.deepEqual(blocked.rgb, cached.rgb);
      assert.equal(cached.shadows, 0);
      assert.ok(open.shadows > 0, run.stdout);

      const bytes = 4 * 12 ** 3;
      assert.deepEqual(
        [red, repeat, blue, stable, dim, combined, history].map((s) => s.bytes),
        [bytes, 0, bytes, 0, bytes, bytes, 0],
      );
      assert.ok(red.rgb[0] > 20, run.stdout);
      assert.deepEqual(red.rgb.slice(1), [0, 0]);
      assert.deepEqual(red.rgb, repeat.rgb);
      assert.deepEqual(blue.rgb, [0, 0, red.rgb[0]]);
      assert.deepEqual(blue.rgb, stable.rgb);
      assert.ok(dim.rgb[2] > 0 && dim.rgb[2] < blue.rgb[2], run.stdout);
      assert.deepEqual([combined.samples, history.samples], [1, 2]);
      for (const { rgb } of [combined, history])
        assert.ok(rgb[0] > 10 && rgb[2] > haze.rgb[2], run.stdout);
    },
  );
}
