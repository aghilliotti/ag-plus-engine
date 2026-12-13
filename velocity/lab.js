import { instrument, summarize, downloadTrace } from "./profiler.js";
const $ = (id) => document.getElementById(id);
const { Scene, sphereGeometry, boxGeometry, createStage, createGPUStage } =
  AGPlus;
const scene = new Scene(),
  unit = boxGeometry(1, 1, 1),
  orb = sphereGeometry(1, 32);
const basalt = [0.05, 0.084, 0.13, 0.18].map((g) => ({
  color: [0.014, g, g * 1.12],
  roughness: 0.52,
  metallic: 0.15,
}));
const brass = {
  color: [0.94, 0.42, 0.12],
  metallic: 0.58,
  roughness: 0.34,
  emissive: [0.07, 0.022, 0.005],
};
const glow = { color: [1, 0.42, 0.11], emissive: [3.9, 1.4, 0.25] };
const jade = { color: [0.015, 0.18, 0.19], metallic: 0.54, roughness: 0.23 };
let n = 0;
function add(mesh, material, position, scale, rotation) {
  const id = String(n++);
  scene.add({
    id,
    mesh,
    material,
    position,
    scale,
    rotation: rotation ?? [0, 0, 0, 1],
  });
  return id;
}
for (let x = -25; x <= 25; x++)
  for (let z = -24; z <= 24; z++) {
    const r = Math.hypot(x, z),
      h =
        1 +
        Math.sin(r * 0.56) * 0.5 +
        Math.cos(x * 1.4 + z * 0.4) * 0.12 +
        Math.max(0, r - 8) * (0.22 + 0.13 * Math.cos(x * 0.4));
    add(
      unit,
      basalt[Math.floor((1 + Math.cos(r * 0.51 + x * 0.14)) * 1.99)],
      [x * 0.59, h / 2 - 2.5, z * 0.59],
      [0.565, h, 0.565],
    );
    if (r > 7 && (x * x + z * 7) % 23 === 0)
      add(unit, glow, [x * 0.59, h - 2.49, z * 0.59], [0.14, 0.025, 0.14]);
  }
add(orb, glow, [0, 1, 0], [0.85, 0.85, 0.85]);
for (let j = 0; j < 4; j++) {
  const r = 1.36 + j * 0.385,
    tilt = j * 0.78 + 0.25,
    c = Math.cos(tilt),
    s = Math.sin(tilt);
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60,
      b = Math.sin(a),
      d = Math.cos(a);
    add(
      unit,
      i % 12 === 0 ? glow : j === 1 ? jade : brass,
      [r * d, 1 + r * b * c, r * b * s],
      [i % 10 === 0 ? 0.22 : 0.075, r * 0.048, 0.085],
      [
        Math.sin(tilt / 2) * Math.cos(a / 2),
        -Math.sin(tilt / 2) * Math.sin(a / 2),
        Math.cos(tilt / 2) * Math.sin(a / 2),
        Math.cos(tilt / 2) * Math.cos(a / 2),
      ],
    );
  }
}
const moons = Array.from({ length: 7 }, (_, i) =>
  scene.bindTransform(
    add(orb, i % 2 ? brass : jade, [0, 1, 0], [0.18, 0.18, 0.18]),
  ),
);
function pose(frame) {
  const t = (frame * Math.PI) / 120;
  moons.forEach((move, i) => {
    const a = t + (i * 2 * Math.PI) / moons.length;
    move([3.1 * Math.cos(a), 1 + Math.sin(a) * 0.82, 3.1 * Math.sin(a)]);
  });
  const yaw = 0.48 * Math.sin(t);
  return {
    eye: [9 * Math.sin(yaw), 3.4 + Math.cos(t), 9 * Math.cos(yaw)],
    target: [0, 0.65, 0],
    fov: 0.86,
  };
}
let generation = 0,
  profile,
  running = false,
  worker = 0,
  report;
function update() {
  const frames = profile.trace.read(),
    f = frames.at(-1);
  if (!f) return;
  const summary = summarize(frames);
  $("hz").textContent = summary.fps?.toFixed(1) ?? "—";
  for (const key of ["interval", "submit", "gpu"])
    $(key).textContent = summary[key]
      ? summary[key].p95.toFixed(1) + " ms"
      : "—";
  $("instances").textContent = f.instances.toLocaleString();
  $("uploads").textContent =
    (summary.totalUploaded / 1048576).toFixed(2) + " MiB";
  $("memory").textContent = (f.hdrBytes / 1048576).toFixed(1) + " MiB";
  const plot = $("plot"),
    w = (plot.width = plot.clientWidth * 2),
    h = (plot.height = 220),
    ctx = plot.getContext("2d");
  const max =
    Math.ceil(
      Math.max(
        20,
        ...["interval", "submit", "gpu"].map((k) => summary[k]?.max ?? 0),
      ) / 10,
    ) * 10;
  $("scale").textContent = " · 0–" + max + " ms";
  ctx.fillStyle = "#344144";
  for (let i = 0; i < 5; i++) ctx.fillRect(0, (i * (h - 1)) / 4, w, 1);
  for (const [key, color] of [
    ["intervalMs", "#86e3cb"],
    ["submitMs", "#ffb369"],
    ["gpuMs", "#bbacfe"],
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    let pen = false;
    frames.forEach((f, i) => {
      if (f[key] === null) {
        pen = false;
        return;
      }
      ctx[pen ? "lineTo" : "moveTo"]((w * i) / 239, h - (h * f[key]) / max);
      pen = true;
    });
    ctx.stroke();
  }
}
function finish(text) {
  generation++;
  running = false;
  cancelAnimationFrame(worker);
  $("state").textContent = text;
  $("size").disabled = $("api").disabled = false;
  $("run").textContent = "Run trace";
  $("run").disabled = !profile;
  $("save").disabled = !report;
}
function clear() {
  report = null;
  for (const key of [
    "hz",
    "interval",
    "submit",
    "gpu",
    "instances",
    "uploads",
    "memory",
    "scale",
  ])
    $(key).textContent = "—";
  $("plot").width = $("plot").width;
}
async function load() {
  profile?.stage.dispose();
  profile = null;
  clear();
  for (const id of ["size", "api", "run", "save"]) $(id).disabled = true;
  $("state").textContent = "Preparing renderer…";
  const canvas = $("view").cloneNode(false);
  $("view").replaceWith(canvas);
  canvas.width = +$("size").value;
  canvas.height = (canvas.width * 9) / 16;
  const api = $("api").value;
  try {
    const options = {
      background: [0.018, 0.049, 0.062],
      sun: [0.6, 0.7, 0.25],
      ambient: 0.34,
      hdr: { taa: true, bloom: 0.26, exposure: 1.1 },
    };
    const stage =
      api === "webgpu"
        ? await createGPUStage(canvas, { ...options, timestamps: true })
        : createStage(canvas, options);
    profile = instrument(stage, canvas, api);
    stage.draw(scene, pose(0));
    finish("Ready · 240 draws");
  } catch (e) {
    profile?.stage.dispose();
    profile = null;
    finish(e.message);
  }
}
$("api").onchange = $("size").onchange = load;
$("save").onclick = () => downloadTrace(report);
$("run").onclick = () => {
  if (running) return finish("Cancelled · no result saved");
  clear();
  profile.trace.reset();
  profile.stage.resetHistory();
  running = true;
  $("run").textContent = "Cancel";
  $("size").disabled = $("api").disabled = $("save").disabled = true;
  const token = ++generation;
  let index = -24;
  $("state").textContent = "Warming up…";
  async function draw() {
    if (!running) return;
    try {
      const stats = profile.stage.draw(scene, pose(index));
      if (stats.contextLost || profile.stage.lost)
        throw Error("Graphics context lost");
      if (++index === 0) profile.trace.reset();
      if (index % 12 === 0) {
        $("state").textContent =
          index <= 0 ? "Warming up…" : index + " / 240 draws";
        if (index > 0) update();
      }
      if (index === 240) {
        if (profile.stage.timestamps) {
          $("state").textContent = "Collecting GPU samples…";
          await profile.flush();
          if (token !== generation) return;
          if (profile.stage.lost) throw Error("Graphics context lost");
          update();
        }
        report = profile.report("Orrery v1");
        if (report.frames.length !== 240) throw Error("Incomplete run");
        const samples = report.summary.gpu?.samples ?? 0;
        return finish("Complete · 240 draws · " + samples + " GPU samples");
      }
      worker = requestAnimationFrame(draw);
    } catch (e) {
      report = null;
      finish(e.message);
    }
  }
  worker = requestAnimationFrame(draw);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running) finish("Interrupted · keep this tab visible");
});
load();
