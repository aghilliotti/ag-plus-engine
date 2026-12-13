import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { createTimestampTimer, timestampBytes } from "../src/gpu-timing.js";
import { createGPUStage } from "../src/gpu-stage.js";
import { instrument } from "../velocity/profiler.js";

test("WebGPU timestamp ring skips busy frames and handles map failure, low precision and disposal", async (t) => {
  await assert.rejects(
    createGPUStage({ getContext() {} }, { timestamps: 1 }),
    /timestamps/,
  );
  globalThis.GPUBufferUsage = {
    QUERY_RESOLVE: 1,
    COPY_SRC: 2,
    MAP_READ: 4,
    COPY_DST: 8,
  };
  globalThis.GPUMapMode = { READ: 1 };
  t.after(() => {
    delete globalThis.GPUBufferUsage;
    delete globalThis.GPUMapMode;
  });
  let bytes = 0,
    destroyed = 0;
  const maps = [];
  const timer = createTimestampTimer({
    createQuerySet(descriptor) {
      assert.deepEqual(descriptor, { type: "timestamp", count: 2 });
      return {
        destroy() {
          destroyed++;
        },
      };
    },
    createBuffer({ size }) {
      bytes += size;
      return {
        mapState: "unmapped",
        async mapAsync() {
          this.data = await new Promise((resolve, reject) =>
            maps.push({ resolve, reject }),
          );
          this.mapState = "mapped";
        },
        getMappedRange() {
          return new BigUint64Array(this.data).buffer;
        },
        unmap() {
          this.mapState = "unmapped";
        },
        destroy() {
          destroyed++;
        },
      };
    },
  });
  assert.equal(bytes, timestampBytes);
  const pending = Array.from({ length: 4 }, () => timer.next().read());
  assert.equal(timer.next(), undefined);
  const big = 2n ** 61n;
  maps[3].resolve([big, big + 1234567n]);
  maps[2].reject(Error("lost"));
  maps[1].resolve([4n, 4n]);
  maps[0].resolve([2n, 1n]);
  assert.deepEqual(await Promise.all(pending), [null, null, null, 1.234567]);
  const last = timer.next().read();
  timer.dispose();
  timer.dispose();
  maps[4].resolve([100n, 200n]);
  assert.equal(await last, null);
  assert.equal(timer.next(), undefined);
  assert.equal(destroyed, 6);
});

test("Velocity associates WebGPU samples across reset and preserves report snapshots", async (t) => {
  globalThis.document = new EventTarget();
  t.after(() => {
    delete globalThis.document;
  });
  const pending = [];
  const profile = instrument(
    {
      timestamps: true,
      draw() {
        return Object.defineProperty({ uploadedBytes: 0 }, "gpuTime", {
          value: new Promise((resolve) => pending.push(resolve)),
        });
      },
      dispose() {},
    },
    new EventTarget(),
    "webgpu",
  );
  profile.stage.draw();
  profile.trace.reset();
  profile.stage.draw();
  profile.stage.draw();
  const snapshot = profile.report("before");
  pending[2](5);
  pending[0](99);
  await profile.flush(1);
  assert.deepEqual(
    profile.trace.read().map((frame) => frame.gpuMs),
    [null, 5],
  );
  pending[1](2);
  await profile.flush();
  assert.equal(snapshot.frames[1].gpuMs, null);
  const report = profile.report("after");
  assert.equal(report.gpuSource, "webgpu-timestamp-query");
  assert.equal(report.summary.gpu.mean, 3.5);
  assert.equal(JSON.stringify(report).includes("gpuTime"), false);
  profile.stage.dispose();
});

test(
  "WebGPU timestamps span empty, culled and postprocessed scenes without blocking draws",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
      import {createGPUStage,Scene,boxGeometry} from './src/native.js';
      import {instrument} from './velocity/profiler.js';
      window.run = async () => {
        const supported = (await navigator.gpu.requestAdapter()).features.has("timestamp-query");
        const canvas = document.createElement("canvas");
        canvas.width = 192; canvas.height = 108;
        const normal = await createGPUStage(canvas);
        if (normal.timestamps || normal.draw(new Scene()).gpuTime) throw Error("opt-in");
        normal.dispose();
        const scene = new Scene();
        const mesh = boxGeometry();
        for (let i=0;i<256;i++)
          scene.add({id:String(i),mesh,position:[i%16-8,Math.floor(i/16)-8,-5]});
        const results=[];
        for (const options of [{}, {hdr:{taa:true,bloom:0.3},shadows:true,shadowSize:512}]) {
          const stage = await createGPUStage(canvas,{...options,timestamps:true});
          if (stage.timestamps !== supported) throw Error("missing capability");
          const profile=instrument(stage,canvas,"webgpu");
          const draws = [profile.stage.draw(new Scene())];
          for(let i=0;i<5;i++) {
            scene.set("4",{position:[i,0,-1]});
            draws.push(profile.stage.draw(scene));
          }
          if (supported && (draws.slice(0,4).some(d=>!d.gpuTime) || draws[4].gpuTime))
            throw Error("unbounded query ring");
          await profile.flush(5000);
          const stats = profile.stage.draw(scene);
          await profile.flush(5000);
          const report=profile.report("timing");
          if (supported && (!stats.gpuTime || !report.summary.gpu)) throw Error("no GPU sample");
          if (!supported && report.summary.gpu) throw Error("fabricated GPU sample");
          if(report.frames.some(d=>"gpuTime" in d)) throw Error("promise in trace");
          const last=profile.stage.draw(scene);
          profile.stage.dispose();
          if(last.gpuTime && await last.gpuTime!==null) throw Error("disposed sample");
          results.push(report.summary.gpu?.samples ?? 0);
        }
        return {supported,results};
      };`,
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
import sys,json,os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-webgpu","--enable-unsafe-swiftshader","--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"])
    page=b.new_page()
    page.on("console",lambda msg: print(msg.text,file=sys.stderr))
    page.route("http://localhost/",lambda route:route.fulfill(content_type="text/html",body="<!doctype html>"))
    page.goto("http://localhost/")
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("run()")))
    b.close()
`,
      ],
      { input: outputFiles[0].text, encoding: "utf8", timeout: 90000 },
    );
    assert.equal(run.status, 0, run.stderr);
    assert.doesNotMatch(
      run.stderr,
      /validation error|invalid command|uncaptured|Error while/i,
    );
    const { supported, results } = JSON.parse(run.stdout);
    assert.ok(results.every((n) => (supported ? n > 0 : n === 0)));
    console.log("Timestamp support", supported, "samples", results);
  },
);

test("an adapter without timestamp-query receives the normal device request", async (t) => {
  const navigator = globalThis.navigator;
  const saved = Object.getOwnPropertyDescriptor(navigator, "gpu");
  const stop = Error("device request observed");
  let requests = 0;
  Object.defineProperty(navigator, "gpu", {
    configurable: true,
    value: {
      async requestAdapter() {
        return {
          features: new Set(),
          async requestDevice(options) {
            requests++;
            assert.equal(options, undefined);
            throw stop;
          },
        };
      },
    },
  });
  t.after(() => {
    if (saved) Object.defineProperty(navigator, "gpu", saved);
    else delete navigator.gpu;
  });
  await assert.rejects(
    createGPUStage({ getContext() {} }, { timestamps: true }),
    (e) => e === stop,
  );
  assert.equal(requests, 1);
});
