// scene-catalog.js — twelve seeded, procedurally composed Twinlight scenes.
// Each scene picks one of several layout templates (shoreline arc, village
// rows, stepped street, hillside slope, canal band, roof steps, open vista),
// so the twelve pictures do not share one composition. A fixed seed makes
// both panels identical except for the listed differences, and every
// difference operation is chosen from a per-kind matrix of changes the
// painter actually draws (see element-painter.js), scaled by tier: early
// tiers vanish / recolour / shrink big props, late tiers nudge, flip or
// restyle small details.

export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 480;

// Deterministic PRNG so a scene renders the same on every machine and visit.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCENE_DEFINITIONS = [
  { name: 'Dawn over Bramble Bay', place: 'harbour', template: 'shore', tier: 1, seed: 1101, diffs: 10,
    sky: ['#ffd9a0', '#fff3d6'], far: '#e8a37c', ground: '#7fb069', ground2: '#5d9153',
    water: '#4ea8a0', celestial: 'sun', skyProps: ['cloud', 'bird', 'cloud', 'kite'],
    midProps: ['house', 'lighthouse', 'house', 'tree', 'lamp'],
    groundProps: ['boat', 'flower', 'fence', 'rock', 'flower', 'sign'],
    scatter: ['flower', 'rock', 'lantern', 'crate'], detail: 'tuft',
    accents: ['#e4572e', '#f2a03d', '#2e86ab', '#f6f0e0', '#c73e5a'] },
  { name: 'The Clockmaker Garden', place: 'garden', template: 'rows', tier: 1, seed: 2202, diffs: 10,
    sky: ['#bfe3ff', '#eaf7ff'], far: '#9cc5a5', ground: '#69a85f', ground2: '#4e8a46',
    water: '#7fc8bc', celestial: 'sun', skyProps: ['cloud', 'balloon', 'bird', 'cloud'],
    midProps: ['tree', 'house', 'tree', 'lamp', 'tree'],
    groundProps: ['flower', 'mushroom', 'fence', 'flower', 'sign', 'flower'],
    scatter: ['flower', 'mushroom', 'rock', 'lantern'], detail: 'tuft',
    accents: ['#e4572e', '#ffd23f', '#7b5ea7', '#ef6f9c', '#2e86ab'] },
  { name: 'Market Morning in Pell', place: 'market', template: 'street', tier: 2, seed: 3303, diffs: 10,
    sky: ['#ffe3b3', '#fff7e0'], far: '#d99a6c', ground: '#c9a86a', ground2: '#a98a52',
    water: '#8ec8c0', celestial: 'sun', skyProps: ['bird', 'cloud', 'kite', 'cloud'],
    midProps: ['house', 'stall', 'house', 'stall', 'lamp'],
    groundProps: ['crate', 'flower', 'sign', 'crate', 'lantern', 'fence'],
    scatter: ['crate', 'lantern', 'flower', 'rock'], detail: 'rock',
    accents: ['#c73e5a', '#f2a03d', '#2e86ab', '#5d9153', '#7b5ea7'] },
  { name: 'Pinefall Station', place: 'forest', template: 'slope', tier: 2, seed: 4404, diffs: 11,
    sky: ['#cfe8d8', '#f2fbf0'], far: '#6f9a7d', ground: '#4e7a52', ground2: '#3a5f40',
    water: '#6fb3a6', celestial: 'sun', skyProps: ['cloud', 'bird', 'cloud', 'bird'],
    midProps: ['pine', 'house', 'pine', 'pine', 'lamp'],
    groundProps: ['mushroom', 'rock', 'fence', 'sign', 'flower', 'mushroom'],
    scatter: ['mushroom', 'rock', 'flower', 'lantern'], detail: 'tuft',
    accents: ['#e4572e', '#ffd23f', '#a44a3f', '#f6f0e0', '#2e86ab'] },
  { name: 'Lanterns on the Long Canal', place: 'canal', template: 'canal', tier: 2, seed: 5505, diffs: 11,
    sky: ['#2b3a67', '#7a5c8f'], far: '#3d4a7a', ground: '#33544d', ground2: '#26423c',
    water: '#2e6f8e', celestial: 'moon', skyProps: ['star', 'cloud', 'star', 'bird'],
    midProps: ['house', 'lamp', 'house', 'tree', 'house'],
    groundProps: ['lantern', 'boat', 'lantern', 'fence', 'lantern', 'rock'],
    scatter: ['lantern', 'rock', 'crate', 'flower'], detail: 'tuft',
    accents: ['#ffd23f', '#ef6f9c', '#f2a03d', '#7fc8bc', '#f6f0e0'] },
  { name: 'The Baker Rooftops', place: 'rooftops', template: 'roofs', tier: 3, seed: 6606, diffs: 11,
    sky: ['#ffb4a2', '#ffe5d9'], far: '#b5838d', ground: '#8d6e63', ground2: '#6d4c41',
    water: '#e5989b', celestial: 'sun', skyProps: ['bird', 'cloud', 'balloon', 'bird'],
    midProps: ['house', 'house', 'tower', 'house', 'lamp'],
    groundProps: ['crate', 'lantern', 'sign', 'flower', 'crate', 'fence'],
    scatter: ['crate', 'lantern', 'flower', 'rock'], detail: 'rock',
    accents: ['#e4572e', '#ffd23f', '#2e86ab', '#c73e5a', '#f6f0e0'] },
  { name: 'Ember Dunes Caravan', place: 'desert', template: 'slope', tier: 3, seed: 7707, diffs: 11,
    sky: ['#ffd29d', '#fff1d6'], far: '#e0a458', ground: '#edc07a', ground2: '#d9a55c',
    water: '#7fc8bc', celestial: 'sun', skyProps: ['bird', 'cloud', 'kite', 'bird'],
    midProps: ['tent', 'palm', 'tent', 'cactus', 'tent'],
    groundProps: ['rock', 'crate', 'sign', 'lantern', 'rock', 'crate'],
    scatter: ['rock', 'crate', 'lantern', 'cactus'], detail: 'rock',
    accents: ['#c73e5a', '#2e86ab', '#e4572e', '#7b5ea7', '#f6f0e0'] },
  { name: 'Frostvale Skating Pond', place: 'snow', template: 'shore', tier: 3, seed: 8808, diffs: 12,
    sky: ['#cfe4ff', '#f4f9ff'], far: '#a8c3e0', ground: '#eef4fb', ground2: '#d7e6f5',
    water: '#a8d8ea', celestial: 'sun', skyProps: ['cloud', 'bird', 'cloud', 'star'],
    midProps: ['pine', 'house', 'pine', 'lamp', 'pine'],
    groundProps: ['snowman', 'rock', 'fence', 'lantern', 'sign', 'snowman'],
    scatter: ['rock', 'lantern', 'snowman', 'crate'], detail: 'rock',
    accents: ['#e4572e', '#2e86ab', '#c73e5a', '#ffd23f', '#5d9153'] },
  { name: 'The Velvet Observatory', place: 'observatory', template: 'vista', tier: 4, seed: 9909, diffs: 12,
    sky: ['#1d2440', '#4a3f78'], far: '#2e3560', ground: '#2f4a4a', ground2: '#223838',
    water: '#3a6ea5', celestial: 'moon', skyProps: ['star', 'star', 'cloud', 'star'],
    midProps: ['tower', 'pine', 'house', 'tower', 'lamp'],
    groundProps: ['lantern', 'rock', 'sign', 'mushroom', 'fence', 'lantern'],
    scatter: ['lantern', 'rock', 'mushroom', 'flower'], detail: 'tuft',
    accents: ['#ffd23f', '#ef6f9c', '#7fc8bc', '#f2a03d', '#f6f0e0'] },
  { name: 'Coral Steps Lighthouse', place: 'coast', template: 'street', tier: 4, seed: 10110, diffs: 12,
    sky: ['#a8e0e8', '#e8fbff'], far: '#6fb3a6', ground: '#e8d8a8', ground2: '#d4be82',
    water: '#2e9db4', celestial: 'sun', skyProps: ['cloud', 'bird', 'kite', 'cloud'],
    midProps: ['lighthouse', 'palm', 'house', 'tree', 'lamp'],
    groundProps: ['boat', 'rock', 'flower', 'crate', 'sign', 'boat'],
    scatter: ['rock', 'flower', 'crate', 'lantern'], detail: 'tuft',
    accents: ['#e4572e', '#c73e5a', '#ffd23f', '#2e86ab', '#ef6f9c'] },
  { name: 'The Gilded Fairground', place: 'fair', template: 'shore', tier: 5, seed: 11111, diffs: 12,
    sky: ['#5c4a8f', '#e88ca0'], far: '#4a3f78', ground: '#4e7a52', ground2: '#3a5f40',
    water: '#7fc8bc', celestial: 'moon', skyProps: ['balloon', 'star', 'kite', 'balloon'],
    midProps: ['stall', 'tower', 'stall', 'tree', 'stall'],
    groundProps: ['lantern', 'crate', 'flower', 'sign', 'lantern', 'fence'],
    scatter: ['lantern', 'crate', 'flower', 'rock'], detail: 'tuft',
    accents: ['#ffd23f', '#ef6f9c', '#2e86ab', '#e4572e', '#7fc8bc'] },
  { name: 'Aurora over Twinlight Peak', place: 'aurora', template: 'vista', tier: 5, seed: 12112, diffs: 12,
    sky: ['#14213d', '#2a5a6b'], far: '#24365e', ground: '#dfeaf2', ground2: '#b9cfdf',
    water: '#3a7ca5', celestial: 'moon', skyProps: ['star', 'star', 'bird', 'star'],
    midProps: ['pine', 'house', 'pine', 'lighthouse', 'pine'],
    groundProps: ['snowman', 'lantern', 'rock', 'fence', 'sign', 'mushroom'],
    scatter: ['rock', 'lantern', 'snowman', 'crate'], detail: 'rock',
    accents: ['#7fe0b2', '#ef6f9c', '#ffd23f', '#7fc8bc', '#f6f0e0'] },
];

function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }

function makeElement(rng, kind, x, y, size, accents) {
  // c and c2 are always different accents so a recolour of either field is
  // a real colour change, never a swap onto the same paint.
  const c = pick(rng, accents);
  let c2 = pick(rng, accents);
  if (c2 === c) c2 = accents[(accents.indexOf(c) + 1) % accents.length];
  return {
    kind, x: Math.round(x), y: Math.round(y), s: Math.round(size),
    c, c2, flip: rng() < 0.5 ? -1 : 1, variant: Math.floor(rng() * 3),
  };
}

// Slot layouts per template. Each returns positions for the sky row, the mid
// row, the foreground row and the scattered details, so a canal scene is
// composed around its water band and a rooftop scene around stepped roofs
// instead of every place sharing three flat rows.
function layoutSlots(def, rng) {
  const j = (n) => (rng() - 0.5) * n;
  const sky = def.skyProps.map((_, i) => ({
    x: 150 + i * 118 + j(36), y: 62 + (i % 2) * 44 + j(26), s: 27 + rng() * 14,
  }));
  let mid; let ground; let scatterY;
  if (def.template === 'shore') {
    // Mid props arc around a bay; foreground follows the curving shoreline.
    mid = def.midProps.map((_, i) => {
      const t = i / (def.midProps.length - 1);
      return { x: 66 + i * 117 + j(20), y: 312 - Math.sin(t * Math.PI) * 28 + j(10), s: 56 + rng() * 20 };
    });
    ground = def.groundProps.map((_, i) => {
      const x = 54 + i * 99 + j(24);
      return { x, y: 398 + Math.abs(x - 300) * 0.11 + j(12), s: 31 + rng() * 15 };
    });
    scatterY = (x) => 344 + Math.abs(x - 300) * 0.1 + rng() * 74;
  } else if (def.template === 'street') {
    // Buildings step down a street; foreground props sit on the kerb line.
    mid = def.midProps.map((_, i) => ({ x: 64 + i * 118 + j(18), y: 262 + i * 15 + j(8), s: 60 - i * 2 + rng() * 16 }));
    ground = def.groundProps.map((_, i) => ({ x: 52 + i * 100 + j(24), y: 404 + (i % 2) * 26 + j(10), s: 30 + rng() * 15 }));
    scatterY = () => 352 + rng() * 96;
  } else if (def.template === 'slope') {
    // Everything rides one hillside diagonal, high at the left, low right.
    mid = def.midProps.map((_, i) => ({ x: 62 + i * 119 + j(18), y: 246 + i * 24 + j(8), s: 58 + rng() * 18 }));
    ground = def.groundProps.map((_, i) => {
      const x = 52 + i * 100 + j(24);
      return { x, y: 356 + x * 0.14 + j(10), s: 30 + rng() * 15 };
    });
    scatterY = (x) => 316 + x * 0.13 + rng() * 62;
  } else if (def.template === 'canal') {
    // Houses on the far bank, boats and lanterns on the water line itself.
    mid = def.midProps.map((_, i) => ({ x: 64 + i * 118 + j(18), y: 284 + j(8), s: 56 + rng() * 18 }));
    ground = def.groundProps.map((_, i) => ({ x: 54 + i * 99 + j(22), y: 392 + (i % 2) * 34 + j(8), s: 31 + rng() * 14 }));
    scatterY = () => (rng() < 0.5 ? 330 + rng() * 26 : 436 + rng() * 24);
  } else if (def.template === 'roofs') {
    // Alternating roof heights; foreground props perch on the lower roofs.
    mid = def.midProps.map((_, i) => ({ x: 64 + i * 118 + j(16), y: 300 - (i % 2) * 52 + j(8), s: 56 + rng() * 18 }));
    ground = def.groundProps.map((_, i) => ({ x: 52 + i * 100 + j(22), y: 402 - (i % 2) * 40 + j(8), s: 29 + rng() * 14 }));
    scatterY = () => 348 + rng() * 96;
  } else if (def.template === 'vista') {
    // Props cluster at both edges, leaving an open vista in the middle with
    // one smaller landmark set back at centre.
    const midX = [72, 168, 300, 438, 532];
    mid = def.midProps.map((_, i) => ({
      x: midX[i] + j(16), y: i === 2 ? 252 + j(8) : 300 + j(12),
      s: i === 2 ? 44 + rng() * 10 : 58 + rng() * 18,
    }));
    const groundX = [58, 140, 226, 378, 464, 544];
    ground = def.groundProps.map((_, i) => ({ x: groundX[i] + j(20), y: 404 + (i % 2) * 28 + j(10), s: 30 + rng() * 15 }));
    scatterY = (x) => 340 + Math.abs(x - 300) * 0.08 + rng() * 82;
  } else { // rows — the garden's honest hedge rows
    mid = def.midProps.map((_, i) => ({ x: 62 + i * 118 + j(22), y: 290 + j(14), s: 57 + rng() * 20 }));
    ground = def.groundProps.map((_, i) => ({ x: 52 + i * 100 + j(26), y: 406 + j(26), s: 30 + rng() * 16 }));
    scatterY = () => 336 + rng() * 112;
  }
  const scatter = Array.from({ length: 11 }, () => {
    const x = 32 + rng() * 536;
    return { x, y: Math.min(456, scatterY(x)), s: 15 + rng() * 10 };
  });
  const detail = Array.from({ length: 7 }, () => {
    const x = 26 + rng() * 548;
    return { x, y: Math.min(462, scatterY(x) + 16), s: 10 + rng() * 7 };
  });
  return { sky, mid, ground, scatter, detail };
}

function layoutSceneElements(def) {
  const rng = seededRandom(def.seed);
  const slots = layoutSlots(def, rng);
  const elements = [];
  const celestialX = def.template === 'vista' ? 300 : 82 + rng() * 56;
  elements.push(makeElement(rng, def.celestial, celestialX, 70, 33, def.accents));
  def.skyProps.forEach((kind, i) => {
    const slot = slots.sky[i];
    elements.push(makeElement(rng, kind, slot.x, slot.y, slot.s, def.accents));
  });
  // Small sky fillers so no sky is empty; too small to host a difference.
  const fillerKinds = def.celestial === 'moon' ? ['star', 'star', 'cloud'] : ['bird', 'cloud', 'bird'];
  for (let i = 0; i < 8; i++) {
    elements.push(makeElement(rng, pick(rng, fillerKinds), 36 + rng() * 528, 34 + rng() * 128, 11 + rng() * 9, def.accents));
  }
  def.midProps.forEach((kind, i) => {
    const slot = slots.mid[i];
    elements.push(makeElement(rng, kind, slot.x, slot.y, slot.s, def.accents));
  });
  def.groundProps.forEach((kind, i) => {
    const slot = slots.ground[i];
    elements.push(makeElement(rng, kind, slot.x, slot.y, slot.s, def.accents));
  });
  slots.scatter.forEach((slot) => {
    elements.push(makeElement(rng, pick(rng, def.scatter), slot.x, slot.y, slot.s, def.accents));
  });
  slots.detail.forEach((slot) => {
    elements.push(makeElement(rng, def.detail, slot.x, slot.y, slot.s, def.accents));
  });
  return elements;
}

// Which operations visibly change each prop kind. The painter draws c, c2,
// flip and variant details for every kind, but a flip is only assigned where
// the silhouette is strongly asymmetric and a variant only where the three
// variants differ by a whole feature (window count, petal count, ...).
const FLIP_KINDS = new Set(['moon', 'kite', 'house', 'tower', 'lighthouse', 'tent', 'palm',
  'cactus', 'boat', 'sign', 'snowman', 'bird', 'cloud', 'crate', 'fence', 'flower', 'tree']);
const VARIANT_KINDS = new Set(['sun', 'cloud', 'house', 'tower', 'lighthouse', 'stall', 'tent',
  'tree', 'pine', 'flower', 'mushroom', 'fence', 'sign', 'lantern', 'crate', 'rock', 'snowman', 'balloon', 'kite']);
const CELESTIAL = new Set(['sun', 'moon']);

// Tier plans: the operation menu, how far a shift moves, how hard a resize
// shrinks, and the prop size the tier prefers to target. Difficulty rises by
// shrinking the change and the prop, not by hiding the change entirely.
const TIER_PLANS = {
  1: { ops: ['vanish', 'recolor', 'resize', 'shift', 'recolor', 'vanish', 'recolor2', 'resize', 'shift', 'recolor'],
    scale: 0.55, shift: 34, idealSize: 60 },
  2: { ops: ['recolor', 'vanish', 'recolor2', 'resize', 'shift', 'recolor', 'flip', 'vanish', 'recolor2', 'resize', 'shift'],
    scale: 0.62, shift: 28, idealSize: 52 },
  3: { ops: ['recolor2', 'recolor', 'flip', 'resize', 'shift', 'vanish', 'recolor2', 'variant', 'resize', 'shift', 'recolor', 'flip'],
    scale: 0.68, shift: 22, idealSize: 45 },
  4: { ops: ['variant', 'recolor2', 'flip', 'resize', 'shift', 'recolor', 'variant', 'flip', 'recolor2', 'resize', 'shift', 'vanish'],
    scale: 0.74, shift: 17, idealSize: 38 },
  5: { ops: ['variant', 'flip', 'recolor2', 'shift', 'resize', 'variant', 'flip', 'recolor2', 'shift', 'resize', 'variant', 'flip'],
    scale: 0.79, shift: 14, idealSize: 33 },
};

function opFits(op, el, tier) {
  if (el.kind === 'tuft' || el.s < 22) return false;
  if (op === 'vanish') return !CELESTIAL.has(el.kind) && (tier <= 3 ? el.s >= 26 : el.s <= 44);
  if (op === 'flip') return FLIP_KINDS.has(el.kind);
  if (op === 'variant') return VARIANT_KINDS.has(el.kind);
  if (op === 'recolor') return el.kind !== 'bird' && (tier < 5 || (el.s >= 28 && el.s <= 46)); // a bird's c is only its beak
  if (op === 'shift' || op === 'resize') return !CELESTIAL.has(el.kind) && (tier < 4 || el.s <= 50);
  return true; // recolor2 paints a real feature on every remaining kind
}

function hexDistance(a, b) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
}

// The replacement colour is the accent farthest from the colour being
// replaced (c for recolor, c2 for recolor2) so the change always reads.
function farthestAccent(accents, fromColor) {
  let best = accents[0]; let bestDistance = -1;
  for (const accent of accents) {
    const distance = hexDistance(accent, fromColor);
    if (distance > bestDistance) { bestDistance = distance; best = accent; }
  }
  return best;
}

// Fill the tier plan slot by slot: for each planned operation, take the
// best-sized unused prop that can actually show that operation, preferring
// fresh sectors of the panel and keeping targets apart. The plan is only
// bent when no prop in the scene can fill a slot.
function chooseDifferences(def, elements) {
  const plan = TIER_PLANS[def.tier];
  const candidates = elements
    .map((el, index) => ({ el, index }))
    .filter(({ el }) => el.s >= 22 && el.kind !== 'tuft');
  const minGap = def.tier >= 4 ? 62 : 70;
  const chosen = [];
  const usedSectors = new Set();
  const sectorOf = (el) => `${Math.floor(el.x / 150)}:${Math.floor(el.y / 160)}`;
  for (let slot = 0; slot < def.diffs; slot++) {
    let picked = null;
    for (let k = 0; k < plan.ops.length && !picked; k++) {
      const op = plan.ops[(slot + k) % plan.ops.length];
      for (const gap of [minGap, 54, 44, 0]) {
        const fitting = candidates
          .filter((cand) => opFits(op, cand.el, def.tier))
          .filter((cand) => !chosen.some((c) => c.cand.index === cand.index))
          .filter((cand) => !chosen.some((c) => Math.hypot(c.cand.el.x - cand.el.x, c.cand.el.y - cand.el.y) < gap))
          .sort((a, b) => {
            const score = (cand) => Math.abs(cand.el.s - plan.idealSize)
              + (usedSectors.has(sectorOf(cand.el)) ? 16 : 0);
            return score(a) - score(b);
          });
        if (fitting.length > 0) { picked = { cand: fitting[0], op }; break; }
      }
    }
    if (!picked) break;
    usedSectors.add(sectorOf(picked.cand.el));
    chosen.push(picked);
  }
  return chosen.map(({ cand, op }, i) => {
    const fromColor = op === 'recolor2' ? cand.el.c2 : cand.el.c;
    // A fair, tight click radius: generous enough for the prop's centre,
    // capped well below the old panel-swallowing discs.
    let radius = Math.round(20 + cand.el.s * 0.24);
    if (op === 'variant' || op === 'recolor2' || op === 'flip') radius = Math.min(radius, 32);
    radius = Math.min(38, Math.max(24, radius));
    return {
      id: i, op, target: cand.index,
      x: cand.el.x, y: cand.el.y, r: radius,
      label: `${cand.el.kind} ${op}`,
      toColor: farthestAccent(def.accents, fromColor),
      // Shifts move toward the panel centre so nothing slides off-canvas.
      shiftX: (cand.el.x < PANEL_WIDTH / 2 ? 1 : -1) * plan.shift,
      scale: plan.scale,
    };
  });
}

export const SCENES = SCENE_DEFINITIONS.map((def, index) => {
  const elements = layoutSceneElements(def);
  const differences = chooseDifferences(def, elements);
  return { ...def, index, elements, differences };
});

export const TOTAL_SCENES = SCENES.length;
export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);

// The right-hand panel: same elements with every difference applied.
export function buildAlteredElements(scene) {
  const altered = scene.elements.map((el) => ({ ...el }));
  const removed = new Set();
  for (const diff of scene.differences) {
    const el = altered[diff.target];
    if (!el) continue;
    if (diff.op === 'vanish') removed.add(diff.target);
    else if (diff.op === 'recolor') el.c = diff.toColor;
    else if (diff.op === 'recolor2') el.c2 = diff.toColor;
    else if (diff.op === 'resize') el.s = Math.max(9, Math.round(el.s * (diff.scale || 0.62)));
    else if (diff.op === 'flip') el.flip = -el.flip;
    else if (diff.op === 'shift') el.x += diff.shiftX;
    else if (diff.op === 'variant') el.variant = (el.variant + 1) % 3;
  }
  return altered.filter((_, i) => !removed.has(i));
}
