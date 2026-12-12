export const shapes = [
  "Box",
  "Ball",
  "Ring",
  "Prism",
  "Disc",
  "Diamond",
  "Light",
];
export const limit = 128;
export const clamp = (x, a, b) => Math.min(b, Math.max(x, a));
export function object(
  shape,
  name = shape,
  position = [0, 4, 0],
  scale = 1,
  color = "#ff804c",
  rotation = [0, 0, 0],
  glow = false,
) {
  return {
    shape,
    name,
    position,
    rotation,
    scale,
    color,
    glow,
    strength: 1,
    hidden: false,
  };
}
export function starter() {
  const o = object;
  const objects = [
    o("Diamond", "Keystone", [0, 4.65, 0], 1.8, "#335583", [0, 25, 0]),
    o("Ring", "Solar arc", [0, 4.65, 0], 3.22, "#ff773d", [0, 15, 0], true),
    o("Ring", "Equator", [0, 4.65, 0], 3.94, "#ffc283", [73, 0, 18], true),
    o("Ring", "Moon track", [0, 4.65, 0], 4.18, "#5a6f97", [73, 0, 18]),
    o("Ball", "Moon", [3.51, 5.85, -0.92], 0.42, "#fff6c8", [0, 0, 0], true),
    o("Light", "Amber key", [-2.8, 6, -2.5], 7, "#ff6427"),
    o("Light", "Ice rim", [2.1, 3.6, -1.3], 6, "#218ad9"),
    o("Disc", "Plinth", [0, 0.32, 0], 3.36, "#202d4a"),
    o("Disc", "Crown", [0, 0.8, 0], 2.3, "#293b58"),
    o("Ring", "Footlight", [0, 1.15, 0], 1.94, "#57ddff", [90, 0, 0], true),
  ];
  for (let i = 0; i < 6; i++) {
    const x = [-6, 6, -9, 9, -13, 13][i],
      y = [2.3, 1.4, 3.7, 3.15, 2.6, 2][i],
      z = 6 + Math.floor(i / 2) * 6;
    objects.push(
      o("Prism", "Pillar " + (i + 1), [x, y, z], y, "#273149", [0, i * 17, 0]),
    );
  }
  for (let i = 0; i < 4; i++)
    objects.push(
      o("Disc", "Step " + (i + 1), [0, 0.08, -4.3 - i * 2.35], 1.04, "#495878"),
    );
  return {
    format: "ag-studio-1",
    night: 0.5,
    objects,
    camera: { yaw: 0.27, pitch: -0.085, distance: 14.8, target: [0, 3.65, 0] },
  };
}
export function validate(input) {
  function number(x, min, max) {
    if (!Number.isFinite(x) || x < min || x > max) throw Error("Out of range");
    return x;
  }
  function vector(v, min, max) {
    if (!Array.isArray(v) || v.length !== 3) throw Error("Invalid vector");
    return v.map((x) => number(x, min, max));
  }
  if (
    input?.format !== "ag-studio-1" ||
    !Array.isArray(input.objects) ||
    input.objects.length > limit ||
    input.objects.filter((o) => o.shape === "Light").length > 4
  )
    throw Error("Invalid scene");
  const c = input.camera;
  const camera = {
    yaw: number(c.yaw, -1e5, 1e5),
    pitch: number(c.pitch, -1.38, 1.38),
    distance: number(c.distance, 2, 90),
    target: vector(c.target, -100, 100),
  };
  const objects = input.objects.map((o) => {
    if (
      !shapes.includes(o.shape) ||
      typeof o.color !== "string" ||
      !/^#[0-9a-f]{6}$/i.test(o.color) ||
      typeof o.name !== "string" ||
      o.name.length > 48 ||
      typeof o.glow !== "boolean" ||
      typeof o.hidden !== "boolean"
    )
      throw Error("Invalid object");
    return {
      ...object(
        o.shape,
        o.name,
        vector(o.position, -100, 100),
        number(o.scale, 0.05, 40),
        o.color,
        vector(o.rotation, -360, 360),
        o.glow,
      ),
      strength: number(o.strength, 0, 4),
      hidden: o.hidden,
    };
  });
  return {
    format: input.format,
    camera,
    night: number(input.night, 0, 1),
    objects,
  };
}
export function quat(rotation) {
  const [x, y, z] = rotation.map((a) => (a * Math.PI) / 360);
  const [a, b, c] = [x, y, z].map(Math.sin),
    [i, j, k] = [x, y, z].map(Math.cos);
  return [
    a * j * k - i * b * c,
    i * b * k + a * j * c,
    i * j * c - a * b * k,
    i * j * k + a * b * c,
  ];
}
export function rotate(v, q) {
  const [x, y, z, w] = q;
  const a = 2 * (y * v[2] - z * v[1]),
    b = 2 * (z * v[0] - x * v[2]),
    c = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * a + y * c - z * b,
    v[1] + w * b + z * a - x * c,
    v[2] + w * c + x * b - y * a,
  ];
}
