// World-space vectors, column basis and [x,y,z,w] quaternions.
const zero = [0, 0, 0],
  basis = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  indices = [0, 1, 2];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
const scale = (u, s) => [s * u[0], s * u[1], s * u[2]];
const add = (u, v, s = 1) => [
  u[0] + s * v[0],
  u[1] + s * v[1],
  u[2] + s * v[2],
];
const sub = (u, v) => add(u, v, -1);
const length = (u) => Math.sqrt(dot(u, u));
const clamp = (x, r) => Math.min(r, Math.max(-r, x));
const sign = (x) => (x < 0 ? -1 : 1);
const compare = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function number(x, name, lo = -1e9, hi = 1e9) {
  if (!Number.isFinite(x) || x < lo || x > hi)
    throw RangeError(name + " must be in [" + lo + ", " + hi + "]");
  return x;
}
function count(x, name, max) {
  if (!Number.isInteger(x)) throw TypeError(name + " must be an integer");
  return number(x, name, 1, max);
}
function vector(v, name, size = 3) {
  if (!(Array.isArray(v) || ArrayBuffer.isView(v)) || v.length !== size)
    throw TypeError(name + " requires " + size + " components");
  return Array.from(v, (x) => number(x, name));
}
// Internal triples already have the correct shape. Checking in place
// avoids three array copies per body after every integration.
function check(v, name) {
  number(v[0], name);
  number(v[1], name);
  number(v[2], name);
}
function unique(id, map) {
  if (typeof id !== "string" || !id.trim() || map.has(id))
    throw TypeError("Expected a unique nonempty id");
}
function normalize(q) {
  const norm = Math.hypot(...q);
  if (!(norm > 1e-12)) throw RangeError("Degenerate rotation");
  return q.map((x) => x / norm);
}
function rotate(q, w, h) {
  const speed = length(w);
  if (!speed) return q;
  const angle = (speed * h) / 2,
    c = Math.cos(angle),
    v = scale(w, Math.sin(angle) / speed);
  return normalize([
    ...add(add(scale(q, c), v, q[3]), cross(v, q)),
    q[3] * c - dot(v, q),
  ]);
}
function axes([x, y, z, w]) {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)],
    [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)],
    [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)],
  ];
}
const world = (frame, v) =>
  add(add(scale(frame[0], v[0]), frame[1], v[1]), frame[2], v[2]);
const local = (frame, v) => frame.map((axis) => dot(axis, v));
function tensor(frame, diagonal, v) {
  const a = frame[0],
    b = frame[1],
    c = frame[2];
  const x = dot(a, v) * diagonal[0],
    y = dot(b, v) * diagonal[1],
    z = dot(c, v) * diagonal[2];
  return [
    a[0] * x + b[0] * y + c[0] * z,
    a[1] * x + b[1] * y + c[1] * z,
    a[2] * x + b[2] * y + c[2] * z,
  ];
}
const inverse = (b, v) => tensor(b.frame, b.inverseInertia, v);

function velocity(b, v, w) {
  const linear = vector(v, "velocity"),
    angular = vector(w, "angularVelocity");
  if (!b.mass && (length(linear) || length(angular)))
    throw RangeError("Static bodies cannot move");
  b.velocity = linear;
  b.angularVelocity = angular;
}
function create({
  id,
  shape,
  position,
  rotation = [0, 0, 0, 1],
  velocity: v = zero,
  angularVelocity: w = zero,
  friction = 0.6,
  restitution = 0,
  mass = 1,
  radius,
  halfExtents,
}) {
  const b = {
    id,
    shape,
    position: vector(position, "position"),
    rotation: normalize(vector(rotation, "rotation", 4)),
    mass: number(mass, "mass", 0, 1e6),
    friction: number(friction, "friction", 0, 4),
    restitution: number(restitution, "restitution", 0, 1),
  };
  b.frame = axes(b.rotation);
  b.im = mass ? 1 / number(mass, "mass", 1e-6, 1e6) : 0;
  velocity(b, v, w);
  if (shape === "sphere") {
    b.radius = number(radius, "radius", 1e-5, 1e6);
    b.inertia = indices.map(() => 0.4 * mass * radius * radius);
  } else if (shape === "box") {
    const h = (b.halfExtents = vector(halfExtents, "halfExtents").map((x) =>
      number(x, "halfExtents", 1e-5, 1e6),
    ));
    b.inertia = indices.map(
      (i) => (mass * (h[(i + 1) % 3] ** 2 + h[(i + 2) % 3] ** 2)) / 3,
    );
  } else throw TypeError("Expected sphere or box");
  b.inverseInertia = b.inertia.map((x) => (mass ? 1 / x : 0));
  b.extent = b.radius ?? Math.min(...b.halfExtents);
  b.correction = null;
  return b;
}

function advance(b, g, h) {
  // Semi-implicit translation. Keep angular momentum fixed through free
  // rotation, sampling the changing world inertia at the half orientation.
  accumulate(b.velocity, g, h);
  b.position = add(b.position, b.velocity, h);
  if (!length(b.angularVelocity)) return;
  let w = b.angularVelocity,
    L;
  if (b.shape === "box") {
    L = tensor(b.frame, b.inertia, w);
    const half = axes(rotate(b.rotation, w, h / 2));
    w = tensor(half, b.inverseInertia, L);
  }
  b.rotation = rotate(b.rotation, w, h);
  b.frame = axes(b.rotation);
  if (L) b.angularVelocity = inverse(b, L);
}

function spherePair(a, b) {
  const d = sub(b.position, a.position),
    r = a.radius + b.radius,
    l = length(d);
  if (l > r) return [];
  const n = l ? scale(d, 1 / l) : basis[0];
  return [
    { n, depth: r - l, p: add(a.position, n, (a.radius + l - b.radius) / 2) },
  ];
}
// Normal points from box to sphere. Inside the box use the nearest exit.
function boxSphere(a, b) {
  const h = a.halfExtents,
    d = local(a.frame, sub(b.position, a.position));
  const offset = d.map((v, i) => v - clamp(v, h[i]));
  const l = length(offset);
  if (l > b.radius) return [];
  let n, depth;
  if (l) {
    n = world(a.frame, scale(offset, 1 / l));
    depth = b.radius - l;
  } else {
    const gaps = h.map((x, i) => x - Math.abs(d[i])),
      i = gaps.indexOf(Math.min(...gaps));
    n = scale(a.frame[i], sign(d[i]));
    depth = b.radius + gaps[i];
  }
  return [{ n, depth, p: add(b.position, n, depth / 2 - b.radius) }];
}

function supportRadius(b, n) {
  return (
    Math.abs(dot(b.frame[0], n)) * b.halfExtents[0] +
    Math.abs(dot(b.frame[1], n)) * b.halfExtents[1] +
    Math.abs(dot(b.frame[2], n)) * b.halfExtents[2]
  );
}
function supportCenter(b, i, n) {
  let center = b.position;
  for (const k of indices)
    if (i !== k)
      center = add(
        center,
        b.frame[k],
        sign(dot(b.frame[k], n)) * b.halfExtents[k],
      );
  return center;
}
function edgePoint(a, b, i, j, n) {
  const p = supportCenter(a, i, n),
    q = supportCenter(b, j, scale(n, -1)),
    u = a.frame[i],
    v = b.frame[j];
  const d = sub(q, p),
    c = dot(u, v),
    du = dot(d, u),
    dv = dot(d, v);
  const s = clamp((du - c * dv) / (1 - c * c), a.halfExtents[i]);
  const t = clamp(c * s - dv, b.halfExtents[j]);
  return scale(
    add(add(p, u, clamp(du + c * t, a.halfExtents[i])), add(q, v, t)),
    0.5,
  );
}
function clip(poly, center, axis, r) {
  const result = [];
  let prev = poly.at(-1);
  for (const p of poly) {
    const d = dot(sub(p, center), axis) - r,
      last = dot(sub(prev, center), axis) - r;
    if (d * last < 0) result.push(add(prev, sub(p, prev), last / (last - d)));
    if (d <= 0) result.push(p);
    prev = p;
  }
  return result;
}
// Clip the most opposed incident face against four reference side planes.
function faceContacts(ref, inc, i, out, n) {
  const weights = inc.frame.map((v) => Math.abs(dot(v, out))),
    j = weights.indexOf(Math.max(...weights));
  const center = add(ref.position, out, ref.halfExtents[i]);
  const face = add(
    inc.position,
    inc.frame[j],
    -sign(dot(inc.frame[j], out)) * inc.halfExtents[j],
  );
  const u = (j + 1) % 3,
    v = (j + 2) % 3;
  let poly = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([x, y]) =>
    add(
      add(face, inc.frame[u], x * inc.halfExtents[u]),
      inc.frame[v],
      y * inc.halfExtents[v],
    ),
  );
  for (const k of indices)
    if (k !== i) {
      poly = clip(poly, center, ref.frame[k], ref.halfExtents[k]);
      poly = clip(poly, center, scale(ref.frame[k], -1), ref.halfExtents[k]);
    }
  const hits = [];
  for (const point of poly) {
    const depth = dot(sub(center, point), out);
    if (depth >= -1e-10)
      hits.push({
        p: add(point, out, depth / 2),
        depth: Math.max(0, depth),
        n,
      });
  }
  return hits;
}
function boxes(a, b) {
  const d = sub(b.position, a.position);
  let depth = Infinity,
    n,
    face,
    index,
    edge;
  function test(axis, owner, i, j) {
    const separation = dot(d, axis),
      overlap =
        supportRadius(a, axis) + supportRadius(b, axis) - Math.abs(separation);
    if (overlap < 0) return false;
    // Prefer a face in near ties so a broad support patch doesn't collapse
    // into a single unstable edge point.
    if (overlap + (owner ? 0 : 1e-6) < depth) {
      n = scale(axis, sign(separation));
      depth = overlap;
      face = owner;
      index = i;
      edge = j;
    }
    return true;
  }
  for (const ref of [a, b])
    for (const i of indices) if (!test(ref.frame[i], ref, i)) return [];
  for (const i of indices)
    for (const j of indices) {
      const axis = cross(a.frame[i], b.frame[j]),
        l = length(axis);
      if (l > 1e-7 && !test(scale(axis, 1 / l), null, i, j)) return [];
    }
  if (!face) return [{ n, depth, p: edgePoint(a, b, index, edge, n) }];
  return face === a
    ? faceContacts(a, b, index, n, n)
    : faceContacts(b, a, index, scale(n, -1), n);
}
function collide(a, b) {
  if (a.radius && b.radius) return spherePair(a, b);
  if (b.radius) return boxSphere(a, b);
  if (a.radius)
    return boxSphere(b, a).map((hit) => ({ ...hit, n: scale(hit.n, -1) }));
  return boxes(a, b);
}

// Store Jacobian and inverse-inertia products contiguously on each row.
// Offsets U,V are the angular axes and X,Y their unit impulse responses.
const U = 0,
  V = 3,
  X = 6,
  Y = 9;
function project(data, i, v) {
  return data[i] * v[0] + data[i + 1] * v[1] + data[i + 2] * v[2];
}
function row(a, b, r, s, n) {
  const u = cross(r, n),
    v = cross(s, n),
    x = inverse(a, u),
    y = inverse(b, v);
  return {
    a,
    b,
    n,
    data: [
      u[0],
      u[1],
      u[2],
      v[0],
      v[1],
      v[2],
      x[0],
      x[1],
      x[2],
      y[0],
      y[1],
      y[2],
    ],
    k: a.im + b.im + dot(u, x) + dot(v, y),
    lambda: 0,
    split: 0,
  };
}
function relative({ a, b, n, data }, split = false) {
  const A = split ? a.correction : a,
    B = split ? b.correction : b;
  return (
    dot(n, B.velocity) -
    dot(n, A.velocity) +
    project(data, V, B.angularVelocity) -
    project(data, U, A.angularVelocity)
  );
}
function accumulate(dst, v, s, i = 0) {
  dst[0] += v[i] * s;
  dst[1] += v[i + 1] * s;
  dst[2] += v[i + 2] * s;
}
function apply({ a, b, n, data }, amount, split = false) {
  if (!amount) return;
  const A = split ? a.correction : a,
    B = split ? b.correction : b;
  accumulate(A.velocity, n, -amount * a.im);
  accumulate(B.velocity, n, amount * b.im);
  accumulate(A.angularVelocity, data, -amount, X);
  accumulate(B.angularVelocity, data, amount, Y);
}
function coupled(t, v, i, j) {
  return (
    t.data[i] * v.data[j] +
    t.data[i + 1] * v.data[j + 1] +
    t.data[i + 2] * v.data[j + 2]
  );
}
function contact(a, b, { n, p, depth }) {
  const r = sub(p, a.position),
    s = sub(p, b.position),
    normal = row(a, b, r, s, n);
  const tangent = cross(n, Math.abs(n[0]) < 0.8 ? basis[0] : basis[1]),
    u = scale(tangent, 1 / length(tangent));
  const t = row(a, b, r, s, u),
    v = row(a, b, r, s, cross(n, u));
  const coupling = coupled(t, v, U, X) + coupled(t, v, V, Y);
  const speed = relative(normal);
  return {
    normal,
    t,
    v,
    coupling,
    det: t.k * v.k - coupling * coupling,
    mu: Math.sqrt(a.friction * b.friction),
    target: speed < -0.5 ? -speed * Math.max(a.restitution, b.restitution) : 0,
    bias: 0.65 * Math.max(0, depth - 0.0001),
    p,
    depth,
  };
}
function joint(a, b, j) {
  const r = world(a.frame, j.anchorA),
    s = world(b.frame, j.anchorB);
  const delta = sub(add(b.position, s), add(a.position, r)),
    l = length(delta);
  const n = l ? scale(delta, 1 / l) : basis[0];
  return { normal: row(a, b, r, s, n), bias: 0.65 * (j.length - l), target: 0 };
}
function solve({ normal, t, v, coupling, det, mu, target, bias }) {
  const old = normal.lambda,
    split = normal.split;
  normal.lambda += (target - relative(normal)) / normal.k;
  normal.split += (bias - relative(normal, true)) / normal.k;
  if (t) {
    normal.lambda = Math.max(0, normal.lambda);
    normal.split = Math.max(0, normal.split);
  }
  apply(normal, normal.lambda - old);
  apply(normal, normal.split - split, true);
  // Project the accumulated two-axis impulse onto a Coulomb disk.
  if (!t || !mu || det <= 0) return;
  const a = relative(t),
    b = relative(v),
    limit = mu * normal.lambda;
  let x = t.lambda + (coupling * b - v.k * a) / det,
    y = v.lambda + (coupling * a - t.k * b) / det;
  const square = x * x + y * y;
  if (square > limit * limit) {
    const magnitude = Math.sqrt(square);
    x *= limit / magnitude;
    y *= limit / magnitude;
  }
  apply(t, x - t.lambda);
  apply(v, y - v.lambda);
  t.lambda = x;
  v.lambda = y;
}
function bounds(b) {
  const p = b.position,
    f = b.frame,
    h = b.halfExtents;
  const x =
    b.radius ??
    Math.abs(f[0][0]) * h[0] +
      Math.abs(f[1][0]) * h[1] +
      Math.abs(f[2][0]) * h[2];
  const y =
    b.radius ??
    Math.abs(f[0][1]) * h[0] +
      Math.abs(f[1][1]) * h[1] +
      Math.abs(f[2][1]) * h[2];
  const z =
    b.radius ??
    Math.abs(f[0][2]) * h[0] +
      Math.abs(f[1][2]) * h[1] +
      Math.abs(f[2][2]) * h[2];
  return {
    b,
    x0: p[0] - x,
    x1: p[0] + x,
    y0: p[1] - y,
    y1: p[1] + y,
    z0: p[2] - z,
    z1: p[2] + z,
  };
}

// Match each persistent point at most once. Retain impulses in world
// coordinates so changing the tangent basis doesn't swap friction axes.
function warmStart(constraints, previous) {
  const cache = new Map();
  for (const c of previous) {
    if (!cache.has(c.a)) cache.set(c.a, new Map());
    const pairs = cache.get(c.a);
    if (!pairs.has(c.b)) pairs.set(c.b, []);
    pairs.get(c.b).push(c);
  }
  for (const { normal, t, v, p, target } of constraints) {
    if (!t || target) continue;
    const { a, b, n } = normal;
    const points = cache.get(a.id)?.get(b.id);
    if (!points?.length) continue;
    let nearest = -1,
      distance = 0.2 * Math.min(a.extent, b.extent);
    for (let k = 0; k < points.length; k++) {
      const d = length(sub(points[k].point, p));
      if (d < distance && dot(n, points[k].normal) > 0.98) {
        nearest = k;
        distance = d;
      }
    }
    if (nearest < 0) continue;
    const c = points[nearest];
    for (let k = nearest + 1; k < points.length; k++) points[k - 1] = points[k];
    points.pop();
    normal.lambda = c.impulse;
    t.lambda = dot(c.tangent, t.n);
    v.lambda = dot(c.tangent, v.n);
    apply(normal, normal.lambda);
    apply(t, t.lambda);
    apply(v, v.lambda);
  }
}
function sleepSettings(value, gravity) {
  if (value === false) return;
  if (
    value !== true &&
    (!value ||
      typeof value !== "object" ||
      Object.getPrototypeOf(value) !== Object.prototype)
  )
    throw TypeError("sleep must be a boolean or an options object");
  const { linearThreshold = 0.05, angularThreshold = 0.05, time = 0.5 } = value;
  return {
    linear: number(linearThreshold, "linearThreshold", 0),
    angular: number(angularThreshold, "angularThreshold", 0),
    time: number(time, "sleep.time", 0),
    needsSupport: length(gravity) > 0,
  };
}

// A sleeping component shares immutable IDs, never mutable body references.
// This lets a tentative step wake bodies without modifying the prior frame.
function wakeIsland(map, body, impact = false) {
  if (!body?.im) return 0;
  body.quiet = 0;
  const ids = body.asleep;
  if (!ids) return 0;
  for (const id of ids) {
    const b = map.get(id);
    b.asleep = null;
    b.quiet = 0;
    // Impact wakes happen after advance. Detach the pose before the
    // position solver can write through to the last committed frame.
    if (impact) {
      b.start = b.position;
      b.position = b.position.slice();
    }
  }
  return ids.length;
}

// Rebuild components after every solve so separated bodies stop sharing a
// timer. Static endpoints provide support but never bridge two components.
function settle(map, constraints, sleep, h) {
  const neighbors = new Map();
  let count = 0;
  for (const b of map.values()) {
    if (b.asleep) count++;
    else if (b.im) neighbors.set(b, []);
  }
  for (const {
    normal: { a, b, lambda },
  } of constraints) {
    // An unloaded static contact (e.g. a wall alongside a falling
    // sphere) does not provide support against gravity.
    if ((!a.im || !b.im) && !lambda) continue;
    if (a.im) neighbors.get(a).push(b);
    if (b.im) neighbors.get(b).push(a);
  }
  for (const first of neighbors.keys()) {
    const group = [first];
    first.visited = true;
    let quiet = Infinity,
      supported = !sleep.needsSupport;
    for (let i = 0; i < group.length; i++) {
      const b = group[i];
      quiet = Math.min(quiet, b.quiet);
      if (
        length(b.velocity) > sleep.linear ||
        length(b.angularVelocity) > sleep.angular ||
        length(sub(b.position, b.start)) > sleep.linear * h ||
        (b.correction &&
          length(b.correction.angularVelocity) > sleep.angular * h)
      )
        quiet = -Infinity;
      for (const other of neighbors.get(b)) {
        if (!other.im) supported = true;
        else if (!other.visited) {
          other.visited = true;
          group.push(other);
        }
      }
      neighbors.delete(b);
    }
    quiet = supported && quiet >= 0 ? quiet + h : 0;
    const ids =
      quiet > 0 && quiet + 1e-12 >= sleep.time ? group.map((b) => b.id) : null;
    for (const b of group) {
      b.visited = false;
      b.start = null;
      b.quiet = quiet;
      if (ids) {
        count++;
        b.asleep = ids;
        b.velocity.fill(0);
        b.angularVelocity.fill(0);
        b.correction = null;
      }
    }
  }
  return count;
}

function tick(map, joints, g, h, iterations, result, previous, sleep) {
  let constraints = [];
  for (const b of map.values()) {
    if (b.asleep) continue;
    if (sleep && b.im) b.start = b.position;
    if (b.im) advance(b, g, h);
    if (b.correction) {
      b.correction.velocity.fill(0);
      b.correction.angularVelocity.fill(0);
    }
  }
  // Defer sleeping pairs until an impact. This also covers supports
  // encountered before the impact in sweep order.
  const deferred = [];
  let woke = false;
  function testPair(a, b) {
    result.broadPairs++;
    const hits = collide(a, b);
    if (hits.length && (a.asleep || b.asleep)) {
      wakeIsland(map, a, true);
      wakeIsland(map, b, true);
      woke = true;
    }
    for (const hit of hits) constraints.push(contact(a, b, hit));
  }
  const spans = Array.from(map.values(), bounds).sort(
    (a, b) => a.x0 - b.x0 || compare(a.b, b.b),
  );
  for (let i = 0; i < spans.length; i++) {
    const u = spans[i];
    for (let k = i + 1; k < spans.length; k++) {
      const v = spans[k];
      if (v.x0 > u.x1) break;
      if (
        !(u.b.im || v.b.im) ||
        u.y1 < v.y0 ||
        v.y1 < u.y0 ||
        u.z1 < v.z0 ||
        v.z1 < u.z0
      )
        continue;
      const [a, b] = compare(u.b, v.b) < 0 ? [u.b, v.b] : [v.b, u.b];
      if ((!a.im || a.asleep) && (!b.im || b.asleep)) deferred.push(a, b);
      else testPair(a, b);
    }
  }
  while (woke && deferred.length) {
    woke = false;
    let remaining = 0;
    for (let i = 0; i < deferred.length; i += 2) {
      const a = deferred[i],
        b = deferred[i + 1];
      if ((!a.im || a.asleep) && (!b.im || b.asleep)) {
        deferred[remaining++] = a;
        deferred[remaining++] = b;
      } else testPair(a, b);
    }
    deferred.length = remaining;
  }
  result.contacts += constraints.length;
  let jointCount = 0;
  if (joints.length) {
    const active = [];
    for (const j of joints) {
      const a = map.get(j.a),
        b = map.get(j.b);
      if (!a.asleep && !b.asleep) active.push(joint(a, b, j));
    }
    jointCount = active.length;
    constraints = active.concat(constraints);
  }
  // Lazy scratch storage keeps unconstrained bodies on the free path.
  for (const {
    normal: { a, b },
  } of constraints) {
    a.correction ??= { velocity: [0, 0, 0], angularVelocity: [0, 0, 0] };
    b.correction ??= { velocity: [0, 0, 0], angularVelocity: [0, 0, 0] };
  }
  const retained = [];
  if (sleep?.count) {
    const active = [];
    for (const c of previous) {
      if (map.get(c.a).asleep || map.get(c.b).asleep) retained.push(c);
      else active.push(c);
    }
    previous = active;
  }
  if (constraints.length) warmStart(constraints, previous);
  for (let i = 0; i < iterations; i++) for (const c of constraints) solve(c);
  // Position correction is solved independently to avoid adding bounce
  // energy to separating or resting contacts.
  for (const b of map.values()) {
    if (b.im && !b.asleep) {
      if (b.correction) {
        accumulate(b.position, b.correction.velocity, 1);
        if (length(b.correction.angularVelocity)) {
          b.rotation = rotate(b.rotation, b.correction.angularVelocity, 1);
          b.frame = axes(b.rotation);
        }
      }
      check(b.position, "position");
      check(b.velocity, "velocity");
      check(b.angularVelocity, "angularVelocity");
    }
  }
  if (sleep) sleep.count = settle(map, constraints, sleep, h);
  const contacts = constraints
    .slice(jointCount)
    .map(({ normal, p, depth, t, v }) => ({
      tangent: add(scale(t.n, t.lambda), v.n, v.lambda),
      a: normal.a.id,
      b: normal.b.id,
      point: p,
      normal: normal.n,
      depth,
      impulse: normal.lambda,
    }));
  return retained.length ? contacts.concat(retained) : contacts;
}

// Estimate point travel from linear speed, gravity and box corner speed.
// One subdivision count per fixed tick keeps all interacting bodies on
// the same clock. New impulses may invalidate this estimate mid-tick.
function divisions(bodies, gravity, dt, minimum, limit, result) {
  if (limit === undefined) return minimum;
  const fall = length(gravity) * dt;
  let needed = minimum;
  for (const b of bodies.values()) {
    if (!b.im || b.asleep) continue;
    const extent = b.radius ?? Math.min(...b.halfExtents);
    const spin = b.radius
      ? 0
      : length(b.angularVelocity) * length(b.halfExtents);
    needed = Math.max(
      needed,
      Math.ceil((2 * dt * (length(b.velocity) + fall + spin)) / extent),
    );
    if (needed > limit) {
      result.substepLimited = true;
      result.limited = true;
      return limit;
    }
  }
  return needed;
}

export class RigidWorld {
  #bodies = new Map();
  #joints = new Map();
  #contacts = [];
  #gravity;
  #dt;
  #max;
  #iterations;
  #substeps;
  #adaptive;
  #carry = 0;
  #sleep;
  #sleeping = 0;
  #dynamic = 0;
  constructor({
    gravity = [0, -9.81, 0],
    fixedStep = 1 / 120,
    maxSteps = 8,
    iterations = 12,
    substeps = 1,
    adaptiveSubsteps,
    sleep = false,
  } = {}) {
    this.#gravity = vector(gravity, "gravity");
    this.#sleep = sleepSettings(sleep, this.#gravity);
    this.#dt = number(fixedStep, "fixedStep", 1 / 10000, 1);
    this.#max = count(maxSteps, "maxSteps", 64);
    this.#iterations = count(iterations, "iterations", 64);
    this.#substeps = count(substeps, "substeps", 64);
    if (adaptiveSubsteps !== undefined) {
      this.#adaptive = count(adaptiveSubsteps, "adaptiveSubsteps", 256);
      if (this.#adaptive < this.#substeps)
        throw RangeError("adaptiveSubsteps must be at least substeps");
    }
  }
  get size() {
    return this.#bodies.size;
  }
  get sleepingCount() {
    return this.#sleeping;
  }
  isSleeping(id) {
    return !!this.#lookup(id).asleep;
  }
  wake(id) {
    const b = this.#lookup(id);
    if (this.#sleep) this.#sleeping -= wakeIsland(this.#bodies, b);
    return this;
  }
  get contacts() {
    return this.#contacts.map((c) => ({
      a: c.a,
      b: c.b,
      depth: c.depth,
      impulse: c.impulse,
      normal: c.normal.slice(),
      point: c.point.slice(),
    }));
  }
  #lookup(id) {
    const b = this.#bodies.get(id);
    if (!b) throw RangeError("Unknown rigid body id");
    return b;
  }
  add(body) {
    unique(body.id, this.#bodies);
    const b = create(body);
    if (this.#sleep) {
      b.quiet = 0;
      b.asleep = null;
      if (b.im) this.#dynamic++;
      else if (this.#sleeping) {
        for (const other of this.#bodies.values())
          if (other.asleep && collide(b, other).length) this.wake(other.id);
      }
    }
    this.#bodies.set(body.id, b);
    return this;
  }
  get(id) {
    const b = this.#lookup(id);
    return {
      id,
      shape: b.shape,
      mass: b.mass,
      friction: b.friction,
      restitution: b.restitution,
      position: b.position.slice(),
      rotation: b.rotation.slice(),
      velocity: b.velocity.slice(),
      angularVelocity: b.angularVelocity.slice(),
      ...(b.radius
        ? { radius: b.radius }
        : { halfExtents: b.halfExtents.slice() }),
    };
  }
  setVelocity(id, v, w) {
    const b = this.#lookup(id);
    velocity(b, v, w === undefined ? b.angularVelocity : w);
    return this.wake(id);
  }
  applyImpulse(id, impulse, worldPoint) {
    const b = this.#lookup(id),
      j = vector(impulse, "impulse"),
      r =
        worldPoint === undefined
          ? zero
          : sub(vector(worldPoint, "worldPoint"), b.position);
    velocity(
      b,
      add(b.velocity, j, b.im),
      add(b.angularVelocity, inverse(b, cross(r, j))),
    );
    return this.wake(id);
  }
  addJoint({ id, a, b, anchorA = zero, anchorB = zero, length: rest }) {
    unique(id, this.#joints);
    const A = this.#lookup(a),
      B = this.#lookup(b);
    if (a === b || !(A.im || B.im))
      throw RangeError(
        "Joint needs distinct bodies and at least one dynamic body",
      );
    const r = vector(anchorA, "anchorA"),
      s = vector(anchorB, "anchorB");
    if (rest === undefined)
      rest = length(
        sub(
          add(A.position, world(A.frame, r)),
          add(B.position, world(B.frame, s)),
        ),
      );
    this.#joints.set(id, {
      id,
      a,
      b,
      anchorA: r,
      anchorB: s,
      length: number(rest, "length", 1e-6),
    });
    return this.wake(a).wake(b);
  }
  removeJoint(id) {
    const j = this.#joints.get(id);
    if (!j) return false;
    this.wake(j.a).wake(j.b);
    return this.#joints.delete(id);
  }
  remove(id) {
    const b = this.#bodies.get(id);
    if (!b) return false;
    if (this.#sleep) {
      this.wake(id);
      if (b.im) this.#dynamic--;
      for (const c of this.#contacts) {
        if (c.a === id) this.wake(c.b);
        if (c.b === id) this.wake(c.a);
      }
    }
    for (const j of this.#joints.values())
      if (j.a === id || j.b === id) this.removeJoint(j.id);
    this.#bodies.delete(id);
    this.#contacts = this.#contacts.filter((c) => c.a !== id && c.b !== id);
    return true;
  }
  clear() {
    this.#sleeping = this.#dynamic = 0;
    this.#bodies.clear();
    this.#joints.clear();
    this.#contacts = [];
    this.#carry = 0;
  }
  step(elapsedSeconds) {
    const time = this.#carry + number(elapsedSeconds, "elapsedSeconds", 0);
    const pending = Math.floor(time / this.#dt + 1e-10),
      steps = Math.min(pending, this.#max);
    const result = {
      steps,
      contacts: 0,
      broadPairs: 0,
      substeps: 0,
      substepLimited: false,
      droppedTime: (pending - steps) * this.#dt,
      limited: pending > steps,
    };
    if (this.#sleep && this.#sleeping === this.#dynamic) {
      result.substeps = steps * this.#substeps;
    } else if (steps) {
      const sleep = this.#sleep && { ...this.#sleep, count: this.#sleeping };
      // Preserve the previous frame on failure. Pose arrays are replaced, but
      // the constraint solver updates velocities in place.
      const bodies = new Map();
      for (const [id, b] of this.#bodies)
        bodies.set(id, {
          ...b,
          correction: null,
          velocity: b.velocity.slice(),
          angularVelocity: b.angularVelocity.slice(),
        });
      const joints = Array.from(this.#joints.values()).sort(compare);
      let contacts = this.#contacts;
      for (let i = 0; i < steps; i++) {
        const n = divisions(
          bodies,
          this.#gravity,
          this.#dt,
          this.#substeps,
          this.#adaptive,
          result,
        );
        result.substeps += n;
        for (let j = 0; j < n; j++) {
          if (sleep?.count === this.#dynamic) break;
          contacts = tick(
            bodies,
            joints,
            this.#gravity,
            this.#dt / n,
            this.#iterations,
            result,
            contacts,
            sleep,
          );
        }
      }
      if (sleep) this.#sleeping = sleep.count;
      this.#contacts = contacts;
      this.#bodies = bodies;
    }
    this.#carry = Math.max(0, time - pending * this.#dt);
    return result;
  }
}
