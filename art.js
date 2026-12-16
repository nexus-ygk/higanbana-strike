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
function makeTex(THREE, canvas, repX, repY, aniso) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX || 1, repY || repX || 1);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso || 1;
  return t;
}

// ---------------------------------------------------------------- init
function init(ctx) {
  const { THREE, renderer, scene, camera, G, S, WALL, CRATE, CRATE_H, WALL_H, SITES, SPAWN, addProp, W } = ctx;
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
    uniforms: { top: { value: new THREE.Color(0x2a64b0) }, mid: { value: new THREE.Color(0x7fb0dc) }, hor: { value: HOR }, gnd: { value: new THREE.Color(0xc9ad7f) }, sunDir: { value: SUN_DIR }, sunCol: { value: new THREE.Color(0xffd9a0) }, time: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      uniform vec3 top, mid, hor, gnd, sunDir, sunCol; uniform float time; varying vec3 vDir;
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
          col = mix(col, cc, c * 0.7);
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
  scene.add(new THREE.AmbientLight(0xfff4e6, 0.32));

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



  // v2.0 texture cache for the map themes (kept across map switches)
  const keepTex = new Set(), texC = {};
  const TEXF = { brick: texBrick, concrete: () => texConcrete(), concreteDark: () => texConcrete('#8a8780'), asphalt: texAsphalt, pavers: texPavers, carpet: texCarpet, plasterjp: texPlasterJP, office: texOffice, grate: texGrate, corrugated: texCorrugated, planks: texPlanks, stoneblock: texStoneBlock };
  function texCache(name) { if (!texC[name]) { texC[name] = makeTex(THREE, TEXF[name](), 1, 1, aniso); keepTex.add(texC[name]); } return texC[name]; }
  // merge geometries (position, normal, uv, colour) into one non-indexed geometry
  function mergeUV(list) {
    let n = 0; const gs = list.map((g) => { const ng = g.index ? g.toNonIndexed() : g; if (ng !== g) g.dispose(); n += ng.attributes.position.count; return ng; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0;
    for (const g of gs) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); if (g.attributes.color) col.set(g.attributes.color.array, o * 3); else col.fill(1, o * 3, (o + c) * 3); o += c; g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.computeBoundingSphere(); return out;
  }
  // ---------- map building (v1.3: every map is built from its definition; switching maps rebuilds this group)
  let mg = null; const banners = [];
  for (const m of [matWall, matWallPlain, matCrate, matMetal, matGround, matSand, matTrim]) keepTex.add(m.map);
  const baseTex = { wall: matWall.map, wallPlain: matWallPlain.map, ground: matGround.map, sand: matSand.map };
  const keepMats = new Set([matWall, matWallPlain, matCrate, matMetal, matGround, matSand, matTrim, matStone, matDark, matCloth, matLeaf, matTrunk, matRed, matStem]);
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
  { // crates
    const cg = new THREE.BoxGeometry(S * 0.8, CRATE_H, S * 0.8);
    const ci = new THREE.InstancedMesh(cg, matCrate, crateCells.length); ci.castShadow = true; ci.receiveShadow = true;
    crateCells.forEach(([x, z], i) => { m4.makeTranslation(x * S + S / 2, CRATE_H / 2, z * S + S / 2); ci.setMatrixAt(i, m4); });
    ci.instanceMatrix.needsUpdate = true; mg.add(ci);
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
      const ry = b[3] || 0, cx = b[0] * S, cz = b[1] * S, col = b[4] != null ? b[4] : 0xffffff, cs = Math.cos(ry), sn = Math.sin(ry);
      // local (lx, lz) -> world
      const P = (key, geoFn) => { const g = geoFn(); g.rotateY(ry); g.translate(cx, 0, cz); put(key, g); };
      const B = (key, w, h, d, lx, y, lz, c, uvs) => P(key, () => bx(w, h, d, lx, y, lz, 0, c, uvs));
      const C = (key, r0, r1, h, seg, lx, y, lz, c, rx, rz) => P(key, () => cyl(r0, r1, h, seg, lx, y, lz, c, rx, rz));
      const darker = (c, f) => { _col.set(c); return _col.multiplyScalar(f).getHex(); };
      if (kind === 'container') {
        B('corr', 6.0, 2.6, 2.44, 0, 1.3, 0, col, 1.5);
        for (const sx of [-2.96, 2.96]) for (const sz of [-1.18, 1.18]) B('col', 0.12, 2.62, 0.12, sx, 1.31, sz, darker(col, 0.55));
        B('col', 0.05, 2.3, 2.2, 3.01, 1.3, 0, darker(col, 0.75)); for (const sz of [-0.5, 0.5]) B('col', 0.04, 2.3, 0.05, 3.04, 1.3, sz, 0x333333);
      } else if (kind === 'car' || kind === 'truck') {
        const L = k.w, Wd = k.d;
        if (kind === 'car') {
          B('col', L, 0.62, Wd, 0, 0.62, 0, col); B('col', L * 0.52, 0.5, Wd * 0.9, -0.2, 1.17, 0, 0x26323e); B('col', L * 0.48, 0.07, Wd * 0.86, -0.2, 1.44, 0, col);
          B('col', 0.12, 0.25, Wd * 0.95, L / 2, 0.45, 0, 0x2a2a2a); B('col', 0.12, 0.25, Wd * 0.95, -L / 2, 0.45, 0, 0x2a2a2a);
          for (const sz of [-0.62, 0.62]) { B('col', 0.05, 0.12, 0.3, L / 2 + 0.03, 0.72, sz, 0xfff4c0); B('col', 0.05, 0.12, 0.3, -L / 2 - 0.03, 0.72, sz, 0xc01010); }
          for (const sx of [-1.35, 1.35]) for (const sz of [-0.82, 0.82]) C('col', 0.34, 0.34, 0.26, 14, sx, 0.34, sz, 0x161616, Math.PI / 2);
        } else {
          B('corr', 5.2, 2.9, 2.5, -1.1, 1.85, 0, col, 1.5); B('col', 2.1, 2.3, 2.4, 2.65, 1.55, 0, 0x2a4a7a); B('col', 0.1, 0.8, 2.1, 3.71, 2.1, 0, 0x26323e);
          B('col', 7.4, 0.3, 2.3, 0, 0.55, 0, 0x2a2a2a);
          for (const sx of [-2.8, -1.6, 2.6]) for (const sz of [-1.1, 1.1]) C('col', 0.48, 0.48, 0.34, 14, sx, 0.48, sz, 0x161616, Math.PI / 2);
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
      } else if (kind === 'planterbox') {
        B('stone', 1.2, 0.9, 1.2, 0, 0.45, 0, 0xffffff, 1); P('col', () => { const g = new THREE.IcosahedronGeometry(0.62, 1); g.translate(0, 1.25, 0); return colorize(g, 0x4e7a34); });
      }
    }
    const mats = {
      side: new THREE.MeshLambertMaterial({ map: texCache(th.platTex === 'wood' ? 'planks' : th.platTex === 'stone' ? 'stoneblock' : 'concrete'), vertexColors: true }),
      stone: new THREE.MeshLambertMaterial({ map: texCache('stoneblock'), vertexColors: true }),
      concrete: new THREE.MeshLambertMaterial({ map: texCache('concrete'), vertexColors: true }),
      grate: new THREE.MeshLambertMaterial({ map: texCache('grate'), vertexColors: true }),
      metal: new THREE.MeshLambertMaterial({ map: matMetal.map, vertexColors: true }),
      wood: new THREE.MeshLambertMaterial({ map: texCache('planks'), vertexColors: true }),
      corr: new THREE.MeshLambertMaterial({ map: texCache('corrugated'), vertexColors: true }),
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
    const bg = new THREE.CylinderGeometry(0.42, 0.42, 1.05, 12);
    const bi = new THREE.InstancedMesh(bg, matMetal, spots.length); bi.castShadow = true; bi.receiveShadow = true;
    spots.forEach(([cx, cz], i) => {
      const x = cx * S, z = cz * S;
      m4.makeRotationY(Math.random() * 6.28); m4.setPosition(x, 0.53, z); bi.setMatrixAt(i, m4);
      addProp({ x0: x - 0.42, z0: z - 0.42, x1: x + 0.42, z1: z + 0.42, h: 1.05 });
    });
    bi.instanceMatrix.needsUpdate = true; dressing.add(bi);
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
    ak47: [0x2c2b2d, 0x8b4f22, true], galil: [0x34342f, 0x7d7152], m4a1: [0x2a2b2e, 0x2f3034], famas: [0x4a4d4a, 0x3a3c3a],
    mp5: [0x2b2c30, 0x232427], pump: [0x2a2a2c, 0x6e4421, true], awp: [0x4d5a3c, 0x4d5a3c], glock: [0x2b2c2e, 0x232325], usp: [0x2e2f31, 0x262628],
    deagle: [0x9a9892, 0x2a2a2a], knife: [0xb9bbbe, 0x2a2622], he: [0x3c5230, 0x3c5230]
  };
  const geoCache = {};
  function gunGeo(id) {
    if (geoCache[id]) return geoCache[id];
    const parts = { body: [], furn: [], dark: [], metal: [], lens: [] };
    const A = (role, geo, x, y, z, r, s) => parts[role].push({ geo: xf(geo, [x || 0, y || 0, z || 0], r, s) });
    let mz = -0.6, mzY = 0.01, grip = [0, -0.075, 0.05], fore = [-0.004, -0.045, -0.36];
    if (id === 'ak47' || id === 'galil') {
      A('body', rbox(0.048, 0.07, 0.36, 0.01), 0, 0, -0.12);
      A('body', cylZ(0.021, 0.021, 0.3, 14), 0, 0.03, -0.11, null, [1.05, 1, 1]);
      A('furn', prof([[-0.05, 0.025], [-0.05, -0.03], [-0.3, -0.075], [-0.338, -0.08], [-0.338, 0.006], [-0.3, 0.014]], 0.04));
      A(id === 'ak47' ? 'furn' : 'dark', prof([[-0.03, -0.03], [-0.065, -0.03], [-0.095, -0.135], [-0.06, -0.14]], 0.032));
      A('furn', rbox(0.054, 0.05, 0.17, 0.02), 0, -0.012, -0.385);
      A('furn', rbox(0.04, 0.03, 0.13, 0.013), 0, 0.03, -0.37);
      A('dark', cylZ(0.011, 0.011, 0.22, 12), 0, 0.008, -0.56); A('dark', cylZ(0.016, 0.016, 0.045, 12), 0, 0.008, -0.665);
      A('dark', rbox(0.02, 0.02, 0.03, 0.006), 0, 0.028, -0.62); A('dark', rbox(0.006, 0.03, 0.006, 0.002), 0, 0.048, -0.625);
      A('dark', rbox(0.03, 0.014, 0.04, 0.004), 0, 0.045, -0.26);
      A('body', prof([[0.03, -0.03], [0.095, -0.03], ['q', 0.105, -0.12, 0.165, -0.205], [0.118, -0.222], ['q', 0.05, -0.135, 0.03, -0.03]], 0.03));
      A('dark', tguard(-0.035, 0.01)); A('dark', rbox(0.006, 0.02, 0.008, 0.002), 0, -0.042, 0.012);
      // v2.0 detail: cleaning rod, front-sight ears, rear sight leaf, receiver rivets, dust-cover rib, selector lever
      A('dark', cylZ(0.003, 0.003, 0.36, 6), 0, -0.012, -0.55); A('dark', rbox(0.004, 0.026, 0.01, 0.001), 0.009, 0.05, -0.625); A('dark', rbox(0.004, 0.026, 0.01, 0.001), -0.009, 0.05, -0.625);
      A('dark', rbox(0.022, 0.012, 0.03, 0.003), 0, 0.058, -0.25); A('dark', rbox(0.03, 0.004, 0.22, 0.001), 0, 0.037, -0.1);
      for (const z of [-0.2, -0.04]) { A('metal', new THREE.SphereGeometry(0.004, 6, 4), 0.025, -0.005, z); A('metal', new THREE.SphereGeometry(0.004, 6, 4), -0.025, -0.005, z); }
      A('metal', rbox(0.004, 0.012, 0.07, 0.001), 0.026, 0.012, -0.06);
      mz = -0.69; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.045, -0.385];
    } else if (id === 'm4a1' || id === 'famas') {
      A('body', rbox(0.046, 0.055, 0.32, 0.008), 0, 0.012, -0.12);
      A('body', rbox(0.04, 0.045, 0.19, 0.008), 0, -0.035, -0.06);
      A('dark', rbox(0.024, 0.012, 0.3, 0.003), 0, 0.045, -0.12); A('dark', rbox(0.024, 0.03, 0.04, 0.004), 0, 0.065, -0.01);
      A('dark', cylZ(0.017, 0.017, 0.13, 12), 0, 0.005, 0.105);
      A('furn', prof([[-0.1, 0.03], [-0.29, 0.035], [-0.3, -0.07], [-0.27, -0.078], [-0.2, -0.025], [-0.1, -0.02]], 0.042));
      A('furn', cylZ(0.028, 0.028, 0.2, 14), 0, 0.005, -0.38); A('dark', cylZ(0.031, 0.031, 0.015, 14), 0, 0.005, -0.285);
      A('dark', cylZ(0.009, 0.009, 0.2, 10), 0, 0.005, -0.575); A('dark', cylZ(0.012, 0.013, 0.045, 10), 0, 0.005, -0.69);
      A('dark', prof([[0.48, 0.028], [0.51, 0.028], [0.502, 0.085], [0.49, 0.085]], 0.012));
      A('body', prof([[0.03, -0.055], [0.085, -0.055], ['q', 0.09, -0.13, 0.11, -0.2], [0.07, -0.205], ['q', 0.045, -0.13, 0.03, -0.055]], 0.026));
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
      A('body', prof([[0.04, -0.034], [0.075, -0.034], ['q', 0.09, -0.12, 0.13, -0.2], [0.105, -0.21], ['q', 0.055, -0.12, 0.04, -0.034]], 0.022));
      A('dark', prof([[-0.03, -0.034], [-0.065, -0.034], [-0.09, -0.13], [-0.055, -0.135]], 0.03));
      A('dark', cylZ(0.006, 0.006, 0.2, 8), 0.018, 0.0, 0.15); A('dark', cylZ(0.006, 0.006, 0.2, 8), -0.018, 0.0, 0.15);
      A('dark', rbox(0.05, 0.09, 0.02, 0.01), 0, -0.02, 0.255); A('dark', tguard(-0.034, 0.005));
      mz = -0.45; mzY = 0.008; grip = [0, -0.075, 0.05]; fore = [-0.004, -0.045, -0.31];
    } else if (id === 'pump') {
      A('body', rbox(0.05, 0.07, 0.22, 0.012), 0, 0, -0.05);
      A('dark', cylZ(0.016, 0.016, 0.52, 14), 0, 0.016, -0.42); A('metal', new THREE.SphereGeometry(0.005, 6, 4), 0, 0.034, -0.675);
      A('dark', cylZ(0.014, 0.014, 0.4, 12), 0, -0.022, -0.36);
      A('furn', rbox(0.052, 0.046, 0.15, 0.02), 0, -0.024, -0.33);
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
      A('metal', cylX(0.006, 0.05, 8), 0.04, 0.02, 0.0); A('metal', new THREE.SphereGeometry(0.012, 10, 8), 0.066, 0.02, 0.0);
      A('dark', rbox(0.034, 0.04, 0.07, 0.006), 0, -0.045, -0.08); A('dark', tguard(-0.04, 0.03));
      mz = -0.9; mzY = 0.012; grip = [0, -0.08, 0.08]; fore = [-0.004, -0.05, -0.36];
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
      A('dark', rbox(0.003, sh * 0.5, 0.04, 0.001), sw / 2, (dg ? 0.022 : 0.018), -sl * 0.35); A('dark', rbox(0.03, 0.01, 0.045, 0.003), 0, -0.133, -0.03);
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
    const roles = {};
    for (const k in parts) if (parts[k].length) roles[k] = projUV(merge(parts[k], false), 3.2);
    geoCache[id] = { roles, mz, mzY, grip, fore };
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
    for (const role in G3.roles) { const m = new THREE.Mesh(G3.roles[role], (matFn || gunMat)(id, role, skinId)); m.castShadow = true; g.add(m); }
    return g;
  }
  function randomSkinFor(id) { if (!SK || id === 'he') return null; const l = SK.forWeapon(id); return l.length && Math.random() < (id === 'knife' ? 0.35 : 0.65) ? l[Math.floor(Math.random() * l.length)].id : null; }

  // ---------- bot models: smooth humanoids (lathe torso, capsule limbs, helmet / balaclava), vertex coloured, one shared material
  const botMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.0, flatShading: false });
  const SKINC = 0xc99872;
  const TEAMC = {
    T:  { band: 0xd01426, plate: 0x6a6440, shirt: 0xb89a68, pants: 0x7d6a44, vest: 0x5f5a36, pouch: 0x4c4729, mask: 0x272421, cap: 0x5a5134, boots: 0x2a2018, glove: 0x3a2d1e, belt: 0x3a2f20, pad: 0x4c4729, forearm: SKINC },
    CT: { band: 0x2f86e8, plate: 0x34425e, shirt: 0x5f6f8c, pants: 0x3e4c66, vest: 0x2c3852, pouch: 0x24304a, helmet: 0x3a4a62, visor: 0x151b26, boots: 0x16181c, glove: 0x23272e, belt: 0x20242c, pad: 0x262d3c, forearm: 0x5a6a86 }
  };
  const ARM_L1 = 0.31, ARM_L2 = 0.34;
  const botGeoCache = {};
  const V2 = (r, y) => new THREE.Vector2(r, y);
  function botGeos(team) {
    if (botGeoCache[team]) return botGeoCache[team];
    const C = TEAMC[team], P = (geo, color, p, r, s) => ({ geo: xf(geo, p, r, s), color });
    const cap = (r, len, rs, cs) => new THREE.CapsuleGeometry(r, Math.max(0.001, len), Math.min(rs || 3, 3), Math.min(cs || 8, 8));
    // torso in hips space (hips at 0.86 m): pelvis, rounded chest, shoulders, neck, vest with pouches, belt
    const torso = merge([
      P(new THREE.LatheGeometry([V2(0.001, -0.02), V2(0.15, -0.02), V2(0.155, 0.08), V2(0.17, 0.22), V2(0.19, 0.38), V2(0.19, 0.47), V2(0.165, 0.55), V2(0.1, 0.61), V2(0.001, 0.625)], 12), C.shirt, null, null, [1.2, 1, 0.72]),
      P(new THREE.SphereGeometry(0.16, 10, 7), C.pants, [0, 0.0, 0], null, [1.12, 0.62, 0.82]),
      P(new THREE.CylinderGeometry(0.188, 0.188, 0.05, 10), C.belt, [0, 0.05, 0], null, [1.02, 1, 0.74]),
      P(new THREE.LatheGeometry([V2(0.172, 0.15), V2(0.2, 0.2), V2(0.206, 0.32), V2(0.204, 0.44), V2(0.186, 0.52), V2(0.165, 0.55)], 12), C.vest, null, null, [1.2, 1, 0.8]),
      P(cap(0.036, 0.05, 3, 8), C.pouch, [-0.085, 0.27, -0.165], [0, 0, 0], [1.1, 1, 0.6]),
      P(cap(0.036, 0.05, 3, 8), C.pouch, [0, 0.27, -0.168], [0, 0, 0], [1.1, 1, 0.6]),
      P(cap(0.036, 0.05, 3, 8), C.pouch, [0.085, 0.27, -0.165], [0, 0, 0], [1.1, 1, 0.6]),
      P(cap(0.03, 0.04, 3, 8), C.pouch, [0.12, 0.42, -0.15], [0, 0, 0.3], [1, 1, 0.6]),
      P(cap(0.07, 0.12, 3, 10), C.pouch, [0, 0.36, 0.165], [0, 0, Math.PI / 2], [1, 1, 0.55]), // back pouch / radio
      P(new THREE.SphereGeometry(0.078, 10, 7), C.shirt, [-0.205, 0.52, -0.01], null, [1, 0.9, 1]),
      P(new THREE.SphereGeometry(0.078, 10, 7), C.shirt, [0.205, 0.52, -0.01], null, [1, 0.9, 1]),
      P(new THREE.CylinderGeometry(0.052, 0.064, 0.13, 10), team === 'T' ? C.mask : SKINC, [0, 0.665, 0]),
      // v2.0: armour plate carrier front/back, collar, team-colour chest stripe and radio antenna
      P(new THREE.BoxGeometry(0.27, 0.2, 0.035), C.plate, [0, 0.4, -0.205], [-0.06, 0, 0]),
      P(new THREE.BoxGeometry(0.28, 0.24, 0.035), C.plate, [0, 0.38, 0.19], [0.05, 0, 0]),
      P(new THREE.BoxGeometry(0.2, 0.025, 0.02), C.band, [0, 0.47, -0.226], [-0.06, 0, 0]),
      P(new THREE.TorusGeometry(0.075, 0.022, 6, 14), C.vest, [0, 0.6, 0], [Math.PI / 2, 0, 0], [1.15, 1, 1]),
      P(new THREE.CylinderGeometry(0.004, 0.006, 0.32, 5), 0x111111, [0.07, 0.6, 0.2], [0.2, 0, 0])
    ], true);
    // head group space (head centre at hips + 0.78 = 1.64 m: matches the head hitbox at eye height + 0.03)
    const face = (base) => [
      P(new THREE.SphereGeometry(0.115, 10, 7), base, null, null, [0.95, 1.1, 1.02]),
      P(new THREE.SphereGeometry(0.022, 6, 4), base, [0, -0.012, -0.116], null, [0.8, 1, 1]), // nose
      P(new THREE.SphereGeometry(0.026, 6, 4), base, [-0.108, 0.0, 0.005], null, [0.5, 1, 0.8]),
      P(new THREE.SphereGeometry(0.026, 6, 4), base, [0.108, 0.0, 0.005], null, [0.5, 1, 0.8])
    ];
    let head, headAlt = null;
    if (team === 'T') {
      const eyes = [
        P(new THREE.SphereGeometry(0.118, 14, 2, Math.PI * 1.5 - 0.75, 1.5, Math.PI / 2 - 0.2, 0.17), SKINC, [0, 0.0, 0], null, [0.95, 1.1, 1.02]),
        P(new THREE.SphereGeometry(0.012, 6, 4), 0x1a1410, [-0.036, 0.022, -0.108]), P(new THREE.SphereGeometry(0.012, 6, 4), 0x1a1410, [0.036, 0.022, -0.108])
      ];
      head = merge([...face(C.mask), ...eyes], true); // balaclava with eye opening
      headAlt = merge([...face(SKINC), // cap + shades variant
        P(new THREE.SphereGeometry(0.122, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), C.cap, [0, 0.018, 0], null, [0.97, 1.05, 1.04]),
        P(new THREE.CylinderGeometry(0.075, 0.075, 0.01, 10), C.cap, [0, 0.03, -0.11], [0.12, 0, 0], [1, 1, 0.75]),
        P(cap(0.016, 0.08, 3, 8), 0x111111, [0, 0.022, -0.106], [0, 0, Math.PI / 2], [1, 1, 0.6]),
        P(new THREE.SphereGeometry(0.105, 12, 4, 0, Math.PI * 2, Math.PI / 2 + 0.25, Math.PI / 2 - 0.25), 0x3a2a1c, [0, -0.005, -0.004], null, [0.97, 1.1, 1.05]) // beard
      ], true);
    } else {
      head = merge([...face(SKINC),
        P(new THREE.SphereGeometry(0.138, 14, 7, 0, Math.PI * 2, 0, 1.38), C.helmet, [0, 0.02, 0.004], null, [1, 0.96, 1.08]),
        P(new THREE.TorusGeometry(0.135, 0.009, 4, 18), C.helmet, [0, 0.045, 0.004], [Math.PI / 2, 0, 0], [1, 1.08, 1]),
        P(cap(0.022, 0.075, 3, 8), C.visor, [0, 0.09, -0.125], [0, 0, Math.PI / 2], [1, 1, 0.7]), // goggles on the helmet
        P(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), C.visor, [-0.112, -0.05, 0.0], [0, 0, 0.12]),
        P(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), C.visor, [0.112, -0.05, 0.0], [0, 0, -0.12]),
        P(new THREE.SphereGeometry(0.012, 6, 4), 0x1a1410, [-0.036, 0.018, -0.106]), P(new THREE.SphereGeometry(0.012, 6, 4), 0x1a1410, [0.036, 0.018, -0.106])
      ], true);
    }
    // arms: segments run along +z (shoulder -> elbow, elbow -> hand), length 0.3 each, posed by solveArm
    const upArm = merge([P(cap(0.058, ARM_L1 - 0.116, 4, 10), C.shirt, null, [Math.PI / 2, 0, 0]), P(new THREE.SphereGeometry(0.05, 10, 8), C.pad, [0, 0, ARM_L1 / 2 - 0.01], null, [1.05, 1.05, 0.8]),
      P(new THREE.CylinderGeometry(0.062, 0.062, 0.05, 10), C.band, [0, 0, -0.06], [Math.PI / 2, 0, 0])], true); // team armband
    const loArm = merge([
      P(cap(0.049, ARM_L2 - 0.098 - 0.05, 4, 10), C.forearm, [0, 0, -0.025], [Math.PI / 2, 0, 0]),
      P(new THREE.CylinderGeometry(0.053, 0.05, 0.05, 10), C.glove, [0, 0, ARM_L2 / 2 - 0.05], [Math.PI / 2, 0, 0]),
      P(new THREE.SphereGeometry(0.046, 10, 7), C.glove, [0, -0.005, ARM_L2 / 2], null, [0.8, 0.85, 1.15])
    ], true);
    // legs: thigh in the hip pivot, shin + boot in the knee pivot
    const thigh = merge([
      P(cap(0.088, 0.46 - 0.176, 4, 12), C.pants, [0, -0.215, 0]),
      P(cap(0.034, 0.06, 3, 8), C.pouch, [0, -0.24, -0.07], null, [1.2, 1, 0.6]),
      P(new THREE.SphereGeometry(0.06, 10, 8), C.pad, [0, -0.445, -0.06], null, [1.1, 1.1, 0.7])
    ], true);
    const shin = merge([
      P(cap(0.07, 0.4 - 0.14, 4, 12), C.pants, [0, -0.19, 0]),
      P(new THREE.CylinderGeometry(0.074, 0.08, 0.09, 10), C.boots, [0, -0.31, 0]),
      P(cap(0.062, 0.14, 4, 10), C.boots, [0, -0.35, -0.045], [Math.PI / 2, 0, 0], [1, 1, 0.82])
    ], true);
    botGeoCache[team] = { torso, head, headAlt, upArm, loArm, thigh, shin };
    return botGeoCache[team];
  }
  function makeBot(team) {
    const B = botGeos(team), g = new THREE.Group();
    const mk = (geo, parent) => { const m = new THREE.Mesh(geo, botMat); m.castShadow = true; parent.add(m); return m; };
    const hips = new THREE.Group(); hips.position.y = 0.86; g.add(hips);
    mk(B.torso, hips);
    const head = new THREE.Group(); head.position.y = 0.78; hips.add(head);
    mk(team === 'T' && B.headAlt && Math.random() < 0.4 ? B.headAlt : B.head, head);
    const arms = [];
    for (const side of [-1, 1]) arms.push({ up: mk(B.upArm, hips), lo: mk(B.loArm, hips), sh: side < 0 ? new THREE.Vector3(-0.19, 0.53, -0.08) : new THREE.Vector3(0.215, 0.53, 0.0), side }); // bladed stance: support shoulder forward
    const legs = [];
    for (const side of [-1, 1]) {
      const hp = new THREE.Group(); hp.position.set(side * 0.1, 0.86, 0); g.add(hp);
      mk(B.thigh, hp);
      const kn = new THREE.Group(); kn.position.y = -0.46; hp.add(kn);
      mk(B.shin, kn);
      legs.push({ hp, kn });
    }
    // gun held in the hands (model swapped per weapon)
    const gun = new THREE.Group(); gun.position.set(0.05, 0.43, -0.3); hips.add(gun);
    const muzzle = new THREE.Object3D(); gun.add(muzzle);
    g.userData = { hips, head, arms, legs, gun, muzzle, team, gunId: null, gunMesh: null, skins: {}, phase: Math.random() * 6.28, dead: false, deadRoll: 0, fall: 0 };
    scene.add(g);
    return g;
  }
  // third-person weapon (shared geometry and materials; grouped per weapon + skin and cloned per bot)
  const tpCache = {};
  function tpGun(id, skinId) {
    const key = id + '|' + (skinId || '');
    if (!tpCache[key]) {
      const G3 = gunGeo(id);
      tpCache[key] = { g: gunGroup(id, skinId), mz: G3.mz, mzY: G3.mzY, grip: G3.grip, fore: G3.fore || [-0.14, -0.2, 0.1] };
    }
    return tpCache[key];
  }
  function setBotGun(mesh, id) {
    const u = mesh.userData; if (u.gunId === id) return;
    if (u.gunMesh) u.gun.remove(u.gunMesh);
    if (!(id in u.skins)) u.skins[id] = randomSkinFor(id);
    const t = tpGun(id, u.skins[id]); u.gunMesh = t.g.clone(); u.gun.add(u.gunMesh); u.gunId = id; u.grip = t.grip; u.fore = t.fore; u.muzzle.position.set(0, t.mzY, t.mz);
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
    _bend.set(arm.side * 0.6, -1, 0.2);
    const dn = _d.clone().normalize(); _bend.addScaledVector(dn, -_bend.dot(dn)).normalize();
    _e.copy(sh).addScaledVector(dn, along).addScaledVector(_bend, h);
    seg(arm.up, sh, _e); seg(arm.lo, _e, hand);
  }
  function gunPoint(u, p, aim, out) { // gun-space point -> hips space (gun rotates about x by aim)
    const c = Math.cos(aim), sn = Math.sin(aim);
    return out.set(u.gun.position.x + p[0], u.gun.position.y + p[1] * c - p[2] * sn, u.gun.position.z + p[1] * sn + p[2] * c);
  }
  function removeBot(mesh) { scene.remove(mesh); }
  function resetBot(mesh) { const u = mesh.userData; u.gunId = null; u.dead = false; u.fall = 0; u.skins = {}; if (u.gunMesh) { u.gun.remove(u.gunMesh); u.gunMesh = null; } mesh.rotation.set(0, 0, 0); mesh.position.y = 0; mesh.visible = true; u.hips.position.y = 0.86; }
  function killBot(mesh, rel) { const u = mesh.userData; u.dead = true; u.fall = 0; u.deadRoll = rel; }
  function poseBot(mesh, a, dt) {
    const u = mesh.userData;
    mesh.position.set(a.pos.x, a.pos.y, a.pos.z);
    if (u.dead) { // tip over and drop, limbs go slack
      u.fall = Math.min(1, u.fall + dt * 2.6);
      const f = 1 - Math.pow(1 - u.fall, 3);
      mesh.rotation.set(-Math.PI / 2 * f * Math.cos(u.deadRoll), a.yaw, Math.PI / 2 * f * Math.sin(u.deadRoll) * 0.6);
      mesh.position.y = a.pos.y + 0.12 * f;
      u.hips.position.y = 0.86 - 0.2 * f;
      u.head.rotation.x = 0.4 * f;
      u.legs[0].kn.rotation.x = -0.5 * f; u.legs[1].kn.rotation.x = -0.2 * f;
      return;
    }
    mesh.rotation.set(0, a.yaw, 0);
    const sp = Math.hypot(a.vel.x, a.vel.z);
    const duck = a.ducked ? 1 : 0;
    u.hips.position.y = 0.86 - duck * 0.36;
    u.head.rotation.x = -a.pitch * 0.6;
    const stride = Math.min(1, sp / 5.5), run = !a.ducked && sp > 3.6 && a.onGround ? Math.min(1, (sp - 3.6) / 1.6) : 0;
    a.walkPhase = (a.walkPhase || 0) + dt * (3 + sp * 1.7);
    const sw = Math.sin(a.walkPhase) * stride * (a.ducked ? 0.35 : 0.8 + 0.25 * run);
    const sw2 = Math.cos(a.walkPhase) * stride * 0.35;
    for (const l of u.legs) l.hp.position.y = 0.86 - duck * 0.36;
    // hip pivots: + swings the thigh forward (-z); knees: - bends the shin back (feet behind the knee)
    // crouch: 0.46 cos(1.1) + 0.40 cos(0.756) = 0.50 m, matching the lowered hips
    for (let i = 0; i < 2; i++) {
      const s = i ? -sw : sw;
      u.legs[i].hp.rotation.x = duck ? 1.1 + s * 0.35 : s;
      u.legs[i].kn.rotation.x = duck ? -1.856 : -(Math.max(0, -s) * 1.1 + 0.06 * stride);
    }
    if (!a.onGround) { u.legs[0].hp.rotation.x = 0.55; u.legs[1].hp.rotation.x = -0.2; u.legs[0].kn.rotation.x = -0.9; u.legs[1].kn.rotation.x = -0.5; }
    u.hips.rotation.y = sw2 * 0.12; // slight torso twist with the stride
    // v2.0 running: lean into the run, bounce on each step, head stays level
    u.hips.rotation.x += ((-0.16 * run) - u.hips.rotation.x) * Math.min(1, dt * 8);
    u.hips.position.y += Math.abs(Math.sin(a.walkPhase)) * 0.035 * stride * (1 + run);
    u.head.rotation.x -= u.hips.rotation.x;
    // gun + two-bone arms reaching the grip and foregrip
    setBotGun(mesh, a.cur === 'knife' ? 'knife' : a.cur === 'he' ? 'he' : a[a.cur] || 'glock');
    const aim = Math.max(-0.6, Math.min(0.6, -a.pitch));
    u.gun.position.set(0.05 + sw2 * 0.01, 0.43 + Math.abs(sw2) * 0.015, -0.3);
    u.gun.rotation.set(aim, 0, 0);
    solveArm(u.arms[1], gunPoint(u, u.grip, aim, _a));
    solveArm(u.arms[0], gunPoint(u, u.fore, aim, _a));
  }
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
  vmScene.add(new THREE.HemisphereLight(0xe6eef8, 0x8a6a40, 1.5)); const vmRim = new THREE.DirectionalLight(0xbfd8ff, 0.8); vmRim.position.set(-1, 0.3, -0.6); vmScene.add(vmRim);
  const vmSun = new THREE.DirectionalLight(0xffeec4, 1.6); vmSun.position.set(0.4, 1, 0.3); vmScene.add(vmSun);
  const worldMuzzle = new THREE.PointLight(0xffb85a, 0, 10, 1.6); scene.add(worldMuzzle);
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x5a5648, roughness: 0.85, metalness: 0 });
  const gloveDark = new THREE.MeshStandardMaterial({ color: 0x2c2a26, roughness: 0.9, metalness: 0 });
  const sleeveT = new THREE.MeshStandardMaterial({ color: 0xb08a52, roughness: 0.9, metalness: 0 });
  const sleeveCT = new THREE.MeshStandardMaterial({ color: 0x5a6e94, roughness: 0.9, metalness: 0 });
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
  function buildVM(id, team, skinId) {
    const g = new THREE.Group();
    const gun = gunGroup(id, skinId); g.add(gun);
    const G3 = gunGeo(id);
    const sleeve = team === 'T' ? sleeveT : sleeveCT;
    const muzzleZ = G3.mz;
    const pistol = id === 'glock' || id === 'usp' || id === 'deagle';
    // arms: hands on the grip / foregrip, tapered sleeves running down and back out of frame
    const armR = new THREE.Group(); g.add(armR);
    const armL = new THREE.Group(); g.add(armL);
    const gripP = V3(G3.grip[0], G3.grip[1], G3.grip[2]);
    armR.add(new THREE.Mesh(gloveGeo(gripP, false), gloveMat));
    const wristR = gripP.clone().add(V3(0.035, -0.06, 0.07));
    armR.add(new THREE.Mesh(merge([{ geo: between(wristR, V3(0.17, -0.44, 0.32), 0.029, 0.046, 14) }, { geo: xf(new THREE.SphereGeometry(0.03, 12, 8), [wristR.x, wristR.y, wristR.z]) }], false), sleeve));
    if (G3.fore) {
      const foreP = V3(G3.fore[0], G3.fore[1], G3.fore[2]);
      armL.add(new THREE.Mesh(gloveGeo(foreP, true), pistol ? gloveDark : gloveMat));
      const wristL = foreP.clone().add(V3(-0.045, -0.06, 0.075));
      armL.add(new THREE.Mesh(merge([{ geo: between(wristL, V3(-0.25, -0.44, 0.28), 0.029, 0.046, 14) }, { geo: xf(new THREE.SphereGeometry(0.03, 12, 8), [wristL.x, wristL.y, wristL.z]) }], false), sleeve));
    }
    // muzzle flash
    const flashGroup = new THREE.Group(); flashGroup.position.set(0, G3.mzY, muzzleZ); gun.add(flashGroup);
    const fTex = flashTex();
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: fTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    flashGroup.add(fl);
    const fl2 = fl.clone(); fl2.rotation.z = Math.PI / 2; flashGroup.add(fl2);
    flashGroup.visible = false;
    const light = new THREE.PointLight(0xffc268, 0, 9); light.position.set(0, 0.05, muzzleZ - 0.2); gun.add(light);
    g.userData = { gun, armL, armR, flash: flashGroup, light, muzzleZ, id };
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
  function previewSet(id, skinId) {
    if (!pv || pv.failed) return;
    const key = id + '|' + (skinId || ''); if (pv.key === key) return; pv.key = key;
    if (pv.item) pv.holder.remove(pv.item);
    // materials belong to this second GL context: clone the shared ones and give them this renderer's environment
    const matFn = (wid, role, sk) => { const k = wid + '|' + role + '|' + (sk || ''); if (!pv.mats[k]) { const m = gunMat(wid, role, sk).clone(); m.envMap = pv.env; pv.mats[k] = m; } return pv.mats[k]; };
    const g = gunGroup(id, skinId, matFn);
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
  const vmCache = {};
  let vm = null, vmId = null, drawT = 0, shellT = 0;
  function vmSet(id, team) {
    const sk = (SK && equipped[id] && SK.get(equipped[id])) ? equipped[id] : null, key = id + team + '|' + (sk || '');
    if (vmId === key) return;
    if (vm) vm.visible = false;
    if (!vmCache[key]) { vmCache[key] = buildVM(id, team, sk); vmRoot.add(vmCache[key]); }
    vm = vmCache[key]; vm.visible = true; vmId = key; drawT = 0.45;
  }
  function vmDraw() { drawT = 0.45; }
  let flashT = 0;
  function vmFire(id) {
    flashT = 0.055;
    if (vm) { vm.userData.flash.visible = true; vm.userData.flash.rotation.z = Math.random() * 6.28; const s = rnd(0.75, 1.3); vm.userData.flash.scale.set(s, s, s); vm.userData.light.intensity = 3; worldMuzzle.intensity = 10; }
    if (id !== 'knife' && id !== 'he') ejectShell();
  }
  const camPos = new THREE.Vector3(), camDir = new THREE.Vector3();
  function vmUpdate(dt, st) {
    vmSet(st.id, st.team);
    if (!vm) return;
    const u = vm.userData;
    flashT -= dt; if (flashT <= 0) { u.flash.visible = false; u.light.intensity = Math.max(0, u.light.intensity - dt * 60); }
    worldMuzzle.intensity = Math.max(0, worldMuzzle.intensity - dt * 200); worldMuzzle.position.copy(camera.position).addScaledVector(camDir.set(0, 0, -1).applyQuaternion(camera.quaternion), 0.8);
    const bobA = Math.min(1, st.speed / 6) * (st.onGround ? 1 : 0.2);
    const bx = Math.sin(st.time * 9) * 0.013 * bobA, by = Math.abs(Math.cos(st.time * 9)) * 0.011 * bobA;
    let px = 0.17 + bx - Math.max(-0.05, Math.min(0.05, st.swayX * 0.5));
    let py = -0.175 + by + Math.max(-0.05, Math.min(0.05, st.swayY * 0.5)) - (st.ducked ? 0.015 : 0);
    let pz = -0.52 + st.kick * 0.055;
    let rx = st.kick * 0.14, ry = 0, rz = 0;
    if (drawT > 0) { drawT -= dt; const f = drawT / 0.45; py -= f * 0.3; rx -= f * 0.9; }
    if (st.reload >= 0) { // reload: dip, roll, mag swap
      const r = st.reload, s = Math.sin(Math.min(1, r) * Math.PI);
      py -= s * 0.22; rz = s * 0.7; rx += s * 0.25; px += s * 0.03;
    } else if (st.inspect > 0) {
      const p = 1 - st.inspect / 2.2, s = Math.sin(p * Math.PI);
      py -= s * 0.1; rz = Math.sin(p * Math.PI * 2) * 0.9; ry = s * 0.5; px -= s * 0.04;
    }
    if (st.landed) vmLand = 0.12;
    if (vmLand > 0) { vmLand -= dt; py -= vmLand * 0.4; }
    vm.position.set(px, py, pz); vm.rotation.set(rx, ry, rz);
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
  function makeNade() {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshLambertMaterial({ color: 0x334728 }));
    m.castShadow = true; scene.add(m); return m;
  }
  function removeObj(m) { scene.remove(m); }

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
    renderer.render(scene, camera);
    lastStats = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ms: +(performance.now() - t0).toFixed(1), shadow: sh };
    if (showVM) {
      renderer.autoClear = false; renderer.clearDepth();
      renderer.render(vmScene, vmCam);
      renderer.autoClear = true;
    }
  }
  function resize(w, h) { vmCam.aspect = w / h; vmCam.updateProjectionMatrix(); }

  // ---------- HUD art (kill-feed icons, status icons, title lily)
  const iconCache = {};
  function icon(id) {
    if (iconCache[id]) return iconCache[id];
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
      const long = ['ak47', 'm4a1', 'galil', 'famas', 'awp', 'mp5'].indexOf(id) >= 0;
      if (id === 'pump') {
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
  function stats() { return { last: lastStats, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs.length, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; }
  function vmInfo() { return vm ? { pos: vm.position.toArray(), rot: vm.rotation.toArray().slice(0, 3), vis: vm.visible, root: vmRoot.visible, kids: vm.children.length, id: vmId, cam: [vmCam.aspect, vmCam.fov], parentOk: vm.parent === vmRoot } : null; }
  return { setMap, setSkins, previewOpen, previewSet, previewClose, skinsAvailable: !!SK, setShadowRate, stats, vmInfo, makeBot, removeBot, resetBot, killBot, poseBot, botMuzzle, makeBomb: getBomb, bombBlink, makeNade, removeObj,
    vmUpdate, vmFire, vmDraw, muzzleWorld, tracer, impact, blood, explosion, clearDecals,
    update, render, resize, menuCamera, icon, drawHudIcon, drawLily };
}
})();
