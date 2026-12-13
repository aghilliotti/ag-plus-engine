// LUX uses only the public AG+ native bundle. All scene geometry is local.
(async function () {
  const { Scene, createStage, createGPUStage, createIrradianceVolume } = AGPlus;
  const $ = (id) => document.getElementById(id),
    query = new URLSearchParams(location.search);
  const test = query.has("test"),
    reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const scene = new Scene(),
    { apertureIds } = buildVault(AGPlus, scene);
  const { sin, cos, PI } = Math;
  let canvas = document.querySelector("canvas"),
    stage,
    software = query.get("renderer") === "cpu",
    gpu = query.get("renderer") === "webgpu",
    hdr = true;
  let paused = test || reduced,
    full = !query.has("flat"),
    busy = false,
    stats,
    stamp = 0,
    clock = 0,
    moves = 0,
    solved = false,
    travel = 0,
    goalTravel = 0,
    yaw = 0,
    pitch = 0,
    zoom = 0;
  const zrot = (t) => [0, 0, sin(t / 2), cos(t / 2)];
  const centers = [
    [-2.7, 1.7, 0.6],
    [0, 3.18, -8],
    [2.7, 1.7, 0.6],
  ];
  const colors = [
      [0.025, 0.65, 1],
      [0.23, 1, 0.63],
      [0.92, 0.09, 0.3],
    ],
    amber = [1, 0.44, 0.055];
  const gold = {
    color: [1, 0.52, 0.125],
    roughness: 0.21,
    metallic: 0.8,
    emissive: [0.21, 0.07, 0.012],
    doubleSided: true,
  };
  const scale = (c, v) => c.map((x) => x * v);
  function shape(build) {
    const p = [],
      i = [];
    const tri = (a, b, c) => {
      const t = p.length / 3;
      p.push(...a, ...b, ...c);
      i.push(t, t + 1, t + 2);
    };
    const quad = (a, b, c, d) => {
      tri(a, b, c);
      tri(a, c, d);
    };
    build(tri, quad);
    return { positions: new Float32Array(p), indices: new Uint16Array(i) };
  }
  function polar(a, r, z) {
    return [r * sin(a), r * cos(a), z];
  }
  const bezel = shape((tri, quad) => {
    for (let i = 0; i < 96; i++) {
      const a = (i * PI) / 48,
        b = a + PI / 48;
      for (const r of [0.704, 0.808]) {
        const outline = [
          [r - 0.018, -0.024],
          [r + 0.018, -0.024],
          [r + 0.023, 0.013],
          [r, 0.034],
          [r - 0.023, 0.013],
          [r - 0.018, -0.024],
        ];
        for (let j = 0; j < 5; j++)
          quad(
            polar(a, ...outline[j]),
            polar(b, ...outline[j]),
            polar(b, ...outline[j + 1]),
            polar(a, ...outline[j + 1]),
          );
      }
      if (i % 2 === 0)
        tri(
          polar(a - 0.023, 0.793, 0.032),
          polar(a + 0.023, 0.793, 0.032),
          polar(a, i % 8 === 0 ? 0.677 : 0.73, 0.052),
        );
    }
    tri([0, 0.837, 0.05], [-0.118, 1.03, 0.03], [0.118, 1.03, 0.03]);
  });
  const dial = shape((tri, quad) => {
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5,
        b = a + PI / 5;
      const l = polar(a, i % 2 ? 0.33 : 0.43, 0.08),
        r = polar(b, i % 2 ? 0.43 : 0.33, 0.08);
      tri(l, r, [0, 0, 0.49]);
      tri(r, l, [0, 0, -0.37]);
      quad(l, r, polar(b, 0.52, 0.02), polar(a, 0.52, 0.02));
    }
  });
  const arrow = shape((tri) => {
    for (const sign of [1, -1]) {
      tri([0, 0.69, 0.56], [sign * 0.128, 0.288, 0.55], [0, 0.36, 0.59]);
      tri([0, 0.36, 0.59], [sign * 0.128, 0.288, 0.55], [0, -0.15, 0.52]);
    }
  });
  const lightMat = (c) => ({
    color: c,
    metallic: 0.4,
    roughness: 0.21,
    emissive: scale(c, 0.14),
    doubleSided: true,
  });
  const needleMat = (c) => ({
    color: c,
    emissive: scale(c, 4.8),
    doubleSided: true,
  });
  const initial = [1, 3, 2],
    turns = initial.slice(),
    angles = turns.map((n) => (n * PI) / 2);
  const lights = [];
  const volume = createIrradianceVolume({
    size: [32, 22, 50],
    min: [-8, -1.5, -14],
    max: [8, 10, 11],
    intensity: 1.25,
  });
  const buttons = centers.map((p, i) => {
    const id = "lens" + i;
    scene.add({
      id,
      position: p,
      mesh: bezel,
      material: gold,
      scale: i === 1 ? [1.28, 1.28, 1.28] : [1, 1, 1],
    });
    scene.add({
      id: "jewel" + i,
      parent: id,
      mesh: dial,
      material: lightMat(colors[i]),
    });
    scene.add({
      id: "arrow" + i,
      parent: id,
      mesh: arrow,
      material: needleMat(colors[i]),
      rotation: zrot(-angles[i]),
    });
    lights.push({
      type: "point",
      position: [p[0], p[1] - 0.32, p[2] - 0.75],
      color: colors[i],
      intensity: 8,
      range: 5,
    });
    const el = document.createElement("button");
    el.setAttribute(
      "aria-label",
      "Turn " + ["left", "center", "right"][i] + " lens (" + (i + 1) + ")",
    );
    el.innerHTML =
      '<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M20 0 26 18 20 14 14 18Z"/><path d="M20 12V35" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="22" r="4" stroke="currentColor" fill="#16151c" stroke-width="1.5"/></svg>';
    el.setAttribute(
      "aria-label",
      ["Left", "Center", "Right"][i] +
        " lens points " +
        ["up", "right", "down", "left"][turns[i] % 4] +
        ". Turn lens " +
        (i + 1),
    );
    el.style.color = ["#7ce5ff", "#87ffcb", "#ff9eae"][i];
    el.firstChild.style.transform = "rotate(" + turns[i] * 90 + "deg)";
    el.onclick = () => turn(i);
    $("controls").append(el);
    return el;
  });
  for (const s of [-1, 1])
    for (const z of [-11, -6, -1, 4, 9])
      lights.push({
        type: "point",
        position: [s * 4.14, 2.16, z + 0.14],
        color: [1, 0.38, 0.09],
        intensity: 3.8,
        range: 4,
      });
  const sun = [0.45, 0.64, -1];
  let grid = volume.update(scene, {
    lights: [
      ...lights,
      {
        type: "directional",
        direction: scale(sun, -1),
        color: [1, 0.78, 0.55],
        intensity: 1.5,
      },
    ],
    iterations: 6,
    occluders: ({ id }) =>
      !id.startsWith("lens") &&
      !id.startsWith("jewel") &&
      !id.startsWith("arrow"),
  });
  let seed = 42;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dust = shape((tri) => {
    for (let i = 0; i < 980; i++) {
      const x = random() * 12 - 6,
        y = random() * 10,
        z = random() * 18 - 11,
        r = 0.002 + random() ** 4 * 0.014;
      tri([x - r, y, z], [x + r, y, z], [x, y + 2.4 * r, z]);
    }
  });
  scene.add({
    id: "air",
    mesh: dust,
    material: {
      color: [1, 0.7, 0.24],
      emissive: [2.3, 1.48, 0.56],
      opacity: 0.66,
      alphaMode: "BLEND",
      doubleSided: true,
    },
  });
  const quality = matchMedia("(pointer:coarse)").matches ? "mobile" : "desktop";
  function resize() {
    const ratio = Math.min(
      devicePixelRatio || 1,
      Math.sqrt(
        (software ? 420000 : quality === "mobile" ? 670000 : 1640000) /
          (innerWidth * innerHeight),
      ),
    );
    canvas.width = Math.max(1, Math.round(innerWidth * ratio));
    canvas.height = Math.max(1, Math.round(innerHeight * ratio));
  }
  let timer;
  function notice(msg) {
    clearTimeout(timer);
    $("note").hidden = false;
    $("note").textContent = msg;
    timer = setTimeout(() => ($("note").hidden = true), 3200);
  }
  async function start() {
    busy = true;
    stage?.dispose();
    if (stage) {
      const old = canvas;
      canvas = old.cloneNode();
      old.replaceWith(canvas);
    }
    resize();
    const options = {
      sun,
      ambient: 0.115,
      sunIntensity: 2,
      lights,
      shadows: true,
      background: [4.5, 3.4, 1.95],
      hdr: hdr ? { taa: true, bloom: 0.38, threshold: 0.62, levels: 5 } : false,
      ...(full
        ? {
            irradiance: volume,
            atmosphere: {
              density: 0.034,
              color: [0.062, 0.106, 0.162],
              sunColor: [1, 0.72, 0.41],
              strength: 0.56,
              anisotropy: 0.53,
              heightFalloff: 0.069,
              steps: quality === "mobile" ? 8 : 16,
              maxDistance: 45,
            },
          }
        : {}),
    };
    try {
      if (software) {
        paused = true;
        gpu = hdr = false;
        $("motion").hidden = true;
        clearTimeout(timer);
        $("note").hidden = true;
        stage = AGSoftware.createSoftwareStage(canvas, {
          sun,
          lights,
          background: options.background,
          sunIntensity: 1.7,
          ambient: 0.21,
          ...(full
            ? {
                irradiance: volume,
                haze: 0.014,
                hazeColor: [0.091, 0.15, 0.24],
              }
            : {}),
        });
      } else
        stage = gpu
          ? await createGPUStage(canvas, options)
          : createStage(canvas, options);
    } catch (e) {
      if (software) throw e;
      const old = canvas;
      canvas = old.cloneNode();
      old.replaceWith(canvas);
      stage = null;
      if (gpu) {
        gpu = false;
        notice("Switched to WebGL 2");
      } else if (hdr) hdr = false;
      else software = true;
      return start();
    }
    if (gpu) {
      const active = stage;
      stage.whenLost.then(() => {
        if (active === stage && !busy) {
          gpu = false;
          start().catch(fail);
        }
      });
    }
    $("detail").textContent =
      "AG+ Engine    /    " +
      (software ? "CPU preview" : gpu ? "WebGPU" : "WebGL 2") +
      (hdr ? "    ·    HDR" : "");
    $("compare").textContent = software
      ? full
        ? "CPU · Bounce on"
        : "CPU · Bounce off"
      : full
        ? "Full lighting"
        : "Direct only";
    if (software)
      $("compare").title =
        "CPU preview with simplified shading. Toggle indirect light and haze (L).";
    $("compare").setAttribute("aria-pressed", String(full));
    $("status").hidden = true;
    busy = false;
    refresh();
  }
  let lastWheel,
    budget = 8,
    view;
  function refresh() {
    budget = software ? 1 : 8;
  }
  function draw(dt) {
    if (busy || !stage) return;
    if (!paused) clock += dt;
    const ease = reduced || paused ? 1 : 1 - Math.exp(-dt * 11);
    travel +=
      (goalTravel - travel) *
      (paused || reduced ? 1 : 1 - Math.exp(-dt * 1.35));
    const finish = solved ? (reduced ? 0 : travel * 0.52) : 0;
    const aspect = canvas.width / canvas.height;
    const z = 10 - Math.min(12, Math.max(-1.2, zoom + travel));
    const eye = [
      yaw * 0.72 + sin(clock * 0.21) * 0.26,
      2.18 + pitch * 0.38 + cos(clock * 0.34) * 0.058 + finish * 0.14,
      z,
    ];
    view = {
      eye,
      target: [
        yaw * 2.1,
        3.12 + pitch + finish * 0.38 + (aspect < 0.9 ? -1.8 : 0),
        -6 - Math.max(0, 10 - z) * 0.5,
      ],
      fov: Math.min(1.64, Math.max(0.84, 2 * Math.atan(0.435 / aspect))),
      near: 0.11,
      far: 60,
    };
    for (let i = 0; i < 3; i++) {
      const target = (turns[i] * PI) / 2;
      if (angles[i] === target) continue;
      angles[i] =
        Math.abs(target - angles[i]) < 0.0001
          ? target
          : angles[i] + (target - angles[i]) * ease;
      scene.set("arrow" + i, { rotation: zrot(-angles[i]) });
    }
    if (!paused)
      scene.set("air", {
        position: [
          0.38 * sin(clock * 0.27),
          0.38 * sin(clock * 0.31),
          0.22 * cos(clock * 0.15),
        ],
      });
    const wheel = clock * 0.017 + travel * 0.55 + moves * 0.088;
    if (lastWheel !== wheel) {
      for (const id of apertureIds) scene.set(id, { rotation: zrot(wheel) });
      lastWheel = wheel;
    }
    stats = stage.draw(scene, view);
    if (stats.contextLost) $("status").hidden = false;
    else $("status").hidden = true;
  }
  let audio;
  function chime(i) {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      for (const n of solved ? [0, 1, 2, 3] : [i]) {
        const osc = audio.createOscillator(),
          gain = audio.createGain(),
          t = audio.currentTime + (solved ? n * 0.145 : 0);
        osc.frequency.value = [293.66, 369.99, 440, 587.33][n];
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.048, t + 0.016);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + 1.46);
      }
    } catch {}
  }
  function update() {
    const aligned = turns.filter((x) => !(x % 4)).length;
    solved = aligned === 3;
    for (let i = 0; i < 3; i++) {
      const locked = !(turns[i] % 4),
        c = locked ? amber : colors[i];
      buttons[i].classList.toggle("done", locked);
      buttons[i].style.color = locked
        ? "#ffdf8b"
        : ["#7ce5ff", "#87ffcb", "#ff9eae"][i];
      buttons[i].firstChild.style.transform =
        "rotate(" + turns[i] * 90 + "deg)";
      buttons[i].disabled = solved;
      buttons[i].setAttribute(
        "aria-label",
        ["Left", "Center", "Right"][i] +
          " lens points " +
          ["up", "right", "down", "left"][turns[i] % 4] +
          ". Turn lens " +
          (i + 1),
      );
      lights[i].color = c;
      lights[i].intensity = locked ? 21 : 8;
      scene.set("jewel" + i, { material: lightMat(c) });
      scene.set("arrow" + i, { material: needleMat(c) });
    }
    $("count").textContent = solved
      ? "Vault open · " + moves + " turns"
      : aligned + " / 3 aligned";
    $("title").textContent = solved ? "The vault awakens" : "The Sun Vault";
    $("instructions").textContent = solved
      ? "Drag to explore. Scroll or pinch to move."
      : "Point all three needles up. Neighbors turn together.";
    $("hint").hidden = solved;
    $("reset").textContent = solved ? "Play again" : "Reset";
    goalTravel = solved ? 8.2 : 0;
    if (solved) zoom = yaw = pitch = 0;
    grid = volume.update(scene, {
      lights: [
        ...lights,
        {
          type: "directional",
          direction: scale(sun, -1),
          color: [1, 0.78, 0.55],
          intensity: 1.5,
        },
      ],
      iterations: 6,
      reuseGeometry: true,
    });
    stage?.resetHistory?.();
    refresh();
  }
  function turn(i) {
    if (busy || solved) return;
    for (let j = 0; j < 3; j++) if (Math.abs(i - j) <= 1) turns[j]++;
    moves++;
    update();
    chime(i);
  }
  function reset() {
    moves = 0;
    goalTravel = zoom = pitch = yaw = travel = 0;
    for (let i = 0; i < 3; i++) turns[i] = initial[i];
    update();
  }
  function hint() {
    const [a, b, c] = turns;
    const counts = [c - b, b - a - c, a - b].map((x) => ((x % 4) + 4) % 4);
    const i = counts.findIndex((n) => n > 0);
    if (i >= 0)
      notice(
        "Turn the " +
          ["left", "center", "right"][i] +
          " lens " +
          ["", "once", "twice", "three times"][counts[i]] +
          ".",
      );
  }
  function syncPause() {
    $("motion").textContent = paused ? "Play" : "Pause";
    $("motion").setAttribute(
      "aria-label",
      paused ? "Play motion" : "Pause motion",
    );
    refresh();
  }
  $("motion").onclick = () => {
    paused = !paused;
    syncPause();
  };
  $("reset").onclick = reset;
  $("hint").onclick = hint;
  $("compare").onclick = () => {
    if (!busy) {
      full = !full;
      start().catch(fail);
    }
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const pointers = new Map();
  let pinch, tap;
  function gap() {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  addEventListener("pointerdown", (e) => {
    if (e.target !== canvas) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tap = pointers.size === 1 ? [e.clientX, e.clientY] : null;
    if (pointers.size === 2) pinch = gap();
  });
  addEventListener("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (tap && Math.hypot(p.x - tap[0], p.y - tap[1]) > 6) tap = null;
    if (pointers.size === 2) {
      const d = gap();
      zoom = clamp(zoom + (d - pinch) * 0.032, -1, 12);
      pinch = d;
    } else if (!tap) {
      yaw = clamp(yaw - dx * 0.013, -3, 3);
      pitch = clamp(pitch + dy * 0.025, -2, 6);
    }
    refresh();
  });
  addEventListener("pointerup", (e) => {
    if (!pointers.delete(e.pointerId) || !tap || !view || solved) return;
    tap = null;
    const ray = AGPlus.cameraRay(
      view,
      canvas.width / canvas.height,
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
    const p = ray.origin,
      d = ray.direction;
    for (let i = 0; i < 3; i++) {
      const [x, y, z] = centers[i],
        f = (z - p[2]) / d[2];
      if (
        f > 0 &&
        Math.hypot(p[0] + f * d[0] - x, p[1] + f * d[1] - y) <
          1.17 * (i === 1 ? 1.28 : 1)
      ) {
        turn(i);
        break;
      }
    }
  });
  addEventListener("pointercancel", (e) => {
    pointers.delete(e.pointerId);
    tap = null;
  });
  addEventListener(
    "wheel",
    (e) => {
      zoom = clamp(zoom - e.deltaY * 0.009, -1.15, 12);
      refresh();
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (/^[123]$/.test(e.key)) turn(+e.key - 1);
    if (e.key.toLowerCase() === "r") reset();
    if (e.key.toLowerCase() === "l") $("compare").click();
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      zoom = clamp(zoom + (e.key === "ArrowUp" ? 1 : -1), -1, 12);
      refresh();
    }
  });
  addEventListener("resize", () => {
    resize();
    refresh();
  });
  addEventListener("webglcontextrestored", refresh, true);
  function fail(e) {
    $("status").textContent =
      "The vault could not draw this frame. Reload to try again.";
    $("status").hidden = false;
    console.error(e);
  }
  function frame(now) {
    const dt = Math.min(0.07, (now - stamp) * 0.001);
    stamp = now;
    if (!paused || budget > 0) {
      budget--;
      try {
        draw(dt);
      } catch (e) {
        fail(e);
        return;
      }
    }
    requestAnimationFrame(frame);
  }
  syncPause();
  await start();
  if (test)
    window.luxTest = {
      get state() {
        return {
          stats,
          grid,
          solved,
          moves,
          full,
          gpu,
          software,
          hdr,
          busy,
          budget,
          turns: turns.slice(),
          travel,
          view,
        };
      },
    };
  requestAnimationFrame(frame);
})().catch((e) => {
  document.getElementById("status").textContent =
    "The vault could not start. Check that your browser allows canvas graphics.";
  console.error(e);
});
