import test from "node:test";
import assert from "node:assert/strict";
import { importGLB, inspectGLB, loadModel } from "../src/model.js";
import { sculpture } from "../assets/geometry.js";

function encode(doc, bin) {
  const text = new TextEncoder().encode(JSON.stringify(doc));
  const length = (text.length + 3) & ~3;
  const out = new Uint8Array(length + 28 + ((bin.byteLength + 3) & ~3));
  new Uint32Array(out.buffer, 0, 5).set([
    0x46546c67,
    2,
    out.length,
    length,
    0x4e4f534a,
  ]);
  out.fill(32, 20, 20 + length);
  out.set(text, 20);
  new Uint32Array(out.buffer, 20 + length, 2).set([
    out.length - length - 28,
    0x004e4942,
  ]);
  out.set(bin, 28 + length);
  return out.buffer;
}

// One interleaved vertex stream, normalized UV chart and three byte indices.
function fixture(edit = () => {}) {
  const bytes = new Uint8Array(88);
  const data = new DataView(bytes.buffer);
  for (let i = 0; i < 3; i++) {
    data.setFloat32(28 * i + (i === 1 ? 0 : i === 2 ? 4 : 8), 1, true);
    data.setFloat32(28 * i + 20, 1, true);
    data.setUint16(28 * i + 24, i === 1 ? 65535 : 0, true);
    data.setUint16(28 * i + 26, i === 2 ? 65535 : 0, true);
  }
  bytes.set([2, 1, 0], 84);
  const primitive = {
    attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 },
    indices: 3,
    material: 0,
  };
  const doc = {
    asset: { version: "2.0" },
    buffers: [{ byteLength: 88 }],
    bufferViews: [
      { buffer: 0, byteLength: 84, byteStride: 28, target: 34962 },
      { buffer: 0, byteOffset: 84, byteLength: 3, target: 34963 },
    ],
    accessors: [
      {
        bufferView: 0,
        type: "VEC3",
        count: 3,
        componentType: 5126,
        min: [0, 0, 0],
        max: [1, 1, 1],
      },
      {
        bufferView: 0,
        type: "VEC3",
        count: 3,
        componentType: 5126,
        byteOffset: 12,
      },
      {
        bufferView: 0,
        type: "VEC2",
        count: 3,
        componentType: 5123,
        normalized: true,
        byteOffset: 24,
      },
      { bufferView: 1, type: "SCALAR", count: 3, componentType: 5121 },
    ],
    materials: [
      {
        pbrMetallicRoughness: {
          baseColorFactor: [0.5, 0.4, 0.3, 1],
          metallicFactor: 0.8,
          roughnessFactor: 0.2,
        },
        doubleSided: true,
        emissiveFactor: [0.12, 0, 0],
      },
    ],
    meshes: [
      { primitives: [primitive, { attributes: { POSITION: 0 } }] },
      { primitives: [primitive] },
    ],
    nodes: [
      { mesh: 0, translation: [1, 0, 0] },
      { children: [0, 2], translation: [3, 2, 1], rotation: [0, 0, 1, 0] },
      { mesh: 1 },
      { mesh: 1 },
    ],
    scenes: [{ nodes: [3] }, { nodes: [1] }],
    scene: 1,
  };
  const bin = edit(doc, bytes);
  return encode(doc, bin instanceof Uint8Array ? bin : bytes);
}

test("binary scene loads interleaved static primitives and shares geometry and material", () => {
  const file = fixture();
  const model = importGLB(file);
  new Uint8Array(file).fill(0);
  const { scene, nodeIds } = model;
  assert.deepEqual(nodeIds, ["node_0", "node_1", "node_2", null]);
  assert.equal(scene.size, 5);
  assert.equal(scene.update().length, 3);
  const a = scene.get("node_0_primitive_0"),
    b = scene.get("node_2");
  assert.equal(a.mesh, b.mesh);
  assert.equal(a.material, b.material);
  assert.deepEqual(a.material, {
    color: [0.5, 0.4, 0.3],
    opacity: 1,
    alphaMode: "OPAQUE",
    alphaCutoff: 0.5,
    metallic: 0.8,
    roughness: 0.2,
    doubleSided: true,
    emissive: [0.12, 0, 0],
  });
  assert.deepEqual(Array.from(a.mesh.positions), [0, 0, 1, 1, 0, 0, 0, 1, 0]);
  assert.deepEqual(Array.from(a.mesh.normals), [0, 0, 1, 0, 0, 1, 0, 0, 1]);
  assert.deepEqual(Array.from(a.mesh.uvs), [0, 0, 1, 0, 0, 1]);
  assert.deepEqual(Array.from(a.mesh.indices), [2, 1, 0]);
  const plain = scene.get("node_0_primitive_1");
  assert.deepEqual(Array.from(plain.mesh.indices), [0, 1, 2]);
  assert.equal(plain.mesh.positions, a.mesh.positions);
  assert.equal(plain.material.metallic, 1);
  assert.deepEqual(Array.from(scene.worldMatrix(a.id).slice(12)), [2, 2, 1, 1]);
  model.dispose();
  model.dispose();
});
test("select scenes, synthesize roots, and load engine-produced GLB", async () => {
  const model = importGLB(fixture(), { sceneIndex: 0 });
  assert.deepEqual(model.nodeIds, [null, null, null, "node_3"]);
  assert.equal(model.scene.size, 1);
  const inferred = importGLB(
    fixture((d) => {
      delete d.scene;
      delete d.scenes;
    }),
  );
  assert.equal(inferred.scene.update().length, 4);
  const sample = await loadModel(sculpture(30, 8));
  assert.equal(sample.scene.update()[0].mesh.indices.length, 1440);
  sample.dispose();
  assert.throws(() => importGLB(fixture(), { sceneIndex: 2 }), /sceneIndex/);
});

test("decomposes reflected, half-turn and quarter-turn matrices", () => {
  for (const m of [
    [0, 2, 0, 0, 3, 0, 0, 0, 0, 0, 4, 0, 1, 2, 3, 1],
    [2, 0, 0, 0, 0, -2, 0, 0, 0, 0, -3, 0, 3, 1, 2, 1],
    [-2, 0, 0, 0, 0, 2, 0, 0, 0, 0, -3, 0, 3, 1, 2, 1],
    [-2, 0, 0, 0, 0, -2, 0, 0, 0, 0, 3, 0, 3, 1, 2, 1],
    [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
  ]) {
    const { scene } = importGLB(
      fixture((d) => {
        d.nodes[3].matrix = m;
      }),
      { sceneIndex: 0 },
    );
    assert.ok(
      scene.worldMatrix("node_3").every((x, i) => Math.abs(x - m[i]) < 1e-5),
    );
  }
});
test("rejects corrupt containers, invalid bounds, unsupported features and broken hierarchy", () => {
  const data = fixture();
  for (const file of [
    null,
    "https://invalid.test/a.glb",
    data.slice(0, -1),
    new ArrayBuffer(28),
  ])
    assert.throws(() => importGLB(file), /GLB/);
  for (const [edit, message] of [
    [(d) => (d.buffers[0].uri = "outside.bin"), /uri/],
    [(d) => (d.bufferViews[0].byteLength = 82), /out of bounds/],
    [(d) => (d.bufferViews[0].byteStride = 6), /byteStride/],
    [(d) => (d.accessors[0].count = 1000000000), /bounds/],
    [(d) => (d.accessors[0].byteOffset = 1), /alignment/],
    [(d) => (d.accessors[2].normalized = false), /normalization/],
    [(d) => (d.accessors[2].count = 1), /TEXCOORD/],
    [(d) => (d.accessors[1].sparse = {}), /sparse/],
    [
      (_, bytes) => new DataView(bytes.buffer).setFloat32(0, NaN, true),
      /finite/,
    ],
    [(_, bytes) => (bytes[84] = 3), /index/],
    [(_, bytes) => (bytes[84] = 255), /restart/],
    [(d) => (d.nodes[0].children = [1]), /cycle/],
    [(d) => (d.nodes[2].children = [0]), /multiple parents/],
    [(d) => (d.nodes[3].rotation = [0, 0, 0, 0]), /quaternion/],
    [(d) => (d.nodes[2].scale = [0, 1, 1]), /scale/],
    [
      (d) =>
        (d.nodes[2].matrix = [
          1, 0.5, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
        ]),
      /shear/,
    ],
    [(d) => (d.meshes[0].primitives[0].mode = 1), /TRIANGLES/],
    [(d) => (d.meshes[0].primitives[0].attributes.COLOR_0 = 1), /COLOR_0/],
    [
      (d) => (d.materials[0].pbrMetallicRoughness.roughnessFactor = -1),
      /roughness/,
    ],
    [(d) => (d.materials[0].normalTexture = {}), /normalTexture/],
    [(d) => (d.materials[0].alphaMode = "ADD"), /alphaMode/],
    [(d) => (d.materials[0].alphaCutoff = 1.01), /alphaCutoff/],
    [(d) => (d.materials[0].alphaCutoff = null), /alphaCutoff/],
    [
      (d) => (d.materials[0].pbrMetallicRoughness.baseColorFactor[3] = -0.1),
      /baseColorFactor/,
    ],
    [(d) => (d.skins = [{}]), /skins/],
    [(d) => (d.animations = [{}]), /animations/],
    [
      (d) => (d.extensionsUsed = ["KHR_draco_mesh_compression"]),
      /extensionsUsed/,
    ],
    [(d) => (d.images = [{ uri: "https://invalid.test/a.png" }]), /URIs/],
  ])
    assert.throws(() => importGLB(fixture(edit)), message);
});

function textured(two = false, edit = () => {}) {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  return fixture((doc, bytes) => {
    doc.bufferViews.push({ buffer: 0, byteOffset: 88, byteLength: png.length });
    doc.images = [{ bufferView: 2, mimeType: "image/png" }];
    doc.textures = [{ source: 0 }, { source: two ? 1 : 0 }];
    if (two) doc.images.push({ ...doc.images[0] });
    doc.materials[0].pbrMetallicRoughness.baseColorTexture = { index: 0 };
    doc.materials.push({
      pbrMetallicRoughness: { baseColorTexture: { index: 1 } },
    });
    doc.meshes[0].primitives[1] = {
      attributes: { POSITION: 0, TEXCOORD_0: 2 },
      material: 1,
    };
    doc.buffers[0].byteLength = bytes.length + png.length;
    edit(doc);
    return Buffer.concat([bytes, png]);
  });
}
test("async images decode once per source and release on success, failure and dimension mismatch", async () => {
  const data = textured();
  assert.throws(() => importGLB(data), /loadModel/);
  const previous = globalThis.createImageBitmap;
  let closed = 0,
    decoded = 0;
  try {
    globalThis.createImageBitmap = async (blob, opts) => {
      decoded++;
      assert.equal(blob.type, "image/png");
      assert.equal(opts.premultiplyAlpha, "none");
      return {
        width: 1,
        height: 1,
        close() {
          closed++;
        },
      };
    };
    const result = await loadModel(data);
    const entries = result.scene.update();
    assert.equal(decoded, 1);
    assert.equal(
      entries[0].material.baseColorTexture,
      entries[1].material.baseColorTexture,
    );
    result.dispose();
    result.dispose();
    assert.equal(closed, 1);
    const delegate = globalThis.createImageBitmap;
    globalThis.createImageBitmap = async (...args) => {
      if (decoded === 2) throw Error("decode failure");
      return delegate(...args);
    };
    await assert.rejects(loadModel(textured(true)), /decode failed/);
    assert.equal(closed, 2);
    globalThis.createImageBitmap = async () => ({
      width: 2,
      height: 1,
      close() {
        closed++;
      },
    });
    await assert.rejects(loadModel(data), /dimensions/);
    assert.equal(closed, 3);
  } finally {
    if (previous === undefined) delete globalThis.createImageBitmap;
    else globalThis.createImageBitmap = previous;
  }
});

// Standalone GLB with a parent translation, child rotation and stepped scale.
// The mesh uses sequential indices and no renderer or DOM is required.
function animated(edit = () => {}) {
  const streams = [
    [0, 0, 0, 1, 0, 0, 0, 1, 0],
    [0, 2],
    [0, 1, 0, 4, 1, 0],
    [0, 0, 0, 1, 0, 0, -Math.SQRT1_2, -Math.SQRT1_2],
    [1, 1, 1, 2, 2, 2],
  ];
  const bytes = new Float32Array(streams.flat());
  let byteOffset = 0;
  const doc = {
    asset: { version: "2.0" },
    buffers: [{ byteLength: bytes.byteLength }],
    bufferViews: streams.map((s) => {
      const view = { buffer: 0, byteOffset, byteLength: s.length * 4 };
      byteOffset += view.byteLength;
      return view;
    }),
    accessors: ["VEC3", "SCALAR", "VEC3", "VEC4", "VEC3"].map((type, i) => ({
      type,
      componentType: 5126,
      count: i === 0 ? 3 : 2,
      bufferView: i,
      ...(i === 0
        ? { min: [0, 0, 0], max: [1, 1, 0] }
        : i === 1
          ? { min: [0], max: [2] }
          : {}),
    })),
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    nodes: [{ children: [1] }, { mesh: 0, translation: [1, 0, 0] }],
    scenes: [{ nodes: [0] }],
    scene: 0,
    animations: [
      {
        name: "move",
        samplers: [
          { input: 1, output: 2 },
          { input: 1, output: 3 },
          { input: 1, output: 4, interpolation: "STEP" },
        ],
        channels: [
          { sampler: 0, target: { node: 0, path: "translation" } },
          { sampler: 1, target: { node: 1, path: "rotation" } },
          { sampler: 2, target: { node: 1, path: "scale" } },
        ],
      },
    ],
  };
  edit(doc.animations[0], bytes, doc);
  return encode(doc, new Uint8Array(bytes.buffer));
}
test("animated GLB drives local TRS and world matrices with both importers", async () => {
  for (const model of [importGLB(animated()), await loadModel(animated())]) {
    const [clip] = model.animations;
    assert.equal(clip.name, "move");
    assert.equal(clip.duration, 2);
    const scene = model.scene;
    clip.seek(scene, 1);
    const matrix = scene.update()[0].matrix;
    assert.ok(Math.abs(matrix[0] - Math.SQRT1_2) < 1e-5);
    assert.ok(Math.abs(matrix[1] - Math.SQRT1_2) < 1e-5);
    assert.deepEqual([...matrix.slice(12)], [3, 1, 0, 1]);
    clip.seek(scene, 2);
    assert.deepEqual(scene.get("node_1").scale, [2, 2, 2]);
    clip.seek(scene, 2, { loop: true });
    assert.deepEqual(scene.get("node_1").scale, [1, 1, 1]);
  }
  assert.deepEqual(importGLB(fixture()).animations, []);
});
test("reject invalid animation channels, payloads and unsupported features", () => {
  for (const [edit, re] of [
    [(a) => (a.samplers[0].interpolation = "CUBICSPLINE"), /interpolation/],
    [(a) => (a.samplers[0].interpolation = "CUSTOM"), /interpolation/],
    [(a) => (a.channels[0].target.path = "weights"), /path/],
    [(a) => (a.channels[0].target.node = 3), /node/],
    [(a) => a.channels.push(a.channels[0]), /Duplicate/],
    [(a) => (a.samplers[1].output = 2), /width/],
    [(a) => (a.samplers[1].input = 0), /float times/],
    [(_, b) => (b[10] = 0), /increasing/],
    [(_, b) => (b[9] = -1), /nonnegative/],
    [(_, b) => (b[16] = NaN), /finite/],
    [(_, b) => (b[20] = 0), /quaternion/],
    [
      (_, b, d) =>
        (d.nodes[0].matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      /TRS/,
    ],
    [(_, b, d) => (d.meshes[0].primitives[0].indices = 1), /index/],
  ])
    assert.throws(() => importGLB(animated(edit)), re);
});

test("all PBR slots share decoded images and respect the selected scene", async (t) => {
  let decoded = 0,
    closed = 0;
  const previous = globalThis.createImageBitmap;
  t.after(() => {
    if (previous === undefined) delete globalThis.createImageBitmap;
    else globalThis.createImageBitmap = previous;
  });
  globalThis.createImageBitmap = async (blob, opts) => {
    assert.equal(opts.colorSpaceConversion, "none");
    decoded++;
    return {
      width: 1,
      height: 1,
      close() {
        closed++;
      },
    };
  };
  const data = textured(true, (d) => {
    const m = d.materials[0];
    m.alphaMode = "MASK";
    m.pbrMetallicRoughness.baseColorFactor[3] = 0.6;
    m.normalTexture = { index: 0, scale: -0.5 };
    m.occlusionTexture = { index: 0, strength: 0 };
    m.emissiveTexture = { index: 0 };
    m.pbrMetallicRoughness.metallicRoughnessTexture = { index: 0 };
  });
  const model = await loadModel(data, { sceneIndex: 0 });
  assert.equal(decoded, 1);
  const m = model.scene.update()[0].material;
  assert.ok(m.baseColorTexture);
  assert.equal(m.alphaMode, "MASK");
  assert.equal(m.opacity, 0.6);
  for (const role of [
    "normalTexture",
    "occlusionTexture",
    "emissiveTexture",
    "metallicRoughnessTexture",
  ])
    assert.equal(m[role], m.baseColorTexture);
  assert.equal(m.normalScale, -0.5);
  assert.equal(m.occlusionStrength, 0);
  model.dispose();
  assert.equal(closed, 1);
});

test("secondary maps require UV0, valid strengths and supported samplers", async () => {
  for (const [edit, re] of [
    [(m) => (m.normalTexture = { index: 0, scale: null }), /scale/],
    [(m) => (m.occlusionTexture = { index: 0, strength: 1.1 }), /strength/],
    [(m) => (m.emissiveTexture = { index: 0, texCoord: 1 }), /TEXCOORD_0/],
    [
      (m) => (m.pbrMetallicRoughness.metallicRoughnessTexture = { index: 3 }),
      /metallicRoughnessTexture/,
    ],
    [
      (m, d) => {
        delete m.pbrMetallicRoughness.baseColorTexture;
        m.normalTexture = { index: 0 };
        delete d.meshes[0].primitives[0].attributes.TEXCOORD_0;
      },
      /requires TEXCOORD_0/,
    ],
    [
      (m, d) => {
        d.samplers = [{ wrapS: 33071 }];
        d.textures[0].sampler = 0;
      },
      /sampler/,
    ],
  ])
    await assert.rejects(
      loadModel(textured(false, (d) => edit(d.materials[0], d))),
      re,
    );
});

function rig(edit = () => {}, weightType = 5121, jointType = 5121) {
  return fixture((d, bytes) => {
    const chunks = [bytes];
    function append(type, count, componentType, data, normalized = false) {
      const bufferView =
        d.bufferViews.push({
          buffer: 0,
          byteOffset: d.buffers[0].byteLength,
          byteLength: data.byteLength,
        }) - 1;
      chunks.push(new Uint8Array(data.buffer));
      d.buffers[0].byteLength += data.byteLength;
      return (
        d.accessors.push({
          type,
          count,
          componentType,
          bufferView,
          normalized,
        }) - 1
      );
    }
    const Joint = jointType === 5121 ? Uint8Array : Uint16Array;
    const Weight =
      weightType === 5121
        ? Uint8Array
        : weightType === 5123
          ? Uint16Array
          : Float32Array;
    const one = weightType === 5121 ? 255 : weightType === 5123 ? 65535 : 1;
    const joints = new Joint([0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]);
    const weights = new Weight([
      one,
      0,
      0,
      0,
      one,
      0,
      0,
      0,
      one / 3,
      (2 * one) / 3,
      0,
      0,
    ]);
    const binds = new Float32Array([
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0,
      0, 1, 0, -1, 0, 0, 1,
    ]);
    const part = d.meshes[0].primitives[0];
    part.attributes.JOINTS_0 = append("VEC4", 3, jointType, joints);
    part.attributes.WEIGHTS_0 = append(
      "VEC4",
      3,
      weightType,
      weights,
      weightType !== 5126,
    );
    d.meshes[0].primitives = [part, part];
    d.nodes = [
      { mesh: 0, skin: 0 },
      { children: [2] },
      { translation: [1, 0, 0] },
      { mesh: 1 },
    ];
    d.scenes = [{ nodes: [3] }, { nodes: [0, 1] }];
    d.skins = [
      {
        joints: [1, 2],
        skeleton: 1,
        inverseBindMatrices: append("MAT4", 2, 5126, binds),
      },
    ];
    d.animations = [
      {
        channels: [{ sampler: 0, target: { node: 2, path: "translation" } }],
        samplers: [
          {
            input: append("SCALAR", 2, 5126, new Float32Array([0, 1])),
            output: append(
              "VEC3",
              2,
              5126,
              new Float32Array([1, 0, 0, 4, 0, 0]),
            ),
          },
        ],
      },
    ];
    edit(d, { weights, joints, binds, attrs: part.attributes, append });
    return Buffer.concat(chunks);
  });
}

test("animated skin binds every primitive after resolving joints, preserving source geometry", async () => {
  for (const model of [
    importGLB(rig()),
    await loadModel(rig(undefined, 5123, 5123)),
    importGLB(rig(undefined, 5126)),
  ]) {
    const { scene, animations } = model;
    const [a, b] = scene.update();
    assert.notEqual(a.mesh, b.mesh);
    const source = scene.get("node_0_primitive_0").mesh;
    assert.deepEqual(a.mesh.positions, source.positions);
    animations[0].seek(scene, 1);
    const items = scene.update();
    for (const { mesh } of items)
      assert.deepEqual([...mesh.positions], [0, 0, 1, 4, 0, 0, 2, 1, 0]);
    assert.equal(source.positions[3], 1);
    model.dispose();
  }
  const omitted = importGLB(rig(), { sceneIndex: 0 });
  assert.deepEqual(omitted.animations, []);
  assert.equal(omitted.scene.update().length, 1);
  const identity = importGLB(rig((d) => delete d.skins[0].inverseBindMatrices));
  assert.equal(identity.scene.update()[0].mesh.positions[3], 2);
});

test("reject malformed skins even outside the selected scene", () => {
  for (const [edit, re] of [
    [(d) => (d.skins[0].joints = [1, 1]), /unique/],
    [(d) => (d.skins[0].joints = [1, 9]), /joints/],
    [(d) => (d.skins[0].skeleton = 2), /skeleton/],
    [(d) => (d.scenes[1].nodes = [0]), /outside scene/],
    [(d) => delete d.nodes[0].mesh, /requires a mesh/],
    [(d) => (d.nodes[0].skin = 7), /skin/],
    [(d) => (d.accessors[6].count = 1), /inverseBindMatrices/],
    [(d) => (d.accessors[5].normalized = false), /WEIGHTS/],
    [(d) => (d.accessors[4].normalized = true), /JOINTS/],
    [(d) => (d.accessors[4].count = 2), /JOINTS/],
    [(_, x) => delete x.attrs.WEIGHTS_0, /WEIGHTS/],
    [(_, x) => (x.joints[3] = 2), /JOINTS/],
    [(_, x) => (x.weights[0] = 254), /WEIGHTS/],
    [(_, x) => (x.binds[0] = 0), /invertible/],
    [(_, x) => (x.binds[3] = 1), /affine/],
    [(_, x) => (x.binds[4] = NaN), /non-finite/],
  ])
    assert.throws(() => importGLB(rig(edit), { sceneIndex: 0 }), re);
});

test("positive joint influences must be unique per accessor pair, even outside the selected scene", () => {
  const duplicate = rig((_, { joints }) => {
    joints[9] = 0;
  });
  for (const sceneIndex of [0, 1])
    assert.throws(
      () => importGLB(duplicate, { sceneIndex }),
      /duplicate nonzero joint influence at vertex 2/,
    );

  for (const reuseWeights of [true, false]) {
    const file = rig((doc, { append, attrs, joints, weights }) => {
      const attributes = { ...attrs };
      if (reuseWeights) {
        const other = joints.slice();
        other[9] = 0;
        attributes.JOINTS_0 = append("VEC4", 3, 5121, other);
      } else {
        const other = weights.slice();
        other[0] = 127;
        other[3] = 128;
        attributes.WEIGHTS_0 = append("VEC4", 3, 5121, other, true);
      }
      doc.meshes[0].primitives[1] = { attributes };
    });
    assert.throws(() => importGLB(file), /primitives\[1\].JOINTS_0: duplicate/);
  }
});

test("expanded skin limit counts all instances of a shared joint list", () => {
  const file = rig((d) => {
    delete d.skins[0].inverseBindMatrices;
    for (let i = 0; i < 255; i++) {
      d.skins[0].joints.push(d.nodes.length);
      d.nodes[1].children.push(d.nodes.length);
      d.nodes.push({});
    }
    for (let i = 0; i < 127; i++) {
      d.scenes[1].nodes.push(d.nodes.length);
      d.nodes.push({ mesh: 0, skin: 0 });
    }
  });
  assert.throws(() => importGLB(file), /expanded skin/);
  assert.equal(importGLB(file, { sceneIndex: 0 }).scene.size, 1);
});

test("GLB cubic channels preserve tangent triples and scale by the time interval", () => {
  const file = fixture((d, bytes) => {
    const keys = new Float32Array([
      0, 2, 0, 0, 0, 1, 0, 0, 4, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0,
    ]);
    d.bufferViews.push(
      { buffer: 0, byteOffset: 88, byteLength: 8 },
      { buffer: 0, byteOffset: 96, byteLength: 72 },
    );
    d.buffers[0].byteLength += keys.byteLength;
    d.accessors.push(
      {
        bufferView: 2,
        type: "SCALAR",
        count: 2,
        componentType: 5126,
        min: [0],
        max: [2],
      },
      { bufferView: 3, type: "VEC3", count: 6, componentType: 5126 },
    );
    d.animations = [
      {
        samplers: [{ input: 4, output: 5, interpolation: "CUBICSPLINE" }],
        channels: [{ sampler: 0, target: { node: 0, path: "translation" } }],
      },
    ];
    return Buffer.concat([bytes, new Uint8Array(keys.buffer)]);
  });
  const { scene, animations } = importGLB(file);
  animations[0].seek(scene, 1);
  assert.deepEqual(scene.get("node_0").position, [4, 0, 0]);
});

test("material opacity survives all alpha modes, including a zero cutoff", async () => {
  for (const alphaMode of ["OPAQUE", "MASK", "BLEND"]) {
    const file = fixture((doc) => {
      const m = doc.materials[0];
      m.alphaMode = alphaMode;
      if (alphaMode === "MASK") m.alphaCutoff = 0;
      m.pbrMetallicRoughness.baseColorFactor[3] = 0.25;
    });
    for (const model of [importGLB(file), await loadModel(file)]) {
      const { material } = model.scene.get("node_2");
      assert.equal(material.alphaMode, alphaMode);
      assert.equal(material.opacity, 0.25);
      assert.equal(material.alphaCutoff, alphaMode === "MASK" ? 0 : 0.5);
    }
  }
});

function tangentFixture(edit = () => {}) {
  return fixture((doc, bytes) => {
    const bin = new Uint8Array(bytes.length + 48);
    bin.set(bytes);
    const values = new Float32Array(bin.buffer, bytes.length);
    values.set([1, 0, 0, -1, 0, 1, 0, 1, -1, 0, 0, -1]);
    doc.buffers[0].byteLength = bin.length;
    doc.bufferViews.push({
      buffer: 0,
      byteOffset: bytes.length,
      byteLength: 48,
    });
    const accessor = {
      type: "VEC4",
      componentType: 5126,
      count: 3,
      bufferView: 2,
    };
    doc.accessors.push(accessor);
    const parts = doc.meshes[0].primitives;
    const attributes = { ...parts[0].attributes, TANGENT: 4 };
    parts[1] = { ...parts[0], attributes };
    edit(attributes, accessor, values);
    return bin;
  });
}

test("tangent accessor preserves handedness and distinguishes otherwise identical layouts", () => {
  const { scene } = importGLB(tangentFixture());
  const a = scene.get("node_0_primitive_0").mesh;
  const b = scene.get("node_0_primitive_1").mesh;
  assert.equal(a.positions, b.positions);
  assert.equal(a.tangents, undefined);
  assert.deepEqual([...b.tangents], [1, 0, 0, -1, 0, 1, 0, 1, -1, 0, 0, -1]);
  for (const edit of [
    (attrs) => delete attrs.NORMAL,
    (attrs) => (attrs.TANGENT = 1),
    (_, a) => (a.count = 2),
    (_, a) => Object.assign(a, { componentType: 5121, normalized: true }),
    (_, a) => (a.componentType = 5123),
    (_, a, v) => (v[0] = 0.99),
    (_, a, v) => (v[11] = 0),
  ])
    assert.throws(() => importGLB(tangentFixture(edit)), /TANGENT/);
});

function litFixture(edit = () => {}) {
  return fixture((doc) => {
    const lights = [
      { type: "point", intensity: 0, range: 8, color: [1, 0.25, 0] },
      { type: "spot", spot: {} },
      { type: "directional" },
    ];
    doc.extensionsUsed = doc.extensionsRequired = ["KHR_lights_punctual"];
    doc.extensions = { KHR_lights_punctual: { lights } };
    doc.nodes.forEach((node, i) => {
      node.extensions = { KHR_lights_punctual: { light: [0, 1, 0, 2][i] } };
    });
    edit(doc, lights);
  });
}

test("required punctual lights expand once per selected transform, independent of primitive count", async () => {
  const file = litFixture();
  const point = { type: "point", intensity: 0, range: 8, color: [1, 0.25, 0] };
  for (const model of [
    importGLB(file),
    inspectGLB(file),
    await loadModel(file),
  ]) {
    assert.deepEqual(model.lights, [
      {
        node: "node_1",
        type: "spot",
        intensity: 1,
        color: [1, 1, 1],
        innerConeAngle: 0,
        outerConeAngle: Math.PI / 4,
      },
      { ...point, node: "node_0" },
      { ...point, node: "node_2" },
    ]);
  }
  assert.deepEqual(importGLB(file, { sceneIndex: 0 }).lights, [
    { node: "node_3", type: "directional", color: [1, 1, 1], intensity: 1 },
  ]);
  assert.deepEqual(importGLB(fixture()).lights, []);
  const optional = litFixture((d, lights) => {
    delete d.extensionsRequired;
    lights[1].spot = { innerConeAngle: 0.1, outerConeAngle: Math.PI / 2 };
  });
  assert.equal(importGLB(optional).lights[0].innerConeAngle, 0.1);
});

test("punctual lights validate declarations, nested extensions and unselected nodes", () => {
  for (const [edit, pattern] of [
    [(d) => delete d.extensionsUsed, /extensionsUsed/],
    [(d) => delete d.extensions, /lights/],
    [(d) => (d.extensionsRequired = ["unknown"]), /extensionsRequired/],
    [(d) => d.extensionsUsed.push("KHR_lights_punctual"), /extensionsUsed/],
    [(d) => (d.extensions.unknown = {}), /unsupported extensions/],
    [(d) => (d.nodes[3].extensions.unknown = {}), /unsupported extensions/],
    [(d) => (d.nodes[3].extensions.KHR_lights_punctual.light = 3), /light/],
    [
      (d) => (d.materials[0].extensions = d.extensions),
      /unsupported extensions/,
    ],
    [(_, l) => (l[2].extensions = {}), /unsupported extensions/],
    [(_, l) => (l[2].type = "area"), /type/],
    [(_, l) => (l[2].range = 3), /range/],
    [(_, l) => (l[0].range = 0), /range/],
    [(_, l) => (l[0].color = [1, 0, 1.01]), /color/],
    [(_, l) => (l[0].intensity = -1), /intensity/],
    [(_, l) => (l[0].spot = {}), /spot/],
    [(_, l) => delete l[1].spot, /spot/],
    [(_, l) => (l[1].spot.innerConeAngle = Math.PI / 4), /innerConeAngle/],
    [(_, l) => (l[1].spot.outerConeAngle = 1.6), /outerConeAngle/],
  ])
    assert.throws(() => importGLB(litFixture(edit)), pattern);
});
