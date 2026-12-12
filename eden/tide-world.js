import { surfaceBuffer } from "../src/radiance.js";
import { walls, lenses, pearls, altar } from "./tide.js";
import { observatory } from "./observatory.js";
import { lagoon } from "./lagoon.js";
import { sigils } from "./sigils.js";

// Independent streams keep each artist's placement stable across mesh edits.
export function tideWorld() {
  const { tri, finish } = surfaceBuffer();
  function build(create, seed) {
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    create({ tri, random, walls, lenses, pearls, altar });
  }
  build(lagoon, 9291);
  build(observatory, 5127);
  build(sigils, 24631);
  return finish();
}
