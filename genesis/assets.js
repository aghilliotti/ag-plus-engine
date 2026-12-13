// These two functions are also embedded in exported HTML. Keep them self-contained.
export async function decodeAssets(assets, sdk, cache) {
  if (!Array.isArray(assets) || assets.length > 8)
    throw Error("Up to eight GLB assets are supported.");
  let bytes = 0,
    vertices = 0,
    pixels = 0,
    indices = 0;
  const images = new Set(),
    added = [];
  try {
    for (const asset of assets) {
      const { data, parts } = asset;
      if (
        typeof asset.name !== "string" ||
        asset.name.length > 255 ||
        typeof data !== "string" ||
        !data.length ||
        !Array.isArray(parts) ||
        parts.length > 512
      )
        throw Error("Invalid GLB asset record.");
      bytes += data.length;
      if (bytes > 4 * 1024 * 1024)
        throw Error("Keep embedded GLBs under 3 MiB combined.");
      if (!cache.has(data)) {
        const buffer = Uint8Array.from(atob(data), (c) =>
          c.charCodeAt(0),
        ).buffer;
        const model = await sdk.loadModel(buffer);
        cache.set(data, model);
        added.push(data);
      }
      const model = cache.get(data);
      if (!model.scene.size || model.scene.size > 512)
        throw Error("Each GLB must have between 1 and 512 nodes.");
      const items = model.scene.update();
      if (!items.length) throw Error("GLB has no visible geometry.");
      for (const item of items) {
        indices += item.mesh.indices.length;
        if (indices > 3000000)
          throw Error("Embedded assets exceed one million triangles.");
        vertices += item.mesh.positions.length / 3;
        if (vertices > 500000)
          throw Error("Embedded assets exceed 500,000 vertices.");
        for (const [key, value] of Object.entries(item.material)) {
          if (!key.endsWith("Texture") || !value || images.has(value)) continue;
          images.add(value);
          pixels += value.width * value.height;
          if (pixels > 8000000)
            throw Error("Embedded textures exceed eight megapixels.");
        }
      }
    }
  } catch (error) {
    for (const data of added) {
      cache.get(data).dispose();
      cache.delete(data);
    }
    throw error;
  }
}

export function compileGenesis(project, sdk, cache) {
  const world = sdk.compileScene(project.scene);
  if (!project.assets?.length) return world;
  const byMesh = new Map(),
    players = [],
    bound = new Set();
  function multiply([x, y, z, w], [a, b, c, d]) {
    return [
      w * a + x * d + y * c - z * b,
      w * b + y * d + z * a - x * c,
      w * c + z * d + x * b - y * a,
      w * d - x * a - y * b - z * c,
    ];
  }
  // Each compiled world owns animated arrays. The decoded GLB is shared by
  // history snapshots and serves only as a temporary SDK pose evaluator.
  function player(asset, model, items) {
    if (asset.clip == null) return;
    const clip = model.animations[asset.clip],
      speed = asset.speed ?? 1;
    if (
      !Number.isInteger(asset.clip) ||
      !clip ||
      !Number.isFinite(speed) ||
      speed < 0.1 ||
      speed > 4 ||
      (asset.loop !== undefined && typeof asset.loop !== "boolean") ||
      !Array.isArray(asset.links) ||
      asset.links.length > project.scene.nodes.length
    )
      throw Error("Invalid GLB clip or playback controls.");
    const links = asset.links.map(({ source, target }) => {
      if (
        bound.has(target) ||
        !world.scene.has(target) ||
        !model.scene.has(source)
      )
        throw Error("Broken GLB animation link.");
      bound.add(target);
      const ref = model.scene.get(source),
        local = world.scene.get(target);
      const [x, y, z, w] = ref.rotation;
      return {
        source,
        write: world.scene.bindTransform(target),
        offset: local.position.map((v, i) => v - ref.position[i]),
        factor: local.scale.map((v, i) => v / ref.scale[i]),
        rotation: multiply(local.rotation, [-x, -y, -z, w]),
      };
    });
    const dynamic = [];
    for (const row of items.values()) {
      if (row.mesh.revision === undefined) continue;
      const source = row.mesh,
        mesh = { ...source };
      for (const key of ["positions", "normals", "tangents"])
        if (source[key]) mesh[key] = source[key].slice();
      dynamic.push({ source, mesh });
      items.set(row.id, { ...row, mesh });
    }
    const animator = new sdk.SceneAnimator(model.scene);
    players.push((seconds) => {
      try {
        animator.play(clip, { loop: asset.loop ?? true, at: seconds * speed });
        model.scene.update();
        for (const a of links) {
          const n = model.scene.get(a.source);
          a.write(
            n.position.map((x, i) => x + a.offset[i]),
            multiply(a.rotation, n.rotation),
            n.scale.map((v, i) => v * a.factor[i]),
          );
        }
        for (const { source, mesh } of dynamic) {
          mesh.positions.set(source.positions);
          if (mesh.normals) mesh.normals.set(source.normals);
          if (mesh.tangents) mesh.tangents.set(source.tangents);
          mesh.revision++;
        }
      } finally {
        animator.stop({ restore: true });
        model.scene.update();
      }
    });
  }
  let vertices = 0,
    indices = 0;
  for (const asset of project.assets) {
    const model = cache?.get(asset.data);
    if (!model) throw Error("GLB data has not finished loading.");
    const items = new Map(model.scene.update().map((item) => [item.id, item]));
    player(asset, model, items);
    for (const part of asset.parts) {
      const item = items.get(part.node);
      if (
        !item ||
        byMesh.has(part.mesh) ||
        !project.scene.meshes.some(
          (m) => m.type === "box" && m.id === part.mesh,
        )
      )
        throw Error("Invalid or duplicate GLB geometry reference.");
      byMesh.set(part.mesh, item);
    }
  }
  for (const n of project.scene.nodes) {
    const part = byMesh.get(n.mesh);
    if (!part) continue;
    const { mesh, material } = part;
    vertices += mesh.positions.length / 3;
    indices += mesh.indices.length;
    if (vertices > 2000000 || indices > 12000000)
      throw Error("Scene exceeds GLB instance limits.");
    const edited = n.material ? world.scene.get(n.id).material : {};
    world.scene.set(n.id, { mesh, material: { ...material, ...edited } });
  }
  world.scene.update();
  world.rebuildColliders();
  if (players.length)
    world.seekModels = (seconds) => {
      for (const sample of players) sample(seconds);
    };
  return world;
}

export function encodeAsset(buffer) {
  const bytes = new Uint8Array(buffer);
  if (!bytes.length || bytes.length > 3 * 1024 * 1024)
    throw Error("Choose a GLB up to 3 MiB.");
  let binary = "";
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(binary);
}

// The editor uses an outer placement group and preserves each primitive's
// source coordinates. One fit transform centers the initial rendered pose.
export function placeModel(project, asset, model, position, diameter, unique) {
  const scene = project.scene;
  const group = unique(
    scene.nodes,
    asset.name
      .replace(/\.glb$/i, "")
      .trim()
      .slice(0, 62) || "Model",
  );
  const rows = model.scene.update(),
    parts = new Map(rows.map((row) => [row.id, row]));
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const { mesh, matrix: m } of rows) {
    const p = mesh.positions;
    for (let i = 0; i < p.length; i += 3)
      for (let j = 0; j < 3; j++) {
        const x =
          p[i] * m[j] + p[i + 1] * m[j + 4] + p[i + 2] * m[j + 8] + m[j + 12];
        min[j] = Math.min(min[j], x);
        max[j] = Math.max(max[j], x);
      }
  }
  const span = Math.max(...max.map((x, i) => x - min[i]));
  if (!Number.isFinite(span) || span < 1e-6)
    throw Error("Model has no measurable extent.");
  const scale = diameter / span;
  scene.nodes.push({ id: group, position, scale: [scale, scale, scale] });
  const origin = unique(scene.nodes, group + " origin");
  scene.nodes.push({
    id: origin,
    parent: group,
    position: min.map((v, i) => -(max[i] + v) / 2),
  });
  const ids = new Map();
  const materials = (scene.materials ??= []);
  const keys = [
    "color",
    "opacity",
    "metallic",
    "roughness",
    "doubleSided",
    "alphaMode",
    "alphaCutoff",
    "emissive",
  ];
  function insert(id) {
    if (ids.has(id)) return ids.get(id);
    const { parent, position, scale, rotation } = model.scene.get(id);
    const n = {
      parent: parent ? insert(parent) : origin,
      position,
      scale,
      rotation,
    };
    n.id = unique(scene.nodes, group + " " + id);
    ids.set(id, n.id);
    const row = parts.get(id);
    if (row) {
      n.mesh = unique(scene.meshes, n.id);
      scene.meshes.push({ id: n.mesh, type: "box" });
      asset.parts.push({ mesh: n.mesh, node: id });
      n.material = unique(materials, n.id);
      const mat = { id: n.material };
      for (const k of keys)
        if (row.material[k] !== undefined)
          mat[k] = ArrayBuffer.isView(row.material[k])
            ? Array.from(row.material[k])
            : row.material[k];
      materials.push(mat);
    }
    scene.nodes.push(n);
    return n.id;
  }
  for (const row of rows) insert(row.id);
  for (const light of model.lights) {
    (scene.lights ??= []).push({ ...light, node: insert(light.node) });
  }
  if (model.animations.length) {
    asset.clip = 0;
    asset.links = Array.from(ids, ([source, target]) => ({ source, target }));
  }
  (project.assets ??= []).push(asset);
  return group;
}

export function discardUnused(project) {
  if (!project.assets?.length) return;
  const used = new Set(project.scene.nodes.map((n) => n.mesh));
  const deleted = new Set(),
    nodes = new Set(project.scene.nodes.map((n) => n.id));
  for (const asset of project.assets) {
    if (asset.links)
      asset.links = asset.links.filter((l) => nodes.has(l.target));
    asset.parts = asset.parts.filter((part) => {
      if (used.has(part.mesh)) return true;
      deleted.add(part.mesh);
      return false;
    });
  }
  project.assets = project.assets.filter((asset) => asset.parts.length);
  project.scene.meshes = project.scene.meshes.filter((m) => !deleted.has(m.id));
}

export function linkCopies(project, copies) {
  for (const a of project.assets ?? []) {
    if (!a.links) continue;
    const sources = new Map(a.links.map((l) => [l.target, l.source]));
    for (const { source, copy } of copies)
      if (sources.has(source)) {
        a.links.push({ source: sources.get(source), target: copy });
        sources.set(copy, sources.get(source));
      }
  }
}
