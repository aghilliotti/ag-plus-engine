// Journey's map. Each row holds x, z, plateau elevation and yaw.
const islands = [
  [0, 22, 1.2, 0],
  [-25, -4, 1.65, 2],
  [25, -4, 1.5, 3],
  [0, -26, 2.3, 4],
  [-28, 24, 1.32, 5],
  [0, 0, 1.35, 1],
];
const { sin, cos, PI, abs } = Math;
const tau = 2 * PI;
const yaw = (a) => [0, sin(a / 2), 0, cos(a / 2)];
const turn = (a) => [0, 0, sin(a / 2), cos(a / 2)];
const sectors = 48,
  step = tau / sectors;
const shore = Array.from({ length: sectors }, (_, i) => {
  const a = i * step;
  const r = 10.14 + 0.45 * cos(3 * a) + 0.31 * sin(7 * a) + 0.17 * cos(11 * a);
  return [r * cos(a), r * sin(a)];
});
// Homothetic rings allow exact piecewise-linear collision even in a bay.
// In the wedge between a and b, solve point = u*a + v*b. u+v is its radius.
function radius(x, z) {
  const i = (Math.floor(Math.atan2(z, x) / step) + sectors) % sectors;
  const a = shore[i],
    b = shore[(i + 1) % sectors];
  return (x * (b[1] - a[1]) + z * (a[0] - b[0])) / (a[0] * b[1] - a[1] * b[0]);
}
const rings = [
  [0, 1],
  [0.853, 1],
  [0.896, 0.86],
  [0.957, 0.19],
  [1, 0],
  [1.04, -0.17],
];
export function heightAt(x, z) {
  for (const [cx, cz, h, angle] of islands) {
    const dx = x - cx,
      dz = z - cz;
    if (abs(dx) > 11.1 || abs(dz) > 11.1) continue;
    const r = radius(
      dx * cos(angle) - dz * sin(angle),
      dz * cos(angle) + dx * sin(angle),
    );
    if (r >= 1) continue;
    for (let i = 1; i < rings.length; i++) {
      const [outer, top] = rings[i];
      if (r <= outer) {
        const [inner, bottom] = rings[i - 1];
        return h * (bottom + ((top - bottom) * (r - inner)) / (outer - inner));
      }
    }
  }
  return 0;
}

export function stageOptions(quality = "standard") {
  const high = quality === "high";
  if (quality === "lite") {
    // Retain the animated key light and the emissive sky, but skip the
    // volumetric pass and local lights. Brighter fill protects night travel.
    return {
      lite: true,
      background: [0.056, 0.268, 0.753],
      sun: [-0.4, 0.76, -0.35],
      sunIntensity: 0.12,
      ambient: 0.28,
      lights: [
        {
          type: "directional",
          direction: [0.48, -0.83, 0.25],
          intensity: 2.8,
          color: [1, 0.91, 0.74],
        },
      ],
    };
  }
  return {
    background: [0.056, 0.268, 0.753],
    sun: [-0.4, 0.76, -0.35],
    sunIntensity: 0.12,
    ambient: 0.236,
    lights: [
      {
        type: "directional",
        direction: [0.48, -0.83, 0.25],
        intensity: 2.8,
        color: [1, 0.91, 0.74],
      },
      {
        type: "point",
        range: 8,
        color: [1, 0.68, 0.2],
        intensity: 0,
        position: [0, 0, 0],
      },
      ...[-3, 3].map((x) => ({
        type: "point",
        range: 6.5,
        color: [1, 0.43, 0.072],
        intensity: 0,
        position: [x, 3.7, 22],
      })),
    ],
    atmosphere: {
      density: 0.009,
      color: [0.055, 0.184, 0.375],
      strength: 0.046,
      steps: high ? 6 : 2,
      heightFalloff: 0.06,
      maxDistance: 150,
    },
    ...(high
      ? {
          shadows: true,
          shadowSize: 2048,
          hdr: {
            bloom: 0.11,
            threshold: 1.05,
            saturation: 1.07,
            vignette: 0.12,
          },
          reflection: {
            height: 0,
            scale: 0.375,
            strength: 0.66,
            roughness: 0.3,
            distortion: 0.13,
            tolerance: 0.095,
            clipBias: 0.07,
          },
        }
      : {}),
  };
}

// AG+ derives flat face normals in the fragment shader. Reuse vertices
// within each connected patch without smoothing any edges or changing
// triangle order. Non-indexed patches still accept raw coordinate triples.
function faces() {
  const positions = [],
    indices = [];
  function vertex(p) {
    if (typeof p === "number") return p;
    positions.push(...p);
    return positions.length / 3 - 1;
  }
  return {
    vertex,
    tri(a, b, c) {
      indices.push(vertex(a), vertex(b), vertex(c));
    },
    quad(a, b, c, d) {
      const i = vertex(a),
        j = vertex(b),
        k = vertex(c),
        l = vertex(d);
      indices.push(i, j, k, k, l, i);
    },
    finish() {
      const Index = positions.length / 3 > 65535 ? Uint32Array : Uint16Array;
      return {
        positions: new Float32Array(positions),
        indices: new Index(indices),
      };
    },
  };
}
function at(p, r, y) {
  return [p[0] * r, y, p[1] * r];
}
function band(inner, outer, y0, y1, broken = false) {
  const mesh = faces();
  for (let i = 0; i < sectors; i++) {
    if (broken && sin(i * 2.5) > 0.56) continue;
    const a = shore[i],
      b = shore[(i + 1) % sectors];
    if (!inner) mesh.tri([0, y0, 0], at(b, outer, y1), at(a, outer, y1));
    else {
      const p = at(a, inner, y0),
        q = at(b, inner, y0),
        r = at(b, outer, y1),
        s = at(a, outer, y1);
      // Keep the CPU terrain panels expanded for direct triangle access.
      if (y0 !== y1) {
        mesh.tri(p, q, r);
        mesh.tri(r, s, p);
      } else mesh.quad(p, q, r, s);
    }
  }
  return mesh.finish();
}
function randomStream(seed = 9265) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function lathe(profile, sides = 7) {
  const mesh = faces();
  const rows = profile.map(([y, r, x = 0]) =>
    Array.from({ length: sides + 1 }, (_, i) =>
      mesh.vertex([
        x + r * cos((i * tau) / sides),
        y,
        r * sin((i * tau) / sides),
      ]),
    ),
  );
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < sides; i++) {
      const a = rows[j - 1],
        b = rows[j];
      mesh.quad(a[i], b[i], b[i + 1], a[i + 1]);
    }
  const [top, , offset] = profile.at(-1);
  const center = mesh.vertex([offset ?? 0, top, 0]);
  for (let i = 0; i < sides; i++)
    mesh.tri(center, rows.at(-1)[i + 1], rows.at(-1)[i]);
  return mesh.finish();
}
// Arched leaf blades with a central fold and a staggered pair of notches.
function plume(offset) {
  const mesh = faces();
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + offset,
      length = 1.72 + 0.35 * cos(i + offset);
    const vertices = new Map();
    function p(u, side) {
      const key = u + side * 2;
      if (vertices.has(key)) return vertices.get(key);
      const w = side * 0.38 * sin(PI * u),
        r = length * u;
      const id = mesh.vertex([
        r * cos(a) - w * sin(a),
        1.07 * sin(u * 2.72) - u * (offset + 0.2) - 0.41 * abs(w),
        r * sin(a) + w * cos(a),
      ]);
      vertices.set(key, id);
      return id;
    }
    for (let j = 0; j < 5; j++) {
      const u = j * 0.2,
        v = u + 0.2;
      for (const s of [-1, 1]) {
        const edge = v - (j === 2 ? 0.07 : 0);
        if (j === 0) mesh.tri(p(0, 0), p(v, s), p(v, 0));
        else if (j === 4) mesh.tri(p(u, 0), p(u, s), p(1, 0));
        else mesh.quad(p(u, 0), p(u, s), p(edge, s), p(v, 0));
      }
    }
  }
  return mesh.finish();
}
const paint = (color, roughness = 0.84, emissive = [0, 0, 0]) => ({
  color,
  roughness,
  emissive,
  doubleSided: true,
});

// The shoreline, collision and landmarks never depend on the stream. Each
// load builds only four local meshes. Seeding by island keeps revisits stable.
const reserve = 128 * 1024;
const petals = [
  [1, 0.68, 0.06],
  [1, 0.15, 0.11],
  [0.08, 0.69, 1],
  [0.7, 0.23, 1],
  [1, 0.29, 0.52],
  [1, 0.53, 0.14],
];
function habitats(scene, AG) {
  const chunks = islands.map(([x, z, , seed]) => ({
    id: "habitat-" + seed,
    center: [x, 0, z],
    radius: 11,
    bytes: reserve,
  }));
  const sites = new Map(chunks.map(({ id }, i) => [id, islands[i]]));
  return new AG.WorldStream(scene, {
    chunks,
    maxChunks: 3,
    maxBytes: 3 * reserve,
    concurrency: 1,
    loadDistance: 9,
    unloadDistance: 13,
    async load({ id }, signal) {
      // A teleport can supersede this load before the first triangle exists.
      await Promise.resolve();
      signal.throwIfAborted();
      return meadow(sites.get(id));
    },
  });
}

function meadow([cx, cz, h, angle]) {
  const grassSeed = randomStream(9265 + angle * 911);
  const sprigs = [faces(), faces()];
  for (let i = 0; i < 205; i++) {
    const a = grassSeed() * tau,
      r = 2 + Math.sqrt(grassSeed()) * 5.54;
    const px = cos(a) * r,
      pz = sin(a) * r;
    for (let j = 0; j < 5; j++) {
      const x = px + grassSeed() * 0.35,
        z = pz + grassSeed() * 0.22;
      const height = ((0.035 + grassSeed() * 0.11) * r) / 7;
      sprigs[j % 2].tri(
        [x, h, z],
        [x + 0.069, h, z + 0.03],
        [x + 0.085, h + height, z],
      );
    }
  }

  const bloom = faces(),
    ivory = faces();
  // Give each island a distinct species color. Place clusters outside the
  // inner puzzle area. All flower heads share one draw per color.
  for (let i = 0; i < 30; i++) {
    const a = grassSeed() * tau,
      r = 4.2 + grassSeed() * 2.96;
    for (let j = 0; j < 3; j++) {
      const x = r * cos(a) + 0.28 * cos((j * tau) / 3),
        z = r * sin(a) + 0.28 * sin((j * tau) / 3);
      const y = h + 0.16 + grassSeed() * 0.16;
      sprigs[0].tri([x - 0.023, h, z], [x + 0.023, h, z], [x, y, z]);
      const point = (b, d, lift) => [x + d * cos(b), y + lift, z + d * sin(b)];
      const core = bloom.vertex([x, y, z]);
      const pollen = ivory.vertex([x, y + 0.059, z]);
      for (let k = 0; k < 5; k++) {
        const b = a + (k * tau) / 5;
        bloom.quad(
          core,
          point(b - 0.49, 0.077, 0.026),
          point(b, 0.127, 0.055),
          point(b + 0.49, 0.077, 0.026),
        );
        ivory.tri(
          pollen,
          point(b, 0.047, 0.024),
          point(b + tau / 5, 0.047, 0.024),
        );
      }
    }
  }
  // Fit the points of each starfish to the actual sloping beach, avoiding
  // floating decals on the steeper northern island.
  for (let i = 0; i < 18; i++) {
    const a = ((i + grassSeed()) * tau) / 18;
    const r = 0.972 / radius(cos(a + angle), sin(a + angle));
    const x = r * cos(a),
      z = r * sin(a);
    const center = bloom.vertex([x, heightAt(cx + x, cz + z) + 0.069, z]);
    function tip(k) {
      const u = a + (k * tau) / 10,
        d = k % 2 ? 0.062 : 0.193;
      const px = x + d * cos(u),
        pz = z + d * sin(u);
      return [px, heightAt(cx + px, cz + pz) + 0.012, pz];
    }
    let previous = bloom.vertex(tip(0));
    for (let k = 1; k <= 10; k++) {
      const current = bloom.vertex(tip(k));
      bloom.tri(center, previous, current);
      previous = current;
    }
  }
  let bytes = 0;
  function node(id, source, color) {
    const mesh = source.finish();
    bytes += mesh.positions.byteLength + mesh.indices.byteLength;
    return { id, mesh, material: paint(color) };
  }
  const nodes = [
    node("blades", sprigs[0], [0.075, 0.252, 0.04]),
    node("tips", sprigs[1], [0.44, 0.68, 0.086]),
    node("petals", bloom, petals[angle]),
    node("pollen", ivory, [1, 0.94, 0.69]),
  ];
  return { nodes, bytes };
}

// Two crossing wave trains. Dispersion uses the deep-water relation
// omega² = g * |k|. Update only the indexed vertices at a fixed cadence.
// Water remains below the shoreline and above the distant ocean floor.
function swell(high, clock, lite) {
  const n = high ? 97 : lite ? 33 : 65;
  const positions = new Float32Array(n * n * 3);
  const indices = new Uint16Array((n - 1) * (n - 1) * 6);
  const mesh = { revision: 0, positions, indices };
  if (high) mesh.normals = new Float32Array(positions.length);
  for (let i = 0, k = 0; i < n * n; i++) {
    const col = i % n,
      row = Math.floor(i / n);
    positions[i * 3] = (128 * col) / (n - 1) - 64;
    positions[i * 3 + 2] = (128 * row) / (n - 1) - 64;
    if (col === n - 1 || row === n - 1) continue;
    indices.set([i, i + n, i + n + 1, i + n + 1, i + 1, i], k);
    k += 6;
  }
  const a = Math.sqrt(9.81 * Math.hypot(0.87, 0.59)),
    b = Math.sqrt(9.81 * Math.hypot(-0.56, 1.25));
  // sin(x + z) and cos(x + z) use separable column and row phases.
  // Preserve double precision up to the final Float32 mesh assignment.
  const phase = new Float64Array(4 * n);
  for (let i = 0; i < n; i++) {
    const x = positions[i * 3];
    phase[4 * i] = sin(0.87 * x);
    phase[4 * i + 1] = cos(0.87 * x);
    phase[4 * i + 2] = sin(-0.56 * x);
    phase[4 * i + 3] = cos(-0.56 * x);
  }
  const rate = high ? 30 : lite ? 10 : 20;
  let previous = -1,
    previousMode;
  const sample = new Float32Array(4);
  function advance(t, mode) {
    const tick = Math.floor(t * rate);
    if (tick === previous && mode === previousMode) return;
    previous = tick;
    previousMode = mode;
    const time = tick / rate,
      scale = 0.68 + 0.29 * clock(time, mode, sample)[1];
    for (let row = 0, i = 0; row < n; row++) {
      const z = positions[i + 2];
      const p = 0.59 * z - a * time,
        q = 1.25 * z - b * time;
      const sp = sin(p),
        cp = cos(p),
        sq = sin(q),
        cq = cos(q);
      for (let j = 0; j < phase.length; j += 4, i += 3) {
        const sx = phase[j],
          cx = phase[j + 1],
          sy = phase[j + 2],
          cy = phase[j + 3];
        positions[i + 1] =
          -0.05 +
          scale * (0.03 * (sx * cp + cx * sp) + 0.019 * (sy * cq + cy * sq));
        if (high) {
          const u = 0.03 * scale * (cx * cp - sx * sp),
            v = 0.019 * scale * (cy * cq - sy * sq);
          const dx = 0.87 * u - 0.56 * v,
            dz = 0.59 * u + 1.25 * v;
          const inv = 1 / Math.sqrt(1 + dx * dx + dz * dz);
          mesh.normals[i] = -dx * inv;
          mesh.normals[i + 1] = inv;
          mesh.normals[i + 2] = -dz * inv;
        }
      }
    }
    mesh.revision++;
  }
  return { mesh, advance, rate };
}

export function createWorld(scene, AG = globalThis.AGPlus, options) {
  const lite = options?.lite === true;
  const rand = randomStream();
  const clock = AG.createWeatherCycle({ period: 168 });
  const weather = new Float32Array(4);
  const bindings = [];
  let serial = 0;
  function add(
    mesh,
    material,
    position = [0, 0, 0],
    scale = [1, 1, 1],
    rotation,
    parent,
  ) {
    const id = "journey-world-" + serial++;
    scene.add({
      id,
      mesh,
      material,
      position,
      scale,
      ...(rotation ? { rotation } : {}),
      ...(parent ? { parent } : {}),
    });
    return id;
  }
  function motion(id, sample) {
    const write = scene.bindTransform(id);
    bindings.push((t, x, z) => sample(write, t, x, z));
  }
  const rock = lathe([
    [-0.28, 0.84],
    [0.19, 1],
    [0.81, 0.69, 0.09],
    [1, 0.08, 0.15],
  ]);
  const stone = paint([0.064, 0.12, 0.142]);
  const pale = paint([0.175, 0.27, 0.252]);
  const surf = paint([0.56, 0.91, 0.85], 0.48);
  const sand = paint([0.91, 0.61, 0.308]);
  const lawn = paint([0.126, 0.379, 0.035]);
  const meadow = paint([0.316, 0.535, 0.068]);
  const soil = [lawn, meadow, sand, sand, sand];
  const trunk = lathe(
    [
      [-0.32, 0.22],
      [0.8, 0.162, 0.22],
      [1.7, 0.13, 0.37],
      [2.8, 0.11, 0.32],
      [3.1, 0.15, 0.27],
    ],
    6,
  );
  const bark = paint([0.24, 0.102, 0.041]);
  const leaves = [plume(0), plume(0.63)];
  const greens = [paint([0.19, 0.54, 0.038]), paint([0.022, 0.284, 0.088])];
  const flower = paint([1, 0.082, 0.027], 0.65, [0.14, 0.014, 0.001]);
  const coconut = paint([0.61, 0.28, 0.029]);
  const pebble = AG.sphereGeometry(1, 6);
  const shade = paint([0.072, 0.247, 0.048]);
  const ringMeshes = rings
    .slice(1)
    .map(([r, y], i) => band(rings[i][0], r, rings[i][1], y));
  const shallows = band(0.96, 1.117, 0.008, 0.008);
  const reef = paint([0.006, 0.497, 0.378], 0.34);
  const foam = band(0.996, 1.016, 0.038, 0.038);
  const crest = band(1, 1.009, 0.044, 0.044, true);
  const hillside = [
    lawn,
    paint([0.153, 0.324, 0.061]),
    paint([0.096, 0.342, 0.091]),
    paint([0.093, 0.296, 0.107]),
    paint([0.283, 0.392, 0.049]),
    paint([0.153, 0.42, 0.058]),
  ];
  const shadow = paint([0.035, 0.1, 0.01]);
  const patch = faces();
  for (let j = 0; j < 13; j++) {
    const a = (tau * j) / 13,
      b = a + tau / 13;
    patch.tri([0, 0, 0], [cos(b), 0, sin(b)], [cos(a), 0, sin(a)]);
  }
  const ellipse = patch.finish();
  for (const [x, z, h, a] of islands) {
    soil[0] = hillside[a];
    const q = yaw(a);
    for (const [i, m] of ringMeshes.entries())
      add(m, soil[i], [x, 0, z], [1, h, 1], q);
    add(shallows, reef, [x, 0, z], [1, 1, 1], q);
    add(foam, surf, [x, 0, z], [1, 1, 1], q);
    const tide = add(crest, surf, [x, 0, z], [1, 1, 1], q);
    motion(tide, (write, t) => {
      const s = 1.041 + 0.024 * sin(t * 1.8 + a);
      write(undefined, undefined, [s, 1, s]);
    });
    for (let j = 0; j < 24; j++) {
      const angle = (j * tau) / 24 + 0.12 * rand();
      const r = 8.2 + 0.64 * rand(),
        px = x + cos(angle) * r,
        pz = z + sin(angle) * r;
      const y = heightAt(px, pz);
      const scale = 0.38 + 0.58 * rand();
      if (j % 3 === 1 && abs(cos(angle)) > 0.56) {
        const s = 0.66 + 0.68 * rand();
        // Keep the palm inside the grass line, with overlapping contact
        // shade at the base. Reserve the approach to each landmark.
        const sx = x + cos(angle) * 7.63,
          sz = z + sin(angle) * 7.63;
        add(
          ellipse,
          shade,
          [sx - 0.38 * cos(angle), h + 0.011, sz - 0.38 * sin(angle)],
          [0.62, 1, 0.86],
          yaw(-angle),
        );
        add(ellipse, shadow, [sx, h + 0.018, sz], [0.23, 1, 0.33], yaw(-angle));
        const tree = add(
          trunk,
          bark,
          [sx, h - 0.08, sz],
          [s, s, s],
          yaw(-angle),
        );
        const crown = add(
          leaves[0],
          greens[0],
          [0.27, 3.03, 0],
          [1, 1, 1],
          undefined,
          tree,
        );
        add(leaves[1], greens[1], [0, -0.04, 0], [1, 1, 1], undefined, crown);
        motion(crown, (write, t) =>
          write(
            undefined,
            turn((0.045 + 0.105 * weather[0]) * sin(t * 2.1 + px)),
          ),
        );
        if (lite) continue;
        for (let k = 0; k < 3; k++)
          add(
            pebble,
            coconut,
            [0.27 + 0.17 * cos(2.1 * k), 2.86, 0.17 * sin(2.1 * k)],
            [0.15, 0.21, 0.15],
            undefined,
            tree,
          );
      }
      if (j % 3 === 0) {
        add(
          rock,
          j % 2 ? stone : pale,
          [px, y - 0.12, pz],
          [scale * 1.26, scale, scale * 0.87],
          yaw(angle),
        );
        continue;
      }
      add(
        leaves[0],
        greens[j % 2],
        [px, y, pz],
        [scale * 0.52, scale * 0.86, scale * 0.52],
        yaw(angle),
      );
      if (!lite && j % 2 === 1)
        add(pebble, flower, [px, y + scale * 0.61, pz], [0.17, 0.24, 0.17]);
    }
    // Scatter tiny meadow vignettes outside the usable square.
    for (let j = 0; j < 9; j++) {
      const a = rand() * tau,
        px = x + cos(a) * 6.86,
        pz = z + sin(a) * 6.86;
      if ((lite && j % 3 !== 0) || Math.max(abs(px - x), abs(pz - z)) < 5.9)
        continue;
      add(ellipse, shade, [px, h + 0.009, pz], [0.66, 1, 0.37]);
      add(leaves[0], greens[j % 2], [px, h, pz], [0.25, 0.43, 0.25], yaw(j));
      for (let k = 0; k < 3; k++)
        add(
          pebble,
          k === 0 ? flower : coconut,
          [px + 0.23 * cos(k * 2), h + 0.23, pz + 0.23 * sin(k * 2)],
          [0.085, 0.134, 0.085],
        );
    }
  }

  // Bake diffuse bounce once, before adding the animated ocean. Retain only
  // the stable island shells and the beach rocks as irradiance occluders.
  const high = Boolean(options?.reflection);
  let bake;
  if (high) {
    const volume = AG.createIrradianceVolume({
      size: [28, 6, 28],
      min: [-42, -2, -42],
      max: [42, 10, 42],
      intensity: 0.48,
      normalBias: 0.88,
    });
    const staticMeshes = new Set([...ringMeshes, rock]);
    bake = volume.update(scene, {
      lights: [options.lights[0]],
      iterations: 3,
      occluders: ({ mesh }) => staticMeshes.has(mesh),
    });
    options.irradiance = volume;
  }
  const sea = swell(high, clock, lite);
  const water = paint([0.001, 0.148, 0.258], 0.214);
  add(sea.mesh, water);
  const deep = faces();
  deep.quad(
    [-180, -0.11, -180],
    [-180, -0.11, 180],
    [180, -0.11, 180],
    [180, -0.11, -180],
  );
  add(deep.finish(), water);
  const glint = paint([0.25, 0.61, 0.73], 0.38);
  for (let k = 0; k < 4; k++) {
    const spark = faces();
    for (let i = 0; i < 230; i++) {
      const x = 104 * (rand() - 0.5),
        z = 104 * (rand() - 0.5),
        w = 0.08 + 0.62 * rand();
      spark.tri([x - w, 0, z], [x, 0, z + 0.062], [x + w, 0, z - 0.021]);
    }
    motion(add(spark.finish(), glint), (write, t) =>
      write([
        0.52 * sin(0.84 * t + k),
        -0.033 + 0.042 * cos(1.6 * t + k * 1.5),
        0,
      ]),
    );
  }
  // Misty basalt towers outside the navigable sea.
  // A cooler fill separates the distant stacks where Lite omits mist.
  const basalt = lite
    ? paint([0.035, 0.105, 0.18], 0.84, [0.008, 0.034, 0.086])
    : paint([0.034, 0.091, 0.141]);
  const moss = paint([0.058, 0.218, 0.104]);
  for (let j = 0; j < 31; j++) {
    const a = (j * tau) / 31,
      r = 66 + rand() * 29;
    const x = r * cos(a),
      z = r * sin(a),
      h = 4 + rand() ** 2 * 25;
    for (let k = 0; k < 3; k++) {
      if (lite && k > 0) continue;
      const s = h * (1 - k * 0.23);
      add(
        rock,
        k === 1 ? moss : basalt,
        [x + k * 4, 0, z + k * 2],
        [5.4, s, 6.7],
        yaw(j + k),
      );
    }
  }
  const cloud = paint([0.87, 0.86, 0.81], 1, [0.27, 0.276, 0.335]);
  for (let i = 0; i < 18; i++) {
    const x = 102 * cos((i * tau) / 18),
      z = 102 * sin((i * tau) / 18),
      y = 9 + rand() * 15;
    const w = 8 + rand() * 11;
    const id = add(pebble, cloud, [x, y, z], [w, 2.9, 7]);
    for (let j = 0; j < (lite ? 2 : 4); j++)
      add(
        pebble,
        cloud,
        [j * 0.36 - 0.56, 0.1 + rand() * 0.52, 0.19],
        [0.43, 0.75 + rand(), 0.84],
        undefined,
        id,
      );
    motion(id, (write, t) =>
      write(
        [x + (9 + weather[0] * 6) * sin(i + t * 0.036), y - 5 * weather[0], z],
        undefined,
        [w * (0.83 + 0.69 * weather[0]), 2 + 2.17 * weather[0], 7],
      ),
    );
  }
  // Terns circle above the channels. The wings beat more deeply in gusts.
  const wing = faces();
  wing.tri([0, 0, -0.23], [0.4, 0.11, -0.02], [0, 0, 0.16]);
  wing.tri([0.4, 0.11, -0.02], [0.88, -0.02, 0.31], [0, 0, 0.16]);
  const feather = wing.finish();
  const port = {
    ...feather,
    positions: feather.positions.map((v, i) => (i % 3 === 0 ? -v : v)),
  };
  const white = paint([0.93, 0.87, 0.72]);
  for (let i = 0; i < (lite ? 4 : 16); i++) {
    const cx = 12.4 * (i % 2 ? 1 : -1),
      cz = 14 * (i % 4 < 2 ? 1 : -1) - 4;
    const bird = add(pebble, white, [0, 0, 0], [0.112, 0.098, 0.31]);
    motion(bird, (write, t) => {
      const a = t * 0.35 + i * 3.57;
      write(
        [cx + 6 * cos(a), 4.7 + sin(t * 0.76 + i) + i * 0.18, cz + 6 * sin(a)],
        yaw(-a),
      );
    });
    for (const sign of [-1, 1]) {
      const id = add(sign < 0 ? port : feather, white);
      motion(id, (write, t) => {
        const a = t * 0.35 + i * 3.57,
          beat =
            (0.22 + 0.14 * weather[0]) *
            sin(t * 8.4 + i + 0.23 * weather[1] * sin(t * 2));
        // Compose yaw with local flap on each side of the fuselage.
        const u = -a * 0.5,
          v = sign * beat * 0.5;
        write(
          [
            cx + 6 * cos(a),
            4.7 + sin(t * 0.76 + i) + i * 0.18,
            cz + 6 * sin(a),
          ],
          [sin(u) * sin(v), sin(u) * cos(v), cos(u) * sin(v), cos(u) * cos(v)],
        );
      });
    }
  }
  // A second, low storm shelf builds along the northern horizon.
  const raincloud = paint([0.112, 0.182, 0.325], 1, [0.032, 0.063, 0.121]);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 14,
      z = -68 - 13 * rand(),
      y = 8 + rand() * 13;
    const id = add(pebble, raincloud);
    motion(id, (write, t) => {
      const f = weather[1];
      write(
        [x + 11 * sin(t * 0.05 + i), y + 62 * (1 - f / 0.84) ** 2, z],
        undefined,
        [17, 7, 11],
      );
    });
  }
  // Wind-blown sheets are deterministic functions of time. One batched
  // curtain per depth layer, with identical transforms on replay.
  const drops = paint([0.38, 0.66, 0.83], 0.7, [0.19, 0.29, 0.4]);
  for (let i = 0; i < 4; i++) {
    const sheet = faces();
    for (let j = 0; j < 136; j++) {
      const x = rand() * 38 - 19,
        z = rand() * 34 - 24,
        y = rand() * 15;
      sheet.tri([x, y, z], [x + 0.034, y, z], [x - 0.18, y + 0.61, z]);
    }
    const id = add(sheet.finish(), drops);
    motion(id, (write, t, x, z) => {
      const phase = (((t * 0.93 + i * 0.25) % 1) + 1) % 1;
      write(
        [x + phase * 4, weather[1] > 0.035 ? 8 - 16 * phase : -32, z],
        undefined,
        [1, 0.3 + weather[1], 1],
      );
    });
  }
  // Keep the sky in the distance as the player crosses the ocean. A shallow
  // cylinder leaves open sky above it so it cannot cover the sunlight.
  const sky = faces();
  for (let i = 0; i < 32; i++) {
    const p = (j, h) => [
      139 * cos((j * tau) / 32),
      h,
      139 * sin((j * tau) / 32),
    ];
    sky.quad(p(i, -2), p(i + 1, -2), p(i + 1, 66), p(i, 66));
  }
  const skyMesh = sky.finish();
  skyMesh.normals = skyMesh.positions.map((_, i) => (i % 3 === 1 ? -1 : 0));
  const skyId = add(skyMesh, paint([0, 0, 0]));
  const moveSky = scene.bindTransform(skyId);
  const stars = faces();
  const starSeed = randomStream();
  for (let i = 0; i < 130; i++) {
    const x = (starSeed() - 0.5) * 236,
      y = starSeed() * 26 + 4,
      z = -95;
    const w = 0.055 + starSeed() * 0.115;
    stars.quad([x - w, y, z], [x, y - w, z], [x + w, y, z], [x, y + w, z]);
  }
  const fireflies = faces();
  for (let i = 0; i < 48; i++) {
    const a = starSeed() * tau,
      r = 3 + starSeed() * 4.4;
    const x = cos(a) * r,
      z = sin(a) * r,
      y = starSeed() * 1.65 + 0.27;
    fireflies.quad(
      [x - 0.032, y, z],
      [x, y - 0.05, z],
      [x + 0.032, y, z],
      [x, y + 0.05, z],
    );
  }
  const embers = fireflies.finish();
  const glow = paint([1, 0.8, 0.15], 1, [2.2, 1.6, 0.18]);
  const starfield = scene.bindTransform(
    add(stars.finish(), paint([1, 1, 0.95], 1, [1, 0.9, 0.55])),
  );
  const swarms = islands.map(() => scene.bindTransform(add(embers, glow)));
  let lastSky = -1;
  function evening(t, x, z) {
    // Warm twilight on either side of the cool, moonlit interval.
    const elevation = cos((t * tau) / 252);
    const light = Math.max(0, Math.min(1, elevation * 1.3 + 0.61));
    const sunset = 4 * light * (1 - light);
    const step = Math.round(light * 48);
    const skyKey = step + 64 * Math.round(weather[1] * 10);
    moveSky([x, 0, z]);
    if (skyKey !== lastSky) {
      const rain = Math.round(weather[1] * 10) / 10;
      const f = step / 48,
        warm = 4 * f * (1 - f);
      scene.set(skyId, {
        material: paint([0, 0, 0], 1, [
          0.003 + 0.014 * f + 0.63 * warm,
          0.006 + 0.166 * f + 0.048 * warm,
          0.028 + (0.79 - 0.62 * rain) * f + 0.048 * warm,
        ]),
      });
      lastSky = skyKey;
    }
    const visible = Math.max(0, 1 - 2 * light);
    starfield([x, -40 * (1 - visible), z]);
    for (const [i, write] of swarms.entries()) {
      const [cx, cz, h] = islands[i];
      write(
        [cx, h + 0.17 * sin(t * 1.3 + i) - 2.5 * (1 - visible), cz],
        yaw(i + t * 0.082),
      );
    }
    return [light, sunset];
  }
  const [sun, star, ...lamps] = options?.lights?.slice(0, 4) ?? [];
  const stream = lite ? null : habitats(scene, AG);
  function update(
    t,
    position,
    mode = "cycle",
    reducedMotion = false,
    carryingStar = false,
  ) {
    if (reducedMotion) {
      t = 0;
      mode = "clear";
    }
    const x = position.x ?? position[0],
      z = position.z ?? position[2];
    stream?.update([x, 0, z]);
    clock(t, mode, weather);
    const [light, sunset] = evening(t, x, z);
    sea.advance(t, mode);
    const daylight = weather[3] * light;
    if (high)
      options.irradiance.setIntensity((0.48 * Math.round(daylight * 16)) / 16);
    if (star) {
      star.position[0] = x;
      star.position[1] = (position.y ?? position[1] ?? heightAt(x, z)) + 2.55;
      star.position[2] = z;
      star.intensity = carryingStar ? 7 + 13 * (1 - daylight) : 0;
      for (const lamp of lamps) lamp.intensity = 2 + 13 * (1 - daylight);
    }
    if (sun) {
      sun.intensity = (0.134 + 3.12 * light) * weather[3] ** 2;
      const orbit = (t * tau) / 252;
      sun.direction[0] = 0.36 * cos(orbit) - 0.76 * sin(orbit);
      sun.direction[1] = -0.3 - 0.63 * Math.abs(cos(orbit));
      sun.direction[2] = 0.34;
      sun.color[0] =
        (0.42 + 0.58 * light + 1.2 * sunset) * (1 - 0.36 * weather[1]);
      sun.color[1] = 0.73 + 0.18 * light - 0.31 * sunset;
      sun.color[2] =
        0.74 + 0.26 * weather[0] - 0.57 * sunset + 0.44 * (1 - light);
    }
    for (const run of bindings) run(t, x, z);
    return weather;
  }
  update(0, [0, 0, 22]);
  return { update, height: heightAt, stream, bake };
}
