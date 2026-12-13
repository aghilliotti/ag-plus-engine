// The Last Ferry. The stored chapter is also the last safe mooring.
// Never serialize transient steering velocity or an arbitrary boat position.
export const pier = { x: -6, z: 22 };
export const channel = [
  { x: -23, z: -18, name: "Broken mast" },
  { x: -14, z: -15, name: "North Bell" },
  { x: -12.6, z: -4, name: "Shell Narrows" },
  { x: -13, z: 7, name: "Mending Bell" },
  { x: -15, z: 14, name: "Gull Bend" },
  { x: -13.5, z: 22, name: "Haven Bell" },
];
export const arrived = 1 + channel.length;
export const journal = [
  "A child in a blue coat is waiting by the west bell at South Haven. Two little bowls of soup sit on a bench. One has gone cold.",
  "Nima says her father took the ferry north to look for survivors. She saw his red sail snag on Mending Bell, halfway up the western channel.",
  "Nima’s tiny blue stitches run along the sail. A line of floating splinters points north to the broken mast beyond Shell Temple.",
  "The ferry log lists six passengers. The last entry reads “Seven now. Pulled a very wet cat out of the water.”",
  "One lamp glows behind us in Shell Narrows. The old ferryman wraps a spare scarf around a passenger’s shoulders.",
  "At Mending Bell the ferryman holds the sail up to the light. “That little star in the corner? My daughter stitched it there.”",
  "Gulls lift from the stern. From South Haven comes a single clear note. A child is pulling the bell rope with both hands.",
  "There are eight bowls on the bench now. Nima pours a ninth, very small one for the cat. Her father gave us a brass token for passage home.",
];
export function ferryStage(value) {
  return Number.isInteger(value) && value >= 0 && value <= arrived ? value : 0;
}
export function mooring(stage) {
  return channel[Math.max(0, stage - 2)];
}
export function ferryTarget(stage, sailing = false) {
  return stage === 0 || stage === arrived
    ? pier
    : stage === 1
      ? channel[3]
      : channel[stage - 2 + Number(sailing)];
}
export function ferryAction(run) {
  const target = ferryTarget(run.ferry);
  if (Math.hypot(run.x - target.x, run.z - target.z) > 2.6) return "";
  return run.ferry === 0
    ? "Meet Nima"
    : run.ferry === 1
      ? "Recover the sail"
      : run.ferry === 2
        ? "Repair the ferry"
        : run.ferry === arrived
          ? "Visit the family"
          : "Board the ferry";
}
export function acceptClue(run) {
  if (run.ferry >= 2 || !ferryAction(run)) return false;
  run.ferry++;
  run.follow = true;
  return true;
}
export function board(run) {
  if (run.ferry < 2 || run.ferry >= arrived || !ferryAction(run)) return null;
  const point = mooring(run.ferry);
  run.x = point.x;
  run.z = point.z;
  run.follow = true;
  return { x: run.x, z: run.z, yaw: Math.PI, vx: 0, vz: 0 };
}
export function returnHome(run) {
  if (run.ferry !== arrived) return false;
  run.x = pier.x;
  run.z = pier.z + 1.2;
  run.yaw = 0;
  run.energy = 1;
  run.follow = false;
  return true;
}
function navigable(height, x, z) {
  if (Math.abs(x) > 41 || Math.abs(z) > 37 || height(x, z) > 0) return false;
  return (
    height(x - 0.95, z) === 0 &&
    height(x + 0.95, z) === 0 &&
    height(x, z - 0.95) === 0 &&
    height(x, z + 0.95) === 0
  );
}
// Steering is camera relative. The ship coasts, accelerates under sail and
// slides along beaches. The route has no timer or penalty for grounding.
export function steer(run, boat, dt, dx, dz, sail, height) {
  const n = Math.max(1, Math.hypot(dx, dz));
  boat.sail = !!sail;
  const speed = sail ? 8 : 4.4;
  const slices = Math.max(1, Math.ceil(dt * 60));
  const step = dt / slices;
  let bumped = false;
  for (let i = 0; i < slices; i++) {
    const alpha = 1 - Math.exp(-step * (sail ? 3.5 : 6));
    boat.vx += ((dx * speed) / n - boat.vx) * alpha;
    boat.vz += ((dz * speed) / n - boat.vz) * alpha;
    const x = boat.x + step * boat.vx,
      z = boat.z + step * boat.vz;
    if (navigable(height, x, boat.z)) boat.x = x;
    else {
      boat.vx = 0;
      bumped = true;
    }
    if (navigable(height, boat.x, z)) boat.z = z;
    else {
      boat.vz = 0;
      bumped = true;
    }
    if (Math.hypot(boat.vx, boat.vz) > 0.05)
      boat.yaw = Math.atan2(-boat.vx, -boat.vz);
    run.time += step;
    const next = ferryTarget(run.ferry, true);
    if (Math.hypot(next.x - boat.x, next.z - boat.z) < 1.95) {
      run.ferry++;
      run.x = next.x;
      run.z = next.z;
      if (returnHome(run)) return "home";
      return "bell";
    }
  }
  return bumped ? "shore" : "water";
}
