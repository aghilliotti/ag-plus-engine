import { Application, Entity, Color } from "playcanvas";

// The full PlayCanvas pipeline lives in its own entry, outside ag-plus.js.
export function createSceneApp(
  canvas,
  {
    onUpdate,
    onInput,
    background = [0.02, 0.03, 0.05, 1],
    maxPixelRatio = 2,
  } = {},
) {
  const app = new Application(canvas, {
    graphicsDeviceOptions: { alpha: true, antialias: true },
    devtools: false,
  });
  const make = (name, type, settings) => {
    const e = new Entity(name, app);
    e.addComponent(type, settings);
    app.root.addChild(e);
    return e;
  };
  const camera = make("Camera", "camera", {
    clearColor: new Color(...background),
    fov: 40,
    nearClip: 0.01,
    farClip: 1000,
  });
  camera.setPosition(0, 0, 6);
  const key = make("Sun", "light", {
    type: "directional",
    intensity: 1.7,
    color: new Color(1, 0.93, 0.81),
  });
  key.setEulerAngles(42, 27, 0);
  const fill = make("Rim", "light", {
    type: "directional",
    intensity: 1.1,
    color: new Color(0.44, 0.72, 1),
  });
  fill.setEulerAngles(-130, 48, 0);
  app.scene.ambientLight = new Color(0.48, 0.51, 0.57);
  const observer = new ResizeObserver(resize);
  function resize() {
    const ratio = Math.min(devicePixelRatio, maxPixelRatio);
    app.graphicsDevice.resizeCanvas(
      Math.max(1, Math.round(canvas.clientWidth * ratio)),
      Math.max(1, Math.round(canvas.clientHeight * ratio)),
    );
  }
  observer.observe(canvas);
  resize();
  const events = new AbortController();
  const models = new Set();
  let disposed = false;
  function discard(asset) {
    if (asset) {
      asset.unload();
      app.assets.remove(asset);
    }
  }
  async function loadGLB(source, { autoplay = true } = {}) {
    if (disposed) throw Error("Scene disposed");
    const bytes = source instanceof Blob ? await source.arrayBuffer() : source;
    if (
      !(bytes instanceof ArrayBuffer) ||
      bytes.byteLength < 28 ||
      bytes.byteLength > 128 * 1024 ** 2
    )
      throw Error("Expected embedded GLB under 128 MiB");
    const view = new DataView(bytes);
    const word = (i) => view.getUint32(i, true);
    if (
      word(0) !== 0x46546c67 ||
      word(4) !== 2 ||
      word(8) !== bytes.byteLength ||
      word(16) !== 0x4e4f534a ||
      word(12) > bytes.byteLength - 20
    )
      throw Error("Invalid glTF 2.0 binary");
    const doc = JSON.parse(
      new TextDecoder().decode(new Uint8Array(bytes, 20, word(12))),
    );
    if (
      doc.asset?.version !== "2.0" ||
      doc.buffers?.length !== 1 ||
      doc.buffers[0].uri !== undefined ||
      doc.images?.some((img) => img.uri !== undefined)
    )
      throw Error("Embed all buffers and images in one GLB");
    if (doc.extensionsRequired?.length)
      throw Error("Export without required extensions");
    if (disposed) throw Error("Scene disposed");
    const url = URL.createObjectURL(
      new Blob([bytes], { type: "model/gltf-binary" }),
    );
    let asset, root;
    try {
      await new Promise((resolve, reject) =>
        app.assets.loadFromUrlAndFilename(
          url,
          "scene.glb",
          "container",
          (err, a) => {
            asset = a;
            if (err) reject(new Error(String(err)));
            else resolve();
          },
        ),
      );
      if (disposed) throw Error("Scene disposed");
      const res = asset.resource;
      root = res.instantiateRenderEntity();
      for (const c of root.findComponents("camera")) c.enabled = false;
      app.root.addChild(root);
      const clips = res.animations.map(
        (a, i) => a.resource.name || "Clip " + (i + 1),
      );
      if (clips.length) root.addComponent("anim", { activate: true });
      const model = {
        root,
        clips,
        textures: res.textures.length,
        materials: res.materials.length,
        play(index = 0, loop = true) {
          if (!models.has(model)) throw Error("Model disposed");
          if (!Number.isInteger(index) || !res.animations[index])
            throw RangeError("Unknown animation");
          root.anim.removeStateGraph();
          root.anim.assignAnimation(
            "Motion",
            res.animations[index].resource,
            undefined,
            1,
            loop,
          );
          root.anim.speed = 1;
          root.anim.playing = true;
        },
        dispose() {
          if (!models.delete(model)) return;
          root.destroy();
          discard(asset);
        },
      };
      models.add(model);
      if (autoplay && clips.length) model.play();
      return model;
    } catch (err) {
      if (!disposed) {
        root?.destroy();
        discard(asset);
      }
      throw err;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const api = {
    app,
    camera,
    key,
    fill,
    loadGLB,
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      events.abort();
      for (const m of models) m.dispose();
      app.destroy();
    },
  };
  if (onInput)
    for (const name of [
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
      "keydown",
      "keyup",
    ])
      canvas.addEventListener(name, (e) => onInput(e, api), {
        signal: events.signal,
      });
  if (onUpdate) app.on("update", (dt) => onUpdate(dt, api));
  app.start();
  return api;
}
