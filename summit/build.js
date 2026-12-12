import { build } from "esbuild";
import { readFileSync as read, writeFileSync, mkdirSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const bundle = async (name, define = {}) =>
  (
    await build({
      entryPoints: ["summit/" + name + ".js"],
      write: false,
      bundle: true,
      minify: true,
      define,
    })
  ).outputFiles[0].text;
const src = await bundle("main", {
  SUMMIT_WORKER: JSON.stringify(await bundle("worker")),
});
writeFileSync(
  "dist/Summit.html",
  read("summit/index.html", "utf8").replace("CODEHERE", () =>
    src.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    read("LICENSE", "utf8") +
    "-->",
);
