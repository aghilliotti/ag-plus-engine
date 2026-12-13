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
  // Each lens is built from a girdle, a faceted crown and an articulated
  // brass setting. The rotating needle sits in front of the table.
  const cuts = [0, 1, 2, 3].map((finish) =>
    shape((tri, quad) => {
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12,
          b = a + PI / 12,
          h = (a + b) * 0.5;
        const top = polar(a, 0.205, 0.37),
          next = polar(b, 0.205, 0.37);
        const low = polar(a, 0.484, 0.15),
          edge = polar(b, 0.484, 0.15);
        const facet = polar(h, i % 2 ? 0.397 : 0.349, 0.287);
        if (finish === 0) {
          tri(top, next, [0, 0, 0.416]);
          tri(low, edge, [0, 0, -0.34]);
          quad(low, edge, polar(b, 0.509, 0.047), polar(a, 0.509, 0.047));
        }
        if (finish === 1 + (i % 2)) tri(low, edge, facet);
        if (finish === 1 + ((i + 1) % 3)) tri(top, next, facet);
        if (finish === 1 + ((i + 2) % 3)) tri(top, low, facet);
        if (finish === 1 + (i % 3)) tri(next, edge, facet);
      }
    }),
  );
  const cage = shape((tri, quad) => {
    for (let i = 0; i < 96; i++) {
      const a = (i * PI) / 48,
        b = a + PI / 48;
      for (const [r, z] of [
        [0.518, 0.07],
        [0.562, 0.055],
        [0.675, 0.015],
      ]) {
        quad(
          polar(a, r - 0.009, z),
          polar(b, r - 0.009, z),
          polar(b, r + 0.008, z + 0.016),
          polar(a, r + 0.008, z + 0.016),
        );
        quad(
          polar(a, r + 0.008, z + 0.016),
          polar(b, r + 0.008, z + 0.016),
          polar(b, r + 0.018, z - 0.022),
          polar(a, r + 0.018, z - 0.022),
        );
      }
      if (i % 8 === 0) {
        const tip = polar(a, 0.41, 0.263);
        for (const j of [-1, 1]) {
          const edge = polar(a + j * 0.08, 0.55, 0.082);
          tri(polar(a, 0.56, 0.16), edge, tip);
          tri(polar(a, 0.56, 0.16), edge, polar(a, 0.693, 0.011));
        }
      }
    }
  });
  // Leave the large openings empty so direct sunlight still crosses the nave.
  // Small glass mosaics are attached to the rotating tracery.
  const panes = [
    [0.032, 0.42, 0.69],
    [0.053, 0.21, 0.46],
    [0.067, 0.61, 0.58],
    [1.65, 0.62, 0.115],
    [2.4, 1.34, 0.4],
  ];
  for (const [index, tint] of panes.entries()) {
    const mosaic = shape((tri, quad) => {
      for (let i = 0; i < 16; i++) {
        const axis = ((i + 0.5) * PI) / 8;
        const xy = (angle, r) => [r * cos(angle), r * sin(angle), -0.068];
        const x = 3.1 * cos(axis),
          y = 3.1 * sin(axis);
        for (let j = 0; j < 16; j++) {
          const a = (j * PI) / 8,
            b = a + PI / 8;
          const point = (t, r) => [x + r * cos(t), y + r * sin(t), -0.05];
          if (index === (i % 4 === 0 ? 3 : (i + (j % 2)) % 3))
            quad(
              point(a, 0.154),
              point(a, 0.422),
              point(b, 0.422),
              point(b, 0.154),
            );
          if (index === 4) tri([x, y, -0.048], point(a, 0.15), point(b, 0.15));
        }
        if (index === i % 3) {
          for (const side of [-1, 1]) {
            const points = [
              xy(axis, 1.14),
              xy(axis + side * 0.057, 1.72),
              xy(axis + side * 0.023, 2.37),
              xy(axis, 2.7),
            ];
            quad(...points);
          }
        }
        for (let j = 0; j < 6; j++) {
          const a = (i * PI) / 8 + (j * PI) / 48;
          if (index === (j % 3 === 0 ? 4 : (i + j) % 3))
            quad(
              xy(a + 0.003, 3.715),
              xy(a + 0.003, 3.802),
              xy(a + 0.061, 3.802),
              xy(a + 0.061, 3.715),
            );
        }
      }
    });
    scene.add({
      id: "enamel" + index,
      parent: "vault-wheel",
      mesh: mosaic,
      material: {
        color: scale(tint, 0.28),
        emissive: tint,
        roughness: 0.14,
        metallic: 0.38,
        doubleSided: true,
      },
    });
  }
  const arrow = shape((tri) => {
    for (const sign of [1, -1]) {
      tri([0, 0.69, 0.56], [sign * 0.128, 0.288, 0.55], [0, 0.36, 0.59]);
      tri([0, 0.36, 0.59], [sign * 0.128, 0.288, 0.55], [0, -0.15, 0.52]);
    }
  });
  const lightMat = (c, facet) => ({
    color: scale(c, [0.35, 0.62, 0.82, 0.31][facet]),
    metallic: [0.54, 0.25, 0.47, 0.68][facet],
    roughness: [0.12, 0.23, 0.16, 0.09][facet],
    emissive: scale(c, [0.043, 0.18, 0.55, 0.09][facet]),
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
    scene.add({ id: "lensCage" + i, parent: id, mesh: cage, material: gold });
    for (const [f, mesh] of cuts.entries())
      scene.add({
        id: "jewel" + i + "-" + f,
        parent: id,
        mesh,
        material: lightMat(colors[i], f),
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
  const mobile = matchMedia("(pointer:coarse)").matches;
  let ultra = query.get("quality") === "ultra";
  // Keep Ultra and captures fixed. Scale only live adaptive GPU frames.
  const pacing = AGPlus.createFrameGovernor?.({ minScale: 0.6 });
  function resize() {
    const ratio = Math.min(
      ultra ? Math.max(1.5, devicePixelRatio || 1) : devicePixelRatio || 1,
      Math.sqrt(
        (software ? 420000 : ultra ? 3686400 : mobile ? 870000 : 2340000) /
          (innerWidth * innerHeight),
      ),
    );
    const scale = ultra || software || test ? 1 : pacing?.scale ?? 1;
    canvas.width = Math.max(1, Math.round(innerWidth * ratio * scale));
    canvas.height = Math.max(1, Math.round(innerHeight * ratio * scale));
  }
  let timer;
  function notice(msg) {
    clearTimeout(timer);
    $("note").hidden = false;
    $("note").textContent = msg;
    timer = setTimeout(() => ($("note").hidden = true), 3200);
  }
  let mirror;
  async function start() {
    if (test) mirror = { captures: 0, reuses: 0, triangles: 0, draws: 0 };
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
      ambient: 0.13,
      sunIntensity: 2,
      lights,
      shadows: true,
      shadowSize: full && hdr ? (ultra ? 4096 : mobile ? 1024 : 2048) : 1024,
      ...(gpu && ultra ? { maxBytes: 448 * 1024 * 1024 } : {}),
      background: [4.5, 3.4, 1.95],
      hdr: hdr
        ? {
            taa: true,
            bloom: 0.25,
            threshold: 0.78,
            levels: 5,
            ...(full
              ? {
                  occlusion: 1.04,
                  sharpen: 0.22,
                  vignette: 0.18,
                  contrast: 1.08,
                  saturation: 1.07,
                }
              : {}),
          }
        : false,
      ...(full
        ? {
            irradiance: volume,
            reflection: hdr
              ? {
                  height: -0.004,
                  cache: true,
                  scale: ultra ? 1 : mobile ? 0.5 : 0.75,
                  strength: 0.76,
                  roughness: 0.34,
                  distortion: 0.125,
                  tolerance: 0.009,
                }
              : undefined,
            atmosphere: {
              density: 0.034,
              color: [0.062, 0.106, 0.162],
              sunColor: [1, 0.72, 0.41],
              strength: 0.56,
              anisotropy: 0.53,
              heightFalloff: 0.069,
              steps: ultra ? 32 : mobile ? 10 : 20,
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
      if (ultra && hdr) {
        ultra = false;
        notice("Restoring adaptive detail");
      } else if (gpu) {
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
    $("ultra").hidden = software || !hdr || !full;
    $("ultra").setAttribute("aria-pressed", String(ultra));
    $("detail").textContent =
      "AG+ Engine    /    " +
      (software ? "CPU preview" : gpu ? "WebGPU" : "WebGL 2") +
      (hdr ? (ultra ? "    ·    Ultra HDR" : "    ·    HDR") : "");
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
        (aspect < 0.9 ? 1.32 : 1.62) + pitch + finish * 0.55,
        -6 - Math.max(0, 10 - z) * 0.5,
      ],
      fov: Math.min(1.64, Math.max(1.005, 2 * Math.atan(0.435 / aspect))),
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
    if (test && stats.reflectionBytes) {
      if (stats.reflectionReused) mirror.reuses++;
      else mirror.captures++;
      mirror.triangles += stats.reflectionTriangles;
      mirror.draws += stats.reflectionDrawCalls;
    }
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
      for (let f = 0; f < cuts.length; f++)
        scene.set("jewel" + i + "-" + f, { material: lightMat(c, f) });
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
    pacing?.reset(pacing.scale);
    syncPause();
  };
  $("reset").onclick = reset;
  $("hint").onclick = hint;
  $("ultra").onclick = () => {
    if (busy || software || !hdr || !full) return;
    ultra = !ultra;
    notice(ultra ? "Ultra detail · 4K shadows" : "Adaptive detail");
    start().catch(fail);
  };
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
    if (e.key.toLowerCase() === "u") $("ultra").click();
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
    if (!test && !busy && !paused && !ultra && !software && pacing?.sample(now - stamp)) {
      resize();
      refresh();
    }
    const dt = Math.min(0.07, (now - stamp) * 0.001);
    stamp = now;
    if (!paused || budget > 0) {
      budget--;
      try {
        draw(dt);
      } catch (e) {
        if (ultra && !software) {
          ultra = false;
          notice(
            "Ultra exceeds this device’s limits. Restoring adaptive detail.",
          );
          start().catch(fail);
        } else {
          fail(e);
          return;
        }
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
          mirror,
          quality: ultra ? "ultra" : mobile ? "mobile" : "desktop",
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
