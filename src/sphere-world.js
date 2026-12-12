import { TerrainCollision } from "./terrain-collision.js";

const zero = [0, 0, 0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const add = (a, b, s) => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
const length = (a) => Math.hypot(a[0], a[1], a[2]);

function range(value, lo, hi, name) {
  if (!Number.isFinite(value) || value < lo || value > hi)
    throw RangeError(name + " must be in [" + lo + ", " + hi + "]");
  return value;
}
function vector(v, name) {
  if (!(Array.isArray(v) || ArrayBuffer.isView(v)) || v.length !== 3)
    throw TypeError(name + " requires three components");
  return [0, 1, 2].map((i) => range(v[i], -1e12, 1e12, name));
}
function copy(b) {
  return { ...b, position: b.position.slice(), velocity: b.velocity.slice() };
}

// Relative motion reduces two moving spheres to a point and one expanded
// sphere. Compute the chord at closest approach to avoid cancellation when
// the starting separation dwarfs the radius.
function pair(a, b, limit) {
  const p = sub(a.position, b.position),
    v = sub(a.velocity, b.velocity),
    r = a.radius + b.radius;
  for (let j = 0; j < 3; j++)
    if (Math.abs(p[j]) > r + Math.abs(v[j]) * limit) return null;
  const distance = length(p),
    speed = length(v);
  if (distance <= r) {
    const normal = distance
      ? mul(p, 1 / distance)
      : speed
        ? mul(v, -1 / speed)
        : [1, 0, 0];
    const depth = r - distance;
    if (depth <= r * 1e-10 && dot(normal, v) >= -1e-9) return null;
    return { a, b, time: 0, normal, depth };
  }
  if (!speed) return null;
  const closest = -dot(p, v) / (speed * speed);
  if (closest <= 0) return null;
  const miss = length(add(p, v, closest));
  if (miss >= r) return null;
  const time = Math.max(
    0,
    closest - Math.sqrt((r - miss) * (r + miss)) / speed,
  );
  if (time > limit) return null;
  const contact = add(p, v, time);
  const len = length(contact);
  return {
    a,
    b,
    time,
    normal: len ? mul(contact, 1 / len) : mul(v, -1 / speed),
    depth: 0,
  };
}

function resolve({ a, b, normal: n, depth, point }, threshold) {
  const ia = 1 / a.mass,
    ib = b ? 1 / b.mass : 0,
    total = ia + ib;
  if (!b) a.position = add(point, n, a.radius);
  else if (depth > 0) {
    a.position = add(a.position, n, (depth * ia) / total);
    b.position = add(b.position, n, (-depth * ib) / total);
  }
  const relative = sub(a.velocity, b ? b.velocity : zero),
    closing = -dot(relative, n);
  if (closing <= 0) return;
  const bounce =
    closing > threshold ? Math.min(a.restitution, b?.restitution ?? 1) : 0;
  const normalChange = (1 + bounce) * closing;
  const tangent = add(relative, n, closing),
    speed = length(tangent);
  const friction = b ? Math.sqrt(a.friction * b.friction) : a.friction;
  const change = add(
    mul(n, normalChange),
    tangent,
    speed ? -Math.min(1, (friction * normalChange) / speed) : 0,
  );
  a.velocity = add(a.velocity, change, ia / total);
  if (b) b.velocity = add(b.velocity, change, -ib / total);
  // Remove tiny inward residuals at static contacts after projection.
  else if (length(a.velocity) < 1e-10) a.velocity = [0, 0, 0];
}

// Project each swept sphere onto the widest axis. Resolve equal-time
// contacts by body ID so crossing endpoints cannot change tie order.
function broadphase(bodies, dt) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const { position: p } of bodies) {
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], p[i]);
      hi[i] = Math.max(hi[i], p[i]);
    }
  }
  let axis = 0;
  for (let i = 1; i < 3; i++) if (hi[i] - lo[i] > hi[axis] - lo[axis]) axis = i;
  return bodies
    .map((body) => {
      const x = body.position[axis],
        end = x + dt * body.velocity[axis];
      const r =
        body.radius +
        8 * Number.EPSILON * (Math.abs(x) + Math.abs(end) + body.radius);
      return { body, min: Math.min(x, end) - r, max: Math.max(x, end) + r };
    })
    .sort((a, b) => a.min - b.min);
}
const compareId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function tick(bodies, terrain, gravity, dt, result) {
  const threshold = Math.max(1e-6, 2 * length(gravity) * dt);
  for (const a of bodies) a.velocity = add(a.velocity, gravity, dt);
  let left = dt;
  // Recast after each impact. Independent simultaneous contacts can be
  // solved together. Shared bodies must use their newly changed velocities.
  for (let pass = 0; pass < 64 && left > 0; pass++) {
    let earliest = left;
    const hits = [];
    function consider(hit) {
      if (!hit || hit.time > earliest) return;
      if (hit.time < earliest) {
        hits.length = 0;
        earliest = hit.time;
      }
      hits.push(hit);
    }
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (terrain) {
        const h = terrain.sweep(a.position, a.radius, mul(a.velocity, left));
        if (h)
          consider({
            a,
            time: left * h.fraction,
            normal: h.normal,
            depth: h.penetration,
            point: h.point,
          });
      }
      if (bodies.length <= 16)
        for (let j = i + 1; j < bodies.length; j++)
          consider(pair(a, bodies[j], earliest));
    }
    if (bodies.length > 16) {
      const spans = broadphase(bodies, left);
      for (let i = 0; i < spans.length; i++) {
        const { body: a, max } = spans[i];
        for (let j = i + 1; j < spans.length && spans[j].min <= max; j++) {
          const b = spans[j].body;
          consider(a.id < b.id ? pair(a, b, earliest) : pair(b, a, earliest));
        }
      }
      if (hits.length > 1)
        hits.sort(
          (x, y) =>
            compareId(x.a, y.a) ||
            (x.b && y.b ? compareId(x.b, y.b) : Number(!!x.b) - Number(!!y.b)),
        );
    }
    if (earliest > 0)
      for (const a of bodies)
        a.position = add(a.position, a.velocity, earliest);
    left -= earliest;
    if (!hits.length) break;
    const used = new Set();
    for (const hit of hits) {
      if (used.has(hit.a) || used.has(hit.b)) continue;
      used.add(hit.a);
      if (hit.b) used.add(hit.b);
      resolve(hit, threshold);
      result.contacts++;
    }
  }
  if (left > 0) result.limited = true;
  for (const b of bodies) {
    vector(b.position, "position");
    vector(b.velocity, "velocity");
  }
}

export class SphereWorld {
  #bodies = new Map();
  #terrain;
  #gravity;
  #dt;
  #max;
  #carry = 0;
  constructor({
    terrain,
    gravity = [0, -9.81, 0],
    fixedStep = 1 / 120,
    maxSteps = 8,
  } = {}) {
    this.setTerrain(terrain);
    this.#gravity = vector(gravity, "gravity");
    this.#dt = range(fixedStep, 1 / 10000, 1, "fixedStep");
    if (!Number.isInteger(maxSteps))
      throw TypeError("maxSteps must be an integer");
    this.#max = range(maxSteps, 1, 64, "maxSteps");
  }
  setTerrain(terrain) {
    if (terrain !== undefined && !(terrain instanceof TerrainCollision))
      throw TypeError("Expected TerrainCollision");
    this.#terrain = terrain;
    return this;
  }
  get size() {
    return this.#bodies.size;
  }
  add({
    id,
    position,
    radius,
    velocity = zero,
    mass = 1,
    restitution = 0,
    friction = 0,
  }) {
    if (typeof id !== "string" || !id.trim() || this.#bodies.has(id))
      throw TypeError("Expected unique nonempty sphere id");
    if (this.size >= 256) throw RangeError("SphereWorld limit is 256 bodies");
    this.#bodies.set(id, {
      id,
      position: vector(position, "position"),
      velocity: vector(velocity, "velocity"),
      radius: range(radius, 1e-6, 1e9, "radius"),
      mass: range(mass, 1e-9, 1e9, "mass"),
      restitution: range(restitution, 0, 1, "restitution"),
      friction: range(friction, 0, 1, "friction"),
    });
    return this;
  }
  #lookup(id) {
    const b = this.#bodies.get(id);
    if (!b) throw RangeError("Unknown sphere id");
    return b;
  }
  get(id) {
    return copy(this.#lookup(id));
  }
  setVelocity(id, velocity) {
    this.#lookup(id).velocity = vector(velocity, "velocity");
    return this;
  }
  remove(id) {
    return this.#bodies.delete(id);
  }
  clear() {
    this.#bodies.clear();
    this.#carry = 0;
  }
  step(elapsedSeconds) {
    range(elapsedSeconds, 0, 1e9, "elapsedSeconds");
    const dt = this.#dt,
      time = this.#carry + elapsedSeconds;
    const pending = Math.floor(time / dt + 1e-10),
      steps = Math.min(pending, this.#max);
    const result = {
      steps,
      contacts: 0,
      droppedTime: (pending - steps) * dt,
      limited: false,
    };
    if (steps) {
      // Commit only after the entire frame passes range checks.
      const bodies = Array.from(this.#bodies.values(), copy).sort(compareId);
      for (let i = 0; i < steps; i++)
        tick(bodies, this.#terrain, this.#gravity, dt, result);
      for (const b of bodies) this.#bodies.set(b.id, b);
    }
    this.#carry = Math.max(0, time - pending * dt);
    return result;
  }
}
