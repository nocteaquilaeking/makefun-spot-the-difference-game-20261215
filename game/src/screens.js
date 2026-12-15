// The atlas gallery (start) and the results plate (end). Both are drawn to
// prove depth at a glance: twelve scene plates, three tiers, star counts,
// and the next scenes waiting after a clear.
import { SCENES, TIERS, TOTAL_POOL, TOTAL_HUNTS } from './scenes-data.js';
import { buildElements } from './elements.js';
import { paintPanel } from './scene-render.js';
import { totalStars } from './state.js';

export const INK = '#f3e9d2';
export const GOLD = '#c9a227';
export const DIM = '#cdbd8f';

export function backdropFill(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241b3f');
  g.addColorStop(1, '#14101f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,162,39,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);
}

export function text(ctx, str, x, y, size, color = INK, align = 'center', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function button(ctx, buttons, id, x, y, w, h, label, active = false) {
  ctx.save();
  ctx.fillStyle = active ? GOLD : 'rgba(36,27,63,0.92)';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill(); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 19, active ? '#241b3f' : INK, 'center', true);
  ctx.restore();
  buttons.push({ id, x, y, w, h });
}

const thumbCache = new Map();
function thumbElements(idx) {
  if (!thumbCache.has(idx)) thumbCache.set(idx, buildElements(SCENES[idx]));
  return thumbCache.get(idx);
}

export function drawGallery(ctx, W, H, tierIdx, progress, buttons) {
  backdropFill(ctx, W, H);
  text(ctx, 'TWINLIGHT ATLAS', W / 2, 46, 46, GOLD, 'center', true);
  text(ctx, `12 scenes × 3 tiers = ${TOTAL_HUNTS} hunts · ${TOTAL_POOL}-difference pool · twin-lens magnifier`,
    W / 2, 84, 21, INK);
  const stars = totalStars(progress);
  text(ctx, `★ ${stars} / ${TOTAL_HUNTS * 3} stars collected`, W / 2, 112, 17, DIM);

  TIERS.forEach((tier, i) => {
    const x = W / 2 - 372 + i * 252;
    button(ctx, buttons, `tier:${i}`, x, 128, 240, 42,
      `${tier.name} · ${tier.finds} to find`, i === tierIdx);
  });

  const cols = 6, cw = 196, ch = 206, gap = 12;
  const ox = (W - (cols * cw + (cols - 1) * gap)) / 2, oy = 188;
  SCENES.forEach((scene, i) => {
    const x = ox + (i % cols) * (cw + gap);
    const y = oy + Math.floor(i / cols) * (ch + 14);
    paintPanel(ctx, scene, thumbElements(i), { x, y, w: cw, h: ch - 36 });
    const got = progress.stars[`${i}:${tierIdx}`] || 0;
    text(ctx, `${i + 1}. ${scene.name}`, x + 2, y + ch - 17, 16, INK, 'left', true);
    text(ctx, '★★★'.slice(0, got) + '☆☆☆'.slice(0, 3 - got), x + cw - 2, y + ch - 17, 15, GOLD, 'right');
    buttons.push({ id: `scene:${i}`, x, y, w: cw, h: ch });
  });
  text(ctx, 'Pick a plate to hunt its twin. Click a difference in either picture — the brass twin lens follows your mouse on both.',
    W / 2, 648, 18, DIM);
  text(ctx, 'Wrong clicks cost a life and your combo · hints pulse a hiding place · clear all 36 hunts for 108 stars',
    W / 2, 678, 17, DIM);
}

export function drawEnd(ctx, W, H, hunt, result, progress, buttons) {
  backdropFill(ctx, W, H);
  const { grade, stars } = result;
  text(ctx, hunt.won ? `${hunt.scene.name} — cleared!` : `${hunt.scene.name} — the twin keeps its secrets`,
    W / 2, 58, 38, GOLD, 'center', true);
  text(ctx, `${hunt.tier.name} tier · found ${hunt.found.size} of ${hunt.hunt.length} differences`,
    W / 2, 98, 21, INK);

  // Grade medallion
  ctx.save();
  ctx.fillStyle = hunt.won ? GOLD : '#4a425f';
  ctx.beginPath(); ctx.arc(W / 2, 208, 74, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, grade, W / 2, 210, 84, '#241b3f', 'center', true);
  ctx.restore();
  text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), W / 2, 308, 34, GOLD);

  const accuracy = hunt.clicks ? Math.round((hunt.found.size / hunt.clicks) * 100) : 100;
  const mins = Math.floor(hunt.elapsed / 60), secs = Math.floor(hunt.elapsed % 60);
  const rows = [
    ['Score', String(hunt.score)],
    ['Time', `${mins}:${String(secs).padStart(2, '0')}  (${Math.ceil(hunt.timeLeft)}s to spare)`],
    ['Accuracy', `${accuracy}%  ·  ${hunt.misses} wrong clicks`],
    ['Best combo', `×${Math.max(1, hunt.bestCombo)} streak`],
    ['Lives left', '♥'.repeat(Math.max(0, hunt.lives)) || '—'],
    ['Atlas stars', `★ ${totalStars(progress)} / ${TOTAL_HUNTS * 3}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 348 + i * 29;
    text(ctx, label, W / 2 - 24, y, 20, DIM, 'right');
    text(ctx, value, W / 2 + 24, y, 20, INK, 'left', true);
  });

  // Next plates strip: progression you can see.
  text(ctx, 'Next plates in the atlas', W / 2, 578, 18, DIM);
  for (let k = 1; k <= 3; k++) {
    const idx = (hunt.sceneIdx + k) % SCENES.length;
    const x = W / 2 - 330 + (k - 1) * 224;
    paintPanel(ctx, SCENES[idx], thumbElements(idx), { x, y: 596, w: 212, h: 74 });
    text(ctx, SCENES[idx].name, x + 106, 686, 15, INK);
  }
  button(ctx, buttons, 'next', W / 2 - 330, 516, 212, 46, 'Next scene ▸', true);
  button(ctx, buttons, 'replay', W / 2 - 106, 516, 212, 46, 'Hunt again');
  button(ctx, buttons, 'gallery', W / 2 + 118, 516, 212, 46, 'Atlas');
}
