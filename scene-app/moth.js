// A small original articulated specimen. Build the same binary users can save.
function scales() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  const gradient = g.createLinearGradient(0, 0, 512, 0);
  for (const [x, v] of [
    [0, "#001826"],
    [0.23, "#2458ae"],
    [0.62, "#02efdd"],
    [0.78, "#005d86"],
    [0.86, "#f3b956"],
    [0.91, "#2b142d"],
    [1, "#080f21"],
  ])
    gradient.addColorStop(x, v);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 512, 512);
  let seed = 45;
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  for (let i = 0; i < 26000; i++) {
    g.fillStyle = random() < 0.5 ? "#ffffff2a" : "#00082045";
    g.fillRect(random() * 512, random() * 512, 4, 2);
  }
  for (let i = 0; i < 11; i++) {
    const y = 51.2 * i;
    g.lineWidth = 3;
    g.strokeStyle = "#021529bd";
    g.beginPath();
    g.moveTo(0, 256);
    g.bezierCurveTo(220, y, 340, y - 20, 512, y);
    g.stroke();
    g.fillStyle = "#ffefc2";
    g.beginPath();
    g.ellipse(475, y + 22, 5, 9, 0, 0, 7);
    g.fill();
  }
  for (const [r, color] of [
    [87, "#091c34"],
    [76, "#ffae49"],
    [62, "#300a3a"],
    [55, "#16638a"],
    [43, "#07072a"],
    [19, "#aceee0"],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(308, 195, r, 0, 7);
    g.fill();
  }
  return Uint8Array.from(atob(c.toDataURL().split(",")[1]), (ch) =>
    ch.charCodeAt(0),
  );
}
export function moth() {
  const doc = {
    asset: { version: "2.0", generator: "AG+ Workshop" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [
      { name: "Luna", children: [1, 2, 3] },
      { name: "Left" },
      { name: "Right" },
      { name: "Body", mesh: 0, skin: 0 },
    ],
    bufferViews: [],
    accessors: [],
    meshes: [{ primitives: [] }],
    images: [],
    textures: [{ source: 0 }],
    materials: [
      {
        name: "Scales",
        doubleSided: true,
        pbrMetallicRoughness: {
          baseColorTexture: { index: 0 },
          metallicFactor: 0.08,
          roughnessFactor: 0.46,
        },
      },
      {
        name: "Brass",
        doubleSided: true,
        pbrMetallicRoughness: {
          baseColorFactor: [1, 0.47, 0.12, 1],
          metallicFactor: 0.38,
          roughnessFactor: 0.37,
        },
      },
    ],
  };
  let length = 0;
  const blocks = [];
  function block(a) {
    blocks.push(new Uint8Array(a.buffer));
    const v =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: length,
        byteLength: a.byteLength,
      }) - 1;
    length = (length + a.byteLength + 3) & ~3;
    return v;
  }
  function acc(a, type, n, extra = {}, short = false) {
    return (
      doc.accessors.push({
        bufferView: block(short ? new Uint16Array(a) : new Float32Array(a)),
        componentType: short ? 5123 : 5126,
        type,
        count: a.length / n,
        ...extra,
      }) - 1
    );
  }
  doc.images.push({ mimeType: "image/png", bufferView: block(scales()) });
  function surface(material, build) {
    const points = [],
      uv = [],
      normal = [],
      joints = [],
      weights = [],
      indices = [];
    function patch(w, h, point) {
      const first = points.length / 3;
      for (let j = 0; j <= h; j++)
        for (let i = 0; i <= w; i++) {
          const u = i / w,
            v = j / h;
          const [x, y, z, nx, ny, nz, b] = point(u, v);
          points.push(x, y, z);
          uv.push(u, v);
          normal.push(nx, ny, nz);
          joints.push(b, 0, 0, 0);
          weights.push(1, 0, 0, 0);
          const k = first + j * (w + 1) + i;
          if (i < w && j < h)
            indices.push(k, k + 1, k + w + 1, k + 1, k + w + 2, k + w + 1);
        }
    }
    build(patch);
    const axis = [0, 1, 2].map((i) => points.filter((_, k) => k % 3 === i));
    doc.meshes[0].primitives.push({
      material,
      indices: acc(indices, "SCALAR", 1, {}, true),
      attributes: {
        POSITION: acc(points, "VEC3", 3, {
          min: axis.map((a) => Math.min(...a)),
          max: axis.map((a) => Math.max(...a)),
        }),
        NORMAL: acc(normal, "VEC3", 3),
        TEXCOORD_0: acc(uv, "VEC2", 2),
        JOINTS_0: acc(joints, "VEC4", 4, {}, true),
        WEIGHTS_0: acc(weights, "VEC4", 4),
      },
    });
  }
  const { sin, cos, PI } = Math;
  surface(0, (patch) => {
    for (const s of [-1, 1])
      for (const top of [true, false]) {
        patch(28, 60, (u, v) => {
          const a = top ? -0.1 + v * 1.31 : -1.34 + v * 1.27;
          const r =
            u *
            ((top ? 2.05 : 1.53) *
              sin(PI * v) ** 0.4 *
              (1 + 0.035 * cos(v * 36)) +
              (top ? 0.08 : 0.04));
          return [
            s * (0.04 + cos(a) * r),
            sin(a) * r + (top ? 0.04 : -0.09),
            -0.18 * r + 0.035 * sin(21 * v) * u * u + (top ? 0.09 : 0),
            0,
            0,
            1,
            s < 0 ? 1 : 2,
          ];
        });
      }
  });
  surface(1, (patch) => {
    function bead(x, y, z, r, h) {
      patch(16, 8, (u, v) => {
        const a = u * 2 * PI,
          b = PI * (v - 0.5),
          nx = cos(a) * cos(b),
          ny = sin(b),
          nz = sin(a) * cos(b);
        return [x + r * nx, y + h * ny, z + r * nz, nx, ny, nz, 0];
      });
    }
    for (let i = 0; i < 10; i++)
      bead(0, 0.24 - i * 0.116, 0.1, 0.108 - i * 0.006, 0.112);
    bead(0, 0.45, 0.13, 0.13, 0.12);
    for (const s of [-1, 1]) {
      for (let i = 1; i < 29; i++)
        bead(
          s * (0.06 + i * 0.012),
          0.51 + 0.42 * sin(i * 0.054),
          0.13,
          i === 28 ? 0.038 : 0.012,
          0.019,
        );
    }
  });
  const bind = Array(3)
    .fill([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
    .flat();
  doc.skins = [
    {
      joints: [0, 1, 2],
      skeleton: 0,
      inverseBindMatrices: acc(bind, "MAT4", 16),
    },
  ];
  const times = Array.from({ length: 33 }, (_, i) => i / 16);
  const input = acc(times, "SCALAR", 1, { min: [0], max: [2] });
  doc.animations = [
    {
      name: "Wingbeat",
      channels: [1, 2].map((node) => ({
        sampler: node - 1,
        target: { node, path: "rotation" },
      })),
      samplers: [1, -1].map((s) => ({
        input,
        output: acc(
          times.flatMap((t) => {
            const a = s * (0.21 + 0.38 * cos(t * 2 * PI));
            return [0, sin(a), 0, cos(a)];
          }),
          "VEC4",
          4,
        ),
      })),
    },
  ];
  doc.buffers = [{ byteLength: length }];
  const json = new TextEncoder().encode(JSON.stringify(doc)),
    len = (json.length + 3) & ~3;
  const buffer = new ArrayBuffer(28 + len + length),
    bytes = new Uint8Array(buffer);
  new Uint32Array(buffer, 0, 5).set([
    0x46546c67,
    2,
    buffer.byteLength,
    len,
    0x4e4f534a,
  ]);
  bytes.fill(32, 20, 20 + len);
  bytes.set(json, 20);
  new Uint32Array(buffer, 20 + len, 2).set([length, 0x004e4942]);
  blocks.forEach((b, i) =>
    bytes.set(b, 28 + len + doc.bufferViews[i].byteOffset),
  );
  return buffer;
}
