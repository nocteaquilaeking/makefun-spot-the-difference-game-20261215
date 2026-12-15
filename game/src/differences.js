// The difference engine. Each scene hides a pool of eighteen differences;
// a tier picks its hunt from the pool by subtlety. Easy hunts vanish and
// recolor big things, Hard hunts nudge, shrink and flip small ones.
import { mulberry32, shuffle } from './rng.js';
import { POOL_PER_SCENE } from './scenes-data.js';

const TYPES = ['vanish', 'recolor', 'shift', 'resize', 'flip', 'recolor2'];
const SUBTLETY = { vanish: 1, recolor: 1, flip: 2, resize: 2, shift: 3, recolor2: 3 };

export function buildPool(scene, elements) {
  const rng = mulberry32(scene.seed * 7 + 13);
  // Spread the pool across the picture: sort by x, then stride through so
  // no corner of the scene is left without something to find.
  const byX = elements.slice().sort((a, b) => a.x - b.x);
  const chosen = [];
  const stride = byX.length / POOL_PER_SCENE;
  for (let i = 0; i < POOL_PER_SCENE; i++) {
    let idx = Math.floor(i * stride + rng() * stride * 0.6);
    while (chosen.includes(byX[idx])) idx = (idx + 1) % byX.length;
    chosen.push(byX[idx]);
  }
  const types = shuffle(rng, Array.from({ length: POOL_PER_SCENE }, (_, i) => TYPES[i % TYPES.length]));
  // A difference must be visible: flips only count on asymmetric shapes,
  // recolors only on shapes painted from the accent palette.
  const ASYMMETRIC = new Set(['bird', 'boat', 'sign', 'fish', 'turtle', 'rocket', 'palm', 'log', 'tree', 'snowman']);
  const FIXED_FILL = new Set(['cloud', 'bubble', 'rock', 'snowman', 'shelf', 'clock']);
  const fixType = (el, type) => {
    if (type === 'flip' && !ASYMMETRIC.has(el.kind)) return 'resize';
    if ((type === 'recolor' || type === 'recolor2') && FIXED_FILL.has(el.kind)) return 'shift';
    return type;
  };
  return chosen.map((el, i) => {
    const type = fixType(el, types[i]);
    return {
    id: i,
    elId: el.id,
    kind: el.kind,
    type,
    subtlety: SUBTLETY[type] + (el.s < 30 ? 1 : 0),
    x: el.x, y: el.y, r: Math.max(28, el.s * 0.72),
    seed: rng(),
    };
  });
}

export function pickHunt(pool, tier) {
  // Easy takes the least subtle, Hard the most, Normal the middle band,
  // each re-sorted left-to-right so the counter feels like a journey.
  const sorted = pool.slice().sort((a, b) => a.subtlety - b.subtlety || a.seed - b.seed);
  let picked;
  if (tier.id === 'easy') picked = sorted.slice(0, tier.finds);
  else if (tier.id === 'hard') picked = sorted.slice(-tier.finds);
  else picked = sorted.slice(4, 4 + tier.finds);
  return picked.sort((a, b) => a.x - b.x);
}

// Returns the right-hand copy of an element with its difference applied,
// or null when the difference is that the thing is simply gone.
export function applyDifference(el, diff, scene) {
  if (!diff) return el;
  const out = { ...el };
  switch (diff.type) {
    case 'vanish': return null;
    case 'recolor': out.c = (el.c + 2) % scene.accents.length; break;
    case 'recolor2': out.c = (el.c + 1) % scene.accents.length; break;
    case 'shift': out.x += (diff.seed < 0.5 ? -1 : 1) * el.s * 0.55; out.y -= el.s * 0.22; break;
    case 'resize': out.s = el.s * 0.68; break;
    case 'flip': out.flip = -el.flip; break;
    default: break;
  }
  return out;
}

export const TYPE_LABEL = {
  vanish: 'something vanished', recolor: 'a color changed', recolor2: 'a shade changed',
  shift: 'something moved', resize: 'something shrank', flip: 'something flipped',
};
