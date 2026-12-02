// Sunnybrook Garden — every pixel the player sees.
// Draws the top bar, toolbelt, seed shop, garden beds, season calendar,
// harvest basket and overlays on one canvas. Reads state, never changes it.

import {
  CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, CROP_BY_ID, DAYS_PER_SEASON, GARDEN,
  GRID_COLS, GRID_ROWS, PALETTE, SEASONS, TOOLS, TOTAL_DAYS,
} from './config.js';
import { dayInSeason, growthStage, seasonOf, sellPrice, scoreOf } from './state.js';

const LEFT = { x: 8, w: 200 };
const RIGHT = { x: 864, w: 408 };
const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop plant at (cx, cy), drawn `size` px tall, at growth stage 0..4.
export function drawCrop(ctx, cx, cy, size, crop, stage) {
  const s = size / 100;
  if (stage === 0) {
    ctx.fillStyle = '#5a3a22';
    for (const [dx, dy] of [[-14, 6], [0, -4], [14, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const stemH = stage === 1 ? 14 : stage === 2 ? 26 : 34;
  ctx.strokeStyle = '#3f8f3a';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 16 * s);
  ctx.lineTo(cx, cy + 16 * s - stemH * s);
  ctx.stroke();
  leaf(ctx, cx, cy + 8 * s, 26 * s, -0.6, crop.leaf);
  leaf(ctx, cx, cy + 2 * s, 26 * s, Math.PI + 0.6, crop.leaf);
  if (stage === 1) return;
  leaf(ctx, cx, cy - 6 * s, 30 * s, -0.9, crop.leaf);
  leaf(ctx, cx, cy - 10 * s, 30 * s, Math.PI + 0.9, crop.leaf);
  if (stage === 2) return;
  const top = cy + 16 * s - stemH * s;
  const big = stage === 4 ? 1.25 : 1;
  if (crop.id === 'radish') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, top + 2 * s, 13 * s * big, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 4 * s, top - 2 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'lettuce') {
    for (const [dx, dy, r] of [[-8, 0, 11], [8, 0, 11], [0, -8, 12]]) {
      ellipse(ctx, cx + dx * s, top + dy * s, r * s * big, r * 0.8 * s * big, crop.fruit);
    }
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, top - 4 * s);
    ctx.lineTo(cx + 9 * s, top - 4 * s);
    ctx.lineTo(cx, top + 18 * s * big);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 15 * s * big, top - 6 * s + Math.sin(a) * 15 * s * big, 8 * s, 5 * s, crop.fruit);
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.arc(cx, top - 6 * s, 10 * s * big, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'tomato') {
    for (const [dx, dy] of [[-9, 2], [9, 2], [0, -6]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + dx * s, top + dy * s, 8 * s * big, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, top + 4 * s, 17 * s * big, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d95f0e';
    ctx.lineWidth = 2 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, top + 4 * s, 4 * s, 15 * s * big, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (crop.id === 'kale') {
    for (const [dx, dy] of [[-10, 0], [10, 0], [0, -8], [-5, -10], [5, -10]]) {
      ellipse(ctx, cx + dx * s, top + dy * s, 9 * s * big, 6 * s * big, crop.fruit);
    }
  }
  if (stage === 4) {
    ctx.fillStyle = '#fff8b0';
    for (const [dx, dy] of [[-20, -18], [20, -22], [0, -30]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, top + dy * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWeed(ctx, cx, cy, size) {
  const s = size / 100;
  ctx.strokeStyle = '#2c6e2e';
  ctx.lineWidth = 3 * s;
  for (const a of [-0.9, -0.4, 0, 0.4, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 14 * s);
    ctx.quadraticCurveTo(cx + Math.sin(a) * 10 * s, cy - 4 * s, cx + Math.sin(a) * 18 * s, cy - 16 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#d94f3d';
  ctx.font = `bold ${16 * s}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('✕', cx, cy - 20 * s);
}

// Hit regions, in the same geometry the drawing uses, for input.js.
export function hitRegions() {
  return {
    tools: TOOLS.map((t, i) => ({ id: t.id, x: LEFT.x + 10, y: 106 + i * 52, w: LEFT.w - 20, h: 46 })),
    seeds: CROPS.map((c, i) => ({ id: c.id, x: LEFT.x + 10, y: 344 + i * 40, w: LEFT.w - 20, h: 38 })),
    sell: { x: RIGHT.x + 14, y: 452, w: RIGHT.w - 28, h: 40 },
    endDay: { x: RIGHT.x, y: 640, w: RIGHT.w, h: 56 },
    start: { x: 490, y: 520, w: 300, h: 56 },
    again: { x: 490, y: 420, w: 300, h: 56 },
    plots: Array.from({ length: 16 }, (_, i) => plotRect(i)),
  };
}

// Plot rectangle in canvas coordinates.
export function plotRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: GARDEN.x + col * (GARDEN.plot + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.plot + GARDEN.gap),
    w: GARDEN.plot,
    h: GARDEN.plot,
  };
}

// The whole frame: panels, beds, HUD, cursor. `ui` carries hover, mouse,
// particles and floaters from main.js.
export function drawFrame(ctx, game, ui) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.page;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawTopBar(ctx, game);
  drawToolbelt(ctx, game);
  drawSeedShop(ctx, game);
  drawLog(ctx, game);
  drawGarden(ctx, game, ui);
  drawCalendar(ctx, game);
  drawHarvestPanel(ctx, game);
  drawGoalPanel(ctx, game);
  drawEndDay(ctx, game);
  drawMessageBar(ctx, game);
  drawParticles(ctx, ui);
  drawToolCursor(ctx, game, ui);
  if (game.phase === 'title') drawTitle(ctx, game);
  if (game.phase === 'over') drawGameOver(ctx, game);
  if (ui.tooltip && ui.hoverPlot >= 0) drawTooltip(ctx, game, ui);
}

// The tooltip's lines are built here, at draw time, so they always show
// the plot as it is right now — not as it was when the mouse last moved.
function tooltipLines(game, index) {
  const plot = game.plots[index];
  if (plot.weed) return ['Weedy bed', 'Clear it with the Shovel (4).'];
  if (plot.crop) {
    const crop = CROP_BY_ID[plot.crop];
    const stage = growthStage(plot);
    return [
      `${crop.name} — ${stageName(stage)}`,
      `Water ${Math.round(plot.moisture)}%  •  Growth ${Math.round(plot.growth)}%`,
      stage === 4 ? 'Ripe! Harvest with the Basket (3).' : crop.blurb,
    ];
  }
  return ['Empty bed', 'Plant with the Trowel (2). Water keeps it growing.'];
}

function stageName(stage) {
  return ['Seed', 'Sprout', 'Growing', 'Mature', 'READY to harvest'][stage] ?? '';
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = '#4a7c3a';
  rr(ctx, 8, 8, CANVAS_WIDTH - 16, 56, 12);
  ctx.fill();
  text(ctx, '🌻 SUNNYBROOK GARDEN', 24, 46, 26, '#fff8e6');
  const season = SEASONS[seasonOf(game.day)];
  text(ctx, `Day ${game.day} / ${TOTAL_DAYS}  •  ${season.name} (day ${dayInSeason(game.day)} of 7)`, 470, 45, 20, '#ffe9a8');
  text(ctx, `🪙 ${game.coins} coins`, 900, 45, 20, '#ffffff');
  text(ctx, `Score ${scoreOf(game)}`, 1080, 45, 20, '#ffffff');
  text(ctx, 'M mute', CANVAS_WIDTH - 16, 44, 13, '#d8ecc8', 'normal', 'right');
}

function drawToolbelt(ctx, game) {
  panel(ctx, LEFT.x, 72, LEFT.w, 218);
  text(ctx, 'TOOLS  (keys 1–4)', LEFT.x + 14, 96, 14, PALETTE.softInk);
  TOOLS.forEach((tool, i) => {
    const y = 106 + i * 52;
    const selected = game.tool === tool.id;
    ctx.fillStyle = selected ? '#dcefc8' : '#f6efdc';
    rr(ctx, LEFT.x + 10, y, LEFT.w - 20, 46, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#4a7c3a' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    const icon = { can: '🚿', trowel: '🌱', basket: '🧺', shovel: '⛏️' }[tool.id];
    text(ctx, icon, LEFT.x + 22, y + 32, 22, PALETTE.ink, 'normal');
    text(ctx, tool.name, LEFT.x + 54, y + 20, 14, PALETTE.ink);
    text(ctx, `key ${tool.key}`, LEFT.x + 54, y + 38, 11, PALETTE.softInk, 'normal');
  });
}

function drawSeedShop(ctx, game) {
  panel(ctx, LEFT.x, 298, LEFT.w, 330);
  text(ctx, 'SEED SHOP', LEFT.x + 14, 320, 14, PALETTE.softInk);
  text(ctx, 'Click a seed to pick it', LEFT.x + 14, 336, 11, PALETTE.softInk, 'normal');
  CROPS.forEach((crop, i) => {
    const y = 344 + i * 40;
    const selected = game.seed === crop.id;
    ctx.fillStyle = selected ? '#dcefc8' : '#f6efdc';
    rr(ctx, LEFT.x + 10, y, LEFT.w - 20, 38, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#4a7c3a' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    drawCrop(ctx, LEFT.x + 30, y + 26, 34, crop, 3);
    text(ctx, crop.name, LEFT.x + 52, y + 17, 13, PALETTE.ink);
    text(ctx, `${crop.cost}c • ${crop.days}d • sells ${sellPrice(game, crop.id)}c`, LEFT.x + 52, y + 33, 11, PALETTE.softInk, 'normal');
    text(ctx, `×${game.seeds[crop.id]}`, LEFT.x + LEFT.w - 22, y + 24, 14, PALETTE.ink, 'bold', 'right');
  });
}

// Wrap one line to the panel width, so a long garden note never runs
// past the panel's edge.
function wrapLines(ctx, s, maxWidth) {
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (line !== '' && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawLog(ctx, game) {
  panel(ctx, LEFT.x, 636, LEFT.w, 156);
  text(ctx, 'GARDEN NOTES', LEFT.x + 14, 660, 13, PALETTE.softInk);
  ctx.font = `normal 11px ${FONT}`;
  const maxWidth = LEFT.w - 28;
  const lines = [];
  for (const entry of game.log.slice(-3)) {
    lines.push(...wrapLines(ctx, entry, maxWidth).slice(0, 2));
  }
  lines.slice(-6).forEach((line, i) => {
    text(ctx, line, LEFT.x + 14, 680 + i * 17, 11, PALETTE.ink, 'normal');
  });
}

function drawGarden(ctx, game, ui) {
  ctx.fillStyle = '#7fb85a';
  rr(ctx, GARDEN.x - 12, GARDEN.y - 34, 634 + 24, 634 + 46, 16);
  ctx.fill();
  ctx.fillStyle = '#6db34a';
  for (let i = 0; i < 40; i += 1) {
    const gx = GARDEN.x + ((i * 97) % 640);
    const gy = GARDEN.y + ((i * 53) % 640);
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'SUNNYBROOK BEDS', GARDEN.x + 4, GARDEN.y - 12, 14, '#eaf7dc');
  if (game.rainedToday) text(ctx, '🌧 Rain last night — beds are wet!', GARDEN.x + 330, GARDEN.y - 12, 14, '#d6ecff');

  for (let i = 0; i < game.plots.length; i += 1) {
    const plot = game.plots[i];
    const r = plotRect(i);
    const wet = plot.moisture >= 25;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = wet ? '#6b4526' : '#a3763f';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + (f * r.h) / 4);
      ctx.lineTo(r.x + r.w - 12, r.y + (f * r.h) / 4);
      ctx.stroke();
    }
    if (plot.weed) {
      drawWeed(ctx, r.x + r.w / 2, r.y + r.h / 2 + 6, 90);
    } else if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      const stage = growthStage(plot);
      drawCrop(ctx, r.x + r.w / 2, r.y + r.h / 2 + 8, 118, crop, stage);
      if (stage === 4) {
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 4;
        rr(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
        ctx.stroke();
        text(ctx, 'READY!', r.x + r.w / 2, r.y + 22, 15, '#ffe066', 'bold', 'center');
      }
    }
    // Moisture (blue) and growth (green) bars under the bed.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, r.x + 10, r.y + r.h - 22, r.w - 20, 7, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.water;
    rr(ctx, r.x + 10, r.y + r.h - 22, (r.w - 20) * (plot.moisture / 100), 7, 3);
    ctx.fill();
    if (plot.crop && plot.growth < 100) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      rr(ctx, r.x + 10, r.y + r.h - 12, r.w - 20, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#8fe388';
      rr(ctx, r.x + 10, r.y + r.h - 12, (r.w - 20) * (plot.growth / 100), 5, 2);
      ctx.fill();
    }
    if (ui.hoverPlot === i) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
      ctx.stroke();
    }
  }
}

function drawCalendar(ctx, game) {
  panel(ctx, RIGHT.x, 72, RIGHT.w, 128);
  text(ctx, 'SEASON CALENDAR', RIGHT.x + 14, 96, 14, PALETTE.softInk);
  SEASONS.forEach((season, s) => {
    const y = 108 + s * 22;
    text(ctx, season.name, RIGHT.x + 14, y, 12, season.color === '#ffc93c' ? '#b8860b' : season.color);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const x = RIGHT.x + 92 + d * 44;
      const isToday = day === game.day;
      const isPast = day < game.day;
      ctx.fillStyle = isToday ? season.color : isPast ? '#e3d9bd' : '#f6efdc';
      rr(ctx, x, y - 13, 38, 17, 4);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#3a2c18';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(ctx, String(day), x + 19, y + 1, 11, isToday ? '#ffffff' : PALETTE.ink, 'bold', 'center');
    }
  });
  text(ctx, `${SEASONS[seasonOf(game.day)].name} bonus: ${SEASONS[seasonOf(game.day)].bonus}`, RIGHT.x + 14, 196, 11, PALETTE.softInk, 'normal');
}

function drawHarvestPanel(ctx, game) {
  panel(ctx, RIGHT.x, 208, RIGHT.w, 300);
  text(ctx, 'HARVEST BASKET — what you picked', RIGHT.x + 14, 232, 14, PALETTE.softInk);
  let any = false;
  let shown = 0;
  CROPS.forEach((crop) => {
    const n = game.harvest[crop.id];
    if (n === 0) return;
    any = true;
    const y = 244 + shown * 30;
    shown += 1;
    drawCrop(ctx, RIGHT.x + 30, y + 12, 30, crop, 4);
    text(ctx, `${crop.name} ×${n}`, RIGHT.x + 52, y + 18, 14, PALETTE.ink);
    text(ctx, `${sellPrice(game, crop.id)}c each`, RIGHT.x + RIGHT.w - 16, y + 18, 13, PALETTE.softInk, 'normal', 'right');
  });
  if (!any) {
    text(ctx, 'Empty for now — harvest a ripe', RIGHT.x + 14, 262, 13, PALETTE.softInk, 'normal');
    text(ctx, 'crop with the basket (key 3).', RIGHT.x + 14, 282, 13, PALETTE.softInk, 'normal');
  }
  const total = CROPS.reduce((sum, c) => sum + game.harvest[c.id] * sellPrice(game, c.id), 0);
  ctx.fillStyle = '#5da24a';
  rr(ctx, RIGHT.x + 14, 452, RIGHT.w - 28, 40, 10);
  ctx.fill();
  text(ctx, total > 0 ? `SELL HARVEST  —  ${total} coins  (key S)` : 'SELL HARVEST  (key S)', RIGHT.x + RIGHT.w / 2, 478, 16, '#ffffff', 'bold', 'center');
}

function drawGoalPanel(ctx, game) {
  panel(ctx, RIGHT.x, 516, RIGHT.w, 116);
  text(ctx, 'SEASON GOAL', RIGHT.x + 14, 540, 14, PALETTE.softInk);
  text(ctx, `Earn 300 coins in 28 days — you are at ${game.totalEarned}.`, RIGHT.x + 14, 564, 13, PALETTE.ink, 'normal');
  const pct = Math.min(1, game.totalEarned / 300);
  ctx.fillStyle = '#e3d9bd';
  rr(ctx, RIGHT.x + 14, 574, RIGHT.w - 28, 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, RIGHT.x + 14, 574, (RIGHT.w - 28) * pct, 14, 7);
  ctx.fill();
  text(ctx, `Harvested ${game.harvested} crops • Planted ${game.planted} • Watered ${game.watered} beds`, RIGHT.x + 14, 612, 12, PALETTE.softInk, 'normal');
}

function drawEndDay(ctx, game) {
  ctx.fillStyle = game.phase === 'play' ? '#3f7a33' : '#9a8f78';
  rr(ctx, RIGHT.x, 640, RIGHT.w, 56, 12);
  ctx.fill();
  text(ctx, '🌙  END DAY  (Space)', RIGHT.x + RIGHT.w / 2, 676, 20, '#ffffff', 'bold', 'center');
  text(ctx, 'Crops grow overnight — if their soil is wet.', RIGHT.x + RIGHT.w / 2, 712, 12, PALETTE.softInk, 'normal', 'center');
}

function drawMessageBar(ctx, game) {
  panel(ctx, GARDEN.x - 12, 736, 634 + 24, 56);
  text(ctx, '💬 ' + game.message, GARDEN.x + 6, 772, 15, PALETTE.ink, 'normal');
}

function drawParticles(ctx, ui) {
  for (const p of ui.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'drop') {
      ctx.fillStyle = PALETTE.water;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'coin') {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2c0';
      ctx.font = `bold 9px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('$', p.x, p.y + 3);
    }
    ctx.globalAlpha = 1;
  }
  for (const f of ui.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    text(ctx, f.text, f.x, f.y, 17, f.color, 'bold', 'center');
    ctx.globalAlpha = 1;
  }
}

function drawToolCursor(ctx, game, ui) {
  if (!ui.mouseIn || game.phase !== 'play') return;
  const { x, y } = ui.mouse;
  ctx.save();
  if (game.tool === 'can') {
    // The watering can in hand, tipped over the bed, drops falling.
    ctx.translate(x, y);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#7a7f85';
    rr(ctx, -26, -14, 44, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#5b6066';
    ctx.fillRect(14, -8, 22, 7);
    ctx.fillStyle = '#4db2e8';
    ctx.fillRect(-26, -18, 44, 5);
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.arc(-28, 0, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (game.tool === 'trowel') {
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(-4, 0, 8, 18);
    ctx.fillStyle = '#c0c6cc';
    ctx.beginPath();
    ctx.moveTo(-9, -4);
    ctx.lineTo(9, -4);
    ctx.lineTo(0, -26);
    ctx.closePath();
    ctx.fill();
  } else if (game.tool === 'basket') {
    ctx.translate(x, y);
    ctx.fillStyle = '#b98a56';
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(20, -4);
    ctx.lineTo(15, 14);
    ctx.lineTo(-15, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 14, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.arc(-6, -8, 5, 0, Math.PI * 2);
    ctx.arc(7, -8, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.translate(x, y);
    ctx.rotate(0.6);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(-3, 0, 7, 20);
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(10, -2);
    ctx.lineTo(1, -28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawTooltip(ctx, game, ui) {
  const lines = tooltipLines(game, ui.hoverPlot);
  const w = 250;
  const h = 24 + lines.length * 20;
  const x = Math.min(ui.tooltip.x + 18, CANVAS_WIDTH - w - 8);
  const y = Math.min(ui.tooltip.y + 18, CANVAS_HEIGHT - h - 8);
  ctx.fillStyle = 'rgba(58,44,24,0.94)';
  rr(ctx, x, y, w, h, 9);
  ctx.fill();
  lines.forEach((line, i) => {
    text(ctx, line, x + 12, y + 22 + i * 20, 13, i === 0 ? '#ffe9a8' : '#ffffff', i === 0 ? 'bold' : 'normal');
  });
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(40,32,16,0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawTitle(ctx, game) {
  overlay(ctx);
  panel(ctx, 340, 150, 600, 470);
  text(ctx, '🌻 SUNNYBROOK GARDEN', 640, 220, 34, '#4a7c3a', 'bold', 'center');
  text(ctx, 'A tiny garden, four seasons, 28 days.', 640, 256, 17, PALETTE.softInk, 'normal', 'center');
  const lines = [
    '🌱 Pick a seed, plant it with the Trowel (2).',
    '🚿 Water it with the Can (1) — dry soil stops growth.',
    '🧺 Harvest ripe crops with the Basket (3).',
    '🪙 Sell the harvest, buy more seeds, chase the season bonus.',
    '🌧 Rain waters every bed. Weeds need the Shovel (4).',
    '🖱️ Click to act • Space ends the day • S sells the harvest',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 300 + i * 34, 16, PALETTE.ink, 'normal', 'center'));
  ctx.fillStyle = '#5da24a';
  rr(ctx, 490, 520, 300, 56, 12);
  ctx.fill();
  text(ctx, 'START GARDENING  (Enter)', 640, 556, 18, '#ffffff', 'bold', 'center');
  void game;
}

function drawGameOver(ctx, game) {
  overlay(ctx);
  panel(ctx, 340, 180, 600, 400);
  text(ctx, '🍂 THE SEASON IS OVER', 640, 250, 30, '#4a7c3a', 'bold', 'center');
  text(ctx, game.overReason, 640, 292, 15, PALETTE.ink, 'normal', 'center');
  text(ctx, `Final score: ${scoreOf(game)}`, 640, 336, 22, PALETTE.gold, 'bold', 'center');
  text(ctx, game.totalEarned >= 300 ? '🏆 Goal reached — a master gardener!' : 'The garden will be ready for you again next season.', 640, 376, 15, PALETTE.softInk, 'normal', 'center');
  ctx.fillStyle = '#5da24a';
  rr(ctx, 490, 420, 300, 56, 12);
  ctx.fill();
  text(ctx, 'PLAY AGAIN  (R)', 640, 456, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Your best crop this season and your coins carry into the next one.', 640, 516, 13, PALETTE.softInk, 'normal', 'center');
}
