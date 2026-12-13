import type { SceneDocument } from "../src/project.js";

/** Apply one bounded prompt to a copy. The original scene stays unchanged. */
export function refineScene<
  A extends { id: string; target?: string } = { id: string; target?: string },
>(
  scene: SceneDocument,
  prompt: string,
  options?: {
    selectedId?: string;
    selectedIds?: readonly string[];
    actions?: readonly A[];
    useAI?: boolean;
    signal?: AbortSignal;
  },
): Promise<{
  scene: SceneDocument;
  targetId: string;
  targetIds: string[];
  copies: { source: string; copy: string }[];
  actions?: A[];
  layout?: {
    kind: "align" | "space" | "repeat" | "ring" | "circle" | "light" | "tint";
    axis?: string;
    count?: number;
    distance?: number;
    intensity?: number;
    color?: string;
  };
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
