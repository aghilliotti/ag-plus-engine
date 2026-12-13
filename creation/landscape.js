// Low-poly scenery built from shared unit meshes. Group transforms remain
// editable, including their local colliders, after the recipe is discarded.
const palettes = {
  island: ["ffe19c", "ac724c", "156b60", "42c875", "117f96", "fff7db"],
  volcano: ["513b4a", "251d30", "8d233d", "ff602b", "c82719", "c18f71"],
  city: ["333a58", "192040", "1e275a", "616599", "102036", "858ab4"],
  forest: ["79a76e", "533948", "155251", "3ba373", "1c7083", "ead8b9"],
  desert: ["ffb762", "a54634", "188576", "88bc57", "cb7148", "ffdec1"],
  snow: ["e3f1ff", "596e9b", "20566a", "ffffff", "558daa", "cfdef9"],
};
const accents = {
  gold: "ffac3b",
  pink: "ff3899",
  green: "7dff53",
  red: "ff3920",
  cyan: "28ffe0",
  violet: "9956ff",
  blue: "4384ff",
};
function randomSource(text) {
  let state = 2166136261;
  for (const c of text) state = Math.imul(state ^ c.codePointAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function rgb(hex) {
  return hex.match(/../g).map((pair) => (parseInt(pair, 16) / 255) ** 2.2);
}
const round = (n) => Math.round(n * 1000) / 1000;
const spin = (angle, axis = 1) => {
  const q = [0, 0, 0, Math.cos(angle / 2)];
  q[axis] = Math.sin(angle / 2);
  return q;
};

export function buildScene(plan, seed) {
  const random = randomSource(seed);
  const { biome, focus, props, count, time, accent, waterfall, bridge } = plan;
  const [turf, earth, leaf, tip, water, stone] = palettes[biome];
  const night = time === "night",
    dusk = time === "sunset";
  const glow = rgb(accents[accent]);
  const materials = [];
  function material(id, hex, extra = {}) {
    const color = rgb(hex).map((c) => c * (night ? 0.34 : dusk ? 0.82 : 1));
    materials.push({ id, color, roughness: 0.86, ...extra });
  }
  material("Ground", turf);
  material("Rock", earth);
  material("Needle", leaf);
  material("Crown", tip);
  material("Stone", stone);
  material("Timber", "73402b");
  material("Slate", "23263a", { metallic: 0.38, roughness: 0.42 });
  material("Copper", "b68147", { metallic: 0.68, roughness: 0.32 });
  material("Pool", water, {
    roughness: 0.16,
    metallic: 0.28,
    ...(biome === "volcano" && { emissive: [0.9, 0.05, 0.01] }),
  });
  material("Foam", "c3efff", { emissive: [0.12, 0.25, 0.31] });
  material("Stream", "5bc3ef", {
    roughness: 0.18,
    emissive: [0.03, 0.15, 0.18],
  });
  material("Signal", accents[accent], { emissive: glow.map((v) => 2.6 * v) });
  material("Horizon", "fff7c7", {
    emissive: night
      ? [0.44, 0.67, 1.1]
      : dusk
        ? [2, 0.38, 0.03]
        : [2, 1.6, 0.8],
  });
  const nodes = [];
  const lights = [
    {
      type: "directional",
      direction: [0.58, -0.85, -0.4],
      color: night ? [0.26, 0.41, 1] : dusk ? [1, 0.42, 0.15] : [1, 0.91, 0.78],
      intensity: night ? 0.8 : 2,
    },
  ];
  function group(id, x, y, z) {
    nodes.push({ id, position: [x, y, z].map(round) });
    return id;
  }
  function piece(
    parent,
    name,
    material,
    position,
    scale,
    solid = false,
    rotation,
    mesh = "Block",
  ) {
    nodes.push({
      id: parent + " " + name,
      parent,
      mesh,
      material,
      position: position.map(round),
      scale: scale.map(round),
      ...(solid && { solid }),
      ...(rotation && { rotation }),
    });
  }
  function bulb(parent, position, power) {
    lights.push({
      type: "point",
      node: parent,
      position,
      color: [...glow],
      intensity: power,
      range: 6,
    });
  }
  const land = group("Terraces", 0, 0, -2);
  piece(land, "bed", "Rock", [0, -1.3, 0], [16, 1.7, 12], true);
  piece(land, "ridge", "Ground", [0, -0.25, 0], [16.25, 0.5, 12.25], true);
  piece(land, "basin", "Pool", [0, -1, 0], [40, 0.4, 36]);
  // Vary the coast without affecting the reserved strip down the center.
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? -1 : 1) * (1.9 + (i >> 1) * 0.98);
    const z = 6.1 + random() * 0.5;
    const h = 0.35 + random() * 0.9;
    piece(
      land,
      "bank " + i,
      i % 3 ? "Rock" : "Stone",
      [x, -0.85 + h / 2, z],
      [1.15, h, 1.1],
      true,
      spin(random() * 0.54),
    );
  }
  const ripples = group("Ripples", 0, -0.79, 0);
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? -1 : 1;
    const x = side * (2 + random() * 12);
    const z = Math.abs(x) > 8.7 ? random() * 14 - 6 : 5.6 + random() * 6;
    piece(
      ripples,
      "crest " + i,
      biome === "volcano" ? "Signal" : night ? "Crown" : "Foam",
      [x, 0, z],
      [0.38 + random() * 1.8, 0.034, 0.065],
    );
  }
  const sky = group("Horizon", 0, 0, -13);
  piece(
    sky,
    night ? "moon" : dusk ? "sunset" : "sun",
    "Horizon",
    [-12.5, 7.6, -4],
    [5.9, 5.9, 5.9],
    false,
    undefined,
    "Orb",
  );
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 1 : -1) * (4.8 + (i >> 1) * 2.4);
    const width = 3 + random() * 2;
    const height = 4 + random() * 7;
    const z = random() * 3 - 2;
    piece(
      sky,
      "spire " + i,
      i % 2 ? "Rock" : "Slate",
      [x, -1, z],
      [width, height, width],
      false,
      spin(Math.PI / 4, 2),
    );
    if (biome === "snow") {
      const d = (height + width) / Math.sqrt(8);
      // A smaller diamond nested at the top.
      piece(
        sky,
        "snow " + i,
        "Ground",
        [x + (0.72 * (width - height)) / Math.sqrt(8), -1 + d * 0.72, z],
        [width * 0.3, height * 0.3, width * 1.01],
        false,
        spin(Math.PI / 4, 2),
      );
    }
  }
  if (night)
    for (let i = 0; i < 26; i++) {
      const r = 0.04 + random() * 0.12;
      piece(
        sky,
        "star " + i,
        "Horizon",
        [random() * 38 - 19, 2 + random() * 10, -6],
        [r, r, r],
        false,
        spin(Math.PI / 4, 2),
      );
    }

  const path = group(bridge ? "Footbridge" : "Approach", 0, 0, 0);
  for (let i = 0; i < (bridge ? 16 : 8); i++) {
    piece(
      path,
      "step " + i,
      i < 8 ? "Stone" : "Timber",
      [0, 0.05, -1.4 + i * 0.72],
      [2.36, 0.14, 0.64],
      true,
    );
  }
  for (const x of [-1.44, 1.44]) {
    if (bridge)
      piece(
        path,
        "beam " + x,
        "Timber",
        [x, -0.2, 6.8],
        [0.26, 0.47, 6.1],
        true,
      );
    for (const z of bridge ? [0, 4, 8.8] : [0, 3.7]) {
      const parent = group("Lamp " + x + " " + z, x, 0, z);
      piece(parent, "post", "Slate", [0, 0.03, 0], [0.24, 1.66, 0.24], true);
      piece(parent, "glass", "Signal", [0, 1.03, 0], [0.27, 0.4, 0.27]);
      piece(parent, "cap", "Copper", [0, 1.28, 0], [0.39, 0.1, 0.39]);
      bulb(parent, [0, 1, 0], 4);
    }
  }

  if (focus === "portal") {
    const gate = group("Portal", 0, 2.48, -3.1);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const x = 2.45 * Math.cos(a),
        y = 2.45 * Math.sin(a);
      piece(
        gate,
        "arc " + i,
        i % 6 ? "Slate" : "Copper",
        [x, y, 0],
        [0.58, 0.62, 0.75],
        true,
        spin(a, 2),
      );
      piece(
        gate,
        "rune " + i,
        "Signal",
        [x * 0.94, y * 0.94, 0.39],
        [0.1, 0.54, 0.04],
        false,
        spin(a, 2),
      );
    }
    bulb(gate, [0, 0, 0], 45);
  } else if (focus === "temple") {
    const temple = group("Shrine", 0, 0, -3.8);
    for (const x of [-2.45, 2.45])
      for (const z of [-1.7, 1.7]) {
        piece(
          temple,
          "pillar " + x + " " + z,
          "Stone",
          [x, 1.8, z],
          [0.55, 3.6, 0.55],
          true,
        );
        piece(
          temple,
          "capital " + x + " " + z,
          "Copper",
          [x, 3.4, z],
          [0.91, 0.37, 0.91],
          true,
        );
      }
    for (let i = 0; i < 5; i++)
      piece(
        temple,
        "eave " + i,
        i === 1 ? "Signal" : "Slate",
        [0, 3.8 + i * 0.37, 0],
        [7 - 1.16 * i, 0.37, 5.5 - i],
        true,
      );
    piece(
      temple,
      "relic",
      "Signal",
      [0, 1.65, 0],
      [0.74, 0.74, 0.74],
      false,
      spin(Math.PI / 4, 2),
    );
    bulb(temple, [0, 1.65, 0], 23);
  } else if (focus === "lighthouse") {
    const tower = group("Beacon", 0, 0, -3.5);
    for (let i = 0; i < 5; i++)
      piece(
        tower,
        "tier " + i,
        i % 2 ? "Copper" : "Stone",
        [0, 0.52 + i * 1.04, 0],
        [2.4 - 0.24 * i, 1.04, 2.4 - 0.24 * i],
        true,
      );
    piece(tower, "gallery", "Slate", [0, 5.27, 0], [2.2, 0.15, 2.2], true);
    piece(tower, "lens", "Signal", [0, 5.8, 0], [1.15, 0.92, 1.15], true);
    piece(tower, "roof", "Copper", [0, 6.38, 0], [1.75, 0.24, 1.75], true);
    piece(tower, "tip", "Slate", [0, 6.93, 0], [0.13, 1, 0.13], true);
    bulb(tower, [0, 5.8, 1], 32);
  } else if (focus === "cave") {
    const cave = group("Grotto", 0, 0, -4.3);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const h = 3.7 + random() * 1.5;
        piece(
          cave,
          "wall " + side + " " + j,
          j % 2 ? "Rock" : "Slate",
          [side * (2.32 + random() * 0.38), h / 2, j - 2],
          [2, h, 1.6],
          true,
        );
      }
    }
    piece(cave, "ceiling", "Rock", [0, 3.7, 0], [5.8, 1.4, 5.68], true);
    piece(cave, "cap", "Ground", [0, 4.54, 0], [5.3, 0.28, 5.1], true);
    piece(
      cave,
      "gem",
      "Signal",
      [0, 1.55, -2.3],
      [0.58, 0.58, 0.58],
      false,
      spin(Math.PI / 4, 2),
    );
    bulb(cave, [0, 1.55, -2], 25);
  }
  if (waterfall) {
    const falls = group(
      "Cascade",
      focus === "cave" ? 0 : -5.6,
      0,
      focus === "cave" ? -1.4 : -3.3,
    );
    const h = focus === "cave" ? 4.57 : 5.9;
    if (focus !== "cave")
      piece(falls, "cliff", "Rock", [0, h / 2, -1.24], [4.1, h, 2.36], true);
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.28;
      piece(
        falls,
        "ribbon " + i,
        i % 4 ? "Stream" : "Foam",
        [x, h / 2, random() * 0.18],
        [0.28, h + random() * 0.3, 0.28],
      );
      piece(
        falls,
        "spray " + i,
        "Foam",
        [x, 0.25 + random() * 0.5, random() * 0.6],
        [0.4, 0.52, 0.6],
        false,
        undefined,
        "Orb",
      );
    }
    piece(falls, "pool", "Stream", [0, 0.14, 0.5], [3.72, 0.05, 2.2]);
  }

  // Shuffle a fixed grid. Each prop gets its own slot and colliders never
  // occlude the central path or overlap the free-standing waterfall.
  const slots = [];
  for (const side of [-1, 1]) {
    for (const x of [2.8, 4.85, 6.95])
      for (const z of [3, 1, -1, -3, -5, -7]) {
        if (x === 2.8 && z < 0 && z > -7) continue;
        if (waterfall && focus !== "cave" && side < 0 && z <= -1 && z >= -5)
          continue;
        slots.push([x * side, z]);
      }
  }
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(random() * slots.length);
    const [x, z] = slots.splice(idx, 1)[0];
    const obj = group(
      props + " " + (i + 1),
      x + random() * 0.22,
      0,
      z + random() * 0.22,
    );
    const h = (0.7 + random() * 0.56) * (z > 0 ? 0.8 : 1.1);
    piece(
      obj,
      "footing",
      biome === "city" ? "Copper" : "Rock",
      [0, 0.015, 0],
      props === "towers" ? [1.63, 0.11, 1.63] : [1.07, 0.18, 0.94],
      false,
      undefined,
      props === "towers" ? "Block" : "Orb",
    );
    if (props === "towers") {
      const top = h * (z > 0 ? 2.65 : 6.65);
      piece(obj, "core", "Slate", [0, top / 2, 0], [1.48, top, 1.48], true);
      piece(obj, "antenna", "Stone", [0, top + 0.54, 0], [0.06, 1.08, 0.06]);
      piece(obj, "tip", "Signal", [0, top + 1.1, 0], [0.12, 0.12, 0.12]);
      for (let i = 1; i < 6; i++)
        piece(
          obj,
          "floor " + i,
          i % 3 ? "Signal" : "Crown",
          [0, (top * i) / 6, 0],
          [1.5, 0.08, 1.5],
        );
    } else if (props === "palms") {
      piece(
        obj,
        "trunk",
        "Timber",
        [0, 1.3 * h, 0],
        [0.25, 2.6 * h, 0.25],
        true,
      );
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + x;
        const slope = i % 2 ? -0.31 : 0.26;
        const sy = Math.sin(a / 2),
          cy = Math.cos(a / 2);
        const sz = Math.sin(slope / 2),
          cz = Math.cos(slope / 2);
        piece(
          obj,
          "leaf " + i,
          i % 2 ? "Needle" : "Crown",
          [
            0.58 * Math.cos(a),
            2.6 * h + 0.58 * Math.sin(slope),
            -0.58 * Math.sin(a),
          ],
          [1.55, 0.24, 0.74],
          false,
          [sy * sz, sy * cz, cy * sz, cy * cz],
          "Orb",
        );
      }
    } else if (props === "cacti") {
      piece(obj, "stem", "Needle", [0, h, 0], [0.42, 2 * h, 0.42], true);
      for (const side of [-1, 1]) {
        const y = h * (1 + side * 0.28);
        piece(
          obj,
          "arm " + side,
          "Needle",
          [side * 0.3, y, 0],
          [0.6, 0.24, 0.24],
        );
        piece(
          obj,
          "bud " + side,
          "Crown",
          [side * 0.58, y + 0.2, 0],
          [0.26, 0.64, 0.26],
        );
      }
    } else if (props === "pines") {
      piece(obj, "stem", "Timber", [0, h, 0], [0.32, 2 * h, 0.32], true);
      for (let j = 0; j < 3; j++)
        piece(
          obj,
          "bough " + j,
          j === 2 ? "Crown" : "Needle",
          [0, h * (1.32 + 0.78 * j), 0],
          [1.65 - 0.32 * j, 1.45 * h, 1.65 - 0.32 * j],
          false,
          spin(Math.PI / 4, 2),
        );
    } else {
      piece(obj, "basalt", "Slate", [0, h, 0], [0.55, 2 * h, 0.55], true);
      piece(
        obj,
        "shard",
        "Signal",
        [0, 2 * h, 0],
        [0.46, 0.46, 0.46],
        false,
        spin(Math.PI / 4, 2),
      );
    }
  }
  if (plan.collectibles) {
    const loot = group("Treasure", 0, 0, 0);
    material("Prize", "ffcc33", {
      emissive: [1.8, 0.72, 0.04],
      metallic: 0.45,
    });
    for (let i = 0; i < plan.collectibles; i++) {
      // Spread rewards over the open runway, clear of the lights and gate.
      const lane = i % 2 ? 0.68 : -0.68;
      const z = 0.2 + (i >> 1) * 1.21;
      piece(
        loot,
        "gem " + (i + 1),
        "Prize",
        [lane, 1.2 + (i % 3) * 0.36, z],
        [0.36, 0.36, 0.16],
        false,
        spin(Math.PI / 4, 2),
      );
    }
  }
  return {
    format: "ag-scene-1",
    camera: { eye: [5, 6.4, 15.5], target: [0, 2.05, -1.7], fov: 0.89 },
    meshes: [
      { id: "Block", type: "box" },
      { id: "Orb", type: "sphere", radius: 0.5, segments: 10 },
    ],
    materials,
    nodes,
    lights,
  };
}
