// Interleave x/z bits to keep neighboring terrain tiles close in draw order.
function spread(i) {
  i = (i + 16384) & 32767;
  i = (i | (i << 8)) & 0x00ff00ff;
  i = (i | (i << 4)) & 0x0f0f0f0f;
  i = (i | (i << 2)) & 0x33333333;
  return (i | (i << 1)) & 0x55555555;
}

export function clusterScene(data) {
  if (data.length % 33) throw RangeError("Incomplete EDEN triangle");
  const buckets = new Map(),
    keys = new Int32Array(data.length / 33);
  let scale = 1;
  for (let i = 2; i < data.length; i += 11) {
    if (Math.abs(data[i]) > 64) {
      scale = 1 / 6;
      break;
    }
  }
  for (let i = 0; i < data.length; i += 33) {
    const id = data[i + 10];
    // Keep seeds and the entire migrating flock in separate contiguous ranges.
    const special = id >= 7 && id <= 14 ? Math.min(id, 10) : 0;
    const x = Math.floor(((data[i] + data[i + 11] + data[i + 22]) * scale) / 3);
    const z = Math.floor(
      ((data[i + 2] + data[i + 13] + data[i + 24]) * scale) / 3,
    );
    const key = special ? -special : spread(x) | (spread(z) << 1);
    keys[i / 33] = key;
    let c = buckets.get(key);
    if (!c) {
      c = {
        key,
        special,
        first: 0,
        count: 0,
        cursor: 0,
        x0: Infinity,
        y0: Infinity,
        z0: Infinity,
        x1: -Infinity,
        y1: -Infinity,
        z1: -Infinity,
        push: 0,
      };
      buckets.set(key, c);
    }
    c.count += 3;
    for (let j = i; j < i + 33; j += 11) {
      const px = data[j],
        py = data[j + 1],
        pz = data[j + 2];
      const sway = Math.abs(data[j + 9]),
        wind = sway * 0.96;
      const bob = special ? 0.1 : 0;
      if (id === 2 && py < 2.6)
        c.push = Math.max(c.push, Math.min(0.7, sway * 10));
      c.x0 = Math.min(c.x0, px - wind);
      c.x1 = Math.max(c.x1, px + wind);
      c.y0 = Math.min(c.y0, py - bob);
      c.y1 = Math.max(c.y1, py + bob);
      c.z0 = Math.min(c.z0, pz);
      c.z1 = Math.max(c.z1, pz);
    }
  }
  const clusters = [...buckets.values()].sort((a, b) => a.key - b.key);
  const output = new Float32Array(data.length);
  let first = 0;
  for (const c of clusters) {
    c.first = first;
    c.cursor = first * 11;
    first += c.count;
  }
  for (let i = 0; i < data.length; i += 33) {
    const c = buckets.get(keys[i / 33]);
    for (let j = 0; j < 33; j++) output[c.cursor + j] = data[i + j];
    c.cursor += 33;
  }
  return { data: output, clusters };
}

export function visibleRanges(clusters, eye, mat, fov, flip, flight, mask) {
  const planes = [],
    ranges = [];
  for (let i = 0; i < 6; i++) {
    const k = i < 4 ? fov[i >> 1] : i === 4 ? 1 : -1;
    const s = i >= 4 ? 0 : i & 1 ? -1 : 1;
    const j = i < 2 ? 0 : 3;
    planes.push([
      k * mat[6] + s * mat[j],
      k * mat[7] + s * mat[j + 1],
      k * mat[8] + s * mat[j + 2],
      i === 5 ? 418 : 0.002,
    ]);
  }
  let last;
  tiles: for (const c of clusters) {
    if (c.special === 10) {
      if (mask !== 7) continue;
    } else {
      if (c.special && mask & (1 << (c.special - 7))) {
        last = undefined;
        continue;
      }
      if (flip < 0 && c.y1 < -0.002) continue;
      let x0 = c.x0 - eye[0],
        x1 = c.x1 - eye[0],
        z0 = c.z0 - eye[2],
        z1 = c.z1 - eye[2];
      const y0 = (flip < 0 ? -c.y1 : c.y0) - eye[1];
      const y1 = (flip < 0 ? -c.y0 : c.y1) - eye[1];
      const dx = Math.max(0, x0, -x1),
        dz = Math.max(0, z0, -z1);
      if (flight) {
        const dy = Math.max(0, y0, -y1);
        if (dx * dx + dy * dy + dz * dz > 262.01 ** 2) continue;
      } else if (c.push) {
        // Only foliage within reach can be displaced by the player.
        const pad = c.push * Math.max(0, 1.451 - Math.sqrt(dx * dx + dz * dz));
        x0 -= pad;
        x1 += pad;
        z0 -= pad;
        z1 += pad;
      }
      for (let i = 0; i < 6; i++) {
        const p = planes[i];
        if (
          p[0] * (p[0] > 0 ? x1 : x0) +
            p[1] * (p[1] > 0 ? y1 : y0) +
            p[2] * (p[2] > 0 ? z1 : z0) +
            p[3] <
          0
        )
          continue tiles;
      }
    }
    // A short run of clipped triangles is cheaper than another JS→GL call.
    if (last && c.first - last.first - last.count <= 384)
      last.count = c.first + c.count - last.first;
    else ranges.push((last = { first: c.first, count: c.count }));
  }
  return ranges;
}
