// A Three.js implementation of Meridian's passes with shared shaders and geometry.
import * as T from "three";
import { world } from "../demo/world.js";
import { basis, random, planes, visibleBox } from "../src/landscape.js";
import { flight } from "../demo/flight.js";
import * as s from "../demo/shaders.js";
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({
  canvas,
  context: canvas.getContext("webgl2", { alpha: false, antialias: false }),
  alpha: false,
  antialias: false,
});
renderer.autoClear = false;
renderer.sortObjects = false;
const eye = new T.Vector3(),
  mat = new T.Matrix3(),
  lens = new T.Vector2();
const noise = new T.DataTexture(
  Uint8Array.from(
    { length: 131072 },
    (() => {
      const r = random(34);
      return () => r() * 256;
    })(),
  ),
  256,
  256,
  T.RGFormat,
);
noise.minFilter = noise.magFilter = T.LinearFilter;
noise.wrapS = noise.wrapT = T.RepeatWrapping;
noise.needsUpdate = true;
const w = canvas.width,
  h = canvas.height;
const main = new T.WebGLRenderTarget(w, h),
  mirror = new T.WebGLRenderTarget(w >> 1, h >> 1);
const camera = new T.PerspectiveCamera(1, w / h, 0.08, 450);
const uniforms = {
  eye: { value: eye },
  basis: { value: mat },
  lens: { value: lens },
  noiseMap: { value: noise },
  flip: { value: 1 },
  time: { value: 0 },
  phase: { value: 0 },
  tex: { value: null },
  px: { value: new T.Vector2(1 / w, 1 / h) },
};
function material(v, f, side = T.DoubleSide) {
  const base = s.header.replace("#version 300 es", "");
  return new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    uniforms,
    vertexShader: base + v,
    fragmentShader: base + f,
    side,
    depthFunc: T.LessDepth,
  });
}
function full(f) {
  const mesh = new T.Mesh(
    new T.BufferGeometry(),
    material(f === s.sea ? s.waterVertex : s.screen, f),
  );
  mesh.geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3),
  );
  mesh.frustumCulled = false;
  return mesh;
}
const sky = full(s.sky),
  sea = full(s.sea),
  post = full(s.composite);
sky.material.depthFunc = T.LessEqualDepth;
post.material.depthTest = false;
sea.material.depthWrite = false;
const front = material(s.mesh, s.rock, T.FrontSide),
  back = material(s.mesh, s.rock, T.BackSide);
const chunks = world();
const objects = chunks.map((c) => {
  const g = new T.BufferGeometry();
  g.setAttribute("vertex", new T.BufferAttribute(c.vertices, 4));
  g.setIndex(new T.BufferAttribute(c.indices, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(...c.center), c.radius);
  const obj = new T.Mesh(g, front);
  obj.matrixAutoUpdate = false;
  return obj;
});
const batched = location.hash.includes("batch");
const batch = batched
  ? new T.BatchedMesh(
      chunks.length,
      chunks.reduce((n, c) => n + c.vertices.length / 4, 0),
      chunks.reduce((n, c) => n + c.indices.length, 0),
      front,
    )
  : null;
if (batch) {
  batch.perObjectFrustumCulled = false;
  batch.frustumCulled = false;
  batch.sortObjects = false;
  for (const obj of objects) {
    const g = obj.geometry;
    g.setAttribute("position", g.getAttribute("vertex"));
    batch.addInstance(batch.addGeometry(g));
  }
}
const scene = new T.Scene();
if (batch) scene.add(batch);
else scene.add(...objects);
// Static transforms: the shared shaders work in world coordinates.
scene.matrixWorldAutoUpdate = false;
renderer.info.autoReset = false;
const gl = renderer.getContext();
const band = new T.WebGLRenderTarget(w, h, { depthBuffer: false });
let bandBuffer,
  ready = false;
window.threeRevision = T.REVISION;

for (const obj of objects) obj.frustumCulled = false;
let previous = "";
window.meridian = {
  sample(t, cull = true, cache = false, time = t) {
    const f = flight(t),
      m = basis(f.yaw, f.pitch),
      ty = Math.max(0.495, (0.315 * h) / w),
      tx = (ty * w) / h;
    eye.fromArray(f.eye);
    mat.fromArray(m);
    lens.set(tx, ty);
    uniforms.time.value = time;
    uniforms.phase.value = f.night;
    const key = [...f.eye, f.yaw, f.pitch, f.night, cull].join(",");
    const cached = cache && key === previous;
    previous = key;

    renderer.info.reset();
    // Match the release renderer's conservative reflection bounds. Both
    // backends test exactly the same boxes and submit the same triangles.
    const clipping = planes(m, tx, ty);
    const rows = Math.max(
      1,
      Math.min(
        h >> 1,
        Math.ceil((0.5 - (0.5 * Math.tan(f.pitch)) / ty + 0.133) * (h >> 1)) +
          2,
      ),
    );
    const reflected = clipping.slice();
    const edge = ty * ((2 * rows) / (h >> 1) - 1);
    reflected[3] = [...m.slice(6).map((v, i) => v * edge - m[i + 3]), 0.0001];
    if (!cached) {
      mirror.scissorTest = cull;
      mirror.scissor.set(0, 0, w >> 1, rows);
      for (const flip of [-1, 1]) {
        uniforms.flip.value = flip;
        uniforms.tex.value = null;
        const mat = flip > 0 ? front : back;
        const bounds = flip > 0 ? clipping : reflected;
        if (batch) batch.material = mat;
        for (let i = 0; i < objects.length; i++) {
          const visible = !cull || visibleBox(chunks[i], f.eye, bounds, flip);
          if (batch) batch.setVisibleAt(i, visible);
          else {
            objects[i].visible = visible;
            objects[i].material = mat;
          }
        }
        renderer.setRenderTarget(flip < 0 ? mirror : main);
        renderer.clearDepth();
        renderer.render(scene, camera);
        renderer.render(sky, camera);
      }
      ready = false;
    }
    uniforms.flip.value = 1;
    uniforms.tex.value = mirror.texture;
    renderer.setRenderTarget(main);
    renderer.render(sea, camera);
    uniforms.tex.value = main.texture;
    // The water cannot change pixels above the horizon plus the filter
    // radius. Preserve those rows, as AG+ does, and blit to the canvas.
    const stop = Math.max(
      0,
      Math.min(h, Math.ceil(h * (0.5 - (0.5 * Math.tan(f.pitch)) / ty)) + 19),
    );
    const reuse = cached && stop < h * 0.78;
    if (reuse) {
      band.scissorTest = ready;
      band.scissor.set(0, 0, w, stop);
      renderer.setRenderTarget(band);
      bandBuffer ??= gl.getParameter(gl.FRAMEBUFFER_BINDING);
    } else renderer.setRenderTarget(null);
    renderer.render(post, camera);
    if (reuse) {
      renderer.setRenderTarget(null);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bandBuffer);
      gl.blitFramebuffer(
        0,
        0,
        w,
        h,
        0,
        0,
        w,
        h,
        gl.COLOR_BUFFER_BIT,
        gl.NEAREST,
      );
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      ready = true;
    }
    return {
      cached,
      batches: renderer.info.render.calls,
      triangles: renderer.info.render.triangles - (cached ? 2 : 4),
    };
  },
};
