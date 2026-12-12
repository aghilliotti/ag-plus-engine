import { view } from "./stage.js";

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function vector(v, label) {
  if (
    (!Array.isArray(v) && !ArrayBuffer.isView(v)) ||
    v.length !== 3 ||
    ![v[0], v[1], v[2]].every(Number.isFinite)
  )
    throw TypeError(label + " must be three finite numbers");
}
function unit(v) {
  const length = Math.hypot(...v);
  if (!length || !Number.isFinite(length))
    throw RangeError("Invalid direction");
  return [v[0] / length, v[1] / length, v[2] / length];
}

/** The projection is the stage's actual matrix. Intersect the horizontal
 * and vertical clip planes through the selected screen point. */
export function cameraRay(camera, aspect, ndcX, ndcY) {
  if (!camera || typeof camera !== "object" || Array.isArray(camera))
    throw TypeError("Expected a camera");
  if (![aspect, ndcX, ndcY].every(Number.isFinite) || aspect <= 0)
    throw RangeError("Expected a positive aspect and finite coordinates");
  const { eye, m } = view(camera, aspect);
  const plane = (row, q) => [0, 4, 8].map((i) => m[i + row] - q * m[i + 3]);
  return {
    origin: eye,
    direction: unit(cross(plane(1, ndcY), plane(0, ndcX))),
  };
}

// A scene index holds instance boxes. Triangle indices are built lazily
// only for intersected meshes and shared across instances and scenes.
const sceneCache = new WeakMap(),
  meshCache = new WeakMap();
const empty = () => [
  Infinity,
  Infinity,
  Infinity,
  -Infinity,
  -Infinity,
  -Infinity,
];
function bounds(mesh) {
  let data = meshCache.get(mesh);
  if (data && data.revision === mesh.revision) return data;
  const box = empty(),
    p = mesh.positions;
  for (let i = 0; i < p.length; i += 3)
    for (let k = 0; k < 3; k++) {
      box[k] = Math.min(box[k], p[i + k]);
      box[k + 3] = Math.max(box[k + 3], p[i + k]);
    }
  data = { box, revision: mesh.revision };
  meshCache.set(mesh, data);
  return data;
}
function worldBounds(item, out, a) {
  const b = bounds(item.mesh).box,
    m = item.matrix;
  for (let k = 0; k < 3; k++) {
    let lo = m[12 + k],
      hi = lo;
    for (let j = 0; j < 3; j++) {
      const c = m[j * 4 + k],
        u = c * b[j],
        v = c * b[j + 3];
      lo += Math.min(u, v);
      hi += Math.max(u, v);
    }
    out[a + k] = lo;
    out[a + k + 3] = hi;
  }
}
function triangles({ positions: p, indices: i }) {
  return index(i.length / 3, (t, out, a) => {
    const x = i[t * 3] * 3,
      y = i[t * 3 + 1] * 3,
      z = i[t * 3 + 2] * 3;
    for (let j = 0; j < 3; j++) {
      out[a + j] = Math.min(p[x + j], p[y + j], p[z + j]);
      out[a + j + 3] = Math.max(p[x + j], p[y + j], p[z + j]);
    }
  });
}

function index(count, write) {
  const boxes = new Float64Array(count * 6),
    order = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    write(i, boxes, 6 * i);
    order[i] = i;
  }
  function build(start, end) {
    const box = empty();
    for (let i = start; i < end; i++) {
      const a = 6 * order[i];
      for (let k = 0; k < 3; k++) {
        box[k] = Math.min(box[k], boxes[a + k]);
        box[k + 3] = Math.max(box[k + 3], boxes[a + k + 3]);
      }
    }
    if (end - start <= 6) return { box, start, end };
    let axis = 0;
    for (let k = 1; k < 3; k++)
      if (box[k + 3] - box[k] > box[axis + 3] - box[axis]) axis = k;
    const center = box[axis] + box[axis + 3];
    let mid = start;
    for (let i = start; i < end; i++) {
      const a = 6 * order[i] + axis;
      if (boxes[a] + boxes[a + 3] < center) {
        const tmp = order[i];
        order[i] = order[mid];
        order[mid++] = tmp;
      }
    }
    // Bound depth even for coincident triangles or very skewed extents.
    if (Math.min(mid - start, end - mid) < (end - start) / 8)
      mid = start + Math.floor((end - start) / 2);
    return { box, left: build(start, mid), right: build(mid, end) };
  }
  return { root: build(0, count), order };
}

// Slab interval in world-distance units, including parallel rays on a face.
function entry(b, o, d) {
  let lo = 0,
    hi = Infinity;
  for (let k = 0; k < 3; k++) {
    if (!d[k]) {
      if (o[k] < b[k] || o[k] > b[k + 3]) return Infinity;
      continue;
    }
    const x = (b[k] - o[k]) / d[k],
      y = (b[k + 3] - o[k]) / d[k];
    lo = Math.max(lo, Math.min(x, y));
    hi = Math.min(hi, Math.max(x, y));
    if (lo > hi) return Infinity;
  }
  return lo;
}
function traverse(tree, o, d, ray, visit) {
  function walk(node, t) {
    if (t === Infinity || t > ray.limit) return;
    if (!node.left) {
      for (let i = node.start; i < node.end; i++) visit(tree.order[i]);
      return;
    }
    const a = entry(node.left.box, o, d),
      b = entry(node.right.box, o, d);
    if (a <= b) {
      walk(node.left, a);
      walk(node.right, b);
    } else {
      walk(node.right, b);
      walk(node.left, a);
    }
  }
  walk(tree.root, entry(tree.root.box, o, d));
}

function intersect({ mesh, matrix: m, material, id }, origin, direction, ray) {
  const columns = [0, 4, 8].map((i) => [m[i], m[i + 1], m[i + 2]]);
  const [x, y, z] = columns;
  const rows = [cross(y, z), cross(z, x), cross(x, y)];
  const det = dot(x, rows[0]);
  const offset = [origin[0] - m[12], origin[1] - m[13], origin[2] - m[14]];
  const o = rows.map((r) => dot(r, offset) / det);
  // Keep the inverse-transformed direction unnormalized. The triangle
  // parameter then measures world distance even under scale and shear.
  const d = rows.map((r) => dot(r, direction) / det);
  const data = bounds(mesh);
  const near = entry(data.box, o, d);
  if (near === Infinity || near > ray.limit) return;
  data.tree ??= triangles(mesh);
  const { positions: p, indices, normals, uvs } = mesh;
  traverse(data.tree, o, d, ray, (t) => {
    const a = indices[t * 3],
      b = indices[t * 3 + 1],
      c = indices[t * 3 + 2];
    const i = a * 3,
      j = b * 3,
      k = c * 3;
    const e = [p[j] - p[i], p[j + 1] - p[i + 1], p[j + 2] - p[i + 2]];
    const f = [p[k] - p[i], p[k + 1] - p[i + 1], p[k + 2] - p[i + 2]];
    const h = cross(d, f),
      div = dot(e, h);
    if (div === 0 || (!material.doubleSided && div < 0)) return;
    const s = [o[0] - p[i], o[1] - p[i + 1], o[2] - p[i + 2]];
    const u = dot(s, h) / div;
    if (u < 0 || u > 1) return;
    const q = cross(s, e),
      v = dot(d, q) / div;
    if (v < 0 || u + v > 1) return;
    const distance = dot(f, q) / div;
    if (distance < 0 || distance > ray.limit || !Number.isFinite(distance))
      return;
    const w = 1 - u - v;
    const blend = (values, n) =>
      Array.from(
        { length: n },
        (_, l) =>
          w * values[a * n + l] + u * values[b * n + l] + v * values[c * n + l],
      );
    let n = normals && blend(normals, 3);
    if (!n || !Math.hypot(...n)) n = cross(e, f);
    const sign = div < 0 ? -1 : 1;
    const normal = unit(
      [0, 1, 2].map(
        (l) =>
          ((n[0] * rows[0][l] + n[1] * rows[1][l] + n[2] * rows[2][l]) * sign) /
          det,
      ),
    );
    ray.limit = distance;
    ray.hit = {
      id,
      triangle: t,
      distance,
      point: [0, 1, 2].map((l) => origin[l] + distance * direction[l]),
      normal,
      uv: uvs ? blend(uvs, 2) : null,
      barycentric: [w, u, v],
    };
  });
}

export function pick(scene, origin, direction, maxDistance = Infinity) {
  if (!scene || typeof scene.update !== "function")
    throw TypeError("Expected a Scene");
  vector(origin, "origin");
  vector(direction, "direction");
  if (!(
    maxDistance === Infinity ||
    (Number.isFinite(maxDistance) && maxDistance >= 0)
  ))
    throw RangeError("Expected nonnegative maxDistance");
  direction = unit(direction);
  const items = scene.update();
  if (!items.length) {
    sceneCache.delete(scene);
    return null;
  }
  let tree = sceneCache.get(scene);
  if (
    !tree ||
    scene.revision === undefined ||
    tree.revision !== scene.revision ||
    tree.dynamic.some(([mesh, revision]) => mesh.revision !== revision)
  ) {
    tree = index(items.length, (i, out, a) => worldBounds(items[i], out, a));
    tree.revision = scene.revision;
    // Most scenes have no mutable geometry. Check only the bounded set of
    // deforming meshes on subsequent queries between topology edits.
    const dynamic = new Map();
    for (const { mesh } of items)
      if (mesh.revision !== undefined) dynamic.set(mesh, mesh.revision);
    tree.dynamic = Array.from(dynamic);
    sceneCache.set(scene, tree);
  }
  const ray = { limit: maxDistance, hit: null };
  traverse(tree, origin, direction, ray, (i) =>
    intersect(items[i], origin, direction, ray),
  );
  return ray.hit;
}

// Frame the current visible pose, including deformation. A sphere enclosing
// all world AABBs allows arbitrary view directions and portrait aspect ratios.
export function fitCamera(
  scene,
  {
    aspect = 1,
    fov = Math.PI / 3,
    padding = 1.1,
    direction = [0, 0.2, 1],
    up = [0, 1, 0],
  } = {},
) {
  if (
    !Number.isFinite(aspect) ||
    aspect <= 0 ||
    !Number.isFinite(padding) ||
    padding < 1 ||
    !Number.isFinite(fov) ||
    fov <= 0 ||
    fov >= Math.PI
  )
    throw RangeError("Invalid camera fit settings");
  vector(direction, "direction");
  vector(up, "up");
  const axis = unit(direction);
  const items = scene.update();
  if (!items.length) throw RangeError("No visible geometry to frame");
  const limits = empty(),
    box = new Float64Array(6);
  for (const item of items) {
    worldBounds(item, box, 0);
    for (let i = 0; i < 3; i++) {
      limits[i] = Math.min(limits[i], box[i]);
      limits[i + 3] = Math.max(limits[i + 3], box[i + 3]);
    }
  }
  const target = [0, 1, 2].map((i) => (limits[i + 3] + limits[i]) / 2);
  const radius = Math.max(
    1e-6,
    Math.hypot(...target.map((x, i) => x - limits[i])),
  );
  const angle = Math.atan(Math.tan(fov * 0.5) * Math.min(aspect, 1));
  const distance = (radius * padding) / Math.sin(angle);
  const camera = {
    eye: target.map((x, i) => x + axis[i] * distance),
    target,
    up: Array.from(up),
    fov,
    near: Math.max(radius * 1e-5, (distance - radius) * 0.5),
    far: distance + radius * 1.2,
  };
  view(camera, aspect);
  return camera;
}
