// Build the alternate split threshold in memory, leaving runtime source intact.
import { build } from "esbuild";
import { readFileSync as read } from "node:fs";
await build({
  entryPoints: ["src/native.js"],
  bundle: true,
  format: "iife",
  globalName: "AGPlus",
  minify: true,
  outfile: "dist/ag-hybrid.js",
  banner: { js: "/*!" + read("LICENSE", "utf8") + "*/" },
  plugins: [
    {
      name: "bounded",
      setup(builder) {
        builder.onLoad({ filter: /motion-history\.js$/ }, ({ path }) => {
          const source = read(path, "utf8");
          if (source.split("g.visible / 64").length !== 2)
            throw Error("Expected one motion gap threshold in " + path);
          return {
            contents: source.replace("g.visible / 64", "g.visible / 8"),
          };
        });
      },
    },
  ],
});
