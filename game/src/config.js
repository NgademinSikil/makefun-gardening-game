// Sunnybrook Garden — tuning, crops, seasons and palette.
// One clear job: every number the rules use lives here, so the rest of
// the game reads like the rules instead of hiding them in code.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

export const GRID_COLS = 4;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;

// The garden grid lives in this rectangle of the canvas.
export const GARDEN = { x: 216, y: 96, plot: 148, gap: 14 };

export const TOTAL_DAYS = 28;
export const DAYS_PER_SEASON = 7;
export const START_COINS = 40;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8a8', bonus: 'Radish & Lettuce grow fast' },
  { name: 'Summer', color: '#ffc93c', sky: '#ffe9a8', bonus: 'Carrot, Tomato & Sunflower grow fast' },
  { name: 'Autumn', color: '#ff8c42', sky: '#ffd9b0', bonus: 'Pumpkins grow fast' },
  { name: 'Winter', color: '#7ec8e3', sky: '#cfeefc', bonus: 'Kale grows fast' },
];

// Growth is 0..100; a crop is ready at 100. A watered bed grows at
// 100 / days per day, so a crop's `days` is how long it really takes.
export const GROWTH_WET = 1;
export const GROWTH_DRY = 0.25;
export const GROWTH_SEASON_BONUS = 1.4;
export const GROWTH_WINTER_PENALTY = 0.5;

export const WATER_AMOUNT = 45;
export const MOISTURE_DECAY = 35;
export const MOISTURE_NEEDED = 25;
export const RAIN_CHANCE = 0.25;
export const RAIN_AMOUNT = 50;
export const WEED_CHANCE = 0.12;

export const SEASON_SELL_BONUS = 0.5;
export const SCORE_PER_HARVEST = 5;

// One crop: how long it takes, what it costs, what it sells for, which
// season loves it, and the two colours its drawing is built from.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, cost: 3, sell: 8, season: 0, leaf: '#3f9e4d', fruit: '#e2543e', blurb: 'Quick and peppery' },
  { id: 'lettuce', name: 'Lettuce', days: 2, cost: 4, sell: 9, season: 0, leaf: '#7ec850', fruit: '#a8d94e', blurb: 'Crisp spring leaves' },
  { id: 'carrot', name: 'Carrot', days: 3, cost: 5, sell: 14, season: 1, leaf: '#2f8f3a', fruit: '#ff8c2e', blurb: 'Sweet summer roots' },
  { id: 'sunflower', name: 'Sunflower', days: 3, cost: 6, sell: 16, season: 1, leaf: '#3f9e4d', fruit: '#ffc93c', blurb: 'Tall and sunny' },
  { id: 'tomato', name: 'Tomato', days: 4, cost: 8, sell: 25, season: 1, leaf: '#2f7d32', fruit: '#e5382e', blurb: 'Slow, juicy, worth it' },
  { id: 'pumpkin', name: 'Pumpkin', days: 5, cost: 10, sell: 40, season: 2, leaf: '#2f8f3a', fruit: '#ff7a1a', blurb: 'Autumn jackpot' },
  { id: 'kale', name: 'Kale', days: 3, cost: 6, sell: 15, season: 3, leaf: '#1f7a4d', fruit: '#4caf6d', blurb: 'Frost-proof winter green' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const START_SEEDS = { radish: 3, lettuce: 3, carrot: 2, sunflower: 2, tomato: 2, pumpkin: 1, kale: 2 };

export const TOOLS = [
  { id: 'can', name: 'Watering Can', key: '1', hint: 'Click a bed to water it' },
  { id: 'trowel', name: 'Trowel', key: '2', hint: 'Click a bed to plant the chosen seed' },
  { id: 'basket', name: 'Harvest Basket', key: '3', hint: 'Click a ready crop to harvest it' },
  { id: 'shovel', name: 'Shovel', key: '4', hint: 'Click a weed to clear it, or a crop to uproot it' },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

export const PALETTE = {
  page: '#f3ead3',
  panel: '#fff8e6',
  panelEdge: '#d9c48f',
  ink: '#3a2c18',
  softInk: '#7a6a4d',
  soilDry: '#b98a56',
  soilWet: '#7d5230',
  soilEdge: '#8a6a42',
  grass: '#8fce62',
  grassDark: '#6db34a',
  path: '#e8d9ae',
  button: '#5da24a',
  buttonDark: '#3f7a33',
  gold: '#e8a91c',
  water: '#4db2e8',
  red: '#d94f3d',
};
