// render.js — draw the whole game on one canvas. One job: make the
// ladder, the words, the height, the rung count and the timer readable at
// a glance when the screenshot is shrunk to 768x480. Big words, big
// numbers, no tiny HUD text. Logical size is 1280x800; main.js scales it
// to the window. Every clickable button registers its rectangle here so
// input.js can hit-test it.

import { DIFFICULTIES, MAX_CRACKS, activeRung, formatTime, heightMetres, rungsClimbed } from './game.js';
import { seededRandom } from './words.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

let buttons = [];
export function getButtons() {
  return buttons;
}

// Fixed night sky, so every render — and every screenshot — looks the same.
const stars = (() => {
  const rand = seededRandom(7);
  const list = [];
  for (let i = 0; i < 90; i++) {
    list.push({ x: rand() * VIEW_W, y: rand() * 420, r: 0.6 + rand() * 1.6, a: 0.35 + rand() * 0.65 });
  }
  return list;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px Arial, Helvetica, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function button(ctx, id, x, y, w, h, label, bg, fg, size) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size || 20, fg || '#10131f', '800', 'center');
  buttons.push({ id, x, y, w, h });
}

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(0.55, '#1b2a52');
  sky.addColorStop(1, '#2c1e4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const s of stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Distant mountains.
  ctx.fillStyle = '#141b33';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 640);
  ctx.lineTo(220, 520);
  ctx.lineTo(420, 650);
  ctx.lineTo(640, 540);
  ctx.lineTo(880, 660);
  ctx.lineTo(1080, 530);
  ctx.lineTo(1280, 640);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  // Moon, high above the tower where it cannot wash out any panel text.
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(700, 56, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath();
  ctx.arc(691, 48, 6, 0, Math.PI * 2);
  ctx.arc(710, 64, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawRung(ctx, g, i, x, y, w, h) {
  const top = i === g.chain.length - 1;
  const start = i === 0;
  const filled = g.filled[i] !== '';
  const active = g.screen === 'play' && i === activeRung(g);
  const cracked = g.crackedRung === i && g.cracks > 0 && g.screen === 'play';
  let bg = '#232c44';
  if (top) bg = '#6d28a8';
  else if (start) bg = '#8a6d1f';
  else if (filled) bg = '#2e7d46';
  else if (active) bg = '#f5b301';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = active ? 4 : 2;
  ctx.strokeStyle = active ? '#ffe08a' : 'rgba(255,255,255,0.25)';
  ctx.stroke();
  const word = g.filled[i];
  if (word) {
    const color = active ? '#10131f' : '#ffffff';
    // Letters spaced wide so each one reads at a glance.
    text(ctx, word.split('').join('  '), x + w / 2, y + h / 2 + 2, 44, color, '800', 'center');
  } else if (active) {
    // The rung being filled: show the typed guess, or empty slots.
    const guess = (g.guess + '___').slice(0, 3);
    text(ctx, guess.split('').join('  '), x + w / 2, y + h / 2 + 2, 44, '#10131f', '800', 'center');
    if (g.hintLetter) {
      text(ctx, 'HINT: starts with ' + g.hintLetter, x + w - 14, y + h / 2, 18, '#10131f', '800', 'right');
    }
  } else {
    text(ctx, '?  ?  ?', x + w / 2, y + h / 2 + 2, 40, 'rgba(255,255,255,0.35)', '800', 'center');
  }
  if (top) {
    // Flag on the target rung.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w - 18, y - 34);
    ctx.lineTo(x + w - 18, y + 4);
    ctx.stroke();
    ctx.fillStyle = '#ff5a5a';
    ctx.beginPath();
    ctx.moveTo(x + w - 18, y - 34);
    ctx.lineTo(x + w + 14, y - 25);
    ctx.lineTo(x + w - 18, y - 16);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'TARGET', x + w - 30, y - 44, 16, '#ffffff', '800', 'right');
  }
  if (start) text(ctx, 'START', x + 16, y + h / 2, 14, '#ffe08a', '800', 'left');
  if (cracked) {
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + 4);
    ctx.lineTo(x + w * 0.45, y + h * 0.55);
    ctx.lineTo(x + w * 0.35, y + h - 4);
    ctx.moveTo(x + w * 0.7, y + 4);
    ctx.lineTo(x + w * 0.55, y + h * 0.5);
    ctx.lineTo(x + w * 0.8, y + h - 4);
    ctx.stroke();
    text(ctx, 'CRACKED', x + w - 14, y + h / 2, 18, '#ff6b61', '800', 'right');
  }
}

function drawClimber(ctx, x, y) {
  // A small rescuer with a lamp, drawn from shapes — no borrowed art.
  ctx.strokeStyle = '#ffe08a';
  ctx.fillStyle = '#ffe08a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y - 26, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - 17);
  ctx.lineTo(x, y + 6);
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x - 12, y - 2);
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x + 12, y - 18);
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x - 9, y + 18);
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x + 9, y + 18);
  ctx.stroke();
  // Lamp glow.
  ctx.fillStyle = 'rgba(255,224,138,0.25)';
  ctx.beginPath();
  ctx.arc(x + 14, y - 18, 16, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeftPanel(ctx, g) {
  text(ctx, 'LADDER', 28, 52, 40, '#ffffff', '800');
  text(ctx, 'RESCUE', 28, 92, 40, '#f5b301', '800');
  text(ctx, 'ONE LETTER PER STEP', 28, 122, 15, '#bcd0ff', '700');
  const low = g.secondsLeft < 15 && g.screen === 'play';
  text(ctx, 'HEIGHT', 28, 168, 16, '#bcd0ff', '700');
  text(ctx, heightMetres(g) + ' m', 28, 202, 46, '#ffffff', '800');
  text(ctx, 'RUNG  ' + rungsClimbed(g) + ' / ' + g.chain.length, 28, 246, 26, '#ffe08a', '800');
  text(ctx, 'SCORE', 28, 292, 16, '#bcd0ff', '700');
  text(ctx, String(g.score), 28, 324, 40, '#ffffff', '800');
  text(ctx, 'BEST  ' + g.best, 28, 356, 18, '#bcd0ff', '700');
  text(ctx, 'TIME LEFT', 28, 404, 16, '#bcd0ff', '700');
  text(ctx, formatTime(g.secondsLeft), 28, 440, 46, low ? '#ff6b61' : '#ffffff', '800');
  text(ctx, 'STREAK  ×' + g.streak, 28, 486, 20, '#7be495', '800');
  text(ctx, 'RUNGS LEFT: ' + (MAX_CRACKS - g.cracks), 28, 516, 18, g.cracks > 0 ? '#ff6b61' : '#bcd0ff', '700');
  for (let i = 0; i < MAX_CRACKS; i++) {
    ctx.fillStyle = i < MAX_CRACKS - g.cracks ? '#7be495' : '#ff3b30';
    ctx.fillRect(28 + i * 30, 532, 22, 10);
  }
  button(ctx, 'hint', 28, 566, 240, 48, 'HINT  (H)  −25 pts', g.hintsLeft > 0 ? '#7be495' : '#555f7a', '#10131f', 18);
  text(ctx, 'Hints left: ' + g.hintsLeft, 28, 632, 16, '#bcd0ff', '700');
  text(ctx, DIFFICULTIES[g.diffKey].label + '  •  ' + g.chain.length + ' RUNGS', 28, 660, 16, '#bcd0ff', '700');
}

function drawRightPanel(ctx, g) {
  const x = 984;
  text(ctx, 'HOW TO PLAY', x, 52, 22, '#ffffff', '800');
  text(ctx, 'Change ONE letter.', x, 84, 19, '#ffe08a', '700');
  text(ctx, 'It must be a real word.', x, 110, 19, '#ffe08a', '700');
  text(ctx, 'Reach the TARGET', x, 136, 19, '#ffe08a', '700');
  text(ctx, 'before time runs out.', x, 162, 19, '#ffe08a', '700');
  text(ctx, 'EXAMPLE', x, 206, 16, '#bcd0ff', '700');
  const ex = ['CAT', 'COT', 'DOT', 'DOG'];
  ex.forEach((w, i) => {
    text(ctx, w, x + 8, 240 + i * 34, 26, i === 0 ? '#7be495' : '#ffffff', '800');
    if (i < ex.length - 1) text(ctx, '↓ 1 letter', x + 96, 240 + i * 34, 15, '#bcd0ff', '700');
  });
  text(ctx, 'MESSAGE', x, 402, 16, '#bcd0ff', '700');
  const color = g.messageKind === 'good' ? '#7be495' : g.messageKind === 'bad' ? '#ff6b61' : '#ffffff';
  // Wrap the message so it never runs past the panel's right edge.
  const words = g.message.split(' ');
  let line = '';
  const lines = [];
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 26) {
      lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => text(ctx, ln, x, 430 + i * 26, 18, color, '700'));
  text(ctx, 'RECENT', x, 522, 16, '#bcd0ff', '700');
  g.log.slice(0, 3).forEach((ln, i) => {
    const short = ln.length > 32 ? ln.slice(0, 32) + '…' : ln;
    text(ctx, short, x, 548 + i * 24, 15, '#9fb2dd', '400');
  });
  text(ctx, 'KEYS: type letters', x, 640, 16, '#bcd0ff', '700');
  text(ctx, 'ENTER climb • H hint', x, 664, 16, '#bcd0ff', '700');
  text(ctx, 'R restart • 1/2/3 level', x, 688, 16, '#bcd0ff', '700');
}

function towerGeometry(g) {
  const R = g.chain.length;
  const top = 118;
  const bottom = 688;
  const step = (bottom - top) / R;
  const rungH = Math.min(64, step - 10);
  return { x: 336, w: 608, top, step, rungH };
}

function rungY(geo, i, R) {
  // i = 0 is the bottom rung.
  return geo.top + (R - 1 - i) * geo.step;
}

function drawTower(ctx, g) {
  const geo = towerGeometry(g);
  const R = g.chain.length;
  const shake = g.now < g.shakeUntil ? (Math.random() - 0.5) * 10 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Tower rails.
  ctx.fillStyle = '#1a2340';
  roundRect(ctx, geo.x - 14, geo.top - 30, 14, (R * geo.step) + 44, 7);
  ctx.fill();
  roundRect(ctx, geo.x + geo.w, geo.top - 30, 14, (R * geo.step) + 44, 7);
  ctx.fill();
  for (let i = 0; i < R; i++) {
    drawRung(ctx, g, i, geo.x, rungY(geo, i, R), geo.w, geo.rungH);
  }
  // Climber stands on the highest climbed rung.
  const at = rungsClimbed(g) - 1;
  const cy = rungY(geo, Math.min(at, R - 1), R) + geo.rungH / 2;
  drawClimber(ctx, geo.x - 34, cy);
  ctx.restore();
  // Input bar under the tower: the instruction on its own line, then the
  // three letter boxes and the CLIMB button on the next line, so nothing
  // ever overlaps.
  const guess = (g.guess + '   ').slice(0, 3);
  text(ctx, 'TYPE A WORD — ONE LETTER DIFFERENT:', geo.x, 712, 17, '#bcd0ff', '700');
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, geo.x + 330 + i * 56, 734, 48, 44, 8);
    ctx.fillStyle = '#10131f';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f5b301';
    ctx.stroke();
    const ch = guess[i] && guess[i] !== ' ' ? guess[i].toUpperCase() : '';
    if (ch) text(ctx, ch, geo.x + 354 + i * 56, 757, 32, '#ffffff', '800', 'center');
  }
  button(ctx, 'climb', geo.x + 510, 734, 98, 44, 'CLIMB ⏎', '#f5b301', '#10131f', 20);
}

function drawOverlay(ctx, g) {
  ctx.fillStyle = 'rgba(8,10,24,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = 290;
  const py = 96;
  const pw = 700;
  const ph = 608;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fillStyle = '#141b33';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f5b301';
  ctx.stroke();
  return { px, py, pw, ph };
}

function drawTitle(ctx, g) {
  const { px, py } = drawOverlay(ctx, g);
  text(ctx, 'LADDER RESCUE', px + 350, py + 62, 54, '#f5b301', '800', 'center');
  text(ctx, 'CLIMB 7 RUNGS • 84 m • ONE LETTER PER STEP', px + 350, py + 108, 20, '#ffffff', '800', 'center');
  text(ctx, 'A climber is stranded at the top of the tower.', px + 350, py + 152, 20, '#bcd0ff', '400', 'center');
  text(ctx, 'Build a bridge of real words to reach them.', px + 350, py + 180, 20, '#bcd0ff', '400', 'center');
  text(ctx, 'HOW IT WORKS', px + 60, py + 226, 18, '#ffe08a', '800');
  text(ctx, '1. The START word is at the bottom, TARGET at the top.', px + 60, py + 256, 19, '#ffffff', '400');
  text(ctx, '2. Type a word that changes exactly ONE letter.', px + 60, py + 284, 19, '#ffffff', '400');
  text(ctx, '3. A wrong word cracks a rung. Three cracks = you fall.', px + 60, py + 312, 19, '#ffffff', '400');
  text(ctx, '4. Reach the top before the timer hits 00:00.', px + 60, py + 340, 19, '#ffffff', '400');
  text(ctx, 'EXAMPLE LADDER', px + 60, py + 384, 18, '#ffe08a', '800');
  text(ctx, 'CAT  →  COT  →  DOT  →  DOG', px + 350, py + 420, 30, '#ffffff', '800', 'center');
  text(ctx, 'each step changes one letter — and stays a real word', px + 350, py + 452, 16, '#bcd0ff', '400', 'center');
  const bw = 150;
  const bx = px + 350 - (bw * 3 + 24) / 2;
  ['easy', 'normal', 'hard'].forEach((key, i) => {
    const d = DIFFICULTIES[key];
    const sel = g.diffKey === key;
    button(ctx, 'diff-' + key, bx + i * (bw + 12), py + 486, bw, 46, d.label + ' ' + d.rungs + 'R', sel ? '#f5b301' : '#2c3550', sel ? '#10131f' : '#ffffff', 18);
  });
  button(ctx, 'start', px + 350 - 130, py + 546, 260, 52, 'START CLIMBING', '#7be495', '#10131f', 22);
}

function drawEnd(ctx, g, won) {
  const { px, py } = drawOverlay(ctx, g);
  text(ctx, won ? 'RESCUED!' : 'YOU FELL!', px + 350, py + 78, 58, won ? '#7be495' : '#ff6b61', '800', 'center');
  if (won) {
    text(ctx, rungsClimbed(g) + '/' + g.chain.length + ' RUNGS  •  ' + heightMetres(g) + ' m  •  ' + g.score + ' PTS', px + 350, py + 132, 24, '#ffffff', '800', 'center');
    text(ctx, 'Time bonus +' + g.timeBonus + ' pts — the climber is safe.', px + 350, py + 168, 19, '#bcd0ff', '400', 'center');
  } else {
    text(ctx, g.loseReason, px + 350, py + 132, 20, '#ffffff', '800', 'center');
    text(ctx, 'You reached ' + heightMetres(g) + ' m on rung ' + rungsClimbed(g) + ' of ' + g.chain.length + '.', px + 350, py + 168, 19, '#bcd0ff', '400', 'center');
  }
  text(ctx, 'TOWER', px + 60, py + 220, 18, '#ffe08a', '800');
  const chain = g.chain.map((w, i) => (g.filled[i] ? w.toUpperCase() : '???')).join('  →  ');
  text(ctx, chain, px + 350, py + 256, 22, '#ffffff', '800', 'center');
  text(ctx, 'SCORE  ' + g.score + ' PTS', px + 350, py + 316, 26, '#ffffff', '800', 'center');
  text(ctx, 'BEST  ' + g.best + ' PTS   •   STREAK  ×' + g.streak, px + 350, py + 352, 20, '#bcd0ff', '700', 'center');
  text(ctx, 'TIME  ' + formatTime(g.secondsLeft) + ' LEFT   •   CRACKS  ' + g.cracks + '/' + MAX_CRACKS, px + 350, py + 382, 20, '#bcd0ff', '700', 'center');
  text(ctx, won ? 'One tower down. The next one is taller.' : 'The tower is rebuilt. Try a new ladder.', px + 350, py + 424, 19, '#bcd0ff', '400', 'center');
  button(ctx, 'again', px + 350 - 150, py + 470, 300, 54, 'PLAY AGAIN  (R)', '#7be495', '#10131f', 22);
  button(ctx, 'title', px + 350 - 110, py + 540, 220, 44, 'HOW TO PLAY', '#2c3550', '#ffffff', 18);
}

export function render(ctx, g) {
  buttons = [];
  drawSky(ctx);
  drawLeftPanel(ctx, g);
  drawTower(ctx, g);
  drawRightPanel(ctx, g);
  if (g.screen === 'title') drawTitle(ctx, g);
  else if (g.screen === 'win') drawEnd(ctx, g, true);
  else if (g.screen === 'lose') drawEnd(ctx, g, false);
}
