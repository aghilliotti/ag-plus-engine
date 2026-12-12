import { selectTiles, TileStream } from "./streaming.js";

// A cell subtends roughly (span / segments) * focalLength / distance pixels.
// selectTiles uses the nearest distance with small near-field regularizers.
// Budget and maxLevel are hard bounds, so the requested error is a target.
export function selectScreenTiles({
  height,
  fovY,
  pixels = 6,
  segments = 32,
  ...options
}) {
  if (
    ![height, fovY, pixels, segments].every(
      (v) => Number.isFinite(v) && v > 0,
    ) ||
    fovY >= Math.PI ||
    !Number.isSafeInteger(segments)
  )
    throw RangeError("Invalid projection or tile resolution");
  const focal = height / (2 * Math.tan(fovY / 2));
  const tree = selectTiles({ ...options, detail: focal / (segments * pixels) });
  for (const page of tree.pages)
    page.pixelError = (page.error * focal) / segments;
  return tree;
}

// Each address owns a mesh and a single RGBA8 array layer. TileStream only
// replaces a parent when all four children have both resources. Extra layers
// cover completions waiting for admission into a full LRU cache.
export class VirtualSurface extends TileStream {
  constructor({
    gl,
    side,
    capacity = 144,
    concurrency = 3,
    load,
    upload,
    release = () => {},
    onError,
  }) {
    const layers = capacity + concurrency;
    if (
      ![side, capacity, concurrency].every(
        (v) => Number.isSafeInteger(v) && v > 0,
      ) ||
      ![load, upload, release].every((v) => typeof v === "function") ||
      layers > gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS) ||
      side > gl.getParameter(gl.MAX_TEXTURE_SIZE)
    )
      throw RangeError(
        "Invalid surface dimensions, callbacks or array capacity",
      );
    const target = gl.TEXTURE_2D_ARRAY;
    const texture = gl.createTexture();
    if (!texture) throw Error("Surface texture unavailable");
    const slots = Array.from({ length: layers }, (_, i) => layers - 1 - i);
    function bind(fn) {
      const previous = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY);
      gl.bindTexture(target, texture);
      try {
        fn();
      } finally {
        gl.bindTexture(target, previous);
      }
    }
    bind(() => {
      gl.texStorage3D(target, 1, gl.RGBA8, side, side, layers);
      for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(target, filter, gl.LINEAR);
      for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(target, axis, gl.CLAMP_TO_EDGE);
    });
    super({
      capacity,
      concurrency,
      onError,
      async load(page, signal) {
        const data = await load(page, signal);
        if (signal.aborted) throw Error("Surface disposed");
        if (
          !(data.pixels instanceof Uint8Array) ||
          data.pixels.length !== side * side * 4
        )
          throw RangeError("Expected one RGBA8 page");
        const layer = slots.pop();
        if (layer === undefined) throw Error("Surface pool exhausted");
        try {
          bind(() =>
            gl.texSubImage3D(
              target,
              0,
              0,
              0,
              layer,
              side,
              side,
              1,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              data.pixels,
            ),
          );
          const mesh = upload(page, data);
          return {
            mesh,
            layer,
            uv: [page.left, page.top, 1 / page.span, layer],
          };
        } catch (e) {
          slots.push(layer);
          throw e;
        }
      },
      release({ mesh, layer }) {
        slots.push(layer);
        release(mesh);
      },
    });
    this.texture = texture;
    this.gl = gl;
    this.textureBytes = layers * side * side * 4;
  }
  dispose() {
    if (this.disposed) return;
    super.dispose();
    this.gl.deleteTexture(this.texture);
    this.texture = null;
  }
}
