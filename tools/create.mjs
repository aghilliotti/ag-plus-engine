import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const source = (p) => fileURLToPath(new URL("../" + p, import.meta.url));
if (process.argv.length !== 3)
  throw Error("Usage: node tools/create.mjs NEW_DIRECTORY");
const dir = resolve(process.argv[2]);
const html = read(source("examples/game.html"), "utf8").replace(
  "../ag-plus.js",
  "./ag-plus.js",
);
if (!html.includes("./ag-plus.js")) throw Error("Missing SDK script");
mkdirSync(dir);
for (const name of ["ag-plus.js", "LICENSE", "llms.txt", "api.json"])
  copyFileSync(source(name), join(dir, name));
write(join(dir, "index.html"), html);
console.log(JSON.stringify({ entry: join(dir, "index.html"), test: "?test" }));
