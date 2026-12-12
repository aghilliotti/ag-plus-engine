/** Four joint slots per source vertex. Arrays are copied on attachment. */
export interface Skin {
  readonly joints: readonly string[];
  /** One column-major affine matrix per joint. Defaults to identity. */
  readonly inverseBindMatrices?: Float32Array;
  readonly jointIndices: Uint8Array | Uint16Array;
  /** Finite values in [0,1] with a positive sum per vertex. */
  readonly weights: Float32Array;
}
/** @internal */
export function validateInverseBinds(matrices: Float32Array): void;
