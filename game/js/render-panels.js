// render-panels.js — drawing both pictures, found markers, score popups,
// miss flashes and the magnifier lens. The satisfying mark lives here.

import { paintScenePanel } from './element-painter.js';
import { paintHintRings } from './hint-system.js';

export function paintFoundMarker(g, diff, theme, now, bornAt) {
  const age = Math.min(1, (now - (bornAt || 0)) / 320);
  const pop = 1 + (1 - age) * 0.5;
  // Tight ring hugging the difference, not a panel-swallowing disc.
  const radius = Math.min(30, Math.max(18, diff.r * 0.78)) * pop;
  g.beginPath();
  g.arc(diff.x, diff.y, radius + 5, 0, Math.PI * 2);
  g.strokeStyle = theme.glow; g.lineWidth = 7; g.globalAlpha = 0.32; g.stroke();
  g.globalAlpha = 1;
  g.beginPath();
  g.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  g.strokeStyle = theme.ring; g.lineWidth = 4.6; g.stroke();
  g.beginPath();
  g.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.6; g.stroke();
  // Check badge at the top-right of the ring.
  const bx = diff.x + radius * 0.74; const by = diff.y - radius * 0.74;
  g.beginPath(); g.arc(bx, by, 9.5, 0, Math.PI * 2);
  g.fillStyle = '#2fbf71'; g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.stroke();
  g.beginPath();
  g.moveTo(bx - 4.4, by + 0.4); g.lineTo(bx - 1.3, by + 3.7); g.lineTo(bx + 4.8, by - 3.5);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  // Sparkle burst while the marker is fresh.
  if (age < 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const d = radius + 7 + age * 18;
      g.beginPath();
      g.arc(diff.x + Math.cos(a) * d, diff.y + Math.sin(a) * d, 3 * (1 - age) + 1, 0, Math.PI * 2);
      g.fillStyle = theme.ring; g.fill();
    }
  }
}

export function paintMissFlash(g, miss, now) {
  if (!miss) return;
  const age = (now - miss.born) / 520;
  if (age >= 1) return;
  g.globalAlpha = 1 - age;
  g.strokeStyle = '#ff4757'; g.lineWidth = 5; g.lineCap = 'round';
  const s = 14;
  g.beginPath();
  g.moveTo(miss.x - s, miss.y - s); g.lineTo(miss.x + s, miss.y + s);
  g.moveTo(miss.x + s, miss.y - s); g.lineTo(miss.x - s, miss.y + s);
  g.stroke();
  g.globalAlpha = 1;
}

export function paintScorePopups(g, popups, now) {
  for (const popup of popups) {
    const age = (now - popup.born) / 1300;
    if (age >= 1) continue;
    g.globalAlpha = 1 - age;
    g.font = '800 25px "Trebuchet MS", Verdana, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 5; g.strokeStyle = 'rgba(38,32,64,0.85)';
    const y = popup.y - 30 - age * 42;
    g.strokeText(popup.text, popup.x, y);
    g.fillStyle = '#ffd23f';
    g.fillText(popup.text, popup.x, y);
    g.globalAlpha = 1;
  }
}

// One full panel: scene, hint rings, markers, miss flash, popups, cursor ring.
export function paintPanel(g, view) {
  const { scene, elements, round, theme, hintTarget, miss, markerBorn, cursor, now, width, height } = view;
  g.clearRect(0, 0, width, height);
  paintScenePanel(g, scene, elements, width, height);
  paintHintRings(g, hintTarget, now);
  for (const diff of scene.differences) {
    if (round.foundIds.has(diff.id)) paintFoundMarker(g, diff, theme, now, markerBorn[diff.id]);
  }
  paintMissFlash(g, miss, now);
  paintScorePopups(g, round.popups, now);
  if (cursor && cursor.inside) {
    g.beginPath();
    g.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.2; g.stroke();
    g.beginPath();
    g.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(38,32,64,0.55)'; g.lineWidth = 1; g.stroke();
    circleDot(g, cursor.x, cursor.y);
  }
}

function circleDot(g, x, y) {
  g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
}

// Magnifier: a compact zoomed disc beside the cursor, level with it, flipped
// to the other side near a panel edge so it never covers the spot (or a
// marker) being inspected.
export function paintMagnifier(g, sourceCanvas, cursor, zoom) {
  if (!cursor || !cursor.inside) return;
  const lensRadius = 56;
  const side = cursor.x < sourceCanvas.width / 2 ? 1 : -1;
  const lensX = Math.min(Math.max(cursor.x + side * (lensRadius + 26), lensRadius + 5),
    sourceCanvas.width - lensRadius - 5);
  const lensY = Math.min(Math.max(cursor.y, lensRadius + 5), sourceCanvas.height - lensRadius - 5);
  g.save();
  g.beginPath(); g.arc(lensX, lensY, lensRadius, 0, Math.PI * 2); g.clip();
  const viewSize = (lensRadius * 2) / zoom;
  g.drawImage(sourceCanvas,
    cursor.x - viewSize / 2, cursor.y - viewSize / 2, viewSize, viewSize,
    lensX - lensRadius, lensY - lensRadius, lensRadius * 2, lensRadius * 2);
  g.restore();
  g.beginPath(); g.arc(lensX, lensY, lensRadius, 0, Math.PI * 2);
  g.strokeStyle = '#262040'; g.lineWidth = 4.5; g.stroke();
  g.beginPath(); g.arc(lensX, lensY, lensRadius - 4, 0, Math.PI * 2);
  g.strokeStyle = '#ffd23f'; g.lineWidth = 2.2; g.stroke();
  // Short handle pointing back toward the cursor.
  g.beginPath();
  g.moveTo(lensX - side * lensRadius * 0.82, lensY + lensRadius * 0.55);
  g.lineTo(lensX - side * lensRadius * 1.14, lensY + lensRadius * 0.82);
  g.strokeStyle = '#262040'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke();
}
