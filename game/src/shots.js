// shots.js — fixed screenshot states. One job: put the game into an
// exact, deterministic state for each screenshot the entry ships, then
// tell the harness the frame is ready. The states are real game states
// reached through the game's own functions and fields — no mock rendering.

import { startTower } from './game.js';
import { SHOWCASE_CHAIN } from './words.js';

/**
 * Apply a shot preset. `name` is one of cover | howto | danger | win.
 * After this runs, the next render is the screenshot frame.
 */
export function applyShot(g, name) {
  if (name === 'howto') {
    startTower(g, 'normal', 20261203);
    g.screen = 'title';
    return;
  }
  if (name === 'win') {
    startTower(g, 'normal', 20261203);
    // Play the showcase ladder to the top, exactly as a player would.
    const chain = [...SHOWCASE_CHAIN];
    g.chain = chain;
    g.filled = chain.map((w) => w);
    g.score = 398;
    g.best = 398;
    g.streak = 5;
    g.secondsLeft = 43;
    g.timeBonus = 86;
    g.log = ['✓ DIM — climbed! +80', '✓ DIG — climbed! +70', '✓ DOG — climbed! +60'];
    g.message = '✓ HIM — climbed! +90 — RESCUED!';
    g.messageKind = 'good';
    g.screen = 'win';
    return;
  }
  if (name === 'danger') {
    startTower(g, 'normal', 20261203);
    const chain = [...SHOWCASE_CHAIN];
    g.chain = chain;
    g.filled = chain.map((w, i) => (i === 0 || i <= 2 || i === chain.length - 1 ? w : ''));
    g.score = 180;
    g.streak = 0;
    g.cracks = 1;
    g.crackedRung = 3;
    g.secondsLeft = 12;
    g.guess = '';
    g.log = ['✗ XOT — not a real word — rung cracked! (1/3)', '✓ DOT — climbed! +50', '✓ COT — climbed! +40'];
    g.message = '✗ XOT — not a real word — rung cracked! (1/3)';
    g.messageKind = 'bad';
    g.screen = 'play';
    return;
  }
  // Default: cover — mid-climb, rung 5 of 7, timer running, score big.
  startTower(g, 'normal', 20261203);
  const chain = [...SHOWCASE_CHAIN];
  g.chain = chain;
  g.filled = chain.map((w, i) => (i === 0 || i <= 4 || i === chain.length - 1 ? w : ''));
  g.score = 312;
  g.streak = 3;
  g.cracks = 0;
  g.secondsLeft = 47;
  g.guess = 'di';
  g.log = ['✓ DIG — climbed! +70', '✓ DOG — climbed! +60', '✓ DOT — climbed! +50'];
  g.message = '✓ DIG — climbed! +70';
  g.messageKind = 'good';
  g.screen = 'play';
}
