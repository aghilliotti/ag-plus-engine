// Synthesize short cues only after a gesture. The game also works without Web Audio.
export function createSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context,
    output,
    muted = !Audio;
  function unlock() {
    if (muted) return;
    try {
      if (!context) {
        context = new Audio();
        output = context.createGain();
        output.connect(context.destination);
      }
      if (context.state !== "running") context.resume().catch(() => {});
    } catch {
      muted = true;
    }
  }
  function cue(notes, length = 0.45) {
    if (!output || muted || context.state !== "running") return;
    notes.forEach((hz, i) => {
      const at = context.currentTime + i * 0.105;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.frequency.value = hz;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(0.075, at + 0.014);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
      tone.connect(envelope).connect(output);
      tone.start(at);
      tone.stop(at + length);
    });
  }
  return {
    unlock,
    cue,
    available: !!Audio,
    muted: () => muted,
    toggle() {
      muted = !muted;
      unlock();
      if (output) output.gain.value = muted ? 0 : 1;
      cue([659, 988]);
    },
    dispose() {
      context?.close().catch(() => {});
    },
  };
}
