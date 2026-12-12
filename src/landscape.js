// Indexed geometry partitioned into independently culled bounds.
export class Cluster {
  constructor() {
    this.v = [];
    this.i = [];
    this.lo = [Infinity, Infinity, Infinity];
    this.hi = [-Infinity, -Infinity, -Infinity];
  }
  point(x, y, z, material = 0) {
    const p = [x, y, z];
    for (let i = 0; i < 3; i++) {
      this.lo[i] = Math.min(this.lo[i], p[i]);
      this.hi[i] = Math.max(this.hi[i], p[i]);
    }
    this.v.push(x, y, z, material);
    return this.v.length / 4 - 1;
  }
  quad(a, b, c, d) {
    this.i.push(a, b, c, a, c, d);
  }
  finish() {
    const center = this.lo.map((x, i) => (this.hi[i] + x) / 2);
    return {
      center,
      radius: Math.hypot(...center.map((x, i) => this.hi[i] - x)),
      vertices: new Float32Array(this.v),
      indices: new Uint32Array(this.i),
    };
  }
}
export function basis(yaw, pitch) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    a = Math.sin(pitch),
    b = Math.cos(pitch);
  return [c, 0, -s, -s * a, b, -c * a, s * b, a, c * b];
}
export function inView(chunk, eye, m, tx, ty, mirror = 1) {
  const x = chunk.center[0] - eye[0],
    y = chunk.center[1] * mirror - eye[1],
    z = chunk.center[2] - eye[2],
    r = chunk.radius;
  const depth = x * m[6] + y * m[7] + z * m[8];
  return (
    depth + r >= 0.08 &&
    depth - r <= 450 &&
    Math.abs(x * m[0] + y * m[1] + z * m[2]) <=
      depth * tx + r * Math.hypot(1, tx) &&
    Math.abs(x * m[3] + y * m[4] + z * m[5]) <=
      depth * ty + r * Math.hypot(1, ty)
  );
}
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
