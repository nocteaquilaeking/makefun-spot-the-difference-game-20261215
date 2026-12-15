// The shared element library: thirty seeded props per scene in three bands
// (sky, middle, foreground), each drawn as a small flat vector shape with a
// dark outline so recolors, shifts and vanishes read clearly at a glance.
import { mulberry32, pick, range, shuffle } from './rng.js';

export const DESIGN_W = 600;
export const DESIGN_H = 500;

export function buildElements(scene) {
  const rng = mulberry32(scene.seed);
  const els = [];
  let id = 0;
  const add = (kind, x, y, s) => els.push({
    id: id++, kind, x, y, s,
    c: Math.floor(rng() * scene.accents.length),
    flip: rng() < 0.5 ? 1 : -1,
    wob: range(rng, 0, Math.PI * 2),
  });
  // Sky band: nine drifting things.
  const skyX = shuffle(rng, [0.07, 0.17, 0.27, 0.38, 0.48, 0.58, 0.68, 0.79, 0.9]);
  for (let i = 0; i < 9; i++) {
    add(pick(rng, scene.skyProps), skyX[i] * DESIGN_W + range(rng, -14, 14),
      range(rng, 0.07, 0.36) * DESIGN_H, range(rng, 27, 44));
  }
  // Middle band: eleven landmarks standing on the ground line.
  const midX = shuffle(rng, [0.06, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.77, 0.86, 0.94]);
  for (let i = 0; i < 11; i++) {
    const s = range(rng, 58, 86);
    add(pick(rng, scene.midProps), midX[i] * DESIGN_W + range(rng, -9, 9),
      scene.groundY * DESIGN_H - s * 0.42, s);
  }
  // Foreground band: thirteen small things scattered low.
  for (let i = 0; i < 13; i++) {
    add(pick(rng, scene.lowProps), range(rng, 0.04, 0.96) * DESIGN_W,
      range(rng, Math.max(0.8, scene.groundY + 0.08), 0.95) * DESIGN_H, range(rng, 24, 38));
  }
  return els;
}

const INK = 'rgba(24,16,38,0.55)';

function shape(ctx, el, scene, draw) {
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.scale(el.flip, 1);
  ctx.fillStyle = scene.accents[el.c % scene.accents.length];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  draw(ctx, el.s, scene.accents[(el.c + 2) % scene.accents.length]);
  ctx.restore();
}

function blob(ctx, s) {
  ctx.beginPath();
  ctx.arc(-s * 0.32, s * 0.08, s * 0.3, 0, 7);
  ctx.arc(0, -s * 0.12, s * 0.4, 0, 7);
  ctx.arc(s * 0.34, s * 0.08, s * 0.28, 0, 7);
  ctx.fill(); ctx.stroke();
}

const DRAW = {
  cloud: (c, s) => { c.fillStyle = 'rgba(255,255,255,0.92)'; blob(c, s); },
  star: (c, s) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.22 : s * 0.5, a = -Math.PI / 2 + i * Math.PI / 5;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill(); c.stroke();
  },
  bird: (c, s, alt) => {
    c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.26, -0.3, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.arc(s * 0.34, -s * 0.22, s * 0.18, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(s * 0.48, -s * 0.22); c.lineTo(s * 0.72, -s * 0.14); c.lineTo(s * 0.48, -s * 0.08); c.fill();
    c.beginPath(); c.moveTo(-s * 0.1, -s * 0.05); c.quadraticCurveTo(-s * 0.5, -s * 0.55, -s * 0.62, -s * 0.1);
    c.quadraticCurveTo(-s * 0.3, s * 0.05, -s * 0.1, s * 0.12); c.fill(); c.stroke();
  },
  balloon: (c, s, alt) => {
    c.beginPath(); c.ellipse(0, -s * 0.25, s * 0.42, s * 0.5, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt; c.fillRect(-s * 0.13, -s * 0.72, s * 0.26, s * 0.95); c.strokeRect(-s * 0.13, -s * 0.72, s * 0.26, s * 0.95);
    c.beginPath(); c.moveTo(-s * 0.2, s * 0.28); c.lineTo(-s * 0.14, s * 0.55);
    c.moveTo(s * 0.2, s * 0.28); c.lineTo(s * 0.14, s * 0.55); c.stroke();
    c.fillStyle = '#8a5a3b'; c.fillRect(-s * 0.18, s * 0.55, s * 0.36, s * 0.24); c.strokeRect(-s * 0.18, s * 0.55, s * 0.36, s * 0.24);
  },
  lantern: (c, s, alt) => {
    c.beginPath(); c.ellipse(0, 0, s * 0.34, s * 0.46, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = alt; c.lineWidth = 2.5;
    for (const dx of [-0.18, 0, 0.18]) { c.beginPath(); c.moveTo(s * dx, -s * 0.44); c.quadraticCurveTo(s * dx * 1.7, 0, s * dx, s * 0.44); c.stroke(); }
    c.fillStyle = '#3a2a1a'; c.fillRect(-s * 0.16, -s * 0.56, s * 0.32, s * 0.12); c.fillRect(-s * 0.16, s * 0.44, s * 0.32, s * 0.12);
  },
  butterfly: (c, s, alt) => {
    for (const d of [-1, 1]) {
      c.beginPath(); c.ellipse(d * s * 0.3, -s * 0.14, s * 0.3, s * 0.2, d * 0.6, 0, 7); c.fill(); c.stroke();
      c.fillStyle = alt;
      c.beginPath(); c.ellipse(d * s * 0.26, s * 0.18, s * 0.24, s * 0.16, -d * 0.5, 0, 7); c.fill(); c.stroke();
    }
    c.fillStyle = '#2b2118'; c.beginPath(); c.ellipse(0, 0, s * 0.08, s * 0.34, 0, 0, 7); c.fill();
  },
  planet: (c, s, alt) => {
    c.beginPath(); c.arc(0, 0, s * 0.38, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = alt; c.lineWidth = s * 0.1;
    c.beginPath(); c.ellipse(0, s * 0.08, s * 0.62, s * 0.18, -0.25, 0, 7); c.stroke();
  },
  rocket: (c, s, alt) => {
    c.rotate(0.5);
    c.beginPath(); c.moveTo(0, -s * 0.55); c.quadraticCurveTo(s * 0.3, -s * 0.1, s * 0.24, s * 0.3);
    c.lineTo(-s * 0.24, s * 0.3); c.quadraticCurveTo(-s * 0.3, -s * 0.1, 0, -s * 0.55); c.fill(); c.stroke();
    c.fillStyle = alt; c.beginPath(); c.arc(0, -s * 0.12, s * 0.14, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.24, s * 0.3); c.lineTo(-s * 0.46, s * 0.55); c.lineTo(-s * 0.1, s * 0.42); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(s * 0.24, s * 0.3); c.lineTo(s * 0.46, s * 0.55); c.lineTo(s * 0.1, s * 0.42); c.fill(); c.stroke();
  },
  clock: (c, s, alt) => {
    c.fillStyle = '#fdf6e3'; c.beginPath(); c.arc(0, 0, s * 0.44, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = alt; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.3); c.moveTo(0, 0); c.lineTo(s * 0.22, s * 0.1); c.stroke();
  },
  fish: (c, s, alt) => {
    c.beginPath(); c.ellipse(0, 0, s * 0.48, s * 0.26, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(-s * 0.42, 0); c.lineTo(-s * 0.72, -s * 0.3); c.lineTo(-s * 0.72, s * 0.3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#14213d'; c.beginPath(); c.arc(s * 0.28, -s * 0.06, s * 0.06, 0, 7); c.fill();
  },
  bubble: (c, s) => {
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.arc(0, 0, s * 0.36, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(-s * 0.14, -s * 0.14, s * 0.09, 0, 7); c.fill();
  },
  turtle: (c, s, alt) => {
    c.beginPath(); c.ellipse(0, 0, s * 0.46, s * 0.3, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt; c.beginPath(); c.arc(s * 0.52, -s * 0.05, s * 0.15, 0, 7); c.fill(); c.stroke();
    for (const [dx, dy] of [[-0.3, 0.28], [0.3, 0.28]]) {
      c.beginPath(); c.ellipse(s * dx, s * dy, s * 0.16, s * 0.09, 0.5, 0, 7); c.fill(); c.stroke();
    }
  },
  tree: (c, s, alt) => {
    c.fillStyle = '#6f4e37'; c.fillRect(-s * 0.07, s * 0.05, s * 0.14, s * 0.45); c.strokeRect(-s * 0.07, s * 0.05, s * 0.14, s * 0.45);
    c.beginPath(); c.arc(-s * 0.24, -s * 0.12, s * 0.3, 0, 7); c.arc(s * 0.24, -s * 0.12, s * 0.3, 0, 7);
    c.arc(0, -s * 0.38, s * 0.36, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt;
    for (const [dx, dy] of [[-0.2, -0.2], [0.15, -0.42], [0.28, -0.05]]) {
      c.beginPath(); c.arc(s * dx, s * dy, s * 0.07, 0, 7); c.fill();
    }
  },
  pine: (c, s) => {
    c.fillStyle = '#5b3a29'; c.fillRect(-s * 0.06, s * 0.28, s * 0.12, s * 0.24);
    for (let i = 0; i < 3; i++) {
      const w = s * (0.52 - i * 0.13), y = s * (0.34 - i * 0.3);
      c.beginPath(); c.moveTo(-w, y); c.lineTo(0, y - s * 0.42); c.lineTo(w, y); c.closePath(); c.fill(); c.stroke();
    }
  },
  palm: (c, s) => {
    c.strokeStyle = '#8a5a3b'; c.lineWidth = s * 0.1;
    c.beginPath(); c.moveTo(0, s * 0.5); c.quadraticCurveTo(s * 0.12, 0, s * 0.3, -s * 0.34); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = -0.4 - i * 0.55;
      c.beginPath(); c.moveTo(s * 0.3, -s * 0.34);
      c.quadraticCurveTo(s * 0.3 + Math.cos(a) * s * 0.4, -s * 0.34 + Math.sin(a) * s * 0.3 - s * 0.12,
        s * 0.3 + Math.cos(a) * s * 0.58, -s * 0.34 + Math.sin(a) * s * 0.42 + s * 0.1);
      c.lineTo(s * 0.3, -s * 0.3); c.closePath(); c.fill(); c.stroke();
    }
  },
  house: (c, s, alt) => {
    c.fillRect(-s * 0.4, -s * 0.05, s * 0.8, s * 0.55); c.strokeRect(-s * 0.4, -s * 0.05, s * 0.8, s * 0.55);
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(-s * 0.5, -s * 0.05); c.lineTo(0, -s * 0.52); c.lineTo(s * 0.5, -s * 0.05); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3a2a1a'; c.fillRect(-s * 0.11, s * 0.16, s * 0.22, s * 0.34);
    c.fillStyle = '#ffe9a3';
    c.fillRect(-s * 0.32, s * 0.08, s * 0.16, s * 0.16); c.strokeRect(-s * 0.32, s * 0.08, s * 0.16, s * 0.16);
    c.fillRect(s * 0.17, s * 0.08, s * 0.16, s * 0.16); c.strokeRect(s * 0.17, s * 0.08, s * 0.16, s * 0.16);
  },
  tower: (c, s, alt) => {
    c.beginPath(); c.moveTo(-s * 0.24, s * 0.5); c.lineTo(-s * 0.14, -s * 0.3); c.lineTo(s * 0.14, -s * 0.3);
    c.lineTo(s * 0.24, s * 0.5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt; c.fillRect(-s * 0.2, -s * 0.48, s * 0.4, s * 0.2); c.strokeRect(-s * 0.2, -s * 0.48, s * 0.4, s * 0.2);
    c.fillStyle = '#ffe9a3'; c.beginPath(); c.arc(0, -s * 0.38, s * 0.07, 0, 7); c.fill();
    c.fillRect(-s * 0.07, s * 0.05, s * 0.14, s * 0.18); c.strokeRect(-s * 0.07, s * 0.05, s * 0.14, s * 0.18);
  },
  dome: (c, s, alt) => {
    c.beginPath(); c.arc(0, s * 0.42, s * 0.46, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt; c.fillRect(-s * 0.5, s * 0.42, s, s * 0.1); c.strokeRect(-s * 0.5, s * 0.42, s, s * 0.1);
    c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(-s * 0.16, s * 0.12, s * 0.11, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.04); c.lineTo(0, -s * 0.4); c.stroke();
    c.fillStyle = alt; c.beginPath(); c.arc(0, -s * 0.44, s * 0.07, 0, 7); c.fill();
  },
  tent: (c, s, alt) => {
    c.beginPath(); c.moveTo(-s * 0.52, s * 0.48); c.lineTo(0, -s * 0.42); c.lineTo(s * 0.52, s * 0.48); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(-s * 0.18, s * 0.48); c.lineTo(0, -s * 0.05); c.lineTo(s * 0.18, s * 0.48); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.42); c.lineTo(0, -s * 0.62); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.62); c.lineTo(s * 0.24, -s * 0.54); c.lineTo(0, -s * 0.46); c.fill();
  },
  stall: (c, s, alt) => {
    c.fillRect(-s * 0.42, s * 0.08, s * 0.84, s * 0.42); c.strokeRect(-s * 0.42, s * 0.08, s * 0.84, s * 0.42);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? '#fdf6e3' : alt;
      c.beginPath(); c.moveTo(-s * 0.52 + i * s * 0.26, -s * 0.08); c.lineTo(-s * 0.4 + i * s * 0.26, -s * 0.42);
      c.lineTo(-s * 0.14 + i * s * 0.26, -s * 0.42); c.lineTo(-s * 0.26 + i * s * 0.26, -s * 0.08); c.closePath(); c.fill(); c.stroke();
    }
    c.fillStyle = alt;
    for (const dx of [-0.26, 0, 0.26]) { c.beginPath(); c.arc(s * dx, s * 0.28, s * 0.09, 0, 7); c.fill(); c.stroke(); }
  },
  boat: (c, s, alt) => {
    c.beginPath(); c.moveTo(-s * 0.52, s * 0.18); c.lineTo(s * 0.52, s * 0.18); c.lineTo(s * 0.34, s * 0.48);
    c.lineTo(-s * 0.34, s * 0.48); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, s * 0.18); c.lineTo(0, -s * 0.55); c.stroke();
    c.fillStyle = '#fdf6e3';
    c.beginPath(); c.moveTo(s * 0.04, -s * 0.52); c.lineTo(s * 0.04, s * 0.1); c.lineTo(s * 0.42, s * 0.1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(-s * 0.04, -s * 0.42); c.lineTo(-s * 0.04, s * 0.1); c.lineTo(-s * 0.34, s * 0.1); c.closePath(); c.fill(); c.stroke();
  },
  lamp: (c, s, alt) => {
    c.fillStyle = '#2b2118'; c.fillRect(-s * 0.045, -s * 0.2, s * 0.09, s * 0.7);
    c.fillStyle = 'rgba(255,233,163,0.35)'; c.beginPath(); c.arc(0, -s * 0.34, s * 0.34, 0, 7); c.fill();
    c.beginPath(); c.arc(0, -s * 0.34, s * 0.17, 0, 7); c.fillStyle = '#ffe9a3'; c.fill(); c.stroke();
    c.fillStyle = alt; c.beginPath(); c.moveTo(-s * 0.24, -s * 0.44); c.lineTo(0, -s * 0.64); c.lineTo(s * 0.24, -s * 0.44); c.closePath(); c.fill(); c.stroke();
  },
  shelf: (c, s, alt) => {
    c.fillStyle = '#6f4e37'; c.fillRect(-s * 0.46, -s * 0.5, s * 0.92, s); c.strokeRect(-s * 0.46, -s * 0.5, s * 0.92, s);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 5; i++) {
        c.fillStyle = [alt, '#fdf6e3', '#9b2226', '#005f73', '#ee9b00'][(i + row) % 5];
        const bh = s * (0.2 + ((i * 7 + row * 3) % 3) * 0.04);
        c.fillRect(-s * 0.4 + i * s * 0.17, -s * 0.44 + row * s * 0.33 + (s * 0.28 - bh), s * 0.12, bh);
      }
      c.fillStyle = '#4a2f22'; c.fillRect(-s * 0.46, -s * 0.16 + row * s * 0.33, s * 0.92, s * 0.05);
    }
  },
  table: (c, s, alt) => {
    c.fillRect(-s * 0.5, -s * 0.08, s, s * 0.12); c.strokeRect(-s * 0.5, -s * 0.08, s, s * 0.12);
    c.fillStyle = '#6f4e37';
    c.fillRect(-s * 0.42, s * 0.04, s * 0.09, s * 0.46); c.fillRect(s * 0.33, s * 0.04, s * 0.09, s * 0.46);
    c.fillStyle = alt; c.beginPath(); c.arc(-s * 0.2, -s * 0.2, s * 0.13, 0, 7); c.fill(); c.stroke();
    c.fillRect(s * 0.08, -s * 0.3, s * 0.24, s * 0.22); c.strokeRect(s * 0.08, -s * 0.3, s * 0.24, s * 0.22);
  },
  snowman: (c, s, alt) => {
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, s * 0.24, s * 0.3, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -s * 0.22, s * 0.21, 0, 7); c.fill(); c.stroke();
    c.fillStyle = alt; c.fillRect(-s * 0.24, -s * 0.34, s * 0.48, s * 0.09); c.strokeRect(-s * 0.24, -s * 0.34, s * 0.48, s * 0.09);
    c.fillStyle = '#e76f51';
    c.beginPath(); c.moveTo(s * 0.05, -s * 0.2); c.lineTo(s * 0.34, -s * 0.14); c.lineTo(s * 0.05, -s * 0.1); c.fill();
    c.fillStyle = '#14213d';
    c.beginPath(); c.arc(-s * 0.07, -s * 0.27, s * 0.03, 0, 7); c.arc(0, s * 0.14, s * 0.035, 0, 7); c.arc(0, s * 0.3, s * 0.035, 0, 7); c.fill();
  },
  coral: (c, s, alt) => {
    c.strokeStyle = c.fillStyle; c.lineWidth = s * 0.16; c.lineCap = 'round';
    for (const [dx, dy] of [[0, -0.5], [-0.34, -0.28], [0.34, -0.34], [-0.18, -0.44], [0.16, -0.2]]) {
      c.beginPath(); c.moveTo(0, s * 0.48); c.quadraticCurveTo(s * dx * 0.4, s * 0.1, s * dx, s * dy); c.stroke();
    }
    c.fillStyle = alt;
    for (const [dx, dy] of [[0, -0.5], [-0.34, -0.28], [0.34, -0.34]]) {
      c.beginPath(); c.arc(s * dx, s * dy, s * 0.09, 0, 7); c.fill();
    }
  },
  flower: (c, s, alt) => {
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, s * 0.5); c.quadraticCurveTo(s * 0.08, 0, 0, -s * 0.18); c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 - Math.PI / 2;
      c.beginPath(); c.arc(Math.cos(a) * s * 0.2, -s * 0.26 + Math.sin(a) * s * 0.2, s * 0.16, 0, 7); c.fill(); c.stroke();
    }
    c.fillStyle = alt; c.beginPath(); c.arc(0, -s * 0.26, s * 0.12, 0, 7); c.fill(); c.stroke();
  },
  mushroom: (c, s, alt) => {
    c.fillStyle = '#fdf6e3'; c.fillRect(-s * 0.13, -s * 0.05, s * 0.26, s * 0.5); c.strokeRect(-s * 0.13, -s * 0.05, s * 0.26, s * 0.5);
    c.beginPath(); c.arc(0, -s * 0.02, s * 0.46, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt;
    for (const [dx, dy] of [[-0.22, -0.24], [0.05, -0.36], [0.26, -0.16]]) {
      c.beginPath(); c.arc(s * dx, s * dy, s * 0.08, 0, 7); c.fill();
    }
  },
  rock: (c, s) => {
    c.fillStyle = '#8d99ae';
    c.beginPath(); c.moveTo(-s * 0.5, s * 0.34); c.lineTo(-s * 0.3, -s * 0.2); c.lineTo(s * 0.08, -s * 0.42);
    c.lineTo(s * 0.46, -s * 0.08); c.lineTo(s * 0.5, s * 0.34); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.moveTo(-s * 0.3, -s * 0.2); c.lineTo(s * 0.08, s * 0.34); c.stroke();
  },
  crate: (c, s, alt) => {
    c.fillStyle = '#b08968'; c.fillRect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84); c.strokeRect(-s * 0.42, -s * 0.42, s * 0.84, s * 0.84);
    c.strokeStyle = alt; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-s * 0.42, -s * 0.42); c.lineTo(s * 0.42, s * 0.42);
    c.moveTo(s * 0.42, -s * 0.42); c.lineTo(-s * 0.42, s * 0.42); c.stroke();
  },
  barrel: (c, s, alt) => {
    c.beginPath(); c.moveTo(-s * 0.34, -s * 0.46); c.quadraticCurveTo(-s * 0.5, 0, -s * 0.34, s * 0.46);
    c.lineTo(s * 0.34, s * 0.46); c.quadraticCurveTo(s * 0.5, 0, s * 0.34, -s * 0.46); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = alt; c.lineWidth = 4;
    for (const dy of [-0.26, 0.02, 0.3]) { c.beginPath(); c.moveTo(-s * 0.42, s * dy); c.lineTo(s * 0.42, s * dy); c.stroke(); }
  },
  sign: (c, s, alt) => {
    c.fillStyle = '#6f4e37'; c.fillRect(-s * 0.05, -s * 0.1, s * 0.1, s * 0.6);
    c.fillRect(-s * 0.46, -s * 0.48, s * 0.92, s * 0.42); c.strokeRect(-s * 0.46, -s * 0.48, s * 0.92, s * 0.42);
    c.fillStyle = alt;
    c.beginPath(); c.moveTo(-s * 0.3, -s * 0.27); c.lineTo(s * 0.18, -s * 0.27); c.lineTo(s * 0.18, -s * 0.38);
    c.lineTo(s * 0.36, -s * 0.27); c.lineTo(s * 0.18, -s * 0.16); c.lineTo(s * 0.18, -s * 0.27); c.fill();
  },
  log: (c, s, alt) => {
    c.fillStyle = '#8a5a3b'; c.fillRect(-s * 0.52, -s * 0.2, s * 1.04, s * 0.4); c.strokeRect(-s * 0.52, -s * 0.2, s * 1.04, s * 0.4);
    c.fillStyle = '#e9c46a'; c.beginPath(); c.ellipse(s * 0.52, 0, s * 0.14, s * 0.2, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = alt; c.beginPath(); c.ellipse(s * 0.52, 0, s * 0.07, s * 0.1, 0, 0, 7); c.stroke();
  },
  pot: (c, s, alt) => {
    c.beginPath(); c.moveTo(-s * 0.42, -s * 0.3); c.lineTo(s * 0.42, -s * 0.3); c.lineTo(s * 0.3, s * 0.44);
    c.lineTo(-s * 0.3, s * 0.44); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt; c.fillRect(-s * 0.48, -s * 0.44, s * 0.96, s * 0.16); c.strokeRect(-s * 0.48, -s * 0.44, s * 0.96, s * 0.16);
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -s * 0.44); c.quadraticCurveTo(-s * 0.2, -s * 0.7, -s * 0.34, -s * 0.62);
    c.moveTo(0, -s * 0.44); c.quadraticCurveTo(s * 0.16, -s * 0.74, s * 0.32, -s * 0.66); c.stroke();
  },
  book: (c, s, alt) => {
    c.fillRect(-s * 0.36, -s * 0.48, s * 0.72, s * 0.96); c.strokeRect(-s * 0.36, -s * 0.48, s * 0.72, s * 0.96);
    c.fillStyle = '#fdf6e3'; c.fillRect(-s * 0.24, -s * 0.38, s * 0.5, s * 0.76);
    c.fillStyle = alt; c.fillRect(-s * 0.36, -s * 0.48, s * 0.14, s * 0.96);
    c.beginPath(); c.arc(s * 0.02, -s * 0.1, s * 0.13, 0, 7); c.fill(); c.stroke();
  },
  shell: (c, s, alt) => {
    c.beginPath(); c.arc(0, s * 0.28, s * 0.46, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = alt; c.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(0, s * 0.28); c.lineTo(i * s * 0.2, s * 0.28 - Math.sqrt(Math.max(0, 0.21 - i * i * 0.04)) * s); c.stroke();
    }
  },
  starfish: (c, s, alt) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.24 : s * 0.52, a = -Math.PI / 2 + i * Math.PI / 5;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = alt; c.beginPath(); c.arc(0, 0, s * 0.09, 0, 7); c.fill();
  },
};

export function drawElement(ctx, el, scene) {
  const fn = DRAW[el.kind] || DRAW.rock;
  shape(ctx, el, scene, fn);
}
