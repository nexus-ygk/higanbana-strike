// Higanbana Strike v4.0: career mode, from back-alley scraps to the pro tour. Start with a cheap pistol, no armour and a weak body,
// win matches for credits, buy guns, attachments and armour at the armory, train your body, heal injuries, climb four leagues.
// Credits here are a fake in-game currency earned by playing: they can't be bought, and nothing is ever cashed out (same rule as
// every Higanbana game). Pure data and rules (Node tests load it); game.js runs the matches and the menus.
(function () {
'use strict';
const ARS = (typeof window !== 'undefined' && window.HGBArsenal) || null;
const OPS = (typeof window !== 'undefined' && window.HGBOps) || null;
// leagues: who you fight (bot tier, team size), what the matches look like, what a win pays, how many wins move you up
const LEAGUES = [
  { id: 'alley', name: 'Back-Alley Scraps', mode: 'dm', size: 2, diff: 0, maps: ['ofisu', 'akamachi', 'tetsudo'], target: 15, minutes: 4, win: 220, loss: 60, kill: 15, promote: 3, botMoney: 0, botGuns: ['glock', 'p250', 'nambu', 'mac10', 'sawedoff'] },
  { id: 'local', name: 'Local League', mode: 'dm', size: 3, diff: 1, maps: ['higanbana', 'kurogane', 'yamadera', 'minato'], target: 25, minutes: 5, win: 420, loss: 110, kill: 20, promote: 4, botMoney: 1, botGuns: ['mp9', 'mac10', 'ump45', 'galil', 'famas', 'pump', 'deagle'] },
  { id: 'regional', name: 'Regional Circuit', mode: 'bomb', size: 4, diff: 2, maps: ['dustline', 'mirador', 'akamachi', 'yamadera', 'minato'], target: 5, win: 800, loss: 220, kill: 30, promote: 4, botMoney: 2, botGuns: null },
  { id: 'pro', name: 'Pro Tour', mode: 'bomb', size: 5, diff: 3, maps: ['dustline', 'mirador', 'kurogane', 'tetsudo', 'yamadera', 'minato', 'higanbana'], target: 8, win: 1500, loss: 400, kill: 45, promote: 99, botMoney: 3, botGuns: null }
];
// armour, helmets and consumables sold at the armory (credits). Guns and attachments take their prices from the arsenal.
const ARMOR = [
  { id: 'none', name: 'No armour', cr: 0, armor: 0, kg: 0 }, { id: 'soft', name: 'Soft kevlar', cr: 450, armor: 50, kg: 2.2 },
  { id: 'plate', name: 'Plate carrier', cr: 1100, armor: 100, kg: 5.0 }, { id: 'heavy', name: 'Heavy assault armour', cr: 2600, armor: 150, kg: 9.5, league: 2 }
];
const HELMETS = [{ id: 'none', name: 'No helmet', cr: 0 }, { id: 'fast', name: 'FAST helmet', cr: 350 }, { id: 'mich', name: 'MICH helmet', cr: 500, league: 1 }];
const ATT_PRICE = { sight: 250, muzzle: 300, grip: 200, mag: 220 };
const attPrice = (aid) => { const a = ARS && ARS.ATT[aid]; if (!a) return 0; return Math.round((ATT_PRICE[a.slot] || 250) * (aid === 'acog' || aid === 'scope6' ? 2 : aid === 'drum' || aid === 'supp' ? 1.6 : 1)); };
// training sessions: cost credits and a "day"; small, capped gains. Weight: put on muscle or cut.
const TRAIN = [
  { id: 'cardio', name: 'Cardio', cr: 120, desc: 'Fitness +4 (sprint longer, steadier aim)', apply: (c) => { c.op.fitness = Math.min(100, c.op.fitness + 4); } },
  { id: 'range', name: 'Shooting range', cr: 150, desc: 'Marksmanship +5% (less sway, faster recoil recovery)', apply: (c) => { c.marks = Math.min(1, +(c.marks + 0.05).toFixed(2)); } },
  { id: 'bulk', name: 'Strength and bulk', cr: 140, desc: 'Weight +3 kg, fitness +1 (carry more, more health, slower)', apply: (c) => { c.op.weight = Math.min(120, c.op.weight + 3); c.op.fitness = Math.min(100, c.op.fitness + 1); } },
  { id: 'cut', name: 'Cut weight', cr: 140, desc: 'Weight -3 kg (faster and lighter, less health)', apply: (c) => { c.op.weight = Math.max(50, c.op.weight - 3); } }
];
const INJ = ['head', 'torso', 'arm', 'leg'];
const SKEY = 'hgb_strike_career_v4';
// a fresh career: zero everything. A cheap pistol, the knife, no armour, a weak and unfit body (whatever the operator looked like).
function fresh(op, opts) {
  const base = OPS ? OPS.sanitize(op || {}) : Object.assign({ fitness: 55, weight: 76, height: 176 }, op || {});
  base.fitness = Math.min(base.fitness, 25); base.weight = Math.max(55, Math.min(base.weight, 90));
  return { v: 1, op: base, credits: 150, league: 0, wins: 0, losses: 0, lwins: 0, matches: 0, kills: 0, deaths: 0, day: 1, marks: 0,
    owned: { glock: 1, knife: 1 }, att: {}, ownedAtt: {}, armor: 'none', helmet: 'none', ownedArmor: { none: 1 }, ownedHelmet: { none: 1 },
    nades: { he: 0, flash: 0, smoke: 0, molotov: 0 }, loadout: { primary: null, secondary: 'glock', melee: 'knife' },
    inj: { head: 0, torso: 0, arm: 0, leg: 0 }, permadeath: !!(opts && opts.permadeath), dead: false, best: 0, log: [] };
}
function clampNum(v, lo, hi, d) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }
function sanitize(c) {
  if (!c || typeof c !== 'object') return null; const f = fresh(c.op, { permadeath: c.permadeath });
  f.op = OPS ? OPS.sanitize(c.op || {}) : f.op;
  for (const k of ['credits', 'wins', 'losses', 'lwins', 'matches', 'kills', 'deaths', 'day', 'best']) f[k] = Math.max(0, Math.round(clampNum(c[k], 0, 1e9, f[k])));
  f.league = Math.round(clampNum(c.league, 0, LEAGUES.length - 1, 0)); f.marks = clampNum(c.marks, 0, 1, 0); f.dead = !!c.dead;
  const W = ARS ? ARS.W : {};
  if (c.owned && typeof c.owned === 'object') { f.owned = {}; for (const k in c.owned) if (W[k] && W[k].slot <= 3) f.owned[k] = 1; f.owned.glock = 1; f.owned.knife = 1; }
  if (c.ownedAtt && typeof c.ownedAtt === 'object') for (const k in c.ownedAtt) if (ARS && ARS.ATT[k]) f.ownedAtt[k] = 1;
  if (c.att && typeof c.att === 'object') for (const w in c.att) if (f.owned[w] && ARS) { const a = ARS.clean(w, c.att[w]); for (const s in a) if (!f.ownedAtt[a[s]]) delete a[s]; f.att[w] = a; }
  if (c.ownedArmor) for (const k in c.ownedArmor) if (ARMOR.some((a) => a.id === k)) f.ownedArmor[k] = 1;
  if (c.ownedHelmet) for (const k in c.ownedHelmet) if (HELMETS.some((a) => a.id === k)) f.ownedHelmet[k] = 1;
  f.armor = f.ownedArmor[c.armor] ? c.armor : 'none'; f.helmet = f.ownedHelmet[c.helmet] ? c.helmet : 'none';
  if (c.nades) for (const k of ['he', 'flash', 'smoke', 'molotov']) f.nades[k] = Math.max(0, Math.min(9, c.nades[k] | 0));
  const lo = c.loadout || {};
  f.loadout.primary = lo.primary && f.owned[lo.primary] && W[lo.primary] && W[lo.primary].slot === 1 ? lo.primary : null;
  f.loadout.secondary = lo.secondary && f.owned[lo.secondary] && W[lo.secondary] && W[lo.secondary].slot === 2 ? lo.secondary : 'glock';
  f.loadout.melee = lo.melee && f.owned[lo.melee] && W[lo.melee] && W[lo.melee].slot === 3 ? lo.melee : 'knife';
  if (c.inj) for (const k of INJ) f.inj[k] = clampNum(c.inj[k], 0, 1, 0);
  if (Array.isArray(c.log)) f.log = c.log.filter((l) => typeof l === 'string').slice(0, 30).map((l) => l.slice(0, 120));
  return f;
}
function loadAll(storage) { const out = { slots: [], active: 0, fallen: [] }; try { const s = JSON.parse(storage.getItem(SKEY) || 'null'); if (s && typeof s === 'object') { if (Array.isArray(s.slots)) out.slots = s.slots.map(sanitize).filter(Boolean).slice(0, 4); out.active = Math.max(0, Math.min(out.slots.length - 1, s.active | 0)); if (Array.isArray(s.fallen)) out.fallen = s.fallen.slice(0, 20).map((f) => ({ name: String(f.name || '').slice(0, 20), league: f.league | 0, wins: f.wins | 0, day: f.day | 0 })); } } catch (e) { /* no storage */ } return out; }
function saveAll(storage, all) { try { storage.setItem(SKEY, JSON.stringify(all)); } catch (e) { /* sandboxed */ } }
function priceOf(kind, id) { if (kind === 'gun') return ARS && ARS.W[id] ? ARS.W[id].cr || 0 : 0; if (kind === 'att') return attPrice(id); if (kind === 'armor') return (ARMOR.find((a) => a.id === id) || {}).cr || 0; if (kind === 'helmet') return (HELMETS.find((a) => a.id === id) || {}).cr || 0; if (kind === 'nade') return ARS && ARS.W[id] ? ARS.W[id].cr || 0 : 0; return 0; }
// what the armory sells at this league (better gear opens up as you climb)
function stockFor(c) {
  const W = ARS ? ARS.W : {}, tier = (id) => { const p = W[id].cr || 0; return p <= 1300 ? 0 : p <= 2500 ? 1 : p <= 3600 ? 2 : 3; };
  const guns = ARS ? ARS.CATS.filter((k) => k.id !== 'nade').flatMap((k) => k.ids).filter((id) => tier(id) <= c.league + 1) : [];
  return { guns, armor: ARMOR.filter((a) => (a.league || 0) <= c.league), helmets: HELMETS.filter((h) => (h.league || 0) <= c.league), nades: ARS ? ARS.NADES : [] };
}
// buy something: returns an error string or null. Never takes real money; only the career's own credits.
function buy(c, kind, id) {
  if (c.dead) return 'This operator has fallen';
  const p = priceOf(kind, id); if (c.credits < p) return 'Not enough credits';
  const W = ARS ? ARS.W : {};
  if (kind === 'gun') { if (!W[id] || W[id].slot > 3) return 'Unknown'; if (c.owned[id]) return 'Already owned'; if (stockFor(c).guns.indexOf(id) < 0) return 'Not sold in this league yet'; c.owned[id] = 1; const s = W[id].slot; if (s === 1 && !c.loadout.primary) c.loadout.primary = id; }
  else if (kind === 'att') { if (!ARS || !ARS.ATT[id]) return 'Unknown'; if (c.ownedAtt[id]) return 'Already owned'; c.ownedAtt[id] = 1; }
  else if (kind === 'armor') { const a = ARMOR.find((x) => x.id === id); if (!a || (a.league || 0) > c.league) return 'Not sold yet'; if (c.ownedArmor[id]) return 'Already owned'; c.ownedArmor[id] = 1; c.armor = id; }
  else if (kind === 'helmet') { const h = HELMETS.find((x) => x.id === id); if (!h || (h.league || 0) > c.league) return 'Not sold yet'; if (c.ownedHelmet[id]) return 'Already owned'; c.ownedHelmet[id] = 1; c.helmet = id; }
  else if (kind === 'nade') { if (ARS && ARS.NADES.indexOf(id) < 0) return 'Unknown'; if ((c.nades[id] || 0) >= 3) return 'You can carry 3'; c.nades[id] = (c.nades[id] || 0) + 1; }
  else return 'Unknown';
  c.credits -= p; return null;
}
// sell back a gun for 40% (never the starter pistol or the knife)
function sell(c, id) { const W = ARS ? ARS.W : {}; if (!c.owned[id] || id === 'glock' || id === 'knife') return 'Can\'t sell that'; delete c.owned[id]; delete c.att[id]; for (const k in c.loadout) if (c.loadout[k] === id) c.loadout[k] = k === 'secondary' ? 'glock' : k === 'melee' ? 'knife' : null; c.credits += Math.round((W[id].cr || 0) * 0.4); return null; }
function train(c, id) { if (c.dead) return 'This operator has fallen'; const t = TRAIN.find((x) => x.id === id); if (!t) return 'Unknown'; if (c.credits < t.cr) return 'Not enough credits'; c.credits -= t.cr; t.apply(c); c.day++; healTime(c, 0.06); return null; }
const injTotal = (c) => INJ.reduce((n, k) => n + c.inj[k], 0);
// the physician: heal everything for credits (price scales with how hurt you are), or rest a day (small natural healing)
function healCost(c) { return Math.round(injTotal(c) * 420); }
function heal(c) { const p = healCost(c); if (p <= 0) return 'Not injured'; if (c.credits < p) return 'Not enough credits'; c.credits -= p; for (const k of INJ) c.inj[k] = 0; c.day++; return null; }
function healTime(c, amt) { for (const k of INJ) c.inj[k] = Math.max(0, +(c.inj[k] - amt).toFixed(3)); }
function rest(c) { c.day++; healTime(c, 0.15); }
// critical: permadeath risk. Being killed again while critical, with permadeath on, ends the career.
const critical = (c) => injTotal(c) >= 1.4 || c.inj.head >= 0.8 || c.inj.torso >= 0.9;
// a death in a match leaves an injury where the killing blow landed (zone from the hit). Returns 'fallen' when permadeath takes them.
function injure(c, zone, severity) {
  const k = zone === 'head' ? 'head' : zone === 'leg' ? 'leg' : zone === 'arm' ? 'arm' : 'torso';
  const wasCrit = critical(c);
  c.inj[k] = Math.min(1, +(c.inj[k] + (severity == null ? 0.18 : severity)).toFixed(3));
  if (c.permadeath && wasCrit) { c.dead = true; return 'fallen'; }
  return null;
}
// pay out a finished match. res: { won, kills, deaths, draw }. Returns a summary for the end screen.
function finishMatch(c, res) {
  const L = LEAGUES[c.league];
  const pay = (res.won ? L.win : res.draw ? Math.round((L.win + L.loss) / 2) : L.loss) + L.kill * Math.max(0, res.kills | 0);
  c.credits += pay; c.matches++; c.kills += res.kills | 0; c.deaths += res.deaths | 0; c.day++;
  const out = { pay, promoted: false, gains: [] };
  if (res.won) { c.wins++; c.lwins++; if (c.op.fitness < 100) { c.op.fitness = Math.min(100, c.op.fitness + 1); out.gains.push('Fitness +1'); } if (c.marks < 1 && (res.kills | 0) >= 3) { c.marks = Math.min(1, +(c.marks + 0.02).toFixed(2)); out.gains.push('Marksmanship +2%'); } }
  else c.losses++;
  if (res.won && c.lwins >= L.promote && c.league < LEAGUES.length - 1) { c.league++; c.lwins = 0; out.promoted = true; c.best = Math.max(c.best, c.league); }
  healTime(c, 0.04);
  c.log.unshift(`Day ${c.day}: ${res.won ? 'won' : res.draw ? 'drew' : 'lost'} in the ${L.name}, ${res.kills | 0} kills, +${pay} cr${out.promoted ? ', promoted' : ''}`); c.log.length = Math.min(c.log.length, 30);
  return out;
}
// the loadout this operator carries into a match (only owned items)
function kit(c) {
  const a = ARMOR.find((x) => x.id === c.armor) || ARMOR[0];
  return { primary: c.loadout.primary, secondary: c.loadout.secondary, melee: c.loadout.melee, att: c.att, armor: a.armor, helmet: c.helmet !== 'none', nades: Object.assign({}, c.nades), armorKg: a.kg + (c.helmet !== 'none' ? 1.2 : 0) };
}
window.HGBCareer = { LEAGUES, ARMOR, HELMETS, TRAIN, INJ, SKEY, fresh, sanitize, loadAll, saveAll, priceOf, attPrice, stockFor, buy, sell, train, heal, healCost, rest, injure, critical, injTotal, finishMatch, kit };
if (typeof module !== 'undefined') module.exports = window.HGBCareer;
})();
