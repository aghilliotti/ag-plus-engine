// A suspended D chord settles into D major as the gate lights up.
// The audio clock schedules every voice. Frame rate only affects event polling.
export function soundscape() {
  const Context = window.AudioContext || window.webkitAudioContext;
  const button = document.getElementById("edenAudio");
  if (!Context) {
    button.style.display = "none";
    return () => {};
  }
  let ctx,
    mix,
    active = false,
    muted = false,
    mask = 0,
    ended = false,
    stop;
  function show() {
    const on = active && ctx?.state === "running";
    button.title = on ? "Mute sound" : "Enable sound";
    button.setAttribute("aria-label", "Sound");
    button.setAttribute("aria-pressed", String(!!on));
  }
  show();
  function sync() {
    clearTimeout(stop);
    active = !muted && !document.hidden;
    if (active && !ctx) {
      try {
        ctx = new Context();
        mix = lagoon(ctx);
        ctx.onstatechange = show;
      } catch {
        ctx?.close();
        muted = true;
        button.hidden = true;
        button.style.display = "none";
        return;
      }
    }
    if (!mix) return;
    if (active) ctx.resume().catch(show);
    else stop = setTimeout(() => ctx.suspend().catch(show), 240);
    mix.volume.setTargetAtTime(
      active ? 0.76 : 0,
      ctx.currentTime,
      active ? 0.22 : 0.025,
    );
    show();
  }
  function unlock(e) {
    if (!muted && ctx?.state !== "running" && !button.contains(e.target))
      sync();
  }
  for (const type of ["pointerdown", "keydown"])
    window.addEventListener(type, unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (mix) sync();
  });
  button.onclick = () => {
    muted = active && ctx?.state === "running";
    sync();
  };
  return (next, charge, won = false, state = {}) => {
    if (active && ctx?.state === "running")
      mix.tick(state.flight ? 0 : next & ~mask, charge, won && !ended, state);
    ended = won;
    mask = next;
  };
}

function lagoon(c) {
  function gain(out, value) {
    const g = c.createGain();
    g.gain.value = value;
    g.connect(out);
    return g;
  }
  function pan(out, x) {
    const p = c.createStereoPanner();
    p.pan.value = x;
    p.connect(out);
    return p;
  }
  function tone(out, hz, t = c.currentTime) {
    const o = c.createOscillator();
    o.frequency.value = hz;
    o.connect(out);
    o.start(t);
    return o;
  }
  const master = gain(c.destination, 0),
    space = gain(master, 1);
  for (const side of [-1, 1]) {
    const delay = c.createDelay();
    delay.delayTime.value = side < 0 ? 0.317 : 0.491;
    const air = c.createBiquadFilter();
    air.frequency.value = 2900;
    space.connect(delay).connect(air);
    air.connect(gain(delay, 0.42));
    air.connect(gain(pan(master, side), 0.24));
  }
  // Overlapping bands breathe independently on each bank of the lagoon.
  const noise = c.createBuffer(1, c.sampleRate * 5, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  for (const side of [-1, 1]) {
    const bank = pan(master, side * 0.79);
    for (const [hz, amp, rate] of [
      [310, 0.45, 0.049],
      [1470, 0.102, 0.15],
      [4930, 0.023, 0.24],
    ]) {
      const src = c.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      src.playbackRate.value = 1 + side * 0.07 + hz * 0.00001;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = hz;
      f.Q.value = 1.3;
      const tide = gain(bank, amp);
      tone(gain(tide.gain, amp * 0.38), rate * (1 + side * 0.15));
      src.connect(f).connect(tide);
      src.start(0, Math.random() * 4);
    }
  }
  const dawn = gain(space, 0);
  for (const [hz, amp, x, bus = space] of [
    [73.42, 0.05, 0],
    [110, 0.038, -0.3],
    [146.83, 0.036, 0.2],
    [220.26, 0.019, 0.6],
    [329.63, 0.013, -0.6],
    [185, 0.041, -0.55, dawn],
    [293.66, 0.035, 0.43, dawn],
    [440, 0.02, 0.64, dawn],
    [554.37, 0.012, -0.1, dawn],
  ]) {
    const g = gain(pan(bus, x), amp);
    tone(gain(g.gain, amp * 0.5), 0.054 + hz * 0.00014);
    tone(g, hz);
  }
  function pulse(hz, endHz, t, duration, level, x) {
    const g = gain(pan(space, x), 0),
      o = tone(g, hz, t);
    o.frequency.exponentialRampToValueAtTime(endHz, t + duration);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    o.stop(t + duration);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  function bell(hz, t, x, volume) {
    for (const [ratio, amp, len] of [
      [1, 1, 3.7],
      [2.004, 0.32, 2.8],
      [2.99, 0.12, 2],
      [4.09, 0.065, 1.1],
    ]) {
      pulse(hz * ratio, hz * ratio * 0.998, t, len, volume * amp, x);
    }
  }
  const wind = c.createBufferSource(),
    filter = c.createBiquadFilter(),
    gainWind = gain(master, 0);
  wind.buffer = noise;
  wind.loop = true;
  filter.type = "lowpass";
  wind.connect(filter).connect(gainWind);
  wind.start();
  let thunder = -1,
    pearls = 0,
    dashes = 0;
  let previous = 0,
    stepTime = 0;
  let nextCall = 1.3,
    nextDrop = 0.4,
    last = -1,
    open = false;
  return {
    volume: master.gain,
    tick(bits, charge, finish, s) {
      const t = c.currentTime + 0.01;
      if (s.storm && !s.paused) {
        const cell = Math.floor((s.weatherTime - 1.04) / 6.7);
        if (cell > thunder) {
          pulse(96, 29, t, 1.34, 0.15, 0.35);
          pulse(62, 32, t + 0.17, 2.4, 0.13, -0.25);
          pulse(109, 47, t + 0.42, 0.65, 0.06, 0.18);
          thunder = cell;
        }
      } else if (!s.storm) thunder = -1;
      if (s.tide && !s.paused) {
        if (s.pearls & ~pearls) {
          bell(1108.73, t, -0.2, 0.068);
          bell(1479.98, t + 0.085, 0.2, 0.052);
        }
        if (s.dashes > dashes) pulse(262, 65, t, 0.32, 0.085, 0);
      }
      pearls = s.tide ? s.pearls : 0;
      dashes = s.tide ? s.dashes : 0;
      const rushing = (s.flight || s.tide) && !s.paused ? s.speed / 34 : 0;
      filter.frequency.setTargetAtTime(360 + 1900 * rushing, t, 0.08);
      gainWind.gain.setTargetAtTime((s.storm ? 0.39 : 0.24) * rushing, t, 0.12);
      if (s.flight && s.next > previous) {
        if (s.combo) {
          const note = [293.66, 369.99, 440, 587.33, 739.99, 880][
            (s.combo - 1) % 6
          ];
          bell(note, t, Math.sin(previous) * 0.4, 0.106);
          if (s.event.startsWith("Bullseye"))
            bell(note * 1.5, t + 0.084, 0, 0.06);
        } else pulse(180, 66, t, 0.4, 0.13, 0);
      }
      previous = s.next || 0;
      if (!s.flight && !s.tide && s.speed > 1 && t > stepTime) {
        pulse(150, 53, t, 0.14, 0.07, Math.sin(t * 9) * 0.4);
        stepTime = t + 1.22 / s.speed;
      }
      if (
        Math.abs(charge - last) > 0.005 ||
        (charge !== last && (charge === 0 || charge === 1))
      ) {
        dawn.gain.setTargetAtTime(charge, t, 0.45);
        last = charge;
      }
      for (let i = 0; i < 3; i++)
        if (bits & (1 << i))
          bell([587.33, 880, 659.25][i], t, [-0.38, 0.42, -0.19][i], 0.125);
      if (charge > 0.15 && !open) {
        open = true;
        [146.83, 220, 293.66, 369.99, 440, 659.25, 880].forEach((f, i) =>
          bell(f, t + i * 0.165, Math.sin(i * 4) * 0.66, 0.07),
        );
      }
      if (charge < 0.02) open = false;
      if (finish) {
        [146.83, 440, 554.37, 659.25, 587.33, 1174.66].forEach((f, i) =>
          bell(
            f,
            t + [0, 0.04, 0.08, 0.12, 0.58, 0.72][i],
            Math.cos(i * 2) * 0.48,
            0.084,
          ),
        );
      }
      if (t > nextDrop) {
        const f = 460 + Math.random() * 660;
        pulse(
          f,
          f * 1.8,
          t,
          0.17,
          0.008 + Math.random() * 0.011,
          Math.random() * 1.8 - 0.9,
        );
        nextDrop = t + 0.09 + Math.random() ** 2 * 1.75;
      }
      if (t > nextCall) {
        const f = 2700 + Math.random() * 1850,
          x = Math.random() * 1.9 - 0.95;
        for (let i = 0; i < 4; i++)
          pulse(f + i * 42, f * 0.92, t + i * 0.086, 0.091, 0.007, x);
        nextCall = t + 1.6 + Math.random() * 4;
      }
    },
  };
}
