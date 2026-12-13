import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { prepareLights, prepareLightData } from "../src/lights.js";
import { Scene } from "../src/scene.js";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

test("light preflight rejects malformed uniforms and invalid cone or range combinations", () => {
  for (const value of [
    null,
    {},
    new Array(17).fill({ type: "point" }),
    new Array(1),
    [null],
    [{}],
  ])
    assert.throws(() => prepareLights(value), /light/i);
  for (const patch of [
    { node: "" },
    { position: [0, 0] },
    { position: [0, 0, Infinity] },
    { direction: [0, 0, 0] },
    { color: [0, -1, 0] },
    { color: [0, 0, 1e32], intensity: 1e10 },
    { intensity: -1 },
    { intensity: NaN },
    { range: 0 },
    { range: Infinity },
    { range: null },
    { range: 1, type: "directional" },
    { type: "point", innerConeAngle: 0 },
    { outerConeAngle: 0 },
    { outerConeAngle: 2 },
    { innerConeAngle: -1 },
    { innerConeAngle: 0.5, outerConeAngle: 0.5 },
    { innerConeAngle: 0.5, outerConeAngle: 0.50000000001 },
    { outerConeAngle: NaN },
  ])
    assert.throws(() => prepareLights([{ type: "spot", ...patch }]), /light/i);
});

test("live light data follows parent transforms, local offsets and program replacement", () => {
  const scene = new Scene()
    .add({ id: "base", position: [1, 2, 3], rotation: [0, 1, 0, 0] })
    .add({ id: "lamp", parent: "base", position: [1, 2, 3], scale: [2, 3, 4] });
  const lights = [
    {
      type: "spot",
      node: "lamp",
      position: [1, 1, 1],
      range: 5,
      color: [0.5, 1, 0],
      intensity: 2,
      outerConeAngle: Math.PI / 2,
    },
  ];
  const bind = prepareLights(lights);
  let lookups = 0,
    uploads = 0,
    count,
    data;
  const gl = {
    getUniformLocation(program, name) {
      lookups++;
      return name;
    },
    uniform1i(name, n) {
      assert.equal(name, "agLightCount");
      count = n;
    },
    uniform4fv(name, values, start, size) {
      assert.equal(name, "agLightData[0]");
      uploads++;
      data = Array.from(values.slice(start, start + size), (n) => n || 0);
    },
  };
  const program = {};
  bind(gl, program, scene);
  assert.deepEqual(data, [-2, 7, -4, 5, 0, 0, 1, 0, 1, 2, 0, 2]);
  scene.set("base", { position: [5, 6, 7] });
  lights[0].intensity = 0;
  lights.push({
    type: "directional",
    direction: new Float32Array([0, -10, 0]),
  });
  bind(gl, program, scene);
  assert.equal(lookups, 2);
  assert.equal(count, 1);
  assert.deepEqual(data, [0, 0, 0, -1, 0, -1, 0, 0, 1, 1, 1, 0]);
  // The shared CPU packer still validates and transforms every entry. Only
  // the WebGL transfer excludes the dormant lamp.
  assert.deepEqual(
    Array.from(prepareLightData(lights)(scene), (n) => n || 0),
    [2, 11, 0, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 0, -1, 0, -1, 0, 0, 1, 1, 1, 0],
  );
  lights[1].intensity = -1;
  assert.throws(() => bind(gl, program, scene), /intensity/);
  assert.equal(uploads, 2);
  scene.remove("lamp");
  assert.throws(() => bind(gl, program, scene), /lamp/);
  lights.length = 0;
  bind(gl, {}, scene);
  assert.equal(lookups, 4);
  assert.equal(count, 0);
  assert.equal(uploads, 2);
});

test("WebGL packs only nonzero RGB energy and preserves order across toggles", () => {
  const lights = [
    { type: "spot", intensity: 0 },
    { type: "point", color: [0, 0, 1] },
    { type: "point", color: [0, 0, 0] },
    { type: "directional", color: [1, 0, 0] },
    { type: "point", color: [0, 1, 0], intensity: 1e-30 },
  ];
  const program = {};
  let count,
    uploads = 0,
    payload;
  const gl = {
    getUniformLocation(_, key) {
      return key;
    },
    uniform1i(_, value) {
      count = value;
    },
    uniform4fv(_, packet, start, size) {
      payload = packet.slice(start, start + size);
      uploads++;
    },
  };
  const bind = prepareLights(lights);
  function check(colors) {
    const key = bind(gl, program);
    assert.equal(count, colors.length);
    assert.equal(key.length, 12 * count);
    if (count > 0) assert.deepEqual(payload, key);
    for (const [i, color] of colors.entries()) {
      const offset = i * 12 + 8;
      assert.deepEqual(key.slice(offset, offset + 3), new Float32Array(color));
    }
  }
  check([
    [0, 0, 1],
    [1, 0, 0],
    [0, 1e-30, 0],
  ]);
  lights[0].intensity = 3;
  lights[2].color = [0, 0.25, 0];
  check([
    [3, 3, 3],
    [0, 0, 1],
    [0, 0.25, 0],
    [1, 0, 0],
    [0, 1e-30, 0],
  ]);
  lights.forEach((light) => (light.intensity = 0));
  check([]);
  assert.equal(uploads, 2);
  lights[3].intensity = 0.25;
  check([[0.25, 0, 0]]);
  lights[0].range = -1;
  assert.throws(() => bind(gl, program), /range/);
});

function render(prepareLights, lightGLSL, radianceGLSL) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl2");
  const program = gl.createProgram();
  function attach(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, "#version 300 es\nprecision highp float;\n" + src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  attach(
    gl.VERTEX_SHADER,
    "void main(){gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;}",
  );
  attach(
    gl.FRAGMENT_SHADER,
    radianceGLSL +
      lightGLSL +
      `
    out vec4 result;
    void main(){
      vec3 N=vec3(0.,0.,1.);
      result=vec4(agLights(vec3(0.),N,N,vec3(1.),0.,1.),1.);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const lights = [],
    bind = prepareLights(lights);
  function sample(...sources) {
    lights.splice(0, lights.length, ...sources);
    bind(gl, program);
    gl.drawArrays(gl.POINTS, 0, 1);
    const pixel = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (gl.getError() !== gl.NO_ERROR) throw Error("WebGL error");
    return pixel[0];
  }
  const point = { type: "point", position: [0, 0, 1], intensity: 2 };
  const spot = { ...point, type: "spot", outerConeAngle: Math.PI / 2 };
  const directional = { type: "directional", intensity: 2 };
  return [
    sample(point),
    sample({ ...point, position: [0, 0, 2] }),
    sample({ ...point, range: 1 }),
    sample({ ...point, range: 2 }),
    sample({ ...point, position: [0, 0, 0] }),
    sample(spot),
    sample({ ...spot, direction: [Math.sqrt(3), 0, -1] }),
    sample({ ...spot, direction: [0, 0, 1] }),
    sample(directional),
    sample({ ...spot, intensity: 0 }, point, {
      ...directional,
      color: [0, 0, 0],
    }),
    sample(...Array(16).fill({ ...point, intensity: 0 })),
    sample(...Array(16).fill({ ...directional, intensity: 0.125 })),
    sample(),
  ];
}

test(
  "WebGL2 direct lighting obeys inverse square, range, spot cones and additive count",
  {
    skip: !process.env.CHROME && "set CHROME to a Chromium executable",
  },
  async () => {
    const result = await build({
      stdin: {
        contents: `
    import {prepareLights,lightGLSL} from './lights.js';
    import {radianceGLSL} from './radiance.js';
    globalThis.verify=()=> (${render.toString()})(prepareLights,lightGLSL,radianceGLSL);`,
        resolveDir: fileURLToPath(new URL("../src/", import.meta.url)),
      },
      bundle: true,
      write: false,
    });
    const run = spawnSync(
      "python",
      [
        "-c",
        `
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(offline=True)
    page.add_script_tag(content=sys.stdin.read())
    print(page.evaluate("verify()"))
    browser.close()
`,
      ],
      { input: result.outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    const samples = JSON.parse(run.stdout);
    const expected = [1, 0.25, 0, 15 / 16, 0, 1, 0.5, 0, 1, 1, 0, 1, 0];
    assert.equal(samples.length, expected.length);
    assert.ok(samples[0] > 145 && samples[0] < 170);
    expected.forEach((ratio, i) =>
      assert.ok(
        Math.abs(samples[i] - samples[0] * ratio) <= 1,
        "sample " + i + ": " + samples[i],
      ),
    );
  },
);
