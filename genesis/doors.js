// Door endpoints own one visible mesh each. A switch that also acts as a
// collectible or another switch's target could disappear before it is used.
export function endpoints(project) {
  const nodes = project.scene.nodes;
  const blocked = new Set(nodes.map((n) => n.parent));
  for (const action of project.actions) {
    blocked.add(action.id);
    if (action.type === "switch") blocked.add(action.target);
  }
  const hidden = new Set(
    nodes.filter((n) => n.visible === false).map((n) => n.id),
  );
  const children = new Map();
  for (const n of nodes) {
    if (!children.has(n.parent)) children.set(n.parent, []);
    children.get(n.parent).push(n.id);
  }
  for (const id of hidden)
    for (const child of children.get(id) ?? []) hidden.add(child);
  return nodes.filter((n) => n.mesh && !blocked.has(n.id) && !hidden.has(n.id));
}

export function validateDoors(project) {
  if (project.doors === undefined) return;
  if (!Array.isArray(project.doors) || project.doors.length > 32)
    throw Error("Use at most 32 door rules.");
  const candidates = new Map(endpoints(project).map((n) => [n.id, n]));
  for (const rule of project.doors) {
    if (
      !["any", "all", "sequence"].includes(rule?.mode) ||
      !Array.isArray(rule.switches) ||
      !rule.switches.length ||
      rule.switches.length > 8
    )
      throw Error("Choose a condition and one to eight switches.");
    if (!candidates.get(rule.door)?.solid)
      throw Error(
        "The door must be a visible solid mesh without children, other actions or links.",
      );
    candidates.delete(rule.door);
    for (const id of rule.switches) {
      if (!candidates.delete(id))
        throw Error(
          "Choose distinct visible mesh leaves with no other actions or links.",
        );
    }
  }
}

export function copyDoors(project, copies) {
  if (!project.doors?.length || !copies.length) return;
  const remap = new Map();
  for (const { source, copy } of copies) {
    if (!remap.has(source)) remap.set(source, []);
    remap.get(source).push(copy);
  }
  for (const rule of [...project.doors]) {
    for (const [i, door] of (remap.get(rule.door) ?? []).entries()) {
      const switches = rule.switches.map((id) => remap.get(id)?.[i]);
      if (switches.every(Boolean))
        project.doors.push({ ...rule, door, switches });
    }
  }
}

// This state machine also runs in a downloaded single-file player. Solved
// doors latch open, so a door can never close on the camera.
export function doorRuntime(rules, scene, physics) {
  const handlers = new Map();
  let unlocked = 0;
  for (const rule of rules) {
    const active = new Set();
    let open = false;
    const materials = new Map(
      rule.switches.map((id) => [id, scene.get(id).material]),
    );
    const paint = () => {
      for (const [id, material] of materials)
        scene.set(id, {
          material: active.has(id)
            ? {
                ...material,
                color: [0.04, 0.9, 0.55],
                emissive: [0.1, 1.2, 0.55],
              }
            : material,
        });
    };
    const required = rule.mode === "any" ? 1 : rule.switches.length;
    for (const id of rule.switches)
      handlers.set(id, () => {
        if (open) return rule.door + " is open";
        if (rule.mode === "sequence" && rule.switches[active.size] !== id) {
          active.clear();
          paint();
          return "Wrong order · Start again";
        }
        active.add(id);
        paint();
        if (active.size < required)
          return (
            rule.door + " · " + active.size + " / " + required + " switches"
          );
        open = true;
        unlocked++;
        scene.set(rule.door, { visible: false });
        physics.remove(rule.door);
        return rule.door + " opened";
      });
  }
  let message = rules.some((r) => r.mode === "sequence")
    ? "Click the switches in order"
    : "Activate the switches";
  return {
    get complete() {
      return unlocked === rules.length;
    },
    press(id) {
      const handler = handlers.get(id);
      if (!handler) return false;
      message = handler();
      return true;
    },
    report() {
      return message + " · " + unlocked + " / " + rules.length + " doors";
    },
  };
}

export function tideLock() {
  const scene = {
    format: "ag-scene-1",
    camera: { eye: [0, 1.8, 7], target: [0, 1.8, 0], fov: 0.88 },
    meshes: [
      { id: "Stone", type: "box" },
      { id: "Pearl", type: "sphere", radius: 0.5, segments: 20 },
    ],
    materials: Object.entries({
      basalt: [0.022, 0.049, 0.109],
      slate: [0.048, 0.117, 0.201],
      sea: [0.023, 0.21, 0.24],
      brass: [0.84, 0.42, 0.075],
      shutter: [0.15, 0.295, 0.295],
      cap: [0.54, 0.66, 0.67],
      amber: [1, 0.42, 0.018],
      opal: [0.12, 0.95, 0.95],
      coral: [1, 0.11, 0.12],
    }).map(([id, color]) => ({
      id,
      color,
      roughness: 0.55,
      metallic: id === "brass" ? 0.62 : 0.08,
      ...(["amber", "opal", "coral"].includes(id) ? { emissive: color } : {}),
    })),
    lights: [
      {
        type: "point",
        position: [0, 2, -0.8],
        color: [0.15, 1, 0.89],
        intensity: 4,
        range: 4,
      },
    ],
    nodes: [{ id: "Gatehouse" }],
  };
  function add(id, material, position, scale, solid = false, mesh = "Stone") {
    const n = {
      id,
      parent: "Gatehouse",
      material,
      position,
      scale,
      solid,
      mesh,
    };
    scene.nodes.push(n);
    return n;
  }
  add("Floor", "basalt", [0, -0.18, 0], [18, 0.35, 18], true);
  add("Back wall", "slate", [0, 3, -4.8], [18, 7, 0.5], true);
  add("Vault door", "shutter", [0, 1.6, 0], [2.42, 3.2, 0.34], true);
  add("Arch", "slate", [0, 4.8, 0], [16, 3.2, 1], true);
  add("Lintel", "brass", [0, 3.36, 0.55], [3.3, 0.13, 0.18]);
  for (const sign of [-1, 1]) {
    const side = sign === 1 ? "East" : "West";
    add(side + " wall", "basalt", [sign * 4.6, 1.6, 0], [6.8, 3.2, 0.85], true);
    add(
      side + " pilaster",
      "sea",
      [sign * 1.42, 1.62, 0.5],
      [0.4, 3.24, 0.3],
      true,
    );
    add(
      side + " inlay",
      "brass",
      [sign * 1.34, 1.56, 0.657],
      [0.05, 3.07, 0.03],
    );
    add(side + " panel", "slate", [sign * 2.27, 1.65, 0.52], [1.19, 3.3, 0.28]);
    add(
      side + " bezel",
      "brass",
      [sign * 2.27, 1.8, 0.73],
      [0.93, 0.93, 0.15],
    ).rotation = [0, 0, 0.382683432, 0.923879533];
    add(
      side + " switch",
      "amber",
      [sign * 2.27, 1.8, 0.88],
      [0.7, 0.7, 0.29],
      false,
      "Pearl",
    );
    add(
      side + " handrail",
      "brass",
      [sign * 1.36, 0.024, 3.4],
      [0.044, 0.018, 7],
    );
    for (let i = 0; i < (sign === 1 ? 1 : 2); i++)
      add(
        side + " hint " + i,
        "opal",
        [sign * 2.27 + (sign === 1 ? 0 : (i - 0.5) * 0.24), 2.71, 0.79],
        [0.135, 0.135, 0.135],
        false,
        "Pearl",
      );
    for (let i = 0; i < 4; i++) {
      add(
        side + " pier " + i,
        "slate",
        [sign * (3.24 + i * 1.04), 2.5, 0.47],
        [0.49, 5, 0.5],
        true,
      );
      add(
        side + " stripe " + i,
        "sea",
        [sign * (3.24 + i * 1.04), 2.4, 0.76],
        [0.09, 4.8, 0.08],
      );
    }
    add(
      side + " rear column",
      "sea",
      [sign * 1.34, 1.6, -2.6],
      [0.38, 3.2, 0.38],
      true,
    );
  }
  for (let i = 0; i < 7; i++)
    add("Paver " + i, "slate", [0, 0.01, i * 0.9 + 0.32], [2.47, 0.023, 0.83]);
  add("Plinth", "brass", [0, 0.37, -1.8], [1.1, 0.75, 1.1], true);
  add("Plinth cap", "cap", [0, 0.82, -1.8], [1.23, 0.17, 1.23]);
  add("Heart", "coral", [0, 1.8, -1.8], [0.72, 0.72, 0.72]).rotation = [
    0, 0, 0.382683432, 0.923879533,
  ];
  return {
    format: "genesis-1",
    title: "Tide Lock",
    scene,
    actions: [{ id: "Heart", type: "collect", speed: 1 }],
    doors: [
      {
        door: "Vault door",
        mode: "sequence",
        switches: ["East switch", "West switch"],
      },
    ],
  };
}
