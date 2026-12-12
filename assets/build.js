import { sculpture } from "./geometry.js";
import { writeFileSync, copyFileSync, mkdirSync } from "node:fs";
mkdirSync("dist", { recursive: true });
for (const [i, [n, m]] of [
  [48, 8],
  [128, 24],
  [384, 64],
].entries())
  writeFileSync("dist/helix-" + i + ".glb", new Uint8Array(sculpture(n, m)));
copyFileSync("assets/viewer.html", "dist/Helix.html");
