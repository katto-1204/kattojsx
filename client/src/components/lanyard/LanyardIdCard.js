/**
 * LanyardIdCard — Interactive 3D Die-Cut ID Card + Clear Polycarbonate Case +
 * Tactical Black-Chrome Carabiner + Dual Woven Satin Lanyard Strap with Verlet Physics.
 *
 * Dependency: Three.js (r128 through r170+ compatible; zero GSAP required)
 */

/* Canonical die-cut badge silhouette (normalized [u, v] in 0..1, clockwise) */
export const CARD_POLY = [
  [0.155, 0.000],
  [0.505, 0.000],
  [0.580, 0.056],
  [0.935, 0.056],
  [1.000, 0.105],
  [1.000, 0.850],
  [0.838, 0.980],
  [0.625, 0.980],
  [0.595, 1.000],
  [0.505, 1.000],
  [0.475, 0.976],
  [0.062, 0.976],
  [0.000, 0.928],
  [0.000, 0.308],
  [0.036, 0.275],
  [0.036, 0.242],
  [0.018, 0.225],
  [0.018, 0.065],
  [0.072, 0.016],
  [0.132, 0.016]
];

const WIN_POLY = [
  [86, 224], [142, 166], [938, 166], [994, 224],
  [994, 822], [938, 884], [142, 884], [86, 822]
];

export const DEFAULT_CARD = {
  name: 'ALEX RIVERA',
  badge: 'ITS CREATIVES',
  header: 'YEAR END PARTY',
  year: '2026',
  clueLabel: 'CLUE // ABOUT ME',
  bio: 'Building interactive 3D experiences, design systems, and kinetic motion.',
  metaLeftLabel: 'ROLE',
  metaLeftValue: 'Creative Dev',
  metaRightLabel: 'BADGE ID',
  metaRightValue: 'ID-0426',
  accentPrimary: '#E60012',
  accentSecondary: '#B8000E',
  accentDark: '#6E0008',
  accentGlow: '#FF2A1F',
  edgeColor: '#D5AA65',
  /* Front image options */
  logoImage: null,       // HTMLImageElement or null
  imageMode: 'logo',     // 'logo' (contain) | 'avatar' (circular portrait) | 'cover' (full bleed window)
  imageScale: 1.0,       // 0.5 .. 2.0
  imageOffsetY: 0,       // -120 .. 120 px
  logoFallbackText: 'YEAR END 2026',
  /* Back face options */
  backHeaderLeft: 'OFFICIAL PASS',
  backIdCode: 'ID // 2026',
  backPill: 'SECRET SANTA',
  backTitle: 'YEAR END PARTY',
  backSubtitle: 'CREATIVES × MEDIA TEAM  •  2026',
  backEdition: 'EDITION // 01',
  backEmblemTop: 'ITS CREATIVES',
  backEmblemBottom: 'CETSO MEDIA',
  backTopImage: null,
  backBottomImage: null
};

export const DEFAULT_LANYARD = {
  label: 'ITS CREATIVES',
  lines: ['YEAR END', 'SECRET SANTA', 'PARTY 2026'],
  stamp: '2026 — ITS × CETSO',
  accentPrimary: '#FF1F3D',
  accentSecondary: '#B8001D',
  carabinerBrand: 'ITS × CETSO',
  carabinerCode: '2026',
  carabinerTag: 'YEP',
  carabinerFinish: 'black-chrome' // 'black-chrome' | 'titanium' | 'gold'
};

/* ---------- Canvas 2D Helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function seedRng(n) {
  let s = Math.max(1, Math.floor(n) % 2147483647);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function polyPath(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

function starPath(g, x, y, R, r, n, rot = -Math.PI / 2) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const rad = i % 2 ? r : R;
    g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  g.closePath();
}

function linGrad(g, x0, y0, x1, y1, stops) {
  const l = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => l.addColorStop(i / Math.max(1, stops.length - 1), c));
  return l;
}

function radGrad(g, x, y, r0, r1, stops) {
  const l = g.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach((c, i) => l.addColorStop(i / Math.max(1, stops.length - 1), c));
  return l;
}

function withShadow(g, blur, offsetY, fn) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,.45)';
  g.shadowBlur = blur;
  g.shadowOffsetY = offsetY;
  fn();
  g.restore();
}

function drawText(g, font, str, x, y, size, weight, color, align = 'left', maxWidth) {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = color;
  g.textAlign = align;
  if (maxWidth) g.fillText(str, x, y, maxWidth);
  else g.fillText(str, x, y);
}

function fitFontSize(g, font, str, maxW, maxSz, minSz, weight) {
  let z = maxSz;
  g.font = `${weight} ${z}px ${font}`;
  while (z > minSz && g.measureText(str).width > maxW) {
    z -= 2;
    g.font = `${weight} ${z}px ${font}`;
  }
  return z;
}

function wrapLines(g, str, maxW) {
  const words = [];
  for (let w of String(str || '').split(/\s+/)) {
    if (!w) continue;
    while (g.measureText(w).width > maxW) {
      let i = w.length;
      while (i > 1 && g.measureText(w.slice(0, i)).width > maxW) i--;
      words.push(w.slice(0, i));
      w = w.slice(i);
    }
    words.push(w);
  }
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (cur && g.measureText(next).width > maxW) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

export function traceCardPath(g, w, h, pad = 0, rad = 14, mirror = false) {
  const pts = CARD_POLY.map(([u, v]) => [
    pad + (mirror ? 1 - u : u) * (w - pad * 2),
    pad + v * (h - pad * 2)
  ]);
  const n = pts.length;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
    const r = Math.min(rad, d1 * 0.35, d2 * 0.35);
    const ax = p1[0] - ((p1[0] - p0[0]) / d1) * r;
    const ay = p1[1] - ((p1[1] - p0[1]) / d1) * r;
    const bx = p1[0] + ((p2[0] - p1[0]) / d2) * r;
    const by = p1[1] + ((p2[1] - p1[1]) / d2) * r;
    if (i === 0) g.moveTo(ax, ay);
    else g.lineTo(ax, ay);
    g.quadraticCurveTo(p1[0], p1[1], bx, by);
  }
  g.closePath();
}

export function drawIdCardFront(g, card, font) {
  const c = { ...DEFAULT_CARD, ...card };
  const R = seedRng(17);
  g.clearRect(0, 0, 1080, 1440);
  g.save();
  traceCardPath(g, 1080, 1440, 0, 14, false);
  g.clip();

  /* Obsidian chassis */
  g.fillStyle = linGrad(g, 0, 0, 1080, 1440, ['#14151A', '#0A0B0E', '#121318']);
  g.fillRect(0, 0, 1080, 1440);

  /* Ambient stepped kinetic bars */
  [
    [0, 0, 1080, 180, c.accentPrimary, '#0A0B0E'],
    [0, 820, 1080, 130, '#0A0B0E', c.accentSecondary]
  ].forEach(([x, y, w, h, cA, cB]) => {
    g.fillStyle = linGrad(g, x, y, x + w, y + h, [cA, cB]);
    g.globalAlpha = 0.32;
    g.fillRect(x, y, w, h);
    g.globalAlpha = 1;
  });

  /* Subtle diagonal carbon lines */
  g.strokeStyle = 'rgba(255,255,255,.045)';
  g.lineWidth = 2;
  for (let x = -1440; x < 1080; x += 22) {
    g.beginPath(); g.moveTo(x, 1440); g.lineTo(x + 1440, 0); g.stroke();
  }

  /* Top-left vibrant die-cut accent tab */
  g.fillStyle = linGrad(g, 0, 0, 180, 320, [c.accentGlow, c.accentPrimary, c.accentSecondary]);
  polyPath(g, [[0, 0], [176, 0], [176, 36], [96, 118], [52, 118], [52, 340], [0, 385]]);
  g.fill();

  /* Centerpiece chamfered artwork window */
  withShadow(g, 36, 16, () => { g.fillStyle = '#000'; polyPath(g, WIN_POLY); g.fill(); });
  g.save();
  polyPath(g, WIN_POLY);
  g.clip();

  g.fillStyle = radGrad(g, 540, 520, 40, 640, [c.accentPrimary, c.accentSecondary, c.accentDark, '#0A0A0D']);
  g.fillRect(0, 120, 1080, 800);

  /* Tapered sunburst rays */
  const cx = 540, cy = 525;
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    const gr = g.createLinearGradient(cx, cy, cx + Math.cos(a) * 620, cy + Math.sin(a) * 620);
    gr.addColorStop(0, 'rgba(255,255,255,.12)');
    gr.addColorStop(0.55, 'rgba(255,255,255,.03)');
    gr.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = gr;
    polyPath(g, [
      [cx, cy],
      [cx + Math.cos(a - 0.038) * 700, cy + Math.sin(a - 0.038) * 700],
      [cx + Math.cos(a + 0.038) * 700, cy + Math.sin(a + 0.038) * 700]
    ]);
    g.fill();
  }

  /* Tech grid */
  g.strokeStyle = 'rgba(255,255,255,.055)';
  g.lineWidth = 1.5;
  for (let x = 120; x < 1000; x += 68) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 890); g.stroke(); }
  for (let y = 200; y < 880; y += 68) { g.beginPath(); g.moveTo(80, y); g.lineTo(1000, y); g.stroke(); }

  /* Focused spotlight */
  g.fillStyle = radGrad(g, 540, 525, 16, 330, ['rgba(255,255,255,.18)', 'rgba(255,140,100,.08)', 'rgba(255,255,255,0)']);
  g.beginPath(); g.arc(540, 525, 330, 0, Math.PI * 2); g.fill();

  /* Center Logo / Portrait / Full-Window Cover Photo */
  const img = c.logoImage;
  const scale = clamp(Number(c.imageScale) || 1, 0.4, 2.5);
  const offY = clamp(Number(c.imageOffsetY) || 0, -200, 200);

  if (img && img.complete && img.naturalWidth) {
    const ratio = img.naturalWidth / img.naturalHeight;
    if (c.imageMode === 'cover') {
      const winW = 908, winH = 718;
      let dw, dh;
      if (ratio > winW / winH) { dh = winH * scale; dw = dh * ratio; }
      else { dw = winW * scale; dh = dw / ratio; }
      g.drawImage(img, 540 - dw / 2, 525 + offY - dh / 2, dw, dh);
      /* Subtle bottom gradient for crisp contrast */
      g.fillStyle = linGrad(g, 0, 560, 0, 884, ['rgba(0,0,0,0)', 'rgba(0,0,0,.48)']);
      g.fillRect(86, 560, 908, 330);
    } else if (c.imageMode === 'avatar') {
      const r = 242;
      withShadow(g, 34, 14, () => {
        g.fillStyle = '#0D0E12';
        g.beginPath(); g.arc(540, 525, r + 10, 0, Math.PI * 2); g.fill();
      });
      g.save();
      g.beginPath(); g.arc(540, 525, r, 0, Math.PI * 2); g.clip();
      const box = r * 2 * scale;
      const dw = ratio >= 1 ? box * ratio : box;
      const dh = ratio >= 1 ? box : box / ratio;
      g.drawImage(img, 540 - dw / 2, 525 + offY - dh / 2, dw, dh);
      g.restore();
      /* Metallic ring frame around avatar */
      g.strokeStyle = linGrad(g, 300, 285, 780, 765, ['#FFF2CC', c.accentGlow, '#EBCB85', c.accentPrimary]);
      g.lineWidth = 10;
      g.beginPath(); g.arc(540, 525, r + 4, 0, Math.PI * 2); g.stroke();
    } else {
      /* 'logo' contain mode */
      const maxS = 620 * scale;
      const dw = ratio >= 1 ? maxS : maxS * ratio;
      const dh = ratio >= 1 ? maxS / ratio : maxS;
      g.save();
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 32; g.shadowOffsetY = 12;
      g.drawImage(img, 540 - dw / 2, 525 + offY - dh / 2, dw, dh);
      g.restore();
    }
  } else {
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.24)'; g.lineWidth = 4;
    g.beginPath(); g.arc(540, 515, 210, 0, Math.PI * 2); g.stroke();
    g.setLineDash([12, 12]);
    g.beginPath(); g.arc(540, 515, 248, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    withShadow(g, 24, 10, () => {
      g.fillStyle = linGrad(g, 410, 385, 670, 645, ['#FFF6DC', '#F0CF8A', '#C8923E']);
      starPath(g, 540, 500, 128, 48, 4); g.fill();
    });
    const ini = (c.name || 'ID').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    drawText(g, font, ini, 540, 524, 72, 800, '#0D0E12', 'center');
    drawText(g, font, c.logoFallbackText || c.year, 540, 725, 34, 800, 'rgba(255,250,235,.88)', 'center');
    g.restore();
  }

  /* Tech crosshair + micro-barcode ticks */
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.5;
  g.beginPath();
  g.arc(540, 212, 14, 0, Math.PI * 2);
  g.moveTo(516, 212); g.lineTo(564, 212);
  g.moveTo(540, 188); g.lineTo(540, 236);
  g.stroke();
  for (let y = 370; y < 680; y += 9) {
    g.fillStyle = `rgba(255,255,255,${y % 27 === 0 ? 0.55 : 0.22})`;
    g.fillRect(952, y, 22, y % 18 === 0 ? 4 : 2);
  }
  for (let i = 0; i < 36; i++) {
    const x = 115 + R() * 830, y = 195 + R() * 640, r = 1.5 + R() * R() * 4.5;
    g.fillStyle = `rgba(255,252,240,${0.28 + R() * 0.6})`;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  [[155, 240, 15], [910, 250, 17], [155, 795, 14], [910, 790, 15]].forEach(([x, y, r]) => {
    g.fillStyle = 'rgba(255,250,235,.9)';
    starPath(g, x, y, r, r * 0.3, 4); g.fill();
  });

  g.fillStyle = radGrad(g, 540, 520, 360, 640, ['rgba(0,0,0,0)', 'rgba(0,0,0,.38)']);
  g.fillRect(0, 140, 1080, 780);
  g.restore();

  /* Metallic inner window frame */
  g.lineJoin = 'round';
  polyPath(g, WIN_POLY);
  g.strokeStyle = linGrad(g, 86, 166, 994, 884, [c.accentGlow, '#FFF2CC', c.accentPrimary, '#EBCB85', c.accentSecondary]);
  g.lineWidth = 8;
  g.stroke();

  /* Top header metadata */
  drawText(g, font, (c.header || '').toUpperCase(), 112, 132, 32, 800, '#FFFFFF');
  g.fillStyle = c.accentPrimary; starPath(g, 958, 122, 20, 7, 4); g.fill();

  /* Lower Identity Deck */
  withShadow(g, 30, -8, () => {
    g.fillStyle = linGrad(g, 0, 880, 1080, 1440, ['#1A1C22', '#0D0E12']);
    polyPath(g, [[0, 922], [1080, 862], [1080, 1440], [0, 1440]]);
    g.fill();
  });

  g.strokeStyle = linGrad(g, 0, 922, 1080, 862, [c.accentPrimary, c.accentGlow, c.accentPrimary]);
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, 922); g.lineTo(1080, 862); g.stroke();

  /* Name + Slanted Team Ribbon */
  const nameSz = fitFontSize(g, font, c.name || 'NAME', 490, 118, 44, 800);
  withShadow(g, 16, 6, () => drawText(g, font, c.name || 'NAME', 78, 1054, nameSz, 800, '#FFFFFF', 'left', 500));

  const ribbonPoly = [[620, 984], [1006, 984], [984, 1056], [598, 1056]];
  withShadow(g, 14, 6, () => {
    g.fillStyle = linGrad(g, 598, 984, 1006, 1056, [c.accentPrimary, c.accentSecondary]);
    polyPath(g, ribbonPoly); g.fill();
  });
  g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 2; polyPath(g, ribbonPoly); g.stroke();
  const badgeUpper = (c.badge || '').toUpperCase();
  drawText(g, font, badgeUpper, 804, 1030, fitFontSize(g, font, badgeUpper, 340, 26, 17, 800), 800, '#FFFFFF', 'center', 348);

  /* Bottom-right chamfered accent corner */
  g.fillStyle = linGrad(g, 790, 1096, 1080, 1440, [c.accentGlow, c.accentPrimary, c.accentSecondary]);
  polyPath(g, [[838, 1104], [1080, 1104], [1080, 1440], [728, 1440]]); g.fill();
  drawText(g, font, c.year || '2026', 926, 1206, 38, 800, '#FFFFFF', 'center');
  g.fillStyle = '#FFFFFF'; starPath(g, 926, 1262, 28, 10, 4); g.fill();

  /* Frosted editorial bio/details panel */
  const fb = [[76, 1104], [818, 1104], [818, 1272], [744, 1354], [76, 1354]];
  const fbIn = [[88, 1116], [806, 1116], [806, 1266], [738, 1342], [88, 1342]];
  withShadow(g, 20, 8, () => {
    g.fillStyle = linGrad(g, 76, 1104, 818, 1354, ['#FAF9F5', '#ECE9E1']);
    polyPath(g, fb); g.fill();
  });
  g.save(); polyPath(g, fb); g.clip();
  for (let i = 0; i < 420; i++) {
    g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.45)';
    g.fillRect(80 + R() * 734, 1108 + R() * 242, 2, 2);
  }
  g.restore();
  g.strokeStyle = 'rgba(20,24,22,.14)'; g.lineWidth = 2.5; polyPath(g, fbIn); g.stroke();

  const hasExtra = !!(c.metaLeftValue || c.metaRightValue);
  g.fillStyle = c.accentPrimary;
  roundRectPath(g, 106, 1134, 7, hasExtra ? 102 : 186, 4); g.fill();
  drawText(g, font, (c.clueLabel || 'ABOUT').toUpperCase(), 128, 1152, 16, 800, '#747882', 'left');

  const maxH = hasExtra ? 82 : 148;
  let lines = [], sz = hasExtra ? 34 : 40;
  for (; sz >= 20; sz -= 2) {
    g.font = `700 ${sz}px ${font}`;
    lines = wrapLines(g, c.bio || '', 646);
    if (lines.length * sz * 1.2 <= maxH) break;
  }
  const lh = sz * 1.2;
  const maxLines = Math.max(1, Math.floor(maxH / lh));
  const used = Math.min(maxLines, lines.length);
  const blockCenterY = hasExtra ? 1196 : 1244;
  const topY = blockCenterY - (used * lh) / 2 + sz * 0.88;
  lines.slice(0, maxLines).forEach((line, i) => {
    const suffix = i === maxLines - 1 && lines.length > maxLines ? '…' : '';
    drawText(g, font, line + suffix, 128, topY + i * lh, sz, 700, '#14151A', 'left', 652);
  });

  if (hasExtra) {
    g.strokeStyle = 'rgba(20,24,22,.14)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(106, 1254); g.lineTo(786, 1254); g.stroke();
    g.beginPath(); g.moveTo(474, 1268); g.lineTo(474, 1328); g.stroke();

    drawText(g, font, (c.metaLeftLabel || 'ROLE').toUpperCase(), 106, 1280, 14, 800, c.accentSecondary, 'left');
    drawText(g, font, c.metaLeftValue || '—', 106, 1314, fitFontSize(g, font, c.metaLeftValue || '—', 348, 24, 16, 800), 800, '#14151A', 'left', 352);

    drawText(g, font, (c.metaRightLabel || 'ID').toUpperCase(), 494, 1280, 14, 800, c.accentSecondary, 'left');
    drawText(g, font, c.metaRightValue || '—', 494, 1314, fitFontSize(g, font, c.metaRightValue || '—', 232, 24, 16, 800), 800, '#14151A', 'left', 236);
  }

  g.fillStyle = linGrad(g, 0, 0, 1080, 1440, ['rgba(255,255,255,.09)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.1)']);
  g.fillRect(0, 0, 1080, 1440);
  g.restore();

  /* Metallic outer trim frame */
  g.save();
  traceCardPath(g, 1080, 1440, 0, 14, false); g.clip();
  g.strokeStyle = linGrad(g, 0, 0, 1080, 1440, [c.accentPrimary, '#FFF0C4', c.accentGlow, '#D5AA65', c.accentPrimary]);
  g.lineWidth = 24;
  traceCardPath(g, 1080, 1440, 1, 14, false); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 2.5;
  traceCardPath(g, 1080, 1440, 22, 11, false); g.stroke();
  g.restore();
}

export function drawIdCardBack(g, card, font) {
  const c = { ...DEFAULT_CARD, ...card };
  g.clearRect(0, 0, 1080, 1440);
  g.save();
  traceCardPath(g, 1080, 1440, 0, 14, true); g.clip();

  g.fillStyle = linGrad(g, 0, 0, 1080, 1440, ['#13151B', '#090A0D', '#0E1015']);
  g.fillRect(0, 0, 1080, 1440);

  g.fillStyle = 'rgba(255,255,255,.075)';
  for (let y = 120; y < 1340; y += 42) {
    for (let x = 70; x < 1020; x += 42) g.fillRect(x, y, 3, 3);
  }

  g.fillStyle = radGrad(g, 240, 420, 20, 460, [c.accentPrimary + '42', 'rgba(0,0,0,0)']);
  g.fillRect(0, 0, 1080, 1440);
  g.fillStyle = radGrad(g, 840, 960, 20, 460, [c.accentGlow + '38', 'rgba(0,0,0,0)']);
  g.fillRect(0, 0, 1080, 1440);

  g.fillStyle = linGrad(g, 900, 0, 1080, 360, [c.accentPrimary, c.accentGlow]);
  polyPath(g, [[904, 0], [1080, 0], [1080, 380], [1028, 336], [1028, 118], [984, 118], [904, 36]]);
  g.fill();

  drawText(g, font, (c.backHeaderLeft || 'OFFICIAL PASS').toUpperCase(), 94, 152, 24, 800, 'rgba(255,255,255,.55)');
  drawText(g, font, c.backIdCode || 'ID // 2026', 94, 188, 28, 800, '#FFFFFF');
  g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(540, 162, 16, 0, Math.PI * 2); g.moveTo(512, 162); g.lineTo(568, 162); g.moveTo(540, 134); g.lineTo(540, 190); g.stroke();

  g.fillStyle = 'rgba(255,255,255,.1)'; roundRectPath(g, 738, 136, 212, 46, 23); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.24)'; g.lineWidth = 2; roundRectPath(g, 738, 136, 212, 46, 23); g.stroke();
  drawText(g, font, (c.backPill || 'ALL ACCESS').toUpperCase(), 844, 167, 20, 800, '#FFFFFF', 'center', 190);

  const box = [[86, 290], [148, 230], [932, 230], [994, 290], [994, 1024], [932, 1084], [148, 1084], [86, 1024]];
  withShadow(g, 34, 14, () => {
    g.fillStyle = linGrad(g, 86, 230, 994, 1084, ['rgba(24,26,34,.92)', 'rgba(11,12,16,.96)']);
    polyPath(g, box); g.fill();
  });
  g.save(); polyPath(g, box); g.clip();

  g.fillStyle = linGrad(g, 86, 230, 994, 1084, ['rgba(255,255,255,.08)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,0)']);
  g.fillRect(86, 230, 908, 854);

  /* Upper half */
  g.fillStyle = radGrad(g, 540, 445, 10, 290, [c.accentPrimary + '55', 'rgba(0,0,0,0)']);
  g.fillRect(86, 230, 908, 430);
  if (c.backTopImage && c.backTopImage.complete && c.backTopImage.naturalWidth) {
    const ratio = c.backTopImage.naturalWidth / c.backTopImage.naturalHeight;
    const maxS = 340, dw = ratio >= 1 ? maxS : maxS * ratio, dh = ratio >= 1 ? maxS / ratio : maxS;
    g.drawImage(c.backTopImage, 540 - dw / 2, 445 - dh / 2, dw, dh);
  } else {
    drawText(g, font, (c.backEmblemTop || 'ITS CREATIVES').toUpperCase(), 540, 465, 56, 800, '#FFFFFF', 'center', 760);
  }

  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(156, 658); g.lineTo(476, 658); g.moveTo(604, 658); g.lineTo(924, 658); g.stroke();
  g.fillStyle = linGrad(g, 502, 620, 578, 696, [c.accentPrimary, c.accentGlow]);
  g.beginPath(); g.arc(540, 658, 36, 0, Math.PI * 2); g.fill();
  drawText(g, font, '×', 540, 673, 46, 800, '#FFFFFF', 'center');

  /* Lower half */
  g.fillStyle = radGrad(g, 540, 872, 10, 290, [c.accentGlow + '4A', 'rgba(0,0,0,0)']);
  g.fillRect(86, 658, 908, 426);
  if (c.backBottomImage && c.backBottomImage.complete && c.backBottomImage.naturalWidth) {
    const ratio = c.backBottomImage.naturalWidth / c.backBottomImage.naturalHeight;
    const maxS = 340, dw = ratio >= 1 ? maxS : maxS * ratio, dh = ratio >= 1 ? maxS / ratio : maxS;
    g.drawImage(c.backBottomImage, 540 - dw / 2, 872 - dh / 2, dw, dh);
  } else {
    drawText(g, font, (c.backEmblemBottom || 'CETSO MEDIA').toUpperCase(), 540, 888, 52, 800, '#FFFFFF', 'center', 760);
  }

  for (let y = 340; y < 980; y += 14) {
    g.fillStyle = `rgba(255,255,255,${y % 42 === 0 ? 0.35 : 0.12})`;
    g.fillRect(108, y, 16, 2); g.fillRect(956, y, 16, 2);
  }
  g.restore();

  g.lineJoin = 'round'; polyPath(g, box);
  g.strokeStyle = linGrad(g, 86, 230, 994, 1084, [c.accentPrimary, 'rgba(255,255,255,.55)', c.accentGlow]);
  g.lineWidth = 4; g.stroke();

  g.save(); polyPath(g, [[0, 1140], [230, 1140], [320, 1440], [0, 1440]]); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 9;
  for (let k = -240; k < 460; k += 24) { g.beginPath(); g.moveTo(k, 1130); g.lineTo(k + 320, 1450); g.stroke(); }
  g.restore();

  drawText(g, font, (c.backTitle || 'YEAR END PARTY').toUpperCase(), 330, 1188, 42, 800, '#FFFFFF', 'left', 460);
  drawText(g, font, c.backSubtitle || '', 330, 1230, 22, 700, 'rgba(255,255,255,.58)', 'left', 640);
  for (let x = 330; x < 986; x += 11) {
    g.fillStyle = `rgba(255,255,255,${x % 33 === 0 ? 0.72 : x % 22 === 0 ? 0.45 : 0.2})`;
    g.fillRect(x, 1266, x % 33 === 0 ? 5 : 2.5, 58);
  }
  drawText(g, font, c.backEdition || 'EDITION // 01', 986, 1188, 22, 800, 'rgba(255,255,255,.5)', 'right');
  g.restore();

  g.save();
  traceCardPath(g, 1080, 1440, 0, 14, true); g.clip();
  g.strokeStyle = linGrad(g, 0, 0, 1080, 1440, ['#E8ECF2', '#4A4E58', '#FFFFFF', '#2A2D36', '#D8DEE8']);
  g.lineWidth = 22; traceCardPath(g, 1080, 1440, 1, 14, true); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.26)'; g.lineWidth = 2; traceCardPath(g, 1080, 1440, 22, 11, true); g.stroke();
  g.restore();
}

function applyPolycottonWeave(g, W, H, stitchColor) {
  g.save();
  g.strokeStyle = 'rgba(255,255,255,0.038)';
  g.lineWidth = 1.5;
  for (let x = -H; x < W; x += 6) {
    g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,0.045)';
  for (let y = 0; y < H; y += 5) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  if (stitchColor) {
    g.strokeStyle = stitchColor;
    g.lineWidth = 2;
    g.setLineDash([10, 7]);
    g.beginPath();
    g.moveTo(0, 7); g.lineTo(W, 7);
    g.moveTo(0, H - 7); g.lineTo(W, H - 7);
    g.stroke();
  }
  g.restore();
}

export function drawStrapTexture(g, lanyard, font, side = 'both') {
  const l = { ...DEFAULT_LANYARD, ...lanyard };
  const style = l.style || 'collegiate';
  const c1 = l.accentPrimary || '#E60012';
  const c2 = l.accentSecondary || '#7F1D1D';
  const isMono = /^#(18181b|09090b|000000|111111|27272a|f4f4f5|ffffff)$/i.test(c1.trim());
  const ink = '#0B0C10';
  const cream = isMono ? '#F4F4F5' : '#FBF5E8';
  const gold = isMono ? '#D4D4D8' : '#E7BC58';
  const goldSoft = isMono ? 'rgba(228,228,231,0.34)' : 'rgba(231,188,88,0.42)';
  const W = 1536;
  const H = 192;

  /* Curated multi-font stacks per strap design */
  const serifFont = '"Brier", Georgia, "Times New Roman", serif';
  const scriptFont = '"Dancing Script", Georgia, cursive';
  const racingFont = '"Racing Sans One", "Brier", Impact, sans-serif';
  const syneFont = '"Syne", "Manrope", sans-serif';
  const editorialSerif = '"Instrument Serif", Georgia, serif';
  const orbitronFont = '"Orbitron", "JetBrains Mono", monospace';
  const antonFont = '"Anton", Impact, sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, monospace';
  const sansFont = '"Manrope", system-ui, sans-serif';

  /* ==================== STYLE 07: HCDC CLASSIC (Holy Cross of Davao / Ex Fide Ad Veritatem) ==================== */
  if (style === 'hcdc') {
    /* Rich portfolio Deep Red matching ACCENT_THEMES.red (#b91c1c) + crisp Royal Blue borders */
    const hcdcRed = '#b91c1c';
    const hcdcBlue = '#254edb';
    const borderH = 18;
    const hcdcFont = '"Manrope", "Arial Black", Helvetica, Arial, sans-serif';

    /* Deep Red HCDC fabric base */
    g.fillStyle = hcdcRed;
    g.fillRect(0, 0, W, H);

    /* Signature Royal Blue top & bottom selvedge borders */
    g.fillStyle = hcdcBlue;
    g.fillRect(0, 0, W, borderH);
    g.fillRect(0, H - borderH, W, borderH);

    /* Subtle vintage printed polycotton speckle & woven grain */
    const rng = seedRng(1951);
    g.save();
    for (let i = 0; i < 1600; i++) {
      const px = rng() * W;
      const py = rng() * H;
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(20,6,6,0.075)';
      g.fillRect(px, py, 2 + rng() * 2, 1.5);
    }
    g.restore();

    /* Single centered bold uppercase WHITE text block with crisp dark outline (NO looping!) */
    const drawHcdcLabel = (text, centerX, maxW) => {
      g.save();
      g.font = `800 80px ${hcdcFont}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 6.5;
      g.strokeStyle = '#120b0b';
      g.strokeText(text, centerX, H * 0.52, maxW);
      g.fillStyle = '#FFFFFF';
      g.fillText(text, centerX, H * 0.52, maxW);
      g.restore();
    };

    /* Left arm: ONE "HOLY CROSS OF DAVAO" block | Right arm: ONE "EX FIDE AD VERITATEM" block */
    if (side === 'left') {
      drawHcdcLabel('HOLY CROSS OF DAVAO', W * 0.56, 980);
    } else if (side === 'right') {
      drawHcdcLabel('EX FIDE AD VERITATEM', W * 0.56, 980);
    } else {
      drawHcdcLabel('HOLY CROSS OF DAVAO', W * 0.255, 690);
      drawHcdcLabel('EX FIDE AD VERITATEM', W * 0.745, 690);
    }

    applyPolycottonWeave(g, W, H, null);
    return;
  }

  /* ==================== STYLE 02: SCUDERIA PIT PASS (Racing Sans One + JetBrains Mono) ==================== */
  if (style === 'scuderia') {
    const shieldCol = isMono ? '#E4E4E7' : '#FACC15';
    g.fillStyle = ink;
    g.fillRect(0, 0, W, H);

    /* Diagonal woven carbon-fiber twill */
    g.strokeStyle = 'rgba(255,255,255,0.055)';
    g.lineWidth = 3;
    for (let x = -H; x < W; x += 14) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.stroke();
    }

    /* Bold diagonal racing slash across center */
    g.fillStyle = isMono ? '#27272A' : c1;
    g.beginPath();
    g.moveTo(405, 0); g.lineTo(1070, 0); g.lineTo(995, H); g.lineTo(330, H);
    g.closePath(); g.fill();

    /* Sharp white speed pinstripe */
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.moveTo(372, 0); g.lineTo(392, 0); g.lineTo(317, H); g.lineTo(297, H);
    g.closePath(); g.fill();

    /* Checkered motorsport flag micro-strip */
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.88)' : 'rgba(11,12,16,0.92)';
      g.fillRect(1080 + i * 16, 0, 16, 11);
      g.fillRect(1080 + i * 16, H - 11, 16, 11);
      g.fillStyle = i % 2 === 1 ? 'rgba(255,255,255,0.88)' : 'rgba(11,12,16,0.92)';
      g.fillRect(1080 + i * 16, 11, 16, 9);
      g.fillRect(1080 + i * 16, H - 20, 16, 9);
    }

    /* Zone A: Scuderia K-shield crest + PADDOCK PASS */
    const sx = 114, sy = 96;
    g.save();
    g.beginPath();
    g.moveTo(sx - 30, sy - 42); g.lineTo(sx + 30, sy - 42); g.lineTo(sx + 27, sy + 10);
    g.quadraticCurveTo(sx + 19, sy + 36, sx, sy + 46);
    g.quadraticCurveTo(sx - 19, sy + 36, sx - 27, sy + 10);
    g.closePath();
    g.fillStyle = shieldCol; g.fill();
    g.strokeStyle = '#09090B'; g.lineWidth = 3; g.stroke();
    if (!isMono) {
      g.fillStyle = '#16A34A'; g.fillRect(sx - 25, sy - 38, 50, 4);
      g.fillStyle = '#FFFFFF'; g.fillRect(sx - 25, sy - 34, 50, 4);
      g.fillStyle = '#DC2626'; g.fillRect(sx - 25, sy - 30, 50, 4);
    }
    drawText(g, racingFont, 'K', sx, sy + 18, 42, 400, '#09090B', 'center');
    drawText(g, monoFont, 'PADDOCK PASS', 166, 84, 21, 700, '#FFFFFF', 'left', 200);
    drawText(g, monoFont, 'GRID // 2026', 166, 118, 16, 500, 'rgba(255,255,255,0.62)', 'left', 200);
    g.restore();

    /* Zone B: Authentic Racing Sans One "KATTO.JSX" + outlined racing #26 */
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
    drawText(g, racingFont, 'KATTO.JSX', 414, 118, 82, 400, '#FFFFFF', 'left', 440);
    drawText(g, monoFont, 'CATHERINE ARNADO  //  FULL-STACK · AI', 418, 156, 16, 700, 'rgba(255,255,255,0.88)', 'left', 510);
    g.font = `400 88px ${racingFont}`;
    g.textAlign = 'left';
    g.strokeStyle = '#09090B'; g.lineWidth = 9;
    g.strokeText('26', 876, 124);
    g.fillStyle = '#FFFFFF';
    g.fillText('26', 876, 124);
    g.restore();

    /* Zone C: Pit telemetry & barcode */
    drawText(g, racingFont, 'SCUDERIA', 1094, 88, 34, 400, '#FFFFFF', 'left', 240);
    drawText(g, monoFont, 'DAVAO · PH  //  EST. 23', 1096, 122, 16, 700, isMono ? '#A1A1AA' : c1, 'left', 250);
    for (let x = 1368; x < 1496; x += 9) {
      g.fillStyle = 'rgba(255,255,255,0.78)';
      g.fillRect(x, 60, x % 27 === 0 ? 4.5 : 2, 72);
    }

    applyPolycottonWeave(g, W, H, 'rgba(255,255,255,0.16)');
    return;
  }

  /* ==================== STYLE 03: SWISS EDITORIAL (Syne 800 + Instrument Serif Italic + JetBrains Mono) ==================== */
  if (style === 'editorial') {
    const accent = isMono ? '#FFFFFF' : c1;
    g.fillStyle = '#0A0B0E';
    g.fillRect(0, 0, W, H);

    /* Subtle architectural hairline grid */
    g.strokeStyle = 'rgba(255,255,255,0.075)';
    g.lineWidth = 1;
    for (let x = 64; x < W; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    }
    g.beginPath(); g.moveTo(0, 38); g.lineTo(W, 38); g.moveTo(0, H - 38); g.lineTo(W, H - 38); g.stroke();

    /* Signature asymmetric accent bars */
    g.fillStyle = accent;
    g.fillRect(0, 0, 14, H);
    g.fillRect(512, 38, 4, H - 76);

    /* Zone A: Minimal editorial coordinates & issue number */
    drawText(g, monoFont, 'ISSUE 01 // PORTFOLIO', 52, 82, 15, 700, 'rgba(255,255,255,0.52)', 'left', 360);
    drawText(g, monoFont, '7.1907° N · 125.4553° E', 52, 118, 19, 700, '#FFFFFF', 'left', 400);
    drawText(g, editorialSerif, 'davao city, philippines', 52, 148, 22, 400, 'rgba(255,255,255,0.58)', 'left', 360);

    /* Zone B: Avant-garde Syne 800 "KATTO." + Instrument Serif Italic editorial tagline */
    drawText(g, syneFont, 'KATTO', 546, 114, 78, 800, '#FFFFFF', 'left', 340);
    drawText(g, syneFont, '.', 868, 114, 78, 800, accent, 'left');

    g.save();
    g.font = `italic 400 40px ${editorialSerif}`;
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.textAlign = 'left';
    g.fillText('catherine arnado', 928, 92, 290);
    g.restore();
    drawText(g, monoFont, 'FULL-STACK  /  APPLIED AI', 930, 126, 15, 700, 'rgba(255,255,255,0.48)', 'left', 290);

    /* Zone C: Crisp studio pill seal */
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 2;
    roundRectPath(g, 1262, 64, 206, 64, 32);
    g.stroke();
    g.fillStyle = accent;
    g.beginPath(); g.arc(1296, 96, 6, 0, Math.PI * 2); g.fill();
    drawText(g, monoFont, 'EST. 2023', 1318, 103, 20, 700, '#FFFFFF', 'left', 140);

    applyPolycottonWeave(g, W, H, 'rgba(255,255,255,0.14)');
    return;
  }

  /* ==================== STYLE 04: DAVAO WEAVE HERITAGE (Brier + Dancing Script + Mindanao Weave) ==================== */
  if (style === 'heritage') {
    const bg = g.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, '#09090C');
    bg.addColorStop(0.25, c2);
    bg.addColorStop(0.5, isMono ? '#27272A' : c1);
    bg.addColorStop(0.75, c2);
    bg.addColorStop(1, '#09090C');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const drawWeaveRow = (yc) => {
      g.save();
      g.strokeStyle = gold;
      g.lineWidth = 2;
      g.globalAlpha = 0.75;
      for (let x = 16; x < W; x += 32) {
        g.beginPath();
        g.moveTo(x, yc - 11); g.lineTo(x + 14, yc); g.lineTo(x, yc + 11); g.lineTo(x - 14, yc);
        g.closePath(); g.stroke();
        g.fillStyle = cream;
        g.beginPath(); g.arc(x, yc, 2.2, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    };
    drawWeaveRow(22);
    drawWeaveRow(H - 22);

    const drawMedallion = (mx) => {
      g.save();
      g.strokeStyle = gold; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(mx, 48); g.lineTo(mx + 40, 96); g.lineTo(mx, 144); g.lineTo(mx - 40, 96); g.closePath(); g.stroke();
      g.globalAlpha = 0.45;
      g.beginPath(); g.moveTo(mx, 64); g.lineTo(mx + 24, 96); g.lineTo(mx, 128); g.lineTo(mx - 24, 96); g.closePath(); g.stroke();
      g.restore();
    };
    drawMedallion(116);
    drawMedallion(1420);

    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
    drawText(g, scriptFont, 'code · craft · vision', 190, 110, 44, 700, cream, 'left', 340);
    drawText(g, serifFont, 'KATTO.JSX', W * 0.5, 112, 72, 900, cream, 'center', 440);
    drawText(g, monoFont, 'CATHERINE ARNADO  •  DAVAO CITY', W * 0.5, 146, 16, 700, gold, 'center', 460);
    drawText(g, serifFont, 'EST. 2023', 1350, 96, 36, 900, cream, 'right', 220);
    drawText(g, monoFont, 'FULL-STACK & AI', 1350, 128, 16, 700, gold, 'right', 220);
    g.restore();

    applyPolycottonWeave(g, W, H, null);
    return;
  }

  /* ==================== STYLE 05: NEURAL VISION BLUEPRINT (Orbitron + JetBrains Mono) ==================== */
  if (style === 'neural') {
    const accent = isMono ? '#F4F4F5' : c1;
    g.fillStyle = '#090B0F';
    g.fillRect(0, 0, W, H);

    /* Blueprint dot matrix */
    g.fillStyle = 'rgba(255,255,255,0.09)';
    for (let x = 16; x < W; x += 28) {
      for (let y = 16; y < H; y += 28) g.fillRect(x, y, 2, 2);
    }

    /* Neural network graph left & right */
    const drawNet = (ox) => {
      const cols = [
        [[ox, 48], [ox, 96], [ox, 144]],
        [[ox + 88, 36], [ox + 88, 76], [ox + 88, 116], [ox + 88, 156]],
        [[ox + 176, 62], [ox + 176, 130]],
      ];
      g.save();
      g.strokeStyle = isMono ? 'rgba(255,255,255,0.22)' : accent;
      g.globalAlpha = 0.38;
      g.lineWidth = 1.5;
      for (let c = 0; c < cols.length - 1; c++) {
        for (const [x1, y1] of cols[c]) {
          for (const [x2, y2] of cols[c + 1]) {
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          }
        }
      }
      g.globalAlpha = 1;
      for (const col of cols) {
        for (const [x, y] of col) {
          g.fillStyle = '#090B0F'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
          g.strokeStyle = accent; g.lineWidth = 2; g.stroke();
        }
      }
      g.restore();
    };
    drawNet(62);
    drawNet(1264);

    /* YOLO detection bounding box around Orbitron KATTO.JSX */
    const bx = 424, by = 46, bw = 548, bh = 112;
    g.strokeStyle = accent; g.lineWidth = 2.5;
    g.strokeRect(bx, by, bw, bh);
    g.lineWidth = 5;
    const cl = 18;
    [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([cx, cy, dx, dy]) => {
      g.beginPath(); g.moveTo(cx, cy + dy * cl); g.lineTo(cx, cy); g.lineTo(cx + dx * cl, cy); g.stroke();
    });

    g.fillStyle = accent;
    g.fillRect(bx, by - 26, 236, 26);
    drawText(g, monoFont, 'CATHERINE_DEV  0.99', bx + 10, by - 8, 15, 700, '#09090B', 'left', 220);

    drawText(g, orbitronFont, 'KATTO.JSX', bx + bw / 2, by + 68, 56, 900, '#FFFFFF', 'center', 500);
    drawText(g, monoFont, 'CNN  •  YOLO  •  VLM  •  FULL-STACK', bx + bw / 2, by + 98, 15, 700, 'rgba(255,255,255,0.7)', 'center', 500);

    drawText(g, orbitronFont, 'SYS 26', 1012, 86, 24, 700, '#FFFFFF', 'left', 210);
    drawText(g, monoFont, 'MODEL: ACTIVE', 1012, 120, 15, 700, accent, 'left', 210);

    applyPolycottonWeave(g, W, H, 'rgba(255,255,255,0.16)');
    return;
  }

  /* ==================== STYLE 06: STREETWEAR JACQUARD (Anton + JetBrains Mono) ==================== */
  if (style === 'streetwear') {
    const main = isMono ? '#18181B' : c1;
    const textCol = isMono ? '#FFFFFF' : '#09090B';
    g.fillStyle = main;
    g.fillRect(0, 0, W, H);

    /* Heavy ribbed nylon weave */
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 3);

    g.fillStyle = ink;
    g.fillRect(0, 14, W, 10);
    g.fillRect(0, H - 24, W, 10);

    const drawStripes = (sx, sw) => {
      g.save();
      g.beginPath(); g.rect(sx, 24, sw, H - 48); g.clip();
      g.fillStyle = isMono ? '#E4E4E7' : ink;
      for (let x = sx - H; x < sx + sw + H; x += 36) {
        g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 18, 24); g.lineTo(x - 36, H - 24); g.lineTo(x - 54, H - 24); g.closePath(); g.fill();
      }
      g.restore();
    };
    drawStripes(0, 158);
    drawStripes(W - 158, 158);

    drawText(g, antonFont, '"KATTO.JSX"', 192, 128, 92, 400, textCol, 'left', 430);

    g.fillStyle = ink;
    g.fillRect(654, 42, 260, 108);
    drawText(g, monoFont, 'c/o CATHERINE ARNADO', 670, 74, 17, 700, '#FFFFFF', 'left', 228);
    drawText(g, monoFont, 'FULL-STACK + AI ENG.', 670, 104, 15, 700, isMono ? '#A1A1AA' : c1, 'left', 228);
    drawText(g, monoFont, 'DAVAO, PH // EST. 2023', 670, 134, 14, 700, 'rgba(255,255,255,0.68)', 'left', 228);

    drawText(g, antonFont, 'BUILD 2026', 946, 126, 84, 400, textCol, 'left', 390);

    applyPolycottonWeave(g, W, H, null);
    return;
  }

  /* ==================== STYLE 01 (DEFAULT): COLLEGIATE PAINTERLY (Brier Serif + Dancing Script + Manrope) ==================== */
  const baseGrad = g.createLinearGradient(0, 0, W, 0);
  baseGrad.addColorStop(0.0, ink);
  baseGrad.addColorStop(0.14, c2);
  baseGrad.addColorStop(0.30, c1);
  baseGrad.addColorStop(0.42, cream);
  baseGrad.addColorStop(0.62, cream);
  baseGrad.addColorStop(0.73, c1);
  baseGrad.addColorStop(0.88, c2);
  baseGrad.addColorStop(1.0, ink);
  g.fillStyle = baseGrad;
  g.fillRect(0, 0, W, H);

  const drawWaveBand = (yBase, amp, freq, phase, color, thickness, alpha = 1) => {
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, yBase);
    for (let x = 0; x <= W; x += 24) {
      const y = yBase + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.55 - phase) * (amp * 0.45);
      g.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 24) {
      const y =
        yBase +
        thickness +
        Math.sin(x * freq + phase + 0.35) * (amp * 0.85) +
        Math.cos(x * freq * 0.55 - phase) * (amp * 0.35);
      g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.restore();
  };

  g.save();
  g.beginPath();
  g.rect(0, 0, 560, H);
  g.rect(1010, 0, W - 1010, H);
  g.clip();
  drawWaveBand(14, 22, 0.011, 0.4, gold, 28, 0.42);
  drawWaveBand(62, 28, 0.009, 1.7, ink, 38, 0.38);
  drawWaveBand(118, 24, 0.013, 3.1, gold, 24, 0.46);
  drawWaveBand(152, 18, 0.010, 4.6, cream, 20, 0.24);
  g.restore();

  g.save();
  g.strokeStyle = goldSoft;
  g.lineWidth = 2.5;
  for (let row = 0; row < 5; row++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 18) {
      const inCream = x > 565 && x < 995;
      const y = 26 + row * 36 + Math.sin(x * 0.014 + row * 1.1) * 14 + Math.cos(x * 0.007 - row) * 8;
      if (x === 0 || inCream) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();

  const leftWash = g.createLinearGradient(510, 0, 620, 0);
  leftWash.addColorStop(0, 'rgba(251,245,232,0)');
  leftWash.addColorStop(0.55, isMono ? 'rgba(244,244,245,0.85)' : 'rgba(251,245,232,0.88)');
  leftWash.addColorStop(1, cream);
  g.fillStyle = leftWash;
  g.fillRect(510, 0, 110, H);

  const rightWash = g.createLinearGradient(950, 0, 1060, 0);
  rightWash.addColorStop(0, cream);
  rightWash.addColorStop(0.45, isMono ? 'rgba(244,244,245,0.85)' : 'rgba(251,245,232,0.88)');
  rightWash.addColorStop(1, 'rgba(251,245,232,0)');
  g.fillStyle = rightWash;
  g.fillRect(950, 0, 110, H);

  /* Zone A: Botanical starburst + Dancing Script expressive calligraphy */
  g.save();
  const cx = 132, cy = 96;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.save();
    g.translate(cx, cy);
    g.rotate(a);
    g.fillStyle = i % 2 === 0 ? gold : cream;
    g.globalAlpha = i % 2 === 0 ? 0.55 : 0.25;
    g.beginPath();
    g.ellipse(42, 0, 32, 7.5, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.fillStyle = ink;
  g.beginPath(); g.arc(cx, cy, 24, 0, Math.PI * 2); g.fill();
  g.strokeStyle = gold; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, 24, 0, Math.PI * 2); g.stroke();
  drawText(g, serifFont, 'K', cx, cy + 12, 34, 900, cream, 'center');

  g.shadowColor = 'rgba(0,0,0,0.65)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 2;
  drawText(g, scriptFont, "building what's next", 182, 102, 48, 700, cream, 'left', 330);
  drawText(g, monoFont, 'CODE  •  DESIGN  •  AI', 186, 140, 17, 700, gold, 'left', 320);
  g.restore();

  /* Zone B: Brier Serif acronym + Manrope stacked editorial lockup */
  g.save();
  g.fillStyle = gold;
  g.fillRect(580, 16, 410, 2.5);
  g.fillRect(580, H - 18.5, 410, 2.5);

  const titleColor = isMono ? '#09090B' : c2;
  const subColor = '#18181B';
  drawText(g, serifFont, (l.label || 'KATTO').replace(/\.JSX$/i, '').toUpperCase(), 586, 122, 82, 900, titleColor, 'left', 228);

  g.fillStyle = isMono ? 'rgba(9,9,11,0.28)' : c1;
  g.fillRect(822, 46, 3, 100);

  const lines = l.lines || DEFAULT_LANYARD.lines;
  drawText(g, sansFont, (lines[0] || 'CATHERINE ARNADO').toUpperCase(), 838, 74, 21, 800, subColor, 'left', 158);
  drawText(g, sansFont, (lines[1] || 'FULL-STACK & AI').toUpperCase(), 838, 104, 20, 700, titleColor, 'left', 158);
  drawText(g, monoFont, (lines[2] || 'DAVAO CITY, PH').toUpperCase(), 838, 134, 17, 700, 'rgba(24,24,27,0.72)', 'left', 158);
  g.restore();

  /* Zone C: Heritage EST. 2023 Seal */
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 2;
  g.strokeStyle = gold;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(1105, 58); g.lineTo(1135, 96); g.lineTo(1105, 134); g.lineTo(1075, 96);
  g.closePath();
  g.stroke();
  g.fillStyle = cream;
  g.beginPath(); g.arc(1105, 96, 6, 0, Math.PI * 2); g.fill();

  drawText(g, serifFont, 'EST. 2023', 1158, 92, 42, 900, cream, 'left', 210);
  drawText(g, monoFont, (l.stamp || 'KATTO.JSX  •  2026').toUpperCase(), 1160, 132, 18, 700, gold, 'left', 320);

  g.strokeStyle = cream;
  g.globalAlpha = 0.4;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(1470, 24); g.lineTo(1470, H - 24);
  g.stroke();
  g.restore();

  applyPolycottonWeave(g, W, H, isMono ? 'rgba(255,255,255,0.28)' : 'rgba(251,245,232,0.34)');
}

const CARABINER_FINISHES = {
  'black-chrome': { body: 0x090a0d, plate: 0x111318, rough: 0.07 },
  titanium:       { body: 0x697280, plate: 0x454c58, rough: 0.16 },
  gold:           { body: 0xc59a4a, plate: 0x9b742c, rough: 0.14 }
};

/* ---------- Main 3D Component Class ---------- */
export class LanyardIdCard {
  constructor(THREE, options = {}) {
    this.THREE = THREE;
    this.container = options.container;
    if (!this.container) throw new Error('LanyardIdCard requires a `container` DOM element.');

    this.font = options.fontFamily || '"Plus Jakarta Sans", system-ui, sans-serif';
    this.cardData = { ...DEFAULT_CARD, ...(options.card || {}) };
    this.lanyardData = { ...DEFAULT_LANYARD, ...(options.lanyard || {}) };
    this.showCase = options.showCase !== false;
    this.cardScaleMultiplier = options.cardScale || 1;
    this.anchorOffsetX = options.anchorX || 0;
    this.windowPointerEvents = !!options.windowPointerEvents;
    this.onBeforeStep = options.onBeforeStep || null;
    this._isVisible = true;
    this._anchorYExtra = 0;
    this._baseCardScale = this.cardScaleMultiplier;
    this.onFlip = options.onFlip || null;
    this.onReveal = options.onReveal || null;
    this.customDrawFront = options.drawFront || null;
    this.customDrawFrontOverlay = options.drawFrontOverlay || null;
    this.customDrawBack = options.drawBack || null;
    this._hovering = false;
    this._revealTime = 0;
    this._revealUniforms = {
      uReveal: { value: 0 },
      uSweep: { value: 0 },
      uShine: { value: 0 },
      uOverlayMap: { value: null },
    };

    /* Animation & Physics tuning state */
    this.autoSpin = !!options.autoSpin;
    this.autoSpinSpeed = options.autoSpinSpeed || 0.012;
    this.breezeStrength = options.breeze !== undefined ? options.breeze : 1.0;
    this.physicsPreset = options.physicsPreset || 'realistic'; // 'realistic' | 'floaty' | 'snappy'
    this._anim = null;
    this._auraAlpha = 0;
    this._raysAlpha = 0;
    this._auraScale = 0.6;
    this._dropOffsetY = 0;
    this._camTiltZ = 0;
    this._camZoomOffset = 0;

    this.N = 12;
    this.M = 36;
    this.chain = [];
    this.prevChain = [];
    this.renderChain = [];
    this.straps = [];
    this.destroyed = false;

    this._ptsBuf = new Float32Array((this.M + 1) * 3);
    this._strapBuf = new Float32Array((this.M + 1) * 3);

    this.flipTarget = 0;
    this.flipAngle = 0;
    this.flipVel = 0;
    this.ry = options.initialSwing !== false ? 0.16 : 0;
    this.rv = options.initialSwing !== false ? -0.018 : 0;
    this.fs = 0;
    this.vfs = options.initialSwing !== false ? 0.008 : 0;
    this.fx = options.initialSwing !== false ? -0.06 : 0;
    this.vfx = 0;
    this.prevVx = 0; this.prevVy = 0; this.prevVz = 0;

    // Previous-step snapshots for sub-frame render interpolation (zero judder on 60/120/144Hz)
    this._pRy = this.ry;
    this._pFlip = this.flipAngle;
    this._pFs = this.fs;
    this._pFx = this.fx;
    this._pZoom = 0;
    this._pTilt = 0;

    this.down = false;
    this.lx = 0; this.ly = 0;
    this.pVx = 0; this.pVy = 0;
    this.grab = null;
    this.gt = { x: 0, y: 0, z: 0 };

    this.acc = 0;
    this.lastTime = performance.now();
    this.seg = 0.24;
    this.hw = 4; this.hh = 3; this.wide = true;
    this.AX = 0; this.AY = 4; this.CO = 1.74;
    this.baseZ = 9;

    this.hookWorld = new THREE.Vector3();
    this.cardOffset = new THREE.Vector3();
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.hitPt = new THREE.Vector3();

    this._initRenderer();
    this._buildScene();
    this._bindEvents();
    this.resize();
    this._resetChain(options.initialSwing !== false);
    this._loop();
  }

  _setSRGB(texOrRenderer, isRenderer = false) {
    const TH = this.THREE;
    if (isRenderer) {
      if ('outputColorSpace' in texOrRenderer && TH.SRGBColorSpace) texOrRenderer.outputColorSpace = TH.SRGBColorSpace;
      else if ('outputEncoding' in texOrRenderer && TH.sRGBEncoding) texOrRenderer.outputEncoding = TH.sRGBEncoding;
    } else {
      if ('colorSpace' in texOrRenderer && TH.SRGBColorSpace) texOrRenderer.colorSpace = TH.SRGBColorSpace;
      else if ('encoding' in texOrRenderer && TH.sRGBEncoding) texOrRenderer.encoding = TH.sRGBEncoding;
    }
  }

  _canvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'));
    const t = new this.THREE.CanvasTexture(c);
    this._setSRGB(t, false);
    t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    return t;
  }

  _initRenderer() {
    const TH = this.THREE;
    this.renderer = new TH.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
    this._setSRGB(this.renderer, true);
    this.canvas = this.renderer.domElement;
    this.canvas.style.cssText = this.windowPointerEvents
      ? 'display:block;width:100%;height:100%;background:transparent;pointer-events:none;touch-action:pan-y'
      : 'display:block;width:100%;height:100%;background:transparent;touch-action:none';
    this.container.appendChild(this.canvas);

    this.scene = new TH.Scene();
    this.scene.background = null;
    this.camera = new TH.PerspectiveCamera(35, 1, 0.1, 60);
    this.scene.add(new TH.AmbientLight(0xffffff, 1.75));

    const keyLight = new TH.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(-1.6, 2.6, 5.5);
    this.scene.add(keyLight);

    const rimLight = new TH.DirectionalLight(0xeef4ff, 0.45);
    rimLight.position.set(3, -1, 3);
    this.scene.add(rimLight);
  }

  _makeEnvMap() {
    const TH = this.THREE;
    const eq = this._canvasTex(1024, 512, g => {
      const b = g.createLinearGradient(0, 0, 0, 512);
      b.addColorStop(0, '#dcd8d2'); b.addColorStop(0.45, '#52565e'); b.addColorStop(1, '#111318');
      g.fillStyle = b; g.fillRect(0, 0, 1024, 512);
      [
        [180, 170, 55, 220, 0.95], [840, 180, 52, 215, 0.92],
        [512, 95, 220, 48, 0.82], [650, 260, 85, 160, 0.65], [340, 240, 75, 150, 0.58]
      ].forEach(([x, y, rx, ry_, a]) => {
        g.save(); g.translate(x, y); g.scale(rx, ry_);
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        r.addColorStop(0, `rgba(255,255,255,${a})`);
        r.addColorStop(0.55, `rgba(255,250,242,${a * 0.45})`);
        r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
      });
    });
    const pmrem = new TH.PMREMGenerator(this.renderer);
    const env = pmrem.fromEquirectangular(eq).texture;
    eq.dispose(); pmrem.dispose();
    return env;
  }

  _makePaperBump() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const v = (110 + Math.random() * 36) | 0;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }
    }
    const t = new this.THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = this.THREE.RepeatWrapping;
    t.repeat.set(3, 4);
    return t;
  }

  _rrShape(w, h, r) {
    const s = new this.THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  _dieCutShape(w, h, rad = 0.02, mirror = false) {
    const pts = CARD_POLY.map(([u, v]) => [((mirror ? 1 - u : u) - 0.5) * w, (0.5 - v) * h]);
    const s = new this.THREE.Shape(), n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
      const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
      const r = Math.min(rad, d1 * 0.35, d2 * 0.35);
      const ax = p1[0] - ((p1[0] - p0[0]) / d1) * r;
      const ay = p1[1] - ((p1[1] - p0[1]) / d1) * r;
      const bx = p1[0] + ((p2[0] - p1[0]) / d2) * r;
      const by = p1[1] + ((p2[1] - p1[1]) / d2) * r;
      if (i === 0) s.moveTo(ax, ay);
      else s.lineTo(ax, ay);
      s.quadraticCurveTo(p1[0], p1[1], bx, by);
    }
    s.closePath();
    return s;
  }

  _drawSpineCanvas(g) {
    g.fillStyle = '#0c0d10'; g.fillRect(0, 0, 128, 512);
    g.save(); g.translate(64, 275); g.rotate(-Math.PI / 2);
    drawText(g, this.font, (this.lanyardData.carabinerBrand || 'STUDIO').toUpperCase(), 0, 16, 44, 800, '#FFFFFF', 'center', 400);
    g.restore();
  }

  _drawGateCanvas(g) {
    g.fillStyle = '#0e1014'; g.fillRect(0, 0, 128, 512);
    g.save(); g.translate(64, 256); g.rotate(-Math.PI / 2);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-95, -2, 180, 4);
    drawText(g, this.font, this.lanyardData.carabinerCode || '2026', 142, 12, 34, 800, '#FFFFFF', 'center', 120);
    drawText(g, this.font, this.lanyardData.carabinerTag || 'YEP', -145, 12, 30, 800, 'rgba(255,255,255,.85)', 'center', 100);
    g.restore();
  }

  _buildScene() {
    const TH = this.THREE;
    this.env = this._makeEnvMap();
    this.paperBump = this._makePaperBump();

    this.frontTex = this._canvasTex(1080, 1440, g =>
      this.customDrawFront ? this.customDrawFront(g, this.cardData) : drawIdCardFront(g, this.cardData, this.font)
    );
    this.frontOverlayTex = this.customDrawFrontOverlay
      ? this._canvasTex(1080, 1440, g => this.customDrawFrontOverlay(g, this.cardData))
      : null;
    this._revealUniforms.uOverlayMap.value = this.frontOverlayTex;
    this.backTex = this._canvasTex(1080, 1440, g =>
      this.customDrawBack ? this.customDrawBack(g, this.cardData) : drawIdCardBack(g, this.cardData, this.font)
    );

    const makeFace = (tex, z, flip, withOverlayShader = false) => {
      const geo = new TH.ShapeGeometry(this._dieCutShape(1.5, 2.0, 0.02, flip), 6);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.5 + 0.5, pos.getY(i) / 2.0 + 0.5);
      const mat = new TH.MeshPhysicalMaterial({
        map: tex, roughness: 0.58, metalness: 0,
        clearcoat: 0.36, clearcoatRoughness: 0.28,
        envMap: this.env, envMapIntensity: 0.28,
        bumpMap: this.paperBump, bumpScale: 0.0025
      });
      if (withOverlayShader && this.frontOverlayTex) {
        const u = this._revealUniforms;
        mat.customProgramCacheKey = () => 'lanyard-id-shine-reveal-v1';
        mat.onBeforeCompile = shader => {
          shader.uniforms.uReveal = u.uReveal;
          shader.uniforms.uSweep = u.uSweep;
          shader.uniforms.uShine = u.uShine;
          shader.uniforms.uOverlayMap = u.uOverlayMap;
          shader.fragmentShader =
            `
            uniform float uReveal;
            uniform float uSweep;
            uniform float uShine;
            uniform sampler2D uOverlayMap;
            ` + shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `
            #include <map_fragment>
            #ifdef USE_MAP
              if (uReveal > 0.001) {
                vec4 ov = texture2D(uOverlayMap, vMapUv);
                diffuseColor.rgb = mix(diffuseColor.rgb, ov.rgb, clamp(ov.a * uReveal, 0.0, 1.0));
              }
            #endif
            `
          );
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <dithering_fragment>',
            `
            #ifdef USE_MAP
              if (uShine > 0.001) {
                float diag = vMapUv.x * 0.72 + vMapUv.y * 0.68;
                float d = diag - uSweep;
                float broad = exp(-d * d * 28.0);
                float core = exp(-d * d * 190.0);
                vec3 sheen = vec3(0.86, 0.92, 1.0) * (broad * 0.22 + core * 0.42) * uShine;
                gl_FragColor.rgb += sheen;
              }
            #endif
            #include <dithering_fragment>
            `
          );
        };
        mat.needsUpdate = true;
      }
      const mesh = new TH.Mesh(geo, mat);
      mesh.position.z = z;
      if (flip) mesh.rotation.y = Math.PI;
      return mesh;
    };

    this.cardGroup = new TH.Group();
    this.cardGroup.rotation.order = 'ZXY';
    const d = 0.016;
    this.edgeMat = new TH.MeshStandardMaterial({
      color: new TH.Color(this.cardData.edgeColor || '#D5AA65'),
      metalness: 0.84, roughness: 0.24, envMap: this.env
    });
    const edgeMesh = new TH.Mesh(
      new TH.ExtrudeGeometry(this._dieCutShape(1.5, 2.0, 0.02, false), {
        depth: d, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.007, bevelSegments: 3, curveSegments: 6
      }),
      this.edgeMat
    );
    edgeMesh.position.z = -d / 2;
    this.frontFace = makeFace(this.frontTex, d / 2 + 0.005, false, true);
    this.backFace = makeFace(this.backTex, -d / 2 - 0.005, true, false);
    this.cardGroup.add(edgeMesh, this.frontFace, this.backFace);

    this.cardSlot = new TH.Group();
    [1, -1].forEach(f => {
      [[0.32, 0.105, 0x262932, 0.0087], [0.24, 0.052, 0x050608, 0.0094]].forEach(([w, h, color, z]) => {
        const m = new TH.Mesh(new TH.ShapeGeometry(this._rrShape(w, h, h / 2), 8), new TH.MeshBasicMaterial({ color }));
        m.position.set(0, 0.905, z * f);
        if (f < 0) m.rotation.y = Math.PI;
        this.cardSlot.add(m);
      });
    });
    this.cardSlot.visible = !this.showCase;
    this.cardGroup.add(this.cardSlot);

    this._buildPolycarbonateCase();
    this.scene.add(this.cardGroup);

    this.shadowMesh = new TH.Mesh(
      new TH.PlaneGeometry(2.7, 3.6),
      new TH.MeshBasicMaterial({
        map: this._canvasTex(270, 360, g => {
          g.save();
          g.translate(45, 45);
          g.shadowColor = 'rgba(0,0,0,.45)';
          g.shadowBlur = 32;
          g.shadowOffsetX = 1000;
          g.translate(-1000, 0);
          traceCardPath(g, 180, 270, 0, 4, false);
          g.fill();
          g.restore();
        }),
        transparent: true, depthWrite: false
      })
    );
    this.shadowMesh.renderOrder = -1;
    this.scene.add(this.shadowMesh);

    const strapWrap = this.lanyardData.style === 'hcdc' ? TH.ClampToEdgeWrapping : TH.RepeatWrapping;
    this.strapTexLeft = this._canvasTex(1536, 192, g => drawStrapTexture(g, this.lanyardData, this.font, 'left'));
    this.strapTexLeft.wrapS = strapWrap;
    this.strapTexRight = this._canvasTex(1536, 192, g => drawStrapTexture(g, this.lanyardData, this.font, 'right'));
    this.strapTexRight.wrapS = strapWrap;
    this.strapTex = this.strapTexLeft;
    [0, 1].forEach(n => {
      const g = new TH.BufferGeometry(), ix = [];
      for (let i = 0; i < this.M; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setAttribute('position', new TH.BufferAttribute(new Float32Array((this.M + 1) * 6), 3));
      g.setAttribute('uv', new TH.BufferAttribute(new Float32Array((this.M + 1) * 4), 2));
      g.setIndex(ix);
      const m = new TH.Mesh(g, new TH.MeshStandardMaterial({
        map: n ? this.strapTexRight : this.strapTexLeft, color: n ? 0xffffff : 0xededed,
        roughness: 0.78, metalness: 0.06, envMap: this.env, envMapIntensity: 0.35, side: TH.DoubleSide
      }));
      m.frustumCulled = false;
      this.scene.add(m);
      this.straps.push(m);
    });

    this._buildCarabiner();
    this._buildRevealFx();
  }

  _buildRevealFx() {
    const TH = this.THREE;
    const haloTex = this._canvasTex(256, 256, g => {
      const r = g.createRadialGradient(128, 128, 4, 128, 128, 128);
      r.addColorStop(0, 'rgba(255,252,235,1)');
      r.addColorStop(0.28, 'rgba(255,226,150,.78)');
      r.addColorStop(0.6, 'rgba(218,162,72,.26)');
      r.addColorStop(1, 'rgba(218,162,72,0)');
      g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    });
    const raysTex = this._canvasTex(512, 512, g => {
      g.translate(256, 256);
      for (let i = 0; i < 16; i++) {
        g.rotate(Math.PI / 8);
        const gr = g.createLinearGradient(0, 0, 250, 0);
        gr.addColorStop(0, 'rgba(255,246,214,.62)');
        gr.addColorStop(0.45, 'rgba(243,205,122,.22)');
        gr.addColorStop(1, 'rgba(243,205,122,0)');
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, 0);
        g.lineTo(250, i % 2 ? -14 : -24);
        g.lineTo(250, i % 2 ? 14 : 24);
        g.closePath(); g.fill();
      }
    });
    const dotTex = this._canvasTex(32, 32, g => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, '#fff'); r.addColorStop(0.6, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    });

    this.cardAura = new TH.Mesh(
      new TH.PlaneGeometry(4.4, 4.4),
      new TH.MeshBasicMaterial({ map: haloTex, color: 0xffdf94, transparent: true, opacity: 0, blending: TH.AdditiveBlending, depthWrite: false })
    );
    this.cardAura.position.set(0, 0, -0.35);
    this.cardAura.raycast = () => {};
    this.scene.add(this.cardAura);

    this.rayMesh = new TH.Mesh(
      new TH.PlaneGeometry(5.6, 5.6),
      new TH.MeshBasicMaterial({ map: raysTex, color: 0xffe5a0, transparent: true, opacity: 0, blending: TH.AdditiveBlending, depthWrite: false })
    );
    this.rayMesh.position.set(0, 0, -0.38);
    this.rayMesh.raycast = () => {};
    this.scene.add(this.rayMesh);

    /* 3D Golden Spark Particles */
    this.NP = 200;
    this._pi = 0;
    this._pp = new Float32Array(this.NP * 3).fill(-99);
    this._pv = new Float32Array(this.NP * 3);
    this._pl = new Float32Array(this.NP);
    const pg = new TH.BufferGeometry();
    pg.setAttribute('position', new TH.BufferAttribute(this._pp, 3));
    this.sparkPoints = new TH.Points(pg, new TH.PointsMaterial({
      size: 0.055, color: 0xefd08c, map: dotTex, alphaTest: 0.25, transparent: true, depthWrite: false
    }));
    this.sparkPoints.frustumCulled = false;
    this.scene.add(this.sparkPoints);
  }

  _burstSparks(x, y, count = 42, speed = 2.4) {
    for (let i = 0; i < count; i++) {
      const idx = this._pi++ % this.NP;
      const a = Math.random() * Math.PI * 2;
      const s = (0.35 + Math.random()) * speed;
      this._pp[idx * 3] = x;
      this._pp[idx * 3 + 1] = y;
      this._pp[idx * 3 + 2] = 0.3;
      this._pv[idx * 3] = Math.cos(a) * s;
      this._pv[idx * 3 + 1] = Math.sin(a) * s + 0.35;
      this._pv[idx * 3 + 2] = (Math.random() - 0.5) * s * 0.5;
      this._pl[idx] = 0.8 + Math.random() * 1.1;
    }
  }

  _stepParticles(dt) {
    let alive = false;
    for (let i = 0; i < this.NP; i++) {
      if (this._pl[i] > 0) {
        alive = true;
        this._pl[i] -= dt;
        this._pv[i * 3 + 1] -= 2.2 * dt;
        this._pp[i * 3] += this._pv[i * 3] * dt;
        this._pp[i * 3 + 1] += this._pv[i * 3 + 1] * dt;
        this._pp[i * 3 + 2] += this._pv[i * 3 + 2] * dt;
      } else {
        this._pp[i * 3 + 1] = -99;
      }
    }
    if (alive || this.sparkPoints.geometry.attributes.position.needsUpdate) {
      this.sparkPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  _buildPolycarbonateCase() {
    const TH = this.THREE;
    const CD = 0.056;
    this.cardCase = new TH.Group();

    const acrylicFaceMat = new TH.MeshPhysicalMaterial({
      color: 0xdbe9ef, metalness: 0.08, roughness: 0.12,
      clearcoat: 1, clearcoatRoughness: 0.04,
      transparent: true, opacity: 0.24, envMap: this.env, envMapIntensity: 2.2, depthWrite: false
    });
    const acrylicSideMat = new TH.MeshPhysicalMaterial({
      color: 0x5c7380, metalness: 0.16, roughness: 0.06,
      clearcoat: 1, clearcoatRoughness: 0.03,
      transparent: true, opacity: 0.54, envMap: this.env, envMapIntensity: 2.6, depthWrite: false
    });

    const glassSheenTex = this._canvasTex(512, 680, g => {
      g.clearRect(0, 0, 512, 680);
      const s1 = g.createLinearGradient(0, 0, 512, 680);
      s1.addColorStop(0, 'rgba(255,255,255,0)');
      s1.addColorStop(0.18, 'rgba(255,255,255,.22)');
      s1.addColorStop(0.24, 'rgba(255,255,255,.04)');
      s1.addColorStop(0.28, 'rgba(255,255,255,.16)');
      s1.addColorStop(0.34, 'rgba(255,255,255,0)');
      s1.addColorStop(0.72, 'rgba(255,255,255,0)');
      s1.addColorStop(0.78, 'rgba(255,255,255,.14)');
      s1.addColorStop(0.84, 'rgba(255,255,255,0)');
      g.fillStyle = s1; g.fillRect(0, 0, 512, 680);
      g.strokeStyle = 'rgba(130,165,180,.28)'; g.lineWidth = 18;
      g.strokeRect(9, 9, 494, 662);
    });
    const acrylicGlassMat = new TH.MeshPhysicalMaterial({
      map: glassSheenTex, color: 0xffffff, metalness: 0.04, roughness: 0.04,
      clearcoat: 1, clearcoatRoughness: 0.02,
      transparent: true, opacity: 0.34, envMap: this.env, envMapIntensity: 2.2, depthWrite: false
    });

    const caseOuter = this._dieCutShape(1.66, 2.20, 0.034, false);
    const innerPts = this._dieCutShape(1.518, 2.018, 0.022, false).getPoints(4);
    caseOuter.holes.push(new TH.Path(innerPts));
    const eyeletHole = new TH.Path();
    eyeletHole.absarc(0, 1.048, 0.035, 0, Math.PI * 2, true);
    caseOuter.holes.push(eyeletHole);

    const rimMesh = new TH.Mesh(
      new TH.ExtrudeGeometry(caseOuter, {
        depth: CD, bevelEnabled: true, bevelThickness: 0.011, bevelSize: 0.009, bevelSegments: 4, curveSegments: 8
      }),
      [acrylicFaceMat, acrylicSideMat]
    );
    rimMesh.position.z = -CD / 2;
    rimMesh.renderOrder = 2;
    this.cardCase.add(rimMesh);

    const addContour = (pts2, z, color, opacity) => {
      const geo = new TH.BufferGeometry().setFromPoints(pts2.map(p => new TH.Vector3(p.x, p.y, z)));
      const ln = new TH.LineLoop(geo, new TH.LineBasicMaterial({ color, transparent: true, opacity }));
      ln.renderOrder = 4;
      this.cardCase.add(ln);
    };
    const outerLoop = caseOuter.getPoints(4);
    for (const sgn of [1, -1]) {
      addContour(outerLoop, sgn * (CD / 2 + 0.012), 0x455a66, 0.34);
      addContour(outerLoop, sgn * (CD / 2 + 0.009), 0xffffff, 0.72);
      addContour(innerPts, sgn * (CD / 2 + 0.009), 0x3b4d57, 0.26);
    }

    const coverGeo = new TH.ShapeGeometry(this._dieCutShape(1.635, 2.175, 0.032, false), 6);
    const covPos = coverGeo.attributes.position, covUv = [];
    for (let i = 0; i < covPos.count; i++) covUv.push(covPos.getX(i) / 1.635 + 0.5, covPos.getY(i) / 2.175 + 0.5);
    coverGeo.setAttribute('uv', new TH.Float32BufferAttribute(covUv, 2));
    for (const sgn of [1, -1]) {
      const pl = new TH.Mesh(coverGeo, acrylicGlassMat);
      pl.position.z = sgn * (CD / 2 + 0.0115);
      if (sgn < 0) pl.rotation.y = Math.PI;
      pl.renderOrder = 3;
      this.cardCase.add(pl);
    }

    const steelMat = new TH.MeshStandardMaterial({ color: 0xdce4ec, metalness: 1, roughness: 0.14, envMap: this.env, envMapIntensity: 2.2 });
    const grommet = new TH.Mesh(new TH.CylinderGeometry(0.036, 0.036, CD + 0.018, 24, 1, true), steelMat);
    grommet.rotation.x = Math.PI / 2; grommet.position.set(0, 1.048, 0);
    this.cardCase.add(grommet);
    for (const sgn of [1, -1]) {
      const collar = new TH.Mesh(new TH.TorusGeometry(0.038, 0.010, 12, 28), steelMat);
      collar.position.set(0, 1.048, sgn * (CD / 2 + 0.008));
      this.cardCase.add(collar);
    }

    this.cardCase.visible = this.showCase;
    this.cardGroup.add(this.cardCase);
  }

  _buildCarabiner() {
    const TH = this.THREE;
    const fin = CARABINER_FINISHES[this.lanyardData.carabinerFinish] || CARABINER_FINISHES['black-chrome'];
    this.clip = new TH.Group();
    this.clip.rotation.order = 'ZXY';
    this.clipSwivel = new TH.Group();
    this.clip.add(this.clipSwivel);

    this.carabinerBodyMat = new TH.MeshPhysicalMaterial({
      color: fin.body, metalness: 0.97, roughness: fin.rough,
      clearcoat: 1, clearcoatRoughness: 0.05, envMap: this.env, envMapIntensity: 2.5
    });
    this.carabinerPlateMat = new TH.MeshPhysicalMaterial({
      color: fin.plate, metalness: 0.9, roughness: Math.min(0.24, fin.rough + 0.07),
      clearcoat: 1, clearcoatRoughness: 0.07, envMap: this.env, envMapIntensity: 2.0
    });
    const pinMat = new TH.MeshStandardMaterial({ color: 0xeaf0f6, metalness: 1, roughness: 0.14, envMap: this.env, envMapIntensity: 2.1 });
    const collarMat = new TH.MeshPhysicalMaterial({
      color: 0x15171d, roughness: 0.42, metalness: 0.18, clearcoat: 0.35, envMap: this.env, envMapIntensity: 1.2
    });
    const addMesh = (parent, geo, x, y, z = 0, mat = this.carabinerBodyMat) => {
      const m = new TH.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
    };

    /* 0. Stitched leather strap crimp collar + chrome rivets + top shackle */
    addMesh(this.clip, new TH.ExtrudeGeometry(this._rrShape(0.235, 0.115, 0.026), {
      depth: 0.048, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 3
    }), 0, 0.148, -0.024, collarMat);
    for (const rx_ of [-0.068, 0.068]) {
      addMesh(this.clip, new TH.CylinderGeometry(0.012, 0.012, 0.076, 12), rx_, 0.148, 0, pinMat).rotation.x = Math.PI / 2;
    }
    const topShackle = addMesh(this.clip, new TH.TorusGeometry(0.054, 0.015, 14, 28), -0.01, 0.064, 0, this.carabinerBodyMat);
    topShackle.rotation.y = Math.PI / 2;

    /* 1. Forged asymmetric D-carabiner body + 3 cutouts */
    const cbOuter = new TH.Shape();
    cbOuter.moveTo(-0.045, 0.072);
    cbOuter.bezierCurveTo(0.045, 0.082, 0.148, 0.032, 0.195, -0.072);
    cbOuter.bezierCurveTo(0.215, -0.112, 0.198, -0.148, 0.158, -0.155);
    cbOuter.bezierCurveTo(0.132, -0.162, 0.112, -0.265, 0.095, -0.348);
    cbOuter.bezierCurveTo(0.082, -0.402, 0.085, -0.448, 0.102, -0.495);
    cbOuter.bezierCurveTo(0.122, -0.558, 0.078, -0.645, 0, -0.645);
    cbOuter.bezierCurveTo(-0.078, -0.645, -0.122, -0.558, -0.102, -0.495);
    cbOuter.bezierCurveTo(-0.088, -0.452, -0.105, -0.408, -0.138, -0.362);
    cbOuter.bezierCurveTo(-0.162, -0.328, -0.165, -0.205, -0.156, -0.108);
    cbOuter.bezierCurveTo(-0.148, -0.018, -0.115, 0.062, -0.045, 0.072);

    const cbTopHole = new TH.Path();
    cbTopHole.moveTo(-0.038, 0.012);
    cbTopHole.bezierCurveTo(0.032, 0.018, 0.112, -0.016, 0.135, -0.088);
    cbTopHole.bezierCurveTo(0.146, -0.122, 0.118, -0.188, 0.086, -0.248);
    cbTopHole.bezierCurveTo(0.062, -0.292, 0.012, -0.308, -0.042, -0.292);
    cbTopHole.bezierCurveTo(-0.082, -0.28, -0.105, -0.208, -0.102, -0.112);
    cbTopHole.bezierCurveTo(-0.098, -0.035, -0.078, 0.008, -0.038, 0.012);
    cbOuter.holes.push(cbTopHole);

    const cbSideSlot = new TH.Path();
    cbSideSlot.moveTo(-0.108, -0.325);
    cbSideSlot.bezierCurveTo(-0.082, -0.322, -0.068, -0.365, -0.076, -0.412);
    cbSideSlot.bezierCurveTo(-0.082, -0.442, -0.105, -0.438, -0.112, -0.402);
    cbSideSlot.bezierCurveTo(-0.118, -0.365, -0.12, -0.328, -0.108, -0.325);
    cbOuter.holes.push(cbSideSlot);

    const cbEyeHole = new TH.Path();
    cbEyeHole.absarc(0, -0.54, 0.058, 0, Math.PI * 2, true);
    cbOuter.holes.push(cbEyeHole);

    addMesh(this.clipSwivel, new TH.ExtrudeGeometry(cbOuter, {
      depth: 0.036, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.016, bevelSegments: 6, curveSegments: 24
    }), 0, 0, -0.018);

    /* 2. Left tactical spine plate + vertical typography */
    this.spineTex = this._canvasTex(128, 512, g => this._drawSpineCanvas(g));
    this.spineLabelMats = [];
    const spinePlate = addMesh(this.clipSwivel, new TH.ExtrudeGeometry(this._rrShape(0.062, 0.275, 0.012), {
      depth: 0.046, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 3
    }), -0.164, -0.255, -0.023, this.carabinerPlateMat);
    for (const s of [1, -1]) {
      const lm = new TH.MeshBasicMaterial({ map: this.spineTex });
      this.spineLabelMats.push(lm);
      const lbl = new TH.Mesh(new TH.PlaneGeometry(0.054, 0.245), lm);
      lbl.position.set(0, 0, s > 0 ? 0.055 : -0.009);
      if (s < 0) lbl.rotation.y = Math.PI;
      spinePlate.add(lbl);
    }
    addMesh(this.clipSwivel, new TH.CylinderGeometry(0.011, 0.011, 0.072, 12), -0.164, -0.136, 0, pinMat).rotation.x = Math.PI / 2;

    /* 3. Angled spring-loaded right gate bar */
    this.gateTex = this._canvasTex(128, 512, g => this._drawGateCanvas(g));
    this.gateLabelMats = [];
    const gate = addMesh(this.clipSwivel, new TH.ExtrudeGeometry(this._rrShape(0.054, 0.248, 0.014), {
      depth: 0.042, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.007, bevelSegments: 3
    }), 0.128, -0.236, -0.021, this.carabinerPlateMat);
    gate.rotation.z = -0.37;
    for (const s of [1, -1]) {
      const gm = new TH.MeshBasicMaterial({ map: this.gateTex });
      this.gateLabelMats.push(gm);
      const gl = new TH.Mesh(new TH.PlaneGeometry(0.044, 0.215), gm);
      gl.position.set(0, 0, s > 0 ? 0.052 : -0.01);
      if (s < 0) gl.rotation.y = Math.PI;
      gate.add(gl);
    }
    addMesh(this.clipSwivel, new TH.CylinderGeometry(0.013, 0.013, 0.072, 14), 0.084, -0.336, 0, pinMat).rotation.x = Math.PI / 2;

    /* 4. Center diagonal lock-lever arm + pivot pin */
    const leverShape = new TH.Shape();
    leverShape.moveTo(-0.095, -0.288);
    leverShape.lineTo(0.086, -0.316);
    leverShape.lineTo(0.082, -0.354);
    leverShape.lineTo(-0.098, -0.314);
    leverShape.closePath();
    addMesh(this.clipSwivel, new TH.ExtrudeGeometry(leverShape, {
      depth: 0.046, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.007, bevelSegments: 3
    }), 0, 0, -0.023, this.carabinerBodyMat);
    addMesh(this.clipSwivel, new TH.CylinderGeometry(0.014, 0.014, 0.076, 14), -0.086, -0.301, 0, pinMat).rotation.x = Math.PI / 2;

    /* 5. White × micro-mark above bottom eye-ring */
    const markTex = this._canvasTex(128, 128, g => {
      drawText(g, this.font, '×', 64, 72, 74, 800, '#FFFFFF', 'center', 100);
      g.fillStyle = '#FFFFFF'; g.fillRect(36, 94, 56, 10);
    });
    for (const s of [1, -1]) {
      const mk = new TH.Mesh(new TH.PlaneGeometry(0.058, 0.058), new TH.MeshBasicMaterial({ map: markTex, transparent: true }));
      mk.position.set(0.005, -0.425, s * 0.039);
      if (s < 0) mk.rotation.y = Math.PI;
      this.clipSwivel.add(mk);
    }

    /* 6. Interlocking perpendicular chrome split-ring */
    const linkRing = addMesh(this.clipSwivel, new TH.TorusGeometry(0.068, 0.014, 14, 32), 0, -0.645, 0, pinMat);
    linkRing.rotation.y = Math.PI / 2;

    this.scene.add(this.clip);
  }

  _resetChain(withSwing = false, offsetY = 0) {
    this.chain = [];
    this.prevChain = [];
    this.renderChain = [];
    const baseY = this.AY + this._anchorYExtra + offsetY;
    for (let i = 0; i <= this.N; i++) {
      const u = i / this.N;
      const x = this.AX;
      const y = baseY - this.seg * i;
      const z = withSwing ? Math.sin(u * Math.PI) * 0.06 : 0;
      this.chain.push({
        x, y, z,
        px: x - (withSwing ? 0.009 * u : 0),
        py: y + (withSwing ? 0.004 * u : 0),
        pz: z
      });
      this.prevChain.push({ x, y, z });
      this.renderChain.push({ x, y, z });
    }
    this._pRy = this.ry;
    this._pFlip = this.flipAngle;
    this._pFs = this.fs;
    this._pFx = this.fx;
    this._pZoom = this._camZoomOffset;
    this._pTilt = this._camTiltZ;
  }

  _pickCard() {
    if (!this.frontFace || !this.backFace) return null;
    this.cardGroup.updateMatrixWorld();
    const hits = this.raycaster.intersectObjects([this.frontFace, this.backFace], false);
    return hits[0] || null;
  }

  _bindEvents() {
    this._cachedRect = { left: 0, top: 0, width: 1, height: 1 };
    this._updateCachedRect = () => {
      const r = this.canvas.getBoundingClientRect();
      this._cachedRect = {
        left: r.left,
        top: r.top,
        width: Math.max(1, r.width),
        height: Math.max(1, r.height),
      };
    };
    this._setCursor = val => {
      if (this.windowPointerEvents) {
        if (document.body.style.cursor !== val) document.body.style.cursor = val;
      } else {
        this.canvas.style.cursor = val || 'default';
      }
    };

    this._onPointerDown = e => {
      if (!this._isVisible || e.button > 0) return;
      if (this.windowPointerEvents) {
        const target = e.target;
        if (target && target.closest && target.closest("a, button, input, textarea, [role='button']")) return;
      }
      this._updateCachedRect();
      this._aim(e, this._cachedRect);
      const hit = this._pickCard();
      if (!hit || !this.chain.length) return;
      this.down = true;
      this.lx = e.clientX; this.ly = e.clientY;
      this.pVx = this.pVy = 0;
      if (!this.windowPointerEvents) {
        try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      } else {
        e.preventDefault();
      }
      this.raycaster.ray.intersectPlane(this.dragPlane, this.hitPt);
      const loc = this.cardGroup.worldToLocal(hit.point.clone());
      const tip = this.chain[this.N];
      this.grab = {
        ox: this.hitPt.x - tip.x,
        oy: this.hitPt.y - tip.y,
        lx: clamp(loc.x, -0.75, 0.75),
        ly: clamp(loc.y, -1, 1),
        dx0: e.clientX, dy0: e.clientY, t0: performance.now()
      };
      this.gt = { x: tip.x, y: tip.y, z: 0.34 };
      this._setCursor('grabbing');
    };

    this._hoverRaf = 0;
    this._hoverEvt = null;
    this._flushHover = () => {
      this._hoverRaf = 0;
      if (this.destroyed || !this._isVisible || this.down || !this._hoverEvt) return;
      this._aim(this._hoverEvt, this._cachedRect);
      const over = !!this._pickCard();
      this._hovering = over;
      this._setCursor(over ? 'grab' : '');
    };

    this._onPointerMove = e => {
      if (!this._isVisible) return;
      const dx = e.clientX - this.lx, dy = e.clientY - this.ly;
      this.lx = e.clientX; this.ly = e.clientY;
      this.pVx = this.pVx * 0.6 + dx * 0.4;
      this.pVy = this.pVy * 0.6 + dy * 0.4;

      if (!this.down) {
        if (e.pointerType === 'touch') return;
        this._hoverEvt = { clientX: e.clientX, clientY: e.clientY };
        if (!this._hoverRaf) this._hoverRaf = requestAnimationFrame(this._flushHover);
        return;
      }
      if (this.grab) {
        this._aim(e, this._cachedRect);
        this.raycaster.ray.intersectPlane(this.dragPlane, this.hitPt);
        this.gt = {
          x: clamp(this.hitPt.x - this.grab.ox, -this.hw * 0.92, this.hw * 0.92),
          y: clamp(this.hitPt.y - this.grab.oy, -this.hh * 0.85, this.hh * 0.95),
          z: 0.34
        };
        const lever = 1 + Math.abs(this.grab.lx) * 0.85;
        this.rv += clamp(dx * 0.0022 * lever, -0.055, 0.055);
        this.vfx -= clamp(dy * 0.00065, -0.022, 0.022);
      }
    };

    this._onPointerUp = e => {
      if (this.grab) {
        const moved = e && e.type === 'pointerup' ? Math.hypot(e.clientX - this.grab.dx0, e.clientY - this.grab.dy0) : 99;
        if (moved < 8 && performance.now() - this.grab.t0 < 380) this.flip();
        else {
          this.rv = clamp(this.rv + this.pVx * 0.0028, -0.22, 0.22);
          this.vfs = clamp(this.vfs - this.pVx * 0.0012, -0.1, 0.1);
          this.vfx = clamp(this.vfx + this.pVy * 0.0008, -0.08, 0.08);
        }
      }
      this.down = false; this.grab = null;
      this._setCursor('');
    };

    if (this.windowPointerEvents) {
      window.addEventListener('pointerdown', this._onPointerDown);
    } else {
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
    }
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp, { passive: true });
    window.addEventListener('pointercancel', this._onPointerUp, { passive: true });
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);
  }

  _aim(e, rect) {
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const py = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    this.ndc.set(px, py);
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  resize() {
    if (this.destroyed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = aspect;
    this.baseZ = Math.max(7.8, 1.95 / (Math.tan(0.3054) * Math.min(aspect, 1.5)));
    this.camera.position.z = this.baseZ;
    this.camera.updateProjectionMatrix();

    this.hh = this.baseZ * Math.tan(0.3054);
    this.hw = this.hh * aspect;
    this.wide = aspect > 1.05 && w > 520;

    const k = clamp((this.hh * 0.44) * this.cardScaleMultiplier, 0.62, 1.28);
    const cs = clamp(k, 0.72, 1.12);
    this.cardGroup.scale.setScalar(k);
    this.clip.scale.setScalar(cs);

    const cardCenterY = -this.hh * 0.14;
    this.AX = this.anchorOffsetX;
    this.CO = 0.695 * cs + 1.048 * k;
    this.AY = Math.max(this.hh * 1.12, cardCenterY + this.CO + 0.85);
    this.seg = Math.max(0.08, (this.AY - cardCenterY - this.CO) / this.N);
    this._baseK = k;
    this._baseCs = cs;
    this._baseAY = this.AY;
    if (this._updateCachedRect) this._updateCachedRect();

    if (this.chain.length) {
      const baseY = this.AY + this._anchorYExtra + this._dropOffsetY;
      for (let i = 0; i <= this.N; i++) {
        this.chain[i].x = this.AX;
        this.chain[i].y = baseY - this.seg * i;
        this.chain[i].z = 0;
        this.chain[i].px = this.chain[i].x;
        this.chain[i].py = this.chain[i].y;
        this.chain[i].pz = 0;
        if (this.prevChain[i]) {
          this.prevChain[i].x = this.chain[i].x;
          this.prevChain[i].y = this.chain[i].y;
          this.prevChain[i].z = 0;
        }
      }
    }
  }

  _snapshotState() {
    for (let i = 0; i <= this.N; i++) {
      this.prevChain[i].x = this.chain[i].x;
      this.prevChain[i].y = this.chain[i].y;
      this.prevChain[i].z = this.chain[i].z;
    }
    this._pRy = this.ry;
    this._pFlip = this.flipAngle;
    this._pFs = this.fs;
    this._pFx = this.fx;
    this._pZoom = this._camZoomOffset;
    this._pTilt = this._camTiltZ;
  }

  _simStep(t) {
    // 120Hz fixed physics step (dt = 1/120s) for ultra-smooth Verlet rope & silky angular springs
    this._snapshotState();
    const ch = this.chain, N = this.N, seg = this.seg;
    const preset = this.physicsPreset;
    const gravScale = preset === 'floaty' ? 0.38 : preset === 'snappy' ? 1.45 : 1.0;
    const dragBase = preset === 'floaty' ? 0.996 : preset === 'snappy' ? 0.984 : 0.993;
    const anchorY = this.AY + this._anchorYExtra + this._dropOffsetY;
    ch[0].x = this.AX; ch[0].y = anchorY; ch[0].z = 0;
    for (let i = 1; i <= N; i++) {
      const p = ch[i];
      const vx = p.x - p.px, vy = p.y - p.py, vz = p.z - p.pz;
      const spd = Math.hypot(vx, vy, vz);
      const drag = Math.max(0.90, (i === N ? dragBase : dragBase - 0.002) - spd * 0.12);
      const grav = (i === N ? 0.0024 : 0.00085) * gravScale;
      p.px = p.x; p.py = p.y; p.pz = p.z;
      p.x += vx * drag + Math.sin(t * 1.05 + i * 0.42) * 0.000009 * this.breezeStrength;
      p.y += vy * drag - grav;
      p.z += vz * drag + Math.cos(t * 0.82 + i * 0.51) * 0.000007 * this.breezeStrength - p.z * 0.0007;
    }

    if (this.grab) {
      const b = ch[N];
      b.x += (this.gt.x - b.x) * 0.24;
      b.y += (this.gt.y - b.y) * 0.24;
      b.z += (this.gt.z - b.z) * 0.16;
    }

    for (let k = 0; k < 14; k++) {
      for (let i = 1; i <= N; i++) {
        const A = ch[i - 1], B = ch[i];
        const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z;
        const d = Math.hypot(dx, dy, dz) || 1e-4, f = (d - seg) / d;
        if (i === 1) { B.x -= dx * f; B.y -= dy * f; B.z -= dz * f; }
        else if (i === N) {
          A.x += dx * f * 0.72; A.y += dy * f * 0.72; A.z += dz * f * 0.72;
          B.x -= dx * f * 0.28; B.y -= dy * f * 0.28; B.z -= dz * f * 0.28;
        } else {
          A.x += dx * f * 0.5; A.y += dy * f * 0.5; A.z += dz * f * 0.5;
          B.x -= dx * f * 0.5; B.y -= dy * f * 0.5; B.z -= dz * f * 0.5;
        }
      }
      if (k % 3 === 0) {
        const minBend = seg * 1.92;
        for (let i = 1; i < N; i++) {
          const A = ch[i - 1], C = ch[i + 1];
          const dx = C.x - A.x, dy = C.y - A.y, dz = C.z - A.z;
          const d = Math.hypot(dx, dy, dz) || 1e-4;
          if (d < minBend) {
            const f = ((minBend - d) / d) * 0.04;
            if (i > 1) { A.x -= dx * f; A.y -= dy * f; A.z -= dz * f; }
            C.x += dx * f; C.y += dy * f; C.z += dz * f;
          }
        }
      }
      ch[0].x = this.AX; ch[0].y = anchorY; ch[0].z = 0;
    }

    const A = ch[N - 1], B = ch[N];
    const vxN = B.x - B.px, vyN = B.y - B.py, vzN = B.z - B.pz;
    const ax = clamp(vxN - this.prevVx, -0.04, 0.04);
    const ay = clamp(vyN - this.prevVy, -0.04, 0.04);
    const az = clamp(vzN - this.prevVz, -0.04, 0.04);
    this.prevVx = vxN; this.prevVy = vyN; this.prevVz = vzN;

    const ropeZ = Math.atan2(B.x - A.x, -(B.y - A.y));
    const ropeX = Math.atan2(B.z - A.z, -(B.y - A.y));

    const stiff = preset === 'snappy' ? 1.35 : preset === 'floaty' ? 0.65 : 1.0;
    const dampZ = preset === 'floaty' ? 0.966 : 0.952;
    const dampX = preset === 'floaty' ? 0.962 : 0.946;
    this.vfs = (this.vfs + (-Math.sin(this.fs) * 0.0125 * stiff + (ropeZ - this.fs) * 0.036 - ax * 1.15 * Math.cos(this.fs))) * dampZ;
    this.fs = clamp(this.fs + this.vfs, -1.25, 1.25);

    this.vfx = (this.vfx + (-Math.sin(this.fx) * 0.0135 * stiff + (ropeX - this.fx) * 0.038 + az * 1.0 + ay * 0.25)) * dampX;
    this.fx = clamp(this.fx + this.vfx, -0.85, 0.85);

    if (this.autoSpin && !this.grab && !this._anim) {
      this.ry += this.autoSpinSpeed * 0.5;
      if (this.ry > Math.PI * 2) this.ry -= Math.PI * 2;
      this.rv *= 0.95;
    } else {
      this.rv += -this.ry * 0.0028 * stiff - this.rv * 0.022 + vxN * 0.16;
      this.ry = clamp(this.ry + this.rv, -Math.PI * 6, Math.PI * 6);
    }

    // Velvety critically-damped flip spring
    this.flipVel = (this.flipVel + (this.flipTarget - this.flipAngle) * 0.022) * 0.885;
    this.flipAngle += this.flipVel;

    /* Step active showcase/reveal timeline at 120Hz */
    this._stepAnimation(1 / 120);
    this._stepParticles(1 / 120);
  }

  _stepAnimation(dt) {
    if (!this._anim) {
      this._auraAlpha *= 0.9;
      this._raysAlpha *= 0.9;
      this._dropOffsetY *= 0.84;
      this._camTiltZ *= 0.88;
      this._camZoomOffset *= 0.88;
      return;
    }
    const a = this._anim;
    a.elapsed += dt;
    const u = Math.min(1, a.elapsed / a.duration);
    const easeOut = x => 1 - Math.pow(1 - x, 3);
    const easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    if (a.type === 'dropIn') {
      const easeOutQuart = 1 - Math.pow(1 - u, 4);
      this._dropOffsetY = (1 - easeOutQuart) * 3.2;
      if (u >= 1) { this._dropOffsetY = 0; this._anim = null; }
    } else if (a.type === 'goldenAscension') {
      const spin = easeOut(Math.min(1, u / 0.82)) * Math.PI * 6;
      this.ry = spin % (Math.PI * 2);
      if (u > 0.82) this.ry = (1 - easeInOut((u - 0.82) / 0.18)) * (this.ry > Math.PI ? this.ry - Math.PI * 2 : this.ry);
      this._camZoomOffset = -Math.sin(u * Math.PI) * 1.45;
      this._auraAlpha = Math.sin(u * Math.PI) * 0.95;
      this._raysAlpha = Math.sin(u * Math.PI) * 0.68;
      this._auraScale = 0.8 + Math.sin(u * Math.PI) * 0.75;
      if (!a.firedPeak && u > 0.72) {
        a.firedPeak = true;
        this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 52, 2.7);
        if (this.onReveal) this.onReveal('goldenAscension');
      }
      if (u >= 1) { this.ry = 0; this.rv = 0; this._anim = null; }
    } else if (a.type === 'spiralBurst') {
      this._camTiltZ = -0.075 * Math.sin(u * Math.PI);
      this._camZoomOffset = -Math.sin(u * Math.PI) * 1.6;
      this.ry = easeOut(u) * Math.PI * 6;
      this.fs = Math.sin(u * Math.PI * 2.5) * 0.34 * (1 - u);
      this.fx = Math.sin(u * Math.PI) * 0.24;
      this._auraAlpha = Math.sin(u * Math.PI) * 1.0;
      this._raysAlpha = Math.sin(u * Math.PI) * 0.74;
      this._auraScale = 0.85 + Math.sin(u * Math.PI) * 0.85;
      if (!a.firedPeak && u > 0.65) {
        a.firedPeak = true;
        this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 58, 2.9);
        if (this.onReveal) this.onReveal('spiralBurst');
      }
      if (u >= 1) { this.ry = 0; this.rv = -0.02; this._anim = null; }
    } else if (a.type === 'prismFlip') {
      if (u < 0.38) {
        const k = easeInOut(u / 0.38);
        this.ry = k * Math.PI;
        this.fx = -0.18 * Math.sin(k * Math.PI);
      } else {
        const k = easeInOut((u - 0.38) / 0.62);
        this.ry = Math.PI + k * Math.PI * 3;
        this.fx = 0;
      }
      this._camZoomOffset = -Math.sin(u * Math.PI) * 1.5;
      this._auraAlpha = Math.sin(u * Math.PI) * 0.95;
      this._raysAlpha = Math.sin(u * Math.PI) * 0.78;
      this._auraScale = 0.8 + Math.sin(u * Math.PI) * 0.9;
      if (!a.firedPeak && u > 0.78) {
        a.firedPeak = true;
        this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 54, 2.8);
        if (this.onReveal) this.onReveal('prismFlip');
      }
      if (u >= 1) { this.ry = 0; this.rv = 0; this._anim = null; }
    } else if (a.type === 'showcaseSpin') {
      this.ry = easeInOut(u) * Math.PI * 2;
      this.fx = Math.sin(u * Math.PI * 2) * 0.08;
      if (u >= 1) { this.ry = 0; this.rv = 0; this._anim = null; }
    }
  }

  _updateStraps(ch, ryRender) {
    const N = this.N, M = this.M;
    const pts = this._ptsBuf;
    const P = this._strapBuf;
    for (let k = 0; k <= M; k++) {
      const t = (k / M) * N, i = Math.min(N - 1, Math.floor(t)), f = t - i;
      const f2 = f * f, f3 = f2 * f;
      const a = ch[Math.max(0, i - 1)], b = ch[i], c = ch[i + 1], d = ch[Math.min(N, i + 2)];
      const o = k * 3;
      pts[o]     = 0.5 * (2 * b.x + (c.x - a.x) * f + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * f2 + (3 * b.x - a.x - 3 * c.x + d.x) * f3);
      pts[o + 1] = 0.5 * (2 * b.y + (c.y - a.y) * f + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * f2 + (3 * b.y - a.y - 3 * c.y + d.y) * f3);
      pts[o + 2] = 0.5 * (2 * b.z + (c.z - a.z) * f + (2 * a.z - 5 * b.z + 4 * c.z - d.z) * f2 + (3 * b.z - a.z - 3 * c.z + d.z) * f3);
    }
    const spread = this.wide ? 0.88 : 0.62;
    for (let n = 0; n < this.straps.length; n++) {
      const mesh = this.straps[n];
      const sign = n ? 1 : -1;
      for (let k = 0; k <= M; k++) {
        const u = k / M, s = Math.pow(1 - u, 1.15);
        const o = k * 3;
        P[o]     = pts[o] + sign * spread * s;
        P[o + 1] = pts[o + 1] + u * 0.13;
        P[o + 2] = pts[o + 2] + 0.02 * u + (n ? 0.010 : -0.010) * (1 - u * 0.85);
      }
      const pos = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
      let len = 0;
      for (let k = 0; k <= M; k++) {
        const o = k * 3;
        const ob = Math.max(0, k - 1) * 3;
        const oc = Math.min(M, k + 1) * 3;
        const ax = P[o], ay = P[o + 1], az = P[o + 2];
        const tx_ = P[oc] - P[ob], ty_ = P[oc + 1] - P[ob + 1], tz_ = P[oc + 2] - P[ob + 2];
        const tl = Math.hypot(tx_, ty_, tz_) || 1;
        const ux = tx_ / tl, uy = ty_ / tl, uz = tz_ / tl;
        let sx = -uy, sy = ux, sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
        const bx = -uz * sy, by = uz * sx, bz = ux * sy - uy * sx;
        const u = k / M;
        const tw = (ryRender * 0.22 + sign * 0.14) * Math.pow(u, 1.8);
        const ct = Math.cos(tw), st_ = Math.sin(tw), w = 0.105 * (1 - 0.22 * Math.pow(u, 5));
        const ox = (sx * ct + bx * st_) * w, oy = (sy * ct + by * st_) * w, oz = (bz * st_) * w;
        len += Math.hypot(ax - P[ob], ay - P[ob + 1], az - P[ob + 2]);
        pos.setXYZ(k * 2, ax + ox, ay + oy, az + oz);
        pos.setXYZ(k * 2 + 1, ax - ox, ay - oy, az - oz);
        const uvU = this.lanyardData.style === 'hcdc' ? u : len / 1.6;
        uv.setXY(k * 2, uvU, 1); uv.setXY(k * 2 + 1, uvU, 0);
      }
      pos.needsUpdate = uv.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
  }

  _loop() {
    if (this.destroyed) return;
    if (!this._isVisible) {
      this._raf = 0;
      this.lastTime = performance.now();
      return;
    }
    this._raf = requestAnimationFrame(() => this._loop());
    if (document.hidden || !this.chain.length) { this.lastTime = performance.now(); return; }

    const STEP = 1 / 120;
    const now = performance.now();
    const frameDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.acc += frameDt;
    this.lastTime = now;
    if (this.onBeforeStep) this.onBeforeStep(this, frameDt);
    const t = now / 1000;
    let steps = 0;
    while (this.acc >= STEP && steps < 6) {
      this._simStep(t);
      this.acc -= STEP;
      steps += 1;
    }
    if (steps === 6) this.acc = 0;

    // Sub-frame render interpolation: zero stutter across 60Hz, 120Hz, 144Hz & 240Hz displays
    const alpha = clamp(this.acc / STEP, 0, 1);
    const rc = this.renderChain;
    for (let i = 0; i <= this.N; i++) {
      const p0 = this.prevChain[i], p1 = this.chain[i];
      rc[i].x = p0.x + (p1.x - p0.x) * alpha;
      rc[i].y = p0.y + (p1.y - p0.y) * alpha;
      rc[i].z = p0.z + (p1.z - p0.z) * alpha;
    }
    const ryR = this._pRy + (this.ry - this._pRy) * alpha;
    const flipR = this._pFlip + (this.flipAngle - this._pFlip) * alpha;
    const fsR = this._pFs + (this.fs - this._pFs) * alpha;
    const fxR = this._pFx + (this.fx - this._pFx) * alpha;
    const zoomR = this._pZoom + (this._camZoomOffset - this._pZoom) * alpha;
    const tiltR = this._pTilt + (this._camTiltZ - this._pTilt) * alpha;

    const A = rc[this.N - 1], B = rc[this.N];
    const ropeZ = Math.atan2(B.x - A.x, -(B.y - A.y));
    const ropeX = Math.atan2(B.z - A.z, -(B.y - A.y));

    this.clip.position.set(B.x, B.y, B.z + 0.02);
    this.clip.rotation.set(ropeX * 0.85, 0, ropeZ);
    this.clipSwivel.rotation.y = ryR + flipR;
    this.clip.updateMatrixWorld(true);

    this.hookWorld.set(0, -0.695, 0).applyMatrix4(this.clip.matrixWorld);
    this.cardGroup.rotation.set(fxR, ryR + flipR, fsR);
    const slotDist = (this.showCase ? 1.048 : 0.92) * this.cardGroup.scale.x;
    this.cardOffset.set(0, -slotDist, 0).applyEuler(this.cardGroup.rotation);
    this.cardGroup.position.copy(this.hookWorld).add(this.cardOffset);

    const lift = Math.max(0, this.cardGroup.position.z);
    const k = this.cardGroup.scale.x * (1 + lift * 0.12);
    this.shadowMesh.position.set(this.cardGroup.position.x + 0.16 + lift * 0.18, this.cardGroup.position.y - 0.2 - lift * 0.14, -0.48);
    this.shadowMesh.rotation.z = fsR;
    this.shadowMesh.scale.set(
      k * 0.88 * Math.max(0.1, Math.abs(Math.cos(this.cardGroup.rotation.y))),
      k * 0.78 * Math.max(0.3, Math.abs(Math.cos(fxR))), 1
    );
    this.shadowMesh.material.opacity = Math.max(0.18, 0.48 - lift * 0.22);

    this._updateStraps(rc, ryR);

    /* 2s show -> fade out -> 3s rest -> diagonal shine reveal loop (or steady reveal on hover/drag) */
    if (this.frontOverlayTex) {
      this._revealTime += frameDt;
      const smooth = (a, b, x) => {
        const v = clamp((x - a) / (b - a), 0, 1);
        return v * v * (3 - 2 * v);
      };
      // Cycle: 0.0-0.6s shine sweep + fade in | 0.6-2.6s hold 2s | 2.6-3.2s fade out | 3.2-6.2s rest 3s
      const CYCLE = 6.2;
      const c = this._revealTime % CYCLE;
      let targetReveal = 0;
      let targetShine = 0;
      let targetSweep = -0.25;

      if (this._hovering || this.grab) {
        targetReveal = 1;
        targetShine = 0.22;
        targetSweep = 0.72 + Math.sin(t * 1.4) * 0.14;
      } else if (c < 0.6) {
        const p = smooth(0, 0.6, c);
        targetReveal = p;
        targetSweep = -0.2 + p * 1.75;
        targetShine = Math.sin(p * Math.PI);
      } else if (c < 2.6) {
        targetReveal = 1;
        targetShine = 0;
        targetSweep = 1.55;
      } else if (c < 3.2) {
        const p = smooth(2.6, 3.2, c);
        targetReveal = 1 - p;
        targetShine = 0;
        targetSweep = 1.55;
      } else {
        targetReveal = 0;
        targetShine = 0;
        targetSweep = -0.2;
      }

      const blend = 1 - Math.exp(-10 * frameDt);
      this._revealUniforms.uReveal.value += (targetReveal - this._revealUniforms.uReveal.value) * blend;
      this._revealUniforms.uShine.value += (targetShine - this._revealUniforms.uShine.value) * blend;
      this._revealUniforms.uSweep.value = targetSweep;
    }

    /* Update camera & golden reveal aura/rays */
    this.camera.position.z = this.baseZ + zoomR;
    this.camera.rotation.z = tiltR;
    if (this.cardAura && this.rayMesh) {
      this.cardAura.position.set(this.cardGroup.position.x, this.cardGroup.position.y, -0.35);
      this.cardAura.scale.setScalar(this._auraScale * this.cardGroup.scale.x);
      this.cardAura.material.opacity = this._auraAlpha;
      this.rayMesh.position.set(this.cardGroup.position.x, this.cardGroup.position.y, -0.38);
      this.rayMesh.scale.setScalar(this._auraScale * this.cardGroup.scale.x);
      this.rayMesh.material.opacity = this._raysAlpha;
      if (this._raysAlpha > 0.01) this.rayMesh.rotation.z += 0.008;
    }

    this.renderer.render(this.scene, this.camera);
  }

  /* ---------- Public API ---------- */

  playAnimation(type = 'goldenAscension') {
    this.flipTarget = 0; this.flipAngle = 0; this.flipVel = 0;
    if (type === 'dropIn') {
      this._dropOffsetY = 3.2;
      this._resetChain(true, 3.2);
      this.ry = 0.22; this.rv = -0.022; this.vfs = 0.014; this.fx = -0.10;
      this._pRy = this.ry; this._pFs = this.fs; this._pFx = this.fx;
      this._anim = { type: 'dropIn', elapsed: 0, duration: 1.35 };
    } else if (type === 'goldenAscension') {
      this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 32, 2.0);
      this._anim = { type: 'goldenAscension', elapsed: 0, duration: 2.1, firedPeak: false };
    } else if (type === 'spiralBurst') {
      this.impulse(0.08, -0.03, 0.2);
      this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 34, 2.2);
      this._anim = { type: 'spiralBurst', elapsed: 0, duration: 2.15, firedPeak: false };
    } else if (type === 'prismFlip') {
      this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 28, 1.8);
      this._anim = { type: 'prismFlip', elapsed: 0, duration: 2.2, firedPeak: false };
    } else if (type === 'showcaseSpin') {
      this._anim = { type: 'showcaseSpin', elapsed: 0, duration: 1.65 };
    } else if (type === 'celebrate') {
      this.impulse(0.095, -0.04, 0.24);
      this._burstSparks(this.cardGroup.position.x, this.cardGroup.position.y, 64, 3.0);
      this._auraAlpha = 0.85; this._raysAlpha = 0.55; this._auraScale = 1.35;
      if (this.onReveal) this.onReveal('celebrate');
    }
  }

  setAutoSpin(enabled, speed = 0.012) {
    this.autoSpin = !!enabled;
    this.autoSpinSpeed = speed;
  }

  setBreeze(strength) {
    this.breezeStrength = clamp(Number(strength) || 0, 0, 4);
  }

  setPhysicsPreset(preset) {
    if (['realistic', 'floaty', 'snappy'].includes(preset)) this.physicsPreset = preset;
  }

  flip() {
    this.flipTarget = this.flipTarget > Math.PI / 2 ? 0 : Math.PI;
    if (this.onFlip) this.onFlip(this.flipTarget > Math.PI / 2);
  }

  impulse(vx = 0.06, vy = -0.02, spin = 0.14) {
    if (!this.chain.length) return;
    const tip = this.chain[this.N];
    tip.px -= vx; tip.py -= vy;
    this.rv = clamp(this.rv + spin, -0.4, 0.4);
  }

  resetPhysics() {
    this.ry = this.rv = this.fs = this.vfs = this.fx = this.vfx = 0;
    this._resetChain(false);
  }

  setShowCase(show) {
    this.showCase = !!show;
    this.cardCase.visible = this.showCase;
    this.cardSlot.visible = !this.showCase;
  }

  updateCard(partial) {
    this.cardData = { ...this.cardData, ...partial };
    if (partial.edgeColor && this.edgeMat) this.edgeMat.color.set(partial.edgeColor);
    const nextFront = this._canvasTex(1080, 1440, g =>
      this.customDrawFront ? this.customDrawFront(g, this.cardData) : drawIdCardFront(g, this.cardData, this.font)
    );
    const nextBack = this._canvasTex(1080, 1440, g =>
      this.customDrawBack ? this.customDrawBack(g, this.cardData) : drawIdCardBack(g, this.cardData, this.font)
    );
    this.frontTex.dispose(); this.backTex.dispose();
    this.frontTex = nextFront; this.backTex = nextBack;
    this.frontFace.material.map = nextFront; this.frontFace.material.needsUpdate = true;
    this.backFace.material.map = nextBack; this.backFace.material.needsUpdate = true;

    if (this.customDrawFrontOverlay) {
      const nextOverlay = this._canvasTex(1080, 1440, g => this.customDrawFrontOverlay(g, this.cardData));
      if (this.frontOverlayTex) this.frontOverlayTex.dispose();
      this.frontOverlayTex = nextOverlay;
      this._revealUniforms.uOverlayMap.value = nextOverlay;
    }
  }

  updateLanyard(partial) {
    this.lanyardData = { ...this.lanyardData, ...partial };
    const strapWrap = this.lanyardData.style === 'hcdc' ? this.THREE.ClampToEdgeWrapping : this.THREE.RepeatWrapping;
    const nextLeft = this._canvasTex(1536, 192, g => drawStrapTexture(g, this.lanyardData, this.font, 'left'));
    nextLeft.wrapS = strapWrap;
    const nextRight = this._canvasTex(1536, 192, g => drawStrapTexture(g, this.lanyardData, this.font, 'right'));
    nextRight.wrapS = strapWrap;
    if (this.strapTexLeft) this.strapTexLeft.dispose();
    if (this.strapTexRight) this.strapTexRight.dispose();
    this.strapTexLeft = nextLeft;
    this.strapTexRight = nextRight;
    this.strapTex = nextLeft;
    this.straps.forEach((m, idx) => {
      m.material.map = idx ? nextRight : nextLeft;
      m.material.needsUpdate = true;
    });

    if (partial.carabinerBrand !== undefined) {
      const ns = this._canvasTex(128, 512, g => this._drawSpineCanvas(g));
      this.spineTex.dispose(); this.spineTex = ns;
      this.spineLabelMats.forEach(m => { m.map = ns; m.needsUpdate = true; });
    }
    if (partial.carabinerCode !== undefined || partial.carabinerTag !== undefined) {
      const ng = this._canvasTex(128, 512, g => this._drawGateCanvas(g));
      this.gateTex.dispose(); this.gateTex = ng;
      this.gateLabelMats.forEach(m => { m.map = ng; m.needsUpdate = true; });
    }
    if (partial.carabinerFinish) {
      const fin = CARABINER_FINISHES[partial.carabinerFinish] || CARABINER_FINISHES['black-chrome'];
      this.carabinerBodyMat.color.setHex(fin.body);
      this.carabinerBodyMat.roughness = fin.rough;
      this.carabinerPlateMat.color.setHex(fin.plate);
      this.carabinerPlateMat.roughness = Math.min(0.24, fin.rough + 0.07);
    }
  }

  downloadPNG(side = 'front', filename) {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1440;
    const g = c.getContext('2d');
    if (side === 'back') {
      if (this.customDrawBack) this.customDrawBack(g, this.cardData);
      else drawIdCardBack(g, this.cardData, this.font);
    } else {
      if (this.customDrawFront) this.customDrawFront(g, this.cardData);
      else drawIdCardFront(g, this.cardData, this.font);
    }
    const a = document.createElement('a');
    a.download = filename || `${(this.cardData.name || 'id-card').toLowerCase().replace(/\s+/g, '-')}-${side}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  }

  exportConfig() {
    const { logoImage, backTopImage, backBottomImage, ...card } = this.cardData;
    return { showCase: this.showCase, card, lanyard: { ...this.lanyardData } };
  }

  setVisible(visible) {
    const next = !!visible;
    if (this._isVisible === next) return;
    this._isVisible = next;
    this.canvas.style.visibility = next ? 'visible' : 'hidden';
    if (!next) {
      if (this._setCursor) this._setCursor('');
      if (this._raf) {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
      return;
    }
    this.lastTime = performance.now();
    if (!this._raf && !this.destroyed) this._loop();
  }

  setDynamicAnchor(ax, ayExtra = 0, scaleFactor = 1) {
    const dAx = ax - this.AX;
    const dAy = ayExtra - this._anchorYExtra;
    this.AX = ax;
    this._anchorYExtra = ayExtra;

    // Carry the rope cleanly along with page scroll (90% X, 96% Y) so scrolling never whips or spins the card wildly
    if (this.chain.length && (Math.abs(dAx) > 1e-6 || Math.abs(dAy) > 1e-6)) {
      const carryX = dAx * 0.90;
      const carryY = dAy * 0.96;
      for (let i = 1; i <= this.N; i++) {
        this.chain[i].x += carryX;
        this.chain[i].px += carryX;
        this.chain[i].y += carryY;
        this.chain[i].py += carryY;
        if (this.prevChain[i]) {
          this.prevChain[i].x += carryX;
          this.prevChain[i].y += carryY;
        }
      }
      this.chain[0].x = ax;
      this.chain[0].px = ax;
      this.chain[0].y = this.AY + ayExtra + this._dropOffsetY;
      this.chain[0].py = this.chain[0].y;
      if (this.prevChain[0]) {
        this.prevChain[0].x = ax;
        this.prevChain[0].y = this.chain[0].y;
      }
    }

    if (this._baseK) {
      const k = clamp(this._baseK * scaleFactor, 0.55, 1.48);
      const cs = clamp(k, 0.72, 1.18);
      this.cardGroup.scale.setScalar(k);
      this.clip.scale.setScalar(cs);
    }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this._raf);
    if (this._hoverRaf) cancelAnimationFrame(this._hoverRaf);
    this._ro && this._ro.disconnect();
    if (this.windowPointerEvents) {
      window.removeEventListener('pointerdown', this._onPointerDown);
    } else {
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    if (this._setCursor) this._setCursor('');
    this.scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => { if (m.map) m.map.dispose(); if (m.bumpMap) m.bumpMap.dispose(); m.dispose(); });
      }
    });
    if (this.frontOverlayTex) this.frontOverlayTex.dispose();
    if (this.env) this.env.dispose();
    this.renderer.dispose();
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}
