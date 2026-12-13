// The queue resolves and copies both timestamps before a later submission
// can overwrite them. Only the asynchronous readback buffers need a ring.
const pairBytes = 16,
  capacity = 4;
export const timestampBytes = pairBytes * (capacity + 1);

export function createTimestampTimer(device) {
  const U = GPUBufferUsage;
  const querySet = device.createQuerySet({ type: "timestamp", count: 2 });
  const resolve = device.createBuffer({
    size: pairBytes,
    usage: U.QUERY_RESOLVE | U.COPY_SRC,
  });
  const first = { querySet, beginningOfPassWriteIndex: 0 };
  const last = { querySet, endOfPassWriteIndex: 1 };
  const both = { ...first, ...last };
  let dead = false;
  const slots = Array.from({ length: capacity }, () => {
    const buffer = device.createBuffer({
      size: pairBytes,
      usage: U.MAP_READ | U.COPY_DST,
    });
    let busy = false;
    return {
      first,
      last,
      both,
      get busy() {
        return busy;
      },
      encode(encoder) {
        encoder.resolveQuerySet(querySet, 0, 2, resolve, 0);
        encoder.copyBufferToBuffer(resolve, 0, buffer, 0, pairBytes);
      },
      async read() {
        busy = true;
        try {
          await buffer.mapAsync(GPUMapMode.READ);
          if (dead) return null;
          const [start, end] = new BigUint64Array(buffer.getMappedRange());
          // Subtract before converting so long-running clocks retain precision.
          const ns = Number(end - start);
          return ns > 0 && Number.isSafeInteger(ns) ? ns / 1e6 : null;
        } catch {
          // Maps can fail on device loss, shutdown or browser restrictions.
          return null;
        } finally {
          if (!dead && buffer.mapState === "mapped") buffer.unmap();
          busy = false;
        }
      },
      destroy() {
        buffer.destroy();
      },
    };
  });
  return {
    // Draw encodes and submits synchronously. A failed encode before read()
    // therefore leaves this slot available for the next frame.
    next: () => (dead ? undefined : slots.find((slot) => !slot.busy)),
    dispose() {
      if (dead) return;
      dead = true;
      for (const slot of slots) slot.destroy();
      resolve.destroy();
      querySet.destroy();
    },
  };
}
