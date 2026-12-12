import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.argv[2] || resolve(here, "game.html"));
if (!/\.html$/i.test(output)) throw Error("Provide an HTML output path");
const read = (file) => readFileSync(resolve(here, file), "utf8");
const html = read("index.html");
const tag = /<script\s+src=["']\.\/ag-plus\.js["']\s*>\s*<\/script>/gi;
if (html.match(tag)?.length !== 1)
  throw Error("Expected one local AG+ SDK script");
const bundle = html.replace(
  tag,
  () =>
    "<script>" +
    read("ag-plus.js").replace(/<\/script/gi, "<\\/script") +
    "</script>",
);
writeFileSync(output, bundle, { flag: "wx" });
console.log(
  JSON.stringify({
    output,
    bytes: Buffer.byteLength(bundle),
    sha256: createHash("sha256").update(bundle).digest("hex"),
  }),
);
