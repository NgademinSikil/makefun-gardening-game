# Sunnybrook Garden — a gardening game

[![competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/NgademinSikil/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/NgademinSikil/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game for the
[make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
($100 pool, 50 winners, free entry). Tend sixteen beds through four seasons
and 28 days: plant, water, harvest, sell, and chase the season bonus.

## How to play

- **Pick a seed** in the seed shop (clicking a seed you are out of buys one
  more), then plant it with the **Trowel (2)**.
- **Water** with the **Watering Can (1)** — dry soil stops growth. Hold the
  mouse down and drag the can across beds to water them one after another.
- **Harvest** ripe crops with the **Basket (3)**, then **sell the harvest
  (S)** for coins and buy more seeds.
- **Clear weeds** with the **Shovel (4)** — a weedy bed cannot be planted.
- **Space** ends the day: crops grow overnight if their soil is wet. Rain
  sometimes waters every bed for you.
- Seven crops on different schedules: quick Radish and Lettuce, Carrot,
  Sunflower and Tomato for summer, big slow Pumpkins for autumn, frost-proof
  Kale for winter. A crop in its favourite season grows faster and sells for
  half again as much; anything but Kale sulks in winter.
- Reach **300 coins in 28 days** to beat the season goal.

## Play it

No build step, no network: open `game/index.html` from any static server,
for example `node serve.ts` and then http://localhost:8080. Keyboard and
mouse, desktop Chrome.

## Files

- `game/index.html` + `game/style.css` — the page
- `game/src/config.js` — crops, seasons, tuning
- `game/src/state.js` — the rules (plant, water, harvest, days, seasons)
- `game/src/render.js` — all canvas drawing (beds, crops, HUD, calendar)
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds, no audio files
- `game/src/shots.js` — the staged screenshot scenes (`?shot=cover|planting|harvest|autumn`)
- `game/src/main.js` — boot and frame loop
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` and
  writes `dossier.json`
- `screenshots/` — four real renders of the game

Built for make.fun — if you like it, join with my referral: https://make.fun/r/ds1567x3
