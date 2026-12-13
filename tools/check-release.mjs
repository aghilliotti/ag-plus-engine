// Compare with a fresh build before packing or publishing. Never replace the
// checked-in artifact first, otherwise a stale browser script goes undetected.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const files = [
  "ag-plus.js", "ag-native.js", "ag-software.js",
  "Afterlight.html", "Atlas.html", "Eden.html", "Forge.html", "Manta.html",
  "Meridian.html", "Nova.html", "Orbit.html", "Solstice.html", "Studio.html",
  "Summit.html", "Vaults.html",
];
const stale = files.filter((path) =>
  !readFileSync(path).equals(readFileSync(join("dist", path))),
);
if (stale.length)
  throw Error("The browser build differs from the checkout. Review and sync " +
    stale.join(", ") + " before refreshing release evidence.");
console.log("Matched " + files.length + " browser scripts and standalone demos.");
