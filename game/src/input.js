// Sunnybrook Garden — mouse and keyboard.
// Turns clicks and keys into game actions, and keeps the hover state and
// tooltip the renderer draws. Never draws; never owns the rules.

import { TOOLS } from './config.js';
import { hitRegions, plotRect } from './render.js';
import {
  soundClick, soundCoin, soundDay, soundError, soundHarvest, soundPlant,
  soundShovel, soundWater, setMuted,
} from './audio.js';
import { buySeed, endDay, harvestAt, plantAt, sellHarvest, shovelAt, waterAt } from './state.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Wire the canvas and keyboard to the game. `fx` spawns particles and
// floaters (owned by main.js); everything else is handled here.
export function attachInput(canvas, game, ui, fx) {
  const regions = hitRegions();
  let mouseDown = false;
  let lastWateredPlot = -1;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function plotAt(x, y) {
    for (let i = 0; i < regions.plots.length; i += 1) {
      if (inside(x, y, regions.plots[i])) return i;
    }
    return -1;
  }

  function actOnPlot(index) {
    const plot = game.plots[index];
    const r = plotRect(index);
    if (game.tool === 'can') {
      if (waterAt(game, index)) {
        soundWater();
        fx.drops(r.x + r.w / 2, r.y + r.h / 2);
      }
    } else if (game.tool === 'trowel') {
      if (plantAt(game, index)) {
        soundPlant();
        fx.sparkle(r.x + r.w / 2, r.y + r.h / 2);
      } else soundError();
    } else if (game.tool === 'basket') {
      if (harvestAt(game, index)) {
        soundHarvest();
        fx.coins(r.x + r.w / 2, r.y + 30);
        fx.floater(r.x + r.w / 2, r.y + 20, '+1 harvest', '#5da24a');
      } else soundError();
    } else if (game.tool === 'shovel') {
      if (shovelAt(game, index)) soundShovel();
      else soundError();
    }
  }

  function clickAt(x, y) {
    if (game.phase === 'title') {
      if (inside(x, y, regions.start)) {
        game.phase = 'play';
        soundClick();
      }
      return;
    }
    if (game.phase === 'over') {
      if (inside(x, y, regions.again)) fx.restart();
      return;
    }
    for (const tool of regions.tools) {
      if (inside(x, y, tool)) {
        game.tool = tool.id;
        soundClick();
        return;
      }
    }
    for (const seed of regions.seeds) {
      if (inside(x, y, seed)) {
        if (game.seeds[seed.id] > 0) {
          game.seed = seed.id;
          game.tool = 'trowel';
          soundClick();
        } else if (buySeed(game, seed.id)) {
          soundCoin();
          game.seed = seed.id;
          game.tool = 'trowel';
        } else soundError();
        return;
      }
    }
    if (inside(x, y, regions.sell)) {
      if (sellHarvest(game) > 0) {
        soundCoin();
        fx.coins(1050, 470);
      } else soundError();
      return;
    }
    if (inside(x, y, regions.endDay)) {
      endDay(game);
      soundDay();
      return;
    }
    const plot = plotAt(x, y);
    if (plot >= 0) actOnPlot(plot);
  }

  function refreshHover(x, y) {
    ui.mouse = { x, y };
    ui.mouseIn = true;
    ui.hoverPlot = game.phase === 'play' ? plotAt(x, y) : -1;
    // The position only: render.js builds the tooltip's lines at draw
    // time, so they never go stale while the garden grows underneath.
    ui.tooltip = ui.hoverPlot >= 0 ? { x, y } : null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    refreshHover(p.x, p.y);
    // Hold the mouse down with the can to water bed after bed.
    if (mouseDown && game.tool === 'can' && game.phase === 'play') {
      const plot = plotAt(p.x, p.y);
      if (plot >= 0 && plot !== lastWateredPlot) {
        lastWateredPlot = plot;
        actOnPlot(plot);
      }
    }
  });

  canvas.addEventListener('mousedown', (event) => {
    mouseDown = true;
    lastWateredPlot = -1;
    const p = toCanvas(event);
    clickAt(p.x, p.y);
  });
  window.addEventListener('mouseup', () => { mouseDown = false; });
  canvas.addEventListener('mouseleave', () => {
    ui.mouseIn = false;
    ui.hoverPlot = -1;
    ui.tooltip = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      game.muted = !game.muted;
      setMuted(game.muted);
      return;
    }
    if (game.phase === 'title' && (key === 'enter' || key === ' ')) {
      game.phase = 'play';
      soundClick();
      event.preventDefault();
      return;
    }
    if (game.phase === 'over' && key === 'r') {
      fx.restart();
      return;
    }
    if (game.phase !== 'play') return;
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) {
      game.tool = tool.id;
      soundClick();
      return;
    }
    if (key === 's') {
      if (sellHarvest(game) > 0) {
        soundCoin();
        fx.coins(1050, 470);
      } else soundError();
      return;
    }
    if (key === ' ' || key === 'enter') {
      endDay(game);
      soundDay();
      event.preventDefault();
    }
  });
}
