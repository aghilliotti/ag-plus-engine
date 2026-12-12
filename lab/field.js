import {
  Entity,
  Color,
  StandardMaterial,
  Vec3,
  Mat4,
  Quat,
  Mesh,
  BoxGeometry,
  RENDERSTYLE_SOLID,
  RENDERSTYLE_WIREFRAME,
} from "playcanvas";
import { staticCopies } from "../src/batch.js";
import { terrain } from "./terrain.js";
export function field(app) {
  const camera = new Entity();
  app.root.addChild(camera);
  camera.addComponent("camera", { clearColor: new Color(0, 0, 0, 0), fov: 35 });
  app.scene.ambientLight = new Color(0.29, 0.33, 0.42);
  function light(x, y, c, power) {
    const e = new Entity();
    app.root.addChild(e);
    e.addComponent("light", {
      type: "directional",
      color: new Color(...c),
      intensity: power,
    });
    e.setEulerAngles(x, y, 0);
  }
  light(55, 38, [1, 0.94, 0.85], 1.28);
  light(22, 185, [0.55, 0.76, 1], 0.85);
  const palette = [
    "12304c",
    "11486a",
    "086783",
    "088b96",
    "20b5ae",
    "64d6bd",
    "b9e6bf",
    "ffe197",
    "ffae60",
    "ff7943",
    "ff5031",
    "fff1cb",
  ].map((hex) => {
    const mat = new StandardMaterial();
    mat.diffuse.fromString("#" + hex);
    mat.gloss = 0.4;
    mat.update();
    return mat;
  });
  let groups,
    n = 48,
    angle = 0.68,
    tilt = 0.57,
    zoom = 1,
    paused = false,
    wire = false,
    instanced = true,
    batch;
  const mesh = Mesh.fromGeometry(app.graphicsDevice, new BoxGeometry());
  function rebuild() {
    const old = batch;
    batch = staticCopies(app, mesh, groups, instanced);
    old?.destroy();
    batch.root.render.renderStyle = wire
      ? RENDERSTYLE_WIREFRAME
      : RENDERSTYLE_SOLID;
  }
  function density(size) {
    n = size;
    groups = new Map(palette.map((m) => [m, []]));
    for (const { x, z, height, band } of terrain(n)) {
      groups
        .get(palette[band])
        .push(
          new Mat4().setTRS(
            new Vec3(x, height / 2, z),
            Quat.IDENTITY,
            new Vec3(7.85 / n, height, 7.85 / n),
          ),
        );
    }
    rebuild();
  }
  density(n);
  return {
    density,
    step(dt) {
      if (!paused) angle += dt * 0.09;
    },
    render() {
      const aspect = app.graphicsDevice.width / app.graphicsDevice.height;
      const r = zoom * Math.max(18.5, 21 / aspect);
      camera.setPosition(
        r * Math.cos(tilt) * Math.sin(angle),
        0.38 + r * Math.sin(tilt),
        r * Math.cos(tilt) * Math.cos(angle),
      );
      camera.lookAt(0, 0.38, 0);
    },
    rotate(dx, dy) {
      angle -= 0.008 * dx;
      tilt = Math.min(1.54, Math.max(0.08, tilt + dy * 0.007));
    },
    zoom(f) {
      zoom = Math.min(1.9, Math.max(0.44, zoom * f));
    },
    reset() {
      angle = 0.68;
      tilt = 0.57;
      zoom = 1;
    },
    pause(v) {
      paused = v;
    },
    wireframe(v) {
      wire = v;
      batch.root.render.renderStyle = v
        ? RENDERSTYLE_WIREFRAME
        : RENDERSTYLE_SOLID;
    },
    batch(v) {
      if (instanced !== v) {
        instanced = v;
        rebuild();
      }
    },
    describe() {
      return {
        name: "Caldera",
        objects: n * n,
        triangles: n * n * 12,
        instanced,
        paused,
        wire,
        angle,
        tilt,
        zoom,
      };
    },
    destroy() {
      batch.destroy();
      palette.forEach((m) => m.destroy());
    },
  };
}
