// shop-and-stamps.js — carry-over: coins, scene stamps, stars, unlocks, themes.
// Progress persists in localStorage; nothing leaves the browser. Loaded data
// is type-checked field by field so a corrupt or hand-edited save can never
// crash the game or mint impossible values.

const SAVE_KEY = 'twinlight-atelier-save-v1';

export const MARKER_THEMES = [
  { id: 'gold', label: 'Gold Ring', price: 0, ring: '#ffd23f', glow: 'rgba(255,210,63,0.85)' },
  { id: 'coral', label: 'Coral Ring', price: 60, ring: '#ff6b5e', glow: 'rgba(255,107,94,0.85)' },
  { id: 'mint', label: 'Mint Ring', price: 90, ring: '#3fe0a8', glow: 'rgba(63,224,168,0.85)' },
  { id: 'violet', label: 'Violet Ring', price: 140, ring: '#b388ff', glow: 'rgba(179,136,255,0.85)' },
];

export const SHOP_ITEMS = [
  { id: 'hint-pack', label: 'Hint Charm', price: 40, blurb: 'Next hint costs no score' },
  { id: 'time-tonic', label: 'Time Tonic', price: 50, blurb: '+30 seconds next timed round' },
  { id: 'steady-eye', label: 'Steady Eye', price: 70, blurb: 'First miss each round is free' },
];

function cleanInt(value, min, max, fallback) {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

function cleanIndexMap(value, maxValue) {
  const out = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const [key, entry] of Object.entries(value)) {
    const index = cleanInt(key, 0, 63, -1);
    if (index < 0 || String(index) !== key) continue;
    out[index] = cleanInt(entry, 0, maxValue, 0);
  }
  return out;
}

export function loadProgress() {
  const fresh = {
    coins: 30, unlocked: 1, stars: {}, stamps: [], bestScores: {},
    ownedThemes: ['gold'], activeTheme: 'gold', inventory: {}, totalFound: 0,
  };
  let saved;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    saved = JSON.parse(raw);
  } catch {
    return fresh;
  }
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return fresh;
  const themeIds = new Set(MARKER_THEMES.map((t) => t.id));
  const itemIds = new Set(SHOP_ITEMS.map((i) => i.id));
  const ownedThemes = Array.isArray(saved.ownedThemes)
    ? [...new Set(saved.ownedThemes.filter((id) => themeIds.has(id)))]
    : [];
  if (!ownedThemes.includes('gold')) ownedThemes.unshift('gold');
  const inventory = {};
  if (saved.inventory && typeof saved.inventory === 'object' && !Array.isArray(saved.inventory)) {
    for (const [id, count] of Object.entries(saved.inventory)) {
      if (itemIds.has(id)) inventory[id] = cleanInt(count, 0, 99, 0);
    }
  }
  const stamps = Array.isArray(saved.stamps)
    ? [...new Set(saved.stamps.map((s) => cleanInt(s, 0, 63, -1)).filter((s) => s >= 0))]
    : [];
  return {
    coins: cleanInt(saved.coins, 0, 99999, fresh.coins),
    unlocked: cleanInt(saved.unlocked, 1, 64, 1),
    stars: cleanIndexMap(saved.stars, 3),
    stamps,
    bestScores: cleanIndexMap(saved.bestScores, 999999),
    ownedThemes,
    activeTheme: ownedThemes.includes(saved.activeTheme) ? saved.activeTheme : 'gold',
    inventory,
    totalFound: cleanInt(saved.totalFound, 0, 999999, 0),
  };
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
}

export function activeTheme(progress) {
  return MARKER_THEMES.find((t) => t.id === progress.activeTheme) || MARKER_THEMES[0];
}

export function recordSceneWin(progress, scene, rewards, totalScenes) {
  progress.coins += rewards.coins;
  progress.stars[scene.index] = Math.max(progress.stars[scene.index] || 0, rewards.stars);
  progress.bestScores[scene.index] = Math.max(progress.bestScores[scene.index] || 0, rewards.total);
  if (!progress.stamps.includes(scene.index)) progress.stamps.push(scene.index);
  progress.unlocked = Math.min(totalScenes, Math.max(progress.unlocked, scene.index + 2));
  saveProgress(progress);
}

export function buyShopItem(progress, itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item || progress.coins < item.price) return false;
  progress.coins -= item.price;
  progress.inventory[itemId] = (progress.inventory[itemId] || 0) + 1;
  saveProgress(progress);
  return true;
}

export function buyOrEquipTheme(progress, themeId) {
  const theme = MARKER_THEMES.find((t) => t.id === themeId);
  if (!theme) return false;
  if (!progress.ownedThemes.includes(themeId)) {
    if (progress.coins < theme.price) return false;
    progress.coins -= theme.price;
    progress.ownedThemes.push(themeId);
  }
  progress.activeTheme = themeId;
  saveProgress(progress);
  return true;
}

export function consumeInventory(progress, itemId) {
  if (!progress.inventory[itemId]) return false;
  progress.inventory[itemId] -= 1;
  saveProgress(progress);
  return true;
}
