// Screenshot staging: ?shot=play|gallery|end|reef freezes a real hunt in a
// photogenic, honest state — markers on found differences, several still
// hiding, the twin lens open on both panels, HUD mid-hunt.
export function shotName() {
  const q = new URLSearchParams(location.search);
  return q.get('shot');
}

export function stageShot(name, app) {
  if (name === 'gallery') {
    app.screen = 'gallery';
    app.tierIdx = 2;
    // A partly-filled atlas reads as progression, not a menu.
    app.progress.stars = { '0:2': 3, '1:2': 2, '2:2': 3, '4:2': 1, '6:2': 2, '8:2': 3 };
    return true;
  }
  if (name === 'play' || name === 'reef') {
    const sceneIdx = name === 'play' ? 1 : 10; // Night Market / Coral Reef
    app.startHunt(sceneIdx, 2); // Hard: 12 to find
    const h = app.hunt;
    const foundCount = name === 'play' ? 5 : 4;
    for (let i = 0; i < foundCount; i++) h.found.add(h.hunt[i].id);
    h.score = name === 'play' ? 1850 : 1320;
    h.combo = 3; h.bestCombo = 3; h.clicks = foundCount + 1; h.misses = 1;
    h.lives = 3; h.hints = 2;
    h.timeLeft = name === 'play' ? 74 : 88;
    h.elapsed = h.tier.seconds - h.timeLeft;
    h.lastLabel = 'a color changed';
    // Park the twin lens on a still-hidden difference so both brass
    // circles are visibly doing their job in the frame.
    const hiding = h.hunt.filter((d) => !h.found.has(d.id));
    const target = hiding.slice().sort((a, b) =>
      Math.hypot(a.x - 300, a.y - 240) - Math.hypot(b.x - 300, b.y - 240))[0];
    app.lensPoint = { x: target.x, y: target.y };
    app.lensOn = true;
    app.frozen = true;
    return true;
  }
  if (name === 'end') {
    app.startHunt(1, 2);
    const h = app.hunt;
    h.hunt.forEach((d) => h.found.add(d.id));
    h.won = true; h.over = true;
    h.score = 3420; h.combo = 6; h.bestCombo = 6;
    h.clicks = 13; h.misses = 1; h.lives = 3; h.hints = 1;
    h.timeLeft = 41; h.elapsed = h.tier.seconds - 41;
    app.result = { grade: 'S', stars: 3 };
    app.progress.stars = { '1:2': 3, '0:2': 3, '2:2': 2 };
    app.screen = 'end';
    app.frozen = true;
    return true;
  }
  return false;
}
