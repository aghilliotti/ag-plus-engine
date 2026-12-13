import { FrameBudget } from "../src/frame-budget.js";

const settings = `
<style>
#edenHud .graphics{position:relative;pointer-events:auto}
#edenHud .graphics button[aria-expanded=true]{border-color:var(--gold);color:var(--gold)}
#edenHud .settings{position:absolute;top:50px;right:-100px;background:#041920f5;box-shadow:0 6px 30px #00111a55;border:1px solid #fff3;padding:14px;border-radius:14px;width:min(265px,85vw);font-size:13px}
#edenHud .settings label{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px}
#edenHud .settings select{background:#163037;color:inherit;border:1px solid #fff4;border-radius:7px;padding:8px;font:inherit}
#edenHud .settings input{accent-color:var(--gold);width:20px;height:20px}
#edenHud .settings small{display:block;color:#c7d6d4;line-height:1.5}
#edenHud .telemetry{position:absolute;right:max(env(safe-area-inset-right),var(--pad));top:calc(max(env(safe-area-inset-top),var(--pad) * .7) + 52px);background:#041920c4;padding:7px 10px;border-radius:8px;text-align:right;font:12px/1.5 ui-monospace,monospace;white-space:pre;color:#dcfffa}
#edenHud .top{z-index:2}
@media(max-width:420px){
#edenHud .graphics{position:absolute;right:0;top:48px}
#edenHud .settings{right:0}
#edenHud .telemetry{top:calc(max(env(safe-area-inset-top),var(--pad) * .7) + 96px);font-size:10px}
}
</style>
<button aria-label="Graphics settings" title="Graphics settings" aria-expanded="false" aria-controls="edenSettings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8"/><circle cx="9" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="11" cy="18" r="2"/></svg></button>
<div id="edenSettings" class="settings" hidden>
<label>Graphics<select><option value="balanced">Balanced</option><option value="performance">Performance</option><option value="quality">Quality</option></select></label>
<small></small>
<label>Sky<select id="edenSky"><option value="cycle">Changing</option><option value="clear">Clear</option><option value="clouds">Overcast</option><option value="rain">Rain</option></select></label>
<label>Show frame stats<input type="checkbox"></label>
</div>`;

export function performanceHud() {
  const root = document.getElementById("edenHud");
  const wrap = document.createElement("div");
  wrap.className = "graphics";
  wrap.innerHTML = settings;
  root.querySelector("#edenAudio").before(wrap);
  const button = wrap.querySelector("button");
  const panel = wrap.querySelector(".settings");
  const mode = wrap.querySelector("select");
  const sky = wrap.querySelector("#edenSky");
  const stats = wrap.querySelector("input");
  const meter = document.createElement("div");
  meter.className = "telemetry";
  root.append(meter);
  const budget = new FrameBudget();
  try {
    budget.select(localStorage.getItem("eden.graphics") || "balanced");
  } catch {}
  mode.value = budget.mode;
  function describe() {
    wrap.querySelector("small").textContent =
      {
        balanced: "Adaptive resolution up to 120 FPS.",
        performance:
          "Target up to 240 FPS with simplified materials, clouds and reflections. Indirect lighting is off.",
        quality: "Prioritize detail with a 60 FPS target.",
      }[budget.mode] + " Actual speed depends on your screen and GPU.";
  }
  describe();
  mode.onchange = () => {
    budget.select(mode.value);
    describe();
    try {
      localStorage.setItem("eden.graphics", mode.value);
    } catch {}
  };
  function toggle(open) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    meter.hidden = open || !stats.checked;
  }
  toggle(false);
  button.onclick = () => toggle(panel.hidden);
  document.addEventListener("pointerdown", (e) => {
    if (!panel.hidden && !wrap.contains(e.target)) toggle(false);
  });
  wrap.addEventListener("focusout", (e) => {
    if (!wrap.contains(e.relatedTarget) && e.relatedTarget) toggle(false);
  });
  // Keep gameplay shortcuts out of native form controls while they have focus.
  window.addEventListener(
    "keydown",
    (e) => {
      if (!panel.hidden && e.code === "Escape") {
        toggle(false);
        button.focus();
        e.stopPropagation();
      } else if (panel.contains(e.target)) e.stopPropagation();
    },
    true,
  );
  let resumed = true;
  function reset() {
    budget.select(mode.value);
    resumed = true;
  }
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("resize", reset);
  const canvas = document.querySelector("canvas");
  return {
    get skyMode() {
      return sky.value;
    },
    get fast() {
      return budget.mode === "performance";
    },
    sample(dt, submitted) {
      const area = Math.max(1, innerWidth * innerHeight);
      const dpr = devicePixelRatio || 1;
      if (!resumed && budget.sample(dt, area * dpr * dpr) && stats.checked) {
        meter.textContent =
          budget.fps.toFixed(budget.fps < 10 ? 1 : 0) +
          " FPS · " +
          (1000 / budget.fps).toFixed(1) +
          " ms\n" +
          canvas.width +
          " × " +
          canvas.height +
          "\n" +
          Math.round(submitted / 1000) +
          "k main tris";
      }
      resumed = false;
      return Math.min(dpr, Math.sqrt(budget.pixels / area));
    },
  };
}
