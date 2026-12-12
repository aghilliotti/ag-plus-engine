import { createAdventure } from "../src/adventure.js";
import { createView } from "./render.js";
import { createSound } from "./sound.js";

const style = `
.ag-flight{position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;color:#faf8e9;background:#07171e;font:500 14px/1.4 system-ui,sans-serif;user-select:none;touch-action:none;outline:none;--gold:#ffe4a0;--edge:clamp(12px,2.6vmin,32px)}
.ag-flight *{box-sizing:border-box}
.ag-flight [hidden]{display:none!important}
.ag-flight canvas,.ag-flight .hud,.ag-flight .veil{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ag-flight .hud{pointer-events:none;background:linear-gradient(#031014b3,transparent 15%,transparent 83%,#031014bf);padding:max(var(--edge),env(safe-area-inset-top)) max(var(--edge),env(safe-area-inset-right)) max(var(--edge),env(safe-area-inset-bottom)) max(var(--edge),env(safe-area-inset-left));display:flex;flex-direction:column;justify-content:space-between;text-shadow:0 1px 5px #021014}
.ag-flight .row,.ag-flight .group,.ag-flight button,.ag-flight .count{display:flex;align-items:center;gap:8px}
.ag-flight .row{justify-content:space-between}
.ag-flight button,.ag-flight .stick{cursor:pointer;pointer-events:auto;touch-action:none;color:inherit;font:inherit;justify-content:center;border-radius:24px;min-width:44px;height:44px;background:#051923ba;border:1px solid #dbf9ee50;padding:0 16px}
.ag-flight button:hover,.ag-flight button:active{background:#244248}
.ag-flight button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.ag-flight button.icon{padding:0}
.ag-flight .brand{font:clamp(18px,3.3vmin,32px) Georgia,serif;letter-spacing:.12em;text-transform:uppercase;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:24vw}
.ag-flight .quest{position:absolute;top:max(var(--edge),env(safe-area-inset-top));left:50%;transform:translateX(-50%);text-align:center;max-width:42vw}
.ag-flight .count{color:var(--gold);justify-content:center;font-size:14px;letter-spacing:.12em;font-variant-numeric:tabular-nums}
.ag-flight .objective{font-size:13px;margin-top:3px}
.ag-flight .guide{display:contents}
.ag-flight .hint{display:flex;align-items:center;gap:12px;font-size:13px}
.ag-flight kbd{font:600 11px system-ui;letter-spacing:.08em;border:1px solid #fff6;padding:4px 7px;border-radius:5px}
.ag-flight .dash{position:relative;overflow:hidden;color:var(--gold);border-color:#ffe4a090}
.ag-flight .dash:before{content:"";position:absolute;inset:0;background:#ffdf8c25;transform-origin:left;transform:scaleX(var(--power,1))}
.ag-flight .notice{position:absolute;bottom:var(--edge);left:50%;transform:translateX(-50%);text-align:center;padding:7px 18px;border-radius:30px;background:#071920db;color:var(--gold);width:max-content;max-width:90%}
.ag-flight .notice:empty{display:none}
.ag-flight .stick{width:92px;height:92px;position:relative;border-radius:50%;background:#0d28335c}
.ag-flight .stick span{position:absolute;top:50%;left:50%;margin:-19px;width:38px;height:38px;border-radius:50%;background:#efffffc4;box-shadow:0 0 16px #a9fff956}
.ag-flight .stick,.ag-flight .touch,.ag-flight .map{display:none}
.ag-flight .veil{display:grid;place-items:center;text-align:center;overflow:auto;background:#031015ca;backdrop-filter:blur(6px);padding:16px}
.ag-flight .panel{max-width:410px;overflow-wrap:anywhere}
.ag-flight .panel strong{display:block;font:normal clamp(30px,6vmin,56px) Georgia,serif;color:var(--gold)}
.ag-flight .panel .group{justify-content:center;flex-wrap:wrap;margin-top:16px}
.ag-flight .panel button.primary{background:var(--gold);color:#0d2427;font-weight:600}
.ag-flight .feedback{font-size:13px;margin:8px 0}
@media(pointer:coarse),(max-width:680px){
.ag-flight .stick,.ag-flight .touch{display:block}
.ag-flight .hint,.ag-flight .dash kbd{display:none}
.ag-flight .dash{width:78px;height:78px;border-radius:50%;flex-direction:column;gap:2px}
.ag-flight .brand{max-width:40vw}
.ag-flight .quest{position:static;transform:none;text-align:left;max-width:55vw}
.ag-flight .count{justify-content:start;font-size:12px}
.ag-flight .objective{display:none}
.ag-flight .group{gap:5px}
.ag-flight .row button.editor{padding:0 9px}
.ag-flight .touch{font-size:12px;text-align:center;max-width:35vw}
.ag-flight .notice{bottom:12px}
}
@media(aspect-ratio < 9/10){
.ag-flight .hud{background:linear-gradient(#0b293790,transparent 22%,transparent 78%,#0a313974)}
.ag-flight .map{display:flex;padding:0 12px;font-size:13px}
.ag-flight .guide{display:grid;justify-items:center;gap:6px}
.ag-flight .guide .touch{color:#bed1d1}
.ag-flight .notice{bottom:auto;top:12%}
.ag-flight .hud:has(.notice:not(:empty)) .objective{visibility:hidden}
}
@media(aspect-ratio < 9/10) and (min-height:540px) and (pointer:coarse), (aspect-ratio < 9/10) and (min-height:540px) and (max-width:680px){
.ag-flight .objective{display:flex;gap:12px;align-items:center;justify-content:center;position:absolute;left:0;right:0;top:max(11.8%,calc(env(safe-area-inset-top) + 54px));font:clamp(19px,2.7vh,28px) Georgia,serif;color:var(--gold)}
.ag-flight .objective:before,.ag-flight .objective:after{content:"";width:8vw;height:1px;background:linear-gradient(90deg,transparent,#ffe4a08c)}
.ag-flight .objective:after{transform:rotate(180deg)}
}
@media(max-width:355px){
.ag-flight .stick,.ag-flight .dash{width:70px;height:70px}
.ag-flight .map{padding:0 8px}
}
@media(max-height:520px){
.ag-flight{--edge:6px}
.ag-flight .brand,.ag-flight .objective,.ag-flight .touch,.ag-flight .hint{display:none}
.ag-flight .quest{position:static;transform:none}
.ag-flight .stick,.ag-flight .dash{width:70px;height:70px}
.ag-flight .dash kbd{display:none}
.ag-flight .notice{bottom:var(--edge);top:auto}
.ag-flight .dash{margin-left:0}
}
`;
const icon = (path) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const star = icon("M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z");
const volume = "M3 9H7L12 5V19L7 15H3Z";
const markup = `
<style>${style}</style>
<div class="hud">
<div class="row">
<div><div class="brand"></div><div class="quest" aria-live="polite"><div class="count">${star}<span></span></div><div class="objective"></div></div></div>
<div class="group"><button class="editor">Editor</button><button class="icon audio"></button><button class="icon pause" aria-label="Pause" title="Pause (Esc)">${icon("M8 5V19M16 5V19")}</button></div>
</div>
<div class="notice" role="status"></div>
<div class="row">
<div class="stick"><span></span></div>
<div class="guide"><button class="map"></button><div class="touch">Drag to fly</div></div>
<div class="hint"><kbd>W A S D</kbd> or <kbd>← ↑ ↓ →</kbd> Fly</div>
<button class="dash" aria-label="Dash">${icon("M5 6L11 12L5 18M12 6L18 12L12 18")}Dash <kbd>Space</kbd></button>
</div>
</div>
<div class="veil"><div class="panel" role="dialog" aria-modal="true">
${star}<strong></strong><p></p>
<div class="group"><button class="primary"></button><button class="restart">Restart</button><button class="exit">Back to editor</button></div>
<div class="group saves"><button class="save">Save progress</button><button class="load">Load progress</button></div>
<div class="feedback" role="status"></div>
</div></div>`;

export async function mountPlayer(container, doc, { onExit } = {}) {
  const game = createAdventure(doc);
  const count = doc.objects.filter((o) => o.kind === "light").length;
  const testing = new URLSearchParams(location.search).has("test");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = createSound();
  const root = document.createElement("div");
  root.className = "ag-flight";
  root.tabIndex = -1;
  root.innerHTML = markup;
  container.append(root);
  const el = (s) => root.querySelector(s);
  const events = new AbortController();
  const on = (target, type, fn) =>
    target.addEventListener(type, fn, { signal: events.signal });
  let view, canvas, mode, frame, last, carry, pendingDash, pointer, noticeUntil;
  let current = game.state(),
    stickX = 0,
    stickZ = 0;
  const keys = new Set();
  el(".brand").textContent = doc.title;
  el(".editor").hidden = el(".exit").hidden = !onExit;
  if (onExit)
    for (const s of [".editor", ".exit"])
      on(el(s), "click", () => {
        if (mode === "playing" && current.lights.length) {
          pause();
          el(".feedback").textContent =
            "Save before returning to the editor to keep this run.";
        } else onExit();
      });

  let follow = !motion.matches;
  const mapButton = el(".map");
  function setCamera(enabled) {
    follow = enabled;
    const symbol = follow
      ? icon("M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21")
      : icon(
          "M12 2V5M12 19V22M2 12H5M19 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12",
        );
    mapButton.innerHTML = symbol + (follow ? "Full map" : "Follow");
    if (view) {
      view.setFollow(follow);
      if (mode === "playing" || mode === "paused") draw();
    }
  }
  setCamera(follow);
  on(mapButton, "click", () => {
    setCamera(!follow);
    root.focus({ preventScroll: true });
  });
  on(motion, "change", () => setCamera(!motion.matches));

  function audioLabel() {
    const label = sound.muted() ? "Unmute" : "Mute";
    const btn = el(".audio");
    btn.hidden = !sound.available;
    btn.title = label + " (M)";
    btn.setAttribute("aria-label", label);
    btn.innerHTML = icon(
      volume +
        (sound.muted()
          ? "M16 10L21 15M21 10L16 15"
          : "M16 8Q20 12 16 16M19 5Q26 12 19 19"),
    );
  }
  audioLabel();
  function mute() {
    sound.toggle();
    audioLabel();
  }
  on(el(".audio"), "click", mute);
  function notice(text) {
    el(".notice").textContent = text;
    noticeUntil = text ? current.tick + 100 : null;
  }
  function update() {
    el(".dash").style.setProperty("--power", 1 - current.cooldown);
    const n = current.lights.length;
    const prompt = n === count ? "Fly to the portal" : "Gather the lights";
    el(".count span").textContent = n + " / " + count;
    el(".objective").textContent = prompt;
    el(".touch").textContent =
      current.tick < 180 ||
      matchMedia("(aspect-ratio < 9/10) and (min-height:540px)").matches
        ? "Drag to fly"
        : prompt;
  }
  function resetStick() {
    pointer = null;
    stickX = stickZ = 0;
    el(".stick span").style.transform = "";
  }
  function change(next, detail = "") {
    mode = next;
    cancelAnimationFrame(frame);
    last = null;
    carry = 0;
    keys.clear();
    pendingDash = false;
    resetStick();
    el(".feedback").textContent = "";
    const active = mode === "playing";
    el(".veil").hidden = active;
    el(".hud").inert = !active;
    if (active) {
      root.focus({ preventScroll: true });
      update();
      draw();
      if (!testing && mode === "playing") frame = requestAnimationFrame(loop);
      return;
    }
    const labels = {
      loading: ["Taking flight…", "", ""],
      paused: [
        "Paused",
        "Gather every light, avoid the sentries and fly to the portal. Dash through danger with Space or the Dash button.",
        "Resume",
      ],
      won: [
        "Journey complete",
        `${count} lights · ${(current.tick / 60).toFixed(1)} seconds · ${current.deaths} returns`,
        "Play again",
      ],
      lost: [
        "Graphics interrupted",
        "Your progress is safe here. Waiting for the display to reconnect.",
        "Retry display",
      ],
      error: [
        "Display unavailable",
        detail ||
          "This game needs WebGL 2. Enable graphics acceleration or try another browser.",
        "Retry display",
      ],
    };
    const [title, copy, action] = labels[next];
    el(".panel strong").textContent = title;
    el(".panel").setAttribute("aria-label", title);
    el(".panel p").textContent = copy;
    el(".primary").textContent = action;
    el(".primary").hidden = !action;
    el(".restart").hidden = el(".saves").hidden = next !== "paused";
    el(".exit").hidden = !onExit || next === "loading";
    if (action) el(".primary").focus({ preventScroll: true });
  }
  function pause() {
    if (mode === "playing") change("paused");
  }
  function resume() {
    if (mode === "paused") change("playing");
  }
  function start(state) {
    current = state;
    notice("");
    change(state.won ? "won" : "playing");
    return game.state();
  }
  function restart() {
    if (["playing", "paused", "won"].includes(mode)) return start(game.reset());
  }
  on(el(".pause"), "click", pause);
  on(el(".restart"), "click", restart);
  on(el(".primary"), "click", () => {
    sound.unlock();
    if (mode === "paused") resume();
    else if (mode === "won") restart();
    else if (mode === "lost" || mode === "error") loadView();
  });

  // One opt-in save slot per project. Storage may be disabled for file URLs.
  function slot() {
    const data = JSON.stringify(doc);
    let hash = 2166136261;
    for (let i = 0; i < data.length; i++)
      hash = Math.imul(hash ^ data.charCodeAt(i), 16777619);
    return "ag-play-1:" + hash;
  }
  on(el(".save"), "click", () => {
    try {
      localStorage.setItem(slot(), JSON.stringify(game.snapshot()));
      el(".feedback").textContent = "Progress saved in this browser.";
    } catch {
      el(".feedback").textContent = "Browser storage unavailable.";
    }
  });
  on(el(".load"), "click", () => {
    try {
      const data = localStorage.getItem(slot());
      if (data === null)
        el(".feedback").textContent = "No saved progress for this level.";
      else {
        start(game.restore(JSON.parse(data)));
        notice("Progress restored");
      }
    } catch {
      el(".feedback").textContent = "Could not read a valid save.";
    }
  });

  function input() {
    const held = (...codes) => Number(codes.some((k) => keys.has(k)));
    const dash = pendingDash;
    pendingDash = false;
    return {
      x: stickX || held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft"),
      z: stickZ || held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp"),
      dash,
    };
  }
  on(window, "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const code = e.code;
    if (code === "Space" && e.target instanceof HTMLButtonElement) return;
    if (
      !/^(Arrow(Left|Right|Up|Down)|Key[WASDPMR]|Escape|Space|ShiftLeft|ShiftRight)$/.test(
        code,
      )
    )
      return;
    e.preventDefault();
    if (e.repeat) return;
    sound.unlock();
    if (code === "Escape" || code === "KeyP")
      return mode === "paused" ? resume() : pause();
    if (code === "KeyM") return mute();
    if (code === "KeyR")
      return mode === "playing" && current.lights.length ? pause() : restart();
    if (mode !== "playing") return;
    keys.add(code);
    if (code === "Space" || code.startsWith("Shift")) pendingDash = true;
  });
  on(window, "keyup", (e) => keys.delete(e.code));
  on(window, "blur", pause);
  on(document, "visibilitychange", () => {
    if (document.hidden) pause();
  });
  on(root, "pointerdown", (e) => {
    if (mode !== "playing" || e.button !== 0) return;
    sound.unlock();
    if (e.target.closest("button") || pointer) return;
    root.focus({ preventScroll: true });
    const rect = el(".stick").getBoundingClientRect();
    const pad = e.target.closest(".stick");
    pointer = {
      id: e.pointerId,
      x: pad ? rect.left + rect.width / 2 : e.clientX,
      y: pad ? rect.top + rect.height / 2 : e.clientY,
    };
    root.setPointerCapture(e.pointerId);
    move(e);
  });
  function move(e) {
    if (e.pointerId !== pointer?.id) return;
    const x = e.clientX - pointer.x,
      z = e.clientY - pointer.y;
    const len = Math.hypot(x, z);
    stickX = len < 4 ? 0 : x / Math.max(32, len);
    stickZ = len < 4 ? 0 : z / Math.max(32, len);
    el(".stick span").style.transform =
      `translate(${stickX * 23}px,${stickZ * 23}px)`;
  }
  on(root, "pointermove", move);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    on(root, type, (e) => {
      if (e.pointerId === pointer?.id) resetStick();
    });
  on(el(".dash"), "pointerdown", (e) => {
    if (e.button === 0) pendingDash = true;
  });
  on(el(".dash"), "click", (e) => {
    if (!e.detail) pendingDash = true;
    root.focus({ preventScroll: true });
  });
  on(el(".audio"), "click", () => root.focus({ preventScroll: true }));

  function step(action) {
    const prev = current;
    current = game.step(action);
    if (prev.lights.length !== current.lights.length) {
      update();
      sound.cue([659, 988, 1318]);
      notice(
        current.lights.length === count ? "Portal open" : "Checkpoint lit",
      );
    } else if (prev.deaths !== current.deaths) {
      sound.cue([330, 220, 165]);
      notice("Returned to safety");
    } else if (!prev.dash && current.dash) sound.cue([440, 880], 0.15);
    if (prev.cooldown !== current.cooldown)
      el(".dash").style.setProperty("--power", 1 - current.cooldown);
    if (current.tick === 180) update();
    if (current.tick === noticeUntil) notice("");
    if (current.won) {
      sound.cue([523, 659, 784, 1047, 1318], 1);
      draw();
      if (mode === "playing") change("won");
    }
  }
  function draw() {
    try {
      view.draw(current, motion.matches ? 0 : current.tick / 60);
    } catch (err) {
      change("error", err.message);
    }
  }
  function loop(now) {
    if (mode !== "playing") return;
    carry += Math.min((now - (last ?? now)) * 0.06, 8);
    last = now;
    while (carry >= 1 && mode === "playing") {
      carry--;
      step(input());
    }
    if (mode === "playing") draw();
    if (mode === "playing") frame = requestAnimationFrame(loop);
  }
  async function loadView() {
    change("loading");
    const old = view;
    view = null;
    canvas?.remove();
    const surface = (canvas = document.createElement("canvas"));
    surface.setAttribute(
      "aria-label",
      "Fly with arrows, WASD or drag. Space to dash. Escape to pause.",
    );
    root.prepend(surface);
    surface.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (canvas === surface && view) change("lost");
    });
    surface.addEventListener("webglcontextrestored", () => {
      if (canvas === surface && mode === "lost")
        change(current.won ? "won" : "paused");
    });
    try {
      old?.dispose();
      const created = await createView(surface, doc, { follow });
      if (canvas !== surface) {
        created.dispose();
        return;
      }
      view = created;
      change(current.won ? "won" : "playing");
    } catch (err) {
      if (canvas === surface) change("error", err.message);
    }
  }
  function dispose() {
    if (mode === "disposed") return;
    mode = "disposed";
    cancelAnimationFrame(frame);
    events.abort();
    canvas = null;
    sound.dispose();
    if (testing && window.playTest === api) delete window.playTest;
    root.remove();
    view?.dispose();
    view = null;
  }
  const api = {
    state: () => game.state(),
    restart,
    dispose,
    pause,
    resume,
    status: () => mode,
    snapshot: () => game.snapshot(),
    restore: (data) => start(game.restore(data)),
    advance(n, action) {
      if (!Number.isSafeInteger(n) || n < 0 || n > 1000000)
        throw RangeError("Invalid tick count");
      for (let i = 0; i < n && mode === "playing"; i++) step(action ?? input());
      if (mode === "playing") draw();
      return game.state();
    },
  };
  await loadView();
  if (testing) window.playTest = api;
  return { state: api.state, restart, dispose };
}
