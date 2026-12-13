// Standard Gamepad mapping. Keep transitions separate from held inputs so
// opening a modal cannot activate its focused button in the same frame.
export function controller() {
  let previous = 0,
    connected = false;
  return (pads) => {
    const pad = Array.from(pads ?? []).find(
      (p) => p?.mapping === "standard" && p.connected !== false,
    );
    const disconnected = connected && !pad;
    connected = !!pad;
    const down = (i) => Boolean(pad?.buttons?.[i]?.pressed);
    const axis = (i) => {
      const v = pad?.axes?.[i];
      return Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
    };
    let x = Number(down(15)) - Number(down(14)),
      z = Number(down(13)) - Number(down(12));
    if (!x && !z) {
      const length = Math.hypot(axis(0), axis(1));
      if (length > 0.2) {
        const scale = Math.min(1, (length - 0.2) / 0.8) / length;
        x = axis(0) * scale;
        z = axis(1) * scale;
      }
    }
    let mask = 0;
    for (const i of [0, 1, 2, 3, 8, 9]) if (down(i)) mask |= 1 << i;
    if (x < -0.5 || z < -0.5) mask |= 1 << 10;
    else if (x > 0.5 || z > 0.5) mask |= 1 << 11;
    const edge = mask & ~previous;
    previous = mask;
    return {
      connected,
      disconnected,
      x,
      z,
      fly: down(0),
      accept: !!(edge & 1),
      cancel: !!(edge & 2),
      use: !!(edge & 4),
      guide: !!(edge & 8),
      map: !!(edge & 256),
      pause: !!(edge & 512),
      navigate: edge & 1024 ? -1 : edge & 2048 ? 1 : 0,
    };
  };
}

// Navigator.getGamepads may throw in contexts without gamepad permission.
// Keep the other controls live without repeatedly requesting access.
export function readController() {
  const sample = controller();
  let enabled = true;
  return () => {
    let pads;
    try {
      if (enabled) pads = navigator.getGamepads?.();
    } catch {
      enabled = false;
    }
    return sample(pads);
  };
}

export function accessSettings(data) {
  let value;
  try {
    value = JSON.parse(data);
  } catch {}
  return {
    motion: ["system", "reduced", "full"].includes(value?.motion)
      ? value.motion
      : "system",
    contrast: value?.contrast === true,
    untimed: value?.untimed === true,
    toggle: value?.toggle === true,
  };
}

export function directions(from, to) {
  const move = (delta, negative, positive) =>
    Math.abs(delta) < 0.5
      ? ""
      : Math.round(Math.abs(delta)) + " m " + (delta < 0 ? negative : positive);
  return (
    [move(to.x - from.x, "west", "east"), move(to.z - from.z, "north", "south")]
      .filter(Boolean)
      .join(", ") || "Here"
  );
}

export function beaconStatus(challenge) {
  if (!challenge) return "";
  if (challenge.won) return "Beacon flight · 30% faster";
  if (challenge.paused) return "Signal lost · Hold position";
  if (challenge.shell && challenge.wind)
    return "Both lit · Hold for " + Math.ceil(challenge.remaining) + " s";
  if (challenge.shell) return "Shell lit · Waiting for Wind";
  if (challenge.wind) return "Wind lit · Waiting for Shell";
  return "Crew · Stand at Shell and Wind";
}
