// Server-owned co-op objective. The two discs do not overlap, so one valid
// player sample can never fill both roles. The server supplies all times.
import { sites } from "../journey/voyage.js";

const HOLD_MS = 3000;
const STALE_MS = 2000;

function inside([x, , z], site) {
  return Math.hypot(x - site.x, z - site.z) <= 3.8;
}

export class TwinBeacons {
  #started = null;
  #last = null;
  #won = false;

  tick(players, now) {
    if (this.#won) return { shell: true, wind: true, remaining: 0, won: true };
    // A long stall is not evidence of uninterrupted occupation.
    if (this.#last !== null && now - this.#last >= STALE_MS)
      this.#started = null;
    this.#last = now;
    let shell = false,
      wind = false;
    for (const player of players) {
      if (
        !player.enlisted ||
        !player.pose ||
        !(now - player.updated < STALE_MS)
      )
        continue;
      shell ||= inside(player.pose, sites.shell);
      wind ||= inside(player.pose, sites.wind);
    }
    if (shell && wind) this.#started ??= now;
    else this.#started = null;
    const held = this.#started === null ? 0 : now - this.#started;
    this.#won = held >= HOLD_MS;
    return {
      shell,
      wind,
      remaining: Math.max(0, Math.ceil((HOLD_MS - held) / 1000)),
      won: this.#won,
    };
  }
}
