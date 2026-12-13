import { constrainedResponse } from "./model.js";

const palette = {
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

const neutral = {
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  scale: 1,
  color: "keep",
  glow: "keep",
  finish: "keep",
};
const offset = { type: "number", minimum: -100, maximum: 100 };
const schema = {
  type: "object",
  additionalProperties: false,
  required: Object.keys(neutral),
  properties: {
    x: offset,
    y: offset,
    z: offset,
    yaw: { type: "number", minimum: -360, maximum: 360 },
    scale: { type: "number", minimum: 0.1, maximum: 10 },
    color: { type: "string", enum: ["keep", ...Object.keys(palette)] },
    glow: { type: "string", enum: ["keep", "on", "off"] },
    finish: { type: "string", enum: ["keep", "matte", "glossy", "metallic"] },
  },
};

function validate(edit, local = false) {
  if (
    !edit ||
    Object.getPrototypeOf(edit) !== Object.prototype ||
    Object.keys(edit).length !== schema.required.length ||
    !schema.required.every((key) => Object.hasOwn(edit, key))
  )
    throw Error("Invalid edit.");
  for (const [key, field] of Object.entries(schema.properties)) {
    const value = edit[key];
    if (field.type === "number") {
      if (
        !Number.isFinite(value) ||
        value < field.minimum ||
        value > field.maximum
      )
        throw RangeError("Edit exceeds the allowed range for " + key + ".");
    } else if (
      !field.enum.includes(value) &&
      !(
        local &&
        key === "color" &&
        typeof value === "string" &&
        /^#[0-9a-f]{6}$/.test(value)
      )
    ) {
      throw Error("Unknown " + key + " in edit.");
    }
  }
  if (schema.required.every((k) => edit[k] === neutral[k]))
    throw Error("No change requested.");
  return edit;
}

// Resolve a single target before inference. A model cannot choose a different
// object or return node IDs. Quoted names can include punctuation or verbs.
function targetFor(scene, text, selectedId) {
  const quotes = [...text.matchAll(/"([^"]*)"/g)];
  const named = quotes[0]?.[1];
  if (
    quotes.length > 1 ||
    (text.match(/"/g) ?? []).length !== quotes.length * 2 ||
    named === ""
  )
    throw Error("Use one object name in double quotes.");
  if (named) {
    const exact = scene.nodes.find((n) => n.id === named);
    const matches = exact
      ? [exact]
      : scene.nodes.filter((n) => n.id.toLowerCase() === named.toLowerCase());
    if (matches.length !== 1)
      throw Error("Check the object name and capitalization.");
    return {
      id: matches[0].id,
      words: text.replace(quotes[0][0], " "),
      explicit: true,
    };
  }
  const selected =
    /\b(?:the )?(?:selected(?: object| group| node| item)?|selection|this(?: object| group| node)?|it)\b/i;
  if (!selected.test(text)) {
    // Bare names are limited to the start of a command. Longest matches win,
    // so "paint Tower 2 blue" never falls back to a shorter sibling's name.
    const prefix = text.match(
      /^(?:(?:paint|color|recolor|move|raise|lower|scale|resize|turn|rotate|make|shift)\s+)?(?:the\s+)?/i,
    )[0];
    const tail = text.slice(prefix.length).toLowerCase();
    let match;
    for (const n of scene.nodes) {
      const name = n.id.toLowerCase();
      if (
        name.length < (match?.length ?? 0) ||
        !(tail === name || tail.startsWith(name + " "))
      )
        continue;
      if (match?.length === name.length)
        throw Error("Use the exact object name in double quotes.");
      match = n.id;
    }
    if (match)
      return {
        id: match,
        words: prefix + text.slice(prefix.length + match.length),
        explicit: true,
      };
  }
  if (!scene.nodes.some((n) => n.id === selectedId))
    throw Error("Select an object or quote its name.");
  return {
    id: selectedId,
    words: text.replace(selected, " "),
    explicit: selected.test(text),
  };
}

function parseEdit(text) {
  const edit = { ...neutral };
  const vectors = {
    left: ["x", -1],
    right: ["x", 1],
    up: ["y", 1],
    down: ["y", -1],
    forward: ["z", -1],
    forwards: ["z", -1],
    back: ["z", 1],
    backward: ["z", 1],
    backwards: ["z", 1],
  };
  function translate(direction, amount) {
    const [axis, sign] = vectors[direction];
    edit[axis] += sign * Number(amount);
    return " ";
  }
  const number = "([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))";
  const direction = "(" + Object.keys(vectors).join("|") + ")";
  const units = "(?:\\s*(?:units?|meters?|m)\\b)?";
  const colors = new RegExp(
    "\\b(" + Object.keys(palette).join("|") + ")\\b|#[0-9a-f]{6}\\b",
    "g",
  );
  const rest = text
    .toLowerCase()
    .trim()
    .replace(/[.!]$/, "")
    .replace(/\s+/g, " ")
    .replace(/\braise\b/g, "up")
    .replace(/\blower\b/g, "down")
    .replace(
      new RegExp("\\b" + direction + " (?:by )?" + number + units, "g"),
      (_, dir, n) => translate(dir, n),
    )
    .replace(
      new RegExp(number + units + " " + direction + "\\b", "g"),
      (_, n, dir) => translate(dir, n),
    )
    .replace(
      new RegExp(
        "\\b(?:rotate|turn|yaw) (?:by )?" +
          number +
          "(?: *(?:degrees?|deg|°))?",
        "g",
      ),
      (_, n) => {
        edit.yaw += Number(n);
        return " ";
      },
    )
    .replace(
      new RegExp("\\b(?:scale|resize) (?:by |to )?" + number + "(x|%)?", "g"),
      (_, n, unit) => {
        edit.scale *= Number(n) / (unit === "%" ? 100 : 1);
        return " ";
      },
    )
    .replace(
      new RegExp(number + "% (bigger|larger|smaller)", "g"),
      (_, n, how) => {
        edit.scale *= 1 + ((how === "smaller" ? -1 : 1) * Number(n)) / 100;
        return " ";
      },
    )
    .replace(/\b(?:remove|disable|no|turn off) (?:the )?glow\b/g, () => {
      edit.glow = "off";
      return " ";
    })
    .replace(/\b(?:glow|glowing|luminous|emissive)\b/g, () => {
      edit.glow = "on";
      return " ";
    })
    .replace(/\b(?:matte|glossy|metallic)\b/g, (word) => {
      edit.finish = word;
      return " ";
    })
    .replace(colors, (word) => {
      edit.color = word;
      return " ";
    })
    .replace(
      /\b(?:move|shift|paint|color|recolor|make|the|a|with|and|then|please)\b|[,;\s]/g,
      "",
    );
  if (rest)
    throw Error("Try “move selected right 2” or “paint selected cyan”.");
  return validate(edit, true);
}

function rotateY(q, degrees) {
  const [x, y, z, w] = q ?? [0, 0, 0, 1],
    angle = (degrees * Math.PI) / 360;
  const s = Math.sin(angle),
    c = Math.cos(angle);
  return [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y];
}

function applyMaterial(scene, target, edit) {
  const children = new Map();
  for (const n of scene.nodes) {
    if (!children.has(n.parent)) children.set(n.parent, []);
    children.get(n.parent).push(n);
  }
  const branch = new Set([target]);
  for (const node of branch)
    for (const child of children.get(node.id) ?? []) branch.add(child);
  const meshes = [...branch].filter((n) => n.mesh);
  if (!meshes.length) throw Error("This group contains no meshes to recolor.");
  const shared = new Set(
    scene.nodes.filter((n) => !branch.has(n)).map((n) => n.material),
  );
  const materials = (scene.materials ??= []);
  const index = new Map(materials.map((m) => [m.id, m]));
  const edited = new Map();
  for (const node of meshes) {
    const key = node.material;
    if (edited.has(key)) {
      node.material = edited.get(key);
      continue;
    }
    let material = index.get(key);
    if (!material || shared.has(key)) {
      if (materials.length >= 4096)
        throw Error("Scene has too many materials for a private copy.");
      const base = target.id.slice(0, 100) + " finish";
      let id = base;
      for (let i = 2; index.has(id); i++) id = base + " " + i;
      material = { ...material, id };
      materials.push(material);
      index.set(id, material);
      node.material = id;
    }
    edited.set(key, material.id);
    if (edit.color !== "keep") {
      const hex = palette[edit.color] ?? edit.color.slice(1);
      material.color = hex
        .match(/../g)
        .map((c) => (parseInt(c, 16) / 255) ** 2.2);
    }
    const intensity = Math.max(...(material.emissive ?? [0]));
    if (edit.glow === "off") material.emissive = [0, 0, 0];
    else if (edit.glow === "on" || (intensity > 0 && edit.color !== "keep")) {
      const color = material.color ?? [1, 1, 1];
      const peak = Math.max(...color);
      material.emissive = color.map(
        (v) => (peak ? v / peak : 1) * (edit.glow === "on" ? 2 : intensity),
      );
    }
    if (edit.finish !== "keep") {
      material.metallic = edit.finish === "metallic" ? 0.92 : 0;
      material.roughness =
        edit.finish === "matte" ? 0.94 : edit.finish === "glossy" ? 0.09 : 0.24;
    }
  }
  return meshes.length;
}

function applyEdit(scene, id, edit) {
  const node = scene.nodes.find((n) => n.id === id);
  if (edit.x || edit.y || edit.z) {
    const p = node.position ?? [0, 0, 0];
    node.position = [p[0] + edit.x, p[1] + edit.y, p[2] + edit.z];
  }
  if (edit.yaw) node.rotation = rotateY(node.rotation, edit.yaw);
  if (edit.scale !== 1)
    node.scale = (node.scale ?? [1, 1, 1]).map((x) => x * edit.scale);
  if (edit.color !== "keep" || edit.glow !== "keep" || edit.finish !== "keep")
    return applyMaterial(scene, node, edit);
  return 0;
}

/** Apply a bounded edit to a private copy. Keep every node ID and hierarchy link. */
export async function refineScene(
  scene,
  prompt,
  { selectedId, useAI = false, signal } = {},
) {
  signal?.throwIfAborted();
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 1000)
    throw TypeError("Describe an edit in 1–1000 characters.");
  if (scene?.format !== "ag-scene-1" || !Array.isArray(scene.nodes))
    throw TypeError("Expected a native scene.");
  const copy = structuredClone(scene);
  const { id, words, explicit } = targetFor(
    copy,
    prompt.trim().replace(/[“”]/g, '"'),
    selectedId,
  );
  let edit, warning;
  // Never give a model an opportunity to infer a target from an unknown name.
  if (useAI === true && explicit) {
    try {
      edit = validate(
        await constrainedResponse(
          "Translate this edit of one already selected 3D object into a JSON object. " +
            "Use relative movement in parent units, positive x right, y up, z back. " +
            "yaw is degrees around Y. scale is a factor. Keep unmentioned values exactly as in " +
            JSON.stringify(neutral) +
            ". Description: " +
            JSON.stringify(words),
          schema,
          signal,
        ),
      );
    } catch (error) {
      signal?.throwIfAborted();
      if (error?.name === "AbortError") throw error;
      warning = "On-device edit unavailable. Used the offline editor.";
    }
  }
  signal?.throwIfAborted();
  const mode = edit ? "ai" : "local";
  edit ??= parseEdit(words);
  const affected = applyEdit(copy, id, edit);
  const summary =
    (mode === "ai" ? "On-device AI" : "Offline editor") +
    " · " +
    id +
    (affected ? " · " + affected + " mesh" + (affected === 1 ? "" : "es") : "");
  return { scene: copy, mode, warning, summary, targetId: id, edit };
}
