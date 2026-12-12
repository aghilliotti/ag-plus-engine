import { loadModel } from "./model.js";
import { Scene } from "./scene.js";

// Reuse the GLB importer for validation, shared geometry and bitmap ownership.
// Only copy local node specifications. Scene world matrices are borrowed data.
export async function loadWorldChunk(buffer, { sceneIndex, signal } = {}) {
  signal?.throwIfAborted();
  let model;
  try {
    model = await loadModel(buffer, { sceneIndex });
    signal?.throwIfAborted();
    if (model.lights.length)
      throw new TypeError("Streamed GLB chunks must use scene-level lights");
    if (model.animations.length)
      throw new TypeError(
        "Animated scenes cannot be streamed as static world chunks",
      );
    const { scene, nodeIds, dispose } = model;
    const nodes = new Map();
    for (const id of nodeIds) {
      if (id !== null) nodes.set(id, scene.get(id));
    }
    // Multi-primitive children have no glTF node index. Skinning replaces
    // the source geometry in the render list with a per-instance deformation.
    for (const { id, mesh } of scene.update()) {
      const node = nodes.get(id) ?? scene.get(id);
      if (node.mesh !== mesh)
        throw new TypeError(
          "Skinned scenes cannot be streamed as static world chunks",
        );
      nodes.set(id, node);
    }
    if (nodes.size !== scene.size)
      throw new Error("Incomplete world chunk hierarchy");
    return { nodes: Array.from(nodes.values()), dispose };
  } catch (error) {
    model?.dispose();
    signal?.throwIfAborted();
    throw error;
  }
}

function positive(value, label) {
  if (!Number.isSafeInteger(value) || value < 1)
    throw new RangeError(label + " must be a positive safe integer");
  return value;
}

function distance(value, label) {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError(label + " must be a finite nonnegative distance");
  return value;
}

function point(value, label) {
  if (
    !(
      Array.isArray(value) ||
      value instanceof Float32Array ||
      value instanceof Float64Array
    ) ||
    value.length !== 3 ||
    !Array.from(value).every(
      (x) => Number.isFinite(x) && Number.isFinite(Math.fround(x)),
    )
  )
    throw new TypeError(
      label + " must contain three finite float32 coordinates",
    );
  return Object.freeze(Array.from(value));
}

function validId(id) {
  return typeof id === "string" && id.trim().length > 0;
}

// Resolve local references before touching the live graph. Traverse iteratively
// so even deep imported hierarchies cannot exhaust the JS call stack.
function mount(scene, chunk, asset) {
  if (
    !Array.isArray(asset?.nodes) ||
    (asset.dispose !== undefined && typeof asset.dispose !== "function")
  )
    throw new TypeError(
      "Expected a world asset with a nodes array and optional dispose function",
    );
  if (
    asset.bytes !== undefined &&
    positive(asset.bytes, "asset.bytes") > chunk.bytes
  )
    throw new RangeError("Asset exceeds chunk byte reservation: " + chunk.id);
  const ids = new Set(),
    children = new Map();
  for (const node of asset.nodes) {
    if (!validId(node?.id) || ids.has(node.id))
      throw new TypeError("Invalid or duplicate local node id");
    ids.add(node.id);
    const parent = node.parent ?? null;
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent).push(node);
  }
  const order = children.get(null) ?? [];
  for (let i = 0; i < order.length; i++) {
    const group = children.get(order[i].id);
    if (group) for (const child of group) order.push(child);
  }
  if (order.length !== ids.size)
    throw new RangeError("Missing local parent or cycle in chunk " + chunk.id);
  const root = chunk.id;
  const scoped = (id) => root + "/" + id;
  scene.add({ id: root, position: chunk.center });
  // A transform binding refers to this particular node, even after its ID
  // gets reused. Probe it only immediately before removing the subtree.
  const bound = scene.bindTransform(root);
  function detach() {
    if (!scene.has(root)) return;
    try {
      bound();
    } catch (error) {
      if (error instanceof RangeError) return;
      throw error;
    }
    scene.remove(root);
  }
  try {
    for (const node of order)
      scene.add({
        ...node,
        id: scoped(node.id),
        parent: node.parent == null ? root : scoped(node.parent),
      });
    scene.update();
  } catch (error) {
    detach();
    throw error;
  }
  return detach;
}

export class WorldStream {
  #scene;
  #chunks = new Map();
  #load;
  #onError;
  #loadDistance;
  #unloadDistance;
  #maxBytes;
  #maxChunks;
  #concurrency;
  #eye;
  #choices;
  #first = 0;
  #burst = 0;
  #resume;
  #wanted = new Set();
  #active = new Map();
  #resident = new Map();
  #failed = new Set();
  #reserved = 0;
  #closed = false;
  #running = false;
  #again = false;
  #idle;
  #resolve;

  constructor(
    scene,
    {
      chunks,
      load,
      loadDistance,
      unloadDistance = loadDistance,
      maxBytes,
      maxChunks = 64,
      concurrency = 4,
      onError = () => {},
    },
  ) {
    if (!(scene instanceof Scene)) throw new TypeError("Expected a Scene");
    if (typeof load !== "function" || typeof onError !== "function")
      throw new TypeError("load and onError must be functions");
    this.#scene = scene;
    this.#load = load;
    this.#onError = onError;
    this.#loadDistance = distance(loadDistance, "loadDistance");
    this.#unloadDistance = distance(unloadDistance, "unloadDistance");
    if (unloadDistance < loadDistance)
      throw new RangeError("unloadDistance must be at least loadDistance");
    this.#maxBytes = positive(maxBytes, "maxBytes");
    this.#maxChunks = positive(maxChunks, "maxChunks");
    this.#concurrency = positive(concurrency, "concurrency");
    if (!Array.isArray(chunks)) throw new TypeError("Expected a chunks array");
    for (const { id, center, radius = 0, bytes } of chunks) {
      if (
        !validId(id) ||
        id.includes("/") ||
        this.#chunks.has(id) ||
        scene.has(id)
      )
        throw new TypeError("Expected a unique, unused chunk id without /");
      if (positive(bytes, "chunk.bytes") > maxBytes)
        throw new RangeError("Chunk exceeds maxBytes: " + id);
      this.#chunks.set(
        id,
        Object.freeze({
          id,
          center: point(center, "center"),
          radius: distance(radius, "radius"),
          bytes,
        }),
      );
    }
  }

  #revision = 0;
  get revision() {
    return this.#revision;
  }
  get stats() {
    let residentBytes = 0,
      queued = 0,
      canceling = 0;
    for (const chunk of this.#resident.keys()) residentBytes += chunk.bytes;
    for (const controller of this.#active.values())
      if (controller.signal.aborted) canceling++;
    for (const chunk of this.#wanted)
      if (!this.has(chunk.id) && !this.#active.has(chunk)) queued++;
    return {
      resident: this.#resident.size,
      residentBytes,
      reservedBytes: this.#reserved,
      active: this.#active.size,
      canceling,
      queued,
      failed: this.#failed.size,
    };
  }

  has(id) {
    return this.#resident.has(this.#chunks.get(id));
  }

  update(eye) {
    if (this.#closed) throw new Error("WorldStream is disposed");
    const next = point(eye, "eye");
    if (next.every((x, i) => x === this.#eye?.[i])) return this;
    // A new camera position supersedes any deferred admissions.
    if (!this.#running) {
      this.#burst = 0;
      clearTimeout(this.#resume);
      this.#resume = undefined;
    }
    this.#eye = next;
    this.#choices = undefined;
    this.#schedule();
    return this;
  }

  retry(id) {
    if (this.#closed) throw new Error("WorldStream is disposed");
    const chunk = this.#chunks.get(id);
    if (!chunk) throw new RangeError("Unknown chunk: " + id);
    if (this.#failed.delete(chunk)) {
      this.#choices = undefined;
      this.#schedule();
    }
    return this;
  }

  idle() {
    return this.#idle ?? Promise.resolve();
  }

  dispose() {
    if (this.#closed) return;
    this.#closed = true;
    clearTimeout(this.#resume);
    this.#resume = undefined;
    this.#choices = [];
    this.#chunks.clear();
    this.#failed.clear();
    this.#load = null;
    this.#schedule();
  }

  #rank() {
    const choices = [];
    for (const chunk of this.#chunks.values()) {
      const [x, y, z] = chunk.center;
      const d = Math.max(
        0,
        Math.hypot(x - this.#eye[0], y - this.#eye[1], z - this.#eye[2]) -
          chunk.radius,
      );
      if (d > this.#unloadDistance) this.#failed.delete(chunk);
      if (
        !this.#failed.has(chunk) &&
        d <=
          (this.#wanted.has(chunk) ? this.#unloadDistance : this.#loadDistance)
      )
        choices.push({ chunk, d });
    }
    choices.sort((a, b) => a.d - b.d);
    this.#first = 0;
    return choices;
  }

  #select() {
    // Keep the distance order while the eye is stationary. An unavailable
    // asset should not force a new manifest scan and sort for every failure.
    const choices = (this.#choices ??= this.#rank());
    while (
      this.#first < choices.length &&
      this.#failed.has(choices[this.#first].chunk)
    )
      this.#first++;
    this.#wanted.clear();
    let remaining = this.#maxBytes;
    for (let i = this.#first; i < choices.length; i++) {
      const { chunk } = choices[i];
      if (this.#failed.has(chunk) || chunk.bytes > remaining) continue;
      remaining -= chunk.bytes;
      this.#wanted.add(chunk);
      if (this.#wanted.size === this.#maxChunks || remaining === 0) break;
    }
  }

  // Abort listeners, loaders and cleanup hooks can synchronously move the
  // camera or close this stream. Restart selection before admitting more work.
  #schedule(reselect = true) {
    if (this.#running) {
      this.#again = true;
      return;
    }
    this.#running = true;
    this.#idle ??= new Promise((resolve) => {
      this.#resolve = resolve;
    });
    try {
      do {
        this.#again = false;
        if (reselect) this.#select();
        reselect = true;
        for (const [chunk, controller] of this.#active)
          if (!this.#wanted.has(chunk)) controller.abort();
        for (const [chunk, { asset, detach }] of this.#resident) {
          if (this.#wanted.has(chunk)) continue;
          this.#resident.delete(chunk);
          this.#revision++;
          detach();
          this.#release(chunk, asset);
          this.#reserved -= chunk.bytes;
        }
        for (const chunk of this.#wanted) {
          if (
            this.#again ||
            this.#active.size >= this.#concurrency ||
            this.#active.size + this.#resident.size >= this.#maxChunks
          )
            break;
          if (this.#resident.has(chunk) || this.#active.has(chunk)) continue;
          if (chunk.bytes > this.#maxBytes - this.#reserved) continue;
          // Already-resolved promises and immediate failures can otherwise
          // monopolize the microtask queue until the entire world is visited.
          if (this.#burst >= 16) {
            this.#resume ??= setTimeout(() => {
              this.#resume = undefined;
              this.#burst = 0;
              this.#schedule(false);
            }, 0);
            break;
          }
          this.#burst++;
          const controller = new AbortController();
          this.#active.set(chunk, controller);
          this.#reserved += chunk.bytes;
          this.#run(chunk, controller.signal);
        }
      } while (this.#again);
    } finally {
      this.#running = false;
      if (this.#active.size === 0 && this.#resume === undefined) {
        this.#burst = 0;
        if (this.#closed) {
          this.#scene = null;
          this.#onError = null;
        }
        this.#resolve();
        this.#idle = this.#resolve = undefined;
      }
    }
  }

  #report(error, chunk) {
    try {
      this.#onError(error, chunk);
    } catch {
      // A broken diagnostic hook cannot prevent draining the remaining jobs.
    }
  }

  #release(chunk, asset) {
    try {
      asset?.dispose?.();
    } catch (error) {
      this.#report(error, chunk);
    }
  }

  async #run(chunk, signal) {
    let asset,
      failed = false;
    try {
      asset = await this.#load(chunk, signal);
      if (signal.aborted || this.#closed) return;
      const detach = mount(this.#scene, chunk, asset);
      // Node accessors may have changed selection during validation.
      if (signal.aborted || this.#closed) {
        detach();
        return;
      }
      this.#resident.set(chunk, { asset, detach });
      this.#revision++;
    } catch (error) {
      // Even a synchronous throw releases its slot asynchronously.
      await Promise.resolve();
      if (!signal.aborted && !this.#closed) {
        failed = true;
        this.#failed.add(chunk);
        this.#report(error, chunk);
      }
    } finally {
      // Canceled loads keep both their slot and byte reservation until they
      // settle. Even a loader that ignores abort cannot oversubscribe either.
      if (!this.#resident.has(chunk)) {
        this.#release(chunk, asset);
        this.#reserved -= chunk.bytes;
      }
      this.#active.delete(chunk);
      this.#schedule(failed);
    }
  }
}
