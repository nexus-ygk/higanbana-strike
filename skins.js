// HIGANBANA STRIKE v2.1 - weapon finishes: original procedural skin patterns painted on 2D canvases.
// Exposes window.HGBSkins = { RARITY, LIST, get(id), forWeapon(wid), canvas(id, size), swatch(id), ... }.
// v2.1: every item has a float (wear, 0-1 inside a per-finish range) and a pattern seed (0-999). A skin key is either
// 'finishId' (stock look) or 'finishId@float@seed'; get() and canvas() accept both.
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
  gold:       { name: '\u2605 Rare Special', color: '#e4ae39', order: 6 },
  level:      { name: 'Level Reward',     color: '#2fd6a8', order: 4 } // v3.0: only from the level track, never from cases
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
  // v2.0 finishes (case drops)
  { id: 'jungle_camo',  name: 'Jungle Camo',          rarity: 'consumer',   rough: 0.85, metal: 0.05 },
  { id: 'urban_grey',   name: 'Urban Grey',           rarity: 'consumer',   rough: 0.8,  metal: 0.1 },
  { id: 'safety_net',   name: 'Safety Net',           rarity: 'consumer',   rough: 0.7,  metal: 0.1 },
  { id: 'hex_grid',     name: 'Hex Grid',             rarity: 'industrial', rough: 0.55, metal: 0.25 },
  { id: 'cobalt_fade',  name: 'Cobalt Fade',          rarity: 'milspec',    rough: 0.35, metal: 0.45 },
  { id: 'koi_scale',    name: 'Koi Scales',           rarity: 'restricted', rough: 0.45, metal: 0.2 },
  { id: 'torii_red',    name: 'Torii Lacquer',        rarity: 'restricted', rough: 0.3,  metal: 0.1 },
  { id: 'ruby_marble',  name: 'Ruby Marble',          rarity: 'classified', rough: 0.3,  metal: 0.3 },
  { id: 'crimson_web',  name: 'Crimson Threads',      rarity: 'classified', rough: 0.45, metal: 0.15 },
  { id: 'blood_moon',   name: 'Blood Moon',           rarity: 'covert',     rough: 0.35, metal: 0.25, glow: 0.2 },
  // v3.0 Tetsudo Case finishes
  { id: 'signal_green', name: 'Signal Green',         rarity: 'consumer',   rough: 0.6,  metal: 0.1 },
  { id: 'rail_rust',    name: 'Rail Rust',            rarity: 'industrial', rough: 0.9,  metal: 0.2 },
  { id: 'night_express',name: 'Night Express',        rarity: 'milspec',    rough: 0.4,  metal: 0.25, glow: 0.2 },
  { id: 'lantern_glow', name: 'Lantern Glow',         rarity: 'restricted', rough: 0.5,  metal: 0.05, glow: 0.3 },
  { id: 'steam_dragon', name: 'Steam Dragon',         rarity: 'classified', rough: 0.4,  metal: 0.3 },
  { id: 'shinkansen',   name: 'Shinkansen',           rarity: 'covert',     rough: 0.25, metal: 0.35 },
  // v3.0 level rewards (exclusive: earned on the level track, can't drop from cases)
  { id: 'lv_ember',     name: 'Ember Ribbon',         rarity: 'level', rough: 0.45, metal: 0.2, glow: 0.15 },
  { id: 'lv_crane',     name: 'Paper Cranes',         rarity: 'level', rough: 0.6,  metal: 0.05 },
  { id: 'lv_ukiyo',     name: 'Ukiyo Wave',           rarity: 'level', rough: 0.5,  metal: 0.1 },
  { id: 'lv_kintsugi',  name: 'Kintsugi',             rarity: 'level', rough: 0.3,  metal: 0.55 },
  { id: 'lv_torii',     name: 'Neon Torii',           rarity: 'level', rough: 0.35, metal: 0.2, glow: 0.4 },
  { id: 'lv_oni',       name: 'Oni Lacquer',          rarity: 'level', rough: 0.3,  metal: 0.3 },
  { id: 'lv_moonlily',  name: 'Moonlit Lily',         rarity: 'level', rough: 0.4,  metal: 0.15, glow: 0.12 },
  { id: 'k_lv_crown',   name: 'Higanbana Crown',      rarity: 'level', rough: 0.25, metal: 0.7,  knife: true },
  // knife-only finishes
  { id: 'k_damascus',   name: 'Damascus Ember',       rarity: 'gold', rough: 0.3,  metal: 0.75, knife: true },
  { id: 'k_lilyfang',   name: 'Lily Fang',            rarity: 'gold', rough: 0.35, metal: 0.5,  knife: true },
  { id: 'k_obsidian',   name: 'Obsidian Fade',        rarity: 'gold', rough: 0.2,  metal: 0.6,  knife: true },
  { id: 'k_sunset',     name: 'Sunset Fade',          rarity: 'gold', rough: 0.2,  metal: 0.65, knife: true },
  { id: 'k_tigertooth', name: 'Tiger Tooth',          rarity: 'gold', rough: 0.25, metal: 0.8,  knife: true }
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
  // ---- v2.0 finishes
  jungle_camo(g, S, R) {
    g.fillStyle = '#5d6b3a'; g.fillRect(0, 0, S, S);
    for (const [col, n, r] of [['#3d4a26', 10, 34], ['#7d8a4e', 8, 26], ['#2b2a1c', 7, 18], ['#8c7a4a', 5, 16]]) for (let i = 0; i < n; i++) { const x = R() * S, y = R() * S, rr = r * (0.7 + R() * 0.6), seed = R() * 1e9; wrap(S, (ox, oy) => { blobPath(g, x + ox, y + oy, rr, rng(seed), 7); g.fillStyle = col; g.fill(); }); }
    grain(g, S, R, 1400, 0.12);
  },
  urban_grey(g, S, R) {
    g.fillStyle = '#7b7f84'; g.fillRect(0, 0, S, S);
    const cell = 16; for (let y = 0; y < S; y += cell) for (let x = 0; x < S; x += cell) { const r = R(); if (r < 0.55) continue; g.fillStyle = r < 0.75 ? '#5a5e63' : r < 0.92 ? '#a3a7ab' : '#3a3d41'; g.fillRect(x, y, cell * (R() < 0.5 ? 2 : 1), cell); }
    grain(g, S, R, 1000, 0.1);
  },
  safety_net(g, S, R) {
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#d95b14'; g.lineWidth = 7; for (let i = -S; i < S * 2; i += 28) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); g.beginPath(); g.moveTo(i + S, 0); g.lineTo(i, S); g.stroke(); }
    grain(g, S, R, 1600, 0.14);
  },
  hex_grid(g, S, R) {
    g.fillStyle = '#1c2a33'; g.fillRect(0, 0, S, S);
    const r = 16, h = r * Math.sqrt(3);
    for (let row = -1; row < S / h + 1; row++) for (let col = -1; col < S / (r * 1.5) + 1; col++) {
      const cx = col * r * 1.5, cy = row * h + (col % 2 ? h / 2 : 0);
      g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2)); } g.closePath();
      g.fillStyle = R() < 0.18 ? '#2f8fbf' : '#243844'; g.fill(); g.strokeStyle = '#4fc3ff'; g.lineWidth = 1; g.stroke();
    }
  },
  cobalt_fade(g, S) {
    const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, '#0a1a5c'); gr.addColorStop(0.5, '#1f5fd6'); gr.addColorStop(1, '#8fd8ff');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const sh = g.createLinearGradient(0, 0, 0, S); sh.addColorStop(0, 'rgba(255,255,255,.2)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
  },
  koi_scale(g, S, R) {
    g.fillStyle = '#f4efe6'; g.fillRect(0, 0, S, S);
    const r = 18;
    for (let row = 0; row < S / (r * 0.7) + 2; row++) for (let col = -1; col < S / r + 1; col++) {
      const cx = col * r + (row % 2 ? r / 2 : 0), cy = row * r * 0.7;
      g.beginPath(); g.arc(cx, cy, r * 0.62, 0, Math.PI); g.fillStyle = R() < 0.45 ? '#e8541e' : R() < 0.3 ? '#1a1a1a' : '#fbf6ee'; g.fill();
      g.strokeStyle = 'rgba(120,60,30,.45)'; g.lineWidth = 1.2; g.stroke();
    }
  },
  torii_red(g, S, R) {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#d0101e'); gr.addColorStop(1, '#8a0612'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.fillStyle = '#111'; g.fillRect(0, S * 0.12, S, S * 0.07); g.fillRect(0, S * 0.8, S, S * 0.05);
    g.strokeStyle = 'rgba(255,215,140,.85)'; g.lineWidth = 2; for (let x = 12; x < S; x += 48) { g.beginPath(); g.arc(x + 12, S * 0.5, 10, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 12, S * 0.5, 4, 0, 7); g.stroke(); }
    grain(g, S, R, 900, 0.08);
  },
  ruby_marble(g, S, R) {
    g.fillStyle = '#5a0614'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(${200 + R() * 55},${40 + R() * 60},${70 + R() * 60},${0.25 + R() * 0.4})`; g.lineWidth = 1 + R() * 5; g.beginPath(); let x = R() * S, y = 0; g.moveTo(x, y); while (y < S) { x += (R() - 0.5) * 40; y += 12 + R() * 20; g.lineTo(x, y); } g.stroke(); }
    const sh = g.createRadialGradient(S * 0.3, S * 0.3, 0, S * 0.3, S * 0.3, S * 0.7); sh.addColorStop(0, 'rgba(255,120,150,.25)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
  },
  crimson_web(g, S, R) {
    g.fillStyle = '#101012'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#d01028'; g.lineWidth = 1.6;
    for (const [cx, cy] of [[S * 0.3, S * 0.35], [S * 0.78, S * 0.7]]) { for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * S * 0.6, cy + Math.sin(a) * S * 0.6); g.stroke(); } for (let r = 10; r < S * 0.6; r += 14) { g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2; const rr = r * (0.92 + R() * 0.1); k ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); } }
  },
  blood_moon(g, S, R) {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#12040a'); gr.addColorStop(1, '#3a0614'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,220,220,${R() * 0.7})`; g.fillRect(R() * S, R() * S * 0.6, 1.4, 1.4); }
    const m = g.createRadialGradient(S * 0.62, S * 0.36, 4, S * 0.62, S * 0.36, 58); m.addColorStop(0, '#ff6a3a'); m.addColorStop(0.6, '#d0142a'); m.addColorStop(1, 'rgba(200,10,30,0)');
    g.fillStyle = m; g.beginPath(); g.arc(S * 0.62, S * 0.36, 58, 0, 7); g.fill();
    const cols = { petal: '#c80c26', petal2: '#ff2a40', stamen: 'rgba(255,170,120,.95)', anther: '#ffd0a0', core: '#ff8040' };
    lily(g, S * 0.24, S * 0.78, 46, R, cols);
  },
  // ---- v3.0 Tetsudo Case
  signal_green(g, S, R) {
    g.fillStyle = '#2f6b3a'; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < S; y += 32) g.fillRect(0, y, S, 2);
    g.font = 'bold 30px monospace'; g.fillStyle = 'rgba(240,230,170,.55)'; for (let i = 0; i < 6; i++) g.fillText(String(Math.floor(R() * 90) + 10), R() * S * 0.8, 30 + R() * (S - 30));
    g.fillStyle = '#e8c228'; for (let x = -S; x < S * 2; x += 36) { g.beginPath(); g.moveTo(x, S - 24); g.lineTo(x + 18, S - 24); g.lineTo(x + 42, S); g.lineTo(x + 24, S); g.fill(); }
    grain(g, S, R, 1800, 0.1);
  },
  rail_rust(g, S, R) {
    g.fillStyle = '#5a3a26'; g.fillRect(0, 0, S, S);
    for (const [col, n, r] of [['#8a4a22', 16, 30], ['#b0622a', 12, 18], ['#3a2a20', 10, 22], ['#6e6a62', 6, 14]]) for (let i = 0; i < n; i++) { const x = R() * S, y = R() * S, rr = r * (0.6 + R() * 0.8), sd = R() * 1e9; wrap(S, (ox, oy) => { blobPath(g, x + ox, y + oy, rr, rng(sd), 9); g.fillStyle = col; g.fill(); }); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,20,10,${0.2 + R() * 0.3})`; g.lineWidth = 1 + R() * 2; const x = R() * S; g.beginPath(); g.moveTo(x, R() * S * 0.3); g.lineTo(x + (R() - 0.5) * 6, S * (0.5 + R() * 0.5)); g.stroke(); }
    grain(g, S, R, 3500, 0.18);
  },
  night_express(g, S, R) {
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#0a0e24'); bg.addColorStop(1, '#1a1446'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26; i++) { const y = R() * S, x = R() * S, L = 40 + R() * 160, c = ['#ff3a6a', '#3ad0ff', '#ffd24a', '#ffffff'][Math.floor(R() * 4)]; const gr = g.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c); g.strokeStyle = gr; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x - S, y); g.lineTo(x + L - S, y); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.7})`; g.fillRect(R() * S, R() * S, 1, 1); }
  },
  lantern_glow(g, S, R) {
    g.fillStyle = '#1e0c08'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 7; i++) { const x = R() * S, y = R() * S, r = 16 + R() * 18; wrap(S, (ox, oy) => {
      const gr = g.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, r * 2.6); gr.addColorStop(0, 'rgba(255,170,60,.55)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.fillRect(x + ox - r * 3, y + oy - r * 3, r * 6, r * 6);
      g.fillStyle = '#e0401c'; g.beginPath(); g.ellipse(x + ox, y + oy, r * 0.8, r, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(80,10,0,.6)'; g.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x + ox, y + oy, r * 0.8 * Math.cos(k * 0.35), r, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#2a1408'; g.fillRect(x + ox - r * 0.4, y + oy - r - 3, r * 0.8, 4); g.fillRect(x + ox - r * 0.4, y + oy + r - 1, r * 0.8, 4); }); }
  },
  steam_dragon(g, S, R) {
    g.fillStyle = '#103a36'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S + 16; y += 14) for (let x = 0; x < S + 16; x += 16) { const ox = (y / 14) % 2 ? 8 : 0; g.fillStyle = `hsl(${165 + R() * 20},45%,${22 + R() * 14}%)`; g.beginPath(); g.arc(x + ox, y, 9, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(200,255,230,.25)'; g.lineWidth = 1; g.stroke(); }
    g.strokeStyle = 'rgba(240,250,255,.55)'; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { let x = R() * S, y = R() * S; g.lineWidth = 3 + R() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { const cx = x + (R() - 0.5) * 80, cy = y - 20 - R() * 30; x += (R() - 0.5) * 60; y -= 30 + R() * 20; g.quadraticCurveTo(cx, cy, x, y); } g.stroke(); }
  },
  shinkansen(g, S) {
    g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#1a4fa8'; g.fillRect(0, S * 0.56, S, S * 0.1); g.fillStyle = '#2a8af0'; g.fillRect(0, S * 0.69, S, S * 0.03);
    g.fillStyle = '#c8102e'; g.fillRect(0, S * 0.46, S, S * 0.02);
    const gr = g.createLinearGradient(0, 0, 0, S * 0.4); gr.addColorStop(0, 'rgba(160,180,200,.35)'); gr.addColorStop(1, 'rgba(160,180,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S * 0.4);
    g.strokeStyle = 'rgba(26,79,168,.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, S * 0.78 + i * 6); g.lineTo(S, S * 0.78 + i * 6 - 18); g.stroke(); }
  },
  // ---- v3.0 level rewards
  lv_ember(g, S, R) {
    g.fillStyle = '#160606'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9; i++) { const y0 = R() * S, amp = 14 + R() * 26, ph = R() * 6.28, w = 6 + R() * 14; const gr = g.createLinearGradient(0, y0 - amp, 0, y0 + amp); gr.addColorStop(0, '#ff8a1a'); gr.addColorStop(0.5, '#ff2a20'); gr.addColorStop(1, '#7a0610'); g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); for (let x = -10; x <= S + 10; x += 6) { const y = y0 + Math.sin(x / S * Math.PI * 2 + ph) * amp; x < -5 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,${150 + R() * 100 | 0},60,${R()})`; g.fillRect(R() * S, R() * S, 1.5, 1.5); }
  },
  lv_crane(g, S, R) {
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, S, S); grain(g, S, R, 3000, 0.06);
    for (let i = 0; i < 9; i++) { const x = R() * S, y = R() * S, s = 12 + R() * 14, a = R() * 6.28, col = ['#c8102e', '#1a4fa8', '#e4ae39', '#2a7a4a'][i % 4]; wrap(S, (ox, oy) => { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.5); g.lineTo(s * 1.2, -s * 0.9); g.lineTo(s * 0.3, 0); g.lineTo(s * 1.1, s * 0.2); g.lineTo(0, s * 0.35); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(s * 0.3, 0); g.lineTo(0, s * 0.35); g.fill(); g.restore(); }); }
  },
  lv_ukiyo(g, S, R) {
    g.fillStyle = '#f0e2c0'; g.fillRect(0, 0, S, S);
    for (let row = 0; row < 7; row++) { const y = row * 42 - 10; for (let x = -40; x < S + 40; x += 48) { for (let k = 4; k >= 1; k--) { g.fillStyle = k % 2 ? '#1c3f78' : '#f4ecd8'; g.beginPath(); g.arc(x + (row % 2) * 24, y + 40, k * 10, Math.PI, 0); g.fill(); } } }
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(R() * S, R() * S, 1.5 + R() * 2.5, 0, 7); g.fill(); }
    g.fillStyle = '#c8102e'; g.beginPath(); g.arc(S * 0.78, S * 0.22, 26, 0, 7); g.fill();
  },
  lv_kintsugi(g, S, R) {
    g.fillStyle = '#121214'; g.fillRect(0, 0, S, S); grain(g, S, R, 1500, 0.05);
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) { let x = R() * S, y = R() * S, a = R() * 6.28; g.strokeStyle = '#e4b84a'; g.lineWidth = 1.5 + R() * 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { a += (R() - 0.5) * 1.2; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(255,240,180,.5)'; g.lineWidth = 0.6; g.stroke(); }
  },
  lv_torii(g, S, R) {
    g.fillStyle = '#0a0612'; g.fillRect(0, 0, S, S);
    const draw = (x, y, s, c) => { g.shadowColor = c; g.shadowBlur = 10; g.strokeStyle = c; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(x - s * 0.6, y - s * 0.5); g.quadraticCurveTo(x, y - s * 0.62, x + s * 0.6, y - s * 0.5); g.moveTo(x - s * 0.45, y - s * 0.32); g.lineTo(x + s * 0.45, y - s * 0.32); g.moveTo(x - s * 0.33, y - s * 0.5); g.lineTo(x - s * 0.38, y + s * 0.5); g.moveTo(x + s * 0.33, y - s * 0.5); g.lineTo(x + s * 0.38, y + s * 0.5); g.stroke(); g.shadowBlur = 0; };
    for (let i = 0; i < 5; i++) draw(R() * S, R() * S, 40 + R() * 50, ['#ff2a6a', '#2af0ff', '#ff8a1a'][i % 3]);
    g.strokeStyle = 'rgba(160,80,255,.25)'; g.lineWidth = 1; for (let y = 0; y < S; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
  },
  lv_oni(g, S, R) {
    const bg = g.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#5a0408'); bg.addColorStop(1, '#1a0204'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 4; i++) { const x = R() * S, y = R() * S, s = 28 + R() * 14; g.fillStyle = '#c8102e'; g.beginPath(); g.ellipse(x, y, s, s * 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#e4ae39'; g.beginPath(); g.moveTo(x - s * 0.6, y - s * 0.7); g.lineTo(x - s * 0.9, y - s * 1.6); g.lineTo(x - s * 0.3, y - s * 0.9); g.fill(); g.beginPath(); g.moveTo(x + s * 0.6, y - s * 0.7); g.lineTo(x + s * 0.9, y - s * 1.6); g.lineTo(x + s * 0.3, y - s * 0.9); g.fill(); g.fillStyle = '#100'; g.beginPath(); g.ellipse(x - s * 0.35, y - s * 0.15, s * 0.18, s * 0.1, 0.3, 0, 7); g.ellipse(x + s * 0.35, y - s * 0.15, s * 0.18, s * 0.1, -0.3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - s * 0.4, y + s * 0.4, s * 0.8, s * 0.12); }
    const sh = g.createLinearGradient(0, 0, 0, S); sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
  },
  lv_moonlily(g, S, R) {
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#0a1430'); bg.addColorStop(1, '#1c0c2a'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.fillStyle = '#f4efd8'; g.beginPath(); g.arc(S * 0.75, S * 0.25, 30, 0, 7); g.fill(); g.fillStyle = 'rgba(244,239,216,.12)'; g.beginPath(); g.arc(S * 0.75, S * 0.25, 52, 0, 7); g.fill();
    const cols = { petal: '#e8e8f4', petal2: '#ffffff', stamen: 'rgba(210,220,255,.9)', anther: '#c0c8ff', core: '#ff5a6a' };
    lily(g, S * 0.28, S * 0.62, 60, R, cols); lily(g, S * 0.7, S * 0.78, 40, R, cols);
  },
  k_lv_crown(g, S, R) {
    const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, '#1a0004'); gr.addColorStop(0.5, '#8a0a1a'); gr.addColorStop(1, '#e4ae39'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const cols = { petal: '#ff2a40', petal2: '#ffd24a', stamen: 'rgba(255,230,150,.95)', anther: '#fff4c0', core: '#ffffff' };
    lily(g, S * 0.35, S * 0.5, 70, R, cols);
    g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, S * 0.1); g.lineTo(S, S * 0.1); g.stroke();
  },
  k_sunset(g, S) {
    const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, '#ffd23a'); gr.addColorStop(0.45, '#ff5a3a'); gr.addColorStop(0.8, '#c0208a'); gr.addColorStop(1, '#5a20c0');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  },
  k_tigertooth(g, S, R) {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#ffd75a'); gr.addColorStop(1, '#e29a1a'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(90,40,10,.85)'; for (let i = 0; i < 14; i++) { const x = R() * S; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 18, S * 0.3, x - 6 + R() * 20, S * (0.4 + R() * 0.3)); g.quadraticCurveTo(x + 4, S * 0.25, x + 10, 0); g.fill(); }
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


// ---------------------------------------------------------------- v2.0 items + cases (fake in-game credits only; no real money)
// an item is a finish on one weapon. 38 weapon items + 5 knives.
const ITEM_DEFS = [
  ['ak47', 'desert_camo'], ['ak47', 'tiger_orange'], ['ak47', 'koi_scale'], ['ak47', 'redline_black'], ['ak47', 'higanbana'], ['ak47', 'blood_moon'],
  ['m4a1', 'urban_grey'], ['m4a1', 'hex_grid'], ['m4a1', 'cobalt_fade'], ['m4a1', 'neon_circuit'], ['m4a1', 'ruby_marble'], ['m4a1', 'gold_leaf'],
  ['awp', 'safety_net'], ['awp', 'ocean_wave'], ['awp', 'sakura_pink'], ['awp', 'crimson_web'], ['awp', 'higanbana'],
  ['galil', 'jungle_camo'], ['galil', 'carbon_fiber'], ['galil', 'torii_red'],
  ['famas', 'arctic_digi'], ['famas', 'toxic_hazard'], ['famas', 'midnight_gal'],
  ['mp5', 'jungle_camo'], ['mp5', 'hex_grid'], ['mp5', 'koi_scale'],
  ['pump', 'desert_camo'], ['pump', 'tiger_orange'], ['pump', 'torii_red'],
  ['glock', 'safety_net'], ['glock', 'ocean_wave'], ['glock', 'crimson_web'],
  ['usp', 'urban_grey'], ['usp', 'cobalt_fade'], ['usp', 'blood_moon'],
  ['deagle', 'carbon_fiber'], ['deagle', 'sakura_pink'], ['deagle', 'gold_leaf'],
  // v3.0 new guns (MAC-10, MP9, SG 553) and the Tetsudo Case finishes
  ['mac10', 'signal_green'], ['mac10', 'rail_rust'], ['mac10', 'koi_scale'], ['mac10', 'lantern_glow'],
  ['mp9', 'urban_grey'], ['mp9', 'night_express'], ['mp9', 'cobalt_fade'], ['mp9', 'steam_dragon'],
  ['sg553', 'rail_rust'], ['sg553', 'hex_grid'], ['sg553', 'night_express'], ['sg553', 'shinkansen'],
  ['ak47', 'steam_dragon'], ['m4a1', 'lantern_glow'], ['awp', 'shinkansen'], ['deagle', 'signal_green'], ['usp', 'night_express'], ['glock', 'lantern_glow'],
  ['knife', 'k_damascus'], ['knife', 'k_lilyfang'], ['knife', 'k_obsidian'], ['knife', 'k_sunset'], ['knife', 'k_tigertooth']
];
const ITEMS = ITEM_DEFS.map(([w, f]) => ({ id: w + ':' + f, w, f, rarity: BY_ID[f].rarity, name: BY_ID[f].name }));
const ITEM_BY_ID = {}; for (const it of ITEMS) ITEM_BY_ID[it.id] = it;
// v3.0 level-track rewards: exclusive items (never in a case or a bot market listing), still with float and seed
const LEVEL_DEFS = [[5, 'glock', 'lv_ember'], [10, 'mp9', 'lv_crane'], [15, 'usp', 'lv_ukiyo'], [20, 'mac10', 'lv_kintsugi'], [25, 'sg553', 'lv_torii'], [30, 'deagle', 'lv_oni'], [35, 'ak47', 'lv_moonlily'], [40, 'knife', 'k_lv_crown']];
const LEVEL_ITEMS = LEVEL_DEFS.map(([lv, w, f]) => ({ id: w + ':' + f, w, f, rarity: 'level', name: BY_ID[f].name, level: lv }));
for (const it of LEVEL_ITEMS) ITEM_BY_ID[it.id] = it;
// drop odds per rarity (sum 100): roughly CS-like, with Consumer/Industrial at the bottom and a rare knife on top
const ODDS = { consumer: 42, industrial: 26, milspec: 18, restricted: 8.6, classified: 3.6, covert: 1.4, gold: 0.4 };
const CASES = [
  { id: 'lily', name: 'Higanbana Case', price: 250, color: '#c8102e', weapons: null },
  { id: 'kuro', name: 'Kurogane Rifle Case', price: 350, color: '#4a7ab0', weapons: ['ak47', 'm4a1', 'galil', 'famas', 'awp'] },
  { id: 'side', name: 'Sidearm Case', price: 150, color: '#c89a3a', weapons: ['glock', 'usp', 'deagle', 'mp5', 'pump'] },
  { id: 'rail', name: 'Tetsudo Case', price: 300, color: '#2a8a5a', weapons: ['mac10', 'mp9', 'sg553'], isNew: true }
];
function caseItems(c) { return ITEMS.filter((it) => it.w === 'knife' || !c.weapons || c.weapons.indexOf(it.w) >= 0); }
// roll a case: rarity by ODDS (only rarities the case holds), then a uniform item of that rarity
function openCase(caseId, rand) {
  rand = rand || Math.random; const c = CASES.find((x) => x.id === caseId); if (!c) return null;
  const pool = caseItems(c), rars = Object.keys(ODDS).filter((r) => pool.some((it) => it.rarity === r));
  const tot = rars.reduce((n, r) => n + ODDS[r], 0); let x = rand() * tot, rar = rars[rars.length - 1];
  for (const r of rars) { if (x < ODDS[r]) { rar = r; break; } x -= ODDS[r]; }
  const l = pool.filter((it) => it.rarity === rar); return l[Math.floor(rand() * l.length)];
}
// odds shown in the shop for one case
function caseOdds(caseId) { const c = CASES.find((x) => x.id === caseId), pool = caseItems(c), rars = Object.keys(ODDS).filter((r) => pool.some((it) => it.rarity === r)), tot = rars.reduce((n, r) => n + ODDS[r], 0); return rars.map((r) => ({ rarity: r, pct: ODDS[r] / tot * 100 })); }
// ---------------------------------------------------------------- v2.1 float, wear, pattern seed, prices
const WEAR = [
  { key: 'FN', name: 'Factory New', max: 0.07 }, { key: 'MW', name: 'Minimal Wear', max: 0.15 }, { key: 'FT', name: 'Field-Tested', max: 0.38 },
  { key: 'WW', name: 'Well-Worn', max: 0.45 }, { key: 'BS', name: 'Battle-Scarred', max: 1.0001 }
];
function wear(fl) { for (const w of WEAR) if (fl < w.max) return w; return WEAR[4]; }
// per-finish float range (default 0-1): fades and polished knives only come clean, camo can't be Factory New
const RANGES = { cobalt_fade: [0, 0.08], k_obsidian: [0, 0.08], k_sunset: [0, 0.08], k_tigertooth: [0, 0.08], carbon_fiber: [0, 0.12], gold_leaf: [0, 0.5],
  neon_circuit: [0, 0.7], rail_rust: [0.2, 1], shinkansen: [0, 0.3], lv_kintsugi: [0, 0.2], k_lv_crown: [0, 0.08], lv_torii: [0, 0.5], lv_ember: [0, 0.5], higanbana: [0, 0.65], k_damascus: [0.02, 0.6], k_lilyfang: [0, 0.5], blood_moon: [0, 0.5], ruby_marble: [0, 0.4],
  desert_camo: [0.06, 0.8], jungle_camo: [0.06, 0.8], urban_grey: [0.06, 0.8], safety_net: [0.06, 0.8], midnight_gal: [0, 0.6] };
function range(f) { return RANGES[f] || [0, 1]; }
// CS-like tier odds for the raw float, then squeezed into the finish's range
const TIER_ODDS = [[0.03, 0, 0.07], [0.24, 0.07, 0.15], [0.33, 0.15, 0.38], [0.24, 0.38, 0.45], [0.16, 0.45, 1]];
function rollFloat(f, rand) {
  rand = rand || Math.random; let x = rand(), t = TIER_ODDS[4];
  for (const o of TIER_ODDS) { if (x < o[0]) { t = o; break; } x -= o[0]; }
  const raw = t[1] + rand() * (t[2] - t[1]), r = range(f);
  return Math.round((r[0] + raw * (r[1] - r[0])) * 1e6) / 1e6;
}
function rollSeed(rand) { return Math.floor((rand || Math.random)() * 1000); }
function roll(f, rand) { return { float: rollFloat(f, rand), seed: rollSeed(rand) }; }
const FADES = { cobalt_fade: 1, k_obsidian: 1, k_sunset: 1 };
// named rare patterns: a few seeds per finish that paint a visibly different version and sell for more
const SPECIAL = {
  higanbana:    { seeds: [7, 77, 333, 661, 908], name: 'Full Bloom', mult: 3.0, fx: 'saturate(1.45) contrast(1.08)', bloom: true },
  k_lilyfang:   { seeds: [7, 77, 333, 661, 908], name: 'Full Bloom', mult: 2.2, fx: 'saturate(1.4)', bloom: true },
  koi_scale:    { seeds: [88, 288, 888], name: 'Golden Koi', mult: 3.0, fx: 'hue-rotate(-28deg) saturate(1.7) brightness(1.08)' },
  ruby_marble:  { seeds: [13, 151, 420, 555, 987], name: 'Ruby Heart', mult: 2.5, fx: 'saturate(1.8) contrast(1.15)' },
  tiger_orange: { seeds: [3, 103, 703], name: 'Max Orange', mult: 2.0, fx: 'saturate(1.7) brightness(1.1)' },
  blood_moon:   { seeds: [1, 111, 999], name: 'Eclipse', mult: 2.5, fx: 'hue-rotate(200deg) saturate(1.3)' },
  k_damascus:   { seeds: [12, 345, 678], name: 'Ember Core', mult: 1.8, fx: 'sepia(0.5) saturate(2.2) hue-rotate(-15deg)' },
  k_tigertooth: { seeds: [5, 500], name: 'Blackout Teeth', mult: 1.7, fx: 'contrast(1.6) brightness(0.85)' },
  neon_circuit: { seeds: [404, 808], name: 'Overclock', mult: 2.0, fx: 'hue-rotate(120deg) saturate(1.5)' },
  midnight_gal: { seeds: [42, 420], name: 'Supernova', mult: 2.2, fx: 'hue-rotate(-60deg) saturate(1.6) brightness(1.1)' }
};
function hashUnit(str) { return hashStr(str) / 4294967296; }
// what a seed means for a finish: fade percent (fades), a named rare pattern, or a one-in-300 "rare roll"
function pattern(f, seed) {
  seed = seed | 0; const out = { fade: null, tier: null, mult: 1, fx: '' };
  if (FADES[f]) { const u = hashUnit(f + '#fade' + seed); out.fade = Math.round((80 + 20 * Math.pow(u, 0.7)) * 10) / 10; out.mult = 1 + (out.fade - 80) / 20 * 0.4; if (out.fade >= 99.5) { out.tier = 'Full Fade'; out.mult *= 1.4; } }
  const sp = SPECIAL[f];
  if (sp && sp.seeds.indexOf(seed) >= 0) { out.tier = sp.name; out.mult *= sp.mult; out.fx = sp.fx; out.bloom = !!sp.bloom; }
  else if (!out.tier && hashStr(f + '#rare' + seed) % 300 === 0) { out.tier = 'Rare roll'; out.mult *= 1.4; out.fx = 'hue-rotate(35deg) saturate(1.3)'; }
  return out;
}
function parseKey(key) { const p = String(key || '').split('@'); return { f: p[0], float: p.length > 1 ? +p[1] : null, seed: p.length > 2 ? (+p[2] | 0) : 0 }; }
function keyOf(f, fl, seed) { return f + '@' + (+fl).toFixed(6) + '@' + (seed | 0); }
// wear painted over the finish: lost saturation, scuffs, scratches and bare-metal paint loss, all scaling with float
function paintWear(g, S, fl, R) {
  if (fl <= 0.0005) return;
  g.save();
  g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${Math.min(0.75, fl * 0.95)})`; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(30,26,22,${fl * 0.22})`; g.fillRect(0, 0, S, S); // grime
  const scratches = Math.floor(6 + Math.pow(fl, 1.1) * 260);
  for (let i = 0; i < scratches; i++) {
    const x = R() * S, y = R() * S, a = R() * Math.PI, L = 3 + R() * (8 + fl * 30);
    g.strokeStyle = R() < 0.7 ? `rgba(200,198,190,${0.15 + R() * 0.45 * Math.min(1, fl * 3 + 0.2)})` : `rgba(0,0,0,${0.15 + R() * 0.25})`;
    g.lineWidth = 0.5 + R() * (0.6 + fl); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
  }
  if (fl > 0.12) { // paint chipped down to bare metal, growing with wear
    const chips = Math.floor((fl - 0.1) * 70);
    for (let i = 0; i < chips; i++) { const x = R() * S, y = R() * S, r = 1.5 + R() * (2 + fl * 14); g.fillStyle = `rgba(${105 + R() * 30 | 0},${104 + R() * 28 | 0},${100 + R() * 24 | 0},${0.55 + R() * 0.4})`; blobPath(g, x, y, r, R, 7); g.fill(); }
  }
  if (fl > 0.4) { // worn-through band along one edge (where hands grip)
    const gr = g.createLinearGradient(0, S, 0, S * (1 - fl * 0.6)); gr.addColorStop(0, `rgba(120,118,112,${fl * 0.7})`); gr.addColorStop(1, 'rgba(120,118,112,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }
  g.restore();
}
const canvasCache = {}, baseCache = {};
function baseCanvas(f, seed, fresh) { // the finish painted for one seed (random placement driven by the seed), cached per seed
  const k = f + '#' + seed + (fresh ? '' : '');
  if (baseCache[k]) return baseCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  PAINT[f](g, 256, rng(seed ? (hashStr(f) ^ Math.imul(seed + 1, 2654435761)) >>> 0 : hashStr(f)));
  baseCache[k] = c; return c;
}
function canvas(key, size) {
  size = size || 256; const ck = key + '@@' + size;
  if (canvasCache[ck]) return canvasCache[ck];
  const P = parseKey(key), s = BY_ID[P.f]; if (!s || !PAINT[P.f]) return null;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.save(); g.scale(size / 256, size / 256);
  if (P.float == null) PAINT[P.f](g, 256, rng(hashStr(P.f))); // stock look (v2.0 swatches)
  else {
    const S = 256, seed = P.seed, R = rng(hashStr(P.f + '!' + seed)), pat = pattern(P.f, seed), base = baseCanvas(P.f, seed);
    if (pat.fx) g.filter = pat.fx;
    if (pat.fade != null) { // fade %: how much of the gradient's far end shows
      const w = S * (0.55 + 0.45 * (pat.fade - 80) / 20); g.drawImage(base, 0, 0, w, S, 0, 0, S, S);
    } else { // pattern placement: seed shifts and quarter-turns the tile (seamless) so no two seeds line up the same
      const ox = Math.floor(R() * S), oy = Math.floor(R() * S), rot = Math.floor(R() * 4);
      g.translate(S / 2, S / 2); g.rotate(rot * Math.PI / 2); g.translate(-S / 2, -S / 2);
      for (const dx of [-S, 0]) for (const dy of [-S, 0]) g.drawImage(base, ox + dx, oy + dy);
      g.setTransform(size / 256, 0, 0, size / 256, 0, 0);
    }
    g.filter = 'none';
    if (pat.bloom) { const cols = { petal: '#e0102c', petal2: '#ff5a6a', stamen: 'rgba(255,220,120,.95)', anther: '#fff0b0', core: '#ffd24a' }; lily(g, S * 0.5, S * 0.5, 74, rng(seed + 5), cols); }
    paintWear(g, S, P.float, R);
  }
  g.restore();
  canvasCache[ck] = c; return c;
}
const swatchCache = {};
function swatch(key) { if (swatchCache[key]) return swatchCache[key]; const c = canvas(key, 128); swatchCache[key] = c ? c.toDataURL('image/png') : ''; return swatchCache[key]; }
function get(id) { return BY_ID[parseKey(id).f] || null; }
function forWeapon(wid, withLevel) { return LIST.filter((s) => (wid === 'knife') === !!s.knife && (withLevel || s.rarity !== 'level')).sort((a, b) => RARITY[a.rarity].order - RARITY[b.rarity].order); }
// ---- market price (fake credits): rarity base x finish x weapon x wear x float x pattern x daily drift
const BASE = { consumer: 8, industrial: 20, milspec: 60, restricted: 170, classified: 420, covert: 1050, gold: 2600, level: 520 };
const WMULT = { mac10: 0.8, mp9: 0.82, sg553: 1.0, ak47: 1.25, awp: 1.3, m4a1: 1.15, deagle: 1.05, usp: 0.9, glock: 0.85, mp5: 0.85, pump: 0.8, galil: 0.9, famas: 0.9, knife: 1 };
const WEARM = { FN: 1.55, MW: 1.2, FT: 1.0, WW: 0.82, BS: 0.68 };
function dayIndex(t) { const d = t ? new Date(t) : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function drift(itemId, day) {
  const a = hashUnit(itemId + '#a') * 6.28, b = hashUnit(itemId + '#b') * 6.28, m = hashUnit('market' + day) - 0.5;
  return 1 + 0.07 * Math.sin(day * 0.9 + a) + 0.05 * Math.sin(day * 0.37 + b) + 0.04 * m + 0.03 * (hashUnit(itemId + '#' + day) - 0.5) * 2;
}
function floatMult(f, fl) {
  const w = wear(fl), lo = { FN: 0, MW: 0.07, FT: 0.15, WW: 0.38, BS: 0.45 }[w.key], hi = w.max > 1 ? 1 : w.max;
  let m = WEARM[w.key] * (1 + 0.08 * (1 - (fl - lo) / Math.max(0.001, hi - lo))); // lower inside its tier sells a little higher
  if (fl < 0.01) m *= 1.25 + (0.01 - fl) / 0.01 * 0.75; // low-float premium, up to 2x near 0.000
  if (fl > 0.99) m *= 1.3; // collectors chase max floats too
  return m;
}
function price(it, day) {
  const item = ITEM_BY_ID[it.w + ':' + it.f]; if (!item) return 0;
  day = day == null ? dayIndex() : day;
  const fm = 0.85 + hashUnit(item.id + '#f') * 0.4;
  const v = BASE[item.rarity] * fm * (WMULT[it.w] || 1) * floatMult(it.f, it.float == null ? 0.25 : it.float) * pattern(it.f, it.seed || 0).mult * drift(item.id, day);
  return Math.max(1, Math.round(v));
}
function history(it, days, day) { day = day == null ? dayIndex() : day; const out = []; for (let d = day - (days || 14) + 1; d <= day; d++) out.push(price(it, d)); return out; }

window.HGBSkins = { RARITY, LIST, get, forWeapon, canvas, swatch, ITEMS, LEVEL_ITEMS, item: (id) => ITEM_BY_ID[id] || null, CASES, caseItems, openCase, caseOdds, ODDS,
  WEAR, wear, range, rollFloat, rollSeed, roll, pattern, parseKey, keyOf, price, history, dayIndex };
})();
