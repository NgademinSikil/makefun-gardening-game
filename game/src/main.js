// Sunnybrook Garden — boot and the frame loop.
// Owns the canvas, the particles and floaters, the ?shot= staging for
// screenshots, and the restart. The rules live in state.js, the drawing in
// render.js, the controls in input.js.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { makeRng } from './rng.js';
import { createGame } from './state.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { createShotGame, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const ui = {
  mouse: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 },
  mouseIn: false,
  hoverPlot: -1,
  tooltip: null,
  particles: [],
  floaters: [],
};

let game = null;
let shot = null;

// A fresh game, written into the same object input.js already holds, so
// a restart keeps every listener working.
function freshGame() {
  const next = createGame(makeRng((Math.random() * 0xffffffff) >>> 0));
  next.phase = 'title';
  if (game) {
    for (const key of Object.keys(game)) delete game[key];
    Object.assign(game, next);
  } else {
    game = next;
  }
}

// The particles the watering can and harvests throw off.
const fx = {
  drops(x, y) {
    for (let i = 0; i < 10; i += 1) {
      ui.particles.push({
        kind: 'drop',
        x: x + (Math.random() - 0.5) * 60,
        y: y - 30 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 20,
        vy: 60 + Math.random() * 60,
        life: 0.6,
        maxLife: 0.6,
      });
    }
  },
  sparkle(x, y) {
    for (let i = 0; i < 8; i += 1) {
      ui.particles.push({
        kind: 'spark',
        x: x + (Math.random() - 0.5) * 70,
        y: y + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 30,
        vy: -20 - Math.random() * 30,
        life: 0.7,
        maxLife: 0.7,
      });
    }
  },
  coins(x, y) {
    for (let i = 0; i < 6; i += 1) {
      ui.particles.push({
        kind: 'coin',
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 20,
        vy: -40 - Math.random() * 40,
        life: 0.9,
        maxLife: 0.9,
      });
    }
  },
  floater(x, y, text, color) {
    ui.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  },
  restart() {
    freshGame();
  },
};

if (shotName) {
  // A screenshot scene: play the real rules forward to a staged day,
  // put the mouse where the shot wants it, and keep the can watering.
  game = createShotGame();
  shot = stageShot(shotName, game);
  ui.mouse = shot.mouse;
  ui.mouseIn = true;
  ui.hoverPlot = -1;
  window.__gardenPhase = `shot:${shotName} day ${game.day}`;
} else {
  freshGame();
  window.__gardenPhase = 'title';
}

attachInput(canvas, game, ui, fx);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shot && shot.watering) {
    fx.drops(shot.mouse.x, shot.mouse.y);
  }
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0);
  for (const f of ui.floaters) {
    f.y -= 30 * dt;
    f.life -= dt;
  }
  ui.floaters = ui.floaters.filter((f) => f.life > 0);
  canvas.style.cursor = game.phase === 'play' ? 'none' : 'pointer';
  drawFrame(ctx, game, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
