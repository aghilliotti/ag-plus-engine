import { validateInverseBinds } from "./skin.js";
import { SceneClip, prepareWeights } from "./scene-clip.js";
import { Scene } from "./scene.js";

const MiB = 1024 * 1024;
function check(ok, path, message = "invalid value") {
  if (!ok) throw new Error(`GLB ${path}: ${message}`);
}
function object(x, path) {
  check(
    x !== null && typeof x === "object" && !Array.isArray(x),
    path,
    "expected object",
  );
  return x;
}
function record(x, path) {
  object(x, path);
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
  object(doc, "document");
  const asset = record(doc.asset, "asset");
  check(
    asset.version === "2.0" && optional(asset.minVersion, "2.0") === "2.0",
    "asset.version",
    "expected 2.0",
  );
  reject(doc, ["cameras"], "document");
  const definitions = lightDefinitions(doc);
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
  return { doc, views, definitions };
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
    const components =
      type === "SCALAR"
        ? 1
        : uv
          ? 2
          : type === "VEC4"
            ? 4
            : type === "MAT4"
              ? 16
              : 3;
    const integer = c === 5121 || c === 5123;
    const joint = type === "VEC4" && integer && normalized === false;
    check(
      index
        ? (integer || c === 5125) && normalized === false
        : ["SCALAR", "VEC2", "VEC3", "VEC4", "MAT4"].includes(type) &&
            ((c === 5126 && normalized === false) ||
              joint ||
              ((uv || type === "VEC4") && integer && normalized === true)),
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
      index
        ? width === 4
          ? Uint32Array
          : Uint16Array
        : joint
          ? width === 1
            ? Uint8Array
            : Uint16Array
          : Float32Array,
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
        if (index)
          check(value !== limit, path, "invalid primitive restart index");
        if (index || joint) max = Math.max(max, value);
        out[k++] = normalized ? value / limit : value;
      }
    }
    return {
      type,
      count,
      out,
      max,
      index,
      joint,
      normalized,
      target,
      byteStride,
    };
  });
  const validatedNormals = new Set(),
    validatedTangents = new Set(),
    validatedWeights = new Set(),
    validatedPairs = new Set();
  let influenceVertices = 16_000_000;
  let resident = 384 * MiB;
  const meshes = new Map(),
    defaultMaterial = {
      color: [1, 1, 1],
      opacity: 1,
      alphaMode: "OPAQUE",
      alphaCutoff: 0.5,
      metallic: 1,
      roughness: 1,
    };
  function primitive(p, path) {
    record(p, path);

    check(
      optional(p.mode, 4) === 4,
      path + ".mode",
      "only TRIANGLES supported",
    );
    const attrs = record(p.attributes, path + ".attributes");
    for (const key of Object.keys(attrs))
      check(
        [
          "POSITION",
          "NORMAL",
          "TANGENT",
          "TEXCOORD_0",
          "JOINTS_0",
          "WEIGHTS_0",
        ].includes(key),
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
      "texture requires TEXCOORD_0",
    );
    const normal =
      attrs.NORMAL === undefined
        ? null
        : at(accessors, attrs.NORMAL, path + ".NORMAL");
    const tangent =
      attrs.TANGENT === undefined
        ? null
        : at(accessors, attrs.TANGENT, path + ".TANGENT");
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
    if (tangent) {
      check(
        normal &&
          tangent.type === "VEC4" &&
          !tangent.normalized &&
          !tangent.joint &&
          tangent.count === pos.count,
        path + ".TANGENT",
        "expected NORMAL and a float VEC4 tangent per vertex",
      );
      if (!validatedTangents.has(tangent)) {
        const t = tangent.out;
        for (let j = 0; j < t.length; j += 4)
          check(
            Math.abs(Math.hypot(t[j], t[j + 1], t[j + 2]) - 1) <= 0.001 &&
              Math.abs(t[j + 3]) === 1,
            path + ".TANGENT",
            "expected unit tangents with handedness +1 or -1",
          );
        validatedTangents.add(tangent);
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
    let influences;
    if (attrs.JOINTS_0 !== undefined || attrs.WEIGHTS_0 !== undefined) {
      const joints = at(accessors, attrs.JOINTS_0, path + ".JOINTS_0");
      const weights = at(accessors, attrs.WEIGHTS_0, path + ".WEIGHTS_0");
      check(
        joints.joint && joints.count === pos.count,
        path + ".JOINTS_0",
        "expected unsigned byte or short VEC4 per vertex",
      );
      check(
        weights.type === "VEC4" &&
          !weights.joint &&
          weights.count === pos.count,
        path + ".WEIGHTS_0",
        "expected float or normalized unsigned VEC4 per vertex",
      );
      if (!validatedWeights.has(weights)) {
        const w = weights.out;
        for (let i = 0; i < w.length; i += 4) {
          const sum = w[i] + w[i + 1] + w[i + 2] + w[i + 3];
          check(
            w[i] >= 0 &&
              w[i + 1] >= 0 &&
              w[i + 2] >= 0 &&
              w[i + 3] >= 0 &&
              Math.max(w[i], w[i + 1], w[i + 2], w[i + 3]) <= 1 &&
              Math.abs(sum - 1) < (weights.normalized ? 1e-6 : 1e-3),
            path + ".WEIGHTS_0",
            "expected nonnegative weights summing to one",
          );
        }
        validatedWeights.add(weights);
      }
      // The same weights can occur with different joint indices and vice
      // versa. Bound the cross product separately from accessor storage.
      const pair = attrs.JOINTS_0 + "/" + attrs.WEIGHTS_0;
      if (!validatedPairs.has(pair)) {
        influenceVertices -= pos.count;
        check(
          influenceVertices >= 0,
          path,
          "skin accessor pairs exceed 16000000 vertices",
        );
        const w = weights.out,
          ids = joints.out;
        for (let i = 0; i < w.length; i += 4) {
          for (let j = i + 1; j < i + 4; j++) {
            if (!w[j]) continue;
            for (let k = i; k < j; k++) {
              if (w[k] && ids[k] === ids[j])
                check(
                  false,
                  path + ".JOINTS_0",
                  "duplicate nonzero joint influence at vertex " + i / 4,
                );
            }
          }
        }
        validatedPairs.add(pair);
      }
      influences = {
        jointIndices: joints.out,
        weights: weights.out,
        max: joints.max,
      };
    }
    const key = [
      attrs.POSITION,
      attrs.NORMAL,
      attrs.TANGENT,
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
      if (tangent) mesh.tangents = tangent.out;
      if (uv) mesh.uvs = uv.out;
      // Different primitive layouts can alias the same large position array.
      // Bound the total validation and upload work as well as unique storage.
      resident -=
        mesh.positions.byteLength +
        mesh.indices.byteLength +
        (mesh.normals?.byteLength ?? 0) +
        (mesh.tangents?.byteLength ?? 0) +
        (mesh.uvs?.byteLength ?? 0);
      check(resident >= 0, path, "distinct mesh layouts exceed 384 MiB");
      meshes.set(key, mesh);
    }
    const targets = array(optional(p.targets, []), path + ".targets");
    check(
      targets.length <= 64 && (p.targets === undefined || targets.length),
      path + ".targets",
      "expected 1 to 64 morph targets",
    );
    const deltas = targets.map((target, i) => {
      const key = path + ".targets[" + i + "]";
      const names = Object.keys(record(target, key));
      check(names.length, key, "empty morph target");
      const delta = {};
      for (const name of names) {
        check(
          ["POSITION", "NORMAL", "TANGENT"].includes(name) &&
            attrs[name] !== undefined,
          key,
          "unsupported or missing base attribute " + name,
        );
        const a = at(accessors, target[name], key + "." + name);
        check(
          a.type === "VEC3" && a.count === pos.count,
          key,
          "expected a VEC3 morph delta per vertex",
        );
        delta[name.toLowerCase() + "s"] = a.out;
      }
      return delta;
    });
    return { mesh, material, influences, deltas };
  }
  const layouts = array(doc.meshes, "meshes").map((mesh, i) => {
    const path = "meshes[" + i + "]";
    record(mesh, path);
    const entries = array(mesh.primitives, path + ".primitives");
    check(entries.length, path, "empty mesh");
    const parts = entries.map((p, j) =>
      primitive(p, path + ".primitives[" + j + "]"),
    );
    // Check repeated node references in constant time, including unselected scenes.
    let maxJoint = -1;
    for (const part of parts) {
      if (!part.influences) {
        maxJoint = null;
        break;
      }
      maxJoint = Math.max(maxJoint, part.influences.max);
    }
    const width = parts[0].deltas.length;
    check(
      parts.every((part) => part.deltas.length === width),
      path,
      "inconsistent morph target count",
    );
    if (mesh.weights !== undefined) {
      check(width, path + ".weights", "missing morph targets");
      vector(mesh.weights, width, path + ".weights");
    }
    return { parts, maxJoint, width, weights: mesh.weights };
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
    return { data, width, height, mimeType, path, id: i };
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
      record(m, path);
      const { alphaMode = "OPAQUE", alphaCutoff = 0.5 } = m;
      check(
        ["OPAQUE", "MASK", "BLEND"].includes(alphaMode),
        path + ".alphaMode",
        "expected OPAQUE, MASK or BLEND",
      );
      check(
        Number.isFinite(alphaCutoff) && alphaCutoff >= 0 && alphaCutoff <= 1,
        path + ".alphaCutoff",
        "expected a number in [0, 1]",
      );
      const p = record(
        optional(m.pbrMetallicRoughness, {}),
        path + ".pbrMetallicRoughness",
      );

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
        opacity: color[3],
        alphaMode,
        alphaCutoff,
        metallic,
        roughness,
        emissive,
        doubleSided,
      };
      const slots = [];
      for (const [source, key] of [
        [p, "baseColorTexture"],
        [p, "metallicRoughnessTexture"],
        [m, "normalTexture"],
        [m, "occlusionTexture"],
        [m, "emissiveTexture"],
      ]) {
        if (source[key] === undefined) continue;
        const label = path + "." + key;
        const info = record(source[key], label);
        check(
          optional(info.texCoord, 0) === 0,
          label,
          "only TEXCOORD_0 is supported",
        );
        if (key === "normalTexture") {
          const scale = optional(info.scale, 1);
          check(
            Number.isFinite(scale) && Number.isFinite(Math.fround(scale)),
            label + ".scale",
          );
          material.normalScale = scale;
        }
        if (key === "occlusionTexture") {
          const strength = optional(info.strength, 1);
          check(
            Number.isFinite(strength) && strength >= 0 && strength <= 1,
            label + ".strength",
          );
          material.occlusionStrength = strength;
        }
        slots.push({ key, image: at(textures, info.index, label + ".index") });
      }
      if (slots.length) bindings.set(material, slots);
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

// Preorder intervals let us check a skeleton ancestor without walking up
// the tree for every joint. A hierarchy can be as deep as the node limit.
function skinsFor(doc, nodes, accessors) {
  const validated = new Set();
  return array(optional(doc.skins, []), "skins").map((entry, i) => {
    const path = "skins[" + i + "]";
    const { joints, skeleton, inverseBindMatrices } = record(entry, path);
    check(
      array(joints, path + ".joints").length > 0 &&
        joints.length <= 65536 &&
        new Set(joints).size === joints.length,
      path + ".joints",
      "expected 1 to 65536 unique joints",
    );
    const first = at(nodes, joints[0], path + ".joints");
    const ancestor = at(
      nodes,
      optional(skeleton, first.root),
      path + ".skeleton",
    );
    for (const index of joints) {
      const joint = at(nodes, index, path + ".joints");
      check(
        joint.start >= ancestor.start && joint.start < ancestor.end,
        path + ".skeleton",
        "joints must share a common root under the skeleton",
      );
    }
    let matrices;
    if (inverseBindMatrices !== undefined) {
      const label = path + ".inverseBindMatrices";
      const a = at(accessors, inverseBindMatrices, label);
      check(
        a.type === "MAT4" &&
          a.count >= joints.length &&
          a.target === undefined &&
          a.byteStride === undefined,
        label,
        "expected tightly packed float MAT4 per joint",
      );
      if (!validated.has(a)) {
        try {
          validateInverseBinds(a.out);
        } catch (error) {
          throw new Error("GLB " + label + ": " + error.message, {
            cause: error,
          });
        }
        validated.add(a);
      }
      matrices = a.out.subarray(0, 16 * joints.length);
    }
    return { root: first.root, joints, inverseBindMatrices: matrices };
  });
}

const punctual = "KHR_lights_punctual";
// Only the document and nodes can carry this extension. All other records
// continue to reject extensions, including nested light and spot records.
function lightExtension(owner, path) {
  const ext = owner.extensions;
  if (ext === undefined) return;
  const keys = Object.keys(object(ext, path + ".extensions"));
  check(
    keys.length === 1 && keys[0] === punctual,
    path + ".extensions",
    "unsupported extensions",
  );
  return record(ext[punctual], path + ".extensions." + punctual);
}

function lightDefinitions(doc) {
  for (const key of ["extensionsUsed", "extensionsRequired"]) {
    if (doc[key] === undefined) continue;
    const list = array(doc[key], key);
    check(
      list.length === 1 && list[0] === punctual,
      key,
      "unsupported or duplicate extension",
    );
  }
  const ext = lightExtension(doc, "document");
  if (!ext && !doc.extensionsUsed && !doc.extensionsRequired) return [];
  check(
    doc.extensionsUsed !== undefined,
    "extensionsUsed",
    "missing " + punctual,
  );
  const label = "extensions." + punctual + ".lights";
  const lights = array(ext?.lights, label);
  check(lights.length, label, "empty light list");
  return lights.map((entry, i) => {
    const path = label + "[" + i + "]";
    const {
      type,
      color = [1, 1, 1],
      intensity = 1,
      range,
      spot,
    } = record(entry, path);
    check(["directional", "point", "spot"].includes(type), path + ".type");
    vector(color, 3, path + ".color", true);
    check(
      Number.isFinite(intensity) &&
        Number.isFinite(Math.fround(intensity)) &&
        intensity >= 0,
      path + ".intensity",
    );
    const light = { type, color, intensity };
    if (range !== undefined) {
      check(
        type !== "directional" &&
          Number.isFinite(range) &&
          Number.isFinite(Math.fround(range)) &&
          Math.fround(range) > 0,
        path + ".range",
      );
      light.range = range;
    }
    if (type === "spot") {
      const { innerConeAngle = 0, outerConeAngle = Math.PI / 4 } = record(
        spot,
        path + ".spot",
      );
      check(
        Number.isFinite(innerConeAngle) &&
          Number.isFinite(outerConeAngle) &&
          innerConeAngle >= 0 &&
          innerConeAngle < outerConeAngle &&
          outerConeAngle <= Math.PI / 2,
        path + ".spot",
        "expected 0 <= innerConeAngle < outerConeAngle <= pi/2",
      );
      light.innerConeAngle = innerConeAngle;
      light.outerConeAngle = outerConeAngle;
    } else reject(entry, ["spot"], path);
    return light;
  });
}

function hierarchy(doc, meshes, accessors, sceneIndex, definitions) {
  const lights = [];
  const list = array(doc.nodes, "nodes");
  const parents = new Int32Array(list.length).fill(-1);
  const nodes = list.map((node, i) => {
    const path = "nodes[" + i + "]";
    reject(object(node, path), ["camera"], path);
    const ext = lightExtension(node, path);
    const light =
      ext &&
      at(definitions, ext.light, path + ".extensions." + punctual + ".light");
    const layout =
      node.mesh === undefined ? null : at(meshes, node.mesh, path + ".mesh");
    if (node.weights !== undefined) {
      check(layout?.width, path + ".weights", "missing morph targets");
      vector(node.weights, layout.width, path + ".weights");
    }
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
    return { layout, children, light, trs: transform(node, path) };
  });
  // Validate even disconnected subgraphs without recursing down user data.
  const roots = [];
  for (let i = 0; i < nodes.length; i++) if (parents[i] === -1) roots.push(i);
  const pending = roots.slice(),
    order = [];
  while (pending.length) {
    const i = pending.pop(),
      node = nodes[i];
    node.root = parents[i] === -1 ? i : nodes[parents[i]].root;
    node.start = order.length;
    node.end = order.push(i);
    for (const child of node.children) pending.push(child);
  }
  for (const i of order.reverse()) {
    if (parents[i] !== -1) {
      const parent = nodes[parents[i]];
      parent.end = Math.max(parent.end, nodes[i].end);
    }
  }
  check(order.length === nodes.length, "nodes", "cycle in hierarchy");
  const skins = skinsFor(doc, nodes, accessors);
  const dependencies = new Map();
  nodes.forEach((node, i) => {
    if (doc.nodes[i].skin === undefined) return;
    const path = "nodes[" + i + "].skin";
    const skin = at(skins, doc.nodes[i].skin, path);
    check(
      node.layout && node.layout.maxJoint !== null,
      path,
      "skin requires a mesh with JOINTS_0 and WEIGHTS_0 for every primitive",
    );
    check(
      node.layout.maxJoint < skin.joints.length,
      path,
      "JOINTS_0 index out of range",
    );
    node.skin = skin;
    if (!dependencies.has(node.root)) dependencies.set(node.root, new Set());
    dependencies.get(node.root).add(skin.root);
  });
  let remainingChecks = 1000000;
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
      for (const root of ids) {
        const required = dependencies.get(root);
        if (!required) continue;
        check(
          (remainingChecks -= required.size) >= 0,
          path,
          "too many skin dependencies",
        );
        for (const id of required)
          check(seen.has(id), path, "skin joints outside scene");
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
  const specs = [],
    bindings = [];
  const morphs = new Map();
  let morphVertices = 1000000,
    morphWork = 16000000,
    morphBytes = 384 * MiB;
  let vertices = 1000000,
    jointRefs = 65536,
    resident = 384 * MiB;
  function addPrimitive(id, parent, trs, part, skin, morph) {
    const { mesh, material, influences } = part;
    const spec = { id, parent, ...trs, mesh, material };
    specs.push(spec);
    if (morph) {
      const count = mesh.positions.length / 3;
      morphVertices -= count;
      morphWork -= count * part.deltas.length;
      morphBytes -=
        mesh.indices.byteLength +
        (mesh.uvs?.byteLength ?? 0) +
        2 *
          (mesh.positions.byteLength +
            (mesh.normals?.byteLength ?? 0) +
            (mesh.tangents?.byteLength ?? 0));
      check(
        morphVertices >= 0 && morphWork >= 0 && morphBytes >= 0,
        id,
        "expanded morph exceeds scene limits",
      );
      morph.parts.push({ spec, deltas: part.deltas });
    }
    if (!skin) return;
    // Each bound primitive gets a distinct deformed geometry and GPU buffers,
    // even if all the static accessors are shared by many instances.
    vertices -= mesh.positions.length / 3;
    jointRefs -= skin.joints.length;
    resident -=
      mesh.positions.byteLength +
      (mesh.normals?.byteLength ?? 0) +
      (mesh.tangents?.byteLength ?? 0) +
      (mesh.uvs?.byteLength ?? 0) +
      mesh.indices.byteLength;
    check(
      vertices >= 0 && jointRefs >= 0 && resident >= 0,
      id,
      "expanded skin exceeds scene limits",
    );
    const { jointIndices, weights } = influences;
    bindings.push({ id, skin, jointIndices, weights });
  }
  while (stack.length) {
    const i = stack.pop(),
      { layout, children, trs, skin, light } = nodes[i];
    const parts = layout?.parts ?? [];
    const id = (nodeIds[i] = "node_" + i);
    if (light) lights.push({ ...light, node: id });
    const parent = parents[i] < 0 ? null : nodeIds[parents[i]];
    check(
      specs.length + 1 + (parts.length > 1 ? parts.length : 0) <= 100000,
      "nodes",
      "expanded scene exceeds 100000 nodes",
    );
    let morph;
    if (layout?.width) {
      morph = {
        parts: [],
        weights: doc.nodes[i].weights ?? layout.weights,
        width: layout.width,
      };
      morphs.set(id, morph);
    }
    if (parts.length === 1)
      addPrimitive(id, parent, trs, parts[0], skin, morph);
    else {
      specs.push({ id, parent, ...trs });
      parts.forEach((part, j) =>
        addPrimitive(id + "_primitive_" + j, id, {}, part, skin, morph),
      );
    }
    for (let j = children.length - 1; j >= 0; j--) stack.push(children[j]);
  }
  return { specs, nodeIds, lights, skinBindings: bindings, morphs };
}
function parse(buffer, options, asyncImages) {
  const { sceneIndex } = record(options, "options");
  const { doc, views, definitions } = container(buffer);
  const { materials, bindings } = appearance(doc, views, asyncImages);
  const { layouts, accessors } = geometry(doc, views, materials, bindings);
  const graph = hierarchy(doc, layouts, accessors, sceneIndex, definitions);
  return {
    ...graph,
    animations: clips(doc, accessors, graph.nodeIds, layouts),
    bindings,
  };
}
// Blend from immutable accessors, never from the previous frame. Stage a
// complete primitive so overflow cannot leave a half-published borrowed mesh.
function morphPart({ spec, deltas }) {
  const base = spec.mesh;
  const mesh = (spec.mesh = { ...base, revision: 0 });
  const streams = [];
  for (const name of ["positions", "normals", "tangents"]) {
    const source = base[name];
    if (!source || !deltas.some((delta) => delta[name])) continue;
    const output = (mesh[name] = source.slice());
    streams.push({
      name,
      source,
      output,
      next: source.slice(),
      offsets: deltas.map((d) => d[name]),
    });
  }
  return { id: spec.id, mesh, streams };
}
function stageMorph(part, weights) {
  part.changed = false;
  for (const { name, source, output, next, offsets } of part.streams) {
    const stride = name === "tangents" ? 4 : 3;
    for (let i = 0, v = 0; i < source.length; i += stride, v += 3) {
      let x = source[i],
        y = source[i + 1],
        z = source[i + 2];
      for (let j = 0; j < weights.length; j++) {
        const delta = offsets[j],
          w = weights[j];
        if (!delta || !w) continue;
        x += delta[v] * w;
        y += delta[v + 1] * w;
        z += delta[v + 2] * w;
      }
      if (name !== "positions") {
        const length = Math.hypot(x, y, z);
        if (length) {
          x /= length;
          y /= length;
          z /= length;
        } else {
          x = source[i];
          y = source[i + 1];
          z = source[i + 2];
        }
      }
      next[i] = x;
      next[i + 1] = y;
      next[i + 2] = z;
      for (let k = i; k < i + 3; k++) {
        if (!Number.isFinite(next[k]))
          throw RangeError("Morph outside float32 range");
        if (next[k] !== output[k]) part.changed = true;
      }
    }
  }
}
function publishMorph(binding) {
  binding.weights.set(binding.next);
  for (const part of binding.parts) {
    if (!part.changed) continue;
    for (const stream of part.streams) stream.output.set(stream.next);
    part.mesh.revision++;
    part.changed = false;
  }
}
class ModelScene extends Scene {
  #morphs = new Map();
  constructor(morphs) {
    super();
    for (const [id, { parts, width, weights }] of morphs) {
      const binding = {
        parts: parts.map(morphPart),
        weights: new Float32Array(width),
        next: new Float32Array(width),
      };
      if (weights) {
        binding.next.set(weights);
        for (const part of binding.parts) stageMorph(part, binding.next);
        publishMorph(binding);
      }
      this.#morphs.set(id, binding);
    }
  }
  get(id) {
    const spec = super.get(id);
    const binding = this.#morphs.get(id);
    if (binding) spec.weights = binding.weights.slice();
    return spec;
  }
  [prepareWeights](id, values) {
    const binding = this.#morphs.get(id);
    if (
      !binding ||
      !(
        Array.isArray(values) ||
        values instanceof Float32Array ||
        values instanceof Float64Array
      ) ||
      values.length !== binding.weights.length
    )
      throw RangeError("Invalid morph weights for " + id);
    let same = binding.ready;
    for (let i = 0; i < values.length; i++) {
      const w = values[i];
      if (!Number.isFinite(w) || !Number.isFinite(Math.fround(w)))
        throw RangeError("Invalid morph weight");
      if (binding.next[i] !== Math.fround(w)) same = false;
    }
    for (const part of binding.parts)
      if (!this.has(part.id) || super.get(part.id).mesh !== part.mesh)
        throw RangeError("Missing morph primitive " + part.id);
    if (!same) {
      binding.ready = false;
      binding.next.set(values);
      if (binding.weights.every((w, i) => w === binding.next[i])) {
        for (const part of binding.parts) part.changed = false;
      } else {
        for (const part of binding.parts) stageMorph(part, binding.next);
      }
      binding.ready = true;
    }
    return binding;
  }
  set(id, partial) {
    if (!partial || !Object.hasOwn(partial, "weights"))
      return super.set(id, partial);
    const { weights, ...patch } = partial;
    if (Object.hasOwn(patch, "mesh"))
      throw TypeError("Cannot replace mesh and morph weights together");
    const binding = this[prepareWeights](id, weights);
    super.set(id, patch);
    for (const part of binding.parts)
      if (part.changed) super.set(part.id, { mesh: part.mesh });
    publishMorph(binding);
    return this;
  }
  remove(id) {
    super.remove(id);
    for (const key of this.#morphs.keys())
      if (!this.has(key)) this.#morphs.delete(key);
    return this;
  }
}

function instantiate(
  { specs, nodeIds, lights, animations, skinBindings, morphs },
  dispose,
) {
  const scene = morphs.size ? new ModelScene(morphs) : new Scene();
  for (const spec of specs) scene.add(spec);
  for (const { id, skin, jointIndices, weights } of skinBindings) {
    scene.attachSkin(id, {
      joints: skin.joints.map((i) => nodeIds[i]),
      inverseBindMatrices: skin.inverseBindMatrices,
      jointIndices,
      weights,
    });
  }
  scene.update();
  return { scene, nodeIds, lights, animations, dispose };
}
export function importGLB(buffer, options = {}) {
  return instantiate(parse(buffer, options, false), () => {});
}
export async function loadModel(buffer, options = {}) {
  const model = parse(buffer, options, true);
  // Numeric keys avoid retaining source DataViews (and the entire GLB)
  // through the lifetime of the disposal callback.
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
      for (const { image } of model.bindings.get(material) ?? []) {
        if (blobs.has(image)) continue;
        check(
          typeof globalThis.createImageBitmap === "function",
          image.path,
          "createImageBitmap unavailable",
        );
        blobs.set(image, new Blob([image.data], { type: image.mimeType }));
      }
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
      images.set(image.id, bitmap);
      check(
        bitmap.width === image.width && bitmap.height === image.height,
        image.path,
        "decoded dimensions differ from header",
      );
    }
    for (const [material, slots] of model.bindings)
      for (const { key, image } of slots)
        if (images.has(image.id)) material[key] = images.get(image.id);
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
function clips(doc, accessors, nodeIds, layouts) {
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
        ["LINEAR", "STEP", "CUBICSPLINE"].includes(interpolation),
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
        (b.type === "VEC3" || b.type === "VEC4" || b.type === "SCALAR") &&
          !b.index &&
          !b.joint &&
          !b.normalized &&
          b.target === undefined &&
          b.byteStride === undefined &&
          (b.type === "SCALAR"
            ? b.count %
                (a.count * (interpolation === "CUBICSPLINE" ? 3 : 1)) ===
              0
            : a.count * (interpolation === "CUBICSPLINE" ? 3 : 1) === b.count),
        key,
        "invalid animation output type or count for interpolation",
      );
      return {
        times: a.out,
        values: b.out,
        interpolation,
        scalar: b.type === "SCALAR",
      };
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
        ["translation", "rotation", "scale", "weights"].includes(property),
        key + ".target.path",
        "unsupported animation path",
      );
      const samples =
        pair.times.length * (pair.interpolation === "CUBICSPLINE" ? 3 : 1);
      const weights = property === "weights";
      const width = weights
        ? layouts[destination.mesh]?.width
        : property === "rotation"
          ? 4
          : 3;
      check(!weights || width, key + ".target.path", "missing morph targets");
      check(
        weights === pair.scalar && pair.values.length === samples * width,
        key,
        "wrong output width",
      );
      check(
        (budget -= weights ? pair.values.length : samples) >= 0,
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
