// Every room is a plain editable Genesis project. No custom player code.
import { generateScene } from "../creation/generate.js";
import { tideLock } from "../genesis/doors.js";
import { validateGame } from "../genesis/levels.js";

function sunDial() {
  const palette = {
    basalt: [0.017, 0.026, 0.054],
    navy: [0.032, 0.091, 0.157],
    copper: [0.66, 0.28, 0.07],
    ivory: [0.99, 0.83, 0.48],
    coral: [1, 0.12, 0.08],
    ice: [0.06, 0.68, 1],
    sun: [1, 0.63, 0.04],
  };
  const materials = Object.entries(palette).map(([id, color]) => ({
    id,
    color,
    ...(["ice", "coral", "sun", "ivory"].includes(id)
      ? { emissive: color.map((c) => c * 0.8) }
      : {}),
  }));
  const nodes = [];
  function add(
    id,
    material,
    x,
    y,
    z,
    w,
    h,
    d,
    angle = 0,
    solid = false,
    mesh = "Tile",
  ) {
    nodes.push({
      id,
      mesh,
      material,
      position: [x, 2 + y, z],
      scale: [w, h, d],
      rotation: [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)],
      solid,
    });
  }
  add("Observatory", "basalt", 0, 0, -2, 30, 24, 0.4);
  const turn = Math.PI / 3;
  for (let i = 0; i < 60; i++) {
    const a = (i * turn) / 10;
    const x = Math.sin(a),
      y = Math.cos(a);
    add(
      "Minute " + i,
      i % 5 ? "copper" : "ivory",
      3.25 * x,
      3.25 * y,
      0,
      0.045,
      i % 5 ? 0.15 : 0.32,
      0.16,
      -a,
    );
    add("Rim " + i, "navy", 2.64 * x, 2.64 * y, -0.2, 0.35, 0.91, 0.25, -a);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * turn,
      x = Math.sin(a) * 2.66,
      y = Math.cos(a) * 2.66;
    add("Setting " + i, "copper", x, y, 0, 0.93, 0.93, 0.35, 0, false, "Pearl");
    add(
      "Hour " + i,
      i === 0 ? "coral" : i === 3 ? "ice" : "ivory",
      x,
      y,
      0.18,
      0.65,
      0.65,
      0.48,
      0,
      false,
      "Pearl",
    );
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    add(
      "Seal " + i,
      "copper",
      1.18 * Math.sin(a),
      1.18 * Math.cos(a),
      0.02,
      2.48,
      0.1,
      0.17,
      -a,
    );
  }
  add("Outer shutter", "navy", 0, 0, 0, 2.27, 2.27, 0.22, 0, true);
  add("Inner shutter", "copper", 0, 0, -0.42, 2, 2, 0.22, 0, true);
  add("Dawn", "sun", 0, 0, -0.91, 1, 1, 0.8, Math.PI / 4);
  return {
    format: "genesis-1",
    title: "The double dial",
    hint: "First turn the top and right pearls clockwise, starting at noon. Then turn the bottom and left pearls clockwise, starting at six. Press each once.",
    actions: [{ id: "Dawn", type: "collect", speed: 0.7 }],
    doors: [
      {
        mode: "sequence",
        door: "Outer shutter",
        switches: ["Hour 0", "Hour 1", "Hour 2"],
      },
      {
        mode: "sequence",
        door: "Inner shutter",
        switches: ["Hour 3", "Hour 4", "Hour 5"],
      },
    ],
    scene: {
      format: "ag-scene-1",
      camera: { eye: [0, 2, 9], target: [0, 2, 0], fov: 1.1 },
      nodes,
      materials,
      meshes: [
        { id: "Tile", type: "box" },
        { id: "Pearl", type: "sphere", radius: 0.5, segments: 24 },
      ],
    },
  };
}
export async function prism() {
  const tide = tideLock();
  tide.hint =
    "Count the pearls above the switches. Start with one, then two. Collect the heart.";
  const { scene, actions, doors } = await generateScene(
    "Volcano at sunset, three switches, combination 3-1-2. Collect one gem.",
  );
  const fire = {
    format: "genesis-1",
    title: "Ember vault",
    scene,
    doors,
    actions,
    hint: "Count the dots under the buttons. Begin with the most, then the fewest, then the one left over.",
  };
  return validateGame({
    format: "genesis-game-1",
    title: "Prism Clock",
    checkpoints: true,
    active: 0,
    levels: [tide, fire, sunDial()],
  });
}
