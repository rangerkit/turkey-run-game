// Gobble Dash sound: every noise is synthesised with WebAudio — a gobble
// is two quick descending chirps, a jump is a rising whistle, and so on.
// No audio files, so the game stays fully offline. Sound starts lazily on
// the first user gesture, as browsers require.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return context;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    return context;
  }

  function tone({ from, to, at = 0, length = 0.12, type = 'square', gain = 0.12 }) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone({ from: 420, to: 880, length: 0.14, type: 'triangle', gain: 0.1 });
    },
    doubleJump() {
      tone({ from: 620, to: 1180, length: 0.13, type: 'triangle', gain: 0.1 });
    },
    gobble() {
      tone({ from: 900, to: 300, length: 0.07, type: 'sawtooth', gain: 0.07 });
      tone({ from: 950, to: 280, at: 0.08, length: 0.07, type: 'sawtooth', gain: 0.07 });
      tone({ from: 880, to: 260, at: 0.16, length: 0.09, type: 'sawtooth', gain: 0.07 });
    },
    corn() {
      tone({ from: 980, to: 1320, length: 0.07, type: 'sine', gain: 0.12 });
      tone({ from: 1320, to: 1760, at: 0.06, length: 0.09, type: 'sine', gain: 0.1 });
    },
    thud() {
      tone({ from: 200, to: 60, length: 0.18, type: 'square', gain: 0.16 });
    },
    splash() {
      tone({ from: 500, to: 140, length: 0.2, type: 'sine', gain: 0.12 });
    },
    whistle() {
      // The farmer's thrown knife whistling past.
      tone({ from: 2400, to: 1500, length: 0.16, type: 'sine', gain: 0.05 });
    },
    fanfare() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) =>
        tone({ from: n, to: n, at: i * 0.11, length: 0.16, type: 'triangle', gain: 0.11 }),
      );
    },
    caught() {
      tone({ from: 320, to: 90, length: 0.5, type: 'sawtooth', gain: 0.12 });
    },
  };
}
