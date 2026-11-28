// Procedural looping WebAudio autumn bluegrass-chase music that adapts by stage and danger level.

const BASS = [146.8, 146.8, 220.0, 196.0, 146.8, 164.8, 196.0, 220.0];
const CALM = [587.3, 659.3, 739.9, 659.3, 587.3, 440.0, 493.9, 587.3];
const CHASE = [587.3, 698.5, 880.0, 784.0, 698.5, 659.3, 587.3, 880.0];

// Creates the looping WebAudio background music sequencer.
export function createMusicEngine(sfx) {
  let step = 0; let accum = 0; let enabled = false;

  function note(ac, freq, dur, type, peak) {
    const now = ac.currentTime;
    const osc = ac.createOscillator(); const g = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  return {
    start: () => { enabled = true; },
    stop: () => { enabled = false; },
    update(dt, mode, danger, stageIndex = 0) {
      if (!enabled || sfx.isMuted() || mode !== 'play') return;
      const ac = sfx.getContext();
      if (!ac || ac.state !== 'running') return;
      const chasing = danger > 0.35;
      const pitch = stageIndex === 2 ? 1.12 : stageIndex === 1 ? 1.06 : 1.0;
      const dur = (chasing ? 0.16 : 0.245) / (stageIndex === 2 ? 1.08 : 1.0);
      accum += dt;
      if (accum < dur) return;
      accum -= dur;
      const i = step % BASS.length;
      note(ac, BASS[i] * pitch * (chasing ? 1.122 : 1), dur * 0.8, 'triangle', 0.055);
      if (step % 2 === 0 || chasing) note(ac, (chasing ? CHASE : CALM)[i] * pitch, dur * 0.65, chasing ? 'square' : 'triangle', chasing ? 0.04 : 0.045);
      step += 1;
    },
  };
}
