import { checkpointKey, checkpointStore, chooseStart } from "./checkpoints.js";
import { doorRuntime } from "./doors.js";
import { compileGenesis, decodeAssets } from "./assets.js";
// Standalone functions below are also embedded into an exported game.
export function stageFor(canvas, project) {
  return AGPlus.createStage(canvas, {
    lights: project.lights,
    shadows: true,
    ambient: 0.53,
    background: project.scene.has("Horizon moon")
      ? [0.013, 0.02, 0.062]
      : project.scene.has("Horizon sunset")
        ? [0.87, 0.42, 0.23]
        : [0.19, 0.29, 0.41],
    sun: [-0.55, 0.97, 0.6],
  });
}

export function pose(animations, time) {
  for (const a of animations) {
    if (a.type === "switch") continue;
    const t = time * a.speed,
      [x, y, z, w] = a.rotation,
      c = Math.cos(t),
      s = Math.sin(t);
    const p = [...a.position];
    if (a.type !== "spin") p[1] += 0.14 * Math.sin(2 * t);
    a.write(
      p,
      a.type === "float"
        ? a.rotation
        : [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y],
    );
  }
}

export function play(canvas, stage, project, report, assets, prepared) {
  const { scene, physics, camera, seekModels } =
    prepared ?? compileGenesis(project, AGPlus, assets);
  const held = new Set(),
    abort = new AbortController();
  let count = 0,
    total = 0,
    drag,
    last = performance.now(),
    time = 0,
    frame;
  const animations = project.actions.map((a) => {
    const n = scene.get(a.id);
    if (a.type === "collect") total++;
    return {
      ...a,
      position: n.position,
      rotation: n.rotation,
      write: scene.bindTransform(a.id),
    };
  });
  const doors = project.doors?.length
    ? doorRuntime(project.doors, scene, physics)
    : null;
  const update = () => {
    const prompt = total
      ? (count === total ? "All collected!" : "Click to collect") +
        "  ·  " +
        count +
        " / " +
        total
      : animations.some((a) => a.type === "switch")
        ? "Click a switch to toggle its target"
        : "Explore the scene";
    const hint =
      doors && !doors.complete && typeof project.hint === "string"
        ? project.hint.slice(0, 200)
        : "";
    report(
      doors
        ? [hint, doors.report(), total ? prompt : ""]
            .filter(Boolean)
            .join("   •   ")
        : prompt,
      !!(total || doors) && count === total && (!doors || doors.complete),
    );
  };
  update();
  const on = (target, name, fn) =>
    target.addEventListener(name, fn, { signal: abort.signal });
  on(window, "keydown", (e) => {
    if (!e.metaKey && !e.ctrlKey) held.add(e.code);
  });
  on(window, "keyup", (e) => held.delete(e.code));
  on(window, "blur", () => held.clear());
  let pad;
  if (matchMedia("(any-pointer: coarse)").matches) {
    pad = document.createElement("div");
    pad.style.cssText =
      "position:fixed;left:12px;bottom:50px;display:grid;grid-template-columns:repeat(3,42px);gap:4px;z-index:2";
    for (const [key, label] of [
      ["Q", "−"],
      ["W", "↑"],
      ["E", "+"],
      ["A", "←"],
      ["S", "↓"],
      ["D", "→"],
    ]) {
      const button = document.createElement("button");
      button.textContent = label;
      button.style.cssText =
        "touch-action:none;user-select:none;height:42px;font-size:18px;color:white;background:#132633b5;border:0;border-radius:9px";
      on(button, "pointerdown", (e) => {
        button.setPointerCapture(e.pointerId);
        held.add("Key" + key);
      });
      on(button, "lostpointercapture", () => held.delete("Key" + key));
      pad.append(button);
    }
    document.body.append(pad);
  }
  const dir = camera.target.map((v, i) => v - camera.eye[i]);
  let yaw = Math.atan2(dir[0], -dir[2]),
    pitch = Math.asin(dir[1] / Math.hypot(...dir));
  on(canvas, "pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
  });
  on(canvas, "pointermove", (e) => {
    if (!drag) return;
    yaw = drag.yaw + (e.clientX - drag.x) * 0.006;
    pitch = Math.max(
      -1.55,
      Math.min(1.55, drag.pitch - (e.clientY - drag.y) * 0.006),
    );
    camera.up = [0, 1, 0];
    camera.target = camera.eye.map(
      (v, i) =>
        v +
        [
          Math.sin(yaw) * Math.cos(pitch),
          Math.sin(pitch),
          -Math.cos(yaw) * Math.cos(pitch),
        ][i],
    );
  });
  on(canvas, "pointercancel", () => (drag = null));
  on(canvas, "pointerup", (e) => {
    const start = drag;
    drag = null;
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5)
      return;
    const r = canvas.getBoundingClientRect(),
      ray = AGPlus.cameraRay(
        camera,
        r.width / r.height,
        (2 * (e.clientX - r.x)) / r.width - 1,
        1 - (2 * (e.clientY - r.y)) / r.height,
      );
    const hit = AGPlus.pick(scene, ray.origin, ray.direction);
    if (hit && doors?.press(hit.id)) {
      update();
      return;
    }
    const action = hit && animations.find((a) => a.id === hit.id);
    if (action?.type === "switch") {
      scene.set(action.target, { visible: !scene.get(action.target).visible });
    } else if (action?.type === "collect") {
      scene.set(hit.id, { visible: false });
      count++;
      update();
    }
  });
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const axis = (a, b) =>
      Number(held.has("Key" + a)) - Number(held.has("Key" + b));
    const f = axis("W", "S"),
      r = axis("D", "A"),
      u = axis("E", "Q");
    if (f || r || u) {
      const vx = f * Math.sin(yaw) + r * Math.cos(yaw),
        vz = -f * Math.cos(yaw) + r * Math.sin(yaw);
      const delta = [vx, u, vz].map((v) => (v * dt * 4) / Math.hypot(f, r, u));
      const next = physics.move(camera.eye, [0.12, 0.12, 0.12], delta).position;
      camera.target = camera.target.map((v, i) => v + next[i] - camera.eye[i]);
      camera.eye = next;
    }
    seekModels?.(time);
    pose(animations, time);
    stage.draw(scene, camera);
    frame = requestAnimationFrame(tick);
  }
  tick(last);
  return () => {
    abort.abort();
    pad?.remove();
    cancelAnimationFrame(frame);
  };
}

// A level transition owns its animation loop, controls and renderer. The
// editor can lend its existing stage when testing the currently open level.
export function runGame(
  canvas,
  game,
  assets,
  controls,
  report,
  start = 0,
  borrow = null,
  saveCheckpoint = null,
) {
  const levels = game.format === "genesis-game-1" ? game.levels : [game];
  let timer,
    stop,
    stage,
    current,
    won = false,
    disposed = false;
  function leave() {
    clearTimeout(timer);
    stop?.();
    stop = null;
    if (stage !== borrow) stage?.dispose();
    stage = null;
  }
  function button(text, action) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = action;
    controls.append(b);
    return b;
  }
  controls.replaceChildren();
  const badge = document.createElement("small");
  controls.append(badge);
  button(levels.length > 1 ? "Retry level" : "Restart", () => enter(current));
  if (levels.length > 1) button("Restart game", () => enter(0));
  const next = levels.length > 1 ? button("Continue", () => advance()) : null;
  function advance() {
    if (current + 1 < levels.length) enter(current + 1);
    else {
      clearTimeout(timer);
      won = true;
      next.hidden = true;
      saveCheckpoint?.(0);
      report("Game complete · " + levels.length + " levels");
    }
  }
  function enter(index) {
    if (disposed) return;
    leave();
    current = index;
    won = false;
    const level = levels[index];
    const hasGoal =
      level.actions.some((a) => a.type === "collect") || !!level.doors?.length;
    badge.textContent =
      levels.length > 1
        ? index + 1 + " / " + levels.length + " · " + level.title
        : "";
    if (next) {
      next.hidden = hasGoal;
      next.textContent = index === levels.length - 1 ? "Finish" : "Continue";
    }
    try {
      const compiled = compileGenesis(level, AGPlus, assets);
      stage = (index === start && borrow) || stageFor(canvas, compiled);
      stop = play(
        canvas,
        stage,
        level,
        (message, complete) => {
          if (won) return;
          if (!complete || !next) return report(message);
          won = true;
          if (index === levels.length - 1) return advance();
          saveCheckpoint?.(index + 1);
          report("Level complete · Next up · " + levels[index + 1].title);
          next.hidden = false;
          timer = setTimeout(advance, 1200);
        },
        assets,
        compiled,
      );
      saveCheckpoint?.(index);
    } catch (error) {
      leave();
      report("Could not start " + level.title + " · " + error.message);
    }
  }
  enter(start);
  return () => {
    disposed = true;
    leave();
    controls.replaceChildren();
  };
}

export function standalone(project, sdk) {
  if (/<[/]script/i.test(sdk))
    throw Error("Unexpected script terminator in SDK.");
  const payload = JSON.stringify(project).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AG+ Genesis</title>
<style>
body{margin:0;color:white;background:#182130;font:15px system-ui}
canvas{width:100vw;height:100dvh;display:block;touch-action:none}
aside,#run{position:fixed;pointer-events:none;background:#111b2ae6;padding:10px 14px;border-radius:10px;line-height:1.4}
aside{top:10px;left:10px;max-width:min(460px,calc(100vw - 48px));max-height:19dvh;overflow:hidden;overflow-wrap:anywhere}
small,b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
aside>small{color:#c1cedf;margin-top:3px}
#run{bottom:10px;right:10px;max-width:calc(100vw - 52px);padding:6px;text-align:right}
#run small:not(:empty){padding:2px 4px 5px}
#run button{pointer-events:auto;background:#92fada;color:#102726;border:0;padding:7px 10px;border-radius:5px;cursor:pointer;margin:2px}
@media(any-pointer:coarse){#run{max-width:calc(100vw - 172px)}}
@media(max-width:720px),(max-height:580px){
aside{font-size:12px;line-height:1.25;top:4px;left:4px;right:4px;max-width:none;padding:6px 9px}
aside>small,aside>b{display:none}
#run{bottom:5px;right:5px}
#run button{font-size:12px;padding:6px}
}
#run output:not(:empty){display:block;color:#c5eada;font-size:12px;max-width:250px;margin:3px 4px;line-height:1.3}
dialog{max-width:min(350px,80vw);padding:22px;border:1px solid #465f7a;border-radius:16px;background:#152233;color:#f3f7fb;overflow-wrap:anywhere}
dialog::backdrop{background:#070f1ecc}
dialog h2{margin:0;font-size:21px}
dialog p{color:#c7d5e7;line-height:1.55}
dialog button{margin:5px 6px 0 0;font:inherit;font-weight:600;cursor:pointer;color:#132c2b;background:#92fada;border:0;padding:11px 15px;border-radius:7px}
dialog button:last-child{background:#32465e;color:#fff}
button:focus-visible{outline:3px solid #ffbf5b;outline-offset:2px}
</style>
<canvas tabindex="-1" aria-label="Game"></canvas><aside><b></b><span role="status"></span><small>Drag to look · WASD to fly · Q/E down/up</small></aside><div id="run"></div>
<script type="application/json" id="data">${payload}</script>
<script>${sdk}\n</script>
<script>
const decodeAssets=${decodeAssets};
const compileGenesis=${compileGenesis};
const stageFor=${stageFor};
const pose=${pose};
const doorRuntime=${doorRuntime};
const play=${play};
const runGame=${runGame};
const checkpointKey=${checkpointKey};
const checkpointStore=${checkpointStore};
const chooseStart=${chooseStart};
const game=JSON.parse(document.getElementById("data").textContent);
document.title=document.querySelector('b').textContent=game.title;
const canvas=document.querySelector("canvas");
function resize(){canvas.width=innerWidth;canvas.height=innerHeight}
resize();addEventListener("resize",resize);
const report=text=>document.querySelector("span").textContent=text;
(async()=>{try{
const assets=new Map();
const levels=game.format==="genesis-game-1"?game.levels:[game];
await decodeAssets(levels.flatMap(l=>l.assets??[]),AGPlus,assets);
const controls=document.getElementById("run");
let store,info,start=0;
if(game.checkpoints===true&&levels.length>1){
  info=document.createElement("output");
  info.setAttribute("role","status");
  const notify=text=>{info.textContent=text};
  try{
    store=checkpointStore(await checkpointKey(game),levels.length,notify);
    start=await chooseStart(game,store.initial);
  }catch{store=undefined;notify("Local saves unavailable. Playing without saving.")}
}
runGame(canvas,game,assets,controls,report,start,null,store?.save);
if(info)controls.append(info);
}catch(error){report(error.message)}})();
</script></html>`;
}
