// Build the five playable demos from this checkout, without a web server.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, basename } from "node:path";
const out = "dist/showcase";
mkdirSync(out, { recursive: true });
for (const name of ["Summit.html", "Eden.html"])
  copyFileSync(join("dist", name), join(out, name));
for (const [page, target] of [
  ["Lux.html", "LUX.html"],
  ["Beacon.html", "Beacon.html"],
  ["mesh-gpu.html", "Iris.html"],
]) {
  const source = readFileSync(join("examples", page), "utf8");
  const offline = source.replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
    const dir = file.startsWith("../ag-") ? "dist" : "examples";
    const code = readFileSync(join(dir, basename(file)), "utf8");
    return "<script>" + code.replace(/<\/script/gi, "<\\/script") + "</script>";
  });
  if (offline === source || /<script\s+src=/i.test(offline))
    throw Error("Missing script in " + target);
  writeFileSync(join(out, target), offline);
}
copyFileSync("LICENSE", join(out, "LICENSE.txt"));
copyFileSync("docs/alpine.md", join(out, "Guide.md"));
mkdirSync(join(out, "captures"), { recursive: true });
for (const shot of ["rain-alpine.jpg", "summit-alpine.jpg"])
  copyFileSync(join("docs/captures",shot), join(out, "captures",shot));
