import test from "node:test";
import assert from "node:assert/strict";
import { decodeGLB, streamGLB } from "../src/assets.js";
import { sculpture } from "../assets/geometry.js";
test("embedded geometry and index validation", () => {
  const file = sculpture(30, 8),
    mesh = decodeGLB(file);
  assert.equal(mesh.vertices.length, 30 * 8 * 4);
  assert.equal(mesh.indices.length, 30 * 8 * 6);
  assert.ok(mesh.radius > 1);
  assert.throws(() => decodeGLB(file.slice(0, -4)), /glTF/);
  const view = new DataView(file);
  view.setUint32(file.byteLength - 4, 240, true);
  assert.throws(() => decodeGLB(file), /invalid index/);
  view.setFloat32(28 + view.getUint32(12, true), NaN, true);
  assert.throws(() => decodeGLB(file), /non-finite/);
});
test("LOD fetch is pull-based and accounts for transferred bytes", async () => {
  const calls = [],
    a = sculpture(12, 4),
    b = sculpture(24, 8);
  const stream = streamGLB(["low", "high"], {
    fetcher: (url) => {
      calls.push(url);
      return new Response(url === "low" ? a : b);
    },
  });
  assert.deepEqual(calls, []);
  assert.equal((await stream.next()).value.loaded, a.byteLength);
  assert.deepEqual(calls, ["low"]);
  assert.equal((await stream.next()).value.loaded, a.byteLength + b.byteLength);
  assert.ok((await stream.next()).done);
});
test("budget, cancellation and HTTP failure stop the stream", async () => {
  const controller = new AbortController(),
    file = sculpture(10, 5);
  const fetcher = () => new Response(file);
  const stream = streamGLB(["a", "b"], { fetcher, signal: controller.signal });
  await stream.next();
  controller.abort();
  await assert.rejects(stream.next(), { name: "AbortError" });
  await assert.rejects(
    streamGLB(["a", "b"], { fetcher, limit: 10 }).next(),
    /budget/,
  );
  await assert.rejects(
    streamGLB(["a"], {
      fetcher: () => new Response(null, { status: 404 }),
    }).next(),
    /404/,
  );
});
