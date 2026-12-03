// game.js — the game state and the rules. One job: own the ladder, the
// score, the timer and the cracks, and decide what every move does.
// Rendering lives in render.js, input in input.js, words in words.js.

import { findLadder, hamming, isWord, SHOWCASE_CHAIN } from './words.js';

export const DIFFICULTIES = {
  easy: { label: 'EASY', rungs: 4, time: 120, height: 48 },
  normal: { label: 'NORMAL', rungs: 7, time: 90, height: 84 },
  hard: { label: 'HARD', rungs: 10, time: 75, height: 120 },
};

export const METRES_PER_RUNG = 12;
export const MAX_CRACKS = 3;
export const MAX_HINTS = 3;

export function createGame() {
  const g = {
    screen: 'title', // 'title' | 'play' | 'win' | 'lose'
    diffKey: 'normal',
    chain: [...SHOWCASE_CHAIN], // full solution, start ... target
    filled: [], // filled[i] = the word on rung i, or '' when still empty
    guess: '',
    score: 0,
    best: 0,
    streak: 0,
    cracks: 0,
    crackedRung: -1, // rung that shows the fresh crack
    hintsLeft: MAX_HINTS,
    hintLetter: '',
    secondsLeft: 90,
    elapsed: 0,
    message: '',
    messageKind: '', // 'good' | 'bad' | 'info'
    log: [], // last messages, newest first
    loseReason: '',
    timeBonus: 0,
    shakeUntil: 0,
    now: 0,
  };
  startTower(g, 'normal', 20261203);
  g.screen = 'title';
  return g;
}

/** Build a fresh tower for a difficulty, from a deterministic seed. */
export function startTower(g, diffKey, seed) {
  const diff = DIFFICULTIES[diffKey];
  g.diffKey = diffKey;
  const steps = diff.rungs - 1;
  let chain = findLadder(steps, seed);
  if (!chain) {
    // Fall back to the showcase chain trimmed/padded to the wanted length.
    chain = SHOWCASE_CHAIN.slice(0, diff.rungs);
    while (chain.length < diff.rungs) chain.push(chain[chain.length - 1]);
  }
  g.chain = chain;
  g.filled = chain.map((w, i) => (i === 0 || i === chain.length - 1 ? w : ''));
  g.guess = '';
  g.score = 0;
  g.streak = 0;
  g.cracks = 0;
  g.crackedRung = -1;
  g.hintsLeft = MAX_HINTS;
  g.hintLetter = '';
  g.secondsLeft = diff.time;
  g.elapsed = 0;
  g.timeBonus = 0;
  g.loseReason = '';
  g.message = 'Type a word — change ONE letter from the rung below.';
  g.messageKind = 'info';
  g.log = ['Tower built: ' + chain[0].toUpperCase() + ' → ' + chain[chain.length - 1].toUpperCase() + ' — ' + diff.rungs + ' rungs, ' + diff.height + ' m.'];
  g.screen = 'play';
}

/** Index of the rung the player must fill next (first empty middle rung). */
export function activeRung(g) {
  for (let i = 1; i < g.chain.length - 1; i++) {
    if (!g.filled[i]) return i;
  }
  return g.chain.length - 1;
}

/** Rungs climbed so far, counting the start rung: 1 .. rungs. On a win the
 * climber stands on the target rung, so that counts as all of them. */
export function rungsClimbed(g) {
  if (g.screen === 'win') return g.chain.length;
  let n = 1;
  for (let i = 1; i < g.chain.length - 1; i++) if (g.filled[i]) n++;
  return n;
}

export function heightMetres(g) {
  return rungsClimbed(g) * METRES_PER_RUNG;
}

function say(g, text, kind) {
  g.message = text;
  g.messageKind = kind;
  g.log.unshift(text);
  if (g.log.length > 4) g.log.length = 4;
}

function crack(g, reason) {
  g.cracks++;
  g.streak = 0;
  g.crackedRung = activeRung(g);
  g.shakeUntil = g.now + 0.45;
  say(g, '✗ ' + reason + ' — rung cracked! (' + g.cracks + '/' + MAX_CRACKS + ')', 'bad');
  if (g.cracks >= MAX_CRACKS) {
    g.loseReason = 'Three cracks — the tower broke under you.';
    g.screen = 'lose';
  }
}

/** Submit the typed guess as the next rung. Returns true when accepted. */
export function submitGuess(g) {
  if (g.screen !== 'play') return false;
  const guess = g.guess.trim().toLowerCase();
  const rung = activeRung(g);
  const below = g.filled[rung - 1];
  if (guess.length !== 3) {
    crack(g, '"' + guess.toUpperCase() + '" is not 3 letters');
    g.guess = '';
    return false;
  }
  if (!isWord(guess)) {
    crack(g, '"' + guess.toUpperCase() + '" is not a real word');
    g.guess = '';
    return false;
  }
  if (g.filled.includes(guess)) {
    crack(g, '"' + guess.toUpperCase() + '" is already on the tower');
    g.guess = '';
    return false;
  }
  if (hamming(guess, below) !== 1) {
    crack(g, '"' + guess.toUpperCase() + '" is ' + hamming(guess, below) + ' letters away from ' + below.toUpperCase() + ' — change ONE');
    g.guess = '';
    return false;
  }
  const isLastMiddle = rung === g.chain.length - 2;
  if (isLastMiddle && hamming(guess, g.chain[g.chain.length - 1]) !== 1) {
    crack(g, '"' + guess.toUpperCase() + '" does not reach ' + g.chain[g.chain.length - 1].toUpperCase() + ' — change ONE');
    g.guess = '';
    return false;
  }
  // Good climb.
  g.filled[rung] = guess;
  g.guess = '';
  g.hintLetter = '';
  g.streak++;
  const gained = 40 + (g.streak - 1) * 10;
  g.score += gained;
  say(g, '✓ ' + guess.toUpperCase() + ' — climbed! +' + gained, 'good');
  // The tower is won when every middle rung is filled: the climber steps
  // from the last filled rung onto the target rung at the top.
  const allFilled = g.filled.slice(1, -1).every(Boolean);
  if (allFilled) {
    g.timeBonus = Math.max(0, Math.floor(g.secondsLeft)) * 2;
    g.score += g.timeBonus;
    if (g.score > g.best) g.best = g.score;
    g.screen = 'win';
  }
  return true;
}

/** Reveal the first letter of a valid next word. Costs points + streak. */
export function useHint(g) {
  if (g.screen !== 'play' || g.hintsLeft <= 0) return false;
  const rung = activeRung(g);
  const answer = g.chain[rung];
  g.hintsLeft--;
  g.score = Math.max(0, g.score - 25);
  g.streak = 0;
  g.hintLetter = answer[0].toUpperCase();
  g.guess = answer[0];
  say(g, 'HINT: the next word starts with ' + g.hintLetter + ' (−25 pts)', 'info');
  return true;
}

/** Advance the clock; called every animation frame with seconds elapsed. */
export function update(g, dt) {
  g.now += dt;
  if (g.screen !== 'play') return;
  g.elapsed += dt;
  g.secondsLeft -= dt;
  if (g.secondsLeft <= 0) {
    g.secondsLeft = 0;
    g.loseReason = 'Time ran out at ' + heightMetres(g) + ' m — the rescue failed.';
    g.screen = 'lose';
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
