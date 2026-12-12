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
const leafSize = 6;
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
  return index(
    i.length / 3,
    (t, out, a) => {
      const x = i[t * 3] * 3,
        y = i[t * 3 + 1] * 3,
        z = i[t * 3 + 2] * 3;
      for (let j = 0; j < 3; j++) {
        out[a + j] = Math.min(p[x + j], p[y + j], p[z + j]);
        out[a + j + 3] = Math.max(p[x + j], p[y + j], p[z + j]);
      }
    },
    Float32Array,
  );
}

// Triangle extrema are existing float32 coordinates. Keep full double
// precision for world bounds calculated from instance transforms.
function index(count, write, Storage = Float64Array) {
  // Split only the branches reached by a ray. Child order is identical to
  // eager construction, including the fallback for coincident bounds.
  // Drop the temporary boxes when all primitives have reached leaves.
  let pending = count;
  let boxes = new Storage(count * 6);
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    write(i, boxes, 6 * i);
    order[i] = i;
  }
  function build(start, end) {
    let x = Infinity,
      y = Infinity,
      z = Infinity,
      X = -Infinity,
      Y = -Infinity,
      Z = -Infinity;
    for (let i = start; i < end; i++) {
      const a = 6 * order[i];
      x = Math.min(x, boxes[a]);
      y = Math.min(y, boxes[a + 1]);
      z = Math.min(z, boxes[a + 2]);
      X = Math.max(X, boxes[a + 3]);
      Y = Math.max(Y, boxes[a + 4]);
      Z = Math.max(Z, boxes[a + 5]);
    }
    const box = [x, y, z, X, Y, Z];
    if (end - start <= leafSize) {
      pending -= end - start;
      if (!pending) boxes = null;
      return { box, start, end };
    }
    return { box, start, end, left: null, right: null };
  }
  function split(node) {
    const { box, start, end } = node;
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
    node.left = build(start, mid);
    node.right = build(mid, end);
  }
  return { root: build(0, count), order, split };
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
    if (!node.left && node.end - node.start > leafSize) tree.split(node);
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

// Cache cofactors per visited instance for this scene revision. Divide after
// the dot product to preserve rounding on edges and inclusive distance limits.
function inverse(m) {
  const x = [m[0], m[1], m[2]],
    y = [m[4], m[5], m[6]],
    z = [m[8], m[9], m[10]];
  const a = cross(y, z),
    b = cross(z, x),
    c = cross(x, y);
  return [...a, ...b, ...c, dot(x, a)];
}

function intersect(item, rows, origin, direction, ray) {
  const { mesh, matrix: m, material } = item;
  const x = origin[0] - m[12],
    y = origin[1] - m[13],
    z = origin[2] - m[14];
  const o = ray.o,
    d = ray.d;
  // Keep d unnormalized so triangle distances stay in world units.
  for (let i = 0; i < 3; i++) {
    const a = rows[i * 3],
      b = rows[i * 3 + 1],
      c = rows[i * 3 + 2];
    o[i] = (a * x + b * y + c * z) / rows[9];
    d[i] = (a * direction[0] + b * direction[1] + c * direction[2]) / rows[9];
  }
  const data = bounds(mesh);
  const near = entry(data.box, o, d);
  if (near === Infinity || near > ray.limit) return;
  const { positions: p, indices } = mesh;
  // Keep candidate tests scalar. Interpolate attributes only for the final
  // winner, including the last equal-distance hit in traversal order.
  function test(t) {
    const i = indices[t * 3] * 3,
      j = indices[t * 3 + 1] * 3,
      k = indices[t * 3 + 2] * 3;
    const ex = p[j] - p[i],
      ey = p[j + 1] - p[i + 1],
      ez = p[j + 2] - p[i + 2];
    const fx = p[k] - p[i],
      fy = p[k + 1] - p[i + 1],
      fz = p[k + 2] - p[i + 2];
    const hx = d[1] * fz - d[2] * fy,
      hy = d[2] * fx - d[0] * fz,
      hz = d[0] * fy - d[1] * fx;
    const div = ex * hx + ey * hy + ez * hz;
    if (div === 0 || (!material.doubleSided && div < 0)) return;
    const sx = o[0] - p[i],
      sy = o[1] - p[i + 1],
      sz = o[2] - p[i + 2];
    const u = (sx * hx + sy * hy + sz * hz) / div;
    if (u < 0 || u > 1) return;
    const qx = sy * ez - sz * ey,
      qy = sz * ex - sx * ez,
      qz = sx * ey - sy * ex;
    const v = (d[0] * qx + d[1] * qy + d[2] * qz) / div;
    if (v < 0 || u + v > 1) return;
    const distance = (fx * qx + fy * qy + fz * qz) / div;
    if (distance < 0 || distance > ray.limit || !Number.isFinite(distance))
      return;
    ray.limit = distance;
    ray.item = item;
    ray.rows = rows;
    ray.t = t;
    ray.u = u;
    ray.v = v;
    ray.sign = div < 0 ? -1 : 1;
  }
  if (indices.length <= 3 * leafSize) {
    for (let t = 0; t < indices.length / 3; t++) test(t);
  } else {
    data.tree ??= triangles(mesh);
    traverse(data.tree, o, d, ray, test);
  }
}

function hit(
  { item, rows, limit: distance, t, u, v, sign },
  origin,
  direction,
) {
  const { positions: p, indices, normals, uvs } = item.mesh;
  const a = indices[t * 3],
    b = indices[t * 3 + 1],
    c = indices[t * 3 + 2],
    w = 1 - u - v;
  function blend(values, n, l) {
    return (
      w * values[a * n + l] + u * values[b * n + l] + v * values[c * n + l]
    );
  }
  let normal = normals && [
    blend(normals, 3, 0),
    blend(normals, 3, 1),
    blend(normals, 3, 2),
  ];
  if (!normal || !Math.hypot(...normal)) {
    const edge = (j) => [
      p[j] - p[a * 3],
      p[j + 1] - p[a * 3 + 1],
      p[j + 2] - p[a * 3 + 2],
    ];
    normal = cross(edge(b * 3), edge(c * 3));
  }
  const transform = (l) =>
    ((normal[0] * rows[l] + normal[1] * rows[l + 3] + normal[2] * rows[l + 6]) *
      sign) /
    rows[9];
  return {
    id: item.id,
    triangle: t,
    distance,
    point: [
      origin[0] + distance * direction[0],
      origin[1] + distance * direction[1],
      origin[2] + distance * direction[2],
    ],
    normal: unit([transform(0), transform(1), transform(2)]),
    uv: uvs ? [blend(uvs, 2, 0), blend(uvs, 2, 1)] : null,
    barycentric: [w, u, v],
  };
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
    tree.inverses = new Array(items.length);
    // Most scenes have no mutable geometry. Check only the bounded set of
    // deforming meshes on subsequent queries between topology edits.
    const dynamic = new Map();
    for (const { mesh } of items)
      if (mesh.revision !== undefined) dynamic.set(mesh, mesh.revision);
    tree.dynamic = Array.from(dynamic);
    sceneCache.set(scene, tree);
  }
  const ray = {
    limit: maxDistance,
    o: [0, 0, 0],
    d: [0, 0, 0],
    item: null,
    rows: null,
    t: 0,
    u: 0,
    v: 0,
    sign: 1,
  };
  traverse(tree, origin, direction, ray, (i) =>
    intersect(
      items[i],
      (tree.inverses[i] ??= inverse(items[i].matrix)),
      origin,
      direction,
      ray,
    ),
  );
  return ray.item ? hit(ray, origin, direction) : null;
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
