// Compile only the combinations actually used. Clear weather eliminates storm
// paths at shader compilation, including the weather branch in the mirror.
export function scenePrograms(program, shader) {
  const variants = [];
  return (fast, storm) => {
    const id = (fast ? 1 : 0) | (storm ? 2 : 0);
    if (variants[id]) return variants[id];
    const flags =
      (fast ? "\n#define AG_FAST" : "") + (storm ? "\n#define AG_STORM" : "");
    const specialize = (source) =>
      source.replace("#version 300 es", "#version 300 es" + flags);
    return (variants[id] = {
      scene: program(shader.vertex, specialize(shader.material)),
      sky: program(shader.full, specialize(shader.background)),
      water: program(shader.full, specialize(shader.water)),
      post: program(shader.full, specialize(shader.post)),
    });
  };
}
