// The atlas: twelve named scenes, each with its own palette, backdrop and
// prop sets. One shared element library draws them all, so the twelve
// pictures feel like plates from the same book.
export const TIERS = [
  { id: 'easy', name: 'Easy', finds: 6, seconds: 180, lives: 5, hints: 4, blurb: '6 big differences' },
  { id: 'normal', name: 'Normal', finds: 9, seconds: 150, lives: 4, hints: 3, blurb: '9 mixed differences' },
  { id: 'hard', name: 'Hard', finds: 12, seconds: 120, lives: 3, hints: 2, blurb: '12 subtle differences' },
];

export const SCENES = [
  { name: 'Harbor Dawn', seed: 1101, sky: ['#2e4a7a', '#f2a65a'], ground: '#1d3557', groundY: 0.72,
    orb: 'sun', backdrop: 'hills', accents: ['#e63946', '#f1fa8c', '#a8dadc', '#f4a261', '#ffffff'],
    skyProps: ['cloud', 'bird', 'balloon'], midProps: ['boat', 'house', 'lamp', 'tower'], lowProps: ['crate', 'barrel', 'rock', 'sign'] },
  { name: 'Night Market', seed: 2202, sky: ['#191233', '#4a2a6b'], ground: '#2b1b3d', groundY: 0.78,
    orb: 'moon', backdrop: 'city', accents: ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#f72585'],
    skyProps: ['star', 'lantern', 'bird'], midProps: ['stall', 'lamp', 'house', 'sign'], lowProps: ['crate', 'barrel', 'flower', 'mushroom'] },
  { name: 'Pine Forest', seed: 3303, sky: ['#7fb069', '#e9f5db'], ground: '#386641', groundY: 0.74,
    orb: 'sun', backdrop: 'pines', accents: ['#bc4749', '#f2cc8f', '#ffffff', '#e07a5f', '#81b29a'],
    skyProps: ['cloud', 'bird', 'butterfly'], midProps: ['pine', 'tent', 'tree', 'sign'], lowProps: ['mushroom', 'flower', 'rock', 'log'] },
  { name: 'Space Station', seed: 4404, sky: ['#050510', '#1b2a4a'], ground: '#232946', groundY: 0.8,
    orb: 'planet', backdrop: 'stars', accents: ['#eebbc3', '#b8c1ec', '#fffffe', '#f9bc60', '#7f5af0'],
    skyProps: ['star', 'planet', 'rocket'], midProps: ['tower', 'dome', 'lamp', 'sign'], lowProps: ['crate', 'rock', 'barrel', 'flower'] },
  { name: 'Cozy Kitchen', seed: 5505, sky: ['#f7d9b0', '#f2b880'], ground: '#9c6644', groundY: 0.76,
    orb: 'window', backdrop: 'shelves', accents: ['#c0392b', '#e67e22', '#27ae60', '#f1c40f', '#8e44ad'],
    skyProps: ['lantern', 'clock', 'bird'], midProps: ['shelf', 'table', 'lamp', 'sign'], lowProps: ['pot', 'crate', 'flower', 'barrel'] },
  { name: 'Rainy City', seed: 6606, sky: ['#3a506b', '#8ea8c3'], ground: '#2c3e50', groundY: 0.8,
    orb: 'moon', backdrop: 'city', accents: ['#f9c74f', '#f3722c', '#90be6d', '#43aa8b', '#f94144'],
    skyProps: ['cloud', 'bird', 'balloon'], midProps: ['house', 'lamp', 'sign', 'tower'], lowProps: ['crate', 'barrel', 'flower', 'rock'] },
  { name: 'Desert Oasis', seed: 7707, sky: ['#f4a261', '#ffe8c2'], ground: '#e9c46a', groundY: 0.72,
    orb: 'sun', backdrop: 'dunes', accents: ['#2a9d8f', '#e76f51', '#264653', '#ffffff', '#bc6c25'],
    skyProps: ['cloud', 'bird', 'balloon'], midProps: ['palm', 'tent', 'house', 'sign'], lowProps: ['rock', 'flower', 'crate', 'barrel'] },
  { name: 'Library Nook', seed: 8808, sky: ['#5b3a29', '#8a5a3b'], ground: '#4a2f22', groundY: 0.78,
    orb: 'window', backdrop: 'shelves', accents: ['#d4a017', '#9b2226', '#005f73', '#ee9b00', '#94d2bd'],
    skyProps: ['lantern', 'clock', 'star'], midProps: ['shelf', 'table', 'lamp', 'sign'], lowProps: ['book', 'crate', 'flower', 'pot'] },
  { name: 'Festival Fair', seed: 9909, sky: ['#4361ee', '#90e0ef'], ground: '#588157', groundY: 0.76,
    orb: 'sun', backdrop: 'hills', accents: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ffffff'],
    skyProps: ['balloon', 'bird', 'cloud'], midProps: ['stall', 'tent', 'lamp', 'tree'], lowProps: ['flower', 'crate', 'barrel', 'sign'] },
  { name: 'Snowy Village', seed: 1010, sky: ['#a2d2ff', '#eaf6ff'], ground: '#f1faee', groundY: 0.74,
    orb: 'sun', backdrop: 'pines', accents: ['#e63946', '#1d3557', '#f4a261', '#2a9d8f', '#ffb703'],
    skyProps: ['cloud', 'bird', 'star'], midProps: ['house', 'pine', 'lamp', 'snowman'], lowProps: ['rock', 'crate', 'sign', 'log'] },
  { name: 'Coral Reef', seed: 1111, sky: ['#0077b6', '#48cae4'], ground: '#e9d8a6', groundY: 0.84,
    orb: 'bubble', backdrop: 'waves', accents: ['#ff70a6', '#ffd670', '#70d6ff', '#ff9770', '#e9ff70'],
    skyProps: ['fish', 'bubble', 'turtle'], midProps: ['coral', 'rock', 'coral', 'sign'], lowProps: ['shell', 'starfish', 'flower', 'crate'] },
  { name: 'Mountain Camp', seed: 1212, sky: ['#355070', '#b56576'], ground: '#3d405b', groundY: 0.74,
    orb: 'moon', backdrop: 'peaks', accents: ['#f2cc8f', '#e07a5f', '#81b29a', '#f4f1de', '#e63946'],
    skyProps: ['star', 'bird', 'cloud'], midProps: ['tent', 'pine', 'lamp', 'sign'], lowProps: ['log', 'rock', 'mushroom', 'crate'] },
];

export const POOL_PER_SCENE = 18;
export const TOTAL_POOL = SCENES.length * POOL_PER_SCENE; // 216
export const TOTAL_HUNTS = SCENES.length * TIERS.length; // 36
