// input.js — keyboard and mouse. One job: turn keys and clicks into
// game actions, and nothing else. Hit-testing reads the button rectangles
// render.js registered on the last frame.

import { DIFFICULTIES, startTower, submitGuess, useHint } from './game.js';
import { getButtons } from './render.js';
import { soundBad, soundGood, soundHint } from './audio.js';

export function handleKey(g, key) {
  if (key === 'Enter') {
    if (g.screen === 'title') {
      startTower(g, g.diffKey, (Math.random() * 1e9) | 0);
      return;
    }
    if (g.screen === 'win' || g.screen === 'lose') {
      startTower(g, g.diffKey, (Math.random() * 1e9) | 0);
      return;
    }
    const wasPlay = g.screen === 'play';
    const ok = submitGuess(g);
    if (wasPlay) {
      if (ok) soundGood();
      else soundBad();
    }
    return;
  }
  if (key === 'r' || key === 'R') {
    if (g.screen !== 'title') startTower(g, g.diffKey, (Math.random() * 1e9) | 0);
    return;
  }
  if (key === 'h' || key === 'H') {
    if (g.screen === 'play' && useHint(g)) soundHint();
    return;
  }
  if (key === 'Escape') {
    g.screen = 'title';
    return;
  }
  if (g.screen === 'title' && (key === '1' || key === '2' || key === '3')) {
    const keys = Object.keys(DIFFICULTIES);
    g.diffKey = keys[Number(key) - 1];
    return;
  }
  if (g.screen !== 'play') return;
  if (key === 'Backspace') {
    g.guess = g.guess.slice(0, -1);
    return;
  }
  if (/^[a-zA-Z]$/.test(key) && g.guess.length < 3) {
    g.guess += key.toLowerCase();
  }
}

export function handleClick(g, x, y) {
  for (const b of getButtons()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'start' || b.id === 'again') {
        startTower(g, g.diffKey, (Math.random() * 1e9) | 0);
      } else if (b.id === 'title') {
        g.screen = 'title';
      } else if (b.id === 'hint') {
        if (useHint(g)) soundHint();
      } else if (b.id === 'climb') {
        submitGuess(g);
      } else if (b.id.startsWith('diff-')) {
        g.diffKey = b.id.slice(5);
      }
      return true;
    }
  }
  return false;
}
