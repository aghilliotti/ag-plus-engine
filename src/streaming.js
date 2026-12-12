// View-dependent square terrain pages, in world X/Z. The returned tree
// includes every ancestor so residency transitions never need holes.
export function selectTiles({
  eye,
  size,
  altitude = 0,
  maxLevel = 8,
  budget = 121,
  detail = 1.2,
  origin = [-size / 2, -size / 2],
}) {
  if (
    !eye ||
    eye.length !== 2 ||
    origin.length !== 2 ||
    ![...eye, ...origin, size, detail, altitude].every(Number.isFinite) ||
    size <= 0 ||
    detail <= 0 ||
    !Number.isInteger(maxLevel) ||
    maxLevel < 0 ||
    maxLevel > 24 ||
    !Number.isSafeInteger(budget) ||
    budget < 1 ||
    budget > 1000000
  )
    throw RangeError("Invalid tile selection");
  function page(l, x, z) {
    const span = size / 2 ** l,
      left = origin[0] + x * span,
      top = origin[1] + z * span;
    const dist = Math.hypot(
      altitude,
      Math.max(0, Math.abs(eye[0] - left - span / 2) - span / 2),
      Math.max(0, Math.abs(eye[1] - top - span / 2) - span / 2),
    );
    const error = span / ((0.05 * size) / 2 ** maxLevel + dist + span * 0.01);
    return {
      key: l + "/" + x + "/" + z,
      level: l,
      x,
      z,
      left,
      top,
      span,
      error,
      children: null,
    };
  }
  const root = page(0, 0, 0),
    pages = [root],
    heap = [];
  function enqueue(tile) {
    if (tile.level >= maxLevel || tile.error * detail <= 1) return;
    let k = heap.length;
    while (k > 0) {
      const p = (k - 1) >> 1;
      if (heap[p].error >= tile.error) break;
      heap[k] = heap[p];
      k = p;
    }
    heap[k] = tile;
  }
  enqueue(root);
  while (heap.length && pages.length + 4 <= budget) {
    const tile = heap[0],
      end = heap.pop();
    if (heap.length) {
      let k = 0;
      while (k * 2 + 1 < heap.length) {
        let j = k * 2 + 1;
        if (j + 1 < heap.length && heap[j + 1].error > heap[j].error) j++;
        if (heap[j].error <= end.error) break;
        heap[k] = heap[j];
        k = j;
      }
      heap[k] = end;
    }
    tile.children = [];
    for (let z = 0; z < 2; z++)
      for (let x = 0; x < 2; x++) {
        const child = page(tile.level + 1, tile.x * 2 + x, tile.z * 2 + z);
        pages.push(child);
        tile.children.push(child);
        enqueue(child);
      }
  }
  return { root, pages };
}

// The loader can decode local data, fetch an asset, or use a worker. One
// stream covers a fixed world; keys identify immutable page contents.
export class TileStream {
  constructor({
    load,
    release = () => {},
    capacity = 144,
    concurrency = 3,
    onError = () => {},
  }) {
    if (
      typeof load !== "function" ||
      ![capacity, concurrency].every((n) => Number.isSafeInteger(n) && n > 0)
    )
      throw RangeError("Invalid tile stream");
    Object.assign(this, { load, release, capacity, concurrency, onError });
    this.cache = new Map();
    this.jobs = new Map();
    this.failed = new Set();
    this.wanted = new Map();
    this.loaded = 0;
    this.evicted = 0;
    this.disposed = false;
  }
  update({ pages, root }) {
    if (this.disposed) throw Error("Disposed tile stream");
    if (pages.length > this.capacity)
      throw RangeError("Selection exceeds cache capacity");
    this.root = root;
    this.wanted = new Map(pages.map((p) => [p.key, p]));
    for (const key of this.failed)
      if (!this.wanted.has(key)) this.failed.delete(key);
    for (const key of this.wanted.keys())
      if (this.cache.has(key)) {
        const data = this.cache.get(key);
        this.cache.delete(key);
        this.cache.set(key, data);
      }
    this.queue = pages
      .filter(
        (p) =>
          !this.cache.has(p.key) &&
          !this.jobs.has(p.key) &&
          !this.failed.has(p.key),
      )
      .sort((a, b) => b.level - a.level || a.error - b.error);
    this.pump();
  }
  pump() {
    while (
      !this.disposed &&
      this.jobs.size < this.concurrency &&
      this.queue.length
    ) {
      const page = this.queue.pop(),
        key = page.key;
      const controller = new AbortController();
      this.jobs.set(key, controller);
      Promise.resolve()
        .then(() => this.load(page, controller.signal))
        .then((data) => {
          if (!this.wanted.has(key) || this.disposed) {
            this.release(data);
            return;
          }
          if (this.cache.size >= this.capacity) {
            for (const [id, item] of this.cache)
              if (!this.wanted.has(id)) {
                this.cache.delete(id);
                this.release(item);
                this.evicted++;
                break;
              }
          }
          this.cache.set(key, data);
          this.loaded++;
        })
        .catch((err) => {
          if (!this.disposed && this.wanted.has(key)) {
            this.failed.add(key);
            this.onError(err, page);
          }
        })
        .finally(() => {
          this.jobs.delete(key);
          this.pump();
        });
    }
  }
  retry() {
    if (this.disposed || !this.root) return;
    this.failed.clear();
    this.update({ pages: [...this.wanted.values()], root: this.root });
  }
  visible() {
    const result = [];
    const visit = (p) => {
      if (p.children && p.children.every((child) => this.cache.has(child.key)))
        p.children.forEach(visit);
      else if (this.cache.has(p.key))
        result.push({ page: p, data: this.cache.get(p.key) });
    };
    if (!this.disposed && this.root) visit(this.root);
    return result;
  }
  get stats() {
    return {
      resident: this.cache.size,
      loading: this.jobs.size,
      queued: this.queue?.length || 0,
      failed: this.failed.size,
      loaded: this.loaded,
      evicted: this.evicted,
    };
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const controller of this.jobs.values()) controller.abort();
    this.queue = [];
    this.wanted.clear();
    this.failed.clear();
    for (const item of this.cache.values()) this.release(item);
    this.cache.clear();
    this.root = null;
  }
}
