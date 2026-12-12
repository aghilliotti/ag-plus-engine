import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "../src/scene.js";
import { GeometryPages } from "../src/geometry-pages.js";
import { bakeHeightfield, createPageLoader } from "../src/page-baker.js";

test("serialized heightfield streams, refines and coarsens in GeometryPages", async () => {
  const scene = new Scene();
  const { pages, files } = bakeHeightfield({
    height: (x, z) => (x * z) / 8,
    size: 8,
    cells: 2,
    levels: 2,
  });
  const material = { color: [0.2, 0.4, 0.1] };
  const stream = new GeometryPages(scene, {
    pages: JSON.parse(JSON.stringify(pages)),
    maxBytes: pages.reduce((sum, p) => sum + p.bytes, 0),
    errorPixels: 5,
    load: createPageLoader("https://test.invalid/", {
      material,
      fetch: async (url) => new Response(files.get(url.pathname.slice(1))),
    }),
  });
  const camera = (distance) => ({
    eye: [0, distance, distance],
    target: [0, 0, 0],
    far: 500,
  });
  await stream.update(camera(100), 640, 480).idle();
  assert.deepEqual(stream.visibleIds, [pages[0].id]);
  await stream.update(camera(10), 640, 480).idle();
  assert.deepEqual(
    stream.visibleIds.slice().sort(),
    pages
      .slice(1)
      .map((p) => p.id)
      .sort(),
  );
  assert.equal(stream.stats.failed, 0);
  assert.equal(scene.update().length, 4);
  for (const item of scene.update())
    assert.deepEqual(item.material.color, material.color);
  await stream.update(camera(100), 640, 480).idle();
  assert.deepEqual(stream.visibleIds, [pages[0].id]);
  stream.dispose();
  assert.equal(scene.size, 0);
});
