import { SkinBinding } from "./skin.js";

// Internal renderer entry point. CPU consumers always use update().
export const gpuPose = Symbol("gpuPose");

const fallback = Object.freeze({ color: Object.freeze([0.8, 0.8, 0.8]) });
const fields = [
  "parent",
  "position",
  "rotation",
  "scale",
  "visible",
  "mesh",
  "material",
];
const world = 1,
  visibility = 2,
  appearance = 4;

function check(ok, message) {
  if (!ok) throw new TypeError(message);
}
function object(value, label) {
  check(
    value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      !ArrayBuffer.isView(value),
    label + " must be an object",
  );
}
function finite(n) {
  return Number.isFinite(n) && Number.isFinite(Math.fround(n));
}
function isTransform(key) {
  return key === "position" || key === "rotation" || key === "scale";
}
function isVector(v, n) {
  return (
    (Array.isArray(v) ||
      v instanceof Float32Array ||
      v instanceof Float64Array) &&
    v.length === n
  );
}
function vector(v, n, label) {
  check(
    (Array.isArray(v) ||
      v instanceof Float32Array ||
      v instanceof Float64Array) &&
      v.length === n,
    label + " must have " + n + " components",
  );
  const copy = Array.from(v);
  check(copy.every(finite), label + " must contain finite float32 values");
  return copy;
}
function geometry(mesh) {
  object(mesh, "mesh");
  const { positions, indices, normals, tangents, uvs } = mesh;
  check(
    positions instanceof Float32Array &&
      positions.length >= 9 &&
      positions.length % 3 === 0,
    "mesh.positions must contain float32 xyz vertices",
  );
  const count = positions.length / 3;
  check(
    (indices instanceof Uint16Array || indices instanceof Uint32Array) &&
      indices.length > 0 &&
      indices.length % 3 === 0,
    "mesh.indices must contain unsigned triangle indices",
  );
  for (const i of indices) check(i < count, "mesh.indices out of range");
  for (const [name, v, size] of [
    ["positions", positions, 3],
    ["normals", normals, 3],
    ["uvs", uvs, 2],
    ["tangents", tangents, 4],
  ]) {
    if (v === undefined) continue;
    check(
      v instanceof Float32Array &&
        v.length === size * count &&
        v.every(Number.isFinite),
      "mesh." + name + " has invalid size, type or values",
    );
  }
  if (tangents)
    for (let i = 0; i < tangents.length; i += 4)
      check(
        Math.abs(
          Math.hypot(tangents[i], tangents[i + 1], tangents[i + 2]) - 1,
        ) <= 0.001 && Math.abs(tangents[i + 3]) === 1,
        "mesh.tangents requires unit XYZ and handedness +1 or -1",
      );
}
function material(m) {
  object(m, "material");
  for (const key of [
    "metallic",
    "roughness",
    "occlusionStrength",
    "opacity",
    "alphaCutoff",
  ]) {
    const v = m[key];
    check(
      v === undefined || (Number.isFinite(v) && v >= 0 && v <= 1),
      key + " must be between 0 and 1",
    );
  }
  for (const key of ["color", "emissive"]) {
    if (m[key] === undefined) continue;
    const c = vector(m[key], 3, key);
    check(
      c.every((v) => v >= 0 && (key === "emissive" || v <= 1)),
      key + " outside supported range",
    );
  }
  if (m.alphaMode !== undefined)
    check(
      ["OPAQUE", "MASK", "BLEND"].includes(m.alphaMode),
      "Invalid alphaMode",
    );
  if (m.doubleSided !== undefined)
    check(typeof m.doubleSided === "boolean", "doubleSided must be boolean");
  if (m.normalScale !== undefined)
    check(finite(m.normalScale), "normalScale must be finite float32");
  for (const key of [
    "baseColorTexture",
    "metallicRoughnessTexture",
    "normalTexture",
    "occlusionTexture",
    "emissiveTexture",
  ]) {
    const source = m[key];
    if (source === undefined) continue;
    object(source, key);
    const width = source.naturalWidth ?? source.videoWidth ?? source.width;
    const height = source.naturalHeight ?? source.videoHeight ?? source.height;
    check(
      Number.isSafeInteger(width) &&
        Number.isSafeInteger(height) &&
        width > 0 &&
        height > 0,
      key + " needs decoded image dimensions",
    );
  }
}

// Keep position, quaternion and scale together in one packed row of JS
// numbers. Round only the composed world matrix to float32.
function writeLocal(local, p, q, s, precise = false) {
  // Validate every component before mutating any local state.
  let x, y, z, a, b, c, d, sx, sy, sz;
  if (p !== undefined) {
    if (
      !isVector(p, 3) ||
      !finite((x = p[0])) ||
      !finite((y = p[1])) ||
      !finite((z = p[2]))
    )
      throw TypeError("Invalid position");
  }
  if (q !== undefined) {
    if (
      !isVector(q, 4) ||
      !finite((a = q[0])) ||
      !finite((b = q[1])) ||
      !finite((c = q[2])) ||
      !finite((d = q[3]))
    )
      throw TypeError("Invalid rotation");
    const length = precise
      ? Math.hypot(a, b, c, d)
      : Math.sqrt(a * a + b * b + c * c + d * d);
    if (Math.abs(length - 1) > 0.001)
      throw TypeError("rotation requires a unit XYZW quaternion");
    a /= length;
    b /= length;
    c /= length;
    d /= length;
  }
  if (s !== undefined) {
    if (
      !isVector(s, 3) ||
      !finite((sx = s[0])) ||
      !finite((sy = s[1])) ||
      !finite((sz = s[2])) ||
      !Math.fround(sx) ||
      !Math.fround(sy) ||
      !Math.fround(sz)
    )
      throw TypeError("Invalid scale");
  }
  if (p !== undefined) {
    local[0] = x;
    local[1] = y;
    local[2] = z;
  }
  if (q !== undefined) {
    local[3] = a;
    local[4] = b;
    local[5] = c;
    local[6] = d;
  }
  if (s !== undefined) {
    local[7] = sx;
    local[8] = sy;
    local[9] = sz;
  }
}

// Column-major affine parent * T * R * S. Compute in JS doubles until the
// final write to the GPU-facing float32 matrix.
function compose(n, parent) {
  const local = n.local,
    x = local[3],
    y = local[4],
    z = local[5],
    w = local[6],
    a = local[7],
    b = local[8],
    c = local[9];
  // A matrix published to a renderer must retain its identity and values.
  // Group transforms which never leave the graph can update in place.
  const m = n.exposed || !n.matrix ? new Float32Array(16) : n.matrix;
  const ax = (1 - 2 * (y * y + z * z)) * a,
    ay = 2 * (x * y + z * w) * a,
    az = 2 * (x * z - y * w) * a;
  const bx = 2 * (x * y - z * w) * b,
    by = (1 - 2 * (x * x + z * z)) * b,
    bz = 2 * (y * z + x * w) * b;
  const cx = 2 * (x * z + y * w) * c,
    cy = 2 * (y * z - x * w) * c,
    cz = (1 - 2 * (x * x + y * y)) * c;
  if (parent) {
    for (let i = 0; i < 3; i++) {
      const u = parent[i],
        v = parent[i + 4],
        t = parent[i + 8];
      m[i] = u * ax + v * ay + t * az;
      m[i + 4] = u * bx + v * by + t * bz;
      m[i + 8] = u * cx + v * cy + t * cz;
      m[i + 12] = u * local[0] + v * local[1] + t * local[2] + parent[i + 12];
    }
  } else {
    m[0] = ax;
    m[1] = ay;
    m[2] = az;
    m[4] = bx;
    m[5] = by;
    m[6] = bz;
    m[8] = cx;
    m[9] = cy;
    m[10] = cz;
    m[12] = local[0];
    m[13] = local[1];
    m[14] = local[2];
  }
  m[15] = 1;
  const det =
    m[0] * (m[5] * m[10] - m[6] * m[9]) -
    m[4] * (m[1] * m[10] - m[2] * m[9]) +
    m[8] * (m[1] * m[6] - m[2] * m[5]);
  if (
    !det ||
    !Number.isFinite(det) ||
    !Number.isFinite(m[12]) ||
    !Number.isFinite(m[13]) ||
    !Number.isFinite(m[14])
  )
    throw RangeError("Invalid float32 world transform for " + n.id);
  return m;
}

export class Scene {
  #nodes = new Map();
  #pendingSkins = new Set();
  #dynamicSkins = new Set();
  #pendingCPU = new Set();
  #skinVertices = 0;
  #skinJoints = 0;
  #dirty = [];
  #ordered = false;
  #meshes = new WeakSet();
  #materials = new WeakSet();
  #items = [];
  #revision = 0;
  #visited = 0;
  #recomputed = 0;

  get size() {
    return this.#nodes.size;
  }
  get revision() {
    return this.#revision;
  }
  get stats() {
    return {
      visited: this.#visited,
      recomputed: this.#recomputed,
      renderable: this.#items.length,
    };
  }

  #lookup(id) {
    const n = this.#nodes.get(id);
    if (!n) throw RangeError("Unknown scene node: " + String(id));
    return n;
  }

  #validate(values, current) {
    let position, rotation, scale;
    object(values, "node");
    const patch = {};
    for (const key of Object.keys(values)) {
      check(fields.includes(key), "Unknown node field: " + key);
      const v = values[key];
      switch (key) {
        case "parent":
          patch.parent = v === null ? null : this.#lookup(v);
          break;
        case "position":
          check(v !== undefined, "Invalid position");
          position = v;
          break;
        case "rotation":
          check(v !== undefined, "Invalid rotation");
          rotation = v;
          break;
        case "scale":
          check(v !== undefined, "Invalid scale");
          scale = v;
          break;
        case "visible":
          check(typeof v === "boolean", "visible must be boolean");
          patch.visible = v;
          break;
        case "mesh":
          if (v !== null && !this.#meshes.has(v)) {
            geometry(v);
            this.#meshes.add(v);
          }
          patch.mesh = v;
          break;
        case "material":
          if (v !== null && !this.#materials.has(v)) {
            material(v);
            this.#materials.add(v);
          }
          patch.material = v === null ? fallback : v;
          break;
      }
    }
    if (
      !current ||
      position !== undefined ||
      rotation !== undefined ||
      scale !== undefined
    ) {
      patch.local = current ? current.slice() : [0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
      writeLocal(patch.local, position, rotation, scale, true);
    }
    return patch;
  }

  add(spec) {
    object(spec, "node");
    const { id, ...fields } = spec;
    check(
      typeof id === "string" && id.trim().length > 0,
      "Node id must be a nonempty string",
    );
    check(!this.#nodes.has(id), "Duplicate node id: " + id);
    const n = {
      parent: null,
      local: null,
      matrix: null,
      flags: world | visibility | appearance,
      slot: -1,
      removed: false,
      children: null,
      mesh: null,
      exposed: false,
      dependents: null,
      shown: false,
      index: -1,
      skin: null,
      id,
      visible: true,
      material: fallback,
    };
    Object.assign(n, this.#validate(fields));
    this.#nodes.set(id, n);
    if (n.parent) (n.parent.children ??= new Set()).add(n);
    this.#queue(n);
    this.#revision++;
    return this;
  }

  #queue(n) {
    if (n.flags & (appearance | visibility)) this.#ordered = true;
    if (n.slot !== -1) return;
    n.slot = this.#dirty.length;
    this.#dirty.push(n);
  }

  // Bind once when a controller will repeatedly drive the same node.
  bindTransform(id) {
    const n = this.#lookup(id);
    return (position, rotation, scale) => {
      if (n.removed) throw RangeError("Removed scene node: " + id);
      this.#transform(n, position, rotation, scale);
    };
  }

  #transform(n, p, q, s) {
    writeLocal(n.local, p, q, s);
    if (!n.children && n.slot === -1) {
      n.flags = world;
      n.slot = this.#dirty.length;
      this.#dirty.push(n);
    } else this.#mark(n, world);
    this.#revision++;
  }

  set(id, partial) {
    const n = this.#lookup(id);
    object(partial, "node");
    let mask = 0;
    for (const key in partial) {
      if (!Object.hasOwn(partial, key)) continue;
      if (!isTransform(key) || partial[key] === undefined) {
        mask = 0;
        break;
      }
      mask |= key === "position" ? 1 : key === "rotation" ? 2 : 4;
    }
    if (mask) {
      this.#transform(
        n,
        mask & 1 ? partial.position : undefined,
        mask & 2 ? partial.rotation : undefined,
        mask & 4 ? partial.scale : undefined,
      );
      return this;
    }
    const patch = this.#validate(partial, n.local);
    let bits = 0;
    if ("parent" in patch && patch.parent !== n.parent) {
      for (let p = patch.parent; p; p = p.parent)
        check(p !== n, "Scene parent cycle");
      n.parent?.children.delete(n);
      if (patch.parent) (patch.parent.children ??= new Set()).add(n);
      bits |= world | visibility;
    }
    if ("mesh" in patch && n.mesh !== patch.mesh) this.#unbind(n);
    Object.assign(n, patch);
    if (patch.local) bits |= world;
    if ("visible" in patch) bits |= visibility;
    if ("mesh" in patch || "material" in patch) {
      n.flags |= appearance;
      this.#queue(n);
    }
    this.#mark(n, bits);
    this.#revision++;
    return this;
  }

  #mark(n, bits) {
    if (!bits || (n.flags & bits) === bits) return;
    if (!n.children?.size) {
      n.flags |= bits;
      this.#queue(n);
      return;
    }
    // Each bit already set here is also pending on every descendant.
    // Repeated edits before a frame stop at the first dirty ancestor.
    const stack = [n];
    while (stack.length) {
      const node = stack.pop();
      if ((node.flags & bits) === bits) continue;
      node.flags |= bits;
      this.#queue(node);
      if (node.children) for (const child of node.children) stack.push(child);
    }
  }

  // Dense swap removal keeps sparse edits independent of total scene size.
  #hide(n) {
    if (n.index === -1) return;
    const last = this.#items.pop();
    if (n.index < this.#items.length) {
      this.#items[n.index] = last;
      this.#nodes.get(last.id).index = n.index;
    }
    n.index = -1;
  }

  attachSkin(id, skin) {
    const n = this.#lookup(id);
    check(n.mesh, "Skin requires a mesh");
    object(skin, "skin");
    check(
      Array.isArray(skin.joints) && skin.joints.length > 0,
      "Skin requires joints",
    );
    const vertices =
      this.#skinVertices -
      (n.skin?.vertices ?? 0) +
      n.mesh.positions.length / 3;
    const joints =
      this.#skinJoints - (n.skin?.joints.length ?? 0) + skin.joints.length;
    if (vertices > 1_000_000 || joints > 65_536)
      throw RangeError("Scene skin vertex or joint limit exceeded");
    const binding = new SkinBinding(n.mesh, skin, (id) => this.#lookup(id));
    this.#unbind(n);
    // GPU skin palettes assume immutable source vertices and influence boxes.
    // Dynamic inputs (including GLB morphs) publish the combined pose on CPU.
    if (n.mesh.revision !== undefined) {
      binding.boxes = null;
      this.#dynamicSkins.add(n);
    }
    n.skin = binding;
    this.#skinVertices = vertices;
    this.#skinJoints = joints;
    for (const joint of binding.joints) (joint.dependents ??= new Set()).add(n);
    n.flags |= appearance;
    this.#queue(n);
    this.#revision++;
    return this;
  }

  #unbind(n) {
    if (!n.skin) return;
    this.#skinVertices -= n.skin.vertices;
    this.#skinJoints -= n.skin.joints.length;
    for (const joint of n.skin.joints) joint.dependents.delete(n);
    this.#dynamicSkins.delete(n);
    this.#pendingSkins.delete(n);
    this.#pendingCPU.delete(n);
    n.skin = null;
    n.flags |= appearance;
    this.#queue(n);
  }

  detachSkin(id) {
    const n = this.#lookup(id);
    if (n.skin) {
      this.#unbind(n);
      this.#revision++;
    }
    return this;
  }

  remove(id) {
    const n = this.#lookup(id);
    n.parent?.children.delete(n);
    const stack = [n];
    while (stack.length) {
      const node = stack.pop();
      if (node.children) for (const child of node.children) stack.push(child);
      this.#unbind(node);
      if (node.dependents)
        for (const owner of node.dependents) this.#unbind(owner);
      this.#hide(node);
      this.#nodes.delete(node.id);
      node.removed = true;
      if (node.slot !== -1) {
        const other = this.#dirty.pop();
        if (other !== node) {
          other.slot = node.slot;
          this.#dirty[other.slot] = other;
        }
        node.slot = -1;
      }
      node.children = null;
      node.parent = null;
      node.mesh = null;
      node.material = fallback;
    }
    this.#revision++;
    return this;
  }

  has(id) {
    return this.#nodes.has(id);
  }

  get(id) {
    const n = this.#lookup(id);
    return {
      id: n.id,
      parent: n.parent?.id ?? null,
      position: n.local.slice(0, 3),
      rotation: n.local.slice(3, 7),
      scale: n.local.slice(7, 10),
      visible: n.visible,
      mesh: n.mesh,
      material: n.material,
    };
  }

  worldMatrix(id) {
    const n = this.#lookup(id);
    if (n.flags & world) this[gpuPose]();
    return n.matrix.slice();
  }

  update() {
    const items = this[gpuPose]();
    for (const owner of this.#pendingCPU) {
      if (owner.shown) owner.skin.deform();
      this.#pendingCPU.delete(owner);
    }
    return items;
  }

  [gpuPose]() {
    this.#visited = this.#recomputed = 0;
    // A shared source may be animated by another node or another scene.
    // Its revision can advance even when no local transform was queued.
    if (this.#dynamicSkins.size)
      for (const owner of this.#dynamicSkins)
        if (owner.shown && owner.mesh.revision !== owner.skin.sourceRevision)
          this.#pendingSkins.add(owner);
    if (!this.#dirty.length && !this.#pendingSkins.size) return this.#items;
    const stack = [];
    const dirty = this.#dirty;
    try {
      // When the majority moves, allocation order keeps related transforms
      // together even if controllers submit edits in random order. Changes
      // to the render list must still follow the original queue order.
      const work =
        !this.#ordered && dirty.length > this.#nodes.size / 2
          ? this.#nodes.values()
          : dirty;
      for (const entry of work) {
        let n = entry;
        if (n.flags === world && !n.parent?.flags && !n.mesh && !n.dependents) {
          n.matrix = compose(n, n.parent?.matrix);
          n.exposed = false;
          n.flags = 0;
          n.slot = -1;
          this.#visited++;
          this.#recomputed++;
          continue;
        }
        if (n.flags) {
          while (n.parent?.flags) {
            stack.push(n);
            n = n.parent;
          }
          do {
            this.#visited++;
            if (n.flags & world) {
              n.matrix = compose(n, n.parent?.matrix);
              n.exposed = false;
              if (n.dependents)
                for (const owner of n.dependents) this.#pendingSkins.add(owner);
              this.#recomputed++;
            }
            if (n.flags & visibility)
              n.shown = n.visible && (!n.parent || n.parent.shown);
            if (n.shown && n.mesh) {
              n.exposed = true;
              if (
                n.skin &&
                (n.flags & (world | visibility) || n.skin.gpuRevision === 0)
              )
                this.#pendingSkins.add(n);
              if (n.index === -1) n.index = this.#items.length;
              this.#items[n.index] = {
                id: n.id,
                matrix: n.matrix,
                mesh: n.skin?.mesh ?? n.mesh,
                material: n.material,
              };
              // Keep the binding's graph of joint references out of public snapshots.
              if (n.skin && n.mesh.revision === undefined)
                Object.defineProperty(this.#items[n.index], "skin", {
                  value: n.skin,
                });
            } else this.#hide(n);
            n.flags = 0;
            if (!stack.length) break;
            n = stack.pop();
          } while (n);
        }
        entry.slot = -1;
      }
      dirty.length = 0;
      this.#ordered = false;
      // Joints can be anywhere in the graph. Resolve every world transform first.
      for (const owner of this.#pendingSkins) {
        if (owner.shown) {
          const skin = owner.skin;
          skin.update(owner.matrix);
          if (
            skin.cpuRevision !== skin.gpuRevision ||
            skin.sourceRevision !== skin.source.revision
          ) {
            if (skin.gpuReady) this.#pendingCPU.add(owner);
            else {
              skin.deform();
              skin.sourceRevision = skin.source.revision;
              this.#pendingCPU.delete(owner);
            }
          }
        }
        this.#pendingSkins.delete(owner);
      }
    } catch (error) {
      // Pending edits can be corrected and retried, including after removal.
      for (let i = 0; i < dirty.length; i++) dirty[i].slot = i;
      throw error;
    }
    return this.#items;
  }
}

function dimension(v, name) {
  if (!finite(v) || v < 2 ** -126)
    throw RangeError(name + " must be a positive finite float32 dimension");
}

export function boxGeometry(width = 1, height = 1, depth = 1) {
  const dimensions = [width, height, depth];
  dimensions.forEach((d, i) => dimension(d, ["width", "height", "depth"][i]));
  const positions = [],
    normals = [],
    uvs = [],
    indices = [];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const u = (axis + 1) % 3,
        v = (axis + 2) % 3,
        base = positions.length / 3;
      for (const [s, t] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const normal = [0, 0, 0],
          p = [0, 0, 0];
        normal[axis] = sign;
        p[axis] = (dimensions[axis] * sign) / 2;
        p[u] = dimensions[u] * (s - 0.5) * sign;
        p[v] = dimensions[v] * (t - 0.5);
        positions.push(...p);
        normals.push(...normal);
        uvs.push(s, t);
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

export function sphereGeometry(radius = 1, segments = 32) {
  dimension(radius, "radius");
  if (!Number.isInteger(segments) || segments < 3 || segments > 1024)
    throw RangeError("segments must be an integer between 3 and 1024");
  const rows = Math.ceil(segments / 2),
    stride = segments + 1,
    count = (rows + 1) * stride;
  const positions = new Float32Array(count * 3),
    normals = new Float32Array(count * 3),
    uvs = new Float32Array(count * 2);
  const Index = count <= 65536 ? Uint16Array : Uint32Array;
  const indices = new Index(segments * (rows - 1) * 6);
  const cos = new Float64Array(stride),
    sin = new Float64Array(stride);
  for (let i = 0; i <= segments; i++) {
    const theta = i === segments ? 0 : (i / segments) * 2 * Math.PI;
    cos[i] = Math.cos(theta);
    sin[i] = Math.sin(theta);
  }
  let cursor = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows,
      ring = j === rows ? 0 : Math.sin(Math.PI * v),
      y = Math.cos(Math.PI * v);
    for (let i = 0; i <= segments; i++) {
      const a = j * stride + i,
        b = a + stride;
      const x = ring * cos[i],
        z = ring * sin[i];
      normals[a * 3] = x;
      normals[a * 3 + 1] = y;
      normals[a * 3 + 2] = z;
      positions[a * 3] = x * radius;
      positions[a * 3 + 1] = y * radius;
      positions[a * 3 + 2] = z * radius;
      uvs[a * 2] = i / segments;
      uvs[a * 2 + 1] = v;
      if (i === segments || j === rows) continue;
      if (j !== 0) {
        indices[cursor++] = a;
        indices[cursor++] = a + 1;
        indices[cursor++] = b;
      }
      if (j !== rows - 1) {
        indices[cursor++] = a + 1;
        indices[cursor++] = b + 1;
        indices[cursor++] = b;
      }
    }
  }
  return { positions, normals, uvs, indices };
}
