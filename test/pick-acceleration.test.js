import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "../src/scene.js";
import { pick } from "../src/scene-pick.js";

function layered(depths) {
  const positions = new Float32Array(
    depths.flatMap((z) => [0, 0, z, 1, 0, z, 0, 1, z]),
  );
  const indices = Uint32Array.from(
    { length: positions.length / 3 },
    (_, i) => i,
  );
  const normals = new Float32Array(
    depths.flatMap(() => [1, 0, 1, 1, 0, 1, 1, 0, 1]),
  );
  const uvs = new Float32Array(
    depths.flatMap((_, i) => [i, 0, i + 1, 0, i, 1]),
  );
  return { positions, indices, normals, uvs };
}
const front = [0, 0, -2];

test("nearest hit keeps its own transform and attributes across warm queries and scene edits", () => {
  const mesh = layered([1, 3, 2, 0, 4, 6, 5, 7]);
  const scene = new Scene()
    .add({ id: "a", mesh, scale: [-2, 3, 0.5] })
    .add({ id: "b", mesh, position: [-1, 0, -1], scale: [1, 2, 0.5] });
  const ray = () => pick(scene, [-0.5, 0.75, 4], front);
  const first = ray();
  assert.equal(first.id, "a");
  assert.deepEqual(first.point, [-0.5, 0.75, 3.5]);
  assert.deepEqual(first.uv, [7.25, 0.25]);
  assert.deepEqual(first.barycentric, [0.5, 0.25, 0.25]);
  assert.ok(Math.abs(first.normal[0] + 1 / Math.sqrt(17)) < 1e-14);
  assert.deepEqual(ray(), first);
  scene.set("a", { position: [10, 0, 0] });
  const next = ray();
  assert.equal(next.id, "b");
  assert.deepEqual(next.uv, [7.5, 0.375]);
  assert.equal(next.distance, 1.5);
  assert.deepEqual(first.point, [-0.5, 0.75, 3.5]);
});
test("mesh revisions invalidate instance bounds and triangle trees across scenes", () => {
  const mesh = { ...layered([1, 2, 3, 4, 5, 6, 7]), revision: 0 };
  const scenes = ["a", "b"].map((id) => new Scene().add({ id, mesh }));
  for (const scene of scenes)
    assert.equal(pick(scene, [0, 0, 10], front).distance, 3);
  for (let i = 0; i < mesh.positions.length; i += 3) mesh.positions[i] += 10;
  mesh.revision++;
  for (const scene of scenes) {
    assert.equal(pick(scene, [0, 0, 10], front, 3), null);
    assert.equal(pick(scene, [10, 0, 10], front, 3).distance, 3);
  }
});
test("coincident triangles preserve traversal order on either side of leaf cutoff", () => {
  for (const n of [1, 6, 7, 64]) {
    const mesh = layered(new Array(n).fill(0));
    mesh.normals.fill(0);
    const scene = new Scene().add({ id: "ties", mesh });
    const hit = pick(scene, [0.25, 0.25, 1], front, 1);
    assert.equal(hit.triangle, n - 1);
    assert.deepEqual(hit.normal, [0, 0, 1]);
    assert.deepEqual(hit.uv, [n - 0.75, 0.25]);
    assert.deepEqual(pick(scene, [0.25, 0.25, 1], front), hit);
  }
});
test("a bounded ray can leave half the mesh unvisited until a later query", () => {
  const mesh = layered(Array.from({ length: 256 }, (_, i) => i));
  const scene = new Scene().add({ id: "layers", mesh });
  for (const height of [255, 2, 126, 0, 201, 42, 255]) {
    const origin = [0.3, 0.3, height + 0.5];
    assert.equal(pick(scene, origin, front, 0.25), null);
    const hit = pick(scene, origin, front, 0.5);
    assert.equal(hit.triangle, height);
    assert.equal(hit.distance, 0.5);
  }
  for (let i = 0; i < 256; i++)
    assert.equal(pick(scene, [0.3, 0.3, i + 0.5], front).triangle, i);
});
