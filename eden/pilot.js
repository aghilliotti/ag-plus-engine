import { createLanterns } from "./lanterns.js";
import { createTide } from "./tide.js";
import { tideDisplay, tideUI } from "./tide-hud.js";
import { stormCells, encounter, stormRun } from "./challenge.js";
import { ghostRace, pose, split, qualifyingHits } from "./ghost.js";
import { glider, rings } from "./course.js";
const seeds = [
  [-2.4, 5],
  [2.6, 0],
  [-1.6, -5],
];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ui = `
<style>
#edenHud{position:fixed;inset:0;pointer-events:none;color:#fff9e9;text-shadow:0 1px 8px #05161e;user-select:none;font:14px system-ui,sans-serif;background:linear-gradient(to bottom,#02101780,transparent 21%,transparent 70%,#021017ad);--gold:#ffcf83;--pad:clamp(18px,3vw,56px);--bottom:max(env(safe-area-inset-bottom),var(--pad))}
#edenHud *{box-sizing:border-box}
#edenHud .top{position:absolute;top:max(env(safe-area-inset-top),calc(var(--pad) * .7));left:max(env(safe-area-inset-left),var(--pad));right:max(env(safe-area-inset-right),var(--pad));display:flex;align-items:center;gap:8px}
#edenHud h1{font:500 clamp(15px,1.6vw,24px) system-ui;letter-spacing:.42em;margin:0 auto 0 0}
#edenHud button{background:#0a1c242e;display:grid;place-items:center;color:inherit;pointer-events:auto;cursor:pointer;border:1px solid #fffae63b;width:42px;height:42px;border-radius:50%;touch-action:manipulation}
#edenHud button:hover,#edenHud button:focus-visible{background:#14252699;color:var(--gold)}
#edenHud svg{stroke:currentColor;stroke-width:1.5;fill:none;stroke-linecap:round;stroke-linejoin:round;width:19px;height:19px}
#edenHud [aria-pressed=true] .off,#edenHud [aria-pressed=false] .on{display:none}
#edenHud .progress{display:flex;gap:12px;margin-right:16px}
#edenHud i{display:block;width:10px;height:10px;transform:rotate(45deg);border:1px solid var(--gold);background:#170f0273;transition:.4s}
#edenHud i.lit{background:var(--gold);box-shadow:0 0 14px #ffc674}
#edenHud .objective{position:absolute;bottom:var(--bottom);left:50%;transform:translateX(-50%);text-align:center;width:max-content;max-width:94%}
#edenHud .bearing{display:flex;justify-content:center;align-items:center;gap:7px;color:var(--gold);font:600 13px ui-monospace,monospace;margin-bottom:6px}
#edenHud .bearing svg{fill:currentColor;width:16px;height:16px}
#edenHud .objective strong{font-weight:500;letter-spacing:.02em}
#edenHud .hint{position:absolute;bottom:var(--bottom);left:var(--pad);font-size:12px;line-height:1.8;color:#fffdf3dd}
#edenHud .stick{display:none}
#edenHud .finish{position:absolute;bottom:9%;left:0;width:100%;text-align:center}
#edenHud .finish h2{font:400 clamp(32px,5vw,80px) Georgia,serif;margin:8px 0 22px}
#edenHud .finish small{color:var(--gold);letter-spacing:.35em}
#edenHud .finish button{width:auto;border-radius:24px;padding:0 26px;background:#081723ad;margin:auto;font:inherit}
@media(pointer:coarse),(max-width:680px){
#edenHud .hint{display:none}
#edenHud .stick{display:grid;place-items:center;position:absolute;bottom:calc(var(--bottom) + 20px);width:86px;height:86px;border-radius:50%;background:#06171d36;border:1px solid #fff9e957}
#edenHud .stick b{width:32px;height:32px;background:#fff9e92e;border:1px solid #fff9e9a6;border-radius:50%}
#edenHud .stick span{position:absolute;bottom:-23px;font:10px system-ui;letter-spacing:.15em}
#edenHud .move{left:max(env(safe-area-inset-left),var(--pad))}
#edenHud .look{right:max(env(safe-area-inset-right),var(--pad))}
#edenHud .objective{font-size:13px;max-width:calc(100% - 224px)}
}
@media(max-width:480px){#edenHud .objective{bottom:calc(var(--bottom) + 125px);max-width:96%}#edenHud .progress{gap:9px;margin-right:6px}}
#edenHud .fly{width:auto;padding:0 15px;border-radius:30px;font-size:12px;font-weight:600;background:#09202496;letter-spacing:.02em}
#edenHud .assist[aria-pressed=true]{color:#9ef7f1;border-color:#87f4dc88}
#edenHud [hidden]{display:none!important}
#edenHud.flying .progress,#edenHud.flying .objective,#edenHud.flying #edenLaunch,#edenHud:not(.flying) .assist,#edenHud:not(.flying) .pause,#edenHud.complete .stick,#edenHud.complete .hint,#edenHud.complete .assist,#edenHud.complete .pause{display:none}
#edenHud .board{font-variant-numeric:tabular-nums;position:absolute;inset:0}
#edenHud .timing{position:absolute;top:calc(var(--pad) + 56px);left:var(--pad);letter-spacing:.07em;font-size:11px;text-shadow:0 1px 4px #001221}
#edenHud .timing strong{display:block;font-size:clamp(19px,2.5vw,34px);letter-spacing:-.025em}
#edenHud .chain{color:#ffdc98;font-weight:bold;display:block;margin-top:4px}
#edenHud .pace{color:#affff4;display:block;margin-top:4px;letter-spacing:.02em}
#edenHud .ghost{position:absolute;width:100%;height:100%;inset:0;color:#99fff5}
#edenHud .ghost path{fill:#66f7da61;stroke:#adfff3;stroke-width:1.2;vector-effect:non-scaling-stroke}
#edenHud .notice{position:absolute;top:25%;width:100%;text-align:center;color:#ffe4af;font-size:clamp(16px,2vw,24px);font-weight:600;text-shadow:0 1px 8px #011927,0 1px 4px #012027}
#edenHud .notice.warn{color:#ffc0aa}
#edenHud .launchcue{position:absolute;inset:34% 0 auto;text-align:center;white-space:pre-line;line-height:1.7;background:linear-gradient(90deg,transparent,#031622ad,transparent);padding:12px 0;font-weight:500;letter-spacing:.05em}
#edenHud .energy{position:absolute;left:50%;bottom:calc(var(--bottom) + 6px);transform:translateX(-50%);width:min(34%,232px);font:600 11px system-ui;letter-spacing:.08em;text-align:center}
#edenHud .energy div{height:4px;background:#031721aa;border-radius:3px;margin-top:7px;overflow:hidden}
#edenHud .energy em{display:block;transform-origin:left center;height:100%;background:#a4ffeb;box-shadow:0 0 12px #62efff}
#edenHud .aim{position:absolute;left:50%;top:50%;width:5px;height:5px;transform:translate(-50%,-50%);border-radius:50%;background:white;box-shadow:0 0 5px #0009}
#edenHud .aim svg{position:absolute;left:-8px;top:-34px;stroke:#fff3bd;filter:drop-shadow(0 0 3px #000);stroke-width:2.3}
#edenHud .stick.burning{box-shadow:0 0 26px #69ffd3ae;border-color:#98ffea;background:#46f9df52}
#edenHud .finish{inset:0;display:grid;align-content:center;justify-items:center;background:linear-gradient(#04152420,#041524b8,#04152460);font-variant-numeric:tabular-nums}
#edenHud .finish h2{margin:8px 0}
#edenHud .finish p{margin:2px 0 18px;color:#fff6e3}
#edenHud .finish footer{display:flex;gap:10px}
#edenHud .finish button{padding:0 18px}
#edenHud .finish .retry{color:#0a1b22;background:#ffdea1;font-weight:600}
#edenHud.paused .launchcue{pointer-events:auto;cursor:pointer}
#edenHud.impact{box-shadow:inset 0 0 8vmin #ff9e5a6b}
#edenHud .stick{touch-action:none}
@media(max-width:480px){#edenHud .top{gap:5px}#edenHud .fly{padding:0 10px;font-size:11px}#edenHud .energy{bottom:calc(var(--bottom) + 32px);width:29%}#edenHud .timing{font-size:10px}}
@media(max-width:370px){#edenHud .progress{display:none}#edenHud.flying h1{font-size:12px;letter-spacing:.22em}#edenHud .finish p{font-size:12px}}
@media(max-height:440px){#edenHud .timing{top:61px}#edenHud .launchcue{font-size:12px}#edenHud .notice{top:18%}}

#edenHud .stormLaunch{position:absolute;top:calc(var(--pad) + 52px);left:var(--pad);color:#b2ffff;border-color:#93fbff72;background:#061d30b3}
#edenHud.flying .stormLaunch,#edenHud:not(.storm) .cells{display:none}
#edenHud.storm .pace{font-weight:600}
#edenHud .cells{position:absolute;inset:0;display:none}
#edenHud.storm.compat .cells{display:block}
#edenHud.minimal{background:none}
#edenHud.minimal>:not(.board),#edenHud.minimal .board>:not(.cells){display:none!important}
#edenHud .cells svg{position:absolute;top:0;left:0;transform-origin:0 0;width:80px;height:80px;overflow:visible}
#edenHud .cells .bolt{color:#ffbdae}
#edenHud .cells .shard{color:#ceffff}
#edenHud .switchRace{margin:12px auto 0;background:#1024369c;border-color:#d2faff88;color:#c5ffff}
#edenHud.storm .launchcue{background:linear-gradient(90deg,transparent,#031622d9 25%,#031622d9 75%,transparent);font-size:clamp(12px,2vw,16px)}
#edenHud.storm.impact{box-shadow:inset 0 0 12vmin #ff5e4bb8}
@media(max-height:440px){#edenHud.storm .launchcue{top:44%}#edenHud .switchRace{margin-top:4px}#edenHud .finish p{margin-bottom:7px}}
</style>
<div class="top">
<h1>EDEN</h1>
<button class="fly" id="edenLaunch" title="Launch flight (F)">Fly now</button>
<button class="fly assist" aria-pressed="true" title="Attract the glider to nearby gates">Assist on</button>
<button class="pause" title="Pause flight (P)" aria-label="Pause flight"><svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg></button>
<div class="progress" aria-hidden="true"><i></i><i></i><i></i></div>
<button id="edenAudio" aria-pressed="true" aria-label="Sound" title="Sound"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="off" d="M16 10l5 5m0-5l-5 5"/></svg></button>
<button id="edenReset" aria-label="Restart" title="Restart (R)"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4 10a8.2 8.2 0 1 1 1 7"/></svg></button>
</div>
<button class="fly stormLaunch" title="Storm Run (T)">ϟ &nbsp; Storm Run</button><div class="objective">
<div class="bearing"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2L17 17L10 13L3 17Z"/></svg><span></span></div>
<strong role="status"></strong>
</div>
<div class="hint">WASD &nbsp; Move<br>Drag &nbsp; Look</div>
<div class="stick move"><b></b><span>MOVE</span></div><div class="stick look"><b></b><span>LOOK</span></div>
<div class="board" hidden>
<div class="cells" aria-hidden="true">
<svg class="bolt" viewBox="-40 -40 80 80"><defs><radialGradient id="strike"><stop stop-color="#ffddb9"/><stop offset=".3" stop-color="#fc4528" stop-opacity=".65"/><stop offset=".82" stop-color="#ff3a20" stop-opacity=".3"/><stop offset="1" stop-color="#ff4739" stop-opacity=".9"/></radialGradient></defs>
<circle r="40" fill="url(#strike)"/><path stroke="#ff8269" stroke-width="3" d="M-39 5l11-9 3 6 12-13 11 8 7-12 18 20 5-7 10 7M-25 31l17-23 7 4 12-15 3-14 10-14"/>
<path d="M6-24L-14 4H-3L-8 24L14-4H2Z" stroke="#fff5de" fill="#fff5de"/>
</svg>
<svg class="shard" viewBox="-40 -40 80 80">
<defs><radialGradient id="charge"><stop stop-color="#efffff"/><stop offset=".6" stop-color="#16eada" stop-opacity=".43"/><stop offset="1" stop-color="#23d1ff" stop-opacity="0"/></radialGradient></defs>
<circle r="40" stroke-dasharray="4 7" fill="url(#charge)"/><path d="M0-34L22 0 0 34-22 0Z" fill="#10b6c5" stroke="#cfffff"/><path d="M0-34L-22 0 0 8 22 0Z" fill="#95fff1"/><path d="M0-34L0 8 22 0Z" fill="#efffff"/><path d="M0 8V34L22 0Z" fill="#3bf0de"/>
</svg></div>
<svg class="ghost" aria-hidden="true" hidden><polyline/><polyline/><path d="M0 -4L-20 1L-5 2L0 6L5 2L20 1Z M-5 2L0 -4L5 2"/></svg>
<div class="timing"><span></span><strong></strong><span class="chain"></span><span class="pace"></span></div>
<div class="aim"><svg viewBox="0 0 20 20"><path d="m4 13 6-6 6 6"/></svg></div>
<div class="launchcue"></div><div class="notice"></div>
<div class="energy"><span></span><div><em></em></div></div>
</div>
<div class="finish" hidden><small></small><h2 role="status"></h2><p></p><p class="pace"></p><footer><button class="retry">Retry flight</button><button class="replay">Play again</button></footer><button class="switchRace">Storm Run</button></div>
`;
export function pilot(canvas, height) {
  const hud = document.createElement("div");
  hud.id = "edenHud";
  hud.innerHTML = ui + tideUI;
  document.body.append(hud);
  const find = (s) => hud.querySelector(s);
  const goal = find(".objective"),
    message = find("strong"),
    needle = find(".bearing svg"),
    meters = find(".bearing span"),
    finish = find(".finish"),
    diamonds = hud.querySelectorAll("i");
  const sticks = [find(".move"), find(".look")];
  const touches = [null, null],
    keys = new Set();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.style.touchAction = "none";
  let x,
    z,
    yaw,
    pitch,
    mask,
    charge,
    won,
    vx,
    vz,
    elapsed,
    run,
    paused,
    assist = true,
    impact = 0,
    stride,
    drag,
    previous;
  const tideHUD = tideDisplay(find);
  let lagoon, lanterns, dashQueued;
  function clear() {
    dashQueued = false;
    keys.clear();
    drag = null;
    touches.fill(null);
    sticks.forEach((el) => (el.firstElementChild.style.transform = ""));
    vx = vz = 0;
  }
  function leaveTide() {
    lagoon = lanterns = null;
    find(".top").inert = false;
    find(".retry").textContent = "Retry flight";
    find(".replay").textContent = "Play again";
    find("#edenReset").title = "Restart (R)";
    canvas.setAttribute("aria-label", "Explore the flooded grove");
  }
  function reset() {
    leaveTide();
    clear();
    x = 0;
    z = 9;
    yaw = 0;
    pitch = 0.11;
    mask = charge = stride = elapsed = impact = 0;
    run = null;
    paused = false;
    hud.className = "";
    hud.hidden = false;
    find(".board").hidden = true;
    find(".hint").innerHTML = "WASD &nbsp; Move<br>Drag &nbsp; Look";
    find(".move span").textContent = "MOVE";
    find(".look span").textContent = "LOOK";
    find(".look").classList.remove("burning");
    won = false;
    previous = -1;
    goal.hidden = false;
    finish.hidden = true;
    guide();
  }
  const board = find(".board"),
    aim = find(".aim"),
    cue = find(".launchcue"),
    notice = find(".notice");
  const touch = matchMedia("(pointer:coarse), (max-width:680px)");
  const pauseBtn = find(".pause");
  const race = ghostRace(),
    pace = find(".timing .pace"),
    ghost = find(".ghost"),
    wing = find(".ghost path"),
    trails = ghost.querySelectorAll("polyline");
  let rival, record;
  const icons = Array.from(hud.querySelectorAll(".cells svg"));
  function projectStorm(s, fallback) {
    const cell = stormCells[s.cursor];
    const pair = cell && encounter(cell, s.time);
    icons.forEach((icon, index) => {
      const hide = () => (icon.style.display = "none");
      if (!pair || s.won || s.failed) return hide();
      const [x, y, z, r] = pair[index];
      const dx = x - s.eye[0],
        dy = y - s.eye[1],
        dz = z - s.eye[2];
      if (dz >= -2 || dz < -62) return hide();
      const [px, py, depth, , focal] = fallback(dx, dy, dz, 0);
      const radius = Math.min(
        (focal * r) / depth,
        Math.min(innerWidth, innerHeight) * 0.105,
      );
      const scale = radius / 40;
      icon.style.display = "";
      icon.style.opacity = Math.min(1, (-dz - 2) / 8, (62 + dz) / 10);
      icon.style.transform =
        "translate(" +
        px +
        "px," +
        py +
        "px) scale(" +
        scale +
        ") translate(-40px,-40px)";
    });
  }
  function projectGhost(s, mat, sy, fallback) {
    if (s.storm && fallback) {
      hud.classList.add("compat");
      projectStorm(s, fallback);
    }
    if (!rival || s.won || s.time <= 0 || s.time > rival.time) {
      ghost.setAttribute("hidden", "");
      return;
    }
    const f = innerHeight / (2 * sy);
    function project(t) {
      const sample = pose(rival, t);
      if (!sample) return null;
      const [x, y, z, r] = sample,
        dx = x - s.eye[0],
        dy = y - s.eye[1],
        dz = z - s.eye[2];
      if (fallback) return fallback(dx, dy, dz, r);
      const axis = (i) => dx * mat[i] + dy * mat[i + 1] + dz * mat[i + 2];
      const depth = axis(6);
      if (depth < 2) return null;
      return [
        innerWidth / 2 + (f * axis(0)) / depth,
        innerHeight / 2 - (f * axis(3)) / depth,
        depth,
        s.bank - r,
      ];
    }
    const position = project(s.time);
    if (!position) {
      ghost.setAttribute("hidden", "");
      return;
    }
    ghost.removeAttribute("hidden");
    const [x, y, depth, angle] = position;
    const size = (d) => clamp((f * 0.058) / d, 0.36, 2.1);
    wing.setAttribute(
      "transform",
      "translate(" +
        x +
        " " +
        y +
        ") rotate(" +
        (angle * 180) / Math.PI +
        ") scale(" +
        size(depth) +
        ")",
    );
    ghost.style.opacity = Math.min(0.85, (depth - 2) / 4);
    const lines = ["", ""];
    for (let i = 0; i < 7; i++) {
      const point = i === 0 ? position : project(s.time - i * 0.055);
      if (!point) break;
      const [px, py, d, a] = point,
        radius = size(d) * 19;
      const u = Math.cos(a) * radius,
        v = Math.sin(a) * radius;
      lines[0] += px - u + "," + (py - v) + " ";
      lines[1] += px + u + "," + (py + v) + " ";
    }
    trails.forEach((line, i) => line.setAttribute("points", lines[i]));
  }
  function tide() {
    reset();
    lagoon = createTide();
    lanterns = createLanterns();
    pitch = 0.045;
    hud.className = "tidal";
    canvas.setAttribute(
      "aria-label",
      "Tidefall. Move with WASD, drag to look, press Space to dash and P to pause.",
    );
    find(".hint").innerHTML =
      "WASD &nbsp; Move<br>Drag &nbsp; Look<br>Space &nbsp; Dash";
    find("#edenReset").title = "Retry Tidefall (R)";
    pauseBtn.title = "Pause (P)";
    pauseBtn.setAttribute("aria-label", "Pause Tidefall");
    pauseBtn.innerHTML =
      '<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg>';
    tideHUD.update(lagoon.state(), yaw, false, true);
    return state();
  }
  function launch(storm = false) {
    leaveTide();
    pauseBtn.title = "Pause flight (P)";
    clear();
    won = paused = false;
    mask = 7;
    charge = impact = 0;
    hud.className = storm ? "flying storm" : "flying";
    hud.hidden = false;
    board.hidden = false;
    finish.hidden = true;
    run = storm ? stormRun() : glider();
    rival = storm ? null : race.start();
    record = false;
    ghost.setAttribute("hidden", "");
    find(".hint").innerHTML = "WASD &nbsp; Steer<br>Space &nbsp; Boost";
    find(".move span").textContent = "STEER";
    find(".look span").textContent = "BOOST";
    pauseBtn.innerHTML =
      '<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg>';
    pauseBtn.setAttribute("aria-label", "Pause flight");
    display(run.state());
  }
  function pause() {
    if ((!run && !lagoon) || won) return;
    paused = !paused;
    clear();
    hud.hidden = false;
    hud.classList.remove("minimal");
    hud.classList.toggle("paused", paused);
    pauseBtn.innerHTML = paused
      ? '<svg viewBox="0 0 20 20"><path d="M5 3v14l12-7z"/></svg>'
      : '<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg>';
    pauseBtn.setAttribute(
      "aria-label",
      paused ? "Resume flight" : "Pause flight",
    );
    if (lagoon) {
      pauseBtn.setAttribute(
        "aria-label",
        paused ? "Resume Tidefall" : "Pause Tidefall",
      );
      pauseBtn.title = paused ? "Resume (P)" : "Pause (P)";
      tideHUD.update(lagoon.state(), yaw, paused);
      find(".top").inert = paused;
      if (paused) find(".resume").focus();
      else find(".resume").blur();
      return;
    }
    display(run.state());
  }
  function display(s) {
    const {
      next,
      points,
      hits,
      peak,
      combo,
      time,
      speed,
      boost,
      energy,
      event,
      eventAge,
    } = s;
    if (s.won || s.failed) {
      if (won) return;
      won = true;
      board.hidden = true;
      finish.hidden = false;
      hud.hidden = false;
      hud.classList.remove("minimal");
      hud.classList.add("complete");
      find(".switchRace").textContent = s.storm
        ? "Classic flight"
        : "Storm Run";
      const qualified = s.storm ? !s.failed : hits >= qualifyingHits;
      const scoreKey = s.storm ? "eden.storm.v2" : "eden.flight.v5";
      let best = points;
      if (qualified)
        try {
          const previous = Number(localStorage.getItem(scoreKey));
          if (Number.isSafeInteger(previous)) best = Math.max(best, previous);
          localStorage.setItem(scoreKey, String(best));
        } catch {}
      find(".finish .pace").textContent = s.storm
        ? s.collected + " crystals · " + s.bonus + " bonus pts"
        : !qualified
          ? "Pass " +
            qualifyingHits +
            " gates to qualify · " +
            (qualifyingHits - hits) +
            " short"
          : record
            ? "New ghost saved · Race it on retry"
            : rival
              ? "Ghost · " +
                rival.hits +
                "/18 in " +
                rival.time.toFixed(2) +
                " s"
              : "";
      find(".finish small").textContent =
        (s.storm
          ? s.failed
            ? "SHIELDS DOWN"
            : "STORM CLEARED"
          : hits === 18
            ? "PERFECT FLIGHT"
            : hits >= 16
              ? "ACE"
              : qualified
                ? "SKY RUNNER"
                : "DID NOT QUALIFY") +
        " · " +
        time.toFixed(2) +
        " S";
      find(".finish h2").textContent = points.toLocaleString("en-US") + " pts";
      find(".finish p").textContent =
        hits +
        "/18 gates · " +
        peak +
        "× streak" +
        (qualified ? " · Best " + best : "");
      return;
    }
    const [tx, ty] = rings[next],
      dx = tx - s.eye[0],
      dy = ty - s.eye[1];
    aim.style.transform =
      "translate(-50%,-50%) rotate(" + Math.atan2(dx, dy) + "rad)";
    aim.firstElementChild.style.opacity = Math.hypot(dx, dy) > 2.4 ? 1 : 0;
    find(".timing span").textContent =
      hits + "/18 GATES  ·  " + Math.max(0, time).toFixed(1) + " s";
    find(".timing strong").textContent = points.toLocaleString("en-US");
    if (s.storm)
      pace.textContent =
        "SHIELD  " +
        "◆".repeat(s.health) +
        "◇".repeat(3 - s.health) +
        "  ·  " +
        s.collected +
        " crystals";
    else if (rival) {
      const delta = time - split(rival, s.eye[2]);
      const label =
        time < 0
          ? rival.hits + "/18 · " + rival.time.toFixed(2) + " s"
          : Math.abs(delta).toFixed(2) +
            " s " +
            (delta > 0 ? "behind" : "ahead");
      if (pace.textContent !== "Ghost · " + label)
        pace.textContent = "Ghost · " + label;
    } else
      pace.textContent =
        hits >= qualifyingHits
          ? "Qualified"
          : qualifyingHits - hits + " more to qualify";
    find(".chain").textContent = combo > 1 ? combo + "× streak" : "";
    find(".energy span").textContent = Math.round(speed * 3.6) + " km/h";
    find(".energy em").style.transform = "scaleX(" + energy + ")";
    find(".look").classList.toggle("burning", boost > 0.25);
    cue.hidden = !paused && time >= 0;
    cue.textContent = paused
      ? "Paused · Tap to resume"
      : (s.storm
          ? "STORM RUN · " +
            Math.ceil(-time) +
            "\nDodge red · Catch blue to repair\nMissed rings cost a shield\n"
          : "Pass " +
            qualifyingHits +
            " of 18 gates to qualify  ·  " +
            Math.ceil(-time) +
            "\n") +
        (touch.matches
          ? "Left thumb steers · Hold right to boost"
          : "WASD or arrows steer · Hold Space to boost");
    notice.textContent = eventAge < 0.86 && !paused ? event : "";
    notice.classList.toggle("warn", s.warning || event === "Missed gate");
    hud.classList.toggle(
      "impact",
      (s.warning || event === "Missed gate") && eventAge < 0.32,
    );
  }
  const restart = () => (lagoon ? tide() : reset());
  find("#edenReset").onclick = restart;
  find(".replay").onclick = find(".grove").onclick = reset;
  find(".resume").onclick = pause;
  find("#edenTide").onclick = tide;
  const dash = find(".tideDash");
  dash.onpointerdown = (e) => {
    if (e.button === 0 && lagoon && !paused && !won) dashQueued = true;
  };
  dash.onclick = (e) => {
    if (!e.detail && lagoon && !paused && !won) dashQueued = true;
    dash.blur();
  };
  find("#edenLaunch").onclick = () => launch();
  find(".retry").onclick = () =>
    lagoon ? tide() : launch(!!run?.state().storm);
  find(".stormLaunch").onclick = () => launch(true);
  find(".switchRace").onclick = () => launch(!lagoon && !run.state().storm);
  find(".assist").onclick = () => {
    assist = !assist;
    find(".assist").textContent = assist ? "Assist on" : "Assist off";
    find(".assist").setAttribute("aria-pressed", String(assist));
  };
  pauseBtn.onclick = cue.onclick = pause;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !paused) pause();
  });
  window.addEventListener("blur", () => {
    clear();
    if (lagoon && !paused && !won && lagoon.state().started) pause();
  });
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (
      lagoon &&
      !won &&
      !paused &&
      ["Space", "ShiftLeft", "ShiftRight"].includes(e.code)
    ) {
      if (
        e.code === "Space" &&
        e.target instanceof HTMLButtonElement &&
        e.target.matches(":focus-visible")
      )
        return;
      e.preventDefault();
      if (!e.repeat) dashQueued = true;
    }
    if (e.code === "Space" && run && !won) e.preventDefault();
    if (e.code.startsWith("Arrow")) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === "KeyP" || e.code === "Escape") pause();
    if (e.code === "KeyF") launch();
    if (e.code === "KeyT") launch(true);
    if (e.code === "KeyR") restart();
    if (e.code === "KeyG") tide();
    if (e.code === "KeyH" && !paused && !won) hud.classList.toggle("minimal");
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || (lagoon && (won || paused))) return;
    canvas.setPointerCapture(e.pointerId);
    const left = e.clientX < innerWidth / 2;
    if (run || (e.pointerType !== "mouse" && e.clientY > innerHeight * 0.5)) {
      if (run && e.pointerType === "mouse" && !touch.matches) {
        touches[0] = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          u: 0,
          v: 0,
        };
        return;
      }
      const i = left ? 0 : 1;
      if (!touches[i])
        touches[i] = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          u: 0,
          v: 0,
        };
    } else drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.id === e.pointerId) {
      const speed = 2.7 / Math.max(350, innerWidth);
      yaw += (e.clientX - drag.x) * speed;
      pitch = clamp(pitch - (e.clientY - drag.y) * speed, -1.3, 1.3);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    const i = touches.findIndex((t) => t?.id === e.pointerId);
    if (i === -1) return;
    const t = touches[i],
      dx = e.clientX - t.x,
      dy = e.clientY - t.y,
      d = Math.max(35, Math.hypot(dx, dy));
    t.u = dx / d;
    t.v = dy / d;
    sticks[i].firstElementChild.style.transform =
      "translate(" + t.u * 26 + "px," + t.v * 26 + "px)";
  });
  function release(e) {
    if (drag?.id === e.pointerId) drag = null;
    const i = touches.findIndex((t) => t?.id === e.pointerId);
    if (i !== -1) {
      touches[i] = null;
      sticks[i].firstElementChild.style.transform = "";
    }
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(event, release);
  function guide() {
    if (won) return;
    let target = [0, -12],
      nearest = Infinity,
      count = 0;
    seeds.forEach(([a, b], i) => {
      if (mask & (1 << i)) {
        count++;
        return;
      }
      const distance = Math.hypot(a - x, b - z);
      if (distance < nearest) {
        nearest = distance;
        target = [a, b];
      }
    });
    if (previous !== mask) {
      message.textContent =
        mask === 7 ? "Enter the gate" : "Gather the seeds · " + count + "/3";
      diamonds.forEach((el, i) =>
        el.classList.toggle("lit", !!(mask & (1 << i))),
      );
      previous = mask;
    }
    const dx = target[0] - x,
      dz = target[1] - z,
      dist = Math.ceil(Math.hypot(dx, dz)) + " m";
    needle.style.transform = "rotate(" + (Math.atan2(dx, -dz) - yaw) + "rad)";
    if (meters.textContent !== dist) meters.textContent = dist;
  }
  const key = (k) => Number(keys.has(k));
  function tick(dt, input) {
    dt = clamp(dt, 0, 0.1);
    const move = touches[0],
      look = touches[1];
    if (run) {
      if (won || paused) return state();
      const h =
        input?.h ??
        clamp(
          key("KeyD") -
            key("KeyA") +
            key("ArrowRight") -
            key("ArrowLeft") +
            (move?.u || 0),
          -1,
          1,
        );
      const v =
        input?.v ??
        clamp(
          key("KeyW") -
            key("KeyS") +
            key("ArrowUp") -
            key("ArrowDown") -
            (move?.v || 0),
          -1,
          1,
        );
      const power =
        input?.power ?? (keys.has("Space") || keys.has("ShiftLeft") || !!look);
      const result = run.advance(dt, h, v, power, assist);
      record = !result.storm && race.record(result);
      display(result);
      return state();
    }
    if (lagoon && (paused || won)) {
      if (won && !paused) lanterns.advance(dt, lagoon.step(dt));
      return state();
    }
    yaw += dt * 1.8 * (key("ArrowRight") - key("ArrowLeft") + (look?.u || 0));
    pitch = clamp(pitch - dt * 1.4 * (look?.v || 0), -1.3, 1.3);
    const side = key("KeyD") - key("KeyA") + (move?.u || 0);
    const forward =
      key("KeyW") -
      key("KeyS") +
      key("ArrowUp") -
      key("ArrowDown") -
      (move?.v || 0);
    if (lagoon) {
      const heading = input?.yaw ?? yaw;
      const next = lagoon.step(dt, {
        side: input?.side ?? side,
        forward: input?.forward ?? forward,
        yaw: heading,
        power: input?.power ?? dashQueued,
      });
      lanterns.advance(dt, next);
      if (dt > 0) dashQueued = false;
      yaw = heading;
      stride += next.speed * dt * 1.55;
      if (next.won) {
        won = true;
        clear();
        hud.classList.remove("minimal");
        hud.classList.add("complete");
        finish.hidden = false;
        tideHUD.finish(next);
        find(".retry").focus();
      } else tideHUD.update(next, yaw, paused);
      return state();
    }
    const speed =
      (key("ShiftLeft") ? 5.8 : 3.55) / Math.max(1, Math.hypot(side, forward));
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      ease = 1 - Math.exp(-dt * 14);
    vx += ((side * c + forward * s) * speed - vx) * ease;
    vz += ((side * s - forward * c) * speed - vz) * ease;
    if (!won) {
      const px = x,
        pz = z;
      x = clamp(x + dt * vx, -4.1, 4.1);
      z = clamp(z + dt * vz, -14, 10);
      const wall = Math.abs(x) === 4.1 || z === -14 || z === 10;
      if (wall && Math.abs(px) < 4.1 && pz > -14 && pz < 10) impact = 0.22;
      impact = Math.max(0, impact - dt);
      hud.classList.toggle("impact", impact > 0);
      stride += Math.hypot(px - x, pz - z) * 3.6;
      seeds.forEach(([a, b], i) => {
        if (!(mask & (1 << i)) && Math.hypot(a - x, b - z) < 1.35) {
          mask |= 1 << i;
        }
      });
      if (mask === 7 && Math.hypot(x, z + 12) < 1.6) {
        launch();
        return state();
      }
      guide();
    }

    if (mask === 7) elapsed += dt;
    if (mask === 7) charge = 1 - (1 - charge) * Math.exp(-dt * 1.4);
    return state();
  }
  function state() {
    if (lagoon) {
      const s = lagoon.state();
      const bob = still
        ? 0
        : 0.018 * Math.sin(stride) * Math.min(1, s.speed / 7.5);
      return {
        ...s,
        eye: [s.x, 1.58 + bob, s.z],
        yaw,
        pitch,
        flight: false,
        tide: true,
        lights: lanterns.lights,
        rotations: lanterns.rotations,
        bank: 0,
        next: 0,
        paused,
        qualified: s.won,
      };
    }
    if (run) {
      const result = run.state();
      if (still) result.bank = 0;
      return {
        ...result,
        tide: false,
        paused,
        assist,
        qualified:
          result.won && (result.storm || result.hits >= qualifyingHits),
      };
    }
    const bob = still
      ? 0
      : 0.026 * Math.sin(stride) * Math.min(1, Math.hypot(vx, vz) / 3.55);
    return {
      eye: [x, 1.6 + Math.max(0, height(x, z)) + bob, z],
      yaw,
      pitch,
      flight: false,
      tide: false,
      speed: Math.hypot(vx, vz),
      bank: 0,
      next: 0,
      boost: 0,
      elapsed,
      mask,
      charge,
      won,
    };
  }
  reset();
  if (location.hash === "#storm") launch(true);
  if (location.hash === "#tide") tide();
  return { tick, reset, state, launch, tide, rings, projectGhost };
}
