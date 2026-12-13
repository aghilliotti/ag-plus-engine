import type { SceneDocument } from "../src/project.js";

/** Apply one bounded prompt to a copy. The original scene stays unchanged. */
export function refineScene(
  scene: SceneDocument,
  prompt: string,
  options?: { selectedId?: string; useAI?: boolean; signal?: AbortSignal },
): Promise<{
  scene: SceneDocument;
  targetId: string;
  mode: "ai" | "local";
  warning?: string;
  summary: string;
  edit: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    scale: number;
    color: string;
    glow: "on" | "off" | "keep";
    finish: "matte" | "glossy" | "metallic" | "keep";
  };
}>;
