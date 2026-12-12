import { surface } from "./terrain.js";
onmessage = (e) => {
  const tile = surface(e.data);
  postMessage(tile, [tile.vertices.buffer, tile.pixels.buffer, tile.trees.buffer]);
};
