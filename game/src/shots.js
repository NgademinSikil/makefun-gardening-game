// Sunnybrook Garden — the screenshot scenes behind ?shot=cover|planting|
// harvest|autumn. Each one plays the real rules forward from a fresh game
// with a fixed seed, so the frame is what a real game looks like and the
// same seed always gives the same frame. Nothing here is drawn by hand.

import { makeRng } from './rng.js';
import { plotRect } from './render.js';
import {
  buySeed, createGame, endDay, harvestAt, plantAt, sellHarvest, shovelAt,
  waterAt,
} from './state.js';

function waterAll(game) {
  for (let i = 0; i < game.plots.length; i += 1) waterAt(game, i);
}

// Plant `seed` at `index`, buying a packet first when the stock is empty,
// and clearing a weed first when one blocks the bed.
function plant(game, index, seed) {
  const plot = game.plots[index];
  if (plot.weed) shovelAt(game, index);
  game.seed = seed;
  if (game.seeds[seed] <= 0) buySeed(game, seed);
  return plantAt(game, index);
}

function harvest(game, index) {
  return harvestAt(game, index);
}

// One day of play: the given actions, then water every bed and sleep.
function playDay(game, actions) {
  if (actions) actions();
  waterAll(game);
  endDay(game);
}

function centre(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// The cover: day 9, Summer day 2 — beds full of ripe crops at several
// stages, the watering can in hand over a growing carrot.
function stageCover(game) {
  playDay(game, () => {
    plant(game, 0, 'radish'); plant(game, 1, 'radish'); plant(game, 2, 'radish'); plant(game, 3, 'radish');
    plant(game, 4, 'lettuce'); plant(game, 5, 'lettuce');
    plant(game, 6, 'carrot'); plant(game, 7, 'carrot');
  });
  playDay(game);
  playDay(game, () => {
    plant(game, 8, 'tomato'); plant(game, 9, 'tomato');
    plant(game, 10, 'sunflower'); plant(game, 11, 'sunflower');
  });
  playDay(game, () => {
    plant(game, 12, 'pumpkin'); plant(game, 13, 'kale');
  });
  playDay(game, () => {
    harvest(game, 0);
    sellHarvest(game);
    plant(game, 0, 'sunflower');
  });
  playDay(game);
  playDay(game, () => {
    plant(game, 14, 'carrot'); plant(game, 15, 'carrot');
  });
  playDay(game, () => {
    harvest(game, 1); harvest(game, 2);
    plant(game, 1, 'radish'); plant(game, 2, 'lettuce');
  });
  // Stock the shop for the shot: a couple of packets to buy with.
  buySeed(game, 'radish'); buySeed(game, 'radish'); buySeed(game, 'lettuce');
  game.tool = 'can';
  return { mouse: centre(14), watering: true };
}

// Day 2 — first sprouts: the Trowel is out and a carrot seed is chosen.
function stagePlanting(game) {
  playDay(game, () => {
    plant(game, 0, 'radish'); plant(game, 1, 'radish');
    plant(game, 2, 'lettuce'); plant(game, 3, 'lettuce');
    plant(game, 4, 'carrot'); plant(game, 5, 'carrot');
    plant(game, 6, 'tomato'); plant(game, 7, 'sunflower');
  });
  game.tool = 'trowel';
  game.seed = 'radish';
  return { mouse: centre(8), watering: false };
}

// Continue the cover game to day 16 (Autumn day 2): a full basket and
// ripe pumpkins, the Basket in hand over one of them.
function stageHarvest(game) {
  stageCover(game);
  sellHarvest(game);
  playDay(game, () => {
    harvest(game, 4); harvest(game, 5);
    harvest(game, 6); harvest(game, 7);
    harvest(game, 8);
    plant(game, 4, 'pumpkin');
    plant(game, 5, 'kale');
    plant(game, 6, 'tomato');
    plant(game, 8, 'carrot');
  });
  playDay(game);
  playDay(game, () => {
    plant(game, 9, 'kale'); plant(game, 10, 'kale');
  });
  playDay(game);
  playDay(game, () => {
    plant(game, 11, 'lettuce');
  });
  playDay(game);
  playDay(game, () => {
    harvest(game, 9); harvest(game, 10);
    harvest(game, 6); harvest(game, 7);
    plant(game, 9, 'carrot');
  });
  game.tool = 'basket';
  return { mouse: centre(4), watering: false };
}

// Continue to day 20 (Autumn day 6): pumpkins ripe, kale ripe, rain last
// night, the can in hand over a pumpkin bed.
function stageAutumn(game) {
  stageHarvest(game);
  sellHarvest(game);
  playDay(game, () => {
    harvest(game, 4); harvest(game, 5);
    plant(game, 4, 'kale'); plant(game, 5, 'kale');
  });
  playDay(game);
  playDay(game, () => {
    harvest(game, 6); harvest(game, 7);
    harvest(game, 10); harvest(game, 11);
    plant(game, 6, 'carrot'); plant(game, 7, 'carrot');
  });
  playDay(game);
  game.rainedToday = true;
  for (const plot of game.plots) plot.moisture = 90;
  game.tool = 'can';
  return { mouse: centre(9), watering: true };
}

// Set `game` to the named scene (cover, planting, harvest or autumn) and
// return where the mouse should sit for the shot, and whether the can is
// mid-water. Any other name is the cover.
export function stageShot(name, game) {
  game.phase = 'play';
  if (name === 'planting') return stagePlanting(game);
  if (name === 'harvest') return stageHarvest(game);
  if (name === 'autumn') return stageAutumn(game);
  return stageCover(game);
}

// A fresh game with the fixed screenshot seed.
export function createShotGame() {
  return createGame(makeRng(20261202));
}
