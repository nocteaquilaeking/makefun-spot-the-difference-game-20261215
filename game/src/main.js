// Twinlight Atlas — main loop. Twelve plates, each with a twin that hides
// differences; the brass twin lens magnifies both pictures at once so a
// fair-but-subtle difference can be studied without squinting.
import { SCENES, TIERS, TOTAL_POOL } from './scenes-data.js';
import { DESIGN_W, DESIGN_H } from './elements.js';
import { paintPanel } from './scene-render.js';
import { TYPE_LABEL } from './differences.js';
import { loadProgress, newHunt, recordResult } from './state.js';
import { drawGallery, drawEnd, backdropFill, text, button, INK, GOLD, DIM } from './screens.js';
import { sfx } from './audio.js';
import { shotName, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const LEFT = { x: 24, y: 104, w: 608, h: 496 };
const RIGHT = { x: 648, y: 104, w: 608, h: 496 };

const app = {
  screen: 'gallery',
  tierIdx: 1,
  progress: loadProgress(),
  hunt: null,
  result: null,
  buttons: [],
  lensOn: true,
  lensPoint: { x: DESIGN_W / 2, y: DESIGN_H / 2 },
  mouseInPanel: false,
  frozen: false,
  endAt: 0,
  startHunt(sceneIdx, tierIdx) {
    this.hunt = newHunt(sceneIdx, tierIdx);
    this.tierIdx = tierIdx;
    this.screen = 'play';
    this.endAt = 0;
  },
};

function toDesign(rect, px, py) {
  return { x: ((px - rect.x) / rect.w) * DESIGN_W, y: ((py - rect.y) / rect.h) * DESIGN_H };
}
function toScreen(rect, dx, dy) {
  return { x: rect.x + (dx / DESIGN_W) * rect.w, y: rect.y + (dy / DESIGN_H) * rect.h };
}
function inRect(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function finishHunt(won) {
  const h = app.hunt;
  h.won = won; h.over = true;
  if (won) h.score += Math.ceil(h.timeLeft) * 5 + h.lives * 150;
  app.result = recordResult(app.progress, h);
  app.endAt = performance.now() + 1100;
  if (won) sfx.win(); else sfx.lose();
}

function markAt(point) {
  const h = app.hunt;
  if (!h || h.over) return;
  h.clicks++;
  let best = null, bestDist = 1e9;
  for (const d of h.hunt) {
    if (h.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - point.x, d.y - point.y);
    if (dist < bestDist) { bestDist = dist; best = d; }
  }
  if (best && bestDist <= best.r) {
    const now = h.elapsed;
    h.combo = now - h.lastFindAt <= 8 ? h.combo + 1 : 1;
    h.lastFindAt = now;
    h.bestCombo = Math.max(h.bestCombo, h.combo);
    h.found.add(best.id);
    const gained = 100 * h.combo + (best.subtlety >= 3 ? 50 : 0);
    h.score += gained;
    h.lastLabel = TYPE_LABEL[best.type];
    h.floaters.push({ x: best.x, y: best.y - 30, text: `+${gained}`, born: performance.now() });
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
      h.particles.push({ x: best.x, y: best.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
        born: performance.now(), life: 650 + Math.random() * 450 });
    }
    sfx.find(h.combo);
    if (h.found.size === h.hunt.length) finishHunt(true);
  } else {
    h.misses++;
    h.combo = 0;
    h.lives--;
    h.timeLeft = Math.max(0, h.timeLeft - 3);
    h.flash = { x: point.x, y: point.y, born: performance.now() };
    h.lastLabel = 'nothing there — a life lost';
    sfx.miss();
    if (h.lives <= 0) finishHunt(false);
  }
}

function useHint() {
  const h = app.hunt;
  if (!h || h.over || h.hints <= 0) return;
  const left = h.hunt.filter((d) => !h.found.has(d.id));
  if (!left.length) return;
  h.hints--;
  h.score = Math.max(0, h.score - 75);
  h.hintDiff = left[Math.floor(Math.random() * left.length)];
  h.hintUntil = performance.now() + 1600;
  sfx.hint();
}

function drawPlay(now) {
  const h = app.hunt;
  backdropFill(ctx, W, H);
  const remain = h.hunt.length - h.found.size;
  text(ctx, `${h.scene.name}`, 28, 34, 30, GOLD, 'left', true);
  text(ctx, `${h.tier.name} · pool of 18 · atlas pool ${TOTAL_POOL}`, 28, 66, 16, DIM, 'left');
  text(ctx, `FOUND ${h.found.size} / ${h.hunt.length}`, W / 2, 32, 34, INK, 'center', true);
  text(ctx, remain > 0 ? `${remain} still hiding` : 'all found!', W / 2, 66, 19, GOLD);
  const secs = Math.max(0, Math.ceil(h.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, `⏱ ${clock}`, W - 28, 32, 32, secs <= 20 ? '#ff7b72' : INK, 'right', true);
  // time bar
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(W - 248, 56, 220, 10);
  ctx.fillStyle = secs <= 20 ? '#ff7b72' : GOLD;
  ctx.fillRect(W - 248, 56, 220 * Math.max(0, h.timeLeft / h.tier.seconds), 10);
  text(ctx, `${'♥'.repeat(Math.max(0, h.lives))}${'♡'.repeat(Math.max(0, h.tier.lives - h.lives))}`,
    300, 34, 24, '#ff8fab', 'left');
  text(ctx, `score ${h.score}${h.combo > 1 ? ` · combo ×${h.combo}` : ''}`, 300, 66, 17, DIM, 'left');

  const lens = app.lensOn && (app.mouseInPanel || app.frozen)
    ? { x: app.lensPoint.x, y: app.lensPoint.y, r: 80, zoom: 1.9 } : null;
  paintPanel(ctx, h.scene, h.elements, LEFT, lens);
  paintPanel(ctx, h.scene, h.rightElements, RIGHT, lens);
  text(ctx, 'ORIGINAL', LEFT.x + 10, LEFT.y + 20, 15, 'rgba(255,246,220,0.95)', 'left', true);
  text(ctx, 'THE TWIN', RIGHT.x + 10, RIGHT.y + 20, 15, 'rgba(255,246,220,0.95)', 'left', true);

  // Found markers on both pictures.
  for (const d of h.hunt) {
    if (!h.found.has(d.id)) continue;
    for (const rect of [LEFT, RIGHT]) {
      const p = toScreen(rect, d.x, d.y);
      ctx.save();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, d.r * 0.82, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,246,220,0.95)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, d.r * 0.82 - 4, 0, 7); ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(p.x + d.r * 0.58, p.y - d.r * 0.58, 11, 0, 7); ctx.fill();
      text(ctx, '✓', p.x + d.r * 0.58, p.y - d.r * 0.58 + 1, 15, '#241b3f', 'center', true);
      ctx.restore();
    }
  }
  // Hint pulse.
  if (h.hintDiff && now < h.hintUntil) {
    const t = 1 - (h.hintUntil - now) / 1600;
    for (const rect of [LEFT, RIGHT]) {
      const p = toScreen(rect, h.hintDiff.x, h.hintDiff.y);
      ctx.save();
      ctx.strokeStyle = `rgba(120,230,255,${1 - t})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, 18 + t * 46, 0, 7); ctx.stroke();
      ctx.restore();
    }
  }
  // Miss flash.
  if (h.flash && now - h.flash.born < 550) {
    for (const rect of [LEFT, RIGHT]) {
      const p = toScreen(rect, h.flash.x, h.flash.y);
      ctx.save();
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x - 14, p.y - 14); ctx.lineTo(p.x + 14, p.y + 14);
      ctx.moveTo(p.x + 14, p.y - 14); ctx.lineTo(p.x - 14, p.y + 14);
      ctx.stroke(); ctx.restore();
    }
  }
  // Particles + floaters (design space, drawn on both panels).
  h.particles = h.particles.filter((p) => now - p.born < p.life);
  for (const p of h.particles) {
    const dt = (now - p.born) / 1000;
    const dx = p.x + p.vx * dt, dy = p.y + p.vy * dt + 130 * dt * dt;
    for (const rect of [LEFT, RIGHT]) {
      const s = toScreen(rect, dx, dy);
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, 7); ctx.fill();
    }
  }
  h.floaters = h.floaters.filter((f) => now - f.born < 1100);
  for (const f of h.floaters) {
    const rise = (now - f.born) / 18;
    for (const rect of [LEFT, RIGHT]) {
      const s = toScreen(rect, f.x, f.y - rise);
      text(ctx, f.text, s.x, s.y, 24, GOLD, 'center', true);
    }
  }

  // Footer: progress pips, last find, controls.
  const pipY = 634;
  h.hunt.forEach((d, i) => {
    const x = W / 2 - (h.hunt.length * 30) / 2 + i * 30 + 15;
    ctx.save();
    ctx.fillStyle = h.found.has(d.id) ? GOLD : 'rgba(255,255,255,0.16)';
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, pipY, 10, 0, 7); ctx.fill(); ctx.stroke();
    if (h.found.has(d.id)) text(ctx, '✓', x, pipY + 1, 13, '#241b3f', 'center', true);
    ctx.restore();
  });
  text(ctx, h.lastLabel ? `last find: ${h.lastLabel}` : 'click a difference in either picture',
    W / 2, 668, 18, DIM);
  button(ctx, app.buttons, 'hint', 24, 618, 196, 46, `Hint (H) · ${h.hints} left`);
  button(ctx, app.buttons, 'lens', 232, 618, 196, 46, app.lensOn ? 'Twin lens: ON (L)' : 'Twin lens: OFF (L)', app.lensOn);
  button(ctx, app.buttons, 'gallery', W - 220, 618, 196, 46, 'Atlas (Esc)');
  text(ctx, 'arrows move the lens · Enter marks · wrong click: −1 life, −3s', W / 2, 700, 15, DIM);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  app.buttons = [];
  if (app.screen === 'play' && app.hunt) {
    const h = app.hunt;
    if (!app.frozen && !h.over) {
      h.elapsed += dt;
      h.timeLeft -= dt;
      if (h.timeLeft <= 0) { h.timeLeft = 0; finishHunt(false); }
    }
    if (app.endAt && now >= app.endAt && !app.frozen) {
      app.screen = 'end';
      app.endAt = 0;
    }
    drawPlay(now);
  } else if (app.screen === 'end' && app.hunt) {
    drawEnd(ctx, W, H, app.hunt, app.result, app.progress, app.buttons);
  } else {
    drawGallery(ctx, W, H, app.tierIdx, app.progress, app.buttons);
  }
  requestAnimationFrame(frame);
}

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPos(ev);
  if (app.screen !== 'play') return;
  if (inRect(LEFT, p.x, p.y)) { app.lensPoint = toDesign(LEFT, p.x, p.y); app.mouseInPanel = true; }
  else if (inRect(RIGHT, p.x, p.y)) { app.lensPoint = toDesign(RIGHT, p.x, p.y); app.mouseInPanel = true; }
  else app.mouseInPanel = false;
});

canvas.addEventListener('click', (ev) => {
  const p = canvasPos(ev);
  for (const b of app.buttons) {
    if (!inRect(b, p.x, p.y)) continue;
    sfx.click();
    if (b.id.startsWith('tier:')) app.tierIdx = Number(b.id.slice(5));
    else if (b.id.startsWith('scene:')) app.startHunt(Number(b.id.slice(6)), app.tierIdx);
    else if (b.id === 'hint') useHint();
    else if (b.id === 'lens') app.lensOn = !app.lensOn;
    else if (b.id === 'gallery') app.screen = 'gallery';
    else if (b.id === 'replay') app.startHunt(app.hunt.sceneIdx, app.hunt.tierIdx);
    else if (b.id === 'next') app.startHunt((app.hunt.sceneIdx + 1) % SCENES.length, app.hunt.tierIdx);
    return;
  }
  if (app.screen === 'play') {
    if (inRect(LEFT, p.x, p.y)) markAt(toDesign(LEFT, p.x, p.y));
    else if (inRect(RIGHT, p.x, p.y)) markAt(toDesign(RIGHT, p.x, p.y));
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (app.screen === 'gallery') {
    if (k >= '1' && k <= '3') app.tierIdx = Number(k) - 1;
    return;
  }
  if (app.screen === 'end') {
    if (k === 'n') app.startHunt((app.hunt.sceneIdx + 1) % SCENES.length, app.hunt.tierIdx);
    if (k === 'escape') app.screen = 'gallery';
    return;
  }
  const step = ev.shiftKey ? 42 : 16;
  if (k === 'arrowleft') { app.lensPoint.x = Math.max(0, app.lensPoint.x - step); app.mouseInPanel = true; ev.preventDefault(); }
  else if (k === 'arrowright') { app.lensPoint.x = Math.min(DESIGN_W, app.lensPoint.x + step); app.mouseInPanel = true; ev.preventDefault(); }
  else if (k === 'arrowup') { app.lensPoint.y = Math.max(0, app.lensPoint.y - step); app.mouseInPanel = true; ev.preventDefault(); }
  else if (k === 'arrowdown') { app.lensPoint.y = Math.min(DESIGN_H, app.lensPoint.y + step); app.mouseInPanel = true; ev.preventDefault(); }
  else if (k === 'enter' || k === ' ') { markAt({ ...app.lensPoint }); ev.preventDefault(); }
  else if (k === 'h') useHint();
  else if (k === 'l') app.lensOn = !app.lensOn;
  else if (k === 'escape') app.screen = 'gallery';
});

const shot = shotName();
if (shot) {
  stageShot(shot, app);
  // Screenshot staging: the canvas alone at its native 1280×720.
  document.getElementById('hint').style.display = 'none';
  document.getElementById('stage').style.padding = '0';
  canvas.style.width = '1280px';
  canvas.style.height = '720px';
  canvas.style.border = 'none';
  canvas.style.borderRadius = '0';
}
window.__twinlight = app; // playtest hook
requestAnimationFrame(frame);
