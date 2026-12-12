import { terrain } from "./terrain.js";
onmessage = (e) => {
  const tile = terrain(e.data);
  postMessage(tile, [tile.vertices.buffer]);
};
