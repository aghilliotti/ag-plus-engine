const $ = (id) => document.getElementById(id);
const menu = $("menu"),
  nav = $("navigation");
function toggle(show) {
  menu.setAttribute("aria-expanded", show);
  nav.classList.toggle("open", show);
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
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
const film = $("film");
if (film) {
  let play =
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !navigator.connection?.saveData;
  let current = "";
  const motion = $("motion");
  const status = () => {
    motion.setAttribute(
      "aria-label",
      film.paused ? "Play footage" : "Pause footage",
    );
    motion
      .querySelector("path")
      .setAttribute(
        "d",
        film.paused ? "M3 1v14l12-7z" : "M3 2h3v12H3zM10 2h3v12h-3z",
      );
  };
  function start() {
    if (!film.hasAttribute("src")) film.src = current + ".mp4";
    film.play().catch(status);
  }
  function change(el) {
    const id = el.dataset.id,
      name = el.textContent.trim();
    if (current === id) return;
    current = id;
    document
      .querySelectorAll(".shot")
      .forEach((b) => b.setAttribute("aria-pressed", b === el));
    film.pause();
    film.removeAttribute("src");
    film.poster = id + ".jpg";
    film.load();
    film.style.objectPosition =
      id === "eden" ? "72% 50%" : id === "city" ? "66% 50%" : "50% 50%";
    $("launch").href = id === "eden" ? "Eden.html" : name + ".html";
    $("launch").querySelector("span").textContent =
      id === "eden" ? "Play EDEN" : "Launch " + name;
    $("clipname").textContent = name;
    if (play) start();
    status();
  }
  film.onpause = film.onplay = status;
  motion.onclick = () => {
    play = film.paused;
    if (play) start();
    else film.pause();
  };
  document
    .querySelectorAll(".shot")
    .forEach((el) => (el.onclick = () => change(el)));
  change(document.querySelector(".shot"));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) film.pause();
    else if (play) start();
  });
}
if ($("chart"))
  loadBenchmarks().catch(() => {
    $("chart").textContent =
      "Measurements are unavailable. Open the benchmark source for the full reports.";
    $("method").href =
      "https://github.com/aghilliotti/ag-plus-engine/tree/main/benchmarks";
    $("raw").hidden = true;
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
  const [duel, old, meridian, ...cities] = await Promise.all(
    [
      "duel.json",
      "duel-v2.json",
      "meridian-v1.json",
      "city-4096.json",
      "city-16384.json",
      "city-65536.json",
    ].map(read),
  );
  const comparisons = duel.scenes.map((scene) => ({
    title: "3.0 · 2D · " + scene.label,
    engines: scene.engines,
    file: "duel.json",
    method: "duel/README.md",
    spec:
      scene.objects.toLocaleString("en-US") +
      " opaque quads · " +
      duel.trials +
      " trials × " +
      duel.frames +
      " frames · Chromium " +
      duel.browser.split(".")[0],
    notes:
      "AG+ updates indices for visible rectangles. The other engines use one merged mesh each. Visibility filtering favors AG+ in sparse scenes. Six frames per trial were checked against a software reference. This measures one 2D workload, not overall game performance.",
  }));
  comparisons.push(
    ...comparisons.map((s, i) => ({
      ...s,
      title: "2.0 · 2D · " + old.scenes[i].label,
      engines: old.scenes[i].engines,
      file: "duel-v2.json",
      spec: "Historical · " + s.spec,
    })),
  );
  for (const [key, label] of [
    ["moving", "Moving camera"],
    ["anchored", "Fixed camera"],
  ]) {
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
  for (const c of cities)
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
