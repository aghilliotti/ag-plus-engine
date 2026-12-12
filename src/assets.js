import { Cluster } from "./landscape.js";
const fail = (message) => {
  throw new Error("GLB: " + message);
};
function uint(n) {
  if (!Number.isSafeInteger(n) || n < 0) fail("invalid integer");
  return n;
}
// Read one mesh-local primitive from a binary glTF container. No URL resolution.
export function decodeGLB(
  buffer,
  { mesh = 0, primitive = 0, material = 5 } = {},
) {
  if (
    !(buffer instanceof ArrayBuffer) ||
    buffer.byteLength < 28 ||
    buffer.byteLength > 128 * 1024 ** 2
  )
    fail("invalid file size");
  const view = new DataView(buffer);
  const word = (i) => view.getUint32(i, true);
  if (word(0) !== 0x46546c67 || word(4) !== 2 || word(8) !== view.byteLength)
    fail("expected glTF 2.0");
  const length = word(12),
    bin = 28 + length;
  if (
    word(16) !== 0x4e4f534a ||
    length % 4 ||
    bin > buffer.byteLength ||
    length > 8 * 1024 ** 2
  )
    fail("JSON chunk");
  if (word(bin - 4) !== 0x004e4942 || bin + word(bin - 8) !== buffer.byteLength)
    fail("binary chunk");
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 20, length)),
  );
  if (
    doc.asset?.version !== "2.0" ||
    doc.extensionsRequired?.length ||
    doc.buffers?.length !== 1 ||
    doc.buffers[0].uri !== undefined
  )
    fail("expected embedded uncompressed data");
  const bytes = uint(doc.buffers[0].byteLength);
  if (bytes > word(bin - 8)) fail("truncated buffer");
  const p = doc.meshes?.[uint(mesh)]?.primitives?.[uint(primitive)];
  if (!p || (p.mode ?? 4) !== 4) fail("expected a triangle primitive");
  function accessor(index, type, max) {
    const a = doc.accessors?.[uint(index)];
    if (
      !a ||
      a.type !== type ||
      a.normalized ||
      a.sparse ||
      !uint(a.count) ||
      a.count > max
    )
      fail("unsupported accessor");
    const v = doc.bufferViews?.[uint(a.bufferView)];
    if (!v || v.buffer !== 0) fail("invalid buffer view");
    const base = uint(v.byteOffset ?? 0),
      offset = uint(a.byteOffset ?? 0),
      len = uint(v.byteLength);
    const width =
      type === "VEC3"
        ? a.componentType === 5126
          ? 12
          : 0
        : { 5121: 1, 5123: 2, 5125: 4 }[a.componentType] || 0;
    const stride = uint(v.byteStride ?? width);
    if (
      !width ||
      stride < width ||
      stride > 252 ||
      base + len > bytes ||
      offset + stride * (a.count - 1) + width > len
    )
      fail("accessor out of bounds");
    return { at: bin + base + offset, stride, width, count: a.count };
  }
  const pos = accessor(p.attributes?.POSITION, "VEC3", 1000000);
  const idx =
    p.indices === undefined ? null : accessor(p.indices, "SCALAR", 3000000);
  const count = idx?.count ?? pos.count;
  if (count % 3) fail("incomplete triangle");
  const g = new Cluster();
  for (let i = 0; i < pos.count; i++) {
    const a = pos.at + i * pos.stride;
    const x = view.getFloat32(a, true),
      y = view.getFloat32(a + 4, true),
      z = view.getFloat32(a + 8, true);
    if (!Number.isFinite(x + y + z)) fail("non-finite position");
    g.point(x, y, z, material);
  }
  for (let i = 0; i < count; i++) {
    const a = idx ? idx.at + i * idx.stride : 0;
    const j = !idx
      ? i
      : idx.width === 1
        ? view.getUint8(a)
        : idx.width === 2
          ? view.getUint16(a, true)
          : word(a);
    if (j >= pos.count) fail("invalid index");
    g.i.push(j);
  }
  return g.finish();
}

// Yields one fully validated mesh per level. The caller chooses when to ask
// for more detail. Cancel a transfer with the same signal used for the fetch.
export async function* streamGLB(
  levels,
  {
    signal,
    onProgress,
    limit = 64 * 1024 ** 2,
    fetcher = fetch,
    ...options
  } = {},
) {
  if (
    !Array.isArray(levels) ||
    !levels.length ||
    !uint(limit) ||
    limit > 128 * 1024 ** 2
  )
    throw RangeError("Invalid streaming settings");
  let loaded = 0;
  for (const [level, url] of levels.entries()) {
    signal?.throwIfAborted();
    const response = await fetcher(url, { signal });
    if (!response.ok || !response.body)
      throw Error("Asset request failed (" + response.status + ")");
    const reader = response.body.getReader(),
      parts = [];
    let size = 0,
      complete = false;
    try {
      while (true) {
        signal?.throwIfAborted();
        const { done, value } = await reader.read();
        if (done) {
          complete = true;
          break;
        }
        loaded += value.byteLength;
        size += value.byteLength;
        if (loaded > limit) throw RangeError("Asset budget exceeded");
        parts.push(value);
        onProgress?.({ level, loaded, size });
      }
    } finally {
      if (!complete) await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
    signal?.throwIfAborted();
    const data = new Uint8Array(size);
    let cursor = 0;
    for (const part of parts) {
      data.set(part, cursor);
      cursor += part.length;
    }
    yield { level, loaded, mesh: decodeGLB(data.buffer, options) };
  }
}
