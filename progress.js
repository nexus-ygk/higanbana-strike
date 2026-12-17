// Higanbana Strike v3.0: player levels (1-40), XP, the reward track and daily/weekly challenges. Saved in localStorage.
// Pure logic: game.js draws the screens and hands out the rewards (credits, free cases, level-reward skins).
// Exposes window.HGBProgress.
(function () {
'use strict';
const KEY = 'hgb_strike_prog_v30', MAX = 40;
// XP needed to go from level L to L+1
const need = (L) => 400 + 40 * (L - 1);
const TOTAL = []; { let t = 0; for (let L = 1; L <= MAX; L++) { TOTAL[L] = t; t += need(L); } } // TOTAL[L] = xp at the start of level L
const CASE_CYCLE = ['lily', 'kuro', 'side', 'rail'];
// reward for reaching level L (2-40): credits every level, a free case every 3rd level, an exclusive skin every 5th
function reward(L) {
  const r = { level: L, credits: 50 + 10 * L };
  if (L % 3 === 0) r.case = CASE_CYCLE[(L / 3 - 1) % CASE_CYCLE.length];
  const S = window.HGBSkins; const it = S && S.LEVEL_ITEMS && S.LEVEL_ITEMS.find((x) => x.level === L);
  if (it) r.item = { w: it.w, f: it.f, name: it.name };
  return r;
}
// XP per finished match
const XP = { played: 100, win: 150, round: 15, kill: 15, dmKill: 12, hs: 10, plant: 40, defuse: 50, mvp: 75 };
// challenge pools: key = which match stat counts toward it
const DAILY = [
  { id: 'd_hs', text: 'Get 10 headshot kills', key: 'hs', goal: 10, xp: 400 },
  { id: 'd_kills', text: 'Get 25 kills', key: 'kills', goal: 25, xp: 400 },
  { id: 'd_win', text: 'Win 2 matches', key: 'wins', goal: 2, xp: 450 },
  { id: 'd_play', text: 'Finish 3 matches', key: 'matches', goal: 3, xp: 350 },
  { id: 'd_bomb', text: 'Plant or defuse 2 bombs', key: 'bombs', goal: 2, xp: 400 },
  { id: 'd_rounds', text: 'Win 10 rounds in Bomb Defusal', key: 'rounds', goal: 10, xp: 350 },
  { id: 'd_smg', text: 'Get 8 kills with SMGs', key: 'smg', goal: 8, xp: 400 },
  { id: 'd_pistol', text: 'Get 6 pistol kills', key: 'pistol', goal: 6, xp: 400 },
  { id: 'd_dm', text: 'Get 15 kills in Deathmatch', key: 'dmkills', goal: 15, xp: 400 },
  { id: 'd_new', text: 'Get 6 kills with the MAC-10, MP9 or SG 553', key: 'newgun', goal: 6, xp: 450 }
];
const WEEKLY = [
  { id: 'w_hs', text: 'Get 50 headshot kills', key: 'hs', goal: 50, xp: 1500 },
  { id: 'w_kills', text: 'Get 150 kills', key: 'kills', goal: 150, xp: 1500 },
  { id: 'w_win', text: 'Win 8 matches', key: 'wins', goal: 8, xp: 1800 },
  { id: 'w_mvp', text: 'Be MVP 4 times', key: 'mvp', goal: 4, xp: 1500 },
  { id: 'w_awp', text: 'Get 15 AWP kills', key: 'awp', goal: 15, xp: 1400 },
  { id: 'w_knife', text: 'Get 3 knife kills', key: 'knife', goal: 3, xp: 1600 },
  { id: 'w_maps', text: 'Finish a match on 3 different maps', key: 'maps', goal: 3, xp: 1200 },
  { id: 'w_online', text: 'Finish 2 online matches', key: 'online', goal: 2, xp: 1400 }
];
function dayIdx(t) { const d = t ? new Date(t) : new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
function weekIdx(t) { return Math.floor((dayIdx(t) + 3) / 7); } // weeks start on Monday (day 0 = Thu 1 Jan 1970)
function pickN(pool, n, seed) { const out = [], p = pool.slice(); let x = (seed * 2654435761) >>> 0; while (out.length < n && p.length) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; out.push(p.splice(x % p.length, 1)[0]); } return out; }

const st = { xp: 0, claimed: {}, daily: { day: -1, list: [] }, weekly: { week: -1, list: [] }, matches: 0, log: [] };
let storageOk = true;
try { const s = JSON.parse(window.localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') { if (typeof s.xp === 'number' && s.xp >= 0) st.xp = s.xp; if (s.claimed && typeof s.claimed === 'object') st.claimed = s.claimed; if (s.daily && Array.isArray(s.daily.list)) st.daily = s.daily; if (s.weekly && Array.isArray(s.weekly.list)) st.weekly = s.weekly; if (typeof s.matches === 'number') st.matches = s.matches; if (Array.isArray(s.log)) st.log = s.log; } } catch (e) { storageOk = false; }
function save() { try { window.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { storageOk = false; } }
function info(xp) {
  xp = xp == null ? st.xp : xp; let L = 1; while (L < MAX && xp >= TOTAL[L + 1]) L++;
  const into = L >= MAX ? need(MAX - 1) : xp - TOTAL[L], nd = L >= MAX ? need(MAX - 1) : need(L);
  return { level: L, into, need: nd, frac: L >= MAX ? 1 : into / nd, total: xp, max: L >= MAX };
}
function refresh() {
  const d = dayIdx(), w = weekIdx(); let ch = false;
  if (st.daily.day !== d) { st.daily = { day: d, list: pickN(DAILY, 3, d * 31 + 7).map((c) => ({ id: c.id, n: 0, done: false })) }; ch = true; }
  if (st.weekly.week !== w) { st.weekly = { week: w, list: pickN(WEEKLY, 3, w * 17 + 3).map((c) => ({ id: c.id, n: 0, done: false })) }; ch = true; }
  if (ch) save();
}
const def = (id) => DAILY.find((c) => c.id === id) || WEEKLY.find((c) => c.id === id);
function challenges() { refresh(); const m = (c) => Object.assign({}, def(c.id), c); return { daily: st.daily.list.map(m), weekly: st.weekly.list.map(m), dayEnds: (st.daily.day + 1) * 86400000 + new Date().getTimezoneOffset() * 60000 }; }
// a finished match: s = { won, mode:'bomb'|'dm', map, online, rounds, kills, hs, plants, defuses, mvp, wk: {weaponId: kills} }
function addMatch(s) {
  refresh();
  const before = info(), dm = s.mode === 'dm', rows = [];
  rows.push([s.won ? 'Match win' : 'Match finished', XP.played + (s.won ? XP.win : 0)]);
  if (!dm && s.rounds) rows.push([`Rounds won (${s.rounds})`, XP.round * s.rounds]);
  if (s.kills) rows.push([`Kills (${s.kills})`, (dm ? XP.dmKill : XP.kill) * s.kills]);
  if (s.hs) rows.push([`Headshot kills (${s.hs})`, XP.hs * s.hs]);
  if (s.plants) rows.push([`Bomb plants (${s.plants})`, XP.plant * s.plants]);
  if (s.defuses) rows.push([`Bomb defuses (${s.defuses})`, XP.defuse * s.defuses]);
  if (s.mvp) rows.push(['MVP', XP.mvp]);
  // challenge progress
  const wk = s.wk || {}, sum = (ids) => ids.reduce((n, id) => n + (wk[id] || 0), 0);
  const val = { hs: s.hs || 0, kills: s.kills || 0, wins: s.won ? 1 : 0, matches: 1, bombs: (s.plants || 0) + (s.defuses || 0), rounds: dm ? 0 : s.rounds || 0,
    smg: sum(['mp5', 'mac10', 'mp9']), pistol: sum(['glock', 'usp', 'deagle']), dmkills: dm ? s.kills || 0 : 0, newgun: sum(['mac10', 'mp9', 'sg553']), mvp: s.mvp ? 1 : 0,
    awp: wk.awp || 0, knife: wk.knife || 0, online: s.online ? 1 : 0 };
  const done = [];
  for (const c of st.daily.list.concat(st.weekly.list)) {
    if (c.done) continue; const d = def(c.id); if (!d) continue;
    if (d.key === 'maps') { c.seen = c.seen || []; if (s.map && c.seen.indexOf(s.map) < 0) c.seen.push(s.map); c.n = c.seen.length; } else c.n = Math.min(d.goal, (c.n || 0) + (val[d.key] || 0));
    if (c.n >= d.goal) { c.done = true; done.push(d); rows.push([`Challenge: ${d.text}`, d.xp]); }
  }
  const gained = rows.reduce((n, r) => n + r[1], 0);
  st.xp += gained; st.matches++; const after = info();
  const levels = []; for (let L = before.level + 1; L <= after.level; L++) levels.push(L);
  st.log.unshift({ t: Date.now(), xp: gained, lv: after.level }); st.log.length = Math.min(st.log.length, 30);
  save();
  return { gained, rows, before, after, levels, done };
}
function unclaimed() { const L = info().level, out = []; for (let l = 2; l <= L; l++) if (!st.claimed[l]) out.push(l); return out; }
// mark a level's reward as claimed and return it (game.js grants it); null if locked or already claimed
function claim(L) { if (L < 2 || L > info().level || st.claimed[L]) return null; st.claimed[L] = Date.now(); save(); return reward(L); }
function addXp(n) { st.xp = Math.max(0, st.xp + n); save(); return info(); } // test hook
window.HGBProgress = { MAX, need, TOTAL, XP, reward, info, challenges, addMatch, claim, unclaimed, addXp, state: st, get storageOk() { return storageOk; }, DAILY, WEEKLY, save, KEY };
})();
