// Hunt state and the atlas progress that survives between visits:
// stars per scene-and-tier, kept in localStorage.
import { SCENES, TIERS } from './scenes-data.js';
import { buildElements } from './elements.js';
import { buildPool, pickHunt, applyDifference } from './differences.js';

const SAVE_KEY = 'twinlight-atlas-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { stars: {}, best: {} };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((a, b) => a + b, 0);
}

export function newHunt(sceneIdx, tierIdx) {
  const scene = SCENES[sceneIdx];
  const tier = TIERS[tierIdx];
  const elements = buildElements(scene);
  const pool = buildPool(scene, elements);
  const hunt = pickHunt(pool, tier);
  const diffByEl = new Map(hunt.map((d) => [d.elId, d]));
  const rightElements = elements
    .map((el) => applyDifference(el, diffByEl.get(el.id), scene))
    .filter(Boolean);
  return {
    sceneIdx, tierIdx, scene, tier, elements, rightElements, hunt,
    found: new Set(), lives: tier.lives, hints: tier.hints,
    score: 0, combo: 0, bestCombo: 0, misses: 0, clicks: 0,
    timeLeft: tier.seconds, elapsed: 0, over: false, won: false,
    hintDiff: null, hintUntil: 0, lastFindAt: -99, flash: null,
    particles: [], floaters: [],
  };
}

export function gradeFor(hunt) {
  if (!hunt.won) return { grade: '—', stars: 0 };
  const accuracy = hunt.clicks ? hunt.found.size / hunt.clicks : 1;
  const timeShare = hunt.timeLeft / hunt.tier.seconds;
  const points = accuracy * 0.55 + timeShare * 0.3 + (hunt.lives / hunt.tier.lives) * 0.15;
  if (points >= 0.82) return { grade: 'S', stars: 3 };
  if (points >= 0.66) return { grade: 'A', stars: 3 };
  if (points >= 0.5) return { grade: 'B', stars: 2 };
  return { grade: 'C', stars: 1 };
}

export function recordResult(progress, hunt) {
  const { grade, stars } = gradeFor(hunt);
  const key = `${hunt.sceneIdx}:${hunt.tierIdx}`;
  if (stars > (progress.stars[key] || 0)) progress.stars[key] = stars;
  if (hunt.score > (progress.best[key] || 0)) progress.best[key] = hunt.score;
  saveProgress(progress);
  return { grade, stars };
}
