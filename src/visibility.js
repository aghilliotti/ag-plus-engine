// Interleave x/z bits to keep neighboring terrain tiles close in draw order.
function spread(i) {
  i = (i + 16384) & 32767;
  i = (i | (i << 8)) & 0x00ff00ff;
  i = (i | (i << 4)) & 0x0f0f0f0f;
  i = (i | (i << 2)) & 0x33333333;
  return (i | (i << 1)) & 0x55555555;
}

// Keep hidden pearl and portal geometry out of merged draws while preserving
// the original triangle order within each Morton tile.
function tideGroup(id) {
  return (id >= 21 && id <= 24) || id === 28 ? id : 0;
}

// Vertex shader movement envelopes in world units. The flock (10–14)
// travels beyond its authored bounds, so it always draws after unlock.
function verticalMotion(id) {
  if (id === 25) return 0.2;
  if (id === 19) return 0.08;
  if (id >= 21 && id <= 24) return 0.15;
  if (id >= 7 && id <= 9) return 0.1;
  return 0;
}

function hidden(id, mask, pearls) {
  if (id === 28 || id === 10) return mask !== 7;
  if (id >= 21) return (pearls & (1 << (id - 21))) !== 0;
  return (mask & (1 << (id - 7))) !== 0;
}

export function clusterScene(data) {
  if (data.length % 33) throw RangeError("Incomplete EDEN triangle");
  const buckets = new Map(),
    owners = new Array(data.length / 33);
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

    let c = buckets.get(key);
    if (!c) {
      c = {
        key,
        special,
        first: 0,
        count: 0,
        cursor: 0,
      };
      buckets.set(key, c);
    }
    owners[i / 33] = c;
    c.count += 3;
  }
  const tiles = [...buckets.values()].sort((a, b) => a.key - b.key);
  const output = new Float32Array(data.length);
  let first = 0;
  for (const c of tiles) {
    c.first = first;
    c.cursor = first * 11;
    first += c.count;
  }
  for (let i = 0; i < data.length; i += 33) {
    const c = owners[i / 33];
    for (let j = 0; j < 33; j++) output[c.cursor + j] = data[i + j];
    c.cursor += 33;
  }
  // Keep the original Morton order, including equal-depth surface order.
  // Subdivide long runs so a treetop doesn't keep all its roots in the mirror.
  const clusters = [];
  for (const tile of tiles) {
    const end = tile.first + tile.count;
    const limit = tile.special ? tile.count : 96;
    for (let start = tile.first; start < end;) {
      const special = tile.special || tideGroup(output[start * 11 + 10]);
      let count = Math.min(limit, end - start);
      if (!tile.special)
        for (let v = 3; v < count; v += 3) {
          if (tideGroup(output[(start + v) * 11 + 10]) !== special) {
            count = v;
            break;
          }
        }
      let x0 = Infinity,
        y0 = Infinity,
        z0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity,
        z1 = -Infinity,
        push = 0;
      const stop = (start + count) * 11;
      for (let i = start * 11; i < stop; i += 11) {
        const x = output[i],
          y = output[i + 1],
          z = output[i + 2],
          id = output[i + 10],
          sway = Math.abs(output[i + 9]);
        let dx = 0.96 * sway,
          dy = 0,
          dz = 0,
          px = x,
          py = y;
        if (id === 2 && y < 2.6)
          push = Math.max(push, Math.min(0.7, sway * 10));
        if (id === 20) {
          // The orrery rotates in XY about [0, 11, -24].
          px = 0;
          py = 11;
          dy = Math.hypot(x, y - 11);
          dx += dy;
        } else if (id >= 7) {
          dy = verticalMotion(id);
          if (id === 25) {
            dz = 0.15;
          }
        }
        x0 = Math.min(x0, px - dx - dz);
        x1 = Math.max(x1, px + dx + dz);
        y0 = Math.min(y0, py - dy);
        y1 = Math.max(y1, py + dy);
        z0 = Math.min(z0, z - dz);
        z1 = Math.max(z1, z + dz);
      }
      clusters.push({
        special,
        first: start,
        count,
        x0,
        y0,
        z0,
        x1,
        y1,
        z1,
        push,
      });
      start += count;
    }
  }
  return { data: output, clusters };
}

// bridge is a vertex count. WEBGL_multi_draw can use a smaller gap
// because separated index ranges share a single JavaScript call.
export function visibleRanges(
  clusters,
  eye,
  mat,
  fov,
  flip,
  flight,
  mask,
  pearls = 0,
  bridge = 576,
) {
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
    if (c.special && hidden(c.special, mask, pearls)) {
      // Never merge through an inactive object.
      last = undefined;
      continue;
    }
    if (c.special !== 10) {
      // Reflected fragments below the waterline are discarded by EDEN.
      if (flip < 0 && c.y1 < -0.002) continue;
      let x0 = c.x0 - eye[0],
        x1 = c.x1 - eye[0],
        z0 = c.z0 - eye[2],
        z1 = c.z1 - eye[2];
      const y0 = (flip < 0 ? -c.y1 : c.y0) - eye[1];
      const y1 = (flip < 0 ? -Math.max(-0.002, c.y0) : c.y1) - eye[1];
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
    if (last && c.first - last.first - last.count <= bridge)
      last.count = c.first + c.count - last.first;
    else ranges.push((last = { first: c.first, count: c.count }));
  }
  return ranges;
}
