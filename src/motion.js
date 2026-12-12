// World-space tolerance for roundoff at resting contacts.
const EPS = 1e-11;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function vector(v, length, name) {
  if (!Array.isArray(v) || v.length !== length)
    throw new TypeError(name + " must have length " + length);
  for (const n of v)
    if (!Number.isFinite(n)) throw new TypeError(name + " must be finite");
}

function check(position, delta, radius) {
  vector(position, 2, "position");
  vector(delta, 2, "delta");
  if (!Number.isFinite(radius) || radius <= 0)
    throw new RangeError("radius must be finite and positive");
  if (!Number.isFinite(Math.hypot(...delta)))
    throw new RangeError("delta length overflow");
}

function edges(box) {
  const { x, z, w, d } = box ?? {};
  vector([x, z, w, d], 4, "box.x,z,w,d");
  const rect = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
  vector(rect, 4, "box edges");
  if (rect[0] >= rect[2] || rect[1] >= rect[3])
    throw new RangeError("box.w and box.d must be positive");
  return rect;
}

// Nearest outward normal and signed separation from the rounded rectangle.
function contact(x, z, r, [l, b, h, f]) {
  const a = x - clamp(x, l, h),
    c = z - clamp(z, b, f);
  const dist = Math.hypot(a, c);
  if (dist) return [dist - r, a / dist, c / dist];
  const depth = Math.min(x - l, h - x, z - b, f - z);
  if (depth === x - l) return [-depth - r, -1, 0];
  if (depth === h - x) return [-depth - r, 1, 0];
  return [-depth - r, 0, depth === z - b ? -1 : 1];
}

function sweep(x, z, dx, dz, r, rect) {
  const [l, b, h, f] = rect;
  if (
    Math.max(x, x + dx) < l - r ||
    Math.min(x, x + dx) > h + r ||
    Math.max(z, z + dz) < b - r ||
    Math.min(z, z + dz) > f + r
  )
    return null;
  const speed = Math.hypot(dx, dz);
  const [gap, nx, nz] = contact(x, z, r, rect);
  if (gap <= 0) {
    if (gap < -EPS || dx * nx + dz * nz < -Number.EPSILON * 8 * speed)
      return { t: 0, normal: [nx, nz] };
    return null;
  }
  if (!speed) return null;

  // A face intercept is valid only over the original edge span.
  if (dx) {
    const t = ((dx > 0 ? l - r : h + r) - x) / dx;
    const q = z + t * dz;
    if (t >= 0 && t <= 1 && q >= b && q <= f)
      return { t, normal: [dx > 0 ? -1 : 1, 0] };
  }
  if (dz) {
    const t = ((dz > 0 ? b - r : f + r) - z) / dz;
    const q = x + t * dx;
    if (t >= 0 && t <= 1 && q >= l && q <= h)
      return { t, normal: [0, dz > 0 ? -1 : 1] };
  }

  // Project each corner onto the ray. The perpendicular offset determines
  // the chord length without subtracting two large squared distances.
  const u = dx / speed,
    v = dz / speed;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const a = (sx < 0 ? l : h) - x,
        c = (sz < 0 ? b : f) - z;
      const side = u * c - v * a;
      if (Math.abs(side) >= r) continue;
      const half = Math.sqrt((r - Math.abs(side)) * (r + Math.abs(side)));
      const t = (u * a + v * c - half) / speed;
      if (t < -EPS / speed || t > 1) continue;
      const ax = v * side - u * half,
        az = -u * side - v * half;
      if (ax * sx >= 0 && az * sz >= 0)
        return { t: Math.max(0, t), normal: [ax / r, az / r] };
    }
  return null;
}

/** First blocking impact on [0,1]. Existing penetration returns t=0.
 * Tangent and separating motion at contact are free. */
export function sweepCircleBox(position, delta, radius, box) {
  check(position, delta, radius);
  return sweep(...position, ...delta, radius, edges(box));
}

function recover(x, z, r, rects, [left, back, right, front]) {
  x = clamp(x, left, right);
  z = clamp(z, back, front);
  // Resolve bad initial placements locally. Prefer the shortest exit that
  // stays within the arena, including for walls flush with its boundary.
  for (let pass = 0; pass < 16; pass++) {
    let changed = false;
    for (const rect of rects) {
      const [gap, nx, nz] = contact(x, z, r, rect);
      if (gap >= -EPS) continue;
      const [l, b, h, f] = rect;
      const rx = Math.sqrt(r * r - (z - clamp(z, b, f)) ** 2);
      const rz = Math.sqrt(r * r - (x - clamp(x, l, h)) ** 2);
      let fewest = Infinity,
        best = Infinity,
        next;
      for (const [a, c] of [
        [x - gap * nx, z - gap * nz],
        [l - rx, z],
        [h + rx, z],
        [x, b - rz],
        [x, f + rz],
      ]) {
        if (a < left || a > right || c < back || c > front) continue;
        const distance = Math.hypot(a - x, c - z);
        // Avoid bouncing between overlapping walls when a clear exit exists.
        let overlaps = 0;
        for (const other of rects)
          if (contact(a, c, r, other)[0] < -EPS) overlaps++;
        if (overlaps < fewest || (overlaps === fewest && distance < best)) {
          fewest = overlaps;
          best = distance;
          next = [a, c];
        }
      }
      if (!next)
        throw new RangeError("circle cannot fit in bounds outside wall");
      [x, z] = next;
      changed = true;
    }
    if (!changed) return [x, z];
  }
  throw new RangeError("could not resolve initial wall overlap");
}

/** Move in the x,z plane. Bounds are [minX,minZ,maxX,maxZ].
 * Stop at the last safe position if the contact iteration budget runs out. */
export function moveCircle(
  position,
  delta,
  radius,
  boxes,
  bounds = [-12, -9, 12, 9],
) {
  check(position, delta, radius);
  vector(bounds, 4, "bounds");
  if (!Array.isArray(boxes)) throw new TypeError("boxes must be an array");
  const rects = Array.from(boxes, edges);
  const l = bounds[0] + radius,
    b = bounds[1] + radius,
    h = bounds[2] - radius,
    f = bounds[3] - radius;
  if (l > h || b > f) throw new RangeError("circle cannot fit in bounds");
  let [x, z] = recover(...position, radius, rects, [l, b, h, f]);
  let [dx, dz] = delta;
  for (let i = 0; i < 12 && (dx || dz); i++) {
    let t = 1,
      nx = 0,
      nz = 0;
    if (dx) {
      const tx = ((dx > 0 ? h : l) - x) / dx;
      if (tx < t) {
        t = tx;
        nx = dx > 0 ? -1 : 1;
      }
    }
    if (dz) {
      const tz = ((dz > 0 ? f : b) - z) / dz;
      if (tz < t) {
        t = tz;
        nx = 0;
        nz = dz > 0 ? -1 : 1;
      }
    }
    for (const rect of rects) {
      const hit = sweep(x, z, dx, dz, radius, rect);
      if (hit && hit.t < t) {
        t = hit.t;
        [nx, nz] = hit.normal;
      }
    }
    x = clamp(x + t * dx, l, h);
    z = clamp(z + t * dz, b, f);
    if (t === 1) break;
    // Retain only the unused displacement along the contact tangent.
    const slide = (dz * nx - dx * nz) * (1 - t);
    dx = -nz * slide;
    dz = nx * slide;
  }
  return [x, z];
}
