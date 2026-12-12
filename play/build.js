import { createHash } from "node:crypto";
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exampleAdventure } from "../src/adventure.js";
import { gamePage } from "./export.js";

async function bundle(entry) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL(entry, import.meta.url))],
    write: false,
    bundle: true,
    minify: true,
    format: "iife",
    platform: "browser",
    supported: { "inline-script": true },
    legalComments: "inline",
  });
  const licenses = ["../LICENSE", "../node_modules/playcanvas/LICENSE"]
    .map((path) => readFileSync(new URL(path, import.meta.url), "utf8"))
    .join("\n");
  return { code: outputFiles[0].text, licenses };
}

export async function compileGame() {
  const { code, licenses } = await bundle("./entry.js");
  return (doc, mode) => gamePage(doc, code, licenses, mode);
}

export async function buildPlay() {
  const render = await compileGame();
  const doc = exampleAdventure();
  const dist = new URL("../dist/", import.meta.url);
  mkdirSync(dist, { recursive: true });
  for (const [name, mode] of [
    ["Play.html", "editor"],
    ["Lumen.html", "player"],
  ]) {
    writeFileSync(new URL(name, dist), render(doc, mode));
  }
  const { code, licenses } = await bundle("./probe.js");
  const hash = createHash("sha256").update(code).digest("hex");
  const probe = gamePage(
    { ...doc, title: "Lumen · Device test" },
    code,
    licenses,
  ).replace('data-mode="player"', `data-mode="probe" data-sha256="${hash}"`);
  writeFileSync(new URL("PlayProbe.html", dist), probe);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  await buildPlay();
