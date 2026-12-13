// Journey sends movement and optional beacon enrollment. Saves stay on device.
export const PATH = "/ag-room/";
export const HZ = 15;
export const COLORS = [
  [1, 0.77, 0.19],
  [0.22, 0.95, 0.78],
  [0.97, 0.4, 0.52],
  [0.59, 0.56, 1],
  [1, 0.5, 0.25],
  [0.59, 0.92, 0.24],
  [0.19, 0.69, 1],
  [0.94, 0.42, 0.91],
];
export const validRoom = (room) =>
  typeof room === "string" && /^[A-Z2-9]{8}$/.test(room);
export function makeRoom() {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (byte) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[byte & 31],
  ).join("");
}
export function validPose(pose) {
  return (
    Array.isArray(pose) &&
    pose.length === 4 &&
    pose.every(Number.isFinite) &&
    Math.abs(pose[0]) <= 50 &&
    pose[1] >= -5 &&
    pose[1] <= 32 &&
    Math.abs(pose[2]) <= 50 &&
    Math.abs(pose[3]) <= Math.PI + 0.001
  );
}

export function pack({ x, y, z, yaw = 0 }) {
  if (!Number.isFinite(yaw)) return null;
  const pose = [x, y, z, Math.atan2(Math.sin(yaw), Math.cos(yaw))];
  return validPose(pose)
    ? pose.map((value) => Math.round(value * 1000) / 1000)
    : null;
}

export function validChallenge(c) {
  return (
    typeof c?.shell === "boolean" &&
    typeof c.wind === "boolean" &&
    typeof c.won === "boolean" &&
    Number.isInteger(c.remaining) &&
    c.remaining >= 0 &&
    c.remaining <= 3 &&
    c.won === (c.remaining === 0) &&
    (c.paused === undefined ||
      (c.paused === true && !c.won && !(c.shell && c.wind))) &&
    (c.remaining === 3 || c.paused === true || (c.shell && c.wind))
  );
}
