// CHROME=/path/to/chromium node benchmarks/tide-cull.mjs
// Requires the pinned Git object, locked npm dependencies and Python Playwright.
// Change only the visibility implementation across otherwise identical builds.
import { build, version } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const temp = mkdtempSync(join(tmpdir(), "EDEN visibility "));
const baseline = "66ea3b59e674e5f40187d456139e64fc12c57b78";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const read = (file) => readFileSync(join(root, file), "utf8");
const git = (...args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });

try {
  const prior = git("show", baseline + ":src/visibility.js");
  const current = read("src/visibility.js");
  const metadata = {
    baseline,
    checkoutHead: git("rev-parse", "HEAD").trim(),
    workingTreeChanges: !!git(
      "status",
      "--porcelain",
      "--",
      "eden",
      "src",
      "package-lock.json",
    ).trim(),
    node: process.version,
    esbuild: version,
    release: JSON.parse(read("package.json")).version,
    lockSha256: sha(read("package-lock.json")),
    builds: {},
  };
  const all = current.replace(
    "export function visibleRanges(",
    "function unusedRanges(",
  );
  if (all === current) throw Error("Cannot isolate visibility function");
  const full =
    all +
    `
 export function visibleRanges(clusters) {
   const last=clusters.at(-1);
   return [{first:0,count:last.first+last.count}];
 }`;
  const template = read("eden/index.html"),
    license = read("LICENSE");
  for (const [mode, source] of Object.entries({
    prior,
    candidate: current,
    full,
  })) {
    const compile = async (entry, define = {}) =>
      (
        await build({
          absWorkingDir: root,
          entryPoints: [entry],
          bundle: true,
          minify: true,
          write: false,
          define,
          plugins: [
            {
              name: "visibility-control",
              setup(builder) {
                builder.onLoad(
                  { filter: /[\\/]src[\\/]visibility\.js$/ },
                  () => ({ contents: source, loader: "js" }),
                );
              },
            },
          ],
        })
      ).outputFiles[0].text;
    const worker = await compile("eden/preload.js");
    const code = await compile("eden/main.js", {
      AG_PRELOAD: JSON.stringify(worker),
    });
    const page =
      template.replace("CODEHERE", () =>
        code.replace(/<\/script/gi, "<\\/script"),
      ) +
      "<!--" +
      license +
      "-->";
    writeFileSync(join(temp, mode + ".html"), page);
    metadata.builds[mode] = {
      visibilitySha256: sha(source),
      pageSha256: sha(page),
    };
  }
  const release = join(root, "dist", "Eden.html");
  if (existsSync(release))
    metadata.matchesDistEden =
      sha(readFileSync(release)) === metadata.builds.candidate.pageSha256;
  writeFileSync(join(temp, "builds.json"), JSON.stringify(metadata));
  mkdirSync(join(root, "dist"), { recursive: true });
  execFileSync(
    process.env.PYTHON || "python3",
    ["benchmarks/tide-cull.py", temp],
    { cwd: root, stdio: "inherit" },
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
