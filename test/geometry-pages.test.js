import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "../src/scene.js";
import { GeometryPages } from "../src/geometry-pages.js";

const mesh = {
  positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
  indices: new Uint16Array([0, 1, 2]),
};
const bytes = 42;
const page = (id, parent = null, error = 0, x = 0) => ({
  id,
  parent,
  error,
  center: [x, 0, 0],
  radius: 1,
  bytes,
});
const pages = [page("root", null, 1), page("a", "root"), page("b", "root")];
const camera = (z = 5, x = 0) => ({
  eye: [x, 0, z],
  target: [x, 0, 0],
  fov: Math.PI / 2,
});
const loaded = () => ({ mesh });
function fixture(options = {}) {
  const scene = new Scene();
  const stream = new GeometryPages(scene, {
    pages,
    maxBytes: 3 * bytes,
    load: loaded,
    errorPixels: 10,
    ...options,
  });
  const draw = () =>
    scene
      .update()
      .map((item) => item.id)
      .sort();
  const move = (z, x) => stream.update(camera(z, x), 100, 100);
  return { scene, stream, move, draw };
}
function deferred() {
  const calls = [];
  const load = (page, signal) =>
    new Promise((resolve, reject) =>
      calls.push({ page, signal, resolve, reject }),
    );
  return { load, calls };
}
const tick = () => new Promise((resolve) => setImmediate(resolve));

test("a complete sibling group replaces the coarse draw atomically, including deeper cuts", async () => {
  const { load, calls } = deferred();
  const { stream, draw, move, scene } = fixture({
    pages: [...pages, page("c", "a"), page("d", "a")].map((p) =>
      p.id === "a" ? { ...p, error: 0.9 } : p,
    ),
    maxBytes: 5 * bytes,
    load,
  });
  move();
  assert.equal(calls.length, 1);
  calls[0].resolve(loaded());
  await tick();
  assert.deepEqual(draw(), ["pages/root"]);
  assert.equal(stream.stats.queued, 2);
  calls[2].resolve(loaded());
  await tick();
  assert.deepEqual(draw(), ["pages/root"]);
  assert.equal(scene.size, 2);
  calls[1].resolve(loaded());
  await tick();
  assert.deepEqual(draw(), ["pages/a", "pages/b"]);
  calls[3].resolve(loaded());
  await tick();
  assert.deepEqual(draw(), ["pages/a", "pages/b"]);
  calls[4].resolve(loaded());
  await stream.idle();
  assert.deepEqual(draw(), ["pages/b", "pages/c", "pages/d"]);
  assert.equal(stream.stats.triangles, 3);
  assert.equal(stream.stats.residentBytes, 5 * bytes);
  const revision = scene.revision;
  move();
  assert.equal(scene.revision, revision);
  move(30);
  assert.deepEqual(draw(), ["pages/root"]);
  assert.equal(stream.stats.evictions, 4);
  assert.equal(stream.stats.reservedBytes, bytes);
  stream.dispose();
  assert.equal(scene.size, 0);
});

test("projected pixel error responds to viewport, field of view and hysteresis", async () => {
  const { stream, move } = fixture({ hysteresis: 0.2 });
  await move(6.5).idle();
  assert.deepEqual(stream.visibleIds, ["root"]);
  await move(5).idle();
  assert.equal(stream.stats.visible, 2);
  await move(6.5).idle();
  assert.equal(stream.stats.visible, 2);
  await move(8).idle();
  assert.equal(stream.stats.visible, 1);
  await stream.update(camera(8), 200, 200).idle();
  assert.equal(stream.stats.visible, 2);
  await stream.update(camera(8), 100, 100).idle();
  assert.equal(stream.stats.visible, 1);
  await stream.update({ ...camera(8), fov: Math.PI / 3 }, 100, 100).idle();
  assert.equal(stream.stats.visible, 2);
});

test("frustum prunes hidden descendants and restores a fallback as the view widens", async () => {
  const calls = [];
  const { stream, draw } = fixture({
    pages: [{ ...pages[0], radius: 12 }, pages[1], page("edge", "root", 0, 9)],
    load({ id }) {
      calls.push(id);
      return loaded();
    },
  });
  await stream.update(camera(), 100, 100).idle();
  assert.deepEqual(calls, ["root", "a"]);
  assert.deepEqual(draw(), ["pages/a"]);
  stream.update(camera(), 300, 100);
  assert.deepEqual(draw(), ["pages/root"]);
  await stream.idle();
  assert.deepEqual(draw(), ["pages/a", "pages/edge"]);
  await stream
    .update({ ...camera(), target: [0, 0, 10], near: 10, far: 20 }, 300, 100)
    .idle();
  assert.equal(stream.stats.resident, 0);
  await stream.update({ ...camera(20), far: 5 }, 100, 100).idle();
  assert.equal(stream.stats.resident, 0);
});

test("blocked groups consume no partial budget and a lower error branch can still refine", async () => {
  const { stream, move } = fixture({
    pages: [...pages, page("r", null, 0.9), page("s", "r")],
    maxBytes: 3 * bytes,
  });
  await move().idle();
  assert.deepEqual(stream.visibleIds.slice().sort(), ["root", "s"]);
  assert.equal(stream.stats.blocked, 1);
  assert.equal(stream.stats.reservedBytes, 3 * bytes);
  assert.equal(stream.stats.loads, 3);
  assert.equal(stream.stats.queued, 0);
});

test("a canceled loader still occupies bytes and a slot until it settles, even on return", async () => {
  const { load, calls } = deferred();
  const { stream, move, draw } = fixture({ load, concurrency: 1 });
  let released = 0;
  move();
  calls[0].resolve(loaded());
  await tick();
  move(30);
  move();
  assert.equal(calls[1].signal.aborted, true);
  assert.equal(calls.length, 2);
  assert.equal(stream.stats.canceling, 1);
  assert.equal(stream.stats.reservedBytes, 2 * bytes);
  calls[1].resolve({
    mesh,
    dispose() {
      released++;
    },
  });
  await tick();
  assert.equal(released, 1);
  assert.equal(calls.length, 3);
  assert.deepEqual(draw(), ["pages/root"]);
  stream.dispose();
  stream.dispose();
  assert.equal(calls[2].signal.aborted, true);
  assert.equal(stream.stats.reservedBytes, bytes);
  calls[2].resolve({
    mesh,
    dispose() {
      released++;
    },
  });
  await stream.idle();
  assert.equal(released, 2);
  assert.equal(stream.stats.reservedBytes, 0);
  assert.deepEqual(draw(), []);
  assert.throws(() => move(), /disposed/);
});

test("failed groups retain the parent, free siblings and retry only on request", async () => {
  let fail = true,
    reported = 0,
    disposed = 0;
  const { stream, draw, move } = fixture({
    load({ id }) {
      if (id === "b" && fail) throw Error("network");
      return {
        mesh,
        dispose() {
          disposed++;
        },
      };
    },
    onError(err, page) {
      reported++;
      assert.equal(page.id, "b");
      throw err;
    },
  });
  await move().idle();
  assert.deepEqual(draw(), ["pages/root"]);
  assert.equal(stream.stats.failed, 1);
  assert.equal(stream.stats.reservedBytes, bytes);
  assert.equal(reported, 1);
  assert.equal(disposed, 1);
  fail = false;
  await move(4).idle();
  assert.deepEqual(draw(), ["pages/root"]);
  await stream.retry("b").idle();
  assert.equal(stream.stats.failed, 0);
  assert.deepEqual(draw(), ["pages/a", "pages/b"]);
});

test("invalid meshes and undersized reservations fail before exposure, counting backing buffers once", async () => {
  const shared = new ArrayBuffer(bytes);
  const packed = {
    positions: new Float32Array(shared, 0, 9),
    indices: new Uint16Array(shared, 36, 3),
  };
  let releases = 0;
  const errors = [];
  const { stream, move, draw } = fixture({
    pages: [page("packed"), page("wide"), page("bad")],
    load({ id }) {
      return {
        mesh:
          id === "packed"
            ? packed
            : id === "wide"
              ? {
                  ...mesh,
                  positions: new Float32Array(new ArrayBuffer(100), 0, 9),
                }
              : { ...mesh, indices: new Uint16Array([0, 1, 3]) },
        dispose() {
          releases++;
        },
      };
    },
    onError(err) {
      errors.push(err.message);
    },
  });
  await move().idle();
  assert.deepEqual(draw(), ["pages/packed"]);
  assert.equal(releases, 2);
  assert.match(errors.join(" "), /byte reservation/);
  assert.match(errors.join(" "), /indices/);
  assert.equal(stream.stats.reservedBytes, bytes);
});

test("manifest validation is transactional and snapshots parent links, metadata and bounds", async () => {
  const scene = new Scene();
  const create = (pages) =>
    new GeometryPages(scene, { pages, load: loaded, maxBytes: bytes });
  for (const bad of [
    [],
    [page("a"), page("a")],
    [page("a", "missing")],
    [page("a", "b"), page("b", "a")],
    [page("a"), page("b", "a", 1)],
    [page("a"), page("b")],
    [{ ...page("a"), center: [NaN, 0, 0] }],
    [{ ...page("a"), bytes: 0 }],
    [{ ...page("a"), radius: -1 }],
    [page("")],
  ])
    assert.throws(() => create(bad));
  assert.equal(scene.size, 0);
  const raw = { ...page("a"), url: "a.bin", checksum: 123 };
  let input;
  const { stream, move } = fixture({
    pages: [raw],
    load(p) {
      input = p;
      return loaded();
    },
  });
  raw.center[0] = 100;
  raw.url = "mutated";
  await move().idle();
  assert.equal(input.url, "a.bin");
  assert.equal(input.checksum, 123);
  assert.ok(Object.isFrozen(input.center));
  assert.throws(() => stream.update(camera(), 0, 100));
  assert.throws(() => stream.update(camera(0), 100, 100));
  assert.deepEqual(stream.visibleIds, ["a"]);
});

test("reentrant cleanup and name reuse cannot remove application nodes", async () => {
  const { scene, stream, move } = fixture({
    pages: [page("a"), page("b")],
    load() {
      return {
        mesh,
        dispose() {
          stream.dispose();
          throw Error("cleanup");
        },
      };
    },
  });
  await move().idle();
  scene.remove("pages/a").add({ id: "pages/a", mesh });
  move(5, 100);
  await stream.idle();
  assert.equal(scene.size, 1);
  assert.ok(scene.has("pages/a"));
  assert.equal(stream.stats.reservedBytes, 0);
});

test("large synchronous queues yield, then drain without additional camera updates", async () => {
  const count = 48;
  const { stream, move } = fixture({
    pages: Array.from({ length: count }, (_, i) => page(String(i))),
    maxBytes: count * bytes,
  });
  await move().idle();
  assert.equal(stream.stats.loads, count);
  assert.equal(stream.stats.visible, count);
  assert.equal(stream.stats.active, 0);
});

test("a camera reversal swaps refinement priority without borrowing canceled bytes", async () => {
  const { calls, load } = deferred();
  const at = (id, parent, z) => ({
    ...page(id, parent, parent ? 0 : 5),
    center: [0, 0, z],
  });
  const { stream, draw } = fixture({
    pages: [
      at("far", null, -2),
      at("near", null, 2),
      at("distant", "far", -2),
      at("detail", "near", 2),
    ],
    load,
    concurrency: 4,
  });
  stream.update(camera(10), 100, 100);
  assert.equal(calls.length, 2);
  for (const call of calls) call.resolve(loaded());
  await tick();
  assert.equal(calls[2].page.id, "detail");
  assert.deepEqual(draw(), ["pages/far", "pages/near"]);
  stream.update(camera(-10), 100, 100);
  assert.equal(calls[2].signal.aborted, true);
  assert.equal(calls.length, 3);
  assert.equal(stream.stats.queued, 1);
  assert.equal(stream.stats.reservedBytes, 3 * bytes);
  calls[2].resolve(loaded());
  await tick();
  assert.equal(calls[3].page.id, "distant");
  assert.deepEqual(draw(), ["pages/far", "pages/near"]);
  calls[3].resolve(loaded());
  await stream.idle();
  assert.deepEqual(draw(), ["pages/distant", "pages/near"]);
  assert.equal(stream.stats.reservedBytes, 3 * bytes);
  assert.equal(stream.stats.blocked, 1);
});

test("a synchronous loader may close the stream before returning an asset", async () => {
  let freed = 0;
  const { stream, move, scene } = fixture({
    load() {
      stream.dispose();
      return {
        mesh,
        dispose() {
          freed++;
        },
      };
    },
  });
  await move().idle();
  assert.equal(freed, 1);
  assert.equal(scene.size, 0);
  assert.equal(stream.stats.active, 0);
  assert.equal(stream.stats.reservedBytes, 0);
});
