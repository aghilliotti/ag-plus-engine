import { build } from "esbuild";
import { readFileSync as read, writeFileSync, mkdirSync } from "node:fs";
const js = await build({
  entryPoints: ["lab/main.js"],
  write: false,
  bundle: true,
  minify: true,
});
const notices = ["playcanvas", "@fontsource/space-grotesk"]
  .map((pkg) => read("node_modules/" + pkg + "/LICENSE", "utf8"))
  .join("\n");
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/AG-Plus-Engine.html",
  read("lab/index.html", "utf8")
    .replace(
      "FONTDATA",
      read(
        "node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2",
      ).toString("base64"),
    )
    .replace("CODEHERE", () =>
      js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
    ) +
    "<!--" +
    read("LICENSE", "utf8") +
    notices +
    "-->",
);
const meridian = await build({
  entryPoints: ["demo/main.js"],
  bundle: true,
  minify: true,
  write: false,
});
writeFileSync(
  "dist/Meridian.html",
  read("demo/index.html", "utf8").replace("CODEHERE", () =>
    meridian.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    read("LICENSE", "utf8") +
    "-->",
);
await build({
  entryPoints: ["src/index.js"],
  bundle: true,
  format: "iife",
  globalName: "AGPlus",
  minify: true,
  outfile: "dist/ag-plus.js",
  banner: { js: "/*!" + read("LICENSE", "utf8") + "*/" },
});
await build({
  entryPoints: ["src/native.js"],
  bundle: true,
  format: "iife",
  globalName: "AGPlus",
  minify: true,
  outfile: "dist/ag-native.js",
  banner: { js: "/*!" + read("LICENSE", "utf8") + "*/" },
});
await build({
  entryPoints: ["src/software-stage.js"],
  bundle: true,
  format: "iife",
  globalName: "AGSoftware",
  minify: true,
  outfile: "dist/ag-software.js",
  banner: { js: "/*!" + read("LICENSE", "utf8") + "*/" },
});
const city = await build({
  entryPoints: ["city/main.js"],
  bundle: true,
  write: false,
  minify: true,
});
writeFileSync(
  "dist/Afterlight.html",
  read("city/index.html", "utf8").replace("CODEHERE", () =>
    city.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    read("LICENSE", "utf8") +
    "-->",
);
await import("./nova/build.js");
await import("./assets/build.js");
for (const name of ["summit", "solstice", "manta", "studio"])
  await import(`./${name}/build.js`);
await import("./eden/build.js");
await import("./indirect/build.js");
const { execFileSync } = await import("node:child_process");
execFileSync(process.execPath, [
  "tools/blueprint.mjs",
  "blueprints/atlas.json",
  "dist/Atlas.html",
]);
await import("./blueprints/editor.mjs");
execFileSync(process.execPath, [
  "tools/blueprint.mjs",
  "blueprints/vaults.json",
  "dist/Vaults.html",
]);
await import("./scene-app/build.js");
await (await import("./play/build.js")).buildPlay();
