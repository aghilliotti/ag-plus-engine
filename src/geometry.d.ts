import type { Geometry } from "./scene.js";

type NumericArray =
  | readonly number[]
  | Float32Array
  | Float64Array
  | Int8Array
  | Int16Array
  | Int32Array
  | Uint8Array
  | Uint8ClampedArray
  | Uint16Array
  | Uint32Array;

export interface GeometryInput {
  positions: NumericArray;
  indices: NumericArray;
  normals?: NumericArray;
  uvs?: NumericArray;
  tangents?: NumericArray;
}

export function prepareGeometry(
  input: GeometryInput,
  options?: { worker?: boolean; signal?: AbortSignal },
): Promise<Geometry>;
