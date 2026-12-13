// Build a portable npm archive without external runtime or installation dependencies.
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  chmodSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const dest = resolve(process.argv[2] ?? join(root, "dist"));
const dir = mkdtempSync(join(tmpdir(), "AG Plus SDK "));
const source = (path) => join(root, path);
const copy = (path) => copyFileSync(source(path), join(dir, path));
const { version, description, license } = JSON.parse(
  readFileSync(source("package.json")),
);
const native = { types: "./src/native.d.ts", default: "./src/native.js" };
try {
  if (
    !readFileSync(source("ag-native.js")).equals(
      readFileSync(source("dist/ag-native.js")),
    )
  )
    throw Error(
      "Stale ag-native.js. Build and sync the browser script before packing.",
    );
  if (
    !readFileSync(source("ag-software.js")).equals(
      readFileSync(source("dist/ag-software.js")),
    )
  )
    throw Error(
      "Stale ag-software.js. Sync the browser script before packing.",
    );
  mkdirSync(dest, { recursive: true });
  for (const folder of ["src", "tools", "docs", "velocity", "creation"]) mkdirSync(join(dir, folder));
  for (const file of [
    "native",
    "frame-governor",
    "weather-cycle",
    "flight-motor",
    "application",
    "geometry",
    "model",
    "physics",
    "project",
    "resource-cache",
    "runtime",
    "scene",
    "stage",
    "software-stage",
    "scene-clip",
    "scene-pick",
    "skin",
    "gpu-stage",
    "terrain-collision",
    "world-stream",
    "sphere-world",
    "character",
    "lights",
    "environment",
    "illumination",
    "geometry-pages",
    "page-baker",
    "rigid-world",
  ]) {
    copy("src/" + file + ".js");
    copy("src/" + file + ".d.ts");
  }
  for (const file of [
    "velocity/profiler.js",
    "velocity/profiler.d.ts",
    "creation/generate.js",
    "creation/generate.d.ts",
    "creation/refine.js",
    "creation/refine.d.ts",
    "creation/landscape.js",
    "creation/model.js",
    "creation/layout.js",
    "creation/puzzle.js",
    "src/reflection.js",
    "src/motion-history.js",
    "src/reflection-cache.js",
    "src/radiance.js",
    "src/post.js",
    "src/gpu-post.js",
    "src/gpu-timing.js",
    "src/gpu-environment.js",
    "LICENSE",
    "tools/native.mjs",
    "ag-native.js",
    "ag-software.js",
  ])
    copy(file);
  chmodSync(join(dir, "tools/native.mjs"), 0o755);
  for (const file of readdirSync(source("docs")).filter((f) =>
    f.endsWith(".md"),
  )) {
    const guide = readFileSync(source("docs/" + file), "utf8").replaceAll(
      "ag-plus-engine/native",
      "ag-plus-native",
    );
    writeFileSync(join(dir, "docs", file), guide.replaceAll("ag-plus-engine/", "ag-plus-native/"));
  }
  writeFileSync(
    join(dir, "README.md"),
    readFileSync(join(dir, "docs/native.md"), "utf8").replace(
      /\]\(([\w-]+\.md)\)/g,
      "](docs/$1)",
    ),
  );
  const pkg = {
    name: "ag-plus-native",
    version,
    description,
    license,
    type: "module",
    private: true,
    main: "./src/native.js",
    types: native.types,
    exports: {
      ".": native,
      "./native": native,
      "./creation/refine": {
        types: "./creation/refine.d.ts",
        default: "./creation/refine.js",
      },
      "./creation": {
        types: "./creation/generate.d.ts",
        default: "./creation/generate.js",
      },
      "./profiler": {
        types: "./velocity/profiler.d.ts",
        default: "./velocity/profiler.js",
      },
      "./software": {
        types: "./src/software-stage.d.ts",
        default: "./src/software-stage.js",
      },
      "./ag-software.js": "./ag-software.js",
      "./ag-native.js": "./ag-native.js",
    },
    bin: { "ag-scene": "tools/native.mjs" },
  };
  writeFileSync(join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
  const path = execFileSync(
    "npm",
    [
      "pack",
      "--ignore-scripts",
      "--offline",
      "--quiet",
      "--pack-destination",
      dest,
    ],
    { cwd: dir, encoding: "utf8" },
  ).trim();
  console.log(join(dest, path));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
