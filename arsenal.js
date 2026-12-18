// Higanbana Strike v4.0: the arsenal. Every weapon's numbers (damage, falloff, penetration, weight, reload, recoil pattern),
// the attachment system (sights, muzzles, grips, magazines) and the maths that turns a weapon + its attachments into the
// stats the game uses. No THREE here, so the Node tests can load it. game.js merges ARS.W into its weapon table.
(function () {
'use strict';
// cls: animation / hold class. rl: reload family (viewmodel and third-person reload animation). kg: weight carried.
// cr: price in career credits (fake in-game money, never real). m: model spec for the parametric gun builder in art.js.
// spray: [climb, shot the sideways swing starts, first direction, swing width, swing speed] (same meaning as v3.0).
const V3 = { // the v3.0 guns: combat numbers exactly as they were in v3.0, plus v4.0 fields (class, reload family, weight, career price)
  knife: { name: 'Knife', slot: 3, dmg: 50, rate: 0.45, mag: 0, res: 0, pen: 0.85, speed: 6.4, spread: 0, run: 0, kick: 0, range: 2, price: 0, reward: 1500, snd: [0.1, 2000, 6], cls: 'melee', kg: 0.3, cr: 0, stab: 65, swing: 50, reach: 2.2 },
  glock: { name: 'Glock-18', slot: 2, dmg: 26, pen: 0.4, hpen: 0.4, fall: [5, 30, 0.55], rate: 0.15, mag: 20, res: 120, speed: 6.2, spread: 0.008, run: 0.03, air: 0.1, spray: 0.002, kick: 0.6, recover: 9, semi: true, price: 200, reward: 300, team: 'T', reload: 2.2, snd: [0.12, 2600, 9], cls: 'pistol', rl: 'pistol', kg: 0.7, cr: 0 },
  usp: { name: 'USP-S', slot: 2, dmg: 32, pen: 0.45, hpen: 0.45, fall: [6, 35, 0.6], rate: 0.17, mag: 12, res: 100, speed: 6.2, spread: 0.007, run: 0.03, air: 0.1, spray: 0.0022, kick: 0.7, recover: 9, semi: true, price: 200, reward: 300, team: 'CT', reload: 2.5, snd: [0.1, 1400, 9], cls: 'pistol', rl: 'pistol', kg: 0.9, cr: 0, sup: true },
  deagle: { name: 'Desert Eagle', slot: 2, dmg: 54, pen: 0.72, hpen: 0.85, fall: [8, 45, 0.6], rate: 0.25, mag: 7, res: 35, speed: 6.0, spread: 0.01, run: 0.06, air: 0.14, spray: 0.006, kick: 2.2, recover: 5, semi: true, price: 650, reward: 300, reload: 2.2, snd: [0.25, 1800, 6], cls: 'pistol', rl: 'pistol', kg: 1.9, cr: 700 },
  mp5: { name: 'MP5', slot: 1, dmg: 26, pen: 0.55, hpen: 0.55, fall: [5, 30, 0.5], rate: 0.08, mag: 30, res: 120, speed: 6.0, spread: 0.01, run: 0.018, air: 0.06, spray: 0.0016, kick: 0.45, recover: 8, price: 1500, reward: 600, reload: 2.6, snd: [0.1, 2200, 9], cls: 'smg', rl: 'smg', kg: 2.5, cr: 1300 },
  pump: { name: 'Pump Shotgun', slot: 1, dmg: 20, pellets: 9, pelletSpread: 0.045, hsMul: 3, pen: 0.5, hpen: 0.5, fall: [3, 16, 0.15], rate: 0.85, mag: 8, res: 32, speed: 5.8, spread: 0, run: 0.015, air: 0.05, spray: 0, kick: 2.4, recover: 4, semi: true, price: 1200, reward: 900, reload: 3.0, snd: [0.3, 1100, 5], cls: 'shotgun', rl: 'shell', kg: 3.4, cr: 1100 },
  galil: { name: 'Galil', slot: 1, dmg: 29, pen: 0.75, hpen: 0.7, fall: [8, 45, 0.65], rate: 0.09, mag: 35, res: 90, speed: 5.7, spread: 0.006, run: 0.075, air: 0.12, spray: 0.0032, kick: 0.85, recover: 6, price: 2000, reward: 300, team: 'T', reload: 2.9, snd: [0.18, 2000, 7], cls: 'rifle', rl: 'rifle', kg: 3.9, cr: 1800 },
  famas: { name: 'FAMAS', slot: 1, dmg: 29, pen: 0.7, hpen: 0.68, fall: [8, 45, 0.65], rate: 0.09, mag: 25, res: 90, speed: 5.7, spread: 0.006, run: 0.075, air: 0.12, spray: 0.003, kick: 0.8, recover: 6, price: 2250, reward: 300, team: 'CT', reload: 3.3, snd: [0.18, 2100, 7], cls: 'rifle', rl: 'bullpup', kg: 3.6, cr: 2000 },
  ak47: { name: 'AK-47', slot: 1, dmg: 35, pen: 0.77, hpen: 0.75, fall: [10, 55, 0.7], rate: 0.1, mag: 30, res: 90, speed: 5.5, spread: 0.0045, run: 0.09, air: 0.13, spray: 0.0037, kick: 1.05, recover: 6, price: 2500, reward: 300, team: 'T', reload: 2.5, snd: [0.22, 1700, 6], cls: 'rifle', rl: 'rifle', kg: 3.5, cr: 2400 },
  m4a1: { name: 'M4A1', slot: 1, dmg: 32, pen: 0.7, hpen: 0.68, fall: [12, 60, 0.75], rate: 0.09, mag: 30, res: 90, speed: 5.6, spread: 0.0032, run: 0.08, air: 0.12, spray: 0.0026, kick: 0.75, recover: 6.5, price: 3100, reward: 300, team: 'CT', reload: 3.1, snd: [0.14, 1300, 8], cls: 'rifle', rl: 'rifle', kg: 3.2, cr: 2900 },
  awp: { name: 'AWP', slot: 1, dmg: 110, pen: 0.93, hpen: 1, fall: [8, 50, 0.91], rate: 1.45, mag: 10, res: 30, speed: 4.8, spread: 0.0, run: 0.12, air: 0.25, spray: 0, kick: 3, recover: 3, semi: true, price: 4750, reward: 100, reload: 3.6, scope: true, sniper: true, zoom: 20, snd: [0.5, 900, 4], cls: 'sniper', rl: 'bolt', kg: 6.5, cr: 4500 },
  mac10: { name: 'MAC-10', slot: 1, dmg: 24, pen: 0.5, hpen: 0.5, fall: [4, 25, 0.45], rate: 0.075, mag: 30, res: 100, speed: 6.1, spread: 0.012, run: 0.016, air: 0.05, spray: 0.0019, kick: 0.5, recover: 8, price: 1050, reward: 600, team: 'T', reload: 2.6, smg: true, cls: 'smg', rl: 'smg', kg: 2.8, cr: 950 },
  mp9: { name: 'MP9', slot: 1, dmg: 25, pen: 0.55, hpen: 0.55, fall: [5, 28, 0.5], rate: 0.075, mag: 30, res: 120, speed: 6.1, spread: 0.01, run: 0.016, air: 0.05, spray: 0.0018, kick: 0.5, recover: 8.5, price: 1250, reward: 600, team: 'CT', reload: 2.3, smg: true, cls: 'smg', rl: 'smg', kg: 2.1, cr: 1150 },
  sg553: { name: 'SG 553', slot: 1, dmg: 33, pen: 0.8, hpen: 0.78, fall: [12, 60, 0.75], rate: 0.095, mag: 30, res: 90, speed: 5.4, spread: 0.004, run: 0.09, air: 0.13, spray: 0.0034, kick: 1.0, recover: 6, price: 3000, reward: 300, reload: 2.8, scope: true, zoom: 45, cls: 'rifle', rl: 'rifle', kg: 3.7, cr: 2800 },
  he: { name: 'HE Grenade', slot: 4, price: 300, speed: 6.2, reward: 300, cls: 'nade', kg: 0.4, cr: 250, nade: 'he' }
};
const spd = (kg) => +(6.45 - 0.25 * kg).toFixed(2); // move speed from weight (the v3.0 guns already sit on this line)
const NEW = {
  // ---- pistols (slot 2)
  p250: { name: 'P250', slot: 2, cls: 'pistol', rl: 'pistol', dmg: 38, pen: 0.64, hpen: 0.64, fall: [6, 34, 0.58], rate: 0.15, mag: 13, res: 26, kg: 0.8, spread: 0.009, run: 0.035, air: 0.11, spray: 0.003, kick: 1.0, recover: 8, semi: true, price: 300, reward: 300, reload: 2.2, cr: 250, m: { t: 'pistol', len: 0.19, col: 0x2a2b2e } },
  fiveseven: { name: 'Five-SeveN', slot: 2, cls: 'pistol', rl: 'pistol', dmg: 32, pen: 0.91, hpen: 0.91, fall: [6, 36, 0.66], rate: 0.15, mag: 20, res: 100, kg: 0.7, spread: 0.0085, run: 0.03, air: 0.1, spray: 0.0024, kick: 0.75, recover: 9, semi: true, price: 500, reward: 300, team: 'CT', reload: 2.2, cr: 420, m: { t: 'pistol', len: 0.21, col: 0x3a3a34, slide: 0x232320 } },
  tec9: { name: 'Tec-9', slot: 2, cls: 'pistol', rl: 'pistol', dmg: 33, pen: 0.9, hpen: 0.9, fall: [5, 28, 0.55], rate: 0.12, mag: 18, res: 90, kg: 1.4, spread: 0.011, run: 0.03, air: 0.1, spray: 0.0034, kick: 0.9, recover: 8, semi: true, price: 500, reward: 300, team: 'T', reload: 2.5, cr: 420, m: { t: 'pistol', len: 0.27, col: 0x26272a, shroud: true, magFwd: true } },
  cz75: { name: 'CZ75-Auto', slot: 2, cls: 'pistol', rl: 'pistol', dmg: 31, pen: 0.78, hpen: 0.78, fall: [5, 28, 0.5], rate: 0.1, mag: 12, res: 12, kg: 1.0, spread: 0.01, run: 0.035, air: 0.11, spray: 0.0042, kick: 0.85, recover: 8, price: 500, reward: 100, reload: 2.7, cr: 500, m: { t: 'pistol', len: 0.21, col: 0x2e2c2a, slide: 0x4a4038 } },
  r8: { name: 'R8 Revolver', slot: 2, cls: 'pistol', rl: 'revolver', dmg: 86, pen: 0.93, hpen: 0.93, fall: [8, 40, 0.62], rate: 0.5, mag: 8, res: 8, kg: 1.6, spread: 0.006, run: 0.08, air: 0.2, spray: 0.012, kick: 2.6, recover: 4, semi: true, price: 600, reward: 300, reload: 2.3, cr: 800, m: { t: 'revolver', len: 0.3, col: 0x7a7874 } },
  nambu: { name: 'Nambu-9', slot: 2, cls: 'pistol', rl: 'pistol', dmg: 30, pen: 0.55, hpen: 0.55, fall: [6, 32, 0.6], rate: 0.14, mag: 15, res: 90, kg: 0.8, spread: 0.0075, run: 0.03, air: 0.1, spray: 0.0024, kick: 0.7, recover: 9.5, semi: true, price: 300, reward: 300, reload: 2.1, cr: 300, m: { t: 'pistol', len: 0.2, col: 0x3a3226, slide: 0x2a2b2e } },
  // ---- SMGs
  ump45: { name: 'UMP-45', slot: 1, cls: 'smg', rl: 'smg', smg: true, dmg: 35, pen: 0.65, hpen: 0.65, fall: [4, 22, 0.42], rate: 0.09, mag: 25, res: 100, kg: 2.3, spread: 0.01, run: 0.018, air: 0.06, spray: 0.0021, kick: 0.62, recover: 7.5, price: 1200, reward: 600, reload: 3.5, cr: 1200, spray4: [0.95, 5, 1, 0.011, 1.0], m: { t: 'smg', len: 0.34, brl: 0.1, stock: 'fold', mag: 'straight', col: 0x232427 } },
  p90: { name: 'P90', slot: 1, cls: 'smg', rl: 'bullpup', smg: true, dmg: 26, pen: 0.69, hpen: 0.69, fall: [5, 28, 0.5], rate: 0.07, mag: 50, res: 100, kg: 2.6, spread: 0.011, run: 0.02, air: 0.06, spray: 0.0016, kick: 0.45, recover: 8.5, price: 2350, reward: 300, reload: 3.3, cr: 2100, spray4: [0.8, 6, -1, 0.012, 1.15], m: { t: 'p90', len: 0.5, col: 0x2a2c28 } },
  bizon: { name: 'PP-Bizon', slot: 1, cls: 'smg', rl: 'smg', smg: true, dmg: 27, pen: 0.57, hpen: 0.57, fall: [4, 24, 0.45], rate: 0.08, mag: 64, res: 120, kg: 2.4, spread: 0.011, run: 0.018, air: 0.06, spray: 0.0017, kick: 0.45, recover: 8, price: 1400, reward: 600, reload: 2.4, cr: 1250, spray4: [0.85, 6, 1, 0.013, 1.25], m: { t: 'smg', len: 0.38, brl: 0.14, stock: 'fold', mag: 'helical', col: 0x2b2a28, furn: 0x3a2a1c } },
  mp7: { name: 'MP7', slot: 1, cls: 'smg', rl: 'smg', smg: true, dmg: 29, pen: 0.62, hpen: 0.62, fall: [5, 26, 0.5], rate: 0.08, mag: 30, res: 120, kg: 1.9, spread: 0.0095, run: 0.016, air: 0.05, spray: 0.0018, kick: 0.5, recover: 8.5, price: 1500, reward: 600, reload: 3.1, cr: 1400, spray4: [0.9, 5, -1, 0.01, 1.1], m: { t: 'smg', len: 0.3, brl: 0.08, stock: 'slide', mag: 'pistolgrip', col: 0x242526 } },
  // ---- rifles
  aug: { name: 'AUG', slot: 1, cls: 'rifle', rl: 'bullpup', dmg: 28, pen: 0.9, hpen: 0.9, fall: [12, 60, 0.76], rate: 0.09, mag: 30, res: 90, kg: 3.6, spread: 0.0036, run: 0.08, air: 0.12, spray: 0.0028, kick: 0.82, recover: 6.5, price: 3300, reward: 300, team: 'CT', reload: 3.8, scope: true, zoom: 45, cr: 3000, spray4: [0.95, 7, 1, 0.011, 0.6], m: { t: 'bullpup', len: 0.62, col: 0x3a4a3a, scope: true } },
  type89: { name: 'Howa Type 89', slot: 1, cls: 'rifle', rl: 'rifle', dmg: 31, pen: 0.72, hpen: 0.7, fall: [12, 58, 0.74], rate: 0.085, mag: 30, res: 90, kg: 3.5, spread: 0.0035, run: 0.08, air: 0.12, spray: 0.0027, kick: 0.8, recover: 6.5, price: 2700, reward: 300, reload: 2.9, cr: 2500, spray4: [0.92, 7, -1, 0.011, 0.7], m: { t: 'rifle', len: 0.4, brl: 0.24, stock: 'fixed', mag: 'curved', col: 0x2c2d2a, furn: 0x2f3a2a } },
  scarh: { name: 'SCAR-H', slot: 1, cls: 'rifle', rl: 'rifle', dmg: 40, pen: 0.82, hpen: 0.8, fall: [14, 65, 0.78], rate: 0.12, mag: 20, res: 80, kg: 3.9, spread: 0.0035, run: 0.095, air: 0.14, spray: 0.004, kick: 1.25, recover: 5.5, price: 3400, reward: 300, reload: 3.0, cr: 3300, spray4: [1.15, 6, 1, 0.015, 0.55], m: { t: 'rifle', len: 0.42, brl: 0.24, stock: 'skeleton', mag: 'straight', rail: true, col: 0x8a7a5a, furn: 0x2a2a28 } },
  g36c: { name: 'G36C', slot: 1, cls: 'rifle', rl: 'rifle', dmg: 30, pen: 0.7, hpen: 0.68, fall: [10, 50, 0.7], rate: 0.08, mag: 30, res: 90, kg: 3.0, spread: 0.004, run: 0.075, air: 0.12, spray: 0.0026, kick: 0.7, recover: 7, price: 2600, reward: 300, reload: 2.8, cr: 2300, spray4: [0.88, 7, 1, 0.01, 0.75], m: { t: 'rifle', len: 0.36, brl: 0.16, stock: 'fold', mag: 'straight', handle: true, col: 0x262626 } },
  // ---- snipers and marksman rifles
  ssg08: { name: 'SSG 08', slot: 1, cls: 'sniper', rl: 'bolt', dmg: 88, pen: 0.85, hpen: 0.85, fall: [10, 60, 0.9], rate: 1.25, mag: 10, res: 90, kg: 3.8, spread: 0, run: 0.06, air: 0.05, spray: 0, kick: 2.2, recover: 3.5, semi: true, price: 1700, reward: 300, reload: 3.7, scope: true, sniper: true, zoom: 22, cr: 1800, m: { t: 'sniper', len: 0.44, brl: 0.5, stock: 'thumb', mag: 'box', col: 0x3a3e44, furn: 0x3a3e44 } },
  g3sg1: { name: 'G3SG1', slot: 1, cls: 'sniper', rl: 'rifle', dmg: 80, pen: 0.82, hpen: 0.82, fall: [10, 60, 0.85], rate: 0.25, mag: 20, res: 90, kg: 7.2, spread: 0.0012, run: 0.12, air: 0.25, spray: 0.004, kick: 1.9, recover: 4, price: 5000, reward: 300, team: 'T', reload: 4.7, scope: true, sniper: true, zoom: 25, cr: 5200, m: { t: 'sniper', len: 0.5, brl: 0.42, stock: 'fixed', mag: 'straight', col: 0x26272a, furn: 0x2a2b2e } },
  mk14: { name: 'Mk14 EBR', slot: 1, cls: 'sniper', rl: 'rifle', dmg: 55, pen: 0.8, hpen: 0.8, fall: [12, 62, 0.82], rate: 0.2, mag: 20, res: 60, kg: 5.1, spread: 0.002, run: 0.1, air: 0.18, spray: 0.0045, kick: 1.5, recover: 5, semi: true, price: 3200, reward: 300, reload: 3.1, scope: true, zoom: 40, cr: 3400, m: { t: 'rifle', len: 0.46, brl: 0.34, stock: 'chassis', mag: 'straight', rail: true, scope: true, col: 0x5a5440, furn: 0x2a2a28 } },
  // ---- shotguns
  xm1014: { name: 'XM1014', slot: 1, cls: 'shotgun', rl: 'shell', dmg: 20, pellets: 6, pelletSpread: 0.05, hsMul: 3, pen: 0.5, hpen: 0.5, fall: [3, 16, 0.15], rate: 0.35, mag: 7, res: 32, kg: 3.8, spread: 0, run: 0.015, air: 0.05, spray: 0, kick: 2.0, recover: 4, price: 2000, reward: 900, reload: 3.3, cr: 1900, m: { t: 'shotgun', len: 0.36, brl: 0.42, stock: 'fixed', col: 0x262628, furn: 0x262628 } },
  sawedoff: { name: 'Sawed-Off', slot: 1, cls: 'shotgun', rl: 'shell', dmg: 32, pellets: 8, pelletSpread: 0.07, hsMul: 3, pen: 0.5, hpen: 0.5, fall: [2, 10, 0.1], rate: 0.85, mag: 7, res: 32, kg: 2.6, spread: 0, run: 0.015, air: 0.05, spray: 0, kick: 2.6, recover: 4, semi: true, price: 1100, reward: 900, team: 'T', reload: 3.2, cr: 900, m: { t: 'shotgun', len: 0.3, brl: 0.22, stock: 'pistolgrip', col: 0x2c2a28, furn: 0x6b3f1e } },
  mag7: { name: 'MAG-7', slot: 1, cls: 'shotgun', rl: 'smg', dmg: 30, pellets: 6, pelletSpread: 0.04, hsMul: 3, pen: 0.5, hpen: 0.5, fall: [3, 18, 0.18], rate: 0.85, mag: 5, res: 32, kg: 3.0, spread: 0, run: 0.015, air: 0.05, spray: 0, kick: 2.3, recover: 4, semi: true, price: 1300, reward: 900, team: 'CT', reload: 2.5, cr: 1100, m: { t: 'shotgun', len: 0.32, brl: 0.3, stock: 'fold', mag: 'pistolgrip', col: 0x2a2b2e, furn: 0x2a2b2e } },
  // ---- LMGs
  m249: { name: 'M249', slot: 1, cls: 'lmg', rl: 'belt', dmg: 32, pen: 0.8, hpen: 0.8, fall: [12, 60, 0.75], rate: 0.08, mag: 100, res: 200, kg: 7.5, spread: 0.009, run: 0.12, air: 0.2, spray: 0.0034, kick: 1.0, recover: 6, price: 5200, reward: 300, reload: 5.7, cr: 4600, spray4: [1.05, 9, 1, 0.016, 0.45], m: { t: 'lmg', len: 0.5, brl: 0.36, stock: 'fixed', mag: 'box', col: 0x2a2b26, furn: 0x2a2b26 } },
  negev: { name: 'Negev', slot: 1, cls: 'lmg', rl: 'belt', dmg: 35, pen: 0.71, hpen: 0.7, fall: [10, 55, 0.7], rate: 0.067, mag: 150, res: 200, kg: 7.6, spread: 0.016, run: 0.13, air: 0.22, spray: 0.002, kick: 0.95, recover: 6, price: 1700, reward: 300, reload: 5.7, cr: 3800, spray4: [1.0, 10, -1, 0.02, 0.4], m: { t: 'lmg', len: 0.48, brl: 0.38, stock: 'fixed', mag: 'box', col: 0x2c2c2c, furn: 0x2c2c2c } },
  pkm: { name: 'PKM', slot: 1, cls: 'lmg', rl: 'belt', dmg: 37, pen: 0.84, hpen: 0.82, fall: [14, 62, 0.78], rate: 0.1, mag: 100, res: 100, kg: 7.5, spread: 0.01, run: 0.12, air: 0.2, spray: 0.0038, kick: 1.25, recover: 5.5, price: 4800, reward: 300, team: 'T', reload: 6.0, cr: 4400, spray4: [1.15, 8, -1, 0.017, 0.5], m: { t: 'lmg', len: 0.48, brl: 0.4, stock: 'skeleton', mag: 'box', col: 0x262626, furn: 0x7a4422 } },
  // ---- melee (slot 3: one of these replaces the knife)
  tanto: { name: 'Tanto', slot: 3, cls: 'melee', dmg: 45, stab: 60, swing: 45, rate: 0.38, mag: 0, res: 0, pen: 0.85, kg: 0.4, spread: 0, run: 0, kick: 0, reach: 2.1, price: 0, reward: 1500, cr: 400, m: { t: 'blade', len: 0.3, col: 0xc8c8cc, furn: 0x1a1210 } },
  hatchet: { name: 'Hatchet', slot: 3, cls: 'melee', dmg: 60, stab: 75, swing: 60, rate: 0.62, mag: 0, res: 0, pen: 0.9, kg: 0.9, spread: 0, run: 0, kick: 0, reach: 2.2, price: 0, reward: 1500, cr: 600, m: { t: 'axe', len: 0.38, col: 0x8a8a88, furn: 0x5a3a20 } },
  wakizashi: { name: 'Wakizashi', slot: 3, cls: 'melee', dmg: 65, stab: 80, swing: 65, rate: 0.55, mag: 0, res: 0, pen: 0.88, kg: 0.9, spread: 0, run: 0, kick: 0, reach: 2.6, price: 0, reward: 1500, cr: 1200, m: { t: 'blade', len: 0.6, col: 0xd8d8dc, furn: 0x2a1418, curve: true } },
  kanabo: { name: 'Kanabō', slot: 3, cls: 'melee', dmg: 72, stab: 90, swing: 72, rate: 0.85, mag: 0, res: 0, pen: 0.95, kg: 2.6, spread: 0, run: 0, kick: 0, reach: 2.5, price: 0, reward: 1500, cr: 900, m: { t: 'club', len: 0.75, col: 0x2a2420, furn: 0x5a5a58 } },
  // ---- grenades (slot 4)
  flash: { name: 'Flashbang', slot: 4, cls: 'nade', nade: 'flash', price: 200, reward: 300, kg: 0.3, cr: 150 },
  smoke: { name: 'Smoke Grenade', slot: 4, cls: 'nade', nade: 'smoke', price: 300, reward: 300, kg: 0.5, cr: 200 },
  molotov: { name: 'Molotov', slot: 4, cls: 'nade', nade: 'molotov', price: 400, reward: 300, kg: 0.6, cr: 300 }
};
for (const id in NEW) { const w = NEW[id]; if (w.slot !== 4 && w.speed == null) w.speed = w.slot === 3 ? +(6.4 - 0.1 * w.kg).toFixed(2) : spd(w.kg); }
const W = {}; for (const id in V3) W[id] = V3[id]; for (const id in NEW) W[id] = NEW[id];
// v3.0 spray patterns live in game.js; the new automatic guns bring theirs here
const SPRAY = { ak47: [1.05, 8, -1, 0.014, 0.62], m4a1: [0.95, 7, 1, 0.011, 0.55], galil: [1, 6, 1, 0.012, 0.8], famas: [0.95, 7, -1, 0.01, 0.9], sg553: [1, 7, 1, 0.012, 0.6],
  mp5: [0.9, 5, -1, 0.009, 1.1], mac10: [0.8, 4, 1, 0.014, 1.3], mp9: [0.85, 5, -1, 0.012, 1.2] }; // v3.0 patterns, unchanged
for (const id in NEW) if (NEW[id].spray4) SPRAY[id] = NEW[id].spray4;

// categories for the buy menu, loadout screen and the career armory
const CATS = [
  { id: 'pistol', name: 'Pistols', ids: ['glock', 'usp', 'p250', 'nambu', 'fiveseven', 'tec9', 'cz75', 'deagle', 'r8'] },
  { id: 'smg', name: 'SMGs', ids: ['mac10', 'mp9', 'mp7', 'ump45', 'mp5', 'bizon', 'p90'] },
  { id: 'rifle', name: 'Rifles', ids: ['galil', 'famas', 'g36c', 'type89', 'ak47', 'm4a1', 'sg553', 'aug', 'scarh'] },
  { id: 'sniper', name: 'Snipers', ids: ['ssg08', 'mk14', 'awp', 'g3sg1'] },
  { id: 'heavy', name: 'Shotguns & LMGs', ids: ['pump', 'sawedoff', 'mag7', 'xm1014', 'negev', 'm249', 'pkm'] },
  { id: 'melee', name: 'Melee', ids: ['knife', 'tanto', 'hatchet', 'wakizashi', 'kanabo'] },
  { id: 'nade', name: 'Grenades', ids: ['he', 'flash', 'smoke', 'molotov'] }
];
const GUNS = CATS.filter((c) => c.id !== 'melee' && c.id !== 'nade').flatMap((c) => c.ids);
const NADES = ['he', 'flash', 'smoke', 'molotov'], MELEE = ['knife', 'tanto', 'hatchet', 'wakizashi', 'kanabo'];

// ---------------------------------------------------------------- attachments
// slot: sight | muzzle | grip | mag. fits: weapon classes it mounts on. kg: weight added. lv: profile level that unlocks it for
// everyone (unlocks come from play only). Effects multiply or add to the weapon's stats in stats() below.
const ATT = {
  // sights: ADS zoom (multiplier on the field of view), how fast you aim down sights, and whether the ADS view uses the red-dot overlay
  reddot: { slot: 'sight', name: 'Red dot', fits: ['pistol', 'smg', 'rifle', 'shotgun', 'lmg'], kg: 0.15, lv: 2, ads: 0.9, zoom: 1.15, desc: 'Clear dot, a little faster to aim' },
  holo: { slot: 'sight', name: 'Holographic', fits: ['smg', 'rifle', 'shotgun', 'lmg'], kg: 0.3, lv: 5, ads: 0.95, zoom: 1.25, spreadAds: 0.92, desc: 'Wide window, tighter aimed spread' },
  acog: { slot: 'sight', name: 'Prism 3x', fits: ['rifle', 'lmg', 'smg'], kg: 0.45, lv: 9, ads: 1.25, zoom: 2.6, spreadAds: 0.85, scopeView: true, desc: '3x magnified scope view, slower to aim' },
  scope6: { slot: 'sight', name: 'Long scope 6x', fits: ['sniper'], kg: 0.3, lv: 14, zoomMul: 0.8, ads: 1.1, desc: 'Snipers: more zoom' },
  // muzzle devices
  supp: { slot: 'muzzle', name: 'Suppressor', fits: ['pistol', 'smg', 'rifle', 'sniper', 'lmg'], kg: 0.45, lv: 4, sup: true, dmg: 0.94, range: 0.85, rv: 0.95, desc: 'Quiet shots, no tracers, shorter range' },
  comp: { slot: 'muzzle', name: 'Compensator', fits: ['pistol', 'smg', 'rifle', 'lmg'], kg: 0.2, lv: 3, rv: 0.86, rh: 1.05, loud: 1.2, desc: 'Less climb, louder' },
  brake: { slot: 'muzzle', name: 'Muzzle brake', fits: ['rifle', 'sniper', 'lmg', 'shotgun'], kg: 0.25, lv: 7, rv: 0.92, rh: 0.75, kick: 0.85, desc: 'Less sideways sway and kick' },
  choke: { slot: 'muzzle', name: 'Choke', fits: ['shotgun'], kg: 0.15, lv: 6, pellet: 0.72, desc: 'Shotguns: tighter pellet spread' },
  // under-barrel
  vert: { slot: 'grip', name: 'Vertical grip', fits: ['smg', 'rifle', 'lmg', 'shotgun'], kg: 0.2, lv: 2, rv: 0.86, ads: 1.05, desc: 'Less climb' },
  angled: { slot: 'grip', name: 'Angled grip', fits: ['smg', 'rifle', 'lmg'], kg: 0.15, lv: 6, ads: 0.82, first: 0.85, desc: 'Faster to aim, softer first shot' },
  laser: { slot: 'grip', name: 'Laser module', fits: ['pistol', 'smg', 'rifle', 'shotgun'], kg: 0.12, lv: 8, hip: 0.75, desc: 'Tighter spread when not aiming' },
  bipod: { slot: 'grip', name: 'Bipod', fits: ['lmg', 'sniper'], kg: 0.5, lv: 11, crouchRecoil: 0.55, desc: 'Much less recoil while crouched' },
  // magazines
  ext: { slot: 'mag', name: 'Extended mag', fits: ['pistol', 'smg', 'rifle', 'sniper', 'shotgun'], kg: 0.3, lv: 5, magMul: 1.5, reload: 1.15, desc: '+50% rounds, slower reload' },
  fast: { slot: 'mag', name: 'Fast mag', fits: ['pistol', 'smg', 'rifle', 'sniper', 'lmg'], kg: 0.1, lv: 10, reload: 0.75, desc: '25% faster reload' },
  drum: { slot: 'mag', name: 'Drum', fits: ['smg', 'rifle'], kg: 0.9, lv: 15, magMul: 2, reload: 1.35, desc: 'Double rounds, slow reload, heavy' }
};
const SLOTS = ['sight', 'muzzle', 'grip', 'mag'];
// which attachments a weapon can take: by class, with a few exceptions (built-in scopes, guns too small for grips)
function fits(id, aid) {
  const w = W[id], a = ATT[aid]; if (!w || !a || w.slot >= 3) return false;
  if (a.fits.indexOf(w.cls) < 0) return false;
  if (a.slot === 'sight' && w.scope && aid !== 'scope6') return false; // scoped rifles keep their optic
  if (aid === 'scope6' && !w.sniper) return false;
  if (a.slot === 'grip' && w.slot === 2 && aid !== 'laser') return false;
  if (a.slot === 'mag' && (w.rl === 'shell' || w.rl === 'revolver' || w.rl === 'belt') && aid !== 'fast') return false;
  if (aid === 'fast' && (w.rl === 'shell' || w.rl === 'revolver')) return false;
  if (aid === 'drum' && (id === 'p90' || id === 'bizon')) return false;
  if (aid === 'supp' && (id === 'usp' || w.cls === 'shotgun')) return false; // the USP-S already has one
  return true;
}
function options(id) { const out = {}; for (const s of SLOTS) out[s] = Object.keys(ATT).filter((k) => ATT[k].slot === s && fits(id, k)); return out; }
// clean an attachment map {sight, muzzle, grip, mag} (from storage or the network): only real, fitting ids
function clean(id, att) {
  const o = {}; if (!att || typeof att !== 'object') return o;
  for (const s of SLOTS) { const k = att[s]; if (typeof k === 'string' && ATT[k] && ATT[k].slot === s && fits(id, k)) o[s] = k; }
  return o;
}
const keyOf = (att) => SLOTS.map((s) => (att && att[s]) || '').join('.');
// weight of a weapon with its attachments
function weight(id, att) { const w = W[id]; if (!w) return 0; let kg = w.kg || 0; for (const s of SLOTS) if (att && att[s] && ATT[att[s]]) kg += ATT[att[s]].kg; return +kg.toFixed(2); }
// the weapon as it fires with these attachments (a new object; the base table is never changed)
const statCache = new Map();
function stats(id, att) {
  const w = W[id]; if (!w) return null; att = att || {};
  const key = id + '|' + keyOf(att); if (statCache.has(key)) return statCache.get(key);
  const o = Object.assign({}, w); o.id = id; o.rv = 1; o.rh = 1; o.ads = w.cls === 'sniper' ? 0.32 : w.cls === 'lmg' ? 0.38 : w.cls === 'pistol' ? 0.16 : 0.24; o.adsZoom = w.cls === 'pistol' ? 1.1 : 1.15; o.spreadAds = 0.65; o.hip = 1; o.first = 1; o.crouchRecoil = 1;
  for (const s of SLOTS) {
    const a = att[s] && ATT[att[s]]; if (!a || !fits(id, att[s])) continue;
    if (a.ads) o.ads *= a.ads; if (a.zoom) o.adsZoom = a.zoom; if (a.spreadAds) o.spreadAds *= a.spreadAds; if (a.scopeView) o.scopeView = true;
    if (a.zoomMul && o.zoom) o.zoom = Math.round(o.zoom * a.zoomMul);
    if (a.sup) o.sup = true; if (a.dmg) o.dmg = +(o.dmg * a.dmg).toFixed(2);
    if (a.range && o.fall) o.fall = [o.fall[0] * a.range, o.fall[1] * a.range, o.fall[2]];
    if (a.rv) o.rv *= a.rv; if (a.rh) o.rh *= a.rh; if (a.kick) o.kick = +(o.kick * a.kick).toFixed(3); if (a.loud) o.loud = a.loud;
    if (a.pellet && o.pelletSpread) o.pelletSpread = +(o.pelletSpread * a.pellet).toFixed(4);
    if (a.first) o.first *= a.first; if (a.hip) o.hip *= a.hip; if (a.crouchRecoil) o.crouchRecoil *= a.crouchRecoil;
    if (a.magMul && o.mag) o.mag = Math.round(o.mag * a.magMul); if (a.reload && o.reload) o.reload = +(o.reload * a.reload).toFixed(2);
  }
  o.kg = weight(id, att);
  if (w.slot <= 2) o.speed = +((w.speed || spd(w.kg)) - 0.25 * (o.kg - (w.kg || 0))).toFixed(2);
  o.noise = o.sup ? 14 : Math.round(45 * (o.loud || 1));
  statCache.set(key, o); return o;
}
// 0..1 ratings for the loadout screen bars
function ratings(id, att) {
  const s = stats(id, att); if (!s) return null; if (s.slot >= 3) return { damage: Math.min(1, (s.stab || s.dmg || 0) / 100), rate: s.rate ? Math.min(1, 0.3 / s.rate) : 0, mobility: Math.min(1, (s.speed || 6) / 6.4) };
  const dps = (s.dmg * (s.pellets || 1) * 0.55) / s.rate;
  return { damage: Math.min(1, s.dmg * (s.pellets ? s.pellets * 0.45 : 1) / 110), rate: Math.min(1, 0.07 / s.rate), dps: Math.min(1, dps / 520),
    control: Math.max(0, Math.min(1, 1.25 - s.kick * s.rv * 0.55)), range: s.fall ? Math.min(1, (s.fall[1] * (0.4 + s.fall[2])) / 80) : 0.3,
    mobility: Math.min(1, (s.speed || 5) / 6.3), reload: s.reload ? Math.max(0, Math.min(1, 1.3 - s.reload / 5)) : 0, pen: s.pen || 0 };
}
// v4.0 hit zones: damage multiplier and whether body armour covers it
const ZONES = { head: { mul: 4, armor: 'helmet', name: 'head' }, chest: { mul: 1, armor: 'vest', name: 'chest' }, stomach: { mul: 1.25, armor: 'vest', name: 'stomach' },
  arm: { mul: 1, armor: 'vest', name: 'arm' }, leg: { mul: 0.75, armor: null, name: 'leg' } };
// damage of a bullet to a zone through armour: returns { hp, armor } lost. pen: the weapon's armour penetration (0..1).
function zoneDamage(raw, zone, pen, hpen, hsMul, armor, helmet) {
  const Z = ZONES[zone] || ZONES.chest; let d = raw * (zone === 'head' ? (hsMul || 4) : Z.mul), lost = 0;
  const covered = Z.armor === 'helmet' ? helmet && armor > 0 : Z.armor === 'vest' ? armor > 0 : false;
  if (covered) { const p = zone === 'head' && hpen != null ? hpen : pen; const absorbed = d * (1 - p); d -= absorbed; lost = absorbed / 2; }
  return { hp: d, armor: lost };
}
window.HGBArsenal = { W, NEW, V3, SPRAY, CATS, GUNS, NADES, MELEE, ATT, SLOTS, fits, options, clean, keyOf, weight, stats, ratings, ZONES, zoneDamage, spd };
if (typeof module !== 'undefined') module.exports = window.HGBArsenal;
})();
