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
  const norm = Math.hypot(q[0], q[1], q[2], q[3]);
  if (!(norm > 1e-12)) throw RangeError("Degenerate rotation");
  return [q[0] / norm, q[1] / norm, q[2] / norm, q[3] / norm];
}
function rotate(q, w, h) {
  const speed = length(w);
  if (!speed) return q;
  const angle = (speed * h) / 2,
    c = Math.cos(angle),
    s = Math.sin(angle) / speed,
    x = s * w[0],
    y = s * w[1],
    z = s * w[2];
  return normalize([
    c * q[0] + q[3] * x + (y * q[2] - z * q[1]),
    c * q[1] + q[3] * y + (z * q[0] - x * q[2]),
    c * q[2] + q[3] * z + (x * q[1] - y * q[0]),
    q[3] * c - (x * q[0] + y * q[1] + z * q[2]),
  ]);
}
function axes(q) {
  const x = q[0],
    y = q[1],
    z = q[2],
    w = q[3];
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
  b.offset = 0;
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

// Keep trial axes scalar. Only materialize the winning contact normal.
function supportRadius(b, x, y, z) {
  const u = b.frame[0],
    v = b.frame[1],
    w = b.frame[2],
    h = b.halfExtents;
  return (
    Math.abs(u[0] * x + u[1] * y + u[2] * z) * h[0] +
    Math.abs(v[0] * x + v[1] * y + v[2] * z) * h[1] +
    Math.abs(w[0] * x + w[1] * y + w[2] * z) * h[2]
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
function separation(point, center, axis) {
  return (
    (point[0] - center[0]) * axis[0] +
    (point[1] - center[1]) * axis[1] +
    (point[2] - center[2]) * axis[2]
  );
}
function clip(poly, center, axis, r) {
  if (!poly.length) return poly;
  let result,
    prev = poly[poly.length - 1],
    last = separation(prev, center, axis) - r;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      d = separation(p, center, axis) - r;
    if (d > 0 || d * last < 0) result ??= poly.slice(0, i);
    if (d * last < 0) result.push(add(prev, sub(p, prev), last / (last - d)));
    if (result && d <= 0) result.push(p);
    prev = p;
    last = d;
  }
  return result ?? poly;
}
// Clip the most opposed incident face against four reference side planes.
function faceContacts(ref, inc, i, out, n) {
  const x0 = Math.abs(dot(inc.frame[0], out)),
    x1 = Math.abs(dot(inc.frame[1], out)),
    x2 = Math.abs(dot(inc.frame[2], out));
  const j = x0 >= x1 && x0 >= x2 ? 0 : x1 >= x2 ? 1 : 2;
  const center = add(ref.position, out, ref.halfExtents[i]);
  const face = add(
    inc.position,
    inc.frame[j],
    -sign(dot(inc.frame[j], out)) * inc.halfExtents[j],
  );
  const u = (j + 1) % 3,
    v = (j + 2) % 3;
  const du = inc.halfExtents[u],
    dv = inc.halfExtents[v],
    right = add(face, inc.frame[u], du),
    left = add(face, inc.frame[u], -du),
    up = inc.frame[v];
  let poly = [
    add(right, up, dv),
    add(left, up, dv),
    add(left, up, -dv),
    add(right, up, -dv),
  ];
  for (const k of indices)
    if (k !== i) {
      poly = clip(poly, center, ref.frame[k], ref.halfExtents[k]);
      poly = clip(poly, center, scale(ref.frame[k], -1), ref.halfExtents[k]);
    }
  const hits = [];
  for (const point of poly) {
    const depth = separation(center, point, out);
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
    nx,
    ny,
    nz,
    face,
    index,
    edge;
  function test(x, y, z, owner, i, j) {
    const separation = d[0] * x + d[1] * y + d[2] * z,
      overlap =
        supportRadius(a, x, y, z) +
        supportRadius(b, x, y, z) -
        Math.abs(separation);
    if (overlap < 0) return false;
    // Prefer a face in near ties so a broad support patch doesn't collapse
    // into a single unstable edge point.
    if (overlap + (owner ? 0 : 1e-6) < depth) {
      const direction = sign(separation);
      nx = direction * x;
      ny = direction * y;
      nz = direction * z;
      depth = overlap;
      face = owner;
      index = i;
      edge = j;
    }
    return true;
  }
  for (const ref of [a, b])
    for (let i = 0; i < 3; i++) {
      const axis = ref.frame[i];
      if (!test(axis[0], axis[1], axis[2], ref, i)) return [];
    }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const u = a.frame[i],
        v = b.frame[j],
        x = u[1] * v[2] - u[2] * v[1],
        y = u[2] * v[0] - u[0] * v[2],
        z = u[0] * v[1] - u[1] * v[0],
        l = Math.sqrt(x * x + y * y + z * z);
      if (l > 1e-7) {
        const invLength = 1 / l;
        if (!test(invLength * x, invLength * y, invLength * z, null, i, j))
          return [];
      }
    }
  const n = [nx, ny, nz];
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

// Reuse one contiguous Float64 workspace per world. A row stores a linear
// axis, angular axes for both bodies, both inverse-inertia responses, the
// effective inverse mass and accumulated impulse. Three rows follow a header.
// Keep arithmetic order identical to the scalar implementation for replays.
const U = 3,
  V = 6,
  X = 9,
  Y = 12,
  K = 15,
  L = 16;
const N = 10,
  T = N + 17,
  F = T + 17,
  STRIDE = F + 17;
const A = 0,
  B = 1,
  IM_A = 2,
  IM_B = 3,
  TARGET = 4,
  BIAS = 5,
  MU = 6,
  COUPLE = 7,
  DET = 8,
  SPLIT = 9;
function project(data, i, v) {
  return data[i] * v[0] + data[i + 1] * v[1] + data[i + 2] * v[2];
}
function axisResponse(d, i, j, b, r, n) {
  const a = b.frame[0],
    e = b.frame[1],
    c = b.frame[2],
    inertia = b.inverseInertia;
  d[i] = r[1] * n[2] - r[2] * n[1];
  d[i + 1] = r[2] * n[0] - r[0] * n[2];
  d[i + 2] = r[0] * n[1] - r[1] * n[0];
  const x = project(d, i, a) * inertia[0],
    y = project(d, i, e) * inertia[1],
    z = project(d, i, c) * inertia[2];
  d[j] = a[0] * x + e[0] * y + c[0] * z;
  d[j + 1] = a[1] * x + e[1] * y + c[1] * z;
  d[j + 2] = a[2] * x + e[2] * y + c[2] * z;
}
function row(d, i, a, b, r, s, n) {
  d[i] = n[0];
  d[i + 1] = n[1];
  d[i + 2] = n[2];
  axisResponse(d, i + U, i + X, a, r, n);
  axisResponse(d, i + V, i + Y, b, s, n);
  d[i + K] =
    a.im + b.im + readAxis(d, i + U, d, i + X) + readAxis(d, i + V, d, i + Y);
  d[i + L] = 0;
}
function readAxis(d, i, v, j) {
  return d[i] * v[j] + d[i + 1] * v[j + 1] + d[i + 2] * v[j + 2];
}
function relative(d, i, v, a, b) {
  return (
    readAxis(d, i, v, b) -
    readAxis(d, i, v, a) +
    readAxis(d, i + V, v, b + 3) -
    readAxis(d, i + U, v, a + 3)
  );
}
function accumulate(dst, v, s) {
  dst[0] += v[0] * s;
  dst[1] += v[1] * s;
  dst[2] += v[2] * s;
}
function pushAxis(v, j, d, i, s) {
  v[j] += d[i] * s;
  v[j + 1] += d[i + 1] * s;
  v[j + 2] += d[i + 2] * s;
}
function apply(d, i, v, a, b, amount, imA, imB) {
  if (!amount) return;
  pushAxis(v, a, d, i, -amount * imA);
  pushAxis(v, b, d, i, amount * imB);
  pushAxis(v, a + 3, d, i + X, -amount);
  pushAxis(v, b + 3, d, i + Y, amount);
}
function joint(a, b, j) {
  const r = world(a.frame, j.anchorA),
    s = world(b.frame, j.anchorB);
  const delta = sub(add(b.position, s), add(a.position, r)),
    l = length(delta);
  const n = l ? scale(delta, 1 / l) : basis[0];
  return { a, b, r, s, n, bias: 0.65 * (j.length - l) };
}
function loadConstraint(d, i, v, c) {
  const { a, b, n, p } = c;
  d[i + A] = a.offset;
  d[i + B] = b.offset;
  d[i + IM_A] = a.im;
  d[i + IM_B] = b.im;
  d[i + SPLIT] = 0;
  if (!p) {
    row(d, i + N, a, b, c.r, c.s, n);
    d[i + TARGET] = 0;
    d[i + BIAS] = c.bias;
    return;
  }
  const r = sub(p, a.position),
    s = sub(p, b.position);
  row(d, i + N, a, b, r, s, n);
  const tangent = cross(n, Math.abs(n[0]) < 0.8 ? basis[0] : basis[1]),
    u = scale(tangent, 1 / length(tangent));
  row(d, i + T, a, b, r, s, u);
  row(d, i + F, a, b, r, s, cross(n, u));
  const coupling =
    readAxis(d, i + T + U, d, i + F + X) + readAxis(d, i + T + V, d, i + F + Y);
  const speed = relative(d, i + N, v, a.offset, b.offset);
  d[i + COUPLE] = coupling;
  d[i + DET] = d[i + T + K] * d[i + F + K] - coupling * coupling;
  d[i + MU] = Math.sqrt(a.friction * b.friction);
  d[i + TARGET] =
    speed < -0.5 ? -speed * Math.max(a.restitution, b.restitution) : 0;
  d[i + BIAS] = 0.65 * Math.max(0, c.depth - 0.0001);
}
function projectVelocity(d, i, x, y, z) {
  return d[i] * x + d[i + 1] * y + d[i + 2] * z;
}
// Linear (v) and angular (w) speeds stay local from the normal through
// both tangent updates. The endpoints are always distinct. Write once
// before the next constraint, preserving sequential impulse order.
// The split impulse uses its own six slots per body throughout.
function solve(d, i, v, contact) {
  const a = d[i + A] | 0,
    b = d[i + B] | 0,
    imA = d[i + IM_A],
    imB = d[i + IM_B];
  const normal = i + N,
    old = d[normal + L],
    split = d[i + SPLIT];
  let va0 = v[a];
  let va1 = v[a + 1];
  let va2 = v[a + 2];
  let vb0 = v[b];
  let vb1 = v[b + 1];
  let vb2 = v[b + 2];
  let wa0 = v[a + 3];
  let wa1 = v[a + 4];
  let wa2 = v[a + 5];
  let wb0 = v[b + 3];
  let wb1 = v[b + 4];
  let wb2 = v[b + 5];
  let impulse =
    old +
    (d[i + TARGET] -
      (projectVelocity(d, normal, vb0, vb1, vb2) -
        projectVelocity(d, normal, va0, va1, va2) +
        projectVelocity(d, normal + 6, wb0, wb1, wb2) -
        projectVelocity(d, normal + 3, wa0, wa1, wa2))) /
      d[normal + K];
  let correction =
    split +
    (d[i + BIAS] - relative(d, normal, v, a + 6, b + 6)) / d[normal + K];
  if (contact) {
    impulse = Math.max(0, impulse);
    correction = Math.max(0, correction);
  }
  d[normal + L] = impulse;
  d[i + SPLIT] = correction;
  {
    const delta = impulse - old;
    if (delta) {
      const da = -delta * imA,
        db = delta * imB;
      va0 += d[normal] * da;
      va1 += d[normal + 1] * da;
      va2 += d[normal + 2] * da;
      vb0 += d[normal] * db;
      vb1 += d[normal + 1] * db;
      vb2 += d[normal + 2] * db;
      wa0 += d[normal + 9] * -delta;
      wa1 += d[normal + 10] * -delta;
      wa2 += d[normal + 11] * -delta;
      wb0 += d[normal + 12] * delta;
      wb1 += d[normal + 13] * delta;
      wb2 += d[normal + 14] * delta;
    }
  }
  const adjust = correction - split;
  if (adjust) {
    const da = -adjust * imA,
      db = adjust * imB;
    v[a + 6] += d[normal] * da;
    v[a + 7] += d[normal + 1] * da;
    v[a + 8] += d[normal + 2] * da;
    v[b + 6] += d[normal] * db;
    v[b + 7] += d[normal + 1] * db;
    v[b + 8] += d[normal + 2] * db;
    v[a + 9] += d[normal + 9] * -adjust;
    v[a + 10] += d[normal + 10] * -adjust;
    v[a + 11] += d[normal + 11] * -adjust;
    v[b + 9] += d[normal + 12] * adjust;
    v[b + 10] += d[normal + 13] * adjust;
    v[b + 11] += d[normal + 14] * adjust;
  }
  if (contact && d[i + MU] && !(d[i + DET] <= 0)) {
    // Project the accumulated two-axis impulse onto a Coulomb disk.
    const t = i + T,
      f = i + F,
      coupling = d[i + COUPLE],
      det = d[i + DET];
    const u =
        projectVelocity(d, t, vb0, vb1, vb2) -
        projectVelocity(d, t, va0, va1, va2) +
        projectVelocity(d, t + 6, wb0, wb1, wb2) -
        projectVelocity(d, t + 3, wa0, wa1, wa2),
      w =
        projectVelocity(d, f, vb0, vb1, vb2) -
        projectVelocity(d, f, va0, va1, va2) +
        projectVelocity(d, f + 6, wb0, wb1, wb2) -
        projectVelocity(d, f + 3, wa0, wa1, wa2),
      limit = d[i + MU] * impulse;
    let x = d[t + L] + (coupling * w - d[f + K] * u) / det,
      y = d[f + L] + (coupling * u - d[t + K] * w) / det;
    const square = x * x + y * y;
    if (square > limit * limit) {
      const magnitude = Math.sqrt(square);
      x *= limit / magnitude;
      y *= limit / magnitude;
    }
    {
      const delta = x - d[t + L];
      if (delta) {
        const da = -delta * imA,
          db = delta * imB;
        va0 += d[t] * da;
        va1 += d[t + 1] * da;
        va2 += d[t + 2] * da;
        vb0 += d[t] * db;
        vb1 += d[t + 1] * db;
        vb2 += d[t + 2] * db;
        wa0 += d[t + 9] * -delta;
        wa1 += d[t + 10] * -delta;
        wa2 += d[t + 11] * -delta;
        wb0 += d[t + 12] * delta;
        wb1 += d[t + 13] * delta;
        wb2 += d[t + 14] * delta;
      }
    }
    {
      const delta = y - d[f + L];
      if (delta) {
        const da = -delta * imA,
          db = delta * imB;
        va0 += d[f] * da;
        va1 += d[f + 1] * da;
        va2 += d[f + 2] * da;
        vb0 += d[f] * db;
        vb1 += d[f + 1] * db;
        vb2 += d[f + 2] * db;
        wa0 += d[f + 9] * -delta;
        wa1 += d[f + 10] * -delta;
        wa2 += d[f + 11] * -delta;
        wb0 += d[f + 12] * delta;
        wb1 += d[f + 13] * delta;
        wb2 += d[f + 14] * delta;
      }
    }
    d[t + L] = x;
    d[f + L] = y;
  }
  v[a] = va0;
  v[a + 1] = va1;
  v[a + 2] = va2;
  v[b] = vb0;
  v[b + 1] = vb1;
  v[b + 2] = vb2;
  v[a + 3] = wa0;
  v[a + 4] = wa1;
  v[a + 5] = wa2;
  v[b + 3] = wb0;
  v[b + 4] = wb1;
  v[b + 5] = wb2;
}
function reserve(previous, size) {
  return previous?.length >= size
    ? previous
    : new Float64Array(Math.max(size, 2 * (previous?.length ?? 0)));
}
function unpack(v, i, x) {
  x[0] = v[i];
  x[1] = v[i + 1];
  x[2] = v[i + 2];
}
function solveBatch(
  map,
  constraints,
  jointCount,
  previous,
  iterations,
  scratch,
) {
  const d = (scratch.data = reserve(scratch.data, STRIDE * constraints.length));
  const v = (scratch.velocities = reserve(scratch.velocities, map.size * 12));
  let used = 0;
  for (const b of map.values()) {
    if (!b.correction) continue;
    b.offset = used;
    v[used] = b.velocity[0];
    v[used + 1] = b.velocity[1];
    v[used + 2] = b.velocity[2];
    v[used + 3] = b.angularVelocity[0];
    v[used + 4] = b.angularVelocity[1];
    v[used + 5] = b.angularVelocity[2];
    v[used + 6] =
      v[used + 7] =
      v[used + 8] =
      v[used + 9] =
      v[used + 10] =
      v[used + 11] =
        0;
    used += 12;
  }
  for (let k = 0; k < constraints.length; k++)
    loadConstraint(d, k * STRIDE, v, constraints[k]);
  if (previous.length) warmStart(constraints, previous, d, v, jointCount);
  for (let pass = 0; pass < iterations; pass++) {
    for (let i = 0; i < constraints.length * STRIDE; i += STRIDE)
      solve(d, i, v, i >= jointCount * STRIDE);
  }
  for (const b of map.values()) {
    if (!b.correction) continue;
    const i = b.offset;
    unpack(v, i, b.velocity);
    unpack(v, i + 3, b.angularVelocity);
    unpack(v, i + 6, b.correction.velocity);
    unpack(v, i + 9, b.correction.angularVelocity);
  }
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
function warmStart(constraints, previous, d, vel, jointCount) {
  // Most bodies have one partner. Promote to a map only on the second
  // distinct partner, keeping each pair's original point order.
  const cache = new Map();
  for (const c of previous) {
    let points = cache.get(c.a);
    if (!points) cache.set(c.a, [c]);
    else if (Array.isArray(points)) {
      if (points[0].b === c.b) points.push(c);
      else
        cache.set(
          c.a,
          new Map([
            [points[0].b, points],
            [c.b, [c]],
          ]),
        );
    } else {
      const pair = points.get(c.b);
      if (pair) pair.push(c);
      else points.set(c.b, [c]);
    }
  }
  for (let k = jointCount; k < constraints.length; k++) {
    const i = k * STRIDE;
    if (d[i + TARGET]) continue;
    const { a, b, n, p } = constraints[k];
    const bucket = cache.get(a.id);
    const points = Array.isArray(bucket) ? bucket : bucket?.get(b.id);
    if (!points?.length || points[0].b !== b.id) continue;
    let nearest = -1,
      distance = 0.2 * Math.min(a.extent, b.extent);
    for (let k = 0; k < points.length; k++) {
      const q = points[k].point,
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        dz = q[2] - p[2],
        d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < distance && dot(n, points[k].normal) > 0.98) {
        nearest = k;
        distance = d;
      }
    }
    if (nearest < 0) continue;
    const c = points[nearest];
    for (let k = nearest + 1; k < points.length; k++) points[k - 1] = points[k];
    points.pop();
    d[i + N + L] = c.impulse;
    d[i + T + L] = project(d, i + T, c.tangent);
    d[i + F + L] = project(d, i + F, c.tangent);
    for (let j = i + N; j <= i + F; j += 17)
      apply(d, j, vel, a.offset, b.offset, d[j + L], a.im, b.im);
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
  for (const { a, b, lambda } of constraints) {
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

function tick(map, joints, g, h, iterations, result, previous, sleep, scratch) {
  let constraints = [];
  for (const b of map.values()) {
    if (b.asleep) continue;
    if (sleep && b.im) b.start = b.position;
    if (b.im) advance(b, g, h);
    // A body that loses all contacts during a substep must not keep
    // its last position correction. Active rows overwrite both vectors.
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
    for (const { n, p, depth } of hits)
      constraints.push({ a, b, n, p, depth, lambda: 0 });
  }
  const spans = [];
  for (const b of map.values()) spans.push(bounds(b));
  spans.sort((a, b) => a.x0 - b.x0 || compare(a.b, b.b));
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
      const reversed = compare(u.b, v.b) >= 0,
        a = reversed ? v.b : u.b,
        b = reversed ? u.b : v.b;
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
  for (const { a, b } of constraints) {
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
  if (constraints.length)
    solveBatch(map, constraints, jointCount, previous, iterations, scratch);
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
  const d = scratch.data;
  const contacts = [];
  for (let k = 0; k < constraints.length; k++) {
    const c = constraints[k],
      i = k * STRIDE;
    c.lambda = d[i + N + L];
    if (k < jointCount) continue;
    const t = i + T,
      f = i + F,
      x = d[t + L],
      y = d[f + L];
    contacts.push({
      tangent: [
        d[t] * x + d[f] * y,
        d[t + 1] * x + d[f + 1] * y,
        d[t + 2] * x + d[f + 2] * y,
      ],
      a: c.a.id,
      b: c.b.id,
      point: c.p,
      normal: c.n,
      depth: c.depth,
      impulse: c.lambda,
    });
  }
  if (sleep) sleep.count = settle(map, constraints, sleep, h);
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
  #scratch = {};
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
    this.#scratch = {};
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
            this.#scratch,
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
