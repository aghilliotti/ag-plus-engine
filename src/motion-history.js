// Draw order changes on every pan, but the *slots* move with the items.
// Capture a lookup only if a scene edit repurposes a slot for another ID.
// Snapshot before the first reassignment, while the previous draw order and
// visible prefix are intact. Earlier transform edits haven't changed prior.
export function motionIdentity(group, slot, id) {
  if (slot.id === id) return;
  if (slot.id !== undefined && group.motion && !group.remap) {
    const remap = new Map();
    for (let i = 0; i < group.visible; i++) {
      const previous = group.order[i];
      remap.set(previous.id, previous.prior);
    }
    group.remap = remap;
  }
  slot.id = id;
}

// A zero matrix tells the shader that the instance had no history.
const absent = new Float32Array(16);
export function syncMotion(gl, g, stats) {
  const remap = g.remap;
  g.remap = null;
  const previous = g.motionFrame ?? 0;
  g.motionFrame = previous + 1;
  g.settle = false;
  // Even an empty frame with a released VAO invalidates visibility stamps.
  if (!g.motion || !g.vao) return;
  let bound = false;
  if (g.motionData?.length !== g.data.length) {
    g.motionData = new Float32Array(g.data.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.motion);
    bound = true;
    gl.bufferData(gl.ARRAY_BUFFER, g.motionData.byteLength, gl.DYNAMIC_DRAW);
    g.motionRefs.length = 0;
  }
  // Skip large clean gaps, but keep the call count bounded for a scattered
  // workload. Never split a dense edit. Each matrix occupies 64 bytes.
  const gap = Math.max(8, Math.ceil(g.visible / 64));
  let first = -1,
    last = -1;
  function flush() {
    if (!bound) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.motion);
      bound = true;
    }
    const n = last - first + 1;
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      64 * first,
      g.motionData,
      16 * first,
      16 * n,
    );
    stats.uploadedBytes += 64 * n;
  }
  for (let i = 0; i < g.visible; i++) {
    const slot = g.order[i];
    const old = remap
      ? (remap.get(slot.id) ?? absent)
      : slot.seen === previous
        ? slot.prior
        : absent;
    slot.seen = g.motionFrame;
    slot.prior = slot.matrix;
    if (old !== slot.matrix) g.settle = true;
    if (g.motionRefs[i] === old) continue;
    g.motionRefs[i] = old;
    g.motionData.set(old, 16 * i);
    if (first >= 0 && i - last > gap) {
      flush();
      first = -1;
    }
    if (first < 0) first = i;
    last = i;
  }
  if (first >= 0) flush();
  g.motionRefs.length = g.visible;
}
