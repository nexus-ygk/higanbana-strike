// Higanbana Strike v4.0: the story campaign "Red Autumn" (original plot). 3 chapters, 10 missions, briefing cutscenes shot with the
// in-engine camera, varied objectives, three difficulties and checkpoints. This file is data plus small pure helpers (Node tests load
// it); game.js runs the missions. Positions are map cells (3 m), fractions allowed. Enemy kinds: guard (holds, turns to noise),
// patrol (walks its route), assault (hunts you), elite (more health, armour, better aim), boss.
(function () {
'use strict';
const DIFFS = [
  // hp: your health multiplier. dmg: enemy damage. bot: bot skill tier used for aim. shooters: how many enemies may fire at you at
  // once (the rest reposition or wait their turn). react: extra reaction delay (s). err: aim error multiplier. detect: stealth spots allowed.
  { id: 'recruit', name: 'Recruit', hp: 2.0, dmg: 0.55, bot: 0, shooters: 1, react: 0.45, err: 2.0, detect: 2, regen: true, tip: 'Double health, health slowly comes back, enemies take turns and miss a lot' },
  { id: 'operator', name: 'Operator', hp: 1.4, dmg: 0.75, bot: 1, shooters: 2, react: 0.25, err: 1.45, detect: 1, regen: false, tip: '40% extra health, two enemies at most shoot at once' },
  { id: 'veteran', name: 'Veteran', hp: 1.0, dmg: 1.0, bot: 2, shooters: 3, react: 0.1, err: 1.1, detect: 0, regen: false, tip: 'Normal health, three shooters, one sighting fails a stealth mission' }
];
const CAST = {
  aoki: { name: 'Captain Aoki', side: 'CT', color: '#7fb0ff' }, yuna: { name: 'Doc Yuna', side: 'CT', color: '#9fe0c0' }, you: { name: 'Lily-6', side: 'CT', color: '#ffd24a' },
  mamushi: { name: 'Mamushi', side: 'T', color: '#ff6a5a' }, raiden: { name: 'Raiden Mori', side: 'T', color: '#ff9a3c' }, sato: { name: 'Sato', side: 'N', color: '#d8d0c0' },
  sora: { name: 'Sora (Kitsune Recon)', side: 'CT', color: '#b8d87a' }, radio: { name: 'Radio', side: 'N', color: '#b8b0a0' }
};
// enemy shorthand: E(cx, cz, gun, kind, route)
const E = (x, z, gun, kind, route, o) => Object.assign({ at: [x, z], gun, kind: kind || 'guard', route: route || null }, o || {});
const CH = [
  { n: 1, name: 'Red Lilies', sub: 'The festival siege' },
  { n: 2, name: 'Iron Harbour', sub: 'Following the money' },
  { n: 3, name: 'White Shrine', sub: 'The Thunder on the mountain' }
];
const M = [
  // ------------------------------------------------------------ chapter 1
  { id: 'c1m1', ch: 1, name: 'Akamachi Morning', map: 'akamachi', type: 'Hostage rescue', start: [19.5, 2.5], yaw: Math.PI, loadout: { primary: 'mp5', secondary: 'usp', nades: { flash: 1 } },
    cut: { cam: [[19.5, 5, 9, 19.5, 18, 2], [8, 13, 7, 6, 4, 1], [12, 6, 6, 4, 4, 1]], lines: [
      ['radio', 'Autumn festival, Akamachi district. 07:40.'],
      ['aoki', 'Lily-6, Akatsuki-kai gunmen took the lily market at dawn. Two stall owners are tied up in the market square.'],
      ['aoki', 'Go in quiet if you can. Free them, walk them back to our line by the gate. Nobody else gets hurt today.'],
      ['you', 'Copy. Moving.']] },
    phases: [
      { obj: 'hostage', text: 'Free the hostages in the lily market and bring them to the gate', hostages: [[4.5, 6.5], [9.5, 3.5]], zone: [16, 1, 23, 4],
        enemies: [E(6, 3.5, 'mac10'), E(10.5, 8.5, 'glock'), E(3.5, 9, 'ak47', 'patrol', [[3.5, 9], [10, 9], [10, 2]]), E(19.5, 13, 'mac10', 'patrol', [[19.5, 12], [19.5, 24]]), E(8, 12.5, 'galil')] },
      { obj: 'hostage', checkpoint: true, text: 'A third hostage is held at the shrine. Bring them to the gate', hostages: [[34.5, 5.5]], zone: [16, 1, 23, 4],
        say: ['aoki', 'One more at the shrine terrace. Reinforcements coming up from the south, watch your back.'],
        enemies: [E(30, 3, 'ak47'), E(36, 9, 'sawedoff'), E(31.5, 8, 'galil', 'patrol', [[29, 8], [36, 8]])],
        waves: [{ t: 25, from: [19.5, 26], n: 3, guns: ['ak47', 'mac10', 'galil'], kind: 'assault' }] }
    ] },
  { id: 'c1m2', ch: 1, name: 'Ofisu Lockdown', map: 'ofisu', type: 'Defuse under time', start: [19.5, 30], yaw: 0, loadout: { primary: 'm4a1', secondary: 'usp', nades: { flash: 1, smoke: 1 } },
    cut: { cam: [[19.5, 31, 4, 19.5, 18, 2], [20, 17, 5, 31, 6, 1], [10, 12, 5, 7, 6, 1]], lines: [
      ['radio', 'Nakamura Systems tower, Ofisu. 11:15.'],
      ['aoki', 'The market was a distraction. While we were there, they walked into Nakamura Systems and planted two charges.'],
      ['aoki', 'One in the open office, one in the atrium. Clear the lobby, then kill both bombs. The timer is real.'],
      ['yuna', 'Kits are in your pouch. Five seconds a bomb if your hands stay steady.']] },
    phases: [
      { obj: 'elim', text: 'Clear the ground floor', enemies: [E(19.5, 22, 'galil'), E(5, 20, 'ak47'), E(12, 20.5, 'mac10', 'patrol', [[8, 20.5], [16, 19.5]]), E(20, 14.5, 'tec9')] },
      { obj: 'defuse', checkpoint: true, text: 'Defuse both bombs', time: 140, bombs: [[31.5, 6.5], [6.5, 6.5]],
        say: ['aoki', 'Both charges are live. Go!'],
        enemies: [E(29, 4, 'ak47'), E(34, 9, 'galil'), E(27, 10, 'mac10', 'patrol', [[26.5, 9], [26.5, 3]]), E(4, 3, 'ak47'), E(10, 9, 'sawedoff'), E(8, 4, 'glock', 'patrol', [[3, 9], [11, 2]])] }
    ] },
  { id: 'c1m3', ch: 1, name: 'Last Train', map: 'tetsudo', type: 'Hold position', start: [19.5, 2.5], yaw: Math.PI, loadout: { primary: 'famas', secondary: 'p250', nades: { he: 1, flash: 1 } }, allies: [['m4a1', 'Kenji'], ['mp9', 'Rin']],
    cut: { cam: [[19.5, 4, 7, 30, 6, 1], [30, 14, 6, 30, 4, 1.5], [20, 20, 9, 20, 28, 1]], lines: [
      ['radio', 'Tetsudo freight yard. 18:02.'],
      ['aoki', 'The drives they stole are on the 18:20 freight. Akatsuki will hit the platform to load them.'],
      ['aoki', 'Kenji and Rin go with you. Take the platform and hold it until the train is locked down.'],
      ['you', 'Platform, then hold. Understood.']] },
    phases: [
      { obj: 'reach', text: 'Take the station platform', zone: [27, 1, 33, 10], enemies: [E(29, 5, 'ak47'), E(31, 9, 'mac10')] },
      { obj: 'hold', checkpoint: true, text: 'Hold the platform until the train is secured', zone: [27, 1, 37, 11], time: 95,
        say: ['aoki', 'Train is locking down. Ninety seconds. They are coming from the yard.'],
        waves: [{ t: 3, from: [33, 24], n: 2, guns: ['ak47', 'galil'] }, { t: 20, from: [19.5, 25], n: 3, guns: ['mac10', 'ak47', 'sawedoff'] }, { t: 40, from: [4.5, 20], n: 3, guns: ['galil', 'ak47', 'tec9'] },
          { t: 60, from: [33, 26], n: 3, guns: ['ak47', 'pkm', 'galil'] }, { t: 75, from: [19.5, 21.5], n: 2, guns: ['ak47', 'mac10'], kind: 'elite' }] }
    ] },
  { id: 'c1m4', ch: 1, name: 'The Viper', map: 'higanbana', type: 'Elite squad and boss', start: [18.5, 26], yaw: 0, loadout: { primary: 'ak47', secondary: 'deagle', nades: { he: 1, flash: 2 } },
    cut: { cam: [[18, 27, 4, 18, 12, 2], [24, 9, 7, 30, 3, 1], [30, 6, 3, 31, 3, 1.6]], lines: [
      ['radio', 'Higanbana courtyards. 23:30.'],
      ['aoki', 'The train crew talked. Akatsuki\'s lieutenant, Mamushi, is holed up in the A courtyard with her best guns.'],
      ['mamushi', 'SAT dogs. You think this was about a market? The Thunder is already moving.'],
      ['aoki', 'Take her alive if she lets you. She will not let you.']] },
    phases: [
      { obj: 'elim', text: 'Break through the courtyards', enemies: [E(16.5, 18, 'ak47'), E(18.5, 9, 'galil'), E(31.5, 15, 'sawedoff'), E(4, 12, 'ak47', 'patrol', [[3.5, 9], [3.5, 17]]), E(22, 11.5, 'mac10')] },
      { obj: 'boss', checkpoint: true, text: 'Defeat Mamushi and her guard', boss: { at: [31, 3], gun: 'scarh', name: 'Mamushi', hp: 420, op: 'p4', adds: [[0.5, 3]] },
        say: ['mamushi', 'Come then.'],
        enemies: [E(28.5, 2, 'ak47', 'elite'), E(33.5, 5.5, 'galil', 'elite'), E(29, 6, 'mac10', 'elite')] }
    ] },
  // ------------------------------------------------------------ chapter 2
  { id: 'c2m1', ch: 2, name: 'Kurogane Night', map: 'kurogane', type: 'Stealth infiltration', start: [19.5, 30], yaw: 0,
    // 02:10: moonlight instead of the map's daylight (dark blue fog and sky, weak cold moon, dim fill, stars, warm wall lamps stand out)
    light: { fog: [0x16203a, 22, 150], sun: [0x9ab4f0, 1.0], hemi: [0x5a70a8, 0x221a24, 0.8], sky: [0x02040c, 0x0c1830, 0x22304e], amb: [0x5a6a98, 0.3],
      sunCol: 0x6a7ca8, cloud: 0.18, stars: 1.2, vm: 0.55, exp: 1.1 }, loadout: { primary: 'mp5', att: { muzzle: 'supp' }, secondary: 'usp', nades: { smoke: 1 } },
    cut: { cam: [[19.5, 31, 5, 19.5, 18, 2], [12, 15, 6, 4, 15, 1], [6, 6, 6, 3.5, 2.5, 1]], lines: [
      ['radio', 'Kurogane warehouses. 02:10.'],
      ['aoki', 'Mamushi\'s phone points here: Kurogane Ronin, the mercenaries. The server room is in the B warehouse office.'],
      ['aoki', 'Nobody sees you. Stay crouched in the light, keep out of their eyes. If they raise the alarm the files get wiped.'],
      ['you', 'Ghost in, ghost out.']] },
    phases: [
      { obj: 'stealth', text: 'Reach the server room without being seen', zone: [2, 1, 6, 4],
        enemies: [E(19.5, 16, 'm4a1', 'patrol', [[19.5, 24], [19.5, 11]], { stealth: true }), E(4.5, 15.5, 'ak47', 'patrol', [[4.5, 25], [4.5, 12]], { stealth: true }), E(11, 15.5, 'galil', 'guard', null, { stealth: true, face: Math.PI / 2 }),
          E(8, 8, 'mp7', 'patrol', [[3, 8], [11, 8], [11, 2.5]], { stealth: true }), E(10, 3, 'm4a1', 'guard', null, { stealth: true, face: Math.PI }), E(19.5, 9.5, 'scarh', 'guard', null, { stealth: true, face: Math.PI })] },
      { obj: 'hold', checkpoint: true, text: 'Download the files. Hold the server room', zone: [2, 1, 9, 6], time: 45,
        say: ['aoki', 'Download running. Somebody noticed the lights. Hold!'],
        waves: [{ t: 4, from: [19.5, 10], n: 2, guns: ['m4a1', 'mp7'] }, { t: 18, from: [4.5, 19.5], n: 3, guns: ['scarh', 'mp7', 'g36c'] }, { t: 32, from: [14, 3.5], n: 2, guns: ['m4a1', 'xm1014'], kind: 'elite' }] }
    ] },
  { id: 'c2m2', ch: 2, name: 'Dustline Convoy', map: 'dustline', type: 'Escort', start: [19, 30], yaw: 0, loadout: { primary: 'aug', secondary: 'fiveseven', nades: { smoke: 2, flash: 1 } }, allies: [['m4a1', 'Haruto']],
    cut: { cam: [[19.5, 31, 4, 19.5, 26, 1.5], [20, 18, 9, 20, 8, 1], [22, 12, 6, 19.5, 5, 1]], lines: [
      ['radio', 'Dustline. 09:00.'],
      ['sato', 'I kept their books for six years. I know who pays Raiden Mori. Get me across and you can have all of it.'],
      ['aoki', 'Sato walks when you are close to him and stops when you are not. Keep him breathing to the north gate.'],
      ['sato', 'Please hurry. They know my face.']] },
    phases: [
      { obj: 'escort', text: 'Escort Sato up mid', vip: { at: [19.5, 29], name: 'Sato', hp: 140, route: [[19.5, 27], [20, 22], [20, 17]] },
        enemies: [E(20, 19.5, 'ak47'), E(23, 15.5, 'galil'), E(18.5, 14, 'mac10', 'patrol', [[18.5, 11.5], [18.5, 18]]), E(5, 14.5, 'ak47')] },
      { obj: 'escort', checkpoint: true, text: 'Get Sato to the north gate', vip: { at: [20, 17], name: 'Sato', hp: 140, route: [[20, 12], [19.5, 9], [19.5, 5]] },
        say: ['aoki', 'Ambush in the doors! Keep him moving.'],
        enemies: [E(20, 9.5, 'scarh', 'elite'), E(15, 5, 'm4a1'), E(24, 6, 'ak47')], waves: [{ t: 10, from: [5, 14.5], n: 3, guns: ['ak47', 'galil', 'mac10'], kind: 'assault' }] }
    ] },
  { id: 'c2m3', ch: 2, name: 'Minato Hostages', map: 'minato', type: 'Hostage rescue', start: [35, 16.5], yaw: Math.PI / 2, loadout: { primary: 'scarh', secondary: 'p250', nades: { flash: 2, he: 1 } },
    cut: { cam: [[35, 17, 5, 20, 16, 2], [12, 6, 8, 6, 4, 1], [10, 27, 6, 6, 30, 1]], lines: [
      ['radio', 'Minato harbour. 19:40.'],
      ['sato', 'Raiden loads his guns at Minato tonight. The dockworkers who saw it are locked in the container yard.'],
      ['aoki', 'Three workers. Two in the yard, one on the quay. Bring them to the west gate. Then we finally know where Raiden is going.']] },
    phases: [
      { obj: 'hostage', text: 'Free the two dockworkers in the container yard', hostages: [[4.5, 3.5], [11.5, 5]], zone: [2, 14, 6, 19],
        enemies: [E(20, 2.5, 'm4a1', 'patrol', [[14, 3.5], [31, 3.5]]), E(8, 4.5, 'g36c'), E(3, 8, 'xm1014'), E(17.5, 9, 'mp7'), E(20, 15.5, 'm4a1'), E(14, 16, 'ump45')] },
      { obj: 'hostage', checkpoint: true, text: 'Free the worker on the quay', hostages: [[6.5, 31]], zone: [2, 14, 6, 19],
        say: ['aoki', 'Last one is on the quay. Raiden\'s men are falling back to the boats.'],
        enemies: [E(9, 30, 'scarh', 'elite'), E(4, 25.5, 'm4a1'), E(16, 29.5, 'ak47', 'patrol', [[14, 29.5], [30, 29.5]]), E(21.5, 25, 'negev')] }
    ] },
  // ------------------------------------------------------------ chapter 3
  { id: 'c3m1', ch: 3, name: 'Mirador Palace', map: 'mirador', type: 'Defuse under time', start: [19.5, 30], yaw: 0, loadout: { primary: 'm4a1', att: { sight: 'reddot', grip: 'vert' }, secondary: 'usp', nades: { flash: 2, smoke: 1 } },
    cut: { cam: [[19.5, 31, 4, 19.5, 20, 2], [20, 14, 7, 31, 6, 1], [10, 6, 6, 6, 6, 1]], lines: [
      ['radio', 'Mirador Palace. 10:30.'],
      ['aoki', 'The governor\'s council meets at Mirador this morning. The dockworkers heard it: Raiden wired the palace.'],
      ['aoki', 'Three charges. Clear the gate, then find all three before they go. Sora\'s recon team is holding the road for you.'],
      ['sora', 'Kitsune here. Road is ours. Make it quick, Lily.']] },
    phases: [
      { obj: 'elim', text: 'Take the palace gate', enemies: [E(19.5, 24, 'scarh'), E(21.5, 26, 'm4a1'), E(15, 28, 'mp7'), E(20, 18, 'g3sg1', 'guard', null, { face: Math.PI })] },
      { obj: 'defuse', checkpoint: true, text: 'Defuse all three charges', time: 165, bombs: [[31.5, 5.5], [6.5, 6.5], [19.5, 13]],
        say: ['aoki', 'All three are live. Move!'],
        enemies: [E(29, 3, 'scarh'), E(35, 9, 'm4a1', 'elite'), E(27.5, 9.5, 'mp7'), E(4, 3, 'm4a1'), E(9.5, 9, 'xm1014'), E(5.5, 18, 'ak47', 'patrol', [[3.5, 12], [3.5, 25]]), E(20, 9, 'negev')] }
    ] },
  { id: 'c3m2', ch: 3, name: 'Mountain Road', map: 'yamadera', type: 'Hold position', start: [19.5, 30], yaw: 0, loadout: { primary: 'type89', secondary: 'nambu', nades: { he: 2, smoke: 1 } }, allies: [['g36c', 'Sora'], ['ssg08', 'Nagi']],
    cut: { cam: [[19.5, 31, 5, 19.5, 15, 3], [19.5, 19, 7, 19.5, 13, 2], [30, 12, 9, 33, 4, 3]], lines: [
      ['radio', 'Yamadera temple road. 16:50.'],
      ['sora', 'The relay for the whole city grid sits under the old temple. Raiden needs it to run what he calls the Higanbana Protocol.'],
      ['aoki', 'Push up to the stone bridge and hold it until the Kitsune team gets the gate charges set.'],
      ['raiden', 'Aoki. You trained me. You should have known I would come to the mountain.']] },
    phases: [
      { obj: 'reach', text: 'Push up the road to the stone bridge', zone: [18, 12, 21, 17], enemies: [E(19.5, 22, 'scarh'), E(20, 19.5, 'm4a1'), E(27, 20, 'g36c'), E(5, 20, 'mp7')] },
      { obj: 'hold', checkpoint: true, text: 'Hold the stone bridge', zone: [17, 10, 22, 19], time: 100,
        say: ['sora', 'Charges going in. Hold that bridge!'],
        waves: [{ t: 4, from: [19.5, 4], n: 3, guns: ['scarh', 'm4a1', 'mp7'] }, { t: 25, from: [33, 16], n: 3, guns: ['g36c', 'scarh', 'xm1014'] }, { t: 48, from: [5, 13], n: 3, guns: ['m4a1', 'mp7', 'negev'] },
          { t: 70, from: [19.5, 4], n: 3, guns: ['scarh', 'mk14', 'm4a1'], kind: 'elite' }, { t: 86, from: [26, 9], n: 2, guns: ['m249', 'scarh'] }] }
    ] },
  { id: 'c3m3', ch: 3, name: 'Thunder at Yamadera', map: 'yamadera', type: 'Boss fight', start: [34, 22], yaw: 0, loadout: { primary: 'm4a1', att: { sight: 'holo', muzzle: 'comp', grip: 'angled' }, secondary: 'deagle', nades: { he: 2, flash: 2, molotov: 1 } }, allies: [['g36c', 'Sora']],
    cut: { cam: [[34, 24, 4, 34, 12, 2.5], [33, 14, 5, 33, 4, 2.5], [33, 7, 4, 33, 3, 2.2]], lines: [
      ['radio', 'Yamadera shrine terrace. 20:15.'],
      ['raiden', 'Ten years I bled for this city. It gave me a medal and a pension. Tonight it gives me everything.'],
      ['aoki', 'He is on the shrine terrace with his best. End it, Lily-6.'],
      ['you', 'For the lilies.']] },
    phases: [
      { obj: 'elim', text: 'Fight up the shrine stairs', enemies: [E(34, 17, 'scarh'), E(32, 20, 'm4a1'), E(35, 12.5, 'g36c', 'elite'), E(28, 22.5, 'mp7'), E(36, 15, 'xm1014')] },
      { obj: 'boss', checkpoint: true, text: 'Defeat Raiden Mori', boss: { at: [33.5, 3], gun: 'm249', name: 'Raiden Mori', hp: 700, op: 'p5', adds: [[0.66, 3], [0.33, 3]] },
        say: ['raiden', 'Come up, then. Let us see what Aoki taught you.'],
        enemies: [E(30, 2.5, 'scarh', 'elite'), E(37, 6, 'mk14', 'elite'), E(29, 8.5, 'm4a1', 'elite')] }
    ] }
];
M.forEach((m, i) => (m.idx = i));
const byId = (id) => M.find((m) => m.id === id) || null;
const SKEY = 'hgb_strike_story_v4';
function blank() { return { done: {}, best: {}, cp: null, diff: 1, seen: {} }; } // done[id] = highest difficulty index finished
function load(storage) { const p = blank(); try { const s = JSON.parse(storage.getItem(SKEY) || 'null'); if (s && typeof s === 'object') { if (s.done && typeof s.done === 'object') for (const k in s.done) if (byId(k)) p.done[k] = Math.max(0, Math.min(2, s.done[k] | 0)); if (s.cp && byId(s.cp.id)) p.cp = { id: s.cp.id, phase: Math.max(0, s.cp.phase | 0), diff: Math.max(0, Math.min(2, s.cp.diff | 0)) }; p.diff = Math.max(0, Math.min(2, s.diff | 0)); if (s.seen && typeof s.seen === 'object') p.seen = s.seen; if (s.best && typeof s.best === 'object') p.best = s.best; } } catch (e) { /* no storage */ } return p; }
function save(storage, p) { try { storage.setItem(SKEY, JSON.stringify(p)); } catch (e) { /* sandboxed */ } }
// a mission is playable once the one before it is finished on any difficulty
function unlocked(p, id) { const m = byId(id); if (!m) return false; return m.idx === 0 || p.done[M[m.idx - 1].id] != null; }
function chaptersDone(p) { let n = 0; for (const c of CH) if (M.filter((m) => m.ch === c.n).every((m) => p.done[m.id] != null)) n++; else break; return n; }
// typing speed for the briefing lines (seconds a line stays up)
const lineTime = (text) => Math.max(2.4, Math.min(7, 0.9 + text.length * 0.045));
window.HGBStory = { DIFFS, CAST, CH, M, byId, SKEY, blank, load, save, unlocked, chaptersDone, lineTime };
if (typeof module !== 'undefined') module.exports = window.HGBStory;
})();
