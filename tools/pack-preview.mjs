import { skylocks } from "./skylocks.mjs";
import { prism } from "./prism.mjs";
import { standalone } from "../genesis/player.js";
import { sunwing } from "../genesis/sample.mjs";
import { packCompare } from "./pack-compare.mjs";
// Standalone preview builds. The published site has its own capture and benchmark gates.
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (path) => readFileSync(path, "utf8");
const script = (code) => code.replace(/<\/script/gi, "<\\/script");
const out = "dist/preview";
mkdirSync(out, { recursive: true });
const sdk = read("ag-native.js");
if (sdk !== read("dist/ag-native.js"))
  throw Error("Build and sync ag-native.js first");
const names = process.argv.slice(2);
const entries = names.length
  ? names
  : ["Genesis", "Journey", "Velocity", "Field", "AI"];
const hashes = [];
for (const name of entries) {
  if (!["Genesis", "Journey", "Velocity", "Field", "AI"].includes(name))
    throw Error("Unknown app");
  const page = read(name + ".html");
  const module = /<script type="module" src="([^"]+)"><\/script>/;
  const entry = page.match(module)?.[1];
  if (!entry || !page.includes('<script src="ag-native.js"></script>'))
    throw Error("Missing scripts in " + name);
  const bundle = await build({
    entryPoints: [entry],
    write: false,
    bundle: true,
    format: "iife",
    target: "es2022",
    charset: "utf8",
  });
  const html = page
    .replace(module, "")
    .replace(
      /<link rel="stylesheet" href="([^"]+)">/g,
      (_, path) => "<style>" + read(path) + "</style>",
    )
    .replace(
      '<script src="ag-native.js"></script>',
      () => '<script id="native-bundle">' + script(sdk) + "\n</script>",
    )
    .replace(
      "</body>",
      () =>
        "<script>" + script(bundle.outputFiles[0].text) + "\n</script></body>",
    );
  if (/<script[^>]+src=|<link rel="stylesheet"/i.test(html))
    throw Error("Unbundled resource in " + name);
  writeFileSync(out + "/" + name + ".html", html);
  hashes.push(
    createHash("sha256").update(html).digest("hex") + "  " + name + ".html",
  );
}
if (!names.length) {
  const start = read("tools/start.html").replace(
    "{{version}}",
    JSON.parse(read("package.json")).version,
  );
  writeFileSync(out + "/Start.html", start);
  hashes.push(
    createHash("sha256").update(start).digest("hex") + "  Start.html",
  );
  hashes.push(await packCompare());
  const game = await prism(),
    locks = await skylocks();
  for (const [file, data] of [
    [
      "Playtest.html",
      read("Playtest.html").replaceAll(
        "{{journeyHash}}",
        createHash("sha256")
          .update(read(out + "/Journey.html"))
          .digest("hex"),
      ),
    ],
    ["Skylocks.json", JSON.stringify(locks)],
    ["Skylocks.html", standalone(locks, sdk)],
    ["Prism.json", JSON.stringify(game)],
    ["Prism.html", standalone(game, sdk)],
  ]) {
    writeFileSync(out + "/" + file, data);
    hashes.push(createHash("sha256").update(data).digest("hex") + "  " + file);
  }
  const animated = new Uint8Array(sunwing());
  writeFileSync(out + "/Sunwing.glb", animated);
  hashes.push(
    createHash("sha256").update(animated).digest("hex") + "  Sunwing.glb",
  );
  const model = readFileSync("dist/helix-0.glb");
  writeFileSync(out + "/Helix.glb", model);
  hashes.push(createHash("sha256").update(model).digest("hex") + "  Helix.glb");
  writeFileSync(out + "/SHA256SUMS", hashes.join("\n") + "\n");
  writeFileSync(out + "/LICENSE", read("LICENSE"));
  writeFileSync(out + "/README.txt", read("docs/preview-quickstart.txt"));
}
console.log(hashes.join("\n"));
