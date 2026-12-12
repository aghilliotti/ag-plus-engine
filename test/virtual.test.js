import { test } from "node:test";
import assert from "node:assert/strict";
import { VirtualSurface, selectScreenTiles } from "../src/virtual.js";
import { surface, side } from "../summit/terrain.js";
const settings = {
  height: 800,
  fovY: 1,
  size: 2048,
  eye: [0, 0],
  altitude: 600,
  budget: 85,
};
test("screen-space tile refinement follows projection and budget", () => {
  const near = selectScreenTiles(settings),
    small = selectScreenTiles({ ...settings, height: 128 });
  assert.ok(near.pages.length > small.pages.length);
  assert.ok(near.pages.length <= settings.budget);
  assert.ok(
    Math.abs(
      near.root.pixelError -
        (near.root.error * settings.height) / (2 * Math.tan(0.5)) / 32,
    ) < 1e-9,
  );
  assert.throws(() => selectScreenTiles({ ...settings, fovY: Math.PI }));
});
test("virtual surface edges interpolate identical texels", () => {
  const a = surface({ left: 0, top: 10, span: 128 }),
    b = surface({ left: 128, top: 10, span: 128 });
  for (let i = 1; i <= side; i++) {
    const k = i * side * 4;
    assert.deepEqual(
      a.pixels.slice(k - 4, k),
      b.pixels.slice(k - side * 4, k - side * 4 + 4),
    );
  }
});
test("a malformed child leaves the parent visible and retry recovers", async () => {
  let bad = true,
    deleted = 0,
    released = 0;
  const gl = {
    getParameter: () => 64,
    createTexture: () => ({}),
    texParameteri() {},
    texStorage3D() {},
    bindTexture() {},
    texSubImage3D() {},
    deleteTexture() {
      deleted++;
    },
  };
  const stream = new VirtualSurface({
    gl,
    side: 2,
    capacity: 5,
    concurrency: 2,
    load: (p) => ({
      pixels: new Uint8Array(bad && p.key === "1/1/1" ? 0 : 16),
    }),
    upload: (p) => p.key,
    release: () => released++,
  });
  const settle = async () => {
    while (stream.stats.loading || stream.stats.queued)
      await new Promise((r) => setImmediate(r));
  };
  stream.update(selectScreenTiles({ ...settings, budget: 5 }));
  await settle();
  assert.equal(stream.stats.failed, 1);
  assert.deepEqual(
    stream.visible().map((t) => t.data.mesh),
    ["0/0/0"],
  );
  bad = false;
  stream.retry();
  await settle();
  assert.equal(new Set(stream.visible().map((t) => t.data.layer)).size, 4);
  assert.equal(stream.textureBytes, 7 * 16);
  stream.dispose();
  stream.dispose();
  assert.equal(released, 5);
  assert.equal(deleted, 1);
});
