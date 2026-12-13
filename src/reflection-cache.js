// One snapshot per target. The renderer tracks scene/geometry and probe
// revisions separately. Compare unjittered camera and packed lights exactly.
export function reflectionCache() {
  const matrix = new Float32Array(16);
  const position = new Float64Array(3);
  let valid = false,
    width,
    height,
    lights;
  return {
    // Consume validity before starting work. Only a completed frame can
    // publish the target, even when rendering throws after a partial write.
    reset() {
      const previous = valid;
      valid = false;
      return previous;
    },
    matches(w, h, m, eye, data) {
      return (
        width === w &&
        height === h &&
        matrix.every((v, i) => v === m[i]) &&
        position.every((v, i) => v === eye[i]) &&
        lights?.length === data?.length &&
        (!lights || lights.every((v, i) => v === data[i]))
      );
    },
    commit(w, h, m, eye, data) {
      width = w;
      height = h;
      matrix.set(m);
      position.set(eye);
      if (lights?.length !== data?.length) lights = data?.slice();
      else if (data) lights.set(data);
      valid = true;
    },
  };
}
