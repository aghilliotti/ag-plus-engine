import { prepareLights } from "./lights.js";
import { view } from "./stage.js";
import { Scene, boxGeometry, sphereGeometry } from "./scene.js";
import { PhysicsWorld } from "./physics.js";

function check(ok, path, reason) {
  if (ok) return;
  const error = new TypeError(path + " " + reason);
  error.path = path;
  throw error;
}
function fields(value, path, keys) {
  check(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      [null, Object.prototype].includes(Object.getPrototypeOf(value)),
    path,
    "must be an object",
  );
  for (const key of Object.keys(value))
    check(keys.includes(key), path + "." + key, "is unknown");
}
function vector(v, path, min = -Infinity, max = Infinity) {
  check(
    Array.isArray(v) &&
      v.length === 3 &&
      Array.from(v).every(
        (n) =>
          Number.isFinite(n) &&
          Number.isFinite(Math.fround(n)) &&
          n >= min &&
          n <= max,
      ),
    path,
    "must contain three valid components",
  );
  return [...v];
}
function id(v, path) {
  check(
    typeof v === "string" && v.trim().length > 0 && v.length <= 128,
    path,
    "must be a nonempty ID up to 128 characters",
  );
  return v;
}
function reference(map, key, path) {
  check(map.has(key), path, "references an unknown ID");
  return map.get(key);
}
function table(rows, key, limit, create) {
  const path = "$." + key;
  const out = new Map();
  check(
    Array.isArray(rows) && rows.length <= limit,
    path,
    "must be an array of at most " + limit + " items",
  );
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i],
      at = path + "[" + i + "]";
    const name = id(row?.id, at + ".id");
    check(!out.has(name), at + ".id", "is duplicated");
    out.set(name, create(row, at));
  }
  return out;
}
function validateCamera(camera) {
  fields(camera, "$.camera", ["eye", "target", "up", "near", "far", "fov"]);
  const eye = vector(
    camera.eye === undefined ? [0, 2, 6] : camera.eye,
    "$.camera.eye",
  );
  const target = vector(
    camera.target === undefined ? [0, 0, 0] : camera.target,
    "$.camera.target",
  );
  const up = vector(
    camera.up === undefined ? [0, 1, 0] : camera.up,
    "$.camera.up",
  );
  const [x, y, z] = eye.map((v, i) => v - target[i]);
  check(Math.hypot(x, y, z) > 1e-6, "$.camera.eye", "must differ from target");
  check(
    Math.hypot(
      y * up[2] - z * up[1],
      z * up[0] - x * up[2],
      x * up[1] - y * up[0],
    ) > 1e-6,
    "$.camera.up",
    "must be independent of view direction",
  );
  const { near = 0.05, far = 500, fov = Math.PI / 3 } = camera;
  check(Number.isFinite(near) && near > 0, "$.camera.near", "must be positive");
  check(
    Number.isFinite(far) && far > near,
    "$.camera.far",
    "must be beyond near",
  );
  check(
    Number.isFinite(fov) && fov > 0 && fov < Math.PI,
    "$.camera.fov",
    "must be in (0, pi) radians",
  );
  const validated = { eye, target, up, near, far, fov };
  try {
    view(validated, 1);
  } catch (error) {
    check(false, "$.camera", error.message);
  }
  return validated;
}

// Resolve a portable scene once. Authoring references use IDs, while renderer
// batches use object identity. Material and geometry data stay shared.
export function compileScene(doc) {
  fields(doc, "$", [
    "format",
    "meshes",
    "materials",
    "nodes",
    "camera",
    "lights",
  ]);
  check(doc.format === "ag-scene-1", "$.format", "must be ag-scene-1");
  const camera = validateCamera(doc.camera === undefined ? {} : doc.camera);
  let vertexBudget = 2_000_000;
  const meshes = table(doc.meshes, "meshes", 4096, (m, path) => {
    if (m.type === "box") {
      fields(m, path, ["id", "type", "size"]);
      const size = vector(
        m.size === undefined ? [1, 1, 1] : m.size,
        path + ".size",
        1e-6,
      );
      check((vertexBudget -= 24) >= 0, path, "exceeds geometry budget");
      return boxGeometry(...size);
    }
    check(m.type === "sphere", path + ".type", "must be box or sphere");
    fields(m, path, ["id", "type", "radius", "segments"]);
    const { radius = 1, segments = 32 } = m;
    check(
      Number.isFinite(radius) &&
        radius >= 1e-6 &&
        Number.isFinite(Math.fround(radius)),
      path + ".radius",
      "must be positive",
    );
    check(
      Number.isInteger(segments) && segments >= 4 && segments <= 128,
      path + ".segments",
      "must be an integer in [4,128]",
    );
    check(
      (vertexBudget -= (segments + 1) ** 2) >= 0,
      path,
      "exceeds geometry budget",
    );
    return sphereGeometry(radius, segments);
  });
  const materials = table(
    doc.materials === undefined ? [] : doc.materials,
    "materials",
    4096,
    (m, path) => {
      fields(m, path, [
        "id",
        "color",
        "metallic",
        "roughness",
        "emissive",
        "doubleSided",
        "alphaMode",
        "opacity",
        "alphaCutoff",
      ]);
      const { id: _, ...copy } = m;
      if (m.color !== undefined)
        copy.color = vector(m.color, path + ".color", 0, 1);
      if (m.emissive !== undefined)
        copy.emissive = vector(m.emissive, path + ".emissive", 0);
      for (const k of ["roughness", "metallic", "opacity", "alphaCutoff"])
        if (m[k] !== undefined)
          check(
            Number.isFinite(m[k]) && m[k] >= 0 && m[k] <= 1,
            path + "." + k,
            "must be in [0,1]",
          );
      if (m.alphaMode !== undefined)
        check(
          ["OPAQUE", "MASK", "BLEND"].includes(m.alphaMode),
          path + ".alphaMode",
          "must be OPAQUE, MASK or BLEND",
        );
      if (m.doubleSided !== undefined)
        check(
          typeof m.doubleSided === "boolean",
          path + ".doubleSided",
          "must be boolean",
        );
      return copy;
    },
  );
  const nodes = table(doc.nodes, "nodes", 100000, (n, path) => {
    fields(n, path, [
      "id",
      "parent",
      "position",
      "rotation",
      "scale",
      "visible",
      "mesh",
      "material",
      "solid",
    ]);
    const { mesh, material, solid = false, ...spec } = n;
    check(typeof solid === "boolean", path + ".solid", "must be boolean");
    if (mesh !== undefined) spec.mesh = reference(meshes, mesh, path + ".mesh");
    if (material !== undefined)
      spec.material = reference(materials, material, path + ".material");
    if (solid) check(!!spec.mesh, path + ".mesh", "is required on solid nodes");
    return { spec, path, solid, children: [] };
  });
  const order = [];
  for (const node of nodes.values()) {
    const parent = node.spec.parent;
    if (parent == null) order.push(node);
    else reference(nodes, parent, node.path + ".parent").children.push(node);
  }
  const scene = new Scene(),
    physics = new PhysicsWorld();
  for (let i = 0; i < order.length; i++) {
    const { spec, path, children } = order[i];
    try {
      scene.add(spec);
    } catch (e) {
      check(false, path, e.message);
    }
    for (const child of children) order.push(child);
  }
  if (order.length !== nodes.size) {
    const visited = new Set(order);
    const node = Array.from(nodes.values()).find((n) => !visited.has(n));
    check(
      false,
      node.path + ".parent",
      "belongs to a cycle or its descendants",
    );
  }
  scene.update();
  const authored = doc.lights === undefined ? [] : doc.lights;
  check(
    Array.isArray(authored) && authored.length <= 16,
    "$.lights",
    "must be an array of at most 16 lights",
  );
  const lights = Array.from(authored, (light, i) => {
    const path = "$.lights[" + i + "]";
    fields(light, path, [
      "type",
      "node",
      "position",
      "direction",
      "color",
      "intensity",
      "range",
      "innerConeAngle",
      "outerConeAngle",
    ]);
    if (light.node !== undefined) reference(nodes, light.node, path + ".node");
    const copy = { ...light };
    for (const key of ["position", "direction", "color"])
      if (light[key] !== undefined)
        copy[key] = vector(light[key], path + "." + key);
    try {
      prepareLights([copy]);
    } catch (error) {
      check(false, path, error.message);
    }
    return copy;
  });
  const solids = order.filter((n) => n.solid).map((n) => n.spec.id);
  const sizes = new WeakMap();
  function rebuildColliders() {
    const boxes = [];
    for (const id of solids) {
      if (!scene.has(id)) continue;
      const { mesh } = scene.get(id);
      if (!mesh) continue;
      const m = scene.worldMatrix(id);
      let bounds = sizes.get(mesh);
      if (!bounds) {
        const lo = [Infinity, Infinity, Infinity],
          hi = [-Infinity, -Infinity, -Infinity];
        mesh.positions.forEach((v, i) => {
          const j = i % 3;
          lo[j] = Math.min(lo[j], v);
          hi[j] = Math.max(hi[j], v);
        });
        bounds = {
          center: lo.map((v, i) => (v + hi[i]) / 2),
          half: lo.map((v, i) => (hi[i] - v) / 2),
        };
        sizes.set(mesh, bounds);
      }
      const { center, half } = bounds;
      const min = [],
        max = [];
      for (let j = 0; j < 3; j++) {
        const c =
          m[12 + j] +
          m[j] * center[0] +
          m[j + 4] * center[1] +
          m[j + 8] * center[2];
        const e =
          Math.abs(m[j]) * half[0] +
          Math.abs(m[j + 4]) * half[1] +
          Math.abs(m[j + 8]) * half[2];
        min.push(c - e);
        max.push(c + e);
        check(
          Number.isFinite(min[j]) && Number.isFinite(max[j]) && min[j] < max[j],
          nodes.get(id).path,
          "has unrepresentable collision bounds",
        );
      }
      boxes.push({ id, min, max });
    }
    // Commit only after validating every replacement box.
    physics.clear();
    for (const box of boxes) physics.add(box);
  }
  rebuildColliders();
  return { scene, physics, camera, lights, rebuildColliders };
}
