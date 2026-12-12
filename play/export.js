import { validateAdventure } from "../src/adventure.js";

// Only the bundled application is executable. Escape every less-than sign
// in JSON, including HTML comment openers and end tags of any case.
export function gamePage(doc, bundle, licenses, mode = "player") {
  const project = validateAdventure(doc);
  if (!["editor", "player"].includes(mode))
    throw new Error("Invalid page mode");
  if (!bundle || /<\/script/i.test(bundle))
    throw new Error("Unsafe or missing inline bundle");
  const data = JSON.stringify(project).replaceAll("<", "\\u003c");
  const escape = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const title =
    mode === "editor" ? "Studio Play · AG+ Engine" : escape(project.title);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<style>html,body,#root{width:100%;height:100%;margin:0;overflow:hidden}body{background:#061921;color:#edf6ef;font:16px system-ui,sans-serif}#root{position:relative}#root>p{padding:2rem;overflow-wrap:anywhere}</style>
</head>
<body data-mode="${mode}">
<div id="root"></div>
<pre hidden id="licenses">${escape(licenses)}</pre>
<script type="application/json" id="project">${data}</script>
<script id="bundle">${bundle}</script>
</body></html>\n`;
}

export function downloadGame(doc) {
  const html = gamePage(
    doc,
    document.getElementById("bundle").textContent,
    document.getElementById("licenses").textContent,
  );
  const a = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([html], { type: "text/html;charset=utf-8" }),
  );
  a.href = url;
  a.download =
    (doc.title.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") ||
      "game") + ".html";
  try {
    a.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
