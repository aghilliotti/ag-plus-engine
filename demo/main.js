import { Run, gates } from "./slipstream.js";
import { fleet } from "./models.js";
import { renderer } from "../src/render.js";
import { world } from "./world.js";
import * as shaders from "./shaders.js";
import { flight } from "./flight.js";
import { stats } from "../src/timing.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
import { Impacts, pick } from "./impacts.js";
const chunks = world(),
  impacts = new Impacts();
let draw,
  tap,
  run = null,
  steering = null,
  recording = null,
  best = 0;
const models = fleet();
try {
  best = Number(localStorage.getItem("agplus.slipstream.v1")) || 0;
} catch {}
function begin(playback = null) {
  reset();
  if (paused) $("pause").click();
  run = new Run(playback);
  steering = null;
  touches.clear();
  tap = null;
  previous = 0;
  $("hud").hidden = true;
  $("show").hidden = true;
  $("panel").hidden = true;
  $("stats").setAttribute("aria-pressed", false);
  $("racehud").hidden = false;
  $("finish").hidden = true;
  $("racehead").hidden = $("racefoot").hidden = false;
  $("hold").textContent = "Pause";
  $("runlabel").textContent = playback ? "REPLAY" : "SLIPSTREAM";
  $("steer").textContent = playback
    ? "Recorded flight"
    : matchMedia("(pointer: coarse)").matches
      ? "Drag left or right"
      : "Steer with A / D, arrows or drag";
  updateRun(0);
}
function exitRun() {
  run = null;
  steering = null;
  touches.clear();
  if (paused) $("pause").click();
  $("racehud").hidden = true;
  $("hud").hidden = false;
  state.instances = [];
  state.lights = [];
  night = 0;
  reset();
}
$("race").onclick = $("retry").onclick = () => begin();
$("replay").onclick = () => begin(recording);
$("leave").onclick = $("exit").onclick = exitRun;
$("hold").onclick = () => {
  $("pause").click();
  $("hold").textContent = paused ? "Resume" : "Pause";
};
function chime(hit, perfect) {
  if (!audible || manual) return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  osc.frequency.value = hit ? (perfect ? 880 : 660) : 180;
  osc.frequency.exponentialRampToValueAtTime(hit ? 1320 : 90, now + 0.15);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.34);
}
function updateRun(dt) {
  if (paused || run.sim.done) return;
  const held = (a, b) => Number(keys.has(a) || keys.has(b));
  const index = run.index;
  let pad = 0;
  try {
    const axis = navigator.getGamepads?.()?.[0]?.axes[0] || 0;
    if (Math.abs(axis) > 0.16) pad = axis;
  } catch {}
  run.advance(
    dt,
    held("d", "arrowright") - held("a", "arrowleft") || pad,
    steering?.target,
  );
  Object.assign(state, run.pose(), { instances: models(run) });
  state.lights = [
    {
      position: [run.x, 3.8, run.z - 1.15],
      radius: 5.8,
      color: [0.015, 0.16, 0.29],
    },
  ];
  if (gates[run.index])
    state.lights.push({
      position: gates[run.index],
      radius: 6.4,
      color: [0.01, 0.29, 0.34],
    });
  night = state.night;
  const event = run.events.at(-1);
  if (run.index !== index) {
    chime(event.hit, event.perfect);
    if (event.hit && state.effects)
      impacts.push(
        { point: event.gate, normal: [0, 0, 1], type: "sky" },
        event.tick / 60,
      );
  }
  $("points").textContent = run.score.toLocaleString();
  $("counter").textContent = run.hits + " / " + gates.length + " gates";
  $("remaining").textContent = (20 - run.time).toFixed(1) + " s";
  $("progress").style.width = run.time * 5 + "%";
  const message =
    event && run.sim.tick - event.tick < 46
      ? event.hit
        ? (event.perfect ? "Perfect" : "Gate") + "  +" + event.bonus
        : "Missed"
      : run.time < 2.1
        ? "Fly through the cyan rings"
        : "";
  if ($("feedback").textContent !== message)
    $("feedback").textContent = message;
  if (run.sim.done) {
    if (!run.sim.replaying) {
      recording = run.sim.recording();
      best = Math.max(best, run.score);
      try {
        localStorage.setItem("agplus.slipstream.v1", String(best));
      } catch {}
    }
    $("racehead").hidden = $("racefoot").hidden = true;
    $("finish").hidden = false;
    $("total").textContent = run.score.toLocaleString() + " pts";
    $("summary").textContent =
      run.hits + " of 11 gates · Best " + best.toLocaleString();
    $("retry").focus();
    $("feedback").textContent = "";
  }
}

try {
  draw = renderer(canvas, chunks, shaders);
} catch (e) {
  $("error").textContent = e.message;
  throw e;
}
const state = { ...flight(0), fov: 0.94, time: 0, cull: true, effects: true };
let route = null,
  paused = false,
  night = 0,
  previous = 0,
  auto = 1,
  fast = 0,
  last = 0,
  metrics,
  frames = [],
  history = [],
  manual = location.hash.includes("test");
const keys = new Set(),
  touches = new Map();
function resize() {
  const ratio =
    Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(3400000 / (innerWidth * innerHeight)),
    ) * (+$("quality").value || auto);
  canvas.width = Math.max(2, Math.round(canvas.clientWidth * ratio));
  canvas.height = Math.max(2, Math.round(canvas.clientHeight * ratio));
  state.fov =
    2 * Math.atan(Math.max(0.495, (0.315 * canvas.height) / canvas.width));
  frames = [];
  previous = 0;
}
resize();
window.addEventListener("resize", resize);
$("quality").onchange = resize;
$("stats").onclick = () => {
  $("panel").hidden = !$("panel").hidden;
  $("stats").setAttribute("aria-pressed", !$("panel").hidden);
};
$("culling").onclick = () => {
  state.cull = !state.cull;
  $("culling").textContent = "Culling " + (state.cull ? "on" : "off");
};
$("effects").onclick = () => {
  state.effects = !state.effects;
  impacts.events = [];
  $("effects").textContent = state.effects ? "Effects on" : "Effects off";
  $("effects").setAttribute("aria-pressed", state.effects);
};
function hide() {
  $("hud").hidden = !$("hud").hidden;
  $("show").hidden = !$("hud").hidden;
}
$("hide").onclick = $("show").onclick = hide;
if (matchMedia("(pointer: coarse)").matches)
  $("hint").textContent = "Drag to look · Pinch to move · Tap to interact";
function stop() {
  if (route !== null) night = Math.round(state.night);
  route = null;
  $("fly").innerHTML = "&#9654;&#65038; &nbsp; Fly through";
  $("track").hidden = true;
  label();
}
function label() {
  $("mode").textContent = night ? "Sunrise" : "Night";
}
function reset() {
  stop();
  Object.assign(state, flight(0), { time: 0, night });
  keys.clear();
  impacts.events = [];
}
$("home").onclick = reset;
$("mode").onclick = () => {
  stop();
  night = 1 - night;
  label();
  if (paused) state.night = night;
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("fly").onclick = () => {
  if (route !== null) {
    stop();
    return;
  }
  reset();
  $("track").hidden = false;
  $("seek").value = 0;
  route = 0;
  night = 0;
  label();
  if (paused) $("pause").click();
  $("fly").textContent = "Stop flight";
};
function move(d, side = 0) {
  stop();
  const [x, y, z] = state.eye,
    a = state.yaw;
  state.eye = [
    clamp(x + Math.sin(a) * d + Math.cos(a) * side, -4, 4),
    clamp(y + Math.sin(state.pitch) * d, 1, 24),
    clamp(z + Math.cos(a) * d - Math.sin(a) * side, -9, 67),
  ];
  const sideBefore = z - 44 - 0.17 * x;
  const sideAfter = state.eye[2] - 44 - 0.17 * state.eye[0];
  if (
    sideBefore > 0 != sideAfter > 0 &&
    Math.hypot(state.eye[0], state.eye[1] - 10) < 8.7
  ) {
    state.night = night = 1 - night;
    label();
  }
}
canvas.onwheel = (e) => {
  if (run) return;
  move(clamp(-e.deltaY * 0.023, -3, 3));
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (run) {
    if (!steering && !paused && !run.sim.done)
      steering = { id: e.pointerId, x: e.clientX, target: run.target };
    return;
  }
  touches.set(e.pointerId, e);
  tap = touches.size === 1 && e.button === 0 ? e : null;
};
const isTap = (e) =>
  tap?.pointerId === e.pointerId &&
  Math.hypot(tap.clientX - e.clientX, tap.clientY - e.clientY) < 6;
canvas.onpointerup = (e) => {
  if (steering?.id === e.pointerId) steering = null;
  if (!run && isTap(e) && state.effects) {
    const r = canvas.getBoundingClientRect();
    const hit = pick(
      chunks,
      state,
      canvas.width / canvas.height,
      (e.clientX - r.left) / r.width,
      (e.clientY - r.top) / r.height,
    );
    impacts.push(hit, state.time);
  }
  touches.delete(e.pointerId);
  tap = null;
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  if (steering?.id === e.pointerId) steering = null;
  touches.delete(e.pointerId);
  if (tap?.pointerId === e.pointerId) tap = null;
};
canvas.onpointermove = (e) => {
  if (run) {
    if (steering?.id === e.pointerId) {
      steering.target = clamp(
        steering.target + ((e.clientX - steering.x) * 9) / canvas.clientWidth,
        -3.25,
        3.25,
      );
      steering.x = e.clientX;
    }
    return;
  }
  const last = touches.get(e.pointerId);
  if (!last || isTap(e)) return;
  tap = null;
  stop();
  if (touches.size === 1) {
    state.yaw -= (e.clientX - last.clientX) * 0.004;
    state.pitch = clamp(
      state.pitch + (e.clientY - last.clientY) * 0.004,
      -1.38,
      1.38,
    );
  } else {
    const other = [...touches.values()].find(
      (v) => v.pointerId !== e.pointerId,
    );
    const dist = (p) =>
      Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    move((dist(e) - dist(last)) * 0.055);
  }
  touches.set(e.pointerId, e);
};
window.onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
  if (run && k === "escape") {
    exitRun();
    return;
  }
  if (run && k === "p" && !e.repeat && !run.sim.done) $("hold").click();
  if (!run && k === "h" && !e.repeat) hide();
  if (k === "escape") {
    if ($("hud").hidden) hide();
    stop();
  }
  if (
    [
      "w",
      "s",
      "a",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].includes(k)
  ) {
    keys.add(k);
    e.preventDefault();
  }
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => {
  keys.clear();
  steering = null;
};
document.onvisibilitychange = () => {
  if (document.hidden && run && !paused && !run.sim.done) $("hold").click();
  previous = 0;
  frames = [];
};
function update(dt) {
  if (run) return updateRun(dt);
  const held = (a, b) => Number(keys.has(a) || keys.has(b));
  if (keys.size)
    move(
      (held("w", "arrowup") - held("s", "arrowdown")) * dt * 9,
      (held("d", "arrowright") - held("a", "arrowleft")) * dt * 9,
    );
  if (paused) return;
  state.time += dt;
  if (route !== null) {
    route = Math.min(36, route + dt);
    Object.assign(state, flight(route));
    night = Math.round(state.night);
    label();
    $("seek").value = route;
    $("clock").textContent = route.toFixed(1) + " s";
    if (route >= 36) {
      state.yaw = 0;
      stop();
    }
  } else state.night += (night - state.night) * (1 - Math.exp(-dt * 2.4));
}
function render(now) {
  const ms = previous ? now - previous : 0;
  previous = now;
  update(Math.min(0.15, ms / 1000));
  if (Math.abs(state.night - night) < 0.002) state.night = night;
  state.impacts = impacts.sample(state.time);
  metrics = draw(state);
  if (audible) score(state, paused);
  if (ms > 0) frames.push(ms);
  if (now - last > 1100 && frames.length) {
    last = now;
    const sample = stats(frames);
    const { fps, p95Ms } = sample,
      { triangles, fullTriangles, batches } = metrics;
    history.push({
      ...sample,
      ...metrics,
      width: canvas.width,
      height: canvas.height,
      time: state.time,
      cull: state.cull,
      intervals: frames,
    });
    if (history.length > 120) history.shift();
    $("data").textContent = [
      fps.toFixed(1) + " FPS   " + p95Ms.toFixed(1) + " ms p95",
      canvas.width + " × " + canvas.height,
      metrics.cached
        ? "Landscape cached"
        : (triangles + metrics.dynamicTriangles).toLocaleString() +
          " triangles",
      Math.round(100 * (1 - triangles / fullTriangles)) +
        "% skipped · " +
        batches +
        " calls",
      metrics.points.toLocaleString() + " particles",
    ].join("\n");
    frames = [];
    if (!+$("quality").value) {
      fast = fps > 55 ? fast + 1 : 0;
      const next = clamp(
        auto + (fps < 36 ? -0.1 : fast >= 3 ? 0.05 : 0),
        0.55,
        1,
      );
      if (next !== auto) {
        auto = next;
        resize();
        fast = 0;
      }
    }
  }
  if (!manual) requestAnimationFrame(render);
}
$("save").onclick = () => {
  const a = document.createElement("a");
  a.download = "Meridian-frames.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(history)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
canvas.onwebglcontextlost = (e) => {
  e.preventDefault();
  manual = true;
  $("error").textContent = "Graphics interrupted. Restoring scene…";
};
canvas.onwebglcontextrestored = () => location.reload();
window.meridian = {
  inspect: () => ({
    ...state,
    ...metrics,
    route,
    paused,
    race: run && {
      tick: run.sim.tick,
      hits: run.hits,
      score: run.score,
      x: run.x,
      replaying: run.sim.replaying,
      done: run.sim.done,
    },
  }),
};
if (manual) {
  hide();
  $("show").hidden = true;
  window.meridian.sample = (
    t,
    cull = true,
    cache = false,
    clock = t,
    effects = false,
    impacts = [],
  ) =>
    draw({
      ...state,
      ...flight(t),
      time: clock,
      cull,
      cache,
      effects,
      impacts,
    });
  window.meridian.advance = (dt) => {
    if (!run) throw Error("Start a race first");
    updateRun(dt);
    state.impacts = impacts.sample(state.time);
    metrics = draw(state);
    return window.meridian.inspect().race;
  };
  window.meridian.sample(0);
} else requestAnimationFrame(render);

import { createScore } from "./audio.js";
let ctx,
  score,
  audible = false;
$("audio").onclick = async () => {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      score = createScore(ctx);
    }
    if (audible) await ctx.suspend();
    else await ctx.resume();
    audible = !audible;
    $("audio").setAttribute("aria-pressed", audible);
    $("audio").textContent = audible ? "Mute" : "Sound";
  } catch (e) {
    $("audio").textContent = "Unavailable";
    $("audio").disabled = true;
  }
};
document.addEventListener("visibilitychange", () => {
  if (audible) {
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  }
});
$("seek").oninput = (e) => {
  impacts.events = [];
  route = Number(e.target.value);
  Object.assign(state, flight(route), { time: route });
  night = state.night;
  label();
  $("fly").textContent = "Stop flight";
  $("clock").textContent = route.toFixed(1) + " s";
};
