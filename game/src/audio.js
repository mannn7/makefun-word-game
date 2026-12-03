// audio.js — tiny synthesized sounds. One job: play a short beep for a
// good climb, a bad word, a hint and a win. WebAudio only, no files, and
// every call is guarded so a browser without audio never breaks the game.

let ctx = null;

function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function beep(freq, seconds, type, when) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, ac.currentTime + (when || 0));
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (when || 0) + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + (when || 0));
    osc.stop(ac.currentTime + (when || 0) + seconds + 0.02);
  } catch {
    // Sound is garnish; a failure here must never stop the game.
  }
}

export function soundGood() {
  beep(523, 0.12, 'sine', 0);
  beep(784, 0.18, 'sine', 0.09);
}

export function soundBad() {
  beep(160, 0.22, 'sawtooth', 0);
}

export function soundHint() {
  beep(660, 0.1, 'triangle', 0);
}

export function soundWin() {
  beep(523, 0.14, 'sine', 0);
  beep(659, 0.14, 'sine', 0.12);
  beep(784, 0.22, 'sine', 0.24);
}

export function soundLose() {
  beep(330, 0.2, 'triangle', 0);
  beep(220, 0.3, 'triangle', 0.16);
}
