// Fingerprint the game and all its release media together after visual review.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const groups = {
  lux: {
    sources: ["examples/Lux.html","examples/lux.js","examples/vault-geometry.js","dist/ag-native.js","dist/ag-software.js","tools/film/lux.py"],
    assets:["lux.jpg","lux-direct.jpg"],
  },
  tidefall: {
    sources: ["dist/Eden.html", "tools/film/tide.py"],
    assets: ["tide.jpg", "thumb-tide.jpg", "tide.mp4"],
  },
  summit: {
    sources: ["dist/Summit.html", "summit/capture.py", "tools/film/summit.py"],
    assets: ["summit.jpg", "summit.mp4"],
  },
  arcade: {
    sources: [
      "dist/Summit.html", "dist/Eden.html", "dist/ag-native.js", "dist/ag-plus.js",
      "dist/ag-software.js", "examples/Lux.html", "examples/lux.js",
      "examples/vault-geometry.js", "examples/Beacon.html", "examples/mesh-gpu.html",
      "tools/arcade.html", "tools/arcade.json", "tools/pack-showcase.mjs",
      "tools/pack-arcade.mjs", "tools/film/arcade.py",
      "docs/captures/rain-alpine.jpg", "docs/captures/summit-alpine.jpg",
    ],
    assets: ["alpine-lux.jpg", "alpine-iris.jpg", "alpine-beacon.jpg"],
  },
  manta: {
    sources: ["dist/Manta.html", "tools/film/manta.py"],
    assets: ["manta.jpg", "manta.mp4"],
  },
  beacon: {
    sources: [
      "examples/Beacon.html",
      "dist/ag-plus.js",
      "tools/film/native-demos.py",
    ],
    assets: ["beacon.jpg"],
  },
  iris: {
    sources: [
      "examples/mesh-gpu.html",
      "dist/ag-plus.js",
      "tools/film/native-demos.py",
    ],
    assets: ["iris.jpg"],
  },
};
const manifest = "web/demo-captures.json";
const fingerprint = (file) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");

function snapshot(dir) {
  const result = {};
  for (const [name, { sources, assets }] of Object.entries(groups)) {
    result[name] = {
      sources: Object.fromEntries(sources.map((f) => [f, fingerprint(f)])),
      assets: Object.fromEntries(
        assets.map((f) => [f, fingerprint(join(dir, f))]),
      ),
    };
  }
  return result;
}

export function verifyCaptures(dir) {
  const approved = JSON.parse(readFileSync(manifest));
  const actual = snapshot(dir);
  for (const [name, record] of Object.entries(actual)) {
    for (const [section, files] of Object.entries(record)) {
      for (const [file, hash] of Object.entries(files)) {
        if (approved[name]?.[section]?.[file] !== hash)
          throw Error(
            "Refresh " +
              name +
              " previews after a change to " +
              file +
              ". See web/README.md.",
          );
      }
    }
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (process.argv[2] !== "--approve")
    throw Error("Review dist captures before using --approve.");
  const current = snapshot("dist");
  const media = JSON.parse(readFileSync("web/media.json"));
  for (const { assets } of Object.values(current)) Object.assign(media, assets);
  writeFileSync(manifest, JSON.stringify(current, null, 2) + "\n");
  writeFileSync("web/media.json", JSON.stringify(media, null, 2) + "\n");
}
