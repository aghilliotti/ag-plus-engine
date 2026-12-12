import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { bakeEnvironment, bindEnvironment } from "../src/environment.js";

const source = { width: 1, height: 1, data: new Float32Array([4, 0.25, 0]) };
const small = { size: 8, levels: 3, samples: 32 };
function near(actual, expected, tolerance) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${actual} differs from ${expected}`,
  );
}

test("constant HDR is preserved and split-sum BRDF matches analytic limits", () => {
  const env = bakeEnvironment(source, small);
  const stride = 6 * env.size ** 2;
  assert.equal(env.data.length, stride * 4);
  for (let i = 0; i < stride * 3; i++)
    assert.equal(env.data[i], source.data[i % 3]);
  const lut = env.data.subarray(stride * 3);
  for (let i = 0; i < stride; i += 3) {
    assert.ok(
      lut[i] >= 0 && lut[i + 1] >= 0 && lut[i] + lut[i + 1] <= 1.000001,
    );
  }
  near(lut[45], 1, 0.001);
  near(lut[46], 0, 0.001);
  assert.ok(lut[1] > 0.85);
  // At V=N, alpha=1, F=1, integrate mu/(1+mu) over [0,1].
  near(lut.at(-3) + lut.at(-2), 1 - Math.log(2), 0.0001);
  assert.deepEqual(env, bakeEnvironment(source, small));
});

test("cosine convolution of a first-order sky tracks the surface normal", () => {
  const size = 16,
    width = 2 * size;
  const data = new Float32Array(6 * size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < width; x++) {
      const theta = (Math.PI * (y + 0.5)) / size,
        phi = Math.PI * ((x + 0.5) / size - 1);
      data.set(
        [
          1 + Math.sin(theta) * Math.cos(phi),
          1 + Math.cos(theta),
          1 + Math.sin(theta) * Math.sin(phi),
        ],
        3 * (y * width + x),
      );
    }
  const env = bakeEnvironment(
    { width, height: size, data },
    { size, levels: 3, samples: 512 },
  );
  assert.deepEqual(env.data.slice(0, data.length), data);
  for (let i = 0; i < data.length; i++) {
    near(env.data[2 * data.length + i], 1 + ((data[i] - 1) * 2) / 3, 0.025);
  }
  const center = 3 * (8 * width + 16);
  assert.ok(
    env.data[data.length + center] > env.data[2 * data.length + center],
  );
  assert.ok(env.data[data.length + center] < data[center]);
});

test("downsampling retains subpixel lights with solid-angle weighting", () => {
  const data = new Float32Array(32 * 16 * 3);
  data[0] = data[3 * 32] = 8;
  data[1] = 8;
  const env = bakeEnvironment({ width: 32, height: 16, data }, small);
  near(env.data[0], 4, 1e-6);
  near(
    env.data[1],
    (4 * (1 - Math.cos(Math.PI / 16))) / (1 - Math.cos(Math.PI / 8)),
    1e-6,
  );
});

test("reject malformed sources, settings and serialized arrays", () => {
  for (const options of [
    { size: 9 },
    { size: 0 },
    { levels: 1 },
    { levels: 17 },
    { samples: 1.5 },
    { samples: 2049 },
  ]) {
    assert.throws(() => bakeEnvironment(source, options), RangeError);
  }
  for (const input of [
    { width: -1 },
    { height: 0 },
    { data: new Uint8Array(3) },
    { data: new Float32Array(4) },
    ...[NaN, Infinity, -1, 65505].map((x) => ({
      data: new Float32Array([x, 1, 1]),
    })),
  ]) {
    assert.throws(
      () => bakeEnvironment({ ...source, ...input }, small),
      RangeError,
    );
  }
  assert.throws(
    () => bindEnvironment(null, null, { ...small, data: source.data }),
    RangeError,
  );
});

test(
  "WebGL2 samples a filtered RGB16F probe and its integrated BRDF",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
    import {bakeEnvironment,environmentGLSL,bindEnvironment} from "./src/environment.js";
    window.run=()=>{
      const gl=document.createElement("canvas").getContext("webgl2");
      const program=gl.createProgram();
      function attach(type,code){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,"#version 300 es\\nprecision highp float;\\n"+code);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);
      }
      attach(gl.VERTEX_SHADER,"void main(){gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;}");
      attach(gl.FRAGMENT_SHADER,environmentGLSL+"\\nuniform vec2 mr;out vec4 pixel;void main(){vec3 n=vec3(0.,1.,0.);pixel=vec4(.25*agEnvironment(n,n,vec3(1.),mr.x,mr.y),1.);}");
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.viewport(0,0,1,1);
      let texture;
      const env=bakeEnvironment({width:1,height:1,data:new Float32Array([4,2,0])},{size:8,levels:3,samples:32});
      const bytes=bindEnvironment(gl,program,env,7,{make(type){return texture=gl["create"+type]()}});
      const results=[bytes,gl.getParameter(gl.ACTIVE_TEXTURE)===gl.TEXTURE0];
      for(const [m,r] of [[1,0],[1,1],[0,.3]]){
        gl.uniform2f(gl.getUniformLocation(program,"mr"),m,r);
        gl.drawArrays(gl.POINTS,0,1);
        const p=new Uint8Array(4);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
        results.push(...p);
      }
      gl.deleteTexture(texture);
      return [...results,gl.getError()];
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
import os,sys,json
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
  page=b.new_page()
  page.add_script_tag(content=sys.stdin.read())
  print(json.dumps(page.evaluate("run()")))
  b.close()
`,
      ],
      { encoding: "utf8", input: outputFiles[0].text },
    );
    assert.equal(run.status, 0, run.stderr);
    const [bytes, restored, ...pixels] = JSON.parse(run.stdout);
    assert.equal(bytes, 3072);
    assert.equal(restored, true);
    assert.equal(pixels.pop(), 0);
    [255, 128, 0, 255, 78, 39, 0, 255, 255, 128, 0, 255].forEach((value, i) =>
      near(pixels[i], value, 1),
    );
  },
);
