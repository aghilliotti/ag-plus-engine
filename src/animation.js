// Local rigid poses are packed as [tx,ty,tz,qx,qy,qz,qw] per joint.
// Skinning matrices use column-major storage for direct upload to WebGL.
const valid = (a, n) =>
  a && a.length === n && Array.from(a).every(Number.isFinite);
function finite(a) {
  for (let i = 0; i < a.length; i++)
    if (!Number.isFinite(a[i])) throw RangeError("Pose exceeds numeric range");
  return a;
}
function normalized(q) {
  if (!valid(q, 4)) throw TypeError("Expected XYZW rotation");
  const len = Math.hypot(...q);
  if (!(len > 0 && Number.isFinite(len))) throw RangeError("Invalid rotation");
  return Array.from(q, (x) => x / len);
}
function slerp(out, o, a, i, b, j, t) {
  let dot = 0;
  for (let k = 0; k < 4; k++) dot += a[i + k] * b[j + k];
  const sign = dot < 0 ? -1 : 1;
  dot = Math.abs(dot);
  let u = 1 - t,
    v = t;
  if (dot < 0.9995) {
    const theta = Math.acos(dot),
      sin = Math.sin(theta);
    u = Math.sin((1 - t) * theta) / sin;
    v = Math.sin(t * theta) / sin;
  }
  let norm = 0;
  for (let k = 0; k < 4; k++) {
    const c = u * a[i + k] + sign * v * b[j + k];
    out[o + k] = c;
    norm += c * c;
  }
  if (!(norm > 0)) throw RangeError("Invalid quaternion");
  const inv = 1 / Math.sqrt(norm);
  for (let k = 0; k < 4; k++) out[o + k] *= inv;
}
export function blendPoses(a, b, t, out = new Float32Array(a.length)) {
  if (
    a.length !== b.length ||
    a.length % 7 ||
    out.length !== a.length ||
    !Number.isFinite(t) ||
    t < 0 ||
    t > 1
  )
    throw RangeError("Incompatible poses or blend weight");
  for (let i = 0; i < a.length; i += 7) {
    for (let k = i; k < i + 3; k++) out[k] = a[k] * (1 - t) + b[k] * t;
    slerp(out, i + 3, a, i + 3, b, i + 3, t);
  }
  return finite(out);
}
function compose(m, p, i) {
  let x = p[i + 3],
    y = p[i + 4],
    z = p[i + 5],
    w = p[i + 6];
  const inv = 2 / (x * x + y * y + z * z + w * w);
  if (!Number.isFinite(inv) || inv <= 0)
    throw RangeError("Invalid joint rotation");
  m[0] = 1 - (y * y + z * z) * inv;
  m[1] = (x * y + w * z) * inv;
  m[2] = (x * z - w * y) * inv;
  m[4] = (x * y - w * z) * inv;
  m[5] = 1 - (x * x + z * z) * inv;
  m[6] = (y * z + w * x) * inv;
  m[8] = (x * z + w * y) * inv;
  m[9] = (y * z - w * x) * inv;
  m[10] = 1 - (x * x + y * y) * inv;
  m[12] = p[i];
  m[13] = p[i + 1];
  m[14] = p[i + 2];
  m[15] = 1;
}
function multiply(dst, n, a, i, b, j) {
  for (let k = 0; k < 16; k += 4) {
    const x = b[j + k],
      y = b[j + k + 1],
      z = b[j + k + 2],
      w = b[j + k + 3];
    for (let r = 0; r < 4; r++)
      dst[n + k + r] =
        a[i + r] * x + a[i + r + 4] * y + a[i + r + 8] * z + a[i + r + 12] * w;
  }
}
function inverseRigid(dst, src, i) {
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) dst[i + 4 * c + r] = src[i + 4 * r + c];
  for (let r = 0; r < 3; r++)
    dst[i + 12 + r] = -(
      dst[i + r] * src[i + 12] +
      dst[i + r + 4] * src[i + 13] +
      dst[i + r + 8] * src[i + 14]
    );
  dst[i + 15] = 1;
}
export class Skeleton {
  constructor(joints) {
    if (!Array.isArray(joints) || !joints.length)
      throw TypeError("Empty skeleton");
    this.count = joints.length;
    this.parents = new Int32Array(this.count);
    this.bindPose = new Float32Array(this.count * 7);
    this.world = new Float32Array(this.count * 16);
    this.inverseBind = new Float32Array(this.world.length);
    this.palette = new Float32Array(this.world.length);
    this.local = new Float32Array(16);
    joints.forEach(
      (
        { parent = -1, translation = [0, 0, 0], rotation = [0, 0, 0, 1] },
        i,
      ) => {
        if (!Number.isInteger(parent) || parent < -1 || parent >= i)
          throw RangeError("Parents must precede children");
        if (!valid(translation, 3)) throw TypeError("Invalid translation");
        this.parents[i] = parent;
        this.bindPose.set(translation, 7 * i);
        this.bindPose.set(normalized(rotation), 7 * i + 3);
      },
    );
    this.update(finite(this.bindPose));
    for (let i = 0; i < this.world.length; i += 16)
      inverseRigid(this.inverseBind, this.world, i);
    this.update(this.bindPose);
  }
  update(pose) {
    if (pose.length !== this.count * 7) throw RangeError("Pose size");
    const { parents, world, local, palette, inverseBind } = this;
    for (let i = 0; i < parents.length; i++) {
      compose(local, pose, 7 * i);
      const j = 16 * i;
      if (parents[i] === -1) world.set(local, j);
      else multiply(world, j, world, parents[i] * 16, local, 0);
      multiply(palette, j, world, j, inverseBind, j);
    }
    return finite(palette);
  }
}
export class AnimationClip {
  constructor(skeleton, tracks, { loop = true } = {}) {
    this.loop = loop;
    this.bind = skeleton.bindPose.slice();
    this.duration = 0;
    const used = new Set();
    this.tracks = tracks.map(({ joint, times, translations, rotations }) => {
      if (
        !Number.isInteger(joint) ||
        joint < 0 ||
        joint >= skeleton.count ||
        used.has(joint)
      )
        throw RangeError("Invalid or duplicate joint");
      used.add(joint);
      if (!times?.length || (!translations && !rotations))
        throw TypeError("Empty track");
      const n = times.length;
      const p = translations ? new Float32Array(n * 3) : null,
        q = rotations ? new Float32Array(n * 4) : null;
      if ((p && translations.length !== n) || (q && rotations.length !== n))
        throw RangeError("Key count");
      for (let i = 0; i < n; i++) {
        if (
          !Number.isFinite(times[i]) ||
          times[i] < 0 ||
          (i && times[i] <= times[i - 1])
        )
          throw RangeError("Key times must increase");
        if (p) {
          if (!valid(translations[i], 3))
            throw TypeError("Invalid translation");
          p.set(translations[i], i * 3);
        }
        if (q) q.set(normalized(rotations[i]), i * 4);
      }
      if (p) finite(p);
      this.duration = Math.max(this.duration, times[n - 1]);
      return { offset: 7 * joint, times: Float64Array.from(times), p, q };
    });
  }
  sample(seconds, out = new Float32Array(this.bind.length)) {
    if (!Number.isFinite(seconds) || out.length !== this.bind.length)
      throw RangeError("Sample arguments");
    const duration = this.duration;
    const time =
      this.loop && duration
        ? ((seconds % duration) + duration) % duration
        : seconds;
    out.set(this.bind);
    for (const { offset, times, p, q } of this.tracks) {
      let a = 0,
        b = times.length - 1;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (time < times[m]) b = m;
        else a = m;
      }
      const t =
        a === b
          ? 0
          : Math.max(0, Math.min(1, (time - times[a]) / (times[b] - times[a])));
      if (p)
        for (let k = 0; k < 3; k++)
          out[offset + k] = (1 - t) * p[3 * a + k] + t * p[3 * b + k];
      if (q) slerp(out, offset + 3, q, 4 * a, q, 4 * b, t);
    }
    return out;
  }
}
// Four influences per vertex. Normalize weights to tolerate quantized input.
export function skinPositions(
  positions,
  indices,
  weights,
  palette,
  out = new Float32Array(positions.length),
) {
  if (
    positions.length % 3 ||
    out.length !== positions.length ||
    indices.length !== (positions.length / 3) * 4 ||
    indices.length !== weights.length ||
    palette.length % 16
  )
    throw RangeError("Invalid skin buffers");
  for (let i = 0, j = 0; i < positions.length; i += 3, j += 4) {
    const x = positions[i],
      y = positions[i + 1],
      z = positions[i + 2];
    let total = 0,
      u = 0,
      v = 0,
      w = 0;
    for (let k = j; k < j + 4; k++) {
      const weight = weights[k],
        index = indices[k];
      if (
        !Number.isFinite(weight) ||
        weight < 0 ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= palette.length / 16
      )
        throw RangeError("Invalid joint or weight");
      const n = index * 16;
      total += weight;
      u +=
        weight *
        (x * palette[n] +
          y * palette[n + 4] +
          z * palette[n + 8] +
          palette[n + 12]);
      v +=
        weight *
        (x * palette[n + 1] +
          y * palette[n + 5] +
          z * palette[n + 9] +
          palette[n + 13]);
      w +=
        weight *
        (x * palette[n + 2] +
          y * palette[n + 6] +
          z * palette[n + 10] +
          palette[n + 14]);
    }
    if (!(total > 0)) throw RangeError("Missing influences");
    out[i] = u / total;
    out[i + 1] = v / total;
    out[i + 2] = w / total;
  }
  return finite(out);
}
