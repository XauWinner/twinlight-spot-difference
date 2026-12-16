// hint-system.js — hints that behave: a pulsing neighbourhood ring, never the
// answer. The ring centre is deliberately offset from the target (which stays
// inside the ring, off-centre), each hint costs the mode's hintCost in score
// and starts a cooldown.

export const HINT_COOLDOWN_MS = 12000;

export function createHintState() {
  return { activeUntil: 0, cooldownUntil: 0, target: null, centre: null };
}

export function hintReady(hintState, now) {
  return now >= hintState.cooldownUntil;
}

export function hintCooldownSeconds(hintState, now) {
  return Math.max(0, Math.ceil((hintState.cooldownUntil - now) / 1000));
}

// Ring centre for a target: offset by a fixed, id-derived direction so the
// difference sits inside the ring but never at its centre, and clamped so
// the ring stays on the panel.
export function hintCentreFor(target) {
  const angle = (target.id * 2.39996) % (Math.PI * 2); // golden-angle spread
  const offset = 36;
  return {
    x: Math.min(600 - 62, Math.max(62, target.x + Math.cos(angle) * offset)),
    y: Math.min(480 - 62, Math.max(62, target.y + Math.sin(angle) * offset)),
  };
}

// Pick the unfound difference in rotation and ring its neighbourhood.
export function requestHint(round, hintState, now) {
  if (!hintReady(hintState, now)) return null;
  const unfound = round.scene.differences.filter((d) => !round.foundIds.has(d.id));
  if (unfound.length === 0) return null;
  const target = unfound[round.hintsUsed % unfound.length];
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - (round.mode.hintCost || 0));
  round.streak = 0;
  hintState.target = target;
  hintState.centre = hintCentreFor(target);
  hintState.activeUntil = now + 3200;
  hintState.cooldownUntil = now + HINT_COOLDOWN_MS;
  return target;
}

export function activeHintTarget(hintState, now) {
  if (now >= hintState.activeUntil || !hintState.target) return null;
  return { ...hintState.target, hintX: hintState.centre.x, hintY: hintState.centre.y };
}

// Two soft pulsing rings around the offset centre — an area, not a point.
export function paintHintRings(g, target, now) {
  if (!target) return;
  const cx = target.hintX ?? target.x;
  const cy = target.hintY ?? target.y;
  const pulse = 1 + Math.sin(now / 160) * 0.07;
  for (const radius of [60, 44]) {
    g.beginPath();
    g.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
    g.strokeStyle = radius > 50 ? 'rgba(255,210,63,0.5)' : 'rgba(255,210,63,0.95)';
    g.lineWidth = radius > 50 ? 4.5 : 3.6;
    g.setLineDash([11, 8]);
    g.stroke();
    g.setLineDash([]);
  }
}
