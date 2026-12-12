import { random } from "../src/landscape.js";

// A procedural score. Only create the audio graph after explicit interaction.
export function createScore(ctx) {
  const rng = random(904);
  const output = ctx.createGain(),
    echo = ctx.createDelay(1),
    feedback = ctx.createGain();
  echo.delayTime.value = 0.43;
  feedback.gain.value = 0.34;
  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(output);
  output.gain.value = 0;
  output.connect(ctx.destination);
  function group() {
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(output);
    bus.connect(echo);
    return bus;
  }
  const day = group(),
    night = group(),
    gate = group(),
    shore = group();
  function pad(bus, hz, amp, rate) {
    const osc = ctx.createOscillator(),
      level = ctx.createGain(),
      lfo = ctx.createOscillator(),
      depth = ctx.createGain();
    osc.frequency.value = hz;
    level.gain.value = amp;
    depth.gain.value = amp * 0.68;
    lfo.frequency.value = rate;
    lfo.connect(depth);
    depth.connect(level.gain);
    osc.connect(level);
    const pan = ctx.createStereoPanner();
    pan.pan.value = rng() * 1.7 - 0.85;
    level.connect(pan);
    pan.connect(bus);
    osc.start();
    lfo.start();
  }
  for (const [bus, notes] of [
    [day, [73.42, 110, 146.83, 220.22, 277.18, 329.63, 440]],
    [night, [55, 82.41, 110, 164.81, 220.33, 261.63, 493.88]],
    [gate, [36.71, 73.42, 74.18, 146.83, 293.66, 587.33, 880]],
  ]) {
    notes.forEach((f, i) =>
      pad(bus, f, 0.11 / (1 + i * 0.63), 0.035 + rng() * 0.14),
    );
  }
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = rng() * 2 - 1;
  const wind = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  wind.buffer = buffer;
  wind.loop = true;
  filter.type = "bandpass";
  filter.Q.value = 0.6;
  wind.connect(filter);
  filter.connect(shore);
  wind.start();
  let last = -1;
  return (state, paused) => {
    const now = ctx.currentTime;
    if (now - last < 0.04) return;
    last = now;
    const [x, y, z] = state.eye;
    const depth = Math.hypot(x, y - 10, z - 44);
    const proximity = Math.exp(-depth * 0.16);
    const set = (p, v, s = 0.18) => p.setTargetAtTime(v, now, s);
    set(output.gain, paused ? 0 : 0.48, 0.09);
    set(day.gain, 1 - state.night, 0.65);
    set(night.gain, state.night, 0.65);
    set(gate.gain, proximity * 1.6);
    set(shore.gain, 0.19 / Math.sqrt(y) + proximity * 0.17);
    set(
      filter.frequency,
      300 + 140 * Math.sin(state.time * 0.61) + proximity * 1700,
    );
  };
}
