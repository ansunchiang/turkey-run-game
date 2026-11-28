// Pure WebAudio synthesized SFX: gobble, dash, spotted sting, bark, knife whoosh, oven fwoomp, fanfares.

// Creates the WebAudio sound-effects synthesizer.
export function createSfxEngine(initialMuted = false) {
  let ctx = null;
  let muted = initialMuted;

  function ensure() {
    if (muted || typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(f0, f1, dur, type = 'triangle', peak = 0.15, delay = 0) {
    const ac = ensure(); if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator(); const g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function noise(dur, freq, peak = 0.15) {
    const ac = ensure(); if (!ac) return;
    const now = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf;
    const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.setValueAtTime(freq, now); flt.Q.setValueAtTime(1.2, now);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(ac.destination);
    src.start(now); src.stop(now + dur + 0.02);
  }

  function seq(notes, step, dur, type, peak) {
    for (let i = 0; i < notes.length; i++) tone(notes[i], notes[i], dur, type, peak, i * step);
  }

  return {
    unlock: () => ensure(),
    setMuted: (f) => { muted = Boolean(f); },
    isMuted: () => muted,
    getContext: () => ensure(),
    gobble: () => { tone(520, 390, 0.09, 'sawtooth', 0.11, 0); tone(610, 420, 0.09, 'sawtooth', 0.11, 0.08); tone(540, 340, 0.11, 'sawtooth', 0.11, 0.16); },
    dash: () => { noise(0.16, 950, 0.18); tone(290, 620, 0.14, 'triangle', 0.12); },
    spotted: () => { tone(440, 880, 0.12, 'square', 0.13, 0); tone(880, 1174, 0.16, 'square', 0.14, 0.08); },
    bark: () => { tone(280, 440, 0.07, 'sawtooth', 0.14, 0); tone(420, 220, 0.11, 'sawtooth', 0.13, 0.06); },
    suspicious: () => tone(340, 470, 0.14, 'triangle', 0.12),
    knifeWhoosh: () => { noise(0.2, 2200, 0.15); tone(980, 320, 0.18, 'sine', 0.09); },
    ovenFwoomp: () => { noise(0.36, 360, 0.22); tone(150, 68, 0.3, 'sawtooth', 0.12); },
    pickup: (p) => p ? (tone(523, 659, 0.1, 'triangle', 0.14, 0), tone(659, 987, 0.16, 'triangle', 0.15, 0.09)) : tone(620, 880, 0.11, 'triangle', 0.12),
    checkpoint: () => seq([587, 740, 880], 0.08, 0.14, 'triangle', 0.14),
    lureThrow: () => tone(420, 690, 0.1, 'sine', 0.1),
    lureLand: () => tone(320, 190, 0.09, 'triangle', 0.12),
    narrow: () => tone(740, 1110, 0.12, 'triangle', 0.13),
    hit: () => { noise(0.22, 620, 0.22); tone(260, 95, 0.24, 'sawtooth', 0.18); },
    stageClear: () => seq([523, 659, 784, 1046], 0.09, 0.15, 'triangle', 0.14),
    caught: () => seq([440, 392, 349, 261], 0.15, 0.22, 'sawtooth', 0.12),
    escaped: () => seq([523, 659, 784, 659, 1046, 1318], 0.1, 0.18, 'triangle', 0.15),
  };
}
