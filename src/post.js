// Optional HDR path. The scene is blended in linear light, with one final
// exposure, tone mapping and display transform after all transparent draws.
const fullscreen = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(2.*uv-1.,0.,1.);
}`;
const header = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform highp sampler2D source;
`;
// Rotated eight-sample pattern. Both axes have a zero mean and every
// eighth-pixel stratum is visited exactly once.
export const jitter = [
  [1, -3],
  [-1, 3],
  [5, 1],
  [-5, -1],
  [-3, -5],
  [3, 5],
  [7, -7],
  [-7, 7],
];
const accumulate =
  header +
  `
uniform highp sampler2D motionMap,history;
uniform float historyWeight;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  ivec2 size=textureSize(source,0);
  vec4 v=texelFetch(motionMap,p,0);
  vec3 current=texelFetch(source,p,0).rgb;
  pixel=vec4(current,v.w);
  vec2 prev=uv-v.xy;
  // Negative depth marks blended or newly visible surfaces.
  if(historyWeight==0. || v.z<0. || any(lessThan(prev,vec2(0.))) ||
      any(greaterThanEqual(prev,vec2(1.))))return;
  vec4 old=texture(history,prev);
  float depth=texelFetch(history,ivec2(prev*vec2(size)),0).w;
  float speed=length(v.xy*vec2(size));
  float mismatch=abs(depth-v.z)/max(.0001,max(depth,v.z));
  // At rest, subpixel silhouettes alternate between the background and
  // foreground. Keep that coverage but reject mismatched moving surfaces.
  if(speed>.1 && mismatch>.025)return;
  vec3 lo=current,hi=current;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec3 c=texelFetch(source,clamp(p+ivec2(i,j),ivec2(0),size-1),0).rgb;
    lo=min(lo,c); hi=max(hi,c);
  }
  vec3 prior=clamp(old.rgb,lo,hi);
  float weight=historyWeight*clamp(1.-speed*.055, .15, 1.);
  pixel.rgb=mix(current,prior,weight);
}`;
const reduce =
  header +
  `
uniform float threshold;
vec3 sampleLight(vec2 at){
  vec3 c=texture(source,at).rgb;
  float brightness=max(c.r,max(c.g,c.b));
  // Apply a soft threshold before filtering so isolated bright texels survive.
  float knee=max(.0001,threshold*.5);
  float soft=clamp(brightness-threshold+knee,0.,2.*knee);
  float contribution=max(brightness-threshold,soft*soft/(4.*knee));
  return c*(threshold>0.?contribution/max(.0001,brightness):1.);
}
void main(){
  vec2 d=.5/vec2(textureSize(source,0));
  vec3 c=sampleLight(uv+d)+sampleLight(uv-d);
  d.y=-d.y;
  c+=sampleLight(uv+d)+sampleLight(uv-d);
  pixel=vec4(min(c*.25,vec3(8192.)),1.);
}`;
const expand =
  header +
  `
void main(){
  vec2 d=1./vec2(textureSize(source,0));
  vec3 c=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float w=float((2-abs(i))*(2-abs(j)));
    c+=texture(source,uv+vec2(i,j)*d).rgb*w;
  }
  pixel=vec4(c/16.,0.);
}`;
const finish =
  header +
  `
uniform highp sampler2D glow;
uniform float exposure,strength;
void main(){
  vec3 c=texture(source,uv).rgb+strength*texture(glow,uv).rgb;
  c=clamp(c*exposure,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  pixel=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`;

export function hdrSettings(options) {
  if (options === false || options === undefined) return null;
  if (options === true) options = {};
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw TypeError("Invalid HDR settings");
  const {
    taa = false,
    exposure = 1,
    bloom = 0,
    threshold = 1,
    levels = 5,
    maxBytes = 192 * 1024 ** 2,
  } = options;
  if (
    typeof taa !== "boolean" ||
    ![exposure, bloom, threshold].every(Number.isFinite) ||
    exposure <= 0 ||
    exposure > 128 ||
    bloom < 0 ||
    bloom > 4 ||
    threshold < 0 ||
    threshold > 8192 ||
    !Number.isInteger(levels) ||
    levels < 1 ||
    levels > 6 ||
    !Number.isSafeInteger(maxBytes) ||
    maxBytes <= 0
  )
    throw RangeError(
      "Invalid HDR taa, exposure, bloom, threshold, levels or maxBytes",
    );
  return { exposure, bloom, threshold, levels, maxBytes, taa };
}

export function postProcess(gl, settings, owner, scope, program) {
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  )
    throw Error("HDR requires renderable RGBA16F textures");
  const { exposure, bloom, threshold, levels, maxBytes, taa } = settings;
  const compile = (code) => program(gl, owner, code, fullscreen);
  const temporal = taa && compile(accumulate);
  const down = bloom && compile(reduce),
    up = bloom && compile(expand),
    resolve = compile(finish);
  const vao = owner.make("VertexArray");
  const limit = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  );
  const buffers = scope(gl);
  const pyramid = [];
  let bytes = 0,
    scene;
  const history = [];
  let motion,
    previous,
    matrix,
    offset,
    frame = 0,
    input = 0;
  function reset() {
    previous = null;
    frame = input = 0;
  }
  function target(width, height, depth) {
    bytes += width * height * (depth ? 12 : 8);
    if (bytes > maxBytes || Math.max(width, height) > limit)
      throw RangeError("HDR target exceeds size or maxBytes");
    const texture = buffers.make("Texture"),
      fbo = buffers.make("Framebuffer");
    gl.activeTexture(gl.TEXTURE0 + 8);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height);
    for (const param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, param, gl.LINEAR);
    for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    if (depth) {
      const z = buffers.make("Renderbuffer");
      gl.bindRenderbuffer(gl.RENDERBUFFER, z);
      gl.renderbufferStorage(
        gl.RENDERBUFFER,
        gl.DEPTH_COMPONENT24,
        width,
        height,
      );
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        z,
      );
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error("Incomplete HDR framebuffer");
    return { texture, fbo, width, height };
  }
  function begin(width, height, camera, cut) {
    if (scene?.width !== width || scene.height !== height) {
      buffers.free();
      pyramid.length = bytes = 0;
      scene = target(width, height, true);
      reset();
      if (taa) {
        history[0] = target(width, height, false);
        history[1] = target(width, height, false);
        motion = target(width, height, false);
        gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fbo);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT1,
          gl.TEXTURE_2D,
          motion.texture,
          0,
        );
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        if (
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
        )
          throw Error("Incomplete temporal framebuffer");
      }
      if (bloom)
        for (let i = 0; i < levels; i++) {
          width = Math.ceil(width / 2);
          height = Math.ceil(height / 2);
          pyramid.push(target(width, height, false));
          if (width === 1 && height === 1) break;
        }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fbo);
    if (!taa) return camera;
    if (
      cut ||
      (previous &&
        previous[3] * camera[3] +
          previous[7] * camera[7] +
          previous[11] * camera[11] <
          0.8)
    )
      reset();
    matrix = camera;
    const d = jitter[frame % jitter.length];
    offset = [d[0] / (16 * scene.width), d[1] / (16 * scene.height)];
    const raster = camera.slice();
    for (let i = 0; i < 16; i += 4) {
      raster[i] += 2 * offset[0] * camera[i + 3];
      raster[i + 1] += 2 * offset[1] * camera[i + 3];
    }
    return raster;
  }
  const zero = new Float32Array(4);
  function prepare(u) {
    if (!taa) return;
    gl.clearBufferfv(gl.COLOR, 1, zero);
    gl.uniformMatrix4fv(u.priorCamera, false, previous ?? matrix);
    gl.uniform2f(u.pixelSize, 1 / scene.width, 1 / scene.height);
    gl.uniform2fv(u.jitterOffset, offset);
  }
  function end(stats) {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(vao);
    let color = scene;
    function pass(shader, source, dest) {
      gl.useProgram(shader.id);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dest?.fbo ?? null);
      gl.viewport(
        0,
        0,
        dest?.width ?? scene.width,
        dest?.height ?? scene.height,
      );
      gl.activeTexture(gl.TEXTURE0 + 8);
      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      gl.uniform1i(shader.u.source, 8);
      if (shader === down)
        gl.uniform1f(shader.u.threshold, source === color ? threshold : 0);
      if (shader === temporal) {
        gl.activeTexture(gl.TEXTURE0 + 9);
        gl.bindTexture(gl.TEXTURE_2D, history[input].texture);
        gl.uniform1i(shader.u.history, 9);
        gl.activeTexture(gl.TEXTURE0 + 10);
        gl.bindTexture(gl.TEXTURE_2D, motion.texture);
        gl.uniform1i(shader.u.motionMap, 10);
        gl.uniform1f(
          shader.u.historyWeight,
          Math.min(0.875, frame / (frame + 1)),
        );
      }
      if (shader === resolve) {
        gl.uniform1f(shader.u.exposure, exposure);
        gl.uniform1f(
          shader.u.strength,
          pyramid.length ? bloom / pyramid.length : 0,
        );
        gl.activeTexture(gl.TEXTURE0 + 9);
        gl.bindTexture(gl.TEXTURE_2D, (pyramid[0] ?? color).texture);
        gl.uniform1i(shader.u.glow, 9);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      stats.postDrawCalls++;
      stats.drawCalls++;
      stats.triangles++;
    }
    if (taa) {
      color = history[1 - input];
      pass(temporal, scene, color);
      input = 1 - input;
      previous = matrix;
      stats.temporalSamples = Math.min(++frame, jitter.length);
    }
    for (let i = 0; i < pyramid.length; i++)
      pass(down, pyramid[i - 1] ?? color, pyramid[i]);
    if (pyramid.length > 1) {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = pyramid.length - 1; i > 0; i--)
        pass(up, pyramid[i], pyramid[i - 1]);
      gl.disable(gl.BLEND);
    }
    pass(resolve, color);
    stats.hdrBytes = bytes;
  }
  return { begin, prepare, end, reset, dispose: () => buffers.free() };
}
