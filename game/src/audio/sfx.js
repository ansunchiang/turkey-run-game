// Pure WebAudio synthesized sound effects (gobble, dash, spotted sting, knife whoosh, oven fwoomp, fanfares).

export function createSfxEngine(initialMuted = false) {
  let ctx = null;
  let muted = initialMuted;

  function ensureContext() {
    if (muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.16, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, cutoffFreq, gainPeak = 0.15, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(flag) {
      muted = Boolean(flag);
    },
    isMuted() {
      return muted;
    },
    getContext() {
      return ensureContext();
    },
    gobble() {
      tone(520, 390, 0.09, 'sawtooth', 0.11, 0);
      tone(610, 420, 0.09, 'sawtooth', 0.11, 0.08);
      tone(540, 340, 0.11, 'sawtooth', 0.11, 0.16);
    },
    dash() {
      noiseBurst(0.16, 950, 0.18);
      tone(290, 620, 0.14, 'triangle', 0.12);
    },
    spotted() {
      tone(440, 880, 0.12, 'square', 0.13, 0);
      tone(880, 1174, 0.16, 'square', 0.14, 0.08);
    },
    suspicious() {
      tone(340, 470, 0.14, 'triangle', 0.12);
    },
    knifeWhoosh() {
      noiseBurst(0.2, 2200, 0.15);
      tone(980, 320, 0.18, 'sine', 0.09);
    },
    ovenFwoomp() {
      noiseBurst(0.36, 360, 0.22);
      tone(150, 68, 0.3, 'sawtooth', 0.12);
    },
    pickup(isPumpkin) {
      if (isPumpkin) {
        tone(523, 659, 0.1, 'triangle', 0.14, 0);
        tone(659, 987, 0.16, 'triangle', 0.15, 0.09);
      } else {
        tone(620, 880, 0.11, 'triangle', 0.12);
      }
    },
    lureThrow() {
      tone(420, 690, 0.1, 'sine', 0.1);
    },
    lureLand() {
      tone(320, 190, 0.09, 'triangle', 0.12);
    },
    narrow() {
      tone(740, 1110, 0.12, 'triangle', 0.13);
    },
    hit() {
      noiseBurst(0.22, 620, 0.22);
      tone(260, 95, 0.24, 'sawtooth', 0.18);
    },
    stageClear() {
      const notes = [523, 659, 784, 1046];
      for (let i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i], 0.15, 'triangle', 0.14, i * 0.09);
      }
    },
    caught() {
      const notes = [440, 392, 349, 261];
      for (let i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i] * 0.94, 0.22, 'sawtooth', 0.12, i * 0.15);
      }
    },
    escaped() {
      const notes = [523, 659, 784, 659, 1046, 1318];
      for (let i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i], 0.18, 'triangle', 0.15, i * 0.1);
      }
    },
  };
}
