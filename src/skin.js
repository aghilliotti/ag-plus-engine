// Column-major affine transforms. Keep intermediate products in double
// precision until the final write to the render geometry.
function determinant(m, i = 0) {
  return (
    m[i] * (m[i + 5] * m[i + 10] - m[i + 9] * m[i + 6]) -
    m[i + 4] * (m[i + 1] * m[i + 10] - m[i + 9] * m[i + 2]) +
    m[i + 8] * (m[i + 1] * m[i + 6] - m[i + 5] * m[i + 2])
  );
}

export function validateInverseBinds(matrices) {
  if (
    !(matrices instanceof Float32Array) ||
    !matrices.length ||
    matrices.length % 16 ||
    !matrices.every(Number.isFinite)
  )
    throw TypeError("Skin inverseBindMatrices requires finite float32 MAT4s");
  for (let i = 0; i < matrices.length; i += 16) {
    if (
      matrices[i + 3] ||
      matrices[i + 7] ||
      matrices[i + 11] ||
      matrices[i + 15] !== 1 ||
      !determinant(matrices, i)
    )
      throw TypeError("Skin inverse bind matrix must be affine and invertible");
  }
}

function invert(m, out) {
  const d = determinant(m);
  for (let i = 0; i < 3; i++) {
    const j = ((i + 1) % 3) * 4,
      k = ((i + 2) % 3) * 4;
    out[i] = (m[j + 1] * m[k + 2] - m[j + 2] * m[k + 1]) / d;
    out[i + 4] = (m[j + 2] * m[k] - m[j] * m[k + 2]) / d;
    out[i + 8] = (m[j] * m[k + 1] - m[j + 1] * m[k]) / d;
    out[i + 12] = -(out[i] * m[12] + out[i + 4] * m[13] + out[i + 8] * m[14]);
  }
}

function multiply(a, b, offset, out, start) {
  for (let i = 0; i < 16; i += 4) {
    const x = b[offset + i],
      y = b[offset + i + 1],
      z = b[offset + i + 2];
    for (let r = 0; r < 3; r++)
      out[start + i + r] =
        a[r] * x + a[r + 4] * y + a[r + 8] * z + (i === 12 ? a[r + 12] : 0);
  }
}

// Inverse transpose of the blended linear transform, including reflections.
// Normalization cancels the determinant's magnitude. At a collapsed blend
// retain a surviving cofactor normal, or fall back to the source direction.
function normal(m, src, out, i) {
  const x = src[i],
    y = src[i + 1],
    z = src[i + 2];
  let a =
      (m[5] * m[10] - m[6] * m[9]) * x +
      (m[9] * m[2] - m[10] * m[1]) * y +
      (m[1] * m[6] - m[2] * m[5]) * z,
    b =
      (m[6] * m[8] - m[4] * m[10]) * x +
      (m[10] * m[0] - m[8] * m[2]) * y +
      (m[2] * m[4] - m[0] * m[6]) * z,
    c =
      (m[4] * m[9] - m[5] * m[8]) * x +
      (m[8] * m[1] - m[9] * m[0]) * y +
      (m[0] * m[5] - m[1] * m[4]) * z;
  let length = Math.hypot(a, b, c);
  if (length === 0) {
    a = x;
    b = y;
    c = z;
    length = Math.hypot(x, y, z) || 1;
  } else if (determinant(m) < 0) length = -length;
  if (!Number.isFinite(length)) throw RangeError("Skin normal overflow");
  out[i] = a / length;
  out[i + 1] = b / length;
  out[i + 2] = c / length;
}

function tangent(m, src, out, i) {
  const x = src[i],
    y = src[i + 1],
    z = src[i + 2];
  const a = m[0] * x + m[4] * y + m[8] * z,
    b = m[1] * x + m[5] * y + m[9] * z,
    c = m[2] * x + m[6] * y + m[10] * z;
  const length = Math.hypot(a, b, c);
  if (!Number.isFinite(length)) throw RangeError("Skin tangent overflow");
  out[i] = length ? a / length : x;
  out[i + 1] = length ? b / length : y;
  out[i + 2] = length ? c / length : z;
  out[i + 3] = determinant(m) < 0 ? -src[i + 3] : src[i + 3];
}

// Cache the source-space box of every joint's positively weighted vertices.
// Every blended position lies in the convex hull of the transformed boxes.
function influenceBoxes(positions, indices, weights, count) {
  const boxes = new Float64Array(6 * count);
  for (let i = 0; i < boxes.length; i += 6) {
    boxes.fill(Infinity, i, i + 3);
    boxes.fill(-Infinity, i + 3, i + 6);
  }
  for (let i = 0; i < weights.length; i++) {
    if (!weights[i]) continue;
    const p = (i >>> 2) * 3,
      b = indices[i] * 6;
    for (let r = 0; r < 3; r++) {
      boxes[b + r] = Math.min(boxes[b + r], positions[p + r]);
      boxes[b + 3 + r] = Math.max(boxes[b + 3 + r], positions[p + r]);
    }
  }
  return boxes;
}

function updateBounds({ boxes, palette, gpuBounds, used }) {
  for (let r = 0; r < 3; r++) {
    let low = Infinity,
      high = -Infinity;
    for (let j = 0; j < used.length; j++) {
      if (!used[j]) continue;
      const row = j * 16 + r;
      let min = palette[row + 12],
        max = min,
        magnitude = Math.abs(min);
      for (let k = 0; k < 3; k++) {
        const scale = palette[row + k * 4],
          b = j * 6 + k;
        const a = scale * boxes[b],
          c = scale * boxes[b + 3];
        min += Math.min(a, c);
        max += Math.max(a, c);
        magnitude += Math.max(Math.abs(a), Math.abs(c));
      }
      // Allow for float32 rounding in four weighted matrices and the final
      // dot product, even when large terms cancel at the transformed point.
      const pad = Math.max(1, magnitude) * 2 ** -18;
      if (!Number.isFinite(Math.fround(magnitude + pad))) return false;
      low = Math.min(low, min - pad);
      high = Math.max(high, max + pad);
    }
    gpuBounds[r] = (low + high) * 0.5;
    gpuBounds[3 + r] = Math.max(gpuBounds[r] - low, high - gpuBounds[r]);
  }
  return true;
}

export class SkinBinding {
  gpuRevision = 0;
  cpuRevision = 0;
  gpuReady = false;
  gpuBounds = new Float32Array(6);
  inverse = new Float64Array(16);
  temp = new Float64Array(16);

  constructor(
    source,
    { joints, jointIndices, weights, inverseBindMatrices },
    lookup,
  ) {
    this.source = source;
    this.vertices = source.positions.length / 3;
    const count = this.vertices * 4;
    if (
      !(
        jointIndices instanceof Uint8Array ||
        jointIndices instanceof Uint16Array
      ) ||
      jointIndices.length !== count
    )
      throw TypeError(
        "Skin jointIndices requires four unsigned bytes or shorts per vertex",
      );
    if (!(weights instanceof Float32Array) || weights.length !== count)
      throw TypeError(
        "Skin weights requires four float32 components per vertex",
      );
    this.joints = [];
    for (let i = 0; i < joints.length; i++) this.joints.push(lookup(joints[i]));
    if (new Set(this.joints).size !== joints.length)
      throw TypeError("Duplicate skin joint");
    const size = joints.length * 16;
    if (inverseBindMatrices !== undefined) {
      if (inverseBindMatrices?.length !== size)
        throw TypeError("Expected one inverse bind matrix per joint");
      validateInverseBinds(inverseBindMatrices);
      this.binds = new Float32Array(inverseBindMatrices);
    }
    this.indices =
      jointIndices instanceof Uint8Array
        ? new Uint8Array(jointIndices)
        : new Uint16Array(jointIndices);
    this.weights = new Float64Array(count);
    this.used = new Uint8Array(joints.length);
    for (let i = 0; i < count; i += 4) {
      let sum = 0;
      for (let k = i; k < i + 4; k++) {
        const index = this.indices[k],
          w = weights[k];
        if (index >= joints.length)
          throw RangeError("Skin joint index out of range");
        if (!(w >= 0 && w <= 1))
          throw TypeError("Skin weights must be in [0,1]");
        if (w) this.used[index] = 1;
        sum += w;
      }
      if (!sum)
        throw TypeError("Skin weights must have a positive sum per vertex");
      for (let k = i; k < i + 4; k++) this.weights[k] = weights[k] / sum;
    }
    this.palette = new Float64Array(size);
    this.next = new Float64Array(size);
    this.gpuPalette = new Float32Array(size);
    if (joints.length <= 4096)
      this.boxes = influenceBoxes(
        source.positions,
        this.indices,
        this.weights,
        joints.length,
      );
    for (let i = 15; i < size; i += 16) this.next[i] = this.palette[i] = 1;
    this.mesh = {
      positions: new Float32Array(source.positions.length),
      indices: source.indices,
      revision: 0,
    };
    if (source.uvs) this.mesh.uvs = source.uvs;
    if (source.normals)
      this.mesh.normals = new Float32Array(source.normals.length);
    if (source.tangents)
      this.mesh.tangents = new Float32Array(source.tangents.length);
  }

  update(world) {
    const { inverse, temp, binds, next, palette, joints } = this;
    invert(world, inverse);
    let changed = !this.gpuRevision;
    for (let i = 0; i < joints.length; i++) {
      if (!this.used[i]) continue;
      const start = i * 16;
      if (binds) {
        multiply(inverse, joints[i].matrix, 0, temp, 0);
        multiply(temp, binds, start, next, start);
      } else multiply(inverse, joints[i].matrix, 0, next, start);
      if (!changed)
        for (let k = start; k < start + 16; k++)
          if (next[k] !== palette[k]) {
            changed = true;
            break;
          }
    }
    if (!changed) return;
    this.palette = next;
    this.next = palette;
    this.gpuRevision++;
    this.gpuPalette.set(next);
    this.gpuReady =
      !!this.boxes &&
      this.gpuPalette.every(Number.isFinite) &&
      updateBounds(this);
  }

  deform() {
    const { mesh, source, temp, palette, weights, indices } = this;
    // Stage the pose so a failed frame cannot corrupt a borrowed geometry.
    this.positions ??= new Float32Array(source.positions.length);
    if (source.normals)
      this.normals ??= new Float32Array(source.normals.length);
    if (source.tangents)
      this.tangents ??= new Float32Array(source.tangents.length);
    const { positions, normals, tangents } = this;
    const p = source.positions;
    let publish = !mesh.revision;
    for (let i = 0, v = 0; i < p.length; i += 3, v += 4) {
      temp.fill(0);
      for (let k = v; k < v + 4; k++) {
        const w = weights[k];
        if (!w) continue;
        const base = indices[k] * 16;
        for (let j = 0; j < 16; j++) temp[j] += w * palette[base + j];
      }
      if (normals) normal(temp, source.normals, normals, i);
      if (tangents) {
        tangent(temp, source.tangents, tangents, v);
        if (!publish)
          for (let k = v; k < v + 4; k++)
            if (tangents[k] !== mesh.tangents[k]) publish = true;
      }
      for (let r = 0; r < 3; r++) {
        const value = Math.fround(
          temp[r] * p[i] +
            temp[r + 4] * p[i + 1] +
            temp[r + 8] * p[i + 2] +
            temp[r + 12],
        );
        if (!Number.isFinite(value))
          throw RangeError("Skin position outside float32 range");
        positions[i + r] = value;
        if (
          value !== mesh.positions[i + r] ||
          (normals && normals[i + r] !== mesh.normals[i + r])
        )
          publish = true;
      }
    }
    this.cpuRevision = this.gpuRevision;
    if (publish) {
      mesh.positions.set(positions);
      if (normals) mesh.normals.set(normals);
      if (tangents) mesh.tangents.set(tangents);
      mesh.revision++;
    }
  }
}
