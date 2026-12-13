import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

// Bundle the public package entry exactly as a browser consumer would.
test(
  "WebGPU draws streamed terrain across refinement, culling and disposal",
  { skip: !process.env.CHROME },
  async (t) => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
      import {
        Scene, GeometryPages, bakeHeightfield, createPageLoader, createGPUStage
      } from "ag-plus-engine/native";

      window.run = async () => {
        if (!await navigator.gpu?.requestAdapter()) return null;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 96;
        const read = document.createElement("canvas").getContext("2d");
        const stage = await createGPUStage(canvas, {
          background: [0,0,0], ambient: 0, sunIntensity: 0
        });
        const scene = new Scene();
        const {pages, files} = bakeHeightfield({
          height: (x,z) => x*z/8, size: 8, cells: 2, levels: 2
        });
        const texture = new ImageData(new Uint8ClampedArray([0,255,0,255]),1,1);
        const stream = new GeometryPages(scene,{
          pages: JSON.parse(JSON.stringify(pages)),
          load: createPageLoader("https://test.invalid/", {
            fetch: async url => new Response(files.get(url.pathname.slice(1))),
            material: { emissive:[1,1,1], emissiveTexture:texture }
          }),
          maxBytes: pages.reduce((sum,p)=>sum+p.bytes,0),
          errorPixels:1,
          onError(error){console.error(error);}
        });
        const output=[];
        async function draw(camera) {
          const stats=stage.draw(scene,camera);
          read.drawImage(canvas,0,0);
          const [r,g,b]=read.getImageData(48,48,1,1).data;
          output.push([stream.stats.visible, stats.instances, stats.meshes,
            stats.textures, await stage.visibleCount(), g>200 && r<30 && b<30]);
        }
        const near = {eye:[0,10,10]};
        for (const camera of [
          {eye:[0,100,100]}, near, {eye:[0,10,10],target:[0,20,20]}, near,
          {eye:[0,100,100]}
        ]) {
          await stream.update(camera,canvas.width,canvas.height).idle();
          await draw(camera);
        }
        stream.dispose();
        await stream.idle();
        await draw(near);
        stage.dispose();
        await stage.whenLost;
        return {output, size:scene.size, stats:stream.stats, lost:stage.lost};
      };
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
import json, os, sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"], args=[
        "--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan"
    ])
    page=browser.new_page()
    page.on("console", lambda msg: print(msg.text,file=sys.stderr))
    page.route("http://localhost/", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
    page.goto("http://localhost/")
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("run()")))
    browser.close()
  `,
      ],
      { input: outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.equal(run.status, 0, run.stderr);
    const result = JSON.parse(run.stdout);
    if (!result) return t.skip("No WebGPU adapter available");
    const root = [1, 1, 1, 1, 1, true],
      children = [4, 4, 4, 1, 4, true],
      empty = [0, 0, 0, 0, 0, false];
    assert.deepEqual(
      result.output,
      [root, children, empty, children, root, empty],
      run.stdout + run.stderr,
    );
    assert.equal(result.size, 0);
    assert.equal(result.stats.failed, 0);
    assert.equal(result.stats.reservedBytes, 0);
    assert.equal(result.stats.loads, 10);
    assert.equal(result.stats.evictions, result.stats.loads);
    assert.equal(result.lost, true);
  },
);
