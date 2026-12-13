// Server-owned co-op objective. The two discs do not overlap, so one valid
// player sample can never fill both roles. The server supplies all times.
import { sites } from "../journey/voyage.js";

const HOLD_MS = 3000;
const STALE_MS = 2000;
export const RECOVERY_MS = 6000;

function inside([x, , z], site) {
  return Math.hypot(x - site.x, z - site.z) <= 3.8;
}

export class TwinBeacons {
  #held = 0;
  #last = null;
  #both = false;
  #until = { shell: 0, wind: 0 };

  get recoverable() {
    return this.#held > 0 || this.#both;
  }

  // A role can briefly be vacant after a dropped transport. The room owns
  // the objective so any participating teammate can return to that ring.
  interrupt(player, now) {
    if (!player.enlisted || !player.pose || !(now - player.updated <= STALE_MS))
      return;
    for (const key of ["shell", "wind"]) {
      if (inside(player.pose, sites[key])) this.#until[key] = now + RECOVERY_MS;
    }
  }

  tick(players, now) {
    if (this.#held >= HOLD_MS)
      return { shell: true, wind: true, remaining: 0, won: true };
    const elapsed = this.#last === null ? 0 : now - this.#last;
    this.#last = now;
    let shell = false,
      wind = false;
    for (const player of players) {
      if (!player.enlisted || !player.pose || !Number.isFinite(player.updated))
        continue;
      if (now - player.updated >= STALE_MS) {
        // A silent uplink may not have produced a close event yet. Issue one
        // lease at expiry, never renew it from the same stale sample.
        if (now - elapsed - player.updated < STALE_MS)
          this.interrupt(player, player.updated + STALE_MS);
        continue;
      }
      shell ||= inside(player.pose, sites.shell);
      wind ||= inside(player.pose, sites.wind);
    }
    // Expire before accepting a newly arrived pose, including the narrow
    // case where the lease ended between ticks.
    if (
      (this.#until.shell > 0 && now >= this.#until.shell) ||
      (this.#until.wind > 0 && now >= this.#until.wind)
    ) {
      this.#held = 0;
      this.#until.shell = this.#until.wind = 0;
    }
    if (shell) this.#until.shell = 0;
    if (wind) this.#until.wind = 0;
    const both = shell && wind;
    const paused =
      !both &&
      this.recoverable &&
      (shell || this.#until.shell > now) &&
      (wind || this.#until.wind > now);
    // Neither an absent player nor a stalled server can advance the clock.
    if (elapsed >= STALE_MS || (!both && !paused)) this.#held = 0;
    else if (both && this.#both) this.#held += elapsed;
    this.#both = both;
    return {
      shell,
      wind,
      remaining: Math.max(0, Math.ceil((HOLD_MS - this.#held) / 1000)),
      won: this.#held >= HOLD_MS,
      ...(paused && this.#held > 0 ? { paused: true } : {}),
    };
  }
}
