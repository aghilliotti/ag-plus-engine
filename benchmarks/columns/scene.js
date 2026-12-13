import * as T from "three";
import { Scene, boxGeometry } from "../../src/scene.js";
import { view, createStage } from "../../src/stage.js";

const mesh = boxGeometry(0.73, 1, 0.73);
const width = 320,
  height = 180;
const colors = [
  [9, 0, 0],
  [0, 9, 9],
  [9, 9, 0],
];
function level() {
  const rows = [];
  for (let z = 0; z < 48; z++)
    for (let x = 0; x < 96; x++) {
      const h = Math.fround(
        0.6 + 2.8 * (1 + Math.sin(x * 0.29) * Math.cos(z * 0.45)),
      );
      rows.push({
        position: [x - 47.5, h / 2, z - 23.5],
        h,
        material: (x + Math.floor(z / 2)) % 3,
        cell: Math.floor(x / 12) + Math.floor(z / 12) * 8,
      });
    }
  return rows;
}
function native(canvas, items, baseline) {
  const stage = (baseline?.createStage ?? createStage)(canvas, {
    sunIntensity: 0,
    ambient: 0,
    background: [0, 0, 0],
  });
  const scene = new (baseline?.Scene ?? Scene)(),
    materials = colors.map((emissive) => ({ emissive }));
  items.forEach(({ position, h, material }, i) =>
    scene.add({
      id: String(i),
      mesh,
      position,
      scale: [1, h, 1],
      material: materials[material],
    }),
  );
  return (camera) => stage.draw(scene, camera);
}
function three(canvas, items, tiled) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.Camera();
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(mesh.positions, 3));
  geo.setIndex(new T.BufferAttribute(mesh.indices, 1));
  const materials = colors.map(
    (rgb) =>
      new T.ShaderMaterial({
        depthFunc: T.LessDepth,
        uniforms: { rgb: { value: new T.Vector3(...rgb) } },
        vertexShader:
          "void main(){vec4 world=instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*world;}",
        fragmentShader: `uniform vec3 rgb;void main(){
    vec3 c=clamp(rgb,0.,16384.);
    c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
    gl_FragColor=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
  }`,
      }),
  );
  const groups = new Map();
  for (const item of items) {
    const id = (tiled ? item.cell * 3 : 0) + item.material;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(item);
  }
  for (const group of groups.values()) {
    const batch = new T.InstancedMesh(
      geo,
      materials[group[0].material],
      group.length,
    );
    group.forEach(({ position, h }, i) =>
      batch.setMatrixAt(
        i,
        new T.Matrix4().makeScale(1, h, 1).setPosition(...position),
      ),
    );
    batch.computeBoundingSphere();
    scene.add(batch);
  }
  return (pose) => {
    camera.projectionMatrix.fromArray(view(pose, width / height).m);
    renderer.render(scene, camera);
    return {
      triangles: renderer.info.render.triangles,
      drawCalls: renderer.info.render.calls,
    };
  };
}
window.measure = async (mode) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  document.body.append(canvas);
  const items = level();
  const draw =
    mode === "AG+" || mode === "Alpha 2"
      ? native(canvas, items, mode === "Alpha 2" ? window.AGPlus : undefined)
      : three(canvas, items, mode === "Three tiles");
  const gl = canvas.getContext("webgl2"),
    debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = gl.getParameter(
    debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
  );
  const results = {};
  for (const range of ["wide", "near"]) {
    const n = 20,
      frames = Array.from(
        { length: n },
        () => new Uint8Array(width * height * 4),
      ),
      times = [];
    for (let i = -6; i < n; i++) {
      const t = (((i + n) % n) * Math.PI * 2) / n;
      const x = Math.sin(t) * 25,
        wide = range === "wide";
      const camera = {
        eye: [x, wide ? 41 : 8, wide ? 50 : 17],
        target: [x * 0.8, 2, wide ? 0 : 6],
        near: 0.2,
        far: 140,
        fov: wide ? 0.96 : 0.64,
      };
      const start = performance.now();
      const { drawCalls, triangles } = draw(camera);
      const submit = performance.now();
      gl.readPixels(
        0,
        0,
        width,
        height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        frames[Math.max(0, i)],
      );
      const end = performance.now();
      if (gl.getError() || gl.isContextLost()) throw Error("WebGL error");
      if (i >= 0)
        times.push({
          submit: submit - start,
          total: end - start,
          drawCalls,
          triangles,
        });
    }
    const hashes = [];
    for (const frame of frames) {
      if (!frame.some((v, i) => i % 4 !== 3 && v > 0))
        throw Error("Empty image");
      const hash = await crypto.subtle.digest("SHA-256", frame);
      hashes.push(
        Array.from(new Uint8Array(hash), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join(""),
      );
    }
    results[range] = { hashes, times };
  }
  return {
    renderer,
    three: T.REVISION,
    results,
    samples: gl.getParameter(gl.SAMPLES),
  };
};

// Reuse the exact render adapters in the separate frame pacing harness.
export { level, native, three };
