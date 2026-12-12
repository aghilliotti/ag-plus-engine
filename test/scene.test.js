import test from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { Scene, boxGeometry, sphereGeometry } from "../src/scene.js";

const mesh = boxGeometry();
const ids = (scene) =>
  scene
    .update()
    .map((n) => n.id)
    .sort();
const close = (n, x, e = 1e-5) =>
  assert.ok(Math.abs(n - x) < e, `${n} differs from ${x}`);
function point(matrix, p) {
  return [0, 1, 2].map((i) =>
    p.reduce((n, x, k) => n + matrix[i + 4 * k] * x, matrix[12 + i]),
  );
}

test("Local TRS composes through rotated parents and mirrored, nonuniform scales", () => {
  const h = Math.SQRT1_2;
  const scene = new Scene()
    .add({
      id: "a",
      position: [5, 6, 7],
      rotation: [0, 0, h, h],
      scale: [2, -3, 4],
    })
    .add({ id: "b", parent: "a", position: [1, 2, 3], rotation: [h, 0, 0, h] })
    .add({ id: "child", parent: "b", mesh, position: [0, 1, 0] });
  const m = scene.worldMatrix("child");
  point(m, [0, 0, 0]).forEach((v, i) => close(v, [11, 8, 23][i]));
  point(m, [2, 3, 4]).forEach((v, i) => close(v, [-1, 12, 35][i]));
  m.fill(0);
  assert.equal(scene.worldMatrix("child")[15], 1);
  assert.deepEqual(ids(scene), ["child"]);
  assert.equal(scene.size, 3);
  assert.equal(scene.revision, 3);
  assert.equal(scene.get("child").parent, "b");
  scene.set("child", { parent: null });
  assert.deepEqual(point(scene.worldMatrix("child"), [0, 0, 0]), [0, 1, 0]);
});

test("Dirty propagation touches only affected subtrees and keeps borrowed identities stable", () => {
  const position = [1, 2, 3],
    mat = { color: [0, 1, 0] };
  const s = new Scene()
    .add({ id: "a", position })
    .add({ id: "b", parent: "a", mesh })
    .add({ id: "c", parent: "b", mesh })
    .add({ id: "d", mesh });
  position[0] = 999;
  s.get("a").position[0] = 888;
  const list = s.update();
  assert.equal(list[0].matrix[12], 1);
  assert.equal(list[0].material, list[2].material);
  assert.deepEqual(s.stats, { visited: 4, recomputed: 4, renderable: 3 });
  const [b, c, d] = list;
  assert.equal(s.update(), list);
  assert.equal(s.stats.visited, 0);
  s.set("c", { position: [3, 4, 5] })
    .set("a", { position: [-1, 0, 0] })
    .set("a", { scale: [2, 3, 4] });
  const frame = s.update();
  assert.equal(s.stats.recomputed, 3);
  assert.notEqual(frame[0].matrix, b.matrix);
  assert.notEqual(frame[1].matrix, c.matrix);
  assert.equal(frame[2], d);
  assert.deepEqual([...frame[1].matrix.slice(12, 15)], [5, 12, 20]);
  const next = frame[1];
  s.set("c", { material: mat });
  const result = s.update()[1];
  assert.equal(result.matrix, next.matrix);
  assert.equal(result.mesh, mesh);
  assert.equal(result.material, mat);
  assert.deepEqual(s.stats, { visited: 1, recomputed: 0, renderable: 3 });
  s.set("c", { material: null });
  assert.equal(s.update()[1].material, d.material);
});

test("Visibility, reparenting and recursive removal handle pending edits and ID reuse", () => {
  const s = new Scene()
    .add({ id: "hide", visible: false })
    .add({ id: "a", parent: "hide", mesh })
    .add({ id: "b", parent: "a", mesh })
    .add({ id: "c", parent: "b", mesh })
    .add({ id: "d", mesh });
  assert.deepEqual(ids(s), ["d"]);
  s.set("b", { visible: false }).set("hide", { visible: true });
  assert.deepEqual(ids(s), ["a", "d"]);
  assert.equal(s.stats.recomputed, 0);
  s.set("hide", { visible: false })
    .set("b", { visible: true, parent: null })
    .set("b", { mesh: null });
  assert.deepEqual(ids(s), ["c", "d"]);
  s.set("a", { visible: true, parent: "b", mesh: null }).set("hide", {
    visible: true,
  });
  s.set("b", { mesh })
    .set("c", { position: [3, 4, 5] })
    .remove("hide");
  assert.deepEqual(ids(s), ["b", "c", "d"]);
  s.set("b", { scale: [2, 2, 2] })
    .remove("b")
    .add({ id: "b", mesh });
  assert.equal(s.size, 2);
  assert.deepEqual(ids(s), ["b", "d"]);
  assert.equal(s.worldMatrix("b")[0], 1);
  assert.throws(() => s.get("a"), /Unknown/);
  assert.throws(() => s.remove("c"), /Unknown/);
  assert.throws(() => s.worldMatrix("hide"), /Unknown/);
});

test("Malformed edits and cycles leave topology, transforms and revision unchanged", () => {
  const s = new Scene()
    .add({ id: "a", mesh })
    .add({ id: "b", parent: "a" })
    .add({ id: "c", parent: "b" });
  const before = s.get("a");
  for (const patch of [
    { id: "other" },
    { foo: 0 },
    { parent: "a" },
    { parent: "c" },
    { parent: "x" },
    { position: [1, 2] },
    { position: [0, 0, NaN] },
    { position: [0, 1e45, 1] },
    { scale: [1, -0, 1] },
    { scale: [1, 1e-99, 1] },
    { visible: 1 },
    { rotation: [1, 0, 1, 0] },
    { rotation: [0, 0, 0, 0] },
    { rotation: [1, 0, 0, Infinity] },
    { mesh: {} },
    { mesh: { ...mesh, indices: new Uint32Array([0, 1, 24]) } },
    { mesh: { ...mesh, indices: new Uint8Array([0, 1, 2]) } },
    { mesh: { ...mesh, normals: new Float32Array(6) } },
    { mesh: { ...mesh, uvs: new Float32Array(48).fill(NaN) } },
    { mesh: { ...mesh, positions: new Float32Array(72).fill(Infinity) } },
    { material: { color: [0, 1, 1.1] } },
    { material: { emissive: [0, -1, 1] } },
    { material: { metallic: NaN } },
    { material: { roughness: 2 } },
    { material: { doubleSided: 1 } },
    { material: { baseColorTexture: "https://example.invalid" } },
    { material: { baseColorTexture: { width: 0, height: 32 } } },
  ]) {
    assert.throws(() => s.set("a", patch));
    assert.equal(s.revision, 3);
    assert.deepEqual(s.get("a"), before);
  }
  for (const id of [null, undefined, 2, "a", "", "   "])
    assert.throws(() => s.add({ id }));
  assert.throws(() => s.set("b", { parent: null, position: [0, NaN, 0] }));
  assert.equal(s.get("b").parent, "a");
  assert.equal(s.size, 3);
  assert.deepEqual(ids(s), ["a"]);
});

test("Composed overflow is rejected and can be repaired before the next good frame", () => {
  const s = new Scene()
    .add({ id: "root", scale: [1e30, 1, 1] })
    .add({ id: "a", parent: "root", scale: [1e30, 1, 1], mesh });
  assert.throws(() => s.update(), /world transform/);
  s.set("root", { scale: [1e-30, 1, 1] });
  close(s.update()[0].matrix[0], 1);
  assert.equal(s.update().length, 1);
});

function checkTriangles({ positions, indices, normals, uvs }) {
  assert.equal(positions.length, normals.length);
  assert.equal(uvs.length * 3, positions.length * 2);
  assert.ok(uvs.every((x) => x >= 0 && x <= 1));
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = Array.from(indices.slice(i, i + 3), (n) => 3 * n);
    const vec = (k) =>
      [0, 1, 2].map((j) => positions[k + j] - positions[a + j]);
    const [x, y, z] = vec(b),
      [u, v, w] = vec(c);
    const cross = [y * w - z * v, z * u - x * w, x * v - y * u];
    for (const offset of [a, b, c]) {
      const dot = (values) =>
        cross.reduce((sum, n, j) => sum + n * values[offset + j], 0);
      assert.ok(
        dot(positions) > 0 && dot(normals) > 0,
        "outward nondegenerate triangle",
      );
      close(Math.hypot(...normals.slice(offset, offset + 3)), 1);
    }
  }
}

test("Unit box and UV sphere have indexed outward faces, seam duplicates and finite unit normals", () => {
  assert.equal(mesh.indices.length, 36);
  const box = boxGeometry(2, 4, 8);
  checkTriangles(box);
  box.positions.forEach((x, i) => assert.equal(Math.abs(x), [1, 2, 4][i % 3]));
  for (const segments of [3, 4, 7, 32]) {
    const sphere = sphereGeometry(2, segments);
    checkTriangles(sphere);
    for (let i = 0; i < sphere.positions.length; i += 3)
      close(Math.hypot(...sphere.positions.slice(i, i + 3)), 2);
    for (let i = 0; i < sphere.positions.length; i += 3 * (segments + 1)) {
      for (let j = 0; j < 3; j++)
        assert.equal(
          sphere.positions[i + j],
          sphere.positions[i + 3 * segments + j],
        );
    }
  }
  const high = sphereGeometry(1, 384);
  assert.ok(high.indices instanceof Uint32Array);
  assert.ok(high.indices.some((x) => x > 65535));
  for (const n of [Infinity, NaN, 0, -1, 1e100]) {
    assert.throws(() => boxGeometry(1, n, 1));
    assert.throws(() => sphereGeometry(n));
  }
  for (const n of [NaN, 2, 2.5, 1025])
    assert.throws(() => sphereGeometry(1, n));
});

test("Deep hierarchy updates iteratively, with no traversal on idle frames", (t) => {
  const scene = new Scene(),
    count = 25000;
  const begin = performance.now();
  for (let i = 0; i < count; i++)
    scene.add({
      id: String(i),
      parent: i ? String(i - 1) : null,
      position: [1, 0, 0],
      mesh,
    });
  assert.equal(scene.update().length, count);
  assert.equal(scene.stats.recomputed, count);
  assert.equal(scene.worldMatrix(String(count - 1))[12], count);
  const built = performance.now();
  const list = scene.update();
  for (let i = 0; i < 10000; i++) assert.equal(scene.update(), list);
  const idle = performance.now();
  assert.deepEqual(scene.stats, {
    visited: 0,
    recomputed: 0,
    renderable: count,
  });
  scene.set(String(count - 1), { position: [2, 0, 0] }).update();
  assert.equal(scene.stats.visited, 1);
  scene.set("0", { position: [2, 0, 0] }).update();
  assert.equal(scene.stats.recomputed, count);
  assert.equal(scene.worldMatrix(String(count - 1))[12], count + 2);
  const end = performance.now();
  t.diagnostic(
    `${count} linked meshes, Node ${process.version}. Build + update ${(built - begin).toFixed(2)} ms, 10k idle calls ${(idle - built).toFixed(2)} ms, leaf + root updates ${(end - idle).toFixed(2)} ms.`,
  );
  scene.remove("0");
  assert.equal(scene.size, 0);
  assert.equal(scene.update().length, 0);
});

// Reference implementation applies transforms to points directly. It does not
// share matrix composition, the dirty flags or rendering order with Scene.
test("Mixed edits agree with a fresh traversal of every parent chain", () => {
  let seed = 0xff8102;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const scene = new Scene(),
    nodes = [];
  function edit(i) {
    const angle = (random() - 0.5) * Math.PI;
    return {
      parent: i && random() > 0.12 ? String(Math.floor(random() * i)) : null,
      position: [random(), random(), random()],
      rotation: [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)],
      scale: [1, random() < 0.5 ? -1 : 1, 0.99],
      visible: random() > 0.14,
      mesh: random() < 0.75 ? mesh : null,
    };
  }
  const keys = Object.keys(edit(0));
  for (let i = 0; i < 64; i++) {
    const node = { id: String(i), ...edit(i) };
    nodes.push(node);
    scene.add(node);
  }
  for (let frame = 0; frame < 200; frame++) {
    for (let j = 0; j < 10; j++) {
      const i = Math.floor(random() * nodes.length),
        key = keys[Math.floor(random() * keys.length)];
      const patch = { [key]: edit(i)[key] };
      scene.set(String(i), patch);
      Object.assign(nodes[i], patch);
    }
    const records = scene.update(),
      rendered = new Set(records.map((r) => r.id));
    assert.equal(rendered.size, records.length);
    for (const n of nodes) {
      let [x, y, z] = [2, 3, -1],
        shown = true;
      for (
        let p = n;
        p;
        p = p.parent === null ? null : nodes[Number(p.parent)]
      ) {
        shown = shown && p.visible;
        const a = 2 * Math.atan2(p.rotation[2], p.rotation[3]);
        const u = p.scale[0] * x,
          v = p.scale[1] * y;
        x = p.position[0] + u * Math.cos(a) - v * Math.sin(a);
        y = p.position[1] + u * Math.sin(a) + v * Math.cos(a);
        z = p.position[2] + p.scale[2] * z;
      }
      assert.equal(rendered.has(n.id), shown && !!n.mesh);
      point(scene.worldMatrix(n.id), [2, 3, -1]).forEach((v, k) =>
        close(v, [x, y, z][k]),
      );
    }
  }
});

test("Bound transforms validate atomically and never target a replacement node", () => {
  const scene = new Scene()
    .add({ id: "group" })
    .add({ id: "box", parent: "group", mesh: boxGeometry() });
  const write = scene.bindTransform("group");
  const p = new Float32Array([1, 2, 3]);
  write(p, [0, 0, 0, 1], [2, 2, 2]);
  p[1] = 5;
  assert.deepEqual([...scene.worldMatrix("box").slice(12, 15)], [1, 2, 3]);
  assert.throws(() => write([8, 9, 1], [0, 0, 0, 0]));
  assert.throws(() => write([8, 9, 1], undefined, [1, 0, 1]));
  assert.deepEqual(scene.get("group").position, [1, 2, 3]);
  const original = scene.update()[0].matrix;
  write([9, 8, 7]);
  assert.notEqual(scene.update()[0].matrix, original);
  assert.deepEqual([...original.slice(12, 15)], [1, 2, 3]);
  scene.remove("group").add({ id: "group" });
  assert.throws(() => write([7, 6, 5]), /Removed/);
  assert.deepEqual(scene.get("group").position, [0, 0, 0]);
});

test("Failed world update leaves the pending queue repairable after dense removal", () => {
  const s = new Scene()
    .add({ id: "g", scale: [1e30, 1, 1] })
    .add({ id: "a", parent: "g", scale: [1e30, 1, 1] })
    .add({ id: "b", parent: "g", mesh: boxGeometry() });
  assert.throws(() => s.update(), /world transform/);
  s.remove("a").set("g", { scale: [2, 2, 2] });
  assert.equal(s.update()[0].matrix[0], 2);
  assert.equal(s.update().length, 1);
  assert.equal(s.stats.visited, 0);
});

test("Alpha options and tangents validate before a resource replacement", () => {
  const valid = {
    ...mesh,
    tangents: new Float32Array((mesh.positions.length / 3) * 4),
  };
  for (let i = 0; i < valid.tangents.length; i += 4)
    valid.tangents.set([1, 0, 0, i % 8 ? 1 : -1], i);
  const scene = new Scene().add({ id: "mesh", mesh: valid });
  for (const alphaMode of ["MASK", "OPAQUE", "BLEND"])
    scene.set("mesh", { material: { alphaMode, opacity: 0, alphaCutoff: 1 } });
  const before = scene.revision;
  for (const material of [
    { alphaMode: "mask" },
    { alphaMode: null },
    { opacity: "1" },
    { opacity: Infinity },
    { opacity: 1.1 },
    { opacity: -0.1 },
    { alphaCutoff: NaN },
    { alphaCutoff: -1 },
    { alphaCutoff: 1.01 },
  ])
    assert.throws(() => scene.set("mesh", { material }), /alpha|opacity/);
  for (const tangents of [
    new Float64Array(valid.tangents),
    valid.tangents.slice(4),
    ...[
      [0, 0, 0, 1],
      [1, 0, 0, 0],
      [1, 0, 0, 2],
      [1, 0, NaN, 1],
      [0, 0, 0.9, -1],
    ].map((v) => {
      const copy = valid.tangents.slice();
      copy.set(v, copy.length - 4);
      return copy;
    }),
  ])
    assert.throws(
      () => scene.set("mesh", { mesh: { ...mesh, tangents } }),
      /tangents/,
    );
  assert.equal(scene.revision, before);
  assert.equal(scene.update()[0].mesh, valid);
});
