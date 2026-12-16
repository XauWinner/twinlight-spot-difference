// input-and-zoom.js — mouse, touch and keyboard hunting, plus the lens toggle.
// Keyboard players move a reticle with arrows/WASD and mark with Enter/Space.

export function panelPointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
    inside: event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom,
  };
}

export function attachPanelInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.onHover(panelPointFromEvent(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => handlers.onHover(null));
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onMark(panelPointFromEvent(canvas, event));
  });
}

export function createKeyboardReticle(width, height) {
  return { x: width / 2, y: height / 2, inside: true, active: false };
}

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

export function handleKeyboardHunt(event, reticle, bounds, actions) {
  const move = MOVE_KEYS[event.key];
  if (move) {
    event.preventDefault();
    reticle.active = true;
    reticle.inside = true;
    const step = event.shiftKey ? 34 : 13;
    reticle.x = Math.min(bounds.width - 8, Math.max(8, reticle.x + move[0] * step));
    reticle.y = Math.min(bounds.height - 8, Math.max(8, reticle.y + move[1] * step));
    actions.onReticleMove(reticle);
    return true;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    reticle.active = true;
    actions.onMark({ x: reticle.x, y: reticle.y, inside: true });
    return true;
  }
  if (event.key === 'h' || event.key === 'H') { actions.onHint(); return true; }
  if (event.key === 'z' || event.key === 'Z') { actions.onToggleLens(); return true; }
  if (event.key === 'Escape') { actions.onPause(); return true; }
  return false;
}
