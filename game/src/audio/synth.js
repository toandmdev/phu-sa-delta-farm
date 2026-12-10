// All sound is synthesised with WebAudio: no sound files. A plucked pentatonic tune plays softly
// in the background, in the spirit of a zither on the river; every action has its own short cue.

export function makeAudio() {
  let ac = null, master = null, musicGain = null, musicOn = true, sfxOn = true, nextNote = 0, step = 0;
  const TUNE = [0, 2, 4, 7, 9, 7, 4, 2, 0, -3, 0, 4, 2, 0, -3, -5];

  function ensure() {
    if (ac) return true;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
      return true;
    } catch { return false; }
  }

  function tone(freq, dur, type = 'sine', vol = 0.3, when = 0, dest) {
    const t = ac.currentTime + when;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
    return o;
  }

  function noise(dur, filterType, freq, vol = 0.3) {
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = filterType; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  }

  const CUES = {
    hoe: () => { noise(0.12, 'lowpass', 500, 0.5); tone(90, 0.1, 'triangle', 0.3); },
    water: () => noise(0.25, 'highpass', 2500, 0.18),
    refill: () => { noise(0.35, 'bandpass', 900, 0.25); tone(500, 0.15, 'sine', 0.1, 0.1); },
    seed: () => { tone(880, 0.06, 'square', 0.05); tone(1100, 0.06, 'square', 0.04, 0.05); },
    harvest: () => { tone(660, 0.1, 'triangle', 0.25); tone(990, 0.14, 'triangle', 0.2, 0.07); },
    coin: () => { tone(1320, 0.08, 'square', 0.08); tone(1760, 0.18, 'square', 0.08, 0.07); },
    buy: () => { tone(523, 0.1, 'triangle', 0.2); tone(659, 0.1, 'triangle', 0.2, 0.08); tone(784, 0.2, 'triangle', 0.2, 0.16); },
    deny: () => tone(150, 0.15, 'sawtooth', 0.08),
    click: () => tone(700, 0.04, 'triangle', 0.12),
    feat: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.18, i * 0.09)),
    night: () => [392, 330, 262].forEach((f, i) => tone(f, 0.5, 'sine', 0.15, i * 0.25)),
    dawn: () => { tone(1568, 0.08, 'sine', 0.08); tone(1976, 0.1, 'sine', 0.06, 0.12); tone(1568, 0.08, 'sine', 0.06, 0.3); },
    step: () => noise(0.03, 'lowpass', 300, 0.05),
  };

  return {
    unlock() { if (ensure() && ac.state === 'suspended') ac.resume(); },
    play(name) { if (!sfxOn || !ac || ac.state !== 'running') return; const c = CUES[name]; if (c) c(); },
    tick() {
      if (!ac || ac.state !== 'running' || !musicOn) return;
      if (ac.currentTime < nextNote) return;
      const n = TUNE[step % TUNE.length];
      const f = 293.66 * Math.pow(2, n / 12);
      tone(f, 0.9, 'triangle', 0.5, 0.02, musicGain);
      if (step % 4 === 0) tone(f / 2, 1.4, 'sine', 0.35, 0.02, musicGain);
      step++;
      nextNote = ac.currentTime + (step % 8 === 0 ? 0.9 : 0.45);
    },
    get musicOn() { return musicOn; },
    get sfxOn() { return sfxOn; },
    toggleMusic() { musicOn = !musicOn; return musicOn; },
    toggleSfx() { sfxOn = !sfxOn; return sfxOn; },
  };
}
