import { merged } from "../arena/merged.js";
export function buffers(rects) {
  const colors = new Float32Array(rects.length * 16);
  rects.forEach(({ color }, i) => {
    for (let k = 0; k < 4; k++) colors.set(color, i * 16 + k * 4);
  });
  return { ...merged(rects), colors };
}
export const fragment = `precision highp float;
varying vec4 tint;
void main(){gl_FragColor=tint;}`;
export function field(scenario) {
  const rects = [];
  const spacing = { dense: 4, sparse: 20, overdraw: 4 }[scenario];
  for (let i = -64; i < 64; i++)
    for (let j = -36; j < 36; j++) {
      const n = (((i + 64) * 73 + (j + 36) * 37) % 7) + 1;
      const w = scenario === "overdraw" ? 12 : scenario === "dense" ? 3 : 11;
      const h = scenario === "overdraw" ? 10 : w;
      rects.push({
        x: i * spacing + (w % 2) * 0.5,
        y: j * spacing + (h % 2) * 0.5,
        w,
        h,
        color: [n & 1, (n >> 1) & 1, (n >> 2) & 1, 1],
      });
    }
  return rects;
}
