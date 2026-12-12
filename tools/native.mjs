#!/usr/bin/env node
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { resolve, extname } from "node:path";
import { compileScene } from "../src/native.js";
import { inspectGLB } from "../src/model.js";
const [command, input, output, flag, script] = process.argv.slice(2);
const usage =
  "node tools/native.mjs init scene.json | check scene.json|model.glb | pack scene.json|model.glb output.html [--script local.js]";
function read(path, limit) {
  if (statSync(path).size > limit)
    throw RangeError("Input exceeds " + limit + " bytes");
  return readFileSync(path);
}
const template = {
  format: "ag-scene-1",
  camera: { eye: [3, 2.6, 5], target: [0, 0, 0] },
  meshes: [{ id: "box", type: "box" }],
  materials: [{ id: "ceramic", color: [0.21, 0.52, 0.69], roughness: 0.29 }],
  nodes: [
    { id: "root" },
    { id: "object", parent: "root", mesh: "box", material: "ceramic" },
  ],
};
function run() {
  if (!input || process.argv.length > 7) throw Error(usage);
  if (command === "init" && !output) {
    if (extname(input).toLowerCase() !== ".json")
      throw Error("Expected a .json destination");
    compileScene(template);
    writeFileSync(input, JSON.stringify(template, null, 2) + "\n", {
      flag: "wx",
    });
    return { file: resolve(input) };
  }
  const pack = command === "pack";
  if (
    (!pack && (command !== "check" || output)) ||
    (pack && (!output || extname(output).toLowerCase() !== ".html")) ||
    (flag && !(flag === "--script" && script && extname(script) === ".js"))
  )
    throw Error(usage);
  const binary = extname(input).toLowerCase() === ".glb";
  const file = read(input, binary ? 128 * 1024 ** 2 : 16 * 1024 ** 2);
  const parsed = binary ? null : JSON.parse(file.toString("utf8"));
  const project = binary
    ? inspectGLB(
        file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
      )
    : compileScene(parsed);
  const items = project.scene.update();
  const meta = {
    file: resolve(input),
    nodes: project.scene.size,
    visible: items.length,
    meshes: new Set(items.map((item) => item.mesh)).size,
    colliders: project.physics?.size ?? 0,
    animations: project.animations?.length ?? 0,
    lights: project.lights.length,
    skinnedPrimitives: items.filter((item) => item.mesh.revision !== undefined)
      .length,
    triangles: items.reduce((n, item) => n + item.mesh.indices.length / 3, 0),
  };
  if (!pack) return meta;
  const bundled = new URL("../ag-native.js", import.meta.url);
  const sdk = readFileSync(
    existsSync(bundled)
      ? bundled
      : new URL("../dist/ag-native.js", import.meta.url),
    "utf8",
  );
  const payload = binary
    ? 'AGPlus.loadModel(Uint8Array.from(atob("' +
      file.toString("base64") +
      '"),c=>c.charCodeAt(0)).buffer)'
    : "AGPlus.compileScene(JSON.parse(" +
      JSON.stringify(JSON.stringify(parsed)).replaceAll("<", "\\u003c") +
      "))";
  // Bundle author code as text. The CLI never executes it during validation or packing.
  const code = script
    ? read(script, 4 * 1024 ** 2).toString("utf8")
    : `const clip=project.animations?.[0];
const camera=project.camera??(project.scene.update().length?AGPlus.fitCamera(project.scene,{aspect:canvas.clientWidth/Math.max(1,canvas.clientHeight)}):{});
const engine=create({camera,step:({scene},dt,_,tick)=>clip?.seek(scene,(tick+1)*dt,{loop:true})});
if(clip)engine.start(); else engine.draw();`;
  const literal = (s) => JSON.stringify(s).replaceAll("<", "\\u003c");
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AG+ Scene</title><style>body{margin:0;background:#101419;color:white;font:16px system-ui}canvas{display:block;width:100%;height:100dvh;touch-action:none}output{position:fixed;top:24px;left:24px}</style><canvas aria-label="3D view"></canvas><output role="alert"></output><script>
function runSource(text,args){const s=document.createElement("script");s.args=args;s.textContent=text;document.head.appendChild(s);s.remove()}
addEventListener("error",event=>document.querySelector("output").textContent=event.message);
runSource(${literal(sdk)});
</script><script>
(async()=>{
const project=await ${payload};
const canvas=document.querySelector("canvas");
const create=(options={})=>AGPlus.createEngine({...project, canvas,pixelRatio:Math.min(devicePixelRatio,2),...options});
runSource("(function(project, canvas, create){\\n"+${literal(code)}+"\\n})(...document.currentScript.args)",[project,canvas,create]);
})().catch(error=>{document.querySelector("output").textContent=error.message;console.error(error)});

</script></html>`;
  writeFileSync(output, html, { flag: "wx" });
  return { ...meta, output: resolve(output), bytes: Buffer.byteLength(html) };
}
try {
  console.log(JSON.stringify({ ok: true, ...run() }));
} catch (error) {
  console.error(
    JSON.stringify({
      ok: false,
      path: error.path || null,
      message: error.message,
    }),
  );
  process.exitCode = 1;
}
