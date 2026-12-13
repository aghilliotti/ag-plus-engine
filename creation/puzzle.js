// The model may choose bounded puzzle parameters. Only the builder creates
// IDs, door links, geometry, rewards and the player-facing instructions.
export const puzzleFields = {
  switchCount: { type: "integer", minimum: 2, maximum: 6 },
  condition: { type: "string", enum: ["sequence", "all", "any"] },
  pattern: { type: "string", enum: ["ascending", "descending", "alternating"] },
};

export function requestsPuzzle(text) {
  if (/\b(?:no|without)(?: a)? (?:puzzles?|switch(?:es)?|doors?)\b/.test(text))
    return false;
  return /\b(?:puzzles?|switches|switch[- ](?:door|lock|puzzle)|vault|combination|locked (?:door|gate)|unlock|door logic)\b/.test(
    text,
  );
}

export function puzzleSchema(base) {
  return {
    ...base,
    properties: { ...base.properties, ...puzzleFields },
    required: [...base.required, ...Object.keys(puzzleFields)],
  };
}

export function extractPuzzle(answer) {
  if (!answer || Object.getPrototypeOf(answer) !== Object.prototype)
    throw Error("Invalid puzzle response");
  const { switchCount, condition, pattern, ...base } = answer;
  if (
    !Number.isInteger(switchCount) ||
    switchCount < 2 ||
    switchCount > 6 ||
    !puzzleFields.condition.enum.includes(condition) ||
    !puzzleFields.pattern.enum.includes(pattern)
  )
    throw Error("Invalid switch parameters");
  return { base, puzzle: { switchCount, condition, pattern } };
}

function explicitCode(text) {
  const code = text
    .replace(
      /,\s*\d+\s+(?:gems?|pines?|palms?|towers?|collectibles?|coins?|switches)\b/g,
      ";",
    )
    .match(
      /\b(?:code|combination|sequence|order)\s*(?::|is|of|=)?\s*(\d+(?:\s*(?:-|,|→|then)\s*\d+)+)/,
    )?.[1];
  if (!code) return;
  const order = code.match(/\d+/g).map(Number);
  if (
    order.length > 6 ||
    new Set(order).size !== order.length ||
    !order.every((value) => value >= 1 && value <= order.length)
  )
    throw Error(
      "Use each switch number once in a combination, for example 3-1-2.",
    );
  return order;
}

export function puzzlePlan(text, base, model) {
  const named = ["zero", "one", "two", "three", "four", "five", "six"];
  const amount = text
    .replace(/\bany one switch\b/g, "any switch")
    .match(
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]+(?:(?:colored|glowing|ordered) )?switch(?:es)?\b/,
    )?.[1];
  const requested =
    amount === undefined
      ? undefined
      : /^\d+$/.test(amount)
        ? Number(amount)
        : named.indexOf(amount);
  const code = explicitCode(text);
  const count = requested ?? code?.length ?? model?.switchCount ?? 3;
  if (count < 2 || count > 6 || (code && code.length !== count))
    throw Error("Choose 2–6 switches and include each in the combination.");
  let mode = model?.condition ?? "sequence";
  if (code) mode = "sequence";
  else if (/\b(?:any order|unordered)\b/.test(text)) mode = "all";
  else if (
    /\b(?:in order|ordered|combination|sequence|reverse|descending|ascending)\b/.test(
      text,
    )
  )
    mode = "sequence";
  else if (
    /\b(?:all (?:of )?(?:the )?(?:(?:\d+|two|three|four|five|six) )?switches|every switch)\b/.test(
      text,
    )
  )
    mode = "all";
  else if (/\b(?:any|either|one of)\b/.test(text)) mode = "any";
  const pattern = /\b(?:reverse|descending|backwards)\b/.test(text)
    ? "descending"
    : /\b(?:ascending|lowest first)\b/.test(text)
      ? "ascending"
      : (model?.pattern ?? "alternating");
  const order =
    code ??
    Array.from({ length: count }, (_, i) => {
      if (mode !== "sequence" || pattern === "ascending") return i + 1;
      if (pattern === "descending") return count - i;
      return i % 2 === 0 ? count - i / 2 : (i + 1) / 2;
    });
  if (
    /\b(?:no|zero|without|0) (?:gems?|collectibles?|rewards?|coins?)\b/.test(
      text,
    )
  )
    base.collectibles = 0;
  else if (!base.collectibles) base.collectibles = 1;
  return { mode, order };
}

// The entire lock, clue pips, enclosure and rewards share a parent so the
// editor can move or duplicate the complete mechanism. The closed solid and
// surrounding walls obstruct picking from every side until the door opens.
export function addPuzzle(scene, recipe) {
  const { mode, order } = recipe.puzzle;
  const parent = "Lockhouse";
  scene.camera = { eye: [0, 1.9, 21.3], target: [0, 1.9, 12], fov: 1.06 };
  scene.nodes.push({ id: parent, position: [0, 0, 12] });
  function box(id, material, position, scale, solid = false, mesh = "Block") {
    scene.nodes.push({
      id,
      parent,
      mesh,
      material,
      position,
      scale,
      ...(solid && { solid }),
    });
  }
  scene.materials.push(
    {
      id: "Night enamel",
      color: [0.025, 0.058, 0.11],
      metallic: 0.34,
      roughness: 0.24,
    },
    {
      id: "Aged brass",
      color: [0.8, 0.46, 0.13],
      metallic: 0.66,
      roughness: 0.31,
    },
    { id: "Code light", color: [1, 0.78, 0.39], emissive: [1.4, 0.9, 0.32] },
  );
  box("Lock base", "Rock", [0, -0.4, -0.75], [6.1, 1, 3.7], true);
  box("Lock step", "Stone", [0, 0.13, -0.74], [5.68, 0.12, 3.48], true);
  box("Vault floor", "Slate", [0, 0.23, -1], [5.14, 0.12, 2.6], true);
  box("Vault ceiling", "Slate", [0, 3.56, -1], [5.14, 0.28, 2.6], true);
  box("Vault back", "Night enamel", [0, 1.86, -2.1], [5, 3.3, 0.2], true);
  box("Vault door", "Needle", [0, 1.86, 0], [2.5, 3.22, 0.29], true);
  box("Crown beam", "Aged brass", [0, 3.72, -0.1], [5.42, 0.15, 0.93], true);
  box("Crown inlay", "Signal", [0, 3.48, 0.32], [5.12, 0.045, 0.08]);
  for (const sign of [-1, 1]) {
    const side = sign < 0 ? "West" : "East";
    box(
      side + " shoulder",
      "Rock",
      [sign * 1.88, 1.86, -0.89],
      [1.31, 3.26, 2.15],
      true,
    );
    box(
      side + " panel",
      "Night enamel",
      [sign * 1.88, 1.86, 0.21],
      [1.24, 3.22, 0.12],
    );
    for (const x of [1.29, 2.47])
      box(
        side + " rail " + x,
        "Aged brass",
        [sign * x, 1.86, 0.3],
        [0.08, 3.25, 0.15],
      );
    box(
      side + " finial",
      "Signal",
      [sign * 2.45, 3.97, -0.1],
      [0.37, 0.37, 0.37],
      false,
      "Orb",
    );
  }
  const colors = [
    [1, 0.09, 0.05],
    [0.08, 0.37, 1],
    [1, 0.49, 0.025],
    [0.67, 0.13, 1],
    [0.03, 0.9, 1],
    [1, 0.1, 0.5],
  ];
  const split = Math.ceil(order.length / 2);
  for (let i = 0; i < order.length; i++) {
    const id = "Switch " + (i + 1);
    const left = i < split,
      row = left ? i : i - split,
      rows = left ? split : order.length - split;
    const x = left ? -1.88 : 1.88,
      y = 2.02 + ((rows - 1) / 2 - row) * 1.01;
    scene.materials.push({
      id,
      color: colors[i],
      emissive: colors[i].map((v) => v * 0.78),
      roughness: 0.23,
    });
    box(
      id + " bezel",
      "Aged brass",
      [x, y, 0.27],
      [0.83, 0.83, 0.25],
      false,
      "Orb",
    );
    box(id, id, [x, y, 0.42], [0.67, 0.67, 0.4], false, "Orb");
    for (let k = 0; k <= i; k++)
      box(
        id + " dot " + (k + 1),
        "Code light",
        [x + (k - i / 2) * 0.157, y - 0.423, 0.342],
        [0.096, 0.096, 0.11],
      );
  }
  const loot = scene.nodes.find((n) => n.id === "Treasure");
  if (loot) {
    loot.parent = parent;
    loot.position = [0, 1.9, -0.95];
    const gems = scene.nodes.filter((n) => n.parent === loot.id);
    const cols = Math.min(4, Math.ceil(Math.sqrt(gems.length))),
      rows = Math.ceil(gems.length / cols);
    gems.forEach((gem, i) => {
      const row = Math.floor(i / cols),
        width = Math.min(cols, gems.length - row * cols);
      gem.position = [
        ((i % cols) - (width - 1) / 2) * 0.6,
        ((rows - 1) / 2 - row) * 0.83,
        0,
      ];
      const size = gems.length === 1 ? 0.69 : gems.length <= 4 ? 0.48 : 0.34;
      gem.scale = [size, size, size * 0.6];
    });
  }
  // Keep the existing 500-node authoring budget in dense worlds. Remove
  // ornamental highlights first, never gameplay nodes or requested prop roots.
  for (const prefix of ["Ripples crest ", "Horizon star ", "Terraces bank "]) {
    if (scene.nodes.length <= 500) break;
    let remove = scene.nodes.length - 500;
    scene.nodes = scene.nodes.filter((n) => {
      if (remove <= 0 || !n.id.startsWith(prefix)) return true;
      remove--;
      return false;
    });
  }
  const hint =
    mode === "sequence"
      ? "Count dots below each button. Press " + order.join(" → ") + "."
      : mode === "all"
        ? "Press every colored button. Any order works."
        : "Press any one colored button.";
  return {
    doors: [
      { door: "Vault door", mode, switches: order.map((n) => "Switch " + n) },
    ],
    hint: hint + (loot ? " Collect the gold inside." : ""),
  };
}
