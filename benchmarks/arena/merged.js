export function merged(rects, reverse = false) {
  const positions = new Float32Array(rects.length * 12),
    indices = new Uint16Array(rects.length * 6);
  rects.forEach(({ x, y, w, h }, i) => {
    const k = 4 * i;
    for (let j = 0; j < 4; j++) {
      positions[3 * (k + j)] = x + ((j & 1) - 0.5) * w;
      positions[3 * (k + j) + 1] = y + ((j >> 1) - 0.5) * h;
    }
    indices.set(
      reverse
        ? [k, k + 2, k + 1, k + 2, k + 3, k + 1]
        : [k, k + 1, k + 2, k + 2, k + 1, k + 3],
      6 * i,
    );
  });
  return { positions, indices };
}
