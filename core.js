// Higanbana Strike v4.1 core: the pure, testable parts of the simulation (no three.js, no DOM).
// Source-style movement, the fixed-step clock, first-shot accuracy and recoil, the bots' human-like aim, grenade lobs and keybinds.
// Loaded by index.html before game.js (window.HGBCore) and by the Node tests (module.exports).
(function (root) {
  'use strict';
  // ------------------------------------------------------------ movement (game unit = meter, 1 Source unit = 0.0254 m)
  const U = 0.0254;
  const P = {
    U, GRAV: 800 * U, JUMP_V: 301.993 * U,
    // v4.1: CS:GO ground values (sv_friction 5.2, sv_stopspeed 80, sv_accelerate 5.5): crisper stops, so counter-strafing works
    FRICTION: 5.2, STOPSPEED: 80 * U, ACCEL: 5.5,
    AIR_ACCEL: 100, AIR_CAP: 30 * U, // bhop-server air control (sv_airaccelerate 100), air wishspeed capped at 30 u/s
    STEP: 0.45, RAD: 0.38, STAND_EYE: 1.62, DUCK_EYE: 1.15, DUCK_LIFT: 0.3, BODY_H: 1.78, DUCK_BODY_H: 1.22,
    TICK: 1 / 64 // v4.1: the whole simulation runs at a fixed 64 Hz (CS tick); rendering interpolates between ticks
  };
  function accel(v, wish, wishspeed, acc, dt) {
    const cur = v.x * wish.x + v.z * wish.z, add = wishspeed - cur; if (add <= 0) return;
    const s = Math.min(acc * wishspeed * dt, add); v.x += wish.x * s; v.z += wish.z * s;
  }
  function airAccel(v, wish, wishspeed, dt) {
    const ws = Math.min(wishspeed, P.AIR_CAP);
    const cur = v.x * wish.x + v.z * wish.z, add = ws - cur; if (add <= 0) return;
    const s = Math.min(P.AIR_ACCEL * wishspeed * dt, add); v.x += wish.x * s; v.z += wish.z * s;
  }
  function friction(v, dt) {
    const sp = Math.hypot(v.x, v.z); if (sp < 0.01) { v.x = v.z = 0; return; }
    const drop = Math.max(sp, P.STOPSPEED) * P.FRICTION * dt, ns = Math.max(0, sp - drop) / sp; v.x *= ns; v.z *= ns;
  }
  // One movement tick for an actor { pos, vel, ducked, onGround, jumpMul }. world: floorH(x,z,y), blocked(x,z,y,body), ceilH(x,z,y).
  // Swept, axis-separated move (slides along walls instead of stopping), steps up anything below STEP (blocked() ignores it,
  // floorH() lifts the feet), and v4.1 snaps down stairs and small drops while walking so the player stays grounded
  // (no airborne spread or camera hop on every stair). Pure: the same inputs always give the same result.
  function pmove(a, wish, wishspeed, dt, jump, world) {
    const v = a.vel, p = a.pos, y0 = p.y, body = a.ducked ? P.DUCK_BODY_H : P.BODY_H;
    let fh = world.floorH(p.x, p.z, p.y);
    let onG = p.y <= fh + 0.02 && v.y <= 0.01, jumped = false; const wasOnG = onG;
    if (onG && jump) { v.y = P.JUMP_V * (a.jumpMul || 1); onG = false; jumped = true; } // jump before friction: no ground friction on the landing tick
    if (onG) { friction(v, dt); accel(v, wish, wishspeed, P.ACCEL, dt); v.y = 0; }
    else { airAccel(v, wish, wishspeed, dt); v.y -= P.GRAV * dt; }
    const n = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / 0.25)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const nx = p.x + v.x * h; if (!world.blocked(nx, p.z, p.y, body)) p.x = nx; else v.x = 0;
      const nz = p.z + v.z * h; if (!world.blocked(p.x, nz, p.y, body)) p.z = nz; else v.z = 0;
    }
    p.y += v.y * dt;
    if (v.y > 0) { const c = world.ceilH(p.x, p.z, y0); if (p.y + body > c) { p.y = Math.max(y0, c - body); v.y = 0; } }
    fh = world.floorH(p.x, p.z, Math.max(y0, p.y));
    if (p.y < fh) { p.y = fh; if (v.y < 0) v.y = 0; }
    else if (wasOnG && !jumped && p.y - fh <= P.STEP + 0.01 && p.y > fh) { p.y = fh; v.y = 0; } // v4.1 ground snap (stairs down)
    const landed = !wasOnG && !jumped && p.y <= fh + 0.02 && v.y <= 0.01;
    a.onGround = p.y <= fh + 0.02 && v.y <= 0.01;
    return { onG: a.onGround, jumped, landed, stepUp: a.onGround && wasOnG ? p.y - y0 : 0 };
  }
  // wish direction from the movement keys and the view yaw (yaw 0 looks down -z; yaw quantized so host and client agree exactly)
  const qYaw = (y) => Math.round(y * 5000) / 5000;
  function wishDir(inp, yaw, out) {
    const s = Math.sin(yaw), c = Math.cos(yaw); let x = 0, z = 0;
    if (inp.f) { x -= s; z -= c; } if (inp.b) { x += s; z += c; }
    if (inp.r) { x += c; z -= s; } if (inp.l) { x -= c; z += s; }
    const L = Math.hypot(x, z); out = out || { x: 0, y: 0, z: 0 }; out.x = L ? x / L : 0; out.y = 0; out.z = L ? z / L : 0; return out;
  }
  // ------------------------------------------------------------ fixed-step clock: run fn(TICK) as often as real time allows, report alpha
  function stepper(step, maxSteps) {
    const st = { acc: 0, alpha: 0, step: step || P.TICK, ticks: 0,
      advance(dt, fn) { st.acc += Math.max(0, dt); let n = 0; const cap = maxSteps || 8;
        while (st.acc >= st.step - 1e-9 && n < cap) { st.acc -= st.step; n++; st.ticks++; fn(st.step); }
        if (n >= cap && st.acc > st.step) st.acc = 0; // way behind (tab was hidden): drop the backlog instead of spiralling
        st.alpha = Math.max(0, Math.min(1, st.acc / st.step)); return n; } };
    return st;
  }
  // ------------------------------------------------------------ weapons
  // v4.1 first-shot accuracy: the first bullet after the spray has recovered, standing (or walking slower than 34% of top speed)
  // on the ground, goes where the crosshair is (rifles and pistols ~0.15x base inaccuracy, like CS)
  function firstShotK(heat, speed, top, onGround, sniper) { if (!onGround || heat >= 0.5 || speed > top * 0.34) return 1; return sniper ? 0.5 : 0.15; }
  // deterministic spray: shot n (1-based) -> [pitch, yaw] view kick. P = [up, swingStart, dir, amp, freq] from arsenal.js
  function recoilStep(w, n, Pat) {
    const rv = (w.rv || 1) * (n <= 1 ? (w.first || 1) : 1), rh = w.rh || 1;
    if (!Pat) return [0.012 * w.kick * (n < 9 ? 1 : 0.3) * rv, (n > 6 ? Math.sin(n * 0.7) * 0.012 : Math.sin(n * 1.7) * 0.0015) * w.kick * rh];
    const up = Pat[0], sw = Pat[1], dir = Pat[2], amp = Pat[3], f = Pat[4], climb = n < sw + 2 ? 1 : 0.28;
    const yaw = n > sw ? dir * Math.sin((n - sw) * f) * amp : dir * 0.0012 * n;
    return [0.012 * w.kick * up * climb * rv, yaw * w.kick * rh];
  }
  function recoilClimb(w, heat, Pat) { let p = 0; for (let n = 1; n <= Math.floor(heat); n++) p += recoilStep(w, n, Pat)[0]; return p; }
  // recovery: after `wait` s without shooting, heat and view kick decay exponentially at the gun's recover rate
  function recoverK(rec, dt) { return Math.exp(-dt * rec); }
  // ------------------------------------------------------------ bots: human-like aim
  // The crosshair is a damped spring toward a goal angle with a hard angular-speed cap, so it never teleports.
  // On a new target the goal is off by a flick error (over- or undershoot that grows with the turn); once the flick lands
  // the error decays (micro-correction) over `corr` seconds. D: { turn (spring rad/s), maxTurn (rad/s), flick (error share), corr (s) }
  function aimInit(s, yaw, pitch) { s.yaw = yaw; s.pitch = pitch; s.vy = 0; s.vp = 0; s.offY = 0; s.offP = 0; s.phase = 'track'; return s; }
  function aimAcquire(s, tyaw, tpitch, D, rnd) {
    const turn = Math.abs(wrapA(tyaw - s.yaw)), r = rnd || Math.random;
    const over = (r() < 0.62 ? 1 : -0.7) * D.flick * (0.6 + r() * 0.8); // people overshoot big flicks more often than they undershoot
    s.offY = Math.sign(wrapA(tyaw - s.yaw)) * turn * over + (r() - 0.5) * 0.02;
    s.offP = (r() - 0.5) * Math.min(0.12, turn * D.flick * 0.5);
    s.phase = turn > 0.08 ? 'flick' : 'track';
  }
  function aimStep(s, tyaw, tpitch, D, dt) {
    if (s.phase === 'flick' && Math.abs(wrapA(tyaw + s.offY - s.yaw)) < 0.03) s.phase = 'track';
    { const k = Math.exp(-dt / Math.max(0.02, D.corr) * (s.phase === 'track' ? 1 : 0.35)); s.offY *= k; s.offP *= k; } // the correction starts while the flick is still landing
    const w = D.turn, z = 0.8, gy = wrapA(tyaw + s.offY - s.yaw), gp = tpitch + s.offP - s.pitch; // slightly underdamped: a quick hand, a small settle
    s.vy += (w * w * gy - 2 * z * w * s.vy) * dt; s.vp += (w * w * gp - 2 * z * w * s.vp) * dt;
    const cap = D.maxTurn; if (Math.abs(s.vy) > cap) s.vy = Math.sign(s.vy) * cap; if (Math.abs(s.vp) > cap * 0.6) s.vp = Math.sign(s.vp) * cap * 0.6;
    s.yaw = wrapA(s.yaw + s.vy * dt); s.pitch = Math.max(-1.5, Math.min(1.5, s.pitch + s.vp * dt));
    return Math.hypot(wrapA(tyaw - s.yaw), tpitch - s.pitch); // remaining error to the true target
  }
  function wrapA(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  // ------------------------------------------------------------ grenades: launch speed for a lob at `pitch` to land `dist` away, `dy` higher
  function lobSpeed(dist, dy, pitch, g) {
    const c = Math.cos(pitch), den = 2 * c * c * (dist * Math.tan(pitch) - dy); if (den <= 0) return null;
    return Math.sqrt(g * dist * dist / den);
  }
  // ------------------------------------------------------------ keybinds (KeyboardEvent.code); Esc is always pause
  const BINDS = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', crouch: 'ControlLeft', crouch2: 'KeyC', walk: 'ShiftLeft', sprint: 'KeyV',
    leanL: 'KeyZ', leanR: 'KeyX', reload: 'KeyR', use: 'KeyE', drop: 'KeyG', inspect: 'KeyF', buy: 'KeyB', rebuy: 'KeyN', autobuy: 'KeyM',
    primary: 'Digit1', secondary: 'Digit2', melee: 'Digit3', nade: 'Digit4', last: 'KeyQ', board: 'Tab', emote: 'KeyT' };
  const BIND_NAMES = { fwd: 'Forward', back: 'Back', left: 'Strafe left', right: 'Strafe right', jump: 'Jump (also mouse wheel)', crouch: 'Crouch', crouch2: 'Crouch (alt)', walk: 'Walk (silent)', sprint: 'Sprint (hold)',
    leanL: 'Lean left', leanR: 'Lean right', reload: 'Reload', use: 'Use · plant · defuse', drop: 'Drop', inspect: 'Inspect', buy: 'Buy menu', rebuy: 'Quick buy: rebuy last', autobuy: 'Quick buy: auto-buy',
    primary: 'Primary', secondary: 'Pistol', melee: 'Melee', nade: 'Grenades (again to cycle)', last: 'Last weapon', board: 'Scoreboard', emote: 'Emote (then 1-5)' };
  const keyOK = (c) => typeof c === 'string' && /^[A-Za-z0-9]{1,20}$/.test(c) && c !== 'Escape';
  // saved binds: known actions with valid codes; a code bound twice keeps only its first action, the other falls back to default
  function cleanBinds(b) {
    const out = {}, used = new Set(); b = b && typeof b === 'object' ? b : {};
    for (const k in BINDS) { const c = b[k] === '' ? '' : keyOK(b[k]) ? b[k] : BINDS[k]; if (c && used.has(c)) out[k] = ''; else { out[k] = c; if (c) used.add(c); } }
    return out;
  }
  function keyLabel(c) {
    if (!c) return '—'; const m = /^(Key|Digit)(.)$/.exec(c); if (m) return m[2];
    return ({ Space: 'Space', ControlLeft: 'Ctrl', ControlRight: 'R-Ctrl', ShiftLeft: 'Shift', ShiftRight: 'R-Shift', AltLeft: 'Alt', Tab: 'Tab', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=' })[c] || c.replace(/^Numpad/, 'Num ').replace(/^Arrow/, '');
  }
  const api = { P, U, accel, airAccel, friction, pmove, wishDir, qYaw, stepper, firstShotK, recoilStep, recoilClimb, recoverK, aimInit, aimAcquire, aimStep, wrapA, lobSpeed, BINDS, BIND_NAMES, cleanBinds, keyLabel };
  root.HGBCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
