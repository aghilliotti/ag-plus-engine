import { native, three, mesh, colors } from "./scene.js";
import { babylon } from "./babylon.js";
import { playcanvas } from "./playcanvas.js";
export function adapter(mode, canvas, items) {
  switch (mode) {
    case "AG+":
      return native(canvas, items);
    case "Three single":
      return three(canvas, items, false);
    case "Three tiles":
      return three(canvas, items, true);
    case "Babylon.js":
      return babylon(canvas, items, mesh, colors);
    case "PlayCanvas":
      return playcanvas(canvas, items, mesh, colors);
    default:
      throw Error("Unknown adapter");
  }
}
