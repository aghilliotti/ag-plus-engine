export function terrain(n) {
  const columns = [];
  const { sin, cos, exp } = Math;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = (2 * i + 1) / n - 1,
        z = (2 * j + 1) / n - 1;
      const peak = (a, b, w) => exp(-((x - a) ** 2 + (z - b) ** 2) * w);
      const ridge =
        peak(-0.25, -0.12, 6) +
        0.85 * peak(0.28, 0.12, 10) +
        0.5 * peak(0.36, -0.52, 22) +
        0.45 * peak(-0.5, 0.48, 16);
      const noise =
        0.12 * sin(12 * x + cos(13 * z)) +
        0.08 * cos(19 * z + sin(16 * x)) +
        0.04 * sin(49 * (x - z));
      const y = Math.max(0, ridge * (1 + noise) - 0.11);
      columns.push({
        x: 4 * x,
        z: 4 * z,
        height: 0.46 + 2.45 * y + 0.045 * cos(25 * x + 8 * z),
        band: Math.min(11, Math.floor(9 * y)),
      });
    }
  return columns;
}
