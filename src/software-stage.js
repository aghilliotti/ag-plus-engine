// Optional CPU preview. Only the final RGBA buffer crosses the canvas boundary.
// The camera basis is left-handed in view space, with positive depth in front.
import { prepareLightData } from "./lights.js";

const white = [1, 1, 1],
  zero = [0, 0, 0];
function vector(v) {
  if (v?.length !== 3 || !Array.from(v).every(Number.isFinite))
    throw RangeError("Invalid vector");
  return v;
}
function unit([x, y, z]) {
  const d = Math.hypot(x, y, z);
  if (!(d > 1e-10) || !Number.isFinite(d))
    throw RangeError("Degenerate direction");
  return [x / d, y / d, z / d];
}
function cross([x, y, z], [a, b, c]) {
  return [y * c - z * b, z * a - x * c, x * b - y * a];
}
function color(v) {
  vector(v);
  if (v.some((x) => x < 0)) throw RangeError("Invalid color");
  return v;
}
function encode(x) {
  // Filmic shoulder with an inexpensive display transfer.
  return (
    255 *
    Math.sqrt(
      Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)),
    )
  );
}

export function createSoftwareStage(
  canvas,
  {
    background = [0.015, 0.023, 0.05],
    ambient = 0.16,
    sun = [0.5, 1, 0.5],
    sunIntensity = 1,
    lights = [],
    irradiance,
    haze = 0,
    hazeColor = [0.16, 0.23, 0.36],
  } = {},
) {
  const lightData = prepareLightData(lights);
  const [sx, sy, sz] = unit(vector(sun));
  color(background);
  color(hazeColor);
  if (
    ![ambient, sunIntensity, haze].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 1e6,
    )
  )
    throw RangeError("Invalid lighting");
  if (
    irradiance &&
    (!(irradiance.data instanceof Uint8Array) ||
      irradiance.uniforms?.length !== 8 ||
      irradiance.size?.length !== 3 ||
      !irradiance.size.every(
        (x) => Number.isInteger(x) && x >= 2 && x <= 128,
      ) ||
      irradiance.data.length !== irradiance.size.reduce((a, b) => a * b, 4))
  )
    throw TypeError("Expected irradiance volume");
  let ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw Error("Software stage requires a fresh 2D canvas");
  let W,
    H,
    frame,
    depth,
    ids,
    normals,
    positions = new Float32Array(0);
  let focal, near, far, itemIndex, submitted, normalX, normalY, normalZ;
  const aClip = new Float64Array(12);
  function triangle(ax, ay, az, bx, by, bz, cx, cy, cz) {
    // Interpolate reciprocal depth in screen space, including across clipped edges.
    const A = 1 / az,
      B = 1 / bz,
      C = 1 / cz;
    ax = ax * focal * A + (W - 1) / 2;
    ay = (H - 1) / 2 - ay * focal * A;
    bx = bx * focal * B + (W - 1) / 2;
    by = (H - 1) / 2 - by * focal * B;
    cx = cx * focal * C + (W - 1) / 2;
    cy = (H - 1) / 2 - cy * focal * C;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy)));
    if (x0 > x1 || y0 > y1) return;
    const det = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(det) < 1e-8) return;
    const du = (cy - ay) / det,
      dv = (ay - by) / det;
    const uY = (ax - cx) / det,
      vY = (bx - ax) / det;
    submitted++;
    for (let y = y0; y <= y1; y++) {
      let u = (x0 - ax) * du + (y - ay) * uY,
        v = (x0 - ax) * dv + (y - ay) * vY;
      for (let x = x0, j = y * W + x0; x <= x1; x++, j++, u += du, v += dv) {
        if (u < -1e-7 || v < -1e-7 || u + v > 1.0000001) continue;
        const z = A + (B - A) * u + (C - A) * v;
        if (z < 1 / far || z <= depth[j]) continue;
        depth[j] = z;
        ids[j] = itemIndex;
        normals[3 * j] = normalX;
        normals[3 * j + 1] = normalY;
        normals[3 * j + 2] = normalZ;
      }
    }
  }
  function clip(a, b, c) {
    let count = 0,
      i = c;
    for (let t = 0; t < 3; t++) {
      const j = t === 0 ? a : t === 1 ? b : c;
      const z = positions[i + 2],
        next = positions[j + 2];
      if (z >= near !== next >= near) {
        const k = (near - z) / (next - z);
        aClip[count++] = positions[i] + k * (positions[j] - positions[i]);
        aClip[count++] =
          positions[i + 1] + k * (positions[j + 1] - positions[i + 1]);
        aClip[count++] = near;
      }
      if (next >= near) {
        aClip[count++] = positions[j];
        aClip[count++] = positions[j + 1];
        aClip[count++] = next;
      }
      i = j;
    }
    for (let i = 6; i < count; i += 3)
      triangle(
        aClip[0],
        aClip[1],
        aClip[2],
        aClip[i - 3],
        aClip[i - 2],
        aClip[i - 1],
        aClip[i],
        aClip[i + 1],
        aClip[i + 2],
      );
  }
  function draw(
    scene,
    {
      eye = [0, 0, 5],
      target = zero,
      up = [0, 1, 0],
      fov = Math.PI / 3,
      near: front = 0.05,
      far: back = 1000,
    } = {},
  ) {
    if (!ctx) throw Error("Disposed software stage");
    vector(eye);
    vector(target);
    vector(up);
    if (!(
      front > 0 &&
      back > front &&
      Number.isFinite(front) &&
      Number.isFinite(back) &&
      Number.isFinite(fov) &&
      fov > 0 &&
      fov < Math.PI
    ))
      throw RangeError("Invalid camera");
    const forward = unit([
      target[0] - eye[0],
      target[1] - eye[1],
      target[2] - eye[2],
    ]);
    const right = unit(cross(forward, up)),
      above = cross(right, forward);
    const { width: w, height: h } = canvas;
    if (
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w <= 0 ||
      h <= 0 ||
      w * h > 2097152
    )
      throw RangeError("Software target exceeds 2,097,152 pixels or is empty");
    if (w !== W || h !== H) {
      frame = ctx.createImageData(w, h);
      depth = new Float64Array(w * h);
      ids = new Uint32Array(w * h);
      normals = new Float32Array(3 * w * h);
      W = w;
      H = h;
    }
    depth.fill(0);
    submitted = 0;
    near = front;
    far = back;
    focal = (0.5 * h) / Math.tan(0.5 * fov);
    const items = scene.update(),
      L = lightData(scene);
    const [rx, ry, rz] = right,
      [ux, uy, uz] = above,
      [fx, fy, fz] = forward;
    let inputs = 0,
      skipped = 0;
    for (itemIndex = 0; itemIndex < items.length; itemIndex++) {
      const { mesh, matrix: m, material } = items[itemIndex];
      if (
        material.alphaMode === "BLEND" ||
        (material.alphaMode === "MASK" &&
          (material.opacity ?? 1) < (material.alphaCutoff ?? 0.5))
      ) {
        skipped++;
        continue;
      }
      const p = mesh.positions,
        q = mesh.indices;
      inputs += q.length / 3;
      if (p.length > 6000000 || inputs > 2000000)
        throw RangeError("Software geometry budget exceeded");
      if (positions.length < p.length) positions = new Float32Array(p.length);
      for (let k = 0; k < p.length; k += 3) {
        const a = p[k],
          b = p[k + 1],
          c = p[k + 2];
        const x = m[0] * a + m[4] * b + m[8] * c + m[12] - eye[0];
        const y = m[1] * a + m[5] * b + m[9] * c + m[13] - eye[1];
        const z = m[2] * a + m[6] * b + m[10] * c + m[14] - eye[2];
        positions[k] = x * rx + y * ry + z * rz;
        positions[k + 1] = x * ux + y * uy + z * uz;
        positions[k + 2] = x * fx + y * fy + z * fz;
      }
      for (let i = 0; i < q.length; i += 3) {
        const a = q[i] * 3,
          b = q[i + 1] * 3,
          c = q[i + 2] * 3;
        const az = positions[a + 2],
          bz = positions[b + 2],
          cz = positions[c + 2];
        if (
          (az < near && bz < near && cz < near) ||
          (az > far && bz > far && cz > far)
        )
          continue;
        const ax = positions[a],
          ay = positions[a + 1],
          bx = positions[b],
          by = positions[b + 1],
          cx = positions[c],
          cy = positions[c + 1];
        const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay),
          ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az),
          nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (!(len > 1e-12)) continue;
        // The preview draws both sides and orients each face toward the camera.
        const k = (nx * ax + ny * ay + nz * az > 0 ? -1 : 1) / len;
        normalX = (nx * rx + ny * ux + nz * fx) * k;
        normalY = (nx * ry + ny * uy + nz * fy) * k;
        normalZ = (nx * rz + ny * uz + nz * fz) * k;
        if (az < near || bz < near || cz < near) clip(a, b, c);
        else triangle(ax, ay, az, bx, by, bz, cx, cy, cz);
      }
    }
    // Deferred lighting visits only the closest surface at each pixel.
    const out = frame.data,
      sky = background.map(encode);
    const field = irradiance?.data,
      grid = irradiance?.uniforms,
      size = irradiance?.size;
    let pixels = 0;
    for (let j = 0; j < W * H; j++) {
      const index = j * 4;
      out[index + 3] = 255;
      if (!depth[j]) {
        out[index] = sky[0];
        out[index + 1] = sky[1];
        out[index + 2] = sky[2];
        continue;
      }
      pixels++;
      const material = items[ids[j]].material,
        base = material.color ?? white,
        em = material.emissive ?? zero;
      const z = 1 / depth[j],
        x = (((j % W) - (W - 1) / 2) * z) / focal,
        y = (((H - 1) / 2 - Math.floor(j / W)) * z) / focal;
      const px = eye[0] + rx * x + ux * y + fx * z,
        py = eye[1] + ry * x + uy * y + fy * z,
        pz = eye[2] + rz * x + uz * y + fz * z;
      const nx = normals[3 * j],
        ny = normals[3 * j + 1],
        nz = normals[3 * j + 2];
      const daylight =
        ambient * (1 + 0.3 * ny) +
        sunIntensity * Math.max(0, sx * nx + sy * ny + sz * nz) * 0.31831;
      let r = daylight,
        g = daylight,
        b = daylight;
      for (let k = 0; k < L.length; k += 12) {
        const range = L[k + 3];
        let a;
        if (range < 0) a = -(nx * L[k + 4] + ny * L[k + 5] + nz * L[k + 6]);
        else {
          const dx = L[k] - px,
            dy = L[k + 1] - py,
            dz = L[k + 2] - pz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 <= 0 || (range > 0 && d2 >= range * range)) continue;
          const dot = nx * dx + ny * dy + nz * dz;
          if (dot <= 0) continue;
          const d = Math.sqrt(d2);
          a = dot / d / Math.max(0.0001, d2);
          if (range > 0) {
            const q = d2 / (range * range);
            a *= 1 - q * q;
          }
          if (L[k + 11] > 0) {
            const chord =
              2 + (2 * (L[k + 4] * dx + L[k + 5] * dy + L[k + 6] * dz)) / d;
            const t = Math.min(
              1,
              Math.max(0, (chord - L[k + 7]) / (L[k + 11] - L[k + 7])),
            );
            a *= 1 - t * t * (3 - 2 * t);
          }
        }
        if (a <= 0) continue;
        r += a * 0.31831 * L[k + 8];
        g += a * 0.31831 * L[k + 9];
        b += a * 0.31831 * L[k + 10];
      }
      if (field) {
        const i = Math.floor((px - grid[0]) * grid[4] * size[0] + nx * grid[7]),
          k = Math.floor((py - grid[1]) * grid[5] * size[1] + ny * grid[7]),
          l = Math.floor((pz - grid[2]) * grid[6] * size[2] + nz * grid[7]);
        if (
          i >= 0 &&
          k >= 0 &&
          l >= 0 &&
          i < size[0] &&
          k < size[1] &&
          l < size[2]
        ) {
          const t = (i + size[0] * (k + size[1] * l)) * 4,
            s = grid[3] / 65025;
          r += field[t] * field[t] * s;
          g += field[t + 1] * field[t + 1] * s;
          b += field[t + 2] * field[t + 2] * s;
        }
      }
      const fog = 1 - Math.exp(-haze * z);
      out[index] = encode(
        (base[0] * r + em[0]) * (1 - fog) + hazeColor[0] * fog,
      );
      out[index + 1] = encode(
        (base[1] * g + em[1]) * (1 - fog) + hazeColor[1] * fog,
      );
      out[index + 2] = encode(
        (base[2] * b + em[2]) * (1 - fog) + hazeColor[2] * fog,
      );
    }
    ctx.putImageData(frame, 0, 0);
    return {
      pixels,
      triangles: inputs,
      rasterized: submitted,
      skipped,
      width: w,
      height: h,
    };
  }
  return {
    draw,
    dispose() {
      ctx = positions = depth = ids = normals = frame = null;
    },
  };
}
