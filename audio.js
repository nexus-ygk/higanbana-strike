// Higanbana Strike v3.0: synthesized sound (WebAudio only, no audio files).
// Buses: master -> compressor -> speakers; effects, music and UI feed master. Positional sounds go through an HRTF PannerNode plus
// a distance low-pass and gain, so far shots sound duller and quieter and you can hear which side a sound is on.
// Exposes window.HGBAudio.
(function () {
'use strict';
let AC = null, master = null, sfx = null, music = null, ui = null, comp = null, NB = null;
const vol = { master: 0.6, sfx: 1, music: 0.5 };
const L = { x: 0, y: 0, z: 0 };
function init() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return true; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = AC.createGain(); master.connect(comp); comp.connect(AC.destination);
    sfx = AC.createGain(); sfx.connect(master); music = AC.createGain(); music.connect(master); ui = AC.createGain(); ui.connect(master);
    NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
    if (AC.listener.positionX) { AC.listener.forwardX.value = 0; AC.listener.forwardY.value = 0; AC.listener.forwardZ.value = -1; AC.listener.upY.value = 1; }
    return true;
  } catch (e) { AC = null; return false; }
}
function applyVol() { if (!AC) return; master.gain.value = vol.master; sfx.gain.value = vol.sfx; music.gain.value = vol.music * 0.8; ui.gain.value = 0.9; }
function setVolumes(m, s, mu) { vol.master = m; vol.sfx = s; vol.music = mu; applyVol(); }
// listener follows the camera: position + forward vector (yaw/pitch) each frame
function setListener(x, y, z, fx, fy, fz) {
  L.x = x; L.y = y; L.z = z; if (!AC) return;
  const l = AC.listener, t = AC.currentTime;
  if (l.positionX) { l.positionX.setValueAtTime(x, t); l.positionY.setValueAtTime(y, t); l.positionZ.setValueAtTime(z, t); l.forwardX.setValueAtTime(fx, t); l.forwardY.setValueAtTime(fy, t); l.forwardZ.setValueAtTime(fz, t); l.upX.setValueAtTime(0, t); l.upY.setValueAtTime(1, t); l.upZ.setValueAtTime(0, t); }
  else { l.setPosition(x, y, z); l.setOrientation(fx, fy, fz, 0, 1, 0); }
}
const distTo = (p) => p ? Math.hypot(p.x - L.x, p.y - L.y, p.z - L.z) : 0;
// output chain for one sound: [distance low-pass] -> [panner] -> gain -> bus
function chain(pos, gain, bus, opt) {
  opt = opt || {};
  const g = AC.createGain(); g.gain.value = gain; g.connect(bus || sfx);
  if (!pos) return { input: g, d: 0 };
  const d = distTo(pos);
  if (d < 0.6) return { input: g, d };
  const p = AC.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; p.refDistance = 1; p.maxDistance = 10000;
  if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(opt.minLp || 500, 19000 * Math.exp(-d / (opt.lpK || 22))); lp.Q.value = 0.5;
  const att = 1 / (1 + d / (opt.ref || 9)); g.gain.value = gain * att;
  lp.connect(p); p.connect(g);
  return { input: lp, d };
}
function env(g, t, peak, a, dcy) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy); }
// filtered noise burst
function nz(out, t, dur, type, f, q, peak, a, f2) {
  a = a || 0.002;
  const s = AC.createBufferSource(); s.buffer = NB; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  const g = AC.createGain(); env(g, t, peak, a || 0.002, dur); s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + a + 0.05);
}
// oscillator with pitch glide
function osc(out, t, type, f0, f1, dur, peak, a) {
  const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const g = AC.createGain(); env(g, t, peak, a || 0.003, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + (a || 0.003) + 0.05);
}
const rv = (x, k) => x * (1 + (Math.random() - 0.5) * k);
// ---------------------------------------------------------------- guns: crack (supersonic snap) + body (powder) + thump (low end) + tail (echo off the walls)
const GUN = {
  glock:  { crack: 3400, body: 1000, thump: 150, bd: 0.08, tail: 0.35, tf: 1500, g: 0.75 },
  usp:    { crack: 1600, body: 650, thump: 95, bd: 0.05, tail: 0.12, tf: 900, g: 0.42, sup: true },
  deagle: { crack: 2500, body: 520, thump: 85, bd: 0.17, tail: 0.85, tf: 900, g: 1.2 },
  mp5:    { crack: 3000, body: 1050, thump: 125, bd: 0.07, tail: 0.3, tf: 1600, g: 0.72 },
  mac10:  { crack: 3700, body: 1350, thump: 160, bd: 0.055, tail: 0.24, tf: 1800, g: 0.66 },
  mp9:    { crack: 3500, body: 1200, thump: 140, bd: 0.06, tail: 0.28, tf: 1700, g: 0.68 },
  pump:   { crack: 1700, body: 420, thump: 70, bd: 0.22, tail: 1.0, tf: 750, g: 1.3 },
  galil:  { crack: 2800, body: 800, thump: 100, bd: 0.1, tail: 0.55, tf: 1200, g: 1.0 },
  famas:  { crack: 3100, body: 880, thump: 112, bd: 0.09, tail: 0.5, tf: 1300, g: 0.95 },
  ak47:   { crack: 2300, body: 640, thump: 82, bd: 0.13, tail: 0.72, tf: 1000, g: 1.12 },
  m4a1:   { crack: 2900, body: 900, thump: 102, bd: 0.09, tail: 0.5, tf: 1250, g: 0.95 },
  sg553:  { crack: 2600, body: 720, thump: 94, bd: 0.11, tail: 0.65, tf: 1100, g: 1.05 },
  awp:    { crack: 2000, body: 380, thump: 58, bd: 0.26, tail: 1.6, tf: 700, g: 1.5 }
};
// v4.0: the new guns borrow a profile by class (with their own pitch), and a suppressor turns any gun into the quiet version
const GUNC = { pistol: 'glock', smg: 'mp5', rifle: 'ak47', sniper: 'awp', shotgun: 'pump', lmg: 'galil' };
const supCache = {};
function profile(id, sup) {
  const A = window.HGBArsenal, w = A && A.W[id]; let P = GUN[id];
  if (!P && w) { const b = GUN[w.cls === 'pistol' && w.dmg > 60 ? 'deagle' : GUNC[w.cls]] || GUN.ak47, k = 1 + ((w.dmg || 30) - 30) * -0.006; P = GUN[id] = Object.assign({}, b, { crack: b.crack * k, body: b.body * k, thump: b.thump * (w.cls === 'lmg' ? 0.85 : 1), g: b.g * (w.cls === 'lmg' ? 1.1 : 1) }); }
  P = P || GUN.ak47; if (!sup || P.sup) return P;
  return supCache[id] || (supCache[id] = Object.assign({}, P, { sup: true, crack: P.crack * 0.6, body: P.body * 0.75, tail: P.tail * 0.25, g: P.g * 0.45, bd: P.bd * 0.7 }));
}
function shot(id, pos, own, sup) {
  if (!AC) return; const P = profile(id, sup), t = AC.currentTime + 0.002;
  const c = chain(own ? null : pos, P.g * (own ? 0.85 : 1), sfx, { ref: 14, lpK: 30, minLp: 420 });
  const far = Math.min(1, c.d / 60), o = c.input;
  if (!P.sup) nz(o, t, 0.03, 'highpass', rv(P.crack, 0.1), 0.7, 0.9 * (1 - far * 0.6), 0.001);
  nz(o, t, P.bd, 'bandpass', rv(P.body, 0.12), 0.8, P.sup ? 0.9 : 1.1, 0.002);
  osc(o, t, 'sine', rv(P.thump * 1.9, 0.08), P.thump * 0.5, P.bd * 1.3, P.sup ? 0.5 : 0.85, 0.002);
  if (P.sup) nz(o, t, 0.06, 'highpass', 4200, 0.5, 0.25, 0.001); // the hiss of a suppressor
  // tail: the shot ringing off the walls; louder relative to the crack when far away
  nz(o, t + 0.012, P.tail, 'lowpass', rv(P.tf, 0.1), 0.6, 0.22 + 0.35 * far, 0.02);
  if (!own && c.d > 25) nz(o, t + 0.09 + c.d / 600, P.tail * 0.8, 'lowpass', P.tf * 0.6, 0.5, 0.12 * far, 0.03); // distant echo
  if (own) { nz(sfx, t + 0.03, 0.03, 'bandpass', 4500, 3, 0.05, 0.001); } // action clack
}
// ---------------------------------------------------------------- footsteps by surface
function step(surf, pos, v) {
  if (!AC || v <= 0.01) return; const t = AC.currentTime + 0.001, c = chain(pos, v, sfx, { ref: 5, lpK: 14 }), o = c.input;
  switch (surf) {
    case 'metal': nz(o, t, 0.05, 'bandpass', rv(2800, 0.2), 3, 0.7); osc(o, t, 'sine', rv(640, 0.1), 600, 0.2, 0.18); osc(o, t, 'sine', rv(1490, 0.1), 1450, 0.14, 0.1); osc(o, t, 'sine', 110, 70, 0.05, 0.5); break;
    case 'wood': nz(o, t, 0.06, 'bandpass', rv(750, 0.2), 2, 0.9); osc(o, t, 'sine', rv(200, 0.15), 120, 0.08, 0.6); break;
    case 'dirt': for (let i = 0; i < 3; i++) nz(o, t + i * 0.011 * rv(1, 0.6), 0.04, 'lowpass', rv(1500, 0.3), 0.7, 0.55 - i * 0.12); osc(o, t, 'sine', 95, 60, 0.05, 0.4); break;
    case 'carpet': nz(o, t, 0.07, 'lowpass', rv(520, 0.2), 0.7, 0.8); osc(o, t, 'sine', 90, 60, 0.05, 0.35); break;
    default: nz(o, t, 0.035, 'bandpass', rv(2300, 0.2), 1.6, 0.75); osc(o, t, 'sine', rv(130, 0.1), 70, 0.05, 0.55); // stone / concrete
  }
}
function land(surf, pos, v) { if (!AC) return; step(surf, pos, v); const t = AC.currentTime, c = chain(pos, v, sfx, { ref: 5 }); osc(c.input, t, 'sine', 120, 50, 0.12, 0.8); nz(c.input, t, 0.08, 'lowpass', 600, 0.7, 0.5); }
// ---------------------------------------------------------------- weapon handling
function reloadPart(id, part, pos) {
  if (!AC) return; const t = AC.currentTime + 0.001, c = chain(pos, pos ? 0.7 : 0.55, sfx, { ref: 4, lpK: 12 }), o = c.input;
  const pistol = id === 'glock' || id === 'usp' || id === 'deagle';
  if (part === 'out') { nz(o, t, 0.02, 'highpass', 3000, 1, 0.6); nz(o, t + 0.02, 0.09, 'bandpass', 1400, 1.5, 0.35, 0.01, 900); }
  else if (part === 'in') { nz(o, t, 0.05, 'bandpass', 900, 1.2, 0.6); nz(o, t + 0.045, 0.02, 'highpass', pistol ? 3800 : 3200, 2, 0.9); osc(o, t + 0.045, 'square', pistol ? 2100 : 1700, 1500, 0.02, 0.06); }
  else if (part === 'bolt') { nz(o, t, 0.07, 'bandpass', 1200, 2, 0.45, 0.01, 3000); nz(o, t + 0.11, 0.03, 'highpass', 2600, 1.5, 1.0); osc(o, t + 0.11, 'square', 900, 600, 0.03, 0.08); }
  else if (part === 'pump') { nz(o, t, 0.06, 'bandpass', 1700, 2, 0.8, 0.005, 900); nz(o, t + 0.13, 0.05, 'bandpass', 1100, 2, 0.9, 0.005, 2200); }
  else if (part === 'shell') { nz(o, t, 0.03, 'bandpass', 2200, 3, 0.6); osc(o, t, 'sine', 600, 500, 0.04, 0.15); }
  else if (part === 'slide') { nz(o, t, 0.04, 'bandpass', 2600, 2, 0.6, 0.005, 4000); nz(o, t + 0.06, 0.025, 'highpass', 3000, 2, 0.8); }
}
function draw() { if (!AC) return; const t = AC.currentTime; nz(sfx, t, 0.14, 'bandpass', 600, 0.8, 0.12, 0.03, 2000); nz(sfx, t + 0.16, 0.02, 'highpass', 3200, 2, 0.25); }
function dry() { if (!AC) return; const t = AC.currentTime; nz(sfx, t, 0.015, 'highpass', 3500, 2, 0.4); osc(sfx, t, 'square', 1300, 1200, 0.02, 0.05); }
function knife(variant, pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.5, sfx, { ref: 4 }); const up = variant === 2; nz(c.input, t, up ? 0.12 : 0.18, 'bandpass', up ? 1400 : 700, 1.4, 0.7, 0.02, up ? 4000 : 3200); }
function knifeHit(pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.8, sfx, { ref: 4 }); nz(c.input, t, 0.08, 'lowpass', 900, 1, 0.9); osc(c.input, t, 'sine', 160, 70, 0.1, 0.6); }
function throwNade() { if (!AC) return; const t = AC.currentTime; nz(sfx, t, 0.02, 'highpass', 4000, 2, 0.4); nz(sfx, t + 0.05, 0.2, 'bandpass', 500, 1, 0.3, 0.05, 1600); }
function bounce(pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.5, sfx, { ref: 5 }); osc(c.input, t, 'triangle', rv(1500, 0.2), 1200, 0.08, 0.25); nz(c.input, t, 0.03, 'bandpass', 3000, 2, 0.4); }
// ---------------------------------------------------------------- feedback
function hit() { if (!AC) return; const t = AC.currentTime; nz(ui, t, 0.05, 'lowpass', 900, 1, 0.55); osc(ui, t, 'sine', 220, 120, 0.05, 0.25); }
function headshot() { if (!AC) return; const t = AC.currentTime; for (const [f, g, d] of [[2450, 0.25, 0.4], [3720, 0.13, 0.3], [5150, 0.07, 0.2]]) osc(ui, t, 'sine', f, f * 0.995, d, g, 0.001); nz(ui, t, 0.015, 'highpass', 5000, 1, 0.3); }
function kill(hs) { if (!AC) return; const t = AC.currentTime + (hs ? 0.08 : 0.02); osc(ui, t, 'sine', 660, 660, 0.12, 0.16); osc(ui, t + 0.06, 'sine', 990, 990, 0.2, 0.14); osc(ui, t, 'sine', 110, 55, 0.18, 0.3); }
function hurt(head, pitch) { if (!AC) return; const t = AC.currentTime, vp = pitch || 1; osc(sfx, t, 'sine', (head ? 300 : 170) * vp, 60 * vp, 0.12, 0.45); nz(sfx, t, 0.07, 'lowpass', head ? 2500 : 700, 1, 0.45); if (head) osc(sfx, t, 'sine', 3000, 2900, 0.5, 0.06); }
// ---------------------------------------------------------------- bomb
function beep(pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.45, sfx, { ref: 10, lpK: 40 }); osc(c.input, t, 'sine', 2350, 2350, 0.09, 0.7, 0.002); osc(c.input, t, 'square', 4700, 4700, 0.04, 0.05, 0.002); }
function plantKey(i, pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.35, sfx, { ref: 6 }); osc(c.input, t, 'sine', [1320, 1480, 1180, 1560, 1250, 1400, 1660][i % 7], 0, 0.07, 0.5); }
function planted(pos) { if (!AC) return; const t = AC.currentTime; osc(music, t, 'sawtooth', 220, 220, 0.6, 0.12, 0.01); osc(music, t, 'sine', 110, 108, 0.9, 0.25, 0.01); const c = chain(pos, 0.5, sfx, { ref: 8 }); nz(c.input, t, 0.05, 'highpass', 3000, 1, 0.6); osc(c.input, t + 0.05, 'square', 880, 880, 0.12, 0.08); }
function defuseTick(pos) { if (!AC) return; const t = AC.currentTime, c = chain(pos, 0.35, sfx, { ref: 5 }); nz(c.input, t, 0.025, 'highpass', 3500, 2, 0.5); }
function defused() { if (!AC) return; const t = AC.currentTime; [1320, 990, 660].forEach((f, i) => osc(sfx, t + i * 0.09, 'sine', f, f, 0.12, 0.25)); nz(sfx, t + 0.3, 0.03, 'highpass', 2500, 2, 0.5); }
function boom(pos, big) {
  if (!AC) return; const t = AC.currentTime, c = chain(pos, big ? 1.8 : 1.3, sfx, { ref: big ? 40 : 22, lpK: 60, minLp: 300 }), o = c.input;
  osc(o, t, 'sine', 70, 28, big ? 2.0 : 1.3, 1.2, 0.005); nz(o, t, big ? 2.2 : 1.4, 'lowpass', 520, 0.6, 1.3, 0.005, 160); nz(o, t, 0.25, 'bandpass', 1800, 0.6, 0.7, 0.002);
  for (let i = 0; i < 8; i++) nz(o, t + 0.1 + Math.random() * 0.7, 0.03, 'highpass', 2500 + Math.random() * 2500, 1, 0.12);
}
// ---------------------------------------------------------------- music: stingers + a quiet menu theme (D miyako-bushi scale)
const SCALE = [146.83, 155.56, 196.0, 220.0, 233.08, 293.66, 311.13, 392.0, 440.0, 466.16, 587.33];
function pluck(t, f, g, dur, bus) { const b = bus || music; osc(b, t, 'triangle', f, f * 0.998, dur || 1.2, g, 0.004); osc(b, t, 'sine', f * 2, f * 2, (dur || 1.2) * 0.5, g * 0.35, 0.004); nz(b, t, 0.03, 'bandpass', f * 4, 3, g * 0.5, 0.001); }
function roundStart() { if (!AC) return; const t = AC.currentTime + 0.02; [5, 7, 8].forEach((n, i) => pluck(t + i * 0.13, SCALE[n], 0.22, 0.9)); }
function roundEnd(win) { if (!AC) return; const t = AC.currentTime + 0.02; (win ? [3, 5, 8, 10] : [7, 6, 4, 1]).forEach((n, i) => pluck(t + i * 0.12, SCALE[n], 0.24, 1.4)); osc(music, t, 'sine', win ? 146.83 : 116.54, 0, 1.6, 0.15, 0.05); }
function matchEnd(win) { if (!AC) return; const t = AC.currentTime + 0.05; (win ? [0, 3, 5, 7, 8, 10] : [9, 8, 6, 4, 2, 1]).forEach((n, i) => pluck(t + i * 0.16, SCALE[n], 0.26, 1.8)); }
let menuOn = false, menuTimer = 0, drone = null;
function menuMusic(on) {
  if (!AC || on === menuOn) return; menuOn = on; clearTimeout(menuTimer);
  if (on) {
    const g = AC.createGain(); g.gain.setValueAtTime(0.0001, AC.currentTime); g.gain.linearRampToValueAtTime(0.05, AC.currentTime + 3); g.connect(music);
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(g);
    const o1 = AC.createOscillator(), o2 = AC.createOscillator(); o1.type = o2.type = 'sawtooth'; o1.frequency.value = 73.42; o2.frequency.value = 73.9; o1.connect(lp); o2.connect(lp); o1.start(); o2.start();
    drone = { g, o1, o2 };
    const next = () => { if (!menuOn) return; const t = AC.currentTime; pluck(t, SCALE[Math.floor(Math.random() * SCALE.length)], 0.07 + Math.random() * 0.05, 2.2); if (Math.random() < 0.3) pluck(t + 0.18, SCALE[Math.floor(Math.random() * 6) + 4], 0.05, 1.8); menuTimer = setTimeout(next, 1100 + Math.random() * 1700); };
    menuTimer = setTimeout(next, 600);
  } else if (drone) { const d = drone; drone = null; const t = AC.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(0.0001, t + 0.8); d.o1.stop(t + 0.9); d.o2.stop(t + 0.9); }
}
// ---------------------------------------------------------------- UI and cases
function click(kind) { if (!AC) return; const t = AC.currentTime; if (kind === 'buy') { osc(ui, t, 'sine', 900, 1300, 0.06, 0.15); nz(ui, t, 0.04, 'bandpass', 3000, 2, 0.15); } else if (kind === 'deny') { osc(ui, t, 'square', 220, 180, 0.08, 0.06); } else { osc(ui, t, 'sine', 1500, 1300, 0.03, 0.12); nz(ui, t, 0.012, 'highpass', 4500, 1, 0.12); } }
function caseTick(i) { if (!AC) return; const t = AC.currentTime; osc(ui, t, 'square', 1500 + (i % 5) * 60, 1300, 0.018, 0.05); nz(ui, t, 0.01, 'highpass', 5000, 1, 0.08); }
function caseReveal(order) { if (!AC) return; const t = AC.currentTime; const notes = order >= 5 ? [5, 7, 8, 10, 12] : order >= 3 ? [5, 7, 8, 10] : [5, 7, 8]; notes.forEach((n, i) => pluck(t + i * 0.08, (SCALE[n] || SCALE[10] * 1.5) * (order >= 6 ? 1.5 : 1), 0.16, 1.4, ui)); if (order >= 5) for (let i = 0; i < 10; i++) osc(ui, t + 0.3 + i * 0.05, 'sine', 3000 + Math.random() * 3000, 0, 0.2, 0.03); }
function levelUp() { if (!AC) return; const t = AC.currentTime; [3, 5, 7, 8, 10].forEach((n, i) => pluck(t + i * 0.09, SCALE[n] * 2, 0.15, 1.6, ui)); osc(ui, t, 'sine', 293.66, 293.66, 1.5, 0.12, 0.05); }
window.HGBAudio = { init, get ctx() { return AC; }, setVolumes, setListener, shot, step, land, reloadPart, draw, dry, knife, knifeHit, throwNade, bounce, hit, headshot, kill, hurt, beep, plantKey, planted, defuseTick, defused, boom, roundStart, roundEnd, matchEnd, menuMusic, click, caseTick, caseReveal, levelUp, GUN };
})();
