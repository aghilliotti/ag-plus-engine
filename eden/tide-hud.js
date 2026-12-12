import { altar, lenses, pearls, walls } from "./tide.js";

// Map north is world -Z. The pointer and objective bearing turn with the camera.
const chart = `
<svg class="tideChart" viewBox="-36 -36 72 72" role="img" aria-label="North-up map. Gold diamonds mark lenses, blue dots mark pearls, shaded blocks are ruins.">
<circle r="35" fill="#031a22ba" stroke="#fff4c977" stroke-width=".5"/>
<circle r="32.8" stroke="#ffdfb060" stroke-width=".6" stroke-dasharray=".4 3.03"/>
<path d="M-35 0h3M35 0h-3M0 35v-3" stroke="#ffdfb0" stroke-width=".65"/>
<text x="0" y="-27" text-anchor="middle" fill="#ffe7b4" stroke="none" font-size="5">N</text>
<rect x="-25" y="-22" width="50" height="44" rx="2" fill="#0f455538" stroke="#bdfff038" stroke-width=".5"/>
${walls.map(({ x, z, w, d }) => `<rect x="${x - w / 2}" y="${z - d / 2}" width="${w}" height="${d}" fill="#eedfc375" stroke="none"/>`).join("")}
<circle class="altar" cx="${altar[0]}" cy="${altar[1]}" r="3" stroke="#ffe393" stroke-width=".75" opacity=".28"/>
${lenses.map(([x, z]) => `<path class="lens" transform="translate(${x} ${z})" d="M0-3L2.2 0L0 3L-2.2 0Z" fill="#ffbf4b" stroke="#fff1b8" stroke-width=".6"/>`).join("")}
${pearls.map(([x, z]) => `<circle class="pearl" cx="${x}" cy="${z}" r="1.5" fill="#8bfff4" stroke="none"/>`).join("")}
<path class="pilotPin" d="M0-4L3 3L0 1.6L-3 3Z" stroke="#072432" fill="white" stroke-width=".65"/>
</svg>`;

export const tideUI = `
<style>
#edenHud .tideLaunch{position:absolute;top:calc(var(--pad) + 52px);left:calc(var(--pad) + 132px);background:#12282acc;border-color:#ffda89aa;color:#ffe3ab;display:flex;gap:7px}
#edenHud.flying .tideLaunch,#edenHud.tidal :is(.tideLaunch,.stormLaunch,#edenLaunch,.progress),#edenHud:not(.tidal) .tidePanel,#edenHud.complete .tidePanel,#edenHud.tidal.complete .objective,#edenHud.tidal.paused :is(.stick,.hint,.objective,.tideDash){display:none}
#edenHud.tidal .pause:not([hidden]){display:grid}
#edenHud.tidal.complete .pause{display:none}
#edenHud.tidal{background:linear-gradient(#00111b9c,transparent 26%, transparent 66%,#001721b0);font-variant-numeric:tabular-nums}
#edenHud.tidal h1:after{content:"TIDEFALL";font:500 clamp(13px,1.1vw,19px) Georgia,serif;letter-spacing:.19em;margin-left:1em;padding-left:1em;border-left:1px solid #ffdfab66;color:#ffdfab}
#edenHud.tidal .top button{background:#03171e61}
#edenHud.tidal .objective{bottom:calc(var(--bottom) + 5px);font-size:15px;text-shadow:0 1px 5px #000,0 0 12px #021820}
#edenHud.tidal .bearing{color:#ffe1a4}
#edenHud .tideScore{position:absolute;top:calc(max(env(safe-area-inset-top),var(--pad)*.7) + 59px);left:max(env(safe-area-inset-left),var(--pad));font-size:13px;text-shadow:0 1px 4px #00111b,0 1px 9px #00111b}
#edenHud .tideScore time{font:500 clamp(20px,2.3vw,34px) system-ui;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
#edenHud .tideScore .rank{margin-left:10px;font:italic 22px Georgia;color:#ffe39e}
#edenHud .tideScore .stats{margin-top:4px;display:flex;align-items:center;gap:8px}
#edenHud .tideScore .extra{color:#bffff8}
#edenHud .tideCombo{color:#ffdb92;font-weight:600;margin-top:4px}
#edenHud .tideCombo div{height:2px;background:#ffdb92;transform-origin:left;margin-top:4px}
#edenHud svg.tideChart{position:absolute;width:clamp(124px,13vw,188px);height:auto;right:max(env(safe-area-inset-right),var(--pad));bottom:var(--bottom)}
#edenHud .tideDash{position:absolute;left:calc(max(env(safe-area-inset-left),var(--pad)) + 136px);bottom:var(--bottom);height:66px;width:66px;font:600 11px system-ui;letter-spacing:.07em;background:#02192299;touch-action:none;color:#fff3d8}
#edenHud .tideDash svg{position:absolute;width:100%;height:100%;inset:0;transform:rotate(-90deg);stroke-width:2;stroke:#ffe39d}
#edenHud .tideDash:active{color:white;background:#31756f}
#edenHud.tidal.skim{box-shadow:inset 0 0 7vmin #81fbe847}
#edenHud.tidal.reward{box-shadow:inset 0 0 8vmin #ffcb675e}
#edenHud .tideCue{position:absolute;bottom:calc(var(--bottom) + 90px);left:50%;transform:translateX(-50%);width:max-content;max-width:92%;text-align:center;font:500 clamp(16px,1.6vw,22px) Georgia,serif;color:#ffecb7;text-shadow:0 1px 6px #021017}
#edenHud .tideMenu{position:absolute;inset:0;background:#031522ba;display:grid;place-items:center;text-align:center;pointer-events:auto;padding:15px;overflow:auto}
#edenHud .tideMenu h2{font:400 36px Georgia;margin:0;color:#ffdfac}
#edenHud .tideMenu p{margin:10px auto;max-width:370px;line-height:1.5}
#edenHud .tideMenu footer{display:flex;justify-content:center;gap:10px;margin-top:20px}
#edenHud .tideMenu button{width:auto;border-radius:30px;padding:0 20px;font:inherit}
#edenHud .tideMenu .resume{background:#ffdfac;color:#10252b}
#edenHud.tidal .finish .switchRace{margin-top:12px}
@media(pointer:coarse),(max-width:740px){
#edenHud.tidal .hint{display:none}
#edenHud.tidal .objective{bottom:calc(var(--bottom) + 127px);max-width:95%;font-size:14px}
#edenHud .tideCue{bottom:calc(var(--bottom) + 187px)}
#edenHud .tideDash{left:50%;transform:translateX(-50%);bottom:calc(var(--bottom) + 28px);height:70px;width:70px}
#edenHud svg.tideChart{top:calc(max(env(safe-area-inset-top),var(--pad)*.7) + 57px);bottom:auto;width:clamp(104px,28vw,144px)}
#edenHud .tideScore{font-size:12px}
#edenHud.tidal h1{font-size:13px;letter-spacing:.29em}
#edenHud.tidal h1:after{font-size:12px;margin-left:.65em;padding-left:.65em}
}
@media(max-width:420px){
#edenHud.tidal .graphics{position:relative;top:auto;right:auto}
#edenHud.tidal .settings{right:-86px}
#edenHud.tidal .top{gap:4px}
}
@media(pointer:coarse),(max-width:740px){
#edenHud.tidal .telemetry{top:calc(max(env(safe-area-inset-top),var(--pad)*.7) + 152px);left:max(env(safe-area-inset-left),var(--pad));right:auto;font-size:10px;text-align:left}
}
@media(max-width:370px){#edenHud.tidal h1{font-size:0}#edenHud.tidal h1:after{margin:0;padding:0;border:none}}
@media(max-width:480px){#edenHud .tideLaunch{left:calc(var(--pad) + 111px)}}
@media(max-height:480px){
#edenHud.tidal{--pad:10px}
#edenHud svg.tideChart{top:calc(max(env(safe-area-inset-top),var(--pad)*.7) + 46px);width:86px;bottom:auto}
#edenHud .tideScore{top:calc(max(env(safe-area-inset-top),var(--pad)*.7) + 42px)}
#edenHud .tideScore time{font-size:18px}
#edenHud.tidal .objective{bottom:calc(var(--bottom) + 7px);font-size:13px;max-width:43%}
#edenHud .tideDash{left:auto;right:calc(max(env(safe-area-inset-right),var(--pad)) + 95px);transform:none;width:59px;height:59px;bottom:calc(var(--bottom) + 34px)}
#edenHud .tideCue{bottom:calc(var(--bottom) + 66px)}
#edenHud.tidal .top button{width:40px;height:40px}
#edenHud .tideMenu p{margin:5px auto;font-size:12px}
#edenHud .tideMenu footer{margin-top:10px}
}
</style>
<button class="fly tideLaunch" id="edenTide" title="Tidefall (G)"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1L16 12L12 23L8 12Z"/></svg>Tidefall</button>
<div class="tidePanel">
<div class="tideScore"><time></time><span class="rank"></span><div class="stats"><span class="points"></span><span class="extra"></span></div><div class="tideCombo"><span></span><div></div></div></div>
${chart}
<button aria-label="Dash" title="Dash (Space or Shift)" class="tideDash"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" pathLength="1" stroke-dasharray="1"/></svg><span>DASH</span></button>
<div class="tideCue" role="status"></div>
<div class="tideMenu" hidden role="dialog" aria-modal="true" aria-label="Tidefall paused"><div>
<h2>Paused</h2><p>Collect the three gold lenses in any order, then return to the altar. Blue pearls earn bonus points.</p>
<p>Chain pickups within five seconds for extra speed. Finish in 14 seconds for an S rank.</p>
<footer><button class="resume">Resume</button><button class="grove">Return to grove</button></footer>
</div></div></div>`;

function count(mask) {
  return mask.toString(2).replaceAll("0", "").length;
}
function text(el, value) {
  if (el.textContent !== value) el.textContent = value;
}
export function tideDisplay(find) {
  const chart = find(".tideChart"),
    pin = find(".pilotPin"),
    altarMark = find(".altar"),
    gems = chart.querySelectorAll(".lens"),
    drops = chart.querySelectorAll(".pearl"),
    timer = find(".tideScore time"),
    points = find(".tideScore .points"),
    extra = find(".tideScore .extra"),
    rank = find(".tideScore .rank"),
    combo = find(".tideCombo"),
    chain = find(".tideCombo div"),
    dash = find(".tideDash"),
    ring = dash.querySelector("circle"),
    cue = find(".tideCue"),
    message = find(".objective strong"),
    arrow = find(".bearing svg"),
    meters = find(".bearing span"),
    menu = find(".tideMenu");
  const hud = chart.closest("#edenHud");
  let last,
    lastYaw,
    until = 0;
  function update(s, yaw, paused, reset = false) {
    if (reset) {
      last = null;
      until = 0;
    }
    if (menu.hidden === paused) menu.hidden = !paused;
    if (last && !s.started && yaw === lastYaw) return;
    const { x, z, mask, pearls, readiness, target, time } = s;
    if (last && s.points > last.points) {
      const label = mask !== last.mask ? "Lens" : "Pearl";
      text(cue, label + "  +" + (s.points - last.points));
      until = time + 1.25;
    }
    if (time >= until) text(cue, "");
    hud.classList.toggle("reward", time < until - 1);
    hud.classList.toggle("skim", s.boost > 0.2);
    text(timer, time.toFixed(2) + " s");
    text(rank, s.started ? s.grade : "");
    text(points, s.points + " pts");
    text(extra, "·  " + count(pearls) + "/4 pearls");
    if (combo.hidden !== s.combo < 1) combo.hidden = s.combo < 1;
    text(combo.firstElementChild, s.combo + "× chain");
    chain.style.transform = "scaleX(" + s.chain / 5 + ")";
    if (!last || last.mask !== mask || last.pearls !== pearls) {
      gems.forEach(
        (node, i) => (node.style.display = mask & (1 << i) ? "none" : ""),
      );
      drops.forEach(
        (node, i) => (node.style.display = pearls & (1 << i) ? "none" : ""),
      );
      altarMark.style.opacity = mask === 7 ? 1 : 0.28;
      text(
        message,
        mask === 7
          ? "Return to the altar"
          : "Collect the lenses · " + count(mask) + "/3",
      );
    }
    pin.setAttribute(
      "transform",
      `translate(${x} ${z}) rotate(${(yaw * 180) / Math.PI})`,
    );
    const dx = target[0] - x,
      dz = target[1] - z;
    arrow.style.transform = "rotate(" + (Math.atan2(dx, -dz) - yaw) + "rad)";
    text(meters, Math.ceil(Math.hypot(dx, dz)) + " m");
    ring.style.strokeDashoffset = 1 - readiness;
    text(
      dash.lastElementChild,
      readiness < 1
        ? (Math.ceil(s.cooldown * 10) / 10).toFixed(1) + " s"
        : "DASH",
    );
    lastYaw = yaw;
    last = s;
  }
  function finish(s) {
    hud.classList.remove("reward", "skim");
    let best = s.points;
    try {
      const old = Number(localStorage.getItem("eden.tide.v1"));
      if (Number.isSafeInteger(old)) best = Math.max(old, best);
      localStorage.setItem("eden.tide.v1", String(best));
    } catch {}
    text(find(".finish small"), "TIDEFALL · RANK " + s.grade);
    text(find(".finish h2"), s.points.toLocaleString("en-US") + " pts");
    text(
      find(".finish p"),
      s.time.toFixed(2) +
        " s · " +
        count(s.pearls) +
        "/4 pearls · " +
        s.peak +
        "× chain",
    );
    text(find(".finish .pace"), "Best score · " + best.toLocaleString("en-US"));
    text(find(".retry"), "Replay Tidefall");
    text(find(".replay"), "Return to grove");
    text(find(".switchRace"), "Fly now");
  }
  return { update, finish };
}
