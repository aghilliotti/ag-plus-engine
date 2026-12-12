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
</style>
<div class="top">
<h1>EDEN</h1>
<div class="progress" aria-hidden="true"><i></i><i></i><i></i></div>
<button id="edenAudio" aria-pressed="true" aria-label="Sound" title="Sound"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="off" d="M16 10l5 5m0-5l-5 5"/></svg></button>
<button id="edenReset" aria-label="Restart" title="Restart (R)"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4 10a8.2 8.2 0 1 1 1 7"/></svg></button>
</div>
<div class="objective">
<div class="bearing"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2L17 17L10 13L3 17Z"/></svg><span></span></div>
<strong role="status"></strong>
</div>
<div class="hint">WASD &nbsp; Move<br>Drag &nbsp; Look</div>
<div class="stick move"><b></b><span>MOVE</span></div><div class="stick look"><b></b><span>LOOK</span></div>
<div class="finish" hidden><small>THREE SEEDS RETURNED</small><h2 role="status">The gate awakens</h2><button>Play again</button></div>
`;
export function pilot(canvas, height) {
  const hud = document.createElement("div");
  hud.id = "edenHud";
  hud.innerHTML = ui;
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
    ending,
    stride,
    drag,
    previous;
  function clear() {
    keys.clear();
    drag = null;
    touches.fill(null);
    sticks.forEach((el) => (el.firstElementChild.style.transform = ""));
    vx = vz = 0;
  }
  function reset() {
    clear();
    x = 0;
    z = 9;
    yaw = 0;
    pitch = 0.11;
    mask = charge = stride = elapsed = ending = 0;
    won = false;
    previous = -1;
    goal.hidden = false;
    finish.hidden = true;
    guide();
  }
  find("#edenReset").onclick = find(".finish button").onclick = reset;
  window.addEventListener("blur", clear);
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code.startsWith("Arrow")) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === "KeyR") reset();
    if (e.code === "KeyH") hud.hidden = !hud.hidden;
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const left = e.clientX < innerWidth / 2;
    if (e.pointerType !== "mouse" && e.clientY > innerHeight * 0.5) {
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
  function tick(dt) {
    dt = clamp(dt, 0, 0.1);
    const move = touches[0],
      look = touches[1];
    yaw += dt * 1.8 * (key("ArrowRight") - key("ArrowLeft") + (look?.u || 0));
    pitch = clamp(pitch - dt * 1.4 * (look?.v || 0), -1.3, 1.3);
    const side = key("KeyD") - key("KeyA") + (move?.u || 0);
    const forward =
      key("KeyW") -
      key("KeyS") +
      key("ArrowUp") -
      key("ArrowDown") -
      (move?.v || 0);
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
      stride += Math.hypot(px - x, pz - z) * 3.6;
      seeds.forEach(([a, b], i) => {
        if (!(mask & (1 << i)) && Math.hypot(a - x, b - z) < 1.35) {
          mask |= 1 << i;
        }
      });
      if (mask === 7 && Math.hypot(x, z + 12) < 1.6) {
        won = true;
        goal.hidden = true;
        finish.hidden = false;
      }
      guide();
    }
    if (won) ending += dt;
    if (mask === 7) elapsed += dt;
    if (mask === 7) charge = 1 - (1 - charge) * Math.exp(-dt * 1.4);
    return state();
  }
  function state() {
    const bob = still
      ? 0
      : 0.026 * Math.sin(stride) * Math.min(1, Math.hypot(vx, vz) / 3.55);
    const t = won ? (still ? 1 : Math.min(ending / 4.5, 1)) : 0;
    const k = t * t * (3 - 2 * t);
    return {
      eye: [
        x * (1 - k),
        1.6 + (Math.max(0, height(x, z)) + bob) * (1 - k) + k * 0.75,
        z + (8 - z) * k,
      ],
      yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)) * (1 - k),
      pitch: pitch * (1 - k) + k * 0.14,
      elapsed,
      mask,
      charge,
      won,
    };
  }
  reset();
  return { tick, reset, state };
}
