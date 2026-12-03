// main.js — boot the game. One job: size the canvas, run the frame loop,
// and wire keyboard and mouse into input.js. A `?shot=` query puts the
// game into a fixed screenshot state (see shots.js) and sets
// window.__shotReady once that frame has been drawn.

import { createGame, update } from './game.js';
import { handleClick, handleKey } from './input.js';
import { render, VIEW_H, VIEW_W } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(game, shot);
}

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(VIEW_H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = Math.round(VIEW_W * scale) + 'px';
  canvas.style.height = Math.round(VIEW_H * scale) + 'px';
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}

window.addEventListener('resize', resize);
resize();

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') return;
  event.preventDefault();
  handleKey(game, event.key);
});

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  handleClick(game, x, y);
});

let last = performance.now();
let shotReady = false;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) update(game, dt);
  render(ctx, game);
  if (shot && !shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
