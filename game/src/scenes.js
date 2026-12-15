// Painted scenes for Twin Pictures. Each scene is drawn twice on a 560x420
// canvas: once as the original and once as its twin. The twin flips exactly
// the details listed in that scene's differences, nothing else.

export const SCENE_W = 560;
export const SCENE_H = 420;

/* ---------------- small painting helpers ---------------- */

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function line(g, x1, y1, x2, y2, stroke, width = 3) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = 'round'; g.stroke();
}
function star(g, x, y, r, fill, points = 5) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath(); g.fillStyle = fill; g.fill();
}
function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) gr.addColorStop(at, color);
  return gr;
}
function shadow(g, x, y, rx, ry) {
  ell(g, x, y, rx, ry, 'rgba(20,8,30,0.28)');
}
function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 2, x, y, r);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(255,220,140,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
function sparkleField(g, seed, count, w, h, color) {
  let s = seed;
  const next = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) {
    const x = next() * w, y = next() * h, r = 1 + next() * 2.2;
    circ(g, x, y, r, color);
  }
}

/* ---------------- shared props ---------------- */

function drawLantern(g, x, y, body, trim, scale = 1) {
  glow(g, x, y, 52 * scale, 'rgba(255,205,110,0.35)');
  line(g, x, y - 58 * scale, x, y - 26 * scale, 'rgba(40,20,10,0.8)', 3);
  rr(g, x - 13 * scale, y - 30 * scale, 26 * scale, 9 * scale, 3);
  g.fillStyle = trim; g.fill();
  ell(g, x, y, 30 * scale, 27 * scale, body);
  g.strokeStyle = 'rgba(90,30,10,0.45)'; g.lineWidth = 2;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    g.beginPath(); g.ellipse(x, y, Math.abs(30 * k) * scale + 2, 27 * scale, 0, 0, Math.PI * 2); g.stroke();
  }
  ell(g, x - 9 * scale, y - 8 * scale, 8 * scale, 12 * scale, 'rgba(255,255,235,0.55)');
  rr(g, x - 13 * scale, y + 22 * scale, 26 * scale, 9 * scale, 3);
  g.fillStyle = trim; g.fill();
  for (let i = -2; i <= 2; i++) line(g, x + i * 5 * scale, y + 31 * scale, x + i * 6 * scale, y + 46 * scale, trim, 2.5);
  star(g, x, y, 8 * scale, 'rgba(255,246,200,0.9)');
}
function drawJar(g, x, y, body, lid) {
  rr(g, x - 15, y - 26, 30, 40, 9); g.fillStyle = body; g.fill();
  rr(g, x - 11, y - 34, 22, 10, 4); g.fillStyle = lid; g.fill();
  ell(g, x - 6, y - 8, 4.5, 11, 'rgba(255,255,255,0.5)');
  circ(g, x + 4, y + 4, 5, 'rgba(255,255,255,0.35)');
}
function drawCat(g, x, y, fur, bow) {
  shadow(g, x, y + 34, 44, 10);
  g.strokeStyle = fur; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 26, y + 26); g.quadraticCurveTo(x + 58, y + 18, x + 52, y - 14); g.stroke();
  line(g, x + 54, y - 2, x + 46, y + 2, 'rgba(60,30,20,0.5)', 4);
  ell(g, x, y + 12, 32, 26, fur);
  ell(g, x - 4, y + 18, 17, 15, 'rgba(255,248,235,0.85)');
  circ(g, x - 6, y - 22, 23, fur);
  tri(g, x - 26, y - 34, x - 20, y - 54, x - 8, y - 40, fur);
  tri(g, x + 2, y - 42, x + 14, y - 54, x + 16, y - 32, fur);
  tri(g, x - 21, y - 38, x - 19, y - 48, x - 12, y - 39, '#ffb3c2');
  tri(g, x + 6, y - 40, x + 12, y - 48, x + 13, y - 36, '#ffb3c2');
  circ(g, x - 14, y - 24, 3.2, '#2b1a12'); circ(g, x + 3, y - 24, 3.2, '#2b1a12');
  tri(g, x - 8, y - 17, x - 3, y - 17, x - 5.5, y - 13, '#e56b8c');
  g.strokeStyle = 'rgba(43,26,18,0.7)'; g.lineWidth = 1.6;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(x - 5 + s * 8, y - 15 + i * 3);
    g.lineTo(x - 5 + s * 24, y - 18 + i * 5); g.stroke();
  }
  // bow on the left ear — one of the workshop differences
  tri(g, x - 24, y - 46, x - 38, y - 56, x - 37, y - 38, bow);
  tri(g, x - 24, y - 46, x - 12, y - 58, x - 11, y - 38, bow);
  circ(g, x - 24, y - 46, 5, bow);
  ell(g, x - 18, y + 34, 12, 6, fur); ell(g, x + 14, y + 34, 12, 6, fur);
}
function drawPlant(g, x, y, withFlower) {
  shadow(g, x, y + 40, 34, 8);
  tri(g, x - 24, y + 6, x + 24, y + 6, x + 17, y + 42, '#c65b39');
  tri(g, x - 24, y + 6, x + 24, y + 6, x + 21, y + 20, '#a8482c');
  rr(g, x - 27, y - 4, 54, 13, 5); g.fillStyle = '#d96f47'; g.fill();
  g.strokeStyle = '#2e7d4f'; g.lineWidth = 4; g.lineCap = 'round';
  const leaves = [[-26, -34, -0.7], [-12, -48, -0.3], [4, -54, 0.1], [20, -42, 0.5], [30, -24, 0.85]];
  for (const [dx, dy, rot] of leaves) {
    g.beginPath(); g.moveTo(x, y - 2); g.quadraticCurveTo(x + dx * 0.5, y + dy * 0.6, x + dx, y + dy); g.stroke();
    ell(g, x + dx, y + dy, 13, 6.5, '#3fae6a', rot);
    ell(g, x + dx - 3, y + dy - 2, 7, 3, '#63c98a', rot);
  }
  if (withFlower) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ell(g, x + 2 + Math.cos(a) * 10, y - 58 + Math.sin(a) * 10, 8, 5.5, '#ff9f43', a);
    }
    circ(g, x + 2, y - 58, 6.5, '#ffe08a');
  }
}
function drawGull(g, x, y, s = 1) {
  g.strokeStyle = '#ffffff'; g.lineWidth = 4 * s; g.lineCap = 'round';
  g.beginPath(); g.arc(x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  g.beginPath(); g.arc(x + 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  ell(g, x, y + 2 * s, 7 * s, 4.5 * s, '#ffffff');
  circ(g, x + 8 * s, y - 1 * s, 3.6 * s, '#ffffff');
  tri(g, x + 11 * s, y - 1 * s, x + 17 * s, y + 1 * s, x + 11 * s, y + 2.5 * s, '#ffb52e');
}
function drawTulip(g, x, y, petal) {
  line(g, x, y, x, y - 34, '#2e7d4f', 4);
  ell(g, x - 9, y - 12, 11, 5, '#3fae6a', -0.6);
  ell(g, x + 9, y - 18, 11, 5, '#35965c', 0.6);
  g.beginPath();
  g.moveTo(x - 11, y - 52); g.quadraticCurveTo(x - 12, y - 30, x, y - 28);
  g.quadraticCurveTo(x + 12, y - 30, x + 11, y - 52);
  g.lineTo(x + 5, y - 44); g.lineTo(x, y - 54); g.lineTo(x - 5, y - 44);
  g.closePath(); g.fillStyle = petal; g.fill();
  ell(g, x - 4, y - 42, 3.5, 8, 'rgba(255,255,255,0.45)');
}

/* ---------------- level 1: Lantern Workshop ---------------- */

function paintWorkshop(g, alt) {
  g.fillStyle = grad(g, 0, 0, 0, 420, [[0, '#5b2a4a'], [0.62, '#7a3550'], [1, '#8a4a3a']]);
  g.fillRect(0, 0, 560, 420);
  // wall panels and wainscot
  g.fillStyle = 'rgba(255,210,160,0.07)';
  for (let x = 18; x < 560; x += 92) g.fillRect(x, 18, 64, 292);
  g.fillStyle = '#4a2438'; g.fillRect(0, 308, 560, 10);
  // floorboards
  g.fillStyle = grad(g, 0, 318, 0, 420, [[0, '#8a5a34'], [1, '#6b4023']]);
  g.fillRect(0, 318, 560, 102);
  g.strokeStyle = 'rgba(50,26,10,0.5)'; g.lineWidth = 2;
  for (let x = -40; x < 600; x += 72) { g.beginPath(); g.moveTo(x, 318); g.lineTo(x - 26, 420); g.stroke(); }
  g.beginPath(); g.moveTo(0, 356); g.lineTo(560, 356); g.stroke();
  g.beginPath(); g.moveTo(0, 390); g.lineTo(560, 390); g.stroke();

  // arched window with the moon (difference: full moon / crescent)
  rr(g, 34, 30, 128, 164, 60); g.fillStyle = '#3a1e2e'; g.fill();
  rr(g, 44, 40, 108, 144, 52);
  g.fillStyle = grad(g, 0, 40, 0, 184, [[0, '#16264f'], [1, '#33507e']]); g.fill();
  g.save(); rr(g, 44, 40, 108, 144, 52); g.clip();
  sparkleField(g, 12345, 26, 160, 190, 'rgba(255,246,200,0.9)');
  glow(g, 116, 80, 44, 'rgba(255,240,190,0.5)');
  circ(g, 116, 80, 21, '#ffeeb8');
  circ(g, 108, 73, 4.5, '#eed9a0'); circ(g, 123, 88, 3.4, '#eed9a0');
  if (alt('moon')) circ(g, 130, 72, 18, '#1d3260');
  tri(g, 30, 184, 92, 128, 150, 184, '#101d3a');
  tri(g, 84, 184, 138, 140, 176, 184, '#0b152c');
  g.restore();
  line(g, 98, 42, 98, 182, '#3a1e2e', 7); line(g, 46, 118, 150, 118, '#3a1e2e', 7);
  rr(g, 28, 188, 140, 12, 5); g.fillStyle = '#5a3040'; g.fill();
  // little pots on the sill
  drawJar(g, 66, 186, '#2ec4b6', '#0f5e63');
  drawJar(g, 132, 186, '#ff8fab', '#b83a5e');

  // string of tiny bulbs across the top
  g.strokeStyle = 'rgba(30,14,20,0.75)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(168, 16); g.quadraticCurveTo(360, 58, 552, 14); g.stroke();
  const bulbColors = ['#ffd166', '#ff8fab', '#7be0d3', '#ffb52e', '#c3a6ff'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 178 + t * 364, y = 20 + Math.sin(t * Math.PI) * 26;
    line(g, x, y - 6, x, y + 3, 'rgba(30,14,20,0.8)', 2);
    glow(g, x, y + 9, 15, 'rgba(255,215,140,0.4)');
    circ(g, x, y + 9, 5.5, bulbColors[i % bulbColors.length]);
  }

  // hanging lanterns (difference: middle lantern colour)
  drawLantern(g, 216, 104, '#ff8fab', '#8a2a4a', 0.92);
  drawLantern(g, 308, 92, alt('lantern') ? '#2ec4b6' : '#e63950', '#7a1f2e', 1.05);
  drawLantern(g, 402, 108, '#ffb52e', '#8a5a10', 0.9);
  drawLantern(g, 500, 66, '#c3a6ff', '#5a3a9e', 0.72);

  // wall clock (difference: the time it shows)
  shadow(g, 258, 196, 40, 8);
  circ(g, 255, 162, 37, '#5a3040'); circ(g, 255, 162, 31, '#fff3d6');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 255 + Math.sin(a) * 25, 162 - Math.cos(a) * 25, i % 3 === 0 ? 3 : 1.8, '#8a5a34');
  }
  const hourA = alt('clock') ? 2.6 : 0.55, minA = alt('clock') ? 5.5 : 3.6;
  line(g, 255, 162, 255 + Math.sin(hourA) * 16, 162 - Math.cos(hourA) * 16, '#3a2410', 5);
  line(g, 255, 162, 255 + Math.sin(minA) * 24, 162 - Math.cos(minA) * 24, '#3a2410', 3.5);
  circ(g, 255, 162, 4, '#e63950');

  // framed poster of a paper crane
  rr(g, 176, 196, 74, 92, 6); g.fillStyle = '#3a1e2e'; g.fill();
  rr(g, 183, 203, 60, 78, 4); g.fillStyle = '#f7e8c8'; g.fill();
  tri(g, 196, 252, 228, 222, 222, 256, '#e63950');
  tri(g, 228, 222, 240, 244, 222, 256, '#ff8fab');
  tri(g, 196, 252, 210, 262, 222, 256, '#b83a5e');
  circ(g, 200, 216, 7, '#ffb52e');

  // shelves with jars and books (difference: one jar gone)
  for (const sy of [168, 232]) {
    rr(g, 398, sy, 148, 10, 4); g.fillStyle = '#5a3423'; g.fill();
    tri(g, 410, sy + 10, 410, sy + 26, 426, sy + 10, '#43261a');
    tri(g, 534, sy + 10, 534, sy + 26, 518, sy + 10, '#43261a');
  }
  drawJar(g, 424, 166, '#ffd166', '#b97a08');
  drawJar(g, 458, 166, '#7be0d3', '#0f5e63');
  if (!alt('jar')) drawJar(g, 492, 166, '#ff8fab', '#b83a5e');
  drawJar(g, 524, 166, '#a7e08b', '#4a7a2e');
  const bookCols = ['#e63950', '#2ec4b6', '#ffb52e', '#7a5fd0', '#ff8fab', '#3fae6a'];
  bookCols.forEach((c, i) => {
    const bx = 408 + i * 17, bh = 40 + (i % 3) * 6;
    rr(g, bx, 232 - bh, 14, bh, 3); g.fillStyle = c; g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(bx + 3, 240 - bh, 8, 3);
  });
  drawLantern(g, 528, 206, '#ffd166', '#8a5a10', 0.55);

  // work table with teapot, cups and paper sheets
  shadow(g, 290, 402, 168, 14);
  rr(g, 148, 296, 284, 16, 6); g.fillStyle = '#7a4a28'; g.fill();
  rr(g, 148, 296, 284, 6, 3); g.fillStyle = '#96602f'; g.fill();
  for (const lx of [166, 398]) { rr(g, lx, 312, 14, 84, 4); g.fillStyle = '#5f3a1e'; g.fill(); }
  rr(g, 330, 282, 74, 14, 3); g.fillStyle = '#fff3d6'; g.fill();
  rr(g, 338, 274, 66, 12, 3); g.fillStyle = '#ffe3ec'; g.fill();
  star(g, 368, 280, 6, '#e63950');
  // teapot
  ell(g, 226, 274, 34, 24, '#2a9d8f');
  ell(g, 226, 282, 34, 16, '#21867a');
  tri(g, 256, 268, 282, 252, 260, 282, '#2a9d8f');
  g.strokeStyle = '#21867a'; g.lineWidth = 7;
  g.beginPath(); g.arc(196, 272, 15, Math.PI * 0.55, Math.PI * 1.5); g.stroke();
  circ(g, 226, 250, 7, '#ffd166');
  ell(g, 214, 264, 10, 6, 'rgba(255,255,255,0.5)', -0.5);
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3;
  for (const sx of [218, 234]) {
    g.beginPath(); g.moveTo(sx, 238);
    g.quadraticCurveTo(sx - 6, 226, sx + 2, 214); g.stroke();
  }
  // cups and a candle
  for (const [cx, cc] of [[292, '#ff8fab'], [318, '#ffd166']]) {
    rr(g, cx - 11, 278, 22, 17, 5); g.fillStyle = cc; g.fill();
    ell(g, cx, 279, 11, 3.5, '#6b4023');
  }
  rr(g, 176, 272, 12, 24, 3); g.fillStyle = '#fff3d6'; g.fill();
  glow(g, 182, 262, 22, 'rgba(255,205,110,0.55)');
  ell(g, 182, 263, 4.5, 8, '#ffb52e'); ell(g, 182, 266, 2.2, 4.5, '#fff3d6');

  // rug with diamond pattern (difference: centre diamond missing)
  ell(g, 268, 384, 150, 30, '#7a2a4a');
  ell(g, 268, 384, 132, 24, '#93355c');
  const diamonds = [[168, 384], [218, 384], [268, 384], [318, 384], [368, 384]];
  diamonds.forEach(([dx, dy], i) => {
    if (i === 2 && alt('rug')) return;
    tri(g, dx, dy - 13, dx + 16, dy, dx, dy + 13, '#ffd166');
    tri(g, dx, dy - 13, dx - 16, dy, dx, dy + 13, '#ffb52e');
    circ(g, dx, dy, 3.5, '#7a2a4a');
  });

  // plant (difference: its orange flower), a basket of paper rolls,
  // and the cat in front of it (difference: bow colour)
  drawPlant(g, 72, 356, !alt('flower'));
  tri(g, 404, 360, 448, 360, 441, 400, '#a8763e');
  tri(g, 404, 360, 448, 360, 444, 377, '#8a5f30');
  for (const [rx, rc] of [[415, '#ffe3ec'], [428, '#d8f3ee'], [439, '#fff3d6']]) {
    rr(g, rx - 6, 322, 12, 44, 6); g.fillStyle = rc; g.fill();
    ell(g, rx, 323, 6, 3, '#cbb490');
  }
  drawCat(g, 492, 356, '#f2a65a', alt('bow') ? '#3a86ff' : '#ff5d8f');
}

/* ---------------- level 2: Seaside Market ---------------- */

function paintMarket(g, alt) {
  g.fillStyle = grad(g, 0, 0, 0, 420, [[0, '#7fd4f2'], [0.42, '#bdeef7'], [0.43, '#2a9db8'], [0.66, '#1f87a3'], [0.67, '#f7dfae'], [1, '#eec98d']]);
  g.fillRect(0, 0, 560, 420);
  // sun (difference: its rays)
  glow(g, 488, 62, 78, 'rgba(255,225,140,0.65)');
  if (!alt('sun')) {
    g.strokeStyle = '#ffb52e'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      g.beginPath();
      g.moveTo(488 + Math.cos(a) * 40, 62 + Math.sin(a) * 40);
      g.lineTo(488 + Math.cos(a) * 56, 62 + Math.sin(a) * 56);
      g.stroke();
    }
  }
  circ(g, 488, 62, 34, '#ffd93d');
  circ(g, 478, 56, 4, '#8a5a10'); circ(g, 498, 56, 4, '#8a5a10');
  g.strokeStyle = '#8a5a10'; g.lineWidth = 3.5;
  g.beginPath(); g.arc(488, 64, 13, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  ell(g, 468, 68, 6, 4, 'rgba(255,140,90,0.7)'); ell(g, 508, 68, 6, 4, 'rgba(255,140,90,0.7)');
  // clouds
  for (const [cx, cy, s] of [[120, 52, 1], [300, 36, 0.8], [400, 88, 0.65]]) {
    ell(g, cx, cy, 42 * s, 17 * s, 'rgba(255,255,255,0.95)');
    ell(g, cx - 24 * s, cy + 5 * s, 28 * s, 13 * s, 'rgba(255,255,255,0.95)');
    ell(g, cx + 26 * s, cy + 5 * s, 30 * s, 14 * s, 'rgba(255,255,255,0.95)');
    ell(g, cx, cy + 10 * s, 44 * s, 10 * s, 'rgba(214,240,250,0.9)');
  }
  // gulls (difference: the middle gull)
  drawGull(g, 196, 96, 1);
  if (!alt('gull')) drawGull(g, 262, 70, 0.85);
  drawGull(g, 338, 108, 0.7);
  drawGull(g, 84, 118, 0.75);

  // distant headland and lighthouse (difference: its flag)
  tri(g, -10, 196, 120, 150, 210, 196, '#5aa88a');
  tri(g, 60, 196, 150, 158, 230, 196, '#478a70');
  rr(g, 40, 96, 26, 74, 4); g.fillStyle = '#ffffff'; g.fill();
  g.fillStyle = '#e63950'; g.fillRect(40, 112, 26, 13); g.fillRect(40, 140, 26, 13);
  tri(g, 36, 98, 53, 78, 70, 98, '#37474f');
  rr(g, 46, 84, 14, 14, 3); g.fillStyle = '#ffd93d'; g.fill();
  line(g, 53, 78, 53, 56, '#37474f', 3);
  if (!alt('flag')) tri(g, 53, 56, 76, 62, 53, 69, '#e63950');
  rr(g, 48, 156, 10, 14, 4); g.fillStyle = '#37474f'; g.fill();

  // sea sparkle and waves
  sparkleField(g, 777, 40, 560, 90, 'rgba(255,255,255,0.35)');
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.lineCap = 'round';
  for (const [wx, wy, wl] of [[90, 262, 46], [240, 248, 58], [410, 264, 52], [510, 240, 40], [170, 272, 40], [330, 274, 48]]) {
    g.beginPath(); g.arc(wx, wy, wl / 2, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  // boats (difference: big sail colour)
  const boat = (x, y, s, sail, hull) => {
    line(g, x, y - 58 * s, x, y + 4 * s, '#6b4023', 4 * s);
    tri(g, x + 4 * s, y - 56 * s, x + 4 * s, y - 6 * s, x + 40 * s, y - 6 * s, sail);
    tri(g, x - 4 * s, y - 48 * s, x - 4 * s, y - 6 * s, x - 30 * s, y - 6 * s, '#ffffff');
    tri(g, x - 42 * s, y, x + 46 * s, y, x + 30 * s, y + 18 * s, hull);
    tri(g, x - 42 * s, y, x - 30 * s, y + 18 * s, x + 30 * s, y + 18 * s, hull);
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - 42 * s, y - 2 * s, 88 * s, 4 * s);
  };
  boat(150, 228, 1, alt('sail') ? '#7a5fd0' : '#e63950', '#8a5a34');
  boat(392, 214, 0.72, '#ffd93d', '#5f7a8a');
  boat(500, 238, 0.55, '#2ec4b6', '#8a5a34');

  // market stalls (difference: right awning stripe colour)
  const stall = (x, awnA, awnB, goods) => {
    shadow(g, x + 78, 402, 92, 12);
    rr(g, x + 6, 330, 144, 62, 6); g.fillStyle = '#a8763e'; g.fill();
    g.strokeStyle = 'rgba(80,50,20,0.55)'; g.lineWidth = 2.5;
    for (let px = x + 30; px < x + 150; px += 24) { g.beginPath(); g.moveTo(px, 332); g.lineTo(px, 390); g.stroke(); }
    rr(g, x, 318, 156, 14, 5); g.fillStyle = '#8a5f30'; g.fill();
    line(g, x + 12, 318, x + 12, 262, '#6b4023', 6);
    line(g, x + 144, 318, x + 144, 262, '#6b4023', 6);
    for (let i = 0; i < 6; i++) {
      const sx = x - 6 + i * 28;
      g.beginPath();
      g.moveTo(sx, 262); g.lineTo(sx + 28, 262); g.lineTo(sx + 34, 292);
      g.quadraticCurveTo(sx + 14, 302, sx - 6, 292); g.closePath();
      g.fillStyle = i % 2 === 0 ? awnA : awnB; g.fill();
    }
    goods(x);
  };
  stall(56, '#e63950', '#ffffff', (x) => {
    // fish crates and jars on the left stall
    for (const [fx, fc] of [[x + 34, '#4da3ff'], [x + 76, '#7be0d3'], [x + 118, '#4da3ff']]) {
      ell(g, fx, 306, 19, 9, fc);
      tri(g, fx + 16, 306, fx + 28, 297, fx + 28, 315, fc);
      circ(g, fx - 11, 303, 2.6, '#123');
    }
    drawJar(g, x + 30, 330, '#ffd166', '#b97a08');
    drawJar(g, x + 126, 330, '#ff8fab', '#b83a5e');
  });
  stall(348, alt('awning') ? '#2a9d8f' : '#ffb52e', '#ffffff', (x) => {
    // bread and cheese on the right stall
    for (const bx of [x + 36, x + 78, x + 120]) {
      ell(g, bx, 306, 20, 11, '#e0a458');
      g.strokeStyle = '#b97a3a'; g.lineWidth = 2.5;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(bx + i * 9 - 4, 300); g.lineTo(bx + i * 9 + 3, 307); g.stroke(); }
    }
    tri(g, x + 58, 330, x + 98, 330, x + 78, 312, '#ffd93d');
    circ(g, x + 76, 324, 4, '#e8b93a'); circ(g, x + 86, 327, 3, '#e8b93a');
  });

  // bunting between two poles (difference: one flag's colour)
  line(g, 96, 286, 96, 392, '#6b4023', 6); line(g, 468, 286, 468, 392, '#6b4023', 6);
  g.strokeStyle = 'rgba(80,50,20,0.8)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(96, 290); g.quadraticCurveTo(282, 338, 468, 290); g.stroke();
  const flagCols = ['#e63950', '#ffd93d', '#2ec4b6', '#ff8fab', '#7a5fd0', '#ffb52e', '#3fae6a', '#ff6b6b', '#4da3ff'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 96 + t * 372, y = 290 + Math.sin(t * Math.PI) * 24;
    const col = i === 4 && alt('bunting') ? '#ffffff' : flagCols[i];
    tri(g, x - 13, y, x + 13, y, x, y + 26, col);
    if (i === 4 && !alt('bunting')) star(g, x, y + 9, 5, '#ffffff');
  }


  // crate of oranges between the stalls (difference: one orange gone)
  shadow(g, 282, 404, 58, 10);
  const oranges = [[252, 368], [278, 362], [304, 368], [265, 348], [291, 348], [278, 330]];
  oranges.forEach(([ox, oy], i) => {
    if (i === 5 && alt('orange')) return;
    circ(g, ox, oy, 14, '#ff9f1c');
    ell(g, ox - 5, oy - 5, 4.5, 3, 'rgba(255,255,255,0.55)', -0.6);
    ell(g, ox + 3, oy - 14, 6, 3, '#3fae6a', 0.5);
  });
  rr(g, 232, 372, 100, 30, 5); g.fillStyle = '#a8763e'; g.fill();
  g.strokeStyle = 'rgba(80,50,20,0.6)'; g.lineWidth = 3;
  g.strokeRect(236, 376, 92, 22);
  line(g, 232, 387, 332, 387, 'rgba(80,50,20,0.6)', 3);

  // beach details: umbrella, bucket, shells, crab (difference: the crab)
  line(g, 36, 402, 58, 330, '#8a5f30', 5);
  g.beginPath(); g.arc(58, 332, 46, Math.PI, Math.PI * 2); g.closePath();
  g.fillStyle = '#2ec4b6'; g.fill();
  g.beginPath(); g.arc(58, 332, 46, Math.PI * 1.25, Math.PI * 1.5); g.lineTo(58, 332); g.closePath();
  g.fillStyle = '#ffffff'; g.fill();
  g.beginPath(); g.arc(58, 332, 46, Math.PI * 1.75, Math.PI * 2); g.lineTo(58, 332); g.closePath();
  g.fillStyle = '#ffffff'; g.fill();
  tri(g, 512, 378, 540, 378, 534, 404, '#e63950');
  rr(g, 510, 372, 32, 9, 4); g.fillStyle = '#b83a5e'; g.fill();
  star(g, 526, 392, 7, '#ffffff');
  for (const [sx, sy, sc] of [[150, 404, '#ff8fab'], [420, 406, '#ffb3c2'], [96, 392, '#ffffff']]) {
    ell(g, sx, sy, 10, 6, sc);
    g.strokeStyle = 'rgba(160,90,90,0.6)'; g.lineWidth = 1.8;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(sx, sy + 5); g.lineTo(sx + i * 4, sy - 5); g.stroke(); }
  }
  if (!alt('crab')) {
    const cx = 472, cy = 398;
    ell(g, cx, cy, 17, 11, '#ff6b4a');
    circ(g, cx - 6, cy - 12, 4.5, '#ff6b4a'); circ(g, cx + 6, cy - 12, 4.5, '#ff6b4a');
    circ(g, cx - 6, cy - 13, 2, '#2b1a12'); circ(g, cx + 6, cy - 13, 2, '#2b1a12');
    circ(g, cx - 24, cy - 8, 8, '#ff6b4a'); circ(g, cx + 24, cy - 8, 8, '#ff6b4a');
    g.strokeStyle = '#e0522e'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(cx + s * 14, cy + 4 + i * 3);
      g.lineTo(cx + s * (26 + i * 3), cy + 10 + i * 2); g.stroke();
    }
    g.strokeStyle = '#7a2410'; g.lineWidth = 2.2;
    g.beginPath(); g.arc(cx, cy + 1, 6, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
}

/* ---------------- level 3: Garden Observatory ---------------- */

function paintObservatory(g, alt) {
  g.fillStyle = grad(g, 0, 0, 0, 420, [[0, '#0d1440'], [0.55, '#1d2a63'], [0.78, '#274b5e'], [1, '#1c4034']]);
  g.fillRect(0, 0, 560, 420);
  sparkleField(g, 4242, 90, 560, 260, 'rgba(255,246,220,0.85)');
  sparkleField(g, 991, 40, 560, 200, 'rgba(160,210,255,0.7)');
  // ringed planet (difference: its ring)
  glow(g, 92, 76, 66, 'rgba(190,170,255,0.4)');
  circ(g, 92, 76, 30, '#c9a7eb');
  g.save(); circ(g, 92, 76, 30, null); g.clip();
  g.fillStyle = '#b18fe0'; g.fillRect(60, 66, 66, 9); g.fillRect(60, 86, 66, 7);
  ell(g, 104, 62, 9, 5, 'rgba(255,255,255,0.5)', -0.4);
  g.restore();
  if (!alt('ring')) {
    g.strokeStyle = '#ffd9a0'; g.lineWidth = 7;
    g.beginPath(); g.ellipse(92, 80, 52, 15, -0.28, Math.PI * 0.05, Math.PI * 0.95); g.stroke();
    g.strokeStyle = '#f2b879'; g.lineWidth = 5;
    g.beginPath(); g.ellipse(92, 80, 52, 15, -0.28, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }
  // crescent moon and a small companion planet
  glow(g, 508, 56, 46, 'rgba(255,240,190,0.45)');
  circ(g, 508, 56, 22, '#ffeeb8');
  circ(g, 520, 48, 19, '#141c4c');
  circ(g, 196, 118, 9, '#7be0d3'); ell(g, 193, 114, 3, 2, 'rgba(255,255,255,0.7)', -0.5);
  // constellation (difference: one star missing, line broken)
  const stars = [[252, 96], [286, 66], [322, 84], [352, 52], [388, 74]];
  g.strokeStyle = 'rgba(190,220,255,0.65)'; g.lineWidth = 2; g.setLineDash([5, 5]);
  g.beginPath();
  stars.forEach(([sx, sy], i) => {
    if (i === 2 && alt('star')) { g.moveTo(sx, sy); return; }
    if (i === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
  });
  g.stroke(); g.setLineDash([]);
  stars.forEach(([sx, sy], i) => {
    if (i === 2 && alt('star')) return;
    glow(g, sx, sy, 16, 'rgba(200,225,255,0.5)');
    star(g, sx, sy, i === 2 ? 11 : 8, '#fff6d8', 4);
  });

  // rolling hills
  ell(g, 90, 452, 300, 130, '#1e4d38');
  ell(g, 500, 462, 320, 140, '#265c42');
  g.fillStyle = grad(g, 0, 330, 0, 420, [[0, '#2c6b4a'], [1, '#1c4a32']]);
  g.fillRect(0, 352, 560, 68);
  ell(g, 280, 356, 340, 26, '#2c6b4a');

  // observatory tower and dome
  shadow(g, 442, 404, 104, 13);
  rr(g, 372, 226, 140, 172, 10); g.fillStyle = '#e8ddc8'; g.fill();
  g.fillStyle = 'rgba(150,120,90,0.35)';
  for (let y = 252; y < 396; y += 26) g.fillRect(372, y, 140, 3);
  rr(g, 372, 226, 26, 172, 10); g.fillStyle = 'rgba(120,95,70,0.35)'; g.fill();
  // dome with an open slit
  g.beginPath(); g.arc(442, 230, 76, Math.PI, Math.PI * 2); g.closePath();
  g.fillStyle = grad(g, 366, 154, 518, 230, [[0, '#7a8fb0'], [1, '#4a5f85']]); g.fill();
  g.strokeStyle = 'rgba(30,45,75,0.55)'; g.lineWidth = 3;
  for (const dx of [-48, -24, 24, 48]) {
    g.beginPath(); g.ellipse(442, 230, Math.abs(dx) + 8, 76, 0, Math.PI, Math.PI * 2); g.stroke();
  }
  rr(g, 430, 150, 24, 82, 8); g.fillStyle = '#101a38'; g.fill();
  circ(g, 442, 152, 12, '#101a38');
  // telescope poking out (difference: its brass band colour)
  g.save(); g.translate(442, 196); g.rotate(-0.62);
  rr(g, -13, -86, 26, 92, 9); g.fillStyle = '#d8dee9'; g.fill();
  rr(g, -15, -92, 30, 16, 6); g.fillStyle = '#37474f'; g.fill();
  rr(g, -13, -58, 26, 13, 4); g.fillStyle = alt('telescope') ? '#e63950' : '#ffb52e'; g.fill();
  rr(g, -13, -22, 26, 10, 4); g.fillStyle = '#8a9bb5'; g.fill();
  ell(g, 0, -90, 11, 5, '#9fd8ef');
  g.restore();
  circ(g, 442, 206, 11, '#5a6b85');
  // tower window (difference: lit / dark) and door
  rr(g, 424, 252, 36, 46, 16); g.fillStyle = '#5a4632'; g.fill();
  rr(g, 429, 257, 26, 36, 12);
  g.fillStyle = alt('window') ? '#22304d' : '#ffd93d'; g.fill();
  if (!alt('window')) glow(g, 442, 275, 40, 'rgba(255,215,110,0.5)');
  line(g, 442, 257, 442, 293, '#5a4632', 4); line(g, 429, 275, 455, 275, '#5a4632', 4);
  rr(g, 424, 326, 38, 72, 17); g.fillStyle = '#6b4023'; g.fill();
  rr(g, 430, 332, 26, 60, 12); g.fillStyle = '#7f4f2b'; g.fill();
  circ(g, 452, 364, 3.5, '#ffd93d');
  star(g, 442, 346, 7, '#ffd93d');
  // round side window and ivy
  circ(g, 392, 282, 13, '#5a4632'); circ(g, 392, 282, 9, '#ffe9a8');
  g.fillStyle = '#2e7d4f';
  for (const [ix, iy, ir] of [[378, 330, 13], [386, 356, 16], [376, 382, 12], [500, 344, 14], [506, 374, 17], [498, 396, 12]]) {
    circ(g, ix, iy, ir, '#2e7d4f'); circ(g, ix - 4, iy - 4, ir * 0.55, '#3fae6a');
  }

  // big tree with an owl (difference: owl belly spots)
  g.strokeStyle = '#4a3220'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(96, 398); g.quadraticCurveTo(90, 320, 98, 258); g.stroke();
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(96, 292); g.quadraticCurveTo(140, 262, 178, 264); g.stroke();
  g.beginPath(); g.moveTo(94, 272); g.quadraticCurveTo(56, 246, 34, 214); g.stroke();
  for (const [tx, ty, tr, tc] of [[62, 196, 52, '#1e5c3e'], [122, 178, 58, '#256b47'], [170, 214, 42, '#1e5c3e'], [96, 140, 46, '#2c7a50'], [40, 240, 36, '#256b47']]) {
    circ(g, tx, ty, tr, tc);
  }
  for (const [tx, ty] of [[70, 168], [132, 150], [160, 200], [48, 222], [108, 196]]) {
    circ(g, tx, ty, 5, '#ffb3c2'); circ(g, tx + 9, ty + 7, 4, '#ffd9e2');
  }
  // owl on the branch
  const ox = 152, oy = 238;
  ell(g, ox, oy, 21, 26, '#8a5a34');
  ell(g, ox, oy + 8, 13, 16, '#f2ddba');
  if (!alt('owl')) {
    for (const [dx, dy] of [[-6, 2], [5, 6], [-3, 13], [6, 16]]) circ(g, ox + dx, oy + dy, 2.6, '#b98a52');
  }
  tri(g, ox - 18, oy - 20, ox - 12, oy - 36, ox - 4, oy - 24, '#8a5a34');
  tri(g, ox + 18, oy - 20, ox + 12, oy - 36, ox + 4, oy - 24, '#8a5a34');
  circ(g, ox - 8, oy - 14, 8.5, '#fff6e0'); circ(g, ox + 8, oy - 14, 8.5, '#fff6e0');
  circ(g, ox - 8, oy - 14, 4, '#241a12'); circ(g, ox + 8, oy - 14, 4, '#241a12');
  circ(g, ox - 6.5, oy - 16, 1.5, '#ffffff'); circ(g, ox + 9.5, oy - 16, 1.5, '#ffffff');
  tri(g, ox - 4, oy - 6, ox + 4, oy - 6, ox, oy, '#ffb52e');
  ell(g, ox - 20, oy + 4, 7, 16, '#75502e', 0.35); ell(g, ox + 20, oy + 4, 7, 16, '#75502e', -0.35);
  line(g, ox - 7, oy + 25, ox - 7, oy + 30, '#ffb52e', 3.5);
  line(g, ox + 7, oy + 25, ox + 7, oy + 30, '#ffb52e', 3.5);

  // fence with string lights
  g.fillStyle = '#7a5a3a';
  for (let fx = 196; fx <= 352; fx += 26) {
    rr(g, fx, 318, 11, 52, 4); g.fill();
    tri(g, fx, 320, fx + 5.5, 308, fx + 11, 320, '#7a5a3a');
  }
  g.fillRect(192, 332, 178, 7); g.fillRect(192, 354, 178, 7);
  g.strokeStyle = 'rgba(20,20,30,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(196, 316); g.quadraticCurveTo(282, 344, 366, 316); g.stroke();
  const bulbCols = ['#ffd166', '#ff8fab', '#7be0d3', '#c3a6ff'];
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8, x = 196 + t * 170, y = 318 + Math.sin(t * Math.PI) * 15;
    glow(g, x, y + 7, 14, 'rgba(255,215,140,0.45)');
    circ(g, x, y + 7, 4.8, bulbCols[i % 4]);
  }

  // stepping-stone path (difference: one stone missing)
  const stones = [[442, 408, 30], [408, 396, 25], [366, 402, 23], [322, 394, 21], [282, 402, 19]];
  stones.forEach(([sx, sy, sr], i) => {
    if (i === 3 && alt('stone')) return;
    ell(g, sx, sy, sr, sr * 0.42, '#b9c4c9');
    ell(g, sx - 4, sy - 3, sr * 0.7, sr * 0.28, '#d3dde1');
  });

  // flower beds (difference: one tulip's colour), mushrooms, grass
  drawTulip(g, 196, 410, '#ff5d8f');
  drawTulip(g, 228, 414, alt('tulip') ? '#ffd93d' : '#ff5d8f');
  drawTulip(g, 262, 408, '#c3a6ff');
  drawTulip(g, 120, 414, '#ffd93d');
  drawTulip(g, 528, 412, '#ff8fab');
  drawTulip(g, 496, 416, '#c3a6ff');
  for (const [mx, my, ms] of [[318, 416, 1], [340, 410, 0.7], [66, 416, 0.85]]) {
    rr(g, mx - 5 * ms, my - 14 * ms, 10 * ms, 14 * ms, 4); g.fillStyle = '#f2ddba'; g.fill();
    g.beginPath(); g.arc(mx, my - 13 * ms, 15 * ms, Math.PI, Math.PI * 2); g.closePath();
    g.fillStyle = '#e63950'; g.fill();
    circ(g, mx - 6 * ms, my - 20 * ms, 3 * ms, '#ffffff');
    circ(g, mx + 5 * ms, my - 24 * ms, 2.4 * ms, '#ffffff');
  }
  g.strokeStyle = '#3fae6a'; g.lineWidth = 3; g.lineCap = 'round';
  let gs = 31337;
  const gnext = () => { gs = (gs * 16807) % 2147483647; return gs / 2147483647; };
  for (let i = 0; i < 42; i++) {
    const gx = gnext() * 560, gy = 378 + gnext() * 40;
    g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx - 3, gy - 9, gx - 6, gy - 13); g.stroke();
    g.beginPath(); g.moveTo(gx + 4, gy); g.quadraticCurveTo(gx + 6, gy - 8, gx + 10, gy - 11); g.stroke();
  }
  // fireflies (difference: the big one by the tower)
  const flies = [[210, 286], [262, 250], [330, 300], [140, 330], [368, 262], [60, 300]];
  for (const [fx, fy] of flies) {
    glow(g, fx, fy, 15, 'rgba(255,240,160,0.55)');
    circ(g, fx, fy, 3.2, '#fff3a0');
  }
  if (!alt('firefly')) {
    glow(g, 530, 318, 26, 'rgba(255,240,160,0.7)');
    circ(g, 530, 318, 5.5, '#fff3a0');
    ell(g, 523, 311, 7, 3.5, 'rgba(255,255,255,0.65)', -0.6);
    ell(g, 537, 311, 7, 3.5, 'rgba(255,255,255,0.65)', 0.6);
  }
  // bench under the tree
  shadow(g, 96, 410, 52, 8);
  rr(g, 52, 378, 88, 9, 4); g.fillStyle = '#8a5f30'; g.fill();
  rr(g, 52, 362, 88, 8, 4); g.fillStyle = '#966a38'; g.fill();
  for (const lx of [60, 122]) { rr(g, lx, 387, 9, 22, 3); g.fillStyle = '#5f3a1e'; g.fill(); }
  drawLantern(g, 96, 352, '#ffd166', '#8a5a10', 0.5);
}

/* ---------------- level catalogue ---------------- */

export const LEVELS = [
  {
    name: 'Lantern Workshop',
    tagline: 'A cosy workshop at dusk. The twin picture quietly changed seven things.',
    seconds: 150,
    hints: 3,
    paint: paintWorkshop,
    differences: [
      { id: 'moon', x: 116, y: 80, r: 36, label: 'The moon turned into a crescent' },
      { id: 'lantern', x: 308, y: 92, r: 44, label: 'The red lantern turned teal' },
      { id: 'clock', x: 255, y: 162, r: 42, label: 'The clock shows a different time' },
      { id: 'jar', x: 492, y: 150, r: 36, label: 'A pink jar vanished from the shelf' },
      { id: 'flower', x: 74, y: 298, r: 38, label: 'The plant lost its orange flower' },
      { id: 'rug', x: 268, y: 384, r: 40, label: 'The rug lost its centre diamond' },
      { id: 'bow', x: 468, y: 310, r: 38, label: "The cat's bow changed colour" },
    ],
  },
  {
    name: 'Seaside Market',
    tagline: 'Salt air, bright stalls and eight sneaky changes by the shore.',
    seconds: 170,
    hints: 3,
    paint: paintMarket,
    differences: [
      { id: 'sun', x: 488, y: 62, r: 52, label: 'The sun lost its rays' },
      { id: 'gull', x: 262, y: 70, r: 36, label: 'A seagull flew away' },
      { id: 'flag', x: 62, y: 62, r: 34, label: 'The lighthouse flag is gone' },
      { id: 'sail', x: 172, y: 200, r: 44, label: 'The big sail changed colour' },
      { id: 'bunting', x: 282, y: 332, r: 38, label: 'The middle bunting flag lost its star' },
      { id: 'awning', x: 426, y: 278, r: 50, label: 'The bread stall awning changed colour' },
      { id: 'orange', x: 278, y: 334, r: 38, label: 'The top orange rolled away' },
      { id: 'crab', x: 472, y: 396, r: 40, label: 'The crab scuttled off' },
    ],
  },
  {
    name: 'Garden Observatory',
    tagline: 'A starlit garden, a telescope, and eight changes hiding in the dark.',
    seconds: 190,
    hints: 2,
    paint: paintObservatory,
    differences: [
      { id: 'ring', x: 92, y: 76, r: 52, label: 'The planet lost its ring' },
      { id: 'star', x: 322, y: 84, r: 38, label: 'A constellation star went out' },
      { id: 'telescope', x: 412, y: 155, r: 42, label: "The telescope's brass band turned red" },
      { id: 'window', x: 442, y: 275, r: 38, label: 'The tower window went dark' },
      { id: 'owl', x: 152, y: 244, r: 42, label: "The owl's belly spots faded" },
      { id: 'tulip', x: 228, y: 372, r: 38, label: 'A pink tulip turned yellow' },
      { id: 'stone', x: 322, y: 394, r: 38, label: 'A stepping stone sank into the grass' },
      { id: 'firefly', x: 530, y: 318, r: 38, label: 'The big firefly blinked out' },
    ],
  },
];

export function paintScene(canvas, levelIndex, isTwin) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, SCENE_W, SCENE_H);
  LEVELS[levelIndex].paint(g, (id) => isTwin);
}
