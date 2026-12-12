import { mosaic } from "./mosaic.js";
import { start } from "../src/engine.js";
import { laboratory } from "./knot.js";
import { field } from "./field.js";
const many = !location.hash.includes("trefoil");
const $ = (id) => document.getElementById(id);
const canvas = $("view"),
  history = [];
function onStats(s) {
  $("fps").textContent = s.fps.toFixed(1);
  $("info").innerText =
    s.meanMs.toFixed(1) +
    " ms / frame\n" +
    s.drawCalls +
    (s.drawCalls === 1 ? " draw call" : " draw calls") +
    "\n" +
    s.width +
    " × " +
    s.height;
  history.push(s.fps);
  if (history.length > 60) history.shift();
  $("line").setAttribute(
    "points",
    history
      .map((f, i) => 2 * i + "," + (27 - (25 * f) / Math.max(...history, 60)))
      .join(" "),
  );
}
function error(e) {
  $("msg").hidden = false;
  $("msg").textContent = e.message || "Renderer unavailable";
}
async function boot() {
  $("scene").onchange = () => {
    location.hash =
      $("scene").value.toLowerCase() +
      (location.hash.includes("webgl2") ? "-webgl2" : "");
    location.reload();
  };
  if (location.hash.includes("mosaic")) {
    document.body.classList.add("mosaic");
    document.querySelector("footer span:nth-child(2)").textContent =
      "Drag to pan · Scroll to zoom";
    $("scene").value = "Mosaic";
    return mosaic(canvas, onStats);
  }
  const engine = await start(canvas, many ? field : laboratory, {
    onStats,
    webgpu: !location.hash.includes("webgl2"),
  });
  const scene = engine.scene;
  $("scene").value = scene.describe().name;
  $("path").hidden = !many;
  if (many) {
    $("category").textContent = "02 / INSTANCING";
    $("run").textContent = "⇄ Compare";
    $("detail").innerHTML =
      '<option value="24">576 objects</option><option value="48" selected>2,304 objects</option><option value="80">6,400 objects</option>';
    $("batch").onchange = () => {
      scene.batch($("batch").value === "yes");
      count();
    };
  }

  window.agPlus = { inspect: engine.inspect };
  $("backend").textContent = "●  " + engine.inspect().backend.toUpperCase();
  function count() {
    $("count").textContent = many
      ? scene.describe().objects.toLocaleString() +
        " · " +
        (scene.describe().instanced ? "INSTANCED" : "INDIVIDUAL")
      : scene.describe().triangles.toLocaleString() + " TRIS";
  }
  count();
  let busy = false,
    drag = null;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!busy && drag) {
      scene.rotate(e.clientX - drag.clientX, e.clientY - drag.clientY);
      drag = e;
    }
  };
  canvas.onwheel = (e) => {
    if (!busy) scene.zoom(Math.exp(e.deltaY * 0.001));
  };
  $("pause").onclick = () => {
    scene.pause(!scene.describe().paused);
    $("pause").textContent = scene.describe().paused ? "Play" : "Pause";
  };
  $("reset").onclick = () => scene.reset();
  $("wire").onclick = () => {
    scene.wireframe(!scene.describe().wire);
    $("wire").setAttribute("aria-pressed", scene.describe().wire);
  };
  $("in").onclick = () => scene.zoom(0.85);
  $("out").onclick = () => scene.zoom(1 / 0.85);
  $("settings").onclick = () => $("panel").showModal();
  $("scale").onchange = (e) => engine.setResolution(e.target.value);
  $("detail").onchange = (e) => {
    scene.density(+e.target.value);
    count();
  };
  $("run").onclick = async () => {
    busy = true;
    const controls = document.querySelectorAll(
      "nav button,header button,#scene",
    );
    controls.forEach((b) => (b.disabled = true));
    const before = engine.inspect();
    const state = before.scene;
    let timer;
    async function measure(label, duration) {
      const start = performance.now();
      function update() {
        const elapsed = performance.now() - start;
        $("msg").textContent =
          label +
          " · " +
          (elapsed < 2000
            ? "Warming up…"
            : Math.max(0, (duration + 2000 - elapsed) / 1000).toFixed(1) +
              " s");
      }
      update();
      timer = setInterval(update, 100);
      try {
        return await engine.benchmark(duration);
      } finally {
        clearInterval(timer);
      }
    }
    try {
      $("msg").hidden = false;
      $("table").replaceChildren();
      let report;
      if (many) {
        scene.pause(true);
        engine.setResolution(before.scale);
        const runs = [];
        for (const instanced of [false, true]) {
          scene.batch(instanced);
          count();
          runs.push(
            await measure(instanced ? "2/2 Instanced" : "1/2 Individual", 5000),
          );
        }
        const [a, b] = runs;
        if (a.width !== b.width || a.height !== b.height)
          throw Error("Resolution changed");
        const percent = 100 * (1 - b.drawCalls / a.drawCalls);
        $("title").textContent = percent.toFixed(1) + "% fewer draw calls";
        $("table").innerHTML =
          "<table><tr><th>Rendering</th><th>Calls</th><th>FPS</th><th>p95 ms</th></tr>" +
          runs
            .map(
              (r) =>
                "<tr><td>" +
                (r.scene.instanced ? "Instanced" : "Individual") +
                "</td><td>" +
                r.drawCalls +
                "</td><td>" +
                r.fps.toFixed(1) +
                "</td><td>" +
                r.p95Ms.toFixed(1) +
                "</td></tr>",
            )
            .join("") +
          "</table>";
        $("report").innerText =
          a.backend.toUpperCase() +
          " · " +
          a.width +
          " × " +
          a.height +
          " · " +
          state.objects.toLocaleString() +
          " objects\nSame camera, geometry and resolution.";
        report = { version: "10.0.0", drawCallReductionPercent: percent, runs };
      } else {
        scene.reset();
        scene.pause(false);
        const r = await measure("Trefoil", 10000);
        $("title").textContent = "Trefoil benchmark";
        $("report").innerText =
          r.backend.toUpperCase() +
          " · " +
          r.width +
          " × " +
          r.height +
          " · " +
          r.scene.triangles +
          " tris\n" +
          r.fps.toFixed(1) +
          " FPS average\n" +
          r.p95Ms.toFixed(2) +
          " ms 95th percentile";
        report = r;
      }
      $("msg").hidden = true;
      URL.revokeObjectURL($("save").href);
      $("save").href = URL.createObjectURL(
        new Blob([JSON.stringify(report, null, 2)], {
          type: "application/json",
        }),
      );
      $("result").showModal();
    } catch (e) {
      error(e);
      setTimeout(() => ($("msg").hidden = true), 3000);
    } finally {
      if (many) {
        scene.batch(state.instanced);
        engine.setResolution(before.mode);
        count();
      }
      scene.pause(state.paused);
      busy = false;
      controls.forEach((b) => (b.disabled = false));
    }
  };
}
boot().catch((e) => {
  console.error(e);
  error(Error("Renderer failed to start. Check graphics support."));
});
