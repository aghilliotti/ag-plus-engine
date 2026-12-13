"""Stream island details in and out of a single native WebGL 2 stage."""
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BUNDLE = b"""
import { createWorld, stageOptions } from './world/living.js';

window.check = async () => {
  const opts = stageOptions();
  const scene = new AGPlus.Scene();
  const world = createWorld(scene, AGPlus, opts);
  const canvas = document.querySelector('canvas');
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:true});
  const buffers = new Set();
  const create = gl.createBuffer.bind(gl), remove = gl.deleteBuffer.bind(gl);
  gl.createBuffer = () => {
    const buffer = create();
    if (buffer) buffers.add(buffer);
    return buffer;
  };
  gl.deleteBuffer = buffer => {
    buffers.delete(buffer);
    remove(buffer);
  };
  const stage = AGPlus.createStage(canvas, opts);
  const results = [];
  let reference;
  const loop = [[42,38,0],[0,22,1],[-12,9,3]];
  for (const [x,z,count] of [...loop,...loop,...loop]) {
    world.update(0,[x,0,z]);
    await world.stream.idle();
    const y = world.height(x,z);
    // Look straight down to isolate the meadow and the full beach ring.
    const stats = stage.draw(scene,{
      near:.12, far:230, eye:[x,y+20,z], target:[x,y,z], up:[0,0,-1], fov:65*Math.PI/180
    });
    const {resident,reservedBytes,failed} = world.stream.stats;
    if (failed || resident !== count || reservedBytes > 384 * 1024)
      throw Error('Unexpected stream residency');
    if (stats.meshes !== (results[0]?.meshes ?? stats.meshes) + 4 * resident)
      throw Error('Renderer retained an evicted mesh');
    if (count === 1) {
      const pixels = new Uint8Array(canvas.width*canvas.height*4);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      if (reference && pixels.some((v,i)=>v!==reference[i]))
        throw Error('The reloaded meadow image differs');
      reference = pixels;
    }
    if (!stats.visible || stats.contextLost || gl.getError())
      throw Error('Invalid WebGL frame');
    results.push({x,z,resident,reservedBytes,meshes:stats.meshes,buffers:buffers.size});
  }
  // Native geometry buffers are lazy. The first trip visits new surfaces.
  // Compare live handles at the same points on the next two circuits.
  for (let i = 3; i < 6; i++) {
    if (results[i].buffers !== results[i+3].buffers)
      throw Error('Unbounded WebGL buffer count on repeated visit');
  }
  world.stream.dispose();
  stage.dispose();
  if (buffers.size) throw Error('Live buffers after stage disposal');
  // Use one high-quality view to isolate light from the moving star. Hold
  // the eye, time and island stream fixed while toggling only that light.
  const high = stageOptions('high'), sky = new AGPlus.Scene();
  const night = createWorld(sky,AGPlus,high);
  const hdr = AGPlus.createStage(canvas,high);
  async function capture(seconds,star){
    night.update(seconds,[0,1.2,22],'clear',false,star);
    await night.stream.idle();
    const frame = hdr.draw(sky,{
      near:.12,far:230,eye:[0,8.2,31],target:[0,2.2,18],fov:65*Math.PI/180
    });
    if (!frame.reflectionDrawCalls || !frame.shadowDrawCalls || !frame.postDrawCalls)
      throw Error('High quality passes missing');
    const pixels = new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    if (gl.getError()) throw Error('Invalid HDR frame');
    return {pixels,bytes:frame.irradianceBytes};
  }
  const dark = await capture(126,false);
  const on = await capture(126,true);
  const day = await capture(0,false);
  const brighter = (a,b) => a.pixels.reduce((n,v,i)=>n+Number(i%4===0&&v>b.pixels[i]+8),0);
  const litPixels=brighter(on,dark),dayPixels=brighter(day,dark);
  if (litPixels<200 || dayPixels<1000) throw Error('Missing light response');
  if (dark.bytes!==night.bake.bytes || on.bytes!==0 || day.bytes!==night.bake.bytes)
    throw Error('Unexpected irradiance refresh');
  night.stream.dispose();
  hdr.dispose();
  if (buffers.size) throw Error('Live HDR buffers after stage disposal');
  return {results,litPixels,dayPixels};
};
"""

bundle = subprocess.check_output(
    [ROOT / "node_modules/.bin/esbuild", "--bundle", "--format=iife"],
    cwd=ROOT,
    input=BUNDLE,
).decode()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page()
    page.set_content('<canvas width="480" height="288"></canvas>')
    page.add_script_tag(path=str(ROOT / "ag-native.js"))
    page.add_script_tag(content=bundle)
    print(json.dumps(page.evaluate("window.check()"), indent=2))
    browser.close()
