// main-game.js — Twinlight Atelier orchestration: scene map, rounds, HUD,
// overlays and the render loop. Game rules live in diff-engine.js.

import { SCENES, TOTAL_SCENES, TOTAL_DIFFERENCES, PANEL_WIDTH, PANEL_HEIGHT, buildAlteredElements } from './scene-catalog.js';
import { paintScenePanel } from './element-painter.js';
import { MODES, createRound, judgeClick, remainingCount, isRoundComplete, tickRoundClock, finishRoundRewards, formatClock } from './diff-engine.js';
import { createHintState, requestHint, activeHintTarget, hintCooldownSeconds, hintCentreFor } from './hint-system.js';
import { paintPanel, paintMagnifier } from './render-panels.js';
import { attachPanelInput, createKeyboardReticle, handleKeyboardHunt } from './input-and-zoom.js';
import { loadProgress, saveProgress, activeTheme, recordSceneWin, buyShopItem, buyOrEquipTheme, consumeInventory, MARKER_THEMES, SHOP_ITEMS } from './shop-and-stamps.js';
import { playFindChime, playMissThud, playHintSparkle, playWinFanfare, playClickTick, setMuted, isMuted } from './audio-synth.js';

const $ = (id) => document.getElementById(id);
const progress = loadProgress();
let selectedMode = 'campaign';
let round = null;
let alteredElements = [];
let hintState = createHintState();
let markerBorn = {};
let missFlash = null;
let hoverPoint = null;
let hoverSide = 'left';
let lensOn = false;
let paused = false;
let lastFrameAt = 0;
let freeMissAvailable = false;
let freeHintAvailable = false;
// Deep-link rounds are read-only demos: they never record wins, consume
// inventory, unlock scenes or touch saved progress.
let demoMode = false;
// Generation token so exactly one frame loop is ever alive, however often
// rounds restart.
let loopGeneration = 0;
const reticle = createKeyboardReticle(PANEL_WIDTH, PANEL_HEIGHT);
const lensScratch = document.createElement('canvas');
lensScratch.width = PANEL_WIDTH; lensScratch.height = PANEL_HEIGHT;

function tierLabel(tier) { return ['Gentle', 'Gentle', 'Tricky', 'Tricky', 'Fiendish', 'Fiendish'][tier] || 'Tricky'; }
function starsText(count) { return '★★★'.slice(0, count) + '☆☆☆'.slice(0, 3 - count); }

// ---------- Scene map ----------
function renderMenu() {
  loopGeneration += 1; // stop any running frame loop
  demoMode = false;
  $('screen-menu').hidden = false;
  $('screen-play').hidden = true;
  $('hud').hidden = true;
  $('btn-menu').hidden = true;
  round = null;
  $('menu-copy').textContent =
    `${TOTAL_SCENES} procedurally painted scenes, ${TOTAL_DIFFERENCES} hidden differences. ` +
    'Find every lie the twin picture tells — before the clock, your streak, or your pride runs out.';
  const modeRow = $('mode-row');
  modeRow.innerHTML = '';
  for (const mode of Object.values(MODES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mode-btn' + (mode.id === selectedMode ? ' selected' : '');
    btn.innerHTML = `${mode.label}<small>${mode.blurb}</small>`;
    btn.addEventListener('click', () => { selectedMode = mode.id; playClickTick(); renderMenu(); });
    modeRow.appendChild(btn);
  }
  const earnedStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  $('menu-stats').textContent =
    `Coins ${progress.coins} · Stamps ${progress.stamps.length}/${TOTAL_SCENES} · Stars ${earnedStars}/${TOTAL_SCENES * 3} · Differences found all-time ${progress.totalFound}`;
  const grid = $('scene-grid');
  grid.innerHTML = '';
  SCENES.forEach((scene) => {
    const locked = scene.index >= progress.unlocked;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'scene-card' + (locked ? ' locked' : '');
    card.disabled = locked;
    const thumb = document.createElement('canvas');
    thumb.width = PANEL_WIDTH; thumb.height = PANEL_HEIGHT;
    paintScenePanel(thumb.getContext('2d'), scene, scene.elements, PANEL_WIDTH, PANEL_HEIGHT);
    card.appendChild(thumb);
    const title = document.createElement('h3');
    title.textContent = `${scene.index + 1}. ${scene.name}`;
    card.appendChild(title);
    const meta = document.createElement('p');
    meta.className = 'scene-meta';
    meta.innerHTML = locked
      ? `<span>Locked — finish scene ${scene.index} first</span><span>${scene.differences.length} differences</span>`
      : `<span>${tierLabel(scene.tier)} · ${scene.differences.length} differences</span>` +
        `<span class="scene-stars">${starsText(progress.stars[scene.index] || 0)}</span>`;
    card.appendChild(meta);
    card.addEventListener('click', () => startRound(scene.index, selectedMode));
    grid.appendChild(card);
  });
  renderStampBook();
  renderShop();
}

function renderStampBook() {
  const book = $('stamp-book');
  book.innerHTML = '<h3>Stamp book — one stamp per scene cleared</h3>';
  const row = document.createElement('div');
  row.className = 'stamp-row';
  SCENES.forEach((scene) => {
    const stamp = document.createElement('div');
    const earned = progress.stamps.includes(scene.index);
    stamp.className = 'stamp' + (earned ? ' earned' : '');
    stamp.textContent = earned ? scene.name.split(' ').slice(-1)[0] : `${scene.index + 1}`;
    stamp.title = scene.name;
    row.appendChild(stamp);
  });
  book.appendChild(row);
}

function renderShop() {
  const shop = $('shop');
  shop.innerHTML = `<h3>Atelier shop — you hold ${progress.coins} coins</h3>`;
  const row = document.createElement('div');
  row.className = 'shop-row';
  for (const item of SHOP_ITEMS) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'shop-btn';
    const held = progress.inventory[item.id] || 0;
    btn.innerHTML = `${item.label} · ${item.price}c${held ? ` (held ${held})` : ''}<small>${item.blurb}</small>`;
    btn.disabled = progress.coins < item.price;
    btn.addEventListener('click', () => { if (buyShopItem(progress, item.id)) { playHintSparkle(); renderMenu(); } });
    row.appendChild(btn);
  }
  for (const theme of MARKER_THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shop-btn' + (progress.activeTheme === theme.id ? ' equipped' : '');
    const owned = progress.ownedThemes.includes(theme.id);
    btn.innerHTML = `${theme.label}${owned ? '' : ` · ${theme.price}c`}<small>${progress.activeTheme === theme.id ? 'equipped marker ring' : owned ? 'equip this ring' : 'marker ring theme'}</small>`;
    btn.disabled = !owned && progress.coins < theme.price;
    btn.addEventListener('click', () => { if (buyOrEquipTheme(progress, theme.id)) { playClickTick(); renderMenu(); } });
    row.appendChild(btn);
  }
  shop.appendChild(row);
}

// ---------- Round flow ----------
function startRound(sceneIndex, modeId, options = {}) {
  const scene = SCENES[Math.min(TOTAL_SCENES - 1, Math.max(0, Math.floor(sceneIndex) || 0))];
  demoMode = Boolean(options.demo);
  round = createRound(scene, modeId);
  alteredElements = buildAlteredElements(scene);
  hintState = createHintState();
  markerBorn = {};
  missFlash = null;
  paused = false;
  // Demo rounds never consume inventory or time tonics.
  freeMissAvailable = !demoMode && consumeInventory(progress, 'steady-eye');
  freeHintAvailable = !demoMode && consumeInventory(progress, 'hint-pack');
  if (!demoMode && round.mode.seconds > 0 && consumeInventory(progress, 'time-tonic')) {
    round.secondsLeft += 30;
    round.mode = { ...round.mode, seconds: round.mode.seconds + 30 };
  }
  $('screen-menu').hidden = true;
  $('screen-play').hidden = false;
  $('hud').hidden = false;
  $('btn-menu').hidden = false;
  hideOverlay();
  setMessage(demoMode
    ? `Demo preview — find all ${scene.differences.length} differences. Nothing is saved.`
    : `Find all ${scene.differences.length} differences. Click either picture.`);
  updateHud();
  renderFoundStrip();
  lastFrameAt = performance.now();
  const generation = ++loopGeneration;
  requestAnimationFrame((nowMs) => frameLoop(nowMs, generation));
}

function setMessage(text) { $('play-message').textContent = text; }

function updateHud() {
  if (!round) return;
  $('hud-scene-name').textContent = round.scene.name;
  $('hud-left').textContent = remainingCount(round);
  $('hud-score').textContent = round.score;
  $('hud-streak').textContent = `×${round.streak}`;
  $('hud-coins').textContent = progress.coins;
  $('hud-streak-chip').classList.toggle('hot', round.streak >= 3);
  const timerChip = $('hud-timer-chip');
  if (round.mode.seconds === 0) {
    $('hud-timer').textContent = 'Zen';
    $('timer-fill').style.width = '100%';
    timerChip.classList.remove('danger');
  } else {
    $('hud-timer').textContent = formatClock(round.secondsLeft);
    $('timer-fill').style.width = `${Math.max(0, (round.secondsLeft / round.mode.seconds) * 100)}%`;
    $('timer-fill').style.background = round.secondsLeft <= 30 ? '#ff4757' : '#3fe0a8';
    timerChip.classList.toggle('danger', round.secondsLeft <= 30);
  }
  const cooldown = hintCooldownSeconds(hintState, Date.now());
  const hintBtn = $('btn-hint');
  hintBtn.disabled = cooldown > 0 || round.finished;
  hintBtn.textContent = cooldown > 0
    ? `Hint (${cooldown}s)`
    : `Hint — ring the area (−${freeHintAvailable ? 0 : round.mode.hintCost})`;
}

function renderFoundStrip() {
  const strip = $('found-strip');
  strip.innerHTML = '';
  round.scene.differences.forEach((diff, i) => {
    const pip = document.createElement('span');
    pip.className = 'found-pip' + (round.foundIds.has(diff.id) ? ' done' : '');
    pip.textContent = round.foundIds.has(diff.id) ? '✓' : String(i + 1);
    strip.appendChild(pip);
  });
}

function markAt(point) {
  if (!round || paused || round.finished || !point) return;
  const before = { mistakes: round.mistakes, secondsLeft: round.secondsLeft, score: round.score };
  const result = judgeClick(round, point.x, point.y);
  if (result.neutral) {
    setMessage(`Already found that one — ${remainingCount(round)} still hiding.`);
  } else if (result.hit) {
    markerBorn[result.diff.id] = Date.now();
    if (!demoMode) { progress.totalFound += 1; saveProgress(progress); }
    playFindChime(result.streak);
    setMessage(result.streak >= 3
      ? `Streak ×${result.streak}! +${result.points}. ${remainingCount(round)} left.`
      : `Found it! +${result.points}. ${remainingCount(round)} left.`);
    if (isRoundComplete(round)) winRound();
  } else {
    missFlash = { x: point.x, y: point.y, born: Date.now() };
    if (freeMissAvailable) {
      freeMissAvailable = false;
      round.mistakes = before.mistakes;
      round.secondsLeft = before.secondsLeft;
      round.score = before.score;
      setMessage('Steady Eye saved you — that miss was free.');
    } else {
      playMissThud();
      setMessage(round.mode.seconds > 0
        ? 'Not a difference. −40 points, −5 seconds.'
        : 'Not a difference. −40 points.');
    }
  }
  updateHud();
  renderFoundStrip();
}

function useHint() {
  if (!round || paused || round.finished) return;
  const scoreBefore = round.score;
  const target = requestHint(round, hintState, Date.now());
  if (!target) { setMessage('Hint is recharging…'); return; }
  const wasFree = freeHintAvailable;
  if (freeHintAvailable) { freeHintAvailable = false; round.score = scoreBefore; }
  playHintSparkle();
  setMessage(wasFree
    ? 'Hint Charm spent — the gold rings mark the neighbourhood.'
    : `The gold rings mark the neighbourhood (−${round.mode.hintCost}) — the lie is inside, off-centre.`);
  updateHud();
}

function winRound() {
  round.finished = true;
  const rewards = finishRoundRewards(round);
  if (!demoMode) recordSceneWin(progress, round.scene, rewards, TOTAL_SCENES);
  playWinFanfare();
  const next = round.scene.index + 1;
  showOverlay(`
    <h2>Scene cleared!</h2>
    <div class="big-stars">${starsText(rewards.stars)}</div>
    <p><strong>${round.scene.name}</strong> — every difference found.
    ${demoMode ? 'Demo preview — no stamp, coins or unlock were recorded.' : `Stamp earned, +${rewards.coins} coins.`}</p>
    <table>
      <tr><td>Finds</td><td>${round.score}</td></tr>
      <tr><td>Time bonus</td><td>+${rewards.timeBonus}</td></tr>
      <tr><td>Flawless bonus</td><td>+${rewards.cleanBonus}</td></tr>
      <tr><td>No-hint bonus</td><td>+${rewards.noHintBonus}</td></tr>
      <tr><td>Mistakes / hints</td><td>${round.mistakes} / ${round.hintsUsed}</td></tr>
      <tr><td>Best streak</td><td>×${round.bestStreak}</td></tr>
      <tr><td>Total</td><td>${rewards.total}</td></tr>
    </table>
    <div class="overlay-actions">
      ${next < TOTAL_SCENES ? '<button class="action-btn primary" id="ov-next" type="button">Next scene</button>' : ''}
      <button class="action-btn" id="ov-replay" type="button">Replay</button>
      <button class="action-btn" id="ov-map" type="button">Scene map</button>
    </div>`);
  wireOverlayButtons(next);
  updateHud();
  renderFoundStrip();
}

function timeUpRound() {
  round.finished = true;
  playMissThud();
  showOverlay(`
    <h2>Time!</h2>
    <p><strong>${round.scene.name}</strong> kept ${remainingCount(round)} secret(s).
    You found ${round.foundIds.size} of ${round.scene.differences.length} for ${round.score} points.</p>
    <div class="overlay-actions">
      <button class="action-btn primary" id="ov-replay" type="button">Try again</button>
      <button class="action-btn" id="ov-map" type="button">Scene map</button>
    </div>`);
  wireOverlayButtons(-1);
}

function showPause() {
  if (!round || round.finished) return;
  paused = true;
  showOverlay(`
    <h2>Paused</h2>
    <p>${round.scene.name} · ${remainingCount(round)} left · score ${round.score}</p>
    <div class="overlay-actions">
      <button class="action-btn primary" id="ov-resume" type="button">Keep hunting</button>
      <button class="action-btn" id="ov-map" type="button">Scene map</button>
    </div>`);
  $('ov-resume').addEventListener('click', () => { paused = false; hideOverlay(); lastFrameAt = performance.now(); });
  $('ov-map').addEventListener('click', () => { paused = false; hideOverlay(); renderMenu(); });
}

function showOverlay(html) { $('overlay-card').innerHTML = html; $('overlay').hidden = false; }
function hideOverlay() { $('overlay').hidden = true; }
function wireOverlayButtons(nextIndex) {
  const nextBtn = $('ov-next');
  if (nextBtn) nextBtn.addEventListener('click', () => startRound(nextIndex, round.mode.id, { demo: demoMode }));
  $('ov-replay').addEventListener('click', () => startRound(round.scene.index, round.mode.id, { demo: demoMode }));
  $('ov-map').addEventListener('click', () => { hideOverlay(); renderMenu(); });
}

// ---------- Render loop ----------
function frameLoop(nowMs, generation) {
  if (!round || generation !== loopGeneration) return; // superseded loop dies
  const elapsed = Math.min(0.1, (nowMs - lastFrameAt) / 1000);
  lastFrameAt = nowMs;
  if (!paused && !round.finished && tickRoundClock(round, elapsed)) timeUpRound();
  const now = Date.now();
  const theme = activeTheme(progress);
  const hintTarget = activeHintTarget(hintState, now);
  const cursor = hoverPoint || (reticle.active ? reticle : null);
  const sides = [
    { canvas: $('canvas-left'), elements: round.scene.elements, side: 'left' },
    { canvas: $('canvas-right'), elements: alteredElements, side: 'right' },
  ];
  for (const { canvas, elements, side } of sides) {
    const g = canvas.getContext('2d');
    paintPanel(g, {
      scene: round.scene, elements, round, theme, hintTarget,
      miss: missFlash, markerBorn, now, width: PANEL_WIDTH, height: PANEL_HEIGHT,
      cursor: hoverSide === side || reticle.active ? cursor : null,
    });
    if (lensOn && cursor && (hoverSide === side || reticle.active)) {
      // Zoom the clean scene only — no markers, hint rings or cursor ring
      // copied into the lens.
      paintScenePanel(lensScratch.getContext('2d'), round.scene, elements, PANEL_WIDTH, PANEL_HEIGHT);
      paintMagnifier(g, lensScratch, cursor, 2.0);
    }
  }
  updateHud();
  if (generation === loopGeneration) {
    requestAnimationFrame((nextMs) => frameLoop(nextMs, generation));
  }
}

// ---------- Wiring ----------
for (const [canvasId, side] of [['canvas-left', 'left'], ['canvas-right', 'right']]) {
  attachPanelInput($(canvasId), {
    onHover: (point) => { hoverPoint = point; hoverSide = side; if (point) reticle.active = false; },
    onMark: (point) => { hoverSide = side; markAt(point); },
  });
}
document.addEventListener('keydown', (event) => {
  if (!round || $('screen-play').hidden) return;
  handleKeyboardHunt(event, reticle, { width: PANEL_WIDTH, height: PANEL_HEIGHT }, {
    onReticleMove: () => {},
    onMark: (point) => markAt(point),
    onHint: useHint,
    onToggleLens: toggleLens,
    onPause: () => (paused ? (paused = false, hideOverlay()) : showPause()),
  });
});
function toggleLens() {
  lensOn = !lensOn;
  $('btn-lens').textContent = `Magnifier: ${lensOn ? 'on' : 'off'} (Z)`;
  playClickTick();
}
$('btn-hint').addEventListener('click', useHint);
$('btn-lens').addEventListener('click', toggleLens);
$('btn-restart').addEventListener('click', () => { if (round) startRound(round.scene.index, round.mode.id, { demo: demoMode }); });
$('btn-pause').addEventListener('click', showPause);
$('btn-menu').addEventListener('click', () => { hideOverlay(); renderMenu(); });
$('btn-sound').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btn-sound').textContent = isMuted() ? 'Sound off' : 'Sound on';
});

// Deep links open read-only demo states for sharing and screenshots:
// #scene=4&mode=blitz&found=5&time=47&hint=1&lens=1 opens mid-hunt, #menu
// opens the map, #win=2 shows a cleared-scene card. A demo never records a
// win, consumes inventory, unlocks a scene or writes saved progress, and
// every numeric parameter is validated and clamped before use.
function clampParam(params, name, min, max, fallback) {
  const value = Number(params.get(name));
  if (!params.has(name) || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function applyDemoTime(params) {
  if (round.mode.seconds === 0) return; // Zen has no clock to set
  round.secondsLeft = clampParam(params, 'time', 1, round.mode.seconds, round.mode.seconds);
}

function applyDeepLink() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ''));
  if (params.has('win')) {
    const sceneIndex = clampParam(params, 'win', 0, TOTAL_SCENES - 1, 0);
    startRound(sceneIndex, params.get('mode') || 'campaign', { demo: true });
    for (const diff of round.scene.differences) {
      round.foundIds.add(diff.id);
      markerBorn[diff.id] = Date.now() - 900;
    }
    round.score = 150 * round.scene.differences.length + 320;
    round.bestStreak = 6; round.streak = 6;
    applyDemoTime(params);
    winRound();
    return;
  }
  if (!params.has('scene')) { renderMenu(); return; }
  const sceneIndex = clampParam(params, 'scene', 0, TOTAL_SCENES - 1, 0);
  startRound(sceneIndex, params.get('mode') || 'campaign', { demo: true });
  const foundTarget = clampParam(params, 'found', 0, round.scene.differences.length - 1, 0);
  round.scene.differences.slice(0, foundTarget).forEach((diff, i) => {
    round.foundIds.add(diff.id);
    markerBorn[diff.id] = Date.now() - 900 - i * 60;
  });
  round.score = foundTarget > 0 ? foundTarget * 190 + 120 : 0;
  round.streak = Math.min(foundTarget, 5);
  round.bestStreak = round.streak;
  applyDemoTime(params);
  if (params.get('hint') === '1') {
    const target = round.scene.differences[foundTarget];
    hintState.target = target;
    hintState.centre = hintCentreFor(target);
    hintState.activeUntil = Date.now() + 60000;
    hintState.cooldownUntil = Date.now() + 9000;
    round.hintsUsed = 1;
  }
  if (params.get('lens') === '1') {
    lensOn = true;
    $('btn-lens').textContent = 'Magnifier: on (Z)';
    const focus = round.scene.differences[foundTarget] || { x: 300, y: 240 };
    // Rest the cursor near, not on, the next difference so the lens shows
    // the neighbourhood without pinpointing the answer.
    hoverPoint = {
      x: Math.min(PANEL_WIDTH - 30, Math.max(30, focus.x - 46)),
      y: Math.min(PANEL_HEIGHT - 30, Math.max(30, focus.y + 30)),
      inside: true,
    };
    hoverSide = 'right';
  }
  const last = round.scene.differences[foundTarget - 1];
  if (last) round.popups.push({ x: last.x, y: last.y, text: '+230', born: Date.now() - 260 });
  setMessage(`Demo preview — ${remainingCount(round)} differences still hiding. Streak ×${round.streak} — keep it alive!`);
  updateHud();
  renderFoundStrip();
}

window.__twinlight = {
  scenes: SCENES, totalScenes: TOTAL_SCENES, totalDifferences: TOTAL_DIFFERENCES,
  getRound: () => round, markAt, startRound,
};

applyDeepLink();
