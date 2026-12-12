import {
  Entity,
  Mesh,
  MeshInstance,
  StandardMaterial,
  Vec3,
  Color,
  CULLFACE_NONE,
  RENDERSTYLE_SOLID,
  RENDERSTYLE_WIREFRAME,
} from "playcanvas";
const { cos, sin, PI } = Math;
function center(t) {
  return new Vec3(
    sin(t) + 2 * sin(2 * t),
    cos(t) - 2 * cos(2 * t),
    -1.12 * sin(3 * t),
  );
}
function surface(device, steps) {
  const mesh = new Mesh(device),
    pos = [],
    norm = [],
    indices = [],
    sides = 48;
  for (let i = 0; i < steps; i++) {
    const t = (i * 2 * PI) / steps,
      p = center(t),
      tangent = center(t + 0.001)
        .sub(center(t - 0.001))
        .normalize();
    const u = new Vec3().cross(tangent, Vec3.FORWARD).normalize(),
      v = new Vec3().cross(tangent, u);
    const phase = t * 156,
      r = 0.636 + 0.029 * cos(phase);
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * PI) / sides,
        n = u.clone().mulScalar(cos(a)).addScaled(v, sin(a));
      const q = p.clone().addScaled(n, r);
      n.addScaled(tangent, 0.94 * sin(phase)).normalize();
      pos.push(q.x, q.y, q.z);
      norm.push(n.x, n.y, n.z);
      const k = i * sides + j,
        b = i * sides + ((j + 1) % sides),
        c = (k + sides) % (steps * sides),
        d = (b + sides) % (steps * sides);
      indices.push(k, b, c, b, d, c);
    }
  }
  mesh.setPositions(pos);
  mesh.setNormals(norm);
  mesh.setIndices(indices);
  mesh.update();
  return mesh;
}
export function laboratory(app) {
  function entity(name) {
    let e = new Entity(name);
    app.root.addChild(e);
    return e;
  }
  const camera = entity("Orbit");
  camera.addComponent("camera", { clearColor: new Color(0, 0, 0, 0), fov: 38 });
  app.scene.ambientLight = new Color(0.15, 0.12, 0.16);
  function light(x, y, color, intensity) {
    let e = entity("Softbox");
    e.addComponent("light", {
      type: "directional",
      color: new Color(...color),
      intensity,
    });
    e.setEulerAngles(x, y, 0);
  }
  light(42, -40, [1, 0.84, 0.66], 2.1);
  light(-55, 160, [0.4, 0.82, 1], 3);
  light(4, 105, [1, 0.37, 0.15], 1.6);
  const obj = entity("Trefoil"),
    mat = new StandardMaterial();
  mat.cull = CULLFACE_NONE;
  mat.gloss = 0.56;
  mat.specular.set(0.98, 0.75, 0.48);
  mat.diffuse.set(0.89, 0.31, 0.08);
  mat.update();
  let steps = 1248,
    wire = false,
    angle = 0,
    tilt = 0,
    zoom = 1,
    time = 0,
    paused = false;
  obj.addComponent("render", {
    meshInstances: [new MeshInstance(surface(app.graphicsDevice, steps), mat)],
  });
  function style() {
    obj.render.renderStyle = wire ? RENDERSTYLE_WIREFRAME : RENDERSTYLE_SOLID;
  }
  return {
    step(dt) {
      if (!paused) time += dt;
    },
    render() {
      const aspect = app.graphicsDevice.width / app.graphicsDevice.height;
      camera.setPosition(0, 0, zoom * Math.max(15, 12 / aspect));
      obj.setEulerAngles(
        tilt + 12 * sin(0.42 * time),
        angle + 22 * sin(0.32 * time),
        12 + time * 5,
      );
    },
    rotate(x, y) {
      angle += x * 0.45;
      tilt += y * 0.45;
    },
    zoom(f) {
      zoom = Math.max(0.52, Math.min(2, zoom * f));
    },
    reset() {
      angle = tilt = time = 0;
      zoom = 1;
    },
    pause(p) {
      paused = p;
    },
    wireframe(value) {
      wire = value;
      style();
    },
    density(n) {
      if (steps === n) return;
      obj.render.renderStyle = RENDERSTYLE_SOLID;
      steps = n;
      obj.render.meshInstances = [
        new MeshInstance(surface(app.graphicsDevice, n), mat),
      ];
      style();
    },
    describe() {
      return {
        name: "Trefoil",
        triangles: steps * 48 * 2,
        wire,
        paused,
        angle,
        tilt,
        zoom,
        time,
      };
    },
  };
}
