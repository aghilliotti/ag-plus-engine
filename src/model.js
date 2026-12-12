import { SceneClip } from "./scene-clip.js";
import { Scene } from "./scene.js";

const MiB = 1024 * 1024;
function check(ok, path, message = "invalid value") {
  if (!ok) throw new Error(`GLB ${path}: ${message}`);
}
function record(x, path) {
  check(
    x !== null && typeof x === "object" && !Array.isArray(x),
    path,
    "expected object",
  );
  check(x.extensions === undefined, path, "unsupported extensions");
  return x;
}
function array(x, path) {
  check(
    Array.isArray(x) && x.length <= 100000,
    path,
    "expected array of at most 100000 entries",
  );
  return x;
}
function uint(x, path, max = 0xffffffff) {
  check(
    Number.isSafeInteger(x) && x >= 0 && x <= max,
    path,
    "integer out of range",
  );
  return x;
}
function at(list, index, path) {
  return list[uint(index, path, list.length - 1)];
}
function vector(x, n, path, color = false) {
  check(
    Array.isArray(x) &&
      x.length === n &&
      x.every(
        (t) =>
          Number.isFinite(t) &&
          Number.isFinite(Math.fround(t)) &&
          (!color || (t >= 0 && t <= 1)),
      ),
    path,
    "invalid vector",
  );
  return x;
}
function optional(x, fallback) {
  return x === undefined ? fallback : x;
}
function reject(obj, keys, path) {
  for (const key of keys)
    check(obj[key] === undefined, path + "." + key, "unsupported feature");
}

function container(buffer) {
  check(
    buffer instanceof ArrayBuffer &&
      buffer.byteLength >= 32 &&
      buffer.byteLength <= 128 * MiB,
    "header",
    "expected ArrayBuffer up to 128 MiB",
  );
  const v = new DataView(buffer);
  const read = (i) => v.getUint32(i, true);
  check(
    read(0) === 0x46546c67 && read(4) === 2 && read(8) === v.byteLength,
    "header",
    "expected binary glTF 2.0",
  );
  const length = read(12),
    start = length + 28;
  check(
    length % 4 === 0 &&
      length <= 8 * MiB &&
      start <= v.byteLength &&
      read(16) === 0x4e4f534a,
    "JSON chunk",
  );
  const size = read(start - 8);
  check(
    size % 4 === 0 &&
      size + start === v.byteLength &&
      read(start - 4) === 0x004e4942,
    "BIN chunk",
  );
  let doc;
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    doc = JSON.parse(decoder.decode(new Uint8Array(buffer, 20, length)));
  } catch {
    check(false, "JSON chunk", "invalid UTF-8 or JSON");
  }
  record(doc, "document");
  const asset = record(doc.asset, "asset");
  check(
    asset.version === "2.0" && optional(asset.minVersion, "2.0") === "2.0",
    "asset.version",
    "expected 2.0",
  );
  reject(
    doc,
    ["extensionsRequired", "extensionsUsed", "cameras", "skins"],
    "document",
  );
  check(
    array(doc.buffers, "buffers").length === 1,
    "buffers",
    "expected exactly one embedded buffer",
  );
  const data = record(doc.buffers[0], "buffers[0]");
  check(
    data.uri === undefined,
    "buffers[0].uri",
    "external buffers unsupported",
  );
  const bytes = uint(data.byteLength, "buffers[0].byteLength", size);
  check(bytes > 0 && size - bytes <= 3, "BIN chunk", "invalid buffer length");
  for (let j = bytes; j < size; j++)
    check(v.getUint8(start + j) === 0, "BIN padding");
  const views = array(doc.bufferViews, "bufferViews").map((item, i) => {
    const path = "bufferViews[" + i + "]";
    const {
      buffer,
      byteLength,
      byteOffset = 0,
      byteStride,
      target,
    } = record(item, path);
    check(
      buffer === 0 &&
        uint(byteLength, path) > 0 &&
        uint(byteOffset, path) + byteLength <= bytes,
      path,
      "buffer view out of bounds",
    );
    if (byteStride !== undefined)
      check(
        uint(byteStride, path, 252) >= 4 && byteStride % 4 === 0,
        path + ".byteStride",
      );
    check(
      target === undefined || target === 34962 || target === 34963,
      path + ".target",
    );
    return {
      data: new DataView(v.buffer, start + byteOffset, byteLength),
      byteStride,
      target,
    };
  });
  return { doc, views };
}

// Copy and deinterleave once per accessor. Float32 and unsigned normalized UVs
// share the same output representation. Never index beyond a declared view.
function geometry(doc, views, materials, bindings) {
  let remaining = 192 * MiB;
  function allocate(Type, n) {
    remaining -= Type.BYTES_PER_ELEMENT * n;
    check(remaining >= 0, "geometry", "decoded geometry exceeds 192 MiB");
    return new Type(n);
  }
  const accessors = array(doc.accessors, "accessors").map((item, i) => {
    const path = "accessors[" + i + "]";
    const {
      type,
      count,
      componentType: c,
      normalized = false,
      byteOffset = 0,
      bufferView,
    } = record(item, path);
    reject(item, ["sparse"], path);
    const { data, byteStride, target } = at(
      views,
      bufferView,
      path + ".bufferView",
    );
    const index = type === "SCALAR" && c !== 5126,
      uv = type === "VEC2";
    const components = type === "SCALAR" ? 1 : uv ? 2 : type === "VEC4" ? 4 : 3;
    const integer = c === 5121 || c === 5123;
    check(
      index
        ? (integer || c === 5125) && normalized === false
        : ["SCALAR", "VEC2", "VEC3", "VEC4"].includes(type) &&
            ((c === 5126 && normalized === false) ||
              (uv && integer && normalized === true)),
      path,
      "unsupported accessor type or normalization",
    );
    check(
      target === undefined || target === (index ? 34963 : 34962),
      path,
      "wrong bufferView target",
    );
    const width = c === 5121 ? 1 : c === 5123 ? 2 : 4;
    const step = byteStride === undefined ? width * components : byteStride;
    check(
      uint(count, path) > 0 &&
        uint(byteOffset, path) % width === 0 &&
        (data.byteOffset + byteOffset) % width === 0,
      path,
      "invalid count or alignment",
    );
    check(
      index ? byteStride === undefined : step % 4 === 0 && byteOffset % 4 === 0,
      path,
      "invalid byteStride or attribute alignment",
    );
    check(
      step >= components * width &&
        byteOffset + (count - 1) * step + components * width <= data.byteLength,
      path,
      "accessor out of bounds",
    );
    if (item.min !== undefined) vector(item.min, components, path + ".min");
    if (item.max !== undefined) vector(item.max, components, path + ".max");
    const out = allocate(
      index ? (width === 4 ? Uint32Array : Uint16Array) : Float32Array,
      count * components,
    );
    const limit = 2 ** (8 * width) - 1;
    let max = -1;
    for (let n = 0, k = 0; n < count; n++) {
      const base = byteOffset + n * step;
      for (let j = 0; j < components; j++) {
        const offset = base + j * width;
        const value =
          c === 5126
            ? data.getFloat32(offset, true)
            : width === 4
              ? data.getUint32(offset, true)
              : width === 2
                ? data.getUint16(offset, true)
                : data.getUint8(offset);
        check(Number.isFinite(value), path, "non-finite component");
        if (index) {
          check(value !== limit, path, "invalid primitive restart index");
          max = Math.max(max, value);
        }
        out[k++] = normalized ? value / limit : value;
      }
    }
    return { type, count, out, max, index, target, byteStride };
  });
  const validatedNormals = new Set();
  let resident = 384 * MiB;
  const meshes = new Map(),
    defaultMaterial = { color: [1, 1, 1], metallic: 1, roughness: 1 };
  function primitive(p, path) {
    record(p, path);
    reject(p, ["targets"], path);
    check(
      optional(p.mode, 4) === 4,
      path + ".mode",
      "only TRIANGLES supported",
    );
    const attrs = record(p.attributes, path + ".attributes");
    for (const key of Object.keys(attrs))
      check(
        ["POSITION", "NORMAL", "TEXCOORD_0"].includes(key),
        path + "." + key,
        "unsupported vertex attribute",
      );
    const pos = at(accessors, attrs.POSITION, path + ".POSITION");
    check(
      pos.type === "VEC3" && pos.count >= 3,
      path + ".POSITION",
      "expected at least three VEC3 positions",
    );
    const material =
      p.material === undefined
        ? defaultMaterial
        : at(materials, p.material, path + ".material");
    check(
      !bindings.has(material) || attrs.TEXCOORD_0 !== undefined,
      path,
      "base color texture requires TEXCOORD_0",
    );
    const normal =
      attrs.NORMAL === undefined
        ? null
        : at(accessors, attrs.NORMAL, path + ".NORMAL");
    const uv =
      attrs.TEXCOORD_0 === undefined
        ? null
        : at(accessors, attrs.TEXCOORD_0, path + ".TEXCOORD_0");
    const index =
      p.indices === undefined
        ? null
        : at(accessors, p.indices, path + ".indices");
    if (normal) {
      check(
        normal.type === "VEC3" && normal.count === pos.count,
        path + ".NORMAL",
      );
      if (!validatedNormals.has(normal)) {
        const n = normal.out;
        for (let j = 0; j < n.length; j += 3)
          check(
            Math.abs(
              n[j] * n[j] + n[j + 1] * n[j + 1] + n[j + 2] * n[j + 2] - 1,
            ) < 0.004,
            path + ".NORMAL",
            "expected unit normals",
          );
        validatedNormals.add(normal);
      }
    }
    if (uv)
      check(uv.type === "VEC2" && uv.count === pos.count, path + ".TEXCOORD_0");
    if (index)
      check(
        index.index && index.max < pos.count,
        path + ".indices",
        "invalid index",
      );
    check(
      (index ? index.count : pos.count) % 3 === 0,
      path,
      "incomplete triangle",
    );
    const key = [
      attrs.POSITION,
      attrs.NORMAL,
      attrs.TEXCOORD_0,
      p.indices,
    ].join("/");
    let mesh = meshes.get(key);
    if (!mesh) {
      const indices = index
        ? index.out
        : allocate(pos.count <= 65535 ? Uint16Array : Uint32Array, pos.count);
      if (!index) for (let i = 0; i < indices.length; i++) indices[i] = i;
      mesh = { positions: pos.out, indices };
      if (normal) mesh.normals = normal.out;
      if (uv) mesh.uvs = uv.out;
      // Different primitive layouts can alias the same large position array.
      // Bound the total validation and upload work as well as unique storage.
      resident -=
        mesh.positions.byteLength +
        mesh.indices.byteLength +
        (mesh.normals?.byteLength ?? 0) +
        (mesh.uvs?.byteLength ?? 0);
      check(resident >= 0, path, "distinct mesh layouts exceed 384 MiB");
      meshes.set(key, mesh);
    }
    return { mesh, material };
  }
  const layouts = array(doc.meshes, "meshes").map((mesh, i) => {
    const path = "meshes[" + i + "]";
    reject(record(mesh, path), ["weights"], path);
    const entries = array(mesh.primitives, path + ".primitives");
    check(entries.length, path, "empty mesh");
    return entries.map((p, j) => primitive(p, path + ".primitives[" + j + "]"));
  });
  return { layouts, accessors };
}

// Bound image allocation before entering the platform decoder. This is a
// size check only. The decoder must still accept the complete PNG or JPEG.
function dimensions(data, mime, path) {
  const n = data.byteLength;
  if (mime === "image/png") {
    check(
      n >= 33 &&
        data.getUint32(0) === 0x89504e47 &&
        data.getUint32(4) === 0x0d0a1a0a &&
        data.getUint32(8) === 13 &&
        data.getUint32(12) === 0x49484452,
      path,
      "invalid PNG header",
    );
    return [data.getUint32(16), data.getUint32(20)];
  }
  check(
    mime === "image/jpeg" && n > 4 && data.getUint16(0) === 0xffd8,
    path,
    "expected embedded PNG or JPEG",
  );
  for (let i = 2; i + 4 < n;) {
    check(data.getUint8(i++) === 255, path, "invalid JPEG marker");
    while (i < n && data.getUint8(i) === 255) i++;
    if (i + 3 > n) break;
    const marker = data.getUint8(i++),
      length = data.getUint16(i);
    check(length >= 2 && i + length <= n, path, "invalid JPEG segment");
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      check(length >= 8, path, "invalid JPEG frame");
      return [data.getUint16(i + 5), data.getUint16(i + 3)];
    }
    if (marker === 0xda || marker === 0xd9) break;
    i += length;
  }
  check(false, path, "unsupported JPEG frame");
}

function appearance(doc, views, asyncImages) {
  let pixels = 32 * 1024 * 1024,
    encoded = 128 * MiB;
  const images = array(optional(doc.images, []), "images").map((image, i) => {
    const path = "images[" + i + "]";
    const { bufferView, mimeType, uri } = record(image, path);
    check(uri === undefined, path, "image URIs unsupported");
    check(asyncImages, path, "embedded textures require async loadModel()");
    const { data, byteStride, target } = at(
      views,
      bufferView,
      path + ".bufferView",
    );
    check(
      byteStride === undefined && target === undefined,
      path,
      "invalid image bufferView",
    );
    encoded -= data.byteLength;
    check(encoded >= 0, path, "encoded images exceed 128 MiB");
    const [width, height] = dimensions(data, mimeType, path);
    pixels -= width * height;
    check(
      width && height && width <= 8192 && height <= 8192 && pixels >= 0,
      path,
      "image dimensions exceed limits",
    );
    return { data, width, height, mimeType, path };
  });
  const samplers = array(optional(doc.samplers, []), "samplers");
  samplers.forEach((s, i) => {
    const path = "samplers[" + i + "]";
    record(s, path);
    check(
      optional(s.wrapS, 10497) === 10497 &&
        optional(s.wrapT, 10497) === 10497 &&
        optional(s.minFilter, 9987) === 9987 &&
        optional(s.magFilter, 9729) === 9729,
      path,
      "unsupported sampler; expected repeat and linear mipmapped filtering",
    );
  });
  const textures = array(optional(doc.textures, []), "textures").map((t, i) => {
    const path = "textures[" + i + "]";
    record(t, path);
    if (t.sampler !== undefined) at(samplers, t.sampler, path + ".sampler");
    return at(images, t.source, path + ".source");
  });
  const bindings = new Map();
  const materials = array(optional(doc.materials, []), "materials").map(
    (m, i) => {
      const path = "materials[" + i + "]";
      reject(
        record(m, path),
        ["normalTexture", "occlusionTexture", "emissiveTexture"],
        path,
      );
      check(
        optional(m.alphaMode, "OPAQUE") === "OPAQUE",
        path + ".alphaMode",
        "only OPAQUE is supported",
      );
      const p = record(
        optional(m.pbrMetallicRoughness, {}),
        path + ".pbrMetallicRoughness",
      );
      reject(p, ["metallicRoughnessTexture"], path);
      const color = vector(
        optional(p.baseColorFactor, [1, 1, 1, 1]),
        4,
        path + ".baseColorFactor",
        true,
      );
      const [metallic, roughness] = vector(
        [optional(p.metallicFactor, 1), optional(p.roughnessFactor, 1)],
        2,
        path + ".metallicFactor/roughnessFactor",
        true,
      );
      const emissive = vector(
        optional(m.emissiveFactor, [0, 0, 0]),
        3,
        path + ".emissiveFactor",
        true,
      );
      const doubleSided = optional(m.doubleSided, false);
      check(typeof doubleSided === "boolean", path + ".doubleSided");
      const material = {
        color: color.slice(0, 3),
        metallic,
        roughness,
        emissive,
        doubleSided,
      };
      if (p.baseColorTexture !== undefined) {
        const info = record(p.baseColorTexture, path + ".baseColorTexture");
        check(
          optional(info.texCoord, 0) === 0,
          path + ".baseColorTexture",
          "only TEXCOORD_0 is supported",
        );
        bindings.set(
          material,
          at(textures, info.index, path + ".baseColorTexture.index"),
        );
      }
      return material;
    },
  );
  return { materials, bindings };
}

// Factor the column-major affine matrix into T R S, placing a possible
// reflection on X. A sheared basis cannot be represented by Scene's TRS.
function transform(node, path) {
  if (node.matrix === undefined) {
    const position = vector(
      optional(node.translation, [0, 0, 0]),
      3,
      path + ".translation",
    );
    const scale = vector(optional(node.scale, [1, 1, 1]), 3, path + ".scale");
    const rotation = vector(
      optional(node.rotation, [0, 0, 0, 1]),
      4,
      path + ".rotation",
    );
    check(
      scale.every((n) => Math.fround(n) !== 0),
      path + ".scale",
      "zero scale",
    );
    check(
      Math.abs(Math.hypot(...rotation) - 1) < 0.001,
      path + ".rotation",
      "expected unit quaternion",
    );
    return { position, scale, rotation };
  }
  reject(node, ["translation", "rotation", "scale"], path + ".matrix");
  const m = vector(node.matrix, 16, path + ".matrix");
  check(
    m[3] === 0 && m[7] === 0 && m[11] === 0 && m[15] === 1,
    path + ".matrix",
    "expected affine transform",
  );
  const scale = [0, 4, 8].map((i) => Math.hypot(m[i], m[i + 1], m[i + 2]));
  check(
    scale.every((s) => Math.fround(s) > 0 && Number.isFinite(Math.fround(s))),
    path + ".matrix",
    "invalid scale",
  );
  const cols = scale.map((s, i) => m.slice(4 * i, 4 * i + 3).map((n) => n / s));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const [x, y, z] = cols;
  check(
    Math.max(Math.abs(dot(x, y)), Math.abs(dot(x, z)), Math.abs(dot(y, z))) <
      1e-5,
    path + ".matrix",
    "shear unsupported",
  );
  const cross = [
    y[1] * z[2] - y[2] * z[1],
    y[2] * z[0] - y[0] * z[2],
    y[0] * z[1] - y[1] * z[0],
  ];
  if (dot(x, cross) < 0) {
    scale[0] *= -1;
    for (let i = 0; i < 3; i++) x[i] *= -1;
  }
  const trace = x[0] + y[1] + z[2];
  let q;
  if (trace > 0) q = [y[2] - z[1], z[0] - x[2], x[1] - y[0], 1 + trace];
  else {
    const i = x[0] >= y[1] && x[0] >= z[2] ? 0 : y[1] >= z[2] ? 1 : 2,
      j = (i + 1) % 3,
      k = (i + 2) % 3;
    q = [0, 0, 0, cols[j][k] - cols[k][j]];
    q[i] = 1 + 2 * cols[i][i] - trace;
    q[j] = cols[i][j] + cols[j][i];
    q[k] = cols[i][k] + cols[k][i];
  }
  const length = Math.hypot(...q);
  return {
    position: m.slice(12, 15),
    scale,
    rotation: q.map((n) => n / length),
  };
}

function hierarchy(doc, meshes, sceneIndex) {
  const list = array(doc.nodes, "nodes");
  const parents = new Int32Array(list.length).fill(-1);
  const nodes = list.map((node, i) => {
    const path = "nodes[" + i + "]";
    reject(record(node, path), ["skin", "weights", "camera"], path);
    const parts =
      node.mesh === undefined ? [] : at(meshes, node.mesh, path + ".mesh");
    const children = array(optional(node.children, []), path + ".children");
    for (const child of children) {
      uint(child, path + ".children", list.length - 1);
      check(
        parents[child] === -1,
        path + ".children",
        "multiple parents or repeated child",
      );
      parents[child] = i;
    }
    return { parts, children, trs: transform(node, path) };
  });
  // Validate even disconnected subgraphs without recursing down user data.
  const roots = [];
  for (let i = 0; i < nodes.length; i++) if (parents[i] === -1) roots.push(i);
  const order = roots.slice();
  for (let i = 0; i < order.length; i++)
    for (const child of nodes[order[i]].children) order.push(child);
  check(order.length === nodes.length, "nodes", "cycle in hierarchy");
  const scenes = array(optional(doc.scenes, [{ nodes: roots }]), "scenes").map(
    (scene, i) => {
      const path = "scenes[" + i + "]";
      const ids = array(
        optional(record(scene, path).nodes, []),
        path + ".nodes",
      );
      const seen = new Set();
      for (const id of ids) {
        uint(id, path + ".nodes", nodes.length - 1);
        check(
          parents[id] === -1 && !seen.has(id),
          path,
          "expected unique root nodes",
        );
        seen.add(id);
      }
      return ids;
    },
  );
  if (doc.scene !== undefined) uint(doc.scene, "scene", scenes.length - 1);
  const selected = at(
    scenes,
    optional(sceneIndex, optional(doc.scene, 0)),
    "sceneIndex",
  );
  const nodeIds = Array(nodes.length).fill(null);
  const stack = selected.slice().reverse();
  const specs = [];
  while (stack.length) {
    const i = stack.pop(),
      { parts, children, trs } = nodes[i];
    const id = (nodeIds[i] = "node_" + i);
    const parent = parents[i] < 0 ? null : nodeIds[parents[i]];
    check(
      specs.length + 1 + (parts.length > 1 ? parts.length : 0) <= 100000,
      "nodes",
      "expanded scene exceeds 100000 nodes",
    );
    specs.push({ id, parent, ...trs, ...(parts.length === 1 ? parts[0] : {}) });
    if (parts.length > 1)
      parts.forEach((p, j) =>
        specs.push({ id: id + "_primitive_" + j, parent: id, ...p }),
      );
    for (let j = children.length - 1; j >= 0; j--) stack.push(children[j]);
  }
  return { specs, nodeIds };
}
function parse(buffer, options, asyncImages) {
  const { sceneIndex } = record(options, "options");
  const { doc, views } = container(buffer);
  const { materials, bindings } = appearance(doc, views, asyncImages);
  const { layouts, accessors } = geometry(doc, views, materials, bindings);
  const graph = hierarchy(doc, layouts, sceneIndex);
  return {
    ...graph,
    animations: clips(doc, accessors, graph.nodeIds),
    bindings,
  };
}
function instantiate({ specs, nodeIds, animations }, dispose) {
  const scene = new Scene();
  for (const spec of specs) scene.add(spec);
  scene.update();
  return { scene, nodeIds, animations, dispose };
}
export function importGLB(buffer, options = {}) {
  return instantiate(parse(buffer, options, false), () => {});
}
export async function loadModel(buffer, options = {}) {
  const model = parse(buffer, options, true);
  const images = new Map();
  function dispose() {
    for (const image of images.values()) image.close();
    images.clear();
  }
  try {
    // Snapshot every referenced byte range before the first asynchronous call.
    // A caller may mutate, transfer or detach its ArrayBuffer while we decode.
    const blobs = new Map();
    for (const { material } of model.specs) {
      const image = model.bindings.get(material);
      if (!image || blobs.has(image)) continue;
      check(
        typeof globalThis.createImageBitmap === "function",
        image.path,
        "createImageBitmap unavailable",
      );
      blobs.set(image, new Blob([image.data], { type: image.mimeType }));
    }
    for (const [image, blob] of blobs) {
      const bitmap = await globalThis
        .createImageBitmap(blob, {
          imageOrientation: "none",
          premultiplyAlpha: "none",
          colorSpaceConversion: "none",
        })
        .catch((cause) => {
          throw new Error("GLB " + image.path + ": image decode failed", {
            cause,
          });
        });
      images.set(image, bitmap);
      check(
        bitmap.width === image.width && bitmap.height === image.height,
        image.path,
        "decoded dimensions differ from header",
      );
    }
    for (const [material, image] of model.bindings)
      if (images.has(image)) material.baseColorTexture = images.get(image);
    return instantiate(model, dispose);
  } catch (error) {
    dispose();
    throw error;
  }
}
// Internal metadata inspection. Embedded image headers are checked without
// invoking a platform decoder. This scene is not intended for rendering.
export function inspectGLB(buffer, options = {}) {
  return instantiate(parse(buffer, options, true), () => {});
}

// Limit copied keys by channel, since many channels can share a sampler.
// Validate every channel even when its target lives in a different scene.
function clips(doc, accessors, nodeIds) {
  const result = [];
  let budget = 1000000,
    channelsLeft = 16384;
  for (const [i, animation] of array(
    optional(doc.animations, []),
    "animations",
  ).entries()) {
    const path = "animations[" + i + "]";
    const { name = "", samplers, channels } = record(animation, path);
    check(typeof name === "string", path + ".name");
    check(
      array(channels, path + ".channels").length > 0 &&
        (channelsLeft -= channels.length) >= 0,
      path + ".channels",
      "expected 1 to 16384 total channels",
    );
    const pairs = array(samplers, path + ".samplers").map((sampler, j) => {
      const key = path + ".samplers[" + j + "]";
      const { input, output, interpolation = "LINEAR" } = record(sampler, key);
      check(
        interpolation === "LINEAR" || interpolation === "STEP",
        key,
        "unsupported interpolation",
      );
      const a = at(accessors, input, key + ".input"),
        b = at(accessors, output, key + ".output");
      check(
        a.type === "SCALAR" &&
          !a.index &&
          a.target === undefined &&
          a.byteStride === undefined,
        key,
        "expected tightly packed float times",
      );
      check(
        (b.type === "VEC3" || b.type === "VEC4") &&
          b.target === undefined &&
          b.byteStride === undefined &&
          a.count === b.count,
        key,
        "invalid animation output type or count",
      );
      return { times: a.out, values: b.out, interpolation };
    });
    const selected = [],
      skipped = [];
    for (const [j, channel] of channels.entries()) {
      const key = path + ".channels[" + j + "]";
      const { sampler, target } = record(channel, key);
      const pair = at(pairs, sampler, key + ".sampler");
      const { node, path: property } = record(target, key + ".target");
      const destination = at(doc.nodes, node, key + ".target.node");
      check(
        destination.matrix === undefined,
        key,
        "animated node must use TRS",
      );
      check(
        ["translation", "rotation", "scale"].includes(property),
        key + ".target.path",
        "unsupported animation path",
      );
      check(
        pair.values.length ===
          pair.times.length * (property === "rotation" ? 4 : 3),
        key,
        "wrong output width",
      );
      check(
        (budget -= pair.times.length) >= 0,
        key,
        "animation exceeds 1000000 keys",
      );
      const group = nodeIds[node] === null ? skipped : selected;
      group.push({
        ...pair,
        node: "node_" + node,
        path: property === "translation" ? "position" : property,
      });
    }
    try {
      if (skipped.length) new SceneClip(skipped, { name });
      if (selected.length) result.push(new SceneClip(selected, { name }));
    } catch (error) {
      throw new Error("GLB " + path + ": " + error.message, { cause: error });
    }
  }
  return result;
}
