import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const out = "dist/preview";
const read = (path) => readFileSync(path, "utf8");
export async function packCompare() {
  mkdirSync(out, { recursive: true });
  const bundle = await build({
    entryPoints: ["benchmarks/columns/live.js"],
    bundle: true,
    define: {
      PLAYCANVAS_BUILD: JSON.stringify(
        JSON.parse(read("node_modules/playcanvas/package.json")).version,
      ),
      BABYLON_BUILD: JSON.stringify(
        JSON.parse(read("node_modules/@babylonjs/core/package.json")).version,
      ),
      AG_BUILD: JSON.stringify(JSON.parse(read("package.json")).version),
      THREE_BUILD: JSON.stringify(
        JSON.parse(read("node_modules/three/package.json")).version,
      ),
    },
    minify: true,
    format: "iife",
    target: "es2022",
    write: false,
    banner: {
      js:
        "/*!\n" +
        read("LICENSE") +
        "\n" +
        read("node_modules/three/LICENSE") +
        "\n" +
        read("node_modules/playcanvas/LICENSE") +
        "\nBundled Babylon.js components, minified for this page.\n" +
        read("node_modules/@babylonjs/core/NOTICE.md") +
        "\n" +
        read("node_modules/@babylonjs/core/license.md") +
        "\n*/",
    },
  });
  const page = read("benchmarks/columns/compare.html").replace(
    "/*BUNDLE*/",
    () => bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  );
  if (!page.includes("three.js authors"))
    throw Error("Missing bundled license");
  writeFileSync(out + "/Compare.html", page);
  return createHash("sha256").update(page).digest("hex") + "  Compare.html";
}
