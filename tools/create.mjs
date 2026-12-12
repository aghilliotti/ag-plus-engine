import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const source = (p) => fileURLToPath(new URL("../" + p, import.meta.url));
const [, , target, template = "gold"] = process.argv;
if (
  !target ||
  !["gold", "beacon"].includes(template) ||
  process.argv.length > 4
)
  throw Error("Usage: node tools/create.mjs NEW_DIRECTORY [gold|beacon]");
const dir = resolve(target);
const file = template === "gold" ? "game" : "Beacon";
const html = read(source("examples/" + file + ".html"), "utf8").replaceAll(
  "../ag-plus.js",
  "./ag-plus.js",
);
if (!html.includes("./ag-plus.js")) throw Error("Missing SDK script");
const entry = join(dir, "index.html");
const inventory = JSON.parse(read(source("api.json"), "utf8"));
mkdirSync(dir);
try {
  const copy = (name, dest = name) =>
    copyFileSync(source(name), join(dir, dest));
  for (const name of ["ag-plus.js", "LICENSE", "api.json", "SDK.md"])
    copy(name);
  mkdirSync(join(dir, "examples"));
  for (const example of inventory.examples) copy(example);
  copy("tools/export.mjs", "export.mjs");
  copy(
    template === "gold" ? "benchmarks/game.py" : "benchmarks/beacon.py",
    "verify.py",
  );
  write(entry, html);
  write(
    join(dir, "llms.txt"),
    `AG+ local ${file} project
Edit index.html. Use the bundled AGPlus browser global and inspect api.json, SDK.md and examples/.
Run python verify.py index.html with Python Playwright and Chromium. Set CHROME to an installed executable if necessary.
When changing gameplay, update verify.py to exercise your new rules. Keep keyboard, touch and restart usable.
Run node export.mjs release.html to inline the SDK. Use a new filename. Additional assets must be embedded separately.
Test the exported file via python verify.py release.html before sharing.
`,
  );
  console.log(
    JSON.stringify({
      entry,
      template,
      test: "?test",
      verify: join(dir, "verify.py"),
      pack: join(dir, "export.mjs"),
    }),
  );
} catch (e) {
  rmSync(dir, { recursive: true, force: true });
  throw e;
}
