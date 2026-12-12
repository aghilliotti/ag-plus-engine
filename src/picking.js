import { basis } from "./landscape.js";

// u and v are normalized coordinates with the origin at the top left.
export function screenRay({ yaw, pitch, fov }, aspect, u, v) {
  const m = basis(yaw, pitch),
    t = Math.tan(fov * 0.5),
    dx = (2 * u - 1) * t * aspect,
    dy = (1 - 2 * v) * t;
  const length = Math.hypot(dx, dy, 1);
  return [0, 1, 2].map((i) => (m[i] * dx + m[i + 3] * dy + m[i + 6]) / length);
}
function intersects({ center, extent }, o, d, limit) {
  let near = 0,
    far = limit;
  for (let i = 0; i < 3; i++) {
    const diff = center[i] - o[i];
    if (Math.abs(d[i]) < 1e-10) {
      if (Math.abs(diff) > extent[i] + 1e-5) return false;
      continue;
    }
    const a = (diff - extent[i] - 1e-5) / d[i],
      b = (diff + extent[i] + 1e-5) / d[i];
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (far < near) return false;
  }
  return true;
}
// Two-sided ray/triangle test, bounded by the closest known surface.
export function raycast(chunks, origin, dir, limit = 450) {
  let best = null;
  const length = Math.hypot(dir[0], dir[1], dir[2]);
  if (!(length > 0) || !Number.isFinite(length)) return null;
  const dx = dir[0] / length,
    dy = dir[1] / length,
    dz = dir[2] / length;
  const direction = [dx, dy, dz];
  for (const chunk of chunks) {
    if (!intersects(chunk, origin, direction, limit)) continue;
    const { vertices: v, indices: ids } = chunk;
    for (let j = 0; j < ids.length; j += 3) {
      const a = 4 * ids[j],
        b = 4 * ids[j + 1],
        c = 4 * ids[j + 2];
      const x = v[b] - v[a],
        y = v[b + 1] - v[a + 1],
        z = v[b + 2] - v[a + 2];
      const X = v[c] - v[a],
        Y = v[c + 1] - v[a + 1],
        Z = v[c + 2] - v[a + 2];
      const px = dy * Z - dz * Y,
        py = dz * X - dx * Z,
        pz = dx * Y - dy * X,
        det = x * px + y * py + z * pz;
      // Use a relative parallelism threshold so small triangles survive.
      const magnitude = Math.abs(x * px) + Math.abs(y * py) + Math.abs(z * pz);
      if (Math.abs(det) <= 8 * Number.EPSILON * magnitude) continue;
      const ox = origin[0] - v[a],
        oy = origin[1] - v[a + 1],
        oz = origin[2] - v[a + 2];
      const u = (px * ox + py * oy + pz * oz) / det;
      if (u < 0 || u > 1) continue;
      const qx = oy * z - oz * y,
        qy = oz * x - ox * z,
        qz = ox * y - oy * x;
      const w = (dx * qx + dy * qy + dz * qz) / det;
      if (w < 0 || u + w > 1) continue;
      const distance = (X * qx + Y * qy + Z * qz) / det;
      if (distance < 0.08 || distance >= limit) continue;
      const normal = [y * Z - z * Y, z * X - x * Z, x * Y - y * X];
      const len = Math.hypot(...normal) * Math.sign(det);
      limit = distance;
      best = {
        distance,
        normal: normal.map((n) => n / len),
        material: v[a + 3],
        point: direction.map((d, i) => origin[i] + distance * d),
      };
    }
  }
  return best;
}
