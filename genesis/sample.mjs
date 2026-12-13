// Sunwing. An original low-poly butterfly with three bones and two flight
// cycles. The generator and its output are covered by the repository MIT license.
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function sunwing() {
  const doc = {
    asset: { version: "2.0", generator: "AG+ Genesis · Sunwing" },
    scene: 0,
    scenes: [{ nodes: [0, 3] }],
    nodes: [
      { name: "Body", children: [1, 2] },
      { name: "Left hinge" },
      { name: "Right hinge" },
      { name: "Butterfly", mesh: 0, skin: 0 },
    ],
    skins: [{ joints: [0, 1, 2], skeleton: 0 }],
    bufferViews: [],
    accessors: [],
    materials: [
      ["Graphite", [0.016, 0.022, 0.048]],
      ["Marigold", [1, 0.43, 0.029]],
      ["Copper", [0.91, 0.16, 0.018]],
      ["Jade", [0.022, 0.71, 0.54]],
      ["Cream", [1, 0.95, 0.69]],
      ["Midnight", [0.038, 0.071, 0.151]],
    ].map(([name, color]) => ({
      name,
      doubleSided: true,
      pbrMetallicRoughness: {
        baseColorFactor: [...color, 1],
        roughnessFactor: 0.82,
        metallicFactor: 0,
      },
    })),
    meshes: [{ primitives: [] }],
    animations: [],
  };
  const binary = [];
  function accessor(values, type, width, integer = false, bounds = false) {
    const src = integer ? new Uint8Array(values) : new Float32Array(values);
    const bufferView =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: binary.length,
        byteLength: src.byteLength,
      }) - 1;
    binary.push(...new Uint8Array(src.buffer));
    while (binary.length % 4) binary.push(0);
    const spec = {
      bufferView,
      componentType: integer ? 5121 : 5126,
      type,
      count: src.length / width,
    };
    if (bounds) {
      const lanes = Array.from({ length: width }, (_, i) =>
        src.filter((x, j) => j % width === i),
      );
      spec.min = lanes.map((a) => Math.min(...a));
      spec.max = lanes.map((a) => Math.max(...a));
    }
    return doc.accessors.push(spec) - 1;
  }
  const streams = doc.materials.map(() => ({
    xyz: [],
    joints: [],
    weights: [],
    normals: [],
  }));
  function polygon(joint, color, depth, points) {
    const stream = streams[color];
    for (let j = 1; j < points.length - 1; j++) {
      const triangle = [points[0], points[j], points[j + 1]];
      const [[a, b], [c, d], [e, f]] = triangle;
      const sign = joint === 1 ? -1 : 1;
      if (((c - a) * (f - b) - (d - b) * (e - a)) * sign < 0)
        triangle.reverse();
      for (const [x, y] of triangle) {
        stream.xyz.push(x * sign, y, depth);
        stream.joints.push(joint, 0, 0, 0);
        stream.weights.push(1, 0, 0, 0);
        stream.normals.push(0, 0, 1);
      }
    }
  }
  function oval(joint, color, z, x, y, rx, ry, n = 12) {
    polygon(
      joint,
      color,
      z,
      Array.from({ length: n }, (_, i) => [
        x + rx * Math.cos((2 * Math.PI * i) / n),
        y + ry * Math.sin((2 * Math.PI * i) / n),
      ]),
    );
  }
  for (const j of [1, 2]) {
    const wing = (color, z, ...points) => polygon(j, color, z, points);
    wing(
      0,
      0,
      [0, 0.04],
      [0.2, 0.38],
      [0.8, 0.88],
      [1.17, 0.92],
      [1.12, 0.46],
      [0.96, 0.1],
      [0.55, -0.16],
      [0.1, -0.12],
    );
    wing(
      0,
      0,
      [0.01, 0.02],
      [0.55, -0.09],
      [0.86, -0.19],
      [0.8, -0.52],
      [0.46, -0.87],
      [0.27, -0.79],
      [0.04, -0.29],
    );
    wing(1, 0.008, [0.11, 0.18], [0.77, 0.74], [0.97, 0.74], [0.59, 0.29]);
    wing(
      2,
      0.008,
      [0.1, 0.12],
      [0.6, 0.24],
      [0.97, 0.65],
      [0.91, 0.35],
      [0.64, 0.13],
    );
    wing(
      1,
      0.008,
      [0.12, 0.074],
      [0.69, 0.08],
      [0.9, 0.26],
      [0.8, 0.08],
      [0.49, -0.045],
    );
    wing(2, 0.008, [0.11, -0.08], [0.45, -0.14], [0.64, -0.29], [0.27, -0.31]);
    wing(
      3,
      0.008,
      [0.12, -0.16],
      [0.24, -0.35],
      [0.58, -0.38],
      [0.4, -0.65],
      [0.24, -0.53],
    );
    oval(j, 5, 0.018, 0.412, -0.426, 0.11, 0.107);
    oval(j, 4, 0.023, 0.412, -0.426, 0.043, 0.043);
    for (const [x, y, r] of [
      [1.038, 0.72, 0.04],
      [1.036, 0.58, 0.033],
      [1.01, 0.443, 0.029],
      [0.943, 0.307, 0.02],
      [0.712, -0.35, 0.036],
      [0.65, -0.52, 0.033],
      [0.55, -0.62, 0.03],
      [0.47, -0.713, 0.027],
    ])
      oval(j, 4, 0.017, x, y, r, r, 8);
    const side = j === 1 ? -1 : 1;
    polygon(0, 0, 0.04, [
      [0.02 * side, 0.28],
      [0.17 * side, 0.56],
      [0.19 * side, 0.57],
      [0.044 * side, 0.28],
    ]);
    oval(0, 3, 0.05, 0.18 * side, 0.56, 0.022, 0.022);
  }
  oval(0, 0, 0.054, 0, -0.06, 0.078, 0.49);
  oval(0, 5, 0.066, 0, 0.06, 0.094, 0.19);
  oval(0, 0, 0.072, 0, 0.262, 0.084, 0.097);
  for (const side of [-1, 1])
    oval(0, 3, 0.079, 0.051 * side, 0.279, 0.018, 0.025);
  for (const [material, s] of streams.entries())
    doc.meshes[0].primitives.push({
      material,
      attributes: {
        POSITION: accessor(s.xyz, "VEC3", 3, false, true),
        NORMAL: accessor(s.normals, "VEC3", 3),
        JOINTS_0: accessor(s.joints, "VEC4", 4, true),
        WEIGHTS_0: accessor(s.weights, "VEC4", 4),
      },
    });
  function clip(name, duration, wings, roll, lift) {
    const input = accessor(
      wings.map((_, i) => (i * duration) / (wings.length - 1)),
      "SCALAR",
      1,
      false,
      true,
    );
    const anim = { name, samplers: [], channels: [] };
    function channel(node, path, values) {
      const output =
        path === "rotation"
          ? accessor(values.flat(), "VEC4", 4)
          : accessor(values.flat(), "VEC3", 3);
      const sampler =
        anim.samplers.push({ input, output, interpolation: "LINEAR" }) - 1;
      anim.channels.push({ sampler, target: { node, path } });
    }
    const quat = (a, axis) => [
      0,
      axis === 1 ? Math.sin(a / 2) : 0,
      axis === 2 ? Math.sin(a / 2) : 0,
      Math.cos(a / 2),
    ];
    channel(
      1,
      "rotation",
      wings.map((a) => quat(a, 1)),
    );
    channel(
      2,
      "rotation",
      wings.map((a) => quat(-a, 1)),
    );
    channel(
      0,
      "rotation",
      roll.map((a) => quat(a, 2)),
    );
    channel(
      0,
      "translation",
      lift.map((y) => [0, y, 0]),
    );
    doc.animations.push(anim);
  }
  clip(
    "Hover",
    1.1,
    [0, 0.58, 1.17, 0.4, -0.36, 0.58, 1.17, 0.4, 0],
    [0, 0.04, 0.1, 0.04, 0, -0.04, -0.1, -0.04, 0],
    [0, 0.06, 0.11, 0.03, -0.04, 0.02, 0.09, 0.04, 0],
  );
  clip(
    "Bank",
    2.4,
    [0, 0.31, 0.45, 0.31, 0, 0.31, 0.45, 0.31, 0],
    [0, 0.4, 0.7, 0.38, 0, -0.4, -0.7, -0.38, 0],
    [0, 0.14, 0.21, 0.14, 0, -0.14, -0.21, -0.14, 0],
  );
  doc.buffers = [{ byteLength: binary.length }];
  const json = new TextEncoder().encode(JSON.stringify(doc));
  const len = (json.length + 3) & ~3;
  const out = new Uint8Array(28 + len + binary.length);
  new Uint32Array(out.buffer, 0, 5).set([
    0x46546c67,
    2,
    out.length,
    len,
    0x4e4f534a,
  ]);
  out.fill(32, 20, 20 + len);
  out.set(json, 20);
  new Uint32Array(out.buffer, 20 + len, 2).set([binary.length, 0x004e4942]);
  out.set(binary, 28 + len);
  return out.buffer;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  writeFileSync(process.argv[2] ?? "Sunwing.glb", new Uint8Array(sunwing()));
