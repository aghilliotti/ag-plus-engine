import type { SceneDocument } from "../src/project.js";

export interface SceneRecipe {
  biome: "island" | "city" | "snow" | "forest" | "desert" | "volcano";
  focus: "portal" | "temple" | "lighthouse" | "cave" | "none";
  props: "palms" | "pines" | "cacti" | "crystals" | "towers";
  time: "day" | "sunset" | "night";
  accent: "gold" | "pink" | "cyan" | "green" | "red" | "violet" | "blue";
  /** Number of scenery groups, from zero to 24. */
  count: number;
  /** Number of clickable rewards, from zero to 12. */
  collectibles: number;
  waterfall: boolean;
  bridge: boolean;
}

export interface GeneratedScene {
  scene: SceneDocument;
  actions: { id: string; type: "collect"; speed: number }[];
  recipe: SceneRecipe;
  mode: "local" | "ai";
  /** Present when model inference failed and the offline parser took over. */
  warning?: string;
}

/** Check availability without creating a browser model or starting a download. */
export function aiAvailability(): Promise<
  "available" | "downloading" | "downloadable" | "unavailable"
>;

/** Set useAI from a user gesture to allow the browser to provision a local model. */
export function generateScene(
  prompt: string,
  options?: { useAI?: boolean; signal?: AbortSignal },
): Promise<GeneratedScene>;
