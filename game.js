// HIGANBANA STRIKE v1.1 - a Counter-Strike: Source style browser FPS. Builds its own UI.
// Art (textures, map dressing, models, effects) lives in art.js, loaded before this file.
(function () {
'use strict';
const THREE = window.THREE;
const hasGL = (() => { try { const t = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (t.getContext('webgl2') || t.getContext('webgl'))); } catch (e) { return false; } })();
if (!THREE || !hasGL || !window.HGBArt) {
  const m = document.createElement('div');
  m.id = 'nogl';
  m.textContent = !THREE ? "Couldn't load the 3D engine. Check your connection and reload." : !hasGL ? 'Higanbana Strike needs WebGL. Turn on hardware acceleration or try another browser.' : "Couldn't load the game files. Reload the page.";
  m.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font:16px/1.5 system-ui,sans-serif;background:#000';
  document.body.appendChild(m);
  return;
}
const VERSION = 'v1.1';

// ------------------------------------------------------------ settings (storage may be blocked in a sandboxed iframe)
const SKEY = 'hgb_strike_settings_v11';
const settings = { sens: 1.6, fov: 90, vol: 0.6, autobhop: true, speedo: true };
try { const s = JSON.parse(window.localStorage.getItem(SKEY) || '{}'); if (s && typeof s === 'object') for (const k in settings) if (typeof s[k] === typeof settings[k]) settings[k] = s[k]; } catch (e) { /* no storage */ }
function saveSettings() { try { window.localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (e) { /* no storage */ } }

// ------------------------------------------------------------ UI
const css = `
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#000;font-family:Verdana,Tahoma,sans-serif;user-select:none}
#c{position:fixed;inset:0;width:100%;height:100%;display:block}
.hud{position:fixed;color:rgba(255,186,36,.95);text-shadow:0 1px 2px rgba(0,0,0,.9);font-weight:bold;pointer-events:none;font-family:'Trebuchet MS',Verdana,sans-serif}
.box{background:rgba(0,0,0,.36);border-radius:8px;padding:2px 14px 4px}
#hpbox{left:18px;bottom:16px;font-size:38px;display:flex;gap:10px}
#hpbox .box{display:flex;align-items:center;gap:8px;min-width:128px}
#hpbox canvas{width:26px;height:26px;opacity:.9}
#ammo{right:18px;bottom:16px;font-size:38px;display:flex;align-items:baseline;gap:10px}#ammo small{font-size:22px;opacity:.75}#ammo .wn{font-size:13px;opacity:.75;letter-spacing:1px}
#money{right:18px;bottom:76px;font-size:26px;color:rgba(130,220,80,.95)}
#timer{left:50%;top:8px;transform:translateX(-50%);font-size:24px;text-align:center}
#timer .sc{display:flex;gap:16px;justify-content:center;align-items:center}
#timer .num{font-size:20px;min-width:42px;padding:2px 8px;border-radius:6px;background:rgba(0,0,0,.36)}
#clock{font-size:26px;min-width:86px}
.ct{color:#9cc4ff}.t{color:#ffcf6a}
#feed{right:14px;top:12px;font-size:13px;text-align:right;color:#fff;line-height:1}
#feed div{display:flex;align-items:center;justify-content:flex-end;gap:7px;background:rgba(0,0,0,.5);padding:4px 9px;border-radius:4px;margin-bottom:3px;border:1px solid transparent;font-family:Verdana,sans-serif}
#feed div.me{border-color:rgba(230,30,30,.9)}
#feed img{height:18px;display:block}#feed img.hs{height:17px}
#msg{left:50%;top:26%;transform:translateX(-50%);font-size:30px;text-align:center;color:#fff;letter-spacing:1px}
#sub{left:50%;top:34%;transform:translateX(-50%);font-size:16px;color:#ffdd88;text-align:center}
#radar{left:14px;top:14px;width:176px;height:176px;border-radius:50%}
#xh{left:50%;top:50%;width:0;height:0}#xh i{position:absolute;background:#4f4;box-shadow:0 0 1px #000}
#speedo{left:50%;top:calc(50% + 50px);transform:translateX(-50%);font-size:15px;color:#fff;font-family:Consolas,'Courier New',monospace;letter-spacing:1px;display:none}
#scope{position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(circle,transparent 0 38vh,#000 38.3vh)}
#scope:before,#scope:after{content:"";position:absolute;background:#000}#scope:before{left:0;right:0;top:50%;height:1px}#scope:after{top:0;bottom:0;left:50%;width:1px}
#flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none}
#dmg{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 120px rgba(200,0,0,.0);transition:box-shadow .3s}
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(18,14,12,.94);border:1px solid #7a5a2c;border-radius:6px;color:#ffdca0;padding:18px 22px;min-width:360px;display:none;font-size:14px;z-index:10;box-shadow:0 10px 40px rgba(0,0,0,.6)}
.panel h2{margin:0 0 12px;color:#ffb000;font-size:18px;letter-spacing:2px}
.panel .row{padding:7px 10px;cursor:pointer;display:flex;justify-content:space-between;gap:20px;border-radius:3px}.panel .row:hover{background:#4a3a20}.panel .row.no{opacity:.35}
#board table{border-collapse:collapse;width:520px}#board td,#board th{padding:3px 8px;text-align:left}#board th{color:#ffb000;border-bottom:1px solid #6b5530}
.set{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 2px;border-bottom:1px solid rgba(122,90,44,.35)}
.set span{min-width:170px}.set b{min-width:44px;text-align:right;color:#fff;font-weight:normal}
.set input[type=range]{width:200px;accent-color:#c8102e}
.tog{font:bold 13px Verdana;min-width:70px;padding:6px 10px;border:1px solid #c8102e;background:#2a0a10;color:#fff;cursor:pointer;border-radius:3px}.tog.on{background:#c8102e}
.pbtn{font:bold 14px Verdana;background:#2a0a10;color:#fff;border:1px solid #c8102e;padding:9px 20px;cursor:pointer;margin-top:14px;border-radius:3px}.pbtn:hover{background:#c8102e}
#controls table{border-collapse:collapse;font-size:13px}#controls td{padding:3px 10px 3px 0;vertical-align:top}#controls td:first-child{color:#fff;white-space:nowrap;font-weight:bold}
#controls .tips{margin-top:12px;max-width:460px;color:#ffcf6a;line-height:1.5;font-size:13px}
#menu{position:fixed;inset:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding-left:7vw;background:linear-gradient(90deg,rgba(8,2,4,.88) 0,rgba(12,2,6,.6) 40%,rgba(0,0,0,0) 70%),linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0) 35%);color:#fff;z-index:5}
#lilyart{position:absolute;right:0;bottom:0;height:100%;max-width:55vw;pointer-events:none;opacity:.95}
#menu h1{font-size:62px;margin:0;letter-spacing:7px;color:#e8102e;text-shadow:0 3px 0 #2a0006,0 0 34px rgba(200,0,20,.7);line-height:1;font-family:Impact,'Arial Black',sans-serif;font-weight:normal}
#menu h1 b{color:#fff;font-weight:normal;display:block;font-size:82px;letter-spacing:12px}
#menu .tag{color:#ffb000;margin:12px 0 26px;letter-spacing:3px;font-size:14px}
#menu button{font:bold 15px Verdana;background:rgba(42,10,16,.85);color:#fff;border:1px solid #c8102e;padding:9px 18px;margin:3px;cursor:pointer;min-width:120px;min-height:40px;border-radius:3px}
#menu button:hover,#menu button.on{background:#c8102e}
#menu .grp{margin:5px 0;display:flex;gap:2px;align-items:center;flex-wrap:wrap}#menu label{color:#ffb000;width:70px;font-size:13px}
#menu #play{margin-top:16px;font-size:22px;min-width:250px;min-height:54px;letter-spacing:4px}
#menu .sub2{display:flex;gap:2px}
@media (max-height:640px){#menu h1{font-size:40px}#menu h1 b{font-size:54px}#menu .tag{margin:6px 0 12px}#menu button{min-height:34px;padding:6px 14px}#menu #play{min-height:42px;margin-top:8px}.panel{max-height:94vh;overflow:auto}}
#ver{position:absolute;left:7vw;bottom:22px;color:#b89a6a;font-size:13px;letter-spacing:2px}
#hint{left:50%;bottom:96px;transform:translateX(-50%);font-size:13px;color:#fff;opacity:.9;text-align:center}
#prog{left:50%;top:60%;transform:translateX(-50%);width:240px;height:10px;border:1px solid #ffb000;display:none;border-radius:3px}#prog i{display:block;height:100%;background:#ffb000;width:0}
body.inmenu .hud,body.inmenu #scope{display:none!important}
#fps{left:198px;top:14px;font-size:11px;color:#fff;opacity:.7}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `
<canvas id="c"></canvas>
<div id="scope"></div><div id="flash"></div><div id="dmg"></div>
<canvas id="radar" class="hud" width="176" height="176"></canvas>
<div id="fps" class="hud"></div>
<div id="timer" class="hud"><div class="sc"><span class="num ct" id="sct">0</span><span id="clock" class="box">1:55</span><span class="num t" id="st">0</span></div></div>
<div id="feed" class="hud"></div>
<div id="msg" class="hud"></div><div id="sub" class="hud"></div>
<div id="xh" class="hud"><i></i><i></i><i></i><i></i></div>
<div id="speedo" class="hud"></div>
<div id="hpbox" class="hud"><span class="box"><canvas id="icoHp" width="52" height="52"></canvas><b id="hp">100</b></span><span class="box"><canvas id="icoAr" width="52" height="52"></canvas><b id="ar">0</b></span></div>
<div id="money" class="hud">$800</div>
<div id="ammo" class="hud box"></div>
<div id="hint" class="hud"></div>
<div id="prog" class="hud"><i></i></div>
<div id="buy" class="panel"></div>
<div id="board" class="panel"></div>
<div id="pause" class="panel"><h2>PAUSED</h2><div class="row" id="resume">Resume</div><div class="row" id="pSettings">Settings</div><div class="row" id="pControls">Controls</div><div class="row" id="quit">Quit to menu</div></div>
<div id="settings" class="panel"><h2>SETTINGS</h2>
 <div class="set"><span>Mouse sensitivity</span><input type="range" id="sens" min="0.3" max="5" step="0.05"><b id="sensV"></b></div>
 <div class="set"><span>Field of view</span><input type="range" id="fov" min="75" max="100" step="1"><b id="fovV"></b></div>
 <div class="set"><span>Volume</span><input type="range" id="vol" min="0" max="1" step="0.05"><b id="volV"></b></div>
 <div class="set"><span>Auto-bhop (hold Space)</span><button class="tog" id="autobhop"></button></div>
 <div class="set"><span>Speedometer</span><button class="tog" id="speedoT"></button></div>
 <button class="pbtn" id="setBack">Back</button>
</div>
<div id="controls" class="panel"><h2>CONTROLS</h2>
 <table>
 <tr><td>W A S D</td><td>Move</td></tr>
 <tr><td>Mouse</td><td>Aim · left-click fire · right-click scope (AWP)</td></tr>
 <tr><td>Space / Mouse wheel</td><td>Jump</td></tr>
 <tr><td>Shift</td><td>Walk (silent)</td></tr>
 <tr><td>Ctrl / C</td><td>Crouch (more accurate, smaller target; crouch in the air to jump higher)</td></tr>
 <tr><td>R</td><td>Reload</td></tr>
 <tr><td>1 / 2 / 3 / 4</td><td>Primary / pistol / knife / grenade · Q last weapon</td></tr>
 <tr><td>F</td><td>Inspect weapon (scopes the AWP when the mouse can't be captured)</td></tr>
 <tr><td>B</td><td>Buy menu (in spawn, during buy time)</td></tr>
 <tr><td>E</td><td>Plant / defuse the bomb (hold)</td></tr>
 <tr><td>G</td><td>Drop weapon / bomb</td></tr>
 <tr><td>Tab</td><td>Scoreboard</td></tr>
 <tr><td>Esc</td><td>Pause</td></tr>
 <tr><td>Arrow keys</td><td>Look, when the mouse can't be captured (or hold right-click and drag)</td></tr>
 </table>
 <div class="tips">Bhop tips: hold Space or scroll the wheel to jump on landing; strafe A/D while turning the mouse in the air to gain speed.</div>
 <button class="pbtn" id="ctlBack">Back</button>
</div>
<div id="menu">
 <canvas id="lilyart" width="900" height="1000"></canvas>
 <h1>HIGANBANA <b>STRIKE</b></h1><div class="tag">❀ de_higanbana · 5v5 bomb defusal ❀</div>
 <div class="grp"><label>Team</label><button data-team="T" class="on">Terrorists</button><button data-team="CT">Counter-Terrorists</button></div>
 <div class="grp"><label>Bots</label><button data-diff="0">Easy</button><button data-diff="1" class="on">Normal</button><button data-diff="2">Hard</button><button data-diff="3">Expert</button></div>
 <button id="play">PLAY</button>
 <div class="sub2"><button id="mSettings">Settings</button><button id="mControls">Controls</button></div>
 <div id="ver">${VERSION}</div>
</div>`);
const $ = (id) => document.getElementById(id);
document.body.classList.add('inmenu');

// ------------------------------------------------------------ audio
let AC = null, master = null;
function audio() { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = settings.vol; master.connect(AC.destination); } catch (e) { AC = null; } }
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
  land: (v) => noise(0.08, 320, 1.5, v, 9, 'bandpass'),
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
grid[21 * GW + 27] = WALL; grid[22 * GW + 27] = WALL; grid[13 * GW + 16] = WALL; grid[13 * GW + 19] = WALL;
for (const [x, z] of [[28, 3], [29, 3], [31, 5], [33, 2], [4, 3], [5, 3], [7, 5], [8, 2], [17, 12], [15, 25], [21, 26], [17, 2], [32, 14], [3, 12]]) grid[z * GW + x] = CRATE;
const SITES = { A: { x0: 27, z0: 1, x1: 34, z1: 6 }, B: { x0: 1, z0: 1, x1: 9, z1: 6 } };
const inSite = (p) => { const cx = Math.floor(p.x / S), cz = Math.floor(p.z / S); for (const k in SITES) { const s = SITES[k]; if (cx >= s.x0 && cx <= s.x1 && cz >= s.z0 && cz <= s.z1) return k; } return null; };
const SPAWN = { T: { x0: 14, z0: 25, x1: 23, z1: 27 }, CT: { x0: 15, z0: 2, x1: 20, z1: 4 } };
const siteCenter = (k) => new THREE.Vector3((SITES[k].x0 + SITES[k].x1 + 1) / 2 * S, 0, (SITES[k].z0 + SITES[k].z1 + 1) / 2 * S);
const cellC = (cx, cz) => new THREE.Vector3(cx * S + S / 2, 0, cz * S + S / 2);
const walk = (x, z) => G(x, z) === FLOOR;

// low props (planters, barrels, sandbags) registered by art.js: axis-aligned boxes {x0,z0,x1,z1,h}
const props = []; const propCells = new Map();
function addProp(p) { props.push(p); for (let cz = Math.floor(p.z0 / S); cz <= Math.floor(p.z1 / S); cz++) for (let cx = Math.floor(p.x0 / S); cx <= Math.floor(p.x1 / S); cx++) { const k = cz * GW + cx; if (!propCells.has(k)) propCells.set(k, []); propCells.get(k).push(p); } }
function propAt(x, z) { const l = propCells.get(Math.floor(z / S) * GW + Math.floor(x / S)); if (!l) return null; for (const p of l) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return p; return null; }
function groundAt(x, z) { let h = G(Math.floor(x / S), Math.floor(z / S)) === CRATE ? CRATE_H : 0; const p = propAt(x, z); if (p && p.h > h) h = p.h; return h; }

// line of sight / bullet march: returns distance to first solid hit; hitN/hitKind describe the surface
const hitN = new THREE.Vector3(); let hitKind = 'none';
function traceSolid(o, d, max) {
  const st = 0.15; let pcx = Math.floor(o.x / S), pcz = Math.floor(o.z / S), py = o.y;
  for (let t = 0.2; t < max; t += st) {
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y < 0) { hitN.set(0, 1, 0); hitKind = 'floor'; return t; }
    const cx = Math.floor(x / S), cz = Math.floor(z / S), c = G(cx, cz);
    if ((c === WALL && y < WALL_H + 3) || (c === CRATE && y < CRATE_H)) {
      hitKind = c === WALL ? 'wall' : 'crate';
      if (c === CRATE && py >= CRATE_H) hitN.set(0, 1, 0);
      else if (cx !== pcx) hitN.set(-Math.sign(d.x), 0, 0); else hitN.set(0, 0, -Math.sign(d.z));
      return t;
    }
    pcx = cx; pcz = cz; py = y;
  }
  hitKind = 'none'; return max;
}
function los(a, b) { const d = b.clone().sub(a); const L = d.length(); d.normalize(); return traceSolid(a, d, L) >= L - 0.1; }

function bfs(sx, sz, tx, tz) {
  if (!walk(tx, tz)) return null;
  const prev = new Int32Array(GW * GH).fill(-1), q = [sz * GW + sx]; prev[q[0]] = q[0];
  let qi = 0;
  while (qi < q.length) {
    const c = q[qi++]; if (c === tz * GW + tx) break;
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
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));

// ------------------------------------------------------------ physics: Source-style movement (game unit = meter, 1 Source unit = 0.0254 m)
// @@PHYS-BEGIN
const U = 0.0254;
const GRAV = 800 * U;             // sv_gravity 800
const JUMP_V = 301.993 * U;       // CS:S jump impulse
const FRICTION = 4.8, STOPSPEED = 75 * U, ACCEL = 5.5;
const AIR_ACCEL = 12;             // sv_airaccelerate 12
const AIR_CAP = 30 * U;           // air wishspeed cap (30 u/s)
const STEP = 0.45, RAD = 0.38, STAND_EYE = 1.62, DUCK_EYE = 1.15, DUCK_LIFT = 0.3;
function physAccel(v, wish, wishspeed, accel, dt) {
  const cur = v.x * wish.x + v.z * wish.z, add = wishspeed - cur; if (add <= 0) return;
  const s = Math.min(accel * wishspeed * dt, add); v.x += wish.x * s; v.z += wish.z * s;
}
function physAirAccel(v, wish, wishspeed, dt) {
  const ws = Math.min(wishspeed, AIR_CAP);
  const cur = v.x * wish.x + v.z * wish.z, add = ws - cur; if (add <= 0) return;
  const s = Math.min(AIR_ACCEL * wishspeed * dt, add); v.x += wish.x * s; v.z += wish.z * s;
}
function physFriction(v, dt) {
  const sp = Math.hypot(v.x, v.z); if (sp < 0.01) { v.x = v.z = 0; return; }
  const drop = Math.max(sp, STOPSPEED) * FRICTION * dt, ns = Math.max(0, sp - drop) / sp; v.x *= ns; v.z *= ns;
}
// world: { floorH(x,z) -> highest walkable surface under the hull, blocked(x,z,y) -> bool }
function pmove(a, wish, wishspeed, dt, jump, world) {
  const v = a.vel, p = a.pos;
  let fh = world.floorH(p.x, p.z);
  let onG = p.y <= fh + 0.02 && v.y <= 0.01, jumped = false;
  if (onG && jump) { v.y = JUMP_V; onG = false; jumped = true; } // jump before friction: no ground friction on the landing frame
  if (onG) { physFriction(v, dt); physAccel(v, wish, wishspeed, ACCEL, dt); v.y = 0; }
  else { physAirAccel(v, wish, wishspeed, dt); v.y -= GRAV * dt; }
  // swept horizontal move with substeps (no hard speed cap)
  const n = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / 0.25)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const nx = p.x + v.x * h; if (!world.blocked(nx, p.z, p.y)) p.x = nx; else v.x = 0;
    const nz = p.z + v.z * h; if (!world.blocked(p.x, nz, p.y)) p.z = nz; else v.z = 0;
  }
  p.y += v.y * dt;
  fh = world.floorH(p.x, p.z);
  if (p.y < fh) { p.y = fh; if (v.y < 0) v.y = 0; }
  const landed = !onG && p.y <= fh + 0.02 && v.y <= 0.01;
  a.onGround = p.y <= fh + 0.02 && v.y <= 0.01;
  return { onG: a.onGround, jumped, landed };
}
// @@PHYS-END
const world = {
  floorH(x, z) { let h = 0; for (const ox of [-RAD, RAD]) for (const oz of [-RAD, RAD]) { const g = groundAt(x + ox, z + oz); if (g > h) h = g; } return h; },
  blocked(x, z, y) {
    for (const ox of [-RAD, RAD]) for (const oz of [-RAD, RAD]) {
      const c = G(Math.floor((x + ox) / S), Math.floor((z + oz) / S));
      if (c === WALL) return true; if (c === CRATE && y < CRATE_H - STEP) return true;
      const pr = propAt(x + ox, z + oz); if (pr && y < pr.h - STEP) return true;
    }
    return false;
  }
};
// crouch handling incl. crouch-jump lift (feet pulled up in the air, eye stays put)
function setDuck(a, want) {
  if (want === a.ducked) return;
  if (want) { if (!a.onGround) { a.pos.y += DUCK_LIFT; a.eyeH -= DUCK_LIFT; } a.ducked = true; }
  else {
    if (!a.onGround) { const fh = world.floorH(a.pos.x, a.pos.z); if (a.pos.y - DUCK_LIFT < fh) return; a.pos.y -= DUCK_LIFT; a.eyeH += DUCK_LIFT; }
    a.ducked = false;
  }
}
function moveActor(a, wish, wishspeed, dt, jump) {
  const r = pmove(a, wish, wishspeed, dt, jump, world);
  const target = a.ducked ? DUCK_EYE : STAND_EYE;
  a.eyeH += (target - a.eyeH) * Math.min(1, dt * 12);
  return r;
}

// ------------------------------------------------------------ three.js scene
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) {
  [...document.body.children].forEach((n) => { if (n.tagName !== 'SCRIPT') n.remove(); });
  const m = document.createElement('div');
  m.id = 'nogl';
  m.textContent = 'Higanbana Strike needs WebGL. Turn on hardware acceleration or try another browser.';
  m.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font:16px/1.5 system-ui,sans-serif;background:#000';
  document.body.appendChild(m);
  return;
}
const BASE_PR = Math.min(devicePixelRatio || 1, 1.5); let curPR = BASE_PR;
renderer.setPixelRatio(curPR);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, 1, 0.05, 600);
camera.rotation.order = 'YXZ';
scene.add(camera);
const ART = window.HGBArt.init({ THREE, renderer, scene, camera, grid, G, GW, GH, S, WALL, CRATE, FLOOR, CRATE_H, WALL_H, SITES, SPAWN, addProp, W });

// ------------------------------------------------------------ actors
const NAMES = { T: ['Vinny', 'Crusher', 'Ringo', 'Moe', 'Shank', 'Rock'], CT: ['Hank', 'Kurt', 'Wolf', 'Zach', 'Chet', 'Brett'] };
const PLAYER_NAME = '[HGB] w8eyzzz';
let actors = [], player, diff = 1, myTeam = 'T', score = { T: 0, CT: 0 }, roundNo = 0, lossStreak = { T: 0, CT: 0 };
function newActor(team, name, isPlayer) {
  const a = { team, name, isPlayer, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, hp: 100, armor: 0, helmet: false, alive: true,
    money: 800, kills: 0, deaths: 0, primary: null, secondary: team === 'T' ? 'glock' : 'usp', cur: 'secondary', ammo: {}, he: 0, kit: false,
    nextFire: 0, shots: 0, reloadT: 0, path: null, goal: null, target: null, react: 0, seenT: 0, plantT: 0, defuseT: 0, crouch: false, ducked: false, eyeH: STAND_EYE, onGround: true,
    stepT: 0, stuckT: 0, lastPos: new THREE.Vector3(), mode: 'rush', deadT: 0, walkPhase: 0, alertPos: null, alertT: -99 };
  if (!isPlayer) a.mesh = ART.makeBot(team);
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
  actors.forEach((a) => a.mesh && ART.removeBot(a.mesh)); actors = [];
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
    if (a.mesh) { ART.removeBot(a.mesh); a.mesh = ART.makeBot(a.team); }
  }
  myTeam = player.team; const t = score.T; score.T = score.CT; score.CT = t; lossStreak = { T: 0, CT: 0 };
  center('HALFTIME', 'Switching sides');
}
function lurkSpot(site) {
  const s = SPAWN.T, c = randCell(SITES[site]);
  const path = bfs(Math.floor((s.x0 + s.x1) / 2), Math.floor((s.z0 + s.z1) / 2), c[0], c[1]);
  return path && path.length > 4 ? path[Math.floor(path.length * 0.72)] : c;
}
function startRound() {
  roundNo++;
  const half = roundNo === 8; if (half) swapSides();
  state = 'freeze'; stateT = FREEZE; roundTime = 115; tPlan = Math.random() < 0.5 ? 'A' : 'B';
  if (bomb && bomb.mesh) bomb.mesh.visible = false;
  bomb = { state: 'carried', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: bomb ? bomb.mesh : null, beepT: 0 };
  const ts = actors.filter((a) => a.team === 'T'); bomb.carrier = ts[Math.floor(Math.random() * ts.length)]; if (bomb.carrier === player) hint('You have the bomb: plant it at A or B (hold E)', 5);
  const ctHold = ['A', 'A', 'B', 'B', 'M']; let hi = 0;
  const tBots = actors.filter((a) => a.team === 'T' && !a.isPlayer && a !== bomb.carrier);
  const lurker = Math.random() < 0.7 && tBots.length ? tBots[Math.floor(Math.random() * tBots.length)] : null;
  ART.clearDecals();
  for (const a of actors) {
    if (!a.alive) { a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0; giveWeapon(a, a.secondary); }
    a.alive = true; a.hp = 100; a.vel.set(0, 0, 0); a.shots = 0; a.reloadT = 0; a.plantT = 0; a.defuseT = 0; a.target = null; a.deadT = 0;
    a.crouch = false; a.ducked = false; a.eyeH = STAND_EYE; a.onGround = true; a.alertPos = null; a.alertT = -99;
    for (const id in a.ammo) a.ammo[id] = { mag: W[id].mag, res: W[id].res };
    const [cx, cz] = randCell(SPAWN[a.team]); a.pos.copy(cellC(cx, cz)).add(new THREE.Vector3((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 1.5));
    a.yaw = a.team === 'T' ? 0 : Math.PI; a.pitch = 0;
    a.cur = a.primary ? 'primary' : 'secondary';
    if (!a.isPlayer) {
      ART.resetBot(a.mesh);
      botBuy(a);
      a.lurker = a === lurker;
      a.hold = a.team === 'CT' ? (a === actors.find((x) => x.team === 'CT' && !x.isPlayer) ? 'M' : ctHold[hi++ % 4]) : a.lurker ? (tPlan === 'A' ? 'B' : 'A') : tPlan;
      a.lurkCell = a.lurker ? lurkSpot(a.hold) : null;
      a.path = null; a.goal = null; a.delay = Math.random() * 3; a.mode = 'rush'; a.holdT = 0; a.holdYaw = null; a.peek = null; a.peekCD = 3 + Math.random() * 6; a.bhop = false;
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
  if (state === 'post') return;
  state = 'post'; stateT = 5; score[winner]++;
  const loser = winner === 'T' ? 'CT' : 'T';
  for (const a of actors) {
    if (a.team === winner) a.money += 3250;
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
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderFeed() { $('feed').innerHTML = feedItems.map((f) => `<div class="${f.me ? 'me' : ''}">${f.html}</div>`).join(''); }
function addFeed(killer, victim, wid, hs) {
  const kc = killer.team === 'T' ? 't' : 'ct', vc = victim.team === 'T' ? 't' : 'ct';
  const icon = ART.icon(W[wid] ? wid : wid === 'bomb' ? 'bomb' : 'skull');
  const html = (killer !== victim ? `<span class="${kc}">${esc(killer.name)}</span>` : '') + `<img src="${icon}" alt="${esc(W[wid] ? W[wid].name : wid)}">` + (hs ? `<img class="hs" src="${ART.icon('hs')}" alt="headshot">` : '') + `<span class="${vc}">${esc(victim.name)}</span>`;
  feedItems.unshift({ html, t: 6, me: killer.isPlayer || victim.isPlayer });
  feedItems = feedItems.slice(0, 5); renderFeed();
}
function damage(target, dmg, pen, head, attacker, wid) {
  if (!target.alive) return;
  let d = dmg * (head ? 4 : 1);
  if (target.armor > 0 && (!head || target.helmet)) { const absorbed = d * (1 - pen); d -= absorbed; target.armor = Math.max(0, target.armor - absorbed / 2); }
  target.hp -= Math.round(d);
  if (target.isPlayer) { $('dmg').style.boxShadow = 'inset 0 0 140px rgba(200,0,0,.65)'; setTimeout(() => ($('dmg').style.boxShadow = 'inset 0 0 120px rgba(200,0,0,0)'), 120); }
  if (attacker && attacker.isPlayer) head ? SND.ding() : SND.hit();
  if (!target.isPlayer && attacker) { target.target = attacker; target.react = Math.min(target.react, 0.15); target.alertPos = attacker.pos.clone(); target.alertT = now; }
  if (target.hp <= 0) kill(target, attacker, wid, head);
  if (target.isPlayer || (attacker && attacker.isPlayer)) updateHUD();
}
function kill(v, k, wid, head) {
  v.alive = false; v.hp = 0; v.deaths++; v.deadT = 0; v.crouch = false;
  if (v.mesh) ART.killBot(v.mesh, k ? yawTo(k.pos, v.pos) - v.yaw : 0);
  if (bomb.state === 'carried' && bomb.carrier === v) dropBomb(v.pos);
  if (k && k !== v) { if (k.team !== v.team) { k.kills++; k.money = Math.min(16000, k.money + (W[wid] ? W[wid].reward : 300)); } else { k.kills--; k.money = Math.max(0, k.money - 3300); } }
  addFeed(k || v, v, wid, head);
  // teammates of the victim become alert around the death spot
  for (const b of actors) if (!b.isPlayer && b.alive && b.team === v.team && d2(b.pos, v.pos) < 35) { b.alertPos = k ? k.pos.clone() : v.pos.clone(); b.alertT = now; }
  if (v.isPlayer) { spectIdx = 0; center('You died', 'Click to spectate a teammate'); if (scoped) toggleScope(); }
}
function dropBomb(p) {
  bomb.state = 'dropped'; bomb.carrier = null; bomb.pos.copy(p); bomb.pos.y = groundAt(p.x, p.z);
  if (!bomb.mesh) bomb.mesh = ART.makeBomb();
  bomb.mesh.position.copy(bomb.pos); bomb.mesh.visible = true;
}
function plantBomb(a) {
  bomb.state = 'planted'; bomb.carrier = null; bomb.timer = BOMB_T; bomb.site = inSite(a.pos); dropBomb(a.pos); bomb.state = 'planted';
  a.money += 800; center('Bomb has been planted', `Site ${bomb.site}`); tone(1200, 0.5, 0.25, 'sawtooth');
  for (const b of actors) if (!b.isPlayer) { b.path = null; b.goal = null; b.holdT = 0; b.peek = null; }
}
// a noise made at p (gunshot, running footsteps) alerts enemy bots in range
function makeNoise(src, radius) {
  for (const b of actors) if (!b.isPlayer && b.alive && b.team !== src.team && d2(b.pos, src.pos) < radius) { b.alertPos = src.pos.clone(); b.alertT = now; }
}

// ------------------------------------------------------------ player input
const keys = {}; let mouseDown = false, rmb = false, locked = false, fallbackLook = false, lastSlot = 'secondary', spectIdx = 0, scoped = false;
let jumpBuf = -1, spaceArmed = false, inspectT = 0;
const panelOpen = (id) => $(id).style.display === 'block';
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && (panelOpen('settings') || panelOpen('controls'))) { closeSub(); e.preventDefault(); return; }
  if (state === 'menu') return;
  if (e.code === 'Space' && !e.repeat) spaceArmed = true;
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
  if (e.code === 'KeyF') { if (!locked && wpn(player) === 'awp') toggleScope(); else if (!scoped && player.reloadT <= 0) inspectT = 2.2; }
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
  if (e.button === 0) { mouseDown = true; inspectT = 0; }
  if (e.button === 2) { rmb = true; if (locked) toggleScope(); }
});
addEventListener('wheel', (e) => { if (state === 'menu' || paused || !player) return; e.preventDefault(); jumpBuf = now + 0.06; }, { passive: false });
addEventListener('mouseup', (e) => { if (e.button === 0) { mouseDown = false; player && (player.shots = 0); } if (e.button === 2) rmb = false; });
let swayX = 0, swayY = 0;
addEventListener('mousemove', (e) => {
  if (state === 'menu' || paused || !player) return;
  if (locked || (fallbackLook && rmb)) {
    const k = 0.0022 * settings.sens * (scoped ? 0.35 : 1);
    player.yaw -= e.movementX * k; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - e.movementY * k));
    swayX += e.movementX * k; swayY += e.movementY * k;
  }
});
function tryLock() { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => enableFallback()); } catch (e) { enableFallback(); } setTimeout(() => { if (!locked) enableFallback(); }, 600); }
function enableFallback() { if (locked) return; fallbackLook = true; hint('Mouse capture is blocked here: hold right-click and drag to look, or use arrow keys. F to scope.', 6); }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (locked) fallbackLook = false; else if (state !== 'menu' && !paused && !fallbackLook) togglePause(true); });
document.addEventListener('pointerlockerror', enableFallback);
function switchTo(slot) { if (player.cur === slot) return; if (slot === 'primary' && !player.primary) return; lastSlot = player.cur; player.cur = slot; player.reloadT = 0; player.nextFire = now + 0.4; inspectT = 0; if (scoped) toggleScope(); ART.vmDraw(); updateHUD(); }
function toggleScope() { const w = wpn(player); scoped = !scoped && !!(W[w] && W[w].scope) && player.alive; $('scope').style.display = scoped ? 'block' : 'none'; if (scoped) inspectT = 0; }
function reload(a) { const w = wpn(a); const am = a.ammo[w]; if (!W[w] || !W[w].mag || !am || am.mag >= W[w].mag || am.res <= 0 || a.reloadT > 0) return; a.reloadT = W[w].reload; if (a.isPlayer) { SND.reload(); inspectT = 0; if (scoped) toggleScope(); } }
function togglePause(force) { if (state === 'menu') return; paused = force === true ? true : !paused; $('pause').style.display = paused ? 'block' : 'none'; if (!paused) closeSub(true); if (paused && document.pointerLockElement) document.exitPointerLock(); keys.Space = false; mouseDown = false; }
$('resume').onclick = () => { paused = false; $('pause').style.display = 'none'; if (!fallbackLook) tryLock(); };
$('quit').onclick = () => { paused = false; $('pause').style.display = 'none'; closeSub(true); state = 'menu'; $('menu').style.display = 'flex'; document.body.classList.add('inmenu'); if (scoped) toggleScope(); };

// settings / controls screens (open from the main menu or the pause menu)
let subFrom = null;
function openSub(id) { subFrom = state === 'menu' ? 'menu' : 'pause'; $('pause').style.display = 'none'; $('settings').style.display = 'none'; $('controls').style.display = 'none'; $(id).style.display = 'block'; syncSettingsUI(); }
function closeSub(silent) { $('settings').style.display = 'none'; $('controls').style.display = 'none'; if (!silent && subFrom === 'pause' && paused) $('pause').style.display = 'block'; subFrom = null; }
function syncSettingsUI() {
  $('sens').value = settings.sens; $('sensV').textContent = (+settings.sens).toFixed(2);
  $('fov').value = settings.fov; $('fovV').textContent = settings.fov + '°';
  $('vol').value = settings.vol; $('volV').textContent = Math.round(settings.vol * 100) + '%';
  $('autobhop').textContent = settings.autobhop ? 'ON' : 'OFF'; $('autobhop').classList.toggle('on', settings.autobhop);
  $('speedoT').textContent = settings.speedo ? 'ON' : 'OFF'; $('speedoT').classList.toggle('on', settings.speedo);
}
$('sens').oninput = (e) => { settings.sens = +e.target.value; syncSettingsUI(); saveSettings(); };
$('fov').oninput = (e) => { settings.fov = +e.target.value; syncSettingsUI(); saveSettings(); };
$('vol').oninput = (e) => { settings.vol = +e.target.value; if (master) master.gain.value = settings.vol; syncSettingsUI(); saveSettings(); };
$('autobhop').onclick = () => { settings.autobhop = !settings.autobhop; syncSettingsUI(); saveSettings(); };
$('speedoT').onclick = () => { settings.speedo = !settings.speedo; syncSettingsUI(); saveSettings(); };
$('setBack').onclick = () => closeSub(); $('ctlBack').onclick = () => closeSub();
$('pSettings').onclick = () => openSub('settings'); $('pControls').onclick = () => openSub('controls');
$('mSettings').onclick = () => openSub('settings'); $('mControls').onclick = () => openSub('controls');
syncSettingsUI();

function canBuy() { return player.alive && (state === 'freeze' || (state === 'live' && 115 - roundTime < BUYTIME)) && inSpawn(player); }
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
  else if (player.money >= W[id].price) { player.money -= W[id].price; giveWeapon(player, id); ART.vmDraw(); }
  tone(600, 0.05, 0.15); renderBuy(); updateHUD();
}
function showBoard(on) {
  const b = $('board'); b.style.display = on ? 'block' : 'none'; if (!on) return;
  const rows = (t) => actors.filter((a) => a.team === t).sort((a, b) => b.kills - a.kills).map((a) => `<tr class="${t === 'T' ? 't' : 'ct'}"><td>${esc(a.name)}${a.alive ? '' : ' ✝'}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${a.team === player.team ? '$' + a.money : ''}</td></tr>`).join('');
  b.innerHTML = `<h2>de_higanbana · Round ${roundNo} · first to 8</h2><table><tr><th>Counter-Terrorists ${score.CT}</th><th>K</th><th>D</th><th>$</th></tr>${rows('CT')}<tr><th>Terrorists ${score.T}</th><th>K</th><th>D</th><th>$</th></tr>${rows('T')}</table>`;
}

// ------------------------------------------------------------ shooting
const eye = (a) => new THREE.Vector3(a.pos.x, a.pos.y + a.eyeH, a.pos.z);
const dirOf = (yaw, pitch) => new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
// hitbox follows the (smoothed) eye height, so crouched actors are smaller targets
function hitActor(o, d, maxT, shooter) {
  let best = null;
  for (const a of actors) {
    if (!a.alive || a === shooter || a.isPlayer && shooter.isPlayer) continue;
    const hy = a.pos.y + a.eyeH + 0.03;
    const hc = new THREE.Vector3(a.pos.x, hy, a.pos.z), oc = o.clone().sub(hc), b = oc.dot(d), c = oc.lengthSq() - 0.19 * 0.19, disc = b * b - c;
    if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < maxT && (!best || t < best.t)) best = { a, t, head: true }; }
    const ox = o.x - a.pos.x, oz = o.z - a.pos.z, A = d.x * d.x + d.z * d.z, B = 2 * (ox * d.x + oz * d.z), C = ox * ox + oz * oz - 0.3 * 0.3, D = B * B - 4 * A * C;
    if (D > 0 && A > 1e-6) { const t = (-B - Math.sqrt(D)) / (2 * A), y = o.y + d.y * t; if (t > 0 && t < maxT && y > a.pos.y && y < hy - 0.17 && (!best || t < best.t)) best = { a, t, head: false }; }
  }
  return best;
}
let recoilPitch = 0, recoilYaw = 0, vmKick = 0;
function playerFire() {
  const id = wpn(player), w = W[id];
  if (!w || now < player.nextFire || player.reloadT > 0) return;
  inspectT = 0;
  if (id === 'he') { throwHE(player); return; }
  if (id === 'knife') {
    player.nextFire = now + w.rate; SND.knife(); const o = eye(player), d = dirOf(player.yaw, player.pitch);
    const h = hitActor(o, d, 2.2, player); if (h && h.a.team !== player.team) { damage(h.a, h.head ? 40 : 55, 0.85, false, player, 'knife'); ART.blood(o.clone().addScaledVector(d, h.t), d); }
    vmKick = 0.6; ART.vmFire('knife'); return;
  }
  const am = player.ammo[id]; if (am.mag <= 0) { SND.empty(); player.nextFire = now + 0.25; reload(player); return; }
  am.mag--; player.nextFire = now + w.rate; player.shots++;
  const speed = Math.hypot(player.vel.x, player.vel.z), air = !player.onGround;
  let spread = w.spread + (speed > 2.6 ? w.run * (speed / 6) : 0) + (air ? 0.12 : 0) + Math.min(player.shots - 1, 10) * 0.0035 * w.kick;
  if (player.ducked) spread *= 0.75; if (id === 'awp' && !scoped) spread += 0.08; if (id === 'awp' && scoped) spread = speed > 1 ? 0.05 : 0.0;
  shootRay(player, eye(player), dirOf(player.yaw + recoilYaw, player.pitch + recoilPitch), spread, id);
  const n = player.shots; recoilPitch += 0.012 * w.kick * (n < 9 ? 1 : 0.3); recoilYaw += (n > 6 ? Math.sin(n * 0.7) * 0.012 : 0) * w.kick;
  SND.shot(w); vmKick = 1; ART.vmFire(id); makeNoise(player, 45);
  if (id === 'awp' && scoped) setTimeout(() => scoped && toggleScope(), 150);
  updateHUD();
}
function shootRay(shooter, o, d, spread, id) {
  const w = W[id];
  d.x += (Math.random() - 0.5) * 2 * spread; d.y += (Math.random() - 0.5) * 2 * spread; d.z += (Math.random() - 0.5) * 2 * spread; d.normalize();
  const wall = traceSolid(o, d, 150), kind = hitKind, n = hitN.clone(), h = hitActor(o, d, wall, shooter);
  const end = o.clone().add(d.clone().multiplyScalar(h ? h.t : wall));
  ART.tracer(shooter.isPlayer ? ART.muzzleWorld() : o.clone().add(new THREE.Vector3(0, -0.12, 0)), end, shooter.isPlayer);
  if (h) { ART.blood(end, d); if (h.a.team !== shooter.team) damage(h.a, w.dmg * (h.t > 40 ? 0.85 : 1), w.pen, h.head, shooter, id); }
  else if (kind !== 'none') ART.impact(end, n, kind);
}
// grenades
const nades = [];
function throwHE(a) {
  if (a.he <= 0) return; a.he--; a.nextFire = now + 1;
  const d = a.isPlayer ? dirOf(a.yaw, a.pitch + 0.15) : dirOf(a.yaw, 0.35);
  nades.push({ m: ART.makeNade(), p: eye(a), v: d.multiplyScalar(17), t: 1.6, owner: a });
  if (a.isPlayer) switchTo(player.primary ? 'primary' : 'secondary');
}
function updateNades(dt) {
  for (let i = nades.length - 1; i >= 0; i--) {
    const n = nades[i]; n.t -= dt; n.v.y -= 20 * dt;
    const np = n.p.clone().add(n.v.clone().multiplyScalar(dt));
    if (G(Math.floor(np.x / S), Math.floor(n.p.z / S)) === WALL) { n.v.x *= -0.5; np.x = n.p.x; }
    if (G(Math.floor(n.p.x / S), Math.floor(np.z / S)) === WALL) { n.v.z *= -0.5; np.z = n.p.z; }
    const g = groundAt(np.x, np.z); if (np.y < g + 0.08) { np.y = g + 0.08; n.v.y *= -0.35; n.v.x *= 0.7; n.v.z *= 0.7; }
    n.p.copy(np); n.m.position.copy(np); n.m.rotation.x += dt * 8;
    if (n.t <= 0) {
      ART.removeObj(n.m); nades.splice(i, 1); SND.boom(); ART.explosion(n.p);
      for (const a of actors) { if (!a.alive) continue; const dd = a.pos.clone().setY(a.pos.y + 1).distanceTo(n.p); if (dd < 10 && los(n.p, eye(a))) damage(a, 98 * (1 - dd / 10), 0.5, false, n.owner, 'he'); }
      if (player.alive && n.p.distanceTo(player.pos) < 14) shake = 0.3;
      makeNoise(n.owner, 60);
    }
  }
}
let shake = 0;

// ------------------------------------------------------------ bots
const DIFF = [
  { react: 0.75, acc: 0.25, hs: 0.05, turn: 6 },
  { react: 0.45, acc: 0.4, hs: 0.12, turn: 9 },
  { react: 0.3, acc: 0.55, hs: 0.25, turn: 13 },
  { react: 0.18, acc: 0.7, hs: 0.4, turn: 18 }];
const isAuto = (id) => W[id] && W[id].slot === 1 && id !== 'awp';
const ZERO = new THREE.Vector3();
function turnTo(a, yaw, rate, dt) { const dy = wrapA(yaw - a.yaw); a.yaw += dy * Math.min(1, dt * rate); return dy; }
function botStand(a, dt, crouch) { a.crouch = !!crouch; setDuck(a, a.crouch); moveActor(a, ZERO, 0, dt, false); }
function teamAlive(t) { let n = 0; for (const x of actors) if (x.alive && x.team === t) n++; return n; }
function botSpeed(a) { return (W[wpn(a)].speed || 5.5) * (a.mode === 'stealth' ? 0.52 : 0.97) * (a.crouch ? 0.34 : 1); }
// direction a holding bot should watch: a few cells along the path toward the enemy spawn
function holdYawFor(a) {
  const sp = a.team === 'CT' ? SPAWN.T : SPAWN.CT, cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S);
  const path = bfs(cx, cz, Math.floor((sp.x0 + sp.x1) / 2), Math.floor((sp.z0 + sp.z1) / 2));
  if (!path || !path.length) return a.yaw;
  let i = Math.min(path.length - 1, 3); const c = cellC(path[i][0], path[i][1]);
  return yawTo(a.pos, c) + (Math.random() - 0.5) * 0.5;
}
function botThink(a, dt) {
  const D = DIFF[diff];
  // ---- perception
  a.scan = (a.scan || 0) - dt;
  if (a.scan <= 0) {
    a.scan = 0.15; let best = null, bd = 1e9;
    const fwd = dirOf(a.yaw, 0);
    for (const e of actors) {
      if (!e.alive || e.team === a.team) continue;
      const dist = e.pos.distanceTo(a.pos); if (dist > (wpn(a) === 'awp' || a.target === e ? 90 : 55)) continue;
      const to = e.pos.clone().sub(a.pos).normalize();
      const facing = to.x * fwd.x + to.z * fwd.z;
      if ((facing > 0.2 || dist < 6 || a.target === e) && los(eye(a), eye(e)) && dist < bd) { best = e; bd = dist; }
    }
    if (best && best !== a.target) {
      a.react = D.react * (0.7 + Math.random() * 0.6);
      const dist = bd, wid = wpn(a);
      // engagement plan for this target
      a.fightCrouch = (a.mode === 'hold' && a.crouch) || (dist > 14 && isAuto(wid) && Math.random() < 0.3 + 0.15 * diff);
      a.tap = diff >= 2 && dist > 28 && isAuto(wid) && Math.random() < (diff === 3 ? 0.8 : 0.5);
      a.burst = 0; a.pauseT = 0; a.strafeT = 0; a.strafeDir = Math.random() < 0.5 ? 1 : -1;
    }
    a.target = best; if (best) { a.seenT = now; a.alertPos = best.pos.clone(); a.alertT = now; }
  }
  const wid = wpn(a), w = W[wid];
  if (a.target && a.target.alive) { botFight(a, dt, D, wid, w); return; }
  a.shots = 0; a.bhop = a.bhop && a.mode === 'rush';
  if (a.peek) { botPeek(a, dt); return; }
  if (a.team === 'T' && bomb.state === 'dropped' && d2(a.pos, bomb.pos) < 2.6) { bomb.state = 'carried'; bomb.carrier = a; bomb.mesh.visible = false; a.path = null; }
  if (a.delay > 0) { a.delay -= dt; botStand(a, dt, false); return; }
  const cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S);
  const lastAlive = teamAlive(a.team) === 1, alert = now - a.alertT < 6;
  // ---- objective actions (crouched)
  if (a.team === 'T' && bomb.carrier === a && inSite(a.pos)) { a.mode = 'hold'; a.plantT += dt; botStand(a, dt, true); if (a.plantT >= 3.2) plantBomb(a); return; }
  if (a.team === 'CT' && bomb.state === 'planted' && d2(a.pos, bomb.pos) < 2.4) { a.mode = 'hold'; a.defuseT += dt; botStand(a, dt, true); if (a.defuseT >= (a.kit ? 5 : 10)) { bomb.state = 'defused'; endRound('CT', 'defuse'); } return; }
  // ---- holding an angle (crouched or still), occasional peeks
  if (a.mode === 'hold' && a.holdT > 0) {
    a.holdT -= dt;
    if (alert && a.alertPos) turnTo(a, yawTo(a.pos, a.alertPos), 4, dt);
    else if (a.holdYaw != null) turnTo(a, a.holdYaw + Math.sin(now * 0.6 + a.name.length) * 0.35, 3, dt);
    a.peekCD -= dt;
    if (diff >= 1 && a.peekCD <= 0 && (alert || diff >= 2)) { a.peekCD = 6 + Math.random() * 8; a.peek = { t: 0, dir: Math.random() < 0.5 ? 1 : -1, crouched: a.crouch }; }
    botStand(a, dt, a.holdCrouch);
    return;
  }
  // ---- choose a goal
  if (!a.path || !a.path.length) {
    let goal = null, holdFor = 0;
    if (a.team === 'T') {
      if (bomb.state === 'dropped') goal = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
      else if (bomb.state === 'planted') {
        if (inSite(a.pos) === bomb.site && a.goal) holdFor = 999; else goal = randCell(SITES[bomb.site]);
      } else if (a.lurker && a.lurkCell && roundTime > 40) {
        if (cx === a.lurkCell[0] && cz === a.lurkCell[1]) holdFor = 4; else goal = a.lurkCell;
      } else if (inSite(a.pos) === a.hold && a.goal && bomb.carrier !== a) holdFor = 3 + Math.random() * 4;
      else goal = randCell(SITES[a.hold]);
    } else {
      if (bomb.state === 'planted') goal = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
      else if (a.goal && cx === a.goal[0] && cz === a.goal[1]) holdFor = 999;
      else goal = a.hold === 'M' ? [17 + Math.floor(Math.random() * 2), 6 + Math.floor(Math.random() * 3)] : a.hold === 'A' ? randCell(SITES.A) : randCell(SITES.B);
    }
    if (holdFor) {
      a.mode = 'hold'; a.holdT = holdFor; a.path = [];
      a.holdYaw = bomb.state === 'planted' && a.team === 'T' ? yawTo(bomb.pos, a.pos) + (Math.random() - 0.5) : holdYawFor(a);
      a.holdCrouch = Math.random() < 0.35 + 0.1 * diff;
      botStand(a, dt, a.holdCrouch); return;
    }
    if (goal) {
      a.goal = goal; a.path = bfs(cx, cz, goal[0], goal[1]) || [];
      // expert bots sometimes bunny hop on long rotations
      a.bhop = diff === 3 && a.path.length >= 9 && Math.random() < 0.45;
    }
  }
  // ---- movement mode: rush (run, loud) or stealth (shift-walk, silent)
  let stealth = lastAlive || (a.lurker && bomb.state !== 'planted' && roundTime < 108) || (alert && diff >= 1);
  if (a.team === 'T' && bomb.state !== 'planted' && !a.lurker && d2(a.pos, siteCenter(a.hold)) < 21) stealth = true;
  if (a.team === 'CT' && bomb.state === 'planted' && d2(a.pos, bomb.pos) < 22) stealth = bomb.timer > 14;
  if (a.team === 'CT' && bomb.state !== 'planted' && a.goal && a.path && a.path.length <= 3 && alert) stealth = true;
  if (lastAlive && ((a.team === 'CT' && bomb.state === 'planted' && bomb.timer < 14) || (a.team === 'T' && bomb.state !== 'planted' && roundTime < 25))) stealth = false;
  a.mode = stealth ? 'stealth' : 'rush';
  a.crouch = false; setDuck(a, false);
  if (a.path && a.path.length) {
    const [nx, nz] = a.path[0], tgt = cellC(nx, nz);
    if (bomb.state === 'planted' && a.path.length === 1 && a.team === 'CT') tgt.copy(bomb.pos);
    if (bomb.state === 'dropped' && a.team === 'T' && a.path.length === 1) tgt.copy(bomb.pos);
    const to = tgt.clone().sub(a.pos); to.y = 0;
    if (to.length() < (a.bhop ? 1.2 : 0.6)) a.path.shift();
    else {
      to.normalize();
      const doHop = a.bhop && a.mode === 'rush' && straightAhead(a, 3);
      if (doHop) botBhop(a, to, dt);
      else { turnTo(a, Math.atan2(-to.x, -to.z), 6, dt); moveActor(a, to, botSpeed(a), dt, false); }
    }
    // stuck detection: teleport to the next path cell
    a.stuckT += dt; if (a.stuckT > 1) { if (a.pos.distanceTo(a.lastPos) < 0.3 && a.path.length) { a.pos.copy(cellC(...a.path[0])); a.pos.y = groundAt(a.pos.x, a.pos.z); a.vel.set(0, 0, 0); a.path.shift(); } a.lastPos.copy(a.pos); a.stuckT = 0; }
  } else botStand(a, dt, false);
}
// are the next n path cells in a straight line (safe to bhop)?
function straightAhead(a, n) {
  const p = a.path; if (p.length < n + 1) return false;
  const cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S), dx = Math.sign(p[0][0] - cx), dz = Math.sign(p[0][1] - cz);
  if (dx && dz) return false;
  for (let i = 1; i <= n; i++) if (p[i][0] - p[i - 1][0] !== dx || p[i][1] - p[i - 1][1] !== dz) return false;
  return true;
}
// bot bunny hop: jump on landing, air-strafe (wish dir almost perpendicular to velocity, steering toward the path)
function botBhop(a, to, dt) {
  const v = a.vel, sp = Math.hypot(v.x, v.z), max = botSpeed(a) * 1.4;
  let wish = to;
  if (!a.onGround && sp > 1) {
    const vy = Math.atan2(-v.x, -v.z), ty = Math.atan2(-to.x, -to.z), side = wrapA(ty - vy) >= 0 ? 1 : -1;
    const ang = vy + side * (sp > max ? 0 : 1.35);
    wish = new THREE.Vector3(-Math.sin(ang), 0, -Math.cos(ang));
    turnTo(a, ang - side * 1.35, 10, dt);
  } else turnTo(a, Math.atan2(-to.x, -to.z), 8, dt);
  moveActor(a, wish, botSpeed(a), dt, a.onGround);
}
function botPeek(a, dt) {
  const p = a.peek; p.t += dt;
  const r = dirOf(a.yaw - Math.PI / 2, 0).multiplyScalar(p.dir);
  a.crouch = false; setDuck(a, false); a.mode = 'peek';
  if (p.t < 0.45) moveActor(a, r, botSpeed(a), dt, false);
  else if (p.t < 1.15) moveActor(a, ZERO, 0, dt, false);
  else if (p.t < 1.6) moveActor(a, r.negate(), botSpeed(a), dt, false);
  else { a.peek = null; a.mode = 'hold'; }
}
function botFight(a, dt, D, wid, w) {
  const e = a.target, to = e.pos.clone().sub(a.pos), dist = to.length();
  a.peek = null; a.bhop = false; a.mode = 'fight'; a.holdT = Math.max(a.holdT || 0, 0);
  const dy = turnTo(a, Math.atan2(-to.x, -to.z), D.turn, dt);
  a.pitch = Math.atan2(eye(e).y - 0.3 - eye(a).y, dist);
  a.react -= dt; a.pauseT -= dt;
  const am = a.ammo[wid];
  if (am && am.mag <= 0) reload(a);
  const mySpeed = Math.hypot(a.vel.x, a.vel.z);
  // stance and movement while fighting
  let wish = ZERO, ws = 0;
  const reloading = a.reloadT > 0;
  if (diff === 0) { wish = to.clone().setY(0).normalize(); ws = botSpeed(a) * 0.6; a.crouch = false; } // easy: run and gun
  else if (diff >= 2 && (a.pauseT > 0 || reloading) && a.strafeT > 0) { // hard+: strafe between bursts (peek-like jiggle)
    a.strafeT -= dt; wish = dirOf(a.yaw - Math.PI / 2, 0).multiplyScalar(a.strafeDir); ws = (W[wid].speed || 5.5) * 0.97; a.crouch = false;
  } else { a.crouch = !!a.fightCrouch && !reloading; } // normal+: stop to shoot, crouch for long sprays/held angles
  setDuck(a, a.crouch);
  moveActor(a, wish, ws, dt, false);
  const stopped = diff === 0 || mySpeed < 2.4;
  if (a.react <= 0 && Math.abs(dy) < 0.25 && now >= a.nextFire && !reloading && am && am.mag > 0 && a.pauseT <= 0 && stopped) {
    am.mag--; a.nextFire = now + w.rate * (wid === 'awp' ? 1.3 : 1.15); a.shots++; a.burst++;
    const moving = Math.hypot(e.vel.x, e.vel.z) > 2.5;
    let p = D.acc * (1 - Math.min(dist, 70) / 110) * (moving ? 0.75 : 1) * (e.ducked ? 0.85 : 1) * (a.shots > 5 ? 0.7 : 1);
    if (mySpeed > 2.4) p *= 0.5;
    if (a.ducked) p *= 1.15; // crouched spray has less spread
    if (a.tap) p *= 1.25;
    if (wid === 'awp') p = D.acc + 0.25;
    p = Math.min(0.95, p);
    const o = eye(a), hitP = eye(e).add(new THREE.Vector3(0, -0.4, 0));
    const hit = Math.random() < p;
    const endP = hit ? hitP : hitP.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.3), (Math.random() - 0.5) * 2));
    const muzzle = ART.botMuzzle(a.mesh) || o.clone().add(dirOf(a.yaw, 0).multiplyScalar(0.6));
    const vol = Math.max(0.08, 1 - a.pos.distanceTo(player.pos) / 70); SND.shot(w, vol);
    if (hit) { ART.tracer(muzzle, hitP, false); ART.blood(hitP, to.clone().normalize()); damage(e, w.dmg, w.pen, Math.random() < D.hs, a, wid); }
    else {
      const dd = endP.clone().sub(o); const L = dd.length() * 1.6; dd.normalize(); const t = traceSolid(o, dd, L);
      const ip = o.clone().addScaledVector(dd, t); ART.tracer(muzzle, ip, false); if (hitKind !== 'none') ART.impact(ip, hitN.clone(), hitKind);
    }
    makeNoise(a, 45);
    // burst control: taps at range on hard/expert, bursts otherwise
    const burstLen = a.tap ? (diff === 3 && Math.random() < 0.4 ? 2 : 1) : dist > 20 ? 3 + Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * 6);
    if (wid !== 'awp' && W[wid].slot === 1 && a.burst >= burstLen) {
      a.burst = 0; a.pauseT = a.tap ? 0.3 + Math.random() * 0.2 : 0.25 + Math.random() * 0.2; a.shots = 0;
      if (diff >= 2 && !a.fightCrouch) { a.strafeT = 0.32; a.strafeDir = -a.strafeDir; }
    }
  }
  if (a.shots > 0 && now > a.nextFire + 0.6) a.shots = 0;
}

// ------------------------------------------------------------ HUD
function center(a, b = '') { $('msg').textContent = a; $('sub').textContent = b; msgT = 3.5; }
let msgT = 0, hintT = 0;
function hint(t, s = 3) { $('hint').textContent = t; hintT = s; }
let lastHud = '';
function updateHUD() {
  if (!player) return;
  const id = wpn(player), w = W[id], am = player.ammo[id];
  const sig = [player.hp, Math.round(player.armor), player.helmet, player.money, id, am && am.mag, am && am.res, player.he, score.T, score.CT].join('|');
  if (sig !== lastHud) {
    lastHud = sig;
    $('hp').textContent = Math.max(0, player.hp); $('ar').textContent = Math.round(player.armor);
    $('hp').style.color = player.hp <= 25 ? '#ff3b2b' : '';
    $('money').textContent = '$' + player.money;
    $('ammo').innerHTML = id === 'knife' ? '<span class="wn">KNIFE</span>' : id === 'he' ? `<span class="wn">HE GRENADE</span> ${player.he}` : `<span class="wn">${w.name.toUpperCase()}</span>${am ? am.mag : 0} <small>| ${am ? am.res : 0}</small>`;
    $('sct').textContent = score.CT; $('st').textContent = score.T;
  }
  const xs = $('xh').children; const gap = 4 + Math.min(30, (Math.hypot(player.vel.x, player.vel.z) * 2 + player.shots * 2 + (player.onGround ? 0 : 10)));
  const show = id !== 'awp' && player.alive && state !== 'menu';
  [[-gap - 8, -1, 8, 2], [gap, -1, 8, 2], [-1, -gap - 8, 2, 8], [-1, gap, 2, 8]].forEach(([x, y, ww, hh], i) => { const s = xs[i].style; s.left = x + 'px'; s.top = y + 'px'; s.width = ww + 'px'; s.height = hh + 'px'; s.display = show ? 'block' : 'none'; });
}
const rctx = $('radar').getContext('2d');
function drawRadar(viewer) {
  const R = 88, sc = 2.2; rctx.clearRect(0, 0, 176, 176); rctx.save();
  rctx.fillStyle = 'rgba(0,0,0,.45)'; rctx.beginPath(); rctx.arc(R, R, R - 1, 0, 7); rctx.fill();
  rctx.beginPath(); rctx.arc(R, R, R - 3, 0, 7); rctx.clip();
  rctx.translate(R, R); rctx.rotate(viewer.yaw);
  rctx.fillStyle = 'rgba(225,195,130,.38)';
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) if (G(x, z) !== WALL) rctx.fillRect((x * S - viewer.pos.x) * sc, (z * S - viewer.pos.z) * sc, S * sc + 0.5, S * sc + 0.5);
  for (const k in SITES) { const s = SITES[k]; rctx.fillStyle = 'rgba(230,30,50,.8)'; rctx.font = 'bold 14px Verdana'; rctx.fillText(k, (((s.x0 + s.x1) / 2) * S - viewer.pos.x) * sc, (((s.z0 + s.z1) / 2) * S - viewer.pos.z) * sc); }
  for (const a of actors) {
    if (!a.alive || a === viewer) continue;
    const seen = a.team === viewer.team || (now - (a.spottedT || -9) < 1.5);
    if (!seen) continue; rctx.fillStyle = a.team === viewer.team ? '#5fd0ff' : '#ff3b3b';
    rctx.beginPath(); rctx.arc((a.pos.x - viewer.pos.x) * sc, (a.pos.z - viewer.pos.z) * sc, 3.5, 0, 7); rctx.fill();
  }
  if (bomb && bomb.state !== 'carried' && (viewer.team === 'T' || bomb.state === 'planted')) { rctx.fillStyle = '#ff8800'; rctx.fillRect((bomb.pos.x - viewer.pos.x) * sc - 3, (bomb.pos.z - viewer.pos.z) * sc - 3, 6, 6); }
  rctx.restore();
  rctx.strokeStyle = 'rgba(255,186,36,.55)'; rctx.lineWidth = 2; rctx.beginPath(); rctx.arc(R, R, R - 2, 0, 7); rctx.stroke();
  rctx.fillStyle = '#fff'; rctx.beginPath(); rctx.moveTo(R, R - 6); rctx.lineTo(R - 4, R + 4); rctx.lineTo(R + 4, R + 4); rctx.fill();
}
ART.drawHudIcon($('icoHp'), 'health'); ART.drawHudIcon($('icoAr'), 'armor'); ART.drawLily($('lilyart'));

// ------------------------------------------------------------ main loop
let now = 0, last = performance.now(), fpsAcc = 0, fpsN = 0, fpsVal = 0, realT = 0;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); ART.resize(w, h); }
addEventListener('resize', resize); resize();
// CS-style horizontal FOV (defined at 4:3) -> vertical FOV
const vfov = (h) => 2 * Math.atan(Math.tan(h * Math.PI / 360) * 0.75) * 180 / Math.PI;
window.__hgb = { get state() { return state; }, get player() { return player; }, get actors() { return actors; }, get fps() { return fpsVal; }, get now() { return now; }, get paused() { return paused; }, get pr() { return curPR; },
  // test hook: advance the simulation by `sec` seconds at a fixed 50 ms step without rendering
  unpause() { paused = false; $('pause').style.display = 'none'; },
  sim(sec) { if (paused) { paused = false; $('pause').style.display = 'none'; } simMode = true; try { for (let i = 0; i < Math.round(sec / 0.05); i++) frame(0, 0.05); } finally { simMode = false; last = performance.now(); } }, get realT() { return realT; }, settings, pmove, world, get bomb() { return bomb; }, give(id) { giveWeapon(player, id); if (W[id].slot === 1) player.cur = 'primary'; ART.vmDraw(); }, setCur(c) { switchTo(c); } };
function loop(t) {
  requestAnimationFrame(loop);
  try { frame(t); } catch (e) { const m = String(e && e.stack || e); if (m !== lastErr) { lastErr = m; console.error(e); } }
}
let simMode = false, lastErr = '';
function frame(t, simDt) {
  const pn = performance.now(); let dt = simDt || Math.min(0.05, (pn - last) / 1000);
  if (!simDt) { fpsAcc += (pn - last) / 1000; last = pn; }
  realT += dt;
  if (!simDt) fpsN++; if (!simDt && fpsAcc > 0.5) { fpsVal = Math.round(fpsN / fpsAcc); $('fps').textContent = fpsVal + ' fps'; fpsAcc = 0; fpsN = 0; adaptQuality(); }
  if (state === 'menu') {
    ART.menuCamera(realT); ART.update(dt, realT, null);
    $('speedo').style.display = 'none';
    if (!simMode) ART.render(false, false); return;
  }
  if (paused) { ART.render(vmVisible(), false); return; }
  now += dt;
  // state machine
  if (state === 'freeze') { stateT -= dt; if (stateT <= 0) { state = 'live'; center('Go go go!', ''); } }
  else if (state === 'live') {
    roundTime -= dt;
    const alive = (tm) => actors.some((a) => a.alive && a.team === tm);
    if (bomb.state === 'planted') {
      bomb.timer -= dt; bomb.beepT -= dt;
      if (bomb.beepT <= 0) { bomb.beepT = Math.max(0.12, bomb.timer / 35); const d = bomb.pos.distanceTo(player.pos); if (d < 60) SND.beep(); ART.bombBlink(bomb.mesh); }
      if (bomb.timer <= 0) { bomb.state = 'exploded'; SND.boom(); ART.explosion(bomb.pos, true); for (const a of actors) if (a.alive && a.pos.distanceTo(bomb.pos) < 20) damage(a, 200, 1, false, null, 'bomb'); endRound('T', 'bomb'); }
      else if (!alive('CT')) endRound('T', 'elim');
    } else {
      if (!alive('T')) endRound('CT', 'elim'); else if (!alive('CT')) endRound('T', 'elim'); else if (roundTime <= 0) endRound('CT', 'time');
    }
  } else if (state === 'post') { stateT -= dt; if (stateT <= 0) { if (matchOver) { state = 'menu'; $('menu').style.display = 'flex'; document.body.classList.add('inmenu'); document.exitPointerLock && document.exitPointerLock(); } else startRound(); } }
  const frozen = state === 'freeze';

  // player
  let landedNow = false;
  if (player.alive) {
    const w = W[wpn(player)];
    if (keys.ArrowLeft) player.yaw += dt * 2.2; if (keys.ArrowRight) player.yaw -= dt * 2.2;
    if (keys.ArrowUp) player.pitch = Math.min(1.5, player.pitch + dt * 1.6); if (keys.ArrowDown) player.pitch = Math.max(-1.5, player.pitch - dt * 1.6);
    player.crouch = !!(keys.ControlLeft || keys.ControlRight || keys.KeyC);
    setDuck(player, player.crouch);
    const f = dirOf(player.yaw, 0), r = dirOf(player.yaw - Math.PI / 2, 0), wish = new THREE.Vector3();
    if (!frozen) { if (keys.KeyW) wish.add(f); if (keys.KeyS) wish.sub(f); if (keys.KeyD) wish.add(r); if (keys.KeyA) wish.sub(r); }
    if (wish.lengthSq()) wish.normalize();
    const walking = keys.ShiftLeft || keys.ShiftRight;
    let max = w.speed || 6; if (scoped) max *= 0.6; if (walking) max *= 0.52; if (player.ducked) max *= 0.34;
    if ((player.plantT > 0 || player.defuseT > 0)) { wish.set(0, 0, 0); }
    // jump: hold Space (auto-bhop on), a fresh Space press, or the mouse wheel
    let jump = false;
    if (!frozen) {
      if (keys.Space && (settings.autobhop || spaceArmed)) jump = true;
      if (now < jumpBuf) jump = true;
    }
    const res = moveActor(player, wish, wish.lengthSq() ? max : 0, dt, jump);
    if (res.jumped) { spaceArmed = false; jumpBuf = -1; }
    landedNow = res.landed;
    const onG = player.onGround;
    // footsteps (walking with Shift and crouching are silent)
    const sp = Math.hypot(player.vel.x, player.vel.z); player.stepT -= dt;
    if (onG && sp > 3.2 && !walking && !player.ducked && player.stepT <= 0) { player.stepT = 0.36; SND.step(0.18); makeNoise(player, 22); }
    if (landedNow && !walking) { SND.land(0.2); makeNoise(player, 16); }
    if (mouseDown && !frozen && $('buy').style.display !== 'block') { const id = wpn(player); if (id === 'awp' || id === 'deagle' || id === 'he' || id === 'usp' || id === 'glock') { playerFire(); mouseDown = false; } else playerFire(); }
    if (player.reloadT > 0) { player.reloadT -= dt; if (player.reloadT <= 0) { const id = wpn(player), am = player.ammo[id], need = W[id].mag - am.mag, take = Math.min(need, am.res); am.mag += take; am.res -= take; updateHUD(); } }
    recoilPitch *= Math.pow(0.02, dt * (mouseDown ? 0.4 : 3)); recoilYaw *= Math.pow(0.02, dt * (mouseDown ? 0.4 : 3));
    // bomb interactions
    let prog = 0;
    if (player.team === 'T') {
      if (bomb.state === 'dropped' && player.pos.distanceTo(bomb.pos) < 1.4) { bomb.state = 'carried'; bomb.carrier = player; bomb.mesh.visible = false; hint('You picked up the bomb', 2); }
      if (bomb.carrier === player) {
        const site = inSite(player.pos); if (site && state === 'live') hint(`Hold E to plant at ${site}`, 0.2);
        if (keys.KeyE && site && state === 'live' && onG) { player.plantT += dt; prog = player.plantT / 3.2; player.vel.set(0, player.vel.y, 0); if (player.plantT >= 3.2) plantBomb(player); } else player.plantT = 0;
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
    if (a.isPlayer) continue;
    if (!a.alive) { a.deadT += dt; ART.poseBot(a.mesh, a, dt); continue; }
    if (frozen) botStand(a, dt, false);
    else botThink(a, dt);
    if (a.reloadT > 0) { a.reloadT -= dt; if (a.reloadT <= 0) { const id = wpn(a), am = a.ammo[id], take = Math.min(W[id].mag - am.mag, am.res); am.mag += take; am.res -= take; } }
    // footsteps only while running (stealth/walking bots are silent)
    const sp = Math.hypot(a.vel.x, a.vel.z);
    a.stepT -= dt; if (a.onGround && sp > 3.3 && a.mode !== 'stealth' && !a.ducked && a.stepT <= 0) { a.stepT = 0.38; const d = a.pos.distanceTo(player.pos); if (d < 30 && a.team !== player.team) SND.step(0.35 * (1 - d / 30)); }
    ART.poseBot(a.mesh, a, dt);
    if (player.alive && a.team !== player.team && now - (a.lastSpotCheck || 0) > 0.25) { a.lastSpotCheck = now; if (los(eye(player), eye(a))) a.spottedT = now; }
  }
  updateNades(dt);

  // camera
  let viewer = player;
  if (!player.alive) { const mates = actors.filter((a) => a.alive && a.team === player.team); if (mates.length) viewer = mates[spectIdx % mates.length]; }
  const e = eye(viewer); camera.position.copy(e);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 0.4; camera.position.y += (Math.random() - 0.5) * shake * 0.4; }
  camera.rotation.set(viewer.pitch + (viewer === player ? recoilPitch * 0.5 : 0), viewer.yaw + (viewer === player ? recoilYaw * 0.5 : 0), 0);
  const wantFov = scoped ? 20 : vfov(settings.fov); if (Math.abs(camera.fov - wantFov) > 0.01) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
  for (const a of actors) if (a.mesh) a.mesh.visible = a !== viewer;
  // viewmodel
  const spd = Math.hypot(viewer.vel.x, viewer.vel.z); vmKick = Math.max(0, vmKick - dt * 8);
  swayX *= Math.pow(0.001, dt); swayY *= Math.pow(0.001, dt);
  if (inspectT > 0) inspectT -= dt;
  const vmOn = vmVisible();
  if (vmOn) ART.vmUpdate(dt, { id: wpn(player), team: player.team, speed: spd, onGround: player.onGround, kick: vmKick, swayX, swayY, reload: player.reloadT > 0 ? 1 - player.reloadT / (W[wpn(player)].reload || 1) : -1, inspect: inspectT, time: now, landed: landedNow, ducked: player.ducked });

  // speedometer (horizontal speed in Source units/s)
  if (settings.speedo && player.alive && viewer === player) { const ups = Math.round(spd / U); const el = $('speedo'); el.style.display = 'block'; el.textContent = ups + ' u/s'; el.style.color = ups > 300 ? '#ff9a3c' : ups > 255 ? '#7dff7d' : '#ffffff'; }
  else $('speedo').style.display = 'none';

  // HUD ticks
  const tt = state === 'freeze' ? stateT : bomb.state === 'planted' ? 0 : Math.max(0, roundTime);
  $('clock').textContent = bomb.state === 'planted' && state === 'live' ? '💣' : `${Math.floor(tt / 60)}:${String(Math.floor(tt % 60)).padStart(2, '0')}`;
  msgT -= dt; if (msgT <= 0) { $('msg').textContent = ''; $('sub').textContent = ''; }
  hintT -= dt; if (hintT <= 0) $('hint').textContent = '';
  feedItems.forEach((f) => (f.t -= dt)); if (feedItems.length && feedItems[feedItems.length - 1].t <= 0) { feedItems.pop(); renderFeed(); }
  if ($('buy').style.display === 'block' && !canBuy()) toggleBuy(false);
  updateHUD(); if (!simMode) drawRadar(viewer);
  ART.update(dt, realT, viewer);
  if (!simMode) ART.render(vmOn, true);
}
// adaptive resolution: keep ~60fps on weaker GPUs by lowering the render scale, raise it again when there's headroom
let slowN = 0, fastN = 0, shadowRate = 2;
function adaptQuality() {
  if (document.hidden) return;
  if (fpsVal < 48) { slowN++; fastN = 0; } else if (fpsVal > 58) { fastN++; slowN = 0; } else { slowN = fastN = 0; }
  if (slowN >= 3 && curPR > 0.55) { curPR = Math.max(0.5, +(curPR - 0.15).toFixed(2)); renderer.setPixelRatio(curPR); resize(); slowN = 0; }
  else if (slowN >= 3 && shadowRate < 6) { shadowRate = shadowRate === 2 ? 6 : 0; ART.setShadowRate(shadowRate); slowN = 0; if (!shadowRate) shadowRate = 6; }
  else if (fastN >= 8 && curPR < BASE_PR) { curPR = Math.min(BASE_PR, +(curPR + 0.1).toFixed(2)); renderer.setPixelRatio(curPR); resize(); fastN = 0; }
}
function vmVisible() { return !!player && !scoped && player.alive && state !== 'menu' && actors.indexOf(player) >= 0 && (player.alive); }
requestAnimationFrame(loop);

// ------------------------------------------------------------ menu
document.querySelectorAll('[data-team]').forEach((b) => (b.onclick = () => { document.querySelectorAll('[data-team]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); myTeam = b.dataset.team; }));
document.querySelectorAll('[data-diff]').forEach((b) => (b.onclick = () => { document.querySelectorAll('[data-diff]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); diff = +b.dataset.diff; }));
$('play').onclick = () => {
  audio(); $('menu').style.display = 'none'; document.body.classList.remove('inmenu'); closeSub(true);
  myTeam = document.querySelector('[data-team].on').dataset.team; setupMatch(); feedItems = []; $('feed').innerHTML = '';
  ART.vmDraw(); tryLock();
};
})();
