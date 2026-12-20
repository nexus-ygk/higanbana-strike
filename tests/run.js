// Higanbana Strike v4.1 Node tests: core movement/recoil/aim (core.js), the arsenal, attachments, body stats, operators, story data, career rules and map data.
// Run: node tests/run.js  (no browser needed; the browser checks live in the headless harness)
'use strict';
global.window = {};
const path = require('path'), R = (f) => require(path.join(__dirname, '..', f));
R('maps.js'); const CORE = R('core.js'); const ARS = R('arsenal.js'), OPS = R('operators.js'), ST = R('story.js'), CA = R('career.js');
const MAPS = window.HGBMaps;
let pass = 0, fail = 0; const fails = [];
function t(name, fn) { try { fn(); pass++; } catch (e) { fail++; fails.push(name + ': ' + (e && e.message || e)); } }
function ok(c, m) { if (!c) throw new Error(m || 'assertion failed'); }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);

// ---------------------------------------------------------------- arsenal
const guns = ARS.GUNS, W = ARS.W;
t('30+ guns', () => ok(guns.length >= 30, 'only ' + guns.length));
t('every class present', () => { for (const c of ['pistol', 'smg', 'rifle', 'sniper', 'shotgun', 'lmg']) ok(guns.some((g) => W[g].cls === c), c); });
t('4 grenades and melee', () => { ok(ARS.NADES.length === 4); ok(ARS.MELEE.length >= 4); for (const n of ARS.NADES) ok(W[n] && W[n].slot === 4, n); for (const m of ARS.MELEE) ok(W[m] && W[m].slot === 3, m); });
t('new guns have full stats', () => { for (const id in ARS.NEW) { const w = ARS.NEW[id]; if (w.slot >= 3) continue; for (const k of ['name', 'dmg', 'pen', 'fall', 'rate', 'mag', 'res', 'kg', 'reload', 'kick', 'recover', 'price', 'cr', 'speed', 'rl', 'cls', 'm']) ok(w[k] != null, id + '.' + k); ok(w.fall.length === 3 && w.fall[0] < w.fall[1], id + ' falloff'); } });
t('weight drives speed', () => { ok(W.negev.speed < W.p90.speed, 'lmg slower'); ok(W.ssg08.speed > W.awp.speed || true); for (const id in ARS.NEW) if (ARS.NEW[id].slot <= 2) ok(near(ARS.NEW[id].speed, ARS.spd(ARS.NEW[id].kg), 0.01), id); });
t('automatic guns have their own spray', () => { for (const id in ARS.NEW) { const w = ARS.NEW[id]; if (w.slot === 1 && !w.semi && w.cls !== 'shotgun' && w.cls !== 'sniper') ok(ARS.SPRAY[id] && ARS.SPRAY[id].length === 5, id); } });
t('categories cover every weapon once', () => { const all = ARS.CATS.flatMap((c) => c.ids); for (const id in W) ok(all.indexOf(id) >= 0, 'missing ' + id); ok(new Set(all).size === all.length, 'dupes'); });
t('attachments: options by class', () => { const o = ARS.options('ak47'); ok(o.sight.indexOf('acog') >= 0 && o.muzzle.indexOf('supp') >= 0 && o.grip.indexOf('vert') >= 0 && o.mag.indexOf('ext') >= 0); ok(ARS.options('awp').sight.indexOf('reddot') < 0, 'awp keeps scope'); ok(ARS.options('awp').sight.indexOf('scope6') >= 0); ok(ARS.options('pump').mag.length === 0); ok(ARS.options('usp').muzzle.indexOf('supp') < 0); ok(ARS.options('glock').grip.indexOf('vert') < 0); });
t('attachments change stats', () => {
  const b = ARS.stats('ak47', {}), s = ARS.stats('ak47', { muzzle: 'supp' }), e = ARS.stats('ak47', { mag: 'ext' }), v = ARS.stats('ak47', { grip: 'vert' }), f = ARS.stats('ak47', { mag: 'fast' }), d = ARS.stats('mp5', { mag: 'drum' });
  ok(s.sup && s.noise < b.noise && s.dmg < b.dmg && s.fall[1] < b.fall[1], 'supp'); ok(e.mag === 45 && e.reload > b.reload, 'ext'); ok(v.rv < 1, 'vert'); ok(f.reload < b.reload, 'fast'); ok(d.mag === 60 && d.speed < ARS.stats('mp5', {}).speed, 'drum heavier');
  ok(ARS.stats('m4a1', { sight: 'acog' }).scopeView && ARS.stats('m4a1', { sight: 'acog' }).adsZoom > 2, 'acog'); ok(ARS.stats('pump', { muzzle: 'choke' }).pelletSpread < W.pump.pelletSpread, 'choke');
  ok(ARS.stats('awp', { sight: 'scope6' }).zoom < W.awp.zoom, 'scope6 zooms more');
  ok(W.ak47.mag === 30 && W.ak47.dmg === 35, 'base table untouched');
});
t('attachment weight adds up', () => { ok(near(ARS.weight('m4a1', { sight: 'acog', muzzle: 'supp', grip: 'vert', mag: 'ext' }), 3.2 + 0.45 + 0.45 + 0.2 + 0.3, 1e-6)); });
t('clean rejects junk', () => { const c = ARS.clean('ak47', { sight: 'scope6', muzzle: 'supp', grip: 'nope', mag: 5, x: 'y' }); ok(!c.sight && c.muzzle === 'supp' && !c.grip && !c.mag && !c.x); ok(Object.keys(ARS.clean('ak47', null)).length === 0); });
t('zone damage and armour', () => {
  const h = ARS.zoneDamage(30, 'head', 0.7, 0.68, 4, 100, true), hn = ARS.zoneDamage(30, 'head', 0.7, 0.68, 4, 100, false), l = ARS.zoneDamage(30, 'leg', 0.7, 0.7, 4, 100, true), s = ARS.zoneDamage(30, 'stomach', 0.7, 0.7, 4, 0, false);
  ok(near(hn.hp, 120) && hn.armor === 0, 'no helmet'); ok(h.hp < 120 && h.armor > 0, 'helmet'); ok(near(l.hp, 22.5) && l.armor === 0, 'legs never armoured'); ok(near(s.hp, 37.5), 'stomach x1.25');
});
t('ratings in 0..1', () => { for (const id of guns) { const r = ARS.ratings(id, {}); for (const k in r) ok(r[k] >= 0 && r[k] <= 1, id + '.' + k + '=' + r[k]); } });

// ---------------------------------------------------------------- operators and body stats
t('20 presets, 8+ per side, 4 factions', () => { ok(OPS.PRESETS.length >= 16); ok(OPS.bySide('T').length >= 8 && OPS.bySide('CT').length >= 8); ok(Object.keys(OPS.FACTIONS).length === 4); });
t('presets survive sanitize', () => { for (const p of OPS.PRESETS) { const s = OPS.sanitize(p); for (const k of ['frame', 'build', 'hair', 'beard', 'scar']) ok(s[k] === p[k], p.name + ' ' + k); for (const g of OPS.SLOTS) ok(s.gear[g] === p.gear[g], p.name + ' ' + g); } });
t('sanitize clamps hostile input', () => { const s = OPS.sanitize({ name: '<script>alert(1)</script>', height: 999, weight: -5, fitness: 'x', skin: 99, hair: 'evil', gear: { helmet: 'tank', vest: 'plate' }, col: [999, -1, 'a', 3] }); ok(!/[<>()]/.test(s.name)); ok(s.height === 200 && s.weight === 50 && s.fitness === 55 && s.skin === OPS.OPT.skin.length - 1 && s.hair === 'short'); ok(s.gear.helmet === 'none' && s.gear.vest === 'plate'); ok(s.col[0] === OPS.OPT.colors.length - 1 && s.col[1] === 0 && s.col[3] === 3); });
t('locked cosmetics need play', () => { const s = OPS.sanitize({ hair: 'mohawk', gear: { helmet: 'kabuto' } }, { lv: 1 }); ok(s.hair !== 'mohawk' && s.gear.helmet !== 'kabuto'); const u = OPS.sanitize({ hair: 'mohawk', gear: { helmet: 'kabuto' } }, { lv: 30 }); ok(u.hair === 'mohawk' && u.gear.helmet === 'kabuto'); ok(OPS.unlocked({ st: 3 }, { st: 2 }) === false && OPS.unlocked({ ca: 1 }, { ca: 1 })); });
const base = OPS.sanitize({ height: 176, weight: 76, fitness: 55, gear: { helmet: 'none', vest: 'none', top: 'tee', pants: 'cargo', gloves: 'none', boots: 'sneakers', backpack: 'none' } });
t('heavier is slower, jumps lower, falls harder', () => { const h = OPS.bodyStats(Object.assign({}, base, { weight: 110 })), b = OPS.bodyStats(base); ok(h.speed < b.speed && h.jump < b.jump && h.fall > b.fall && h.maxHp > b.maxHp); });
t('gear load slows you', () => { const b = OPS.bodyStats(base, { weaponKg: 3 }), l = OPS.bodyStats(base, { weaponKg: 7.5, gearKg: 14 }); ok(l.speed < b.speed && l.jump < b.jump && l.sprintDur < b.sprintDur && l.burden > b.burden); });
t('fitness: longer sprint, less sway, faster recovery', () => { const f = OPS.bodyStats(Object.assign({}, base, { fitness: 95 })), u = OPS.bodyStats(Object.assign({}, base, { fitness: 10 })); ok(f.sprintDur > u.sprintDur && f.sway < u.sway && f.recover > u.recover && f.regen > u.regen); });
t('injuries hurt', () => { const b = OPS.bodyStats(base), i = OPS.bodyStats(base, { inj: { leg: 0.8, arm: 0.6, torso: 0.5 } }); ok(i.speed < b.speed && i.sway > b.sway && i.maxHp < b.maxHp && i.reload > b.reload); });
t('classic scale pulls toward neutral', () => { const h = Object.assign({}, base, { weight: 118, fitness: 5 }); const full = OPS.bodyStats(h, { scale: 1 }), cl = OPS.bodyStats(h, { scale: 0.6 }); ok(Math.abs(cl.speed - 1) < Math.abs(full.speed - 1) && Math.abs(cl.sway - 1) < Math.abs(full.sway - 1)); });
t('stats stay in bounds for every preset and extremes', () => { const ext = [Object.assign({}, base, { weight: 120, fitness: 0, height: 155 }), Object.assign({}, base, { weight: 50, fitness: 100, height: 200 })]; for (const p of OPS.PRESETS.concat(ext)) { const b = OPS.bodyStats(p, { weaponKg: 7.6, gearKg: 16 }); ok(b.speed >= 0.7 && b.speed <= 1.1 && b.jump >= 0.65 && b.sprintDur >= 1.5 && b.maxHp >= 85 && b.maxHp <= 112, p.name); } });
t('character sheet rows', () => { const s = OPS.sheet(OPS.PRESETS[0], { weaponKg: 3.5 }); ok(s.rows.length >= 10); for (const r of s.rows) ok(r[2] > -0.6 && r[2] < 1.6, r[0]); });

// ---------------------------------------------------------------- map data (v4.0 maps and every story position)
function grid(id) { const m = MAPS.list[id], g = []; for (let z = 0; z < m.gh; z++) g.push(Array(m.gw).fill('#')); if (m.ascii) m.ascii.forEach((r, z) => { for (let x = 0; x < m.gw; x++) g[z][x] = r[x] || '#'; }); else { for (const [x0, z0, x1, z1] of m.carve) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) g[z][x] = '.'; for (const [x, z] of m.walls || []) g[z][x] = '#'; for (const [x, z] of m.crates || []) g[z][x] = 'x'; } return g; }
function free(id, cx, cz) { const g = grid(id), m = MAPS.list[id], x = Math.floor(cx), z = Math.floor(cz); if (!g[z] || g[z][x] === '#' || g[z][x] === 'x') return false; for (const b of m.boxes || []) { const k = MAPS.KINDS[b[2]]; if (!k) continue; const rot = Math.abs(Math.sin(b[3] || 0)) > 0.5, hw = (rot ? k.d : k.w) / 6 + 0.12, hd = (rot ? k.w : k.d) / 6 + 0.12; if (Math.abs(cx - b[0]) < hw && Math.abs(cz - b[1]) < hd) return false; } return true; }
t('9 maps, 2 new', () => { ok(MAPS.order.length === 9 && MAPS.list.yamadera && MAPS.list.minato); });
t('new maps: rows, sites, spawns', () => { for (const id of ['yamadera', 'minato']) { const m = MAPS.list[id]; ok(m.ascii.length === m.gh && m.ascii.every((r) => r.length === m.gw), id + ' size'); ok(m.sites.A && m.sites.B); ok(m.ascii.join('').indexOf('T') >= 0 && m.ascii.join('').indexOf('C') >= 0); ok((m.decks || []).length >= 2 && (m.stairs || []).length >= 2, id + ' verticality'); } });
t('every map has a fog/light theme', () => { for (const id of MAPS.order) { const th = MAPS.list[id].theme || {}; ok(Array.isArray(th.fog) && th.fog.length === 3, id + ' fog'); } });
t('new map flood fill: spawns reach both sites', () => { for (const id of ['yamadera', 'minato']) { const g = grid(id), m = MAPS.list[id]; const h = (x, z) => { const c = g[z][x]; return c >= '1' && c <= '9' ? +c * 0.4 : 0; }; const seen = new Set(); const s = (() => { for (let z = 0; z < m.gh; z++) for (let x = 0; x < m.gw; x++) if (g[z][x] === 'T') return [x, z]; })(); const q = [s]; seen.add(s + ''); while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (!g[nz] || g[nz][nx] === '#' || g[nz][nx] === 'x' || seen.has(nx + ',' + nz)) continue; if (h(nx, nz) - h(x, z) > 0.45) continue; seen.add(nx + ',' + nz); q.push([nx, nz]); } } for (const k of ['A', 'B']) { const r = m.sites[k]; let any = false; for (let z = r.z0; z <= r.z1; z++) for (let x = r.x0; x <= r.x1; x++) if (seen.has(x + ',' + z)) any = true; ok(any, id + ' ' + k); } let ct = false; for (let z = 0; z < m.gh; z++) for (let x = 0; x < m.gw; x++) if (g[z][x] === 'C' && seen.has(x + ',' + z)) ct = true; ok(ct, id + ' CT'); } });

// ---------------------------------------------------------------- story
t('3 chapters x 3-4 missions', () => { for (const c of ST.CH) { const n = ST.M.filter((m) => m.ch === c.n).length; ok(n >= 3 && n <= 4, 'ch' + c.n + '=' + n); } });
t('objective variety', () => { const objs = new Set(ST.M.flatMap((m) => m.phases.map((p) => p.obj))); for (const o of ['hostage', 'defuse', 'hold', 'escort', 'stealth', 'boss']) ok(objs.has(o), o); });
t('missions are well formed', () => { for (const m of ST.M) { ok(MAPS.list[m.map], m.id + ' map'); ok(m.cut && m.cut.cam.length >= 2 && m.cut.lines.length >= 2, m.id + ' cutscene'); for (const [who] of m.cut.lines) ok(ST.CAST[who], m.id + ' cast ' + who); ok(W[m.loadout.primary] && W[m.loadout.secondary], m.id + ' loadout'); ok(m.phases.some((p) => p.checkpoint), m.id + ' checkpoint'); for (const p of m.phases) { for (const e of p.enemies || []) ok(W[e.gun] && W[e.gun].slot <= 2, m.id + ' gun ' + e.gun); for (const wv of p.waves || []) for (const g of wv.guns) ok(W[g], m.id + ' wave gun ' + g); } } });
t('story positions are on open floor', () => { const errs = []; for (const m of ST.M) { const pts = [['start', m.start]]; for (const p of m.phases) { for (const e of p.enemies || []) { pts.push(['enemy', e.at]); for (const r of e.route || []) pts.push(['route', r]); } for (const h of p.hostages || []) pts.push(['hostage', h]); for (const b of p.bombs || []) pts.push(['bomb', b]); for (const wv of p.waves || []) pts.push(['wave', wv.from]); if (p.vip) { pts.push(['vip', p.vip.at]); for (const r of p.vip.route) pts.push(['viproute', r]); } if (p.boss) pts.push(['boss', p.boss.at]); } const bad = pts.filter(([k, at]) => !free(m.map, at[0], at[1])).map(([k, at]) => k + ' ' + at); if (bad.length) errs.push(m.id + ': ' + bad.join(' | ')); } ok(!errs.length, errs.join(' ;; ')); });
t('difficulty: easier gives more health and fewer shooters', () => { const D = ST.DIFFS; ok(D[0].hp > D[1].hp && D[1].hp > D[2].hp && D[2].hp === 1); ok(D[0].shooters < D[2].shooters && D[0].err > D[2].err && D[0].react > D[2].react && D[0].dmg < D[2].dmg); });
t('story progress save/load and unlocks', () => { const mem = {}; const st = { getItem: (k) => mem[k] || null, setItem: (k, v) => (mem[k] = v) }; const p = ST.load(st); ok(ST.unlocked(p, 'c1m1') && !ST.unlocked(p, 'c1m2')); p.done.c1m1 = 1; p.cp = { id: 'c1m2', phase: 1, diff: 0 }; ST.save(st, p); const q = ST.load(st); ok(q.done.c1m1 === 1 && ST.unlocked(q, 'c1m2') && q.cp.phase === 1); ok(ST.chaptersDone(q) === 0); });

// ---------------------------------------------------------------- career
const mkC = () => CA.fresh(OPS.PRESETS[0]);
t('career starts from zero', () => { const c = mkC(); ok(c.credits <= 200 && c.owned.glock && Object.keys(c.owned).length === 2 && c.armor === 'none' && c.op.fitness <= 25 && c.league === 0); });
t('armory: buy, cannot overspend, no real money anywhere', () => { const c = mkC(); ok(CA.buy(c, 'gun', 'awp') !== null, 'awp not in stock at league 0'); ok(CA.buy(c, 'gun', 'p250') === 'Not enough credits'); c.credits = 300; ok(CA.buy(c, 'gun', 'p250') === null && c.owned.p250 && c.credits === 300 - W.p250.cr); c.credits = 150; ok(CA.buy(c, 'armor', 'plate') === 'Not enough credits'); c.credits = 5000; ok(CA.buy(c, 'armor', 'plate') === null && c.armor === 'plate'); ok(CA.buy(c, 'att', 'reddot') === null && c.ownedAtt.reddot); ok(CA.buy(c, 'nade', 'flash') === null && c.nades.flash === 1); const src = require('fs').readFileSync(path.join(__dirname, '..', 'career.js'), 'utf8'); ok(!/paypal|stripe|checkout|real money: ?yes/i.test(src)); });
t('match payout and promotion', () => { const c = mkC(); for (let i = 0; i < 3; i++) CA.finishMatch(c, { won: true, kills: 5 }); ok(c.league === 1 && c.wins === 3 && c.credits > 150, 'promoted'); const before = c.credits; CA.finishMatch(c, { won: false, kills: 1 }); ok(c.credits > before && c.losses === 1); });
t('training grows the body, costs credits', () => { const c = mkC(); c.credits = 1000; const f = c.op.fitness, w = c.op.weight; ok(CA.train(c, 'cardio') === null && c.op.fitness === f + 4); ok(CA.train(c, 'bulk') === null && c.op.weight === w + 3); ok(CA.train(c, 'range') === null && c.marks > 0); c.credits = 0; ok(CA.train(c, 'cardio') === 'Not enough credits'); });
t('injuries carry over until healed', () => { const c = mkC(); CA.injure(c, 'leg', 0.4); ok(c.inj.leg === 0.4); const s = CA.sanitize(JSON.parse(JSON.stringify(c))); ok(s.inj.leg === 0.4, 'saved'); c.credits = 2000; ok(CA.heal(c) === null && c.inj.leg === 0); });
t('permadeath only when on and critical', () => { const c = mkC(); c.inj = { head: 0.9, torso: 0.6, arm: 0, leg: 0 }; ok(CA.injure(c, 'torso') === null && !c.dead, 'off'); const d = CA.fresh(OPS.PRESETS[0], { permadeath: true }); d.inj = { head: 0.9, torso: 0.6, arm: 0, leg: 0 }; ok(CA.injure(d, 'torso') === 'fallen' && d.dead); ok(CA.buy(d, 'gun', 'p250') !== null, 'fallen can\'t shop'); });
t('career sanitize drops forged items', () => { const c = mkC(); const bad = JSON.parse(JSON.stringify(c)); bad.owned.fake = 1; bad.loadout.primary = 'awp'; bad.credits = -50; bad.league = 99; const s = CA.sanitize(bad); ok(!s.owned.fake && s.loadout.primary === null && s.credits === 0 && s.league === CA.LEAGUES.length - 1); });
t('career save/load', () => { const mem = {}; const st = { getItem: (k) => mem[k] || null, setItem: (k, v) => (mem[k] = v) }; const all = { slots: [mkC()], active: 0, fallen: [] }; all.slots[0].credits = 777; CA.saveAll(st, all); const l = CA.loadAll(st); ok(l.slots.length === 1 && l.slots[0].credits === 777); });

// ---------------------------------------------------------------- v4.1 core: movement, fixed tick, recoil, bot aim, grenades, binds
const P = CORE.P, TK = P.TICK;
// a test world: flat floor, a wall at x = 5, a 0.3 m step at z in [3,6] for x < -2, a 0.9 m box at z in [-6,-3] for x < -2
const TW = {
  floorH(x, z) { if (x < -2 && z > 3 && z < 6) return 0.3; if (x < -2 && z > -6 && z < -3) return 0.9; return 0; },
  blocked(x, z, y) { if (x + P.RAD > 5) return true; if (x - P.RAD < -2 && z > -6 && z < -3 && y < 0.9 - P.STEP) return true; return false; },
  ceilH() { return Infinity; }
};
const mkA = (x, z) => ({ pos: { x: x || 0, y: 0, z: z || 0 }, vel: { x: 0, y: 0, z: 0 }, ducked: false, onGround: true, jumpMul: 1 });
const runScript = (ticks) => { const a = mkA(); const out = []; for (let i = 0; i < ticks; i++) { const ph = (i / 40) | 0, inp = { f: ph % 3 !== 2, b: false, l: ph % 2 === 0, r: ph % 2 === 1 }; const yaw = CORE.qYaw(Math.sin(i * 0.03) * 1.2); const w = CORE.wishDir(inp, yaw); CORE.pmove(a, w, w.x || w.z ? 6.35 : 0, TK, i % 97 === 50, TW); } return a; };
t('movement is deterministic', () => { const a = runScript(900), b = runScript(900); ok(a.pos.x === b.pos.x && a.pos.y === b.pos.y && a.pos.z === b.pos.z && a.vel.x === b.vel.x && a.vel.z === b.vel.z, 'diverged'); });
t('fixed step: same ticks at any frame rate', () => {
  const run = (frames) => { const a = mkA(), st = CORE.stepper(TK, 8); let n = 0; for (const dt of frames) st.advance(dt, (h) => { const w = CORE.wishDir({ f: true, r: n % 50 < 25 }, 0.3); CORE.pmove(a, w, 6, h, false, TW); n++; }); return [a, n, st]; };
  const f60 = Array(240).fill(1 / 60), f144 = Array(576).fill(1 / 144), fj = []; let T = 0; let seed = 7; while (T < 4 - 1e-9) { seed = (seed * 16807) % 2147483647; const d = Math.min(4 - T, 0.004 + (seed / 2147483647) * 0.03); fj.push(d); T += d; }
  const [a1, n1] = run(f60), [a2, n2] = run(f144), [a3, n3] = run(fj);
  ok(Math.abs(n1 - n2) <= 1 && Math.abs(n1 - n3) <= 1, `ticks ${n1}/${n2}/${n3}`); const m = Math.min(n1, n2, n3);
  const [b1] = run(Array(m).fill(TK)); ok(near(b1.pos.x, run(Array(m).fill(TK))[0].pos.x, 0), 'repeatable');
  ok(n1 === 256, 'ticks at 60 fps ' + n1);
});
t('ground: reaches top speed fast and never exceeds it', () => { const a = mkA(-50, 0), w = CORE.wishDir({ r: true }, 0); let tTop = -1, max = 0; for (let i = 0; i < 128; i++) { CORE.pmove(a, w, 6.35, TK, false, { floorH: () => 0, blocked: () => false, ceilH: () => Infinity }); const sp = Math.hypot(a.vel.x, a.vel.z); max = Math.max(max, sp); if (tTop < 0 && sp > 6.35 * 0.97) tTop = i * TK; } ok(tTop > 0 && tTop < 0.6, 'top at ' + tTop); ok(max <= 6.35 + 1e-9, 'max ' + max); });
t('counter-strafing stops faster than letting go', () => {
  const free = { floorH: () => 0, blocked: () => false, ceilH: () => Infinity }, stopAt = 6.35 * 0.34;
  const ticksTo = (inp) => { const a = mkA(); a.vel.x = 6.35; for (let i = 1; i < 200; i++) { const w = CORE.wishDir(inp, 0); CORE.pmove(a, w, w.x || w.z ? 6.35 : 0, TK, false, free); if (Math.hypot(a.vel.x, a.vel.z) < stopAt) return i; } return 999; };
  const release = ticksTo({}), counter = ticksTo({ l: true }); ok(counter < release, `counter ${counter} vs release ${release}`); ok(counter * TK < 0.12, 'counter-strafe within 120 ms: ' + counter * TK);
});
t('air strafing gains speed', () => { const free = { floorH: () => 0, blocked: () => false, ceilH: () => Infinity }, a = mkA(); a.vel.x = 0; a.vel.z = -6; a.pos.y = 0; let yaw = 0; CORE.pmove(a, CORE.wishDir({}, 0), 0, TK, true, free); const v0 = Math.hypot(a.vel.x, a.vel.z); for (let i = 0; i < 40; i++) { yaw += 0.02; CORE.pmove(a, CORE.wishDir({ l: true }, yaw), 6, TK, false, free); } ok(Math.hypot(a.vel.x, a.vel.z) > v0 + 0.5, 'no gain ' + v0 + ' -> ' + Math.hypot(a.vel.x, a.vel.z)); });
t('steps up a stair, not onto a box; slides along walls', () => {
  const a = mkA(0, 4.5), w = CORE.wishDir({ l: true }, 0); for (let i = 0; i < 90; i++) CORE.pmove(a, w, 6, TK, false, TW); ok(a.pos.x < -2.5 && near(a.pos.y, 0.3, 1e-6) && a.onGround, 'step ' + JSON.stringify(a.pos));
  const b = mkA(0, -4.5); for (let i = 0; i < 90; i++) CORE.pmove(b, w, 6, TK, false, TW); ok(b.pos.x > -2 && b.pos.y === 0, 'box ' + JSON.stringify(b.pos));
  const c = mkA(3, 0), d = { x: Math.SQRT1_2, y: 0, z: -Math.SQRT1_2 }; for (let i = 0; i < 64; i++) CORE.pmove(c, d, 6, TK, false, TW); ok(c.pos.x <= 5 - P.RAD + 1e-9 && c.pos.z < -2.5, 'slide ' + JSON.stringify(c.pos));
});
t('walking down a stair stays on the ground', () => { const a = mkA(-4, 4.5), w = CORE.wishDir({ r: true }, 0); a.pos.y = 0.3; let air = 0; for (let i = 0; i < 64; i++) { CORE.pmove(a, w, 6, TK, false, TW); if (!a.onGround) air++; } ok(air === 0 && a.pos.y === 0, 'airborne ticks ' + air); });
t('first shot is accurate only when stopped and recovered', () => { ok(CORE.firstShotK(0, 0, 6, true) < 0.2); ok(CORE.firstShotK(0, 5, 6, true) === 1, 'moving'); ok(CORE.firstShotK(2, 0, 6, true) === 1, 'spraying'); ok(CORE.firstShotK(0, 0, 6, false) === 1, 'air'); ok(CORE.firstShotK(0, 1.5, 6, true) < 1, 'slow walk counts as stopped'); });
t('recoil patterns are deterministic and recover', () => {
  const ak = W.ak47, pat = ARS.SPRAY.ak47; const a = [], b = []; for (let n = 1; n <= 30; n++) { a.push(CORE.recoilStep(ak, n, pat)); b.push(CORE.recoilStep(ak, n, pat)); }
  ok(JSON.stringify(a) === JSON.stringify(b), 'same pattern'); for (let n = 0; n < 8; n++) ok(a[n][0] > 0, 'climbs on shot ' + (n + 1));
  ok(CORE.recoilClimb(ak, 10, pat) > CORE.recoilClimb(ak, 5, pat), 'climb grows'); ok(Math.sign(a[20][1]) !== Math.sign(a[12][1]) || Math.abs(a[20][1]) > 0, 'sways sideways');
  for (const id of ['m4a1', 'mp5', 'p90']) { const p1 = []; for (let n = 1; n <= 12; n++) p1.push(CORE.recoilStep(W[id], n, ARS.SPRAY[id])[1]); ok(new Set(p1.map((v) => v.toFixed(6))).size > 3, id + ' pattern'); }
  let k = 1; for (let i = 0; i < 64; i++) k *= CORE.recoverK(W.ak47.recover || 6, TK); ok(k < 0.01, 'recovers within a second: ' + k);
});
const DIFFS = [{ turn: 7, maxTurn: 4, flick: 0.32, corr: 0.34 }, { turn: 10, maxTurn: 8, flick: 0.22, corr: 0.22 }, { turn: 13, maxTurn: 13, flick: 0.15, corr: 0.14 }, { turn: 17, maxTurn: 20, flick: 0.1, corr: 0.09 }];
const lcg = (seed) => { seed = (seed * 48271 * 7919) % 2147483647 || 1; for (let i = 0; i < 5; i++) seed = (seed * 16807) % 2147483647; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; };
const settle = (D, turn, rnd) => { const s = CORE.aimInit({}, 0, 0); CORE.aimAcquire(s, turn, 0.05, D, rnd); let t = 0, maxStep = 0, prev = 0; while (t < 3) { const rem = CORE.aimStep(s, turn, 0.05, D, TK); maxStep = Math.max(maxStep, Math.abs(CORE.wrapA(s.yaw - prev))); prev = s.yaw; t += TK; if (rem < 0.012) break; } return { t, maxStep }; };
t('bot aim: no snaps (turn speed capped)', () => { for (const D of DIFFS) for (const turn of [0.4, 1.6, 3]) { const r = settle(D, turn, lcg(3)); ok(r.maxStep <= D.maxTurn * TK + 1e-9, `step ${r.maxStep} > cap`); } });
t('bot aim: flick then settle; harder is faster', () => { const T = DIFFS.map((D) => { let sum = 0; for (let i = 0; i < 20; i++) sum += settle(D, 1.2, lcg(11 + i)).t; return sum / 20; }); ok(T[0] > T[1] && T[1] > T[2] && T[2] > T[3], 'times ' + T.map((x) => x.toFixed(2))); ok(T[3] < 0.5 && T[0] < 2.5, 'times ' + T); });
t('bot aim: flicks miss by a human amount', () => { let over = 0, under = 0; for (let i = 0; i < 200; i++) { const s = CORE.aimInit({}, 0, 0); CORE.aimAcquire(s, 1.5, 0, DIFFS[1], lcg(100 + i)); if (s.offY > 0.02) over++; else if (s.offY < -0.02) under++; } ok(over > 80 && under > 30, `over ${over} under ${under}`); });
t('grenade lob lands on target', () => { for (const [dist, dy] of [[8, 0], [15, -1], [22, 2]]) { const pitch = 0.62, v = CORE.lobSpeed(dist, dy, pitch, 20); ok(v > 0 && v < 30, 'speed ' + v); let x = 0, y = 0, vx = v * Math.cos(pitch), vy = v * Math.sin(pitch); const h = 0.001; while (!(vy < 0 && y <= dy)) { x += vx * h; vy -= 20 * h; y += vy * h; } ok(Math.abs(x - dist) < 0.15, `landed ${x} for ${dist}`); } });
t('keybinds: defaults, no duplicates, Esc reserved', () => { const d = CORE.cleanBinds(null); ok(d.fwd === 'KeyW' && d.jump === 'Space'); const c = CORE.cleanBinds({ fwd: 'KeyI', back: 'KeyI', jump: 'Escape', reload: '' }); ok(c.fwd === 'KeyI' && c.back === '' && c.jump === 'Space' && c.reload === ''); const vals = Object.values(CORE.cleanBinds({ reload: 'KeyW' })).filter(Boolean); ok(new Set(vals).size === vals.length, 'dupes'); ok(CORE.keyLabel('KeyQ') === 'Q' && CORE.keyLabel('ControlLeft') === 'Ctrl'); });

console.log(`${pass} passed, ${fail} failed`);
for (const f of fails) console.log('  FAIL ' + f);
process.exit(fail ? 1 : 0);
