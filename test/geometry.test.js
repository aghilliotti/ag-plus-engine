import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { resolveObjectURL } from "node:buffer";
import { runInNewContext } from "node:vm";
import { prepareGeometry } from "../src/geometry.js";

const triangle = {
  positions: [0, 0, 0, 1, 0, 0, 0, 1, 0],
  indices: [0, 1, 2],
};

test("geometry owns every output buffer and normalizes supplied normals", async () => {
  const input = {
    positions: Float32Array.from(triangle.positions),
    indices: Uint16Array.from(triangle.indices),
    normals: Float32Array.from([0, 0, 2, 0, 0, -4, 0, 3, 0]),
    uvs: Float32Array.from([0, 0, 1, 0, 0, 1]),
  };
  const expected = structuredClone(input);
  const out = await prepareGeometry(input);
  assert.deepEqual([...out.normals], [0, 0, 1, 0, 0, -1, 0, 1, 0]);
  assert.ok(out.indices instanceof Uint16Array);
  for (const k of Object.keys(out)) {
    assert.notEqual(input[k].buffer, out[k].buffer);
    out[k].fill(99);
  }
  assert.deepEqual(input, expected);
});

test("shared vertices use area weights and preserve winding", async () => {
  const mesh = await prepareGeometry(
    {
      positions: [...triangle.positions, 0, 0, 2],
      indices: [0, 1, 2, 0, 3, 1],
    },
    { worker: false },
  );
  assert.deepEqual(
    mesh.normals,
    Float32Array.from([
      0,
      2 / Math.sqrt(5),
      1 / Math.sqrt(5),
      0,
      2 / Math.sqrt(5),
      1 / Math.sqrt(5),
      0,
      0,
      1,
      0,
      1,
      0,
    ]),
  );
  assert.equal(mesh.uvs, undefined);
});

test("handles extreme float32 coordinates, degenerate and isolated vertices", async () => {
  for (const scale of [1e-35, 1e36]) {
    const mesh = await prepareGeometry({
      positions: triangle.positions.map((x) => x * scale),
      indices: triangle.indices,
    });
    assert.deepEqual([...mesh.normals], [0, 0, 1, 0, 0, 1, 0, 0, 1]);
  }
  const p = new Float32Array(65537 * 3);
  p.set(triangle.positions);
  const mesh = await prepareGeometry({
    positions: p,
    indices: [0, 1, 2, 2, 1, 0, 65536, 65536, 0],
  });
  assert.ok(mesh.indices instanceof Uint32Array);
  assert.equal(mesh.indices[6], 65536);
  for (let i = 0; i < mesh.normals.length; i++)
    assert.equal(mesh.normals[i], Number(i % 3 === 1));
});

test("rejects bad array shapes, values, directions and indices before coercion", async () => {
  for (const [name, values] of Object.entries({
    positions: [
      null,
      [],
      [0, 1],
      new DataView(new ArrayBuffer(12)),
      ["0", 0, 0],
      [NaN, 0, 0],
      [1e39, 0, 0],
      new Array(9),
    ],
    indices: [
      [],
      [0, 1],
      [0, -1, 1],
      [0, 1.5, 1],
      [0, 1, 3],
      [0, 1, Infinity],
      [0, 1, "2"],
      new BigUint64Array(3),
    ],
    uvs: [null, [0, 0], [0, 0, 1, 0, 0, Infinity]],
    normals: [[0, 0, 1], new Float32Array(9), [0, 1, 0, 1, 0, 0, 0, 0, NaN]],
  })) {
    for (const v of values)
      await assert.rejects(
        prepareGeometry({ ...triangle, [name]: v }),
        new RegExp(name),
      );
  }
  await assert.rejects(prepareGeometry(triangle, { worker: 1 }), /worker/);
  await assert.rejects(prepareGeometry(triangle, { signal: {} }), /signal/);
});

test("abort before dispatch and during fallback", async () => {
  const c = new AbortController();
  const pending = prepareGeometry(triangle, {
    worker: false,
    signal: c.signal,
  });
  c.abort();
  await assert.rejects(pending, { name: "AbortError" });
  await assert.rejects(prepareGeometry(triangle, { signal: c.signal }), {
    name: "AbortError",
  });
});

test("minified classic bundle runs its Blob in an isolated realm and cleans up", async () => {
  const result = await build({
    entryPoints: ["src/geometry.js"],
    bundle: true,
    format: "iife",
    globalName: "Native",
    minify: true,
    write: false,
  });
  const urls = [];
  let terminated = 0,
    delivered = 0;
  const realm = {
    Blob,
    URL,
    Worker: class {
      constructor(url) {
        this.source = resolveObjectURL(url).text();
        urls.push(url);
      }
      async postMessage(data) {
        const self = {
          postMessage: (payload, transfer = []) => {
            delivered++;
            this.onmessage({ data: structuredClone(payload, { transfer }) });
          },
        };
        const code = await this.source;
        if (this.closed) return;
        runInNewContext(code, { self });
        self.onmessage({ data: structuredClone(data) });
      }
      terminate() {
        this.closed = true;
        terminated++;
      }
    },
  };
  runInNewContext(result.outputFiles[0].text, realm);
  const prepare = realm.Native.prepareGeometry;
  assert.deepEqual(await prepare(triangle), await prepareGeometry(triangle));
  await assert.rejects(
    prepare({ ...triangle, indices: [-1, 0, 0] }),
    /indices/,
  );
  const c = new AbortController();
  const pending = prepare(triangle, { signal: c.signal });
  c.abort("cancel");
  await assert.rejects(pending, (e) => e === "cancel");
  assert.equal(delivered, 2);
  assert.equal(terminated, 3);
  for (const url of urls) assert.equal(resolveObjectURL(url), undefined);
  realm.Worker = class {
    constructor() {
      throw Error("blocked");
    }
  };
  assert.deepEqual([...(await prepare(triangle)).indices], triangle.indices);
  realm.Worker = class {
    postMessage() {
      this.onerror({ preventDefault() {} });
    }
    terminate() {
      terminated++;
    }
  };
  assert.deepEqual([...(await prepare(triangle)).indices], triangle.indices);
  assert.equal(terminated, 4);
});
test("mesh preparation preserves authored tangent frames and rejects invalid handedness", async () => {
  const input = {
    ...triangle,
    tangents: [1, 0, 0, 1, 1, 0, 0, -1, 1, 0, 0, 1],
  };
  const mesh = await prepareGeometry(input);
  assert.deepEqual([...mesh.tangents], input.tangents);
  input.tangents[3] = 0;
  assert.equal(mesh.tangents[3], 1);
  await assert.rejects(prepareGeometry(input), /tangent/);
});
