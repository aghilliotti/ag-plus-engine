// Compile only the combinations actually used. Clear weather eliminates storm
// paths at shader compilation, including the weather branch in the mirror.
export function scenePrograms(program, shader) {
  const variants = [];
  return (fast, storm, tide = false) => {
    const id = (fast ? 1 : 0) | (storm ? 2 : 0) | (tide ? 4 : 0);
    if (variants[id]) return variants[id];
    const flags =
      (fast ? "\n#define AG_FAST" : "") +
      (storm ? "\n#define AG_STORM" : "") +
      (tide ? "\n#define AG_TIDE" : "");
    const specialize = (source) =>
      source.replace("#version 300 es", "#version 300 es" + flags);
    const vertex = specialize(shader.vertex);
    let opaque;
    return (variants[id] = {
      scene: program(vertex, specialize(shader.material)),
      opaque: () => (opaque ??= program(vertex, specialize(shader.opaque))),
      sky: program(shader.full, specialize(shader.background)),
      water: program(shader.full, specialize(shader.water)),
      post: program(shader.full, specialize(shader.post)),
    });
  };
}
