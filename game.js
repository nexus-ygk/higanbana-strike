// HIGANBANA STRIKE - a Counter-Strike: Source style browser FPS. Builds its own UI.
(function () {
'use strict';
const THREE = window.THREE;
const hasGL = (() => { try { const t = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (t.getContext('webgl2') || t.getContext('webgl'))); } catch (e) { return false; } })();
if (!THREE || !hasGL) {
  const m = document.createElement('div');
  m.id = 'nogl';
  m.textContent = !THREE ? "Couldn't load the 3D engine. Check your connection and reload." : 'Higanbana Strike needs WebGL. Turn on hardware acceleration or try another browser.';
  m.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font:16px/1.5 system-ui,sans-serif;background:#000';
  document.body.appendChild(m);
  return;
}

// ------------------------------------------------------------ UI
const css = `
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#000;font-family:Verdana,Tahoma,sans-serif;user-select:none}
#c{position:fixed;inset:0;width:100%;height:100%;display:block}
.hud{position:fixed;color:#ffb000;text-shadow:0 0 4px #000,0 0 2px #000;font-weight:bold;pointer-events:none}
#hpbox{left:24px;bottom:20px;font-size:34px;display:flex;gap:34px}
#hpbox span small{font-size:16px;opacity:.8;margin-right:6px}
#ammo{right:28px;bottom:20px;font-size:34px}#ammo small{font-size:22px;opacity:.75}
#money{right:28px;bottom:68px;font-size:26px;color:#7ddc4a}
#timer{left:50%;top:10px;transform:translateX(-50%);font-size:26px;text-align:center}
#timer .sc{font-size:18px;display:flex;gap:18px;justify-content:center}.ct{color:#9ac2ff}.t{color:#ffcf6a}
#feed{right:16px;top:14px;font-size:13px;text-align:right;color:#fff;line-height:1.8}
#feed div{background:rgba(0,0,0,.45);padding:1px 8px;border-radius:3px;margin-bottom:2px}
#msg{left:50%;top:28%;transform:translateX(-50%);font-size:30px;text-align:center;color:#fff}
#sub{left:50%;top:36%;transform:translateX(-50%);font-size:16px;color:#ffdd88;text-align:center}
#radar{left:14px;top:14px;width:170px;height:170px;border-radius:50%;background:rgba(0,0,0,.45);border:2px solid rgba(255,176,0,.5)}
#xh{left:50%;top:50%;width:0;height:0}#xh i{position:absolute;background:#5f5;box-shadow:0 0 1px #000}
#scope{position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(circle,transparent 0 38vh,#000 38.3vh)}
#scope:before,#scope:after{content:"";position:absolute;background:#000}#scope:before{left:0;right:0;top:50%;height:1px}#scope:after{top:0;bottom:0;left:50%;width:1px}
#flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none}
#dmg{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 120px rgba(200,0,0,.0);transition:box-shadow .3s}
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(20,16,12,.92);border:1px solid #6b5530;color:#ffdca0;padding:18px 22px;min-width:360px;display:none;font-size:14px}
.panel h2{margin:0 0 10px;color:#ffb000;font-size:18px;letter-spacing:1px}
.panel .row{padding:5px 8px;cursor:pointer;display:flex;justify-content:space-between;gap:20px}.panel .row:hover{background:#4a3a20}.panel .row.no{opacity:.35}
#board table{border-collapse:collapse;width:520px}#board td,#board th{padding:3px 8px;text-align:left}#board th{color:#ffb000;border-bottom:1px solid #6b5530}
#menu{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(20,0,4,.85));color:#fff;z-index:5}
#menu h1{font-size:64px;margin:0;letter-spacing:6px;color:#e8102e;text-shadow:0 4px 0 #300,0 0 30px #900}
#menu h1 b{color:#fff}#menu .tag{color:#ffb000;margin:8px 0 26px;letter-spacing:3px}
#menu button{font:bold 16px Verdana;background:#2a0a10;color:#fff;border:1px solid #c8102e;padding:10px 22px;margin:4px;cursor:pointer;min-width:150px;min-height:44px}
#menu button:hover,#menu button.on{background:#c8102e}
#menu .grp{margin:6px 0;display:flex;gap:4px;align-items:center}#menu label{color:#ffb000;width:90px;font-size:13px}
#menu .keys{font-size:12px;color:#d7c3a0;max-width:620px;text-align:center;line-height:1.7;margin-top:18px}
#menu input[type=range]{width:180px}
#hint{left:50%;bottom:90px;transform:translateX(-50%);font-size:13px;color:#fff;opacity:.85}
#prog{left:50%;top:60%;transform:translateX(-50%);width:240px;height:10px;border:1px solid #ffb000;display:none}#prog i{display:block;height:100%;background:#ffb000;width:0}
#fps{left:200px;top:14px;font-size:12px;color:#fff}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `
<canvas id="c"></canvas>
<div id="scope"></div><div id="flash"></div><div id="dmg"></div>
<canvas id="radar" class="hud" width="170" height="170"></canvas>
<div id="fps" class="hud"></div>
<div id="timer" class="hud"><div class="sc"><span class="ct" id="sct">CT 0</span><span id="clock">1:55</span><span class="t" id="st">0 T</span></div></div>
<div id="feed" class="hud"></div>
<div id="msg" class="hud"></div><div id="sub" class="hud"></div>
<div id="xh" class="hud"><i></i><i></i><i></i><i></i></div>
<div id="hpbox" class="hud"><span><small>✚</small><b id="hp">100</b></span><span><small>⛨</small><b id="ar">0</b></span></div>
<div id="money" class="hud">$800</div>
<div id="ammo" class="hud"></div>
<div id="hint" class="hud"></div>
<div id="prog" class="hud"><i></i></div>
<div id="buy" class="panel"></div>
<div id="board" class="panel"></div>
<div id="pause" class="panel"><h2>PAUSED</h2><div class="row" id="resume">Resume</div><div class="row" id="quit">Quit to menu</div></div>
<div id="menu">
 <h1>HIGANBANA <b>STRIKE</b></h1><div class="tag">❀ de_higanbana · 5v5 bomb defusal ❀</div>
 <div class="grp"><label>Team</label><button data-team="T" class="on">Terrorists</button><button data-team="CT">Counter-Terrorists</button></div>
 <div class="grp"><label>Bots</label><button data-diff="0">Easy</button><button data-diff="1" class="on">Normal</button><button data-diff="2">Hard</button><button data-diff="3">Expert</button></div>
 <div class="grp"><label>Sensitivity</label><input type="range" id="sens" min="0.5" max="4" step="0.1" value="1.6"><label>FOV</label><input type="range" id="fov" min="75" max="100" value="90"></div>
 <div class="grp"><label>Volume</label><input type="range" id="vol" min="0" max="1" step="0.05" value="0.6"></div>
 <button id="play" style="margin-top:14px;font-size:20px;min-width:240px">PLAY</button>
 <div class="keys">WASD move · Shift walk · Ctrl crouch · Space jump · Mouse aim/fire · Right-click scope (AWP) · R reload · 1/2/3/4 weapons · Q last weapon · B buy · E plant/defuse · G drop · Tab scores · Esc pause<br>If the mouse can't be captured, hold right-click and drag (or use arrow keys) to look, and F to scope.</div>
</div>`);
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------ audio
let AC = null, master = null;
function audio() { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = +$('vol').value; master.connect(AC.destination); } catch { AC = null; } }
function noise(dur, freq, q, vol, decay = 8, type = 'lowpass') {
  if (!AC) return;
  const len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / len * decay);
  const s = AC.createBufferSource(); s.buffer = buf;
  const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = AC.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}
function tone(freq, dur, vol, type = 'square') {
  if (!AC) return; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(AC.currentTime + dur);
}
const SND = {
  shot: (w, vol = 1) => noise(w.snd[0], w.snd[1], 0.7, 0.9 * vol, w.snd[2]),
  ding: () => { tone(2600, 0.25, 0.25, 'sine'); tone(3900, 0.18, 0.12, 'sine'); },
  hit: () => noise(0.06, 900, 1, 0.4),
  step: (v) => noise(0.05, 500, 2, v, 10, 'bandpass'),
  reload: () => { tone(300, 0.05, 0.2); setTimeout(() => tone(500, 0.05, 0.2), 350); },
  beep: () => tone(1700, 0.08, 0.2, 'sine'),
  boom: () => { noise(1.4, 300, 0.5, 1.4, 4); noise(0.4, 1500, 0.5, 0.6, 6); },
  knife: () => noise(0.12, 2500, 1, 0.4, 6, 'highpass'),
  empty: () => tone(1200, 0.03, 0.15)
};

// ------------------------------------------------------------ weapons
const W = {
  knife: { name: 'Knife', slot: 3, dmg: 50, rate: 0.45, mag: 0, res: 0, pen: 0.85, speed: 6.4, spread: 0, run: 0, kick: 0, range: 2, price: 0, reward: 1500, snd: [0.1, 2000, 6] },
  glock: { name: 'Glock-18', slot: 2, dmg: 28, rate: 0.15, mag: 20, res: 120, pen: 0.47, speed: 6.2, spread: 0.008, run: 0.03, kick: 0.6, price: 200, reward: 300, team: 'T', reload: 2.2, snd: [0.12, 2600, 9] },
  usp: { name: 'USP-S', slot: 2, dmg: 34, rate: 0.17, mag: 12, res: 100, pen: 0.5, speed: 6.2, spread: 0.007, run: 0.03, kick: 0.7, price: 200, reward: 300, team: 'CT', reload: 2.5, snd: [0.1, 1400, 9] },
  deagle: { name: 'Desert Eagle', slot: 2, dmg: 53, rate: 0.25, mag: 7, res: 35, pen: 0.93, speed: 6.0, spread: 0.01, run: 0.06, kick: 2.2, price: 650, reward: 300, reload: 2.2, snd: [0.25, 1800, 6] },
  mp5: { name: 'MP5', slot: 1, dmg: 26, rate: 0.08, mag: 30, res: 120, pen: 0.6, speed: 6.0, spread: 0.01, run: 0.02, kick: 0.45, price: 1500, reward: 600, reload: 2.6, snd: [0.1, 2200, 9] },
  galil: { name: 'Galil', slot: 1, dmg: 30, rate: 0.09, mag: 35, res: 90, pen: 0.77, speed: 5.7, spread: 0.008, run: 0.07, kick: 0.85, price: 2000, reward: 300, team: 'T', reload: 2.9, snd: [0.18, 2000, 7] },
  famas: { name: 'FAMAS', slot: 1, dmg: 30, rate: 0.09, mag: 25, res: 90, pen: 0.7, speed: 5.7, spread: 0.008, run: 0.07, kick: 0.8, price: 2250, reward: 300, team: 'CT', reload: 3.3, snd: [0.18, 2100, 7] },
  ak47: { name: 'AK-47', slot: 1, dmg: 36, rate: 0.1, mag: 30, res: 90, pen: 0.77, speed: 5.5, spread: 0.004, run: 0.09, kick: 1.05, price: 2500, reward: 300, team: 'T', reload: 2.5, snd: [0.22, 1700, 6] },
  m4a1: { name: 'M4A1', slot: 1, dmg: 33, rate: 0.09, mag: 30, res: 90, pen: 0.7, speed: 5.6, spread: 0.004, run: 0.08, kick: 0.8, price: 3100, reward: 300, team: 'CT', reload: 3.1, snd: [0.14, 1300, 8] },
  awp: { name: 'AWP', slot: 1, dmg: 115, rate: 1.45, mag: 10, res: 30, pen: 0.97, speed: 4.8, spread: 0.0, run: 0.12, kick: 3, price: 4750, reward: 100, reload: 3.6, scope: true, snd: [0.5, 900, 4] },
  he: { name: 'HE Grenade', slot: 4, price: 300, speed: 6.2, reward: 300 }
};
const BUY = [
  ['1', 'Pistol', (t) => t === 'T' ? 'glock' : 'usp'], ['2', 'Deagle', () => 'deagle'], ['3', 'MP5', () => 'mp5'],
  ['4', 'Galil / FAMAS', (t) => t === 'T' ? 'galil' : 'famas'], ['5', 'AK-47 / M4A1', (t) => t === 'T' ? 'ak47' : 'm4a1'],
  ['6', 'AWP', () => 'awp'], ['7', 'Kevlar + Helmet', () => 'armor'], ['8', 'HE Grenade', () => 'he'], ['9', 'Defuse kit (CT)', () => 'kit']
];

// ------------------------------------------------------------ map
const GW = 36, GH = 30, S = 3; // grid cells, cell size meters
const WALL = 1, CRATE = 2, FLOOR = 0, CRATE_H = 1.2, WALL_H = 5;
const grid = new Uint8Array(GW * GH).fill(WALL);
const G = (x, z) => (x < 0 || z < 0 || x >= GW || z >= GH) ? WALL : grid[z * GW + x];
const carve = (x0, z0, x1, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) grid[z * GW + x] = FLOOR; };
carve(14, 1, 21, 5);   // CT spawn
carve(24, 1, 34, 7);   // A site
carve(1, 1, 10, 7);    // B site
carve(21, 3, 24, 4);   // CT -> A
carve(10, 3, 14, 4);   // CT -> B
carve(16, 5, 19, 21);  // mid
carve(19, 11, 26, 12); carve(25, 7, 26, 11); // catwalk / short
carve(30, 8, 33, 21); carve(24, 20, 33, 22); // long A
carve(12, 22, 24, 28); // T spawn
carve(2, 8, 5, 18); carve(2, 17, 13, 19); carve(12, 19, 14, 22); // B tunnels
// long doors / mid doors pinches
grid[21 * GW + 27] = WALL; grid[22 * GW + 27] = WALL; grid[13 * GW + 16] = WALL; grid[13 * GW + 19] = WALL;
for (const [x, z] of [[28, 3], [29, 3], [31, 5], [33, 2], [4, 3], [5, 3], [7, 5], [8, 2], [17, 12], [15, 25], [21, 26], [17, 2], [32, 14], [3, 12]]) grid[z * GW + x] = CRATE;
const SITES = { A: { x0: 27, z0: 1, x1: 34, z1: 6 }, B: { x0: 1, z0: 1, x1: 9, z1: 6 } };
const inSite = (p) => { const cx = Math.floor(p.x / S), cz = Math.floor(p.z / S); for (const k in SITES) { const s = SITES[k]; if (cx >= s.x0 && cx <= s.x1 && cz >= s.z0 && cz <= s.z1) return k; } return null; };
const SPAWN = { T: { x0: 14, z0: 25, x1: 23, z1: 27 }, CT: { x0: 15, z0: 2, x1: 20, z1: 4 } };
const cellC = (cx, cz) => new THREE.Vector3(cx * S + S / 2, 0, cz * S + S / 2);
const walk = (x, z) => G(x, z) === FLOOR;
function groundAt(x, z) { return G(Math.floor(x / S), Math.floor(z / S)) === CRATE ? CRATE_H : 0; }

// line of sight / bullet march: returns distance to first solid hit
function traceSolid(o, d, max) {
  const st = 0.15;
  for (let t = 0.2; t < max; t += st) {
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y < 0) return t;
    const c = G(Math.floor(x / S), Math.floor(z / S));
    if (c === WALL && y < WALL_H + 3) return t;
    if (c === CRATE && y < CRATE_H) return t;
  }
  return max;
}
function los(a, b) { const d = b.clone().sub(a); const L = d.length(); d.normalize(); return traceSolid(a, d, L) >= L - 0.1; }

function bfs(sx, sz, tx, tz) {
  if (!walk(tx, tz)) return null;
  const prev = new Int32Array(GW * GH).fill(-1), q = [sz * GW + sx]; prev[q[0]] = q[0];
  while (q.length) {
    const c = q.shift(); if (c === tz * GW + tx) break;
    const cx = c % GW, cz = (c / GW) | 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, nz = cz + dz, n = nz * GW + nx;
      if (walk(nx, nz) && prev[n] < 0) { prev[n] = c; q.push(n); }
    }
  }
  if (prev[tz * GW + tx] < 0) return null;
  const path = []; let c = tz * GW + tx;
  while (c !== prev[c]) { path.unshift([c % GW, (c / GW) | 0]); c = prev[c]; }
  return path;
}
function nearestWalk(cx, cz) { if (walk(cx, cz)) return [cx, cz]; for (let r = 1; r < 4; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (walk(cx + dx, cz + dz)) return [cx + dx, cz + dz]; return [cx, cz]; }
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const randCell = (r) => { for (let i = 0; i < 200; i++) { const x = r.x0 + Math.floor(Math.random() * (r.x1 - r.x0 + 1)), z = r.z0 + Math.floor(Math.random() * (r.z1 - r.z0 + 1)); if (walk(x, z)) return [x, z]; } return [r.x0, r.z0]; };

// ------------------------------------------------------------ three.js scene
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true }); }
catch (e) {
  [...document.body.children].forEach((n) => { if (n.tagName !== 'SCRIPT') n.remove(); });
  const m = document.createElement('div');
  m.id = 'nogl';
  m.textContent = 'Higanbana Strike needs WebGL. Turn on hardware acceleration or try another browser.';
  m.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font:16px/1.5 system-ui,sans-serif;background:#000';
  document.body.appendChild(m);
  return;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8cc4ee);
scene.fog = new THREE.Fog(0xd9e6ee, 40, 140);
const camera = new THREE.PerspectiveCamera(74, 1, 0.05, 400);
camera.rotation.order = 'YXZ';
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x9a7a4a, 0.95));
const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(0.6, 1, 0.35); scene.add(sun);

function tex(base, kind, rep = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1600; i++) { const v = Math.random() * 40 - 20; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 240 : 0},${v > 0 ? 200 : 0},${Math.abs(v) / 260})`; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
  g.strokeStyle = 'rgba(70,50,25,.35)'; g.lineWidth = 2;
  if (kind === 'brick') for (let y = 0; y < 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); for (let x = (y / 32) % 2 * 32; x < 128; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  if (kind === 'crate') { g.lineWidth = 8; g.strokeStyle = '#5a3d1c'; g.strokeRect(4, 4, 120, 120); g.beginPath(); g.moveTo(4, 4); g.lineTo(124, 124); g.stroke(); }
  if (kind === 'tile') for (let i = 0; i < 128; i += 64) { g.strokeRect(i, 0, 64, 128); g.strokeRect(0, i, 128, 64); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const wallMat = new THREE.MeshLambertMaterial({ map: tex('#d2b07a', 'brick') });
const crateMat = new THREE.MeshLambertMaterial({ map: tex('#a8783e', 'crate') });
const floorTex = tex('#c9a66b', 'tile', GW); floorTex.repeat.set(GW, GH);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(GW * S, GH * S), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; floor.position.set(GW * S / 2, 0, GH * S / 2); scene.add(floor);
{
  // instanced walls & crates (only walls touching floor)
  const wallCells = [], crateCells = [];
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) {
    const c = G(x, z);
    if (c === WALL) { let edge = false; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && z + dz >= 0 && x + dx < GW && z + dz < GH && G(x + dx, z + dz) !== WALL) edge = true; if (edge) wallCells.push([x, z]); }
    if (c === CRATE) crateCells.push([x, z]);
  }
  const wg = new THREE.BoxGeometry(S, WALL_H, S); const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1, uv.getY(i) * 1.6);
  const wi = new THREE.InstancedMesh(wg, wallMat, wallCells.length); const m = new THREE.Matrix4();
  wallCells.forEach(([x, z], i) => { m.makeTranslation(x * S + S / 2, WALL_H / 2, z * S + S / 2); wi.setMatrixAt(i, m); }); scene.add(wi);
  const ci = new THREE.InstancedMesh(new THREE.BoxGeometry(S * 0.8, CRATE_H, S * 0.8), crateMat, crateCells.length);
  crateCells.forEach(([x, z], i) => { m.makeTranslation(x * S + S / 2, CRATE_H / 2, z * S + S / 2); ci.setMatrixAt(i, m); }); scene.add(ci);
}
function label(text, color, size = 6) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = color; g.font = 'bold 220px Verdana'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 140);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  return m;
}
for (const [k, cx, cz] of [['A', 30.5, 3.5], ['B', 5, 4]]) { const l = label(k, 'rgba(200,16,46,.75)', 8); l.rotation.x = -Math.PI / 2; l.position.set(cx * S, 0.02, cz * S); scene.add(l); }
// spider lilies + banners
function lily(x, z) {
  const g = new THREE.Group(); const red = new THREE.MeshLambertMaterial({ color: 0xd4102a }), stem = new THREE.MeshLambertMaterial({ color: 0x2f6b2a });
  for (let f = 0; f < 5; f++) {
    const fx = (Math.random() - 0.5) * 1.6, fz = (Math.random() - 0.5) * 1.6, h = 0.5 + Math.random() * 0.4;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h), stem); s.position.set(fx, h / 2, fz); g.add(s);
    for (let p = 0; p < 6; p++) { const pt = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.32, 4), red); const a = p / 6 * Math.PI * 2; pt.position.set(fx + Math.cos(a) * 0.1, h + 0.04, fz + Math.sin(a) * 0.1); pt.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); g.add(pt); }
  }
  const pot = new THREE.Mesh(new THREE.BoxGeometry(2, 0.3, 2), new THREE.MeshLambertMaterial({ color: 0x8a6a40 })); pot.position.y = 0.15; g.add(pot);
  g.position.set(x, 0, z); scene.add(g);
}
[[26 * S, 1.6 * S], [10 * S - 1, 1.5 * S], [16.5 * S, 26.5 * S], [20.5 * S, 1.6 * S], [2.2 * S, 6.5 * S], [33.5 * S, 6.4 * S]].forEach(([x, z]) => lily(x, z));
for (const [x, z, r] of [[18 * S, 1.02 * S, 0], [24.98 * S, 25 * S, -Math.PI / 2], [1.01 * S, 4 * S, Math.PI / 2], [35 * S - 0.01, 4 * S, -Math.PI / 2]]) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#a00d22'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#fff'; g.font = 'bold 70px serif'; g.textAlign = 'center'; g.fillText('彼', 64, 100); g.fillText('岸', 64, 180);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }));
  b.position.set(x, 3, z); b.rotation.y = r; scene.add(b);
}

// viewmodel
const vm = new THREE.Group(); camera.add(vm);
const vmGun = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.55), new THREE.MeshLambertMaterial({ color: 0x2a2a2a }));
const vmWood = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.2), new THREE.MeshLambertMaterial({ color: 0x7a4a22 }));
vmWood.position.set(0, -0.06, 0.12); vm.add(vmGun, vmWood);
const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.35), new THREE.MeshLambertMaterial({ color: 0x3b3b30 })); arm.position.set(0.02, -0.08, 0.3); vm.add(arm);
const flashMesh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a })); flashMesh.position.set(0, 0.01, -0.32); flashMesh.visible = false; vm.add(flashMesh);
vm.position.set(0.22, -0.2, -0.45);

// effects
const fx = [];
const sparkGeo = new THREE.SphereGeometry(0.05, 4, 3);
function puff(p, color, n = 5, life = 0.35) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color })); m.position.copy(p); scene.add(m); fx.push({ m, v: new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(3), t: life }); }
}
function tracer(a, b) {
  const g = new THREE.BufferGeometry().setFromPoints([a, b]); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.7 }));
  scene.add(l); fx.push({ m: l, t: 0.06, line: true });
}

// ------------------------------------------------------------ actors
const NAMES = { T: ['Vinny', 'Crusher', 'Ringo', 'Moe', 'Shank', 'Rock'], CT: ['Hank', 'Kurt', 'Wolf', 'Zach', 'Chet', 'Brett'] };
const PLAYER_NAME = '[HGB] w8eyzzz';
let actors = [], player, diff = 1, myTeam = 'T', score = { T: 0, CT: 0 }, roundNo = 0, lossStreak = { T: 0, CT: 0 };
function makeBody(team) {
  const g = new THREE.Group();
  const col = team === 'T' ? 0xa07a48 : 0x3d5274, dark = team === 'T' ? 0x5a3d22 : 0x1e2a3c;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.32), new THREE.MeshLambertMaterial({ color: col })); body.position.y = 1.05;
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.3), new THREE.MeshLambertMaterial({ color: dark })); legs.position.y = 0.33;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.28), new THREE.MeshLambertMaterial({ color: 0xd9a47a })); head.position.y = 1.65;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.12, 0.31), new THREE.MeshLambertMaterial({ color: team === 'T' ? 0xb0102a : 0x22324a })); cap.position.y = 1.8;
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.7), new THREE.MeshLambertMaterial({ color: 0x222222 })); gun.position.set(0.2, 1.15, -0.35);
  g.add(body, legs, head, cap, gun); scene.add(g); return g;
}
function newActor(team, name, isPlayer) {
  const a = { team, name, isPlayer, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, hp: 100, armor: 0, helmet: false, alive: true,
    money: 800, kills: 0, deaths: 0, primary: null, secondary: team === 'T' ? 'glock' : 'usp', cur: 'secondary', ammo: {}, he: 0, kit: false,
    nextFire: 0, shots: 0, reloadT: 0, path: null, goal: null, target: null, react: 0, seenT: 0, plantT: 0, defuseT: 0, crouch: false, stepT: 0, stuckT: 0, lastPos: new THREE.Vector3() };
  if (!isPlayer) a.mesh = makeBody(team);
  return a;
}
const wpn = (a) => a.cur === 'knife' ? 'knife' : a.cur === 'he' ? 'he' : a[a.cur];
function giveWeapon(a, id) {
  const w = W[id]; if (w.slot === 1) { a.primary = id; a.cur = 'primary'; } else if (w.slot === 2) { a.secondary = id; a.cur = 'secondary'; }
  a.ammo[id] = { mag: w.mag, res: w.res };
}

// ------------------------------------------------------------ round logic
let state = 'menu', stateT = 0, roundTime = 115, bomb = null, tPlan = 'A', feedItems = [], paused = false, matchOver = false;
const FREEZE = 5, BUYTIME = 20, BOMB_T = 35;
function setupMatch() {
  actors.forEach((a) => a.mesh && scene.remove(a.mesh)); actors = [];
  score = { T: 0, CT: 0 }; roundNo = 0; lossStreak = { T: 0, CT: 0 }; matchOver = false;
  player = newActor(myTeam, PLAYER_NAME, true); actors.push(player);
  const enemy = myTeam === 'T' ? 'CT' : 'T';
  NAMES[myTeam].slice(0, 4).forEach((n) => actors.push(newActor(myTeam, n, false)));
  NAMES[enemy].slice(0, 5).forEach((n) => actors.push(newActor(enemy, n, false)));
  actors.forEach((a) => giveWeapon(a, a.secondary));
  startRound();
}
function swapSides() {
  for (const a of actors) {
    a.team = a.team === 'T' ? 'CT' : 'T'; a.money = 800; a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0;
    giveWeapon(a, a.secondary);
    if (a.mesh) { scene.remove(a.mesh); a.mesh = makeBody(a.team); }
  }
  myTeam = player.team; const t = score.T; score.T = score.CT; score.CT = t; lossStreak = { T: 0, CT: 0 };
  center('HALFTIME', 'Switching sides'); 
}
function startRound() {
  roundNo++;
  const half = roundNo === 8; if (half) swapSides();
  state = 'freeze'; stateT = FREEZE; roundTime = 115; tPlan = Math.random() < 0.5 ? 'A' : 'B';
  if (bomb && bomb.mesh) scene.remove(bomb.mesh);
  bomb = { state: 'carried', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: null, beepT: 0 };
  const ts = actors.filter((a) => a.team === 'T'); bomb.carrier = ts[Math.floor(Math.random() * ts.length)]; if (bomb.carrier === player) hint('You have the bomb: plant it at A or B (hold E)', 5);
  const ctHold = ['A', 'A', 'B', 'B', 'M']; let hi = 0;
  for (const a of actors) {
    if (!a.alive) { a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0; giveWeapon(a, a.secondary); }
    a.alive = true; a.hp = 100; a.vel.set(0, 0, 0); a.shots = 0; a.reloadT = 0; a.plantT = 0; a.defuseT = 0; a.target = null;
    for (const id in a.ammo) a.ammo[id] = { mag: W[id].mag, res: W[id].res };
    const [cx, cz] = randCell(SPAWN[a.team]); a.pos.copy(cellC(cx, cz)).add(new THREE.Vector3((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 1.5));
    a.yaw = a.team === 'T' ? 0 : Math.PI; a.pitch = 0;
    a.cur = a.primary ? 'primary' : 'secondary';
    if (!a.isPlayer) {
      a.mesh.visible = true; a.mesh.rotation.set(0, 0, 0);
      botBuy(a);
      a.hold = a.team === 'CT' ? (a === actors.find((x) => x.team === 'CT' && !x.isPlayer) ? 'M' : ctHold[hi++ % 4]) : tPlan;
      a.path = null; a.goal = null; a.delay = Math.random() * 3;
    }
  }
  updateHUD(); center(half ? 'HALFTIME · sides switched' : `Round ${roundNo}`, player.team === 'T' ? `Terrorists · press B to buy · bomb plan: ${tPlan}` : 'Counter-Terrorists · press B to buy · defend A and B');
}
function botBuy(a) {
  const rifle = a.team === 'T' ? 'ak47' : 'm4a1';
  if (!a.primary) {
    if (a.money >= 4750 + 1000 && Math.random() < 0.15) { a.money -= 4750; giveWeapon(a, 'awp'); }
    else if (a.money >= W[rifle].price + 650) { a.money -= W[rifle].price; giveWeapon(a, rifle); }
    else if (a.money >= 2400) { const s = a.team === 'T' ? 'galil' : 'famas'; a.money -= W[s].price; giveWeapon(a, s); }
    else if (a.money >= 1500 && Math.random() < 0.5) { a.money -= 1500; giveWeapon(a, 'mp5'); }
    else if (a.money >= 650 && roundNo > 1 && Math.random() < 0.5) { a.money -= 650; giveWeapon(a, 'deagle'); }
  }
  if (a.money >= 1000 && (a.armor < 100 || !a.helmet)) { a.money -= 1000; a.armor = 100; a.helmet = true; } else if (a.money >= 650 && a.armor < 100) { a.money -= 650; a.armor = 100; }
  if (a.team === 'CT' && a.money >= 400 && !a.kit) { a.money -= 200; a.kit = true; }
  a.cur = a.primary ? 'primary' : 'secondary';
}
function endRound(winner, why) {
  if (state === 'post') return; globalThis.__why && globalThis.__why(winner, why);
  state = 'post'; stateT = 5; score[winner]++;
  const loser = winner === 'T' ? 'CT' : 'T';
  for (const a of actors) {
    if (a.team === winner) a.money += 3250 + (why === 'bomb' && a.team === 'T' ? 0 : 0);
    else a.money += Math.min(3400, 1400 + 500 * lossStreak[loser]);
    a.money = Math.min(16000, a.money);
  }
  lossStreak[winner] = 0; lossStreak[loser]++;
  const txt = winner === 'T' ? 'Terrorists Win' : 'Counter-Terrorists Win';
  center(txt, why === 'defuse' ? 'The bomb has been defused' : why === 'bomb' ? 'Target destroyed' : why === 'time' ? 'Target saved' : 'Enemy eliminated');
  tone(winner === player.team ? 880 : 330, 0.4, 0.2, 'triangle');
  if (score[winner] >= 8) { matchOver = true; stateT = 7; const mvp = [...actors].sort((a, b) => b.kills - a.kills)[0]; center(winner === player.team ? 'VICTORY' : 'DEFEAT', `${txt} ${score.T}-${score.CT} · MVP ${mvp.name} (${mvp.kills} kills) · you ${player.kills}/${player.deaths}`); }
  updateHUD();
}
function addFeed(killer, victim, weapon, hs) {
  const kc = killer.team === 'T' ? 't' : 'ct', vc = victim.team === 'T' ? 't' : 'ct';
  feedItems.unshift({ html: `<span class="${kc}">${killer.name}</span> &nbsp;${weapon}${hs ? ' ◉' : ''}&nbsp; <span class="${vc}">${victim.name}</span>`, t: 6 });
  feedItems = feedItems.slice(0, 5); $('feed').innerHTML = feedItems.map((f) => `<div>${f.html}</div>`).join('');
}
function damage(target, dmg, pen, head, attacker, wid) {
  if (!target.alive || state === 'post' && false) return;
  let d = dmg * (head ? 4 : 1);
  if (target.armor > 0 && (!head || target.helmet)) { const absorbed = d * (1 - pen); d -= absorbed; target.armor = Math.max(0, target.armor - absorbed / 2); }
  target.hp -= Math.round(d);
  if (target.isPlayer) { $('dmg').style.boxShadow = 'inset 0 0 140px rgba(200,0,0,.65)'; setTimeout(() => ($('dmg').style.boxShadow = 'inset 0 0 120px rgba(200,0,0,0)'), 120); }
  if (attacker && attacker.isPlayer) head ? SND.ding() : SND.hit();
  if (!target.isPlayer && attacker) { target.target = attacker; target.react = Math.min(target.react, 0.15); }
  if (target.hp <= 0) kill(target, attacker, wid, head);
  if (target.isPlayer || (attacker && attacker.isPlayer)) updateHUD();
}
function kill(v, k, wid, head) {
  v.alive = false; v.hp = 0; v.deaths++;
  if (v.mesh) { v.mesh.rotation.x = -Math.PI / 2; v.mesh.position.y = 0.2; }
  if (bomb.state === 'carried' && bomb.carrier === v) dropBomb(v.pos);
  if (k && k !== v) { if (k.team !== v.team) { k.kills++; k.money = Math.min(16000, k.money + (W[wid] ? W[wid].reward : 300)); } else { k.kills--; k.money = Math.max(0, k.money - 3300); } }
  addFeed(k || v, v, W[wid] ? W[wid].name : 'world', head);
  if (v.isPlayer) { spectIdx = 0; center('You died', 'Click to spectate a teammate'); }
}
function dropBomb(p) {
  bomb.state = 'dropped'; bomb.carrier = null; bomb.pos.copy(p); bomb.pos.y = groundAt(p.x, p.z);
  if (!bomb.mesh) { bomb.mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.3), new THREE.MeshLambertMaterial({ color: 0x8a1a10, emissive: 0x300000 })); scene.add(bomb.mesh); }
  bomb.mesh.position.copy(bomb.pos).add(new THREE.Vector3(0, 0.11, 0)); bomb.mesh.visible = true;
}
function plantBomb(a) {
  bomb.state = 'planted'; bomb.carrier = null; bomb.timer = BOMB_T; bomb.site = inSite(a.pos); dropBomb(a.pos); bomb.state = 'planted';
  a.money += 800; center('Bomb has been planted', `Site ${bomb.site}`); tone(1200, 0.5, 0.25, 'sawtooth');
  for (const b of actors) if (!b.isPlayer && b.team === 'CT') { b.path = null; b.goal = null; }
}

// ------------------------------------------------------------ player input
const keys = {}; let mouseDown = false, rmb = false, locked = false, fallbackLook = false, lastSlot = 'secondary', spectIdx = 0, sens = 1.6, scoped = false;
addEventListener('keydown', (e) => {
  if (state === 'menu') return;
  keys[e.code] = true;
  if (e.code === 'Tab') { e.preventDefault(); showBoard(true); }
  if (e.code === 'Escape') togglePause();
  if (e.code === 'KeyB') toggleBuy();
  if ($('buy').style.display === 'block' && /^Digit[1-9]$/.test(e.code)) { buy(e.code.slice(5)); return; }
  if (!player.alive) return;
  if (e.code === 'Digit1' && player.primary) switchTo('primary');
  if (e.code === 'Digit2') switchTo('secondary');
  if (e.code === 'Digit3') switchTo('knife');
  if (e.code === 'Digit4' && player.he > 0) switchTo('he');
  if (e.code === 'KeyQ') switchTo(lastSlot);
  if (e.code === 'KeyR') reload(player);
  if (e.code === 'KeyF') toggleScope();
  if (e.code === 'KeyG' && player.cur === 'primary' && player.primary) { player.primary = null; switchTo('secondary'); }
  if (e.code === 'KeyG' && bomb.carrier === player) dropBomb(player.pos);
});
addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'Tab') showBoard(false); });
const cv = $('c');
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('mousedown', (e) => {
  audio();
  if (state === 'menu' || paused) return;
  if (!player.alive) { spectIdx++; return; }
  if (!locked && !fallbackLook) { tryLock(); }
  if (e.button === 0) mouseDown = true;
  if (e.button === 2) { rmb = true; if (locked) toggleScope(); }
});
addEventListener('mouseup', (e) => { if (e.button === 0) { mouseDown = false; player && (player.shots = 0); } if (e.button === 2) rmb = false; });
addEventListener('mousemove', (e) => {
  if (state === 'menu' || paused || !player) return;
  if (locked || (fallbackLook && rmb)) {
    const k = 0.0022 * sens * (scoped ? 0.35 : 1);
    player.yaw -= e.movementX * k; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - e.movementY * k));
  }
});
function tryLock() { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => enableFallback()); } catch { enableFallback(); } setTimeout(() => { if (!locked) enableFallback(); }, 600); }
function enableFallback() { if (locked) return; fallbackLook = true; hint('Mouse capture is blocked here: hold right-click and drag to look, or use arrow keys. F to scope.', 6); }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (locked) fallbackLook = false; else if (state !== 'menu' && !paused && !fallbackLook) togglePause(true); });
document.addEventListener('pointerlockerror', enableFallback);
function switchTo(slot) { if (player.cur === slot) return; if (slot === 'primary' && !player.primary) return; lastSlot = player.cur; player.cur = slot; player.reloadT = 0; player.nextFire = now + 0.4; if (scoped) toggleScope(); updateHUD(); }
function toggleScope() { const w = wpn(player); scoped = !scoped && !!(W[w] && W[w].scope); $('scope').style.display = scoped ? 'block' : 'none'; vm.visible = !scoped; }
function reload(a) { const w = wpn(a); const am = a.ammo[w]; if (!W[w] || !W[w].mag || !am || am.mag >= W[w].mag || am.res <= 0 || a.reloadT > 0) return; a.reloadT = W[w].reload; if (a.isPlayer) { SND.reload(); if (scoped) toggleScope(); } }
function togglePause(force) { if (state === 'menu') return; paused = force === true ? true : !paused; $('pause').style.display = paused ? 'block' : 'none'; if (paused && document.pointerLockElement) document.exitPointerLock(); }
$('resume').onclick = () => { paused = false; $('pause').style.display = 'none'; if (!fallbackLook) tryLock(); };
$('quit').onclick = () => { paused = false; $('pause').style.display = 'none'; state = 'menu'; $('menu').style.display = 'flex'; };

function canBuy() { return player.alive && (state === 'freeze' || (state === 'live' && 115 - roundTime < BUYTIME)) && Math.hypot(player.pos.x - cellC(...randCell(SPAWN[player.team])).x, 0) >= 0 && inSpawn(player); }
function inSpawn(a) { const s = SPAWN[a.team], cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S); return cx >= s.x0 - 2 && cx <= s.x1 + 2 && cz >= s.z0 - 2 && cz <= s.z1 + 2; }
function toggleBuy(force) {
  const p = $('buy'); const show = force === false ? false : p.style.display !== 'block';
  if (show && !canBuy()) { hint('You can only buy in your spawn during buy time', 2); return; }
  p.style.display = show ? 'block' : 'none'; if (show) renderBuy();
}
function renderBuy() {
  $('buy').innerHTML = `<h2>BUY MENU · $${player.money}</h2>` + BUY.map(([k, n, f]) => {
    const id = f(player.team); const price = id === 'armor' ? 1000 : id === 'kit' ? 200 : W[id].price;
    const ok = player.money >= price && !(id === 'kit' && player.team !== 'CT');
    return `<div class="row ${ok ? '' : 'no'}" data-k="${k}"><span>${k}. ${n}</span><span>$${price}</span></div>`;
  }).join('') + `<div style="opacity:.6;margin-top:8px;font-size:12px">Press a number or click · B to close</div>`;
  $('buy').querySelectorAll('.row').forEach((r) => (r.onclick = () => buy(r.dataset.k)));
}
function buy(k) {
  if (!canBuy()) return toggleBuy(false);
  const entry = BUY.find((b) => b[0] === k); if (!entry) return; const id = entry[2](player.team);
  if (id === 'armor') { if (player.money >= 1000) { player.money -= 1000; player.armor = 100; player.helmet = true; } }
  else if (id === 'kit') { if (player.team === 'CT' && player.money >= 200) { player.money -= 200; player.kit = true; } }
  else if (id === 'he') { if (player.money >= 300 && player.he < 1) { player.money -= 300; player.he = 1; } }
  else if (player.money >= W[id].price) { player.money -= W[id].price; giveWeapon(player, id); }
  tone(600, 0.05, 0.15); renderBuy(); updateHUD();
}
function showBoard(on) {
  const b = $('board'); b.style.display = on ? 'block' : 'none'; if (!on) return;
  const rows = (t) => actors.filter((a) => a.team === t).sort((a, b) => b.kills - a.kills).map((a) => `<tr class="${t === 'T' ? 't' : 'ct'}"><td>${a.name}${a.alive ? '' : ' ✝'}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${a.team === player.team ? '$' + a.money : ''}</td></tr>`).join('');
  b.innerHTML = `<h2>de_higanbana · Round ${roundNo} · first to 8</h2><table><tr><th>Counter-Terrorists ${score.CT}</th><th>K</th><th>D</th><th>$</th></tr>${rows('CT')}<tr><th>Terrorists ${score.T}</th><th>K</th><th>D</th><th>$</th></tr>${rows('T')}</table>`;
}

// ------------------------------------------------------------ shooting
const eye = (a) => new THREE.Vector3(a.pos.x, a.pos.y + (a.crouch ? 1.15 : 1.62), a.pos.z);
const dirOf = (yaw, pitch) => new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
function hitActor(o, d, maxT, shooter) {
  let best = null;
  for (const a of actors) {
    if (!a.alive || a === shooter || a.isPlayer && shooter.isPlayer) continue;
    const hy = a.pos.y + (a.crouch ? 1.2 : 1.65);
    // head sphere
    const hc = new THREE.Vector3(a.pos.x, hy, a.pos.z), oc = o.clone().sub(hc), b = oc.dot(d), c = oc.lengthSq() - 0.19 * 0.19, disc = b * b - c;
    if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < maxT && (!best || t < best.t)) best = { a, t, head: true }; }
    // body cylinder
    const ox = o.x - a.pos.x, oz = o.z - a.pos.z, A = d.x * d.x + d.z * d.z, B = 2 * (ox * d.x + oz * d.z), C = ox * ox + oz * oz - 0.3 * 0.3, D = B * B - 4 * A * C;
    if (D > 0 && A > 1e-6) { const t = (-B - Math.sqrt(D)) / (2 * A), y = o.y + d.y * t; if (t > 0 && t < maxT && y > a.pos.y && y < hy - 0.17 && (!best || t < best.t)) best = { a, t, head: false }; }
  }
  return best;
}
function playerFire() {
  const id = wpn(player), w = W[id];
  if (!w || now < player.nextFire || player.reloadT > 0) return;
  if (id === 'he') { throwHE(player); return; }
  if (id === 'knife') {
    player.nextFire = now + w.rate; SND.knife(); const o = eye(player), d = dirOf(player.yaw, player.pitch);
    const h = hitActor(o, d, 2.2, player); if (h && h.a.team !== player.team) damage(h.a, h.head ? 40 : 55, 0.85, false, player, 'knife'); vmKick = 0.6; return;
  }
  const am = player.ammo[id]; if (am.mag <= 0) { SND.empty(); player.nextFire = now + 0.25; reload(player); return; }
  am.mag--; player.nextFire = now + w.rate; player.shots++;
  const speed = Math.hypot(player.vel.x, player.vel.z), air = player.pos.y > groundAt(player.pos.x, player.pos.z) + 0.05;
  let spread = w.spread + (speed > 2.6 ? w.run * (speed / 6) : 0) + (air ? 0.12 : 0) + Math.min(player.shots - 1, 10) * 0.0035 * w.kick;
  if (player.crouch) spread *= 0.75; if (id === 'awp' && !scoped) spread += 0.08; if (id === 'awp' && scoped) spread = speed > 1 ? 0.05 : 0.0;
  shootRay(player, eye(player), dirOf(player.yaw + recoilYaw, player.pitch + recoilPitch), spread, id);
  // recoil pattern: climb then sway
  const n = player.shots; recoilPitch += 0.012 * w.kick * (n < 9 ? 1 : 0.3); recoilYaw += (n > 6 ? Math.sin(n * 0.7) * 0.012 : 0) * w.kick;
  SND.shot(w); flashT = 0.05; vmKick = 1; if (id === 'awp' && scoped) setTimeout(() => scoped && toggleScope(), 150);
  updateHUD();
}
let recoilPitch = 0, recoilYaw = 0, flashT = 0, vmKick = 0;
function shootRay(shooter, o, d, spread, id) {
  const w = W[id];
  d.x += (Math.random() - 0.5) * 2 * spread; d.y += (Math.random() - 0.5) * 2 * spread; d.z += (Math.random() - 0.5) * 2 * spread; d.normalize();
  const wall = traceSolid(o, d, 150), h = hitActor(o, d, wall, shooter);
  const end = o.clone().add(d.clone().multiplyScalar(h ? h.t : wall));
  tracer(o.clone().add(new THREE.Vector3(0, -0.12, 0)), end);
  if (h) { puff(end, 0xaa0000, 6); if (h.a.team !== shooter.team || h.a.isPlayer === false && shooter.isPlayer && h.a.team === shooter.team && false) damage(h.a, w.dmg * (h.t > 40 ? 0.85 : 1), w.pen, h.head, shooter, id); }
  else puff(end, 0xe0c890, 4, 0.25);
}
// grenades
const nades = [];
function throwHE(a) {
  if (a.he <= 0) return; a.he--; a.nextFire = now + 1;
  const d = a.isPlayer ? dirOf(a.yaw, a.pitch + 0.15) : dirOf(a.yaw, 0.35);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshLambertMaterial({ color: 0x2f4a2a })); scene.add(m);
  nades.push({ m, p: eye(a), v: d.multiplyScalar(17), t: 1.6, owner: a });
  if (a.isPlayer) switchTo(player.primary ? 'primary' : 'secondary');
}
function updateNades(dt) {
  for (let i = nades.length - 1; i >= 0; i--) {
    const n = nades[i]; n.t -= dt; n.v.y -= 20 * dt;
    const np = n.p.clone().add(n.v.clone().multiplyScalar(dt));
    if (G(Math.floor(np.x / S), Math.floor(n.p.z / S)) === WALL) { n.v.x *= -0.5; np.x = n.p.x; }
    if (G(Math.floor(n.p.x / S), Math.floor(np.z / S)) === WALL) { n.v.z *= -0.5; np.z = n.p.z; }
    const g = groundAt(np.x, np.z); if (np.y < g + 0.08) { np.y = g + 0.08; n.v.y *= -0.35; n.v.x *= 0.7; n.v.z *= 0.7; }
    n.p.copy(np); n.m.position.copy(np);
    if (n.t <= 0) {
      scene.remove(n.m); nades.splice(i, 1); SND.boom(); puff(n.p, 0xffa040, 20, 0.6); puff(n.p, 0x555555, 15, 1);
      for (const a of actors) { if (!a.alive) continue; const dd = a.pos.clone().setY(a.pos.y + 1).distanceTo(n.p); if (dd < 10 && los(n.p, eye(a))) damage(a, 98 * (1 - dd / 10) / 1, 0.5, false, n.owner, 'he'); }
      if (player.alive && n.p.distanceTo(player.pos) < 14) shake = 0.3;
    }
  }
}
let shake = 0;

// ------------------------------------------------------------ physics
function moveActor(a, wish, maxSpeed, dt, jump) {
  const g = groundAt(a.pos.x, a.pos.z), onGround = a.pos.y <= g + 0.01;
  if (onGround) {
    const sp = Math.hypot(a.vel.x, a.vel.z);
    if (sp > 0) { const drop = Math.max(sp, 1.5) * 6 * dt, ns = Math.max(0, sp - drop) / sp; a.vel.x *= ns; a.vel.z *= ns; }
    accelerate(a, wish, maxSpeed, 10, dt);
    if (jump) { a.vel.y = 7.2; }
  } else { accelerate(a, wish, Math.min(maxSpeed, 0.9), 70, dt); }
  a.vel.y -= 20 * dt;
  const R = 0.38;
  const tryAxis = (nx, nz) => {
    for (const ox of [-R, R]) for (const oz of [-R, R]) {
      const c = G(Math.floor((nx + ox) / S), Math.floor((nz + oz) / S));
      if (c === WALL) return false; if (c === CRATE && a.pos.y < CRATE_H - 0.45) return false;
    }
    return true;
  };
  const nx = a.pos.x + a.vel.x * dt; if (tryAxis(nx, a.pos.z)) a.pos.x = nx; else a.vel.x = 0;
  const nz = a.pos.z + a.vel.z * dt; if (tryAxis(a.pos.x, nz)) a.pos.z = nz; else a.vel.z = 0;
  // step up onto crates when close to top
  let gh = 0; for (const ox of [-R, R]) for (const oz of [-R, R]) if (G(Math.floor((a.pos.x + ox) / S), Math.floor((a.pos.z + oz) / S)) === CRATE) gh = CRATE_H;
  a.pos.y += a.vel.y * dt; if (a.pos.y < gh) { if (gh - a.pos.y < 0.5) { a.pos.y = gh; a.vel.y = Math.max(0, a.vel.y); } }
  if (a.pos.y < gh && gh - a.pos.y >= 0.5) { a.pos.y = gh; } // safety
  if (a.pos.y < 0) { a.pos.y = 0; a.vel.y = 0; }
  return onGround;
}
function accelerate(a, wish, maxSpeed, accel, dt) {
  const cur = a.vel.x * wish.x + a.vel.z * wish.z, add = maxSpeed - cur; if (add <= 0) return;
  const s = Math.min(accel * maxSpeed * dt, add); a.vel.x += wish.x * s; a.vel.z += wish.z * s;
}

// ------------------------------------------------------------ bots
const DIFF = [{ react: 0.75, acc: 0.25, hs: 0.05, fov: 0.6 }, { react: 0.45, acc: 0.4, hs: 0.12, fov: 0.75 }, { react: 0.3, acc: 0.55, hs: 0.25, fov: 0.85 }, { react: 0.18, acc: 0.7, hs: 0.4, fov: 0.95 }];
function botThink(a, dt) {
  const D = DIFF[diff];
  // targeting
  a.scan = (a.scan || 0) - dt;
  if (a.scan <= 0) {
    a.scan = 0.15; let best = null, bd = 1e9;
    for (const e of actors) {
      if (!e.alive || e.team === a.team) continue;
      const dist = e.pos.distanceTo(a.pos); if (dist > 90) continue;
      const to = e.pos.clone().sub(a.pos).normalize(), fwd = dirOf(a.yaw, 0);
      const facing = to.x * fwd.x + to.z * fwd.z;
      if ((facing > 0.2 || dist < 6 || a.target === e) && los(eye(a), eye(e)) && dist < bd) { best = e; bd = dist; }
    }
    if (best && best !== a.target) { a.react = D.react * (0.7 + Math.random() * 0.6); }
    a.target = best; if (best) a.seenT = now;
  }
  const w = W[wpn(a)];
  if (a.target && a.target.alive) {
    const e = a.target, to = e.pos.clone().sub(a.pos);
    const wantYaw = Math.atan2(-to.x, -to.z); let dy = wantYaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    a.yaw += dy * Math.min(1, dt * 10);
    a.react -= dt;
    const am = a.ammo[wpn(a)];
    if (am && am.mag <= 0) reload(a);
    if (a.react <= 0 && Math.abs(dy) < 0.25 && now >= a.nextFire && a.reloadT <= 0 && am && am.mag > 0) {
      am.mag--; a.nextFire = now + w.rate * (wpn(a) === 'awp' ? 1.3 : 1.15); a.shots++;
      const dist = to.length(), moving = Math.hypot(e.vel.x, e.vel.z) > 2.5;
      let p = D.acc * (1 - Math.min(dist, 70) / 110) * (moving ? 0.75 : 1) * (e.crouch ? 0.85 : 1) * (a.shots > 5 ? 0.7 : 1);
      if (wpn(a) === 'awp') p = D.acc + 0.25;
      const o = eye(a), hitP = eye(e).add(new THREE.Vector3(0, -0.4, 0));
      const hit = Math.random() < p;
      const endP = hit ? hitP : hitP.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.3), (Math.random() - 0.5) * 2));
      tracer(o.clone().add(dirOf(a.yaw, 0).multiplyScalar(0.6)), endP);
      const vol = Math.max(0.08, 1 - a.pos.distanceTo(player.pos) / 70); SND.shot(w, vol);
      if (hit) { puff(hitP, 0xaa0000, 3); damage(e, w.dmg, w.pen, Math.random() < D.hs, a, wpn(a)); }
      else puff(endP, 0xe0c890, 2);
    }
    if (a.shots > 0 && now > a.nextFire + 0.6) a.shots = 0;
    // strafe a bit while shooting on higher difficulties
    const side = Math.sin(now * 2 + a.name.length) > 0 ? 1 : -1, r = dirOf(a.yaw + Math.PI / 2, 0);
    moveActor(a, diff >= 2 ? r.multiplyScalar(side) : new THREE.Vector3(), 2.5, dt, false);
    return;
  }
  a.shots = 0;
  if (a.team === 'T' && bomb.state === 'dropped' && d2(a.pos, bomb.pos) < 2.6) { bomb.state = 'carried'; bomb.carrier = a; bomb.mesh.visible = false; a.path = null; }
  // pick goal
  if (a.delay > 0) { a.delay -= dt; moveActor(a, new THREE.Vector3(), 0, dt, false); return; }
  const cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S);
  if (!a.path || !a.path.length) {
    let goal = null, wait = false;
    if (a.team === 'T') {
      if (bomb.state === 'dropped') goal = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
      else if (bomb.state === 'planted') goal = randCell(SITES[bomb.site]);
      else if (bomb.carrier === a && inSite(a.pos)) { wait = true; a.plantT += dt; if (a.plantT >= 3.2) plantBomb(a); }
      else goal = randCell(SITES[a.hold]);
    } else {
      if (bomb.state === 'planted') {
        const bc = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
        if (d2(a.pos, bomb.pos) < 2.6) { wait = true; a.defuseT += dt; if (a.defuseT >= (a.kit ? 5 : 10)) { bomb.state = 'defused'; endRound('CT', 'defuse'); } }
        else goal = bc;
      } else if (a.goal && cx === a.goal[0] && cz === a.goal[1]) { wait = true; a.yaw += dt * 0.5 * Math.sin(now * 0.7 + a.name.length); }
      else goal = a.hold === 'M' ? [17 + Math.floor(Math.random() * 2), 6 + Math.floor(Math.random() * 3)] : a.hold === 'A' ? randCell(SITES.A) : randCell(SITES.B);
    }
    if (wait) { moveActor(a, new THREE.Vector3(), 0, dt, false); return; }
    if (goal) { a.goal = goal; a.path = bfs(cx, cz, goal[0], goal[1]) || []; }
  }
  if (a.team === 'T' && bomb.carrier === a && inSite(a.pos)) { a.path = []; return; }
  if (a.team === 'CT' && bomb.state === 'planted' && d2(a.pos, bomb.pos) < 2.6) { a.path = []; return; }
  if (a.path && a.path.length) {
    const [nx, nz] = a.path[0], tgt = cellC(nx, nz);
    if (bomb.state === 'planted' && a.path.length === 1 && a.team === 'CT') tgt.copy(bomb.pos);
    if (bomb.state === 'dropped' && a.team === 'T' && a.path.length === 1) tgt.copy(bomb.pos);
    const to = tgt.clone().sub(a.pos); to.y = 0;
    if (to.length() < 0.6) a.path.shift();
    else {
      to.normalize(); const wantYaw = Math.atan2(-to.x, -to.z); let dy = wantYaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; a.yaw += dy * Math.min(1, dt * 6);
      moveActor(a, to, (W[wpn(a)].speed || 5.5) * 0.9, dt, false);
    }
    // stuck detection
    a.stuckT += dt; if (a.stuckT > 1) { if (a.pos.distanceTo(a.lastPos) < 0.3 && a.path.length) { a.pos.copy(cellC(...a.path[0])); a.path.shift(); } a.lastPos.copy(a.pos); a.stuckT = 0; }
    // footsteps for player to hear
    a.stepT -= dt; if (a.stepT <= 0) { a.stepT = 0.38; const d = a.pos.distanceTo(player.pos); if (d < 30 && a.team !== player.team) SND.step(0.35 * (1 - d / 30)); }
  }
}

// ------------------------------------------------------------ HUD
function center(a, b = '') { $('msg').textContent = a; $('sub').textContent = b; msgT = 3.5; }
let msgT = 0, hintT = 0;
function hint(t, s = 3) { $('hint').textContent = t; hintT = s; }
function updateHUD() {
  if (!player) return;
  $('hp').textContent = Math.max(0, player.hp); $('ar').textContent = Math.round(player.armor) + (player.helmet ? 'H' : '');
  $('money').textContent = '$' + player.money;
  const id = wpn(player), w = W[id], am = player.ammo[id];
  $('ammo').innerHTML = id === 'knife' ? 'Knife' : id === 'he' ? `HE <small>${player.he}</small>` : `${am ? am.mag : 0} <small>| ${am ? am.res : 0}</small> <small style="font-size:14px">${w.name}</small>`;
  $('sct').textContent = 'CT ' + score.CT; $('st').textContent = score.T + ' T';
  const xs = $('xh').children; const gap = 4 + Math.min(30, (Math.hypot(player.vel.x, player.vel.z) * 2 + player.shots * 2));
  [[-gap - 8, -1, 8, 2], [gap, -1, 8, 2], [-1, -gap - 8, 2, 8], [-1, gap, 2, 8]].forEach(([x, y, ww, hh], i) => Object.assign(xs[i].style, { left: x + 'px', top: y + 'px', width: ww + 'px', height: hh + 'px', display: id === 'awp' || !player.alive ? 'none' : 'block' }));
}
const rctx = $('radar').getContext('2d');
function drawRadar(viewer) {
  const R = 85, sc = 2.2; rctx.clearRect(0, 0, 170, 170); rctx.save(); rctx.beginPath(); rctx.arc(R, R, R - 2, 0, 7); rctx.clip();
  rctx.translate(R, R); rctx.rotate(viewer.yaw); 
  rctx.fillStyle = 'rgba(210,180,120,.35)';
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) if (G(x, z) !== WALL) rctx.fillRect((x * S - viewer.pos.x) * sc, (z * S - viewer.pos.z) * sc, S * sc + 0.5, S * sc + 0.5);
  for (const k in SITES) { const s = SITES[k]; rctx.fillStyle = 'rgba(200,16,46,.6)'; rctx.font = 'bold 14px Verdana'; rctx.fillText(k, (((s.x0 + s.x1) / 2) * S - viewer.pos.x) * sc, (((s.z0 + s.z1) / 2) * S - viewer.pos.z) * sc); }
  for (const a of actors) {
    if (!a.alive || a === viewer) continue;
    const seen = a.team === viewer.team || (now - (a.spottedT || -9) < 1.5);
    if (!seen) continue; rctx.fillStyle = a.team === viewer.team ? '#5fd0ff' : '#ff3b3b';
    rctx.beginPath(); rctx.arc((a.pos.x - viewer.pos.x) * sc, (a.pos.z - viewer.pos.z) * sc, 3.5, 0, 7); rctx.fill();
  }
  if (bomb && bomb.state !== 'carried' && (viewer.team === 'T' || bomb.state === 'planted')) { rctx.fillStyle = '#ff8800'; rctx.fillRect((bomb.pos.x - viewer.pos.x) * sc - 3, (bomb.pos.z - viewer.pos.z) * sc - 3, 6, 6); }
  rctx.restore(); rctx.fillStyle = '#fff'; rctx.beginPath(); rctx.moveTo(R, R - 6); rctx.lineTo(R - 4, R + 4); rctx.lineTo(R + 4, R + 4); rctx.fill();
}

// ------------------------------------------------------------ main loop
let now = 0, last = performance.now(), fpsAcc = 0, fpsN = 0;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let menuAngle = 0;
function loop(t) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (t - last) / 1000); last = t;
  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { $('fps').textContent = Math.round(fpsN / fpsAcc) + ' fps'; fpsAcc = 0; fpsN = 0; }
  if (state === 'menu') { menuAngle += dt * 0.08; camera.position.set(GW * S / 2 + Math.cos(menuAngle) * 40, 26, GH * S / 2 + Math.sin(menuAngle) * 34); camera.lookAt(GW * S / 2, 0, GH * S / 2); renderer.render(scene, camera); return; }
  if (paused) { renderer.render(scene, camera); return; }
  now += dt;
  // state machine
  if (state === 'freeze') { stateT -= dt; if (stateT <= 0) { state = 'live'; center('Go go go!', ''); } }
  else if (state === 'live') {
    roundTime -= dt;
    const alive = (tm) => actors.some((a) => a.alive && a.team === tm);
    if (bomb.state === 'planted') {
      bomb.timer -= dt; bomb.beepT -= dt;
      if (bomb.beepT <= 0) { bomb.beepT = Math.max(0.12, bomb.timer / 35); const d = bomb.pos.distanceTo(player.pos); if (d < 60) SND.beep(); }
      if (bomb.mesh) bomb.mesh.material.emissive.setHex(bomb.beepT > 0.06 ? 0x300000 : 0xff2000);
      if (bomb.timer <= 0) { bomb.state = 'exploded'; SND.boom(); puff(bomb.pos, 0xff9020, 40, 1); for (const a of actors) if (a.alive && a.pos.distanceTo(bomb.pos) < 20) damage(a, 200, 1, false, null, 'bomb'); endRound('T', 'bomb'); }
      else if (!alive('CT')) endRound('T', 'elim');
    } else {
      if (!alive('T')) endRound('CT', 'elim'); else if (!alive('CT')) endRound('T', 'elim'); else if (roundTime <= 0) endRound('CT', 'time');
    }
  } else if (state === 'post') { stateT -= dt; if (stateT <= 0) { if (matchOver) { state = 'menu'; $('menu').style.display = 'flex'; document.exitPointerLock && document.exitPointerLock(); } else startRound(); } }
  const frozen = state === 'freeze';

  // player
  if (player.alive) {
    const w = W[wpn(player)];
    if (keys.ArrowLeft) player.yaw += dt * 2.2; if (keys.ArrowRight) player.yaw -= dt * 2.2;
    if (keys.ArrowUp) player.pitch = Math.min(1.5, player.pitch + dt * 1.6); if (keys.ArrowDown) player.pitch = Math.max(-1.5, player.pitch - dt * 1.6);
    player.crouch = !!(keys.ControlLeft || keys.ControlRight || keys.KeyC);
    const f = dirOf(player.yaw, 0), r = dirOf(player.yaw - Math.PI / 2, 0), wish = new THREE.Vector3();
    if (!frozen) { if (keys.KeyW) wish.add(f); if (keys.KeyS) wish.sub(f); if (keys.KeyD) wish.add(r); if (keys.KeyA) wish.sub(r); }
    if (wish.lengthSq()) wish.normalize();
    let max = w.speed || 6; if (scoped) max *= 0.6; if (keys.ShiftLeft || keys.ShiftRight) max *= 0.52; if (player.crouch) max *= 0.34;
    const onG = moveActor(player, wish, max, dt, keys.Space && !frozen);
    // footsteps
    const sp = Math.hypot(player.vel.x, player.vel.z); player.stepT -= dt;
    if (onG && sp > 3.2 && player.stepT <= 0) { player.stepT = 0.36; SND.step(0.18); }
    if (mouseDown && !frozen && $('buy').style.display !== 'block') { if (wpn(player) === 'awp' || wpn(player) === 'deagle' || wpn(player) === 'he' || wpn(player) === 'usp' || wpn(player) === 'glock') { playerFire(); mouseDown = wpn(player) === 'knife'; } else playerFire(); }
    if (player.reloadT > 0) { player.reloadT -= dt; if (player.reloadT <= 0) { const id = wpn(player), am = player.ammo[id], need = W[id].mag - am.mag, take = Math.min(need, am.res); am.mag += take; am.res -= take; updateHUD(); } }
    recoilPitch *= Math.pow(0.02, dt * (mouseDown ? 0.4 : 3)); recoilYaw *= Math.pow(0.02, dt * (mouseDown ? 0.4 : 3));
    // bomb interactions
    let prog = 0;
    if (player.team === 'T') {
      if (bomb.state === 'dropped' && player.pos.distanceTo(bomb.pos) < 1.4) { bomb.state = 'carried'; bomb.carrier = player; bomb.mesh.visible = false; hint('You picked up the bomb', 2); }
      if (bomb.carrier === player) {
        const site = inSite(player.pos); if (site && state === 'live') hint(`Hold E to plant at ${site}`, 0.2);
        if (keys.KeyE && site && state === 'live' && onG) { player.plantT += dt; prog = player.plantT / 3.2; wish.set(0, 0, 0); player.vel.set(0, player.vel.y, 0); if (player.plantT >= 3.2) plantBomb(player); } else player.plantT = 0;
      }
    } else if (bomb.state === 'planted') {
      const near = d2(player.pos, bomb.pos) < 2.2;
      if (near) hint(`Hold E to defuse${player.kit ? ' (kit: 5s)' : ' (10s)'}`, 0.2);
      if (keys.KeyE && near) { player.defuseT += dt; const need = player.kit ? 5 : 10; prog = player.defuseT / need; player.vel.set(0, player.vel.y, 0); if (player.defuseT >= need && state === 'live') { bomb.state = 'defused'; player.money += 300; endRound('CT', 'defuse'); } } else player.defuseT = 0;
    }
    $('prog').style.display = prog > 0 ? 'block' : 'none'; $('prog').firstChild.style.width = Math.min(100, prog * 100) + '%';
  } else { $('prog').style.display = 'none'; }

  // bots
  for (const a of actors) {
    if (a.isPlayer || !a.alive) continue;
    if (frozen) { moveActor(a, new THREE.Vector3(), 0, dt, false); }
    else if (state !== 'post' || true) botThink(a, dt);
    if (a.reloadT > 0) { a.reloadT -= dt; if (a.reloadT <= 0) { const id = wpn(a), am = a.ammo[id], take = Math.min(W[id].mag - am.mag, am.res); am.mag += take; am.res -= take; } }
    a.mesh.position.set(a.pos.x, a.pos.y, a.pos.z); a.mesh.rotation.y = a.yaw; a.mesh.scale.y = a.crouch ? 0.72 : 1;
    if (player.alive && a.team !== player.team && now - (a.lastSpotCheck || 0) > 0.25) { a.lastSpotCheck = now; if (los(eye(player), eye(a))) a.spottedT = now; }
  }
  updateNades(dt);
  for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t -= dt; if (!e.line) { e.v.y -= 9 * dt; e.m.position.addScaledVector(e.v, dt); } if (e.t <= 0) { scene.remove(e.m); e.m.geometry !== sparkGeo && e.m.geometry.dispose(); fx.splice(i, 1); } }

  // camera
  let viewer = player;
  if (!player.alive) { const mates = actors.filter((a) => a.alive && a.team === player.team); if (mates.length) viewer = mates[spectIdx % mates.length]; }
  const e = eye(viewer); camera.position.copy(e);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 0.4; camera.position.y += (Math.random() - 0.5) * shake * 0.4; }
  camera.rotation.set(viewer.pitch + (viewer === player ? recoilPitch * 0.5 : 0), viewer.yaw + (viewer === player ? recoilYaw * 0.5 : 0), 0);
  camera.fov = scoped ? 20 : +$('fov').value * 0.82; camera.updateProjectionMatrix();
  actors.forEach((a) => a.mesh && (a.mesh.visible = a !== viewer));
  // viewmodel bob/kick
  const sp = Math.hypot(viewer.vel.x, viewer.vel.z); vmKick = Math.max(0, vmKick - dt * 8);
  vm.visible = !scoped && viewer === player && player.alive && player.cur !== 'he';
  vm.position.set(0.22 + Math.sin(now * 9) * 0.008 * sp / 6, -0.2 + Math.abs(Math.cos(now * 9)) * 0.01 * sp / 6, -0.45 + vmKick * 0.05);
  vm.rotation.x = vmKick * 0.12; const kn = player.cur === 'knife'; vmGun.scale.set(kn ? 0.5 : 1, kn ? 0.4 : 1, kn ? 0.6 : 1); vmWood.visible = !kn && player[player.cur] !== 'usp' && player[player.cur] !== 'glock' && player[player.cur] !== 'deagle';
  flashT -= dt; flashMesh.visible = flashT > 0;

  // HUD ticks
  const tt = state === 'freeze' ? stateT : bomb.state === 'planted' ? 0 : Math.max(0, roundTime);
  $('clock').textContent = bomb.state === 'planted' && state === 'live' ? '💣' : `${Math.floor(tt / 60)}:${String(Math.floor(tt % 60)).padStart(2, '0')}`;
  msgT -= dt; if (msgT <= 0) { $('msg').textContent = ''; $('sub').textContent = ''; }
  hintT -= dt; if (hintT <= 0) $('hint').textContent = '';
  feedItems.forEach((f) => (f.t -= dt)); if (feedItems.length && feedItems[feedItems.length - 1].t <= 0) { feedItems.pop(); $('feed').innerHTML = feedItems.map((f) => `<div>${f.html}</div>`).join(''); }
  if ($('buy').style.display === 'block' && !canBuy()) toggleBuy(false);
  updateHUD(); drawRadar(viewer);
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);

// ------------------------------------------------------------ menu
document.querySelectorAll('[data-team]').forEach((b) => (b.onclick = () => { document.querySelectorAll('[data-team]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); myTeam = b.dataset.team; }));
document.querySelectorAll('[data-diff]').forEach((b) => (b.onclick = () => { document.querySelectorAll('[data-diff]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); diff = +b.dataset.diff; }));
$('sens').oninput = (e) => (sens = +e.target.value);
$('vol').oninput = (e) => master && (master.gain.value = +e.target.value);
$('play').onclick = () => {
  audio(); $('menu').style.display = 'none';
  myTeam = document.querySelector('[data-team].on').dataset.team; setupMatch(); feedItems = []; $('feed').innerHTML = '';
  tryLock();
};
})();
