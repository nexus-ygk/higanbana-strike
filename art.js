// HIGANBANA STRIKE v2.0 - art module: procedural textures, map dressing, models, viewmodels, effects, HUD art.
(function () {
'use strict';
window.HGBArt = { init };

// ---------------------------------------------------------------- canvas texture helpers
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function noiseOver(g, w, h, n, amt) {
  for (let i = 0; i < n; i++) {
    const v = Math.random() * 2 - 1, a = Math.abs(v) * amt;
    g.fillStyle = v > 0 ? `rgba(255,248,230,${a})` : `rgba(20,12,4,${a})`;
    const s = 1 + Math.random() * 2.5; g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}
function blobs(g, w, h, n, color, rmin, rmax, alpha) {
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = rnd(rmin, rmax);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color.replace('A', alpha)); gr.addColorStop(1, color.replace('A', '0'));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
}

function texSandstone(dirtBase) {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#c8a870'; g.fillRect(0, 0, SZ, SZ);
  const rows = 6, bh = SZ / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (SZ / 8);
    for (let x = -SZ / 8; x < SZ; x += SZ / 4) {
      const bx = x + off + 2, by = r * bh + 2, bw = SZ / 4 - 4, bhh = bh - 4;
      const tint = rnd(-16, 16);
      g.fillStyle = `rgb(${200 + tint},${170 + tint},${118 + tint * 0.8})`;
      g.fillRect(bx, by, bw, bhh);
      // edge wear: lighter top-left, darker bottom-right
      g.fillStyle = 'rgba(255,245,215,.28)'; g.fillRect(bx, by, bw, 2); g.fillRect(bx, by, 2, bhh);
      g.fillStyle = 'rgba(70,48,22,.3)'; g.fillRect(bx, by + bhh - 2, bw, 2); g.fillRect(bx + bw - 2, by, 2, bhh);
      // chipped corners
      if (Math.random() < 0.35) { g.fillStyle = 'rgba(120,92,52,.5)'; const s = rnd(3, 8); g.fillRect(bx + (Math.random() < 0.5 ? 0 : bw - s), by + (Math.random() < 0.5 ? 0 : bhh - s), s, s); }
    }
  }
  // mortar shadow lines
  g.strokeStyle = 'rgba(96,72,40,.45)'; g.lineWidth = 3;
  for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(SZ, r * bh); g.stroke(); }
  noiseOver(g, SZ, SZ, 5000, 0.22);
  blobs(g, SZ, SZ, 10, 'rgba(90,70,40,A)', 10, 40, 0.14);
  if (dirtBase) { const gr = g.createLinearGradient(0, SZ * 0.72, 0, SZ); gr.addColorStop(0, 'rgba(78,58,30,0)'); gr.addColorStop(1, 'rgba(66,48,24,.5)'); g.fillStyle = gr; g.fillRect(0, SZ * 0.72, SZ, SZ * 0.28); }
  return c;
}
function texWood() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#9a6a33'; g.fillRect(0, 0, SZ, SZ);
  const planks = 5, ph = SZ / planks;
  for (let p = 0; p < planks; p++) {
    const tint = rnd(-18, 18);
    g.fillStyle = `rgb(${158 + tint},${110 + tint},${54 + tint})`; g.fillRect(0, p * ph + 1, SZ, ph - 2);
    g.strokeStyle = 'rgba(60,34,12,.6)'; g.lineWidth = 2; g.strokeRect(0, p * ph + 1, SZ, ph - 2);
    for (let i = 0; i < 16; i++) { // grain
      g.strokeStyle = `rgba(${90 + rnd(-20, 20)},${58},${22},${rnd(0.08, 0.3)})`; g.lineWidth = rnd(0.6, 2);
      g.beginPath(); const y = p * ph + rnd(3, ph - 3); g.moveTo(0, y);
      for (let x = 0; x < SZ; x += 16) g.lineTo(x, y + Math.sin(x * 0.06 + p) * 1.6 + rnd(-1, 1));
      g.stroke();
    }
    if (Math.random() < 0.6) { const kx = rnd(20, SZ - 20), ky = p * ph + ph / 2; g.strokeStyle = 'rgba(70,40,14,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, rnd(4, 8), rnd(2, 5), 0, 0, 7); g.stroke(); }
  }
  // steel corner bands
  g.fillStyle = 'rgba(92,86,78,.9)'; g.fillRect(0, 0, SZ, 10); g.fillRect(0, SZ - 10, SZ, 10); g.fillRect(0, 0, 10, SZ); g.fillRect(SZ - 10, 0, 10, SZ);
  g.fillStyle = 'rgba(40,36,30,.8)'; for (let i = 8; i < SZ; i += 28) { g.beginPath(); g.arc(i, 5, 2, 0, 7); g.fill(); g.beginPath(); g.arc(i, SZ - 5, 2, 0, 7); g.fill(); }
  // stencil
  g.save(); g.translate(SZ / 2, SZ / 2); g.rotate(-0.04);
  g.strokeStyle = 'rgba(52,34,14,.75)'; g.lineWidth = 4; g.strokeRect(-72, -40, 144, 80);
  g.fillStyle = 'rgba(52,34,14,.8)'; g.font = 'bold 34px Impact,Arial Black,sans-serif'; g.textAlign = 'center'; g.fillText('HGB-07', 0, -4);
  g.font = 'bold 18px Verdana'; g.fillText('FRAGILE', 0, 26);
  g.restore();
  noiseOver(g, SZ, SZ, 3000, 0.18);
  blobs(g, SZ, SZ, 6, 'rgba(50,34,14,A)', 10, 30, 0.12);
  return c;
}
function texMetal() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#6e5a4a'; g.fillRect(0, 0, SZ, SZ);
  blobs(g, SZ, SZ, 26, 'rgba(150,72,26,A)', 12, 50, 0.5);   // rust
  blobs(g, SZ, SZ, 18, 'rgba(60,52,48,A)', 8, 34, 0.45);    // grime
  for (let y = 0; y < SZ; y += 4) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; g.fillRect(0, y, SZ, 1); }
  // panel lines + rivets
  g.strokeStyle = 'rgba(30,24,20,.7)'; g.lineWidth = 3;
  g.strokeRect(8, 8, SZ - 16, SZ - 16); g.beginPath(); g.moveTo(8, SZ / 2); g.lineTo(SZ - 8, SZ / 2); g.stroke();
  for (let x = 20; x < SZ - 10; x += 32) for (const y of [20, SZ / 2 - 12, SZ / 2 + 12, SZ - 20]) {
    const gr = g.createRadialGradient(x - 1, y - 1, 0, x, y, 5); gr.addColorStop(0, 'rgba(190,175,160,.9)'); gr.addColorStop(1, 'rgba(50,40,34,.9)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();
  }
  noiseOver(g, SZ, SZ, 4000, 0.22);
  return c;
}
function texGround() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#c0a271'; g.fillRect(0, 0, SZ, SZ);
  // flagstones of varied size with sand between
  const cells = [[0, 0, 128, 86], [128, 0, 128, 52], [0, 86, 70, 90], [70, 86, 58, 90], [128, 52, 60, 124], [188, 52, 68, 70], [188, 122, 68, 54], [0, 176, 120, 80], [120, 176, 70, 80], [190, 176, 66, 80]];
  for (const [x, y, w, h] of cells) {
    const t = rnd(-18, 14); g.fillStyle = `rgb(${196 + t},${168 + t},${122 + t})`;
    g.fillRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle = 'rgba(255,248,224,.16)'; g.fillRect(x + 2, y + 2, w - 4, 2);
    g.fillStyle = 'rgba(80,58,28,.22)'; g.fillRect(x + 2, y + h - 4, w - 4, 2);
    for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(110,84,44,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + rnd(4, w), y + rnd(4, h)); g.lineTo(x + rnd(4, w), y + rnd(4, h)); g.stroke(); }
  }
  blobs(g, SZ, SZ, 16, 'rgba(206,182,132,A)', 14, 46, 0.5); // drifted sand
  blobs(g, SZ, SZ, 8, 'rgba(90,66,34,A)', 10, 30, 0.14);
  noiseOver(g, SZ, SZ, 6000, 0.2);
  return c;
}
function texSand() {
  const SZ = 128, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#cdb07c'; g.fillRect(0, 0, SZ, SZ);
  noiseOver(g, SZ, SZ, 6000, 0.3);
  blobs(g, SZ, SZ, 14, 'rgba(176,146,98,A)', 8, 26, 0.3);
  return c;
}
function texPlaster(col) {
  const SZ = 128, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, SZ, SZ); noiseOver(g, SZ, SZ, 2500, 0.2); blobs(g, SZ, SZ, 8, 'rgba(70,50,24,A)', 8, 26, 0.12);
  return c;
}
function texBanner() {
  const c = cnv(128, 256), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#7e0a1a'); gr.addColorStop(0.4, '#c01026'); gr.addColorStop(1, '#8d0c1e');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(255,220,160,.9)'; g.fillRect(8, 8, 112, 3); g.fillRect(8, 245, 112, 3);
  // spider-lily emblem (font independent)
  g.save(); g.translate(64, 104); g.strokeStyle = '#ffe8c0'; g.fillStyle = '#ffe8c0'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(Math.cos(a) * 30, Math.sin(a) * 30 - 6, Math.cos(a) * 48, Math.sin(a) * 44 - 2); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 48, Math.sin(a) * 44 - 2, 2.4, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 26 + Math.cos(a + 1.6) * 8, Math.sin(a) * 26 + 10); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(4, 60, -2, 120); g.stroke();
  g.restore();
  g.fillStyle = '#ffe8c0'; g.font = 'bold 18px Verdana,sans-serif'; g.textAlign = 'center'; g.fillText('HIGANBANA', 64, 236);
  noiseOver(g, 128, 256, 1800, 0.18);
  return c;
}

function texShutter() {
  const c = cnv(128, 160), g = c.getContext('2d');
  g.fillStyle = '#2a201a'; g.fillRect(0, 0, 128, 160);
  for (const x0 of [4, 66]) {
    g.fillStyle = '#3f6b68'; g.fillRect(x0, 4, 58, 152);
    for (let y = 10; y < 150; y += 9) { g.fillStyle = 'rgba(20,34,32,.55)'; g.fillRect(x0 + 5, y, 48, 3); g.fillStyle = 'rgba(160,200,190,.18)'; g.fillRect(x0 + 5, y - 2, 48, 1); }
    g.strokeStyle = 'rgba(25,30,28,.8)'; g.lineWidth = 3; g.strokeRect(x0 + 1, 5, 56, 150);
  }
  blobs(g, 128, 160, 10, 'rgba(160,120,70,A)', 6, 20, 0.35); // peeled paint
  noiseOver(g, 128, 160, 1500, 0.2);
  return c;
}
function texTiles(base, grout, n) {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d'), t = SZ / n;
  g.fillStyle = grout; g.fillRect(0, 0, SZ, SZ);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = rnd(-16, 16), [r, gg, b] = base;
    g.fillStyle = `rgb(${r + v},${gg + v * 0.8},${b + v * 0.6})`; g.fillRect(x * t + 2, y * t + 2, t - 4, t - 4);
    g.fillStyle = 'rgba(255,240,220,.12)'; g.fillRect(x * t + 2, y * t + 2, t - 4, 2);
    if (Math.random() < 0.15) { g.strokeStyle = 'rgba(40,24,14,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * t + rnd(2, t), y * t + 2); g.lineTo(x * t + rnd(2, t), y * t + t - 2); g.stroke(); }
  }
  blobs(g, SZ, SZ, 14, 'rgba(205,180,130,A)', 10, 40, 0.45);
  noiseOver(g, SZ, SZ, 5000, 0.18);
  return c;
}
function texSandDrift() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.clearRect(0, 0, SZ, SZ);
  for (let i = 0; i < 30; i++) { const x = rnd(40, 216), y = rnd(40, 216), r = rnd(20, 70); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(214,188,138,.55)'); gr.addColorStop(1, 'rgba(214,188,138,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; noiseOver(g, SZ, SZ, 3000, 0.25); g.globalCompositeOperation = 'source-over';
  return c;
}
// ---------------------------------------------------------------- v2.0 textures for the new map themes
function texBrick() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#6e5a4c'; g.fillRect(0, 0, SZ, SZ);
  const rows = 16, bh = SZ / rows, bw = SZ / 6;
  for (let r = 0; r < rows; r++) for (let i = -1; i < 7; i++) {
    const x = i * bw + (r % 2) * bw / 2, t = rnd(-22, 18), red = Math.random() < 0.12 ? 20 : 0;
    g.fillStyle = `rgb(${150 + t + red},${76 + t * 0.6},${58 + t * 0.5})`; g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 3);
    g.fillStyle = 'rgba(255,220,200,.08)'; g.fillRect(x + 2, r * bh + 2, bw - 4, 2);
  }
  blobs(g, SZ, SZ, 10, 'rgba(40,30,26,A)', 12, 40, 0.18);
  noiseOver(g, SZ, SZ, 5000, 0.2);
  return c;
}
function texConcrete(base) {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = base || '#a7a49e'; g.fillRect(0, 0, SZ, SZ);
  blobs(g, SZ, SZ, 26, 'rgba(70,68,64,A)', 10, 50, 0.12); blobs(g, SZ, SZ, 16, 'rgba(240,236,228,A)', 10, 40, 0.12);
  g.strokeStyle = 'rgba(60,58,54,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, SZ - 2, SZ - 2);
  for (const [x, y] of [[40, 40], [216, 40], [40, 216], [216, 216]]) { g.fillStyle = 'rgba(50,50,50,.35)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  noiseOver(g, SZ, SZ, 7000, 0.16);
  return c;
}
function texAsphalt() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#6b6a68'; g.fillRect(0, 0, SZ, SZ);
  noiseOver(g, SZ, SZ, 14000, 0.28); blobs(g, SZ, SZ, 14, 'rgba(40,40,40,A)', 14, 50, 0.18); blobs(g, SZ, SZ, 6, 'rgba(160,150,130,A)', 10, 30, 0.15);
  g.strokeStyle = 'rgba(30,30,30,.4)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); let x = rnd(0, SZ), y = rnd(0, SZ); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-20, 20); y += rnd(-20, 20); g.lineTo(x, y); } g.stroke(); }
  return c;
}
function texPavers() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#5c574e'; g.fillRect(0, 0, SZ, SZ);
  const n = 4, t = SZ / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rnd(-14, 14); g.fillStyle = `rgb(${150 + v},${146 + v},${136 + v})`; g.fillRect(x * t + 3, y * t + 3, t - 6, t - 6); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x * t + 3, y * t + 3, t - 6, 2); }
  blobs(g, SZ, SZ, 10, 'rgba(70,90,50,A)', 6, 18, 0.18); // moss
  noiseOver(g, SZ, SZ, 6000, 0.18);
  return c;
}
function texCarpet() {
  const SZ = 128, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#4c5866'; g.fillRect(0, 0, SZ, SZ);
  for (let y = 0; y < SZ; y += 32) for (let x = 0; x < SZ; x += 32) { g.fillStyle = (x + y) % 64 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; g.fillRect(x, y, 32, 32); }
  noiseOver(g, SZ, SZ, 6000, 0.22);
  return c;
}
function texPlasterJP() { // white plaster panels framed by dark timber posts and rails
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#ece5d6'; g.fillRect(0, 0, SZ, SZ); blobs(g, SZ, SZ, 12, 'rgba(150,130,100,A)', 10, 40, 0.12); noiseOver(g, SZ, SZ, 3000, 0.12);
  g.fillStyle = '#3a2418'; g.fillRect(0, 0, 18, SZ); g.fillRect(SZ / 2 - 6, 0, 12, SZ); g.fillRect(0, SZ * 0.62, SZ, 12); g.fillRect(0, SZ - 14, SZ, 14);
  g.fillStyle = '#5b3a26'; g.fillRect(0, SZ * 0.62 + 12, SZ, SZ * 0.38 - 26); // lower wooden wainscot
  for (let x = 0; x < SZ; x += 12) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, SZ * 0.62 + 12, 2, SZ * 0.38 - 26); }
  noiseOver(g, SZ, SZ, 2500, 0.12);
  return c;
}
function texOffice() { // painted drywall panels with seams and a few marks
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#e6e3dc'; g.fillRect(0, 0, SZ, SZ); blobs(g, SZ, SZ, 8, 'rgba(120,110,100,A)', 20, 60, 0.06); noiseOver(g, SZ, SZ, 2500, 0.07);
  g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 0, 2, SZ); g.fillRect(SZ / 2 - 1, 0, 2, SZ); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(2, 0, 1, SZ);
  return c;
}
function texGrate() {
  const SZ = 128, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#3a3d40'; g.fillRect(0, 0, SZ, SZ);
  g.fillStyle = '#7d8286'; for (let i = 0; i < SZ; i += 8) { g.fillRect(i, 0, 3, SZ); g.fillRect(0, i, SZ, 2); }
  blobs(g, SZ, SZ, 8, 'rgba(140,80,40,A)', 6, 18, 0.3); noiseOver(g, SZ, SZ, 1500, 0.15);
  return c;
}
function texCorrugated() { // grey corrugated container steel: tinted per container by the instance colour
  const SZ = 128, c = cnv(SZ), g = c.getContext('2d');
  for (let x = 0; x < SZ; x++) { const v = 170 + Math.sin(x / SZ * Math.PI * 16) * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, SZ); }
  blobs(g, SZ, SZ, 10, 'rgba(90,50,20,A)', 4, 16, 0.35); noiseOver(g, SZ, SZ, 2000, 0.15);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, SZ, 4); g.fillRect(0, SZ - 4, SZ, 4);
  return c;
}
function texPlanks() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { const v = rnd(-16, 16); g.fillStyle = `rgb(${132 + v},${92 + v * 0.8},${58 + v * 0.6})`; g.fillRect(0, i * 32, SZ, 31); g.fillStyle = 'rgba(30,18,8,.5)'; g.fillRect(0, i * 32 + 30, SZ, 2); for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(70,40,20,.25)'; g.beginPath(); g.moveTo(0, i * 32 + rnd(4, 28)); g.bezierCurveTo(80, i * 32 + rnd(4, 28), 170, i * 32 + rnd(4, 28), SZ, i * 32 + rnd(4, 28)); g.stroke(); } }
  noiseOver(g, SZ, SZ, 4000, 0.15);
  return c;
}
function texStoneBlock() {
  const SZ = 256, c = cnv(SZ), g = c.getContext('2d');
  g.fillStyle = '#6a655c'; g.fillRect(0, 0, SZ, SZ);
  for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) { const x = i * 128 + (r % 2) * 64, v = rnd(-14, 14); g.fillStyle = `rgb(${158 + v},${152 + v},${140 + v})`; g.fillRect(x + 3, r * 64 + 3, 122, 58); }
  noiseOver(g, SZ, SZ, 6000, 0.2); blobs(g, SZ, SZ, 8, 'rgba(60,80,40,A)', 6, 16, 0.15);
  return c;
}
// v4.0 PS2 textures: every canvas texture is registered so nearest filtering can be switched live; at load they are halved in size
// (the PS2 had little texture memory) when the PS2 texture option is on
const TEXREG = [], TEXMODE = { nearest: true, down: true };
function applyFilter(THREE, t) { t.magFilter = TEXMODE.nearest ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = TEXMODE.nearest ? THREE.NearestMipmapLinearFilter : THREE.LinearMipmapLinearFilter; }
function makeTex(THREE, canvas, repX, repY, aniso) {
  if (TEXMODE.down && canvas.width >= 128) { const c = document.createElement('canvas'); c.width = canvas.width >> 1; c.height = canvas.height >> 1; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(canvas, 0, 0, c.width, c.height); canvas = c; }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX || 1, repY || repX || 1);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = TEXMODE.nearest ? 1 : (aniso || 1); applyFilter(THREE, t);
  TEXREG.push(t); return t;
}

// ---------------------------------------------------------------- init
function init(ctx) {
  const { THREE, renderer, scene, camera, G, S, WALL, CRATE, CRATE_H, WALL_H, SITES, SPAWN, addProp, W } = ctx;
  if (ctx.ps2) { TEXMODE.nearest = ctx.ps2.nearest !== false; TEXMODE.down = ctx.ps2.nearest !== false; }
  const ARS = window.HGBArsenal || null, OPS = window.HGBOps || null, NEWIDS = ARS ? ARS.NEW : {};
  let { GW, GH } = ctx.dims(); let MW = GW * S, MH = GH * S;
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // static shadows: render once, then only on demand
  let shadowDirty = 2;

  // ---------- sky dome + fog
  const SUN_DIR = new THREE.Vector3(0.55, 0.62, -0.5).normalize();
  const HOR = new THREE.Color(0xe9d7b8);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x2a64b0) }, mid: { value: new THREE.Color(0x7fb0dc) }, hor: { value: HOR }, gnd: { value: new THREE.Color(0xc9ad7f) }, sunDir: { value: SUN_DIR }, sunCol: { value: new THREE.Color(0xffd9a0) }, time: { value: 0 }, cloud: { value: 1 }, stars: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      uniform vec3 top, mid, hor, gnd, sunDir, sunCol; uniform float time, cloud, stars; varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.03 + 7.1; a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.25, h));
        col = mix(col, top, smoothstep(0.2, 0.9, h));
        col = mix(col, gnd, smoothstep(0.0, -0.06, h));
        float s = max(dot(d, sunDir), 0.0);
        col += sunCol * (pow(s, 900.0) * 6.0 + pow(s, 40.0) * 0.45 + pow(s, 5.0) * 0.18);
        if (h > 0.0) {
          vec2 uv = d.xz / (h + 0.12) * 0.9 + vec2(time * 0.006, time * 0.002);
          float c = fbm(uv * 1.7);
          c = smoothstep(0.5, 0.82, c) * smoothstep(0.0, 0.22, h);
          vec3 cc = mix(vec3(0.86, 0.84, 0.84), vec3(1.0, 0.97, 0.92), c) + sunCol * pow(s, 8.0) * 0.4;
          col = mix(col, cc * cloud, c * 0.7);
          if (stars > 0.0) { vec2 sp = floor(d.xz / (h + 0.25) * 140.0); float st = step(0.996, hash(sp)) * smoothstep(0.08, 0.4, h) * (1.0 - c); col += vec3(0.85, 0.9, 1.0) * st * stars; }
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  scene.fog = new THREE.Fog(HOR.clone(), 75, 290); // light haze

  // ---------- lights
  const hemi = new THREE.HemisphereLight(0xd2e6ff, 0xa88a62, 1.25); scene.add(hemi); // v2.0: brighter sky/bounce fill so shaded walls aren't dark
  const sun = new THREE.DirectionalLight(0xffe2b4, 2.45); // warmer, stronger sun
  sun.target.position.set(MW / 2, 0, MH / 2); sun.position.copy(SUN_DIR).multiplyScalar(120).add(sun.target.position); scene.add(sun.target);
  sun.castShadow = true;
  const R0 = Math.max(MW, MH) * 0.62;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -R0; sun.shadow.camera.right = R0; sun.shadow.camera.top = R0; sun.shadow.camera.bottom = -R0;
  sun.shadow.camera.near = 20; sun.shadow.camera.far = 260; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2;
  scene.add(sun);
  const amb = new THREE.AmbientLight(0xfff4e6, 0.32); scene.add(amb);

  // ---------- materials
  const matWall = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texSandstone(true), 1, 1, aniso) });
  const matWallPlain = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texSandstone(false), 1, 1, aniso) });
  const matCrate = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texWood(), 1, 1, aniso) });
  const matMetal = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texMetal(), 1, 1, aniso) });
  const matGround = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texGround(), GW / 2, GH / 2, aniso) });
  const matSand = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texSand(), 10, 10, aniso) });
  const matTrim = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texPlaster('#b08a58'), 2, 1, aniso) });
  const matStone = new THREE.MeshLambertMaterial({ color: 0xb59a6c });
  const matDark = new THREE.MeshLambertMaterial({ color: 0x4b3a26 });
  const matCloth = new THREE.MeshLambertMaterial({ color: 0xc8954a, side: THREE.DoubleSide });
  const matLeaf = new THREE.MeshLambertMaterial({ color: 0x4e7a34 });
  const matTrunk = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
  const matRed = new THREE.MeshLambertMaterial({ color: 0xd4102a });
  const matStem = new THREE.MeshLambertMaterial({ color: 0x2f6b2a });
  const matBarrel = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texMetal(), 1, 1, aniso), vertexColors: true });
  const _c2 = new THREE.Color();



  // v2.0 texture cache for the map themes (kept across map switches)
  const keepTex = new Set(), texC = {};
  const TEXF = { ceiltile: () => texTiles([228, 226, 220], '#a8a8a4', 4), brick: texBrick, concrete: () => texConcrete(), concreteDark: () => texConcrete('#8a8780'), asphalt: texAsphalt, pavers: texPavers, carpet: texCarpet, plasterjp: texPlasterJP, office: texOffice, grate: texGrate, corrugated: texCorrugated, planks: texPlanks, stoneblock: texStoneBlock };
  function texCache(name) { if (!texC[name]) { texC[name] = makeTex(THREE, TEXF[name](), 1, 1, aniso); keepTex.add(texC[name]); } return texC[name]; }
  // merge geometries (position, normal, uv, colour) into one non-indexed geometry
  function mergeUV(list) {
    let n = 0; const gs = list.map((g) => { const ng = g.index ? g.toNonIndexed() : g; if (ng !== g) g.dispose(); n += ng.attributes.position.count; return ng; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0;
    for (const g of gs) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); if (g.attributes.color) col.set(g.attributes.color.array, o * 3); else col.fill(1, o * 3, (o + c) * 3); o += c; g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.computeBoundingSphere(); return out;
  }
  // ---------- map building (v1.3: every map is built from its definition; switching maps rebuilds this group)
  let mg = null, curTh = {}; const banners = [];
  for (const m of [matWall, matWallPlain, matCrate, matMetal, matGround, matSand, matTrim, matBarrel]) keepTex.add(m.map);
  const baseTex = { wall: matWall.map, wallPlain: matWallPlain.map, ground: matGround.map, sand: matSand.map };
  const keepMats = new Set([matBarrel, matWall, matWallPlain, matCrate, matMetal, matGround, matSand, matTrim, matStone, matDark, matCloth, matLeaf, matTrunk, matRed, matStem]);
  function setMap(M) {
    if (mg) { scene.remove(mg); mg.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (!keepMats.has(m)) { if (m.map && !keepTex.has(m.map)) m.map.dispose(); m.dispose(); } }); }
    banners.length = 0;
    GW = ctx.dims().GW; GH = ctx.dims().GH; MW = GW * S; MH = GH * S;
    mg = new THREE.Group(); mg.name = 'map:' + (M.id || ''); scene.add(mg);
    const th = M.theme || {};
    matWall.color.set(th.wall || 0xffffff); matWallPlain.color.set(th.wall || 0xffffff); matGround.color.set(th.ground || 0xffffff); matSand.color.set(th.sand || 0xffffff); matTrim.color.set(th.trim || 0xffffff);
    // v2.0 theme textures: walls, ground, outer ground; leaves (sakura on akamachi)
    matWall.map = th.wallTex && TEXF[th.wallTex] ? texCache(th.wallTex) : baseTex.wall; matWallPlain.map = th.wallTex && TEXF[th.wallTex] ? texCache(th.wallTex) : baseTex.wallPlain;
    matGround.map = th.groundTex && TEXF[th.groundTex] ? texCache(th.groundTex) : baseTex.ground;
    matSand.map = th.groundTex && TEXF[th.groundTex] ? texCache(th.groundTex === 'carpet' ? 'concreteDark' : th.groundTex) : baseTex.sand;
    matLeaf.color.set(th.leaf || 0x4e7a34);
    for (const m of [matWall, matWallPlain, matGround, matSand]) m.needsUpdate = true;
    matGround.map.repeat.set(GW / 2, GH / 2); matSand.map.repeat.set(th.groundTex ? GW : 10, th.groundTex ? GH : 10);
    sun.target.position.set(MW / 2, 0, MH / 2); sun.position.copy(SUN_DIR).multiplyScalar(120).add(sun.target.position);
    const R = Math.max(MW, MH) * 0.62; sun.shadow.camera.left = -R; sun.shadow.camera.right = R; sun.shadow.camera.top = R; sun.shadow.camera.bottom = -R; sun.shadow.camera.updateProjectionMatrix();
    buildMap(M);
    curTh = th; applyLight(th);
    shadowDirty = 2;
  }
  // nearest exposed wall face to a (fractional) cell position: world point on the face + its outward normal
  function snapFace(px, pz) {
    let best = null, bd = 1e9;
    for (let z = Math.floor(pz) - 2; z <= Math.floor(pz) + 2; z++) for (let x = Math.floor(px) - 2; x <= Math.floor(px) + 2; x++) {
      if (G(x, z) !== WALL || x < 0 || z < 0 || x >= GW || z >= GH) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= GW || nz >= GH || G(nx, nz) === WALL) continue;
        const fx = x + 0.5 + dx * 0.5, fz = z + 0.5 + dz * 0.5, d = Math.hypot(fx - px, fz - pz);
        if (d < bd) { bd = d; best = { x: fx * S, z: fz * S, nx: dx, nz: dz }; }
      }
    }
    return best;
  }
  // an opening across a corridor at cell (cx,cz): ax 'x' spans along x (corridor runs along z), returns wall-edge to wall-edge in meters
  function spanAt(cx, cz, ax) {
    if (G(cx, cz) === WALL) return null;
    if (ax === 'x') { let a = cx, b = cx; while (G(a - 1, cz) !== WALL && a > 0) a--; while (G(b + 1, cz) !== WALL && b < GW - 1) b++; return [a * S, (cz + 0.5) * S, (b + 1) * S, (cz + 0.5) * S]; }
    let a = cz, b = cz; while (G(cx, a - 1) !== WALL && a > 0) a--; while (G(cx, b + 1) !== WALL && b < GH - 1) b++; return [(cx + 0.5) * S, a * S, (cx + 0.5) * S, (b + 1) * S];
  }
  function signList() {
    const out = (M0().signs || []).slice();
    for (const [letter, arrow, cx, cz] of (M0().signAt || [])) { const f = snapFace(cx, cz); if (f) out.push([letter, arrow, f.x + f.nx * 0.03, f.z + f.nz * 0.03, Math.atan2(f.nx, f.nz)]); }
    return out;
  }
  function bannerList() {
    const out = (M0().banners || []).map(([x, z, r]) => [x * S, z * S, r]);
    for (const [cx, cz] of (M0().bannerAt || [])) { const f = snapFace(cx, cz); if (f) out.push([f.x + f.nx * 0.45, f.z + f.nz * 0.45, Math.atan2(f.nx, f.nz)]); }
    return out;
  }
  // v2.1 framed crate (base at y=0): plank box, frame beams on all 12 edges, a diagonal brace on the four sides; vertex shaded
  const matCrateV = new THREE.MeshLambertMaterial({ map: matCrate.map, vertexColors: true }); keepMats.add(matCrateV);
  function crateGeo(w, h, d) {
    const parts = [], t = Math.min(w, h, d) * 0.085, add = (g, x, y, z, ry, rz, shade) => { if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); parts.push(shadeGeo(g, shade)); };
    add(new THREE.BoxGeometry(w - t * 0.6, h - t * 0.6, d - t * 0.6), 0, h / 2, 0, 0, 0, 1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(t, h, t), sx * (w / 2 - t / 2), h / 2, sz * (d / 2 - t / 2), 0, 0, 0.72);
    for (const sy of [0, 1]) { const y = sy ? h - t / 2 : t / 2; for (const sz of [-1, 1]) add(new THREE.BoxGeometry(w, t, t), 0, y, sz * (d / 2 - t / 2), 0, 0, 0.72); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(t, t, d), sx * (w / 2 - t / 2), y, 0, 0, 0, 0.72); }
    const diagW = Math.hypot(w - 2 * t, h - 2 * t), diagD = Math.hypot(d - 2 * t, h - 2 * t);
    for (const sz of [-1, 1]) add(new THREE.BoxGeometry(diagW, t * 0.8, t * 0.5), 0, h / 2, sz * (d / 2 + t * 0.05), 0, Math.atan2(h - 2 * t, w - 2 * t) * sz, 0.8);
    for (const sx of [-1, 1]) { const g = new THREE.BoxGeometry(t * 0.5, t * 0.8, diagD); g.rotateX(Math.atan2(h - 2 * t, d - 2 * t) * sx); g.translate(sx * (w / 2 + t * 0.05), h / 2, 0); parts.push(shadeGeo(g, 0.8)); }
    return mergeUV(parts);
  }
  function projUVg(g, sc) { const ng = g.index ? g.toNonIndexed() : g; return projUV(ng, sc); }
  function shadeGeo(g, f) { const n = g.attributes.position.count, a = new Float32Array(n * 3).fill(f == null ? 1 : f); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
  // v2.1 oil drum (base at y=0): body, two rolling hoops, rolled rims, lid with a bung
  function barrelGeo() {
    const parts = [], r = 0.42, h = 1.05;
    parts.push(shadeGeo(new THREE.CylinderGeometry(r, r, h - 0.04, 18, 1, true).translate(0, h / 2, 0), 1));
    for (const y of [0.35, 0.7]) parts.push(shadeGeo(new THREE.TorusGeometry(r + 0.004, 0.016, 5, 20).rotateX(Math.PI / 2).translate(0, y, 0), 0.85));
    for (const y of [0.02, h - 0.02]) parts.push(shadeGeo(new THREE.TorusGeometry(r - 0.005, 0.022, 5, 20).rotateX(Math.PI / 2).translate(0, y, 0), 0.7));
    parts.push(shadeGeo(new THREE.CircleGeometry(r - 0.01, 18).rotateX(-Math.PI / 2).translate(0, h - 0.035, 0), 0.8));
    parts.push(shadeGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10).translate(0.22, h - 0.02, 0.05), 0.55));
    parts.push(shadeGeo(new THREE.CircleGeometry(r - 0.01, 18).rotateX(Math.PI / 2).translate(0, 0.01, 0), 0.5));
    return mergeUV(parts);
  }
  let curMap = null; const M0 = () => curMap;
  function buildMap(M) {
  curMap = M; const WH = M.wallH || WALL_H;
  // ---------- ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), matGround);
  ground.rotation.x = -Math.PI / 2; ground.position.set(MW / 2, 0, MH / 2); ground.receiveShadow = true; mg.add(ground);
  // surrounding sand plane so the horizon isn't empty
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(MW * 4, MH * 4), matSand);
  outer.rotation.x = -Math.PI / 2; outer.position.set(MW / 2, -0.06, MH / 2); mg.add(outer);

  // ---------- walls & crates (instanced)
  const wallCells = [], crateCells = [];
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) {
    const c = G(x, z);
    if (c === WALL) { let edge = false; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && z + dz >= 0 && x + dx < GW && z + dz < GH && G(x + dx, z + dz) !== WALL) edge = true; if (edge) wallCells.push([x, z]); }
    if (c === CRATE) crateCells.push([x, z]);
  }
  const m4 = new THREE.Matrix4();
  { // wall blocks: UV scaled so the brick size is constant in world space
    const wg = new THREE.BoxGeometry(S, WH, S); const uv = wg.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (S / 3), uv.getY(i) * (WH / 3));
    const wi = new THREE.InstancedMesh(wg, matWall, wallCells.length); wi.castShadow = true; wi.receiveShadow = true;
    wallCells.forEach(([x, z], i) => { m4.makeTranslation(x * S + S / 2, WH / 2, z * S + S / 2); wi.setMatrixAt(i, m4); });
    wi.instanceMatrix.needsUpdate = true; mg.add(wi);
  }
  { // crates (v2.1: plank boxes with a frame, corner posts and a diagonal brace on each side; one instanced mesh)
    const cg = crateGeo(S * 0.8, CRATE_H, S * 0.8);
    const ci = new THREE.InstancedMesh(cg, matCrateV, crateCells.length); ci.castShadow = true; ci.receiveShadow = true;
    crateCells.forEach(([x, z], i) => { m4.makeRotationY(((x * 7 + z * 3) % 4) * Math.PI / 2); m4.setPosition(x * S + S / 2, 0, z * S + S / 2); ci.setMatrixAt(i, m4); ci.setColorAt(i, _col.setHSL(0.08, 0.25, 0.82 + ((x * 13 + z * 7) % 5) * 0.04)); });
    ci.instanceMatrix.needsUpdate = true; if (ci.instanceColor) ci.instanceColor.needsUpdate = true; mg.add(ci);
  }

  // ---------- v2.0 raised floors, stairs and props (merged per material: a handful of draw calls per map)
  {
    const groups = {}; // matKey -> [geo]
    const put = (key, geo) => { (groups[key] || (groups[key] = [])).push(geo); };
    // box with UVs in world metres (texture repeats every `uvs` metres) and an optional vertex colour
    const bx = (w, h, d, x, y, z, ry, col, uvs) => {
      const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, k = 1 / (uvs || 2);
      for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), a = f < 2 ? [d, h] : f < 4 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a[0] * k, uv.getY(i) * a[1] * k); }
      if (ry) g.rotateY(ry); g.translate(x, y, z); return colorize(g, col);
    };
    const cyl = (r0, r1, h, seg, x, y, z, col, rx, rz) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg || 10); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return colorize(g, col); };
    function colorize(g, col) { const n = g.attributes.position.count, a = new Float32Array(n * 3); _col.set(col == null ? 0xffffff : col); for (let i = 0; i < n; i++) { a[i * 3] = _col.r; a[i * 3 + 1] = _col.g; a[i * 3 + 2] = _col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
    const th = M.theme || {};
    const platKey = th.platTex || 'stone', stairKey = th.stairTex || 'stone';
    // raised cells: a solid block per cell + its walking surface
    const { cellH } = ctx;
    for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) {
      const h = cellH[z * GW + x]; if (!(h > 0) || G(x, z) === WALL) continue;
      put('side', bx(S, h, S, x * S + S / 2, h / 2, z * S + S / 2, 0, 0xffffff, 2));
      put(platKey, bx(S, 0.04, S, x * S + S / 2, h + 0.02, z * S + S / 2, 0, 0xffffff, 3));
      // railings on catwalk edges (visual): where a neighbour is >= 1.6 m lower
      if (h >= 2) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= GW || nz >= GH || G(nx, nz) === WALL) continue; if (h - cellH[nz * GW + nx] < 1.6) continue;
        const ex = x * S + S / 2 + dx * (S / 2 - 0.05), ez = z * S + S / 2 + dz * (S / 2 - 0.05), along = dz !== 0;
        put('col', bx(along ? S : 0.06, 0.06, along ? 0.06 : S, ex, h + 1.0, ez, 0, th.rail || 0xd8b020));
        for (const o of [-1.3, 0, 1.3]) put('col', bx(0.06, 1.0, 0.06, ex + (along ? o : 0), h + 0.5, ez + (along ? 0 : o), 0, 0x2a2a2c));
      }
    }
    for (const st of M.stairs || []) for (const s of ctx.stairSteps(st)) {
      const w = s.x1 - s.x0, d = s.z1 - s.z0; put(stairKey, bx(w, s.h, d, (s.x0 + s.x1) / 2, s.h / 2, (s.z0 + s.z1) / 2, 0, 0xffffff, 1));
    }
    // prop models, local x along the prop's length; rotated by ry about the centre
    const K = ctx.KINDS || {};
    for (const b of M.boxes || []) {
      const kind = b[2], k = K[kind]; if (!k) continue;
      const ry = b[3] || 0, cx = b[0] * S, cz = b[1] * S, col = b[4] != null ? b[4] : 0xffffff, cs = Math.cos(ry), sn = Math.sin(ry), y0 = b[5] || 0;
      // local (lx, lz) -> world
      const P = (key, geoFn) => { const g = geoFn(); g.rotateY(ry); g.translate(cx, y0, cz); put(key, g); };
      const B = (key, w, h, d, lx, y, lz, c, uvs) => P(key, () => bx(w, h, d, lx, y, lz, 0, c, uvs));
      const C = (key, r0, r1, h, seg, lx, y, lz, c, rx, rz) => P(key, () => cyl(r0, r1, h, seg, lx, y, lz, c, rx, rz));
      const darker = (c, f) => { _col.set(c); return _col.multiplyScalar(f).getHex(); };
      if (kind === 'container') {
        B('corr', 6.0, 2.6, 2.44, 0, 1.3, 0, col, 1.5);
        for (const sx of [-2.96, 2.96]) for (const sz of [-1.18, 1.18]) B('col', 0.12, 2.62, 0.12, sx, 1.31, sz, darker(col, 0.55));
        B('col', 0.05, 2.3, 2.2, 3.01, 1.3, 0, darker(col, 0.75)); for (const sz of [-0.5, 0.5]) B('col', 0.04, 2.3, 0.05, 3.04, 1.3, sz, 0x333333);
      } else if (kind === 'car' || kind === 'truck') {
        const L = k.w, Wd = k.d;
        const wheel = (x, z, r, wdt) => { C('col', r, r, wdt, 16, x, r, z, 0x141414, Math.PI / 2); C('col', r * 0.62, r * 0.62, wdt + 0.02, 12, x, r, z, 0xb8bcc0, Math.PI / 2); C('col', r * 0.22, r * 0.22, wdt + 0.04, 8, x, r, z, 0x555a60, Math.PI / 2); };
        if (kind === 'car') {
          // v2.1 sedan: shaped body (side profile extruded), glass cabin, wheel arches, bumpers, lights, mirrors, wheels with rims
          P('paint', () => { const g = prof([[-L / 2, 0.32], [-L / 2 + 0.05, 0.78], [-L / 2 + 0.95, 0.84], [-L / 2 + 1.25, 0.86], [L / 2 - 1.1, 0.86], [L / 2 - 0.12, 0.74], [L / 2, 0.62], [L / 2, 0.32]], Wd); g.rotateY(-Math.PI / 2); g.scale(1, 1, 1); return colorize(projUVg(g, 0.5), col); });
          P('glass', () => colorize(projUVg(prof([[-L / 2 + 1.0, 0.85], [-L / 2 + 1.45, 1.36], [L / 2 - 1.75, 1.38], [L / 2 - 1.2, 0.85]], Wd * 0.86).rotateY(-Math.PI / 2), 0.5), 0xffffff));
          B('paint', L * 0.36, 0.05, Wd * 0.84, -0.18, 1.4, 0, col); // roof
          for (const sz of [-1, 1]) { B('col', 0.06, 0.48, 0.05, -L / 2 + 1.45 + 0.02, 1.12, sz * Wd * 0.42, darker(col, 0.6)); B('col', 0.06, 0.5, 0.05, L / 2 - 1.75, 1.12, sz * Wd * 0.42, darker(col, 0.6)); }
          B('col', 0.16, 0.22, Wd * 1.0, L / 2 + 0.02, 0.42, 0, 0x2a2a2a); B('col', 0.16, 0.22, Wd * 1.0, -L / 2 - 0.02, 0.42, 0, 0x2a2a2a);
          for (const sz of [-0.62, 0.62]) { B('col', 0.05, 0.12, 0.32, L / 2 + 0.01, 0.68, sz, 0xfff4c0); B('col', 0.05, 0.12, 0.32, -L / 2 - 0.01, 0.7, sz, 0xc01010); }
          B('col', 0.05, 0.1, 0.5, L / 2 + 0.03, 0.5, 0, 0x404448); // grille
          for (const sz of [-1, 1]) B('col', 0.14, 0.08, 0.1, 0.55, 1.0, sz * (Wd / 2 + 0.05), darker(col, 0.8)); // mirrors
          for (const sx of [-1.3, 1.3]) for (const sz of [-1, 1]) { wheel(sx, sz * (Wd / 2 - 0.12), 0.33, 0.24); B('col', 0.8, 0.06, 0.1, sx, 0.68, sz * (Wd / 2 + 0.01), 0x1a1a1a); }
          B('col', L * 0.9, 0.08, Wd * 0.9, 0, 0.26, 0, 0x1a1a1a); // undertray
        } else {
          B('corr', 5.2, 2.9, 2.5, -1.1, 1.85, 0, col, 1.5);
          P('paint', () => colorize(projUVg(prof([[1.55, 0.5], [1.55, 2.85], [3.0, 2.85], [3.72, 1.9], [3.72, 0.5]], 2.4).rotateY(-Math.PI / 2), 0.5), 0x2a4a7a));
          P('glass', () => colorize(projUVg(prof([[3.05, 2.7], [3.62, 1.95], [3.64, 1.75], [3.05, 1.75]], 2.2).rotateY(-Math.PI / 2), 0.5), 0xffffff));
          for (const sz of [-1, 1]) B('glass', 0.9, 0.7, 0.04, 2.45, 2.3, sz * 1.21, 0xffffff);
          B('col', 7.4, 0.3, 2.3, 0, 0.55, 0, 0x2a2a2a); B('col', 0.2, 0.3, 2.5, 3.78, 0.6, 0, 0x2a2a2a);
          for (const sz of [-0.85, 0.85]) B('col', 0.05, 0.16, 0.3, 3.74, 0.85, sz, 0xfff4c0);
          for (const sx of [-2.8, -1.6, 2.6]) for (const sz of [-1, 1]) wheel(sx, sz * 1.05, 0.48, 0.34);
        }
      } else if (kind === 'forklift') {
        B('col', 1.6, 1.0, 1.15, -0.2, 0.75, 0, 0xe0a81a); B('col', 0.6, 0.5, 1.1, -0.8, 1.45, 0, 0x2a2a2a);
        for (const sz of [-0.45, 0.45]) { B('col', 0.1, 2.3, 0.1, 0.65, 1.2, sz, 0x2a2a2a); B('col', 0.9, 0.05, 0.12, 1.1, 0.15, sz, 0x555555); B('col', 0.06, 1.0, 0.06, -0.9, 1.9, sz, 0x2a2a2a); }
        B('col', 1.2, 0.06, 1.15, -0.4, 2.42, 0, 0x2a2a2a);
        for (const sx of [-0.7, 0.4]) for (const sz of [-0.55, 0.55]) C('col', 0.28, 0.28, 0.22, 12, sx, 0.28, sz, 0x161616, Math.PI / 2);
      } else if (kind === 'pillar') {
        B('side', 0.9, 9, 0.9, 0, 4.5, 0, 0xffffff, 2); B('side', 1.2, 0.35, 1.2, 0, 0.18, 0, 0xdddddd, 2);
      } else if (kind === 'cratestack') {
        B('wood', 1.5, 1.2, 1.5, 0, 0.6, 0, 0xffffff, 1.5); P('wood', () => bx(1.3, 1.2, 1.3, 0, 1.8, 0, 0.3, 0xe8e0d0, 1.3));
      } else if (kind === 'pallet') {
        for (const sz of [-0.5, 0, 0.5]) B('wood', 1.2, 0.12, 0.16, 0, 0.06, sz, 0xc8b090, 1); for (let i = 0; i < 5; i++) B('wood', 0.2, 0.05, 1.2, -0.48 + i * 0.24, 0.15, 0, 0xd8c0a0, 1);
        B('col', 1.0, 0.32, 1.0, 0, 0.34, 0, 0xb08a5a); // cardboard load
      } else if (kind === 'shelf') {
        for (const sx of [-1.25, 1.25]) for (const sz of [-0.3, 0.3]) B('col', 0.08, 2.2, 0.08, sx, 1.1, sz, 0x2f5f9a);
        for (const y of [0.15, 0.9, 1.6, 2.15]) B('col', 2.6, 0.05, 0.7, 0, y, 0, 0xd06a1a);
        for (const [x, y, c] of [[-0.8, 0.45, 0xb08a5a], [0.1, 0.45, 0xa07a4a], [0.8, 1.15, 0xb08a5a], [-0.5, 1.15, 0x8a8a8a], [0.4, 1.85, 0xb08a5a]]) B('col', 0.7, 0.5, 0.55, x, y, 0, c);
      } else if (kind === 'lantern') {
        B('stone', 0.7, 0.25, 0.7, 0, 0.13, 0, 0xffffff, 1); C('stone', 0.13, 0.16, 0.75, 8, 0, 0.62, 0, 0xffffff); B('stone', 0.55, 0.1, 0.55, 0, 1.03, 0, 0xffffff, 1);
        B('col', 0.42, 0.34, 0.42, 0, 1.25, 0, 0xffd08a); for (const o of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) B('stone', 0.07, 0.36, 0.07, o[0], 1.25, o[1], 0xffffff, 1);
        P('stone', () => { const g = new THREE.ConeGeometry(0.52, 0.32, 4); g.rotateY(Math.PI / 4); g.translate(0, 1.58, 0); return colorize(g, 0xffffff); }); C('stone', 0.07, 0.07, 0.14, 8, 0, 1.79, 0, 0xffffff);
      } else if (kind === 'stall') {
        B('wood', 3.0, 1.05, 1.6, 0, 0.53, 0, 0xffffff, 1.5);
        for (const sx of [-1.45, 1.45]) for (const sz of [-0.75, 0.75]) B('col', 0.08, 2.4, 0.08, sx, 1.2, sz, 0x3a2418);
        P('col', () => { const g = bx(3.4, 0.07, 2.0, 0, 0, 0, 0, col); g.rotateX(-0.18); g.translate(0, 2.42, 0.05); return g; });
        for (let i = 0; i < 6; i++) B('col', 0.32, 0.2, 0.3, -1.2 + i * 0.48, 1.15, -0.2 + (i % 2) * 0.4, [0xd8402a, 0xe8b030, 0x6aa040, 0xf0e0c0][i % 4]);
      } else if (kind === 'vending') {
        B('col', 1.0, 1.9, 0.85, 0, 0.95, 0, col === 0xffffff ? 0xe8e8ea : col); B('col', 0.82, 1.0, 0.04, 0, 1.25, -0.44, 0xbfe0ff); B('col', 0.82, 0.12, 0.06, 0, 1.86, -0.44, 0xc8102e); B('col', 0.5, 0.18, 0.05, 0, 0.35, -0.44, 0x222222);
      } else if (kind === 'cart') {
        B('wood', 1.8, 0.5, 1.0, 0, 0.6, 0, 0xffffff, 1); for (const sz of [-0.58, 0.58]) C('wood', 0.42, 0.42, 0.08, 12, 0, 0.42, sz, 0xb09070, Math.PI / 2); B('wood', 1.4, 0.06, 0.06, 1.5, 0.75, 0.3, 0xffffff, 1); B('wood', 1.4, 0.06, 0.06, 1.5, 0.75, -0.3, 0xffffff, 1);
        for (let i = 0; i < 4; i++) B('col', 0.3, 0.28, 0.3, -0.6 + i * 0.4, 1.0, 0, [0xd8402a, 0xe8b030, 0xc8102e, 0x6aa040][i]);
      } else if (kind === 'desk') {
        B('wood', 1.8, 0.05, 0.9, 0, 0.74, 0, 0xf0e6d6, 1); for (const sx of [-0.85, 0.85]) for (const sz of [-0.4, 0.4]) B('col', 0.05, 0.72, 0.05, sx, 0.36, sz, 0x555a60);
        B('col', 0.55, 0.34, 0.04, 0, 1.0, 0.2, 0x15171a); B('col', 0.08, 0.15, 0.08, 0, 0.82, 0.2, 0x333333); B('col', 0.45, 0.02, 0.15, 0, 0.77, -0.1, 0x222222);
      } else if (kind === 'cubicle') {
        B('col', 3.0, 1.35, 0.12, 0, 0.68, 0, 0x6a7a8c); B('col', 3.02, 0.05, 0.14, 0, 1.37, 0, 0xb0b4b8);
      } else if (kind === 'sofa') {
        B('col', 2.2, 0.45, 0.9, 0, 0.23, 0, 0x2a5a5a); B('col', 2.2, 0.5, 0.2, 0, 0.65, 0.35, 0x2a5a5a); for (const sx of [-1.0, 1.0]) B('col', 0.2, 0.6, 0.9, sx, 0.3, 0, 0x244c4c);
      } else if (kind === 'crate' || kind === 'crate2' || kind === 'crate2l') {
        // v2.1 framed crates: crate2 = two stacked, crate2l = one stacked crate plus a single crate beside it (the climbing step)
        const one = (lx, y, rot) => P('wood', () => { const g = crateGeo(1.2, 1.2, 1.2); g.rotateY(rot || 0); g.translate(lx, y, 0); return g; });
        one(0, 0, 0); if (kind !== 'crate') one(0.02, 1.2, 0.08); if (kind === 'crate2l') one(-1.2, 0, Math.PI / 2);
      } else if (kind === 'wallseg') {
        // v2.1 half wall (cover you can peek over): block wall with a capstone
        B('side', 3.0, 1.05, 0.35, 0, 0.525, 0, 0xf0ece4, 1.5); B('side', 3.1, 0.1, 0.45, 0, 1.1, 0, 0xd8d2c8, 1.5);
      } else if (kind === 'planterbox') {
        B('stone', 1.2, 0.9, 1.2, 0, 0.45, 0, 0xffffff, 1); P('col', () => { const g = new THREE.IcosahedronGeometry(0.62, 1); g.translate(0, 1.25, 0); return colorize(g, 0x4e7a34); });
      }
    }
    // v2.1 catwalk decks: slab with an edge trim, railings on open edges, support posts (collision comes from game.js)
    for (const d of M.decks || []) {
      const x0 = d[0] * S, z0 = d[1] * S, x1 = (d[2] + 1) * S, z1 = (d[3] + 1) * S, h = d[4], w = x1 - x0, dd = z1 - z0, deckKey = d[5] === 'stone' ? 'concrete' : (th.platTex === 'grate' || !th.platTex ? 'grate' : platKey);
      put(deckKey, bx(w, 0.04, dd, (x0 + x1) / 2, h - 0.02, (z0 + z1) / 2, 0, 0xffffff, 2));
      put(d[5] === 'stone' ? 'concrete' : 'metal', bx(w, 0.16, dd, (x0 + x1) / 2, h - 0.12, (z0 + z1) / 2, 0, 0xb8b8b8, 2));
      for (const [ax, az, lw, ld] of [[(x0 + x1) / 2, z0 + 0.03, w, 0.06], [(x0 + x1) / 2, z1 - 0.03, w, 0.06], [x0 + 0.03, (z0 + z1) / 2, 0.06, dd], [x1 - 0.03, (z0 + z1) / 2, 0.06, dd]]) put('col', bx(lw, 0.2, ld, ax, h - 0.1, az, 0, th.rail || 0xd8b020));
      // underside joists so the deck reads as a real platform from below
      for (let x = x0 + 1.5; x < x1 - 0.5; x += 1.5) put('col', bx(0.1, 0.18, dd - 0.1, x, h - 0.29, (z0 + z1) / 2, 0, 0x3a3a3c));
    }
    for (const r of (ctx.DECKPARTS || {}).rails || []) {
      const along = r.along, len = along === 'x' ? r.x1 - r.x0 : r.z1 - r.z0, cxr = (r.x0 + r.x1) / 2, czr = (r.z0 + r.z1) / 2;
      put('col', bx(along === 'x' ? len : 0.06, 0.06, along === 'x' ? 0.06 : len, cxr, r.h0 + 1.02, czr, 0, th.rail || 0xd8b020));
      put('col', bx(along === 'x' ? len : 0.04, 0.04, along === 'x' ? 0.04 : len, cxr, r.h0 + 0.55, czr, 0, 0x3a3a3c));
      for (const o of [-len / 2 + 0.05, 0, len / 2 - 0.05]) put('col', bx(0.05, 1.0, 0.05, cxr + (along === 'x' ? o : 0), r.h0 + 0.5, czr + (along === 'x' ? 0 : o), 0, 0x2a2a2c));
      put('col', bx(along === 'x' ? len : 0.03, 0.1, along === 'x' ? 0.03 : len, cxr, r.h0 + 0.05, czr, 0, 0x2a2a2c)); // kick plate
    }
    for (const pp of (ctx.DECKPARTS || {}).posts || []) { put('metal', bx(0.18, pp.h, 0.18, pp.x, pp.h / 2, pp.z, 0, 0x9a9a9a, 1)); put('col', bx(0.3, 0.04, 0.3, pp.x, 0.02, pp.z, 0, 0x3a3a3c)); }
    // v2.1 map ceiling (de_ofisu): tiled roof seen from below with light panels; it casts no shadow so the floor stays lit
    if (M.ceil) {
      const cg = new THREE.PlaneGeometry(MW, MH); cg.rotateX(Math.PI / 2); cg.translate(MW / 2, M.ceil, MH / 2);
      const cuv = cg.attributes.uv; for (let i = 0; i < cuv.count; i++) cuv.setXY(i, cuv.getX(i) * MW / 2.4, cuv.getY(i) * MH / 2.4);
      const cm = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ map: texCache('ceiltile'), side: THREE.FrontSide })); cm.receiveShadow = false; cm.castShadow = false; mg.add(cm);
      const lp = [];
      for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) if (G(x, z) !== WALL && (x + z) % 2 === 0) lp.push([x * S + S / 2, z * S + S / 2]);
      const li = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), new THREE.MeshBasicMaterial({ color: 0xfffaf0 }), lp.length);
      lp.forEach(([x, z], i) => { m4.makeTranslation(x, M.ceil - 0.02, z); li.setMatrixAt(i, m4); }); li.instanceMatrix.needsUpdate = true; mg.add(li);
    }
    const mats = {
      side: new THREE.MeshLambertMaterial({ map: texCache(th.platTex === 'wood' ? 'planks' : th.platTex === 'stone' ? 'stoneblock' : 'concrete'), vertexColors: true }),
      stone: new THREE.MeshLambertMaterial({ map: texCache('stoneblock'), vertexColors: true }),
      concrete: new THREE.MeshLambertMaterial({ map: texCache('concrete'), vertexColors: true }),
      grate: new THREE.MeshLambertMaterial({ map: texCache('grate'), vertexColors: true }),
      metal: new THREE.MeshLambertMaterial({ map: matMetal.map, vertexColors: true }),
      wood: new THREE.MeshLambertMaterial({ map: texCache('planks'), vertexColors: true }),
      corr: new THREE.MeshLambertMaterial({ map: texCache('corrugated'), vertexColors: true }),
      paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.35, envMap: ENV, envMapIntensity: 0.9 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x1a2632, roughness: 0.06, metalness: 0.7, envMap: ENV, envMapIntensity: 1.3 }),
      col: new THREE.MeshLambertMaterial({ vertexColors: true })
    };
    mats.wood.map = matCrate.map; // the crate planks for props
    for (const key in groups) {
      const geo = mergeUV(groups[key]), mesh = new THREE.Mesh(geo, mats[key] || mats.col);
      mesh.castShadow = true; mesh.receiveShadow = true; mg.add(mesh);
    }
    for (const key in mats) if (!groups[key]) mats[key].dispose();
  }
  // ---------- baked AO strips at wall bases + contact shade under crates
  {
    const aoC = cnv(8, 64), ag = aoC.getContext('2d');
    const gr = ag.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ag.fillStyle = gr; ag.fillRect(0, 0, 8, 64);
    const aoTex = new THREE.CanvasTexture(aoC);
    const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, fog: true });
    const H = 1.0, quads = [];
    const faceDirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
    for (const [x, z] of wallCells) {
      for (const [dx, dy, dz] of faceDirs) {
        if (G(x + dx, z + dz) === WALL) continue;
        if (x + dx < 0 || z + dz < 0 || x + dx >= GW || z + dz >= GH) continue;
        const g2 = new THREE.PlaneGeometry(S, H);
        g2.translate(0, H / 2, 0);
        const q = new THREE.Mesh(g2, aoMat);
        q.position.set(x * S + S / 2 + dx * (S / 2 + 0.012), 0.002, z * S + S / 2 + dz * (S / 2 + 0.012));
        q.rotation.y = Math.atan2(dx, dz);
        q.updateMatrix(); quads.push(q.geometry.clone().applyMatrix4(q.matrix));
      }
    }
    if (quads.length && THREE.BufferGeometryUtils) { /* not loaded in min build */ }
    // merge manually (position/uv/normal) to keep draw calls low
    const total = quads.reduce((n, g2) => n + g2.attributes.position.count, 0);
    const pos = new Float32Array(total * 3), uvs = new Float32Array(total * 2), nor = new Float32Array(total * 3);
    const idx = []; let vo = 0;
    for (const g2 of quads) {
      const p = g2.attributes.position, u = g2.attributes.uv, nn = g2.attributes.normal, ii = g2.index;
      for (let i = 0; i < p.count; i++) { pos[(vo + i) * 3] = p.getX(i); pos[(vo + i) * 3 + 1] = p.getY(i); pos[(vo + i) * 3 + 2] = p.getZ(i); uvs[(vo + i) * 2] = u.getX(i); uvs[(vo + i) * 2 + 1] = u.getY(i); nor[(vo + i) * 3] = nn.getX(i); nor[(vo + i) * 3 + 1] = nn.getY(i); nor[(vo + i) * 3 + 2] = nn.getZ(i); }
      for (let i = 0; i < ii.count; i++) idx.push(ii.getX(i) + vo);
      vo += p.count; g2.dispose();
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    merged.setIndex(idx);
    const aoMesh = new THREE.Mesh(merged, aoMat); aoMesh.renderOrder = 1; mg.add(aoMesh);
  }

  // ---------- floor regions: terracotta tiles on A, grey pavers on B / CT spawn, sand drifts elsewhere
  {
    const off = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
    const TILE = [[[170, 112, 78], '#6e5440', 4, 3], [[150, 146, 132], '#5c564a', 3, 3.5], [[168, 150, 116], '#6a5838', 6, 3], [[196, 186, 160], '#7a705c', 4, 2.5], [[120, 132, 140], '#4c5258', 5, 3],
      [[156, 154, 148], '#6a6862', 2, 3], [[150, 110, 72], '#4a3020', 8, 3], [[132, 128, 118], '#4c4840', 3, 2.4], [[204, 202, 194], '#9a988e', 4, 2.4]];
    const regions = (M.floors || []).map(([x0, z0, x1, z1, k]) => { const t = TILE[k] || TILE[0]; return [x0, z0, x1, z1, new THREE.MeshLambertMaterial(Object.assign({ map: makeTex(THREE, texTiles(t[0], t[1], t[2]), 1, 1, aniso) }, off)), t[3]]; });
    for (const [x0, z0, x1, z1, mat, tile] of regions) {
      const w = (x1 - x0 + 1) * S, h = (z1 - z0 + 1) * S;
      mat.map.repeat.set(w / tile, h / tile);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.rotation.x = -Math.PI / 2; m.position.set(x0 * S + w / 2, 0.002, z0 * S + h / 2); m.receiveShadow = true; mg.add(m);
    }
    const driftMat = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texSandDrift(), 1, 1, 1), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const [cx, cz, sz] of (M.drifts || [])) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), driftMat); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6; m.position.set(cx * S, 0.004, cz * S); m.receiveShadow = true; m.renderOrder = 1; mg.add(m);
    }
    // contact AO on the floor along wall bases (merged quads)
    const aoC = cnv(8, 64), ag = aoC.getContext('2d');
    const gr = ag.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(0.45, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ag.fillStyle = gr; ag.fillRect(0, 0, 8, 64);
    const fm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(aoC), side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    const pos = [], uv = [], idx = [];
    const addQuad = (pts) => { const b = pos.length / 3; for (const p of pts) pos.push(p[0], p[1], p[2]); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const D = 1.1;
    for (const [x, z] of wallCells) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!(x + dx >= 0 && z + dz >= 0 && x + dx < GW && z + dz < GH) || G(x + dx, z + dz) === WALL) continue;
      const cx = x * S + S / 2 + dx * S / 2, cz = z * S + S / 2 + dz * S / 2, tx = dz, tz = -dx; // tangent along the wall
      const y = 0.006;
      addQuad([[cx - tx * S / 2, y, cz - tz * S / 2], [cx + tx * S / 2, y, cz + tz * S / 2], [cx + tx * S / 2 + dx * D, y, cz + tz * S / 2 + dz * D], [cx - tx * S / 2 + dx * D, y, cz - tz * S / 2 + dz * D]]);
    }
    for (const [x, z] of crateCells) { // soft shade around crates
      const c0x = x * S + S / 2, c0z = z * S + S / 2, hw = S * 0.4;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const cx = c0x + dx * hw, cz = c0z + dz * hw, tx = dz, tz = -dx, y = 0.006, L = hw, d = 0.6;
        addQuad([[cx - tx * L, y, cz - tz * L], [cx + tx * L, y, cz + tz * L], [cx + tx * L + dx * d, y, cz + tz * L + dz * d], [cx - tx * L + dx * d, y, cz - tz * L + dz * d]]);
      }
    }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx);
    const fmesh = new THREE.Mesh(fg, fm); fmesh.renderOrder = 2; mg.add(fmesh);
  }
  // ---------- site decals (big A / B on the floor)
  function decalCanvas(letter) {
    const c = cnv(256), g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(190,20,40,.55)'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke();
    g.fillStyle = 'rgba(190,20,40,.62)'; g.font = 'bold 190px Impact,Arial Black,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(letter, 128, 136);
    // worn out patches
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, rnd(3, 13), 0, 7); g.fillStyle = `rgba(0,0,0,${rnd(0.2, 0.7)})`; g.fill(); }
    g.globalCompositeOperation = 'source-over';
    return c;
  }
  for (const k in SITES) {
    const s = SITES[k], cx = (s.x0 + s.x1 + 1) / 2 * S, cz = (s.z0 + s.z1 + 1) / 2 * S;
    const t = new THREE.CanvasTexture(decalCanvas(k)); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.015, cz); m.renderOrder = 2; mg.add(m);
  }

  // ---------- painted wall signs: big site letters with arrows
  function signCanvas(letter, arrow) {
    const c = cnv(256, 128), g = c.getContext('2d');
    g.fillStyle = 'rgba(200,16,40,.82)'; g.font = 'bold 110px Impact,Arial Black,sans-serif'; g.textBaseline = 'middle';
    g.textAlign = 'center'; g.fillText(letter, arrow ? (arrow > 0 ? 70 : 186) : 128, 70);
    if (arrow) { g.save(); g.translate(arrow > 0 ? 175 : 80, 66); g.scale(arrow, 1); g.beginPath(); g.moveTo(-50, -14); g.lineTo(10, -14); g.lineTo(10, -34); g.lineTo(52, 0); g.lineTo(10, 34); g.lineTo(10, 14); g.lineTo(-50, 14); g.closePath(); g.fill(); g.restore(); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 128, rnd(1, 6), 0, 7); g.fillStyle = `rgba(0,0,0,${rnd(0.2, 0.8)})`; g.fill(); }
    return c;
  }
  for (const [letter, arrow, x, z, ry] of signList()) {
    const t = new THREE.CanvasTexture(signCanvas(letter, arrow)); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, 2.3, z); m.rotation.y = ry; mg.add(m);
  }
  // ---------- map dressing
  const dressing = new THREE.Group(); mg.add(dressing);
  const isOpen = (x, z) => x >= 0 && z >= 0 && x < GW && z < GH && G(x, z) !== WALL;
  // wall trim band along the top of every exposed wall face, using merged box geometry via instancing
  {
    const faces = [];
    for (const [x, z] of wallCells) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isOpen(x + dx, z + dz)) faces.push([x, z, dx, dz]);
    const tg = new THREE.BoxGeometry(S, 0.34, 0.16);
    const ti = new THREE.InstancedMesh(tg, matTrim, faces.length * 2); ti.castShadow = false; ti.receiveShadow = true;
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    faces.forEach(([x, z, dx, dz], i) => {
      e.set(0, Math.atan2(dx, dz), 0); q.setFromEuler(e);
      v.set(x * S + S / 2 + dx * (S / 2 + 0.07), WH - 0.45, z * S + S / 2 + dz * (S / 2 + 0.07));
      ti.setMatrixAt(i * 2, m4.compose(v, q, sc));
      v.y = 0.15; sc.set(1, 0.9, 0.7); ti.setMatrixAt(i * 2 + 1, m4.compose(v, q, sc)); sc.set(1, 1, 1);
    });
    ti.instanceMatrix.needsUpdate = true; dressing.add(ti);
  }
  // window frames punched into long wall faces (visual only)
  {
    const winCells = [];
    for (const [x, z] of wallCells) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!isOpen(x + dx, z + dz)) continue;
      if (((x * 7 + z * 13) % 11) !== 0) continue;
      winCells.push([x, z, dx, dz]);
    }
    const fg = new THREE.BoxGeometry(1.5, 1.8, 0.22);
    const dg = new THREE.BoxGeometry(1.18, 1.45, 0.1);
    const fi = new THREE.InstancedMesh(fg, matTrim, winCells.length);
    const di = new THREE.InstancedMesh(dg, new THREE.MeshLambertMaterial({ map: makeTex(THREE, texShutter(), 1, 1, aniso) }), winCells.length);
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    winCells.forEach(([x, z, dx, dz], i) => {
      e.set(0, Math.atan2(dx, dz), 0); q.setFromEuler(e);
      v.set(x * S + S / 2 + dx * (S / 2 + 0.06), 2.5, z * S + S / 2 + dz * (S / 2 + 0.06)); fi.setMatrixAt(i, m4.compose(v, q, sc));
      v.set(x * S + S / 2 + dx * (S / 2 + 0.14), 2.5, z * S + S / 2 + dz * (S / 2 + 0.14)); di.setMatrixAt(i, m4.compose(v, q, sc));
    });
    fi.instanceMatrix.needsUpdate = true; di.instanceMatrix.needsUpdate = true; dressing.add(fi, di);
    // v3.0: stone sill and lintel on each window, and a drainpipe + wall lamp on every third one
    const sg = new THREE.BoxGeometry(1.8, 0.12, 0.38), lg = new THREE.BoxGeometry(1.75, 0.18, 0.3), pg2 = new THREE.CylinderGeometry(0.07, 0.07, 6.2, 8), lampG = new THREE.BoxGeometry(0.22, 0.3, 0.22);
    const extra = winCells.filter((c, i) => i % 3 === 0);
    const si = new THREE.InstancedMesh(sg, matTrim, winCells.length * 2), pi = new THREE.InstancedMesh(pg2, new THREE.MeshStandardMaterial({ color: 0x5a5e62, metalness: 0.6, roughness: 0.5 }), extra.length);
    const li = new THREE.InstancedMesh(lampG, new THREE.MeshStandardMaterial({ color: 0x2a2622, emissive: 0xffc070, emissiveIntensity: 0.9 }), extra.length);
    winCells.forEach(([x, z, dx, dz], i) => {
      e.set(0, Math.atan2(dx, dz), 0); q.setFromEuler(e);
      v.set(x * S + S / 2 + dx * (S / 2 + 0.17), 1.55, z * S + S / 2 + dz * (S / 2 + 0.17)); si.setMatrixAt(i * 2, m4.compose(v, q, sc));
      v.y = 3.5; si.setMatrixAt(i * 2 + 1, m4.compose(v, q, sc));
    });
    extra.forEach(([x, z, dx, dz], i) => {
      e.set(0, Math.atan2(dx, dz), 0); q.setFromEuler(e); const px = -dz, pz = dx; // along the wall
      v.set(x * S + S / 2 + dx * (S / 2 + 0.1) + px * 1.15, 3.1, z * S + S / 2 + dz * (S / 2 + 0.1) + pz * 1.15); pi.setMatrixAt(i, m4.compose(v, q, sc));
      v.set(x * S + S / 2 + dx * (S / 2 + 0.13) - px * 1.1, 3.9, z * S + S / 2 + dz * (S / 2 + 0.13) - pz * 1.1); li.setMatrixAt(i, m4.compose(v, q, sc));
    });
    si.instanceMatrix.needsUpdate = true; pi.instanceMatrix.needsUpdate = true; li.instanceMatrix.needsUpdate = true; dressing.add(si, pi, li);
  }
  // archways spanning real chokepoint openings (a line between two wall edges), pillars half-buried in the walls
  const matTorii = new THREE.MeshLambertMaterial({ color: 0xd0141e }), matToriiTop = new THREE.MeshLambertMaterial({ color: 0x1a1210 });
  function torii(x0, z0, x1, z1) { // vermilion shrine gate over the opening
    const g = new THREE.Group(), w = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > 0.01;
    for (const sgn of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 4.6, 12), matTorii); p.position.set(sgn * (w / 2 - 0.6), 2.3, 0); p.castShadow = true; g.add(p); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.35, 12), matToriiTop); f.position.set(sgn * (w / 2 - 0.6), 0.17, 0); g.add(f); }
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.28, 0.3), matTorii); nuki.position.y = 3.7; g.add(nuki);
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.38, 0.55), matTorii); kasagi.position.y = 4.65; kasagi.castShadow = true; g.add(kasagi);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 0.2, 0.65), matToriiTop); top.position.y = 4.92; g.add(top);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.12), matToriiTop); tab.position.y = 4.15; g.add(tab);
    g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = alongX ? 0 : Math.PI / 2; dressing.add(g);
  }
  function archway(x0, z0, x1, z1) {
    if ((M.theme || {}).arch === 'torii') return torii(x0, z0, x1, z1);
    const g = new THREE.Group(), w = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > 0.01;
    for (const sgn of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.3, 0.8), matStone); p.position.set(sgn * (w / 2), 2.15, 0); p.castShadow = true; p.receiveShadow = true; g.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.6, 0.9), matStone); top.position.y = 4.55; top.castShadow = true; g.add(top);
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 1.0), matTrim); key.position.y = 4.55; g.add(key);
    g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = alongX ? 0 : Math.PI / 2; dressing.add(g);
  }
  for (const a of (M.arches || [])) archway(a[0], a[1], a[2], a[3]);
  for (const [cx, cz, ax] of (M.archAt || [])) { const s = spanAt(cx, cz, ax); if (s) archway(s[0], s[1], s[2], s[3]); }
  // rusty riveted doors, always flush against a wall face (wx,wz = point on the face, n = face normal)
  function door(wx, wz, nx, nz, frame) {
    const rot = Math.atan2(nx, nz);
    const d = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.3, 0.14), matMetal);
    d.position.set(wx + nx * 0.1, 1.65, wz + nz * 0.1); d.rotation.y = rot; d.castShadow = true; d.receiveShadow = true; dressing.add(d);
    if (frame) { const fr = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.75, 0.16), matStone); fr.position.set(wx + nx * 0.02, 1.87, wz + nz * 0.02); fr.rotation.y = rot; dressing.add(fr); }
  }
  for (const d of (M.doors || [])) door(d[0], d[1], d[2], d[3], d[4]);
  for (const [cx, cz] of (M.doorAt || [])) { const f = snapFace(cx, cz); if (f) door(f.x, f.z, f.nx, f.nz, true); }
  // awnings over doorways
  // wall-mounted canvas awnings with brackets (wx,wz on the wall face, n = face normal)
  function awning(wx, wz, nx, nz) {
    const g = new THREE.Group();
    const cl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.5), matCloth); cl.position.set(0, 3.25, 0.72); cl.rotation.x = 0.3; cl.castShadow = true; g.add(cl);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 0.04), new THREE.MeshLambertMaterial({ color: 0xa8141e, side: THREE.DoubleSide })); edge.position.set(0, 2.93, 1.44); g.add(edge);
    for (const sx of [-1.5, 1.5]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.4), matDark); br.position.set(sx, 3.0, 0.62); br.rotation.x = -0.45; g.add(br); }
    g.position.set(wx, 0, wz); g.rotation.y = Math.atan2(nx, nz); dressing.add(g);
  }
  for (const d of (M.awnings || [])) awning(d[0], d[1], d[2], d[3]);
  for (const [cx, cz] of (M.awningAt || [])) { const f = snapFace(cx, cz); if (f) awning(f.x, f.z, f.nx, f.nz); }
  // barrels (instanced)
  {
    const spots = M.barrels || [];
    const bg = barrelGeo(), bcols = [0x8a2a1e, 0x2a4a7a, 0x3a5a2a, 0xb0a040, 0x6a6a6a];
    const bi = new THREE.InstancedMesh(bg, matBarrel, spots.length); bi.castShadow = true; bi.receiveShadow = true;
    spots.forEach(([cx, cz], i) => {
      const x = cx * S, z = cz * S;
      m4.makeRotationY(Math.random() * 6.28); m4.setPosition(x, 0, z); bi.setMatrixAt(i, m4); bi.setColorAt(i, _col.set(bcols[i % bcols.length]).lerp(_c2.set(0xffffff), 0.35));
      addProp({ x0: x - 0.42, z0: z - 0.42, x1: x + 0.42, z1: z + 0.42, h: 1.05 });
    });
    bi.instanceMatrix.needsUpdate = true; if (bi.instanceColor) bi.instanceColor.needsUpdate = true; dressing.add(bi);
  }
  // sandbag walls (instanced bags)
  {
    const stacks = M.sandbags || [];
    const bagGeo = new THREE.SphereGeometry(0.33, 7, 5); bagGeo.scale(1.5, 0.75, 1);
    const matBag = new THREE.MeshLambertMaterial({ map: makeTex(THREE, texPlaster('#a8905e'), 1, 1, 1) });
    const perStack = 3 * 4 - 3, total = stacks.length * 9;
    const si = new THREE.InstancedMesh(bagGeo, matBag, total); si.castShadow = true; si.receiveShadow = true;
    let i = 0;
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    for (const [cx, cz, rot] of stacks) {
      const bx = cx * S, bz = cz * S;
      for (let row = 0; row < 3; row++) for (let n = 0; n < 3 - (row > 1 ? 1 : 0); n++) {
        if (i >= total) break;
        const off = (n - 1) * 0.72 + (row % 2) * 0.3;
        e.set(0, rot + rnd(-0.12, 0.12), rnd(-0.06, 0.06)); q.setFromEuler(e);
        v.set(bx + Math.cos(rot) * off, 0.24 + row * 0.42, bz - Math.sin(rot) * off);
        si.setMatrixAt(i++, m4.compose(v, q, sc));
      }
      const hw = 1.4;
      addProp({ x0: bx - (Math.abs(Math.cos(rot)) > 0.5 ? hw : 0.5), z0: bz - (Math.abs(Math.cos(rot)) > 0.5 ? 0.5 : hw), x1: bx + (Math.abs(Math.cos(rot)) > 0.5 ? hw : 0.5), z1: bz + (Math.abs(Math.cos(rot)) > 0.5 ? 0.5 : hw), h: 1.1 });
    }
    for (; i < total; i++) { m4.makeScale(0, 0, 0); si.setMatrixAt(i, m4); }
    si.instanceMatrix.needsUpdate = true; dressing.add(si);
  }
  // simple trees
  function tree(x, z) {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 3.1, 7), matTrunk); tr.position.y = 1.55; tr.castShadow = true; g.add(tr);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(0.9, 1.35), 0), matLeaf);
      b.position.set(rnd(-0.7, 0.7), rnd(2.9, 3.9), rnd(-0.7, 0.7)); b.castShadow = true; g.add(b);
    }
    g.position.set(x, 0, z); dressing.add(g);
    addProp({ x0: x - 0.3, z0: z - 0.3, x1: x + 0.3, z1: z + 0.3, h: 3.1 });
  }
  for (const [x, z] of (M.trees || [])) tree(x * S, z * S);
  // spider-lily planters: stone boxes + all flowers drawn with three InstancedMeshes (petals, stamens, stems)
  {
    const spots = (M.planters || []).map(([x, z]) => [x * S, z * S]);
    const potGeo = new THREE.BoxGeometry(2.1, 0.44, 2.1), lipGeo = new THREE.BoxGeometry(2.3, 0.12, 2.3), soilGeo = new THREE.BoxGeometry(1.8, 0.05, 1.8);
    const pots = new THREE.InstancedMesh(potGeo, matStone, spots.length), lips = new THREE.InstancedMesh(lipGeo, matTrim, spots.length), soils = new THREE.InstancedMesh(soilGeo, new THREE.MeshLambertMaterial({ color: 0x3a2a1a }), spots.length);
    pots.castShadow = true; pots.receiveShadow = true;
    const FL = 9, PET = 7;
    const petals = new THREE.InstancedMesh(new THREE.ConeGeometry(0.024, 0.42, 3), matRed, spots.length * FL * PET);
    const stamens = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.007, 0.007, 0.34, 3), new THREE.MeshLambertMaterial({ color: 0xff3a4a }), spots.length * FL * PET);
    const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.025, 1, 4), matStem, spots.length * FL);
    const o = new THREE.Object3D(); let pi = 0, si = 0;
    spots.forEach(([x, z], k) => {
      o.position.set(x, 0.22, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); pots.setMatrixAt(k, o.matrix);
      o.position.y = 0.47; o.updateMatrix(); lips.setMatrixAt(k, o.matrix);
      o.position.y = 0.5; o.updateMatrix(); soils.setMatrixAt(k, o.matrix);
      addProp({ x0: x - 1.1, z0: z - 1.1, x1: x + 1.1, z1: z + 1.1, h: 0.42 });
      for (let f = 0; f < FL; f++) {
        const fx = x + rnd(-0.75, 0.75), fz = z + rnd(-0.75, 0.75), h = rnd(0.5, 0.95), top = 0.5 + h, tilt = rnd(-0.12, 0.12);
        o.position.set(fx, 0.5 + h / 2, fz); o.rotation.set(tilt, 0, -tilt); o.scale.set(1, h, 1); o.updateMatrix(); stems.setMatrixAt(si++, o.matrix);
        const spin = Math.random() * 6.28;
        for (let p = 0; p < PET; p++) {
          const a = spin + p / PET * Math.PI * 2;
          o.scale.set(1, 1, 1);
          o.position.set(fx + Math.cos(a) * 0.12, top + 0.05, fz + Math.sin(a) * 0.12);
          o.rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); o.updateMatrix(); petals.setMatrixAt(pi, o.matrix);
          o.position.set(fx + Math.cos(a) * 0.06, top + 0.17, fz + Math.sin(a) * 0.06);
          o.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); o.updateMatrix(); stamens.setMatrixAt(pi, o.matrix);
          pi++;
        }
      }
    });
    for (const im of [pots, lips, soils, petals, stamens, stems]) { im.instanceMatrix.needsUpdate = true; dressing.add(im); }
  }
  // swaying banners
  {
    const bTex = makeTex(THREE, texBanner(), 1, 1, aniso);
    const bMat = new THREE.MeshLambertMaterial({ map: bTex, side: THREE.DoubleSide });
    for (const [x, z, r] of bannerList()) {
      const g = new THREE.PlaneGeometry(1.7, 3.4, 1, 6);
      const m = new THREE.Mesh(g, bMat); m.position.set(x, 2.6, z); m.rotation.y = r; m.castShadow = false; dressing.add(m);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 5), matDark); rod.rotation.z = Math.PI / 2; rod.position.set(x, 4.32, z); rod.rotation.y = r; dressing.add(rod);
      banners.push({ m, base: g.attributes.position.array.slice(), ph: Math.random() * 6.28 });
    }
  }

  }

  // ---------- v1.2 model helpers: smooth primitives, merged per material (one draw call per part)
  const SK = window.HGBSkins || null;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const _zAxis = new THREE.Vector3(0, 0, 1), _yAxis = new THREE.Vector3(0, 1, 0);
  const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(), _p4 = new THREE.Vector3(), _eu = new THREE.Euler();
  // transform a geometry in place: p = [x,y,z], r = euler [rx,ry,rz], s = [sx,sy,sz]
  function xf(geo, p, r, s) {
    _eu.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0); _q4.setFromEuler(_eu);
    _m4.compose(_p4.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0), _q4, _s4.set(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1));
    geo.applyMatrix4(_m4); return geo;
  }
  // geometry stretched from point a to point b (local +y -> a..b), tapered radii
  function between(a, b, r0, r1, seg) {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    const geo = new THREE.CylinderGeometry(r1, r0, L, seg || 10, 1, false);
    _q4.setFromUnitVectors(_yAxis, d.normalize());
    _m4.compose(_p4.addVectors(a, b).multiplyScalar(0.5), _q4, _s4.set(1, 1, 1)); geo.applyMatrix4(_m4); return geo;
  }
  // merge parts [{geo, color}] into one non-indexed geometry (vertex colours optional)
  const _col = new THREE.Color();
  function merge(parts, withColor) {
    let n = 0; const list = [];
    for (const pt of parts) { let g = pt.geo; if (g.index) { const ng = g.toNonIndexed(); g.dispose(); g = ng; } if (!g.attributes.normal) g.computeVertexNormals(); list.push({ g, c: pt.color }); n += g.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = withColor ? new Float32Array(n * 3) : null;
    let o = 0;
    for (const { g, c } of list) {
      const P = g.attributes.position, N = g.attributes.normal, k = P.count;
      for (let i = 0; i < k; i++) { pos[(o + i) * 3] = P.getX(i); pos[(o + i) * 3 + 1] = P.getY(i); pos[(o + i) * 3 + 2] = P.getZ(i); nor[(o + i) * 3] = N.getX(i); nor[(o + i) * 3 + 1] = N.getY(i); nor[(o + i) * 3 + 2] = N.getZ(i); }
      if (col) { _col.set(c == null ? 0xffffff : c); for (let i = 0; i < k; i++) { col[(o + i) * 3] = _col.r; col[(o + i) * 3 + 1] = _col.g; col[(o + i) * 3 + 2] = _col.b; } }
      o += k; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.computeBoundingSphere(); return out;
  }
  // box-projected UVs (per triangle, dominant axis) so skin patterns wrap any merged gun part
  function projUV(geo, s) {
    const P = geo.attributes.position, n = P.count, uv = new Float32Array(n * 2);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2);
      e1.subVectors(b, a); e2.subVectors(c, a); e1.cross(e2);
      const ax = Math.abs(e1.x), ay = Math.abs(e1.y), az = Math.abs(e1.z);
      for (let j = 0; j < 3; j++) {
        const v = j === 0 ? a : j === 1 ? b : c;
        let u, w; if (ax >= ay && ax >= az) { u = v.z; w = v.y; } else if (ay >= az) { u = v.z; w = v.x; } else { u = v.x; w = v.y; }
        uv[(i + j) * 2] = u * s + 0.37; uv[(i + j) * 2 + 1] = w * s + 0.61;
      }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
  }
  // rounded, beveled box (extruded rounded rectangle) w x h in XY, depth d along Z, centred
  function rbox(w, h, d, r) {
    const bev = Math.max(0.0008, Math.min(0.004, d / 5, w / 5, h / 5));
    const hw = w / 2 - bev, hh = h / 2 - bev, rr = Math.max(0.0004, Math.min(r == null ? 0.006 : r, hw - 0.0002, hh - 0.0002));
    const s = new THREE.Shape();
    s.moveTo(-hw + rr, -hh); s.lineTo(hw - rr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rr); s.lineTo(hw, hh - rr); s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rr); s.lineTo(-hw, -hh + rr); s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    const depth = Math.max(0.0005, d - 2 * bev);
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 3 });
    geo.translate(0, 0, -depth / 2); return geo;
  }
  // side profile [fwd, y] (fwd = -z, 'q' entries = quadratic curve [ 'q', cx, cy, x, y ]) extruded across the gun's width
  function prof(pts, width, holes) {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p[0] === 'q') s.quadraticCurveTo(p[1], p[2], p[3], p[4]); else s.lineTo(p[0], p[1]); }
    s.closePath();
    if (holes) for (const h of holes) { const hp = new THREE.Path(); hp.absellipse(h[0], h[1], h[2], h[3], 0, Math.PI * 2, false, 0); s.holes.push(hp); }
    const bev = Math.min(0.004, width / 5), depth = Math.max(0.0005, width - 2 * bev);
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -depth / 2); geo.rotateY(Math.PI / 2); return geo;
  }
  // cylinder along z, front radius rF (toward -z), back radius rB
  function cylZ(rF, rB, len, seg) { const g = new THREE.CylinderGeometry(rF, rB, len, seg || 12, 1, false); g.rotateX(-Math.PI / 2); return g; }
  function cylX(r, len, seg) { const g = new THREE.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; }
  function tguard(y, z) { return xf(new THREE.TorusGeometry(0.02, 0.0035, 5, 10, Math.PI), [0, y, z], [0, Math.PI / 2, Math.PI]); }

  // reflections for gun metal (tiny procedural environment, rendered once)
  function makeEnv(rend) {
    try {
      const es = new THREE.Scene();
      const sg = new THREE.SphereGeometry(10, 24, 12), cl = new Float32Array(sg.attributes.position.count * 3);
      for (let i = 0; i < sg.attributes.position.count; i++) {
        const y = sg.attributes.position.getY(i) / 10;
        _col.setRGB(y > 0 ? 0.75 + 0.35 * y : 0.32 + 0.3 * (1 + y), y > 0 ? 0.78 + 0.3 * y : 0.26 + 0.25 * (1 + y), y > 0 ? 0.85 + 0.35 * y : 0.2 + 0.2 * (1 + y));
        cl[i * 3] = _col.r; cl[i * 3 + 1] = _col.g; cl[i * 3 + 2] = _col.b;
      }
      sg.setAttribute('color', new THREE.BufferAttribute(cl, 3));
      es.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5.6, 5), side: THREE.DoubleSide });
      for (const [x, y, z, w, h] of [[3, 6, -4, 5, 2.5], [-6, 3, 2, 2, 4], [2, 1, 7, 6, 1]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lm); p.position.set(x, y, z); p.lookAt(0, 0, 0); es.add(p); }
      const pm = new THREE.PMREMGenerator(rend); const rt = pm.fromScene(es, 0.03); pm.dispose();
      return rt.texture;
    } catch (e) { return null; }
  }
  const ENV = makeEnv(renderer);

  // ---------- weapon models (shared by first-person viewmodel, bots' hands and the skins preview)
  const GUNC = {
    ak47: [0x2c2b2d, 0x8b4f22, true], galil: [0x34342f, 0x7d7152], m4a1: [0x2a2b2e, 0x2f3034], famas: [0x3b3e3c, 0x2e302f],
    mp5: [0x2b2c30, 0x232427], pump: [0x2a2a2c, 0x6e4421, true], awp: [0x4d5a3c, 0x4d5a3c], glock: [0x2b2c2e, 0x232325], usp: [0x2e2f31, 0x262628],
    deagle: [0x9a9892, 0x2a2a2a], knife: [0xb9bbbe, 0x2a2622], he: [0x3c5230, 0x3c5230],
    mac10: [0x2a2b2d, 0x1e1f21], mp9: [0x2c2d30, 0x1c1d1f], sg553: [0x3e3c35, 0x2c2c2a]
  };
  const geoCache = {};
  function gunGeo(id) {
    if (geoCache[id]) return geoCache[id];
    // v3.0: 'mag', 'bolt' and 'pump' are separate meshes so reloads show the magazine coming out and the AWP bolt / pump moving
    const parts = { body: [], furn: [], dark: [], metal: [], lens: [], mag: [], bolt: [], pump: [] };
    const matOf = { mag: 'dark', bolt: 'metal', pump: 'furn' };
    const A = (role, geo, x, y, z, r, s) => parts[role].push({ geo: xf(geo, [x || 0, y || 0, z || 0], r, s) });
    let mz = -0.6, mzY = 0.01, grip = [0, -0.075, 0.05], fore = [-0.004, -0.045, -0.36];
    if (NEWIDS[id]) { const r = paramGeo(id, parts, A); mz = r.mz; mzY = r.mzY; grip = r.grip; fore = r.fore; } // v4.0 arsenal
    else if (id === 'ak47') {
      A('body', rbox(0.048, 0.07, 0.36, 0.01), 0, 0, -0.12);
      A('body', cylZ(0.021, 0.021, 0.3, 14), 0, 0.03, -0.11, null, [1.05, 1, 1]);
      A('furn', prof([[-0.05, 0.025], [-0.05, -0.03], [-0.3, -0.075], [-0.338, -0.08], [-0.338, 0.006], [-0.3, 0.014]], 0.04));
      A(id === 'ak47' ? 'furn' : 'dark', prof([[-0.03, -0.03], [-0.065, -0.03], [-0.095, -0.135], [-0.06, -0.14]], 0.032));
      A('furn', rbox(0.054, 0.05, 0.17, 0.02), 0, -0.012, -0.385);
      A('furn', rbox(0.04, 0.03, 0.13, 0.013), 0, 0.03, -0.37);
      A('dark', cylZ(0.011, 0.011, 0.22, 12), 0, 0.008, -0.56); A('dark', cylZ(0.016, 0.016, 0.045, 12), 0, 0.008, -0.665);
      A('dark', rbox(0.02, 0.02, 0.03, 0.006), 0, 0.028, -0.62); A('dark', rbox(0.006, 0.03, 0.006, 0.002), 0, 0.048, -0.625);
      A('dark', rbox(0.03, 0.014, 0.04, 0.004), 0, 0.045, -0.26);
      A('mag', prof([[0.03, -0.03], [0.095, -0.03], ['q', 0.105, -0.12, 0.165, -0.205], [0.118, -0.222], ['q', 0.05, -0.135, 0.03, -0.03]], 0.03)); matOf.mag = 'body';
      A('dark', tguard(-0.035, 0.01)); A('dark', rbox(0.006, 0.02, 0.008, 0.002), 0, -0.042, 0.012);
      // v2.0 detail: cleaning rod, front-sight ears, rear sight leaf, receiver rivets, dust-cover rib, selector lever
      A('dark', cylZ(0.003, 0.003, 0.36, 6), 0, -0.012, -0.55); A('dark', rbox(0.004, 0.026, 0.01, 0.001), 0.009, 0.05, -0.625); A('dark', rbox(0.004, 0.026, 0.01, 0.001), -0.009, 0.05, -0.625);
      A('dark', rbox(0.022, 0.012, 0.03, 0.003), 0, 0.058, -0.25); A('dark', rbox(0.03, 0.004, 0.22, 0.001), 0, 0.037, -0.1);
      for (const z of [-0.2, -0.04]) { A('metal', new THREE.SphereGeometry(0.004, 6, 4), 0.025, -0.005, z); A('metal', new THREE.SphereGeometry(0.004, 6, 4), -0.025, -0.005, z); }
      A('metal', rbox(0.004, 0.012, 0.07, 0.001), 0.026, 0.012, -0.06);
      mz = -0.69; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.045, -0.385];
    } else if (id === 'galil') {
      // v2.1 Galil: AK-pattern receiver with a top rail, ribbed polymer handguard, near-straight 35 rd mag, skeleton folding stock, tall front sight
      A('body', rbox(0.048, 0.07, 0.34, 0.008), 0, 0, -0.11);
      A('dark', rbox(0.026, 0.012, 0.3, 0.002), 0, 0.041, -0.12);
      for (let i = 0; i < 12; i++) A('dark', rbox(0.03, 0.006, 0.012, 0.001), 0, 0.05, -0.255 + i * 0.024);
      A('furn', rbox(0.056, 0.06, 0.2, 0.012), 0, -0.004, -0.39);
      for (let i = 0; i < 6; i++) { A('dark', rbox(0.058, 0.008, 0.016, 0.002), 0, 0.012, -0.31 - i * 0.032); A('dark', rbox(0.058, 0.008, 0.016, 0.002), 0, -0.022, -0.31 - i * 0.032); }
      A('dark', cylZ(0.011, 0.011, 0.2, 12), 0, 0.008, -0.57); A('dark', cylZ(0.017, 0.015, 0.06, 12), 0, 0.008, -0.69);
      A('dark', rbox(0.022, 0.07, 0.022, 0.006), 0, 0.04, -0.6); A('dark', rbox(0.006, 0.03, 0.006, 0.002), 0, 0.085, -0.6); // front sight tower
      A('mag', prof([[0.03, -0.03], [0.1, -0.03], ['q', 0.108, -0.12, 0.125, -0.215], [0.07, -0.222], ['q', 0.048, -0.13, 0.03, -0.03]], 0.03)); matOf.mag = 'furn'; // straight mag
      A('mag', rbox(0.034, 0.012, 0.06, 0.003), 0, -0.222, -0.098);
      A('dark', prof([[-0.03, -0.03], [-0.07, -0.03], [-0.1, -0.135], [-0.062, -0.142]], 0.034));
      A('dark', tguard(-0.035, 0.01));
      // skeleton stock: two tubes, a brace and a rubber butt pad
      A('dark', cylZ(0.009, 0.009, 0.25, 8), 0, 0.02, 0.18); A('dark', cylZ(0.009, 0.009, 0.24, 8), 0, -0.05, 0.18, [-0.12, 0, 0]);
      A('dark', rbox(0.04, 0.12, 0.025, 0.01), 0, -0.02, 0.305); A('dark', rbox(0.014, 0.07, 0.012, 0.003), 0, -0.015, 0.12);
      A('metal', rbox(0.006, 0.04, 0.012, 0.002), 0.028, 0.02, -0.04); // charging handle (vertical, Galil style)
      A('metal', rbox(0.004, 0.014, 0.05, 0.001), 0.026, -0.004, -0.13);
      mz = -0.725; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.04, -0.39];
    } else if (id === 'famas') {
      // v2.1 FAMAS: bullpup body that runs back to the shoulder, long carry handle, magazine behind the grip, short barrel with bipod legs
      A('body', rbox(0.05, 0.085, 0.56, 0.018), 0, -0.005, 0.03);
      A('furn', rbox(0.056, 0.05, 0.2, 0.016), 0, -0.02, -0.32);
      for (let i = 0; i < 5; i++) A('dark', rbox(0.058, 0.01, 0.018, 0.002), 0, -0.02, -0.26 - i * 0.03);
      A('furn', rbox(0.052, 0.13, 0.07, 0.02), 0, -0.035, 0.28); A('dark', rbox(0.056, 0.13, 0.02, 0.006), 0, -0.035, 0.32); // butt + pad
      // carry handle with the sight channel, front and rear posts
      A('body', rbox(0.022, 0.018, 0.44, 0.006), 0, 0.088, -0.07); A('dark', rbox(0.008, 0.006, 0.4, 0.001), 0, 0.099, -0.07);
      A('body', prof([[0.27, 0.035], [0.3, 0.035], [0.29, 0.09], [0.25, 0.09]], 0.022)); A('body', prof([[-0.12, 0.035], [-0.15, 0.035], [-0.14, 0.09], [-0.1, 0.09]], 0.022));
      A('dark', cylZ(0.011, 0.011, 0.2, 12), 0, 0.0, -0.5); A('dark', cylZ(0.017, 0.017, 0.07, 12), 0, 0.0, -0.62);
      A('dark', cylZ(0.004, 0.004, 0.22, 6), 0.022, -0.03, -0.4, [0.08, 0, 0]); A('dark', cylZ(0.004, 0.004, 0.22, 6), -0.022, -0.03, -0.4, [0.08, 0, 0]); // folded bipod
      A('dark', prof([[0.1, -0.045], [0.05, -0.045], [0.022, -0.14], [0.062, -0.146]], 0.032)); // pistol grip
      A('dark', prof([[0.02, -0.045], [0.18, -0.045], [0.18, -0.06], [0.07, -0.08], [0.02, -0.065]], 0.04)); // full-length trigger guard
      A('mag', prof([[-0.08, -0.045], [-0.15, -0.045], [-0.155, -0.15], [-0.085, -0.15]], 0.026)); // 25 rd mag behind the grip
      A('metal', rbox(0.012, 0.012, 0.03, 0.003), 0, 0.07, -0.08); // charging handle under the carry handle
      A('dark', rbox(0.003, 0.03, 0.08, 0.001), 0.026, 0.0, 0.12); // ejection port
      mz = -0.66; mzY = 0.0; grip = [0, -0.085, -0.05]; fore = [-0.004, -0.045, -0.3];
    } else if (id === 'm4a1') {
      A('body', rbox(0.046, 0.055, 0.32, 0.008), 0, 0.012, -0.12);
      A('body', rbox(0.04, 0.045, 0.19, 0.008), 0, -0.035, -0.06);
      A('dark', rbox(0.024, 0.012, 0.3, 0.003), 0, 0.045, -0.12); A('dark', rbox(0.024, 0.03, 0.04, 0.004), 0, 0.065, -0.01);
      A('dark', cylZ(0.017, 0.017, 0.13, 12), 0, 0.005, 0.105);
      A('furn', prof([[-0.1, 0.03], [-0.29, 0.035], [-0.3, -0.07], [-0.27, -0.078], [-0.2, -0.025], [-0.1, -0.02]], 0.042));
      A('furn', cylZ(0.028, 0.028, 0.2, 14), 0, 0.005, -0.38); A('dark', cylZ(0.031, 0.031, 0.015, 14), 0, 0.005, -0.285);
      A('dark', cylZ(0.009, 0.009, 0.2, 10), 0, 0.005, -0.575); A('dark', cylZ(0.012, 0.013, 0.045, 10), 0, 0.005, -0.69);
      A('dark', prof([[0.48, 0.028], [0.51, 0.028], [0.502, 0.085], [0.49, 0.085]], 0.012));
      A('mag', prof([[0.03, -0.055], [0.085, -0.055], ['q', 0.09, -0.13, 0.11, -0.2], [0.07, -0.205], ['q', 0.045, -0.13, 0.03, -0.055]], 0.026)); matOf.mag = 'body';
      A('dark', prof([[-0.035, -0.05], [-0.07, -0.05], [-0.095, -0.145], [-0.06, -0.15]], 0.03));
      A('dark', tguard(-0.056, 0.0));
      // v2.0 detail: handguard vent rings, flash-hider prongs, charging handle, forward assist, ejection port
      for (const z of [-0.33, -0.38, -0.43]) A('dark', new THREE.TorusGeometry(0.029, 0.003, 5, 16), 0, 0.005, z);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; A('dark', rbox(0.004, 0.004, 0.03, 0.001), Math.cos(a) * 0.009, 0.005 + Math.sin(a) * 0.009, -0.725); }
      A('dark', rbox(0.03, 0.008, 0.02, 0.002), 0, 0.044, 0.03); A('metal', cylX(0.007, 0.012, 8), 0.027, 0.02, -0.02); A('dark', rbox(0.003, 0.016, 0.05, 0.001), 0.024, 0.016, -0.09);
      mz = -0.715; mzY = 0.005; grip = [0, -0.085, 0.055]; fore = [-0.004, -0.04, -0.38];
    } else if (id === 'mp5') {
      A('body', rbox(0.044, 0.068, 0.3, 0.02), 0, 0, -0.1);
      A('dark', rbox(0.016, 0.014, 0.22, 0.003), 0, 0.04, -0.1); A('dark', cylX(0.012, 0.02, 10), 0, 0.05, 0.02);
      A('furn', rbox(0.05, 0.052, 0.13, 0.022), 0, -0.012, -0.31);
      A('dark', cylZ(0.01, 0.01, 0.08, 10), 0, 0.008, -0.41); A('dark', new THREE.TorusGeometry(0.016, 0.004, 6, 14), 0, 0.034, -0.37);
      A('mag', prof([[0.04, -0.034], [0.075, -0.034], ['q', 0.09, -0.12, 0.13, -0.2], [0.105, -0.21], ['q', 0.055, -0.12, 0.04, -0.034]], 0.022)); matOf.mag = 'body';
      A('dark', prof([[-0.03, -0.034], [-0.065, -0.034], [-0.09, -0.13], [-0.055, -0.135]], 0.03));
      A('dark', cylZ(0.006, 0.006, 0.2, 8), 0.018, 0.0, 0.15); A('dark', cylZ(0.006, 0.006, 0.2, 8), -0.018, 0.0, 0.15);
      A('dark', rbox(0.05, 0.09, 0.02, 0.01), 0, -0.02, 0.255); A('dark', tguard(-0.034, 0.005));
      mz = -0.45; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.045, -0.31];
    } else if (id === 'pump') {
      A('body', rbox(0.05, 0.07, 0.22, 0.012), 0, 0, -0.05);
      A('dark', cylZ(0.016, 0.016, 0.52, 14), 0, 0.016, -0.42); A('metal', new THREE.SphereGeometry(0.005, 6, 4), 0, 0.034, -0.675);
      A('dark', cylZ(0.014, 0.014, 0.4, 12), 0, -0.022, -0.36);
      A('pump', rbox(0.052, 0.046, 0.15, 0.02), 0, -0.024, -0.33);
      A('furn', prof([[-0.05, 0.03], [-0.06, -0.035], [-0.1, -0.13], [-0.135, -0.125], [-0.15, -0.06], [-0.33, -0.07], [-0.352, -0.078], [-0.352, 0.012], [-0.32, 0.022]], 0.04));
      A('dark', tguard(-0.035, 0.02));
      mz = -0.69; mzY = 0.016; grip = [0, -0.075, 0.09]; fore = [-0.004, -0.05, -0.33];
    } else if (id === 'awp') {
      A('body', rbox(0.05, 0.065, 0.28, 0.012), 0, 0.005, -0.1);
      A('body', rbox(0.058, 0.06, 0.3, 0.02), 0, -0.02, -0.36);
      A('body', prof([[-0.03, 0.035], [-0.36, 0.03], [-0.38, 0.0], [-0.38, -0.115], [-0.33, -0.125], [-0.2, -0.065], [-0.1, -0.06], [-0.1, -0.14], [-0.06, -0.14], [-0.03, -0.04]], 0.05, [[-0.155, -0.025, 0.035, 0.016]]));
      A('dark', cylZ(0.012, 0.014, 0.5, 12), 0, 0.012, -0.6); A('dark', cylZ(0.019, 0.019, 0.06, 12), 0, 0.012, -0.865);
      A('dark', cylZ(0.023, 0.023, 0.2, 16), 0, 0.085, -0.1); A('dark', cylZ(0.033, 0.025, 0.06, 16), 0, 0.085, -0.23); A('dark', cylZ(0.025, 0.03, 0.05, 16), 0, 0.085, 0.02);
      A('dark', new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10), 0, 0.112, -0.1); A('dark', cylX(0.011, 0.06, 10), 0, 0.085, -0.1);
      A('lens', xf(new THREE.CircleGeometry(0.028, 18), null, [0, Math.PI, 0]), 0, 0.085, -0.261); A('lens', new THREE.CircleGeometry(0.024, 18), 0, 0.085, 0.046);
      A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.052, -0.18); A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.052, -0.02);
      A('bolt', cylX(0.006, 0.05, 8), 0.04, 0.02, 0.0); A('bolt', new THREE.SphereGeometry(0.012, 10, 8), 0.066, 0.02, 0.0); A('bolt', cylZ(0.012, 0.012, 0.05, 10), 0, 0.02, 0.02);
      A('mag', rbox(0.034, 0.04, 0.07, 0.006), 0, -0.045, -0.08); A('dark', tguard(-0.04, 0.03));
      mz = -0.9; mzY = 0.012; grip = [0, -0.08, 0.08]; fore = [-0.004, -0.05, -0.36];
    } else if (id === 'mac10') {
      // v3.0 MAC-10: boxy stamped receiver, stubby threaded barrel, magazine through the grip, folded wire stock, sling loop
      A('body', rbox(0.05, 0.075, 0.24, 0.006), 0, 0, -0.07);
      A('dark', rbox(0.03, 0.01, 0.2, 0.002), 0, 0.042, -0.07); A('metal', new THREE.SphereGeometry(0.009, 8, 6), 0, 0.05, -0.03);
      A('dark', cylZ(0.011, 0.011, 0.06, 10), 0, 0.012, -0.215); A('dark', cylZ(0.016, 0.016, 0.03, 12), 0, 0.012, -0.255);
      A('furn', prof([[0.0, -0.035], [-0.045, -0.035], [-0.052, -0.15], [-0.006, -0.152]], 0.036));
      A('mag', rbox(0.028, 0.12, 0.034, 0.004), 0, -0.19, 0.022); A('mag', rbox(0.034, 0.012, 0.04, 0.003), 0, -0.25, 0.022);
      A('dark', tguard(-0.04, -0.006)); A('dark', new THREE.TorusGeometry(0.018, 0.0035, 6, 12), 0, -0.05, -0.17, [0, Math.PI / 2, 0]);
      A('dark', cylZ(0.004, 0.004, 0.22, 6), 0.03, 0.012, -0.02); A('dark', cylZ(0.004, 0.004, 0.22, 6), 0.03, -0.028, -0.02); A('dark', rbox(0.006, 0.05, 0.012, 0.002), 0.03, -0.008, 0.09);
      A('dark', rbox(0.003, 0.03, 0.06, 0.001), 0.026, 0.008, -0.1); // ejection port
      mz = -0.275; mzY = 0.012; grip = [0, -0.078, 0.02]; fore = [-0.004, -0.055, -0.165];
    } else if (id === 'mp9') {
      // v3.0 MP9: polymer receiver with a long top rail, vertical foregrip, mag through the grip, folding stock extended
      A('body', rbox(0.044, 0.062, 0.28, 0.012), 0, 0.005, -0.09);
      A('dark', rbox(0.02, 0.012, 0.25, 0.002), 0, 0.042, -0.09); for (let i = 0; i < 10; i++) A('dark', rbox(0.024, 0.005, 0.008, 0.001), 0, 0.05, -0.2 + i * 0.024);
      A('dark', cylZ(0.01, 0.01, 0.07, 10), 0, 0.01, -0.265); A('dark', cylZ(0.014, 0.014, 0.03, 10), 0, 0.01, -0.31);
      A('furn', prof([[0.012, -0.025], [-0.035, -0.025], [-0.05, -0.14], [-0.004, -0.142]], 0.032));
      A('mag', rbox(0.026, 0.12, 0.033, 0.004), 0, -0.19, 0.0); A('mag', rbox(0.032, 0.012, 0.04, 0.003), 0, -0.25, 0.0);
      A('furn', prof([[0.175, -0.026], [0.135, -0.026], [0.128, -0.125], [0.168, -0.127]], 0.03)); // vertical foregrip
      A('dark', tguard(-0.03, -0.01));
      A('dark', cylZ(0.005, 0.005, 0.13, 8), 0.026, 0.012, 0.05); A('dark', cylZ(0.005, 0.005, 0.13, 8), 0.026, -0.025, 0.05); A('dark', rbox(0.008, 0.06, 0.016, 0.003), 0.026, -0.006, 0.115); // stock folded along the right side
      A('metal', rbox(0.024, 0.01, 0.02, 0.002), 0, 0.044, 0.04); // charging handle at the back
      mz = -0.33; mzY = 0.01; grip = [0, -0.07, 0.02]; fore = [-0.004, -0.09, -0.15];
    } else if (id === 'sg553') {
      // v3.0 SG 553: scoped rifle, long ventilated handguard with a gas tube, curved mag, skeleton side-folding stock
      A('body', rbox(0.048, 0.065, 0.3, 0.01), 0, 0.005, -0.1);
      A('furn', rbox(0.054, 0.056, 0.24, 0.016), 0, -0.004, -0.37);
      for (let i = 0; i < 5; i++) A('dark', rbox(0.056, 0.008, 0.02, 0.002), 0, 0.012, -0.29 - i * 0.04);
      A('dark', cylZ(0.006, 0.006, 0.25, 8), 0, 0.036, -0.38);
      A('dark', cylZ(0.01, 0.01, 0.2, 10), 0, 0.008, -0.58); A('dark', cylZ(0.015, 0.015, 0.05, 12), 0, 0.008, -0.69);
      A('dark', cylZ(0.019, 0.019, 0.16, 14), 0, 0.085, -0.1); A('dark', cylZ(0.026, 0.02, 0.04, 14), 0, 0.085, -0.2); A('dark', cylZ(0.02, 0.024, 0.035, 14), 0, 0.085, 0.0);
      A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.055, -0.15); A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.055, -0.04);
      A('lens', xf(new THREE.CircleGeometry(0.022, 16), null, [0, Math.PI, 0]), 0, 0.085, -0.221); A('lens', new THREE.CircleGeometry(0.018, 16), 0, 0.085, 0.018);
      A('mag', prof([[0.03, -0.03], [0.09, -0.03], ['q', 0.1, -0.12, 0.15, -0.2], [0.105, -0.215], ['q', 0.05, -0.13, 0.03, -0.03]], 0.03)); matOf.mag = 'furn';
      A('dark', prof([[-0.03, -0.03], [-0.065, -0.03], [-0.095, -0.135], [-0.06, -0.14]], 0.032)); A('dark', tguard(-0.035, 0.01));
      A('body', prof([[-0.05, 0.03], [-0.3, 0.025], [-0.32, -0.09], [-0.29, -0.1], [-0.22, -0.03], [-0.05, -0.02]], 0.04, [[-0.2, -0.01, 0.05, 0.016]]));
      A('metal', rbox(0.008, 0.014, 0.03, 0.002), 0.028, 0.02, -0.2);
      mz = -0.72; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.045, -0.37];
    } else if (id === 'glock' || id === 'usp' || id === 'deagle') {
      const dg = id === 'deagle', sw = dg ? 0.04 : 0.033, sh = dg ? 0.042 : 0.035, sl = dg ? 0.25 : id === 'usp' ? 0.2 : 0.19;
      A('body', rbox(sw, sh, sl, 0.006), 0, dg ? 0.016 : 0.012, -sl / 2 + 0.012);
      A('furn', rbox(sw - 0.004, 0.022, sl * 0.82, 0.005), 0, -0.014, -sl * 0.41 + 0.01);
      A('furn', prof(dg ? [[0.014, -0.02], [-0.04, -0.02], [-0.056, -0.135], [-0.004, -0.138]] : [[0.012, -0.02], [-0.035, -0.02], [-0.05, -0.125], [-0.005, -0.128]], dg ? 0.034 : 0.03));
      A('dark', cylZ(0.006, 0.006, 0.012, 10), 0, dg ? 0.016 : 0.012, -sl + 0.006);
      A('dark', rbox(0.006, 0.008, 0.008, 0.002), 0, (dg ? 0.016 : 0.012) + sh / 2 + 0.003, -sl + 0.03);
      A('dark', rbox(0.02, 0.008, 0.01, 0.002), 0, (dg ? 0.016 : 0.012) + sh / 2 + 0.003, 0.0);
      A('dark', tguard(-0.03, -0.03));
      if (id === 'usp') A('dark', cylZ(0.019, 0.019, 0.15, 16), 0, 0.012, -0.27);
      // v2.0 detail: slide serrations, ejection port, mag base
      for (let i = 0; i < 5; i++) A('dark', rbox(sw + 0.002, sh * 0.6, 0.003, 0.0005), 0, (dg ? 0.016 : 0.012), -0.012 - i * 0.008);
      A('dark', rbox(0.003, sh * 0.5, 0.04, 0.001), sw / 2, (dg ? 0.022 : 0.018), -sl * 0.35); A('mag', rbox(0.03, 0.01, 0.045, 0.003), 0, -0.133, -0.03); A('mag', rbox(0.02, 0.1, 0.03, 0.003), 0, -0.085, -0.028, [0.2, 0, 0]);
      mz = id === 'usp' ? -0.36 : dg ? -0.25 : -0.2; mzY = dg ? 0.016 : 0.012; grip = [0, -0.075, 0.01]; fore = [-0.025, -0.085, 0.012];
    } else if (id === 'knife') {
      A('furn', cylZ(0.016, 0.014, 0.11, 14), 0, -0.005, 0.02, null, [0.8, 1, 1]);
      A('dark', new THREE.SphereGeometry(0.017, 12, 8), 0, -0.005, 0.08, null, [0.85, 1, 1]);
      A('dark', rbox(0.02, 0.05, 0.012, 0.004), 0, 0, -0.04);
      A('body', prof([[0.045, 0.016], [0.24, 0.016], ['q', 0.3, 0.012, 0.33, -0.004], ['q', 0.29, -0.022, 0.2, -0.024], [0.045, -0.02]], 0.006));
      mz = -0.36; mzY = 0; grip = [0, 0, 0.02]; fore = null;
    } else { // he grenade
      A('body', new THREE.SphereGeometry(0.06, 16, 12), 0, 0, -0.06, null, [1, 1.15, 1]);
      A('metal', new THREE.CylinderGeometry(0.018, 0.02, 0.03, 12), 0, 0.078, -0.06);
      A('metal', rbox(0.012, 0.09, 0.008, 0.003), 0.018, 0.05, -0.06, [0, 0, -0.25]);
      A('metal', new THREE.TorusGeometry(0.014, 0.003, 6, 12), -0.02, 0.085, -0.06, [0, Math.PI / 2, 0]);
      mz = -0.1; mzY = 0; grip = [0, -0.03, 0.0]; fore = null;
    }
    // v3.0 extra detail on the older guns
    if (id === 'ak47') {
      A('mag', rbox(0.034, 0.006, 0.05, 0.002), 0, -0.085, -0.075, [0.35, 0, 0]); A('mag', rbox(0.034, 0.006, 0.05, 0.002), 0, -0.15, -0.115, [0.6, 0, 0]); // mag ribs
      A('dark', cylZ(0.009, 0.009, 0.2, 8), 0, 0.05, -0.43); // gas tube
      A('metal', new THREE.TorusGeometry(0.012, 0.0025, 5, 10), 0, -0.07, 0.28, [0, Math.PI / 2, 0]); // sling swivel
    } else if (id === 'm4a1') {
      for (let i = 0; i < 12; i++) A('dark', rbox(0.026, 0.005, 0.008, 0.001), 0, 0.053, -0.25 + i * 0.022); // rail slots
      A('dark', rbox(0.016, 0.04, 0.016, 0.003), 0, 0.03, -0.62); // front sight post
    } else if (id === 'mp5') {
      A('dark', cylX(0.014, 0.03, 10), 0, 0.06, 0.06); // rear drum sight
      for (let i = 0; i < 4; i++) A('dark', rbox(0.054, 0.006, 0.012, 0.001), 0, -0.012, -0.27 - i * 0.025); // handguard grooves
    } else if (id === 'pump') {
      for (let i = 0; i < 4; i++) A('metal', cylZ(0.009, 0.009, 0.05, 8), 0.03, 0.0 - (i % 2) * 0.018, -0.02 - Math.floor(i / 2) * 0.03); // side shell holder
      A('dark', rbox(0.006, 0.03, 0.09, 0.002), 0.027, -0.008, -0.035);
    } else if (id === 'awp') {
      A('body', rbox(0.045, 0.03, 0.12, 0.01), 0, 0.045, 0.2); // cheek rest
      for (let i = 0; i < 3; i++) A('dark', rbox(0.04, 0.004, 0.008, 0.001), 0, 0.012, -0.85 - i * 0.015); // muzzle brake slots
    } else if (id === 'glock' || id === 'usp' || id === 'deagle') {
      A('dark', rbox(0.02, 0.008, 0.05, 0.002), 0, -0.024, -0.1); // accessory rail
      if (id !== 'glock') A('metal', rbox(0.01, 0.018, 0.012, 0.002), 0, id === 'deagle' ? 0.04 : 0.032, 0.016, [0.4, 0, 0]); // hammer
    }
    const roles = {};
    for (const k in parts) if (parts[k].length) roles[k] = projUV(merge(parts[k], false), 3.2);
    geoCache[id] = { roles, mz, mzY, grip, fore, matOf };
    return geoCache[id];
  }
  const skinTexCache = {};
  function skinTex(skinId) {
    if (skinTexCache[skinId]) return skinTexCache[skinId];
    const c = SK && SK.canvas(skinId, 256); if (!c) return null;
    skinTexCache[skinId] = makeTex(THREE, c, 1, 1, aniso); return skinTexCache[skinId];
  }
  const gunMatCache = {};
  function gunMat(id, role, skinId) {
    const sk = skinId && SK && (role === 'body' || role === 'furn') ? SK.get(skinId) : null;
    const tex = sk ? skinTex(skinId) : null;
    const key = tex ? 'S|' + skinId + '|' + role : id + '|' + role;
    if (gunMatCache[key]) return gunMatCache[key];
    let m;
    if (tex) {
      m = new THREE.MeshStandardMaterial({ map: tex, roughness: Math.min(1, sk.rough + (role === 'furn' ? 0.12 : 0)), metalness: sk.metal * (role === 'furn' ? 0.6 : 1), envMap: ENV, envMapIntensity: 1.0 });
      if (sk.glow) { m.emissiveMap = tex; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = sk.glow; }
    } else {
      const c = GUNC[id] || GUNC.ak47;
      if (role === 'body') m = new THREE.MeshStandardMaterial({ color: c[0], roughness: id === 'deagle' || id === 'knife' ? 0.3 : 0.5, metalness: id === 'deagle' || id === 'knife' ? 0.75 : 0.35, envMap: ENV, envMapIntensity: 0.9 });
      else if (role === 'furn') m = new THREE.MeshStandardMaterial({ color: c[1], roughness: c[2] ? 0.55 : 0.75, metalness: 0.0, envMap: ENV, envMapIntensity: 0.5 });
      else if (role === 'metal') m = new THREE.MeshStandardMaterial({ color: 0x8c8b88, roughness: 0.32, metalness: 0.8, envMap: ENV, envMapIntensity: 1 });
      else if (role === 'lens') m = new THREE.MeshStandardMaterial({ color: 0x1b3e5c, emissive: 0x0b2a44, roughness: 0.08, metalness: 0.3, envMap: ENV, envMapIntensity: 1.4 });
      else m = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.45, metalness: 0.55, envMap: ENV, envMapIntensity: 0.8 });
    }
    m.flatShading = false; gunMatCache[key] = m; return m;
  }
  // build a weapon group (one mesh per material role)
  function gunGroup(id, skinId, matFn) {
    const G3 = gunGeo(id), g = new THREE.Group();
    for (const role in G3.roles) { const m = new THREE.Mesh(G3.roles[role], (matFn || gunMat)(id, G3.matOf[role] || role, skinId)); m.castShadow = true; m.userData.role = role; g.add(m); }
    return g;
  }
  function randomSkinFor(id) { // bots roll a finish with a float and seed from a small set (keeps the texture cache bounded)
    if (!SK || !W[id] || W[id].slot === 4 || NEWIDS[id]) return null; const l = SK.forWeapon(id); if (!l.length || Math.random() >= (id === 'knife' ? 0.35 : 0.65)) return null;
    const f = l[Math.floor(Math.random() * l.length)].id; if (!SK.keyOf) return f;
    const r = SK.range(f), fl = r[0] + [0.03, 0.12, 0.3, 0.6][Math.floor(Math.random() * 4)] * (r[1] - r[0]);
    return SK.keyOf(f, fl, [11, 222, 444, 777][Math.floor(Math.random() * 4)]);
  }

  // ---------- v2.1 bot models: proportioned soldiers built from lofted (elliptical) sections, one material per team.
  // Every vertex carries colour plus mparam = (camo amount, fabric bump amount, roughness factor), so cloth shows the team camo and
  // weave, skin and plastic stay smooth, and the whole body is one draw call per limb segment.
  const SKINC = 0xc99872, SKIN2 = 0xb98762;
  const TEAMC = {
    T:  { band: 0xd01426, shirt: 0xe8dcc4, pants: 0xd8ccb0, vest: 0x7a6a48, plate: 0x6f6040, pouch: 0x665838, strap: 0x5a4c30, pack: 0x5d5034, mask: 0x2a2724, cap: 0x6a5c3a,
      boots: 0x6a5236, sole: 0x2a221a, glove: 0x3e3226, belt: 0x4a3e28, pad: 0x4a4232, knee: 0x8a7e62, holster: 0x2a2622, camo: ['#b9a57c', '#8a7550', '#d8c8a0', '#5e4c32', '#a89068'] },
    CT: { band: 0x2f86e8, shirt: 0xd8dde6, pants: 0xc8ced8, vest: 0x2c3446, plate: 0x283040, pouch: 0x262e3e, strap: 0x1e2430, pack: 0x262e3e, helmet: 0x3a4558, visor: 0x14181e,
      boots: 0x1c1d20, sole: 0x111214, glove: 0x1c1e22, belt: 0x1e2228, pad: 0x1c2028, knee: 0x4a5468, holster: 0x15171a, camo: ['#56627a', '#3a445a', '#7a8496', '#262c3a', '#68728a'] }
  };
  const ARM_L1 = 0.3, ARM_L2 = 0.3;
  // tileable camo + a fabric weave bump, painted once per team
  function camoCanvas(team) {
    const C = TEAMC[team].camo, SZ = 256, c = cnv(SZ), g = c.getContext('2d'); let sd = team === 'T' ? 11 : 29; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    g.fillStyle = C[0]; g.fillRect(0, 0, SZ, SZ);
    for (let layer = 1; layer < C.length; layer++) for (let i = 0; i < (layer === 3 ? 10 : 16); i++) {
      const x = R() * SZ, y = R() * SZ, r = (layer === 3 ? 6 : 12) + R() * (layer === 3 ? 10 : 26);
      for (const ox of [-SZ, 0, SZ]) for (const oy of [-SZ, 0, SZ]) { g.fillStyle = C[layer]; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rr = r * (0.6 + R() * 0.6); const px = x + ox + Math.cos(a) * rr, py = y + oy + Math.sin(a) * rr * 0.75; if (k) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fill(); }
    }
    for (let y = 0; y < SZ; y += 2) { g.fillStyle = `rgba(0,0,0,${0.05 + (y % 4 ? 0.03 : 0)})`; g.fillRect(0, y, SZ, 1); }
    for (let x = 0; x < SZ; x += 2) { g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(x, 0, 1, SZ); }
    noiseOver(g, SZ, SZ, 2500, 0.12);
    return c;
  }
  function weaveCanvas() {
    const SZ = 128, c = cnv(SZ), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, SZ, SZ);
    for (let y = 0; y < SZ; y += 4) for (let x = 0; x < SZ; x += 4) { const o = ((x + y) / 4) % 2; g.fillStyle = o ? '#a0a0a0' : '#606060'; g.fillRect(x, y, 4, 2); g.fillStyle = o ? '#5a5a5a' : '#9a9a9a'; g.fillRect(x, y + 2, 4, 2); }
    noiseOver(g, SZ, SZ, 1200, 0.25); return c;
  }
  const weaveTex = makeTex(THREE, weaveCanvas(), 1, 1, aniso); weaveTex.colorSpace = THREE.NoColorSpace;
  function patchBodyMat(m) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mparam;\nvarying vec3 vMP;').replace('#include <color_vertex>', '#include <color_vertex>\nvMP = mparam;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMP;')
        .replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 sampledDiffuseColor = texture2D( map, vMapUv );\ndiffuseColor.rgb *= mix( vec3( 1.0 ), sampledDiffuseColor.rgb, vMP.x );\n#endif')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( roughness * vMP.z, 0.05, 1.0 );')
        .replace('#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace(/bumpScale \*/g, 'bumpScale * vMP.y *'));
    };
    m.customProgramCacheKey = () => 'hgbBody';
    return m;
  }
  const bodyMats = {};
  function bodyMat(team) {
    if (bodyMats[team]) return bodyMats[team];
    const t = makeTex(THREE, camoCanvas(team), 1, 1, aniso);
    bodyMats[team] = patchBodyMat(new THREE.MeshStandardMaterial({ map: t, bumpMap: weaveTex, bumpScale: 1.6, vertexColors: true, roughness: 0.9, metalness: 0.0, envMap: ENV, envMapIntensity: 0.35 }));
    return bodyMats[team];
  }
  // material presets for mparam: camo cloth, plain cloth/nylon, skin, hard plastic, rubber/leather, glass/lens
  const MP = { camo: [1, 1, 1], cloth: [0, 1, 1], nylon: [0, 0.7, 0.92], skin: [0, 0.08, 0.72], hard: [0, 0.1, 0.5], leather: [0, 0.25, 0.62], lens: [0, 0, 0.12], metal: [0, 0.05, 0.45] };
  // loft: elliptical (superellipse) rings along local y: [y, rx, rz, zOffset, xOffset]; n = squareness (2 = ellipse, 3-4 = boxier)
  function loft(rings, seg, n, cap) {
    seg = seg || 14; n = n || 2.0; const pos = [], idx = [], R = rings.length;
    for (let r = 0; r < R; r++) {
      const [y, rx, rz, zo, xo] = rings[r];
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const px = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / n) * rx, pz = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / n) * rz;
        pos.push(px + (xo || 0), y, pz + (zo || 0));
      }
    }
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < seg; i++) { const a = r * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    if (cap !== false) for (const r of [0, R - 1]) { const c = pos.length / 3; const [y, , , zo, xo] = rings[r]; pos.push(xo || 0, y, zo || 0); for (let i = 0; i < seg; i++) { const a = r * (seg + 1) + i; if (r === 0) idx.push(c, a, a + 1); else idx.push(c, a + 1, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // ensure ring order produces outward normals (rings listed bottom to top)
    return g;
  }
  // merge body parts [{geo, color, mp}] -> geometry with colour, mparam and box-projected UVs (camo scale ~ 0.45 m per tile)
  function mergeBody(parts) {
    const withMP = parts.map((pt) => { let g = pt.geo; if (g.index) { const ng = g.toNonIndexed(); g.dispose(); g = ng; } if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.position.count, a = new Float32Array(n * 3), m = pt.mp || MP.cloth; for (let i = 0; i < n; i++) { a[i * 3] = m[0]; a[i * 3 + 1] = m[1]; a[i * 3 + 2] = m[2]; } return { geo: g, color: pt.color, mp: a }; });
    const out = merge(withMP.map((p) => ({ geo: p.geo.clone(), color: p.color })), true);
    let o = 0; const total = out.attributes.position.count, mp = new Float32Array(total * 3);
    for (const p of withMP) { mp.set(p.mp, o * 3); o += p.geo.attributes.position.count; p.geo.dispose(); }
    out.setAttribute('mparam', new THREE.BufferAttribute(mp, 3));
    projUV(out, 3.2);
    return out;
  }
  const botGeoCache = {};
  function botGeos(team) {
    if (botGeoCache[team]) return botGeoCache[team];
    const C = TEAMC[team], T = team === 'T';
    const P = (geo, color, mp, p, r, s) => ({ geo: xf(geo, p, r, s), color, mp });
    const sph = (r, ws, hs, ps, pl, ts, tl) => new THREE.SphereGeometry(r, ws || 12, hs || 9, ps || 0, pl == null ? Math.PI * 2 : pl, ts || 0, tl == null ? Math.PI : tl);
    const cap = (r, len, rs, cs) => new THREE.CapsuleGeometry(r, Math.max(0.001, len), rs || 3, cs || 10);
    const rb = (w, h, d, r) => rbox(w, h, d, r == null ? Math.min(w, h) * 0.25 : r);
    // ---- torso (hips space, y = 0 at the hip joints): pelvis, abdomen, ribcage, shoulders, neck
    const torsoParts = [
      P(loft([[-0.09, 0.13, 0.1, 0.0], [-0.02, 0.165, 0.115, 0.0], [0.08, 0.16, 0.11, 0.0], [0.16, 0.148, 0.105, -0.005], [0.26, 0.155, 0.108, -0.008], [0.36, 0.175, 0.118, -0.01], [0.45, 0.188, 0.122, -0.008], [0.52, 0.182, 0.115, 0.0], [0.57, 0.15, 0.1, 0.005], [0.6, 0.075, 0.07, 0.008]], 18, 2.3), C.shirt, MP.camo),
      P(sph(0.07, 12, 9), C.shirt, MP.camo, [-0.19, 0.515, 0.0], null, [1.1, 0.95, 1.05]), // deltoids
      P(sph(0.07, 12, 9), C.shirt, MP.camo, [0.19, 0.515, 0.0], null, [1.1, 0.95, 1.05]),
      P(sph(0.08, 12, 8), C.shirt, MP.camo, [-0.1, 0.575, 0.01], null, [1.25, 0.62, 0.95]), // trapezius
      P(sph(0.08, 12, 8), C.shirt, MP.camo, [0.1, 0.575, 0.01], null, [1.25, 0.62, 0.95]),
      P(loft([[0.56, 0.066, 0.066, 0.01], [0.64, 0.06, 0.06, 0.012], [0.72, 0.055, 0.056, 0.02]], 12), T ? C.mask : SKINC, T ? MP.cloth : MP.skin), // neck
      P(sph(0.16, 14, 8), C.pants, MP.camo, [0, -0.02, 0], null, [1.05, 0.6, 0.72]), // seat
      // belt with buckle and loops
      P(loft([[0.05, 0.168, 0.118], [0.1, 0.168, 0.118]], 18, 2.4), C.belt, MP.nylon),
      P(rb(0.07, 0.045, 0.02, 0.005), 0x8a8a84, MP.metal, [0, 0.075, -0.122]),
      // plate carrier: front and back plates over a cummerbund, shoulder straps, padded collar edge
      P(loft([[0.12, 0.176, 0.124, -0.002], [0.2, 0.172, 0.122, -0.004], [0.28, 0.178, 0.124, -0.006]], 18, 2.6), C.vest, MP.nylon), // cummerbund
      P(rb(0.3, 0.3, 0.05, 0.03), C.plate, MP.nylon, [0, 0.36, -0.135], [-0.05, 0, 0]),
      P(rb(0.31, 0.32, 0.05, 0.03), C.plate, MP.nylon, [0, 0.35, 0.13], [0.04, 0, 0]),
      P(rb(0.07, 0.03, 0.2, 0.01), C.strap, MP.nylon, [-0.12, 0.545, 0.0], [0, 0, -0.22]),
      P(rb(0.07, 0.03, 0.2, 0.01), C.strap, MP.nylon, [0.12, 0.545, 0.0], [0, 0, 0.22]),
      // MOLLE: three rifle mag pouches, admin pouch, side radio pouch with antenna, grenade pouch, dump pouch, team stripe
      ...[-0.085, 0, 0.085].map((x) => P(rb(0.072, 0.11, 0.05, 0.012), C.pouch, MP.nylon, [x, 0.27, -0.172], [-0.05, 0, 0])),
      ...[-0.085, 0, 0.085].map((x) => P(rb(0.074, 0.025, 0.054, 0.008), C.strap, MP.nylon, [x, 0.33, -0.172], [-0.05, 0, 0])),
      P(rb(0.16, 0.08, 0.035, 0.012), C.pouch, MP.nylon, [0, 0.43, -0.168], [-0.05, 0, 0]),
      P(rb(0.12, 0.02, 0.01, 0.003), C.band, MP.nylon, [0, 0.48, -0.16], [-0.05, 0, 0]),
      P(rb(0.05, 0.13, 0.07, 0.012), C.pouch, MP.nylon, [0.188, 0.27, 0.03]),
      P(new THREE.CylinderGeometry(0.004, 0.006, 0.34, 5), 0x111111, MP.hard, [0.19, 0.48, 0.05], [0.12, 0, -0.08]),
      P(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 10), C.pouch, MP.nylon, [-0.19, 0.24, -0.02]),
      P(rb(0.12, 0.1, 0.06, 0.02), C.pouch, MP.nylon, [-0.15, 0.02, 0.1], [0, 0.4, 0]),
      // collar
      P(new THREE.TorusGeometry(0.078, 0.03, 6, 16), C.vest, MP.nylon, [0, 0.615, 0.008], [Math.PI / 2, 0, 0], [1.2, 1, 1])
    ];
    if (T) torsoParts.push( // assault pack: body, lid, side pouches, straps, hydration tube
      P(rb(0.28, 0.36, 0.14, 0.04), C.pack, MP.nylon, [0, 0.34, 0.225]),
      P(rb(0.29, 0.08, 0.15, 0.03), C.strap, MP.nylon, [0, 0.53, 0.228], [0.1, 0, 0]),
      P(rb(0.06, 0.18, 0.08, 0.02), C.pouch, MP.nylon, [-0.165, 0.3, 0.22]), P(rb(0.06, 0.18, 0.08, 0.02), C.pouch, MP.nylon, [0.165, 0.3, 0.22]),
      P(rb(0.22, 0.12, 0.03, 0.01), C.pouch, MP.nylon, [0, 0.26, 0.305]),
      P(cap(0.008, 0.3, 2, 6), 0x222222, MP.hard, [0.11, 0.42, -0.12], [0.3, 0, 0.1]));
    else torsoParts.push( // CT: hydration carrier and a radio on the back panel
      P(rb(0.24, 0.3, 0.06, 0.02), C.pouch, MP.nylon, [0, 0.33, 0.185]), P(rb(0.08, 0.14, 0.05, 0.015), 0x15181c, MP.hard, [0.08, 0.42, 0.22]),
      P(new THREE.CylinderGeometry(0.004, 0.006, 0.3, 5), 0x111111, MP.hard, [0.1, 0.62, 0.22], [0.15, 0, 0]));
    const torso = mergeBody(torsoParts);
    // ---- head (head space, centre 0.78 above the hips = 1.64 m, which matches the head hitbox)
    const faceSkin = T ? C.mask : SKINC;
    const skull = [
      P(sph(0.1, 16, 12), faceSkin, T ? MP.cloth : MP.skin, [0, 0.01, 0.005], null, [0.92, 1.12, 1.05]),
      P(loft([[-0.095, 0.045, 0.045, -0.035], [-0.07, 0.07, 0.07, -0.02], [-0.03, 0.085, 0.085, -0.01], [0.0, 0.088, 0.09, 0.0]], 14), faceSkin, T ? MP.cloth : MP.skin), // jaw / chin
      P(sph(0.02, 8, 6), faceSkin, T ? MP.cloth : MP.skin, [0, -0.01, -0.1], null, [0.75, 1.1, 1.0]), // nose
      P(sph(0.024, 8, 6), faceSkin, T ? MP.cloth : MP.skin, [-0.094, 0.0, 0.01], null, [0.45, 1, 0.8]), // ears
      P(sph(0.024, 8, 6), faceSkin, T ? MP.cloth : MP.skin, [0.094, 0.0, 0.01], null, [0.45, 1, 0.8]),
      P(sph(0.03, 10, 6), faceSkin, T ? MP.cloth : MP.skin, [0, 0.03, -0.088], null, [2.2, 0.45, 0.6]) // brow
    ];
    const eyes = (y) => [P(sph(0.01, 8, 6), 0xb8aca0, MP.lens, [-0.033, y, -0.09], null, [1.2, 0.7, 1]), P(sph(0.01, 8, 6), 0xb8aca0, MP.lens, [0.033, y, -0.09], null, [1.2, 0.7, 1]), P(sph(0.0065, 6, 4), 0x24180e, MP.lens, [-0.033, y, -0.0975]), P(sph(0.0065, 6, 4), 0x24180e, MP.lens, [0.033, y, -0.0975]),
      P(rb(0.03, 0.006, 0.01, 0.002), 0x3a2a1c, MP.cloth, [-0.034, y + 0.02, -0.097], [0, 0, 0.12]), P(rb(0.03, 0.006, 0.01, 0.002), 0x3a2a1c, MP.cloth, [0.034, y + 0.02, -0.097], [0, 0, -0.12])]; // eyes and brows
    const mouth = [P(rb(0.034, 0.005, 0.008, 0.002), 0x8a5a48, MP.skin, [0, -0.052, -0.094]), P(sph(0.09, 14, 5, 0, Math.PI * 2, Math.PI / 2 + 0.35, Math.PI / 2 - 0.35), 0x9c7458, MP.skin, [0, -0.01, -0.002], null, [0.95, 1.1, 1.06])]; // lips and stubble shadow
    let head, headAlt = null;
    if (T) {
      // balaclava with an eye slot (skin band), goggles strap optional on the alt
      head = mergeBody([...skull, P(sph(0.102, 16, 3, Math.PI * 1.5 - 0.62, 1.24, Math.PI / 2 - 0.16, 0.2), SKINC, MP.skin, [0, 0.012, 0.005], null, [0.93, 1.12, 1.06]), ...eyes(0.018)]);
      const capFace = skull.map((p) => ({ geo: p.geo.clone(), color: SKINC, mp: MP.skin }));
      headAlt = mergeBody([...capFace, ...eyes(0.018), mouth[0],
        P(sph(0.108, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.cap, MP.cloth, [0, 0.03, 0.005], null, [0.96, 1.0, 1.06]), // cap crown
        P(rb(0.13, 0.012, 0.09, 0.03), C.cap, MP.cloth, [0, 0.035, -0.12], [0.18, 0, 0]), // brim
        P(rb(0.13, 0.03, 0.02, 0.008), 0x101010, MP.lens, [0, 0.018, -0.1]), // shades
        P(sph(0.094, 14, 5, 0, Math.PI * 2, Math.PI / 2 + 0.2, Math.PI / 2 - 0.2), 0x3a2a1c, MP.cloth, [0, -0.012, -0.004], null, [0.97, 1.12, 1.07]), // beard
        P(rb(0.09, 0.07, 0.015, 0.02), 0x2a2724, MP.cloth, [0, -0.07, -0.075], [0.3, 0, 0])]); // shemagh fold
    } else {
      // FAST-style helmet: shell with cut sides, side rails, NVG shroud, strap; headset cups; glasses
      head = mergeBody([...skull, ...eyes(0.018), ...mouth,
        P(sph(0.122, 18, 10, 0, Math.PI * 2, 0, 1.4), C.helmet, MP.hard, [0, 0.045, 0.012], null, [0.98, 0.9, 1.06]),
        P(new THREE.TorusGeometry(0.12, 0.008, 5, 22), C.helmet, MP.hard, [0, 0.064, 0.012], [Math.PI / 2, 0, 0], [0.98, 1.06, 1]),
        P(rb(0.016, 0.03, 0.12, 0.005), 0x222630, MP.hard, [-0.123, 0.055, 0.01]), P(rb(0.016, 0.03, 0.12, 0.005), 0x222630, MP.hard, [0.123, 0.055, 0.01]),
        P(rb(0.05, 0.035, 0.025, 0.008), 0x1a1c20, MP.metal, [0, 0.11, -0.12], [-0.4, 0, 0]),
        P(cap(0.032, 0.012, 3, 10), 0x22262c, MP.hard, [-0.105, -0.005, 0.01], [0, 0, Math.PI / 2]), P(cap(0.032, 0.012, 3, 10), 0x22262c, MP.hard, [0.105, -0.005, 0.01], [0, 0, Math.PI / 2]),
        P(new THREE.TorusGeometry(0.108, 0.006, 4, 16, Math.PI), 0x22262c, MP.hard, [0, 0.0, 0.01], [0, 0, 0]), // headset band
        P(rb(0.118, 0.026, 0.016, 0.008), 0x2a3440, MP.lens, [0, 0.02, -0.104]), P(rb(0.13, 0.006, 0.012, 0.002), 0x101214, MP.hard, [0, 0.034, -0.104]), // ballistic glasses
        P(new THREE.TorusGeometry(0.06, 0.004, 4, 12, Math.PI), 0x15171a, MP.nylon, [0, -0.07, -0.005], [0, Math.PI / 2, Math.PI])]); // chin strap
    }
    // ---- arms (segment space: local +z runs shoulder -> elbow -> hand, centred), sleeves rolled to the elbow pads
    const L1 = ARM_L1, L2 = ARM_L2;
    const upArm = mergeBody([
      P(loft([[-L1 / 2 - 0.02, 0.055, 0.06], [-L1 / 4, 0.06, 0.058], [0, 0.056, 0.054], [L1 / 4, 0.05, 0.048], [L1 / 2 + 0.01, 0.045, 0.045]], 12), C.shirt, MP.camo, null, [Math.PI / 2, 0, 0]),
      P(new THREE.CylinderGeometry(0.063, 0.063, 0.045, 12), C.band, MP.nylon, [0, 0, -0.06], [Math.PI / 2, 0, 0]),
      P(rb(0.06, 0.05, 0.06, 0.012), C.pouch, MP.nylon, [0, -0.058, -0.04]) // shoulder pocket
    ]);
    const loArm = mergeBody([
      P(sph(0.052, 10, 8), C.pad, MP.leather, [0, 0.0, -L2 / 2 + 0.005], null, [1.0, 1.05, 0.9]), // elbow pad
      P(loft([[-L2 / 2, 0.047, 0.05], [-L2 / 4, 0.05, 0.052], [0, 0.045, 0.046], [L2 / 4, 0.038, 0.04], [L2 / 2 - 0.07, 0.034, 0.036]], 12), C.shirt, MP.camo, null, [Math.PI / 2, 0, 0]),
      P(new THREE.CylinderGeometry(0.04, 0.036, 0.05, 12), C.glove, MP.leather, [0, 0, L2 / 2 - 0.06], [Math.PI / 2, 0, 0]), // glove cuff
      P(rb(0.07, 0.03, 0.085, 0.012), C.glove, MP.leather, [0, -0.002, L2 / 2 + 0.005]), // palm
      ...[-0.024, -0.008, 0.008, 0.024].map((x) => P(cap(0.0085, 0.035, 2, 6), C.glove, MP.leather, [x, -0.02, L2 / 2 + 0.048], [1.25, 0, 0])), // curled fingers
      P(cap(0.01, 0.035, 2, 6), C.glove, MP.leather, [-0.04, 0.005, L2 / 2 + 0.015], [Math.PI / 2, 0.6, 0]), // thumb
      P(rb(0.06, 0.012, 0.03, 0.005), 0x0c0c0c, MP.hard, [0, 0.016, L2 / 2 + 0.0]) // knuckle guard
    ]);
    // ---- legs: thigh in the hip pivot (down to the knee at -0.46), shin in the knee pivot, foot in the ankle pivot
    const thigh = mergeBody([
      P(loft([[0.04, 0.094, 0.1, 0.005], [-0.02, 0.102, 0.106, 0.0], [-0.12, 0.099, 0.1, -0.006], [-0.25, 0.088, 0.09, -0.006], [-0.37, 0.073, 0.076, -0.004], [-0.46, 0.064, 0.068, 0.0]], 16), C.pants, MP.camo),
      P(rb(0.04, 0.13, 0.08, 0.012), C.pouch, MP.nylon, [0.0, -0.2, 0.0], null, [1, 1, 1]), // cargo pocket (side, placed per leg below)
      P(rb(0.08, 0.04, 0.03, 0.01), C.strap, MP.nylon, [0, -0.12, -0.06], null)
    ]);
    // the thigh pocket sits on the outer side: shift it after merging per side is costly, so build left/right variants
    const thighFor = (side) => mergeBody([
      P(loft([[0.04, 0.094, 0.1, 0.005], [-0.02, 0.102, 0.106, 0.0], [-0.12, 0.099, 0.1, -0.006], [-0.25, 0.088, 0.09, -0.006], [-0.37, 0.073, 0.076, -0.004], [-0.46, 0.064, 0.068, 0.0]], 16), C.pants, MP.camo),
      P(rb(0.04, 0.14, 0.095, 0.014), C.pants, MP.camo, [side * 0.095, -0.22, 0.0]), // cargo pocket
      ...(side > 0 ? [P(rb(0.05, 0.17, 0.07, 0.014), C.holster, MP.hard, [0.09, -0.16, 0.01], [0, 0, 0.05]), P(rb(0.04, 0.05, 0.045, 0.01), 0x1a1a1a, MP.hard, [0.095, -0.05, 0.012]), P(rb(0.02, 0.02, 0.1, 0.004), C.strap, MP.nylon, [0.05, -0.14, -0.06], [0, 0.6, 0])] : [])
    ]);
    thigh.dispose();
    const shin = mergeBody([
      // v3.0 knee pad: lighter shell, flatter cup shaped to the knee, with a rim and two straps
      P(sph(0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), C.knee, MP.hard, [0, -0.02, -0.052], [-Math.PI / 2, 0, 0], [1.05, 0.34, 1.18]),
      P(new THREE.TorusGeometry(0.052, 0.006, 5, 16), C.pad, MP.nylon, [0, -0.02, -0.05], [0, 0, 0], [1.02, 1.15, 1]),
      P(rb(0.12, 0.016, 0.03, 0.006), C.strap, MP.nylon, [0, 0.03, -0.01]),
      P(rb(0.1, 0.02, 0.04, 0.008), C.strap, MP.nylon, [0, -0.07, -0.02]),
      P(loft([[0.02, 0.066, 0.068, 0.0], [-0.08, 0.064, 0.072, 0.008], [-0.18, 0.058, 0.064, 0.006], [-0.24, 0.056, 0.06, 0.0], [-0.27, 0.06, 0.064, 0.0]], 14), C.pants, MP.camo),
      P(loft([[-0.25, 0.054, 0.058, 0.0], [-0.33, 0.056, 0.062, 0.0], [-0.38, 0.055, 0.062, -0.004]], 14), C.boots, MP.leather), // boot shaft
      P(new THREE.TorusGeometry(0.058, 0.012, 6, 14), C.pants, MP.camo, [0, -0.255, 0.002], [Math.PI / 2, 0, 0], [1, 1.08, 1]) // bloused trouser cuff
    ]);
    const foot = mergeBody([ // ankle pivot at the knee -0.38; sole bottom at -0.02 below the ankle (the hips put feet on the floor)
      P(loft([[0.05, 0.055, 0.064, -0.008], [0.02, 0.058, 0.1, -0.04], [-0.004, 0.06, 0.135, -0.055]], 16, 2.6), C.boots, MP.leather), // upper and toe box
      P(rb(0.12, 0.026, 0.29, 0.01), C.sole, MP.leather, [0, -0.008, -0.055]),
      P(rb(0.05, 0.01, 0.09, 0.004), 0x0c0c0c, MP.cloth, [0, 0.045, -0.06], [-0.45, 0, 0]) // laces
    ]);
    botGeoCache[team] = { torso, head, headAlt, upArm, loArm, thighL: thighFor(-1), thighR: thighFor(1), shin, foot };
    return botGeoCache[team];
  }
  function makeBot(team, app) { const g = (OPS ? buildOp(team, app) : null); if (!g) return null; scene.add(g); return g; }
  function setBotLook(mesh, app) { return mesh; }
  // third-person weapon (shared geometry and materials; grouped per weapon + skin and cloned per bot)
  const tpCache = {};
  function tpGun(id, skinId, att) {
    const key = id + '|' + (skinId || '') + '|' + (ARS ? ARS.keyOf(att) : '');
    if (!tpCache[key]) {
      const G3 = gunGeo(id), g = gunGroup(id, skinId), A4 = applyAtt(g, id, att);
      tpCache[key] = { g, mz: A4.mz, mzY: G3.mzY, grip: G3.grip, fore: G3.fore || [-0.14, -0.2, 0.1], stock: G3.stock || 0.12 };
      tpCache[key].g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    }
    return tpCache[key];
  }
  function setBotGun(mesh, id) {
    const u = mesh.userData; if (u.gunId === id) return;
    if (u.gunMesh) u.gun.remove(u.gunMesh);
    if (!(id in u.skins)) u.skins[id] = randomSkinFor(id);
    const t = tpGun(id, u.skins[id], u.att && u.att[id]); u.gunMesh = t.g.clone(); u.gun.add(u.gunMesh); u.gunId = id; u.grip = t.grip; u.fore = t.fore; u.stock = t.stock; u.muzzle.position.set(0, t.mzY, t.mz);
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _e = new THREE.Vector3(), _d = new THREE.Vector3(), _bend = new THREE.Vector3();
  // place a fixed-length limb segment (local +z) between p0 and p1
  function seg(m, p0, p1) { _d.subVectors(p1, p0); m.position.addVectors(p0, p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(_zAxis, _d.normalize()); }
  // two-bone arm: shoulder -> elbow -> hand, elbow bent down and out
  function solveArm(arm, hand) {
    const L1 = ARM_L1, L2 = ARM_L2, sh = arm.sh;
    _d.subVectors(hand, sh); let d = _d.length();
    if (d > L1 + L2 - 0.001) { hand = _b.copy(sh).addScaledVector(_d.normalize(), L1 + L2 - 0.001); d = L1 + L2 - 0.001; _d.subVectors(hand, sh); }
    if (d < 0.05) { hand = _b.copy(sh).add(_d.set(0, -0.05, -0.02)); d = _d.length(); }
    const along = (d * d + L1 * L1 - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    _bend.set(arm.side * 0.75, -1, 0.25);
    const dn = _d.clone().normalize(); _bend.addScaledVector(dn, -_bend.dot(dn)).normalize();
    _e.copy(sh).addScaledVector(dn, along).addScaledVector(_bend, h);
    seg(arm.up, sh, _e); seg(arm.lo, _e, hand);
  }
  function gunPoint(u, p, aim, out) { // gun-space point -> spine space (gun pitches about x by aim)
    const c = Math.cos(aim), sn = Math.sin(aim);
    return out.set(u.gun.position.x + p[0], u.gun.position.y + p[1] * c - p[2] * sn, u.gun.position.z + p[1] * sn + p[2] * c);
  }
  function removeBot(mesh) { scene.remove(mesh); }
  function resetBot(mesh) { const u = mesh.userData; u.gunId = null; u.dead = false; u.fall = 0; u.skins = Object.assign({}, u.fixedSkins || {}); if (u.gunMesh) { u.gun.remove(u.gunMesh); u.gunMesh = null; } mesh.rotation.set(0, 0, 0); mesh.position.y = 0; mesh.visible = true; u.hips.position.y = 0.86; u.spine.rotation.set(0, 0, 0); u.gun.visible = true; u.kick = 0; u.landT = 0; u.switchT = 0; for (const l of u.legs) l.hp.rotation.set(0, 0, 0); }
  // v3.0: a human player's model carries their equipped skins (multiplayer); bots keep rolling their own
  function setBotSkins(mesh, map) { const u = mesh.userData; u.fixedSkins = Object.assign({}, map || {}); u.skins = Object.assign({}, u.fixedSkins); if (u.gunMesh) { u.gun.remove(u.gunMesh); u.gunMesh = null; } u.gunId = null; }
  // v3.0 death styles: 0 fall back/forward from the hit, 1 spin and drop sideways, 2 knees then face down, 3 headshot: limp straight down
  // free(dx, dz): game.js says whether the body has room to fall that way (world direction), so bodies don't fold into walls
  function killBot(mesh, rel, head, free) {
    const u = mesh.userData; u.dead = true; u.fall = 0; u.deadRoll = rel; u.deadFwd = Math.cos(rel) >= 0 ? 1 : -1; const zone = head === true ? 'head' : head || 'chest'; u.deathType = zone === 'head' ? 3 : zone === 'leg' || zone === 'stomach' ? 2 : zone === 'arm' ? 1 : Math.floor(Math.random() * 3); u.deadSide = Math.random() < 0.5 ? -1 : 1;
    if (!free) return;
    const yaw = mesh.rotation.y, wd = (lx, lz) => [lx * Math.cos(yaw) + lz * Math.sin(yaw), -lx * Math.sin(yaw) + lz * Math.cos(yaw)];
    // local fall direction of each style: rx < 0 tips the body toward -z (forward), rz > 0 toward -x
    const dirOf = (ty, fwd, side) => ty === 1 ? wd(-side, 0) : ty === 2 ? wd(0, 1) : wd(0, ty === 0 && fwd > 0 ? -1 : fwd > 0 ? -1 : 1);
    const tries = [[u.deathType, u.deadFwd, u.deadSide], [u.deathType, -u.deadFwd, u.deadSide], [1, u.deadFwd, u.deadSide], [1, u.deadFwd, -u.deadSide], [2, 1, 1], [0, 1, 1], [0, -1, 1]];
    for (const [ty, f, sd] of tries) { const d = dirOf(ty, f, sd); if (free(d[0], d[1])) { u.deathType = ty; u.deadFwd = f; u.deadSide = sd; return; } }
    u.deathType = 4; // no room anywhere: crumple down where they stand
  }
  // v3.0: body recoil when an actor fires (called by game.js for bots and other players)
  function actorFire(mesh, wid) { if (!mesh) return; const u = mesh.userData; const cw = W[wid] || {}; u.kick = Math.min(1.4, (u.kick || 0) + ((cw.kick || 0) > 1.8 ? 1.2 : cw.cls === 'melee' ? 1 : 0.55)); if (cw.cls === 'melee') u.slashT = 0.35; u.emote = null; }
  const _hand = new THREE.Vector3(), _pouch = new THREE.Vector3(), _well = new THREE.Vector3(), _fore = new THREE.Vector3();
  const sm = (x) => x * x * (3 - 2 * x), cl = (x) => Math.max(0, Math.min(1, x));
  function deathPose(mesh, a, dt, u) {
    u.fall = Math.min(2, u.fall + dt);
    const t = u.fall, dir = u.deadFwd || 1, ty = u.deathType || 0;
    // knees buckle first, then the body topples with a small bounce when it hits the ground
    const k1 = sm(cl(t / (ty === 3 ? 0.18 : 0.3)));
    const tt = cl((t - (ty === 2 ? 0.35 : ty === 3 ? 0.15 : 0.18)) / (ty === 1 ? 0.55 : 0.5));
    const e2 = tt < 1 ? tt * tt * (3 - 2 * tt) : 1, bounce = tt >= 1 ? 0 : Math.sin(tt * Math.PI) * 0.0;
    const settle = t > 0.8 ? Math.sin(Math.min(1, (t - 0.8) / 0.25) * Math.PI) * 0.06 * Math.exp(-(t - 0.8) * 4) : 0;
    let rx = 0, rz = 0, ry = a.yaw;
    if (ty === 4) { rx = -0.25 * e2 * dir; } // cornered: slump down against the wall
    else if (ty === 0) rx = -Math.PI / 2 * 0.97 * e2 * dir - settle * dir;
    else if (ty === 1) { rz = u.deadSide * Math.PI / 2 * 0.95 * e2; ry = a.yaw + u.deadSide * 0.9 * e2; rx = -0.2 * e2 * dir; }
    else if (ty === 2) rx = Math.PI / 2 * 0.95 * e2 + settle; // forward onto the face
    else rx = -Math.PI / 2 * 0.9 * e2 * dir;
    mesh.rotation.set(rx, ry, rz + Math.sin(u.deadRoll || 0) * 0.2 * e2 + bounce);
    // body ends up resting on its side/back: lift slightly so it lies on the floor, and slide a little away from the shot
    mesh.position.y = a.pos.y + (ty === 4 ? -0.35 * e2 : 0.11 * e2);
    const slide = 0.25 * e2 * (ty === 2 ? -0.4 : 1), sy = Math.sin(a.yaw + (u.deadRoll || 0)), cy = Math.cos(a.yaw + (u.deadRoll || 0));
    mesh.position.x = a.pos.x + sy * slide * dir; mesh.position.z = a.pos.z + cy * slide * dir;
    const kneel = ty === 2 ? cl(t / 0.35) : k1;
    u.hips.position.y = 0.86 - (ty === 2 ? 0.42 : 0.28) * kneel * (1 - e2 * 0.75);
    for (const l of u.legs) { l.hp.position.y = u.hips.position.y; l.hp.rotation.z = 0; }
    const legK = (1 - e2 * 0.6);
    u.legs[0].hp.rotation.x = (ty === 2 ? 1.4 : 0.75) * kneel * legK; u.legs[1].hp.rotation.x = (ty === 2 ? 1.3 : 0.3) * kneel * legK;
    u.legs[0].kn.rotation.x = -(ty === 2 ? 2.0 : 1.25) * kneel * (1 - e2 * 0.7); u.legs[1].kn.rotation.x = -(ty === 2 ? 1.9 : 0.7) * kneel * (1 - e2 * 0.7);
    u.legs[0].hp.rotation.z = -0.15 * e2; u.legs[1].hp.rotation.z = 0.2 * e2; // legs splay
    // the hit jerks the torso back, then it goes limp
    const jerk = Math.sin(cl(t / 0.25) * Math.PI) * (ty === 3 ? 0.5 : 0.3);
    u.spine.rotation.set((ty === 2 ? 0.45 * kneel : 0.3 * k1 * dir) * (1 - e2) + jerk * dir * 0.5 - 0.08 * e2, 0, 0.15 * e2 * (u.deadSide || 1));
    u.head.rotation.x = (0.45 * k1 - 0.6 * e2) * (ty === 2 ? -1 : dir) + jerk * 0.6; u.head.rotation.y = 0.5 * e2 * (u.deadSide || 1); u.head.rotation.z = 0.3 * e2 * Math.sign(Math.sin(u.deadRoll || 0) || 1);
    if (t > 0.22) u.gun.visible = false;
    for (const arm of u.arms) { // arms fly out with the hit, then fall limp to the sides
      const fly = Math.sin(cl(t / 0.4) * Math.PI);
      _hand.set(arm.side * (0.3 + 0.15 * e2 + 0.12 * fly), 0.5 - 0.42 * (1 - e2) + 0.15 * e2 + 0.25 * fly, 0.05 * dir + (1 - e2) * -0.05 + 0.1 * fly * dir);
      solveArm(arm, _hand);
    }
  }
  function poseBot(mesh, a, dt) {
    const u = mesh.userData;
    mesh.position.set(a.pos.x, a.pos.y, a.pos.z);
    if (u.dead) { u.hips.rotation.set(0, 0, 0); u.gun.visible = u.fall < 0.22; deathPose(mesh, a, dt, u); return; }
    mesh.rotation.set(0, a.yaw, 0);
    const kk = (r) => Math.min(1, dt * r);
    u.t = (u.t || 0) + dt;
    // velocity in body space: forward (vf) and right (vr), so strafing and backpedalling swing the legs the right way
    const sy = Math.sin(a.yaw), cy = Math.cos(a.yaw);
    const vf = -(a.vel.x * sy + a.vel.z * cy), vr = a.vel.x * cy - a.vel.z * sy, sp = Math.hypot(vf, vr);
    // blend weights (smoothed): crouch, run, stride, airborne
    u.duckW = (u.duckW || 0) + ((a.ducked ? 1 : 0) - (u.duckW || 0)) * kk(10);
    u.runW = (u.runW || 0) + ((!a.ducked && a.onGround ? cl((sp - 3.4) / 1.8) : 0) - (u.runW || 0)) * kk(6);
    u.stride = (u.stride || 0) + ((a.onGround ? Math.min(1, sp / 5.2) : 0) - (u.stride || 0)) * kk(8);
    u.airW = (u.airW || 0) + ((a.onGround ? 0 : 1) - (u.airW || 0)) * kk(a.onGround ? 14 : 7);
    if (a.onGround && u.wasAir && (u.airTime || 0) > 0.22) u.landT = 0.3;
    u.airTime = a.onGround ? 0 : (u.airTime || 0) + dt; u.wasAir = !a.onGround;
    u.landT = Math.max(0, (u.landT || 0) - dt);
    const fd = sp > 0.4 ? vf / sp : 1, rd = sp > 0.4 ? vr / sp : 0;
    u.fdir = (u.fdir == null ? 1 : u.fdir) + (fd - (u.fdir == null ? 1 : u.fdir)) * kk(8); u.rdir = (u.rdir || 0) + (rd - (u.rdir || 0)) * kk(8);
    a.walkPhase = (a.walkPhase || 0) + dt * (3.0 + sp * 1.6) * (a.ducked ? 0.75 : 1);
    const ph = a.walkPhase, st = u.stride, duck = u.duckW, run = u.runW, air = u.airW;
    const land = u.landT > 0 ? Math.sin(u.landT / 0.3 * Math.PI) : 0, idle = 1 - Math.min(1, st * 2.5);
    const amp = st * ((0.6 + 0.3 * run) * (1 - duck) + 0.32 * duck), sw = Math.sin(ph) * amp;
    // pelvis: crouch drop, bob twice per stride, sway, landing dip, a tuck in the air
    const bob = Math.abs(Math.cos(ph)) * 0.03 * st * (1 + run);
    u.hips.position.y = 0.86 - duck * 0.34 - bob * 0.5 + 0.015 * st - land * 0.13 - air * 0.06 + Math.sin(u.t * 1.7) * 0.004 * idle;
    u.hips.position.x = Math.sin(ph) * 0.018 * st;
    for (const l of u.legs) l.hp.position.y = u.hips.position.y;
    u.legs[0].hp.position.x = -0.095 + u.hips.position.x; u.legs[1].hp.position.x = 0.095 + u.hips.position.x;
    for (let i = 0; i < 2; i++) {
      const s = i ? -sw : sw, pha = ph + (i ? Math.PI : 0);
      const swingK = Math.max(0, Math.sin(pha + 0.9)) * st * (0.85 + 0.45 * run);
      // walking: swing split between forward/back (hip x) and sideways (hip z) by the move direction
      const wHipX = s * u.fdir, wHipZ = -s * u.rdir * 0.28 + (i ? 1 : -1) * Math.abs(u.rdir) * st * 0.04;
      const wKn = -(0.08 * st + swingK * (0.55 + 0.45 * Math.abs(u.fdir)) + 0.12 * Math.abs(u.rdir) * st);
      const dHip = 1.15 + s * 0.35 - (i ? 0.25 : -0.1), dKn = -1.95 + (i ? 0.45 : -0.05);
      const aHip = i ? 0.1 : 0.75, aKn = i ? -0.65 : -1.15;
      let hipX = wHipX * (1 - duck) + dHip * duck, knX = wKn * (1 - duck) + dKn * duck;
      hipX = hipX * (1 - air) + aHip * air; knX = knX * (1 - air) + aKn * air;
      hipX += land * 0.35; knX -= land * 0.7;
      u.legs[i].hp.rotation.x = hipX; u.legs[i].hp.rotation.z = wHipZ * (1 - duck) * (1 - air); u.legs[i].kn.rotation.x = knX;
      u.legs[i].an.rotation.x = -(hipX + knX) * (duck > 0.5 ? 0.9 : 0.75) + Math.max(0, -s * u.fdir) * 0.25 * (1 - duck) + air * 0.3;
    }
    // aim: shouldered when there is a target, just fired, or the actor is a player
    const aimWant = a.target || (a.trackT && a.trackT > 0) || (a.nextFire && a.shots > 0) || (a.human && a.aimT > 0) ? 1 : 0;
    u.aimK += (aimWant - u.aimK) * kk(6);
    u.kick = Math.max(0, (u.kick || 0) - dt * 6);
    // upper body: lean into the run, hunch when crouched, bend at the waist with the look pitch, recoil pushes the shoulders back
    const pitch = Math.max(-1.1, Math.min(1.1, a.pitch || 0));
    const leanX = -0.14 * run - 0.2 * duck - 0.05 * st + pitch * 0.3 + u.kick * 0.06 - land * 0.15 + air * 0.05 + Math.sin(u.t * 1.6) * 0.012 * idle;
    u.spine.rotation.x += (leanX - u.spine.rotation.x) * kk(10);
    u.spine.rotation.y = -Math.sin(ph) * 0.09 * st * (1 - u.aimK * 0.7) - 0.12 * u.aimK + u.rdir * st * 0.1;
    u.spine.rotation.z = Math.sin(ph) * 0.025 * st - u.rdir * st * 0.05;
    const look = idle * (1 - u.aimK) * Math.sin(u.t * 0.37 + (u.phase || 0)) * 0.25;
    u.head.rotation.x = Math.max(-0.9, Math.min(0.9, pitch * 0.85 - u.spine.rotation.x)); u.head.rotation.y = 0.12 * u.aimK + look; u.head.rotation.z = -0.08 * u.aimK;
    // weapon: switch (lowered out of view and back), reload (tilt, mag out, hand to the pouch, mag in), low ready / aimed
    const gid = a.wid || (a.cur === 'knife' ? 'knife' : a.cur === 'he' ? 'he' : a[a.cur] || 'glock'); u.att = a.att || u.att;
    if (u.gunId && gid !== u.gunId) u.switchT = 0.4;
    setBotGun(mesh, gid);
    u.switchT = Math.max(0, (u.switchT || 0) - dt);
    const sw2 = u.switchT > 0 ? Math.sin(u.switchT / 0.4 * Math.PI) : 0;
    const Wg = W[gid] || {}, pistol = Wg.cls === 'pistol', small = pistol || Wg.cls === 'melee' || Wg.cls === 'nade' || gid === 'mac10';
    const Wd = W[gid], rp = a.reloadT > 0 && Wd && Wd.reload ? cl(1 - a.reloadT / Wd.reload) : -1, rs = rp >= 0 ? Math.sin(rp * Math.PI) : 0;
    const ak = u.aimK * (1 - rs * 0.8);
    // gun pitch in spine space: world pitch = spine pitch + gun pitch. Aimed: follows the look pitch; low ready: muzzle down
    const aimed = pitch - u.spine.rotation.x, low = -0.45 - u.spine.rotation.x * 0.5;
    let gx = aimed * ak + low * (1 - ak) - sw2 * 0.9 - rs * 0.35 + u.kick * 0.12;
    if (small) u.gun.position.set(0.02 + 0.02 * ak, 0.45 + 0.13 * ak - sw2 * 0.15, -0.36 - 0.1 * ak + u.kick * 0.03);
    else u.gun.position.set(0.075 - 0.01 * ak, 0.43 + 0.14 * ak + Math.abs(Math.cos(ph)) * 0.01 * st - sw2 * 0.15 - rs * 0.05, -0.2 + 0.03 * ak - (u.stock || 0.12) * 0.3 + u.kick * 0.04);
    u.gun.rotation.set(gx, (1 - ak) * (small ? 0.1 : 0.32), (1 - ak) * (small ? 0 : -0.25) + rs * 0.55);
    if (Wg.cls === 'melee' || Wg.cls === 'nade') {
      u.slashT = Math.max(0, (u.slashT || 0) - dt); const sl = u.slashT > 0 ? Math.sin((1 - u.slashT / 0.35) * Math.PI) : 0;
      u.gun.rotation.set(0.2 + 0.4 * (1 - ak) - sl * 1.2, 0.2 + sl * 0.8, sl * 0.6); u.gun.position.z -= sl * 0.15;
    }
    // magazine (separate mesh): drops out, then a new one goes in
    let mag = null; if (u.gunMesh) for (const c of u.gunMesh.children) if (c.userData.role === 'mag') mag = c;
    if (mag) { const ms = mag.userData.baseScale || 1; mag.scale.y = ms; if (rp >= 0 && Wg.rl !== 'shell') { const out = cl((rp - 0.12) / 0.18), inn = cl((rp - 0.5) / 0.15); mag.visible = rp < 0.3 || rp > 0.5; mag.position.y = rp < 0.4 ? -0.35 * out * out : -0.15 * (1 - inn); } else { mag.visible = true; mag.position.y = 0; } }
    solveArm(u.arms[1], gunPointR(u, u.grip, _a));
    gunPointR(u, u.fore || u.grip, _fore);
    if (rp >= 0 && Wg.cls !== 'melee' && Wg.cls !== 'nade') { // support hand: fore -> mag well -> belt pouch -> mag well -> fore
      gunPointR(u, [0, -0.12, pistol ? 0.01 : -0.08], _well); _pouch.set(-0.16, 0.06, -0.1);
      const p1 = cl(rp / 0.15), p2 = cl((rp - 0.2) / 0.2), p3 = cl((rp - 0.42) / 0.18), p4 = cl((rp - 0.82) / 0.18);
      _hand.copy(_fore).lerp(_well, sm(p1)).lerp(_pouch, sm(p2)).lerp(_well, sm(p3)).lerp(_fore, sm(p4));
      if (Wg.rl === 'shell') _hand.copy(_fore).lerp(_well, Math.abs(Math.sin(rp * Math.PI * 4)));
      solveArm(u.arms[0], _hand);
    } else solveArm(u.arms[0], _fore);
    extraPose(mesh, a, dt, u);
  }
  // gun-space point -> spine space using the gun group's full rotation
  const _gq = new THREE.Quaternion(), _ge = new THREE.Euler();
  function gunPointR(u, p, out) { _ge.copy(u.gun.rotation); _gq.setFromEuler(_ge); return out.set(p[0], p[1], p[2]).applyQuaternion(_gq).add(u.gun.position); }
  const _mw = new THREE.Vector3();
  function botMuzzle(mesh) { if (!mesh) return null; mesh.updateMatrixWorld(); return mesh.userData.muzzle.getWorldPosition(_mw.clone()); }

  // ---------- bomb
  function makeBomb() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(box(0.42, 0.24, 0.3), new THREE.MeshLambertMaterial({ color: 0x6a1a12 })); b.position.y = 0.12; b.castShadow = true; g.add(b);
    const pad = new THREE.Mesh(box(0.2, 0.02, 0.14), new THREE.MeshLambertMaterial({ color: 0x222222 })); pad.position.set(0, 0.25, 0); g.add(pad);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2000 })); led.position.set(0.14, 0.26, 0); g.add(led);
    const lt = new THREE.PointLight(0xff2000, 0, 7); lt.position.set(0.14, 0.4, 0); g.add(lt);
    g.userData = { led, lt, on: false };
    scene.add(g); return g;
  }
  let bombObj = null;
  function getBomb() { if (!bombObj) bombObj = makeBomb(); return bombObj; }
  getBomb().visible = false;
  function bombBlink(mesh) {
    if (!mesh) return; const u = mesh.userData; u.on = !u.on;
    u.led.material.color.setHex(u.on ? 0xff3010 : 0x400000); u.lt.intensity = u.on ? 3 : 0;
  }

  // ---------- viewmodels
  // viewmodel lives in its own scene/camera and is drawn after clearing depth, so it never clips into walls
  const vmScene = new THREE.Scene(), vmCam = new THREE.PerspectiveCamera(62, 1, 0.01, 10);
  vmScene.add(vmCam); const vmRoot = new THREE.Group(); vmCam.add(vmRoot);
  const vmHemi = new THREE.HemisphereLight(0xe6eef8, 0x8a6a40, 1.5); vmScene.add(vmHemi); const vmRim = new THREE.DirectionalLight(0xbfd8ff, 0.8); vmRim.position.set(-1, 0.3, -0.6); vmScene.add(vmRim);
  const vmSun = new THREE.DirectionalLight(0xffeec4, 1.6); vmSun.position.set(0.4, 1, 0.3); vmScene.add(vmSun);
  const worldMuzzle = new THREE.PointLight(0xffb85a, 0, 10, 1.6); scene.add(worldMuzzle);
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x5a5648, roughness: 0.85, metalness: 0 });
  const gloveDark = new THREE.MeshStandardMaterial({ color: 0x2c2a26, roughness: 0.9, metalness: 0 });
  // v2.1: first-person sleeves wear the same team camo and weave as the third-person soldiers
  const sleeveMat = (team) => { const t = makeTex(THREE, camoCanvas(team), 2, 1, aniso); return new THREE.MeshStandardMaterial({ map: t, bumpMap: weaveTex, bumpScale: 1.2, color: team === 'T' ? 0xe8dcc4 : 0xd8dde6, roughness: 0.92, metalness: 0 }); };
  const sleeveT = sleeveMat('T'), sleeveCT = sleeveMat('CT');
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // gloved hand: padded palm, four curled fingers and a thumb (all smooth primitives, merged)
  function gloveGeo(at, left) {
    const sx = left ? -1 : 1, P = [];
    const add = (geo, p, r, s) => P.push({ geo: xf(geo, [at.x + p[0], at.y + p[1], at.z + p[2]], r, s) });
    const fing = (len) => new THREE.CapsuleGeometry(0.0095, len, 3, 8);
    if (!left) { // grip hand: palm behind/right of the grip, fingers wrap the front of the grip
      add(new THREE.SphereGeometry(0.03, 14, 10), [0.016, -0.006, 0.014], [0.25, 0, -0.2], [0.95, 1.25, 1.1]);
      for (let i = 0; i < 4; i++) add(fing(0.026), [-0.002, 0.012 - i * 0.0145, -0.026], [0, 0, Math.PI / 2], [1, 1, 1]);
      add(fing(0.03), [-0.019, 0.016, -0.004], [-1.1, 0, 0.25]); // thumb along the left side
      add(new THREE.CylinderGeometry(0.03, 0.028, 0.035, 12), [0.03, -0.045, 0.05], [0.9, 0, -0.35]); // cuff
    } else { // support hand: palm under the handguard, fingers curl up the far side
      add(new THREE.SphereGeometry(0.03, 14, 10), [-0.012 * sx, -0.026, 0.004], [0, 0, 0.3], [1.15, 0.8, 1.25]);
      for (let i = 0; i < 4; i++) add(fing(0.03), [0.024, -0.008, -0.03 + i * 0.016], [0, 0, 0.25], [1, 1, 1]);
      add(fing(0.03), [-0.03, 0.0, -0.01], [Math.PI / 2 + 0.3, 0, 0]); // thumb along the near side
      add(new THREE.CylinderGeometry(0.03, 0.028, 0.035, 12), [-0.04, -0.05, 0.05], [0.9, 0, 0.5]);
    }
    return merge(P, false);
  }
  // v4.0 sleeves and hands follow the operator (top colour, bare forearms with a T-shirt, glove colour or bare hands)
  const lookMats = {};
  function lookMat(kind, look, team) {
    if (!look) return kind === 'sleeve' ? (team === 'T' ? sleeveT : sleeveCT) : gloveMat;
    const c = kind === 'sleeve' ? (look.bare ? look.skin : look.sleeve) : (look.glove == null ? look.skin : look.glove), k = kind + c;
    if (!lookMats[k]) lookMats[k] = new THREE.MeshLambertMaterial({ color: c, map: kind === 'sleeve' && !look.bare ? clothTex : null });
    return lookMats[k];
  }
  function buildVM(id, team, skinId, att, look) {
    const g = new THREE.Group();
    const gun = gunGroup(id, skinId); g.add(gun);
    const G3 = gunGeo(id), A4 = applyAtt(gun, id, att);
    const sleeve = lookMat('sleeve', look, team), glove = lookMat('glove', look, team);
    const w = W[id] || {}, pistol = w.cls === 'pistol';
    const armR = new THREE.Group(); g.add(armR);
    const armL = new THREE.Group(); g.add(armL);
    const gripP = V3(G3.grip[0], G3.grip[1], G3.grip[2]);
    armR.add(new THREE.Mesh(gloveGeo(gripP, false), glove));
    const wristR = gripP.clone().add(V3(0.035, -0.06, 0.07));
    armR.add(new THREE.Mesh(projUV(merge([{ geo: between(wristR, V3(0.17, -0.44, 0.32), 0.029, 0.046, 10) }, { geo: xf(new THREE.SphereGeometry(0.03, 8, 6), [wristR.x, wristR.y, wristR.z]) }], false), 3.5), sleeve));
    const foreP = G3.fore ? V3(G3.fore[0], G3.fore[1], G3.fore[2]) : V3(-0.12, -0.12, 0.02);
    armL.add(new THREE.Mesh(gloveGeo(foreP, true), pistol && !look ? gloveDark : glove));
    const wristL = foreP.clone().add(V3(-0.045, -0.06, 0.075));
    armL.add(new THREE.Mesh(projUV(merge([{ geo: between(wristL, V3(-0.25, -0.44, 0.28), 0.029, 0.046, 10) }, { geo: xf(new THREE.SphereGeometry(0.03, 8, 6), [wristL.x, wristL.y, wristL.z]) }], false), 3.5), sleeve));
    armL.visible = !!G3.fore;
    const flashGroup = new THREE.Group(); flashGroup.position.set(0, G3.mzY, A4.mz); gun.add(flashGroup);
    const fTex = flashTex();
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: fTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    flashGroup.add(fl); const fl2 = fl.clone(); fl2.rotation.z = Math.PI / 2; flashGroup.add(fl2); flashGroup.visible = false;
    const light = new THREE.PointLight(0xffc268, 0, 9); light.position.set(0, 0.05, A4.mz - 0.2); gun.add(light);
    const roleMesh = {}; for (const c of gun.children) if (c.userData.role) roleMesh[c.userData.role] = c;
    g.userData = { gun, armL, armR, flash: flashGroup, light, muzzleZ: A4.mz, id, mag: roleMesh.mag && roleMesh.mag.visible ? roleMesh.mag : null, bolt: roleMesh.bolt || null, pump: roleMesh.pump || null, grip: G3.grip, fore: G3.fore, sightY: A4.sightY, sup: !!(att && att.muzzle === 'supp') || id === 'usp', magY: roleMesh.mag ? roleMesh.mag.scale.y : 1 };
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 10; } });
    return g;
  }
  // ---------- skins: player's equipped finishes + a small rotating preview for the inventory menu
  let equipped = {};
  function setSkins(map) { equipped = Object.assign({}, map || {}); vmId = null; }
  let pv = null;
  function previewOpen(canvas) {
    if (pv && pv.failed) return false;
    if (!pv) {
      try {
        const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
        r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(canvas.width, canvas.height, false);
        const sc = new THREE.Scene();
        sc.add(new THREE.HemisphereLight(0xeef4ff, 0x40302a, 1.3));
        const key = new THREE.DirectionalLight(0xfff1d8, 2.2); key.position.set(1, 1.5, 2); sc.add(key);
        const rim = new THREE.DirectionalLight(0xff4060, 1.2); rim.position.set(-2, 0.5, -1.5); sc.add(rim);
        const cam = new THREE.PerspectiveCamera(30, canvas.width / canvas.height, 0.01, 20); cam.position.set(0, 0.12, 2.1); cam.lookAt(0, 0, 0);
        const holder = new THREE.Group(); sc.add(holder);
        pv = { r, sc, cam, holder, env: makeEnv(r), mats: {}, item: null, key: '', on: false, t: 0, raf: 0 };
      } catch (e) { pv = { failed: true }; return false; }
    }
    pv.on = true;
    { const cw = canvas.clientWidth || canvas.width, ch = canvas.clientHeight || canvas.height; pv.r.setSize(cw, ch, false); pv.cam.aspect = cw / ch; pv.cam.updateProjectionMatrix(); }
    const tick = () => {
      if (!pv.on) return; pv.raf = requestAnimationFrame(tick);
      pv.t += 1 / 60; pv.holder.rotation.y = Math.PI / 2 + pv.t * 0.7; pv.holder.rotation.x = Math.sin(pv.t * 0.5) * 0.12;
      pv.r.render(pv.sc, pv.cam);
    };
    cancelAnimationFrame(pv.raf); tick();
    return true;
  }
  function previewSet(id, skinId, att) {
    if (!pv || pv.failed) return;
    const key = id + '|' + (skinId || '') + '|' + (ARS ? ARS.keyOf(att) : ''); if (pv.key === key) return; pv.key = key;
    if (pv.item) pv.holder.remove(pv.item);
    // materials belong to this second GL context: clone the shared ones and give them this renderer's environment
    const matFn = (wid, role, sk) => { const k = wid + '|' + role + '|' + (sk || ''); if (!pv.mats[k]) { const m = gunMat(wid, role, sk).clone(); m.envMap = pv.env; pv.mats[k] = m; } return pv.mats[k]; };
    const g = gunGroup(id, skinId, matFn); if (att) applyAtt(g, id, att);
    const box3 = new THREE.Box3().setFromObject(g), size = box3.getSize(new THREE.Vector3()), c = box3.getCenter(new THREE.Vector3());
    const s = 1.15 / Math.max(0.15, size.x, size.y, size.z);
    g.position.copy(c).multiplyScalar(-s); g.scale.setScalar(s);
    const wrapG = new THREE.Group(); wrapG.add(g); pv.item = wrapG; pv.holder.add(wrapG);
  }
  function previewClose() { if (pv && !pv.failed) { pv.on = false; cancelAnimationFrame(pv.raf); } }
  let flashTexCache = null;
  function flashTex() {
    if (flashTexCache) return flashTexCache;
    const c = cnv(128), g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.18, 'rgba(255,224,150,.95)'); gr.addColorStop(0.45, 'rgba(255,150,40,.5)'); gr.addColorStop(1, 'rgba(255,120,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill();
    for (let i = 0; i < 7; i++) { // star spikes
      const a = Math.random() * 6.28, L = rnd(30, 62);
      g.strokeStyle = 'rgba(255,230,170,.65)'; g.lineWidth = rnd(2, 6); g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * L, 64 + Math.sin(a) * L); g.stroke();
    }
    flashTexCache = new THREE.CanvasTexture(c); return flashTexCache;
  }
  const vmCache = {}; let vmCacheN = 0;
  let vm = null, vmId = null, drawT = 0, shellT = 0, vmWid = null, holT = 0, holFrom = null;
  function vmSet(id, team, att, look) {
    const sk = (SK && equipped[id] && SK.get(equipped[id])) ? equipped[id] : null, key = id + team + '|' + (sk || '') + '|' + (ARS ? ARS.keyOf(att) : '') + '|' + (look ? [look.sleeve, look.glove, look.skin, look.bare].join(',') : '');
    if (vmId === key) return;
    if (vm) vm.visible = false;
    if (!vmCache[key]) { if (++vmCacheN > 40) { for (const k in vmCache) { vmRoot.remove(vmCache[k]); delete vmCache[k]; } vmCacheN = 1; } vmCache[key] = buildVM(id, team, sk, att, look); vmRoot.add(vmCache[key]); }
    vm = vmCache[key]; vm.visible = true; vmId = key;
    if (vmWid !== id) { const w = W[id] || {}; VS.drawDur = DRAW[id] || DRAWC[w.cls] || 0.5; drawT = VS.drawDur; VS.boltT = -1; VS.pumpT = -1; VS.knifeT = 0; }
    vmWid = id;
  }
  function vmDraw() { drawT = VS.drawDur; }
  let flashT = 0;
  // viewmodel state: springs for sway and landing, per-gun recoil, melee swings, bolt and pump cycles; v4.0 adds aim-down-sights, sprint, lean, holster
  const VS = { sx: 0, sy: 0, lp: 0, lv: 0, bob: 0, tilt: 0, kickYaw: 0, knifeT: 0, knifeVar: 0, boltT: -1, pumpT: -1, drawDur: 0.45, recoilK: 1, ads: 0, spr: 0, lean: 0 };
  const DRAW = { awp: 0.9, sg553: 0.7, ak47: 0.6, m4a1: 0.6, galil: 0.6, famas: 0.6, pump: 0.65, mp5: 0.5, mac10: 0.45, mp9: 0.45, knife: 0.35, he: 0.35 };
  const DRAWC = { pistol: 0.4, smg: 0.5, rifle: 0.6, sniper: 0.85, shotgun: 0.65, lmg: 0.95, melee: 0.35, nade: 0.35 };
  const RK = { awp: 2.2, pump: 1.9, deagle: 1.7, sg553: 1.1, ak47: 1.15, galil: 1, famas: 0.95, m4a1: 0.9, mp5: 0.75, mac10: 0.8, mp9: 0.75, glock: 0.8, usp: 0.75, r8: 2.0, scarh: 1.3, ssg08: 1.9, g3sg1: 1.5, mk14: 1.4, sawedoff: 2.1, xm1014: 1.6, mag7: 1.8 };
  const RKC = { pistol: 0.85, smg: 0.78, rifle: 1.0, sniper: 1.8, shotgun: 1.8, lmg: 1.1 };
  function vmFire(id) {
    const w = W[id] || {};
    if (w.cls === 'melee') { VS.knifeT = Math.max(0.3, Math.min(0.7, (w.rate || 0.45) * 0.95)); VS.knifeDur = VS.knifeT; VS.knifeVar = (VS.knifeVar + 1 + (Math.random() < 0.3 ? 1 : 0)) % 3; return; }
    flashT = 0.055; VS.kickYaw = (Math.random() - 0.5) * 0.06 * (RK[id] || RKC[w.cls] || 1);
    if (vm) { const sup = vm.userData.sup; vm.userData.flash.visible = !sup; vm.userData.flash.rotation.z = Math.random() * 6.28; const s = rnd(0.75, 1.3) * (sup ? 0.4 : 1); vm.userData.flash.scale.set(s, s, s); vm.userData.light.intensity = sup ? 0.6 : 3; worldMuzzle.intensity = sup ? 2 : 10; }
    if (w.rl === 'bolt' && w.semi) VS.boltT = 0; else if (w.rl === 'shell' && w.semi) VS.pumpT = 0;
    if (w.cls !== 'nade' && !(w.rl === 'shell' && w.semi) && !(w.rl === 'bolt' && w.semi) && w.rl !== 'revolver') ejectShell();
  }
  const camPos = new THREE.Vector3(), camDir = new THREE.Vector3();
  const sm2 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const backOut = (x) => { x = Math.max(0, Math.min(1, x)); const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  function vmUpdate(dt, st) {
    // v4.0 holster: the old weapon dips out of view before the new one is drawn
    if (vmWid && st.id !== vmWid && holT <= 0 && vm) { holT = 0.13; holFrom = vmWid; }
    if (holT > 0) { holT -= dt; if (holT > 0 && vm) { const f = 1 - holT / 0.13; vm.position.y -= f * 0.05; vm.rotation.x -= f * 0.12; return; } }
    vmSet(st.id, st.team, st.att, st.look);
    if (!vm) return;
    const u = vm.userData, id = st.id, w = W[id] || {}, cls = w.cls || 'rifle', pistol = cls === 'pistol', rl = w.rl || (pistol ? 'pistol' : 'rifle');
    flashT -= dt; if (flashT <= 0) { u.flash.visible = false; u.light.intensity = Math.max(0, u.light.intensity - dt * 60); }
    worldMuzzle.intensity = Math.max(0, worldMuzzle.intensity - dt * 200); worldMuzzle.position.copy(camera.position).addScaledVector(camDir.set(0, 0, -1).applyQuaternion(camera.quaternion), 0.8);
    const k = (r) => Math.min(1, dt * r);
    VS.ads += ((st.ads ? 1 : 0) - VS.ads) * k(st.adsRate || 14); VS.spr += ((st.sprint ? 1 : 0) - VS.spr) * k(9); VS.lean += ((st.lean || 0) - VS.lean) * k(10);
    const ad = sm2(VS.ads), sp = VS.spr * (1 - ad), swayK = (st.swayMul || 1) * (1 - ad * 0.7);
    VS.sx += (Math.max(-0.06, Math.min(0.06, st.swayX * 0.5 * swayK)) - VS.sx) * k(14); VS.sy += (Math.max(-0.06, Math.min(0.06, st.swayY * 0.5 * swayK)) - VS.sy) * k(14);
    VS.tilt += ((st.strafe || 0) * 0.05 - VS.tilt) * k(8);
    const bobT = Math.min(1, st.speed / 6) * (st.onGround ? 1 : 0.15) * (st.ducked ? 0.5 : 1) * (1 - ad * 0.8) * (1 + sp * 0.8);
    VS.bobA = (VS.bobA || 0) + (bobT - (VS.bobA || 0)) * k(7); const bobA = VS.bobA; // v4.1: bob amplitude eases in/out (no pop on stairs or landing)
    VS.bob += dt * (st.speed > 0.4 && st.onGround ? 5.5 + st.speed * 0.8 : 0);
    const breathe = Math.sin(st.time * 1.5) * 0.0025 * (st.swayMul || 1), drift = ad > 0.5 ? Math.sin(st.time * 0.9) * 0.0016 * ((st.swayMul || 1) - 0.4) : 0;
    const bx = Math.sin(VS.bob) * 0.014 * bobA + drift, by = -Math.abs(Math.cos(VS.bob)) * 0.012 * bobA + breathe + drift * 0.6;
    if (st.landed) VS.lv -= 0.5 + Math.min(1.2, (st.fallV || 4) / 8);
    VS.lv += (-VS.lp * 140 - VS.lv * 15) * dt; VS.lp += VS.lv * dt;
    const rk = (RK[id] || RKC[cls] || 1) * (1 - ad * 0.4);
    let px = 0.17 + bx - VS.sx, py = -0.175 + by + VS.sy - (st.ducked ? 0.015 : 0) + VS.lp * 0.11, pz = -0.52 + st.kick * 0.05 * rk;
    let rx = st.kick * 0.12 * rk + VS.lp * 0.25, ry = st.kick * VS.kickYaw * 4, rz = Math.sin(VS.bob) * 0.012 * bobA - VS.tilt;
    // aim down sights: the sight line moves onto the screen centre
    if (ad > 0.001) { const tx = 0, ty = -(u.sightY || 0.05), tz = pistol ? -0.36 : -0.3; px += (tx - px) * ad; py += (ty + by * 0.3 + VS.sy * 0.3 - py) * ad; pz += (tz + st.kick * 0.03 * rk - pz) * ad; rx *= 1 - ad * 0.5; rz *= 1 - ad; }
    if (sp > 0.001) { px += 0.03 * sp; py -= 0.07 * sp; rx -= 0.38 * sp; ry += 0.55 * sp; rz += 0.2 * sp; }
    rz += VS.lean * 0.12 * (1 - ad * 0.5);
    if (drawT > 0) { drawT -= dt; const f = 1 - backOut(1 - Math.max(0, drawT) / VS.drawDur); py -= f * 0.3; rx -= f * 0.9; rz += f * 0.4; }
    if (u.mag) { u.mag.position.set(0, 0, 0); u.mag.rotation.set(0, 0, 0); u.mag.visible = true; }
    if (u.bolt) { u.bolt.position.set(0, 0, 0); u.bolt.rotation.set(0, 0, 0); }
    if (u.pump) u.pump.position.set(0, 0, 0);
    u.armL.position.set(0, 0, 0); u.armR.position.set(0, 0, 0);
    if (st.reload >= 0) {
      const r = st.reload;
      if (rl === 'shell') { // shells one by one into the loading port, gun rolled to show it
        const tilt = sm2(r / 0.12) * (1 - sm2((r - 0.88) / 0.12)); py -= tilt * 0.05; rz += tilt * 0.6; rx += tilt * 0.1;
        const cyc = Math.abs(Math.sin(r * Math.PI * 5)); u.armL.position.set(0.02 * cyc, -0.02 - 0.06 * cyc, 0.12 * tilt);
      } else if (rl === 'revolver') { // cylinder swings out, empties, speedloader in, flick closed
        const tilt = sm2(r / 0.15) * (1 - sm2((r - 0.85) / 0.15)); rz += tilt * 1.0; py -= tilt * 0.03; px -= tilt * 0.03; rx += tilt * 0.2;
        if (u.mag) u.mag.position.x = -0.035 * sm2((r - 0.12) / 0.1) * (1 - sm2((r - 0.78) / 0.08));
        const dump = r > 0.25 && r < 0.4 ? Math.sin((r - 0.25) / 0.15 * Math.PI) : 0; rx -= dump * 0.6;
        const load = sm2((r - 0.42) / 0.12) * (1 - sm2((r - 0.7) / 0.1)); u.armL.position.set(-0.03 * load, -0.12 * (1 - load) * (r > 0.42 ? 1 : 0), 0.08 * load);
      } else if (rl === 'belt') { // feed cover up, box off, new box on, belt laid, cover slammed
        const tilt = sm2(r / 0.1) * (1 - sm2((r - 0.9) / 0.1)); rz -= tilt * 0.5; py -= tilt * 0.06; rx += tilt * 0.15;
        if (u.mag) { const out = sm2((r - 0.15) / 0.12), inn = sm2((r - 0.45) / 0.15); u.mag.visible = r < 0.3 || r > 0.42; u.mag.position.set(-0.05 * out * (r < 0.42 ? 1 : 0), r < 0.42 ? -0.25 * out * out : -0.18 * (1 - inn), 0); }
        const hand = sm2((r - 0.12) / 0.1) * (1 - sm2((r - 0.72) / 0.1)); u.armL.position.set(0.02 * hand, -0.2 * hand * (r < 0.45 ? 1 : Math.max(0, 1 - (r - 0.45) / 0.15)), 0.15 * hand);
        const slam = r > 0.75 && r < 0.86 ? Math.sin((r - 0.75) / 0.11 * Math.PI) : 0; u.armL.position.y += 0.1 * slam; u.armL.position.z += 0.25 * slam; rx -= slam * 0.08;
      } else { // magazines: tilt in, mag out (falls away), hand to the pouch, new mag up and seated, then charging handle / slide / bolt
        const bull = rl === 'bullpup', tilt = sm2(r / 0.15) * (1 - sm2((r - 0.85) / 0.15));
        py -= tilt * (pistol ? 0.04 : 0.07); rz += tilt * (pistol ? 0.35 : bull ? 0.75 : 0.55); rx += tilt * (bull ? 0.25 : 0.12); px += tilt * 0.02;
        const out = sm2((r - 0.14) / 0.16), inn = sm2((r - 0.46) / 0.16), seat = r > 0.62 && r < 0.7 ? Math.sin((r - 0.62) / 0.08 * Math.PI) : 0;
        if (u.mag) { if (r < 0.32) { u.mag.position.set(-0.02 * out, -0.3 * out * out, 0.04 * out); u.mag.rotation.x = -0.4 * out; } else if (r < 0.46) u.mag.visible = false; else { u.mag.position.set(0, -0.2 * (1 - inn), 0.03 * (1 - inn)); u.mag.rotation.x = -0.25 * (1 - inn); } }
        const hand = sm2((r - 0.16) / 0.12) * (1 - sm2((r - 0.66) / 0.1));
        u.armL.position.set(0.02 * hand, -0.22 * hand * (r < 0.46 ? Math.min(1, (r - 0.16) / 0.15) : 1 - inn) - 0.04 * hand, (bull ? 0.32 : 0.18) * hand);
        if (u.mag && r >= 0.46 && r < 0.66) u.armL.position.y = u.mag.position.y - 0.02;
        rx -= seat * 0.06; py += seat * 0.012;
        const ch = r > 0.72 && r < 0.88 ? Math.sin((r - 0.72) / 0.16 * Math.PI) : 0;
        if (pistol) { pz += ch * 0.01; rx += ch * 0.05; }
        else if (rl === 'bolt' && u.bolt) { u.bolt.rotation.z = ch * 1.1; u.bolt.position.z = ch * 0.06; u.armR.position.set(0.066 * ch, 0.1 * ch, -0.05 * ch); }
        else { u.armL.position.x += ch * 0.06; u.armL.position.y += ch * 0.08; u.armL.position.z += ch * (bull ? 0.05 : 0.22); rz -= ch * 0.15; }
      }
    } else if (st.inspect > 0) {
      const p = 1 - st.inspect / 2.2, s = Math.sin(p * Math.PI);
      if (cls === 'melee') { py -= s * 0.04; ry = s * 0.8; rz = Math.sin(p * Math.PI * 2) * 1.2; rx = -s * 0.3 + Math.sin(p * Math.PI * 4) * 0.15; }
      else if (pistol) { py -= s * 0.05; rz = Math.sin(p * Math.PI * 2) * 0.9; ry = s * 0.7; px -= s * 0.06; rx = s * 0.15; }
      else if (cls === 'lmg' || cls === 'sniper') { py -= s * 0.07; rz = Math.sin(p * Math.PI * 2) * 0.5; ry = s * 0.35; px -= s * 0.03; rx += Math.sin(p * Math.PI * 2) * 0.08; }
      else { py -= s * 0.1; rz = Math.sin(p * Math.PI * 2) * 0.9; ry = s * 0.5; px -= s * 0.04; rx += Math.sin(p * Math.PI * 3) * 0.06; }
    }
    // melee: knife (three swings), short blades stab, the wakizashi slashes wide, the hatchet and kanabo come down overhead
    if (VS.knifeT > 0 && cls === 'melee') {
      VS.knifeT -= dt; const dur = VS.knifeDur || 0.42, p = 1 - VS.knifeT / dur, e = Math.sin(Math.min(1, p * 1.3) * Math.PI), mt = (w.m && w.m.t) || 'blade';
      if (mt === 'axe' || mt === 'club') { const up = sm2(p / 0.35), dn = sm2((p - 0.35) / 0.3); py += 0.12 * up - 0.2 * dn; rx += 1.0 * up - 1.9 * dn; pz -= 0.1 * dn; rz += 0.2 * e; }
      else if (id === 'wakizashi' && VS.knifeVar !== 2) { const s2 = VS.knifeVar ? -1 : 1; px += s2 * (0.2 - 0.45 * sm2(p * 1.2)); ry += s2 * (-0.9 + 2.0 * sm2(p * 1.2)) * e; rz += 0.8 * e * s2; py += 0.04 * e; }
      else if (VS.knifeVar === 0) { px += 0.12 - 0.3 * sm2(p * 1.4); ry += -0.7 + 1.6 * sm2(p * 1.4) * e; rz += 0.5 * e; py += 0.05 * e; }
      else if (VS.knifeVar === 1) { px += -0.15 + 0.3 * sm2(p * 1.4); ry += 0.8 - 1.6 * sm2(p * 1.4) * e; rz -= 0.7 * e; py += 0.03 * e; }
      else { pz -= 0.22 * e; py += 0.04 * e; rx -= 0.25 * e; }
    }
    // bolt-action cycle after a shot; the right hand leaves the grip to work it
    if (VS.boltT >= 0 && rl === 'bolt') {
      VS.boltT += dt; const t = VS.boltT - 0.25;
      if (t > 1.0) VS.boltT = -1;
      else if (t > 0 && u.bolt) {
        const up = sm2(t / 0.15) * (1 - sm2((t - 0.6) / 0.15)), back = sm2((t - 0.15) / 0.2) * (1 - sm2((t - 0.4) / 0.2)), hand = sm2(t / 0.1) * (1 - sm2((t - 0.8) / 0.15));
        u.bolt.rotation.z = up * 1.1; u.bolt.position.z = back * 0.08;
        u.armR.position.set(0.066 * hand, 0.1 * hand, -0.08 * hand + back * 0.08 * hand); rz += hand * 0.12; py -= hand * 0.02;
      }
    }
    if (VS.pumpT >= 0 && rl === 'shell') {
      VS.pumpT += dt; const t = VS.pumpT - 0.18; if (t > 0.5) VS.pumpT = -1;
      else if (t > 0) { const b2 = Math.sin(Math.min(1, t / 0.4) * Math.PI); if (u.pump) u.pump.position.z = b2 * 0.09; u.armL.position.z = b2 * 0.09; rx += b2 * 0.04; if (!u.pump) { rx += b2 * 0.18; py += b2 * 0.02; } }
    }
    if (st.landed) vmLand = 0.12;
    vm.position.set(px, py, pz); vm.rotation.set(rx, ry, rz);
    // the field of view of the viewmodel camera tightens a little when aiming (keeps the optic readable)
    const vf = 62 - 14 * ad; if (Math.abs(vmCam.fov - vf) > 0.05) { vmCam.fov = vf; vmCam.updateProjectionMatrix(); }
  }
  let vmLand = 0;
  function muzzleWorld() {
    camera.updateMatrixWorld();
    if (!vm) return camera.getWorldPosition(new THREE.Vector3());
    vmCam.updateMatrixWorld();
    const p = vm.userData.flash.getWorldPosition(new THREE.Vector3()); // camera space of the viewmodel camera
    return p.applyMatrix4(camera.matrixWorld);
  }

  // ---------- effects: pooled sprites, decals, tracers, shells
  const puffTex = (() => {
    const c = cnv(64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const bloodTex = (() => {
    const c = cnv(64), g = c.getContext('2d');
    for (let i = 0; i < 12; i++) { const x = rnd(10, 54), y = rnd(10, 54), r = rnd(3, 11); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(190,10,14,.95)'); gr.addColorStop(1, 'rgba(120,0,6,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    return new THREE.CanvasTexture(c);
  })();
  const holeTex = (() => {
    const c = cnv(64), g = c.getContext('2d');
    g.clearRect(0, 0, 64, 64);
    const gr = g.createRadialGradient(32, 32, 1, 32, 32, 26);
    gr.addColorStop(0, 'rgba(14,10,8,.95)'); gr.addColorStop(0.25, 'rgba(30,22,16,.7)'); gr.addColorStop(0.6, 'rgba(120,100,70,.35)'); gr.addColorStop(1, 'rgba(160,140,100,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
    for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28, L = rnd(8, 24); g.strokeStyle = 'rgba(40,30,20,.35)'; g.lineWidth = rnd(0.6, 1.8); g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * L, 32 + Math.sin(a) * L); g.stroke(); }
    return new THREE.CanvasTexture(c);
  })();
  const sprites = [];
  const sprPool = [];
  function spawnSprite(tex, p, color, size, life, vel, grow, fade) {
    let s = sprPool.pop();
    if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: true })); scene.add(s); }
    s.material.map = tex; s.material.color.set(color); s.material.opacity = fade || 0.85; s.material.needsUpdate = true;
    s.position.copy(p); s.scale.set(size, size, 1); s.visible = true;
    sprites.push({ s, v: vel || new THREE.Vector3(), t: life, life, grow: grow || 0, op: fade || 0.85 });
    return s;
  }
  // decals: a fixed ring of quads reused round-robin
  const DECAL_MAX = 70;
  const decals = []; let decalI = 0;
  const decalMatHole = new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false, opacity: 0.95 });
  const decalMatBlood = new THREE.MeshBasicMaterial({ map: bloodTex, transparent: true, depthWrite: false, color: 0x8c0b10, opacity: 0.9 });
  for (let i = 0; i < DECAL_MAX; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), decalMatHole);
    m.visible = false; m.renderOrder = 3; scene.add(m); decals.push(m);
  }
  const _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 0, 1);
  function addDecal(p, n, size, blood) {
    const m = decals[decalI++ % DECAL_MAX];
    m.material = blood ? decalMatBlood : decalMatHole;
    m.position.copy(p).addScaledVector(n, 0.02);
    m.quaternion.setFromUnitVectors(_up, n);
    m.rotateZ(Math.random() * 6.28);
    m.scale.set(size, size, 1); m.visible = true;
  }
  function clearDecals() { for (const d of decals) d.visible = false; }
  function impact(p, n, kind) {
    addDecal(p, n, rnd(0.16, 0.26), false);
    const col = kind === 'crate' ? 0xc8a070 : kind === 'floor' ? 0xd8c08c : 0xd2b88a;
    for (let i = 0; i < 3; i++) spawnSprite(puffTex, p, col, rnd(0.18, 0.34), rnd(0.3, 0.55), n.clone().multiplyScalar(rnd(0.5, 1.6)).add(new THREE.Vector3(rnd(-0.7, 0.7), rnd(0, 1.1), rnd(-0.7, 0.7))), 1.6, 0.55);
    spawnSprite(puffTex, p, 0xfff0c0, 0.12, 0.07, null, 0, 0.9);
  }
  function blood(p, d) {
    for (let i = 0; i < 5; i++) spawnSprite(bloodTex, p, 0x9c0a10, rnd(0.1, 0.22), rnd(0.25, 0.5), new THREE.Vector3(rnd(-1, 1), rnd(-0.2, 1.4), rnd(-1, 1)).addScaledVector(d, 1.8), 0.8, 0.95);
    // blood splat on the ground below
    if (Math.random() < 0.6) addDecal(new THREE.Vector3(p.x + rnd(-0.3, 0.3), 0.02, p.z + rnd(-0.3, 0.3)), new THREE.Vector3(0, 1, 0), rnd(0.35, 0.7), true);
  }
  function explosion(p, big) {
    for (let i = 0; i < (big ? 26 : 16); i++) spawnSprite(puffTex, p, i % 3 ? 0xffa23c : 0xfff0b0, rnd(0.6, 1.6), rnd(0.35, 0.8), new THREE.Vector3(rnd(-1, 1), rnd(0, 1.3), rnd(-1, 1)).multiplyScalar(rnd(3, 9)), 3, 0.9);
    for (let i = 0; i < (big ? 20 : 12); i++) spawnSprite(puffTex, p, 0x4a4238, rnd(1, 2.4), rnd(0.9, 1.8), new THREE.Vector3(rnd(-1, 1), rnd(0.2, 1), rnd(-1, 1)).multiplyScalar(rnd(1.5, 4)), 3.5, 0.55);
    addDecal(new THREE.Vector3(p.x, 0.02, p.z), new THREE.Vector3(0, 1, 0), big ? 6 : 3, false);
  }
  // tracers: pooled line segments
  const TRACER_MAX = 24, tracers = [];
  const tracerMat = new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.75, fog: false });
  for (let i = 0; i < TRACER_MAX; i++) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    const l = new THREE.Line(g, tracerMat); l.visible = false; l.frustumCulled = false; scene.add(l); tracers.push({ l, t: 0 });
  }
  let tracerI = 0;
  function tracer(a, b, fromPlayer) {
    const o = tracers[tracerI++ % TRACER_MAX], pa = o.l.geometry.attributes.position;
    pa.setXYZ(0, a.x, a.y, a.z); pa.setXYZ(1, b.x, b.y, b.z); pa.needsUpdate = true;
    o.l.visible = true; o.t = fromPlayer ? 0.05 : 0.07;
  }
  // shells
  const SHELL_MAX = 14, shells = []; let shellI = 0;
  const shellGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.045, 6);
  const shellMat = new THREE.MeshLambertMaterial({ color: 0xc8a13c });
  for (let i = 0; i < SHELL_MAX; i++) { const m = new THREE.Mesh(shellGeo, shellMat); m.visible = false; scene.add(m); shells.push({ m, t: 0, v: new THREE.Vector3(), w: new THREE.Vector3() }); }
  function ejectShell() {
    const s = shells[shellI++ % SHELL_MAX];
    const p = muzzleWorld();
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const back = new THREE.Vector3(0, 0, 1).applyQuaternion(camera.quaternion);
    s.m.position.copy(p).addScaledVector(back, 0.45).addScaledVector(right, 0.04);
    s.v.copy(right).multiplyScalar(rnd(1.4, 2.6)).add(new THREE.Vector3(0, rnd(1.3, 2.1), 0)).addScaledVector(back, rnd(0.2, 0.8));
    s.w.set(rnd(-14, 14), rnd(-14, 14), rnd(-14, 14));
    s.t = 1.1; s.m.visible = true;
  }
  const nadeMats = {};
  function makeNade(kind) { // v4.0: frag (round, olive), flash (grey can), smoke (green can), molotov (bottle)
    kind = kind || 'he'; if (!nadeMats[kind]) nadeMats[kind] = new THREE.MeshLambertMaterial({ color: { he: 0x334728, flash: 0x8a8c90, smoke: 0x3a5a3a, molotov: 0x6a8a5a }[kind] || 0x334728 });
    const g = kind === 'he' ? new THREE.SphereGeometry(0.085, 8, 6) : kind === 'molotov' ? new THREE.CylinderGeometry(0.03, 0.04, 0.2, 6) : new THREE.CylinderGeometry(0.035, 0.035, 0.13, 8);
    const m = new THREE.Mesh(g, nadeMats[kind]); m.castShadow = true; scene.add(m); return m;
  }
  function removeObj(m) { scene.remove(m); }
  // v3.0 physical props (game.js moves them): cans, bottles, buckets, cardboard boxes. Geometry/materials shared.
  const dynG = {}, dynM = {};
  function makeDyn(kind) {
    if (!dynG.can) {
      dynG.can = new THREE.CylinderGeometry(0.033, 0.033, 0.12, 12); dynG.can.translate(0, 0.06, 0);
      const b = new THREE.CylinderGeometry(0.035, 0.038, 0.2, 10); b.translate(0, 0.1, 0); const n = new THREE.CylinderGeometry(0.012, 0.03, 0.09, 10); n.translate(0, 0.245, 0); dynG.bottle = mergeUV([b, n]);
      dynG.bucket = new THREE.CylinderGeometry(0.16, 0.12, 0.3, 14, 1, true); dynG.bucket.translate(0, 0.15, 0);
      dynG.box = new THREE.BoxGeometry(0.34, 0.26, 0.3); dynG.box.translate(0, 0.13, 0);
      dynM.can = new THREE.MeshStandardMaterial({ color: 0xc8202a, metalness: 0.7, roughness: 0.35, envMap: ENV });
      dynM.bottle = new THREE.MeshStandardMaterial({ color: 0x2f7a3a, metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.8, envMap: ENV, envMapIntensity: 1.4 });
      dynM.bucket = new THREE.MeshStandardMaterial({ color: 0x6a7480, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide, envMap: ENV });
      dynM.box = new THREE.MeshLambertMaterial({ color: 0xb08a5a });
    }
    if (!dynG[kind]) return null;
    const m = new THREE.Mesh(dynG[kind], dynM[kind]); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
  }

  // ---------- menu camera
  const menuPath = [[MW * 0.5, 22, MH * 0.5], [MW * 0.2, 14, MH * 0.3]];
  function menuCamera(t) {
    const a = t * 0.045;
    const r = 46 + Math.sin(t * 0.09) * 7;
    camera.position.set(MW / 2 + Math.cos(a) * r, 20 + Math.sin(t * 0.07) * 5, MH / 2 + Math.sin(a) * r * 0.85);
    camera.lookAt(MW / 2 + Math.cos(a + 1.6) * 8, 3, MH / 2 + Math.sin(a + 1.6) * 8);
    if (camera.fov !== 55) { camera.fov = 55; camera.updateProjectionMatrix(); }
  }

  // ---------- per-frame update
  const _v = new THREE.Vector3();
  function update(dt, realT, viewer) {
    // sway banners and lilies (cheap vertex wobble, only when near)
    for (const b of banners) {
      const pos = b.m.geometry.attributes.position, base = b.base;
      for (let i = 0; i < pos.count; i++) {
        const y = base[i * 3 + 1], f = (1.7 - y) / 3.4;
        pos.setX(i, base[i * 3] + Math.sin(realT * 1.7 + b.ph + y * 1.6) * 0.1 * f);
        pos.setZ(i, base[i * 3 + 2] + Math.cos(realT * 1.3 + b.ph + y) * 0.07 * f);
      }
      pos.needsUpdate = true;
    }
    // sprites
    for (let i = sprites.length - 1; i >= 0; i--) {
      const e = sprites[i]; e.t -= dt;
      if (e.t <= 0) { e.s.visible = false; sprPool.push(e.s); sprites.splice(i, 1); continue; }
      if (e.v) { e.v.y -= 5 * dt; e.s.position.addScaledVector(e.v, dt); }
      const k = e.t / e.life;
      e.s.material.opacity = e.op * k;
      if (e.grow) { const sc = e.s.scale.x + e.grow * dt; e.s.scale.set(sc, sc, 1); }
    }
    for (const o of tracers) if (o.t > 0) { o.t -= dt; if (o.t <= 0) o.l.visible = false; }
    for (const s of shells) {
      if (s.t <= 0) continue;
      s.t -= dt; if (s.t <= 0) { s.m.visible = false; continue; }
      s.v.y -= 16 * dt; s.m.position.addScaledVector(s.v, dt);
      s.m.rotation.x += s.w.x * dt; s.m.rotation.y += s.w.y * dt; s.m.rotation.z += s.w.z * dt;
      if (s.m.position.y < 0.02) { s.m.position.y = 0.02; s.v.y *= -0.3; s.v.x *= 0.6; s.v.z *= 0.6; s.w.multiplyScalar(0.5); }
    }
    sky.position.copy(camera.position); skyMat.uniforms.time.value = realT;
    updateFx(dt);
  }
  let frameN = 0, lastStats = null, shadowEvery = 2;
  function setShadowRate(n) { shadowEvery = n; }
  function render(showVM, dynamicShadows) {
    frameN++;
    // static world shadows once; moving actors refresh the shadow map every other frame
    if (shadowDirty > 0) { renderer.shadowMap.needsUpdate = true; shadowDirty--; }
    else if (dynamicShadows && shadowEvery > 0 && frameN % shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
    renderer.autoClear = true;
    const t0 = performance.now(), sh = renderer.shadowMap.needsUpdate;
    if (PS.lowres) renderer.setRenderTarget(ps2Target());
    renderer.render(scene, camera);
    lastStats = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ms: +(performance.now() - t0).toFixed(1), shadow: sh, ps2: PS.lowres };
    if (showVM) {
      renderer.autoClear = false; renderer.clearDepth();
      renderer.render(vmScene, vmCam);
      renderer.autoClear = true;
    }
    if (PS.lowres) { renderer.setRenderTarget(null); postMat.uniforms.tDiffuse.value = ps2rt.texture; renderer.render(postScene, postCam); }
  }
  function resize(w, h) { vmCam.aspect = w / h; vmCam.updateProjectionMatrix(); }

  // ---------- HUD art (kill-feed icons, status icons, title lily)
  const iconCache = {};
  function icon(id) {
    if (iconCache[id]) return iconCache[id];
    if (NEWIDS[id]) { const c4 = NEWIDS[id].cls, rep4 = { pistol: id === 'r8' ? 'deagle' : 'glock', smg: id === 'p90' ? 'mp9' : 'mp5', rifle: NEWIDS[id].scope ? 'sg553' : 'm4a1', sniper: 'awp', shotgun: 'pump', lmg: 'ak47', melee: 'knife', nade: 'he' }[c4] || 'skull'; iconCache[id] = icon(rep4); return iconCache[id]; }
    const c = cnv(96, 44), g = c.getContext('2d');
    g.clearRect(0, 0, 96, 44);
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
    const body = (x, y, w, h) => g.fillRect(x, y, w, h);
    if (id === 'hs') { // headshot: helmeted skull in a ring
      g.beginPath(); g.arc(22, 22, 15, 0, 7); g.strokeStyle = '#ff4d3d'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#ff4d3d'; g.beginPath(); g.arc(22, 20, 8, Math.PI, 0); g.fill(); g.fillRect(14, 20, 16, 8);
      g.clearRect(17, 18, 4, 5); g.clearRect(24, 18, 4, 5);
      g.strokeStyle = '#ff4d3d'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 22); g.lineTo(84, 22); g.stroke();
      g.beginPath(); g.moveTo(78, 16); g.lineTo(84, 22); g.lineTo(78, 28); g.stroke();
    } else if (id === 'knife') {
      g.beginPath(); g.moveTo(14, 30); g.lineTo(56, 12); g.lineTo(64, 18); g.lineTo(22, 34); g.closePath(); g.fill();
      g.fillRect(64, 16, 16, 6);
    } else if (id === 'he' || id === 'bomb') {
      g.beginPath(); g.arc(44, 26, 13, 0, 7); g.fill();
      g.fillRect(40, 8, 8, 8);
      if (id === 'bomb') { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(48, 10); g.quadraticCurveTo(62, 2, 70, 12); g.stroke(); }
    } else if (id === 'skull') {
      g.beginPath(); g.arc(48, 20, 13, Math.PI, 0); g.fill(); g.fillRect(35, 20, 26, 12);
      g.clearRect(39, 14, 7, 8); g.clearRect(50, 14, 7, 8);
    } else { // guns: silhouettes
      const long = ['ak47', 'm4a1', 'galil', 'famas', 'awp', 'mp5', 'sg553'].indexOf(id) >= 0;
      if (id === 'mac10' || id === 'mp9') {
        body(24, 17, 40, 11); body(14, 19, 12, 4); body(62, 20, 12, 4); body(40, 27, 8, 15); // receiver, stock stub, barrel, mag in grip
        if (id === 'mp9') { body(6, 17, 10, 10); body(58, 27, 5, 9); body(24, 13, 38, 4); } else { body(30, 14, 4, 4); }
      } else if (id === 'pump') {
        body(6, 18, 16, 11); body(20, 19, 34, 9); body(52, 19, 36, 5); body(40, 25, 18, 6); body(26, 27, 7, 9);
      } else if (id === 'awp') {
        body(8, 20, 76, 7); body(66, 16, 22, 11); body(28, 12, 26, 5); // scope
        body(20, 26, 10, 12); body(50, 24, 6, 9);
      } else if (long) {
        body(10, 20, 62, 8); body(6, 18, 12, 11);
        body(30, 27, 9, 14); // mag
        body(48, 27, 7, 10);
        body(66, 18, 20, 7);
        if (id === 'mp5') { g.clearRect(70, 18, 18, 8); body(66, 20, 10, 5); }
        if (id === 'sg553') { body(30, 11, 24, 6); body(34, 15, 4, 4); body(46, 15, 4, 4); }
        body(16, 15, 10, 5);
      } else { // pistols
        body(26, 18, 44, 8); body(44, 26, 9, 14); body(62, 24, 6, 6);
        if (id === 'usp') body(70, 19, 16, 6);
        if (id === 'deagle') { body(26, 15, 36, 4); }
      }
    }
    iconCache[id] = c.toDataURL('image/png');
    return iconCache[id];
  }
  function drawHudIcon(canvas, kind) {
    const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,186,36,.95)';
    if (kind === 'health') { const t = 13; g.fillRect(w / 2 - t / 2, 8, t, h - 16); g.fillRect(8, h / 2 - t / 2, w - 16, t); }
    else { g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 8, 14); g.lineTo(w - 8, h / 2); g.quadraticCurveTo(w - 8, h - 8, w / 2, h - 5); g.quadraticCurveTo(8, h - 8, 8, h / 2); g.lineTo(8, 14); g.closePath(); g.fill(); }
  }
  function drawLily(canvas) {
    const g = canvas.getContext('2d'), W2 = canvas.width, H2 = canvas.height;
    g.clearRect(0, 0, W2, H2);
    const gl = g.createRadialGradient(W2 * 0.55, H2 * 0.38, 10, W2 * 0.55, H2 * 0.38, W2 * 0.62);
    gl.addColorStop(0, 'rgba(200,16,44,.42)'); gl.addColorStop(0.45, 'rgba(120,6,24,.16)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fillRect(0, 0, W2, H2);
    let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // one recurved petal: narrow, wavy, curling back at the tip
    function petal(x, y, ang, L, wdt, curl, col) {
      const N = 22, left = [], right = [];
      let px = x, py = y, a = ang;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const w = wdt * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.6) * (1 - 0.45 * t) * (1 + 0.18 * Math.sin(t * 25));
        const nx = -Math.sin(a), ny = Math.cos(a);
        left.push([px + nx * w, py + ny * w]); right.push([px - nx * w, py - ny * w]);
        px += Math.cos(a) * L / N; py += Math.sin(a) * L / N;
        a += curl * t * t * 0.2;
      }
      const gr = g.createLinearGradient(x, y, px, py); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      g.fillStyle = gr; g.beginPath(); g.moveTo(left[0][0], left[0][1]);
      for (const p of left) g.lineTo(p[0], p[1]); for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(110,0,16,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
      let qx = x, qy = y, qa = ang; for (let i = 0; i <= N; i++) { const t = i / N; qx += Math.cos(qa) * L / N; qy += Math.sin(qa) * L / N; qa += curl * t * t * 0.2; g.lineTo(qx, qy); } g.stroke();
    }
    // long stamens sweeping up and outward with small anthers
    function stamen(x, y, ang, L, bend, alpha) {
      g.strokeStyle = `rgba(232,40,60,${alpha})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, y); let px = x, py = y, a = ang;
      for (let i = 0; i < 24; i++) { px += Math.cos(a) * L / 24; py += Math.sin(a) * L / 24; a += bend / 24; g.lineTo(px, py); }
      g.stroke();
      g.fillStyle = `rgba(255,196,120,${alpha})`; g.beginPath(); g.ellipse(px, py, 3.2, 1.8, a, 0, 7); g.fill();
    }
    function head(cx, cy, size, alpha) {
      g.save(); g.globalAlpha = alpha;
      const florets = 7;
      for (let f = 0; f < florets; f++) {
        const fa = -Math.PI / 2 + (f - (florets - 1) / 2) * 0.48 + (R() - 0.5) * 0.2;
        const bx = cx + Math.cos(fa) * size * 0.08, by = cy + Math.sin(fa) * size * 0.08;
        for (let s = 0; s < 6; s++) stamen(bx, by, fa + (s - 2.5) * 0.16, size * (0.95 + R() * 0.3), -Math.sign(Math.cos(fa) + 0.001) * 0.9 * (0.5 + R() * 0.5), 0.9);
        for (let p = 0; p < 6; p++) {
          const pa = fa + (p - 2.5) * 0.42 + (R() - 0.5) * 0.15, curl = (p < 3 ? -1 : 1) * (2.6 + R());
          petal(bx, by, pa, size * (0.42 + R() * 0.12), size * 0.035, curl, ['#b00a22', p % 2 ? '#ff2a3e' : '#e0142e']);
        }
      }
      g.fillStyle = '#7a0614'; g.beginPath(); g.arc(cx, cy, size * 0.05, 0, 7); g.fill();
      g.restore();
    }
    const heads = [[W2 * 0.55, H2 * 0.34, W2 * 0.30, 1], [W2 * 0.24, H2 * 0.58, W2 * 0.19, 0.75], [W2 * 0.82, H2 * 0.62, W2 * 0.16, 0.6]];
    g.lineCap = 'round';
    for (const [x, y, sz, al] of heads) { // stems
      const sg = g.createLinearGradient(0, y, 0, H2); sg.addColorStop(0, `rgba(60,110,50,${0.85 * al})`); sg.addColorStop(1, 'rgba(30,60,26,0)');
      g.strokeStyle = sg; g.lineWidth = sz * 0.03; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + sz * 0.1, y + (H2 - y) * 0.4, x - sz * 0.15, y + (H2 - y) * 0.7, x - sz * 0.05, H2); g.stroke();
    }
    for (let i = heads.length - 1; i >= 0; i--) head(...heads[i]);
    // drifting petals
    for (let i = 0; i < 9; i++) petal(R() * W2, H2 * (0.65 + R() * 0.3), R() * 6.28, 26 + R() * 16, 4, 2.5, ['rgba(176,10,34,.6)', 'rgba(255,40,60,.5)']);
  }
  // =====================================================================================================================
  // v4.0: PS2-era look, operators built from the creator, parametric guns and attachments, sparks, smoke, fire, previews
  // =====================================================================================================================
  // ---------- PS2 post-process: render into a ~480-line target, upscale with nearest sampling, ordered dither to 15-bit colour
  const PS = { lowres: !!(ctx.ps2 && ctx.ps2.lowres), dither: !(ctx.ps2 && ctx.ps2.dither === false), lines: 480 };
  let ps2rt = null;
  const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(640, 480) }, dith: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float dith; varying vec2 vUv;
      float bayer(vec2 p){ vec2 q = mod(p, 4.0); float x = q.x, y = q.y, v;
        if (y < 1.0) v = x < 1.0 ? 0.0 : x < 2.0 ? 8.0 : x < 3.0 ? 2.0 : 10.0;
        else if (y < 2.0) v = x < 1.0 ? 12.0 : x < 2.0 ? 4.0 : x < 3.0 ? 14.0 : 6.0;
        else if (y < 3.0) v = x < 1.0 ? 3.0 : x < 2.0 ? 11.0 : x < 3.0 ? 1.0 : 9.0;
        else v = x < 1.0 ? 15.0 : x < 2.0 ? 7.0 : x < 3.0 ? 13.0 : 5.0;
        return (v + 0.5) / 16.0; }
      void main(){
        gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if (dith > 0.5) { vec2 px = floor(vUv * res); gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb, 0.0, 1.0) * 31.0 + bayer(px)) / 31.0; }
      }`,
    depthTest: false, depthWrite: false
  });
  { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); q.frustumCulled = false; postScene.add(q); }
  const _dbs = new THREE.Vector2();
  function ps2Target() {
    renderer.getDrawingBufferSize(_dbs);
    const h = Math.max(120, Math.min(PS.lines, _dbs.y)), w = Math.max(160, Math.round(h * _dbs.x / Math.max(1, _dbs.y)));
    if (!ps2rt || ps2rt.width !== w || ps2rt.height !== h) {
      if (ps2rt) ps2rt.dispose();
      const half = renderer.capabilities.isWebGL2;
      ps2rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: true });
      postMat.uniforms.res.value.set(w, h);
    }
    return ps2rt;
  }
  function setPS2(o) {
    if (o.lowres != null) PS.lowres = !!o.lowres; if (o.dither != null) PS.dither = !!o.dither;
    if (o.nearest != null) { TEXMODE.nearest = !!o.nearest; for (const t of TEXREG) { applyFilter(THREE, t); t.needsUpdate = true; } }
    postMat.uniforms.dith.value = PS.dither ? 1 : 0;
  }
  postMat.uniforms.dith.value = PS.dither ? 1 : 0;
  // shadows on/off (materials recompile once)
  function setShadows(on) {
    on = !!on; if (renderer.shadowMap.enabled === on) return; renderer.shadowMap.enabled = on; sun.castShadow = on;
    scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) m.needsUpdate = true; });
    shadowDirty = 2;
  }
  // per-map fog, sun, sky and fill (the baked-light feel comes from vertex AO, the fog and these tints)
  const LIGHT0 = { fog: [scene.fog.color.getHex(), scene.fog.near, scene.fog.far], sun: [sun.color.getHex(), sun.intensity], hemi: [hemi.color.getHex(), hemi.groundColor.getHex(), hemi.intensity],
    sky: [skyMat.uniforms.top.value.getHex(), skyMat.uniforms.mid.value.getHex(), skyMat.uniforms.hor.value.getHex()], amb: [amb.color.getHex(), amb.intensity],
    sunCol: skyMat.uniforms.sunCol.value.getHex(), exp: renderer.toneMappingExposure };
  const VM0 = [vmHemi.intensity, vmRim.intensity, vmSun.intensity];
  function applyLight(th) {
    const f = th.fog || LIGHT0.fog, s = th.sun || LIGHT0.sun, h = th.hemi || LIGHT0.hemi, k = th.sky || LIGHT0.sky;
    scene.fog.color.set(f[0]); scene.fog.near = f[1]; scene.fog.far = f[2];
    sun.color.set(s[0]); sun.intensity = s[1]; hemi.color.set(h[0]); hemi.groundColor.set(h[1]); hemi.intensity = h[2];
    skyMat.uniforms.top.value.set(k[0]); skyMat.uniforms.mid.value.set(k[1]); skyMat.uniforms.hor.value.set(k[2]);
    // v4.0: night/mood extras (ambient, sky sun glow, cloud brightness, stars, viewmodel light, exposure); maps without them keep the defaults
    const a = th.amb || LIGHT0.amb; amb.color.set(a[0]); amb.intensity = a[1];
    skyMat.uniforms.sunCol.value.set(th.sunCol != null ? th.sunCol : LIGHT0.sunCol); skyMat.uniforms.cloud.value = th.cloud != null ? th.cloud : 1; skyMat.uniforms.stars.value = th.stars || 0;
    const v = th.vm != null ? th.vm : 1; vmHemi.intensity = VM0[0] * v; vmRim.intensity = VM0[1] * v; vmSun.intensity = VM0[2] * v;
    renderer.toneMappingExposure = th.exp != null ? th.exp : LIGHT0.exp; shadowDirty = 2;
  }
  // v4.0: a mission can override the map's light (Kurogane Night); null puts the map's own theme back
  function setLight(over) { applyLight(over ? Object.assign({}, curTh, over) : curTh); }

  // ---------- operator models (PS2-style low poly: shaped torso, face, hands, hair, gear; one material, vertex colours)
  const clothTex = (() => {
    const c = cnv(64), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2) { const v = 205 + Math.floor(Math.random() * 50) - ((x + y) % 4 ? 0 : 14); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 10, 10); // flat corner for skin, lenses and metal
    const t = makeTex(THREE, c, 1, 1, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const opMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: clothTex });
  // merge parts [{geo, color, flat}] -> one geometry with colours and box-projected UVs; flat parts sample the plain corner
  function mergeP(parts) {
    const counts = parts.map((p) => { if (p.geo.index) { const ng = p.geo.toNonIndexed(); p.geo.dispose(); p.geo = ng; } if (!p.geo.attributes.normal) p.geo.computeVertexNormals(); return p.geo.attributes.position.count; });
    const out = projUV(merge(parts.map((p) => ({ geo: p.geo, color: p.color })), true), 5.5);
    const uv = out.attributes.uv; let o = 0;
    parts.forEach((p, i) => { if (p.flat) for (let k = 0; k < counts[i]; k++) uv.setXY(o + k, 0.03, 0.97); o += counts[i]; });
    return out;
  }
  const lowSph = (r, w, h) => new THREE.SphereGeometry(r, w || 8, h || 6);
  const lowCyl = (r0, r1, h, s) => new THREE.CylinderGeometry(r0, r1, h, s || 8);
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const mixC = (a, b, t) => { const c1 = new THREE.Color(a), c2 = new THREE.Color(b); return c1.lerp(c2, t).getHex(); };
  const shade = (c, f) => new THREE.Color(c).multiplyScalar(f).getHex();
  const TEAMBAND = { T: 0xd01426, CT: 0x2f86e8 };
  const EMBLEM = { sun: 0xd8141e, blades: 0xc8c8c0, lily: 0xe01830, fox: 0xf0a030 };
  function defaultApp(team) { const l = OPS ? OPS.bySide(team) : []; return l.length ? l[Math.floor(Math.random() * l.length)] : null; }
  function appKey(a, team) { return team + '|' + JSON.stringify([a.faction, a.frame, a.build, a.skin, a.face, a.hair, a.hairColor, a.beard, a.scar, a.gear, a.col]); }
  const opGeoCache = {}; let opGeoN = 0;
  function opGeos(app, team) {
    const key = appKey(app, team); if (opGeoCache[key]) return opGeoCache[key];
    if (++opGeoN > 48) { for (const k in opGeoCache) { const B = opGeoCache[k]; for (const g in B) if (B[g] && B[g].dispose) B[g].dispose(); delete opGeoCache[k]; } opGeoN = 1; }
    const O = OPS.OPT, F = OPS.FACTIONS[app.faction] || OPS.FACTIONS.sat, fem = app.frame === 'f';
    const skin = O.skin[app.skin] || O.skin[2], hairC = O.hairColor[app.hairColor] || O.hairColor[0];
    const cTop = O.colors[app.col[0]], cPants = O.colors[app.col[1]], cGear = O.colors[app.col[2]], cAcc = O.colors[app.col[3]];
    const G = app.gear, band = TEAMBAND[team] || F.color;
    const P = (geo, color, p, r, s, flat) => ({ geo: xf(geo, p, r, s), color, flat: !!flat });
    const build = app.build, belly = build === 'heavy' ? 0.04 : build === 'stocky' ? 0.022 : 0, vsh = build === 'athletic' ? 1.06 : build === 'lean' ? 0.94 : 1;
    const shW = (fem ? 0.88 : 1) * vsh, hipW = fem ? 1.06 : 1;
    // ---- torso (hips space)
    const T = [];
    const topC = G.top === 'ghillie' ? 0x4a5a2a : cTop;
    T.push(P(loft([[-0.09, 0.13 * hipW, 0.1, 0], [0.0, 0.162 * hipW, 0.114 + belly * 0.4, -belly * 0.4], [0.12, 0.152, 0.108 + belly, -belly], [0.26, 0.158 * (0.9 + 0.1 * shW), 0.11 + belly * 0.6, -belly * 0.5],
      [0.4, 0.18 * shW, 0.12, -0.006], [0.52, 0.18 * shW, 0.114, 0], [0.6, 0.08, 0.072, 0.008]], 8, 2.2), topC));
    T.push(P(lowSph(0.068), topC, [-0.19 * shW, 0.51, 0], null, [1.1, 0.95, 1.05])); T.push(P(lowSph(0.068), topC, [0.19 * shW, 0.51, 0], null, [1.1, 0.95, 1.05]));
    if (fem) { T.push(P(lowSph(0.06), topC, [-0.065, 0.39, -0.1], null, [1, 0.85, 0.75])); T.push(P(lowSph(0.06), topC, [0.065, 0.39, -0.1], null, [1, 0.85, 0.75])); }
    T.push(P(loft([[0.56, 0.064, 0.064, 0.01], [0.72, 0.055, 0.056, 0.02]], 8), G.top === 'turtle' ? cTop : skin, null, null, null, G.top !== 'turtle'));
    T.push(P(loft([[-0.12, 0.158 * hipW, 0.108], [0.06, 0.166 * hipW, 0.118 + belly * 0.3]], 8, 2.4), cPants)); // seat / pelvis in trousers
    T.push(P(loft([[0.05, 0.168 * hipW, 0.12 + belly * 0.3], [0.1, 0.168 * hipW, 0.12 + belly * 0.3]], 8, 2.4), 0x2a2420)); // belt
    T.push(P(bx(0.06, 0.04, 0.02), 0x9a9a90, [0, 0.075, -0.125 - belly * 0.3], null, null, true));
    if (G.top === 'hoodie') { T.push(P(lowSph(0.11, 8, 5), cTop, [0, 0.6, 0.07], null, [1.1, 0.6, 0.8])); T.push(P(bx(0.2, 0.08, 0.03), shade(cTop, 0.85), [0, 0.2, -0.12 - belly])); }
    if (G.top === 'jacket') { T.push(P(lowCyl(0.09, 0.1, 0.06, 8), shade(cTop, 0.9), [0, 0.6, 0.005])); T.push(P(bx(0.01, 0.42, 0.012), shade(cTop, 0.6), [0, 0.32, -0.124 - belly * 0.5])); }
    if (G.top === 'haori') { T.push(P(loft([[-0.32, 0.2, 0.16], [-0.08, 0.175, 0.13], [0.1, 0.17, 0.125]], 8, 2), cTop)); T.push(P(bx(0.02, 0.5, 0.012), cAcc, [-0.06, 0.32, -0.125])); T.push(P(bx(0.02, 0.5, 0.012), cAcc, [0.06, 0.32, -0.125])); }
    if (G.top === 'ghillie') for (let i = 0; i < 14; i++) T.push(P(bx(0.08, 0.05, 0.03), i % 2 ? 0x5a6a30 : 0x3a4a22, [Math.sin(i * 2.1) * 0.16, 0.1 + (i % 7) * 0.07, Math.cos(i * 2.1) * 0.12], [i, i * 0.5, 0]));
    // vest
    const vC = cGear, vD = shade(cGear, 0.75);
    if (G.vest === 'rig') { T.push(P(bx(0.26, 0.1, 0.05), vC, [0, 0.27, -0.13 - belly])); for (const x of [-0.08, 0, 0.08]) T.push(P(bx(0.065, 0.1, 0.05), vD, [x, 0.3, -0.16 - belly])); T.push(P(bx(0.05, 0.03, 0.3), vC, [-0.11, 0.48, 0], [0, 0, -0.2])); T.push(P(bx(0.05, 0.03, 0.3), vC, [0.11, 0.48, 0], [0, 0, 0.2])); }
    if (G.vest === 'soft') T.push(P(loft([[0.1, 0.17, 0.122 + belly], [0.3, 0.172, 0.124 + belly * 0.6], [0.5, 0.17 * shW, 0.118]], 8, 2.5), vC));
    if (G.vest === 'plate' || G.vest === 'heavy') {
      const hv = G.vest === 'heavy' ? 1.18 : 1;
      T.push(P(loft([[0.12, 0.176 * hv, 0.125 + belly], [0.28, 0.178 * hv, 0.126 + belly * 0.6]], 8, 2.6), vC)); // cummerbund
      T.push(P(bx(0.3 * hv, 0.3, 0.05 * hv), vC, [0, 0.36, -0.14 - belly * 0.5], [-0.05, 0, 0])); T.push(P(bx(0.31 * hv, 0.32, 0.05 * hv), vC, [0, 0.35, 0.135], [0.04, 0, 0]));
      for (const x of [-0.085, 0, 0.085]) T.push(P(bx(0.07, 0.11, 0.05), vD, [x, 0.27, -0.18 - belly * 0.5], [-0.05, 0, 0]));
      T.push(P(bx(0.07, 0.03, 0.2), vC, [-0.12, 0.545, 0], [0, 0, -0.22])); T.push(P(bx(0.07, 0.03, 0.2), vC, [0.12, 0.545, 0], [0, 0, 0.22]));
      if (G.vest === 'heavy') { T.push(P(lowCyl(0.1, 0.12, 0.08, 8), vC, [0, 0.6, 0])); T.push(P(lowSph(0.09, 8, 5), vD, [-0.22, 0.53, 0], null, [1.2, 0.7, 1.1])); T.push(P(lowSph(0.09, 8, 5), vD, [0.22, 0.53, 0], null, [1.2, 0.7, 1.1])); T.push(P(bx(0.28, 0.14, 0.05), vC, [0, 0.0, -0.15 - belly], [0.1, 0, 0])); }
    }
    // faction insignia on the chest and the back (shape per faction)
    const ez = G.vest === 'plate' || G.vest === 'heavy' ? -0.17 - belly * 0.5 : G.vest === 'soft' ? -0.13 - belly * 0.6 : -0.125 - belly * 0.6, ec = EMBLEM[F.insignia];
    const emblem = (y, z, back) => { const s = back ? -1 : 1, out = [];
      if (F.insignia === 'sun') out.push(P(lowCyl(0.028, 0.028, 0.008, 10), ec, [0.07 * s, y, z], [Math.PI / 2, 0, 0], null, true));
      else if (F.insignia === 'blades') { out.push(P(bx(0.07, 0.008, 0.008), ec, [0.07 * s, y, z], [0, 0, 0.7], null, true)); out.push(P(bx(0.07, 0.008, 0.008), ec, [0.07 * s, y, z], [0, 0, -0.7], null, true)); }
      else if (F.insignia === 'lily') for (let i = 0; i < 5; i++) out.push(P(bx(0.008, 0.035, 0.006), ec, [0.07 * s + Math.sin(i * 1.26) * 0.014, y + Math.cos(i * 1.26) * 0.014, z], [0, 0, -i * 1.26], null, true));
      else out.push(P(new THREE.ConeGeometry(0.026, 0.04, 3), ec, [0.07 * s, y, z], [Math.PI, 0, 0], null, true));
      return out; };
    T.push(...emblem(0.44, ez - 0.004, false));
    if (G.vest === 'plate' || G.vest === 'heavy') T.push(...emblem(0.42, 0.163, true).map((p) => p));
    // backpacks
    if (G.backpack === 'pack') { T.push(P(bx(0.28, 0.36, 0.14), cGear, [0, 0.34, 0.23])); T.push(P(bx(0.29, 0.08, 0.15), vD, [0, 0.53, 0.232], [0.1, 0, 0])); }
    if (G.backpack === 'radio') { T.push(P(bx(0.18, 0.26, 0.1), 0x23262a, [0, 0.36, 0.2])); T.push(P(lowCyl(0.004, 0.006, 0.42, 4), 0x111111, [0.06, 0.66, 0.21], [0.12, 0, 0], null, true)); }
    if (G.backpack === 'sling') { T.push(P(bx(0.06, 0.58, 0.02), vD, [0, 0.3, -0.12 - belly], [0, 0, 0.75])); T.push(P(bx(0.22, 0.16, 0.08), cGear, [0.1, 0.12, 0.16], [0, 0, 0.3])); }
    if (G.backpack === 'sword') { T.push(P(bx(0.035, 0.75, 0.025), 0x1a1210, [0.02, 0.38, 0.16], [0, 0, 0.6])); T.push(P(bx(0.03, 0.2, 0.03), 0x6a1a1a, [-0.21, 0.73, 0.17], [0, 0, 0.6])); T.push(P(lowCyl(0.035, 0.035, 0.01, 8), 0x8a7a4a, [-0.15, 0.64, 0.17], [0, 0, 0.6 + Math.PI / 2], null, true)); }
    if (G.backpack === 'medic') { T.push(P(bx(0.26, 0.28, 0.12), 0xd8d4cc, [0, 0.32, 0.21])); T.push(P(bx(0.1, 0.03, 0.01), 0xc81020, [0, 0.33, 0.272], null, null, true)); T.push(P(bx(0.03, 0.1, 0.01), 0xc81020, [0, 0.33, 0.272], null, null, true)); }
    const torso = mergeP(T);
    // ---- head (head space, origin 0.78 above the hips)
    const fp = app.face | 0, sq = fp === 1 ? 1.12 : fp === 2 ? 0.9 : fp === 3 ? 1.06 : 1, nose = fp === 4 ? 1.5 : fp === 6 ? 0.8 : 1, brow = fp === 5 ? 1.6 : 1, young = fp === 6;
    const H = [];
    H.push(P(lowSph(0.1, 10, 8), skin, [0, 0.01, 0.005], null, [0.92 * (fem ? 0.95 : 1), 1.12, 1.04], true));
    H.push(P(loft([[-0.095, 0.045 * sq, 0.045, -0.035], [-0.065, 0.07 * sq, 0.068, -0.02], [-0.02, 0.085 * (fem ? 0.95 : 1), 0.085, -0.01], [0.0, 0.088, 0.09, 0]], 8), skin, null, null, null, true)); // jaw
    H.push(P(lowSph(0.019, 6, 5), shade(skin, 0.97), [0, -0.012, -0.098], [0.25, 0, 0], [0.8, 1.15 + 0.15 * (nose - 1), 0.9 * nose], true)); // nose
    H.push(P(lowSph(0.022, 6, 4), skin, [-0.094, 0, 0.01], null, [0.45, 1, 0.8], true)); H.push(P(lowSph(0.022, 6, 4), skin, [0.094, 0, 0.01], null, [0.45, 1, 0.8], true)); // ears
    H.push(P(bx(0.1, 0.018 * brow, 0.03), shade(skin, 0.92), [0, 0.032, -0.086], null, null, true)); // brow ridge
    const ey = 0.016, es = young ? 1.25 : 1;
    for (const s of [-1, 1]) {
      H.push(P(bx(0.024 * es, 0.012 * es, 0.006), 0xf2ece2, [s * 0.033, ey, -0.094], null, null, true));
      H.push(P(bx(0.01 * es, 0.01 * es, 0.004), 0x2a1a10, [s * 0.033, ey, -0.098], null, null, true));
      H.push(P(bx(0.032, 0.007 * (fp === 5 ? 1.6 : 1), 0.008), hairC, [s * 0.034, ey + 0.02, -0.096], [0, 0, s * (fp === 7 ? -0.15 : -0.08)], null, true));
    }
    H.push(P(bx(0.034, 0.006, 0.006), shade(skin, 0.55), [0, -0.05, -0.093], null, null, true)); // mouth
    if (fp === 7) { H.push(P(bx(0.02, 0.003, 0.004), shade(skin, 0.7), [-0.05, 0.0, -0.088], [0, 0, 0.3], null, true)); H.push(P(bx(0.02, 0.003, 0.004), shade(skin, 0.7), [0.05, 0.0, -0.088], [0, 0, -0.3], null, true)); }
    // scars
    const scarC = mixC(skin, 0xd88a8a, 0.55);
    if (app.scar === 'cheek') H.push(P(bx(0.004, 0.04, 0.004), scarC, [0.055, -0.025, -0.084], [0, 0, 0.5], null, true));
    if (app.scar === 'eye') H.push(P(bx(0.004, 0.06, 0.004), scarC, [-0.033, 0.016, -0.1], [0, 0, 0.12], null, true));
    if (app.scar === 'brow') H.push(P(bx(0.05, 0.004, 0.004), scarC, [0.01, 0.06, -0.09], [0, 0, 0.2], null, true));
    if (app.scar === 'nose') H.push(P(bx(0.05, 0.005, 0.004), scarC, [0, 0.0, -0.108], [0, 0, -0.15], null, true));
    if (app.scar === 'burn') H.push(P(bx(0.04, 0.05, 0.004), mixC(skin, 0xc87070, 0.4), [-0.055, -0.02, -0.08], [0, 0.5, 0], null, true));
    // beard
    const bc = hairC;
    if (app.beard === 'stubble') H.push(P(new THREE.SphereGeometry(0.091, 8, 4, 0, Math.PI * 2, Math.PI / 2 + 0.3, Math.PI / 2 - 0.3), mixC(skin, bc, 0.45), [0, -0.01, 0], null, [0.97, 1.12, 1.06], true));
    if (app.beard === 'mustache' || app.beard === 'goatee') H.push(P(bx(0.05, 0.012, 0.012), bc, [0, -0.036, -0.096], null, null, true));
    if (app.beard === 'goatee') H.push(P(bx(0.03, 0.035, 0.015), bc, [0, -0.08, -0.08], [0.25, 0, 0], null, true));
    if (app.beard === 'full' || app.beard === 'long') H.push(P(new THREE.SphereGeometry(0.096, 8, 4, 0, Math.PI * 2, Math.PI / 2 + 0.15, Math.PI / 2 - 0.15), bc, [0, -0.012, -0.004], null, [0.98, 1.15, 1.08], true));
    if (app.beard === 'long') H.push(P(bx(0.06, 0.09, 0.03), bc, [0, -0.13, -0.065], [0.2, 0, 0], null, true));
    if (app.beard === 'chin') H.push(P(new THREE.TorusGeometry(0.08, 0.006, 3, 10, Math.PI), bc, [0, -0.035, -0.01], [Math.PI / 2 + 0.3, 0, Math.PI], [1, 1.05, 1], true));
    // hair (hidden under full helmets except what hangs out the back)
    const cover = ['cap', 'beanie', 'boonie', 'fast', 'mich', 'riot', 'kabuto', 'oni', 'bandana'].indexOf(G.helmet) >= 0;
    const hs = app.hair;
    if (!cover && hs !== 'bald') {
      const shell = (r, cut) => new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, cut);
      if (hs === 'buzz') H.push(P(shell(0.103, 1.6), mixC(skin, hairC, 0.7), [0, 0.012, 0.008], null, [0.94, 1.12, 1.06], true));
      else if (hs === 'mohawk') { H.push(P(shell(0.102, 1.5), mixC(skin, hairC, 0.5), [0, 0.012, 0.008], null, [0.94, 1.12, 1.06], true)); for (let i = 0; i < 5; i++) H.push(P(bx(0.025, 0.06, 0.04), hairC, [0, 0.11 - Math.abs(i - 2) * 0.01, -0.06 + i * 0.035], [(i - 2) * 0.35, 0, 0])); }
      else if (hs === 'spiky') { H.push(P(shell(0.106, 1.6), hairC, [0, 0.015, 0.008], null, [0.95, 1.12, 1.06])); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; H.push(P(new THREE.ConeGeometry(0.02, 0.06, 4), hairC, [Math.cos(a) * 0.06, 0.1, Math.sin(a) * 0.06 + 0.01], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6])); } }
      else {
        H.push(P(shell(0.108, hs === 'bob' || hs === 'long' ? 2.0 : 1.75), hairC, [0, 0.016, 0.012], null, [0.96, 1.12, 1.07]));
        if (hs === 'short' || hs === 'slick' || hs === 'pony' || hs === 'topknot') H.push(P(bx(0.15, 0.03, 0.03), hairC, [0, 0.085, -0.08], [hs === 'slick' ? 0.5 : 0.2, 0, 0]));
        if (hs === 'slick') H.push(P(lowSph(0.08, 8, 5), hairC, [0, 0.04, 0.06], null, [1.1, 0.9, 0.9]));
        if (hs === 'bob') { H.push(P(bx(0.03, 0.1, 0.1), hairC, [-0.095, -0.03, 0.0])); H.push(P(bx(0.03, 0.1, 0.1), hairC, [0.095, -0.03, 0.0])); H.push(P(bx(0.17, 0.1, 0.04), hairC, [0, -0.02, 0.08])); }
      }
    }
    if (hs === 'topknot' && (!cover || G.helmet === 'bandana')) H.push(P(lowSph(0.03, 6, 5), hairC, [0, 0.13, 0.03], null, [1, 1.3, 1]));
    if (hs === 'pony' && G.helmet !== 'kabuto' && G.helmet !== 'oni') H.push(P(new THREE.CapsuleGeometry(0.022, 0.12, 2, 6), hairC, [0, -0.04, 0.12], [0.5, 0, 0]));
    if (hs === 'long' && G.helmet !== 'kabuto' && G.helmet !== 'oni') H.push(P(bx(0.15, 0.22, 0.04), hairC, [0, -0.08, 0.085], [0.1, 0, 0]));
    // headwear
    const hc = cGear, hd = shade(cGear, 0.7);
    const dome = (r, cut, c, p, s) => P(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, cut), c, p || [0, 0.03, 0.006], null, s || [0.97, 1.0, 1.06]);
    if (G.helmet === 'cap') { H.push(dome(0.108, Math.PI / 2, cTop)); H.push(P(bx(0.13, 0.012, 0.09), cTop, [0, 0.035, -0.12], [0.18, 0, 0])); }
    if (G.helmet === 'beanie') H.push(dome(0.112, Math.PI / 2 + 0.3, hc, [0, 0.02, 0.006], [0.98, 1.15, 1.06]));
    if (G.helmet === 'hachimaki') { H.push(P(new THREE.TorusGeometry(0.1, 0.012, 4, 12), 0xeeeae2, [0, 0.05, 0.004], [Math.PI / 2, 0, 0], [0.97, 1.08, 1], true)); H.push(P(lowCyl(0.016, 0.016, 0.004, 8), 0xd01020, [0, 0.05, -0.108], [Math.PI / 2, 0, 0], null, true)); H.push(P(bx(0.02, 0.07, 0.01), 0xeeeae2, [0.02, 0.02, 0.11], [0.3, 0, 0.3], null, true)); }
    if (G.helmet === 'bandana') { H.push(dome(0.11, Math.PI / 2 + 0.1, hc)); H.push(P(bx(0.04, 0.06, 0.02), hc, [0, 0.0, 0.11], [0.4, 0, 0])); }
    if (G.helmet === 'boonie') { H.push(dome(0.11, Math.PI / 2, hc)); H.push(P(lowCyl(0.17, 0.17, 0.01, 10), hc, [0, 0.035, 0.005])); }
    if (G.helmet === 'fast' || G.helmet === 'mich' || G.helmet === 'riot') {
      H.push(dome(0.124, G.helmet === 'mich' ? 1.55 : 1.35, hc, [0, 0.045, 0.012], [0.98, 0.92, 1.06]));
      if (G.helmet === 'fast') { H.push(P(bx(0.016, 0.03, 0.12), hd, [-0.124, 0.05, 0.01])); H.push(P(bx(0.016, 0.03, 0.12), hd, [0.124, 0.05, 0.01])); H.push(P(bx(0.05, 0.035, 0.025), 0x1a1c20, [0, 0.11, -0.12], [-0.4, 0, 0])); }
      if (G.helmet === 'riot') H.push(P(new THREE.SphereGeometry(0.128, 10, 5, -Math.PI * 0.85, Math.PI * 0.7, Math.PI / 2 - 0.3, 0.75), 0x1a2028, [0, 0.03, 0.01], [0, Math.PI, 0], [0.98, 1.05, 1.06], true));
      H.push(P(new THREE.TorusGeometry(0.06, 0.004, 3, 10, Math.PI), 0x15171a, [0, -0.07, -0.005], [0, Math.PI / 2, Math.PI], null, true));
    }
    if (G.helmet === 'kabuto' || G.helmet === 'oni') {
      H.push(dome(0.126, Math.PI / 2, 0x1a1414, [0, 0.04, 0.008], [1, 0.95, 1.06]));
      H.push(P(new THREE.CylinderGeometry(0.15, 0.2, 0.08, 10, 1, true), F.color, [0, -0.0, 0.03], null, [1, 1, 1])); // shikoro neck guard
      if (G.helmet === 'kabuto') { H.push(P(bx(0.012, 0.09, 0.006), 0xd8b040, [-0.04, 0.15, -0.115], [0, 0, 0.5], null, true)); H.push(P(bx(0.012, 0.09, 0.006), 0xd8b040, [0.04, 0.15, -0.115], [0, 0, -0.5], null, true)); H.push(P(lowCyl(0.018, 0.018, 0.006, 8), 0xd8b040, [0, 0.1, -0.12], [Math.PI / 2, 0, 0], null, true)); }
      else { H.push(P(new THREE.SphereGeometry(0.095, 10, 5, 0, Math.PI * 2, Math.PI / 2 - 0.05, Math.PI / 2), 0xa8141e, [0, -0.01, -0.012], null, [0.96, 1.1, 1.08], true)); for (let i = 0; i < 4; i++) H.push(P(bx(0.008, 0.012, 0.004), 0xf0ece0, [-0.018 + i * 0.012, -0.05, -0.104], null, null, true)); H.push(P(new THREE.ConeGeometry(0.012, 0.05, 4), 0xf0ece0, [-0.06, 0.13, -0.05], [0, 0, 0.4], null, true)); H.push(P(new THREE.ConeGeometry(0.012, 0.05, 4), 0xf0ece0, [0.06, 0.13, -0.05], [0, 0, -0.4], null, true)); }
    }
    const head = mergeP(H);
    // ---- arms (segment space, +z shoulder -> elbow -> hand)
    const L1 = ARM_L1, L2 = ARM_L2;
    const longSleeve = G.top !== 'tee', sleeveC = topC, gl = G.gloves, glC = gl === 'none' ? skin : gl === 'heavy' ? shade(cGear, 0.6) : 0x2a2622;
    const armW = build === 'heavy' ? 1.12 : build === 'stocky' ? 1.08 : build === 'lean' ? 0.92 : fem ? 0.9 : 1;
    const UA = [P(loft([[-L1 / 2 - 0.02, 0.054 * armW, 0.058 * armW], [0, 0.054 * armW, 0.052 * armW], [L1 / 2 + 0.01, 0.045 * armW, 0.045 * armW]], 8), sleeveC, null, [Math.PI / 2, 0, 0])];
    if (!longSleeve) UA.push(P(loft([[0.0, 0.051 * armW, 0.049 * armW], [L1 / 2 + 0.012, 0.046 * armW, 0.046 * armW]], 8), skin, null, [Math.PI / 2, 0, 0], null, true));
    UA.push(P(lowCyl(0.06 * armW, 0.06 * armW, 0.04, 8), band, [0, 0, -0.07], [Math.PI / 2, 0, 0], null, true)); // team armband
    if (G.patch !== 'none') { const pc = { lily: 0xd01828, oni: 0x8a1010, fox: 0xe08a20, crane: 0xe8e4dc, koi: 0xe86a20, skull: 0xe8e4dc, wave: 0x2a5a9a, sakura: 0xf0a0c0 }[G.patch] || cAcc; UA.push(P(bx(0.012, 0.05, 0.05), shade(cAcc, 0.5), [-0.056 * armW, 0, 0.0], null, null, true)); UA.push(P(bx(0.006, 0.03, 0.03), pc, [-0.063 * armW, 0, 0.0], null, null, true)); }
    if (G.vest === 'heavy') UA.push(P(lowSph(0.07, 8, 5), shade(cGear, 0.75), [0, 0.02, -0.11], null, [1.1, 0.8, 1]));
    const upArm = mergeP(UA);
    const LA = [P(loft([[-L2 / 2, 0.047 * armW, 0.05 * armW], [0, 0.044 * armW, 0.046 * armW], [L2 / 2 - 0.06, 0.035 * armW, 0.037 * armW]], 8), longSleeve ? sleeveC : skin, null, [Math.PI / 2, 0, 0], null, !longSleeve)];
    if (G.top === 'haori') LA.push(P(loft([[-L2 / 2, 0.075, 0.08], [L2 / 4, 0.085, 0.09]], 8), sleeveC, null, [Math.PI / 2, 0, 0]));
    if (gl !== 'none') LA.push(P(lowCyl(0.04, 0.036, 0.05, 8), glC, [0, 0, L2 / 2 - 0.06], [Math.PI / 2, 0, 0]));
    const gs = gl === 'heavy' ? 1.12 : 1;
    LA.push(P(bx(0.068 * gs, 0.03 * gs, 0.08), glC, [0, -0.002, L2 / 2 + 0.005], null, null, gl === 'none'));
    const fingC = gl === 'fingerless' || gl === 'none' ? skin : glC;
    for (const x of [-0.024, -0.008, 0.008, 0.024]) LA.push(P(new THREE.CapsuleGeometry(0.0085 * gs, 0.032, 1, 4), fingC, [x, -0.02, L2 / 2 + 0.046], [1.25, 0, 0], null, fingC === skin));
    LA.push(P(new THREE.CapsuleGeometry(0.01 * gs, 0.032, 1, 4), fingC, [-0.04, 0.005, L2 / 2 + 0.015], [Math.PI / 2, 0.6, 0], null, fingC === skin));
    const loArm = mergeP(LA);
    // ---- legs
    const hak = G.pants === 'hakama', shorts = G.pants === 'shorts', legW = (build === 'heavy' ? 1.12 : build === 'stocky' ? 1.07 : build === 'lean' ? 0.94 : 1) * (fem ? 1.03 : 1);
    const thighFor = (side) => { const L = [P(loft([[0.04, 0.094 * legW * (hak ? 1.35 : 1), 0.1 * legW * (hak ? 1.3 : 1)], [-0.12, 0.1 * legW * (hak ? 1.4 : 1), 0.1 * legW * (hak ? 1.35 : 1)], [-0.3, 0.082 * legW * (hak ? 1.5 : 1), 0.084 * legW * (hak ? 1.45 : 1)], [-0.46, 0.064 * legW * (hak ? 1.6 : 1), 0.068 * legW * (hak ? 1.5 : 1)]], 8), cPants)];
      if (shorts) L.push(P(loft([[-0.25, 0.08 * legW, 0.082 * legW], [-0.46, 0.06 * legW, 0.064 * legW]], 8), skin, null, null, null, true));
      if (G.pants === 'cargo' || G.pants === 'combat') L.push(P(bx(0.035, 0.13, 0.09), shade(cPants, 0.85), [side * 0.095 * legW, -0.22, 0]));
      if (side > 0) L.push(P(bx(0.05, 0.16, 0.07), 0x22201c, [0.095 * legW, -0.15, 0.01]));
      return mergeP(L); };
    const bootC = G.boots === 'sneakers' ? 0xe8e4dc : G.boots === 'jungle' ? 0x3a3a2a : G.boots === 'tabi' ? 0x1a1a1c : 0x2a2018;
    const SH = [P(loft([[0.02, 0.064 * legW * (hak ? 1.6 : 1), 0.068 * legW * (hak ? 1.5 : 1)], [-0.12, 0.06 * legW * (hak ? 1.7 : 1), 0.068 * legW * (hak ? 1.6 : 1), 0.006], [-0.27, 0.058 * legW * (hak ? 1.8 : 1), 0.062 * legW * (hak ? 1.7 : 1)]], 8), shorts ? skin : cPants, null, null, null, shorts)];
    if (G.pants === 'combat') SH.push(P(lowSph(0.056, 8, 5), shade(cGear, 0.8), [0, -0.02, -0.052], [-Math.PI / 2, 0, 0], [1.05, 0.34, 1.15]));
    if (G.boots !== 'sneakers') SH.push(P(loft([[-0.24, 0.054, 0.058], [-0.38, 0.056, 0.062]], 8), bootC));
    const shin = mergeP(SH);
    const FT = [P(loft([[0.05, 0.055, 0.062, -0.008], [0.02, 0.058, 0.098, -0.04], [-0.004, 0.06, 0.13, -0.055]], 8, 2.6), bootC), P(bx(0.12, 0.026, 0.28), G.boots === 'sneakers' ? 0xffffff : 0x1a1612, [0, -0.008, -0.055])];
    if (G.boots === 'tabi') FT.push(P(bx(0.004, 0.05, 0.08), 0x3a3a3c, [-0.018, 0.0, -0.15], null, null, true));
    const foot = mergeP(FT);
    const out = { torso, head, upArm, loArm, thighL: thighFor(-1), thighR: thighFor(1), shin, foot, armW, legW, bodyW: build === 'heavy' ? 1.12 : build === 'stocky' ? 1.06 : build === 'lean' ? 0.94 : 1 };
    opGeoCache[key] = out; return out;
  }
  // a whole operator group (not added to any scene): same joint layout as v3.0 so poseBot drives it
  function buildOp(team, app) {
    app = app || defaultApp(team); const B = opGeos(app, team), g = new THREE.Group();
    const mk = (geo, parent, shadow) => { const m = new THREE.Mesh(geo, opMat); m.castShadow = !!shadow; parent.add(m); return m; };
    const hips = new THREE.Group(); hips.position.y = 0.86; g.add(hips);
    const spine = new THREE.Group(); hips.add(spine); mk(B.torso, spine, true);
    const head = new THREE.Group(); head.position.y = 0.78; spine.add(head); mk(B.head, head, true);
    const arms = []; for (const side of [-1, 1]) arms.push({ up: mk(B.upArm, spine, true), lo: mk(B.loArm, spine, false), sh: side < 0 ? new THREE.Vector3(-0.2, 0.5, -0.06) : new THREE.Vector3(0.2, 0.5, 0.02), side });
    const legs = []; for (const side of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(side * 0.095, 0.86, 0); g.add(hp); mk(side < 0 ? B.thighL : B.thighR, hp, true); const kn = new THREE.Group(); kn.position.y = -0.46; hp.add(kn); mk(B.shin, kn, true); const an = new THREE.Group(); an.position.y = -0.38; kn.add(an); mk(B.foot, an, true); legs.push({ hp, kn, an }); }
    const gun = new THREE.Group(); gun.position.set(0.06, 0.44, -0.3); spine.add(gun); const muzzle = new THREE.Object3D(); gun.add(muzzle);
    const hsc = Math.max(0.88, Math.min(1.14, (app.height || 176) / 176)); g.scale.setScalar(hsc);
    spine.children[0].scale.set(B.bodyW, 1, B.bodyW);
    g.userData = { hips, spine, head, arms, legs, gun, muzzle, team, gunId: null, gunMesh: null, skins: {}, phase: Math.random() * 6.28, dead: false, deadRoll: 0, fall: 0, aimK: 0, app, hsc, att: {} };
    return g;
  }

  // ---------- parametric guns (the v4.0 arsenal): low-poly but shaped, same part roles as the hand-built v3.0 guns
  function paramGeo(id, parts, A) {
    const w = W[id] || {}, m = w.m || {}, t = m.t || (w.nade ? 'nade' : 'rifle');
    GUNC[id] = [m.col != null ? m.col : 0x2a2b2e, m.furn != null ? m.furn : (m.col != null ? m.col : 0x2a2b2e), (m.furn === 0x6b3f1e || m.furn === 0x7a4422 || m.furn === 0x3a2a1c)];
    let mz = -0.6, mzY = 0.01, grip = [0, -0.075, 0.05], fore = [-0.004, -0.045, -0.34];
    const L = m.len || 0.4, B = m.brl || 0.24;
    const stock = (kind, y) => {
      if (kind === 'fixed') A('furn', prof([[-0.06, 0.025], [-0.06, -0.03], [-0.3, -0.07], [-0.33, -0.075], [-0.33, 0.01], [-0.3, 0.016]], 0.04));
      else if (kind === 'fold' || kind === 'slide') { A('dark', rbox(0.012, 0.012, 0.24, 0.003), 0, 0.01, 0.17); A('dark', rbox(0.012, 0.012, 0.24, 0.003), 0, -0.03, 0.17); A('dark', rbox(0.04, 0.07, 0.02, 0.006), 0, -0.01, 0.29); }
      else if (kind === 'skeleton') { A('furn', rbox(0.035, 0.02, 0.26, 0.006), 0, 0.012, 0.17); A('furn', rbox(0.03, 0.02, 0.22, 0.006), 0, -0.04, 0.17, [0.18, 0, 0]); A('furn', rbox(0.04, 0.09, 0.03, 0.008), 0, -0.02, 0.3); }
      else if (kind === 'thumb') A('furn', prof([[-0.06, 0.03], [-0.06, -0.04], [-0.32, -0.08], [-0.34, -0.08], [-0.34, 0.03], [-0.2, 0.04]], 0.042, [[-0.17, -0.01, 0.04, 0.016]]));
      else if (kind === 'chassis') { A('furn', rbox(0.04, 0.03, 0.3, 0.006), 0, 0.0, 0.19); A('furn', rbox(0.045, 0.1, 0.035, 0.008), 0, -0.025, 0.33); A('furn', rbox(0.03, 0.025, 0.12, 0.006), 0, 0.035, 0.24); }
      else if (kind === 'pistolgrip') { /* sawed-off / mag-7: no stock */ }
    };
    const magOf = (kind, z) => {
      if (kind === 'curved') A('mag', prof([[0.03, -0.03], [0.09, -0.03], ['q', 0.1, -0.12, 0.155, -0.2], [0.11, -0.215], ['q', 0.05, -0.13, 0.03, -0.03]], 0.03));
      else if (kind === 'straight') A('mag', rbox(0.026, 0.17, 0.05, 0.006), 0, -0.11, (z || -0.07), [0.12, 0, 0]);
      else if (kind === 'box') { A('mag', rbox(0.07, 0.1, 0.1, 0.01), -0.03, -0.09, z || -0.06); A('dark', rbox(0.02, 0.03, 0.06, 0.004), -0.01, -0.035, (z || -0.06)); }
      else if (kind === 'helical') A('mag', cylZ(0.03, 0.03, 0.3, 10), 0, -0.045, -0.26);
      else if (kind === 'pistolgrip') A('mag', rbox(0.024, 0.02, 0.035, 0.004), 0, -0.14, 0.055);
    };
    const grp = (z, ang) => A('furn', prof([[-0.03 - (z || 0), -0.03], [-0.065 - (z || 0), -0.03], [-0.09 - (z || 0) - (ang || 0), -0.13], [-0.055 - (z || 0) - (ang || 0), -0.135]], 0.03));
    if (t === 'rifle' || t === 'smg' || t === 'lmg' || t === 'sniper') {
      const big = t === 'lmg' ? 1.25 : t === 'smg' ? 0.88 : 1, rl = L;
      A('body', rbox(0.048 * big, 0.068 * big, rl, 0.008), 0, 0, -rl / 2 + 0.07);
      A('dark', rbox(0.022, 0.01, rl * 0.85, 0.002), 0, 0.036 * big + 0.004, -rl / 2 + 0.06); // top rail
      const hgL = Math.min(B * 0.75, 0.26), hgZ = -rl + 0.07 - hgL / 2;
      if (t !== 'sniper' || m.stock === 'chassis') A(m.rail ? 'dark' : 'furn', rbox(0.054 * big, 0.056 * big, hgL, 0.012), 0, -0.004, hgZ);
      else A('furn', rbox(0.05, 0.05, B * 0.5, 0.012), 0, -0.01, -rl + 0.07 - B * 0.25);
      const bz = -rl + 0.07 - B / 2; A('dark', cylZ(0.011 * big, 0.011 * big, B, 8), 0, 0.008, bz); mz = -rl + 0.07 - B - 0.01; mzY = 0.008;
      A('dark', cylZ(0.015 * big, 0.015 * big, 0.04, 8), 0, 0.008, mz + 0.02);
      A('dark', rbox(0.01, 0.03, 0.01, 0.002), 0, 0.04 * big, mz + 0.06); // front sight post
      if (m.handle) { A('body', rbox(0.02, 0.04, 0.2, 0.006), 0, 0.07, -0.12); A('body', rbox(0.02, 0.02, 0.03, 0.004), 0, 0.045, -0.02); A('body', rbox(0.02, 0.02, 0.03, 0.004), 0, 0.045, -0.2); }
      grp(0); A('dark', tguard(-0.035, 0.01));
      stock(m.stock || 'fixed');
      if (t === 'lmg') { A('body', rbox(0.06, 0.03, 0.18, 0.008), 0, 0.055, -0.08); A('dark', rbox(0.015, 0.06, 0.015, 0.003), 0, 0.075, -0.2); for (let i = 0; i < 2; i++) A('dark', cylZ(0.004, 0.004, 0.22, 4), (i ? 1 : -1) * 0.015, -0.03, bz + 0.05); }
      if (t === 'sniper') { A('bolt', cylX(0.008, 0.05, 6), 0.035, 0.02, 0.0); A('bolt', new THREE.SphereGeometry(0.011, 6, 4), 0.06, 0.02, 0.0); }
      magOf(m.mag || 'curved', t === 'lmg' ? -0.05 : -0.07);
      if (m.scope || t === 'sniper') { const sl = t === 'sniper' ? 0.24 : 0.14; A('dark', cylZ(0.018, 0.018, sl, 10), 0, 0.085, -0.1); A('dark', cylZ(0.025, 0.02, 0.04, 10), 0, 0.085, -0.1 - sl / 2); A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.055, -0.15); A('dark', rbox(0.02, 0.03, 0.02, 0.004), 0, 0.055, -0.04); A('lens', xf(new THREE.CircleGeometry(0.021, 10), null, [0, Math.PI, 0]), 0, 0.085, -0.1 - sl / 2 - 0.021); A('lens', new THREE.CircleGeometry(0.017, 10), 0, 0.085, -0.1 + sl / 2 + 0.001); }
      fore = [-0.004, -0.045 * big, hgZ]; grip = [0, -0.075, 0.05];
    } else if (t === 'bullpup' || t === 'p90') {
      const p90 = t === 'p90';
      A('body', rbox(0.05, p90 ? 0.08 : 0.07, L, 0.016), 0, 0, -L / 2 + 0.2);
      if (p90) { A('mag', rbox(0.04, 0.02, 0.3, 0.004), 0, 0.048, -0.08); A('furn', prof([[0.12, -0.04], [0.02, -0.04], [0.0, -0.11], [0.1, -0.11]], 0.035, [[0.06, -0.075, 0.03, 0.022]])); A('dark', cylZ(0.009, 0.009, 0.06, 8), 0, 0.0, -L + 0.17); mz = -L + 0.15; grip = [0, -0.075, -0.01]; fore = [-0.004, -0.06, -0.16]; }
      else { A('dark', cylZ(0.011, 0.011, 0.24, 8), 0, 0.008, -L + 0.08); mz = -L - 0.04; magOf('straight', 0.12); A('furn', prof([[0.12, -0.03], [0.08, -0.03], [0.06, -0.13], [0.1, -0.135]], 0.03)); A('furn', rbox(0.03, 0.08, 0.035, 0.008), 0, -0.07, -0.24, [0.2, 0, 0]); A('dark', tguard(-0.035, -0.09)); grip = [0, -0.075, -0.1]; fore = [0, -0.1, -0.24]; }
      if (m.scope) { A('dark', cylZ(0.017, 0.017, 0.13, 10), 0, 0.075, -0.06); A('lens', xf(new THREE.CircleGeometry(0.018, 10), null, [0, Math.PI, 0]), 0, 0.075, -0.126); }
      mzY = 0.008;
    } else if (t === 'pistol' || t === 'revolver') {
      const sl = L, rev = t === 'revolver';
      if (rev) { A('body', cylZ(0.012, 0.012, 0.18, 8), 0, 0.022, -0.14); A('body', cylZ(0.024, 0.024, 0.05, 8), 0, 0.012, -0.02); A('furn', prof([[0.03, -0.0], [-0.01, -0.0], [-0.04, -0.12], [0.02, -0.125]], 0.032)); A('body', rbox(0.026, 0.04, 0.08, 0.006), 0, 0.01, 0.01); A('metal', rbox(0.008, 0.02, 0.015, 0.003), 0, 0.04, 0.045); mz = -0.24; mzY = 0.022; A('mag', cylZ(0.022, 0.022, 0.045, 8), 0, 0.012, -0.02); }
      else {
        A('body', rbox(0.032, 0.034, sl, 0.006), 0, 0.012, -sl / 2 + 0.012); A('furn', rbox(0.028, 0.022, sl * 0.8, 0.005), 0, -0.014, -sl * 0.4 + 0.01);
        if (m.shroud) { A('body', cylZ(0.016, 0.016, 0.1, 8), 0, 0.012, -sl - 0.02); A('mag', rbox(0.022, 0.14, 0.03, 0.004), 0, -0.08, -0.06, [0.1, 0, 0]); }
        A('furn', prof([[0.012, -0.02], [-0.035, -0.02], [-0.05, -0.125], [-0.005, -0.128]], 0.03));
        if (!m.shroud) A('mag', rbox(0.02, 0.1, 0.03, 0.003), 0, -0.08, -0.02, [-0.25, 0, 0]);
        mz = -sl - (m.shroud ? 0.07 : 0.01); mzY = 0.012;
      }
      A('dark', tguard(-0.03, -0.03)); grip = [0, -0.075, 0.01]; fore = [-0.025, -0.085, 0.012];
    } else if (t === 'shotgun') {
      const rl = L; A('body', rbox(0.05, 0.065, rl, 0.008), 0, 0, -rl / 2 + 0.06);
      A('dark', cylZ(0.014, 0.014, B, 8), 0, 0.016, -rl + 0.06 - B / 2); A('dark', cylZ(0.012, 0.012, B * 0.8, 8), 0, -0.016, -rl + 0.06 - B * 0.4);
      if (m.mag === 'pistolgrip') { A('mag', rbox(0.026, 0.14, 0.04, 0.005), 0, -0.08, 0.05, [-0.2, 0, 0]); fore = [-0.004, -0.04, -rl - 0.05]; A('furn', rbox(0.05, 0.05, 0.12, 0.01), 0, -0.01, -rl - 0.05); }
      else { A('pump', rbox(0.05, 0.045, 0.14, 0.012), 0, -0.018, -rl - 0.02); fore = [-0.004, -0.05, -rl - 0.02]; }
      grp(0); A('dark', tguard(-0.035, 0.01)); stock(m.stock || 'fixed');
      mz = -rl + 0.06 - B - 0.01; mzY = 0.016; grip = [0, -0.075, 0.05];
    } else if (t === 'blade' || t === 'axe' || t === 'club') {
      const bl = L;
      if (t === 'blade') {
        A('furn', cylZ(0.015, 0.014, m.curve ? 0.16 : 0.11, 6), 0, -0.005, 0.03, null, [0.8, 1, 1]);
        A('metal', lowCyl(0.03, 0.03, 0.006, 8), 0, -0.005, -0.03, [Math.PI / 2, 0, 0]); // tsuba
        A('body', prof([[0.035, 0.012], [bl * 0.85, 0.012 + (m.curve ? 0.012 : 0)], ['q', bl * 0.98, 0.008 + (m.curve ? 0.016 : 0), bl, 0.0 + (m.curve ? 0.014 : 0)], ['q', bl * 0.9, -0.012, bl * 0.7, -0.014 + (m.curve ? 0.008 : 0)], [0.035, -0.013]], 0.005));
        mz = -bl; grip = [0, 0, 0.03];
      } else if (t === 'axe') {
        A('furn', cylZ(0.014, 0.016, bl, 6), 0, 0, -bl / 2 + 0.06);
        A('body', prof([[bl - 0.06, 0.01], [bl, 0.03], [bl + 0.02, 0.09], [bl - 0.04, 0.07], [bl - 0.08, 0.012]], 0.012)); A('body', rbox(0.02, 0.03, 0.05, 0.004), 0, -0.012, -bl + 0.07);
        mz = -bl; grip = [0, 0, 0.03];
      } else {
        A('furn', cylZ(0.016, 0.018, 0.2, 6), 0, 0, 0.0);
        A('body', cylZ(0.05, 0.025, bl - 0.2, 8), 0, 0, -0.1 - (bl - 0.2) / 2);
        for (let i = 0; i < 12; i++) { const a = i * 1.3, z = -0.18 - (i % 6) * 0.08; A('metal', new THREE.ConeGeometry(0.008, 0.02, 4), Math.cos(a) * 0.04, Math.sin(a) * 0.04, z, [0, 0, a - Math.PI / 2]); }
        mz = -bl; grip = [0, 0, 0.02];
      }
      mzY = 0; fore = null;
    } else { // grenades
      const n = w.nade;
      if (n === 'flash') { A('body', cylZ(0.024, 0.024, 0.1, 8), 0, 0, -0.06, [Math.PI / 2, 0, 0]); A('metal', rbox(0.012, 0.08, 0.008, 0.003), 0.02, 0.03, -0.06, [0, 0, -0.2]); A('metal', new THREE.TorusGeometry(0.012, 0.003, 4, 8), -0.02, 0.06, -0.06, [0, Math.PI / 2, 0]); }
      else if (n === 'smoke') { A('body', cylZ(0.028, 0.028, 0.12, 8), 0, 0, -0.06, [Math.PI / 2, 0, 0]); A('dark', lowCyl(0.029, 0.029, 0.02, 8), 0, 0.03, -0.06); A('metal', rbox(0.012, 0.08, 0.008, 0.003), 0.024, 0.03, -0.06, [0, 0, -0.2]); }
      else { A('lens', lowCyl(0.028, 0.032, 0.12, 8), 0, -0.01, -0.06); A('lens', lowCyl(0.01, 0.022, 0.05, 8), 0, 0.075, -0.06); A('furn', rbox(0.03, 0.06, 0.02, 0.004), 0, 0.12, -0.06, [0, 0, 0.3]); GUNC[id] = [0x6a8a5a, 0xd8c8a0]; }
      mz = -0.1; mzY = 0; grip = [0, -0.03, 0]; fore = null;
    }
    return { mz, mzY, grip, fore };
  }

  // ---------- attachments (meshes added to a gun group; returns where the muzzle and the sight line end up)
  const attMatDark = () => gunMat('m4a1', 'dark');
  function gunTop(id) { const G3 = gunGeo(id); if (G3.top != null) return G3.top; let top = 0.04; const g = G3.roles.body; if (g) { g.computeBoundingBox(); top = g.boundingBox.max.y; } G3.top = top; return top; }
  function attGroup(id, att) {
    const G3 = gunGeo(id), w = W[id] || {}, out = { g: new THREE.Group(), mz: G3.mz, sightY: gunTop(id) + 0.012, magScale: 1, hideMag: false };
    if (!att || !ARS) return out;
    const parts = { dark: [], lens: [], body: [] }, A = (role, geo, x, y, z, r, s) => parts[role].push({ geo: xf(geo, [x || 0, y || 0, z || 0], r, s) });
    const top = gunTop(id), sz = w.cls === 'pistol' ? -0.06 : w.cls === 'smg' ? -0.08 : -0.1;
    if (att.sight === 'reddot') { A('dark', rbox(0.022, 0.012, 0.05, 0.003), 0, top + 0.006, sz); A('dark', cylZ(0.016, 0.016, 0.045, 8), 0, top + 0.03, sz); A('lens', xf(new THREE.CircleGeometry(0.013, 8), null, [0, Math.PI, 0]), 0, top + 0.03, sz - 0.023); out.sightY = top + 0.03; }
    if (att.sight === 'holo') { A('dark', rbox(0.03, 0.012, 0.07, 0.003), 0, top + 0.006, sz); A('dark', rbox(0.006, 0.045, 0.012, 0.002), -0.017, top + 0.03, sz - 0.03); A('dark', rbox(0.006, 0.045, 0.012, 0.002), 0.017, top + 0.03, sz - 0.03); A('dark', rbox(0.04, 0.008, 0.07, 0.002), 0, top + 0.055, sz); A('lens', xf(new THREE.PlaneGeometry(0.028, 0.036), null, [0, Math.PI, 0]), 0, top + 0.032, sz - 0.03); out.sightY = top + 0.034; }
    if (att.sight === 'acog') { A('dark', rbox(0.024, 0.016, 0.08, 0.003), 0, top + 0.008, sz + 0.02); A('dark', cylZ(0.02, 0.018, 0.12, 8), 0, top + 0.04, sz + 0.02); A('dark', cylZ(0.024, 0.024, 0.03, 8), 0, top + 0.04, sz - 0.04); A('lens', xf(new THREE.CircleGeometry(0.02, 8), null, [0, Math.PI, 0]), 0, top + 0.04, sz - 0.056); out.sightY = top + 0.04; }
    if (att.sight === 'scope6') { A('dark', cylZ(0.024, 0.024, 0.08, 8), 0, 0.085, -0.25); }
    const mz = G3.mz, my = G3.mzY;
    if (att.muzzle === 'supp') { A('dark', cylZ(0.019, 0.019, 0.17, 8), 0, my, mz - 0.075); out.mz = mz - 0.16; }
    if (att.muzzle === 'comp') { A('dark', cylZ(0.015, 0.015, 0.05, 8), 0, my, mz - 0.02); A('dark', rbox(0.034, 0.006, 0.01, 0.001), 0, my + 0.012, mz - 0.02); out.mz = mz - 0.045; }
    if (att.muzzle === 'brake') { A('dark', rbox(0.04, 0.022, 0.06, 0.004), 0, my, mz - 0.025); out.mz = mz - 0.055; }
    if (att.muzzle === 'choke') { A('dark', cylZ(0.018, 0.016, 0.04, 8), 0, my, mz - 0.015); out.mz = mz - 0.035; }
    const f = G3.fore || [0, -0.05, -0.3];
    if (att.grip === 'vert') A('dark', cylZ(0.013, 0.015, 0.075, 8), f[0], f[1] - 0.06, f[2] - 0.02, [Math.PI / 2, 0, 0]);
    if (att.grip === 'angled') A('dark', prof([[0.0, 0], [0.06, 0], [0.02, -0.04]], 0.024), f[0], f[1] - 0.025, f[2] + 0.03);
    if (att.grip === 'laser') { A('dark', rbox(0.022, 0.022, 0.05, 0.004), 0.022, f[1] - 0.005, f[2] - 0.06); A('lens', new THREE.CircleGeometry(0.006, 6), 0.022, f[1] - 0.005, f[2] - 0.0862); }
    if (att.grip === 'bipod') { A('dark', cylZ(0.005, 0.005, 0.2, 4), -0.016, f[1] - 0.025, f[2] - 0.08); A('dark', cylZ(0.005, 0.005, 0.2, 4), 0.016, f[1] - 0.025, f[2] - 0.08); }
    if (att.mag === 'ext') out.magScale = 1.35;
    if (att.mag === 'drum') { out.hideMag = true; A('body', lowCyl(0.06, 0.06, 0.05, 10), 0, -0.1, -0.07, [0, 0, Math.PI / 2]); }
    if (att.mag === 'fast') A('dark', rbox(0.03, 0.02, 0.054, 0.004), 0, -0.07, -0.07);
    for (const role in parts) if (parts[role].length) { const mesh = new THREE.Mesh(projUV(merge(parts[role], false), 3.2), gunMat(role === 'body' ? id : 'm4a1', role)); mesh.userData.role = 'att_' + role; out.g.add(mesh); }
    return out;
  }
  function applyAtt(gunGroupObj, id, att) {
    const a = attGroup(id, att); gunGroupObj.add(a.g);
    for (const c of gunGroupObj.children) if (c.userData.role === 'mag') { if (a.hideMag) c.visible = false; else if (a.magScale !== 1) c.scale.set(1, a.magScale, 1.08); c.userData.baseScale = c.scale.y; }
    return a;
  }

  // ---------- effects: sparks, smoke clouds, fire
  function spark(p, n, count) {
    for (let i = 0; i < (count || 7); i++) spawnSprite(puffTex, p, i % 2 ? 0xffd27a : 0xfff4c0, rnd(0.03, 0.08), rnd(0.08, 0.22), (n ? n.clone().multiplyScalar(rnd(1.5, 4)) : new THREE.Vector3()).add(new THREE.Vector3(rnd(-2.5, 2.5), rnd(0, 3), rnd(-2.5, 2.5))), 0, 1);
  }
  const clouds = [], fires = [];
  function smokeCloud(p, dur) { const c = { p: p.clone(), t: dur, dur, s: [] }; for (let i = 0; i < 16; i++) { const s = spawnSprite(puffTex, p.clone().add(new THREE.Vector3(rnd(-2.2, 2.2), rnd(0.4, 2.6), rnd(-2.2, 2.2))), i % 3 ? 0xb8b8b4 : 0xa8a8a4, rnd(2.6, 3.6), dur, new THREE.Vector3(0, 0, 0), 0.25, 0.92); s.renderOrder = 4; c.s.push(s); } clouds.push(c); return c; }
  function addFire(p, r, dur) { fires.push({ p: p.clone(), r, t: dur, acc: 0 }); addDecal(new THREE.Vector3(p.x, p.y + 0.02, p.z), new THREE.Vector3(0, 1, 0), r * 2, false); }
  function flashPop(p) { spawnSprite(puffTex, p, 0xffffff, 3, 0.12, null, 6, 1); }
  function updateFx(dt) {
    for (let i = fires.length - 1; i >= 0; i--) { const f = fires[i]; f.t -= dt; f.acc += dt; if (f.t <= 0) { fires.splice(i, 1); continue; } while (f.acc > 0.035) { f.acc -= 0.035; const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * f.r; spawnSprite(puffTex, new THREE.Vector3(f.p.x + Math.cos(a) * rr, f.p.y + 0.1, f.p.z + Math.sin(a) * rr), Math.random() < 0.5 ? 0xff8a20 : 0xffc040, rnd(0.4, 0.8), rnd(0.35, 0.6), new THREE.Vector3(0, rnd(1.2, 2.2), 0), 0.5, 0.9); if (Math.random() < 0.15) spawnSprite(puffTex, new THREE.Vector3(f.p.x + Math.cos(a) * rr, f.p.y + 1, f.p.z + Math.sin(a) * rr), 0x3a3430, rnd(0.8, 1.4), 1.2, new THREE.Vector3(0, 1.4, 0), 0.8, 0.5); } }
    for (let i = clouds.length - 1; i >= 0; i--) { const c = clouds[i]; c.t -= dt; if (c.t <= 0) { clouds.splice(i, 1); continue; } const k = c.t / c.dur; for (const s of c.s) s.material.opacity = 0.92 * Math.min(1, k * 4); }
  }
  function clearFx() { fires.length = 0; for (const c of clouds) for (const s of c.s) s.visible = false; clouds.length = 0; }

  // ---------- operator preview (its own small renderer, like the skins preview) and the gun preview with attachments
  let op = null;
  function opPreviewOpen(canvas) {
    if (op && op.failed) return false;
    if (!op || op.canvas !== canvas) {
      try {
        if (op && op.r) { op.r.dispose(); }
        const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.setPixelRatio(1);
        const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xeef4ff, 0x4a3a2a, 1.6)); const key = new THREE.DirectionalLight(0xfff1d8, 2.4); key.position.set(1.5, 2.5, -2); sc.add(key); const rim = new THREE.DirectionalLight(0xff4060, 1.0); rim.position.set(-2, 1, 2); sc.add(rim);
        const floor = new THREE.Mesh(new THREE.CircleGeometry(0.9, 16), new THREE.MeshLambertMaterial({ color: 0x2a1a1c })); floor.rotation.x = -Math.PI / 2; sc.add(floor);
        const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
        op = { r, sc, cam, canvas, mesh: null, key: '', on: false, t: 0, raf: 0, actor: null, zoom: 0 };
      } catch (e) { op = { failed: true }; return false; }
    }
    op.on = true;
    const cw = canvas.clientWidth || canvas.width, ch = canvas.clientHeight || canvas.height; op.r.setSize(cw, ch, false); op.cam.aspect = cw / ch; op.cam.updateProjectionMatrix();
    const tick = () => { if (!op.on) return; op.raf = requestAnimationFrame(tick); opTick(1 / 60); op.r.render(op.sc, op.cam); };
    cancelAnimationFrame(op.raf); tick(); return true;
  }
  function opTick(dt) {
    if (!op || !op.mesh) return; op.t += dt;
    const a = op.actor; a.yaw = Math.sin(op.t * 0.55) * 0.85; poseBot(op.mesh, a, dt); op.mesh.userData.aimK = 0;
    const z = op.zoom, hs = op.mesh.userData.hsc || 1, hy = (0.95 + z * 0.66) * hs; op.cam.position.set(0.15 * z, hy + 0.05 - z * 0.03, -(4.4 - z * 3.55)); op.cam.lookAt(0, hy - 0.02 - z * 0.04, 0);
  }
  function opPreviewSet(app, team, wid, att) {
    if (!op || op.failed) return; const key = JSON.stringify([app, team, wid, att]); if (op.key === key) return; op.key = key;
    if (op.mesh) op.sc.remove(op.mesh);
    op.mesh = buildOp(team, app); op.sc.add(op.mesh); op.mesh.userData.att = Object.assign({}, att || {});
    op.actor = { pos: new THREE.Vector3(0, 0, 0), vel: new THREE.Vector3(), yaw: Math.PI, pitch: 0, cur: 'primary', primary: wid || 'm4a1', wid: wid || 'm4a1', ducked: false, onGround: true, reloadT: 0, human: true, aimT: 0, att: att || {} };
  }
  function opPreviewZoom(z) { if (op) op.zoom = z; }
  function opPreviewClose() { if (op && !op.failed) { op.on = false; cancelAnimationFrame(op.raf); } }

  // v4.0 extra body layers on top of poseBot: lean, sprint, hit reactions by body part, emotes (on the hips, which nothing else rotates)
  const EMOTES = ['wave', 'salute', 'bow', 'cheer', 'taunt'];
  function hitReact(mesh, zone, side) { if (!mesh) return; const u = mesh.userData; u.hitT = 0.32; u.hitZone = zone || 'chest'; u.hitSide = side || (Math.random() < 0.5 ? -1 : 1); }
  function setEmote(mesh, id) { if (!mesh) return; const u = mesh.userData; if (EMOTES.indexOf(id) < 0) { u.emote = null; return; } u.emote = { id, t: 0 }; }
  const _eh = new THREE.Vector3();
  function extraPose(mesh, a, dt, u) {
    u.hips.rotation.set(0, 0, 0);
    if (u.dead) return;
    // lean (Q/E style peek): tilt the upper body and slide the hips
    u.leanK = (u.leanK || 0) + ((a.lean || 0) - (u.leanK || 0)) * Math.min(1, dt * 10);
    u.hips.rotation.z = -u.leanK * 0.3; u.hips.position.x += -u.leanK * 0.06;
    // sprint: chest forward, gun across the body
    u.sprK = (u.sprK || 0) + ((a.sprinting ? 1 : 0) - (u.sprK || 0)) * Math.min(1, dt * 8);
    if (u.sprK > 0.01) { u.hips.rotation.x -= 0.16 * u.sprK; u.gun.rotation.y += 0.5 * u.sprK; u.gun.rotation.x -= 0.4 * u.sprK; }
    // hit reactions
    if (u.hitT > 0) {
      u.hitT -= dt; const s = Math.sin(Math.max(0, u.hitT) / 0.32 * Math.PI), z = u.hitZone, sd = u.hitSide || 1;
      if (z === 'head') { u.head.rotation.x -= 0.6 * s; u.hips.rotation.x += 0.12 * s; }
      else if (z === 'stomach') { u.hips.rotation.x -= 0.35 * s; }
      else if (z === 'leg') { u.hips.position.y -= 0.09 * s; const L = u.legs[sd > 0 ? 1 : 0]; L.kn.rotation.x -= 0.6 * s; L.hp.rotation.x += 0.3 * s; u.hips.rotation.z += 0.12 * s * sd; }
      else if (z === 'arm') { u.hips.rotation.y += 0.35 * s * sd; }
      else { u.hips.rotation.x += 0.22 * s; u.hips.rotation.y += 0.18 * s * sd; }
    }
    // emotes: arms leave the gun (the bow keeps it slung)
    const e = u.emote;
    if (e) {
      e.t += dt; const T = e.t, dur = e.id === 'bow' ? 2.2 : 2.6; if (T > dur || a.reloadT > 0) { u.emote = null; u.gun.visible = true; return; }
      const inn = Math.min(1, T / 0.3) * Math.min(1, (dur - T) / 0.3);
      u.gun.visible = e.id === 'bow'; const R = u.arms[1], Lf = u.arms[0];
      if (e.id === 'wave') { solveArm(R, _eh.set(0.32, 0.95 + Math.sin(T * 9) * 0.05 * inn, -0.05 + Math.sin(T * 9) * 0.06)); solveArm(Lf, _eh.set(-0.24, 0.12, 0.0)); }
      else if (e.id === 'salute') { solveArm(R, _eh.set(0.07, 0.86, -0.1)); solveArm(Lf, _eh.set(-0.22, 0.1, 0.02)); u.head.rotation.x = 0; }
      else if (e.id === 'bow') { u.hips.rotation.x -= 0.7 * inn; u.head.rotation.x -= 0.2 * inn; solveArm(R, _eh.set(0.2, 0.15, -0.02)); solveArm(Lf, _eh.set(-0.2, 0.15, -0.02)); }
      else if (e.id === 'cheer') { const j = Math.abs(Math.sin(T * 7)); solveArm(R, _eh.set(0.26, 1.0 + j * 0.05, -0.05)); solveArm(Lf, _eh.set(-0.26, 1.0 + j * 0.05, -0.05)); u.hips.position.y += j * 0.06 * inn; }
      else { const b = Math.sin(T * 6); solveArm(R, _eh.set(0.22, 0.55, -0.32 + b * 0.06)); solveArm(Lf, _eh.set(-0.12, 0.42, -0.08)); u.hips.rotation.y = 0.25 * inn; u.head.rotation.y = -0.25 * inn; }
    }
  }

  function stats() { return { last: lastStats, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs.length, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; }
  function vmInfo() { return vm ? { pos: vm.position.toArray(), rot: vm.rotation.toArray().slice(0, 3), vis: vm.visible, root: vmRoot.visible, kids: vm.children.length, id: vmId, cam: [vmCam.aspect, vmCam.fov], parentOk: vm.parent === vmRoot } : null; }
  return { setMap, setLight, setSkins, previewOpen, previewSet, previewClose, skinsAvailable: !!SK, setShadowRate, stats, vmInfo, makeBot, removeBot, resetBot, killBot, poseBot, setBotSkins, actorFire, gunGeo, botMuzzle, makeBomb: getBomb, bombBlink, makeNade, removeObj, makeDyn,
    vmUpdate, vmFire, vmDraw, muzzleWorld, tracer, impact, blood, explosion, clearDecals,
    update, render, resize, menuCamera, icon, drawHudIcon, drawLily,
    // v4.0
    setPS2, setShadows, opPreviewOpen, opPreviewSet, opPreviewZoom, opPreviewClose, hitReact, setEmote, EMOTES, spark, smokeCloud, addFire, flashPop, clearFx, buildOp, gunTop, get ps2() { return Object.assign({}, PS); } };
}
})();
