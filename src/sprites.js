// Axis-aligned quads in world units, positive Y up. Preserve paint order.
export function pack(rects) {
  const data = new Float32Array(rects.length * 8);
  rects.forEach(({ x, y, w, h, color = [1, 1, 1, 1] }, i) => {
    if (
      !(w > 0 && h > 0) ||
      color.length !== 4 ||
      ![x, y, w, h, ...color].every(Number.isFinite)
    )
      throw RangeError("Invalid sprite");
    data.set([x, y, w, h, ...color], 8 * i);
  });
  return data;
}
export function visible(data, out, cx, cy, hw, hh) {
  let end = 0;
  for (let i = 0; i < data.length; i += 8) {
    if (
      Math.abs(data[i] - cx) > hw + data[i + 2] * 0.5 ||
      Math.abs(data[i + 1] - cy) > hh + data[i + 3] * 0.5
    )
      continue;
    const k = i / 2;
    out[end++] = k;
    out[end++] = k + 1;
    out[end++] = k + 2;
    out[end++] = k + 2;
    out[end++] = k + 1;
    out[end++] = k + 3;
  }
  return end / 6;
}
// Dedicated WebGL2 canvas. A batch holds one immutable set of flat-color sprites.
export function spriteBatch(canvas, rects) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) throw Error("WebGL2 required");
  const data = pack(rects);
  const program = gl.createProgram();
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, "#version 300 es\n" + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `layout(location=0) in vec2 point;
 layout(location=1) in vec4 tint;
 uniform vec4 view;
 out vec4 vColor;
 void main(){

 gl_Position=vec4((point-view.xy)*view.zw,0.,1.);
 vColor=tint;
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
 in vec4 vColor;out vec4 color;
 void main(){color=vColor;}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  const view = gl.getUniformLocation(program, "view"),
    vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  // Pack once. Only the visible index list changes during camera motion.
  const vertices = new Float32Array(rects.length * 4 * 6);
  const indexType = rects.length < 16384 ? Uint16Array : Uint32Array;
  const indices = new indexType(rects.length * 6);
  for (let i = 0; i < rects.length; i++) {
    for (let k = 0; k < 4; k++) {
      const offset = i * 24 + k * 6;
      vertices[offset] = data[i * 8] + ((k & 1) - 0.5) * data[i * 8 + 2];
      vertices[offset + 1] =
        data[i * 8 + 1] + ((k >> 1) - 0.5) * data[i * 8 + 3];
      vertices.set(data.subarray(i * 8 + 4, i * 8 + 8), offset + 2);
    }
  }
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i ? 4 : 2, gl.FLOAT, false, 24, i * 8);
  }
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices.byteLength, gl.DYNAMIC_DRAW);
  const alpha = rects.some((r) => r.color && r.color[3] < 1);
  let all = false;
  return {
    draw(cx, cy, hw, hh, cull = true) {
      // Blending belongs to the context, not the VAO. Rebind after any
      // other batch on the same canvas, even when reusing the index list.
      if (alpha) {
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 1);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform4f(view, cx, cy, 1 / hw, 1 / hh);
      let count = rects.length;
      if (cull || !all) {
        count = visible(
          data,
          indices,
          cx,
          cy,
          cull ? hw : Infinity,
          cull ? hh : Infinity,
        );
        if (count)
          gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, indices, 0, count * 6);
        all = count === rects.length;
      }
      if (count)
        gl.drawElements(
          gl.TRIANGLES,
          count * 6,
          indexType === Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
          0,
        );
      return count;
    },
    destroy() {
      gl.deleteBuffer(ib);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
