import * as T from "three";
import { buffers, fragment } from "./scene.js";
export function setup(canvas, rects) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
  });
  const camera = new T.OrthographicCamera(-256, 256, 144, -144, 0.1, 10);
  const scene = new T.Scene();
  const { positions, indices, colors } = buffers(rects);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.BufferAttribute(colors, 4));
  geometry.setIndex(new T.BufferAttribute(indices, 1));
  const mat = new T.ShaderMaterial({
    vertexShader: `attribute vec4 color;varying vec4 tint;
  void main(){tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: fragment,
    side: T.DoubleSide,
    depthWrite: false,
    depthTest: false,
  });
  scene.add(new T.Mesh(geometry, mat));
  return (x, y) => {
    camera.position.set(x, y, 2);
    renderer.render(scene, camera);
  };
}
