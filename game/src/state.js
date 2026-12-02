// Sunnybrook Garden — the rules, and nothing else.
// A plot holds one crop (or none), its growth, its moisture and weeds.
// The state never draws and never listens: render.js and input.js do that.

import {
  CROPS, CROP_BY_ID, DAYS_PER_SEASON, GROWTH_DRY, GROWTH_SEASON_BONUS,
  GROWTH_WET, GROWTH_WINTER_PENALTY, MOISTURE_DECAY, MOISTURE_NEEDED,
  PLOT_COUNT, RAIN_AMOUNT, RAIN_CHANCE, SCORE_PER_HARVEST, SEASONS,
  SEASON_SELL_BONUS, START_COINS, START_SEEDS, TOTAL_DAYS, WATER_AMOUNT,
  WEED_CHANCE,
} from './config.js';

// Which season a day number belongs to (0 = Spring, 3 = Winter).
export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

// Day number inside its season (1..7).
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// Growth stage of a plot: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 100) return 4;
  if (plot.growth >= 70) return 3;
  if (plot.growth >= 40) return 2;
  if (plot.growth >= 15) return 1;
  return 0;
}

// A fresh game: 16 empty beds, starter seeds, 40 coins, Spring day 1.
export function createGame(rng) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ crop: null, growth: 0, moisture: 30, weed: false });
  }
  return {
    rng,
    phase: 'title', // title | play | over
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots,
    tool: 'can',
    seed: 'radish',
    totalEarned: 0,
    harvested: 0,
    planted: 0,
    watered: 0,
    rainedToday: false,
    message: 'Welcome to Sunnybrook Garden! Pick a seed, plant it, water it.',
    log: ['Day 1 — Spring. The soil is ready.'],
    muted: false,
    overReason: '',
  };
}

// The sell price of one crop today (season favourites pay half again).
export function sellPrice(game, cropId) {
  const crop = CROP_BY_ID[cropId];
  const bonus = crop.season === seasonOf(game.day) ? SEASON_SELL_BONUS : 0;
  return Math.round(crop.sell * (1 + bonus));
}

function say(game, text) {
  game.message = text;
  game.log.push(text);
  if (game.log.length > 4) game.log.shift();
}

// Plant the chosen seed in a plot. Returns true when something happened.
export function plantAt(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (plot.weed) { say(game, 'A weed blocks this bed — clear it with the shovel first.'); return false; }
  if (plot.crop) { say(game, 'Something already grows here.'); return false; }
  if (game.seeds[game.seed] <= 0) { say(game, `No ${CROP_BY_ID[game.seed].name} seeds left — buy more below.`); return false; }
  game.seeds[game.seed] -= 1;
  plot.crop = game.seed;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  game.planted += 1;
  say(game, `Planted ${CROP_BY_ID[game.seed].name}. Water it so it grows!`);
  return true;
}

// Water a plot: moisture up, and a dry crop gets its first drink.
export function waterAt(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  game.watered += 1;
  if (plot.crop && plot.growth < 100) say(game, `${CROP_BY_ID[plot.crop].name} drinks deeply.`);
  else if (!plot.crop) say(game, 'Soil watered and ready for seed.');
  else say(game, 'Already soaked — this crop is ready to pick!');
  return true;
}

// Harvest a ready crop into the basket.
export function harvestAt(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (!plot.crop) { say(game, 'Nothing to harvest here.'); return false; }
  if (plot.growth < 100) { say(game, `${CROP_BY_ID[plot.crop].name} is not ripe yet — give it another day.`); return false; }
  game.harvest[plot.crop] += 1;
  game.harvested += 1;
  say(game, `Harvested a ${CROP_BY_ID[plot.crop].name}! Sell it from the harvest basket.`);
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 50;
  return true;
}

// Shovel: clear a weed, or uproot a crop to free the bed.
export function shovelAt(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (plot.weed) {
    plot.weed = false;
    say(game, 'Weed cleared. The bed is free again.');
    return true;
  }
  if (plot.crop) {
    say(game, `Uprooted the ${CROP_BY_ID[plot.crop].name}. The bed is empty now.`);
    plot.crop = null;
    plot.growth = 0;
    return true;
  }
  say(game, 'Nothing to dig here.');
  return false;
}

// Buy one seed packet of the given crop.
export function buySeed(game, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (game.coins < crop.cost) { say(game, `Not enough coins for ${crop.name} seeds (${crop.cost} coins).`); return false; }
  game.coins -= crop.cost;
  game.seeds[cropId] += 1;
  say(game, `Bought a ${crop.name} seed for ${crop.cost} coins.`);
  return true;
}

// Sell the whole harvest basket at today's prices.
export function sellHarvest(game) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = game.harvest[crop.id];
    if (n > 0) {
      total += n * sellPrice(game, crop.id);
      count += n;
      game.harvest[crop.id] = 0;
    }
  }
  if (count === 0) { say(game, 'The harvest basket is empty — nothing to sell yet.'); return 0; }
  game.coins += total;
  game.totalEarned += total;
  say(game, `Sold ${count} crops for ${total} coins!`);
  return total;
}

// One night passes: crops grow where the soil is wet, soil dries, weeds
// may sprout, rain may fall, and the season turns every 7 days.
export function endDay(game) {
  if (game.phase !== 'play') return;
  const season = seasonOf(game.day);
  game.rainedToday = game.rng() < RAIN_CHANCE;
  for (const plot of game.plots) {
    if (game.rainedToday) plot.moisture = Math.min(100, plot.moisture + RAIN_AMOUNT);
    if (plot.crop && plot.growth < 100) {
      const crop = CROP_BY_ID[plot.crop];
      let gain = 100 / crop.days;
      gain *= plot.moisture >= MOISTURE_NEEDED ? GROWTH_WET : GROWTH_DRY;
      if (crop.season === season) gain *= GROWTH_SEASON_BONUS;
      if (season === 3 && crop.season !== 3) gain *= GROWTH_WINTER_PENALTY;
      plot.growth = Math.min(100, plot.growth + gain);
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
    if (!plot.crop && !plot.weed && game.rng() < WEED_CHANCE) plot.weed = true;
  }
  game.day += 1;
  if (game.day > TOTAL_DAYS) {
    game.phase = 'over';
    game.overReason = `The 28-day season is done — ${game.harvested} crops harvested, ${game.totalEarned} coins earned.`;
    game.log.push('Season over! Thanks for gardening.');
    return;
  }
  const next = seasonOf(game.day);
  const seasonNote = next !== season ? ` ${SEASONS[next].name} begins — ${SEASONS[next].bonus}.` : '';
  const rainNote = game.rainedToday ? ' Overnight rain watered every bed.' : '';
  say(game, `Day ${game.day} — ${SEASONS[next].name}.${seasonNote}${rainNote}`);
}

// The player's score: coins earned plus a bonus per harvest.
export function scoreOf(game) {
  return game.totalEarned + game.harvested * SCORE_PER_HARVEST;
}
