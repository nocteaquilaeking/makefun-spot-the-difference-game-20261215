// Painting one picture: sky gradient, orb, backdrop silhouette, ground,
// then the element bands back-to-front. The same painter serves the two
// hunt panels, the gallery thumbnails and the twin-lens zoom.
import { DESIGN_W, DESIGN_H, drawElement } from './elements.js';
import { mulberry32 } from './rng.js';

function backdrop(ctx, scene) {
  const rng = mulberry32(scene.seed * 3 + 5);
  const gy = scene.groundY * DESIGN_H;
  ctx.fillStyle = 'rgba(20,14,36,0.28)';
  if (scene.backdrop === 'hills' || scene.backdrop === 'dunes') {
    ctx.beginPath(); ctx.moveTo(0, gy);
    for (let x = 0; x <= DESIGN_W; x += 60) ctx.quadraticCurveTo(x + 30, gy - 46 - rng() * 60, x + 60, gy - 8);
    ctx.lineTo(DESIGN_W, gy); ctx.closePath(); ctx.fill();
  } else if (scene.backdrop === 'city') {
    let x = -10;
    while (x < DESIGN_W) {
      const w = 42 + rng() * 56, h = 90 + rng() * 150;
      ctx.fillRect(x, gy - h, w, h);
      ctx.fillStyle = 'rgba(255,233,163,0.75)';
      for (let wy = gy - h + 12; wy < gy - 14; wy += 20)
        for (let wx = x + 7; wx < x + w - 8; wx += 15)
          if (rng() < 0.55) ctx.fillRect(wx, wy, 6, 8);
      ctx.fillStyle = 'rgba(20,14,36,0.28)';
      x += w + 4;
    }
  } else if (scene.backdrop === 'pines' || scene.backdrop === 'peaks') {
    for (let x = -20; x < DESIGN_W + 40; x += 52) {
      const h = 110 + rng() * 130;
      ctx.beginPath();
      ctx.moveTo(x, gy); ctx.lineTo(x + 34, gy - h); ctx.lineTo(x + 68, gy); ctx.closePath(); ctx.fill();
      if (scene.backdrop === 'peaks') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(x + 24, gy - h + 30); ctx.lineTo(x + 34, gy - h); ctx.lineTo(x + 44, gy - h + 30);
        ctx.lineTo(x + 34, gy - h + 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(20,14,36,0.28)';
      }
    }
  } else if (scene.backdrop === 'shelves') {
    ctx.fillStyle = 'rgba(46,28,16,0.5)';
    for (let row = 0; row < 3; row++) {
      const y = 56 + row * 92;
      ctx.fillRect(0, y + 58, DESIGN_W, 10);
      let x = 8;
      while (x < DESIGN_W - 16) {
        const w = 12 + rng() * 16, h = 38 + rng() * 20;
        ctx.fillStyle = scene.accents[Math.floor(rng() * scene.accents.length)];
        ctx.globalAlpha = 0.55; ctx.fillRect(x, y + 58 - h, w, h); ctx.globalAlpha = 1;
        x += w + 3;
      }
      ctx.fillStyle = 'rgba(46,28,16,0.5)';
    }
  } else if (scene.backdrop === 'stars' || scene.backdrop === 'waves') {
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = scene.backdrop === 'stars' ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(rng() * DESIGN_W, rng() * gy, 1 + rng() * 2.2, 0, 7);
      ctx.fill();
    }
    if (scene.backdrop === 'waves') {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3;
      for (let row = 0; row < 4; row++) {
        ctx.beginPath();
        for (let x = 0; x <= DESIGN_W; x += 30)
          ctx.lineTo(x, 70 + row * 78 + Math.sin(x / 46 + row) * 7);
        ctx.stroke();
      }
    }
  }
}

function orb(ctx, scene) {
  const x = DESIGN_W * 0.84, y = DESIGN_H * 0.15;
  if (scene.orb === 'sun') {
    ctx.fillStyle = 'rgba(255,214,120,0.35)';
    ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd678'; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(24,16,38,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  } else if (scene.orb === 'moon') {
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
    ctx.fillStyle = scene.sky[0]; ctx.beginPath(); ctx.arc(x + 14, y - 8, 26, 0, 7); ctx.fill();
  } else if (scene.orb === 'planet') {
    ctx.fillStyle = '#b8c1ec'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = '#eebbc3'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 52, 14, -0.25, 0, 7); ctx.stroke();
  } else if (scene.orb === 'window') {
    ctx.fillStyle = '#ffe9c9'; ctx.fillRect(x - 42, y - 48, 84, 96);
    ctx.strokeStyle = '#5b3a29'; ctx.lineWidth = 6; ctx.strokeRect(x - 42, y - 48, 84, 96);
    ctx.beginPath(); ctx.moveTo(x, y - 48); ctx.lineTo(x, y + 48);
    ctx.moveTo(x - 42, y); ctx.lineTo(x + 42, y); ctx.stroke();
  } else if (scene.orb === 'bubble') {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (const [dx, dy, r] of [[0, 0, 26], [-44, 34, 15], [30, 52, 11]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}

// Paints the whole picture in design coordinates; caller sets transform.
export function paintScene(ctx, scene, elements) {
  const grad = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  orb(ctx, scene);
  backdrop(ctx, scene);
  const gy = scene.groundY * DESIGN_H;
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, gy, DESIGN_W, DESIGN_H - gy);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, gy, DESIGN_W, 4);
  const sorted = elements.slice().sort((a, b) => a.y - b.y);
  for (const el of sorted) drawElement(ctx, el, scene);
}

// Paints a scene fitted into a screen rectangle, optionally with the
// twin-lens zoom centred on a design-space point.
export function paintPanel(ctx, scene, elements, rect, lens = null) {
  ctx.save();
  ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
  ctx.translate(rect.x, rect.y);
  ctx.scale(rect.w / DESIGN_W, rect.h / DESIGN_H);
  paintScene(ctx, scene, elements);
  ctx.restore();
  if (lens) {
    const lx = rect.x + (lens.x / DESIGN_W) * rect.w;
    const ly = rect.y + (lens.y / DESIGN_H) * rect.h;
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, lens.r, 0, 7); ctx.clip();
    ctx.translate(lx, ly);
    const zoom = lens.zoom * (rect.w / DESIGN_W);
    ctx.scale(zoom, zoom);
    ctx.translate(-lens.x, -lens.y);
    paintScene(ctx, scene, elements);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(lx, ly, lens.r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,220,0.9)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(lx, ly, lens.r - 4, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(201,162,39,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly); ctx.lineTo(lx + 12, ly);
    ctx.moveTo(lx, ly - 12); ctx.lineTo(lx, ly + 12);
    ctx.stroke();
    // little brass handle
    ctx.strokeStyle = '#8a6d1c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx + lens.r * 0.72, ly + lens.r * 0.72);
    ctx.lineTo(lx + lens.r * 1.12, ly + lens.r * 1.12);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}
