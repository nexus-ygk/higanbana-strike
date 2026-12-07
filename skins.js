// HIGANBANA STRIKE v1.2 - weapon finishes: original procedural skin patterns painted on 2D canvases.
// Exposes window.HGBSkins = { RARITY, LIST, KNIFE, get(id), forWeapon(wid), canvas(id, size), swatch(id) }.
// Every pattern is drawn here with canvas calls (no image files). Names are original.
(function () {
'use strict';

const RARITY = {
  consumer:   { name: 'Consumer Grade',   color: '#b0c3d9', order: 0 },
  industrial: { name: 'Industrial Grade', color: '#5e98d9', order: 1 },
  milspec:    { name: 'Mil-Spec Grade',   color: '#4b69ff', order: 2 },
  restricted: { name: 'Restricted',       color: '#8847ff', order: 3 },
  classified: { name: 'Classified',       color: '#d32ce6', order: 4 },
  covert:     { name: 'Covert',           color: '#eb4b4b', order: 5 },
  gold:       { name: '\u2605 Rare Special', color: '#e4ae39', order: 6 }
};

// rough/metal feed MeshStandardMaterial; knife: true = knife-only finish
const LIST = [
  { id: 'desert_camo',  name: 'Desert Camo',          rarity: 'consumer',   rough: 0.85, metal: 0.05 },
  { id: 'arctic_digi',  name: 'Arctic Digital',       rarity: 'industrial', rough: 0.8,  metal: 0.05 },
  { id: 'carbon_fiber', name: 'Carbon Fiber',         rarity: 'industrial', rough: 0.45, metal: 0.25 },
  { id: 'ocean_wave',   name: 'Ocean Wave',           rarity: 'milspec',    rough: 0.55, metal: 0.1 },
  { id: 'tiger_orange', name: 'Tiger Stripe Orange',  rarity: 'milspec',    rough: 0.6,  metal: 0.1 },
  { id: 'toxic_hazard', name: 'Toxic Hazard',         rarity: 'milspec',    rough: 0.6,  metal: 0.15 },
  { id: 'sakura_pink',  name: 'Sakura Pink',          rarity: 'restricted', rough: 0.55, metal: 0.05 },
  { id: 'neon_circuit', name: 'Neon Circuit',         rarity: 'restricted', rough: 0.4,  metal: 0.3, glow: 0.35 },
  { id: 'redline_black',name: 'Redline Black',        rarity: 'classified', rough: 0.5,  metal: 0.2 },
  { id: 'midnight_gal', name: 'Midnight Galaxy',      rarity: 'classified', rough: 0.35, metal: 0.2, glow: 0.25 },
  { id: 'gold_leaf',    name: 'Gold Leaf',            rarity: 'covert',     rough: 0.3,  metal: 0.7 },
  { id: 'higanbana',    name: 'Higanbana Bloom',      rarity: 'covert',     rough: 0.45, metal: 0.15 },
  // knife-only finishes
  { id: 'k_damascus',   name: 'Damascus Ember',       rarity: 'gold', rough: 0.3,  metal: 0.75, knife: true },
  { id: 'k_lilyfang',   name: 'Lily Fang',            rarity: 'gold', rough: 0.35, metal: 0.5,  knife: true },
  { id: 'k_obsidian',   name: 'Obsidian Fade',        rarity: 'gold', rough: 0.2,  metal: 0.6,  knife: true }
];
const BY_ID = {}; for (const s of LIST) BY_ID[s.id] = s;

// ---------------------------------------------------------------- helpers
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// draw fn at the 9 wrap offsets so shapes crossing an edge tile seamlessly
function wrap(S, fn) { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(ox, oy); }
function blobPath(g, x, y, r, R, n) {
  g.beginPath(); const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const rr = r * (0.65 + R() * 0.7); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * (0.6 + R() * 0.5)]); }
  g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.closePath();
}
function grain(g, S, R, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${a * R()})` : `rgba(0,0,0,${a * R()})`; g.fillRect(R() * S, R() * S, 1 + R() * 1.5, 1 + R() * 1.5); } }

// spider lily head (shared by Higanbana Bloom and Lily Fang)
function lily(g, cx, cy, size, R, cols) {
  const florets = 6;
  g.lineCap = 'round';
  for (let f = 0; f < florets; f++) {
    const fa = f / florets * Math.PI * 2 + R() * 0.4;
    for (let s = 0; s < 5; s++) { // stamens
      const a0 = fa + (s - 2) * 0.12; let x = cx, y = cy, a = a0; const L = size * (0.9 + R() * 0.3), bend = (R() < 0.5 ? -1 : 1) * 0.9;
      g.strokeStyle = cols.stamen; g.lineWidth = Math.max(0.8, size * 0.018); g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 12; i++) { x += Math.cos(a) * L / 12; y += Math.sin(a) * L / 12; a += bend / 12; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = cols.anther; g.beginPath(); g.arc(x, y, Math.max(1, size * 0.03), 0, 7); g.fill();
    }
    for (let p = 0; p < 3; p++) { // recurved petals
      const pa = fa + (p - 1) * 0.35; const L = size * (0.45 + R() * 0.1), w = size * 0.07;
      let x = cx, y = cy, a = pa; const left = [], right = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14, ww = w * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - 0.4 * t); left.push([x - Math.sin(a) * ww, y + Math.cos(a) * ww]); right.push([x + Math.sin(a) * ww, y - Math.cos(a) * ww]); x += Math.cos(a) * L / 14; y += Math.sin(a) * L / 14; a += (p === 1 ? 1 : -1) * t * t * 0.45; }
      g.fillStyle = p % 2 ? cols.petal2 : cols.petal; g.beginPath(); g.moveTo(left[0][0], left[0][1]);
      for (const q of left) g.lineTo(q[0], q[1]); for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]); g.closePath(); g.fill();
    }
  }
  g.fillStyle = cols.core; g.beginPath(); g.arc(cx, cy, size * 0.06, 0, 7); g.fill();
}

// ---------------------------------------------------------------- painters (g, S, R)
const PAINT = {
  desert_camo(g, S, R) {
    g.fillStyle = '#c4aa7a'; g.fillRect(0, 0, S, S);
    for (const [col, n, r] of [['#a88c5e', 9, 40], ['#7f6b48', 8, 30], ['#d9c69c', 7, 24], ['#5f513a', 5, 18]]) {
      for (let i = 0; i < n; i++) { const x = R() * S, y = R() * S, rr = r * (0.7 + R() * 0.6), seed = R() * 1e9; wrap(S, (ox, oy) => { const RR = rng(seed); blobPath(g, x + ox, y + oy, rr, RR, 7); g.fillStyle = col; g.fill(); }); }
    }
    grain(g, S, R, 2500, 0.12);
  },
  arctic_digi(g, S, R) {
    const px = 8, n = S / px, cols = ['#e9eef2', '#cfd8df', '#a7b4be', '#7c8a96', '#bfd6e6'];
    // value noise on a coarse lattice -> blocky digital camo
    const lat = [], L = 8; for (let i = 0; i < L * L; i++) lat.push(R());
    const v = (x, y) => { const gx = x / n * L, gy = y / n * L, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0; const at = (i, j) => lat[((j % L + L) % L) * L + ((i % L + L) % L)]; const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx, b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx; return a + (b - a) * fy; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = v(x, y) * 0.8 + R() * 0.2; g.fillStyle = cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]; g.fillRect(x * px, y * px, px, px); }
  },
  carbon_fiber(g, S) {
    g.fillStyle = '#141518'; g.fillRect(0, 0, S, S);
    const c = 16;
    for (let y = 0; y < S / c; y++) for (let x = 0; x < S / c; x++) {
      const horiz = (x + y) % 2 === 0, gx = x * c, gy = y * c;
      const gr = horiz ? g.createLinearGradient(gx, gy, gx, gy + c) : g.createLinearGradient(gx, gy, gx + c, gy);
      gr.addColorStop(0, '#1c1d21'); gr.addColorStop(0.5, '#3a3d44'); gr.addColorStop(1, '#17181b');
      g.fillStyle = gr; g.fillRect(gx + 1, gy + 1, c - 2, c - 2);
    }
    const sheen = g.createLinearGradient(0, 0, S, S); sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, 'rgba(255,255,255,.06)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen; g.fillRect(0, 0, S, S);
  },
  ocean_wave(g, S, R) {
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#0b2f5a'); bg.addColorStop(0.5, '#124c86'); bg.addColorStop(1, '#0b2f5a');
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    for (let row = 0; row < 8; row++) {
      const y0 = row * S / 8 + 10, ph = R() * 6.28;
      g.strokeStyle = row % 2 ? 'rgba(140,210,255,.75)' : 'rgba(235,248,255,.85)'; g.lineWidth = 3;
      g.beginPath(); for (let x = 0; x <= S; x += 2) { const y = y0 + Math.sin(x / S * Math.PI * 4 + ph) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      for (let k = 0; k < 4; k++) { // curling crests
        const cx = (k + 0.5) * S / 4 - (ph / 6.28) * S / 8, cy = y0 + Math.sin(cx / S * Math.PI * 4 + ph) * 8;
        for (let r = 9; r > 2; r -= 3) { g.strokeStyle = 'rgba(235,248,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy - 6, r, Math.PI * 0.9, Math.PI * 2.3); g.stroke(); }
      }
    }
  },
  tiger_orange(g, S, R) {
    const bg = g.createLinearGradient(0, 0, S, 0); bg.addColorStop(0, '#e2741a'); bg.addColorStop(0.5, '#f29a2e'); bg.addColorStop(1, '#e2741a');
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.fillStyle = '#16100b';
    for (let i = 0; i < 14; i++) {
      const x = i / 14 * S + R() * 8, w = 6 + R() * 9, wav = R() * 6.28;
      [-S, 0, S].forEach((ox) => {
        g.beginPath(); g.moveTo(x + ox, -4);
        for (let y = 0; y <= S + 4; y += 8) g.lineTo(x + ox + Math.sin(y / 30 + wav) * 10 + (y / S) * 18, y);
        for (let y = S + 4; y >= -4; y -= 8) g.lineTo(x + ox + Math.sin(y / 30 + wav) * 10 + (y / S) * 18 + w * (0.3 + 0.7 * Math.abs(Math.sin(y / 40 + wav))), y);
        g.closePath(); g.fill();
      });
    }
  },
  toxic_hazard(g, S, R) {
    g.fillStyle = '#23262a'; g.fillRect(0, 0, S, S); grain(g, S, R, 2000, 0.1);
    // hazard band
    g.save(); g.beginPath(); g.rect(0, S * 0.36, S, S * 0.28); g.clip();
    g.fillStyle = '#f2c81a'; g.fillRect(0, S * 0.36, S, S * 0.28);
    g.fillStyle = '#121212'; for (let x = -S; x < S * 2; x += 32) { g.beginPath(); g.moveTo(x, S * 0.36); g.lineTo(x + 16, S * 0.36); g.lineTo(x + 16 + S * 0.28, S * 0.64); g.lineTo(x + S * 0.28, S * 0.64); g.closePath(); g.fill(); }
    g.restore();
    // trefoil
    const tc = (cx, cy, r) => { g.fillStyle = '#9dff3a'; g.beginPath(); g.arc(cx, cy, r * 0.18, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.5) * r * 0.28, cy + Math.sin(a - 0.5) * r * 0.28); g.arc(cx, cy, r, a - 0.5, a + 0.5); g.lineTo(cx + Math.cos(a + 0.5) * r * 0.28, cy + Math.sin(a + 0.5) * r * 0.28); g.arc(cx, cy, r * 0.28, a + 0.5, a - 0.5, true); g.fill(); } };
    tc(S * 0.22, S * 0.17, 22); tc(S * 0.75, S * 0.83, 22);
    // green drips
    g.fillStyle = 'rgba(140,255,40,.85)';
    for (let i = 0; i < 9; i++) { const x = R() * S, L = 20 + R() * 50, w = 3 + R() * 4; g.fillRect(x - w / 2, S * 0.64, w, L); g.beginPath(); g.arc(x, S * 0.64 + L, w * 0.9, 0, 7); g.fill(); }
  },
  sakura_pink(g, S, R) {
    g.fillStyle = '#f6d6e0'; g.fillRect(0, 0, S, S);
    // branches
    g.strokeStyle = '#5a3a3a'; g.lineCap = 'round';
    for (let b = 0; b < 3; b++) { let x = R() * S, y = R() * S, a = R() * 6.28; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 10; i++) { x += Math.cos(a) * 14; y += Math.sin(a) * 14; a += (R() - 0.5) * 0.8; g.lineTo(x, y); } g.stroke(); }
    const blossom = (x, y, r, col) => { for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; g.fillStyle = col; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.36, a, 0, 7); g.fill(); } g.fillStyle = '#c2305a'; g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill(); g.fillStyle = '#ffe08a'; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.fillRect(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, 1.5, 1.5); } };
    for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, r = 7 + R() * 9, col = ['#ff9fbf', '#ffc2d6', '#ffffff', '#f77fa8'][Math.floor(R() * 4)]; wrap(S, (ox, oy) => blossom(x + ox, y + oy, r, col)); }
  },
  neon_circuit(g, S, R) {
    g.fillStyle = '#070b10'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(40,70,90,.5)'; g.lineWidth = 1; for (let i = 0; i <= S; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); }
    for (let t = 0; t < 26; t++) {
      const col = R() < 0.7 ? '#26f0ff' : '#ff3bd4';
      let x = Math.round(R() * 16) * 16, y = Math.round(R() * 16) * 16;
      g.strokeStyle = col; g.lineWidth = 2; g.shadowColor = col; g.shadowBlur = 8; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 5; s++) { const d = Math.floor(R() * 4), L = 16 * (1 + Math.floor(R() * 3)); if (d === 0) x += L; else if (d === 1) x -= L; else if (d === 2) y += L; else y -= L; if (R() < 0.4) { x += (d < 2 ? 0 : 8); y += (d < 2 ? 8 : 0); } g.lineTo(x, y); }
      g.stroke(); g.shadowBlur = 0;
      g.fillStyle = col; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.fillStyle = '#070b10'; g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill();
    }
    for (let i = 0; i < 5; i++) { const x = R() * (S - 40), y = R() * (S - 30); g.fillStyle = '#10161d'; g.fillRect(x, y, 34, 22); g.strokeStyle = 'rgba(38,240,255,.6)'; g.lineWidth = 1; g.strokeRect(x, y, 34, 22); for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(200,220,230,.7)'; g.fillRect(x + 3 + k * 6.5, y - 3, 2, 3); g.fillRect(x + 3 + k * 6.5, y + 22, 2, 3); } }
  },
  redline_black(g, S, R) {
    g.fillStyle = '#0e0e10'; g.fillRect(0, 0, S, S); grain(g, S, R, 3000, 0.08);
    for (let y = 0; y < S; y += 4) { g.fillStyle = y % 8 ? 'rgba(255,255,255,.015)' : 'rgba(0,0,0,.2)'; g.fillRect(0, y, S, 2); }
    g.strokeStyle = '#e01428'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, S * 0.62); g.lineTo(S * 0.42, S * 0.62); g.lineTo(S * 0.58, S * 0.38); g.lineTo(S, S * 0.38); g.stroke();
    g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, S * 0.66); g.lineTo(S * 0.44, S * 0.66); g.lineTo(S * 0.6, S * 0.42); g.lineTo(S, S * 0.42); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, S * 0.59); g.lineTo(S * 0.405, S * 0.59); g.stroke();
    g.fillStyle = '#e01428'; for (let i = 0; i < 4; i++) g.fillRect(S * 0.08 + i * 9, S * 0.2, 5, 14);
  },
  midnight_gal(g, S, R) {
    g.fillStyle = '#05061a'; g.fillRect(0, 0, S, S);
    for (const [col, n] of [['rgba(90,40,170,A)', 6], ['rgba(30,80,200,A)', 5], ['rgba(200,50,160,A)', 3]]) for (let i = 0; i < n; i++) {
      const x = R() * S, y = R() * S, r = 40 + R() * 70;
      wrap(S, (ox, oy) => { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, col.replace('A', '.55')); gr.addColorStop(1, col.replace('A', '0')); g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); });
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; const s = R() < 0.9 ? 1 : 2; g.fillRect(R() * S, R() * S, s, s); }
    for (let i = 0; i < 7; i++) { const x = R() * S, y = R() * S; g.fillStyle = '#fff'; g.shadowColor = '#bfe0ff'; g.shadowBlur = 10; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(220,235,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); }
  },
  gold_leaf(g, S, R) {
    g.fillStyle = '#121010'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) {
      const x = R() * S, y = R() * S, r = 8 + R() * 22, seed = R() * 1e9, tone = R();
      wrap(S, (ox, oy) => {
        const RR = rng(seed); blobPath(g, x + ox, y + oy, r, RR, 5 + Math.floor(RR() * 3));
        const gr = g.createLinearGradient(x + ox - r, y + oy - r, x + ox + r, y + oy + r);
        gr.addColorStop(0, tone < 0.5 ? '#f7dc7a' : '#e8c255'); gr.addColorStop(0.5, '#b88a22'); gr.addColorStop(1, '#ffe9a0');
        g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(70,45,5,.6)'; g.lineWidth = 0.8; g.stroke();
      });
    }
    grain(g, S, R, 1500, 0.12);
  },
  higanbana(g, S, R) {
    g.fillStyle = '#0b0708'; g.fillRect(0, 0, S, S);
    const gl = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.7); gl.addColorStop(0, 'rgba(90,0,14,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, S, S);
    // stems
    g.strokeStyle = 'rgba(40,90,40,.7)'; g.lineWidth = 2;
    const heads = [[0.27, 0.3, 46], [0.75, 0.62, 52], [0.2, 0.82, 34], [0.8, 0.12, 30], [0.52, 0.95, 26]];
    for (const [hx, hy, sz] of heads) { g.beginPath(); g.moveTo(hx * S, hy * S); g.quadraticCurveTo(hx * S + 10, hy * S + 40, hx * S - 6, hy * S + 90); g.stroke(); }
    const cols = { petal: '#d40f2a', petal2: '#ff2a40', stamen: 'rgba(240,40,60,.95)', anther: '#ffc070', core: '#6a0410' };
    for (const [hx, hy, sz] of heads) { const seed = R() * 1e9; wrap(S, (ox, oy) => { if (Math.abs(ox) + Math.abs(oy) > S) return; lily(g, hx * S + ox, hy * S + oy, sz, rng(seed), cols); }); }
  },
  k_damascus(g, S, R) {
    g.fillStyle = '#6c6c70'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 46; i++) {
      const y0 = i / 46 * S, ph = R() * 6.28, amp = 6 + R() * 10;
      g.strokeStyle = i % 2 ? 'rgba(200,200,205,.75)' : 'rgba(40,40,44,.8)'; g.lineWidth = 2.2;
      g.beginPath(); for (let x = 0; x <= S; x += 3) { const y = y0 + Math.sin(x / S * Math.PI * 2 * 2 + ph) * amp + Math.sin(x / S * Math.PI * 2 * 5 + ph * 2) * 2; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    }
    const heat = g.createLinearGradient(0, 0, S, 0); heat.addColorStop(0, 'rgba(255,110,20,.0)'); heat.addColorStop(0.55, 'rgba(255,110,20,.28)'); heat.addColorStop(1, 'rgba(160,40,180,.25)');
    g.fillStyle = heat; g.fillRect(0, 0, S, S);
  },
  k_lilyfang(g, S, R) {
    g.fillStyle = '#0c0a0b'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#e4ae39'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, S * 0.08); g.lineTo(S, S * 0.08); g.moveTo(0, S * 0.92); g.lineTo(S, S * 0.92); g.stroke();
    const cols = { petal: '#c80c26', petal2: '#ff2a40', stamen: 'rgba(255,200,90,.95)', anther: '#ffe0a0', core: '#e4ae39' };
    lily(g, S * 0.33, S * 0.5, 62, R, cols); lily(g, S * 0.8, S * 0.45, 44, R, cols);
  },
  k_obsidian(g, S) {
    const gr = g.createLinearGradient(0, 0, S, S * 0.3); gr.addColorStop(0, '#050507'); gr.addColorStop(0.45, '#2a0610'); gr.addColorStop(0.75, '#7a0c2a'); gr.addColorStop(1, '#4a1a80');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const sh = g.createLinearGradient(0, 0, 0, S); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(0.7, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.1)');
    g.fillStyle = sh; g.fillRect(0, 0, S, S);
  }
};

const canvasCache = {};
function canvas(id, size) {
  size = size || 256; const key = id + '@' + size;
  if (canvasCache[key]) return canvasCache[key];
  const s = BY_ID[id]; if (!s || !PAINT[id]) return null;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.save(); g.scale(size / 256, size / 256); PAINT[id](g, 256, rng(hashStr(id))); g.restore();
  canvasCache[key] = c; return c;
}
const swatchCache = {};
function swatch(id) { if (swatchCache[id]) return swatchCache[id]; const c = canvas(id, 128); swatchCache[id] = c ? c.toDataURL('image/png') : ''; return swatchCache[id]; }
function get(id) { return BY_ID[id] || null; }
function forWeapon(wid) { return LIST.filter((s) => (wid === 'knife') === !!s.knife).sort((a, b) => RARITY[a.rarity].order - RARITY[b.rarity].order); }

window.HGBSkins = { RARITY, LIST, get, forWeapon, canvas, swatch };
})();
