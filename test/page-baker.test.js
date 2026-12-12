import test from "node:test";
import assert from "node:assert/strict";
import { boxGeometry } from "../src/scene.js";
import {
  bakeHeightfield,
  encodeMeshPage,
  decodeMeshPage,
  createPageLoader,
} from "../src/page-baker.js";

test("AGP1 retains optional attributes and index width, supports fs slices", () => {
  const mesh = boxGeometry();
  mesh.indices = new Uint32Array(mesh.indices);
  mesh.tangents = new Float32Array((mesh.positions.length / 3) * 4);
  for (let i = 0; i < mesh.tangents.length; i += 4)
    mesh.tangents.set([1, 0, 0, -1], i);
  const bytes = encodeMeshPage(mesh);
  const views = decodeMeshPage(bytes);
  assert.deepEqual(views, mesh);
  assert.ok(Object.values(views).every((view) => view.buffer === bytes));
  const file = Buffer.concat([Buffer.of(0), Buffer.from(bytes), Buffer.of(1)]);
  const copy = decodeMeshPage(file.subarray(1, -1));
  assert.deepEqual(copy, mesh);
  assert.equal(copy.indices.buffer.byteLength, bytes.byteLength);
  const basic = {
    positions: mesh.positions,
    indices: new Uint16Array(mesh.indices),
  };
  assert.deepEqual(decodeMeshPage(encodeMeshPage(basic)), basic);
});

test("reject corrupt lengths, flags, attributes and triangle references", () => {
  const mesh = boxGeometry(),
    bytes = encodeMeshPage(mesh);
  for (const n of [0, 15, 16, bytes.byteLength - 1])
    assert.throws(() => decodeMeshPage(bytes.slice(0, n)), RangeError);
  for (const [offset, value] of [
    [0, 0],
    [4, 0xffffffff],
    [8, 4],
    [12, 16],
    [16, 0x7f800000],
    [bytes.byteLength - 4, 0xffffffff],
  ]) {
    const damaged = bytes.slice(0);
    new DataView(damaged).setUint32(offset, value, true);
    assert.throws(() => decodeMeshPage(damaged), RangeError);
  }
  assert.throws(
    () => encodeMeshPage({ ...mesh, normals: new Float32Array(1) }),
    /normals/,
  );
  assert.throws(
    () => encodeMeshPage({ ...mesh, indices: new Uint16Array([0, 1, 1000]) }),
    /indices/,
  );
});

test("samples once, measures triangle error, retains extrema and reproducible files", () => {
  let calls = 0;
  const options = {
    cells: 1,
    levels: 3,
    size: 4,
    center: [10, 20],
    skirt: 0,
    height: (x, z) => {
      calls++;
      return x === 9 && z === 19 ? 20 : 0;
    },
  };
  const bake = bakeHeightfield(options);
  assert.equal(calls, 25);
  assert.equal(bake.pages.length, 21);
  assert.deepEqual(bake, bakeHeightfield(options));
  const [root, child] = bake.pages;
  assert.equal(root.error, 20);
  assert.equal(child.error, 20);
  assert.deepEqual(root.center, [10, 10, 20]);
  assert.deepEqual(child.center, [9, 10, 19]);
  for (const page of bake.pages) {
    const data = bake.files.get(page.url);
    assert.equal(page.bytes, data.byteLength);
    const { positions, indices } = decodeMeshPage(data);
    assert.deepEqual([...indices], [0, 2, 3, 0, 3, 1]);
    for (
      let parent = page;
      parent;
      parent = bake.pages.find((p) => p.id === parent.parent)
    ) {
      assert.ok(page.error <= parent.error);
      for (let i = 0; i < positions.length; i += 3)
        assert.ok(
          Math.hypot(...parent.center.map((c, j) => c - positions[i + j])) <=
            parent.radius,
        );
    }
  }
  const { pages } = bakeHeightfield({
    height: (x, z) => x * z,
    size: 2,
    cells: 1,
    levels: 2,
  });
  assert.equal(pages[0].error, 1); // bilinear interpolation would report zero
  assert.ok(pages.slice(1).every((p) => p.error === 0));
});

test("shared samples, normals and UVs match across borders and depths, skirts face out", () => {
  const { files } = bakeHeightfield({
    cells: 2,
    size: 8,
    levels: 3,
    height: (x, z) => x * x + z * z,
  });
  const mesh = (id) => decodeMeshPage(files.get(id + ".agp"));
  const left = mesh("1-0-0"),
    right = mesh("1-1-0"),
    fine = mesh("2-2-0");
  for (const [key, width] of [
    ["positions", 3],
    ["normals", 3],
    ["uvs", 2],
  ]) {
    const vertex = (m, i) => m[key].slice(i * width, i * width + width);
    for (let j = 0; j <= 2; j++)
      assert.deepEqual(vertex(left, 3 * j + 2), vertex(right, 3 * j));
    assert.deepEqual(vertex(left, 5), vertex(fine, 6));
  }
  assert.equal(left.indices.length, 24 + 48);
  const p = left.positions;
  assert.ok(p[9 * 3 + 1] < p[1] - 1);
  for (let i = 24; i < left.indices.length; i += 3) {
    const [a, b, c] = left.indices.slice(i, i + 3).map((k) => k * 3);
    const cross = (u, v) =>
      (p[b + u] - p[a + u]) * (p[c + v] - p[a + v]) -
      (p[b + v] - p[a + v]) * (p[c + u] - p[a + u]);
    assert.ok(cross(1, 2) * (p[a] + 2) + cross(0, 1) * (p[a + 2] + 2) > 0);
  }
});

test("reject bad grids before allocation and bad samples before baking", () => {
  for (const opts of [
    { levels: 10 },
    { cells: 0 },
    { cells: 100, levels: 8 },
    { levels: 1.5 },
    { size: 0 },
    { center: [1e12, 0] },
    { skirt: -1 },
  ])
    assert.throws(
      () => bakeHeightfield({ height: () => 0, ...opts }),
      RangeError,
    );
  assert.throws(() => bakeHeightfield({ height: () => 1e99 }), /height/);
});

test("page loader checks HTTP, exact length, checksum and cancellation", async () => {
  const {
    pages: [page],
    files,
  } = bakeHeightfield({ levels: 1, height: () => 0 });
  const data = files.get(page.url);
  const material = { roughness: 0.4 };
  const controller = new AbortController();
  let calls = 0;
  const loader = createPageLoader("https://test.invalid/tiles/index.json", {
    material,
    fetch: async (url, { signal }) => {
      assert.equal(signal, controller.signal);
      assert.equal(url.href, "https://test.invalid/tiles/" + page.url);
      calls++;
      return new Response(data);
    },
  });
  const asset = await loader(page, controller.signal);
  assert.equal(asset.material, material);
  assert.deepEqual(asset.mesh, decodeMeshPage(data));
  await assert.rejects(
    loader({ ...page, bytes: 1 }, controller.signal),
    /byte count/,
  );
  new Uint8Array(data)[20] ^= 1;
  await assert.rejects(loader(page, controller.signal), /checksum/);
  controller.abort();
  await assert.rejects(loader(page, controller.signal), { name: "AbortError" });
  assert.equal(calls, 3);
  const missing = createPageLoader("https://test.invalid/", {
    fetch: async () => new Response(null, { status: 404 }),
  });
  await assert.rejects(missing(page), /404/);
});

test("large pages promote indices without wrapping or dropping the last skirt quad", () => {
  const {
    pages: [page],
    files,
  } = bakeHeightfield({ cells: 255, levels: 1, height: () => 0 });
  const { indices, positions } = decodeMeshPage(files.get(page.url));
  assert.ok(indices instanceof Uint32Array);
  assert.equal(indices.length, (255 * 255 + 4 * 255) * 6);
  assert.equal(indices.at(-1), positions.length / 3 - 1);
});
