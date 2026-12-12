export function smooth(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}
export function flight(t) {
  const phase = (Math.min(t, 36) * Math.PI) / 18;
  const z = 33 * (1 - Math.cos(phase));
  const x = 3.1 * Math.sin(phase * 2) * Math.cos(phase);
  const y = 2.6 + 7.8 * smooth((z - 13) / 30) + 2 * Math.sin(phase) ** 2;
  const turn = smooth((t - 11.1) / 5.4) + smooth((t - 25.1) / 5.6);
  const yaw = Math.PI * turn - 0.085 * Math.sin(phase * 2);
  const pitch =
    0.124 - 0.141 * smooth(z / 39) - 0.12 * Math.abs(Math.sin(Math.PI * turn));
  return {
    eye: [x, y, z],
    yaw,
    pitch,
    night: smooth((t - 10) / 2) * (1 - smooth((t - 24) / 2)),
  };
}
