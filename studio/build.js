import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
async function bundle(name, define = {}) {
  const { outputFiles } = await build({
    entryPoints: ["studio/" + name + ".js"],
    write: false,
    bundle: true,
    minify: true,
    define,
  });
  return outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
}
const license = "<!--" + read("LICENSE") + "-->";
const player =
  '<!doctype html><html lang="en"><meta charset=utf-8><title>AG+ Scene</title><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0;background:#101116}canvas{display:block;width:100vw;height:100dvh;touch-action:none}</style><canvas aria-label="AG+ Scene. Drag to orbit. Scroll to zoom. Double click to reset."></canvas><script type="application/json" id=data>SCENEDATA</script><script>' +
  (await bundle("player")) +
  "</script>" +
  license +
  "</html>";
const source = await bundle("main", { PLAYER_HTML: JSON.stringify(player) });
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Studio.html",
  read("studio/index.html").replace("CODEHERE", () => source) + license,
);
