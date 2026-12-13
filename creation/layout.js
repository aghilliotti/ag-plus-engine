export const palette = {
  white: "ffffff",
  black: "11151e",
  red: "f43533",
  pink: "ff449f",
  violet: "985efe",
  purple: "985efe",
  blue: "3677ff",
  cyan: "2fffe2",
  teal: "0ca59d",
  green: "51ca68",
  gold: "ffb635",
  orange: "ff762f",
  yellow: "ffe142",
  silver: "bbc4d8",
};

// Explicit verbs choose the operation. The local model may supply numeric
// parameters but cannot opt into replication, expand the target set or name IDs.
const directions = {
  x: ["x", 1],
  y: ["y", 1],
  z: ["z", 1],
  right: ["x", 1],
  left: ["x", -1],
  up: ["y", 1],
  down: ["y", -1],
  forward: ["z", -1],
  back: ["z", 1],
};
const axes = { type: "string", enum: Object.keys(directions) };
const distance = { type: "number", minimum: 0.01, maximum: 100 };
const count = { type: "integer", minimum: 1, maximum: 24 };
const definitions = {
  align: { axis: axes },
  space: { axis: axes, distance },
  circle: { distance },
  repeat: { axis: axes, distance, count },
  ring: { distance, count },
  tint: { color: { type: "string", enum: Object.keys(palette) } },
  light: { intensity: { type: "number", minimum: 0, maximum: 1000 } },
};

export function operation(words) {
  if (/\btint\b/i.test(words)) return "tint";
  if (/^\s*(?:please\s+)?(?:repeat|duplicate|copy)\b/i.test(words))
    return /\b(?:circle|ring|circular)\b/i.test(words) ? "ring" : "repeat";
  if (/\balign\b/i.test(words)) return "align";
  if (/\b(?:space|distribute)\b/i.test(words)) return "space";
  if (/\b(?:circle|ring|circular)\b/i.test(words)) return "circle";
  if (/\b(?:lights?|intensity)\b/i.test(words)) return "light";
}

export function layoutSchema(kind) {
  const properties = definitions[kind];
  return {
    type: "object",
    additionalProperties: false,
    properties,
    required: Object.keys(properties),
  };
}

export function validateLayout(kind, args) {
  const { properties, required } = layoutSchema(kind);
  if (
    !args ||
    Object.getPrototypeOf(args) !== Object.prototype ||
    required.length !== Object.keys(args).length
  )
    throw Error("Invalid arrangement parameters.");
  for (const key of required) {
    const v = args[key],
      spec = properties[key];
    if (
      !Object.hasOwn(args, key) ||
      (spec.enum
        ? !spec.enum.includes(v)
        : !Number.isFinite(v) ||
          (spec.type === "integer" && !Number.isInteger(v)) ||
          v < spec.minimum ||
          v > spec.maximum)
    )
      throw Error("Check " + key + " for " + kind + ".");
  }
  return { kind, ...args };
}

export function parseLayout(kind, words) {
  const args = {};
  let s = words.toLowerCase().trim().replace(/[.!]$/, "").replace(/\s+/g, " ");
  if (kind === "repeat" || kind === "ring")
    s = s.replace(/\b(\d+) *(?:times?|copies|x)\b/, (_, n) => {
      args.count = Number(n);
      return " ";
    });
  if (Object.hasOwn(definitions[kind], "axis"))
    s = s.replace(/\b(x|y|z|left|right|up|down|forward|back)\b/, (dir) => {
      args.axis = dir;
      return " ";
    });
  if (kind === "tint") {
    s = s.replace(
      new RegExp("\\b(" + Object.keys(palette).join("|") + ")\\b", "g"),
      (color) => {
        args.color = color;
        return " ";
      },
    );
  } else if (kind !== "align") {
    s = s.replace(/\d+(?:\.\d+)?|\.\d+/, (n) => {
      args[kind === "light" ? "intensity" : "distance"] = Number(n);
      return " ";
    });
  }
  const verbs = {
    align: /\balign\b/g,
    space: /\b(?:space|distribute)\b/g,
    circle: /\b(?:circle|ring|circular|arrange|place|radius)\b/g,
    repeat: /\b(?:repeat|copy|duplicate)\b/g,
    ring: /\b(?:repeat|copy|duplicate|circle|ring|circular|radius)\b/g,
    tint: /\b(?:lights?|tint)\b/g,
    light: /\b(?:lights?|set|intensity)\b/g,
  };
  const extra = s
    .replace(verbs[kind], "")
    .replace(
      /\b(?:by|and|on|at|along|of|with|to|in|the|a|axis|apart|units?|meters?|m)\b|[,\s]/g,
      "",
    );
  if (extra)
    throw Error("Check the arrangement and use one operation per request.");
  return validateLayout(kind, args);
}

function copyBranches(scene, roots, actions, layout, children) {
  const ids = new Set(scene.nodes.map((n) => n.id));
  const nodes = [...roots];
  for (const n of nodes) nodes.push(...(children.get(n.id) ?? []));
  const sourceIds = new Set(nodes.map((n) => n.id));
  const lights = scene.lights?.filter((l) => sourceIds.has(l.node)) ?? [];
  const behaviors = actions?.filter((a) => sourceIds.has(a.id)) ?? [];
  const extra = nodes.length * layout.count;
  if (extra > 4096 || ids.size + extra > 100000)
    throw Error(
      "An array can add at most 4096 nodes and must fit the scene budget.",
    );
  if ((scene.lights?.length ?? 0) + lights.length * layout.count > 16)
    throw Error("Too many lights for that many copies.");
  const copies = [];
  const counters = new Map();
  for (let i = 1; i <= layout.count; i++) {
    const map = new Map();
    for (const node of nodes) {
      const base = node.id.slice(0, 112) + " copy";
      let suffix = counters.get(base) ?? 1;
      while (ids.has(base + " " + suffix)) suffix++;
      counters.set(base, suffix + 1);
      const id = base + " " + suffix;
      ids.add(id);
      map.set(node.id, id);
      copies.push({ source: node.id, copy: id });
    }
    for (const node of nodes) {
      const n = structuredClone(node);
      n.id = map.get(node.id);
      if (map.has(node.parent)) n.parent = map.get(node.parent);
      else {
        const p = (n.position ??= [0, 0, 0]);
        if (layout.kind === "ring") {
          // Original root stays fixed at angle zero on the positive X radius.
          const a = (i * Math.PI * 2) / (layout.count + 1);
          p[0] += (Math.cos(a) - 1) * layout.distance;
          p[2] += Math.sin(a) * layout.distance;
        } else {
          const [axis, sign] = directions[layout.axis];
          p["xyz".indexOf(axis)] += layout.distance * sign * i;
        }
      }
      scene.nodes.push(n);
    }
    for (const l of lights)
      scene.lights.push({ ...structuredClone(l), node: map.get(l.node) });
    for (const action of behaviors) {
      const copy = structuredClone(action);
      copy.id = map.get(action.id);
      if (map.has(action.target)) copy.target = map.get(action.target);
      actions.push(copy);
    }
  }
  return copies;
}

export function applyLayout(
  scene,
  roots,
  actions,
  layout,
  children,
  allLights,
) {
  const { kind } = layout;
  if (kind === "light" || kind === "tint") {
    const branch = new Set(roots.map((n) => n.id));
    for (const id of branch)
      for (const n of children.get(id) ?? []) branch.add(n.id);
    const lights =
      scene.lights?.filter((l) => allLights || branch.has(l.node)) ?? [];
    if (!lights.length) throw Error("No lights are attached to these objects.");
    for (const l of lights) {
      if (kind === "tint")
        l.color = palette[layout.color]
          .match(/../g)
          .map((pair) => (parseInt(pair, 16) / 255) ** 2.2);
      else l.intensity = layout.intensity;
    }
    return { affected: lights.length, copies: [] };
  }
  if (roots.some((n) => (n.parent ?? null) !== (roots[0].parent ?? null)))
    throw Error("Choose objects with the same parent for layout.");
  if (kind === "repeat" || kind === "ring") {
    if (kind === "ring" && roots.length > 1)
      throw Error("Choose one original for a circular array.");
    const copies = copyBranches(scene, roots, actions, layout, children);
    return { affected: copies.length, copies };
  }
  if (roots.length < 2) throw Error("Choose at least two objects to arrange.");
  const positions = roots.map(
    (n) => (n.position = [...(n.position ?? [0, 0, 0])]),
  );
  if (kind === "circle") {
    const x = positions.reduce((sum, p) => sum + p[0], 0) / roots.length;
    const z = positions.reduce((sum, p) => sum + p[2], 0) / roots.length;
    for (const [i, p] of positions.entries()) {
      const a = (i * Math.PI * 2) / positions.length;
      p[0] = x + layout.distance * Math.cos(a);
      p[2] = z + layout.distance * Math.sin(a);
    }
  } else {
    const [axis, sign] = directions[layout.axis];
    const j = "xyz".indexOf(axis);
    for (const [i, p] of positions.entries())
      p[j] = positions[0][j] + i * (layout.distance ?? 0) * sign;
  }
  return { affected: roots.length, copies: [] };
}
