import {
  Entity,
  Mesh,
  MeshInstance,
  ShaderMaterial,
  SEMANTIC_POSITION,
  SEMANTIC_COLOR,
  CULLFACE_NONE,
  Texture,
  PIXELFORMAT_RGBA8,
} from "playcanvas";

// Two opaque draws. The water samples a repeatable noise tile at different
// scales, so fine reflections filter down to their mean on small screens.
const output = `
vec4 displayColor(vec3 c){
  #if GAMMA == SRGB
    return vec4(c,1.);
  #else
    return vec4(mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,lessThan(c,vec3(.04045))),1.);
  #endif
}`;
const water = `
varying vec2 gardenPos;
uniform float gardenTime;
uniform sampler2D gardenNoise;
${output}
void main(){
  vec2 p = gardenPos;
  vec2 t = vec2(.007,.013)*gardenTime;
  vec2 border = abs(p)-vec2(12.,9.);
  float edge = max(border.x,border.y);
  float shade = smoothstep(-2.0,.1,edge);
  vec2 cloud = texture2D(gardenNoise,p*.010+t*.12).rg;
  vec2 wave = p*vec2(.045,.22) + .035*cloud;
  float ripple = texture2D(gardenNoise,wave+t).b*.57+
                 texture2D(gardenNoise,wave*.61-t).g*.43;
  float moon = max(0.,1.-length((p-vec2(-4.,-5.))*vec2(.13,.067)));
  float current = texture2D(gardenNoise,p*.024+.028*cloud-t*.16).r;
  vec3 col = mix(vec3(.026,.085,.163),vec3(.052,.313,.36),cloud.r*.65+current*.35);
  col += vec3(.17,.16,.27)*moon;
  col += vec3(.09,.08,.16)*cloud.g*cloud.g;
  col += vec3(.19,.32,.36)*(ripple-.5)*(.28+moon);
  col += vec3(.39,.59,.55)*smoothstep(.73,.91,ripple)*(.18+moon);
  // Worn inlay visible through the surface.
  float radius = length(p)+.045*(ripple-.5);
  float ring = min(abs(radius-3.95),abs(radius-4.12));
  float arc = min(ring,abs(radius-7.6));
  col += vec3(.07,.135,.116)*(1.-smoothstep(.015,.06,arc))*current;
  col *= 1.-shade*.52;
  col += vec3(.12,.36,.33)*(1.-smoothstep(.0,.14,abs(edge+.08+.095*(ripple-.5))))*ripple;
  col = mix(col,vec3(.018,.038,.09),smoothstep(.2,5.,edge));
  gl_FragColor=displayColor(col);
}`;
const foliage = `
varying vec4 tint;
varying vec2 gardenPos;
uniform float gardenTime;
${output}
void main(){
  vec2 q=abs(gardenPos)-vec2(12.,9.);
  float fade=smoothstep(.3,4.7,max(q.x,q.y));
  float flicker = tint.a>.9 ? 1. : .65+.35*sin(tint.a*57.+gardenTime*2.);
  gl_FragColor=displayColor(mix(tint.rgb*flicker,vec3(.018,.038,.09),fade));
}`;

export function createGarden({ app }, doc) {
  let seed = 4409;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const device = app.graphicsDevice;
  const tile = new Texture(device, {
    name: "Rain",
    width: 32,
    height: 32,
    format: PIXELFORMAT_RGBA8,
    mipmaps: true,
  });
  const data = tile.lock();
  for (let i = 0; i < data.length; i++) data[i] = rand() * 256;
  tile.unlock();
  const materials = [],
    entities = [];
  function batch(name, positions, colors, fragmentGLSL) {
    const mesh = new Mesh(device);
    mesh.setPositions(positions);
    if (colors) mesh.setColors(colors);
    mesh.update();
    const attributes = { vertex_position: SEMANTIC_POSITION };
    if (colors) attributes.vertex_color = SEMANTIC_COLOR;
    const mat = new ShaderMaterial({
      uniqueName: name,
      attributes,
      fragmentGLSL,
      vertexGLSL: `
      attribute vec3 vertex_position;
      uniform mat4 matrix_viewProjection;
      uniform float gardenTime;
      varying vec2 gardenPos;
      ${
        colors
          ? `attribute vec4 vertex_color;
      varying vec4 tint;`
          : ""
      }
      void main(){
        vec3 v=vertex_position;
        ${
          colors
            ? `tint=vertex_color;
        if(tint.a<.9){
          v.xz+=.26*vec2(sin(tint.a*71.+gardenTime*.68),cos(tint.a*110.+gardenTime*.81));
        }`
            : ""
        }
        gardenPos=v.xz;
        gl_Position=matrix_viewProjection*vec4(v,1.);
      }`,
    });
    mat.cull = CULLFACE_NONE;
    mat.update();
    const node = new Entity(name, app);
    node.addComponent("render", {
      meshInstances: [new MeshInstance(mesh, mat, node)],
      castShadows: false,
      receiveShadows: false,
    });
    app.root.addChild(node);
    materials.push(mat);
    entities.push(node);
    return mat;
  }
  batch(
    "LumenPool",
    [
      -150, 0, -150, 150, 0, -150, 150, 0, 150, -150, 0, -150, 150, 0, 150,
      -150, 0, 150,
    ],
    null,
    water,
  ).setParameter("gardenNoise", tile);
  const xyz = [],
    colors = [],
    tau = Math.PI * 2;
  const polar = (x, y, z, a, r) => [
    x + Math.cos(a) * r,
    y,
    z + Math.sin(a) * r,
  ];
  function tri(a, b, c, color, k = 1, phase = 1) {
    xyz.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++)
      colors.push(
        ((color >> 16) * k) / 255,
        (((color >> 8) & 255) * k) / 255,
        ((color & 255) * k) / 255,
        phase,
      );
  }
  function stone(x, z, y, h, r, n, color, angle = 0) {
    for (let i = 0; i < n; i++) {
      const a = angle + (i * tau) / n,
        b = a + tau / n;
      const p = polar(x, y + h, z, a, r),
        q = polar(x, y + h, z, b, r);
      const u = polar(x, y, z, a, r * 1.06),
        v = polar(x, y, z, b, r * 1.06);
      const light = 0.58 - 0.29 * Math.cos((a + b) / 2 - 0.6);
      tri(u, v, p, color, light);
      tri(p, v, q, color, light);
      tri(p, q, [x, y + h + 0.01, z], color, 0.98 + 0.05 * rand());
    }
  }
  function bloom(x, y, z, r, flower) {
    const base = [x, y, z];
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + z,
        s = r * (1 - i * 0.055);
      const tip = polar(x, y + r * (0.36 + rand() * 0.43 + i * 0.046), z, a, s);
      const left = polar(x, y + r * 0.35, z, a - 0.38, s * 0.6),
        right = polar(x, y + r * 0.35, z, a + 0.38, s * 0.6);
      const c = flower
        ? i < 5
          ? 0xbf77ba
          : 0xffc4df
        : i < 5
          ? 0x207365
          : 0x55ab85;
      tri(base, left, tip, c, 0.76);
      tri(base, right, tip, c, 0.88 + rand() * 0.22);
    }
  }
  // Broken octagonal colonnade, with surviving bronze collars.
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const x = side * 13.1,
        z = i * 3.55;
      const h = 0.5 + rand() * 2.1;
      stone(x, z, -0.1, 0.45, 1, 8, 0x374964);
      stone(x, z, 0.35, h, 0.65, 8, 0x536783);
      stone(x, z, h + 0.24, 0.09, 0.69, 8, 0xc59661);
      stone(x, z, h + 0.35, 0.24, 0.82, 8, 0x587787);
      bloom(x, h + 0.59, z, 0.57, false);
    }
  }
  for (let j = 0; j < 4; j++) {
    const horizontal = j < 2,
      span = horizontal ? 12 : 9,
      sign = j % 2 ? 1 : -1;
    for (let i = -span; i <= span; i++) {
      const u = i + rand() * 0.28,
        v = sign * (horizontal ? 9.64 : 12.64);
      const x = horizontal ? u : v,
        z = horizontal ? v : u;
      const h = 0.13 + rand() * 0.36;
      stone(
        x,
        z,
        -0.12,
        h + 0.12,
        0.72,
        4,
        rand() < 0.4 ? 0x35596a : 0x426474,
        0.75 + rand() * 0.13,
      );
      for (let k = 0; k < 3; k++)
        bloom(
          x + rand() - 0.5,
          h,
          z + rand() - 0.5,
          0.31 + rand() * 0.46,
          rand() < 0.073,
        );
      for (let k = 0; k < 3; k++) {
        const a = sign * (0.84 + rand() * 2);
        const X = x + (horizontal ? rand() : a),
          Z = z + (horizontal ? a : rand());
        stone(
          X,
          Z,
          -0.2,
          0.35 + rand() * 0.53,
          0.6 + rand() * 0.5,
          6,
          0x244059,
          rand(),
        );
        bloom(X, 0.37, Z, 0.76 + rand() * 0.85, false);
      }
    }
  }
  // Notched lily pads occupy only the shallows.
  for (let i = 0; i < 45; i++) {
    const a = rand() * tau;
    const x = Math.cos(a) * 11.65,
      z = Math.sin(a) * 8.7;
    if (Math.max(Math.abs(x) / 12, Math.abs(z) / 9) < 0.84) continue;
    for (let j = 0; j < 5; j++) {
      const X = x + rand() * 1.4 - 0.7,
        Z = z + rand() * 1.4 - 0.7,
        y = 0.017 + j * 0.008;
      const r = 0.13 + rand() * 0.27,
        angle = rand() * tau;
      for (let n = 0; n < 11; n++) {
        const b = angle + (n * tau) / 12;
        tri(
          [X, y, Z],
          polar(X, y + 0.01, Z, b, r),
          polar(X, y + 0.01, Z, b + tau / 12, r),
          j % 2 ? 0x237260 : 0x216366,
          0.88 + rand() * 0.18,
        );
      }
      if (j === 4) bloom(X, y, Z, 0.24, true);
    }
  }
  for (let i = 0; i < 160; i++) {
    const x = rand() * 26 - 13,
      z = rand() * 20 - 10,
      y = 0.09 + rand() * 0.52,
      s = 0.012 + rand() * 0.027;
    const phase = rand() * 0.88;
    const p = [x - s, y, z],
      q = [x + s, y, z];
    for (const sign of [-1, 1])
      tri(
        p,
        q,
        [x, y, z + sign * s * 1.45],
        i % 3 ? 0x6dccca : 0xf9dea1,
        1,
        phase,
      );
  }
  batch("LumenGarden", xyz, colors, foliage);
  return {
    update(state, time) {
      for (const mat of materials) mat.setParameter("gardenTime", time);
    },
    dispose() {
      for (const node of entities) node.destroy();
      for (const mat of materials) mat.destroy();
      tile.destroy();
    },
  };
}
