// Static, two-sided triangle surfaces. Each triangle owns three transformed
// positions so queries never observe changes to the source scene or buffers.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const offset = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const scale = (a, t) => [a[0] * t, a[1] * t, a[2] * t];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const length = (a) => Math.hypot(a[0], a[1], a[2]);
const read = (a, i) => [a[i], a[i + 1], a[i + 2]];
const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const valid = (x) => Number.isFinite(x) && Math.abs(x) <= 1e40;

function vector(v, name) {
  if (
    !(Array.isArray(v) || ArrayBuffer.isView(v)) ||
    v.length !== 3 ||
    !read(v, 0).every(valid)
  )
    throw TypeError(name + " must contain three finite world coordinates");
  return read(v, 0);
}
function validate(center, radius, delta) {
  if (!valid(radius) || radius < 1e-30)
    throw RangeError("Expected positive finite sphere radius in range");
  return [vector(center, "center"), vector(delta, "delta")];
}

function snapshot(sources) {
  if (!Array.isArray(sources)) throw TypeError("Expected terrain source array");
  let count = 0;
  const ids = new Set();
  for (const source of sources) {
    const { id, mesh, matrix: m = identity } = source ?? {};
    if (typeof id !== "string" || !id.trim() || ids.has(id))
      throw TypeError("Expected unique nonempty terrain id");
    ids.add(id);
    if (
      !(mesh?.positions instanceof Float32Array) ||
      mesh.positions.length % 3 ||
      !(
        mesh.indices instanceof Uint16Array ||
        mesh.indices instanceof Uint32Array
      ) ||
      mesh.indices.length % 3
    )
      throw TypeError("Expected indexed triangle geometry");
    if (
      !(Array.isArray(m) || ArrayBuffer.isView(m)) ||
      m.length !== 16 ||
      !Array.from(m).every(Number.isFinite) ||
      m[3] ||
      m[7] ||
      m[11] ||
      m[15] !== 1
    )
      throw TypeError("Expected finite affine matrix");
    count += mesh.indices.length / 3;
    if (count > 1_000_000)
      throw RangeError("Terrain exceeds one million triangles");
  }
  const data = new Float64Array(count * 9),
    owner = new Uint32Array(count),
    names = [],
    starts = [];
  let cursor = 0;
  for (const { id, mesh, matrix: m = identity } of sources) {
    const p = mesh.positions;
    starts.push(cursor / 9);
    owner.fill(names.length, cursor / 9, cursor / 9 + mesh.indices.length / 3);
    names.push(id);
    for (const index of mesh.indices) {
      const i = 3 * index;
      if (i >= p.length) throw RangeError("Terrain index outside positions");
      for (let j = 0; j < 3; j++) {
        const value =
          p[i] * m[j] + p[i + 1] * m[4 + j] + p[i + 2] * m[8 + j] + m[12 + j];
        if (!valid(value))
          throw RangeError("Invalid transformed terrain coordinate");
        data[cursor++] = value;
      }
    }
  }
  return { data, owner, names, starts };
}

// Partition in place on the widest axis. Bound recursion for pathological
// distributions by halving the range when the spatial split is too uneven.
function hierarchy(data, order, start, end) {
  if (start === end) return null;
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (let k = start; k < end; k++) {
    for (let j = 0; j < 3; j++) {
      const i = order[k] * 9 + j;
      lo[j] = Math.min(lo[j], data[i], data[i + 3], data[i + 6]);
      hi[j] = Math.max(hi[j], data[i], data[i + 3], data[i + 6]);
    }
  }
  if (end - start <= 8) return { lo, hi, start, end };
  const size = sub(hi, lo),
    axis = size.indexOf(Math.max(...size)),
    pivot = 1.5 * (lo[axis] + hi[axis]);
  let mid = start;
  for (let k = start; k < end; k++) {
    const i = order[k] * 9 + axis;
    if (data[i] + data[i + 3] + data[i + 6] < pivot) {
      const tmp = order[k];
      order[k] = order[mid];
      order[mid++] = tmp;
    }
  }
  if (Math.min(mid - start, end - mid) < (end - start) / 8)
    mid = (start + end) >> 1;
  return {
    lo,
    hi,
    left: hierarchy(data, order, start, mid),
    right: hierarchy(data, order, mid, end),
  };
}

function entry(node, p, r, d, limit, half) {
  let near = 0,
    far = limit;
  for (let j = 0; j < 3; j++) {
    const extent = j === 1 ? r + half : r,
      a = node.lo[j] - p[j] - extent,
      b = node.hi[j] - p[j] + extent;
    if (!d[j]) {
      if (a > 0 || b < 0) return Infinity;
    } else {
      const u = a / d[j],
        v = b / d[j];
      near = Math.max(near, Math.min(u, v));
      far = Math.min(far, Math.max(u, v));
      if (near > far) return Infinity;
    }
  }
  return near;
}

function inside(v, n, p, tol) {
  for (let j = 0; j < v.length; j++) {
    const edge = sub(v[(j + 1) % v.length], v[j]);
    if (dot(cross(edge, sub(p, v[j])), n) < -tol * length(edge)) return false;
  }
  return true;
}

// Intersection with a sphere in either 3D (vertex) or the plane normal
// to a segment (edge). Measure closest approach first to avoid subtracting
// two squared travel distances when casting from very far away.
function roundEntry(relative, velocity, r, tol) {
  const speed2 = dot(velocity, velocity);
  if (!speed2) return Infinity;
  const nearest = -dot(relative, velocity) / speed2;
  if (nearest <= 0) return Infinity;
  const miss = length(offset(relative, velocity, nearest));
  if (miss >= r - tol) return Infinity;
  return nearest - Math.sqrt(((r - miss) * (r + miss)) / speed2);
}

function intersectFace(v, n, p, r, d, tol, limit) {
  const height = dot(n, sub(p, v[0])),
    speed = dot(n, d);
  const side = height < 0 ? -1 : height > 0 ? 1 : speed > 0 ? -1 : 1;
  const projected = offset(p, n, -height);
  let closest = projected,
    dist = Math.abs(height);
  const face = inside(v, n, projected, tol);
  if (!face) {
    dist = Infinity;
    for (let j = 0; j < v.length; j++) {
      const a = v[j],
        e = sub(v[(j + 1) % v.length], a);
      const u = Math.max(0, Math.min(1, dot(sub(p, a), e) / dot(e, e)));
      const point = offset(a, e, u),
        gap = length(sub(p, point));
      if (gap < dist) {
        closest = point;
        dist = gap;
      }
    }
  }
  if (dist <= r + tol) {
    const normal =
      face || !dist ? scale(n, side) : scale(sub(p, closest), 1 / dist);
    const penetration = Math.max(0, r - dist);
    if (penetration > tol || dot(d, normal) < -Number.EPSILON * 8 * length(d))
      return { fraction: 0, point: closest, normal, penetration };
    // The Minkowski sum is convex. A separating or tangent path cannot reenter.
    return null;
  }

  if (speed * side < 0) {
    const t = (side * r - height) / speed;
    if (t >= 0 && t <= limit) {
      const point = offset(offset(p, d, t), n, -side * r);
      if (inside(v, n, point, tol))
        return { fraction: t, point, normal: scale(n, side), penetration: 0 };
    }
  }

  let best = null;
  function accept(t, point) {
    const diff = offset(sub(p, point), d, t),
      len = length(diff);
    if (!len || dot(diff, d) >= 0) return;
    limit = t;
    best = { fraction: t, point, normal: scale(diff, 1 / len), penetration: 0 };
  }
  for (let j = 0; j < v.length; j++) {
    const a = v[j],
      e = sub(v[(j + 1) % v.length], a),
      rel = sub(p, a);
    const t = roundEntry(rel, d, r, tol);
    if (t >= 0 && t <= limit) accept(t, a);
    const e2 = dot(e, e),
      s = dot(rel, e) / e2,
      w = dot(d, e) / e2;
    const edgeTime = roundEntry(offset(rel, e, -s), offset(d, e, -w), r, tol);
    if (edgeTime >= 0 && edgeTime <= limit) {
      const u = s + w * edgeTime;
      if (u >= 0 && u <= 1) accept(edgeTime, offset(a, e, u));
    }
  }
  return best;
}

// Extrude the triangle by the reflected capsule axis. The swept shape
// is now a sphere against a convex prism. Its two ends reuse the original
// triangle and the three side parallelograms cover the entire cylinder.
// Vertical triangles yield a flat prism, still covered by these polygons.
function intersect(world, index, p, r, d, tol, limit, half, resolve) {
  const i = index * 9,
    data = world.data,
    v = [read(data, i), read(data, i + 3), read(data, i + 6)];
  const area = cross(sub(v[1], v[0]), sub(v[2], v[0])),
    size = length(area);
  if (!size) return null;
  const n = scale(area, 1 / size);
  if (!half) return intersectFace(v, n, p, r, d, tol, limit);

  const lower = v.map(([x, y, z]) => [x, y - half, z]),
    upper = v.map(([x, y, z]) => [x, y + half, z]);
  let best = null;
  // A center inside the prism needs the nearest exit plane, even when
  // the sphere is too small to reach any of the bounding polygons.
  let interior = n[1] !== 0,
    exit,
    clearance = Infinity;
  function face(vertices, normal, sign, originalPoint) {
    if (interior) {
      const gap = sign * dot(normal, sub(vertices[0], p));
      if (gap < 0) interior = false;
      else if (gap < clearance) {
        clearance = gap;
        const outward = scale(normal, sign);
        exit = {
          fraction: 0,
          normal: outward,
          point: originalPoint(offset(p, outward, gap)),
          penetration: r + gap,
        };
      }
    }
    const hit = intersectFace(vertices, normal, p, r, d, tol, limit);
    if (
      !hit ||
      (best && hit.fraction === limit && hit.penetration <= best.penetration)
    )
      return;
    limit = hit.fraction;
    hit.point = originalPoint(hit.point);
    best = hit;
  }
  const sign = Math.sign(n[1]);
  face(lower, n, -sign, ([x, y, z]) => [x, y + half, z]);
  face(upper, n, sign, ([x, y, z]) => [x, y - half, z]);
  // Deep overlaps at shared floor seams can otherwise ping-pong
  // between the two prisms' internal walls. Prefer a cap for recovery
  // when the exit projects onto that triangle. Sweeps keep minimum depth.
  const cap =
    resolve && interior && inside(v, n, exit.point, tol) ? exit : null;
  for (let j = 0; j < 3; j++) {
    const k = (j + 1) % 3,
      a = v[j],
      e = sub(v[k], a);
    const width = Math.hypot(e[0], e[2]);
    if (!width) continue;
    const side = [-e[2] / width, 0, e[0] / width];
    // edge cross +Y points outward for a +Y oriented triangle.
    face([lower[j], lower[k], upper[k], upper[j]], side, sign, ([x, , z]) => {
      const u = ((x - a[0]) * e[0] + (z - a[2]) * e[2]) / (width * width);
      return offset(a, e, Math.min(1, Math.max(0, u)));
    });
  }
  return interior ? (cap ?? exit) : best;
}

function halfAxis(height, radius) {
  if (!valid(height) || height < 2 * radius)
    throw RangeError(
      "Capsule height must be finite and at least twice the radius",
    );
  return height / 2 - radius;
}

function cast(
  world,
  p,
  r,
  d,
  stats,
  support = false,
  half = 0,
  resolve = false,
) {
  if (!world.root) return null;
  let best = null,
    limit = 1;
  const tol = Math.min(
    r * 1e-6,
    Math.max(r * 1e-10, 8 * Number.EPSILON * length(p)),
  );
  function visit(node, time) {
    if (time > limit) return;
    stats.nodesVisited++;
    if (node.left) {
      const a = entry(node.left, p, r + tol, d, limit, half),
        b = entry(node.right, p, r + tol, d, limit, half);
      if (a <= b) {
        visit(node.left, a);
        visit(node.right, b);
      } else {
        visit(node.right, b);
        visit(node.left, a);
      }
      return;
    }
    for (let k = node.start; k < node.end; k++) {
      stats.trianglesTested++;
      const index = world.order[k],
        source = world.owner[index];
      const hit = intersect(world, index, p, r, d, tol, limit, half, resolve);
      if (!hit) continue;
      const id = world.names[source],
        triangle = index - world.starts[source];
      if (best && hit.fraction === limit) {
        // Only the support probe discounts depth differences due to roundoff.
        const depth = hit.penetration - best.penetration;
        const tolerance = support ? tol : 0;
        if (depth < -tolerance) continue;
        if (depth <= tolerance) {
          // At the foot of a steep wall the sphere can simultaneously
          // touch walkable ground. Support must not depend on mesh IDs.
          const up = support ? hit.normal[1] - best.normal[1] : 0;
          if (
            up < 0 ||
            (up === 0 &&
              (id > best.id || (id === best.id && triangle > best.triangle)))
          )
            continue;
        }
      }
      limit = hit.fraction;
      best = { id, triangle, ...hit, distance: length(d) * limit };
    }
  }
  visit(world.root, entry(world.root, p, r + tol, d, 1, half));
  return best;
}

export class TerrainCollision {
  #world;
  #stats = { nodesVisited: 0, trianglesTested: 0 };
  constructor(sources) {
    const world = snapshot(sources),
      order = new Uint32Array(world.owner.length);
    for (let i = 0; i < order.length; i++) order[i] = i;
    this.#world = {
      ...world,
      order,
      root: hierarchy(world.data, order, 0, order.length),
    };
  }
  static fromScene(scene, include) {
    const items = scene.update();
    return new TerrainCollision(
      include === undefined ? items : items.filter(include),
    );
  }
  get size() {
    return this.#world.order.length;
  }
  get stats() {
    return { ...this.#stats };
  }
  sweep(center, radius, delta) {
    const [p, d] = validate(center, radius, delta);
    this.#stats = { nodesVisited: 0, trianglesTested: 0 };
    return cast(this.#world, p, radius, d, this.#stats);
  }
  sweepCapsule(center, radius, height, delta) {
    const [p, d] = validate(center, radius, delta);
    const half = halfAxis(height, radius);
    this.#stats = { nodesVisited: 0, trianglesTested: 0 };
    return cast(this.#world, p, radius, d, this.#stats, false, half);
  }
  move(center, radius, delta, options) {
    return this.#move(center, radius, 0, delta, options);
  }
  moveCapsule(center, radius, height, delta, options) {
    return this.#move(center, radius, halfAxis(height, radius), delta, options);
  }
  #move(
    center,
    radius,
    half,
    delta,
    {
      maxSlope = Math.PI / 4,
      iterations = 8,
      snapDistance = 0,
      stepHeight = 0,
    } = {},
  ) {
    let [p, d] = validate(center, radius, delta);
    if (!Number.isFinite(maxSlope) || maxSlope < 0 || maxSlope > Math.PI / 2)
      throw RangeError("maxSlope must be in [0, pi/2]");
    if (!Number.isInteger(iterations) || iterations < 1 || iterations > 32)
      throw RangeError("iterations must be an integer from 1 to 32");
    if (!valid(snapDistance) || snapDistance < 0)
      throw RangeError("Invalid snapDistance");
    if (!valid(stepHeight) || stepHeight < 0)
      throw RangeError("Invalid stepHeight");
    this.#stats = { nodesVisited: 0, trianglesTested: 0 };
    const sweep = (origin, motion, support = false) =>
      cast(
        this.#world,
        origin,
        radius,
        motion,
        this.#stats,
        support,
        half,
        true,
      );
    const probe = radius * 1e-8;
    const contacts = [],
      minimum = Math.cos(maxSlope) - 1e-12;
    const walkable = (n) => n[1] > 0 && n[1] >= minimum;
    for (let i = 0; i < iterations; i++) {
      const hit = sweep(p, d);
      if (!hit) {
        p = offset(p, d, 1);
        break;
      }
      contacts.push(hit);
      const n = hit.normal;
      p = offset(offset(p, d, hit.fraction), n, hit.penetration);
      d = scale(d, 1 - hit.fraction);
      const into = dot(d, n);
      if (into < 0) {
        const slide = offset(d, n, -into);
        // A steep surface can redirect a fall downhill, but may not
        // convert horizontal input into upward movement.
        if (n[1] > 0 && !walkable(n) && slide[1] > Math.max(0, d[1])) {
          const wall = [n[0], 0, n[2]];
          d = offset(d, wall, -dot(d, wall) / dot(wall, wall));
          d[1] = Math.max(0, d[1]);
        } else d = slide;
      }
    }
    // Small ticks can land on the rounded lip of a step before the center
    // reaches its tread. Check for a level tread just beyond the contact,
    // without advancing the actual character beyond its requested motion.
    function supported(origin, hit, baseY = origin[1]) {
      if (!hit) return false;
      const n = hit.normal;
      if (walkable(n)) return true;
      if (!stepHeight || n[1] <= 0) return false;
      const treadY = hit.point[1] + half + radius;
      if (treadY > baseY + stepHeight + probe) return false;
      const start = [origin[0], origin[1] - hit.distance, origin[2]];
      const up = [0, treadY - start[1], 0];
      if (up[1] < 0 || sweep(start, up)?.fraction < 1) return false;
      const across = [-n[0] * radius * 1.1, 0, -n[2] * radius * 1.1];
      const raised = offset(start, up, 1);
      if (sweep(raised, across)) return false;
      const tread = sweep(offset(raised, across, 1), [0, -probe, 0], true);
      return !!tread && walkable(tread.normal) && tread.penetration <= probe;
    }
    // Try a second path only for supported, non-rising movement blocked
    // by a wall. Require headroom, forward progress and a walkable landing.
    if (
      stepHeight > 0 &&
      delta[1] <= 0 &&
      (delta[0] || delta[2]) &&
      contacts.some((h) => !walkable(h.normal) && h.normal[1] >= 0) &&
      !contacts.some((h) => h.penetration > radius * 1e-8)
    ) {
      const start = vector(center, "center");
      const support = sweep(start, [0, -probe, 0], true);
      if (supported(start, support)) {
        const up = [0, stepHeight, 0],
          ceiling = sweep(start, up);
        const raised = offset(start, up, ceiling?.fraction ?? 1);
        const across = [delta[0], 0, delta[2]],
          obstacle = sweep(raised, across);
        const end = offset(raised, across, obstacle?.fraction ?? 1);
        if (dot(sub(end, p), across) > probe * length(across)) {
          const down = [
            0,
            start[1] - end[1] + delta[1] - snapDistance - probe,
            0,
          ];
          const landing = sweep(end, down, true);
          if (
            landing &&
            supported(end, landing, start[1]) &&
            landing.penetration <= probe
          ) {
            p = offset(end, down, landing.fraction);
            contacts.length = 0;
            if (ceiling) contacts.push(ceiling);
            if (obstacle) contacts.push(obstacle);
            contacts.push(landing);
          }
        }
      }
    }
    const reach = delta[1] > 0 ? probe : Math.max(probe, snapDistance);
    const floor = sweep(p, [0, -reach, 0], true);
    const grounded = supported(p, floor);
    if (
      grounded &&
      floor.distance > 0 &&
      floor.distance <= snapDistance &&
      delta[1] <= 0
    ) {
      p[1] -= floor.distance;
      contacts.push(floor);
    }
    return { position: p, grounded, contacts };
  }
}
