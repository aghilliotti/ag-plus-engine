import { surfaceBuffer } from "../src/radiance.js";
import { archipelago } from "./archipelago.js";
import { race } from "./race.js";
import { depthPages } from "../src/flight-stream.js";
export function islands(paged = true) {
  let seed = 47913;
  const { tri, finish } = surfaceBuffer(),
    random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  archipelago({ tri, random });
  race({ tri });
  return paged ? depthPages(finish()) : { data: finish() };
}
