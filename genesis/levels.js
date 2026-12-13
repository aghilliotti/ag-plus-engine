import { loadProject } from "./project.js";
import { decodeAssets } from "./assets.js";

// The editor always has a list, but a single scene still downloads using the
// original format. Each level owns its actions, asset links and node IDs.
export function single(level) {
  return {
    format: "genesis-game-1",
    title: level.title,
    active: 0,
    levels: [level],
  };
}
export function archive(game) {
  return game.levels.length === 1 ? game.levels[0] : game;
}
export function gameAssets(game) {
  return game.levels.flatMap((level) => level.assets ?? []);
}
export function validateGame(game) {
  if (
    game.format !== "genesis-game-1" ||
    (game.checkpoints !== undefined && typeof game.checkpoints !== "boolean") ||
    typeof game.title !== "string" ||
    !Array.isArray(game.levels) ||
    !game.levels.length ||
    game.levels.length > 12 ||
    game.levels.some((l) => l?.format !== "genesis-1") ||
    !Number.isInteger(game.active) ||
    game.active < 0 ||
    game.active >= game.levels.length
  )
    throw Error(
      "Expected a game with 1–12 Genesis levels and a valid starting selection.",
    );
  const assets = gameAssets(game);
  if (
    assets.length > 8 ||
    assets.reduce((sum, a) => sum + a.data.length, 0) > 4194304
  )
    throw Error("A game can contain up to eight GLBs and 3 MiB of model data.");
  if (
    game.levels.length > 1 &&
    new Blob([JSON.stringify(game)]).size > 16 * 1024 * 1024
  )
    throw Error("Game exceeds the 16 MiB JSON limit.");
  return game;
}

export async function openGame(data, sdk, cache) {
  const game =
    data?.format === "genesis-game-1"
      ? { ...validateGame(data) }
      : single(data);
  await decodeAssets(gameAssets(game), sdk, cache);
  game.levels = game.levels.map((l) => loadProject(l, sdk, cache).project);
  if (game.levels.length === 1) game.title = game.levels[0].title;
  return validateGame(game);
}

// Retain immutable levels so edits share history storage. Editing a duplicate
// goes through the same private copy operation as editing the original.
export function editLevels(game, op, index, value) {
  if (!Number.isInteger(index) || index < 0 || index >= game.levels.length)
    throw Error("Select a level.");
  const levels = game.levels.slice();
  let active = game.active,
    title = game.title;
  switch (op) {
    case "edit":
      active = index;
      break;
    case "replace":
      levels[index] = value;
      break;
    case "append":
      levels.push(value);
      active = levels.length - 1;
      break;
    case "duplicate":
      levels.splice(index + 1, 0, {
        ...levels[index],
        title: levels[index].title.slice(0, 65) + " copy",
      });
      active = index + 1;
      break;
    case "remove":
      if (levels.length === 1) throw Error("Keep at least one level.");
      levels.splice(index, 1);
      if (index < active) active--;
      active = Math.min(active, levels.length - 1);
      break;
    case "up":
    case "down": {
      const dest = index + (op === "up" ? -1 : 1);
      if (dest < 0 || dest >= levels.length)
        throw Error("Invalid level order.");
      [levels[index], levels[dest]] = [levels[dest], levels[index]];
      if (active === index) active = dest;
      else if (active === dest) active = index;
      break;
    }
    case "checkpoints":
      if (levels.length < 2)
        throw Error("Checkpoints need at least two levels.");
      return validateGame({ ...game, checkpoints: value });
    case "title":
      title = value.trim().slice(0, 72) || "Untitled";
      break;
    default:
      throw Error("Unknown level edit.");
  }
  if (levels.length === 1) title = levels[0].title;
  const next = { ...game, levels, active, title };
  if (levels.length === 1) delete next.checkpoints;
  return validateGame(next);
}

export function starRoom() {
  const nodes = [
    {
      id: "Star",
      mesh: "Gem",
      material: "Sun",
      position: [0, 1.5, 0],
      rotation: [0, 0, 0.382683432, 0.923879533],
    },
  ];
  for (let i = 0; i < 3; i++)
    nodes.push({
      id: "Step " + (i + 1),
      mesh: "Block",
      material: i === 2 ? "Gilt" : "Stone",
      position: [0, 0.13 + i * 0.25, 0],
      scale: [2.4 - 0.45 * i, 0.25, 2.4 - 0.45 * i],
      solid: true,
    });
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8;
    nodes.push({
      id: "Halo " + (i + 1),
      mesh: "Block",
      material: i % 4 ? "Stone" : "Gilt",
      position: [1.86 * Math.cos(a), 1.5 + 1.86 * Math.sin(a), -1],
      rotation: [0, 0, Math.sin(a / 2), Math.cos(a / 2)],
      scale: [0.23, 0.56, 0.3],
    });
  }
  return {
    format: "genesis-1",
    title: "Star Gate",
    actions: [{ id: "Star", type: "collect", speed: 0.8 }],
    scene: {
      format: "ag-scene-1",
      camera: { eye: [0, 1.5, 6], target: [0, 1.5, 0], fov: 0.82 },
      nodes,
      meshes: [
        { id: "Block", type: "box" },
        { id: "Gem", type: "box", size: [0.74, 0.74, 0.74] },
      ],
      materials: [
        { id: "Stone", color: [0.025, 0.09, 0.19] },
        { id: "Gilt", color: [0.97, 0.52, 0.06], metallic: 0.6 },
        { id: "Sun", color: [1, 0.66, 0.02], emissive: [0.91, 0.34, 0.02] },
      ],
    },
  };
}
