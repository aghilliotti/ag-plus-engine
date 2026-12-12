import { clusterScene } from "../src/visibility.js";
import { indexMesh } from "../src/index-mesh.js";
import { islands } from "./islands.js";

export function prepareFlight() {
  const { data, clusters } = clusterScene(islands(false).data);
  const packed = indexMesh(data, true);
  // Detach only the used prefix; transferring a view would retain all expanded triangles.
  return { clusters, indices: packed.indices, data: packed.data.slice() };
}
