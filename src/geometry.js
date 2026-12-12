// Keep this function closed over built-ins only. The worker embeds its source,
// so minified classic scripts and ES modules use the same validation and math.
function buildGeometry({ positions, indices, normals, uvs, tangents }) {
  function size(values, name, stride) {
    if (
      !Array.isArray(values) &&
      !(ArrayBuffer.isView(values) && typeof values.length === "number")
    )
      throw TypeError(name + " must be a numeric array");
    if (!values.length || values.length % stride)
      throw RangeError(name + " must contain complete groups of " + stride);
    return values.length / stride;
  }
  const count = size(positions, "positions", 3);
  size(indices, "indices", 3);
  function attribute(values, name, stride) {
    if (size(values, name, stride) !== count)
      throw RangeError(name + " must match the position count");
    const result = new Float32Array(values.length);
    for (let i = 0; i < result.length; i++) {
      const v = values[i];
      if (!Number.isFinite(v) || !Number.isFinite(Math.fround(v)))
        throw RangeError(name + "[" + i + "] must be a finite float32");
      result[i] = v;
    }
    return result;
  }
  const p = attribute(positions, "positions", 3);
  const faces =
    count <= 65536
      ? new Uint16Array(indices.length)
      : new Uint32Array(indices.length);
  for (let i = 0; i < faces.length; i++) {
    const k = indices[i];
    if (!Number.isInteger(k) || k < 0 || k >= count)
      throw RangeError("indices[" + i + "] must be a valid vertex index");
    faces[i] = k;
  }
  const n =
    normals === undefined
      ? new Float32Array(p.length)
      : attribute(normals, "normals", 3);
  const mesh = { positions: p, indices: faces, normals: n };
  if (uvs !== undefined) mesh.uvs = attribute(uvs, "uvs", 2);
  // Cross products of finite float32 edges can overflow or underflow float32.
  const sums = normals === undefined ? new Float64Array(p.length) : n;
  if (normals === undefined) {
    for (let i = 0; i < faces.length; i += 3) {
      const a = 3 * faces[i],
        b = 3 * faces[i + 1],
        c = 3 * faces[i + 2];
      const x = p[b] - p[a],
        y = p[b + 1] - p[a + 1],
        z = p[b + 2] - p[a + 2];
      const u = p[c] - p[a],
        v = p[c + 1] - p[a + 1],
        w = p[c + 2] - p[a + 2];
      const nx = y * w - z * v,
        ny = z * u - x * w,
        nz = x * v - y * u;
      for (let j = i; j < i + 3; j++) {
        const k = 3 * faces[j];
        sums[k] += nx;
        sums[k + 1] += ny;
        sums[k + 2] += nz;
      }
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const length = Math.hypot(sums[i], sums[i + 1], sums[i + 2]);
    if (!length) {
      if (normals !== undefined)
        throw RangeError("normals must be nonzero at vertex " + i / 3);
      n[i + 1] = 1;
    } else {
      n[i] = sums[i] / length;
      n[i + 1] = sums[i + 1] / length;
      n[i + 2] = sums[i + 2] / length;
    }
  }
  if (tangents !== undefined) {
    const frame = attribute(tangents, "tangents", 4);
    for (let i = 0; i < frame.length; i += 4) {
      if (
        Math.abs(Math.hypot(frame[i], frame[i + 1], frame[i + 2]) - 1) >
          0.001 ||
        Math.abs(frame[i + 3]) !== 1
      )
        throw RangeError("Invalid tangent at vertex " + i / 4);
    }
    mesh.tangents = frame;
  }
  return mesh;
}

function workerSource() {
  return `self.onmessage = function(event) {
    try {
      const mesh = (${buildGeometry.toString()})(event.data);
      self.postMessage({mesh}, Object.values(mesh).map(a => a.buffer));
    } catch (e) {
      self.postMessage({name:e.name, message:e.message});
    }
  }`;
}

export async function prepareGeometry(input, { signal, worker = true } = {}) {
  if (typeof worker !== "boolean") throw TypeError("worker must be boolean");
  if (
    signal !== undefined &&
    (typeof signal?.aborted !== "boolean" ||
      typeof signal.addEventListener !== "function" ||
      typeof signal.removeEventListener !== "function")
  )
    throw TypeError("signal must be an AbortSignal");
  if (signal?.aborted) throw signal.reason;
  const { positions, indices, normals, uvs, tangents } = input;
  const data = { positions, indices, normals, uvs, tangents };
  if (worker && typeof Worker === "function") {
    let url, task, cancel, result;
    try {
      url = URL.createObjectURL(
        new Blob([workerSource()], { type: "text/javascript" }),
      );
      task = new Worker(url);
      result = await new Promise((resolve, reject) => {
        cancel = () => reject(signal.reason);
        signal?.addEventListener("abort", cancel, { once: true });
        if (signal?.aborted) return cancel();
        task.onmessage = (e) => resolve(e.data);
        // A policy can reject a blob worker asynchronously after construction.
        task.onerror = (e) => {
          e.preventDefault();
          resolve(null);
        };
        task.onmessageerror = () => resolve(null);
        task.postMessage(data); // Clone inputs. Only transfer output buffers.
      });
    } catch {
      // Worker construction or structured cloning unavailable. Validate locally.
    } finally {
      if (cancel) signal?.removeEventListener("abort", cancel);
      task?.terminate();
      if (url) URL.revokeObjectURL(url);
    }
    if (signal?.aborted) throw signal.reason;
    if (result?.mesh) return result.mesh;
    if (result?.message) {
      const ErrorType = result.name === "TypeError" ? TypeError : RangeError;
      throw new ErrorType(result.message);
    }
  }
  await Promise.resolve();
  if (signal?.aborted) throw signal.reason;
  return buildGeometry(data);
}
