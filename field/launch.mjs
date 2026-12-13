// The packer replaces this literal with the tested preview manifest digest.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const expected = "{{previewSHA256}}";
export function readPages(root, digest) {
  const manifest = readFileSync(new URL("preview.sha256", root));
  if (sha256(manifest) !== digest)
    throw Error("Preview manifest mismatch. Extract a fresh kit.");
  const pages = new Map();
  for (const line of manifest.toString().trimEnd().split("\n")) {
    const row = /^([0-9a-f]{64})  ([A-Za-z0-9-]+\.(html|glb|json))$/.exec(line);
    if (!row) throw Error("Malformed preview manifest.");
    const [, hash, name, extension] = row;
    const bytes = readFileSync(new URL(name, root));
    if (sha256(bytes) !== hash)
      throw Error(name + " failed verification. Extract a fresh kit.");
    if (extension === "html") pages.set("/" + name, bytes);
  }
  if (!pages.has("/Start.html") || !pages.has("/Field.html"))
    throw Error("Missing study pages.");
  return pages;
}
export function localServer(pages) {
  const server = createServer((req, res) => {
    if (req.headers.host !== "127.0.0.1:" + server.address().port)
      return res.writeHead(400).end();
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    const path = req.url.split("?")[0];
    const page = pages.get(path === "/" ? "/Start.html" : path);
    if (!page) return res.writeHead(404).end();
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": page.length,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "frame-ancestors 'none'",
    });
    res.end(req.method === "HEAD" ? undefined : page);
  });
  return server;
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const port = Number(process.argv[2] ?? 8788);
    if (!Number.isInteger(port) || port < 0 || port > 65535)
      throw Error("Choose a port from 0 to 65535.");
    const pages = readPages(new URL("./", import.meta.url), expected);
    const server = localServer(pages);
    server.on("error", (error) => {
      console.error(
        error.code === "EADDRINUSE"
          ? "Port busy. Close the previous launcher or run node launch.mjs 0 for a separate origin."
          : error.message,
      );
      process.exitCode = 1;
    });
    server.listen(port, "127.0.0.1", () => {
      const url = "http://127.0.0.1:" + server.address().port;
      console.log("Open " + url + "/Start.html");
      console.log("Device lab " + url + "/Field.html#device-lab");
      console.log("Build SHA-256 " + expected);
      console.log(
        "Stop with Ctrl+C. Keep the same port to reuse browser saves.",
      );
    });
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
