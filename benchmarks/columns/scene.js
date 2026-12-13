import { bindMotion, bindBuffer, motionCounts } from "./motion.js";
import * as T from "three";
import { Scene, boxGeometry } from "../../src/scene.js";
import { view, createStage } from "../../src/stage.js";

// Emission ignores UV and hard-normal seams. Give every adapter the same
// eight vertices so that vertex reuse is independent of import optimizations.
function columnsMesh() {
  const source = boxGeometry(0.73, 1, 0.73);
  const positions = [],
    lookup = new Map();
  const indices = source.indices.map((index) => {
    const xyz = source.positions.slice(3 * index, 3 * index + 3),
      key = xyz.join(",");
    if (!lookup.has(key)) {
      lookup.set(key, positions.length / 3);
      positions.push(...xyz);
    }
    return lookup.get(key);
  });
  if (lookup.size !== 8) throw Error("Expected eight corners");
  return {
    positions: new Float32Array(positions),
    indices,
    normals: Float32Array.from(positions, (_, i) => (i % 3 === 1 ? 1 : 0)),
  };
}
const mesh = columnsMesh();
const width = 320,
  height = 180;
const colors = [
  [9, 0, 0],
  [0, 9, 9],
  [9, 9, 0],
];
function level(motion = "static") {
  if (!Object.hasOwn(motionCounts, motion)) throw RangeError("Unknown motion");
  const rows = [];
  for (let z = 0; z < 48; z++)
    for (let x = 0; x < 96; x++) {
      const h = Math.fround(
        0.6 + 2.8 * (1 + Math.sin(x * 0.29) * Math.cos(z * 0.45)),
      );
      rows.push({
        position: [x - 47.5, h / 2, z - 23.5],
        h,
        phase: x * 0.32 + z * 0.24,
        moving:
          motion === "full" || (motion === "partial" && (x + z * 7) % 16 === 0),
        material: (x + Math.floor(z / 2)) % 3,
        cell: Math.floor(x / 12) + Math.floor(z / 12) * 8,
      });
    }
  return rows;
}
function native(canvas, items) {
  const stage = createStage(canvas, {
    sunIntensity: 0,
    ambient: 0,
    background: [0, 0, 0],
  });
  const scene = new Scene(),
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
  const writers = new Map();
  items.forEach((item, i) => {
    if (item.moving) writers.set(item, scene.bindTransform(String(i)));
  });
  const move = bindMotion(items, (item, p) => writers.get(item)(p));
  const draw = (camera, phase) => {
    move?.(phase);
    return stage.draw(scene, camera);
  };
  draw.dispose = stage.dispose;
  return draw;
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
  const updates = [];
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
    const update = bindBuffer(group, batch.instanceMatrix.array, () => {
      batch.instanceMatrix.needsUpdate = true;
    });
    if (update) {
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      batch.boundingSphere.radius += 1.25;
      updates.push(update);
    }
    scene.add(batch);
  }
  const draw = (pose, phase) => {
    for (const update of updates) update(phase);
    camera.projectionMatrix.fromArray(view(pose, width / height).m);
    renderer.render(scene, camera);
    return {
      triangles: renderer.info.render.triangles,
      drawCalls: renderer.info.render.calls,
    };
  };
  draw.dispose = () => {
    for (const batch of scene.children) batch.dispose();
    for (const material of materials) material.dispose();
    geo.dispose();
    renderer.dispose();
  };
  return draw;
}
export { level, native, three, mesh, colors };
