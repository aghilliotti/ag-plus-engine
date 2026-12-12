// Axis-aligned static geometry. All query scratch is local to the world or call.
const zero = [0, 0, 0];

function vec(input, field) {
  if (
    !(Array.isArray(input) || ArrayBuffer.isView(input)) ||
    input.length !== 3
  )
    throw TypeError(field + " must have three coordinates");
  const v = [input[0], input[1], input[2]];
  if (!v.every(Number.isFinite)) throw TypeError(field + " must be finite");
  return v;
}

function checkId(id) {
  if (typeof id !== "string" || !id.trim())
    throw TypeError("Expected nonempty collider id");
}

function normal(axis, sign) {
  const v = [0, 0, 0];
  v[axis] = sign;
  return v;
}

function compare(a, b) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

// Median splits bound tree depth even with repeated or nested boxes.
function build(boxes) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const box of boxes)
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i], box.min[i]);
      max[i] = Math.max(max[i], box.max[i]);
    }
  if (boxes.length <= 4) return { min, max, boxes };
  let axis = 0;
  for (let i = 1; i < 3; i++)
    if (max[i] - min[i] > max[axis] - min[axis]) axis = i;
  const center = (b) => b.min[axis] * 0.5 + b.max[axis] * 0.5;
  boxes.sort((a, b) => center(a) - center(b) || compare(a, b));
  const middle = boxes.length >> 1;
  return {
    min,
    max,
    left: build(boxes.slice(0, middle)),
    right: build(boxes.slice(middle)),
  };
}

// Closed slabs for hierarchy traversal. Visit near nodes first so a closer
// leaf hit can prune the rest of a very long sweep.
function entry(node, p, h, d, limit) {
  let lo = 0,
    hi = limit;
  for (let i = 0; i < 3; i++) {
    const a = node.min[i] - h[i] - p[i],
      b = node.max[i] + h[i] - p[i];
    if (d[i] === 0) {
      if (a > 0 || b < 0) return Infinity;
    } else {
      const t0 = a / d[i],
        t1 = b / d[i];
      lo = Math.max(lo, Math.min(t0, t1));
      hi = Math.min(hi, Math.max(t0, t1));
      if (lo > hi) return Infinity;
    }
  }
  return lo;
}

// Expand a static box by the mover's half extents. The remaining problem
// is a point cast. A mover must enter the open interior to be blocked,
// while rays can hit a single edge or run along a face.
function intersect(box, p, h, d, limit, ray) {
  let enter = -Infinity,
    leave = Infinity,
    axes = 0,
    exitAxis = -1,
    surface = -1;
  for (let i = 0; i < 3; i++) {
    const lo = box.min[i] - h[i],
      hi = box.max[i] + h[i];
    if (!Number.isFinite(lo) || !Number.isFinite(hi))
      throw RangeError("Collider expansion overflow");
    const v = d[i];
    let x = p[i];
    if (!ray) {
      // Treat decimal roundoff at an authored contact (0.1 + 0.2 vs
      // 0.3) as touching. Scale the tolerance to this coordinate only.
      const tolerance = 8 * Number.EPSILON * Math.max(Math.abs(x), h[i]);
      if (Math.abs(x - lo) <= tolerance) x = lo;
      else if (Math.abs(x - hi) <= tolerance) x = hi;
    }
    if (ray && surface < 0 && (x === lo || x === hi)) surface = i;
    if (v === 0) {
      if (ray ? x < lo || x > hi : x <= lo || x >= hi) return null;
      continue;
    }
    const a = ((v > 0 ? lo : hi) - x) / v;
    const b = ((v > 0 ? hi : lo) - x) / v;
    if (a > enter) {
      enter = a;
      axes = 1 << i;
    } else if (a === enter) axes |= 1 << i;
    if (b < leave) {
      leave = b;
      exitAxis = i;
    }
    if (enter > limit || leave < 0 || (ray ? enter > leave : enter >= leave))
      return null;
  }
  if (ray) {
    if (enter <= 0 && surface >= 0)
      return {
        t: 0,
        axis: surface,
        sign: p[surface] === box.min[surface] ? -1 : 1,
      };
    if (enter < 0) {
      if (leave > limit || !Number.isFinite(leave)) return null;
      return { t: leave, axis: exitAxis, sign: Math.sign(d[exitAxis]) };
    }
    if (!Number.isFinite(enter)) return null;
    const axis = axes & 1 ? 0 : axes & 2 ? 1 : 2;
    return { t: enter, axis, sign: -Math.sign(d[axis]) };
  }
  if (leave <= 0) return null;
  if (enter < 0) throw RangeError("Initial overlap with collider " + box.id);
  return { t: enter, axes };
}

export class PhysicsWorld {
  #boxes = new Map();
  #root = null;
  #stats = { nodesVisited: 0, boxesTested: 0, rebuilds: 0 };

  get size() {
    return this.#boxes.size;
  }
  get stats() {
    return { ...this.#stats };
  }

  add(spec) {
    const id = spec?.id;
    checkId(id);
    if (this.#boxes.has(id)) throw RangeError("Duplicate collider " + id);
    const min = vec(spec.min, "min"),
      max = vec(spec.max, "max");
    if (min.some((v, i) => v >= max[i]))
      throw RangeError("Expected min < max on each axis");
    this.#boxes.set(id, { id, min, max });
    this.#root = null;
    return this;
  }
  remove(id) {
    checkId(id);
    if (!this.#boxes.delete(id)) return false;
    this.#root = null;
    return true;
  }
  clear() {
    this.#boxes.clear();
    this.#root = null;
  }
  #begin() {
    this.#stats.nodesVisited = this.#stats.boxesTested = 0;
    if (!this.#root && this.size) {
      this.#root = build([...this.#boxes.values()]);
      this.#stats.rebuilds++;
    }
  }
  #cast(p, h, d, limit, ray = false) {
    const hits = [],
      stats = this.#stats;
    const envelope = ray
      ? h
      : h.map(
          (extent, i) =>
            extent + 16 * Number.EPSILON * Math.max(Math.abs(p[i]), extent),
        );
    function visit(node) {
      stats.nodesVisited++;
      if (node.boxes) {
        for (const box of node.boxes) {
          stats.boxesTested++;
          const hit = intersect(box, p, h, d, limit, ray);
          if (!hit) continue;
          if (hit.t < limit) {
            limit = hit.t;
            hits.length = 0;
          }
          hits.push({ ...hit, box });
        }
        return;
      }
      let a = node.left,
        b = node.right;
      let ta = entry(a, p, envelope, d, limit),
        tb = entry(b, p, envelope, d, limit);
      if (tb < ta) {
        [a, b] = [b, a];
        [ta, tb] = [tb, ta];
      }
      if (ta !== Infinity && ta <= limit) visit(a);
      if (tb !== Infinity && tb <= limit) visit(b);
    }
    if (this.#root && entry(this.#root, p, envelope, d, limit) !== Infinity)
      visit(this.#root);
    if (hits.length > 1) hits.sort((a, b) => compare(a.box, b.box));
    return hits;
  }
  raycast(origin, direction, maxDistance = Infinity) {
    const p = vec(origin, "origin"),
      d = vec(direction, "direction");
    if (!(
      maxDistance === Infinity ||
      (Number.isFinite(maxDistance) && maxDistance >= 0)
    ))
      throw RangeError("Invalid maxDistance");
    const length = Math.hypot(...d);
    if (!length || !Number.isFinite(length))
      throw RangeError("Invalid direction length");
    for (let i = 0; i < 3; i++) d[i] /= length;
    this.#begin();
    const hit = this.#cast(p, zero, d, maxDistance, true)[0];
    if (!hit) return null;
    const point = p.map((v, i) => v + d[i] * hit.t);
    point[hit.axis] = (hit.sign < 0 ? hit.box.min : hit.box.max)[hit.axis];
    return {
      id: hit.box.id,
      normal: normal(hit.axis, hit.sign),
      point,
      distance: hit.t,
    };
  }
  #slide(start, h, delta) {
    const p = start.slice(),
      d = delta.slice(),
      contacts = [];
    // Each collision permanently removes at least one displacement axis.
    for (let pass = 0; pass < 3; pass++) {
      const hits = this.#cast(p, h, d, 1);
      const t = hits.length ? hits[0].t : 1;
      for (let i = 0; i < 3; i++) p[i] += d[i] * t;
      if (!hits.length) break;
      let blocked = 0;
      for (const { box, axes } of hits) {
        blocked |= axes;
        for (let i = 0; i < 3; i++)
          if (axes & (1 << i)) {
            const sign = -Math.sign(d[i]);
            p[i] = sign < 0 ? box.min[i] - h[i] : box.max[i] + h[i];
            contacts.push({ id: box.id, normal: normal(i, sign) });
          }
      }
      for (let i = 0; i < 3; i++)
        d[i] = blocked & (1 << i) ? 0 : d[i] * (1 - t);
      if (!d.some(Boolean)) break;
    }
    return { position: p, contacts };
  }
  #supported(p, h) {
    return this.#cast(p, h, [0, -1, 0], 0).length > 0;
  }
  move(center, halfExtents, delta, options = {}) {
    const p = vec(center, "center"),
      h = vec(halfExtents, "halfExtents"),
      d = vec(delta, "delta");
    if (h.some((v) => v <= 0))
      throw RangeError("Expected positive halfExtents");
    if (!options || typeof options !== "object" || Array.isArray(options))
      throw TypeError("Expected move options");
    const { stepHeight = 0 } = options;
    if (!Number.isFinite(stepHeight) || stepHeight < 0)
      throw RangeError("Invalid stepHeight");
    if (
      p.some(
        (x, i) =>
          !Number.isFinite(
            Math.abs(x) + h[i] + Math.abs(d[i]) + (i === 1 ? stepHeight : 0),
          ),
      )
    )
      throw RangeError("Movement overflow");
    this.#begin();
    let result = this.#slide(p, h, d);
    // Try a supported alternative path up, across and down. Never lift an
    // airborne controller or climb through an overhang.
    if (
      stepHeight > 0 &&
      d[1] <= 0 &&
      result.contacts.some((c) => !c.normal[1]) &&
      this.#supported(p, h)
    ) {
      const lift = this.#slide(p, h, [0, stepHeight, 0]);
      const across = this.#slide(lift.position, h, [d[0], 0, d[2]]);
      const down = this.#slide(across.position, h, [
        0,
        p[1] - lift.position[1] + d[1],
        0,
      ]);
      const q = down.position;
      const scale = Math.max(Math.abs(d[0]), Math.abs(d[2]));
      const progress =
        (q[0] - result.position[0]) * (d[0] / scale) +
        (q[2] - result.position[2]) * (d[2] / scale);
      if (progress > 0 && this.#supported(q, h)) {
        result = {
          position: q,
          contacts: [...lift.contacts, ...across.contacts, ...down.contacts],
        };
      }
    }
    return { ...result, grounded: this.#supported(result.position, h) };
  }
}
