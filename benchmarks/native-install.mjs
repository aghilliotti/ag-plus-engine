// Install the portable SDK with an empty npm cache and exercise its public API.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const base = mkdtempSync(join(tmpdir(), "AG SDK install "));
const [file, previous] = process.argv.slice(2);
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
  const versions = [];
  for (const archive of previous ? [previous, file, previous, file] : [file]) {
    run("npm", [
      "install",
      "--offline",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      resolve(archive),
    ]);
    const lock = JSON.parse(readFileSync(join(base, "package-lock.json")));
    assert.deepEqual(Object.keys(lock.packages), [
      "",
      "node_modules/ag-plus-native",
    ]);
    const cli = (...args) =>
      JSON.parse(run(join(base, "node_modules/.bin/ag-scene"), args));
    const version = lock.packages["node_modules/ag-plus-native"].version;
    assert.equal(
      JSON.parse(
        readFileSync(join(base, "node_modules/ag-plus-native/package.json")),
      ).version,
      version,
    );
    versions.push(version);
    // Keep the consumer's original scene throughout upgrade and rollback.
    if (versions.length === 1) cli("init", "scene.json");
    assert.equal(cli("check", "scene.json").triangles, 12);
    assert.ok(cli("pack", "scene.json", `portable-${versions.length}.html`).ok);
    const source = `
 import {createWeatherCycle,createFlightMotor,createFrameGovernor,createIrradianceVolume,GeometryPages,bakeHeightfield,decodeMeshPage,RigidWorld,createEngine,compileScene,cameraRay,pick,SceneClip,boxGeometry,SceneAnimator,WorldStream,loadWorldChunk,TerrainCollision,SphereWorld,CharacterMotor,bakeEnvironment,fitCamera,createGPUStage,createGPUEngine} from "ag-plus-native"
 import {createSoftwareStage} from "ag-plus-native/software"
 import {generateScene} from "ag-plus-native/creation"
 import {refineScene} from "ag-plus-native/creation/refine"
 if(typeof refineScene!=="function") throw Error("Missing refinement")
 import {createTrace,summarize} from "ag-plus-native/profiler"
 const generated=await generateScene("Forest with five pines and three gems")
 if (!compileScene(generated.scene).scene.size || summarize(createTrace().read()).interval!==null) throw Error("Preview APIs failed")
 if (typeof createSoftwareStage!=="function") throw Error("CPU preview unavailable")
 if (createWeatherCycle()(1,"clear")[1] !== 0 || createFlightMotor({heightAt:()=>0}).advance(1/60).time === 0) throw Error("Outdoor APIs failed")
 if (createFrameGovernor().size(100,100).width !== 100) throw Error("Frame budget failed")
 const project=compileScene({format:"ag-scene-1",meshes:[],nodes:[]})
 const app=createEngine({...project,adaptiveResolution:{targetFPS:60},step:({scene},dt,actions,tick)=>{scene.set("part",{position:[dt*tick,0,0]})}})
 app.scene.add({id:"part",mesh:boxGeometry()})
 const volume=createIrradianceVolume({size:[12,8,12],min:[-2,-1,-2],max:[2,2,2]})
 const field=volume.update(app.scene,{lights:[{type:"point",position:[0,1.7,0],intensity:4}]})
 if(!field.lit||!field.occupied||field.bytes!==4608)throw Error("Volume bake failed")
 const activate=app.scene.bindTransform("part")
 activate([0,0,0])
 const clip=new SceneClip([{node:"part",path:"position",times:[0,1],values:[0,0,0,0,1,0]}])
 clip.seek(app.scene,0)
 const ray=cameraRay(app.camera,1,0,0)
 if(pick(app.scene,ray.origin,ray.direction)?.id!=="part")throw Error("Pick failed")
 if(app.advance(1/30)!==2)throw Error("Simulation failed")
 const anim = new SceneAnimator(app.scene).play(clip,{loop:true})
 anim.advance(0.25)
 if (app.scene.get("part").position[1]!==0.25) throw Error("Animation failed")
 const env=bakeEnvironment({width:16,height:8,data:new Float32Array(16*8*3)},{size:8,samples:16,levels:2})
 if(env.data.length!==16*8*3*3)throw Error("Environment bake failed")
 const camera=fitCamera(app.scene,{aspect:1})
 const terrain=TerrainCollision.fromScene(app.scene)
 const motor=new CharacterMotor(terrain,{position:[0,2,0],radius:.2,height:1})
 motor.setTerrain(terrain)
 if (motor.step(1/60).velocity[1]>=0)throw Error("Capsule gravity failed")
 const bodies=new SphereWorld({terrain}).add({id:"ball",radius:.2,position:[0,2,0]})
 bodies.step(1/30)
 if (bodies.get("ball").position[1]>=2) throw Error("Dynamics failed")
 const chunks=new WorldStream(app.scene,{chunks:[],loadDistance:25,maxBytes:8192,load:(_,signal)=>loadWorldChunk(new ArrayBuffer(0),{signal})})
 chunks.update([0,0,0])
 await chunks.idle()
 chunks.dispose()
 if (!camera.eye||typeof createGPUStage!=="function"||typeof createGPUEngine!=="function") throw Error("GPU API missing")
 const baked=bakeHeightfield({size:8,levels:2,cells:4,height:(x,z)=>Math.sin(x+z)})
 const pages=new GeometryPages(app.scene,{pages:baked.pages,maxBytes:65536,
   load:page=>({mesh:decodeMeshPage(baked.files.get(page.url??"")??new ArrayBuffer(0))})})
 pages.update({eye:[0,5,5]},640,360)
 await pages.idle()
 if(!pages.stats.visible||pages.stats.failed)throw Error("Missing terrain")
 pages.dispose()
 const world=new RigidWorld({adaptiveSubsteps:16}).add({id:"crate",shape:"box",position:[0,2,0],halfExtents:[1,1,1]})
 world.applyImpulse("crate",[1,0,0],[0,2.5,0])
 if(!world.step(1/30).steps||world.get("crate").rotation[2]>=0)throw Error("Rigid world failed")
 app.resetHistory()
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
  }
  if (previous) {
    assert.notEqual(versions[0], versions[1]);
    assert.deepEqual(versions.slice(2), versions.slice(0, 2));
    for (let i = 1; i <= 2; i++) {
      assert.deepEqual(
        readFileSync(join(base, `portable-${i}.html`)),
        readFileSync(join(base, `portable-${i + 2}.html`)),
      );
    }
    console.log(
      "Reproduced both HTML exports after package changes",
      versions.join(" → "),
    );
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
