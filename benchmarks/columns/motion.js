// The x/z footprint and depth order remain invariant. Sample the same
// vertical trajectory in every implementation, including during warmup.
export const motionCounts = { static: 0, partial: 288, full: 4608 };
export function bindMotion(items, write) {
  const movers = items.filter((item) => item.moving);
  if (!movers.length) return null;
  const positions = movers.map((item) => item.position.slice());
  return (phase) => {
    for (let i = 0; i < movers.length; i++) {
      const item = movers[i],
        position = positions[i];
      position[1] = Math.fround(
        item.position[1] + 1.25 * Math.sin(item.phase + phase),
      );
      write(item, position);
    }
  };
}
export function bindBuffer(group, data, flush) {
  const slots = new Map(group.map((item, i) => [item, 16 * i + 13]));
  const move = bindMotion(group, (item, p) => {
    data[slots.get(item)] = p[1];
  });
  return (
    move &&
    ((phase) => {
      move(phase);
      flush();
    })
  );
}
