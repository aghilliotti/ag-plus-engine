// AGP1. A fixed header followed by packed, aligned attributes and triangle
// indices. On little-endian hosts the loader keeps just the response buffer.
const magic = 0x31504741;
const littleEndian = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
const attributes = [
  ["positions", 3, 0],
  ["normals", 3, 1],
  ["uvs", 2, 2],
  ["tangents", 4, 4],
];

function validate(mesh) {
  const count = mesh.positions?.length / 3;
  if (!Number.isInteger(count) || count <= 0)
    throw RangeError("Invalid page vertex count");
  for (const [key, stride] of attributes) {
    const array = mesh[key];
    if (array === undefined) continue;
    if (
      !(array instanceof Float32Array) ||
      array.length !== count * stride ||
      !array.every(Number.isFinite)
    )
      throw RangeError("Invalid page " + key);
    if (key === "tangents")
      for (let i = 0; i < array.length; i += 4)
        if (
          Math.abs(Math.hypot(array[i], array[i + 1], array[i + 2]) - 1) >
            0.001 ||
          Math.abs(array[i + 3]) !== 1
        )
          throw RangeError("Invalid page tangent frame");
  }
  const { indices } = mesh;
  if (
    !(indices instanceof Uint16Array || indices instanceof Uint32Array) ||
    !indices.length ||
    indices.length % 3 ||
    !indices.every((i) => i < count)
  )
    throw RangeError("Invalid page indices");
}

function layout(vertices, indices, flags) {
  const fields = attributes
    .filter(([, , bit]) => !bit || flags & bit)
    .map(([name, stride]) => [name, Float32Array, vertices * stride]);
  fields.push(["indices", flags & 8 ? Uint32Array : Uint16Array, indices]);
  const bytes = fields.reduce(
    (n, [, Type, length]) => n + Type.BYTES_PER_ELEMENT * length,
    16,
  );
  return { fields, bytes };
}

// DataView fallback keeps disk byte order independent of host endianness.
function transfer(buffer, fields, source) {
  const mesh = {};
  const view = new DataView(buffer);
  let offset = 16;
  for (const [key, Type, length] of fields) {
    if (littleEndian) {
      mesh[key] = new Type(buffer, offset, length);
      if (source) mesh[key].set(source[key]);
      offset += Type.BYTES_PER_ELEMENT * length;
    } else {
      const kind =
        Type === Float32Array
          ? "Float32"
          : Type === Uint16Array
            ? "Uint16"
            : "Uint32";
      if (!source) mesh[key] = new Type(length);
      for (let i = 0; i < length; i++, offset += Type.BYTES_PER_ELEMENT) {
        if (source) view["set" + kind](offset, source[key][i], true);
        else mesh[key][i] = view["get" + kind](offset, true);
      }
    }
  }
  return mesh;
}

export function encodeMeshPage(mesh) {
  validate(mesh);
  const vertices = mesh.positions.length / 3,
    indices = mesh.indices.length;
  let flags = mesh.indices instanceof Uint32Array ? 8 : 0;
  for (const [key, , bit] of attributes) if (mesh[key]) flags |= bit;
  const { fields, bytes } = layout(vertices, indices, flags);
  const buffer = new ArrayBuffer(bytes);
  const header = new DataView(buffer);
  [magic, vertices, indices, flags].forEach((value, i) =>
    header.setUint32(i * 4, value, true),
  );
  transfer(buffer, fields, mesh);
  return buffer;
}

export function decodeMeshPage(data) {
  // Buffers from fs.readFile may be small slices of a much larger allocation.
  const buffer = ArrayBuffer.isView(data)
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice()
        .buffer
    : data;
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < 16)
    throw RangeError("Missing mesh page header");
  const header = new DataView(buffer);
  const flags = header.getUint32(12, true);
  if (header.getUint32(0, true) !== magic || flags > 15)
    throw RangeError("Unsupported mesh page format");
  const { fields, bytes } = layout(
    header.getUint32(4, true),
    header.getUint32(8, true),
    flags,
  );
  if (bytes !== buffer.byteLength) throw RangeError("Invalid mesh page length");
  const mesh = transfer(buffer, fields);
  validate(mesh);
  return mesh;
}

// FNV-1a catches stale files and accidental corruption, not malicious changes.
function checksum(buffer) {
  let hash = 0x811c9dc5;
  for (const b of new Uint8Array(buffer))
    hash = Math.imul(hash ^ b, 0x01000193);
  return hash >>> 0;
}

export function createPageLoader(
  baseURL,
  { material, fetch: request = globalThis.fetch } = {},
) {
  const base = new URL(baseURL, globalThis.location?.href);
  return async (page, signal) => {
    signal?.throwIfAborted();
    if (!page.url) throw TypeError("Missing mesh page URL");
    const response = await request(new URL(page.url, base), { signal });
    if (!response.ok)
      throw Error("Mesh page " + page.id + " HTTP " + response.status);
    const data = await response.arrayBuffer();
    signal?.throwIfAborted();
    if (data.byteLength !== page.bytes)
      throw RangeError("Mesh page byte count mismatch");
    if (page.checksum !== undefined && checksum(data) !== page.checksum)
      throw Error("Mesh page checksum mismatch");
    return { mesh: decodeMeshPage(data), material };
  };
}

function coordinates(center, size, n) {
  const values = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) {
    values[i] = center + size * (i / n - 0.5);
    if (!Number.isFinite(values[i]) || (i && values[i] <= values[i - 1]))
      throw RangeError("Heightfield coordinates exceed float32 precision");
  }
  return values;
}

// Compare every fine sample to its actual coarse triangle (a-d diagonal).
// Include descendant extrema, even when peaks disappear from the coarse mesh.
function measure(grid, tile) {
  const { stride, heights, cells, xs, zs } = grid;
  const { x, z, step } = tile;
  const span = cells * step;
  let low = Infinity,
    high = -Infinity,
    error = 0,
    edge = 0;
  for (let j = 0; j <= span; j++) {
    const z0 = z + j - (j % step);
    const v = j % step ? (zs[z + j] - zs[z0]) / (zs[z0 + step] - zs[z0]) : 0;
    for (let i = 0; i <= span; i++) {
      const index = (z + j) * stride + x + i;
      const h = heights[index];
      low = Math.min(low, h);
      high = Math.max(high, h);
      const x0 = x + i - (i % step);
      const u = i % step ? (xs[x + i] - xs[x0]) / (xs[x0 + step] - xs[x0]) : 0;
      if (!u && !v) continue;
      const origin = index - (i % step) - (j % step) * stride;
      const a = heights[origin],
        row = step * stride;
      // At the far edges one weight vanishes. Avoid reading past the lattice.
      const estimate =
        a +
        (u > v
          ? (u - v) * (heights[origin + step] - a)
          : (v - u) * (heights[origin + row] - a)) +
        (u && v ? Math.min(u, v) * (heights[origin + row + step] - a) : 0);
      const diff = Math.abs(h - estimate);
      error = Math.max(error, diff);
      if (!i || !j || i === span || j === span) edge = Math.max(edge, diff);
    }
  }
  return { low, high, error, edge };
}

function tileMesh(grid, tile, skirt) {
  const { stride, heights, cells, xs, zs } = grid;
  const width = cells + 1,
    surface = width * width;
  const count = surface + (skirt ? 4 * cells : 0);
  const positions = new Float32Array(count * 3),
    normals = new Float32Array(count * 3),
    uvs = new Float32Array(count * 2);
  const Index = count <= 65536 ? Uint16Array : Uint32Array;
  const quads = cells * cells + (skirt ? 4 * cells : 0);
  const indices = new Index(6 * quads);
  let cursor = 0;
  function quad(a, b, c, d) {
    indices[cursor++] = a;
    indices[cursor++] = c;
    indices[cursor++] = d;
    indices[cursor++] = a;
    indices[cursor++] = d;
    indices[cursor++] = b;
  }
  const n = stride - 1;
  for (let j = 0; j < width; j++)
    for (let i = 0; i < width; i++) {
      const k = j * width + i;
      const x = tile.x + i * tile.step,
        z = tile.z + j * tile.step;
      positions.set([xs[x], heights[z * stride + x], zs[z]], 3 * k);
      uvs.set([x / n, z / n], 2 * k);
      // A global finite difference stencil gives coincident vertices identical
      // normals even across unequal LODs and independent page downloads.
      const l = Math.max(x - 1, 0),
        r = Math.min(x + 1, n),
        t = Math.max(z - 1, 0),
        b = Math.min(z + 1, n);
      const nx =
        (heights[z * stride + l] - heights[z * stride + r]) / (xs[r] - xs[l]);
      const nz =
        (heights[t * stride + x] - heights[b * stride + x]) / (zs[b] - zs[t]);
      const length = Math.hypot(nx, 1, nz);
      normals.set([nx / length, 1 / length, nz / length], 3 * k);
      if (i && j) quad(k - width - 1, k - width, k - 1, k);
    }
  if (skirt) {
    const perimeter = [];
    for (let i = 0; i < cells; i++) perimeter.push(i);
    for (let j = 0; j < cells; j++) perimeter.push(j * width + cells);
    for (let i = 0; i < cells; i++) perimeter.push(surface - 1 - i);
    for (let j = 0; j < cells; j++) perimeter.push((cells - j) * width);
    for (let i = 0; i < perimeter.length; i++) {
      const a = perimeter[i],
        k = surface + i,
        next = (i + 1) % perimeter.length;
      positions.set(positions.subarray(3 * a, 3 * a + 3), 3 * k);
      positions[3 * k + 1] -= skirt;
      normals.set(normals.subarray(3 * a, 3 * a + 3), 3 * k);
      uvs.set(uvs.subarray(2 * a, 2 * a + 2), 2 * k);
      quad(a, k, perimeter[next], surface + next);
    }
  }
  return { positions, normals, indices, uvs };
}

export function bakeHeightfield({
  height,
  size = 100,
  center = [0, 0],
  levels = 3,
  cells = 16,
  skirt,
}) {
  if (typeof height !== "function")
    throw TypeError("Expected a height function");
  if (
    !Number.isFinite(size) ||
    size <= 0 ||
    center?.length !== 2 ||
    !Number.isFinite(center[0]) ||
    !Number.isFinite(center[1]) ||
    (skirt !== undefined && (!Number.isFinite(skirt) || skirt < 0))
  )
    throw RangeError("Invalid heightfield size, center or skirt");
  if (
    !Number.isInteger(levels) ||
    levels < 1 ||
    levels > 9 ||
    !Number.isInteger(cells) ||
    cells < 1 ||
    cells * 2 ** (levels - 1) > 4096
  )
    throw RangeError("Invalid heightfield levels or cells");
  const rootStep = 2 ** (levels - 1),
    n = cells * rootStep,
    stride = n + 1;
  const xs = coordinates(center[0], size, n),
    zs = coordinates(center[1], size, n);
  const heights = new Float32Array(stride * stride);
  for (let z = 0; z <= n; z++)
    for (let x = 0; x <= n; x++) {
      const h = height(xs[x], zs[z]);
      if (!Number.isFinite(h) || !Number.isFinite(Math.fround(h)))
        throw RangeError("Invalid height at " + x + "," + z);
      heights[z * stride + x] = h;
    }
  const grid = { stride, heights, cells, xs, zs };
  const tiles = [];
  let edgeError = 0;
  function visit(level, x, z, step, parent) {
    const id = level + "-" + x / (step * cells) + "-" + z / (step * cells);
    const tile = { id, parent, x, z, step };
    Object.assign(tile, measure(grid, tile));
    tiles.push(tile);
    if (level > 0) edgeError = Math.max(edgeError, tile.edge);
    if (step > 1) {
      const half = (cells * step) / 2;
      for (const dz of [0, half])
        for (const dx of [0, half]) {
          const child = visit(level + 1, x + dx, z + dz, step / 2, id);
          tile.error = Math.max(tile.error, child.error);
        }
    }
    return tile;
  }
  visit(0, 0, 0, rootStep, null);
  // Two independently simplified edges can deviate in opposite directions.
  skirt ??= 2 * edgeError + (size / n) * 0.05;
  const pages = [],
    files = new Map();
  for (const tile of tiles) {
    const { id, parent, x, z, step, error, low, high } = tile;
    const span = cells * step;
    const bottom = Math.fround(low - skirt);
    const center = [
      (xs[x] + xs[x + span]) / 2,
      (bottom + high) / 2,
      (zs[z] + zs[z + span]) / 2,
    ];
    const radius =
      Math.hypot(xs[x + span] - xs[x], high - bottom, zs[z + span] - zs[z]) / 2;
    if (
      !Number.isFinite(Math.fround(radius)) ||
      !Number.isFinite(Math.fround(error))
    )
      throw RangeError("Heightfield radius or error exceeds float32 range");
    const buffer = encodeMeshPage(tileMesh(grid, tile, skirt));
    const url = id + ".agp";
    files.set(url, buffer);
    pages.push({
      id,
      parent,
      center,
      radius,
      error,
      url,
      bytes: buffer.byteLength,
      checksum: checksum(buffer),
    });
  }
  return { pages, files };
}
