// Tiny WebAudio chimes: a bright pluck on a find, a low thud on a miss,
// a little arpeggio when a scene is cleared. No audio files needed.
let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  find(combo = 1) { tone(660 + combo * 60, 0, 0.16, 'triangle', 0.14); tone(990 + combo * 60, 0.05, 0.2, 'sine', 0.1); },
  miss() { tone(150, 0, 0.22, 'square', 0.05); },
  hint() { tone(1180, 0, 0.12, 'sine', 0.07); tone(1180, 0.16, 0.12, 'sine', 0.07); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.12)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.1)); },
  click() { tone(520, 0, 0.06, 'triangle', 0.06); },
};
