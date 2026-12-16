// diff-engine.js — round state, click judgement, scoring, streaks and penalties.

export const MODES = {
  campaign: { id: 'campaign', label: 'Campaign', seconds: 240, hintCost: 75, blurb: 'Story pace, generous clock' },
  blitz: { id: 'blitz', label: 'Blitz', seconds: 90, hintCost: 150, blurb: '90 seconds, double streak bonus' },
  zen: { id: 'zen', label: 'Zen', seconds: 0, hintCost: 25, blurb: 'No clock, pure looking' },
};

export function createRound(scene, modeId) {
  const mode = MODES[modeId] || MODES.campaign;
  return {
    scene, mode, foundIds: new Set(), mistakes: 0, hintsUsed: 0,
    score: 0, streak: 0, bestStreak: 0, secondsLeft: mode.seconds,
    startedAt: Date.now(), finished: false, lastFindAt: 0, popups: [],
  };
}

export function remainingCount(round) {
  return round.scene.differences.length - round.foundIds.size;
}

export function isRoundComplete(round) { return remainingCount(round) === 0; }

// A click counts when it lands inside a difference's fair radius on either
// panel. Clicking a marker that is already found is neutral — it neither
// scores nor counts as a mistake — so re-checking your own work is free.
export function judgeClick(round, x, y) {
  let nearest = null;
  let nearestFound = null;
  for (const diff of round.scene.differences) {
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance > diff.r) continue;
    if (round.foundIds.has(diff.id)) {
      if (!nearestFound || distance < nearestFound.distance) nearestFound = { diff, distance };
    } else if (!nearest || distance < nearest.distance) {
      nearest = { diff, distance };
    }
  }
  if (!nearest && nearestFound) {
    return { hit: false, neutral: true, diff: nearestFound.diff, penaltySeconds: 0 };
  }
  if (!nearest) {
    round.mistakes += 1;
    round.streak = 0;
    round.score = Math.max(0, round.score - 40);
    if (round.mode.seconds > 0) round.secondsLeft = Math.max(0, round.secondsLeft - 5);
    return { hit: false, neutral: false, penaltySeconds: round.mode.seconds > 0 ? 5 : 0 };
  }
  const now = Date.now();
  const quick = round.lastFindAt && now - round.lastFindAt < 6000;
  round.streak = quick ? round.streak + 1 : 1;
  round.bestStreak = Math.max(round.bestStreak, round.streak);
  round.lastFindAt = now;
  const streakBonus = (round.streak - 1) * (round.mode.id === 'blitz' ? 60 : 30);
  const points = 150 + streakBonus + round.scene.tier * 20;
  round.score += points;
  round.foundIds.add(nearest.diff.id);
  round.popups.push({ x: nearest.diff.x, y: nearest.diff.y, text: `+${points}`, born: now });
  return { hit: true, neutral: false, diff: nearest.diff, points, streak: round.streak };
}

export function tickRoundClock(round, elapsedSeconds) {
  if (round.mode.seconds === 0 || round.finished) return false;
  if (!Number.isFinite(round.secondsLeft)) round.secondsLeft = round.mode.seconds;
  round.secondsLeft = Math.max(0, round.secondsLeft - elapsedSeconds);
  return round.secondsLeft <= 0 && !isRoundComplete(round);
}

export function finishRoundRewards(round) {
  const timeBonus = round.mode.seconds > 0 ? Math.round(round.secondsLeft) * 4 : 0;
  const cleanBonus = round.mistakes === 0 ? 300 : 0;
  const noHintBonus = round.hintsUsed === 0 ? 200 : 0;
  const total = round.score + timeBonus + cleanBonus + noHintBonus;
  const stars = 1 + (round.mistakes <= 2 ? 1 : 0) + (round.hintsUsed === 0 && round.mistakes === 0 ? 1 : 0);
  const coins = 20 + stars * 10 + round.scene.tier * 5;
  return { timeBonus, cleanBonus, noHintBonus, total, stars, coins };
}

export function formatClock(seconds) {
  const safe = Number.isFinite(seconds) ? seconds : 0;
  const whole = Math.max(0, Math.ceil(safe));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
