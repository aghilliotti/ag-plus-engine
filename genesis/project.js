import { validateDoors, copyDoors } from "./doors.js";
import { compileGenesis, discardUnused, linkCopies } from "./assets.js";
// An envelope leaves native scene documents portable across tools.
export function loadProject(data, sdk, cache) {
  const project =
    data?.format === "ag-scene-1"
      ? {
          format: "genesis-1",
          title: data.nodes?.length ? "Imported scene" : "Untitled",
          scene: data,
          actions: [],
        }
      : data;
  if (
    project?.format !== "genesis-1" ||
    typeof project.title !== "string" ||
    !Array.isArray(project.actions)
  )
    throw Error("Expected a Genesis project or a native ag-scene-1 document.");
  const compiled = compileGenesis(project, sdk, cache);
  const ids = new Set();
  const byId = new Map(project.scene.nodes.map((n) => [n.id, n]));
  const parents = new Set(project.scene.nodes.map((n) => n.parent));
  const collectibles = new Set(
    project.actions.filter((a) => a.type === "collect").map((a) => a.id),
  );
  for (const action of project.actions) {
    if (
      !compiled.scene.has(action.id) ||
      ids.has(action.id) ||
      !["spin", "float", "collect", "switch"].includes(action.type) ||
      !Number.isFinite(action.speed) ||
      action.speed < 0.1 ||
      action.speed > 10
    )
      throw Error(
        "Unknown or duplicate action, missing object or invalid speed.",
      );
    const node = byId.get(action.id);
    if (action.type === "switch") {
      const target = byId.get(action.target);
      if (
        !target?.mesh ||
        target.solid ||
        target === node ||
        parents.has(target.id) ||
        collectibles.has(target.id)
      )
        throw Error(
          "Switch targets must be other non-solid, non-collectible mesh leaves.",
        );
    }
    if (!node.mesh || node.solid || parents.has(node.id))
      throw Error("Behaviors need a non-solid mesh without children.");
    ids.add(action.id);
  }
  validateDoors(project);
  return { project, compiled };
}

export function unique(items, name) {
  const keys = new Set(items.map((x) => x.id));
  const base = name.slice(0, 116);
  if (!keys.has(base)) return base;
  for (let i = 2; ; i++) if (!keys.has(base + " " + i)) return base + " " + i;
}

// Breadth-first order also works when a parent follows a child in the file.
export function subtree(scene, id) {
  const children = new Map();
  for (const n of scene.nodes) {
    if (!children.has(n.parent)) children.set(n.parent, []);
    children.get(n.parent).push(n.id);
  }
  const ids = [id];
  for (const current of ids) ids.push(...(children.get(current) || []));
  return ids;
}

export function branch(project, id, copy) {
  const s = project.scene;
  const ids = new Set(subtree(s, id));
  if (!copy) {
    s.nodes = s.nodes.filter((n) => !ids.has(n.id));
    s.lights = s.lights?.filter((l) => !ids.has(l.node)) ?? [];
    project.actions = project.actions.filter(
      (a) => !ids.has(a.id) && !ids.has(a.target),
    );
    if (project.doors)
      project.doors = project.doors.filter(
        (r) => !ids.has(r.door) && !r.switches.some((k) => ids.has(k)),
      );
    discardUnused(project);
    return s.nodes[0]?.id;
  }
  const names = new Map();
  const nodes = new Map(s.nodes.map((n) => [n.id, n]));
  for (const key of ids) {
    const n = structuredClone(nodes.get(key));
    n.id = unique(s.nodes, key + " copy");
    if (key === id) (n.position ??= [0, 0, 0])[0] += 1;
    else n.parent = names.get(n.parent);
    names.set(key, n.id);
    s.nodes.push(n);
  }
  for (const l of [...(s.lights || [])])
    if (names.has(l.node)) s.lights.push({ ...l, node: names.get(l.node) });
  for (const a of [...project.actions])
    if (names.has(a.id))
      project.actions.push({
        ...a,
        id: names.get(a.id),
        ...(a.type === "switch"
          ? { target: names.get(a.target) ?? a.target }
          : {}),
      });
  copyDoors(
    project,
    Array.from(names, ([source, copy]) => ({ source, copy })),
  );
  linkCopies(
    project,
    Array.from(names, ([source, copy]) => ({ source, copy })),
  );
  return names.get(id);
}

export function privateMaterial(scene, node) {
  const mats = (scene.materials ??= []);
  let m = mats.find((x) => x.id === node.material);
  if (
    !m ||
    scene.nodes.some((n) => n !== node && n.material === node.material)
  ) {
    node.material = unique(mats, node.id + " finish");
    m = { ...m, id: node.material };
    mats.push(m);
  }
  return m;
}

export function beacon() {
  const scene = {
    format: "ag-scene-1",
    camera: { eye: [8, 7.5, 12], target: [0, 1.35, 0], fov: 0.836 },
    lights: [
      {
        type: "point",
        node: "Lantern",
        color: [1, 0.5, 0.15],
        intensity: 2,
        range: 3,
      },
    ],
    meshes: [
      { id: "Block", type: "box" },
      { id: "Round", type: "sphere", segments: 12, radius: 0.5 },
    ],
    materials: Object.entries({
      porcelain: [0.92, 0.81, 0.61],
      brick: [0.93, 0.075, 0.035],
      slate: [0.025, 0.056, 0.1],
      ocean: [0.025, 0.26, 0.51],
      tide: [0.05, 0.57, 0.69],
      foam: [0.68, 0.95, 1],
      rock: [0.14, 0.19, 0.28],
      clay: [0.41, 0.19, 0.112],
      sand: [0.94, 0.52, 0.22],
      grass: [0.33, 0.68, 0.12],
      jade: [0.018, 0.32, 0.21],
      leaf: [0.025, 0.53, 0.32],
      gold: [1, 0.48, 0.02],
      light: [1, 0.81, 0.2],
    }).map(([id, color]) => ({
      id,
      color,
      roughness: 0.7,
      ...(id === "light" ? { emissive: [1, 0.42, 0.025] } : {}),
    })),
    nodes: [],
  };
  function group(id, position) {
    scene.nodes.push({ id, position });
    return id;
  }
  function add(
    parent,
    id,
    material,
    position,
    scale,
    solid = false,
    mesh = "Block",
  ) {
    scene.nodes.push({
      id: unique(scene.nodes, id),
      parent,
      mesh,
      material,
      position,
      scale,
      solid,
    });
  }
  const tower = group("Lighthouse", [-0.62, 0.78, -0.5]);
  add(tower, "Lantern", "light", [0, 3.02, 0], [0.84, 0.78, 0.84]);
  for (let i = 0; i < 4; i++)
    add(
      tower,
      "Storey " + (i + 1),
      i % 2 ? "brick" : "porcelain",
      [0, 0.3 + 0.6 * i, 0],
      [1.25 - i * 0.08, 0.61, 1.25 - i * 0.08],
      true,
    );
  add(tower, "Balcony", "slate", [0, 2.5, 0], [1.58, 0.2, 1.58], true);
  add(tower, "Canopy", "brick", [0, 3.49, 0], [1.36, 0.18, 1.36]);
  add(tower, "Cupola", "brick", [0, 3.59, 0], [1.1, 0.66, 1.1], false, "Round");
  add(tower, "Mast", "slate", [0, 4, 0], [0.055, 0.55, 0.055]);
  add(tower, "Pennant", "gold", [0.23, 4.18, 0], [0.47, 0.21, 0.035]);
  for (const x of [-0.46, 0.46])
    for (const z of [-0.46, 0.46])
      add(tower, "Railing", "slate", [x, 3, z], [0.08, 0.84, 0.08]);
  add(tower, "Entrance", "slate", [0, 0.43, 0.635], [0.51, 0.89, 0.045]);
  for (const y of [1.45, 2.1])
    for (const side of [true, false])
      add(
        tower,
        "Window",
        "slate",
        side ? [0, y, 0.55 - y * 0.04] : [0.55 - y * 0.04, y, 0],
        side ? [0.23, 0.32, 0.12] : [0.12, 0.32, 0.23],
      );
  const base = group("Archipelago", [0, 0, 0]);
  add(base, "Deep water", "ocean", [0, -0.65, 0], [7.98, 0.98, 7.98], true);
  add(base, "Surface", "tide", [0, -0.09, 0], [8, 0.18, 8], true);
  add(base, "Sandbank", "sand", [-0.2, 0.1, -0.35], [5.5, 0.22, 4.3], true);
  add(base, "Cliff", "clay", [-0.52, 0.36, -0.65], [4.75, 0.45, 3.7], true);
  add(base, "Meadow", "grass", [-0.52, 0.68, -0.65], [4.78, 0.21, 3.73], true);
  for (let i = 0; i < 6; i++)
    add(
      base,
      "Pier",
      "porcelain",
      [-0.6, 0.755 - i * 0.108, 0.65 + i * 0.53],
      [1.02, 0.16, 0.49],
      true,
    );
  for (let i = 0; i < 5; i++)
    add(
      base,
      "Stepping stone",
      "rock",
      [2.14, 0.13 + i * 0.06, 1.15 - i * 0.8],
      [0.79, 0.36, 0.69],
      true,
      "Round",
    );
  for (const [j, [x, z, h]] of [
    [-2.35, -1.62, 1.76],
    [-2, -0.27, 1.24],
    [0.74, -1.9, 1.87],
    [1.37, -1.28, 1.12],
    [0.82, 0.44, 0.87],
  ].entries()) {
    const p = group("Pine " + (j + 1), [x, 0.79, z]);
    add(p, "Trunk", "clay", [0, h * 0.3, 0], [0.17, h * 0.6, 0.17], true);
    for (let k = 0; k < 3; k++) {
      const w = (0.67 - 0.13 * k) * Math.sqrt(h);
      add(
        p,
        "Foliage",
        k % 2 ? "leaf" : "jade",
        [0, h * (0.47 + k * 0.2), 0],
        [w, h * 0.32, w],
      );
    }
  }
  const ocean = group("Whitecaps", [0, 0, 0]);
  for (let i = 0; i < 28; i++) {
    let x = Math.sin(i * 17) * 3.42,
      z = Math.cos(i * 37) * 3.59;
    if ((Math.abs(x) < 3 && Math.abs(z + 0.3) < 2.6) || Math.abs(x + 0.6) < 0.8)
      continue;
    add(
      ocean,
      "Ripple",
      "foam",
      [x, 0.015, z],
      [0.32 + (i % 4) * 0.12, 0.038, 0.067],
    );
  }
  for (const [j, [x, y, z]] of [
    [-3.6, 3, 1],
    [1.8, 3.95, -3.1],
  ].entries()) {
    const c = group("Cloud " + (j + 1), [x, y, z]);
    add(c, "Mist", "foam", [0, 0, 0], [1.72, 0.34, 0.55]);
    add(c, "Vapor", "foam", [-0.16, 0.24, 0], [0.79, 0.24, 0.48]);
  }
  const actions = [];
  for (const [i, position] of [
    [2.9, 1, 1.5],
    [-2, 1.64, 2.1],
    [1.45, 2.69, -0.14],
  ].entries()) {
    const id = "Sunstone " + (i + 1);
    add(null, id, "light", position, [0.34, 0.34, 0.34]);
    scene.nodes.at(-1).rotation = [0, 0, 0.382683432, 0.923879533];
    actions.push({ id, type: "collect", speed: 1 });
  }
  return { format: "genesis-1", title: "Beacon Isle", scene, actions };
}

// Native unit boxes keep the terrain editable by any ag-scene-1 consumer.
// The mesh name identifies tiles even after their group is duplicated.
export function terrain(scene, origin) {
  const id = unique(scene.nodes, "Terrain");
  const mesh = unique(scene.meshes, "Ground tile");
  scene.meshes.push({ id: mesh, type: "box" });
  const materials = (scene.materials ??= []);
  const shades = [
    [0.085, 0.39, 0.22],
    [0.095, 0.44, 0.245],
  ].map((color) => {
    const id = unique(materials, "Fern");
    materials.push({ id, color });
    return id;
  });
  scene.nodes.push({ id, position: origin });
  for (let x = -5; x <= 5; x++)
    for (let z = -5; z <= 5; z++) {
      scene.nodes.push({
        id: unique(scene.nodes, id + " [" + x + ", " + z + "]"),
        mesh,
        parent: id,
        material: shades[(x + z) & 1],
        position: [x, -0.5, z],
        scale: [1, 1, 1],
        solid: true,
      });
    }
  return id;
}

export function groundTile(node) {
  return (
    node?.parent &&
    /^Ground tile( [0-9]+)?$/.test(node.mesh) &&
    node.position &&
    node.scale &&
    node.scale[1] > 0
  );
}

// Scale around the bottom face so a hill doesn't move the base.
export function sculpt(scene, center, amount, radius) {
  if (!groundTile(center)) throw Error("Click a terrain tile to sculpt.");
  for (const n of scene.nodes) {
    if (n.parent !== center.parent || n.mesh !== center.mesh || !groundTile(n))
      continue;
    const distance = Math.hypot(
      n.position[0] - center.position[0],
      n.position[2] - center.position[2],
    );
    if (distance >= radius) continue;
    const before = n.scale[1];
    n.scale[1] = Math.min(
      9,
      Math.max(0.1, before + amount * (1 - distance / radius)),
    );
    n.position[1] += (n.scale[1] - before) / 2;
  }
}
