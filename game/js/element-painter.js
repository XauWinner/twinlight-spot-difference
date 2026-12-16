// element-painter.js — original procedural art for every prop in the scenes.
// One painter per prop kind; both panels use the same code so the only visual
// differences are the ones the catalog lists. Every painter draws all four
// element fields — c (main accent), c2 (secondary accent), flip (which way
// the prop leans / points) and variant (one of three feature sets) — so any
// difference operation the catalog assigns changes real pixels.

import { seededRandom } from './scene-catalog.js';

function circle(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
}
function ellipse(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
}
function box(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function triangle(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3);
  g.closePath(); g.fillStyle = fill; g.fill();
}
function line(g, x1, y1, x2, y2, stroke, width) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = 'round'; g.stroke();
}
function poly(g, points, fill) {
  g.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath(); g.fillStyle = fill; g.fill();
}

// Bunting strung across the top of market / fair scenes.
function paintBunting(g, scene, width) {
  const rng = seededRandom(scene.seed * 17 + 3);
  for (const [y0, sag] of [[26, 34], [58, 26]]) {
    g.beginPath(); g.moveTo(-6, y0);
    g.quadraticCurveTo(width / 2, y0 + sag * 2, width + 6, y0 - 8);
    g.strokeStyle = 'rgba(38,32,64,0.55)'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = t * width;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
      triangle(g, x - 11, y, x + 11, y, x, y + 22, scene.accents[Math.floor(rng() * scene.accents.length)]);
    }
  }
}

// Sky, far layer and ground, composed per template and place: water only
// where water belongs (harbour, canal, coast, skating pond), roof planes on
// the rooftops, dunes in the desert, a street in the market. Seeded, so both
// panels share the identical backdrop.
export function paintBackdrop(g, scene, width, height) {
  const rng = seededRandom(scene.seed * 31 + 7);
  const sky = g.createLinearGradient(0, 0, 0, height * 0.72);
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(1, scene.sky[1]);
  box(g, 0, 0, width, height, sky);

  // Sky fill: stars at night, distant birds and cloud wisps by day.
  if (scene.celestial === 'moon') {
    for (let i = 0; i < 46; i++) {
      const x = rng() * width; const y = rng() * 210; const r = 1 + rng() * 1.9;
      g.globalAlpha = 0.35 + rng() * 0.6; circle(g, x, y, r, '#ffffff');
    }
    g.globalAlpha = 1;
  } else {
    for (let i = 0; i < 7; i++) {
      const x = 30 + rng() * (width - 60); const y = 36 + rng() * 130; const s = 7 + rng() * 6;
      g.strokeStyle = 'rgba(51,65,92,0.5)'; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.arc(x - s * 0.5, y, s * 0.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.beginPath(); g.arc(x + s * 0.5, y, s * 0.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ellipse(g, rng() * width, 44 + rng() * 120, 44 + rng() * 40, 9 + rng() * 6, 'rgba(255,255,255,0.35)');
    }
  }
  if (scene.place === 'aurora') {
    for (let band = 0; band < 3; band++) {
      g.beginPath();
      for (let x = 0; x <= width; x += 20) {
        const y = 52 + band * 26 + Math.sin(x / 90 + band) * 22;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokeStyle = ['rgba(127,224,178,0.55)', 'rgba(127,200,188,0.4)', 'rgba(239,111,156,0.3)'][band];
      g.lineWidth = 16 - band * 4; g.stroke();
    }
  }
  if (scene.place === 'market' || scene.place === 'fair') paintBunting(g, scene, width);

  const template = scene.template;
  if (template === 'canal') {
    // Far bank silhouette, then the water the whole scene floats on.
    g.globalAlpha = 0.8; box(g, 0, 252, width, 92, scene.far); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const x = i * 104 + rng() * 18;
      box(g, x, 214 + rng() * 22, 74, 130, scene.far);
      triangle(g, x - 5, 220 + rng() * 18, x + 79, 220 + rng() * 18, x + 37, 188 + rng() * 16, scene.far);
    }
    box(g, 0, 338, width, height - 338, scene.ground);
    box(g, 0, 356, width, height - 356, scene.water);
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const x = rng() * width; const y = 368 + rng() * 96;
      g.beginPath(); g.arc(x, y, 9 + rng() * 9, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    }
    box(g, 0, height - 26, width, 26, scene.ground2); // near towpath
    return;
  }
  if (template === 'roofs') {
    // Stepped roof planes and chimneys — no ground, no pond, just rooftops.
    g.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) {
      const x = i * 128 - 20; const y = 238 + (i % 2) * 34;
      box(g, x, y, 118, height - y, scene.far);
      triangle(g, x - 8, y, x + 126, y, x + 59, y - 44, scene.far);
    }
    g.globalAlpha = 1;
    poly(g, [[0, 392], [210, 340], [420, 392], [600, 348], [600, height], [0, height]], scene.ground);
    poly(g, [[0, 452], [260, 404], [600, 446], [600, height], [0, height]], scene.ground2);
    g.strokeStyle = 'rgba(38,32,64,0.25)'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) line(g, 0, 404 + i * 13, width, 362 + i * 13, 'rgba(38,32,64,0.18)', 2);
    for (let i = 0; i < 5; i++) box(g, 46 + i * 122 + rng() * 20, 330 + (i % 2) * 30, 17, 40, '#7a5a4e');
    return;
  }
  if (template === 'street') {
    g.globalAlpha = 0.8;
    for (let i = 0; i < 6; i++) {
      const x = i * 104 - 8; const top = 196 + rng() * 44;
      box(g, x, top, 92, 330 - top, scene.far);
      triangle(g, x - 5, top, x + 97, top, x + 46, top - 34, scene.far);
    }
    g.globalAlpha = 1;
    box(g, 0, 318, width, height - 318, scene.ground);
    poly(g, [[120, height], [252, 330], [356, 330], [520, height]], scene.ground2);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) line(g, 286 + i * 4, 352 + i * 34, 322 + i * 4, 352 + i * 34, 'rgba(255,255,255,0.35)', 3);
    if (scene.place === 'coast') {
      poly(g, [[392, height], [600, 372], [600, height]], scene.water);
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.arc(470 + i * 34, 448 - i * 12, 12, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      }
    }
    return;
  }
  if (template === 'slope') {
    // One big diagonal hillside (dune field or pine slope).
    poly(g, [[0, 196], [width, 330], [width, height], [0, height]], scene.far);
    g.globalAlpha = 0.55;
    poly(g, [[0, 262], [width, 388], [width, height], [0, height]], scene.ground);
    g.globalAlpha = 1;
    poly(g, [[0, 336], [width, 452], [width, height], [0, height]], scene.ground2);
    if (scene.place === 'desert') {
      g.strokeStyle = 'rgba(160,104,44,0.45)'; g.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.moveTo(0, 300 + i * 34);
        g.quadraticCurveTo(width * 0.5, 268 + i * 38, width, 356 + i * 30);
        g.stroke();
      }
    } else {
      for (let i = 0; i < 11; i++) { // distant pine silhouettes on the slope
        const x = 18 + i * 56 + rng() * 20; const y = 228 + x * 0.2; const s = 15 + rng() * 9;
        triangle(g, x - s * 0.55, y + s, x + s * 0.55, y + s, x, y - s, 'rgba(38,72,48,0.55)');
      }
    }
    return;
  }
  if (template === 'vista') {
    // Mountain peaks behind an open middle, snowy or grassy foreground hill.
    poly(g, [[0, 330], [130, 176], [238, 292], [338, 148], [452, 286], [540, 198], [600, 300], [600, 360], [0, 360]], scene.far);
    triangle(g, 306, 196, 338, 148, 372, 198, 'rgba(255,255,255,0.85)');
    triangle(g, 104, 216, 130, 176, 158, 218, 'rgba(255,255,255,0.7)');
    poly(g, [[0, 352], [220, 316], [420, 344], [600, 324], [600, height], [0, height]], scene.ground);
    poly(g, [[190, height], [288, 352], [330, 352], [430, height]], scene.ground2);
    if (scene.place === 'aurora') {
      for (let i = 0; i < 26; i++) circle(g, rng() * width, 350 + rng() * 118, 1.6, 'rgba(255,255,255,0.8)');
    }
    return;
  }
  // shore + rows: far ridge, ground, and place-appropriate foreground.
  g.beginPath(); g.moveTo(0, 300);
  const peaks = [268, 232, 282, 244, 290, 238, 276, 252, 300];
  peaks.forEach((y, i) => g.lineTo((i / (peaks.length - 1)) * width, y));
  g.lineTo(width, 330); g.lineTo(0, 330); g.closePath();
  g.fillStyle = scene.far; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  box(g, 0, 318, width, height - 318, scene.ground);
  if (scene.place === 'harbour') {
    poly(g, [[0, height], [0, 424], [190, 398], [430, 412], [600, 396], [600, height]], scene.water);
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.arc(36 + i * 64, 438 + (i % 2) * 18, 12, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    }
  } else if (scene.place === 'snow') {
    ellipse(g, width / 2, 442, 238, 34, scene.water); // the skating pond itself
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.arc(150 + i * 76, 442, 20, Math.PI * 0.1, Math.PI * 0.7); g.stroke();
    }
  } else {
    // Garden / fairground: winding path and flower-bed bands, no water.
    g.beginPath();
    g.moveTo(width * 0.42, height); g.quadraticCurveTo(width * 0.5, 400, width * 0.46, 322);
    g.lineTo(width * 0.58, 322); g.quadraticCurveTo(width * 0.6, 405, width * 0.66, height);
    g.closePath(); g.fillStyle = scene.ground2; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
    ellipse(g, width * 0.16, 452, 118, 19, scene.ground2);
    ellipse(g, width * 0.88, 458, 102, 16, scene.ground2);
    for (let i = 0; i < 22; i++) {
      circle(g, rng() * width, 352 + rng() * 112, 2.4, scene.accents[i % scene.accents.length]);
    }
  }
}

const PAINTERS = {
  sun(g, el) {
    const rays = 8 + el.variant * 2;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      line(g, el.x + Math.cos(a) * el.s * 0.74, el.y + Math.sin(a) * el.s * 0.74,
        el.x + Math.cos(a) * el.s * 1.16, el.y + Math.sin(a) * el.s * 1.16,
        i % 2 ? el.c : '#f6b93b', 4.6);
    }
    circle(g, el.x, el.y, el.s * 0.72, '#ffd23f');
    g.beginPath(); g.arc(el.x, el.y, el.s * 0.58, 0, Math.PI * 2);
    g.strokeStyle = el.c2; g.lineWidth = el.s * 0.16; g.stroke();
    circle(g, el.x, el.y, el.s * 0.44, '#ffe08a');
    circle(g, el.x - el.s * 0.16 + el.flip * 2, el.y - el.s * 0.08, 3, '#8a5a12');
    circle(g, el.x + el.s * 0.16 + el.flip * 2, el.y - el.s * 0.08, 3, '#8a5a12');
    g.beginPath(); g.arc(el.x + el.flip * 2, el.y + el.s * 0.08, el.s * 0.2, Math.PI * 0.15, Math.PI * 0.85);
    g.strokeStyle = '#8a5a12'; g.lineWidth = 2.6; g.stroke();
  },
  moon(g, el, scene) {
    circle(g, el.x, el.y, el.s * 0.7, '#f6f0e0');
    const craters = [[-0.28, 0.18, 0.22], [-0.05, -0.34, 0.17], [-0.4, -0.2, 0.15]];
    craters.slice(0, 1 + el.variant).forEach(([dx, dy, r]) => {
      circle(g, el.x + dx * el.s * el.flip, el.y + dy * el.s, r * el.s, el.c);
    });
    // Crescent shadow in the scene's own sky colour, not a dark blob.
    circle(g, el.x + el.s * 0.36 * el.flip, el.y - el.s * 0.2, el.s * 0.58,
      scene ? scene.sky[0] : 'rgba(43,58,103,0.92)');
    // A pendant star on a thread, in the secondary accent.
    line(g, el.x - el.s * 0.42 * el.flip, el.y + el.s * 0.5, el.x - el.s * 0.42 * el.flip, el.y + el.s * 0.86, 'rgba(246,240,224,0.7)', 1.8);
    circle(g, el.x - el.s * 0.42 * el.flip, el.y + el.s * 0.98, el.s * 0.17, el.c2);
  },
  cloud(g, el) {
    const fill = 'rgba(255,255,255,0.94)';
    ellipse(g, el.x, el.y + el.s * 0.16, el.s * 0.96, el.s * 0.36, el.c); // tinted underside
    ellipse(g, el.x, el.y, el.s, el.s * 0.42, fill);
    circle(g, el.x - el.s * 0.45 * el.flip, el.y - el.s * 0.2, el.s * 0.44, fill);
    circle(g, el.x + el.s * 0.34 * el.flip, el.y - el.s * 0.34, el.s * 0.52, fill);
    // Cheek blush in c2, present in every variant so recolor2 always shows.
    ellipse(g, el.x - el.s * 0.34, el.y + el.s * 0.1, el.s * 0.2, el.s * 0.12, el.c2);
    ellipse(g, el.x + el.s * 0.4, el.y + el.s * 0.1, el.s * 0.2, el.s * 0.12, el.c2);
    // Variant weather: 0 dry, 1 rain streaks, 2 snow dots — all in c2.
    if (el.variant === 1) {
      for (let i = -2; i <= 2; i++) line(g, el.x + i * el.s * 0.36, el.y + el.s * 0.52, el.x + i * el.s * 0.36 - 4, el.y + el.s * 0.92, el.c2, 3);
    } else if (el.variant === 2) {
      for (let i = -2; i <= 2; i++) circle(g, el.x + i * el.s * 0.38, el.y + el.s * (0.66 + (i % 2) * 0.22), el.s * 0.11, el.c2);
    }
  },
  star(g, el) {
    const points = 5 + el.variant;
    const drawStar = (radius, fill) => {
      g.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.44;
        const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const px = el.x + Math.cos(a) * r; const py = el.y + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fillStyle = fill; g.fill();
    };
    drawStar(el.s * 0.66, el.c);
    drawStar(el.s * 0.36, el.c2);
    circle(g, el.x + el.s * 0.72 * el.flip, el.y + el.s * 0.5, el.s * 0.14, el.c2);
  },
  bird(g, el) {
    const lift = 0.42 + el.variant * 0.1;
    g.strokeStyle = '#33415c'; g.lineWidth = Math.max(2.4, el.s * 0.12); g.lineCap = 'round';
    g.beginPath(); g.arc(el.x - el.s * 0.42, el.y, el.s * lift, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.beginPath(); g.arc(el.x + el.s * 0.42, el.y, el.s * lift, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    // Body, wing stripe in c2, beak in c pointing the flip way.
    ellipse(g, el.x, el.y + el.s * 0.08, el.s * 0.34, el.s * 0.23, '#33415c');
    ellipse(g, el.x - el.s * 0.06 * el.flip, el.y + el.s * 0.05, el.s * 0.26, el.s * 0.15, el.c2);
    triangle(g, el.x + el.s * 0.26 * el.flip, el.y - el.s * 0.02, el.x + el.s * 0.26 * el.flip, el.y + el.s * 0.16,
      el.x + el.s * 0.62 * el.flip, el.y + el.s * 0.07, el.c);
    circle(g, el.x + el.s * 0.16 * el.flip, el.y - el.s * 0.06, Math.max(2, el.s * 0.07), '#ffffff');
  },
  kite(g, el) {
    triangle(g, el.x, el.y - el.s, el.x + el.s * 0.62, el.y, el.x, el.y + el.s * 0.2, el.c);
    triangle(g, el.x, el.y - el.s, el.x - el.s * 0.62, el.y, el.x, el.y + el.s * 0.2, el.c2);
    triangle(g, el.x - el.s * 0.62, el.y, el.x + el.s * 0.62, el.y, el.x, el.y + el.s, el.c);
    g.beginPath(); g.moveTo(el.x, el.y + el.s);
    g.quadraticCurveTo(el.x + 16 * el.flip, el.y + el.s * 1.7, el.x - 10 * el.flip, el.y + el.s * 2.3);
    g.strokeStyle = 'rgba(51,65,92,0.7)'; g.lineWidth = 1.6; g.stroke();
    const bows = 2 + el.variant;
    for (let i = 0; i < bows; i++) {
      const t = (i + 1) / (bows + 1);
      circle(g, el.x + Math.sin(t * 3) * 9 * el.flip, el.y + el.s * (1 + t * 1.25), el.s * 0.13, i % 2 ? el.c2 : el.c);
    }
  },
  balloon(g, el) {
    ellipse(g, el.x, el.y - el.s * 0.5, el.s * 0.72, el.s * 0.85, el.c);
    const stripes = 1 + el.variant;
    for (let i = 0; i < stripes; i++) {
      const offset = stripes === 1 ? 0 : (i - (stripes - 1) / 2) * el.s * 0.42;
      ellipse(g, el.x + offset, el.y - el.s * 0.5, el.s * 0.2, el.s * 0.85, el.c2);
    }
    line(g, el.x - el.s * 0.4, el.y + el.s * 0.2, el.x - el.s * 0.22, el.y + el.s * 0.72, '#6d4c41', 1.8);
    line(g, el.x + el.s * 0.4, el.y + el.s * 0.2, el.x + el.s * 0.22, el.y + el.s * 0.72, '#6d4c41', 1.8);
    box(g, el.x - el.s * 0.26, el.y + el.s * 0.72, el.s * 0.52, el.s * 0.4, '#a9714b');
    triangle(g, el.x, el.y - el.s * 1.42, el.x, el.y - el.s * 1.14, el.x + el.s * 0.44 * el.flip, el.y - el.s * 1.28, el.c2);
  },
  house(g, el) {
    const w = el.s * 1.25; const h = el.s * 0.95;
    box(g, el.x - w / 2, el.y - h / 2, w, h, '#f6f0e0');
    triangle(g, el.x - w * 0.62, el.y - h / 2, el.x + w * 0.62, el.y - h / 2, el.x, el.y - h * 1.18, el.c);
    box(g, el.x + w * 0.3 * el.flip - w * 0.07, el.y - h * 1.04, w * 0.14, h * 0.42, '#8d6e63'); // chimney, flip side
    const doorX = el.x - w * 0.13 + el.flip * w * 0.1;
    box(g, doorX, el.y + h * 0.02, w * 0.26, h * 0.48, el.c2);
    circle(g, doorX + w * 0.19, el.y + h * 0.26, 2.6, '#ffd23f');
    // Variant windows: 0 two square, 1 three square, 2 two round.
    const windowXs = el.variant === 1 ? [-0.4, -0.05, 0.3] : [-0.4, 0.2];
    for (const wx of windowXs) {
      if (el.variant === 2) {
        circle(g, el.x + w * (wx + 0.1), el.y - h * 0.15, w * 0.11, '#ffe08a');
        g.beginPath(); g.arc(el.x + w * (wx + 0.1), el.y - h * 0.15, w * 0.11, 0, Math.PI * 2);
        g.strokeStyle = el.c2; g.lineWidth = 2.6; g.stroke();
      } else {
        box(g, el.x + w * wx, el.y - h * 0.28, w * 0.2, h * 0.26, '#ffe08a');
        box(g, el.x + w * wx - 3, el.y - h * 0.28, 4, h * 0.26, el.c2);
        box(g, el.x + w * (wx + 0.2) - 1, el.y - h * 0.28, 4, h * 0.26, el.c2);
      }
    }
  },
  tower(g, el) {
    const w = el.s * 0.72; const h = el.s * 1.9;
    box(g, el.x - w / 2, el.y - h / 2, w, h, '#e8ddcb');
    triangle(g, el.x - w * 0.72, el.y - h / 2, el.x + w * 0.72, el.y - h / 2, el.x, el.y - h * 0.86, el.c);
    line(g, el.x, el.y - h * 0.86, el.x, el.y - h * 1.06, '#33415c', 2.4);
    triangle(g, el.x, el.y - h * 1.06, el.x, el.y - h * 0.92, el.x + w * 0.52 * el.flip, el.y - h * 0.99, el.c2);
    circle(g, el.x, el.y - h * 0.28, w * 0.32, '#fff7e0');
    g.beginPath(); g.arc(el.x, el.y - h * 0.28, w * 0.32, 0, Math.PI * 2);
    g.strokeStyle = el.c; g.lineWidth = 3; g.stroke();
    if (el.variant >= 1) { // clock ticks
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        circle(g, el.x + Math.cos(a) * w * 0.24, el.y - h * 0.28 + Math.sin(a) * w * 0.24, 2.2, '#33415c');
      }
    }
    line(g, el.x, el.y - h * 0.28, el.x, el.y - h * 0.46, '#33415c', 2.6);
    line(g, el.x, el.y - h * 0.28, el.x + w * 0.2 * el.flip, el.y - h * 0.19, '#33415c', 2.6);
    if (el.variant === 2) box(g, el.x - w * 0.15, el.y - h * 0.04, w * 0.3, h * 0.15, el.c2);
    else box(g, el.x - w * 0.14, el.y - h * 0.02, w * 0.28, h * 0.16, '#ffe08a');
    box(g, el.x - w * 0.16, el.y + h * 0.18, w * 0.32, h * 0.32, el.c2);
  },
  lighthouse(g, el) {
    const w = el.s * 0.62; const h = el.s * 1.95;
    // Light beam sweeping the flip way.
    g.globalAlpha = 0.18;
    triangle(g, el.x, el.y - h * 0.58, el.x + el.s * 1.25 * el.flip, el.y - h * 0.8, el.x + el.s * 1.25 * el.flip, el.y - h * 0.36, '#ffd23f');
    g.globalAlpha = 1;
    poly(g, [[el.x - w * 0.62, el.y + h / 2], [el.x + w * 0.62, el.y + h / 2], [el.x + w * 0.4, el.y - h / 2], [el.x - w * 0.4, el.y - h / 2]], '#f6f0e0');
    const stripes = 2 + (el.variant === 2 ? 1 : 0);
    for (let i = 0; i < stripes; i++) {
      const y = el.y + h * 0.22 - i * h * 0.3;
      box(g, el.x - w * (0.56 - i * 0.05), y, w * (1.12 - i * 0.1), h * 0.16, el.c);
    }
    if (el.variant >= 1) box(g, el.x - w * 0.13, el.y + h * 0.3, w * 0.26, h * 0.2, el.c2); // door
    box(g, el.x - w * 0.36, el.y - h * 0.68, w * 0.72, h * 0.2, '#33415c');
    circle(g, el.x, el.y - h * 0.58, w * 0.22, '#ffd23f');
    triangle(g, el.x - w * 0.5, el.y - h * 0.68, el.x + w * 0.5, el.y - h * 0.68, el.x, el.y - h * 0.92, el.c2);
  },
  stall(g, el) {
    const w = el.s * 1.3; const h = el.s * 0.8;
    box(g, el.x - w / 2, el.y - h * 0.1, w, h * 0.62, '#a9714b');
    for (let i = 0; i < 5; i++) {
      box(g, el.x - w * 0.58 + i * w * 0.232, el.y - h * 0.72, w * 0.232, h * 0.34, i % 2 ? '#f6f0e0' : el.c);
    }
    line(g, el.x - w * 0.48, el.y - h * 0.38, el.x - w * 0.48, el.y + h * 0.52, '#6d4c41', 3.4);
    line(g, el.x + w * 0.48, el.y - h * 0.38, el.x + w * 0.48, el.y + h * 0.52, '#6d4c41', 3.4);
    const goods = 3 + el.variant;
    for (let i = 0; i < goods; i++) {
      circle(g, el.x - w * 0.36 + i * (w * 0.72 / Math.max(1, goods - 1)), el.y + h * 0.12, el.s * 0.12, i % 2 ? el.c2 : '#ffd23f');
    }
    triangle(g, el.x + w * 0.48 * el.flip, el.y - h * 0.72, el.x + w * 0.48 * el.flip, el.y - h * 0.44,
      el.x + w * 0.78 * el.flip, el.y - h * 0.58, el.c2);
  },
  tent(g, el) {
    triangle(g, el.x - el.s, el.y + el.s * 0.55, el.x + el.s, el.y + el.s * 0.55, el.x, el.y - el.s * 0.85, el.c);
    triangle(g, el.x - el.s * 0.34, el.y + el.s * 0.55, el.x + el.s * 0.34, el.y + el.s * 0.55, el.x, el.y - el.s * 0.18, '#3a2e2a');
    line(g, el.x - el.s * 0.82, el.y + el.s * 0.42, el.x + el.s * 0.82, el.y + el.s * 0.42, el.c2, 4);
    if (el.variant >= 1) { // bunting across the front
      for (let i = 0; i < 4 + el.variant; i++) {
        const t = i / (3 + el.variant);
        triangle(g, el.x - el.s * 0.7 + t * el.s * 1.4 - 6, el.y - el.s * 0.28 + Math.sin(t * Math.PI) * 7,
          el.x - el.s * 0.7 + t * el.s * 1.4 + 6, el.y - el.s * 0.28 + Math.sin(t * Math.PI) * 7,
          el.x - el.s * 0.7 + t * el.s * 1.4, el.y - el.s * 0.02 + Math.sin(t * Math.PI) * 7, i % 2 ? el.c2 : '#f6f0e0');
      }
    }
    line(g, el.x, el.y - el.s * 0.85, el.x, el.y - el.s * 1.25, '#6d4c41', 2.6);
    triangle(g, el.x, el.y - el.s * 1.25, el.x, el.y - el.s * 0.98, el.x + el.s * 0.46 * el.flip, el.y - el.s * 1.12, el.c2);
  },
  tree(g, el) {
    box(g, el.x - el.s * 0.09, el.y + el.s * 0.25, el.s * 0.18, el.s * 0.75, '#6d4c41');
    circle(g, el.x + el.s * 0.08 * el.flip, el.y - el.s * 0.35, el.s * 0.62, '#4e8a46');
    circle(g, el.x - el.s * 0.45, el.y - el.s * 0.05, el.s * 0.44, '#5d9c52');
    circle(g, el.x + el.s * 0.45, el.y - el.s * 0.05, el.s * 0.44, '#437a3e');
    const fruit = 4 + el.variant * 2;
    for (let i = 0; i < fruit; i++) {
      const a = i * 1.35 + el.variant;
      circle(g, el.x + Math.cos(a) * el.s * 0.44, el.y - el.s * 0.3 + Math.sin(a) * el.s * 0.36, el.s * 0.11, el.c);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.6;
      circle(g, el.x + Math.cos(a) * el.s * 0.58, el.y - el.s * 0.18 + Math.sin(a) * el.s * 0.3, el.s * 0.09, el.c2);
    }
  },
  pine(g, el) {
    box(g, el.x - el.s * 0.08, el.y + el.s * 0.55, el.s * 0.16, el.s * 0.45, '#5d4037');
    triangle(g, el.x - el.s * 0.62, el.y + el.s * 0.62, el.x + el.s * 0.62, el.y + el.s * 0.62, el.x, el.y - el.s * 0.1, '#2f5d3a');
    triangle(g, el.x - el.s * 0.5, el.y + el.s * 0.18, el.x + el.s * 0.5, el.y + el.s * 0.18, el.x, el.y - el.s * 0.55, '#386b44');
    triangle(g, el.x - el.s * 0.36, el.y - el.s * 0.22, el.x + el.s * 0.36, el.y - el.s * 0.22, el.x, el.y - el.s * 0.98, '#437a4e');
    const ornaments = 3 + el.variant * 2;
    for (let i = 0; i < ornaments; i++) {
      const t = i / Math.max(1, ornaments - 1);
      circle(g, el.x + Math.sin(i * 2.3 + el.variant) * el.s * 0.34 * el.flip,
        el.y + el.s * (0.42 - t * 0.95), el.s * 0.1, i % 2 ? el.c2 : el.c);
    }
    if (el.variant === 2) triangle(g, el.x - el.s * 0.2, el.y - el.s * 0.68, el.x + el.s * 0.2, el.y - el.s * 0.68, el.x, el.y - el.s * 1.0, '#ffffff');
    circle(g, el.x, el.y - el.s * 1.04, el.s * 0.11, el.c);
  },
  palm(g, el) {
    g.beginPath(); g.moveTo(el.x, el.y + el.s);
    g.quadraticCurveTo(el.x + el.s * 0.22 * el.flip, el.y, el.x + el.s * 0.42 * el.flip, el.y - el.s * 0.72);
    g.strokeStyle = '#8d6e63'; g.lineWidth = el.s * 0.14; g.stroke();
    const tx = el.x + el.s * 0.42 * el.flip; const ty = el.y - el.s * 0.72;
    const fronds = 5 + el.variant;
    for (let i = 0; i < fronds; i++) {
      const a = Math.PI * (0.06 + i * (0.88 / Math.max(1, fronds - 1)));
      g.beginPath(); g.moveTo(tx, ty);
      g.quadraticCurveTo(tx + Math.cos(a) * el.s * 0.7, ty - Math.sin(a) * el.s * 0.55,
        tx + Math.cos(a) * el.s * 1.05, ty - Math.sin(a) * el.s * 0.35 + el.s * 0.28);
      g.strokeStyle = '#4e8a46'; g.lineWidth = 4; g.stroke();
    }
    circle(g, tx - el.s * 0.14, ty + el.s * 0.14, el.s * 0.15, el.c);
    circle(g, tx + el.s * 0.13, ty + el.s * 0.18, el.s * 0.15, el.c);
    circle(g, tx, ty + el.s * 0.3, el.s * 0.13, el.c2);
  },
  cactus(g, el) {
    const w = el.s * 0.34;
    box(g, el.x - w / 2, el.y - el.s * 0.85, w, el.s * 1.7, '#4e8a46');
    circle(g, el.x, el.y - el.s * 0.85, w / 2, '#4e8a46');
    // Arms mirror with flip: the tall arm swaps sides.
    const tallSide = el.flip; const lowSide = -el.flip;
    box(g, el.x + tallSide * el.s * 0.32 - el.s * 0.1, el.y - el.s * 0.62, el.s * 0.2, el.s * 0.62, '#437a3e');
    box(g, el.x + Math.min(0, tallSide * el.s * 0.42), el.y - el.s * 0.62, el.s * 0.42, el.s * 0.18, '#437a3e');
    box(g, el.x + lowSide * el.s * 0.42 - el.s * 0.1, el.y - el.s * 0.34, el.s * 0.2, el.s * 0.5, '#437a3e');
    box(g, el.x + Math.min(0, lowSide * el.s * 0.52), el.y - el.s * 0.34, el.s * 0.52, el.s * 0.18, '#437a3e');
    const flowers = 1 + el.variant;
    for (let i = 0; i < flowers; i++) {
      circle(g, el.x + (i - (flowers - 1) / 2) * el.s * 0.24, el.y - el.s * 1.04, el.s * 0.14, el.c);
    }
    circle(g, el.x + tallSide * el.s * 0.42, el.y - el.s * 0.72, el.s * 0.11, el.c2);
    circle(g, el.x + lowSide * el.s * 0.52, el.y - el.s * 0.44, el.s * 0.11, el.c2);
  },
  lamp(g, el) {
    if (el.variant >= 1) { // light rays
      for (let i = 0; i < 4 + el.variant * 2; i++) {
        const a = (i / (4 + el.variant * 2)) * Math.PI * 2;
        line(g, el.x + Math.cos(a) * el.s * 0.34, el.y - el.s * 0.88 + Math.sin(a) * el.s * 0.34,
          el.x + Math.cos(a) * el.s * 0.52, el.y - el.s * 0.88 + Math.sin(a) * el.s * 0.52, el.c2, 3);
      }
    }
    line(g, el.x, el.y + el.s * 0.95, el.x, el.y - el.s * 0.72, '#33415c', 4.4);
    circle(g, el.x, el.y - el.s * 0.88, el.s * 0.36, 'rgba(255,210,63,0.35)');
    circle(g, el.x, el.y - el.s * 0.88, el.s * 0.21, el.c2);
    triangle(g, el.x - el.s * 0.32, el.y - el.s * 1.02, el.x + el.s * 0.32, el.y - el.s * 1.02, el.x, el.y - el.s * 1.32, el.c);
    triangle(g, el.x, el.y - el.s * 0.62, el.x, el.y - el.s * 0.36, el.x + el.s * 0.4 * el.flip, el.y - el.s * 0.5, el.c);
    box(g, el.x - el.s * 0.2, el.y + el.s * 0.95, el.s * 0.4, 5, '#33415c');
  },
  boat(g, el) {
    g.beginPath();
    g.moveTo(el.x - el.s * 0.95, el.y); g.lineTo(el.x + el.s * 0.95, el.y);
    g.lineTo(el.x + el.s * 0.62, el.y + el.s * 0.42); g.lineTo(el.x - el.s * 0.62, el.y + el.s * 0.42);
    g.closePath(); g.fillStyle = el.c; g.fill();
    line(g, el.x - el.s * 0.8, el.y + el.s * 0.16, el.x + el.s * 0.8, el.y + el.s * 0.16, el.c2, 4);
    line(g, el.x, el.y, el.x, el.y - el.s * 1.25, '#6d4c41', 3.6);
    triangle(g, el.x + 3 * el.flip, el.y - el.s * 1.22, el.x + 3 * el.flip, el.y - el.s * 0.12, el.x + el.s * 0.74 * el.flip, el.y - el.s * 0.12, '#f6f0e0');
    if (el.variant >= 1) { // sail stripe(s)
      for (let i = 0; i < el.variant; i++) {
        line(g, el.x + el.s * 0.1 * el.flip, el.y - el.s * (0.42 + i * 0.3),
          el.x + el.s * (0.52 - i * 0.16) * el.flip, el.y - el.s * (0.42 + i * 0.3), el.c, 5);
      }
    }
    triangle(g, el.x - 3 * el.flip, el.y - el.s * 1.05, el.x - 3 * el.flip, el.y - el.s * 0.12, el.x - el.s * 0.52 * el.flip, el.y - el.s * 0.12, el.c2);
    triangle(g, el.x, el.y - el.s * 1.25, el.x, el.y - el.s * 1.0, el.x + el.s * 0.4 * el.flip, el.y - el.s * 1.13, el.c);
  },
  flower(g, el) {
    line(g, el.x, el.y + el.s * 0.7, el.x + el.s * 0.08 * el.flip, el.y - el.s * 0.1, '#437a3e', 3);
    ellipse(g, el.x + el.s * 0.3 * el.flip, el.y + el.s * 0.34, el.s * 0.32, el.s * 0.15, '#5d9c52');
    // A ribbon bow on the stem, on the flip side.
    triangle(g, el.x, el.y + el.s * 0.52, el.x + el.s * 0.42 * el.flip, el.y + el.s * 0.36,
      el.x + el.s * 0.42 * el.flip, el.y + el.s * 0.68, el.c2);
    const petals = 5 + el.variant;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      circle(g, el.x + Math.cos(a) * el.s * 0.36, el.y - el.s * 0.3 + Math.sin(a) * el.s * 0.36, el.s * 0.27, el.c);
    }
    circle(g, el.x, el.y - el.s * 0.3, el.s * 0.26, el.c2);
    circle(g, el.x, el.y - el.s * 0.3, el.s * 0.12, '#ffd23f');
  },
  mushroom(g, el) {
    box(g, el.x - el.s * 0.2 + el.flip * 2, el.y - el.s * 0.05, el.s * 0.4, el.s * 0.62, '#f6f0e0');
    g.beginPath(); g.arc(el.x, el.y - el.s * 0.02, el.s * 0.68, Math.PI, 0); g.closePath();
    g.fillStyle = el.c; g.fill();
    const spots = 2 + el.variant * 2;
    for (let i = 0; i < spots; i++) {
      const a = Math.PI * (0.18 + (i / Math.max(1, spots - 1)) * 0.64);
      circle(g, el.x + Math.cos(a) * el.s * 0.44, el.y - el.s * 0.02 - Math.sin(a) * el.s * 0.42, el.s * 0.12, el.c2);
    }
    ellipse(g, el.x + el.s * 0.55 * el.flip, el.y + el.s * 0.52, el.s * 0.3, el.s * 0.13, '#5d9c52');
  },
  fence(g, el) {
    const posts = 4 + el.variant;
    for (let i = 0; i < posts; i++) {
      const x = el.x + (i - (posts - 1) / 2) * el.s * 0.36;
      box(g, x - 3.4, el.y - el.s * 0.42, 6.8, el.s * 0.92, '#a9714b');
      triangle(g, x - 3.4, el.y - el.s * 0.42, x + 3.4, el.y - el.s * 0.42, x, el.y - el.s * 0.6, el.c2);
    }
    box(g, el.x - el.s * 0.88, el.y - el.s * 0.2, el.s * 1.76, 6, el.c);
    box(g, el.x - el.s * 0.88, el.y + el.s * 0.18, el.s * 1.76, 6, el.c);
    // Hanging banner on the flip side, in c2.
    box(g, el.x + el.s * 0.52 * el.flip - el.s * 0.16, el.y - el.s * 0.16, el.s * 0.32, el.s * 0.44, el.c2);
    circle(g, el.x + el.s * 0.52 * el.flip, el.y + el.s * 0.06, el.s * 0.09, '#f6f0e0');
  },
  sign(g, el) {
    line(g, el.x, el.y + el.s * 0.8, el.x, el.y - el.s * 0.5, '#6d4c41', 4.6);
    const boards = el.variant === 2 ? 2 : 1;
    for (let b = 0; b < boards; b++) {
      const y = el.y - el.s * (0.95 - b * 0.58);
      const dir = b === 0 ? el.flip : -el.flip;
      box(g, el.x - el.s * 0.62, y, el.s * 1.24, el.s * 0.52, b === 0 ? el.c : el.c2);
      triangle(g, el.x + el.s * 0.62 * dir, y, el.x + el.s * 0.62 * dir, y + el.s * 0.52,
        el.x + el.s * 0.98 * dir, y + el.s * 0.26, b === 0 ? el.c : el.c2);
      line(g, el.x - el.s * 0.42, y + el.s * 0.26, el.x + el.s * 0.4, y + el.s * 0.26, b === 0 ? el.c2 : el.c, 4.5);
    }
    if (el.variant === 1) circle(g, el.x, el.y - el.s * 1.14, el.s * 0.16, el.c2);
  },
  lantern(g, el) {
    line(g, el.x, el.y - el.s * 1.05, el.x, el.y - el.s * 0.62, '#33415c', 2.4);
    ellipse(g, el.x, el.y, el.s * 0.54, el.s * 0.68, el.c);
    ellipse(g, el.x, el.y, el.s * 0.27, el.s * 0.68, el.c2);
    const ribs = 1 + el.variant;
    g.strokeStyle = 'rgba(38,32,64,0.4)'; g.lineWidth = 2;
    for (let i = 0; i < ribs; i++) {
      const offset = ribs === 1 ? 0 : (i - (ribs - 1) / 2) * el.s * 0.4;
      g.beginPath(); g.ellipse(el.x + offset, el.y, el.s * 0.16, el.s * 0.68, 0, 0, Math.PI * 2); g.stroke();
    }
    box(g, el.x - el.s * 0.3, el.y - el.s * 0.74, el.s * 0.6, 5, '#33415c');
    box(g, el.x - el.s * 0.3, el.y + el.s * 0.66, el.s * 0.6, 5, '#33415c');
    line(g, el.x, el.y + el.s * 0.72, el.x + el.s * 0.22 * el.flip, el.y + el.s * 1.06, el.c, 3.4);
    circle(g, el.x + el.s * 0.22 * el.flip, el.y + el.s * 1.1, el.s * 0.1, el.c2);
  },
  crate(g, el) {
    box(g, el.x - el.s * 0.55, el.y - el.s * 0.45, el.s * 1.1, el.s * 0.95, '#c08a4e');
    // Diagonal brace direction follows flip.
    line(g, el.x - el.s * 0.55 * el.flip, el.y - el.s * 0.45, el.x + el.s * 0.55 * el.flip, el.y + el.s * 0.5, '#8d5a33', 4);
    line(g, el.x - el.s * 0.55, el.y - el.s * 0.45, el.x + el.s * 0.55, el.y - el.s * 0.45, '#8d5a33', 3.4);
    const fruit = 2 + el.variant;
    for (let i = 0; i < fruit; i++) {
      const x = el.x + (i - (fruit - 1) / 2) * el.s * 0.34;
      circle(g, x, el.y - el.s * 0.6, el.s * 0.18, i % 2 ? el.c2 : el.c);
    }
    box(g, el.x - el.s * 0.2, el.y + el.s * 0.08, el.s * 0.4, el.s * 0.24, el.c2);
  },
  rock(g, el) {
    poly(g, [[el.x - el.s * 0.82, el.y + el.s * 0.42], [el.x - el.s * 0.46, el.y - el.s * 0.34],
      [el.x + el.s * 0.1, el.y - el.s * 0.6], [el.x + el.s * 0.74, el.y - el.s * 0.08],
      [el.x + el.s * 0.84, el.y + el.s * 0.42]], '#9aa5b1');
    line(g, el.x - el.s * 0.46 * el.flip, el.y - el.s * 0.34, el.x + el.s * 0.1 * el.flip, el.y + el.s * 0.4, '#7c8794', 2.8);
    ellipse(g, el.x - el.s * 0.3, el.y - el.s * 0.22, el.s * 0.34, el.s * 0.17, el.c); // moss cap
    const crystals = 1 + el.variant;
    for (let i = 0; i < crystals; i++) {
      const x = el.x + el.s * 0.4 * el.flip + i * el.s * 0.24 * el.flip;
      triangle(g, x - el.s * 0.17, el.y + el.s * 0.44, x + el.s * 0.17, el.y + el.s * 0.44,
        x, el.y - el.s * (0.34 + i * 0.18), el.c2);
    }
  },
  snowman(g, el) {
    circle(g, el.x, el.y + el.s * 0.42, el.s * 0.58, '#ffffff');
    circle(g, el.x, el.y - el.s * 0.42, el.s * 0.4, '#ffffff');
    circle(g, el.x - el.s * 0.13, el.y - el.s * 0.52, 2.8, '#33415c');
    circle(g, el.x + el.s * 0.13, el.y - el.s * 0.52, 2.8, '#33415c');
    triangle(g, el.x, el.y - el.s * 0.44, el.x, el.y - el.s * 0.3, el.x + el.s * 0.46 * el.flip, el.y - el.s * 0.37, '#f28c28');
    box(g, el.x - el.s * 0.4, el.y - el.s * 0.18, el.s * 0.8, el.s * 0.26, el.c);
    box(g, el.x + el.s * 0.2 * el.flip - el.s * 0.11, el.y + el.s * 0.02, el.s * 0.22, el.s * 0.5, el.c);
    line(g, el.x - el.s * 0.5, el.y + el.s * 0.2, el.x - el.s * 0.95, el.y - el.s * 0.28, '#6d4c41', 3.4);
    line(g, el.x + el.s * 0.5, el.y + el.s * 0.2, el.x + el.s * 0.95, el.y - el.s * 0.1, '#6d4c41', 3.4);
    circle(g, el.x, el.y + el.s * 0.36, el.s * 0.09, el.c2);
    circle(g, el.x, el.y + el.s * 0.62, el.s * 0.09, el.c2);
    // Variant headwear: 0 bare, 1 top hat, 2 earmuffs.
    if (el.variant === 1) {
      box(g, el.x - el.s * 0.42, el.y - el.s * 0.86, el.s * 0.84, 5, '#33415c');
      box(g, el.x - el.s * 0.28, el.y - el.s * 1.3, el.s * 0.56, el.s * 0.46, '#33415c');
      box(g, el.x - el.s * 0.28, el.y - el.s * 0.98, el.s * 0.56, el.s * 0.14, el.c2);
    } else if (el.variant === 2) {
      g.beginPath(); g.arc(el.x, el.y - el.s * 0.48, el.s * 0.42, Math.PI, 0);
      g.strokeStyle = el.c2; g.lineWidth = 4; g.stroke();
      circle(g, el.x - el.s * 0.42, el.y - el.s * 0.44, el.s * 0.16, el.c2);
      circle(g, el.x + el.s * 0.42, el.y - el.s * 0.44, el.s * 0.16, el.c2);
    }
  },
  tuft(g, el) {
    g.strokeStyle = el.c; g.globalAlpha = 0.75; g.lineWidth = 2.2; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(el.x + i * 3.4, el.y + el.s * 0.5);
      g.quadraticCurveTo(el.x + i * 5, el.y, el.x + i * 6.4 * el.flip, el.y - el.s * 0.55); g.stroke();
    }
    g.globalAlpha = 1;
    circle(g, el.x, el.y - el.s * 0.5, 2.4, el.c2);
  },
};

const SKY_KINDS = new Set(['sun', 'moon', 'cloud', 'star', 'bird', 'kite', 'balloon']);

export function paintElement(g, element, scene) {
  const painter = PAINTERS[element.kind];
  if (painter) painter(g, element, scene);
}

export function paintScenePanel(g, scene, elements, width, height) {
  paintBackdrop(g, scene, width, height);
  const sorted = [...elements].sort((a, b) => a.y - b.y);
  for (const element of sorted) {
    // Grounding shadow so foreground props sit on the scene, not float.
    if (!SKY_KINDS.has(element.kind)) {
      ellipse(g, element.x, element.y + element.s * 0.62, element.s * 0.58, element.s * 0.14, 'rgba(38,32,64,0.18)');
    }
    paintElement(g, element, scene);
  }
}
