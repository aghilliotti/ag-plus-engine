import { Scene } from "./scene.js";
import { view } from "./stage.js";

function positive(n, field) {
  if (!Number.isSafeInteger(n) || n < 1)
    throw RangeError(field + " must be a positive safe integer");
  return n;
}

function finite(n) {
  return Number.isFinite(n) && Number.isFinite(Math.fround(n));
}

function manifest(scene, pages, prefix, budget) {
  if (!Array.isArray(pages) || !pages.length)
    throw TypeError("Expected a nonempty pages array");
  const nodes = new Map(),
    roots = [];
  for (const raw of pages) {
    const page = { ...raw };
    const { id, center, radius, error, bytes } = page;
    if (
      typeof id !== "string" ||
      !id.trim() ||
      nodes.has(id) ||
      scene.has(prefix + id)
    )
      throw TypeError("Expected a unique unused geometry page id");
    if (
      !(
        Array.isArray(center) ||
        center instanceof Float32Array ||
        center instanceof Float64Array
      ) ||
      center.length !== 3 ||
      !Array.from(center).every(finite)
    )
      throw TypeError("Expected three finite page center coordinates");
    if (!finite(radius) || radius < 0 || !finite(error) || error < 0)
      throw RangeError("Page radius and error must be finite and nonnegative");
    positive(bytes, "page.bytes");
    page.center = Object.freeze(Array.from(center));
    page.parent ??= null;
    nodes.set(id, {
      page: Object.freeze(page),
      name: prefix + id,
      children: [],
    });
  }
  for (const node of nodes.values()) {
    const { parent, error, bytes } = node.page;
    if (parent === null) {
      if (bytes > budget) throw RangeError("Root pages exceed maxBytes");
      budget -= bytes;
      roots.push(node);
    } else {
      const owner = nodes.get(parent);
      if (!owner) throw RangeError("Unknown page parent: " + parent);
      if (error > owner.page.error)
        throw RangeError("Page error must not increase down the hierarchy");
      owner.children.push(node);
    }
  }
  const order = roots.slice();
  for (const node of order)
    for (const child of node.children) order.push(child);
  if (order.length !== nodes.size) throw RangeError("Geometry page cycle");
  return { nodes, roots };
}

// The native projection's fourth row gives positive view depth. Scale each
// clipping plane by its normal length to compare it with a sphere radius.
function projection(camera, width, height) {
  if (!camera || typeof camera !== "object" || Array.isArray(camera))
    throw TypeError("Expected a camera");
  const { m } = view(
    camera,
    positive(width, "width") / positive(height, "height"),
  );
  const planes = [];
  for (let i = 0; i < 3; i++)
    for (const sign of [-1, 1]) {
      const a = m[3] + sign * m[i],
        b = m[7] + sign * m[i + 4],
        c = m[11] + sign * m[i + 8];
      planes.push([a, b, c, m[15] + sign * m[i + 12], Math.hypot(a, b, c)]);
    }
  const near = camera.near ?? 0.05;
  const focal = height / (2 * Math.tan((camera.fov ?? Math.PI / 3) / 2));
  return {
    m,
    near,
    focal,
    score({
      page: {
        center: [x, y, z],
        radius,
        error,
      },
    }) {
      for (const [a, b, c, d, length] of planes)
        if (a * x + b * y + c * z + d < -length * radius) return -1;
      const depth = m[3] * x + m[7] * y + m[11] * z + m[15];
      return (error * focal) / Math.max(near, depth - radius);
    },
  };
}

function meshBytes(mesh) {
  const buffers = new Set();
  for (const array of [
    mesh.positions,
    mesh.indices,
    mesh.normals,
    mesh.uvs,
    mesh.tangents,
  ])
    if (array !== undefined) buffers.add(array.buffer);
  let size = 0;
  for (const buffer of buffers) size += buffer.byteLength;
  return size;
}

// Transform bindings retain the identity of the original node even if the
// application later removes it and reuses the name.
function owns({ probe }) {
  try {
    probe();
    return true;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
}

export class GeometryPages {
  #scene;
  #nodes;
  #roots;
  #load;
  #onError;
  #maxBytes;
  #concurrency;
  #error;
  #hysteresis;
  #camera;
  #wanted = new Set();
  #splits = new Map();
  #pending = new Map();
  #active = new Map();
  #resident = new Map();
  #visible = new Set();
  #failed = new Set();
  #reserved = 0;
  #blocked = 0;
  #loads = 0;
  #evictions = 0;
  #dirty = false;
  #running = false;
  #closed = false;
  #idle;
  #resolve;
  #burst = 0;
  #resume;

  constructor(
    scene,
    {
      pages,
      load,
      maxBytes,
      concurrency = 4,
      errorPixels = 2,
      hysteresis = 0.15,
      prefix = "pages/",
      onError = () => {},
    } = {},
  ) {
    if (!(scene instanceof Scene)) throw TypeError("Expected a native Scene");
    if (typeof load !== "function" || typeof onError !== "function")
      throw TypeError("Expected load and onError functions");
    if (typeof prefix !== "string") throw TypeError("Expected a string prefix");
    if (
      !Number.isFinite(errorPixels) ||
      errorPixels <= 0 ||
      !Number.isFinite(hysteresis) ||
      hysteresis < 0 ||
      hysteresis >= 1
    )
      throw RangeError("Expected errorPixels > 0 and 0 <= hysteresis < 1");
    this.#maxBytes = positive(maxBytes, "maxBytes");
    this.#concurrency = positive(concurrency, "concurrency");
    this.#scene = scene;
    this.#load = load;
    this.#onError = onError;
    this.#error = errorPixels;
    this.#hysteresis = hysteresis;
    const tree = manifest(scene, pages, prefix, maxBytes);
    this.#nodes = tree.nodes;
    this.#roots = tree.roots;
  }

  get visibleIds() {
    return Array.from(this.#visible, (node) => node.page.id);
  }

  get stats() {
    let residentBytes = 0,
      triangles = 0,
      canceling = 0,
      queued = 0;
    for (const node of this.#resident.keys()) residentBytes += node.page.bytes;
    for (const node of this.#visible)
      triangles += this.#resident.get(node).triangles;
    for (const controller of this.#active.values())
      if (controller.signal.aborted) canceling++;
    for (const node of this.#wanted)
      if (!this.#resident.has(node) && !this.#active.has(node)) queued++;
    return {
      resident: this.#resident.size,
      residentBytes,
      reservedBytes: this.#reserved,
      active: this.#active.size,
      canceling,
      queued,
      failed: this.#failed.size,
      visible: this.#visible.size,
      triangles,
      blocked: this.#blocked,
      evictions: this.#evictions,
      loads: this.#loads,
    };
  }

  update(camera, width, height) {
    if (this.#closed) throw Error("GeometryPages is disposed");
    const next = projection(camera, width, height),
      prev = this.#camera;
    if (
      prev &&
      next.focal === prev.focal &&
      next.near === prev.near &&
      next.m.every((v, i) => v === prev.m[i])
    )
      return this;
    this.#camera = next;
    this.#schedule(true);
    return this;
  }

  retry(id) {
    if (this.#closed) throw Error("GeometryPages is disposed");
    const node = this.#nodes.get(id);
    if (!node) throw RangeError("Unknown geometry page: " + id);
    if (this.#failed.delete(node)) this.#schedule(true);
    return this;
  }

  idle() {
    return this.#idle ?? Promise.resolve();
  }

  dispose() {
    if (this.#closed) return;
    this.#closed = true;
    this.#nodes.clear();
    this.#roots = [];
    this.#camera = undefined;
    this.#failed.clear();
    this.#load = null;
    this.#schedule(true);
  }

  // Budget complete replacement groups, coarse levels first. A blocked
  // branch never prevents a smaller sibling group from using the remainder.
  #select() {
    const previous = this.#splits;
    this.#splits = new Map();
    this.#wanted.clear();
    this.#pending.clear();
    this.#blocked = 0;
    let remaining = this.#maxBytes;
    const levelRoots = [];
    for (const root of this.#roots) {
      const score = this.#camera.score(root);
      if (score < 0 || this.#failed.has(root)) continue;
      remaining -= root.page.bytes;
      this.#wanted.add(root);
      levelRoots.push({ node: root, score });
    }
    let level = levelRoots;
    while (level.length) {
      const next = [];
      level.sort((a, b) => b.score - a.score);
      for (const { node, score } of level) {
        const threshold =
          this.#error * (previous.has(node) ? 1 - this.#hysteresis : 1);
        if (!node.children.length || score <= threshold) continue;
        let bytes = 0,
          failed = false;
        const group = [];
        for (const child of node.children) {
          const value = this.#camera.score(child);
          if (value < 0) continue;
          if (this.#failed.has(child)) {
            failed = true;
            break;
          }
          bytes += child.page.bytes;
          group.push({ node: child, score: value });
        }
        if (failed || !group.length) continue;
        if (bytes > remaining) {
          this.#blocked++;
          continue;
        }
        remaining -= bytes;
        this.#splits.set(
          node,
          group.map((entry) => entry.node),
        );
        for (const entry of group) {
          this.#wanted.add(entry.node);
          next.push(entry);
        }
      }
      level = next;
    }

    const nextVisible = new Set();
    for (const { node } of levelRoots) {
      if (this.#resident.has(node)) this.#descend(node, nextVisible);
      else this.#pending.set(node, null);
    }
    this.#commit(nextVisible);
    for (const [node, controller] of this.#active)
      if (!this.#wanted.has(node)) controller.abort();
    for (const [node, entry] of this.#resident) {
      if (this.#wanted.has(node)) continue;
      this.#resident.delete(node);
      this.#evictions++;
      if (owns(entry)) this.#scene.remove(node.name);
      this.#release(node, entry.asset);
      this.#reserved -= node.page.bytes;
    }
  }

  // Admit the next level only behind a resident fallback. Every missing
  // sibling points at the same countdown, even if its request is in flight.
  #descend(root, visible) {
    const stack = [root];
    while (stack.length) {
      const node = stack.pop(),
        children = this.#splits.get(node);
      if (children) {
        const group = { node, missing: 0 };
        for (const child of children)
          if (!this.#resident.has(child)) {
            this.#pending.set(child, group);
            group.missing++;
          }
        if (!group.missing) {
          for (const child of children) stack.push(child);
          continue;
        }
      }
      visible.add(node);
    }
  }

  #commit(next) {
    for (const node of this.#visible)
      if (!next.has(node) && owns(this.#resident.get(node)))
        this.#scene.set(node.name, { visible: false });
    for (const node of next)
      if (!this.#visible.has(node))
        this.#scene.set(node.name, { visible: true });
    this.#visible = next;
  }

  #ready(node) {
    // A camera change may have moved this page behind a coarser fallback.
    if (!this.#pending.has(node)) return;
    const group = this.#pending.get(node);
    this.#pending.delete(node);
    if (group && --group.missing) return;
    const added = new Set();
    this.#descend(group?.node ?? node, added);
    if (group) {
      this.#visible.delete(group.node);
      if (owns(this.#resident.get(group.node)))
        this.#scene.set(group.node.name, { visible: false });
    }
    for (const item of added) {
      this.#visible.add(item);
      this.#scene.set(item.name, { visible: true });
    }
  }

  // Loader, abort and disposal hooks can reenter update(). Finish the current
  // bookkeeping pass, then reselect before issuing any further requests.
  #schedule(dirty = false) {
    this.#dirty ||= dirty;
    if (this.#running) return;
    this.#running = true;
    this.#idle ??= new Promise((resolve) => {
      this.#resolve = resolve;
    });
    try {
      do {
        if (this.#dirty) {
          this.#dirty = false;
          this.#select();
        }
        if (this.#closed || !this.#pending.size) {
          clearTimeout(this.#resume);
          this.#resume = undefined;
        }
        for (const node of this.#pending.keys()) {
          if (this.#dirty || this.#active.size >= this.#concurrency) break;
          if (
            this.#active.has(node) ||
            node.page.bytes > this.#maxBytes - this.#reserved
          )
            continue;
          if (this.#burst >= 16) {
            this.#resume ??= setTimeout(() => {
              this.#burst = 0;
              this.#resume = undefined;
              this.#schedule();
            }, 0);
            break;
          }
          const controller = new AbortController();
          this.#burst++;
          this.#reserved += node.page.bytes;
          this.#active.set(node, controller);
          this.#run(node, controller.signal);
        }
      } while (this.#dirty);
    } finally {
      this.#running = false;
      if (!this.#active.size && this.#resume === undefined) {
        this.#burst = 0;
        if (this.#closed) this.#scene = this.#onError = null;
        this.#resolve();
        this.#idle = this.#resolve = undefined;
      }
    }
  }

  #report(node, error) {
    try {
      this.#onError(error, node.page);
    } catch {
      /* A diagnostic hook must not stall the queue. */
    }
  }

  #release(node, asset) {
    try {
      asset?.dispose?.();
    } catch (error) {
      this.#report(node, error);
    }
  }

  async #run(node, signal) {
    let asset,
      failed = false;
    try {
      asset = await this.#load(node.page, signal);
      if (signal.aborted || this.#closed) return;
      const { mesh, material = null, dispose } = asset;
      if (dispose !== undefined && typeof dispose !== "function")
        throw TypeError("Expected an asset dispose function");
      if (meshBytes(mesh) > node.page.bytes)
        throw RangeError("Mesh exceeds page byte reservation: " + node.page.id);
      const triangles = mesh.indices.length / 3;
      if (signal.aborted || this.#closed) return;
      this.#scene.add({ id: node.name, mesh, material, visible: false });
      const probe = this.#scene.bindTransform(node.name);
      if (signal.aborted || this.#closed) {
        this.#scene.remove(node.name);
        return;
      }
      this.#resident.set(node, { asset, probe, triangles });
      this.#loads++;
      this.#ready(node);
    } catch (error) {
      await Promise.resolve();
      if (!signal.aborted && !this.#closed) {
        failed = true;
        this.#failed.add(node);
        this.#report(node, error);
      }
    } finally {
      if (!this.#resident.has(node)) {
        this.#release(node, asset);
        this.#reserved -= node.page.bytes;
      }
      this.#active.delete(node);
      this.#schedule(failed);
    }
  }
}
