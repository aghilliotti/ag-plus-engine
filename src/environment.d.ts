export interface EnvironmentOptions {
  /** Output height. Power of two from 8 through 256, default 32. */
  size?: number;
  /** Specular roughness layers, 2 through 16, default 6. */
  levels?: number;
  /** Monte Carlo samples per filtered texel, 16 through 2048, default 128. */
  samples?: number;
}

export interface Environment {
  readonly size: number;
  readonly levels: number;
  /** Packed RGB layers, each 2*size by size, followed by one BRDF layer. */
  readonly data: Float32Array;
}

export function bakeEnvironment(
  source: { width: number; height: number; data: Float32Array },
  options?: EnvironmentOptions,
): Environment;
export const environmentGLSL: string;
export function bindEnvironment(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  env: Environment,
  unit: number,
  owner: { make(type: "Texture"): WebGLTexture },
): number;
