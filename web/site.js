const $ = (id) => document.getElementById(id);
const menu = $("menu"),
  nav = $("navigation");
function toggle(show) {
  menu.setAttribute("aria-expanded", show);
  nav.classList.toggle("open", show);
}
menu.onclick = () => {
  const open = !nav.classList.contains("open");
  toggle(open);
  if (open) nav.querySelector("a").focus({ preventScroll: true });
};
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus({ preventScroll: true });
  }
});
for (const event of ["pointerdown", "focusin"])
  document.addEventListener(event, (e) => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(e.target) &&
      !menu.contains(e.target)
    )
      toggle(false);
  });
matchMedia("(max-width:740px)").addEventListener("change", () => toggle(false));
if ($("copy"))
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("snippet").textContent);
      $("copy").textContent = "Copied";
    } catch {
      const r = document.createRange();
      r.selectNodeContents($("snippet"));
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      $("copy").textContent = "Code selected";
    }
    setTimeout(() => ($("copy").textContent = "Copy code"), 1800);
  };
if ($("premiere")) {
  const hero = $("premiere"),
    back = hero.querySelector(".landscape"),
    takes = [...hero.querySelectorAll(".takes button")];
  const dialog = $("screening"),
    movie = $("show");
  const tide = $("tideClip"),
    storm = $("storm").querySelector("video"),
    stormControl = $("stormMotion"),
    reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    wide = matchMedia("(min-width: 900px)"),
    connection = navigator.connection;
  let running = !reduced.matches,
    visible = false,
    stormVisible = false,
    focused = document.hasFocus(),
    stormRequested = null,
    unavailable = false,
    loop = 0,
    clock = 0,
    prev = 0;
  for (const [i, button] of takes.entries())
    button.onclick = () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      for (const item of takes)
        item.setAttribute("aria-pressed", String(item === button));
      const { still, name, alt, intro, href, action } = button.dataset;
      const art = still === "eden-key.webp";
      back.src = still;
      back.alt = alt;
      $("source").textContent = art
        ? "EDEN  /  AI key art"
        : "EDEN  /  In-engine capture";
      $("sceneIndex").firstChild.nodeValue =
        String(i + 1).padStart(2, "0") + " ";
      $("sceneTitle").textContent = name;
      $("sceneIntro").textContent = intro;
      $("scenePlay").href = href;
      $("scenePlay").querySelector("span").textContent = action;
      hero.classList.toggle("capture", !art);
      hero.classList.toggle("grove", still === "eden.jpg");
      hero.classList.toggle("tide", still === "tide.jpg");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      sync();
    };
  $("trailer").onclick = () => {
    dialog.showModal();
    sync();
    movie.currentTime = 0;
    movie.play().catch(() => {});
  };
  $("closeFilm").onclick = () => dialog.close();
  dialog.onclose = () => {
    movie.pause();
    sync();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  const motion = $("motion"),
    canvas = $("motes"),
    ctx = canvas.getContext("2d");
  function resize() {
    canvas.width = Math.min(1700, hero.clientWidth);
    canvas.height = hero.clientHeight;
  }
  new ResizeObserver(resize).observe(hero);
  const dust = Array.from({ length: 150 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 6.28,
  ]);
  function render(t) {
    loop = 0;
    if (
      !hero.classList.contains("playing") ||
      hero.classList.contains("capture")
    )
      return;
    const dt = Math.min(60, t - prev);
    prev = t;
    clock += dt * 0.001;
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const sun = ctx.createRadialGradient(
      0.756 * w,
      0.145 * h,
      0,
      0.756 * w,
      0.145 * h,
      w * 0.26,
    );
    sun.addColorStop(
      0,
      "rgba(255,209,140," + (0.135 + 0.055 * Math.sin(clock * 0.83)) + ")",
    );
    sun.addColorStop(1, "rgba(255,198,80,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.shadowColor = "#ffd98e";
    ctx.shadowBlur = 7;
    for (const [a, b, c, d] of dust) {
      const x =
          ((a + 0.006 * clock * c) % 1) * w + 12 * Math.sin(d + clock * 0.4),
        y = ((b + 1 - ((clock * (0.01 + c * 0.023)) % 1)) % 1) * h;
      ctx.fillStyle =
        "rgba(255,221,146," +
        (0.08 + c * 0.5 * (0.5 + 0.5 * Math.sin(clock * 1.2 + d))) +
        ")";
      ctx.beginPath();
      ctx.arc(x, y, 0.3 + c * c * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }
    loop = requestAnimationFrame(render);
  }

  // A single playback decision prevents overlapping clips at section boundaries.
  // Keep the still visible until the first video frame actually plays.
  function sync() {
    const active = focused && !document.hidden && !dialog.open;
    const automatic =
      wide.matches &&
      !reduced.matches &&
      !connection?.saveData &&
      !["slow-2g", "2g", "3g"].includes(connection?.effectiveType);
    const playStorm =
      active && stormVisible && (stormRequested ?? (automatic && running));
    const onTide = hero.classList.contains("tide");
    const capable =
      automatic && !unavailable && !!tide.canPlayType("video/mp4");
    const animate = active && visible && running && !playStorm;
    const playTide = animate && onTide && capable;
    if (!playTide) tide.pause();
    if (!playStorm) storm.pause();
    if (!onTide || !capable) tide.classList.remove("ready");
    if (playStorm && storm.paused)
      storm.play().catch((error) => {
        if (error.name !== "AbortError") {
          stormRequested = false;
          stormControl.textContent = "Retry clip";
          sync();
        }
      });
    if (playTide && tide.paused) {
      if (!tide.hasAttribute("src")) tide.src = "tide.mp4";
      tide.play().catch((error) => {
        if (error.name !== "AbortError") {
          unavailable = true;
          sync();
        }
      });
    }
    hero.classList.toggle("playing", animate && !onTide);
    if (animate && !hero.classList.contains("capture") && ctx) {
      if (!loop) loop = requestAnimationFrame(render);
    } else if (loop) {
      cancelAnimationFrame(loop);
      loop = 0;
    }
    motion.hidden = reduced.matches || (onTide && !capable);
    motion
      .querySelector("path")
      .setAttribute(
        "d",
        running ? "M2 1h3v14H2zM9 1h3v14H9z" : "M2 1v14l11-7z",
      );
    motion.setAttribute(
      "aria-label",
      running ? "Pause atmosphere" : "Play atmosphere",
    );
  }
  tide.onplaying = () => {
    if (!tide.paused) tide.classList.add("ready");
  };
  tide.onerror = () => {
    unavailable = true;
    sync();
  };
  motion.onclick = () => {
    running = !running;
    sync();
  };
  stormControl.onclick = () => {
    stormRequested = storm.paused;
    sync();
  };
  storm.onplay = () => (stormControl.textContent = "Pause clip");
  storm.onpause = () => (stormControl.textContent = "Play clip");
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  new IntersectionObserver(
    ([entry]) => {
      stormVisible = entry.intersectionRatio >= 0.25;
      sync();
    },
    { threshold: 0.25 },
  ).observe($("storm"));
  window.addEventListener("focus", () => {
    focused = true;
    sync();
  });
  window.addEventListener("blur", () => {
    focused = false;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", () => {
    running = !reduced.matches;
    stormRequested = null;
    sync();
  });
  wide.addEventListener("change", sync);
  connection?.addEventListener?.("change", sync);
  sync();
}
if ($("chart"))
  loadBenchmarks().catch(() => {
    $("chart").textContent =
      "Measurements are unavailable. Open the benchmark source for the full reports.";
    $("method").href =
      "https://github.com/aghilliotti/ag-plus-engine/tree/main/benchmarks";
    $("raw").hidden = true;
    $("scene").closest(".toolbar").hidden = true;
  });
async function loadBenchmarks() {
  const source =
    "https://github.com/aghilliotti/ag-plus-engine/blob/main/benchmarks/";
  const select = $("scene"),
    chart = $("chart");
  let metric = "meanMs";
  const read = async (path) => {
    const r = await fetch(path);
    if (!r.ok) throw Error();
    return r.json();
  };
  const reports = await Promise.allSettled(
    [
      "duel.json",
      "duel-v3.json",
      "duel-v2.json",
      "meridian-v1.json",
      "city-4096.json",
      "city-16384.json",
      "city-65536.json",
    ].map(read),
  );
  const [duel, v3, old, meridian, ...cities] = reports.map((r) =>
    r.status === "fulfilled" ? r.value : null,
  );
  const comparisons = [];
  const valid = (entries) =>
    Array.isArray(entries) &&
    entries.length > 0 &&
    entries.every(
      (row) =>
        typeof row?.name === "string" &&
        Number.isFinite(row.meanMs) &&
        Number.isFinite(row.p95Ms),
    );
  for (const [label, run, file] of [
    ["4.0", duel, "duel.json"],
    ["3.0", v3, "duel-v3.json"],
    ["2.0", old, "duel-v2.json"],
  ]) {
    if (!Array.isArray(run?.scenes)) continue;
    for (const scene of run.scenes) {
      if (!valid(scene?.engines) || !Number.isFinite(scene.objects)) continue;
      comparisons.push({
        title: label + " · 2D · " + scene.label,
        engines: scene.engines,
        file,
        method: "duel/README.md",
        spec:
          "Historical · " +
          scene.objects.toLocaleString("en-US") +
          " opaque quads · " +
          run.trials +
          " trials × " +
          run.frames +
          " frames · Chromium " +
          String(run.browser).split(".")[0],
        notes:
          "AG+ updates indices for visible rectangles. The other engines use one merged mesh each. Visibility filtering favors AG+ in sparse scenes. Six frames per trial were checked against a software reference. Results apply only to this 2D workload.",
      });
    }
  }
  for (const [key, label] of [
    ["moving", "Moving camera"],
    ["anchored", "Fixed camera"],
  ]) {
    if (
      !meridian?.summary ||
      !Object.values(meridian.summary).length ||
      !Object.values(meridian.summary).every(
        (r) =>
          Number.isFinite(r?.[key]?.mean) && Number.isFinite(r?.[key]?.p95),
      )
    )
      continue;
    comparisons.push({
      title: "3D · " + label,
      engines: Object.entries(meridian.summary).map(([key2, val]) => ({
        name:
          key2 === "AG+"
            ? "AG+"
            : key2 === "Three batch"
              ? "Three.js batch"
              : "Three.js meshes",
        version: key2 === "AG+" ? "1.0.0" : "0.187.0",
        meanMs: val[key].mean,
        p95Ms: val[key].p95,
      })),
      file: "meridian-v1.json",
      method: "V1.md",
      spec: "Historical · Meridian landscape · 3 trials × 24 frames · Chromium 158",
      notes:
        "Shared terrain, shaders, water and reflection passes. Racing, dynamic lighting and particles were excluded. The moving trials varied widely and overlap. The fixed camera allows static image reuse.",
    });
  }
  for (const c of cities) {
    if (
      !Number.isFinite(c?.buildings) ||
      !valid([
        { ...c.full, name: "full" },
        { ...c.paged, name: "paged" },
      ])
    )
      continue;
    comparisons.push({
      title: "City · " + c.buildings.toLocaleString("en-US") + " buildings",
      engines: [
        { ...c.full, name: "AG+ full", version: c.version },
        { ...c.paged, name: "AG+ paged", version: c.version },
      ],
      spec: "Historical · Afterlight · 2 rounds × 12 frames · Chromium 158",
      notes:
        "An internal comparison of two AG+ paths. The paged path reuses transforms and skips groups outside the view. All 12 poses matched pixel for pixel. Initial upload and scene construction are excluded.",
      file: "city-" + c.buildings + ".json",
      method: "CITY.md",
      city: true,
    });
  }
  if (!comparisons.length) throw Error("No valid benchmark reports");
  if (comparisons.length < 14) {
    const warning = document.createElement("p");
    warning.textContent =
      "Some archived measurements are unavailable. Showing the verified reports.";
    chart.before(warning);
  }
  comparisons.forEach((s, i) => select.add(new Option(s.title, i)));
  function metricButton(id, m) {
    $(id).onclick = () => {
      metric = m;
      render();
    };
  }
  metricButton("mean", "meanMs");
  metricButton("tail", "p95Ms");
  function render() {
    const data = comparisons[+select.value];
    $("mean").setAttribute("aria-pressed", metric === "meanMs");
    $("tail").setAttribute("aria-pressed", metric === "p95Ms");
    chart.replaceChildren();
    function part(parent, tag, cls, content) {
      const el = document.createElement(tag);
      el.className = cls;
      if (content) el.textContent = content;
      parent.append(el);
      return el;
    }
    const rows = [...data.engines].sort((a, b) => a[metric] - b[metric]);
    part(
      chart,
      "div",
      "spec",
      data.spec + " · 512 × 288 · WebGL 2 · SwiftShader software rendering",
    );
    const max = Math.max(...rows.map((e) => e[metric]));
    for (const engine of rows) {
      const row = part(
        chart,
        "div",
        "row" + (engine.name.startsWith("AG+") ? " ag" : ""),
      );
      const name = part(row, "div", "", engine.name);
      part(name, "small", "", "v" + engine.version);
      const bar = part(row, "div", "bar");
      part(bar, "i", "").style.width = (100 * engine[metric]) / max + "%";
      part(row, "strong", "", engine[metric].toFixed(2) + " ms");
    }
    part(
      chart,
      "div",
      "spec",
      (data.city ? "Pooled samples" : "Median across trials") +
        " · " +
        (metric === "meanMs"
          ? "Mean frame time"
          : "95th percentile frame time") +
        " · Includes synchronous readback",
    );
    $("notes").textContent = data.notes;
    $("raw").href = data.file;
    $("method").href = source + data.method;
  }
  select.onchange = render;
  render();
}

const startDevice = $("deviceStart");
if (startDevice)
  startDevice.onclick = async () => {
    const info = $("deviceInfo"),
      view = $("deviceView"),
      save = $("deviceData");
    const frame = document.createElement("iframe");
    frame.title = "EDEN live benchmark";
    frame.tabIndex = -1;
    startDevice.disabled = true;
    info.textContent = "Preparing EDEN…";
    if (!save.hidden) URL.revokeObjectURL(save.href);
    save.hidden = true;
    const poster = view.firstElementChild;
    let interrupted = document.hidden;
    const stop = () => {
      if (document.hidden) interrupted = true;
    };
    document.addEventListener("visibilitychange", stop);
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(Error("EDEN took too long to load.")),
          30000,
        );
        frame.onload = () => {
          clearTimeout(timer);
          resolve();
        };
        frame.src = "Eden.html#test";
        view.replaceChildren(frame);
      });
      const game = frame.contentWindow.eden;
      if (!game)
        throw Error(
          "This test needs WebGL 2. Enable hardware acceleration and retry.",
        );
      frame.contentDocument.getElementById("edenHud").style.display = "none";
      const report = {
        engine: "10.0",
        resolution: [960, 540],
        method:
          "requestAnimationFrame intervals in ms, fixed resolution, 2 s warmup per scene",
        scenes: [],
      };
      const lines = [];
      for (const scene of ["Tidefall", "Grove", "Flight"]) {
        info.textContent = lines.concat(scene + " · warming up…").join("\n");
        if (scene === "Tidefall") game.tide();
        if (scene === "Grove") game.reset();
        if (scene === "Flight") game.launch();
        let prev,
          first,
          begin,
          state = game.state(),
          sim = 0;
        const intervals = [];
        while (true) {
          const now = await new Promise(requestAnimationFrame);
          if (interrupted)
            throw Error("Test interrupted. Keep this tab visible and retry.");
          first ??= now;
          if (now - first >= 2000 && begin === undefined) {
            begin = now;
            info.textContent = lines.concat(scene + " · measuring…").join("\n");
          } else if (begin !== undefined) {
            intervals.push(now - prev);
            if (now - begin >= 6000) break;
          }
          prev = now;
          const t = (now - first) / 1000;
          if (scene === "Flight") {
            while (sim < t) {
              const [x, y] = game.rings[state.next];
              state = game.tick(1 / 60, {
                h: Math.sign(Math.trunc(x - state.eye[0])),
                v: Math.sign(Math.trunc(y - state.eye[1])),
                power: true,
              });
              sim += 1 / 60;
            }
          } else if (scene === "Tidefall") {
            // Approach the altar between the front pavilions as daylight fades.
            const progress = Math.min(1, t / 8);
            state = {
              ...state,
              eye: [1.25 * Math.sin(t), 1.65, 19 - 18 * progress],
              yaw: 0.32 * Math.sin(t * 0.85),
              pitch: 0.08 + 0.09 * progress,
              mask: 7,
              charge: progress * progress * (3 - 2 * progress),
              elapsed: t,
            };
          } else
            state = {
              ...state,
              eye: [0, 1.7, 9 - t * 0.55],
              yaw: 0.34 * Math.sin(t),
              pitch: 0.09 * Math.cos(t),
            };
          if (game.draw(state, t, 960, 540).error)
            throw Error("Graphics error. Retry after closing other tabs.");
        }
        const fps =
          (1000 * intervals.length) / intervals.reduce((a, b) => a + b, 0);
        const p95 = [...intervals].sort((a, b) => a - b)[
          Math.ceil(intervals.length * 0.95) - 1
        ];
        report.scenes.push({ scene, fps, p95, intervals });
        lines.push(
          scene +
            "   " +
            fps.toFixed(1) +
            " FPS  ·  p95 " +
            p95.toFixed(1) +
            " ms",
        );
      }
      info.textContent = lines.join("\n");
      save.href = URL.createObjectURL(
        new Blob([JSON.stringify(report, null, 2)], {
          type: "application/json",
        }),
      );
      save.hidden = false;
    } catch (e) {
      info.textContent = e.message;
    } finally {
      document.removeEventListener("visibilitychange", stop);
      view.replaceChildren(poster);
      startDevice.disabled = false;
      startDevice.textContent = "Run again";
    }
  };
const reveal = $("reveal");
if (reveal) {
  const frame = reveal.parentElement;
  const [current, base] = frame.querySelectorAll("img");
  const [left, right] = frame.querySelectorAll(".split-labels span");
  const caption = $("capture-caption");
  const title = $("vault-title");
  const actions = $("capture-actions");
  const launch = actions.querySelector("a");
  const options = document.querySelectorAll("[data-pair]");
  const lux = {
    title: title.textContent, alt: current.alt,
    href: launch.getAttribute("href"), action: launch.textContent.trim()
  };
  const pairs = {
    light: { ...lux, caption: caption.textContent },
    lux: { ...lux, caption: "Compare the two opening shots. In 10.7 the wider view takes in the marble floor, stained glass and three faceted jewels." },
    beacon: {
      title: "Beacon", alt: "A chain of landing pads crossing a sunset bay",
      caption: "Watch the landing pads and the coastal cliffs appear in the water. The game draws the reflected view from below the waves.",
      href: "Beacon.html", action: "Play Beacon"
    },
    iris: {
      title: "Iris", alt: "Metal vanes spiraling around a luminous core",
      caption: "Look into the center of the turbine. Rings turn around a bright plasma core and light catches the raised edges of each blade.",
      href: "mesh-gpu.html", action: "Launch Iris"
    }
  };
  function position() {
    frame.style.setProperty("--cut", reveal.value + "%");
    reveal.setAttribute("aria-valuetext", reveal.value + "% " + left.textContent + ", " + (100 - reveal.value) + "% " + right.textContent);
  }
  function selectPair(option) {
    const key = option.dataset.pair;
    const pair = pairs[key];
    const light = key === "light";
    const name = light ? "lux" : key;
    for (const btn of options) btn.setAttribute("aria-pressed", String(btn === option));
    title.textContent = pair.title;
    caption.textContent = pair.caption;
    left.textContent = light ? "Direct" : "10.6";
    right.textContent = light ? "Full lighting" : "10.7";
    current.src = name + ".jpg";
    current.alt = pair.alt + " in AG+ 10.7";
    base.src = light ? "lux-direct.jpg" : name + "-106.jpg";
    base.alt = light ? "The vault in direct light" : pair.alt + " in AG+ 10.6";
    launch.href = pair.href;
    launch.querySelector("span").textContent = pair.action;
    actions.classList.toggle("single", name !== "lux");
    reveal.setAttribute("aria-label", pair.title + " comparison, percentage showing " + left.textContent);
    position();
  }
  for (const option of options) option.addEventListener("click", () => selectPair(option));
  reveal.addEventListener("input", position);
  position();
}
