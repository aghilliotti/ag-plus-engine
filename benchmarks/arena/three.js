import * as T from "three";
export function setup(canvas, rects) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
  });
  const camera = new T.OrthographicCamera(-256, 256, 144, -144, 0.1, 10);
  const scene = new T.Scene();
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ color: 0xffffff }),
    rects.length,
  );
  const m = new T.Matrix4();
  rects.forEach(({ x, y, w, h }, i) =>
    mesh.setMatrixAt(i, m.makeScale(w, h, 1).setPosition(x, y, 0)),
  );
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return (x, y) => {
    camera.position.set(x, y, 2);
    renderer.render(scene, camera);
  };
}
