import "../tools/check-release.mjs";
import { execFileSync } from "node:child_process";
import { packArcade } from "../tools/pack-arcade.mjs";
import { verifyCaptures } from "./captures.mjs";
import { createHash } from "node:crypto";
import {
  copyFileSync as cp,
  writeFileSync,
  readFileSync as read,
  existsSync,
} from "node:fs";
import { join } from "node:path";
import "./pages.mjs";
const dir = process.argv[2] || "dist/site";
const out = (p, n) => cp(p, join(dir, n));
const font = "node_modules/@fontsource/space-grotesk/";
for (const w of [400, 500, 600, 700]) {
  const name = "space-grotesk-latin-" + w + "-normal.woff2";
  out(font + "files/" + name, name);
}
out(font + "LICENSE", "font-license.txt");
for (const name of [
  "ag-native.js",
  "ag-software.js",
  "ag-plus.js",
  "Afterlight.html",
  "Meridian.html",
  "Nova.html",
  "Eden.html",
  "Workshop.html",
  "Play.html",
  "Lumen.html",
  "PlayProbe.html",
  "Orbit.html",
  "Forge.html",
  "Atlas.html",
  "Vaults.html",
  "Manta.html",
  "Summit.html",
  "Solstice.html",
  "Studio.html",
  "Helix.html",
  "helix-0.glb",
  "helix-1.glb",
  "helix-2.glb",
])
  out("dist/" + name, name);
for (const name of [
  "game.html",
  "Beacon.html",
  "crystals.html",
  "mesh-gpu.html",
])
  writeFileSync(
    join(dir, name),
    read("examples/" + name, "utf8").replaceAll("../ag-plus.js", "ag-plus.js"),
  );
out("demo/slipstream.jpg", "slipstream.jpg");
const vault = read("examples/Lux.html","utf8").replaceAll('src="../ag-','src="ag-');
writeFileSync(join(dir,"Lux.html"),vault);
for (const file of ["lux.js","vault-geometry.js"]) out("examples/"+file,file);
const offline = vault.replace('href="./"', 'href="https://ag-plus-engine.aghilliotti.chatgpt.site/"').replace(
  /<script src="([^"]+)"><\/script>/g, (_,file) => {
    const js=read(join(dir,file),"utf8").replace(/<\/script/gi,"<\\/script");
    return "<script>"+js+"</script>";
  });
if(offline.includes("<script src="))throw Error("Incomplete offline LUX export");
writeFileSync(join(dir,"Lux-offline.html"),offline);

for (const name of [
  "lux-check.json",
  "lux-reuse.json",
  "reflection-load.json",
  "mirror-device.js",
  "device-lab.js",
  "native-quality.json",
  "native-detail.json",
  "graph-series.json",
  "rigid-world.json",
  "rigid-islands.json",
  "rigid-series.json",
  "pick-series.json",
  "rigid-device.js",
  "native-device.js",
  "native-skin-device.js",
  "native-renderer.json",
  "native-check.json",
  "native-pipeline.json",
  "graph.json",
  "meridian-current.json",
  "eden-mesh.json",
  "meridian-v1.json",
  "eden-speed.json",
  "tide-cull.json",
  "tide-balanced.json",
  "eden-balanced10.json",
  "eden-speed10.json",
  "eden-visual.json",
  "puzzles.json",
  "scenarios.json",
  "city-4096.json",
  "city-16384.json",
  "city-65536.json",
])
  out("benchmarks/" + name, name);
// Source fingerprints keep the public data tied to the SDK build.
for (const report of ["lux-check", "lux-reuse", "native-check", "native-pipeline", "native-renderer", "meridian-current", "graph", "graph-series", "native-quality", "native-detail", "rigid-world", "rigid-islands", "rigid-series"]) {
  const sample = JSON.parse(read("benchmarks/" + report + ".json"));
  for (const [source, hash] of Object.entries(sample.sha256)) {
    // The standalone Three test page is built only by npm run compare3d.
    if (source === "dist/three-test.html" && !existsSync(source)) continue;
    const input = source.startsWith("three/")
      ? "node_modules/" + source
      : source;
    if (createHash("sha256").update(read(input)).digest("hex") !== hash)
      throw Error("Stale " + report + " measurements for " + source);
  }
}
const mirrors = JSON.parse(read("benchmarks/reflection-load.json"));
if (Object.keys(mirrors.backends).sort().join() !== "WebGL2,WebGPU" ||
    createHash("sha256").update(read("dist/ag-native.js")).digest("hex") !== mirrors.candidate)
  throw Error("Recheck both reflection backends against the 10.7 SDK");
const picks = JSON.parse(read("benchmarks/pick-series.json"));
const pickSources = Object.entries(picks.sources).map(([f, hashes]) => [f, hashes.current]);
for (const [name, hash] of [...pickSources, ["benchmarks/pick-series.mjs", picks.scriptSHA256]]) {
  if (createHash("sha256").update(read(name)).digest("hex") !== hash)
    throw Error("Stale pick measurements for " + name);
}
const report = JSON.parse(read("benchmarks/duel/results.json"));
if (
  report.trials < 4 ||
  report.scenes.length !== 3 ||
  report.scenes.some(
    (s) =>
      s.engines.length !== 4 ||
      s.engines.some(
        (e) =>
          e.trials.length !== report.trials ||
          e.trials.some((t) => t.checked.length !== 6),
      ),
  )
)
  throw Error("Incomplete benchmark run");
out("benchmarks/duel/results.json", "duel.json");
out("benchmarks/duel/v3.json", "duel-v3.json");
out("benchmarks/duel/v2.json", "duel-v2.json");
out("benchmarks/summit.json", "summit.json");
out("llms.txt", "llms.txt");
out("api.json", "api.json");
out("eden/check.json", "eden-check.json");
const tideBuild = createHash("sha256")
  .update(read("dist/Eden.html"))
  .digest("hex");
const tideQA = JSON.parse(read("eden/tide-check.json"));
const cull = JSON.parse(read("benchmarks/tide-cull.json"));
const paired = JSON.parse(read("benchmarks/tide-balanced.json"));
if (
  !tideQA.directLaunch ||
  !tideQA.routes.treasure.won ||
  !tideQA.routes.time.won ||
  !cull.passed ||
  !cull.matchesDistEden ||
  [
    tideQA.sha256,
    cull.builds.candidate.pageSha256,
    paired.sha256.candidate,
  ].some((hash) => hash !== tideBuild)
)
  throw Error(
    "Review Tidefall routes, culling and paired timings for the built EDEN page",
  );
out("eden/tide-check.json", "tide-check.json");
out("blueprints/vaults.json", "vaults.json");
out("benchmarks/summit-10.0.json", "summit10.json");
out("summit/check.json", "summit-current.json");
out("indirect/check.json", "orbit-check.json");
out("blueprints/schema.json", "blueprint-schema.json");
out("play/lumen.json", "lumen.json");
out("play/route.json", "route.json");
out("play/schema.json", "play-schema.json");
const playEvidence = JSON.parse(read("play/check.json"));
for (const name of ["Lumen.html", "Play.html", "Workshop.html"]) {
  const hash = createHash("sha256")
    .update(read("dist/" + name))
    .digest("hex");
  if (playEvidence.sha256[name] !== hash)
    throw Error(
      "Browser verification is stale for " +
        name +
        ". Rerun play/verify.py and review dist/play-check.json.",
    );
}
const stress = JSON.parse(read("benchmarks/adventure-stress.json"));
if (
  stress.total !== 100000 ||
  stress.failed ||
  !playEvidence.exportedKeyboard.won
)
  throw Error("Incomplete Studio Play checks");
for (const [source, hash] of Object.entries(stress.sha256))
  if (createHash("sha256").update(read(source)).digest("hex") !== hash)
    throw Error("Review fresh simulation results after editing " + source);
out("play/check.json", "play-check.json");
out("benchmarks/lumen-software.json", "lumen-software.json");
out("benchmarks/adventure-stress.json", "adventure-stress.json");
out("benchmarks/contact-review.json", "contact-review.json");
const media = [
  "lux-106.jpg", "beacon-106.jpg", "iris-106.jpg",
  "lux.jpg",
  "lux-direct.jpg",
  "tide.jpg",
  "tide.mp4",
  "thumb-tide.jpg",
  "lumen.jpg",
  "beacon.jpg",
  "thumb-eden.jpg",
  "thumb-eden-night.jpg",
  "thumb-flight.jpg",
  "thumb-eden-key.webp",
  "storm.mp4",
  "storm.jpg",
  "orbit.jpg",
  "atlas.jpg",
  "forge.jpg",
  "aurora.jpg",
  "eden-visual.jpg",
  "eden-key.webp",
  "isles.jpg",
  "flight.jpg",
  "eden.jpg",
  "eden-night.jpg",
  "eden.mp4",
  "manta.mp4",
  "manta.jpg",
  "studio.jpg",
  "summit.jpg",
  "summit.mp4",
  "alpine-iris.jpg",
  "alpine-lux.jpg",
  "alpine-beacon.jpg",
  "solstice.jpg",
  "iris.jpg",
  ...["city", "meridian", "nova"].flatMap((id) => [id + ".jpg", id + ".mp4"]),
];
const expected = JSON.parse(read("web/media.json", "utf8"));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
for (const name of media) {
  if (process.argv[3]) out(join(process.argv[3], name), name);
  else if (
    !existsSync(join(dir, name)) ||
    digest(read(join(dir, name))) !== expected[name]
  ) {
    const res = await fetch(
      "https://ag-plus-engine.aghilliotti.chatgpt.site/" + name,
    );
    if (
      !res.ok ||
      !res.headers
        .get("content-type")
        ?.startsWith(name.endsWith(".mp4") ? "video/" : "image/")
    )
      throw Error("Missing footage " + name);
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (digest(bytes) !== expected[name])
      throw Error("Release media mismatch " + name);
    writeFileSync(join(dir, name), bytes);
  }
}
for (const name of media)
  if (digest(read(join(dir, name))) !== expected[name])
    throw Error("Wrong release asset " + name);
verifyCaptures(dir);
packArcade(dir);
execFileSync(process.execPath, ["tools/pack-native.mjs", dir]);
const beacon = read("examples/Beacon.html", "utf8").replace(
  '<script src="../ag-plus.js"></script>',
  () =>
    "<script>" +
    read("dist/ag-plus.js", "utf8").replace(/<\/script/gi, "<\\/script") +
    "</script>",
);
if (beacon.includes("../ag-plus.js"))
  throw Error("Failed to inline the Beacon SDK");
writeFileSync(join(dir, "Beacon-offline.html"), beacon);
