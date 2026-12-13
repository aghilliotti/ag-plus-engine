import { createServer } from "node:http";
export function serve(files) {
  const server = createServer((req, res) => {
    const file = files.get(req.url);
    if (!file || req.method !== "GET") return res.writeHead(404).end();
    res.writeHead(200, {
      "Content-Type": file[0],
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(req.url === "/"
        ? {
            "Content-Security-Policy":
              "default-src 'none'; style-src 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; worker-src blob:; connect-src 'self'; img-src data:; frame-ancestors 'none'",
          }
        : {}),
    });
    res.end(file[1]);
  });
  server.listen(Number(process.argv[2] ?? 8127), "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + server.address().port),
  );
}
