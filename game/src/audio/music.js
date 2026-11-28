// Procedural looping WebAudio autumn bluegrass-chase music that intensifies when spotted.

const CALM_BASS = [146.8, 146.8, 220.0, 196.0, 146.8, 164.8, 196.0, 220.0];
const CALM_LEAD = [587.3, 659.3, 739.9, 659.3, 587.3, 440.0, 493.9, 587.3];
const CHASE_LEAD = [587.3, 698.5, 880.0, 784.0, 698.5, 659.3, 587.3, 880.0];

export function createMusicEngine(sfx) {
  let stepIndex = 0;
  let stepAccum = 0;
  let enabled = false;

  function playNote(ac, freq, duration, type, peak) {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    start() {
      enabled = true;
    },
    stop() {
      enabled = false;
    },
    update(dt, mode, dangerLevel, stageIndex = 0) {
      if (!enabled || sfx.isMuted() || mode !== 'play') return;
      const ac = sfx.getContext();
      if (!ac || ac.state !== 'running') return;

      const chasing = dangerLevel > 0.35;
      const stagePitch = stageIndex === 2 ? 1.12 : stageIndex === 1 ? 1.06 : 1.0;
      const stepDuration = (chasing ? 0.16 : 0.245) / (stageIndex === 2 ? 1.08 : 1.0);
      stepAccum += dt;
      if (stepAccum < stepDuration) return;
      stepAccum -= stepDuration;

      const idx = stepIndex % CALM_BASS.length;
      const bassFreq = CALM_BASS[idx] * stagePitch * (chasing ? 1.122 : 1);
      const leadList = chasing ? CHASE_LEAD : CALM_LEAD;
      const leadFreq = leadList[idx] * stagePitch;

      playNote(ac, bassFreq, stepDuration * 0.8, 'triangle', 0.055);
      if (stepIndex % 2 === 0 || chasing) {
        playNote(ac, leadFreq, stepDuration * 0.65, chasing ? 'square' : 'triangle', chasing ? 0.04 : 0.045);
      }

      stepIndex += 1;
    },
  };
}
