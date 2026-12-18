// Higanbana Strike v4.0: operators. Factions, the 20 ready-made operators, every option of the operator creator (body, face,
// hair, gear per slot, colours, insignia), what unlocks each cosmetic (play only, never money), and the body maths:
// height, weight, fitness and the gear you carry decide speed, jump, sprint, stamina, fall damage, sway and recoil recovery.
// No THREE here (Node tests load it). art.js turns an operator into a model, game.js applies bodyStats() to movement.
(function () {
'use strict';
const FACTIONS = {
  akatsuki: { side: 'T', name: 'Akatsuki-kai', tag: 'Red Dawn syndicate', color: 0xb3121f, color2: 0x1a1414, insignia: 'sun' },
  kurogane: { side: 'T', name: 'Kurogane Ronin', tag: 'iron mercenaries', color: 0x5a5e4a, color2: 0x2a2c26, insignia: 'blades' },
  sat: { side: 'CT', name: 'SAT Higanbana Unit', tag: 'special assault team', color: 0x24345a, color2: 0x12182a, insignia: 'lily' },
  kitsune: { side: 'CT', name: 'Kitsune Recon', tag: 'mountain reconnaissance', color: 0x56603a, color2: 0x8a7a52, insignia: 'fox' }
};
// ---- creator options. kg: weight carried. armor: protection given in Career and Story (Classic modes keep CS-style armour buys).
// u: what unlocks it (missing = from the start): { lv: profile level } | { st: story chapter finished } | { ca: career league reached } | { wins: career wins }
const OPT = {
  frame: [{ id: 'm', name: 'Masculine' }, { id: 'f', name: 'Feminine' }],
  build: [{ id: 'lean', name: 'Lean', w: 0.9 }, { id: 'average', name: 'Average', w: 1 }, { id: 'athletic', name: 'Athletic', w: 1.06 }, { id: 'stocky', name: 'Stocky', w: 1.12 }, { id: 'heavy', name: 'Heavy', w: 1.2 }],
  skin: [0xf1d2b6, 0xe6bc98, 0xd8a77f, 0xc58c62, 0xa8714a, 0x8a5a3a, 0x6a4128, 0x4a2c1c],
  face: [{ id: 0, name: 'Calm' }, { id: 1, name: 'Square jaw' }, { id: 2, name: 'Narrow' }, { id: 3, name: 'Round' }, { id: 4, name: 'Hawk nose' }, { id: 5, name: 'Heavy brow' }, { id: 6, name: 'Young' }, { id: 7, name: 'Weathered' }],
  hair: [{ id: 'buzz', name: 'Buzz cut' }, { id: 'short', name: 'Short' }, { id: 'slick', name: 'Slicked back' }, { id: 'topknot', name: 'Topknot' }, { id: 'pony', name: 'Ponytail' },
    { id: 'bob', name: 'Bob' }, { id: 'long', name: 'Long' }, { id: 'mohawk', name: 'Mohawk', u: { lv: 6 } }, { id: 'spiky', name: 'Spiky', u: { lv: 3 } }, { id: 'bald', name: 'Bald' }],
  hairColor: [0x16120e, 0x3a2414, 0x6a4424, 0x9a7a4a, 0xd8c08a, 0x8a8a8a, 0xb8241e, 0x2a3a6a],
  beard: [{ id: 'none', name: 'None' }, { id: 'stubble', name: 'Stubble' }, { id: 'mustache', name: 'Mustache' }, { id: 'goatee', name: 'Goatee' }, { id: 'full', name: 'Full beard' }, { id: 'chin', name: 'Chin strap' }, { id: 'long', name: 'Long beard', u: { lv: 8 } }],
  scar: [{ id: 'none', name: 'None' }, { id: 'cheek', name: 'Cheek' }, { id: 'eye', name: 'Over the eye' }, { id: 'brow', name: 'Forehead' }, { id: 'nose', name: 'Nose bridge' }, { id: 'burn', name: 'Burn', u: { lv: 12 } }],
  // gear per slot
  helmet: [{ id: 'none', name: 'None', kg: 0 }, { id: 'cap', name: 'Cap', kg: 0.1 }, { id: 'beanie', name: 'Beanie', kg: 0.1 }, { id: 'hachimaki', name: 'Hachimaki', kg: 0.05 },
    { id: 'bandana', name: 'Bandana', kg: 0.05 }, { id: 'boonie', name: 'Boonie hat', kg: 0.15, u: { lv: 2 } }, { id: 'fast', name: 'FAST helmet', kg: 1.1, armor: 1 },
    { id: 'mich', name: 'MICH helmet', kg: 1.4, armor: 1, u: { lv: 4 } }, { id: 'riot', name: 'Riot helmet', kg: 1.8, armor: 1, u: { st: 1 } },
    { id: 'kabuto', name: 'Kabuto', kg: 1.9, armor: 1, u: { lv: 18 } }, { id: 'oni', name: 'Oni mempō', kg: 1.6, armor: 1, u: { st: 3 } }],
  vest: [{ id: 'none', name: 'None', kg: 0, armor: 0 }, { id: 'rig', name: 'Chest rig', kg: 1.0, armor: 0 }, { id: 'soft', name: 'Soft kevlar', kg: 2.2, armor: 50 },
    { id: 'plate', name: 'Plate carrier', kg: 5.0, armor: 100, u: { lv: 3 } }, { id: 'heavy', name: 'Heavy assault armour', kg: 9.5, armor: 150, u: { ca: 2 } }],
  top: [{ id: 'tee', name: 'T-shirt', kg: 0.2 }, { id: 'field', name: 'Field shirt', kg: 0.4 }, { id: 'hoodie', name: 'Hoodie', kg: 0.6 }, { id: 'jacket', name: 'Jacket', kg: 0.9 },
    { id: 'haori', name: 'Haori', kg: 0.7, u: { lv: 10 } }, { id: 'turtle', name: 'Turtleneck', kg: 0.4, u: { lv: 5 } }, { id: 'ghillie', name: 'Ghillie top', kg: 1.5, u: { st: 2 } }],
  pants: [{ id: 'cargo', name: 'Cargo', kg: 0.6 }, { id: 'jeans', name: 'Jeans', kg: 0.7 }, { id: 'combat', name: 'Combat', kg: 0.8 }, { id: 'hakama', name: 'Hakama', kg: 0.8, u: { lv: 14 } }, { id: 'shorts', name: 'Shorts', kg: 0.3, u: { lv: 7 } }],
  gloves: [{ id: 'none', name: 'Bare hands', kg: 0 }, { id: 'fingerless', name: 'Fingerless', kg: 0.1 }, { id: 'tactical', name: 'Tactical', kg: 0.15 }, { id: 'heavy', name: 'Heavy', kg: 0.3, u: { lv: 9 } }],
  boots: [{ id: 'sneakers', name: 'Sneakers', kg: 0.7 }, { id: 'combat', name: 'Combat boots', kg: 1.4 }, { id: 'tabi', name: 'Tabi boots', kg: 0.9, u: { lv: 11 } }, { id: 'jungle', name: 'Jungle boots', kg: 1.2 }],
  backpack: [{ id: 'none', name: 'None', kg: 0 }, { id: 'pack', name: 'Assault pack', kg: 2.2, ammo: 1.25 }, { id: 'radio', name: 'Radio', kg: 2.5 }, { id: 'sling', name: 'Sling bag', kg: 0.8 },
    { id: 'sword', name: 'Sword on back', kg: 1.2, u: { ca: 1 } }, { id: 'medic', name: 'Medic bag', kg: 1.8, u: { st: 2 } }],
  patch: [{ id: 'none', name: 'None' }, { id: 'lily', name: 'Spider lily' }, { id: 'oni', name: 'Oni' }, { id: 'fox', name: 'Fox' }, { id: 'crane', name: 'Crane', u: { lv: 4 } },
    { id: 'koi', name: 'Koi', u: { lv: 13 } }, { id: 'skull', name: 'Skull', u: { lv: 16 } }, { id: 'wave', name: 'Great wave', u: { ca: 3 } }, { id: 'sakura', name: 'Sakura', u: { lv: 20 } }],
  colors: [0x2a2c26, 0x5a5e4a, 0x7a6a48, 0xc2ae84, 0x3a4558, 0x24345a, 0x1a1a1c, 0x8a8a84, 0xb3121f, 0x5a1a1a, 0x3a5a3a, 0xe8e4dc, 0x6a4a8a, 0x2a6a7a, 0xc8a040, 0x4a3a2a]
};
const SLOTS = ['helmet', 'vest', 'top', 'pants', 'gloves', 'boots', 'backpack', 'patch'];
const LIMITS = { height: [155, 200], weight: [50, 120], fitness: [0, 100], voice: [0.7, 1.4] };
const find = (list, id) => list.find((o) => o.id === id) || list[0];
// ---- the 20 ready-made operators (5 per faction). col: [top, pants, vest/gear, accent]
const P = (name, faction, o) => Object.assign({ name, faction, preset: true, frame: 'm', build: 'average', height: 176, weight: 76, fitness: 55, skin: 2, face: 0, hair: 'short', hairColor: 0, beard: 'none', scar: 'none', voice: 1,
  gear: { helmet: 'none', vest: 'plate', top: 'field', pants: 'cargo', gloves: 'tactical', boots: 'combat', backpack: 'none', patch: 'none' }, col: [0, 0, 0, 8] }, o);
const PRESETS = [
  // Akatsuki-kai: syndicate street muscle, red and black
  P('Goro "Oyabun"', 'akatsuki', { build: 'heavy', height: 182, weight: 104, fitness: 35, skin: 3, face: 7, hair: 'slick', beard: 'mustache', scar: 'cheek', voice: 0.8, gear: { helmet: 'none', vest: 'soft', top: 'jacket', pants: 'jeans', gloves: 'none', boots: 'combat', backpack: 'none', patch: 'oni' }, col: [6, 6, 6, 8] }),
  P('Ryu', 'akatsuki', { build: 'athletic', height: 178, weight: 74, fitness: 80, skin: 2, face: 4, hair: 'topknot', beard: 'stubble', scar: 'eye', gear: { helmet: 'hachimaki', vest: 'rig', top: 'tee', pants: 'combat', gloves: 'fingerless', boots: 'tabi', backpack: 'sword', patch: 'oni' }, col: [6, 6, 8, 8] }),
  P('Kaede', 'akatsuki', { frame: 'f', build: 'lean', height: 165, weight: 55, fitness: 85, skin: 1, face: 6, hair: 'pony', hairColor: 6, voice: 1.3, gear: { helmet: 'bandana', vest: 'rig', top: 'hoodie', pants: 'combat', gloves: 'tactical', boots: 'sneakers', backpack: 'sling', patch: 'sakura' }, col: [9, 6, 6, 8] }),
  P('Tetsu', 'akatsuki', { build: 'stocky', height: 172, weight: 88, fitness: 60, skin: 4, face: 5, hair: 'buzz', beard: 'goatee', gear: { helmet: 'cap', vest: 'plate', top: 'field', pants: 'cargo', gloves: 'tactical', boots: 'combat', backpack: 'pack', patch: 'oni' }, col: [6, 15, 9, 8] }),
  P('Mamushi', 'akatsuki', { build: 'lean', height: 174, weight: 66, fitness: 70, skin: 2, face: 2, hair: 'long', beard: 'none', scar: 'brow', voice: 0.95, gear: { helmet: 'none', vest: 'soft', top: 'turtle', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'none', patch: 'skull' }, col: [6, 6, 9, 8] }),
  // Kurogane Ronin: contractors in iron grey and olive
  P('Daisuke "Iron"', 'kurogane', { build: 'stocky', height: 184, weight: 95, fitness: 65, skin: 3, face: 1, hair: 'buzz', beard: 'full', hairColor: 1, voice: 0.82, gear: { helmet: 'mich', vest: 'plate', top: 'field', pants: 'combat', gloves: 'heavy', boots: 'combat', backpack: 'radio', patch: 'none' }, col: [1, 0, 0, 14] }),
  P('Mika', 'kurogane', { frame: 'f', build: 'athletic', height: 170, weight: 62, fitness: 75, skin: 0, face: 2, hair: 'bob', hairColor: 4, voice: 1.2, gear: { helmet: 'fast', vest: 'plate', top: 'field', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'none', patch: 'crane' }, col: [1, 1, 0, 14] }),
  P('Brand', 'kurogane', { build: 'heavy', height: 190, weight: 112, fitness: 45, skin: 6, face: 5, hair: 'bald', beard: 'full', hairColor: 0, voice: 0.75, gear: { helmet: 'none', vest: 'heavy', top: 'tee', pants: 'cargo', gloves: 'heavy', boots: 'combat', backpack: 'none', patch: 'skull' }, col: [0, 0, 0, 14] }),
  P('Shinji', 'kurogane', { build: 'average', height: 175, weight: 72, fitness: 60, skin: 2, face: 0, hair: 'spiky', hairColor: 1, gear: { helmet: 'beanie', vest: 'rig', top: 'hoodie', pants: 'cargo', gloves: 'fingerless', boots: 'jungle', backpack: 'pack', patch: 'wave' }, col: [7, 1, 0, 14] }),
  P('Old Wolf', 'kurogane', { build: 'average', height: 180, weight: 80, fitness: 50, skin: 3, face: 7, hair: 'short', hairColor: 5, beard: 'chin', scar: 'nose', voice: 0.85, gear: { helmet: 'boonie', vest: 'plate', top: 'jacket', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'none', patch: 'none' }, col: [2, 1, 1, 14] }),
  // SAT Higanbana Unit: navy blue police tactical
  P('Captain Aoki', 'sat', { build: 'athletic', height: 179, weight: 78, fitness: 75, skin: 1, face: 1, hair: 'short', beard: 'none', voice: 0.95, gear: { helmet: 'fast', vest: 'plate', top: 'field', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'radio', patch: 'lily' }, col: [5, 5, 6, 8] }),
  P('Rin', 'sat', { frame: 'f', build: 'lean', height: 163, weight: 54, fitness: 80, skin: 0, face: 6, hair: 'pony', voice: 1.25, gear: { helmet: 'fast', vest: 'soft', top: 'field', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'none', patch: 'lily' }, col: [5, 5, 4, 8] }),
  P('Kenji', 'sat', { build: 'stocky', height: 176, weight: 90, fitness: 60, skin: 2, face: 3, hair: 'buzz', beard: 'stubble', gear: { helmet: 'riot', vest: 'heavy', top: 'field', pants: 'combat', gloves: 'heavy', boots: 'combat', backpack: 'none', patch: 'lily' }, col: [5, 5, 6, 8] }),
  P('Haruto', 'sat', { build: 'average', height: 177, weight: 70, fitness: 65, skin: 1, face: 0, hair: 'slick', gear: { helmet: 'mich', vest: 'plate', top: 'turtle', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'pack', patch: 'crane' }, col: [6, 5, 4, 8] }),
  P('Doc Yuna', 'sat', { frame: 'f', build: 'average', height: 168, weight: 60, fitness: 60, skin: 1, face: 3, hair: 'bob', hairColor: 1, voice: 1.15, gear: { helmet: 'cap', vest: 'soft', top: 'field', pants: 'combat', gloves: 'tactical', boots: 'sneakers', backpack: 'medic', patch: 'lily' }, col: [11, 5, 4, 8] }),
  // Kitsune Recon: mountain recon in green and tan
  P('Sora', 'kitsune', { build: 'athletic', height: 177, weight: 73, fitness: 85, skin: 2, face: 4, hair: 'short', gear: { helmet: 'boonie', vest: 'rig', top: 'field', pants: 'combat', gloves: 'fingerless', boots: 'jungle', backpack: 'pack', patch: 'fox' }, col: [10, 3, 1, 14] }),
  P('Nagi', 'kitsune', { frame: 'f', build: 'athletic', height: 167, weight: 58, fitness: 85, skin: 2, face: 2, hair: 'long', hairColor: 0, voice: 1.2, gear: { helmet: 'none', vest: 'rig', top: 'ghillie', pants: 'combat', gloves: 'tactical', boots: 'tabi', backpack: 'none', patch: 'fox' }, col: [10, 10, 1, 14] }),
  P('Ghost Taro', 'kitsune', { build: 'lean', height: 181, weight: 68, fitness: 70, skin: 3, face: 2, hair: 'bald', beard: 'stubble', scar: 'cheek', voice: 0.9, gear: { helmet: 'beanie', vest: 'soft', top: 'turtle', pants: 'cargo', gloves: 'tactical', boots: 'jungle', backpack: 'sling', patch: 'fox' }, col: [6, 1, 1, 14] }),
  P('Akemi', 'kitsune', { frame: 'f', build: 'average', height: 171, weight: 64, fitness: 70, skin: 1, face: 0, hair: 'topknot', hairColor: 1, voice: 1.18, gear: { helmet: 'fast', vest: 'plate', top: 'field', pants: 'combat', gloves: 'tactical', boots: 'combat', backpack: 'radio', patch: 'crane' }, col: [10, 3, 10, 14] }),
  P('Bear', 'kitsune', { build: 'heavy', height: 192, weight: 108, fitness: 55, skin: 4, face: 1, hair: 'short', beard: 'long', hairColor: 2, voice: 0.72, gear: { helmet: 'mich', vest: 'plate', top: 'jacket', pants: 'combat', gloves: 'heavy', boots: 'combat', backpack: 'pack', patch: 'fox' }, col: [3, 1, 1, 14] })
];
PRESETS.forEach((p, i) => (p.id = 'p' + i));
const bySide = (side) => PRESETS.filter((p) => FACTIONS[p.faction].side === side);

// ---------------------------------------------------------------- unlocks (play only)
// prog: { lv: profile level, st: story chapters finished, ca: best career league reached (0..3), wins: career wins }
function unlocked(u, prog) {
  if (!u) return true; prog = prog || {};
  if (u.lv && (prog.lv || 1) < u.lv) return false; if (u.st && (prog.st || 0) < u.st) return false;
  if (u.ca && (prog.ca || 0) < u.ca) return false; if (u.wins && (prog.wins || 0) < u.wins) return false;
  return true;
}
function unlockText(u) { if (!u) return ''; if (u.lv) return 'Reach level ' + u.lv; if (u.st) return 'Finish story chapter ' + u.st; if (u.ca) return 'Reach the ' + ['', 'Local League', 'Regional Circuit', 'Pro Tour'][u.ca] + ' in Career'; if (u.wins) return 'Win ' + u.wins + ' career matches'; return ''; }
// ---------------------------------------------------------------- sanitize (storage and the network): every field clamped to a known option
const num = (v, lo, hi, d) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
const pickId = (list, v, d) => (list.some((o) => o.id === v) ? v : d);
function sanitize(o, prog) {
  const base = PRESETS[0]; o = o && typeof o === 'object' ? o : {};
  const out = {
    name: String(o.name || 'Operator').replace(/[^\w .'"\-]/g, '').slice(0, 20) || 'Operator',
    faction: FACTIONS[o.faction] ? o.faction : base.faction,
    frame: o.frame === 'f' ? 'f' : 'm', build: pickId(OPT.build, o.build, 'average'),
    height: Math.round(num(o.height, 155, 200, 176)), weight: Math.round(num(o.weight, 50, 120, 76)), fitness: Math.round(num(o.fitness, 0, 100, 55)),
    skin: Math.round(num(o.skin, 0, OPT.skin.length - 1, 2)), face: Math.round(num(o.face, 0, OPT.face.length - 1, 0)),
    hair: pickId(OPT.hair, o.hair, 'short'), hairColor: Math.round(num(o.hairColor, 0, OPT.hairColor.length - 1, 0)),
    beard: pickId(OPT.beard, o.beard, 'none'), scar: pickId(OPT.scar, o.scar, 'none'), voice: +num(o.voice, 0.7, 1.4, 1).toFixed(2),
    gear: {}, col: [0, 0, 0, 8]
  };
  for (const s of SLOTS) out.gear[s] = pickId(OPT[s], o.gear && o.gear[s], base.gear[s] === undefined ? OPT[s][0].id : (s === 'helmet' || s === 'backpack' || s === 'patch' ? 'none' : OPT[s][0].id));
  if (Array.isArray(o.col)) for (let i = 0; i < 4; i++) out.col[i] = Math.round(num(o.col[i], 0, OPT.colors.length - 1, out.col[i]));
  if (o.id && /^[\w-]{1,24}$/.test(String(o.id))) out.id = String(o.id);
  // locked cosmetics fall back to the first option (only when unlock progress is given: the host doesn't know a guest's progress)
  if (prog) {
    for (const k of ['hair', 'beard', 'scar']) { const it = find(OPT[k], out[k]); if (!unlocked(it.u, prog)) out[k] = OPT[k][0].id; }
    for (const s of SLOTS) { const it = find(OPT[s], out.gear[s]); if (!unlocked(it.u, prog)) out.gear[s] = OPT[s][0].id; }
  }
  return out;
}
// what a guest's model looks like, from their operator (the network sends this). Small and clamped.
function appearance(o) { const s = sanitize(o); delete s.id; return s; }
function gearKg(o) { let kg = 0; for (const s of SLOTS) { const it = find(OPT[s], o.gear && o.gear[s]); kg += it.kg || 0; } return +kg.toFixed(2); }
function armorOf(o) { const v = find(OPT.vest, o.gear && o.gear.vest), h = find(OPT.helmet, o.gear && o.gear.helmet); return { armor: v.armor || 0, helmet: !!h.armor }; }
function ammoMul(o) { return find(OPT.backpack, o.gear && o.gear.backpack).ammo || 1; }

// ---------------------------------------------------------------- body stats (the Half Sword idea applied to a shooter)
// op: operator. ctx: { weaponKg, gearKg (default: the operator's gear), inj: { leg, arm, torso, head } 0..1, scale: 0..1 how much the
// body matters (1 in Career and Story; 0.6 in the classic modes so builds stay fair online), marks: 0..1 career marksmanship }
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
function bodyStats(op, ctx) {
  op = op || PRESETS[0]; ctx = ctx || {};
  const k = ctx.scale == null ? 1 : ctx.scale, inj = ctx.inj || {}, marks = ctx.marks || 0;
  const H = op.height || 176, M = op.weight || 76, F = op.fitness == null ? 55 : op.fitness;
  const build = (find(OPT.build, op.build).w || 1);
  const gkg = ctx.gearKg != null ? ctx.gearKg : gearKg(op), wkg = ctx.weaponKg || 0, load = gkg + wkg;
  // strength: heavier, stockier and fitter bodies carry more before it slows them down
  const str = cl(0.42 + 0.0045 * (M - 50) + 0.0042 * F + 0.18 * (build - 1), 0.3, 1.15);
  const burden = Math.max(0, load / (24 * str) - 0.28); // 0 = carrying it easily
  const fl = (x) => 1 + (x - 1) * k; // pull every multiplier toward 1 by the scale
  const speed = fl(cl(1 - 0.0024 * (M - 75) + 0.0009 * (H - 176) + 0.0008 * (F - 55) - 0.2 * burden - 0.25 * (inj.leg || 0), 0.72, 1.08));
  const jump = fl(cl(1 - 0.0032 * (M - 75) + 0.0011 * (F - 55) + 0.0006 * (H - 176) - 0.22 * burden - 0.35 * (inj.leg || 0), 0.68, 1.08));
  const sprintDur = cl(3.2 + 0.075 * F - 0.035 * (M - 75) - 2.4 * burden - 2.5 * (inj.torso || 0), 1.6, 12);
  const sprintMul = cl(1.32 + 0.0012 * (F - 55) - 0.12 * burden - 0.15 * (inj.leg || 0), 1.08, 1.4);
  const regen = cl(9 + 0.12 * F - 0.04 * (M - 75) - 3 * burden, 4, 22); // stamina points per second (stamina is 0..100)
  const mass = M + load;
  const fall = fl(cl(Math.pow(mass / 92, 1.25), 0.65, 1.8)); // fall damage multiplier
  const fallSafe = fl(cl(1.08 - 0.0035 * (mass - 92) + 0.001 * (F - 55), 0.85, 1.12)); // multiplier on the safe landing speed
  const sway = fl(cl(1.35 - 0.0075 * F + 0.004 * Math.max(0, M - 95) + 0.6 * (inj.arm || 0) - 0.25 * marks, 0.55, 1.9));
  const recover = fl(cl(0.78 + 0.0045 * F + 0.18 * (str - 0.7) - 0.3 * (inj.arm || 0) + 0.2 * marks, 0.65, 1.4));
  const reload = fl(cl(1 - 0.0012 * (F - 55) + 0.35 * (inj.arm || 0), 0.9, 1.4)); // reload time multiplier
  const flinch = fl(cl(1.2 - 0.0035 * (M - 50) - 0.2 * (str - 0.7), 0.6, 1.25)); // aim punch taken when hit
  const hpBonus = Math.round(k * cl(0.16 * (M - 75) + 0.06 * (F - 55) - 25 * (inj.torso || 0), -15, 12));
  return { str: +str.toFixed(3), load: +load.toFixed(2), burden: +burden.toFixed(3), speed: +speed.toFixed(3), jump: +jump.toFixed(3), sprintDur: +sprintDur.toFixed(2), sprintMul: +sprintMul.toFixed(3),
    regen: +regen.toFixed(2), fall: +fall.toFixed(3), fallSafe: +fallSafe.toFixed(3), sway: +sway.toFixed(3), recover: +recover.toFixed(3), reload: +reload.toFixed(3), flinch: +flinch.toFixed(3), hpBonus, maxHp: 100 + hpBonus, mass: +mass.toFixed(1) };
}
// one line per stat for the character sheet: [label, value text, 0..1 bar, good-is-high]
function sheet(op, ctx) {
  const b = bodyStats(op, ctx), pct = (x) => (x >= 1 ? '+' : '') + Math.round((x - 1) * 100) + '%';
  return { b, rows: [
    ['Move speed', pct(b.speed), (b.speed - 0.7) / 0.4, true], ['Jump height', pct(b.jump * b.jump), (b.jump - 0.65) / 0.45, true],
    ['Sprint time', b.sprintDur.toFixed(1) + ' s', b.sprintDur / 12, true], ['Sprint speed', pct(b.sprintMul), (b.sprintMul - 1) / 0.42, true],
    ['Stamina regen', b.regen.toFixed(1) + '/s', b.regen / 22, true], ['Health', String(b.maxHp), (b.maxHp - 85) / 27, true],
    ['Weapon sway', pct(b.sway), 1 - (b.sway - 0.55) / 1.35, false], ['Recoil recovery', pct(b.recover), (b.recover - 0.65) / 0.75, true],
    ['Reload', pct(1 / b.reload), 1 - (b.reload - 0.9) / 0.5, true], ['Fall damage', pct(b.fall), 1 - (b.fall - 0.65) / 1.15, false],
    ['Aim punch taken', pct(b.flinch), 1 - (b.flinch - 0.6) / 0.65, false], ['Carried', b.load.toFixed(1) + ' kg', 1 - Math.min(1, b.burden * 2), true]
  ] };
}
window.HGBOps = { FACTIONS, OPT, SLOTS, LIMITS, PRESETS, bySide, find, unlocked, unlockText, sanitize, appearance, gearKg, armorOf, ammoMul, bodyStats, sheet };
if (typeof module !== 'undefined') module.exports = window.HGBOps;
})();
