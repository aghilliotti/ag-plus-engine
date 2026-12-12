import { merged } from "./merged.js";
import * as T from "three";
export function setup(canvas, rects) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
  });
  const camera = new T.OrthographicCamera(-256, 256, 144, -144, 0.1, 10);
  const scene = new T.Scene();

  const { positions, indices } = merged(rects);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setIndex(new T.BufferAttribute(indices, 1));
  const mesh = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ color: 0xffffff }),
  );
  scene.add(mesh);
  return (x, y) => {
    camera.position.set(x, y, 2);
    renderer.render(scene, camera);
  };
}
