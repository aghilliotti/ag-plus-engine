import { spriteBatch } from "../../src/sprites.js";
export function setup(canvas, rects) {
  const sprites = spriteBatch(canvas, rects);
  return (x, y) => sprites.draw(x, y, 256, 144);
}
