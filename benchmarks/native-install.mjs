// Install the portable SDK with an empty npm cache and exercise its public API.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const base = mkdtempSync(join(tmpdir(), "AG SDK install "));
const file = process.argv[2];
if (!file) throw Error("Expected a local .tgz path");
const run = (cmd, args) =>
  execFileSync(cmd, args, {
    cwd: base,
    encoding: "utf8",
    env: {
      ...process.env,
      npm_config_cache: join(base, "empty cache"),
      npm_config_offline: "true",
    },
  });
try {
  writeFileSync(
    join(base, "package.json"),
    '{"name":"independent-consumer","private":true,"type":"module"}',
  );
  run("npm", [
    "install",
    "--offline",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    resolve(file),
  ]);
  const lock = JSON.parse(readFileSync(join(base, "package-lock.json")));
  assert.deepEqual(Object.keys(lock.packages), [
    "",
    "node_modules/ag-plus-native",
  ]);
  const cli = (...args) =>
    JSON.parse(run(join(base, "node_modules/.bin/ag-scene"), args));
  cli("init", "scene.json");
  assert.equal(cli("check", "scene.json").triangles, 12);
  assert.ok(cli("pack", "scene.json", "portable.html").ok);
  const source = `
 import {createEngine,compileScene,cameraRay,pick,SceneClip,boxGeometry} from "ag-plus-native"
 const project=compileScene({format:"ag-scene-1",meshes:[],nodes:[]})
 const app=createEngine({...project,step:({scene},dt,actions,tick)=>{scene.set("part",{position:[dt*tick,0,0]})}})
 app.scene.add({id:"part",mesh:boxGeometry()})
 const activate=app.scene.bindTransform("part")
 activate([0,0,0])
 const clip=new SceneClip([{node:"part",path:"position",times:[0,1],values:[0,0,0,0,1,0]}])
 clip.seek(app.scene,0)
 const ray=cameraRay(app.camera,1,0,0)
 if(pick(app.scene,ray.origin,ray.direction)?.id!=="part")throw Error("Pick failed")
 if(app.advance(1/30)!==2)throw Error("Simulation failed")
 app.dispose()
 `;
  writeFileSync(join(base, "consumer.mjs"), source);
  run(process.execPath, ["consumer.mjs"]);
  if (process.env.TSC) {
    writeFileSync(join(base, "consumer.mts"), source);
    run(process.env.TSC, [
      "--strict",
      "--noEmit",
      "--target",
      "es2022",
      "--module",
      "nodenext",
      "consumer.mts",
    ]);
  }
  console.log(
    "Offline install, empty npm cache, no dependencies, executable CLI and headless scene passed." +
      (process.env.TSC
        ? " Strict TypeScript passed."
        : " Set TSC to check TypeScript."),
  );
} finally {
  rmSync(base, { recursive: true, force: true });
}
