// HIGANBANA STRIKE v2.0 - a Counter-Strike: Source style browser FPS. Builds its own UI.
// Weapon finishes (procedural patterns) live in skins.js, loaded before art.js.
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
const VERSION = 'v2.1.0';
const DEBUG = /[?&]debug\b/.test(location.search);

// ------------------------------------------------------------ settings (storage may be blocked in a sandboxed iframe)
// v1.3 key (adds the map choice); v1.2 and v1.1 settings are still read (and migrated on the next save) so nothing is lost
const SKEY = 'hgb_strike_settings_v13', SKEY_OLDS = ['hgb_strike_settings_v12', 'hgb_strike_settings_v11'];
// v1.4 adds crosshair style (xhColor/xhSize/xhGap/xhDot), hit markers and match length (first to 5 or 8); older saves keep their values
const settings = { sens: 1.6, fov: 90, vol: 0.6, autobhop: true, speedo: true, diff: 2, map: 'higanbana', xhColor: 'green', xhSize: 8, xhGap: 4, xhDot: false, hitmarker: true, matchLen: 8 };
try {
  const ls = window.localStorage, s = JSON.parse(ls.getItem(SKEY) || SKEY_OLDS.map((k) => ls.getItem(k)).find((v) => v) || '{}');
  if (s && typeof s === 'object') for (const k in settings) if (typeof s[k] === typeof settings[k]) settings[k] = s[k];
} catch (e) { /* no storage */ }
settings.diff = Math.max(0, Math.min(3, Math.round(+settings.diff || 0)));
if (settings.matchLen !== 5 && settings.matchLen !== 8) settings.matchLen = 8;
const XH_COLORS = { green: '#4f4', red: '#ff3b3b', cyan: '#3cf2ff', yellow: '#ffe14a', white: '#ffffff', pink: '#ff5ad1' };
if (!XH_COLORS[settings.xhColor]) settings.xhColor = 'green';
settings.xhSize = Math.max(2, Math.min(16, +settings.xhSize || 8)); settings.xhGap = Math.max(0, Math.min(14, +settings.xhGap || 0));
if (!window.HGBMaps || !window.HGBMaps.list[settings.map]) settings.map = 'higanbana';
function saveSettings() { try { window.localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (e) { /* no storage */ } }
// equipped weapon finishes { weaponId: skinId }
const SKINS_KEY = 'hgb_strike_skins_v12';
const SKINS = window.HGBSkins || null;
const equippedSkins = {};
const skinFits = (wid, sid) => !!(SKINS && SKINS.get(sid) && (wid === 'knife') === !!SKINS.get(sid).knife);
try { const s = JSON.parse(window.localStorage.getItem(SKINS_KEY) || '{}'); if (s && typeof s === 'object') for (const k in s) if (typeof s[k] === 'string' && skinFits(k, s[k])) equippedSkins[k] = s[k]; } catch (e) { /* no storage */ }
// v1.4 career stats (local only): matches, wins, rounds, kills, deaths, headshots, best match, wins per map
const STATS_KEY = 'hgb_strike_stats_v14';
const blankStats = () => ({ matches: 0, wins: 0, losses: 0, roundsWon: 0, roundsLost: 0, kills: 0, deaths: 0, hs: 0, plants: 0, defuses: 0, bestKills: 0, maps: {} });
const stats = blankStats();
try { const s = JSON.parse(window.localStorage.getItem(STATS_KEY) || '{}'); if (s && typeof s === 'object') for (const k in stats) if (typeof s[k] === typeof stats[k]) stats[k] = s[k]; } catch (e) { /* no storage */ }
function saveStats() { try { window.localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (e) { /* no storage: stats last this visit */ } }
// v2.0 credits + inventory (fake in-game currency, earned by playing; nothing is ever bought with real money)
const INV_KEY = 'hgb_strike_inv_v20';
const inv = { credits: 500, items: [], opened: 0, earned: 0, last: null, nextUid: 1 };
let storageOk = true;
try { const s = JSON.parse(window.localStorage.getItem(INV_KEY) || 'null'); if (s && typeof s === 'object') { for (const k in inv) if (typeof s[k] === typeof inv[k]) inv[k] = s[k]; if (!Array.isArray(inv.items)) inv.items = []; inv.items = inv.items.filter((it) => it && typeof it.w === 'string' && typeof it.f === 'string' && skinFits(it.w, it.f)); } } catch (e) { storageOk = false; }
// finishes equipped in v1.2-v1.4 (when every finish was free) are kept: they go into the inventory once
for (const w in equippedSkins) if (!inv.items.some((it) => it.w === w && it.f === equippedSkins[w])) inv.items.push({ uid: inv.nextUid++, w, f: equippedSkins[w], legacy: true });
// v2.1: every item carries its own float (wear) and pattern seed. v2.0 items get a random roll once, then it is saved.
let migrated21 = 0;
for (const it of inv.items) { if (typeof it.uid !== 'number') it.uid = inv.nextUid++; if (typeof it.float !== 'number' || typeof it.seed !== 'number') { const r = SKINS ? SKINS.roll(it.f) : { float: 0.25, seed: 0 }; it.float = r.float; it.seed = r.seed; migrated21++; } }
// equipped items are stored per weapon by item uid; the renderer gets a skin key (finish@float@seed) per weapon
const EQUIP_KEY = 'hgb_strike_equip_v21';
const equipUid = {};
try { const s = JSON.parse(window.localStorage.getItem(EQUIP_KEY) || 'null'); if (s && typeof s === 'object') { for (const w in s) if (inv.items.some((it) => it.uid === s[w] && it.w === w)) equipUid[w] = s[w]; } else for (const w in equippedSkins) { const it = inv.items.find((x) => x.w === w && x.f === equippedSkins[w]); if (it) equipUid[w] = it.uid; } } catch (e) { /* no storage */ }
function itemKey(it) { return SKINS && SKINS.keyOf ? SKINS.keyOf(it.f, it.float, it.seed) : it.f; }
function syncEquipped() { for (const k in equippedSkins) delete equippedSkins[k]; for (const w in equipUid) { const it = inv.items.find((x) => x.uid === equipUid[w]); if (it) equippedSkins[w] = itemKey(it); else delete equipUid[w]; } }
syncEquipped();
function saveEquip() { try { window.localStorage.setItem(EQUIP_KEY, JSON.stringify(equipUid)); window.localStorage.setItem(SKINS_KEY, JSON.stringify(Object.fromEntries(Object.entries(equippedSkins).map(([w, k]) => [w, k.split('@')[0]])))); } catch (e) { /* no storage */ } }
function saveInv() { try { window.localStorage.setItem(INV_KEY, JSON.stringify(inv)); } catch (e) { storageOk = false; /* sandboxed: inventory lasts this visit */ } }
saveInv(); if (migrated21) saveEquip();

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
#menu .difftip{color:#b89a6a;font-size:12px;margin:2px 0 4px 72px;min-height:15px}
@media (max-height:640px){#menu h1{font-size:40px}#menu h1 b{font-size:54px}#menu .tag{margin:6px 0 12px}#menu button{min-height:34px;padding:6px 14px}#menu #play{min-height:42px;margin-top:8px}.panel{max-height:94vh;overflow:auto}}
#ver{position:absolute;left:7vw;bottom:22px;color:#b89a6a;font-size:13px;letter-spacing:2px}
#hint{left:50%;bottom:96px;transform:translateX(-50%);font-size:13px;color:#fff;opacity:.9;text-align:center}
#prog{left:50%;top:60%;transform:translateX(-50%);width:240px;height:10px;border:1px solid #ffb000;display:none;border-radius:3px}#prog i{display:block;height:100%;background:#ffb000;width:0}
body.inmenu .hud,body.inmenu #scope{display:none!important}
#fps{left:198px;top:14px;font-size:11px;color:#fff;opacity:.7}
#speedo small{font-size:12px;margin-left:8px;opacity:.85}
#xh b{position:absolute;border-radius:50%;box-shadow:0 0 1px #000}
#hm{left:50%;top:50%;width:0;height:0;opacity:0}#hm i{position:absolute;width:9px;height:2px;background:#fff;box-shadow:0 0 2px #000}#hm.hs i{background:#ff3b3b}
#hm i:nth-child(1){left:-14px;top:-10px;transform:rotate(45deg)}#hm i:nth-child(2){left:5px;top:-10px;transform:rotate(-45deg)}#hm i:nth-child(3){left:-14px;top:8px;transform:rotate(-45deg)}#hm i:nth-child(4){left:5px;top:8px;transform:rotate(45deg)}
#stats table{border-collapse:collapse;font-size:14px;min-width:380px}#stats td{padding:4px 10px 4px 0;border-bottom:1px solid rgba(122,90,44,.3)}#stats td:last-child{color:#fff;text-align:right}
.xc{min-width:0;width:22px;height:22px;padding:0;margin-left:3px;border:2px solid #333}.xc.on{border-color:#fff}
.dif{min-width:64px;margin-left:3px}
#skins{width:min(920px,96vw);max-height:94vh;overflow:auto}
.skwrap{display:flex;gap:14px;align-items:flex-start}
#skTabs{display:flex;flex-direction:column;gap:2px;min-width:140px}
#skTabs .tab{padding:6px 10px;cursor:pointer;border-left:3px solid transparent;font-size:13px;border-radius:2px}
#skTabs .tab:hover{background:#3a2c18}#skTabs .tab.on{background:#4a3a20;border-left-color:#c8102e}
#skTabs .tab small{display:block;font-size:10px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
.skmain{flex:1;min-width:0}
#skPrev{display:block;width:100%;height:210px;border-radius:4px;background:radial-gradient(ellipse at 50% 60%,#3a1a1e 0,#140c0c 70%)}
#skName{margin:8px 0 10px;font-size:15px;color:#fff;min-height:20px}#skName b{font-weight:normal}
#skGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;max-height:38vh;overflow:auto;padding:2px}
.sk{cursor:pointer;background:#1c1612;border:1px solid #3a2c1c;border-bottom:3px solid var(--rc);border-radius:3px;padding:5px;font-size:11px;text-align:center;color:#fff}
.sk:hover{background:#2a2016}.sk.on{outline:2px solid #fff;background:#2e2216}
.sk img,.sk .none{width:100%;height:48px;object-fit:cover;display:block;border-radius:2px;margin-bottom:4px}
.sk .none{background:repeating-linear-gradient(45deg,#2a2a2c 0 6px,#232325 6px 12px)}
.sk .r{color:var(--rc);font-size:10px;display:block;margin-top:2px}
@media (max-width:700px){.skwrap{flex-direction:column}#skTabs{flex-direction:row;flex-wrap:wrap}}
#shop{width:min(960px,96vw);max-height:94vh;overflow:auto}
#shopHead{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:12px;flex-wrap:wrap}
.cr{color:#ffd24a;font-weight:bold;font-size:18px}.cr small{color:#b89a6a;font-weight:normal;font-size:12px;margin-left:8px}
.cases{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.case{background:#1c1612;border:1px solid #3a2c1c;border-top:4px solid var(--cc);border-radius:4px;padding:10px}
.case h3{margin:0 0 6px;color:#fff;font-size:15px}.case .odds{font-size:11px;line-height:1.6}
.case .sw{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0}.case .sw img{width:30px;height:18px;border-radius:2px;border-bottom:2px solid var(--rc)}
#reelBox{position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;z-index:20;flex-direction:column;align-items:center;justify-content:center;color:#fff}
#reelWin{position:relative;width:min(900px,94vw);height:150px;overflow:hidden;background:#120d0b;border:1px solid #7a5a2c;border-radius:4px}
#reel{position:absolute;left:0;top:10px;display:flex;gap:6px;will-change:transform}
#reel .ri{width:124px;height:128px;flex:none;background:linear-gradient(180deg,#221a14,#16110d);border-bottom:5px solid var(--rc);border-radius:3px;padding:6px;font-size:11px;text-align:center;box-sizing:border-box}
#reel .ri img{width:100%;height:66px;object-fit:cover;border-radius:2px;display:block;margin-bottom:4px}
#reel .ri b{display:block;color:#ffdca0;font-size:10px;font-weight:normal}
#reelMark{position:absolute;left:50%;top:0;bottom:0;width:3px;background:#ffd24a;box-shadow:0 0 10px #ffb000;transform:translateX(-50%);z-index:2}
#reelRes{margin-top:18px;min-height:90px;text-align:center}#reelRes .nm{font-size:22px}#reelRes .rr{font-size:14px;margin:4px 0 10px}
#award{position:fixed;left:50%;top:44%;transform:translateX(-50%);background:rgba(18,14,12,.94);border:1px solid #7a5a2c;border-radius:6px;padding:14px 22px;color:#ffdca0;display:none;z-index:6;font-size:14px;min-width:320px}
#award h3{margin:0 0 8px;color:#ffd24a}#award td{padding:2px 12px 2px 0}#award td:last-child{text-align:right;color:#fff}
#mCredits{color:#ffd24a;margin-left:10px;font-size:14px}
.sk .cnt{display:block;font-size:10px;opacity:.7}
#market{width:min(1000px,96vw);max-height:94vh;overflow:auto}
#mkTabs{display:flex;gap:6px;margin:6px 0 10px}#mkTabs button{background:#2a2016;color:#ffdca0;border:1px solid #5a4428;padding:6px 14px;cursor:pointer;border-radius:3px;font:inherit;font-size:13px}#mkTabs button.on{background:#4a3a20;border-color:#c8102e;color:#fff}
.mrow{display:grid;grid-template-columns:64px 1fr 120px 92px 220px;gap:10px;align-items:center;background:#1c1612;border:1px solid #3a2c1c;border-left:4px solid var(--rc);border-radius:3px;padding:6px 8px;margin-bottom:5px;font-size:12px;color:#e8d8b8}
.mrow img{width:64px;height:36px;object-fit:cover;border-radius:2px;display:block}.mrow .nm{color:#fff;font-size:13px}.mrow .pr{color:#ffd24a;font-size:14px;text-align:right}
.mrow .act{display:flex;gap:5px;justify-content:flex-end;align-items:center}.mrow .act input{width:70px;background:#120d0b;color:#fff;border:1px solid #5a4428;padding:4px;font:inherit;font-size:12px}
.mrow .act button{background:#3a2a18;color:#ffdca0;border:1px solid #7a5a2c;padding:4px 8px;cursor:pointer;border-radius:2px;font:inherit;font-size:12px}.mrow .act button:disabled{opacity:.4;cursor:default}
.mrow svg{display:block}.up{color:#5c5}.dn{color:#e55}
#mkList{max-height:58vh;overflow:auto;padding-right:4px}
#mkToast{position:fixed;left:50%;top:12%;transform:translateX(-50%);background:rgba(18,14,12,.94);border:1px solid #7a5a2c;border-radius:6px;padding:8px 16px;color:#ffd24a;display:none;z-index:30;font-size:14px}
#inspInfo{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);background:rgba(0,0,0,.55);border-radius:4px;padding:6px 14px;color:#e8d8b8;font-size:13px;text-align:center;display:none;pointer-events:none;z-index:4}
@media (max-width:760px){.mrow{grid-template-columns:56px 1fr 80px}.mrow svg{display:none}.mrow .act{grid-column:span 3}}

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
<div id="xh" class="hud"><i></i><i></i><i></i><i></i><b></b></div><div id="hm" class="hud"><i></i><i></i><i></i><i></i></div>
<div id="speedo" class="hud"></div>
<div id="hpbox" class="hud"><span class="box"><canvas id="icoHp" width="52" height="52"></canvas><b id="hp">100</b></span><span class="box"><canvas id="icoAr" width="52" height="52"></canvas><b id="ar">0</b></span></div>
<div id="money" class="hud">$800</div>
<div id="ammo" class="hud box"></div>
<div id="hint" class="hud"></div>
<div id="prog" class="hud"><i></i></div>
<div id="buy" class="panel"></div>
<div id="board" class="panel"></div>
<div id="pause" class="panel"><h2>PAUSED</h2><div class="row" id="resume">Resume</div><div class="row" id="pSettings">Settings</div><div class="row" id="pControls">Controls</div><div class="row" id="pSkins">Inventory</div><div class="row" id="pShop">Shop · cases</div><div class="row" id="pMarket">Market</div><div class="row" id="pStats">Stats</div><div class="row" id="quit">Quit to menu</div></div>
<div id="settings" class="panel"><h2>SETTINGS</h2>
 <div class="set"><span>Mouse sensitivity</span><input type="range" id="sens" min="0.3" max="5" step="0.05"><b id="sensV"></b></div>
 <div class="set"><span>Field of view</span><input type="range" id="fov" min="75" max="100" step="1"><b id="fovV"></b></div>
 <div class="set"><span>Volume</span><input type="range" id="vol" min="0" max="1" step="0.05"><b id="volV"></b></div>
 <div class="set"><span>Auto-bhop (hold Space)</span><button class="tog" id="autobhop"></button></div>
 <div class="set"><span>Speedometer</span><button class="tog" id="speedoT"></button></div>
 <div class="set"><span>Crosshair color</span><span style="min-width:0" id="xhCols"></span></div>
 <div class="set"><span>Crosshair size</span><input type="range" id="xhSize" min="2" max="16" step="1"><b id="xhSizeV"></b></div>
 <div class="set"><span>Crosshair gap</span><input type="range" id="xhGap" min="0" max="14" step="1"><b id="xhGapV"></b></div>
 <div class="set"><span>Center dot</span><button class="tog" id="xhDot"></button></div>
 <div class="set"><span>Hit markers</span><button class="tog" id="hitmk"></button></div>
 <div class="set"><span>Match length</span><span style="min-width:0"><button class="tog mlen" data-l="5">First to 5</button><button class="tog mlen" data-l="8">First to 8</button></span></div>
 <div class="set"><span>Bot difficulty</span><span style="min-width:0"><button class="tog dif" data-d="0">Easy</button><button class="tog dif" data-d="1">Normal</button><button class="tog dif" data-d="2">Hard</button><button class="tog dif" data-d="3">Expert</button></span></div>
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
 <tr><td>G</td><td>Drop the bomb (if you carry it), else your primary</td></tr>
 <tr><td>Tab</td><td>Scoreboard</td></tr>
 <tr><td>Esc</td><td>Pause</td></tr>
 <tr><td>Arrow keys</td><td>Look, when the mouse can't be captured (or hold right-click and drag)</td></tr>
 </table>
 <div class="tips">Bhop tips: hold Space or scroll the wheel to jump on landing. Air strafe: in the air, release W, hold A or D and turn the mouse the same way (A + mouse left, D + mouse right). Holding W in the air gains nothing. Air acceleration is bhop-server style (sv_airaccelerate 100): flick the mouse with A/D held to turn hard in the air, even a full 180° in one or two jumps.<br>Shooting: stand still or crouch for accuracy. Running, and especially jumping, throws shots wide; SMGs and pistols forgive moving the most.</div>
 <button class="pbtn" id="ctlBack">Back</button>
</div>
<div id="stats" class="panel"><h2>CAREER STATS</h2><div id="statsBody"></div><button class="pbtn" id="stBack">Back</button> <button class="pbtn" id="stReset">Reset stats</button></div>
<div id="shop" class="panel"><h2>SHOP · WEAPON CASES</h2><div id="shopHead"></div><div class="cases" id="cases"></div>
 <div style="opacity:.65;margin-top:10px;font-size:12px">Credits are a fake in-game currency earned by finishing matches. There is no real money in Higanbana Strike: credits can't be bought or cashed out, and items only sell for credits on the in-game Market.</div>
 <button class="pbtn" id="shBack">Back</button> <button class="pbtn" id="shInv">Inventory</button>
</div>
<div id="market" class="panel"><h2>MARKET</h2><div id="mkHead"></div><div id="mkTabs"><button data-t="buy">Buy</button><button data-t="sell">Sell</button><button data-t="mine">My listings</button><button data-t="log">History</button></div><div id="mkList"></div>
 <div style="opacity:.65;margin-top:8px;font-size:12px">Fake in-game credits only. Sales pay the price minus a 5% market fee. Listings near the market price sell within seconds; asks more than 12% over market don't sell. Prices drift each day.</div>
 <button class="pbtn" id="mkBack">Back</button> <button class="pbtn" id="mkInv">Inventory</button>
</div>
<div id="mkToast"></div><div id="inspInfo"></div>
<div id="reelBox"><div id="reelWin"><div id="reelMark"></div><div id="reel"></div></div><div id="reelRes"></div></div>
<div id="award"></div>
<div id="skins" class="panel"><h2>INVENTORY · EQUIP SKINS</h2>
 <div class="skwrap"><div id="skTabs"></div><div class="skmain"><canvas id="skPrev" width="560" height="210"></canvas><div id="skName"></div><div id="skGrid"></div></div></div>
 <button class="pbtn" id="skBack">Back</button>
</div>
<div id="menu">
 <canvas id="lilyart" width="900" height="1000"></canvas>
 <h1>HIGANBANA <b>STRIKE</b></h1><div class="tag" id="maptag">❀ de_higanbana · 5v5 bomb defusal ❀</div>
 <div class="grp"><label>Map</label>${(window.HGBMaps ? window.HGBMaps.order : ['higanbana']).map((id) => `<button data-map="${id}">${id[0].toUpperCase() + id.slice(1)}</button>`).join('')}</div>
 <div class="grp"><label>Team</label><button data-team="T" class="on">Terrorists</button><button data-team="CT">Counter-Terrorists</button></div>
 <div class="grp"><label>Bots</label><button data-diff="0">Easy</button><button data-diff="1">Normal</button><button data-diff="2">Hard</button><button data-diff="3">Expert</button></div>
 <div class="difftip" id="difftip"></div>
 <div class="grp"><label>Length</label><button data-len="5">First to 5</button><button data-len="8">First to 8</button></div>
 <div class="grp"><button id="play">PLAY</button><span id="mCredits"></span></div>
 <div class="sub2"><button id="mShop">Shop</button><button id="mMarket">Market</button><button id="mSkins">Inventory</button><button id="mSettings">Settings</button><button id="mControls">Controls</button><button id="mStats">Stats</button></div>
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
// v1.2 balance. dmg = body damage at point blank; head = dmg x hsMul (4). pen = share of body damage that goes through armor,
// hpen = share of head damage that goes through a helmet. fall: [start m, end m, multiplier at end] linear damage falloff.
// spread (rad) standing; run = extra at full run speed; air = extra while airborne; spray = extra per shot of heat; recover = recoil/heat recovery per second.
const W = {
  knife: { name: 'Knife', slot: 3, dmg: 50, rate: 0.45, mag: 0, res: 0, pen: 0.85, speed: 6.4, spread: 0, run: 0, kick: 0, range: 2, price: 0, reward: 1500, snd: [0.1, 2000, 6] },
  glock: { name: 'Glock-18', slot: 2, dmg: 26, pen: 0.4, hpen: 0.4, fall: [5, 30, 0.55], rate: 0.15, mag: 20, res: 120, speed: 6.2, spread: 0.008, run: 0.03, air: 0.1, spray: 0.002, kick: 0.6, recover: 9, semi: true, price: 200, reward: 300, team: 'T', reload: 2.2, snd: [0.12, 2600, 9] },
  usp: { name: 'USP-S', slot: 2, dmg: 32, pen: 0.45, hpen: 0.45, fall: [6, 35, 0.6], rate: 0.17, mag: 12, res: 100, speed: 6.2, spread: 0.007, run: 0.03, air: 0.1, spray: 0.0022, kick: 0.7, recover: 9, semi: true, price: 200, reward: 300, team: 'CT', reload: 2.5, snd: [0.1, 1400, 9] },
  deagle: { name: 'Desert Eagle', slot: 2, dmg: 54, pen: 0.72, hpen: 0.85, fall: [8, 45, 0.6], rate: 0.25, mag: 7, res: 35, speed: 6.0, spread: 0.01, run: 0.06, air: 0.14, spray: 0.006, kick: 2.2, recover: 5, semi: true, price: 650, reward: 300, reload: 2.2, snd: [0.25, 1800, 6] },
  mp5: { name: 'MP5', slot: 1, dmg: 26, pen: 0.55, hpen: 0.55, fall: [5, 30, 0.5], rate: 0.08, mag: 30, res: 120, speed: 6.0, spread: 0.01, run: 0.018, air: 0.06, spray: 0.0016, kick: 0.45, recover: 8, price: 1500, reward: 600, reload: 2.6, snd: [0.1, 2200, 9] },
  pump: { name: 'Pump Shotgun', slot: 1, dmg: 20, pellets: 9, pelletSpread: 0.045, hsMul: 3, pen: 0.5, hpen: 0.5, fall: [3, 16, 0.15], rate: 0.85, mag: 8, res: 32, speed: 5.8, spread: 0, run: 0.015, air: 0.05, spray: 0, kick: 2.4, recover: 4, semi: true, price: 1200, reward: 900, reload: 3.0, snd: [0.3, 1100, 5] },
  galil: { name: 'Galil', slot: 1, dmg: 29, pen: 0.75, hpen: 0.7, fall: [8, 45, 0.65], rate: 0.09, mag: 35, res: 90, speed: 5.7, spread: 0.006, run: 0.075, air: 0.12, spray: 0.0032, kick: 0.85, recover: 6, price: 2000, reward: 300, team: 'T', reload: 2.9, snd: [0.18, 2000, 7] },
  famas: { name: 'FAMAS', slot: 1, dmg: 29, pen: 0.7, hpen: 0.68, fall: [8, 45, 0.65], rate: 0.09, mag: 25, res: 90, speed: 5.7, spread: 0.006, run: 0.075, air: 0.12, spray: 0.003, kick: 0.8, recover: 6, price: 2250, reward: 300, team: 'CT', reload: 3.3, snd: [0.18, 2100, 7] },
  ak47: { name: 'AK-47', slot: 1, dmg: 35, pen: 0.77, hpen: 0.75, fall: [10, 55, 0.7], rate: 0.1, mag: 30, res: 90, speed: 5.5, spread: 0.0045, run: 0.09, air: 0.13, spray: 0.0037, kick: 1.05, recover: 6, price: 2500, reward: 300, team: 'T', reload: 2.5, snd: [0.22, 1700, 6] },
  m4a1: { name: 'M4A1', slot: 1, dmg: 32, pen: 0.7, hpen: 0.68, fall: [12, 60, 0.75], rate: 0.09, mag: 30, res: 90, speed: 5.6, spread: 0.0032, run: 0.08, air: 0.12, spray: 0.0026, kick: 0.75, recover: 6.5, price: 3100, reward: 300, team: 'CT', reload: 3.1, snd: [0.14, 1300, 8] },
  awp: { name: 'AWP', slot: 1, dmg: 110, pen: 0.93, hpen: 1, fall: [8, 50, 0.91], rate: 1.45, mag: 10, res: 30, speed: 4.8, spread: 0.0, run: 0.12, air: 0.25, spray: 0, kick: 3, recover: 3, semi: true, price: 4750, reward: 100, reload: 3.6, scope: true, snd: [0.5, 900, 4] },
  he: { name: 'HE Grenade', slot: 4, price: 300, speed: 6.2, reward: 300 }
};
// damage multiplier with distance (meters)
function falloff(w, dist) { if (!w.fall) return 1; const [a, b, m] = w.fall, k = Math.max(0, Math.min(1, (dist - a) / (b - a))); return 1 - (1 - m) * k; }
const dmgAt = (w, dist) => w.dmg * falloff(w, dist);
// spread for any shooter (player and bots use the same rules): standing base + movement + airborne + spray heat; crouching tightens
function weaponSpread(a, id, isScoped) {
  const w = W[id]; if (!w || !w.mag) return 0;
  const sp = Math.hypot(a.vel.x, a.vel.z), air = !a.onGround, top = w.speed || 6, still = top * 0.34;
  let s = w.spread + w.run * Math.max(0, Math.min(1.2, (sp - still) / (top - still)));
  if (air) s += w.air != null ? w.air : 0.12;
  if (a.ducked && !air) s *= 0.75;
  s += Math.min(a.heat || 0, 10) * (w.spray || 0);
  if (w.scope) { if (!isScoped) s += 0.08; else if (sp > 1 || air) s += 0.05; }
  return s;
}
// deterministic recoil pattern: per-shot view kick for shot n (1-based) -> [pitch, yaw]
function recoilStep(w, n) { return [0.012 * w.kick * (n < 9 ? 1 : 0.3), (n > 6 ? Math.sin(n * 0.7) * 0.012 : Math.sin(n * 1.7) * 0.0015) * w.kick]; }
function recoilClimb(w, heat) { let p = 0; for (let n = 1; n <= Math.floor(heat); n++) p += recoilStep(w, n)[0]; return p; }
const BUY = [
  ['1', 'Pistol', (t) => t === 'T' ? 'glock' : 'usp'], ['2', 'Deagle', () => 'deagle'], ['3', 'MP5', () => 'mp5'], ['4', 'Pump Shotgun', () => 'pump'],
  ['5', 'Galil / FAMAS', (t) => t === 'T' ? 'galil' : 'famas'], ['6', 'AK-47 / M4A1', (t) => t === 'T' ? 'ak47' : 'm4a1'],
  ['7', 'AWP', () => 'awp'], ['8', 'Kevlar + Helmet', () => 'armor'], ['9', 'HE Grenade', () => 'he'], ['0', 'Defuse kit (CT)', () => 'kit']
];

// ------------------------------------------------------------ map
const S = 3; // cell size meters
const WALL = 1, CRATE = 2, FLOOR = 0, CRATE_H = 1.2, WALL_H = 5;
// v1.3: several maps. The grid is sized for the largest map; GW/GH are the current map's size.
const MAPS = window.HGBMaps;
const MAXW = 48, MAXH = 40;
let GW = 36, GH = 30, curMap = null;
const grid = new Uint8Array(MAXW * MAXH).fill(WALL);
const G = (x, z) => (x < 0 || z < 0 || x >= GW || z >= GH) ? WALL : grid[z * GW + x];
const carve = (x0, z0, x1, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) grid[z * GW + x] = FLOOR; };
const SITES = {}, SPAWN = {};
let MAPDEF = null, MAP_WALL_H = WALL_H, MAP_CEIL = Infinity;
// v2.0: per-cell raised floor heights (solid platforms / terraces), stairs and props, all collision boxes in `props`
const cellH = new Float32Array(MAXW * MAXH);
const stairCells = new Set();
const PKINDS = (window.HGBMaps && window.HGBMaps.KINDS) || {};
const bboxOf = (rows, chars) => { let b = null; rows.forEach((r, z) => { for (let x = 0; x < r.length; x++) if (chars.indexOf(r[x]) >= 0) { if (!b) b = { x0: x, z0: z, x1: x, z1: z }; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.z0 = Math.min(b.z0, z); b.z1 = Math.max(b.z1, z); } }); return b; };
// fills the collision grid from a map definition (the art is built separately by ART.setMap)
function loadMapGrid(M) {
  MAPDEF = M; GW = M.gw; GH = M.gh; grid.fill(WALL); cellH.fill(0); stairCells.clear(); MAP_WALL_H = M.wallH || WALL_H; MAP_CEIL = M.ceil || Infinity;
  props.length = 0; propCells.clear();
  let sites = M.sites, spawn = M.spawn;
  if (M.ascii) {
    M.ascii.forEach((row, z) => { for (let x = 0; x < GW; x++) { const ch = row[x] || '#'; if (ch === '#') continue; grid[z * GW + x] = ch === 'x' ? CRATE : FLOOR; if (ch >= '1' && ch <= '9') cellH[z * GW + x] = (+ch) * 0.4; } });
    if (!sites) sites = { A: bboxOf(M.ascii, 'A'), B: bboxOf(M.ascii, 'B') };
    if (!spawn) spawn = { T: bboxOf(M.ascii, 'T'), CT: bboxOf(M.ascii, 'C') };
  } else {
    for (const r of M.carve) carve(r[0], r[1], r[2], r[3]);
    for (const [x, z] of M.walls || []) grid[z * GW + x] = WALL;
    for (const [x, z] of M.crates || []) grid[z * GW + x] = CRATE;
  }
  for (const [x0, z0, x1, z1, lv] of M.raise || []) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (grid[z * GW + x] === FLOOR) cellH[z * GW + x] = lv * 0.4;
  for (const k in SITES) delete SITES[k]; Object.assign(SITES, { A: Object.assign({}, sites.A), B: Object.assign({}, sites.B) });
  SPAWN.T = Object.assign({}, spawn.T); SPAWN.CT = Object.assign({}, spawn.CT);
  // raised cells -> solid props
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) { const h = cellH[z * GW + x]; if (h > 0 && grid[z * GW + x] === FLOOR) addProp({ x0: x * S, z0: z * S, x1: x * S + S, z1: z * S + S, h, kind: 'stone', raised: true }); }
  // stairs -> one prop per step
  for (const st of M.stairs || []) for (const s of stairSteps(st)) addProp(s);
  for (const st of M.stairs || []) stairCells.add(st[1] * GW + st[0]);
  // props with collision
  for (const b of M.boxes || []) { const k = PKINDS[b[2]]; if (!k) continue; const r = propRect(b, k); const y0 = b[5] || 0; addProp({ x0: r.x0, z0: r.z0, x1: r.x1, z1: r.z1, h: k.h + y0, y0, kind: k.mat === 'crate' ? 'crate' : k.mat === 'metal' ? 'metal' : 'stone' });
    // v2.1 stacked kinds: a lower step block so the top can be climbed (crate2l = 2 crates side by side, one stacked)
    if (k.step) { const rs = propRect([b[0] + Math.cos(b[3] || 0) * k.step.off / S, b[1] - Math.sin(b[3] || 0) * k.step.off / S, 0, b[3]], { w: k.step.w, d: k.d }); addProp({ x0: rs.x0, z0: rs.z0, x1: rs.x1, z1: rs.z1, h: k.step.h, y0: 0, kind: 'crate' }); } }
  // v2.1 catwalk decks [cx0, cz0, cx1, cz1, h]: 0.2 m slabs at height h with open space beneath (cell rects, fractional allowed)
  for (const d of M.decks || []) addProp({ x0: d[0] * S, z0: d[1] * S, x1: (d[2] + 1) * S, z1: (d[3] + 1) * S, h: d[4], y0: d[4] - 0.2, kind: d[5] === 'stone' ? 'stone' : 'metal', deck: true });
  deckDetails(M);
}
// v2.1 deck railings (on open edges, except stair tops and ledges you can jump up from) and support posts (open corners).
// Railings block movement (you can jump over them) but not bullets; posts block both. art.js draws both from DECKPARTS.
const DECKPARTS = { rails: [], posts: [] };
function deckDetails(M) {
  DECKPARTS.rails.length = 0; DECKPARTS.posts.length = 0;
  for (const d of M.decks || []) {
    const h = d[4], inD = (x, z) => (M.decks || []).some((e) => Math.abs(e[4] - h) < 0.3 && x >= e[0] && x <= e[2] && z >= e[1] && z <= e[3]);
    const stairTop = (x, z, dx, dz) => (M.stairs || []).some((st) => st[0] === x && st[1] === z && Math.abs(st[4] - h) < 0.35 && ((st[2] === 'n' && dz === 1) || (st[2] === 's' && dz === -1) || (st[2] === 'e' && dx === -1) || (st[2] === 'w' && dx === 1)));
    for (let z = d[1]; z <= d[3]; z++) for (let x = d[0]; x <= d[2]; x++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz; if (G(nx, nz) === WALL || inD(nx, nz)) continue;
      // the neighbour cell's floor sits just below the deck (a ledge): leave it open
      if (h - cellH[nz * GW + nx] <= 1.3 && cellH[nz * GW + nx] > 0) continue;
      if (stairTop(nx, nz, dx, dz)) continue;
      const ex = dx ? (dx > 0 ? (x + 1) * S - 0.06 : x * S + 0.06) : null, ez = dz ? (dz > 0 ? (z + 1) * S - 0.06 : z * S + 0.06) : null;
      const r = dx ? { x0: ex - 0.04, x1: ex + 0.04, z0: z * S, z1: (z + 1) * S } : { x0: x * S, x1: (x + 1) * S, z0: ez - 0.04, z1: ez + 0.04 };
      DECKPARTS.rails.push(Object.assign({ h0: h, along: dx ? 'z' : 'x' }, r));
      addProp(Object.assign({}, r, { y0: h, h: h + 1.05, kind: 'metal', noShot: true, noStand: true }));
    }
    // support posts at open corners of the deck rectangle (and every 2 cells along long open edges)
    const cx = [], cz = []; for (let x = d[0]; x <= d[2] + 1; x += (x === d[2] + 1 ? 1 : 2)) cx.push(x); if (cx[cx.length - 1] !== d[2] + 1) cx.push(d[2] + 1);
    for (let z = d[1]; z <= d[3] + 1; z += (z === d[3] + 1 ? 1 : 2)) cz.push(z); if (cz[cz.length - 1] !== d[3] + 1) cz.push(d[3] + 1);
    const edgePts = [];
    for (const x of cx) { edgePts.push([x, d[1]]); edgePts.push([x, d[3] + 1]); } for (const z of cz) { edgePts.push([d[0], z]); edgePts.push([d[2] + 1, z]); }
    const seen = new Set();
    for (const [x, z] of edgePts) {
      const k = x + ',' + z; if (seen.has(k)) continue; seen.add(k);
      // skip corners touching a wall (the deck hangs on the wall there)
      if (G(x - 1, z - 1) === WALL || G(x, z - 1) === WALL || G(x - 1, z) === WALL || G(x, z) === WALL) continue;
      const px = Math.min(Math.max(x * S, d[0] * S + 0.15), (d[2] + 1) * S - 0.15), pz = Math.min(Math.max(z * S, d[1] * S + 0.15), (d[3] + 1) * S - 0.15);
      DECKPARTS.posts.push({ x: px, z: pz, h: h - 0.2 });
      addProp({ x0: px - 0.09, x1: px + 0.09, z0: pz - 0.09, z1: pz + 0.09, y0: 0, h: h - 0.2, kind: 'metal', noStand: true });
    }
  }
}
// a stairs cell [cx, cz, dir, h0, h1] split into steps (rise <= 0.3 m) that climb toward dir
function stairSteps(st) {
  const [cx, cz, dir, h0, h1] = st, n = Math.max(1, Math.ceil((h1 - h0) / 0.3 - 1e-6)), out = [], x0 = cx * S, z0 = cz * S, d = S / n;
  for (let i = 0; i < n; i++) {
    const h = h0 + (h1 - h0) * (i + 1) / n; let r;
    if (dir === 'n') r = { x0, x1: x0 + S, z1: z0 + S - i * d, z0: z0 + S - (i + 1) * d };
    else if (dir === 's') r = { x0, x1: x0 + S, z0: z0 + i * d, z1: z0 + (i + 1) * d };
    else if (dir === 'e') r = { z0, z1: z0 + S, x0: x0 + i * d, x1: x0 + (i + 1) * d };
    else r = { z0, z1: z0 + S, x1: x0 + S - i * d, x0: x0 + S - (i + 1) * d };
    // later steps extend to the top end so every step is a solid block (no gaps under the tread)
    if (dir === 'n') r.z0 = z0; else if (dir === 's') r.z1 = z0 + S; else if (dir === 'e') r.x1 = x0 + S; else r.x0 = x0;
    out.push(Object.assign(r, { h, kind: 'stone', step: true }));
  }
  return out;
}
function propRect(b, k) { const rot = Math.abs(Math.sin(b[3] || 0)) > 0.5, hw = (rot ? k.d : k.w) / 2, hd = (rot ? k.w : k.d) / 2, x = b[0] * S, z = b[1] * S; return { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd }; }
const inSite = (p) => { const cx = Math.floor(p.x / S), cz = Math.floor(p.z / S); for (const k in SITES) { const s = SITES[k]; if (cx >= s.x0 && cx <= s.x1 && cz >= s.z0 && cz <= s.z1) return k; } return null; };
const siteCenter = (k) => new THREE.Vector3((SITES[k].x0 + SITES[k].x1 + 1) / 2 * S, 0, (SITES[k].z0 + SITES[k].z1 + 1) / 2 * S);
const cellC = (cx, cz) => new THREE.Vector3(cx * S + S / 2, 0, cz * S + S / 2);
const walk = (x, z) => G(x, z) === FLOOR;

// props (planters, barrels, platforms, stairs, cars...) registered here and by art.js: axis-aligned solid boxes {x0,z0,x1,z1,h,y0}
// v2.1: a prop is solid from y0 (default 0) up to h, so catwalk decks (y0 > 0) have walkable space beneath them
const props = []; const propCells = new Map();
function addProp(p) { if (p.y0 == null) p.y0 = 0; props.push(p); for (let cz = Math.floor(p.z0 / S); cz <= Math.floor(p.z1 / S); cz++) for (let cx = Math.floor(p.x0 / S); cx <= Math.floor(p.x1 / S); cx++) { const k = cz * GW + cx; if (!propCells.has(k)) propCells.set(k, []); propCells.get(k).push(p); } }
const BODY_H = 1.78, DUCK_BODY_H = 1.22, HEAD_ROOM = 1.85;
// the highest prop top under (x,z) that feet at height y can stand on (at most one step above y); y omitted = the highest of all
let propHit = null;
function propH(x, z, y) {
  propHit = null; const l = propCells.get(Math.floor(z / S) * GW + Math.floor(x / S)); if (!l) return 0;
  const lim = y == null ? 1e9 : y + 0.45 + 0.001; let h = 0;
  for (const p of l) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && p.h > h && p.h <= lim && !p.noStand) { h = p.h; propHit = p; }
  return h;
}
function propAt(x, z, y) { propH(x, z, y); return propHit; }
// a prop occupying height y at (x,z) (bullets, line of sight)
function propSolid(x, z, y) { const l = propCells.get(Math.floor(z / S) * GW + Math.floor(x / S)); if (!l) return null; for (const p of l) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && y < p.h && y >= p.y0 && !p.noShot) return p; return null; }
// lowest prop underside above y at (x,z) (head room under decks); Infinity if open (the map ceiling counts too)
function ceilAt(x, z, y) { let c = MAP_CEIL; const l = propCells.get(Math.floor(z / S) * GW + Math.floor(x / S)); if (l) for (const p of l) if (p.y0 > y + 0.05 && p.y0 < c && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) c = p.y0; return c; }
function groundAt(x, z, y) { let h = G(Math.floor(x / S), Math.floor(z / S)) === CRATE ? CRATE_H : 0; const p = propH(x, z, y); if (p > h) h = p; return h; }

// line of sight / bullet march: returns distance to first solid hit; hitN/hitKind describe the surface
const hitN = new THREE.Vector3(); let hitKind = 'none';
function traceSolid(o, d, max) {
  const st = 0.15; let pcx = Math.floor(o.x / S), pcz = Math.floor(o.z / S), py = o.y, px = o.x, pz = o.z;
  for (let t = 0.2; t < max; t += st) {
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y < 0) { hitN.set(0, 1, 0); hitKind = 'floor'; return t; }
    const cx = Math.floor(x / S), cz = Math.floor(z / S), c = G(cx, cz);
    if ((c === WALL && y < MAP_WALL_H + 3) || (c === CRATE && y < CRATE_H)) {
      hitKind = c === WALL ? 'wall' : 'crate';
      if (c === CRATE && py >= CRATE_H) hitN.set(0, 1, 0);
      else if (cx !== pcx) hitN.set(-Math.sign(d.x), 0, 0); else hitN.set(0, 0, -Math.sign(d.z));
      return t;
    }
    if (y > MAP_CEIL) { hitN.set(0, -1, 0); hitKind = 'wall'; return t; }
    if (y < 9.5) {
      const p = propSolid(x, z, y);
      if (p) {
        hitKind = p.kind === 'metal' ? 'metal' : p.kind === 'crate' ? 'crate' : 'wall';
        if (py >= p.h) hitN.set(0, 1, 0); else if (py < p.y0) hitN.set(0, -1, 0); else if (px < p.x0 || px > p.x1) hitN.set(-Math.sign(d.x), 0, 0); else hitN.set(0, 0, -Math.sign(d.z));
        return t;
      }
    }
    pcx = cx; pcz = cz; py = y; px = x; pz = z;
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
const AIR_ACCEL = 100;            // v1.3: sv_airaccelerate 100 (bhop-server feel; v1.2 used 12). Air wishspeed stays capped at 30 u/s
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
  const v = a.vel, p = a.pos, y0 = p.y, body = a.ducked ? DUCK_BODY_H : BODY_H;
  let fh = world.floorH(p.x, p.z, p.y);
  let onG = p.y <= fh + 0.02 && v.y <= 0.01, jumped = false;
  if (onG && jump) { v.y = JUMP_V; onG = false; jumped = true; } // jump before friction: no ground friction on the landing frame
  if (onG) { physFriction(v, dt); physAccel(v, wish, wishspeed, ACCEL, dt); v.y = 0; }
  else { physAirAccel(v, wish, wishspeed, dt); v.y -= GRAV * dt; }
  // swept horizontal move with substeps (no hard speed cap)
  const n = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / 0.25)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const nx = p.x + v.x * h; if (!world.blocked(nx, p.z, p.y, body)) p.x = nx; else v.x = 0;
    const nz = p.z + v.z * h; if (!world.blocked(p.x, nz, p.y, body)) p.z = nz; else v.z = 0;
  }
  p.y += v.y * dt;
  // v2.1: heads bump the underside of catwalk decks and the map ceiling
  if (v.y > 0) { const c = world.ceilH(p.x, p.z, y0); if (p.y + body > c) { p.y = Math.max(y0, c - body); v.y = 0; } }
  fh = world.floorH(p.x, p.z, Math.max(y0, p.y));
  if (p.y < fh) { p.y = fh; if (v.y < 0) v.y = 0; }
  const landed = !onG && p.y <= fh + 0.02 && v.y <= 0.01;
  a.onGround = p.y <= fh + 0.02 && v.y <= 0.01;
  return { onG: a.onGround, jumped, landed };
}
// @@PHYS-END
// the player's movement runs at a fixed 100 Hz tick (like a 100-tick Source server) so bhop / air-strafe gains don't depend on frame rate
const TICK = 1 / 100;
const world = {
  floorH(x, z, y) { let h = 0; for (const ox of [-RAD, RAD]) for (const oz of [-RAD, RAD]) { const g = groundAt(x + ox, z + oz, y); if (g > h) h = g; } return h; },
  // a hull with feet at y and height `body` overlaps a wall, a crate or a prop it can't step onto
  blocked(x, z, y, body, rad) {
    const top = y + (body || BODY_H), R = rad || RAD;
    for (const ox of [-R, 0, R]) for (const oz of [-R, 0, R]) { if (!rad && (!ox || !oz)) continue;
      const px = x + ox, pz = z + oz, c = G(Math.floor(px / S), Math.floor(pz / S));
      if (c === WALL) return true; if (c === CRATE && y < CRATE_H - STEP) return true;
      const l = propCells.get(Math.floor(pz / S) * GW + Math.floor(px / S));
      if (l) for (const p of l) if (px >= p.x0 && px <= p.x1 && pz >= p.z0 && pz <= p.z1 && y < p.h - STEP && top > p.y0) return true;
    }
    return top > MAP_CEIL;
  },
  ceilH(x, z, y) { let c = Infinity; for (const ox of [-RAD, RAD]) for (const oz of [-RAD, RAD]) { const k = ceilAt(x + ox, z + oz, y); if (k < c) c = k; } return c; }
};
// ------------------------------------------------------------ v2.1 navigation: per-map waypoint graph on a 1 m lattice, two layers
// Built from the collision world when a map loads, so it follows every height level: raised floors, terraces, stairs, prop tops
// and (v2.1) catwalk decks with walkable space beneath them. Each 1 m lattice square holds up to two nodes: the lowest surface the
// hull fits on (layer 0) and the highest distinct one above it (layer 1, e.g. a deck over a corridor). Edges climb one step
// (0.45 m), drop up to 3.6 m, or (v2.1) are jump links up to 1.3 m onto boxes and ledges. Diagonals need both side edges.
const NS = 3, NV = S / NS, NL = 2, JUMP_UP = 1.3, NAV_RAD = 0.4; let NW = 0, NH = 0, NC = 0;
let nodeH = new Float32Array(0), nodeOK = new Uint8Array(0), nodeEdge = new Uint8Array(0), nodeUp = new Uint8Array(0), nodeJump = new Uint8Array(0);
const NDIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function nodeXZ(i) { const c = i % NC; return [(c % NW + 0.5) * NV, (((c / NW) | 0) + 0.5) * NV]; }
function nodeCell(x, z) { const nx = Math.floor(x / NV), nz = Math.floor(z / NV); return nx < 0 || nz < 0 || nx >= NW || nz >= NH ? -1 : nz * NW + nx; }
// the node under (x,z) for feet at height h: the highest one at most a step above h (else the lowest)
function nodeAt(x, z, h) {
  const c = nodeCell(x, z); if (c < 0) return -1; let best = -1, bh = -1e9, low = -1;
  for (let l = 0; l < NL; l++) { const j = c + l * NC; if (!nodeOK[j]) continue; if (low < 0) low = j; if (nodeH[j] <= h + STEP + 0.02 && nodeH[j] > bh) { bh = nodeH[j]; best = j; } }
  return best >= 0 ? best : low;
}
const nodeOf = (x, z) => nodeAt(x, z, 0);
function edgeTarget(i, k) { const c = i % NC, cx = c % NW, cz = (c / NW) | 0; return (cz + NDIR[k][1]) * NW + cx + NDIR[k][0] + ((nodeUp[i] >> k) & 1) * NC; }
function buildNav() {
  NW = GW * NS; NH = GH * NS; NC = NW * NH; const N = NC * NL;
  nodeH = new Float32Array(N); nodeOK = new Uint8Array(N); nodeEdge = new Uint8Array(N); nodeUp = new Uint8Array(N); nodeJump = new Uint8Array(N);
  // nodes keep a margin from props and walls (NAV_RAD > hull radius) so bots don't clip corners between lattice points
  const fits = (x, z, fh) => !world.blocked(x, z, fh + 0.02, BODY_H, NAV_RAD) && world.ceilH(x, z, fh) - fh >= HEAD_ROOM;
  for (let c = 0; c < NC; c++) {
    const x = (c % NW + 0.5) * NV, z = (((c / NW) | 0) + 0.5) * NV, g = G(Math.floor(x / S), Math.floor(z / S)); if (g === WALL) continue;
    // candidate surfaces: the cell floor plus every prop top near this point
    const cand = [g === CRATE ? CRATE_H : 0], l = propCells.get(Math.floor(z / S) * GW + Math.floor(x / S));
    if (l) for (const p of l) if (!p.noStand && x >= p.x0 - RAD && x <= p.x1 + RAD && z >= p.z0 - RAD && z <= p.z1 + RAD) cand.push(p.h);
    const hs = [];
    for (const sH of cand) { const fh = world.floorH(x, z, sH); if (fh < sH - 0.01 || hs.some((h) => Math.abs(h - fh) < 0.3)) continue; if (fits(x, z, fh)) hs.push(fh); }
    if (!hs.length) continue; hs.sort((a, b) => a - b);
    nodeH[c] = hs[0]; nodeOK[c] = 1;
    if (hs.length > 1 && hs[hs.length - 1] - hs[0] > 0.5) { nodeH[c + NC] = hs[hs.length - 1]; nodeOK[c + NC] = 1; }
  }
  // an edge from height ha toward a neighbour at height hb, checked at the shared border (xm,zm): 0 = no, 1 = walk/drop, 2 = jump
  const edgeKind = (ha, hb, xm, zm, xa, za) => {
    const up = hb - ha; if (up > JUMP_UP || -up > 3.6) return 0;
    const hm = world.floorH(xm, zm, Math.max(ha, hb)), rise = hm - ha;
    if (rise > JUMP_UP + 0.02 || world.blocked(xm, zm, Math.max(ha, hm) + 0.02)) return 0;
    const jump = up > STEP + 0.02 || rise > STEP + 0.02;
    if (jump && world.ceilH(xa, za, ha) - ha < HEAD_ROOM + 1.2) return 0; // room to jump at the take-off spot
    return jump ? 2 : 1;
  };
  for (let i = 0; i < N; i++) {
    if (!nodeOK[i]) continue; const c = i % NC, nx = c % NW, nz = (c / NW) | 0, ha = nodeH[i], [x, z] = nodeXZ(i);
    for (let k = 0; k < 4; k++) {
      const jx = nx + NDIR[k][0], jz = nz + NDIR[k][1]; if (jx < 0 || jz < 0 || jx >= NW || jz >= NH) continue;
      let best = -1, bestKind = 0, bestScore = 1e9;
      for (let L = 0; L < NL; L++) {
        const j = jz * NW + jx + L * NC; if (!nodeOK[j]) continue; const hb = nodeH[j];
        const kind = edgeKind(ha, hb, x + NDIR[k][0] * NV * 0.5, z + NDIR[k][1] * NV * 0.5, x, z); if (!kind) continue;
        const score = (kind === 2 ? 10 : 0) + (hb < ha - STEP ? 5 + (ha - hb) : Math.abs(hb - ha)); // prefer level walking, then jumps, then drops
        if (score < bestScore) { bestScore = score; best = L; bestKind = kind; }
      }
      if (best < 0) continue;
      nodeEdge[i] |= 1 << k; if (best) nodeUp[i] |= 1 << k; if (bestKind === 2) nodeJump[i] |= 1 << k;
    }
  }
  for (let i = 0; i < N; i++) { // diagonals: both orthogonal routes exist, are not jumps, and end on the same node
    if (!nodeOK[i]) continue;
    for (let k = 4; k < 8; k++) {
      const dx = NDIR[k][0], dz = NDIR[k][1], kx = dx > 0 ? 0 : 1, kz = dz > 0 ? 2 : 3, e = nodeEdge[i], jm = nodeJump[i];
      if (!(e & (1 << kx)) || !(e & (1 << kz)) || (jm & (1 << kx)) || (jm & (1 << kz))) continue;
      const ix = edgeTarget(i, kx), iz = edgeTarget(i, kz);
      if (!(nodeEdge[ix] & (1 << kz)) || !(nodeEdge[iz] & (1 << kx)) || (nodeJump[ix] & (1 << kz)) || (nodeJump[iz] & (1 << kx))) continue;
      const j1 = edgeTarget(ix, kz), j2 = edgeTarget(iz, kx); if (j1 !== j2) continue;
      const hb = nodeH[j1], ha = nodeH[i]; if (hb - ha > STEP + 0.02 || ha - hb > 3.6) continue;
      nodeEdge[i] |= 1 << k; if (j1 >= NC) nodeUp[i] |= 1 << k;
    }
  }
}
// nearest usable node to a point (prefers the same height)
function nearNode(x, z, y) {
  const c0 = nodeAt(x, z, y == null ? 0 : y); if (c0 >= 0 && nodeEdge[c0] && (y == null || Math.abs(nodeH[c0] - y) < 1)) return c0;
  const nx = Math.floor(x / NV), nz = Math.floor(z / NV); let best = -1, bd = 1e9;
  for (let r = 0; r <= 5 && best < 0; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    const jx = nx + dx, jz = nz + dz; if (jx < 0 || jz < 0 || jx >= NW || jz >= NH) continue;
    for (let L = 0; L < NL; L++) { const j = jz * NW + jx + L * NC; if (!nodeOK[j] || !nodeEdge[j]) continue; const d = dx * dx + dz * dz + (y == null ? L * 0.5 : Math.abs(nodeH[j] - y) * 4); if (d < bd) { bd = d; best = j; } }
  }
  return best >= 0 ? best : c0;
}
let navG = null, navF = null, navFrom = null, navStamp = null, navClosed = null, navGen = 0;
function astar(s, t) {
  const N = NC * NL; if (!navG || navG.length !== N) { navG = new Float32Array(N); navF = new Float32Array(N); navFrom = new Int32Array(N); navStamp = new Uint32Array(N); navClosed = new Uint32Array(N); }
  navGen++; const heap = [];
  const tc = t % NC, tx = tc % NW, tz = (tc / NW) | 0, hcost = (i) => { const c = i % NC, dx = Math.abs(c % NW - tx), dz = Math.abs(((c / NW) | 0) - tz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  const push = (i) => { heap.push(i); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (navF[heap[p]] <= navF[i]) break; heap[k] = heap[p]; k = p; } heap[k] = i; };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && navF[heap[c + 1]] < navF[heap[c]]) c++; if (navF[heap[c]] >= navF[last]) break; heap[k] = heap[c]; k = c; } heap[k] = last; } return top; };
  navStamp[s] = navGen; navG[s] = 0; navF[s] = hcost(s); navFrom[s] = -1; push(s);
  let n = 0;
  while (heap.length && n++ < 300000) {
    const c = pop(); if (navClosed[c] === navGen) continue; navClosed[c] = navGen; if (c === t) break;
    const m = nodeEdge[c];
    for (let k = 0; k < 8; k++) {
      if (!(m & (1 << k))) continue; const j = edgeTarget(c, k);
      const g = navG[c] + (k < 4 ? 1 : 1.414) + Math.max(0, nodeH[j] - nodeH[c]) * 0.6 + ((nodeJump[c] >> k) & 1) * 3;
      if (navStamp[j] === navGen && g >= navG[j]) continue;
      navStamp[j] = navGen; navG[j] = g; navF[j] = g + hcost(j); navFrom[j] = c; push(j);
    }
  }
  if (navStamp[t] !== navGen) return null;
  const out = []; for (let c = t; c >= 0; c = navFrom[c]) out.push(c); return out.reverse();
}
// can a bot walk straight from node a to node b (samples the lattice at the bot's current height; climbs one step at a time, any drop allowed)
function walkLine(a, b) {
  const [ax, az] = nodeXZ(a), [bx, bz] = nodeXZ(b), L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.4); let h = nodeH[a];
  const px = -(bz - az) / (L || 1) * 0.3, pz = (bx - ax) / (L || 1) * 0.3;
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    for (const o of [0, 1, -1]) { const j = nodeAt(x + px * o, z + pz * o, h); if (j < 0 || !nodeOK[j] || nodeH[j] - h > STEP + 0.02) return false; if (!o) h = nodeH[j]; }
  }
  return Math.abs(h - nodeH[b]) < 0.3;
}
// world path (array of {x,y,z,jump}) from a position to a target position; null if unreachable. jump = climb onto a box/ledge
function navPath(from, to) {
  if (!NW) return null;
  const s = nearNode(from.x, from.z, from.y), t = nearNode(to.x, to.z, to.y); if (s < 0 || t < 0) return null;
  const p = astar(s, t); if (!p) return null;
  const out = []; let i = 0;
  while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 14); while (j > i + 1 && !walkLine(p[i], p[j])) j--; const [x, z] = nodeXZ(p[j]); out.push({ x, y: nodeH[p[j]], z, jump: nodeH[p[j]] - nodeH[p[i]] > STEP + 0.02 }); i = j; }
  if (!out.length) { const [x, z] = nodeXZ(t); out.push({ x, y: nodeH[t], z }); }
  return out;
}
// goal position for a cell: the deck/high layer when there is one and `high` (0..1 chance), else the floor
function goalPos(cell, high) {
  const v = cellC(cell[0], cell[1]); const c = nodeCell(v.x, v.z);
  if (c >= 0 && nodeOK[c + NC] && Math.random() < (high || 0)) v.y = nodeH[c + NC]; else if (c >= 0 && nodeOK[c]) v.y = nodeH[c];
  return v;
}
const pathLen = (a) => { if (!a.path || !a.path.length) return 0; let L = d2(a.pos, a.path[0]); for (let i = 1; i < a.path.length; i++) L += d2(a.path[i - 1], a.path[i]); return L; };
// a random reachable cover node near `a` that has no line of sight to `from`
function findCover(a, from) {
  const c = nearNode(a.pos.x, a.pos.z, a.pos.y); if (c < 0) return null; const cc = c % NC, cx = cc % NW, cz = (cc / NW) | 0, fe = eye(from); let best = null, bd = 1e9;
  for (let k = 0; k < 40; k++) {
    const jx = cx + Math.round((Math.random() * 2 - 1) * 8), jz = cz + Math.round((Math.random() * 2 - 1) * 8); if (jx < 0 || jz < 0 || jx >= NW || jz >= NH) continue;
    const j = jz * NW + jx + (Math.random() < 0.5 ? NC : 0); if (!nodeOK[j] || !nodeEdge[j]) continue; const [x, z] = nodeXZ(j), y = nodeH[j];
    if (los(new THREE.Vector3(x, y + 1.5, z), fe)) continue; const d = Math.hypot(x - a.pos.x, z - a.pos.z) + Math.abs(y - a.pos.y) * 2; if (d > 9 || d < 1.2) continue;
    if (d < bd) { bd = d; best = new THREE.Vector3(x, y, z); }
  }
  return best;
}
// v2.0 pre-aim: from a hold spot, follow the path toward the enemy spawn and aim where it leaves sight (the doorway / corner)
function preAimFor(a) {
  const sp = a.team === 'CT' ? SPAWN.T : SPAWN.CT, tgt = cellC(Math.floor((sp.x0 + sp.x1) / 2), Math.floor((sp.z0 + sp.z1) / 2));
  const p = navPath(a.pos, tgt); if (!p || !p.length) return null;
  const e = eye(a); let last = null, travelled = 0, prev = a.pos;
  for (const q of p) { travelled += d2(prev, q); prev = q; const v = new THREE.Vector3(q.x, q.y + 1.6, q.z); if (travelled > 3 && !los(e, v)) break; last = v; if (travelled > 45) break; }
  if (!last) return null;
  return { yaw: yawTo(a.pos, last), pitch: Math.atan2(last.y - e.y, d2(a.pos, last)) };
}
// crouch handling incl. crouch-jump lift (feet pulled up in the air, eye stays put)
function setDuck(a, want) {
  if (want === a.ducked) return;
  if (want) { if (!a.onGround) { a.pos.y += DUCK_LIFT; a.eyeH -= DUCK_LIFT; } a.ducked = true; }
  else {
    if (!a.onGround) { const fh = world.floorH(a.pos.x, a.pos.z, a.pos.y); if (a.pos.y - DUCK_LIFT < fh) return; if (world.ceilH(a.pos.x, a.pos.z, a.pos.y) < a.pos.y - DUCK_LIFT + BODY_H) return; a.pos.y -= DUCK_LIFT; a.eyeH += DUCK_LIFT; }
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
const validMap = (id) => (MAPS && MAPS.list[id] ? id : 'higanbana');
loadMapGrid(MAPS.get(validMap(settings.map)));
const ART = window.HGBArt.init({ THREE, renderer, scene, camera, grid, G, dims: () => ({ GW, GH }), S, WALL, CRATE, FLOOR, CRATE_H, WALL_H, SITES, SPAWN, addProp, W, cellH, stairSteps, propRect, KINDS: PKINDS, DECKPARTS });
// build (or rebuild) the selected map: collision grid + art; bots/actors are rebuilt by setupMatch
function useMap(id) {
  id = validMap(id); if (id === curMap) return;
  loadMapGrid(MAPS.get(id)); ART.setMap(MAPDEF); buildNav(); curMap = id;
  for (const n of nades) if (n.m) ART.removeObj(n.m); nades.length = 0;
  if (bomb && bomb.mesh) bomb.mesh.visible = false;
}
ART.setMap(MAPDEF); buildNav(); curMap = MAPDEF.id;

// ------------------------------------------------------------ actors
const NAMES = { T: ['Vinny', 'Crusher', 'Ringo', 'Moe', 'Shank', 'Rock'], CT: ['Hank', 'Kurt', 'Wolf', 'Zach', 'Chet', 'Brett'] };
const PLAYER_NAME = '[HGB] w8eyzzz';
let actors = [], player, diff = settings.diff, myTeam = 'T', score = { T: 0, CT: 0 }, roundNo = 0, lossStreak = { T: 0, CT: 0 };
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
let matchTarget = 8, matchStats = { kills: 0, hs: 0, plants: 0, defuses: 0, roundsWon: 0 };
let state = 'menu', stateT = 0, roundTime = 115, bomb = null, tPlan = 'A', feedItems = [], paused = false, matchOver = false;
const FREEZE = 5, BUYTIME = 20, BOMB_T = 35;
function setupMatch() {
  actors.forEach((a) => a.mesh && ART.removeBot(a.mesh)); actors = [];
  score = { T: 0, CT: 0 }; roundNo = 0; lossStreak = { T: 0, CT: 0 }; matchOver = false; matchTarget = settings.matchLen;
  player = newActor(myTeam, PLAYER_NAME, true); actors.push(player);
  const enemy = myTeam === 'T' ? 'CT' : 'T';
  NAMES[myTeam].slice(0, 4).forEach((n) => actors.push(newActor(myTeam, n, false)));
  NAMES[enemy].slice(0, 5).forEach((n) => actors.push(newActor(enemy, n, false)));
  actors.forEach((a) => giveWeapon(a, a.secondary));
  // v2.0 personas: every team gets one Rusher, one Anchor, one Lurker and Supports (the player's team has one bot fewer)
  for (const t of ['T', 'CT']) { const r = shuffle(ROLES.slice()); actors.filter((a) => a.team === t && !a.isPlayer).forEach((a, i) => { a.persona = r[i]; a.role = r[i]; }); }
  matchStats = { kills: 0, hs: 0, plants: 0, defuses: 0, roundsWon: 0 };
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
function lurkSpot(site, from) {
  const s = SPAWN.T, c = randCell(SITES[site]);
  const path = from ? bfs(from[0], from[1], c[0], c[1]) : bfs(Math.floor((s.x0 + s.x1) / 2), Math.floor((s.z0 + s.z1) / 2), c[0], c[1]);
  return path && path.length > 4 ? path[Math.floor(path.length * (0.55 + Math.random() * 0.3))] : c;
}
// ---- v1.3 random bots: no fixed spawn order, routes or hold spots
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
// every walkable cell of a team's spawn area, shuffled, so each round hands out different spots
function spawnCells(team) { const r = SPAWN[team], out = []; for (let z = r.z0; z <= r.z1; z++) for (let x = r.x0; x <= r.x1; x++) if (walk(x, z)) out.push([x, z]); return shuffle(out); }
// random waypoints (chokes / mid) a T bot passes on its way to `site`; sometimes none, sometimes two
function tRoute(site) {
  const wps = (MAPDEF.wp || []), mine = wps.filter((w) => w.side === site), mid = wps.filter((w) => w.side === 'M'), route = [];
  const r = Math.random();
  if (r < 0.2) return route;                                                  // straight there
  if (r < 0.45 && mid.length) route.push(randCell(pick(mid).r));              // via mid
  if (mine.length && Math.random() < 0.85) route.push(randCell(pick(mine).r)); // via one of the site's chokes
  if (Math.random() < 0.2) { const any = pick(wps); if (any && (any.side === site || any.side === 'M')) route.splice(Math.floor(Math.random() * (route.length + 1)), 0, randCell(any.r)); } // random detour
  return route;
}
function ctSpot(side) { const l = (MAPDEF.ctHold || []).filter((h) => h.side === side); return l.length ? randCell(pick(l).r) : side === 'M' ? randCell(SPAWN.CT) : randCell(SITES[side] || SITES.A); }
const otherSite = (k) => (k === 'A' ? 'B' : 'A');
let tFakeT = -1;
function startRound() {
  roundNo++;
  const half = roundNo === matchTarget; if (half) swapSides(); // halftime after (target - 1) rounds, like MR15 for first to 8
  state = 'freeze'; stateT = FREEZE; roundTime = 115; tPlan = Math.random() < 0.5 ? 'A' : 'B';
  if (bomb && bomb.mesh) bomb.mesh.visible = false;
  bomb = { state: 'carried', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: bomb ? bomb.mesh : null, beepT: 0 };
  const ts = actors.filter((a) => a.team === 'T'); bomb.carrier = ts[Math.floor(Math.random() * ts.length)]; if (bomb.carrier === player) hint('You have the bomb: plant it at A or B (hold E)', 5);
  // v2.0 roles: the T lurker is the Lurker persona (most rounds); CT bots hold by role: Anchors one site each, Rusher pushes mid first
  const lurkOn = Math.random() < 0.75;
  const ctBots = shuffle(actors.filter((a) => a.team === 'CT' && !a.isPlayer)), ctSides = shuffle(['A', 'B']);
  let anch = 0;
  ctBots.forEach((a) => (a.role = a.persona || a.role));
  ctBots.forEach((a) => { a.hold = a.role === 'Anchor' ? ctSides[anch++ % 2] : a.role === 'Rusher' ? 'M' : a.role === 'Lurker' ? pick(['A', 'B']) : pick(['A', 'B', 'M']); });
  // make sure both sites have someone
  for (const k of ['A', 'B']) if (!ctBots.some((a) => a.hold === k)) { const f = ctBots.find((a) => a.role === 'Support' || a.role === 'Lurker'); if (f) f.hold = k; }
  ctInfo = { site: null, t: -99 };
  // T style: full execute on the plan site, a split (each bot picks its own site), or default (spread out, then most go to the plan)
  const tStyle = pick(['exec', 'exec', 'split', 'default']);
  tFakeT = Math.random() < 0.18 ? 60 + Math.random() * 35 : -1; // sometimes fake: the team rotates to the other site mid-round
  const cells = { T: spawnCells('T'), CT: spawnCells('CT') };
  ART.clearDecals();
  for (const a of shuffle(actors.slice())) {
    if (!a.alive) { a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0; giveWeapon(a, a.secondary); }
    a.alive = true; a.hp = 100; a.vel.set(0, 0, 0); a.shots = 0; a.heat = 0; a.trackT = 0; a.lastTarget = null; a.reloadT = 0; a.plantT = 0; a.defuseT = 0; a.target = null; a.deadT = 0;
    a.crouch = false; a.ducked = false; a.eyeH = STAND_EYE; a.onGround = true; a.alertPos = null; a.alertT = -99;
    for (const id in a.ammo) a.ammo[id] = { mag: W[id].mag, res: W[id].res };
    const sc = cells[a.team].pop() || randCell(SPAWN[a.team]); a.pos.copy(cellC(sc[0], sc[1])).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 0, (Math.random() - 0.5) * 1.6));
    a.pos.y = groundAt(a.pos.x, a.pos.z, 1.5);
    { const mc = cellC(GW / 2, GH / 2); a.yaw = yawTo(a.pos, mc) + (Math.random() - 0.5) * 1.2; } a.pitch = 0;
    if (a.isPlayer) { prevPos.copy(a.pos); physAcc = 0; recoilPitch = 0; recoilYaw = 0; }
    a.cur = a.primary ? 'primary' : 'secondary';
    if (!a.isPlayer) {
      ART.resetBot(a.mesh);
      botBuy(a);
      if (a.team === 'T') {
        a.role = a.persona === 'Lurker' && !lurkOn ? 'Support' : a.persona;
        a.lurker = a.role === 'Lurker';
        a.hold = a.lurker ? otherSite(tPlan) : tStyle === 'split' ? pick(['A', 'B']) : tStyle === 'default' && Math.random() < 0.35 && a.role !== 'Rusher' ? otherSite(tPlan) : tPlan;
        if (a === bomb.carrier) a.hold = tPlan;
        a.route = a.role === 'Rusher' ? (Math.random() < 0.6 ? [] : tRoute(a.hold).slice(-1)) : tRoute(a.hold);
      } else { a.route = []; a.lurker = false; }
      a.lurkCell = a.lurker ? lurkSpot(a.hold) : null;
      a.faked = false; a.reposition = false; a.cover = null; a.coverCD = 0; a.hurtCover = false; a.nadeDone = false; a.postLurk = false; a.holdPitch = 0; a.stuckN = 0; a.stuckHop = 0;
      const dl = a.team === 'T' ? (a.role === 'Rusher' ? Math.random() * 0.8 : a.role === 'Support' ? 1 + Math.random() * 3 : Math.random() * 5) : (a.role === 'Rusher' ? Math.random() * 0.5 : Math.random() * 3);
      a.path = null; a.goal = null; a.delay = dl; a.mode = 'rush'; a.holdT = 0; a.holdYaw = null; a.peek = null; a.peekCD = 3 + Math.random() * 6; a.bhop = false;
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
    else if (a.money >= 1200 + 650 && Math.random() < 0.35) { a.money -= 1200; giveWeapon(a, 'pump'); }
    else if (a.money >= 650 && roundNo > 1 && Math.random() < 0.5) { a.money -= 650; giveWeapon(a, 'deagle'); }
  }
  if (a.money >= 1000 && (a.armor < 100 || !a.helmet)) { a.money -= 1000; a.armor = 100; a.helmet = true; } else if (a.money >= 650 && a.armor < 100) { a.money -= 650; a.armor = 100; }
  if (a.team === 'CT' && a.money >= 400 && !a.kit) { a.money -= 200; a.kit = true; }
  if (a.he < 1 && a.money >= 300 && (a.role === 'Support' || (a.role === 'Rusher' && Math.random() < 0.5))) { a.money -= 300; a.he = 1; }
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
  if (winner === player.team) { stats.roundsWon++; matchStats.roundsWon++; } else stats.roundsLost++;
  if (score[winner] >= matchTarget) { matchOver = true; stateT = 7;
    const won = winner === player.team, ms = stats.maps[curMap] || (stats.maps[curMap] = { w: 0, l: 0 });
    stats.matches++; if (won) { stats.wins++; ms.w++; } else { stats.losses++; ms.l++; } stats.bestKills = Math.max(stats.bestKills, player.kills); const mvp = [...actors].sort((a, b) => b.kills - a.kills || (a.isPlayer ? -1 : 1))[0]; awardCredits(won, mvp === player); center(winner === player.team ? 'VICTORY' : 'DEFEAT', `${txt} ${score.T}-${score.CT} · MVP ${mvp.name} (${mvp.kills} kills) · you ${player.kills}/${player.deaths}`); }
  saveStats(); updateHUD();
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
const BOT_DMG = 0.93;
function damage(target, dmg, pen, head, attacker, wid) {
  if (!target.alive) return;
  const w = W[wid];
  let d = dmg * (head ? (w && w.hsMul) || 4 : 1);
  if (target.armor > 0 && (!head || target.helmet)) { const p = head && w && w.hpen != null ? w.hpen : pen; const absorbed = d * (1 - p); d -= absorbed; target.armor = Math.max(0, target.armor - absorbed / 2); }
  // v1.3: bot weapons deal 7% less than the same weapon in the player's hands (after falloff + armor); the fractional HP is carried
  // per target so small hits (shotgun pellets) still average exactly 93%
  if (attacker && !attacker.isPlayer && W[wid]) { const acc = Math.round(d) * BOT_DMG + (target.botFrac || 0), take = Math.floor(acc + 1e-9); target.botFrac = acc - take; target.hp -= take; }
  else target.hp -= Math.round(d);
  if (target.isPlayer) { $('dmg').style.boxShadow = 'inset 0 0 140px rgba(200,0,0,.65)'; setTimeout(() => ($('dmg').style.boxShadow = 'inset 0 0 120px rgba(200,0,0,0)'), 120); }
  if (attacker && attacker.isPlayer) { head ? SND.ding() : SND.hit(); if (target !== attacker) hitMark(head, target.hp <= 0); }
  if (!target.isPlayer && attacker && attacker !== target) { // shot bots turn to the shooter, but still need a moment to react
    const D = DIFF[diff];
    if (target.target !== attacker) { target.react = D.hitReact * (0.8 + Math.random() * 0.4); target.trackT = 0; } else target.react = Math.min(target.react, D.hitReact);
    target.target = attacker; target.alertPos = attacker.pos.clone(); target.alertT = now;
  }
  if (target.hp <= 0) kill(target, attacker, wid, head);
  if (target.isPlayer || (attacker && attacker.isPlayer)) updateHUD();
}
function kill(v, k, wid, head) {
  v.alive = false; v.hp = 0; v.deaths++; v.deadT = 0; v.crouch = false;
  if (v.mesh) ART.killBot(v.mesh, k ? yawTo(k.pos, v.pos) - v.yaw : 0);
  if (bomb.state === 'carried' && bomb.carrier === v) dropBomb(v.pos);
  if (k && k !== v) { if (k.team !== v.team) { k.kills++; k.money = Math.min(16000, k.money + (W[wid] ? W[wid].reward : 300)); } else { k.kills--; k.money = Math.max(0, k.money - 3300); } }
  if (k && k.isPlayer && k !== v && k.team !== v.team) { stats.kills++; matchStats.kills++; if (head) { stats.hs++; matchStats.hs++; } }
  if (v.isPlayer) stats.deaths++;
  addFeed(k || v, v, wid, head);
  // teammates of the victim become alert around the death spot
  for (const b of actors) if (!b.isPlayer && b.alive && b.team === v.team && d2(b.pos, v.pos) < 35) { b.alertPos = k ? k.pos.clone() : v.pos.clone(); b.alertT = now; }
  if (v.isPlayer) { spectIdx = 0; center('You died', 'Click to spectate a teammate'); if (scoped) toggleScope(); }
}
function dropBomb(p) {
  bomb.state = 'dropped'; bomb.carrier = null; bomb.pos.copy(p); bomb.pos.y = groundAt(p.x, p.z, p.y + 0.1);
  if (!bomb.mesh) bomb.mesh = ART.makeBomb();
  bomb.mesh.position.copy(bomb.pos); bomb.mesh.visible = true;
}
function plantBomb(a) {
  bomb.state = 'planted'; bomb.carrier = null; bomb.timer = BOMB_T; bomb.site = inSite(a.pos); dropBomb(a.pos); bomb.state = 'planted';
  a.money += 800; if (a.isPlayer) { stats.plants++; matchStats.plants++; } center('Bomb has been planted', `Site ${bomb.site}`); tone(1200, 0.5, 0.25, 'sawtooth');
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
  if (e.code === 'Escape' && $('reelBox').style.display === 'flex' && !reelBusy) { closeReel(); e.preventDefault(); return; }
  if (e.code === 'Escape' && (panelOpen('settings') || panelOpen('controls') || panelOpen('skins') || panelOpen('shop') || panelOpen('stats'))) { closeSub(); e.preventDefault(); return; }
  if (state === 'menu') return;
  if (e.code === 'Space' && !e.repeat) spaceArmed = true;
  keys[e.code] = true;
  if (e.code === 'Tab') { e.preventDefault(); showBoard(true); }
  if (e.code === 'Escape') togglePause();
  if (e.code === 'KeyB') toggleBuy();
  if ($('buy').style.display === 'block' && /^Digit[0-9]$/.test(e.code)) { buy(e.code.slice(5)); return; }
  if (!player.alive) return;
  if (e.code === 'Digit1' && player.primary) switchTo('primary');
  if (e.code === 'Digit2') switchTo('secondary');
  if (e.code === 'Digit3') switchTo('knife');
  if (e.code === 'Digit4' && player.he > 0) switchTo('he');
  if (e.code === 'KeyQ') switchTo(lastSlot);
  if (e.code === 'KeyR') reload(player);
  if (e.code === 'KeyF') { if (!locked && wpn(player) === 'awp') toggleScope(); else if (!scoped && player.reloadT <= 0) inspectT = 2.2; }
  if (e.code === 'KeyG') { if (bomb.carrier === player) dropBomb(player.pos); else if (player.cur === 'primary' && player.primary) { player.primary = null; switchTo('secondary'); } }
});
addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'Tab') showBoard(false); });
// v1.4 fix: alt-tabbing (or any focus loss) used to leave keys "held" (running forever, planting, spraying). Release everything,
// and pause when the tab is hidden in right-click-look mode (pointer lock already pauses on its own)
function releaseInput() { for (const k in keys) keys[k] = false; mouseDown = false; rmb = false; spaceArmed = false; if (panelOpen('board')) showBoard(false); }
addEventListener('blur', releaseInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseInput(); if (state !== 'menu' && !paused) togglePause(true); } });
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
$('quit').onclick = () => { paused = false; $('pause').style.display = 'none'; closeSub(true); toMenu(); if (scoped) toggleScope(); };
// back to the main menu: v1.4 fix, a planted bomb, live grenades and the progress bar no longer stay in the menu backdrop
function toMenu() { state = 'menu'; $('menu').style.display = 'flex'; document.body.classList.add('inmenu'); releaseInput(); for (const n of nades) if (n.m) ART.removeObj(n.m); nades.length = 0; if (bomb && bomb.mesh) bomb.mesh.visible = false; $('prog').style.display = 'none'; $('buy').style.display = 'none'; feedItems = []; renderFeed(); syncSettingsUI(); }

// settings / controls screens (open from the main menu or the pause menu)
let subFrom = null;
const SUBS = ['settings', 'controls', 'skins', 'stats', 'shop', 'market'];
function openSub(id) { subFrom = state === 'menu' ? 'menu' : 'pause'; $('pause').style.display = 'none'; SUBS.forEach((k) => ($(k).style.display = 'none')); $(id).style.display = 'block'; syncSettingsUI(); if (id === 'skins') openSkins(); if (id === 'stats') renderStats(); if (id === 'shop') renderShop(); if (id === 'market') renderMarket(); }
function closeSub(silent) { SUBS.forEach((k) => ($(k).style.display = 'none')); ART.previewClose(); if (!silent && subFrom === 'pause' && paused) $('pause').style.display = 'block'; subFrom = null; }
function syncSettingsUI() {
  $('sens').value = settings.sens; $('sensV').textContent = (+settings.sens).toFixed(2);
  $('fov').value = settings.fov; $('fovV').textContent = settings.fov + '°';
  $('vol').value = settings.vol; $('volV').textContent = Math.round(settings.vol * 100) + '%';
  $('autobhop').textContent = settings.autobhop ? 'ON' : 'OFF'; $('autobhop').classList.toggle('on', settings.autobhop);
  $('speedoT').textContent = settings.speedo ? 'ON' : 'OFF'; $('speedoT').classList.toggle('on', settings.speedo);
  document.querySelectorAll('.dif').forEach((b) => b.classList.toggle('on', +b.dataset.d === settings.diff));
  document.querySelectorAll('[data-diff]').forEach((b) => b.classList.toggle('on', +b.dataset.diff === settings.diff));
  document.querySelectorAll('[data-map]').forEach((b) => b.classList.toggle('on', b.dataset.map === settings.map));
  $('xhCols').innerHTML = Object.keys(XH_COLORS).map((c) => `<button class="tog xc ${c === settings.xhColor ? 'on' : ''}" data-c="${c}" title="${c}" style="background:${XH_COLORS[c]}"></button>`).join('');
  $('xhCols').querySelectorAll('.xc').forEach((b) => (b.onclick = () => { settings.xhColor = b.dataset.c; saveSettings(); syncSettingsUI(); }));
  $('xhSize').value = settings.xhSize; $('xhSizeV').textContent = settings.xhSize; $('xhGap').value = settings.xhGap; $('xhGapV').textContent = settings.xhGap;
  $('xhDot').textContent = settings.xhDot ? 'ON' : 'OFF'; $('xhDot').classList.toggle('on', settings.xhDot);
  $('hitmk').textContent = settings.hitmarker ? 'ON' : 'OFF'; $('hitmk').classList.toggle('on', settings.hitmarker);
  document.querySelectorAll('.mlen').forEach((b) => b.classList.toggle('on', +b.dataset.l === settings.matchLen));
  document.querySelectorAll('[data-len]').forEach((b) => b.classList.toggle('on', +b.dataset.len === settings.matchLen));
  const md = MAPS && MAPS.list[settings.map]; if (md) $('maptag').textContent = `❀ ${md.name} · ${md.tag} ❀`;
  $('difftip').textContent = DIFF_TIPS[settings.diff] || '';
  $('mCredits').textContent = `◆ ${inv.credits} credits`;
}
const DIFF_TIPS = ['Easy: slow to react, wide aim, run and gun', 'Normal: about v1.4 Hard · stops to shoot, uses cover, peeks', 'Hard: fast reactions, counter-strafes, pre-aims doorways', 'Expert: very fast and accurate, jiggle-peeks, punishes mistakes'].map((t) => t + ' · bot guns deal 7% less damage than yours');
function setDiff(d) { settings.diff = diff = Math.max(0, Math.min(3, d | 0)); saveSettings(); syncSettingsUI(); }
document.querySelectorAll('.dif').forEach((b) => (b.onclick = () => setDiff(+b.dataset.d)));

// ------------------------------------------------------------ skins / inventory (equip one finish per weapon; bots roll random ones)
const SKIN_WEAPONS = ['ak47', 'm4a1', 'galil', 'famas', 'awp', 'mp5', 'pump', 'glock', 'usp', 'deagle', 'knife'];
let skinTab = 'ak47';
ART.setSkins(equippedSkins);
function skinLabel(wid) { const s = SKINS && equippedSkins[wid] && SKINS.get(equippedSkins[wid]); return s ? s.name : 'Default'; }
function openSkins() {
  if (!SKINS) { $('skGrid').innerHTML = '<div style="opacity:.7">Skins could not be loaded.</div>'; return; }
  const cv2 = $('skPrev');
  if (!ART.previewOpen(cv2)) cv2.dataset.flat = '1';
  renderSkins();
}
const fmtF = (f) => (+f).toFixed(4);
function wearOf(it) { return SKINS && SKINS.wear ? SKINS.wear(it.float) : { key: '', name: '' }; }
function patOf(it) { return SKINS && SKINS.pattern ? SKINS.pattern(it.f, it.seed) : { tier: null, fade: null, mult: 1 }; }
function itemTitle(it) { const d = SKINS.item(it.w + ':' + it.f); return `${W[it.w].name} | ${d ? d.name : it.f}`; }
function itemMeta(it, long) { const w = wearOf(it), p = patOf(it); return `${long ? w.name : w.key} · Float ${long ? (+it.float).toFixed(6) : fmtF(it.float)} · Seed ${it.seed}${p.fade != null ? ` · ${p.fade}% Fade` : ''}${p.tier ? ` · <b style="color:#ffd24a">★ ${esc(p.tier)}</b>` : ''}`; }
let skSel = null;
function renderSkins() {
  $('skTabs').innerHTML = SKIN_WEAPONS.map((id) => { const n = inv.items.filter((it) => it.w === id).length; return `<div class="tab ${id === skinTab ? 'on' : ''}" data-w="${id}">${esc(W[id].name)} <span style="opacity:.55">(${n})</span><small>${esc(skinLabel(id))}</small></div>`; }).join('');
  $('skTabs').querySelectorAll('.tab').forEach((t) => (t.onclick = () => { skinTab = t.dataset.w; skSel = null; renderSkins(); }));
  const curUid = equipUid[skinTab] || 0;
  const list = inv.items.filter((it) => it.w === skinTab).sort((a, b) => (SKINS.RARITY[SKINS.get(b.f).rarity].order - SKINS.RARITY[SKINS.get(a.f).rarity].order) || a.f.localeCompare(b.f) || a.float - b.float);
  const R0 = { name: 'Stock', color: '#6a6a6a' };
  const card = (it) => { if (!it) return `<div class="sk ${!curUid ? 'on' : ''}" data-u="0" style="--rc:${R0.color}" title="Default"><div class="none"></div>Default<span class="r">Stock</span></div>`;
    const sk = SKINS.get(it.f), R2 = SKINS.RARITY[sk.rarity], w = wearOf(it), p = patOf(it);
    return `<div class="sk ${it.uid === curUid ? 'on' : ''}" data-u="${it.uid}" style="--rc:${R2.color}" title="${esc(sk.name)} · ${esc(w.name)} · float ${(+it.float).toFixed(6)} · seed ${it.seed}"><img src="${SKINS.swatch(itemKey(it))}" alt="">${esc(sk.name)}<span class="r">${w.key} · ${fmtF(it.float)}</span><span class="cnt">#${it.seed}${p.fade != null ? ' · ' + p.fade + '%' : ''}${p.tier ? ' ★' : ''}</span></div>`; };
  $('skGrid').innerHTML = card(null) + list.map(card).join('') + (list.length ? '' : `<div style="opacity:.7;font-size:12px;align-self:center;grid-column:span 3">No ${esc(W[skinTab].name)} skins yet. Earn credits by playing matches, open cases in the Shop or buy one on the Market.</div>`);
  $('skGrid').querySelectorAll('.sk').forEach((c) => (c.onclick = () => equipItem(skinTab, +c.dataset.u)));
  const cur = inv.items.find((it) => it.uid === curUid), sk = cur && SKINS.get(cur.f), rr = sk ? SKINS.RARITY[sk.rarity] : null;
  $('skName').innerHTML = `${esc(W[skinTab].name)} <span style="opacity:.6">|</span> <b style="color:${rr ? rr.color : '#ccc'}">${esc(sk ? sk.name : 'Default')}</b>${rr ? ` <span style="font-size:12px;color:${rr.color}">· ${esc(rr.name)}</span>` : ''} <span style="float:right;color:#ffd24a;font-size:13px">◆ ${inv.credits} credits · ${inv.items.length} items</span>` +
    (cur ? `<div style="font-size:12px;opacity:.85;margin-top:4px">${itemMeta(cur, true)} · market ◆ ${SKINS.price(cur)}</div>` : '');
  const cv2 = $('skPrev'), key = cur ? itemKey(cur) : null;
  if (cv2.dataset.flat) { const g2 = cv2.getContext('2d'); if (g2) { g2.clearRect(0, 0, cv2.width, cv2.height); const c = key && SKINS.canvas(key, 256); if (c) { g2.fillStyle = g2.createPattern(c, 'repeat'); g2.fillRect(cv2.width * 0.15, cv2.height * 0.35, cv2.width * 0.7, cv2.height * 0.3); } } }
  else ART.previewSet(skinTab, key);
}
function equipItem(wid, uid) {
  const it = uid && inv.items.find((x) => x.uid === uid && x.w === wid);
  if (it) equipUid[wid] = it.uid; else delete equipUid[wid];
  syncEquipped(); saveEquip(); ART.setSkins(equippedSkins); if (panelOpen('skins')) renderSkins();
}
// v2.0 API kept for tests: equip the lowest-float owned item of that finish
function equipSkin(wid, sid) { const it = sid && inv.items.filter((x) => x.w === wid && x.f === sid).sort((a, b) => a.float - b.float)[0]; equipItem(wid, it ? it.uid : 0); }
function removeItem(uid) { const i = inv.items.findIndex((x) => x.uid === uid); if (i < 0) return null; const it = inv.items.splice(i, 1)[0]; if (equipUid[it.w] === uid) { delete equipUid[it.w]; syncEquipped(); saveEquip(); ART.setSkins(equippedSkins); } return it; }
// inspect (F): name, wear, float and seed of the equipped item on screen while the inspect animation plays
function inspectInfo() { const w = wpn(player), uid = equipUid[w], it = uid && inv.items.find((x) => x.uid === uid); if (!W[w]) return ''; if (!it) return `<b>${esc(W[w].name)}</b> | Default`; const sk = SKINS.get(it.f); return `<b style="color:${SKINS.RARITY[sk.rarity].color}">${esc(itemTitle(it))}</b><br>${itemMeta(it, true)}`; }
// ---- v2.0 shop: buy a case with credits, open it on a CS-style spinning reel
function rarColor(r) { return SKINS.RARITY[r] ? SKINS.RARITY[r].color : '#888'; }
function itemCard(it) { return `<div class="ri" style="--rc:${rarColor(it.rarity)}"><img src="${SKINS.swatch(it.key || it.f)}" alt="">${esc(W[it.w].name)}<b>${esc(it.name)}</b></div>`; }
function renderShop() {
  if (!SKINS || !SKINS.CASES) { $('cases').innerHTML = '<div style="opacity:.7">The shop could not be loaded.</div>'; return; }
  const L = inv.last;
  $('shopHead').innerHTML = `<span class="cr">◆ ${inv.credits} credits<small>${inv.opened} cases opened · ${inv.earned} credits earned${storageOk ? '' : ' · storage is blocked here, so this lasts until you close the page'}</small></span>` +
    (L ? `<span style="font-size:12px;opacity:.8">Last match: +${L.total} (${esc(L.won ? 'win' : 'loss')})</span>` : `<span style="font-size:12px;opacity:.8">Finish matches to earn credits: win 100 · loss 40 · +10/round won · +5/kill · +3/headshot · +15/plant · +20/defuse · +50 MVP</span>`);
  $('cases').innerHTML = SKINS.CASES.map((c) => {
    const items = SKINS.caseItems(c), odds = SKINS.caseOdds(c.id);
    return `<div class="case" style="--cc:${c.color}"><h3>${esc(c.name)} <span style="float:right;color:#ffd24a">◆ ${c.price}</span></h3>
      <div style="font-size:11px;opacity:.75">${items.length} items · ${c.weapons ? esc(c.weapons.map((w) => W[w].name).join(', ')) : 'every weapon'} + ★ rare knives</div>
      <div class="sw">${items.map((it) => `<img src="${SKINS.swatch(it.f)}" style="--rc:${rarColor(it.rarity)}" title="${esc(W[it.w].name + ' | ' + it.name)}" alt="">`).join('')}</div>
      <div class="odds">${odds.map((o) => `<span style="color:${rarColor(o.rarity)}">${esc(SKINS.RARITY[o.rarity].name)} ${o.pct < 1 ? o.pct.toFixed(2) : o.pct.toFixed(1)}%</span>`).join(' · ')}</div>
      <button class="pbtn" data-case="${c.id}" ${inv.credits < c.price ? 'disabled style="opacity:.4;cursor:default"' : ''}>Open for ◆ ${c.price}</button></div>`;
  }).join('');
  $('cases').querySelectorAll('[data-case]').forEach((b) => (b.onclick = () => buyCase(b.dataset.case)));
}
let reelBusy = false;
function buyCase(id, fast) {
  const c = SKINS && SKINS.CASES.find((x) => x.id === id); if (!c || reelBusy || inv.credits < c.price) return null;
  inv.credits -= c.price; inv.opened++;
  const won0 = SKINS.openCase(id), rl = SKINS.roll(won0.f), item = { uid: inv.nextUid++, w: won0.w, f: won0.f, float: rl.float, seed: rl.seed }; inv.items.push(item); saveInv();
  const won = Object.assign({}, won0, { key: itemKey(item) });
  const pool = SKINS.caseItems(c), strip = [], WIN = 46;
  for (let i = 0; i < 56; i++) strip.push(i === WIN ? won : (Math.random() < 0.35 ? pool[Math.floor(Math.random() * pool.length)] : SKINS.openCase(id)));
  const box = $('reelBox'), reel = $('reel'); box.style.display = 'flex'; $('reelRes').innerHTML = `<div style="opacity:.7">Opening ${esc(c.name)}...</div>`;
  reel.innerHTML = strip.map(itemCard).join(''); reel.style.transition = 'none'; reel.style.transform = 'translateX(0px)';
  const CW = 130, winW = $('reelWin').clientWidth || 900, end = WIN * CW + CW / 2 - winW / 2 + (Math.random() - 0.5) * (CW * 0.7);
  reelBusy = true; const dur = fast ? 0.05 : 5.6;
  const done = () => {
    if (!reelBusy) return; reelBusy = false; clearInterval(tick);
    const R2 = SKINS.RARITY[won.rarity];
    $('reelRes').innerHTML = `<div class="nm" style="color:${R2.color}">${esc(W[won.w].name)} | ${esc(won.name)}</div><div class="rr" style="color:${R2.color}">${esc(R2.name)}</div><div style="font-size:13px;margin:-4px 0 10px;color:#e8d8b8">${itemMeta(item, true)} · market ◆ ${SKINS.price(item)}</div><button class="pbtn" id="rEquip">Equip</button> <button class="pbtn" id="rAgain">Open another</button> <button class="pbtn" id="rClose">Close</button>`;
    tone(won.rarity === 'gold' || won.rarity === 'covert' ? 1320 : 880, 0.35, 0.2, 'triangle');
    $('rEquip').onclick = () => { equipItem(item.w, item.uid); closeReel(); };
    $('rAgain').onclick = () => { closeReel(); buyCase(id); };
    $('rClose').onclick = closeReel;
  };
  // ticking sound as cards pass the marker
  let lastIdx = -1; const tick = setInterval(() => { const tr = new DOMMatrix(getComputedStyle(reel).transform).m41; const idx = Math.floor((-tr + winW / 2) / CW); if (idx !== lastIdx) { lastIdx = idx; tone(1800, 0.015, 0.05, 'square'); } }, 30);
  requestAnimationFrame(() => requestAnimationFrame(() => { reel.style.transition = `transform ${dur}s cubic-bezier(.08,.62,.12,1)`; reel.style.transform = `translateX(${-end}px)`; }));
  reel.addEventListener('transitionend', done, { once: true }); setTimeout(done, dur * 1000 + 400);
  if (panelOpen('shop')) renderShop();
  return item;
}
function closeReel() { $('reelBox').style.display = 'none'; if (panelOpen('shop')) renderShop(); syncSettingsUI(); }
// credits for a finished match (quitting early earns nothing, like career stats)
function awardCredits(won, mvp) {
  const m = matchStats, rows = [[won ? 'Match win' : 'Match played', won ? 100 : 40], ['Rounds won', 10 * m.roundsWon], ['Kills', 5 * m.kills], ['Headshot kills', 3 * m.hs], ['Bomb plants', 15 * m.plants], ['Bomb defuses', 20 * m.defuses]];
  if (mvp) rows.push(['MVP', 50]);
  const total = rows.reduce((n, r) => n + r[1], 0);
  inv.credits += total; inv.earned += total; inv.last = { total, won }; saveInv();
  const el = $('award'); el.innerHTML = `<h3>+${total} credits</h3><table>${rows.filter((r) => r[1]).map((r) => `<tr><td>${esc(r[0])}</td><td>+${r[1]}</td></tr>`).join('')}<tr><td><b>Balance</b></td><td><b>◆ ${inv.credits}</b></td></tr></table><div style="opacity:.7;font-size:12px;margin-top:6px">Open cases in the Shop · fake currency, no real money</div>`;
  el.style.display = 'block'; clearTimeout(awardCredits.t); awardCredits.t = setTimeout(() => (el.style.display = 'none'), 9000);
  return total;
}
$('skBack').onclick = () => closeSub();
$('pSkins').onclick = () => openSub('skins'); $('mSkins').onclick = () => openSub('skins');
$('pShop').onclick = () => openSub('shop'); $('mShop').onclick = () => openSub('shop'); $('shBack').onclick = () => closeSub(); $('shInv').onclick = () => openSub('skins');

// ---- v2.1 market: sell items for fake credits (5% fee), list at your own ask, buy from bot listings. Saved in localStorage.
const MKT_KEY = 'hgb_strike_market_v21', MKT_FEE = 0.05, MKT_MAXR = 1.12;
const mkt = { day: -1, bot: [], mine: [], log: [], nextLid: 1 };
try { const s = JSON.parse(window.localStorage.getItem(MKT_KEY) || 'null'); if (s && typeof s === 'object') for (const k in mkt) if (typeof s[k] === typeof mkt[k]) mkt[k] = s[k]; } catch (e) { /* no storage */ }
function saveMarket() { try { window.localStorage.setItem(MKT_KEY, JSON.stringify(mkt)); } catch (e) { /* sandboxed */ } }
function seededRand(n) { let x = (n >>> 0) || 1; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
function botListings() { // 24 bot listings per day, the same for the whole day; bought ones stay gone until tomorrow
  const day = SKINS.dayIndex();
  if (mkt.day === day && mkt.bot.length) return mkt.bot;
  const r = seededRand(day * 7919 + 17), pool = SKINS.ITEMS, W8 = { consumer: 30, industrial: 24, milspec: 20, restricted: 12, classified: 7, covert: 4, gold: 2 };
  const tot = pool.reduce((n, it) => n + W8[it.rarity], 0); mkt.bot = []; mkt.day = day;
  for (let i = 0; i < 24; i++) {
    let x = r() * tot, pick = pool[0]; for (const it of pool) { x -= W8[it.rarity]; if (x <= 0) { pick = it; break; } }
    const rl = SKINS.roll(pick.f, r), item = { w: pick.w, f: pick.f, float: rl.float, seed: rl.seed };
    mkt.bot.push({ lid: 'b' + day + '_' + i, item, price: Math.max(1, Math.round(SKINS.price(item) * (0.97 + r() * 0.16))) });
  }
  saveMarket(); return mkt.bot;
}
function mlog(txt, cr) { mkt.log.unshift({ t: Date.now(), txt, cr }); mkt.log.length = Math.min(mkt.log.length, 40); }
function toast(msg) { const el = $('mkToast'); el.innerHTML = msg; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => (el.style.display = 'none'), 3500); }
function quickSell(uid) {
  const it = inv.items.find((x) => x.uid === uid); if (!it) return 0;
  const pay = Math.floor(SKINS.price(it) * (1 - MKT_FEE)); removeItem(uid); inv.credits += pay; mlog(`Quick sold ${itemTitle(it)} (${wearOf(it).key} ${fmtF(it.float)})`, pay);
  saveInv(); saveMarket(); renderMarketIfOpen(); return pay;
}
// time to sell grows as the ask climbs over market: ~3 s at or under market, ~25 s at +12%; above that it never sells
function sellDelay(ask, mp) { const r = ask / mp; return r > MKT_MAXR ? null : 3000 + Math.max(0, r - 0.9) / (MKT_MAXR - 0.9) * 22000; }
function listItem(uid, ask) {
  ask = Math.round(+ask); const it = inv.items.find((x) => x.uid === uid); if (!it || !(ask >= 1)) return null;
  removeItem(uid); const mp = SKINS.price(it), d = sellDelay(ask, mp), L = { lid: 'm' + mkt.nextLid++, item: it, ask, at: Date.now(), sellAt: d == null ? 0 : Date.now() + d };
  mkt.mine.push(L); mlog(`Listed ${itemTitle(it)} at ◆ ${ask}`, 0); saveInv(); saveMarket(); renderMarketIfOpen(); return L;
}
function cancelListing(lid) { const i = mkt.mine.findIndex((l) => l.lid === lid); if (i < 0) return false; const L = mkt.mine.splice(i, 1)[0]; inv.items.push(L.item); mlog(`Cancelled listing: ${itemTitle(L.item)}`, 0); saveInv(); saveMarket(); renderMarketIfOpen(); return true; }
function buyListing(lid) {
  const i = botListings().findIndex((l) => l.lid === lid); if (i < 0) return null; const L = mkt.bot[i]; if (inv.credits < L.price) return null;
  inv.credits -= L.price; mkt.bot.splice(i, 1); const item = Object.assign({ uid: inv.nextUid++ }, L.item); inv.items.push(item);
  mlog(`Bought ${itemTitle(item)} (${wearOf(item).key} ${fmtF(item.float)})`, -L.price); saveInv(); saveMarket(); renderMarketIfOpen(); return item;
}
function marketTick() { // pay out listings whose sale time has passed (also catches up after a reload)
  let sold = 0; const t = Date.now();
  for (let i = mkt.mine.length - 1; i >= 0; i--) { const L = mkt.mine[i]; if (L.sellAt && L.sellAt <= t) { const pay = Math.floor(L.ask * (1 - MKT_FEE)); inv.credits += pay; mkt.mine.splice(i, 1); mlog(`Sold ${itemTitle(L.item)} for ◆ ${L.ask}`, pay); sold++; toast(`Sold ${esc(itemTitle(L.item))} · +◆ ${pay}`); } }
  if (sold) { saveInv(); saveMarket(); renderMarketIfOpen(); syncSettingsUI(); }
  return sold;
}
setInterval(marketTick, 1000);
function spark(vals) {
  const w = 120, h = 30, mn = Math.min(...vals), mx = Math.max(...vals), sp = Math.max(1, mx - mn);
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * (w - 4) + 2).toFixed(1)},${(h - 3 - (v - mn) / sp * (h - 6)).toFixed(1)}`).join(' ');
  const up = vals[vals.length - 1] >= vals[0];
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="${up ? '#5c5' : '#e55'}" stroke-width="1.6"/></svg>`;
}
function chg(vals) { const a = vals[vals.length - 2] || vals[0], b = vals[vals.length - 1], p = (b - a) / a * 100; return `<span class="${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '+' : ''}${p.toFixed(1)}% today</span>`; }
let mkTab = 'buy';
function mrow(it, priceHtml, act) {
  const sk = SKINS.get(it.f), rc = SKINS.RARITY[sk.rarity].color, h = SKINS.history(it, 14);
  return `<div class="mrow" style="--rc:${rc}"><img src="${SKINS.swatch(itemKey(it))}" alt=""><div><div class="nm">${esc(itemTitle(it))}</div><div>${itemMeta(it)} · <span style="color:${rc}">${esc(SKINS.RARITY[sk.rarity].name)}</span></div></div>${spark(h)}<div class="pr">${priceHtml}<div style="font-size:10px">${chg(h)}</div></div><div class="act">${act}</div></div>`;
}
function renderMarket() {
  if (!SKINS || !SKINS.price) { $('mkList').innerHTML = '<div style="opacity:.7">The market could not be loaded.</div>'; return; }
  marketTick();
  $('mkHead').innerHTML = `<span class="cr">◆ ${inv.credits} credits<small>${inv.items.length} items · ${mkt.mine.length} listed${storageOk ? '' : ' · storage is blocked here, so this lasts until you close the page'}</small></span>`;
  document.querySelectorAll('#mkTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === mkTab));
  let html = '';
  if (mkTab === 'buy') {
    const l = botListings().slice().sort((a, b) => b.price - a.price);
    html = l.map((L) => mrow(L.item, `◆ ${L.price}<div style="font-size:10px;opacity:.7">market ${SKINS.price(L.item)}</div>`, `<button data-buy="${L.lid}" ${inv.credits < L.price ? 'disabled' : ''}>Buy</button>`)).join('') || '<div style="opacity:.7">Sold out for today. New listings tomorrow.</div>';
  } else if (mkTab === 'sell') {
    const l = inv.items.slice().sort((a, b) => SKINS.price(b) - SKINS.price(a));
    html = l.map((it) => { const mp = SKINS.price(it); return mrow(it, `◆ ${mp}<div style="font-size:10px;opacity:.7">you get ${Math.floor(mp * (1 - MKT_FEE))}</div>`, `<button data-qs="${it.uid}">Quick sell</button><input type="number" min="1" value="${mp}" data-ask="${it.uid}"><button data-list="${it.uid}">List</button>`); }).join('') || '<div style="opacity:.7">Your inventory is empty. Open cases in the Shop or buy here.</div>';
  } else if (mkTab === 'mine') {
    html = mkt.mine.map((L) => { const mp = SKINS.price(L.item), left = L.sellAt ? Math.max(0, Math.ceil((L.sellAt - Date.now()) / 1000)) : null; return mrow(L.item, `◆ ${L.ask}<div style="font-size:10px;opacity:.7">market ${mp}</div>`, `<span style="font-size:11px;${left == null ? 'color:#e55' : ''}">${left == null ? 'Too high: lower it to sell' : 'Selling in ~' + left + ' s'}</span><button data-cancel="${L.lid}">Cancel</button>`); }).join('') || '<div style="opacity:.7">Nothing listed. List an item from the Sell tab.</div>';
  } else {
    html = mkt.log.map((e) => `<div class="mrow" style="--rc:#5a4428;grid-template-columns:150px 1fr 100px"><span style="opacity:.7">${new Date(e.t).toLocaleString()}</span><span>${esc(e.txt)}</span><span class="pr">${e.cr ? (e.cr > 0 ? '+' : '') + e.cr : ''}</span></div>`).join('') || '<div style="opacity:.7">No trades yet.</div>';
  }
  $('mkList').innerHTML = html;
  $('mkList').querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => { const it = buyListing(b.dataset.buy); if (it) toast(`Bought ${esc(itemTitle(it))}`); }));
  $('mkList').querySelectorAll('[data-qs]').forEach((b) => (b.onclick = () => { const it = inv.items.find((x) => x.uid === +b.dataset.qs), name = it && itemTitle(it), pay = quickSell(+b.dataset.qs); if (pay) toast(`Sold ${esc(name)} · +◆ ${pay}`); }));
  $('mkList').querySelectorAll('[data-list]').forEach((b) => (b.onclick = () => { const inp = $('mkList').querySelector(`[data-ask="${b.dataset.list}"]`); listItem(+b.dataset.list, inp ? inp.value : 0); }));
  $('mkList').querySelectorAll('[data-cancel]').forEach((b) => (b.onclick = () => cancelListing(b.dataset.cancel)));
}
function renderMarketIfOpen() { if (panelOpen('market')) renderMarket(); }
setInterval(() => { if (panelOpen('market') && mkTab === 'mine') renderMarket(); }, 1000);
document.querySelectorAll('#mkTabs button').forEach((b) => (b.onclick = () => { mkTab = b.dataset.t; renderMarket(); }));
$('pMarket').onclick = () => openSub('market'); $('mMarket').onclick = () => openSub('market'); $('mkBack').onclick = () => closeSub(); $('mkInv').onclick = () => openSub('skins');
$('sens').oninput = (e) => { settings.sens = +e.target.value; syncSettingsUI(); saveSettings(); };
$('fov').oninput = (e) => { settings.fov = +e.target.value; syncSettingsUI(); saveSettings(); };
$('vol').oninput = (e) => { settings.vol = +e.target.value; if (master) master.gain.value = settings.vol; syncSettingsUI(); saveSettings(); };
$('autobhop').onclick = () => { settings.autobhop = !settings.autobhop; syncSettingsUI(); saveSettings(); };
$('speedoT').onclick = () => { settings.speedo = !settings.speedo; syncSettingsUI(); saveSettings(); };
$('setBack').onclick = () => closeSub(); $('ctlBack').onclick = () => closeSub();
$('xhSize').oninput = (e) => { settings.xhSize = +e.target.value; syncSettingsUI(); saveSettings(); };
$('xhGap').oninput = (e) => { settings.xhGap = +e.target.value; syncSettingsUI(); saveSettings(); };
$('xhDot').onclick = () => { settings.xhDot = !settings.xhDot; syncSettingsUI(); saveSettings(); };
$('hitmk').onclick = () => { settings.hitmarker = !settings.hitmarker; syncSettingsUI(); saveSettings(); };
// match length applies from the next match (changing it mid-match would move halftime)
const setLen = (l) => { settings.matchLen = l === 5 ? 5 : 8; saveSettings(); syncSettingsUI(); if (state !== 'menu') hint('Match length applies from the next match', 3); };
document.querySelectorAll('.mlen').forEach((b) => (b.onclick = () => setLen(+b.dataset.l)));
document.querySelectorAll('[data-len]').forEach((b) => (b.onclick = () => setLen(+b.dataset.len)));
$('pStats').onclick = () => openSub('stats'); $('mStats').onclick = () => openSub('stats'); $('stBack').onclick = () => closeSub();
$('stReset').onclick = () => { if (!window.confirm || window.confirm('Reset all career stats?')) { Object.assign(stats, blankStats()); saveStats(); renderStats(); } };
function renderStats() {
  const k = stats.kills, d = stats.deaths, pct = (a, b) => (b ? Math.round(a / b * 100) + '%' : '-');
  const mapRows = Object.keys(MAPS ? MAPS.list : {}).map((id) => { const m = stats.maps[id] || { w: 0, l: 0 }; return `<tr><td>${esc(MAPS.list[id].name)}</td><td>${m.w}W / ${m.l}L</td></tr>`; }).join('');
  $('statsBody').innerHTML = `<table><tr><td>Matches</td><td>${stats.matches}</td></tr><tr><td>Wins / losses</td><td>${stats.wins} / ${stats.losses} (${pct(stats.wins, stats.matches)})</td></tr>
  <tr><td>Rounds won / lost</td><td>${stats.roundsWon} / ${stats.roundsLost}</td></tr><tr><td>Kills / deaths</td><td>${k} / ${d} (K/D ${d ? (k / d).toFixed(2) : k ? k.toFixed(2) : '-'})</td></tr>
  <tr><td>Headshot kills</td><td>${stats.hs} (${pct(stats.hs, k)})</td></tr><tr><td>Bombs planted / defused</td><td>${stats.plants} / ${stats.defuses}</td></tr>
  <tr><td>Most kills in a match</td><td>${stats.bestKills}</td></tr>${mapRows}</table><div style="opacity:.6;margin-top:8px;font-size:12px">Saved in this browser only. Matches you quit early don't count.</div>`;
}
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
  const rows = (t) => actors.filter((a) => a.team === t).sort((a, b) => b.kills - a.kills).map((a) => `<tr class="${t === 'T' ? 't' : 'ct'}"><td>${esc(a.name)}${a.alive ? '' : ' ✝'}${a.role && a.team === player.team ? ` <span style="opacity:.55;font-size:11px">${esc(a.role)}</span>` : ''}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${a.team === player.team ? '$' + a.money : ''}</td></tr>`).join('');
  b.innerHTML = `<h2>${esc(MAPDEF ? MAPDEF.name : 'de_higanbana')} · Round ${roundNo} · first to ${matchTarget}</h2><table><tr><th>Counter-Terrorists ${score.CT}</th><th>K</th><th>D</th><th>$</th></tr>${rows('CT')}<tr><th>Terrorists ${score.T}</th><th>K</th><th>D</th><th>$</th></tr>${rows('T')}</table>`;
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
  // spread uses the heat from earlier shots (first shot is accurate when standing still)
  const spread = weaponSpread(player, id, scoped);
  shootRay(player, eye(player), dirOf(player.yaw + recoilYaw, player.pitch + recoilPitch), spread, id, ART.muzzleWorld());
  const rp = recoilStep(w, Math.floor(player.heat || 0) + 1); recoilPitch += rp[0]; recoilYaw += rp[1];
  player.heat = (player.heat || 0) + 1; player.lastShot = now;
  SND.shot(w); vmKick = 1; ART.vmFire(id); makeNoise(player, 45);
  if (id === 'awp' && scoped) setTimeout(() => scoped && toggleScope(), 150);
  updateHUD();
}
// recoil + spray heat recover once the shooter pauses (tap / burst firing resets the pattern)
function coolWeapon(a, dt) {
  const w = W[wpn(a)]; if (!a.heat && !(a.isPlayer && (recoilPitch || recoilYaw))) return;
  const rec = (w && w.recover) || 6, wait = Math.max(0.12, ((w && w.rate) || 0.1) * 1.4);
  if (now - (a.lastShot || -9) < wait) return;
  a.heat = Math.max(0, (a.heat || 0) - dt * rec * 1.6);
  if (a.isPlayer) { const k = Math.exp(-dt * rec); recoilPitch *= k; recoilYaw *= k; if (Math.abs(recoilPitch) < 1e-4) recoilPitch = 0; if (Math.abs(recoilYaw) < 1e-4) recoilYaw = 0; }
}
const _cu = new THREE.Vector3(), _cv = new THREE.Vector3();
// random direction inside a cone of half-angle ~s around d (uniform over the disk)
function coneDir(d, s) {
  if (!(s > 0)) return d.clone();
  const r = s * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
  _cu.set(0, 1, 0); if (Math.abs(d.y) > 0.95) _cu.set(1, 0, 0);
  _cu.cross(d).normalize(); _cv.crossVectors(d, _cu);
  return d.clone().addScaledVector(_cu, Math.cos(a) * r).addScaledVector(_cv, Math.sin(a) * r).normalize();
}
// bots: cap the share of hits that land on the head (difficulty setting)
function botHeadOk(a) { const D = DIFF[diff]; if (((a.hsN || 0) + 1) / ((a.hitN || 0) + 5) > D.hsCap) return false; a.hsN = (a.hsN || 0) + 1; return true; }
function shootRay(shooter, o, dir, spread, id, muzzle) {
  const w = W[id], n = w.pellets || 1; let fx = 0;
  for (let i = 0; i < n; i++) {
    const d = coneDir(dir, n > 1 ? spread + w.pelletSpread : spread);
    const wall = traceSolid(o, d, 150), kind = hitKind, nrm = hitN.clone(), h = hitActor(o, d, wall, shooter);
    const end = o.clone().addScaledVector(d, h ? h.t : wall);
    if (i < 3) ART.tracer(muzzle || o.clone().add(new THREE.Vector3(0, -0.12, 0)), end, shooter.isPlayer);
    if (h) {
      if (fx++ < 2) ART.blood(end, d);
      if (h.a.team !== shooter.team) {
        let head = h.head; if (head && !shooter.isPlayer) head = botHeadOk(shooter);
        if (!shooter.isPlayer) shooter.hitN = (shooter.hitN || 0) + 1;
        damage(h.a, dmgAt(w, h.t), w.pen, head, shooter, id);
      }
    } else if (kind !== 'none' && (n === 1 || i % 3 === 0)) ART.impact(end, nrm, kind);
  }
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
    if (np.y > Math.min(MAP_CEIL, ceilAt(np.x, np.z, n.p.y)) - 0.1 && n.v.y > 0) { np.y = n.p.y; n.v.y *= -0.4; }
    const g = groundAt(np.x, np.z, n.p.y); if (np.y < g + 0.08) { np.y = g + 0.08; n.v.y *= -0.35; n.v.x *= 0.7; n.v.z *= 0.7; }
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
// v2.0 bot skill. react: [min,max] s before the first shot after spotting a target. err0 -> errMin: aim error (rad, gaussian sigma)
// that tightens over `track` s of continuous tracking; lin: floor on that error in meters at the target (x2.5 on first sight,
// so close-range sprays aren't laser beams). moveErr: error multiplier when the bot itself is moving.
// hsAim: share of shots aimed at the head; hsCap: max share of hits allowed to be headshots. turn: aim smoothing rate,
// maxTurn: rad/s cap (no instant flicks). unc: share of the spray climb the bot fails to pull down. fireCone: max aim offset (rad) to shoot.
// v2.0: every tier is tougher than v1.4 (new Normal ~ old Hard) and Expert is new. Tactics also scale: peeking, cover, counter-strafing.
const DIFF = [
  { name: 'Easy',   react: [0.45, 0.72], err0: 0.042, errMin: 0.016, lin: 0.75, track: 0.9,  moveErr: 1.9,  hsAim: 0.05, hsCap: 0.14, turn: 5,  maxTurn: 3.5, unc: 0.32, fireCone: 0.1,  hitReact: 0.38 },
  { name: 'Normal', react: [0.24, 0.4],  err0: 0.03,  errMin: 0.011, lin: 0.6,  track: 0.5,  moveErr: 1.5,  hsAim: 0.14, hsCap: 0.25, turn: 9,  maxTurn: 8,   unc: 0.27, fireCone: 0.15, hitReact: 0.22 },
  { name: 'Hard',   react: [0.17, 0.29], err0: 0.022, errMin: 0.008, lin: 0.46, track: 0.3,  moveErr: 1.25, hsAim: 0.24, hsCap: 0.38, turn: 14, maxTurn: 15,  unc: 0.2,  fireCone: 0.25, hitReact: 0.14 },
  { name: 'Expert', react: [0.12, 0.21], err0: 0.017, errMin: 0.006, lin: 0.37, track: 0.22, moveErr: 1.1,  hsAim: 0.33, hsCap: 0.5,  turn: 20, maxTurn: 24,  unc: 0.12, fireCone: 0.3,  hitReact: 0.1 }];
const isAuto = (id) => W[id] && W[id].slot === 1 && !W[id].semi;
const randn = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
// smoothed turn with a hard angular-speed cap; returns the remaining yaw error
function turnCapped(a, yaw, rate, maxRate, dt) { const dy = wrapA(yaw - a.yaw); const st = Math.max(-maxRate * dt, Math.min(maxRate * dt, dy * Math.min(1, dt * rate))); a.yaw = wrapA(a.yaw + st); return wrapA(yaw - a.yaw); }
const ZERO = new THREE.Vector3();
function turnTo(a, yaw, rate, dt) { const dy = wrapA(yaw - a.yaw); a.yaw += dy * Math.min(1, dt * rate); return dy; }
function botStand(a, dt, crouch) { a.crouch = !!crouch; setDuck(a, a.crouch); moveActor(a, ZERO, 0, dt, false); }
function teamAlive(t) { let n = 0; for (const x of actors) if (x.alive && x.team === t) n++; return n; }
function botSpeed(a) { return (W[wpn(a)].speed || 5.5) * (a.mode === 'stealth' ? 0.52 : 0.97) * (a.crouch ? 0.34 : 1); }
// direction a holding bot should watch: v2.0 pre-aims the doorway/corner enemies will come through (falls back to the path direction)
function holdYawFor(a) {
  const pa = preAimFor(a); if (pa) { a.holdPitch = pa.pitch; return pa.yaw + (Math.random() - 0.5) * 0.12; }
  a.holdPitch = 0;
  const sp = a.team === 'CT' ? SPAWN.T : SPAWN.CT, cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S);
  const path = bfs(cx, cz, Math.floor((sp.x0 + sp.x1) / 2), Math.floor((sp.z0 + sp.z1) / 2));
  if (!path || !path.length) return a.yaw;
  let i = Math.min(path.length - 1, 3); const c = cellC(path[i][0], path[i][1]);
  return yawTo(a.pos, c) + (Math.random() - 0.5) * 0.5;
}
// ---- v2.0 roles / personalities. Each bot keeps a persona for the match; it decides its role on either side.
// T:  Rusher = entry fragger (fast, loud, first in), Support = trades the entry and throws a grenade into the site,
//     Lurker = slow flank of the other site, Anchor = carries/guards the bomb and holds post-plant angles.
// CT: Anchor = holds one site and never leaves it before the plant, Rusher = pushes a forward mid position early,
//     Lurker = holds an off-angle (often a high spot), Support = rotator who answers callouts and sounds first.
const ROLES = ['Rusher', 'Anchor', 'Lurker', 'Support', 'Support'];
let ctInfo = { site: null, t: -99 };
function siteNear(p, r) { let best = null, bd = r || 26; for (const k in SITES) { const d = d2(p, siteCenter(k)); if (d < bd) { bd = d; best = k; } } return best; }
// a CT calls out enemies (or the bomb) at a site: rotators and the forward player move, the other site's anchor stays
function callout(site) {
  if (!site || bomb.state === 'planted' || (ctInfo.site === site && now - ctInfo.t < 6)) return;
  ctInfo = { site, t: now };
  for (const b of actors) {
    if (b.isPlayer || !b.alive || b.team !== 'CT' || b.target) continue;
    if (b.role === 'Anchor' && b.hold !== site) continue;
    if (b.role === 'Lurker' && Math.random() < 0.5) continue;
    if (b.hold !== site) { b.hold = site; b.path = null; b.goal = null; b.holdT = 0; b.reposition = false; b.mode = 'rush'; b.delay = Math.random() * (diff >= 2 ? 0.4 : 1.2); }
  }
}
function botThink(a, dt) {
  const D = DIFF[diff];
  // ---- perception
  a.scan = (a.scan || 0) - dt;
  if (a.scan <= 0) {
    a.scan = diff >= 2 ? 0.1 : 0.15; let best = null, bd = 1e9;
    const fwd = dirOf(a.yaw, 0);
    for (const e of actors) {
      if (!e.alive || e.team === a.team) continue;
      const dist = e.pos.distanceTo(a.pos); if (dist > (wpn(a) === 'awp' || a.target === e ? 95 : 60)) continue;
      const to = e.pos.clone().sub(a.pos).normalize();
      const facing = to.x * fwd.x + to.z * fwd.z;
      if ((facing > 0.15 || dist < 6 || a.target === e) && los(eye(a), eye(e)) && dist < bd) { best = e; bd = dist; }
    }
    if (best && best !== a.target) {
      // reaction delay after first spotting; re-spotting the same enemy within a second is quicker and keeps some tracking
      const quick = best === a.lastTarget && now - (a.lostT || -9) < 1;
      // pre-aimed: an enemy that walks into the angle the bot is already holding gets shot much sooner
      const off = Math.abs(wrapA(yawTo(a.pos, best.pos) - a.yaw)), preaimed = a.mode === 'hold' && off < 0.2;
      a.react = (D.react[0] + Math.random() * (D.react[1] - D.react[0])) * (quick ? 0.5 : 1) * (preaimed ? 0.6 : 1);
      a.trackT = quick ? D.track * 0.4 : preaimed ? D.track * 0.5 : 0;
      const dist = bd, wid = wpn(a);
      // engagement plan for this target
      a.fightCrouch = (a.mode === 'hold' && a.crouch) || (dist > 14 && isAuto(wid) && Math.random() < 0.25 + 0.12 * diff) || (a.role === 'Anchor' && Math.random() < 0.5);
      a.tap = diff >= 2 && dist > 28 && isAuto(wid) && Math.random() < 0.6;
      a.burst = 0; a.pauseT = 0; a.strafeT = diff >= 2 && !a.fightCrouch && dist > 5 ? 0.1 + Math.random() * 0.2 : 0; a.strafeDir = Math.random() < 0.5 ? 1 : -1;
      if (a.team === 'CT') callout(siteNear(best.pos));
    }
    if (!best && a.target) { a.lastTarget = a.target; a.lostT = now; }
    a.target = best; if (best) { a.seenT = now; a.alertPos = best.pos.clone(); a.alertT = now; }
    // seeing the dropped / carried bomb near a site is a callout too
    if (a.team === 'CT' && !best && bomb.state === 'dropped' && d2(a.pos, bomb.pos) < 40 && now - (a.bombLook || 0) > 1) { a.bombLook = now; if (los(eye(a), bomb.pos.clone().setY(bomb.pos.y + 0.3))) callout(siteNear(bomb.pos, 30)); }
  }
  const wid = wpn(a), w = W[wid];
  if (a.target && a.target.alive) { botFight(a, dt, D, wid, w); return; }
  a.shots = 0; a.bhop = a.bhop && a.mode === 'rush';
  if (a.cover) { a.cover = null; a.mode = 'hold'; a.holdT = 1.2 + Math.random() * 1.5; a.holdYaw = a.alertPos ? yawTo(a.pos, a.alertPos) : a.yaw; a.holdPitch = 0; a.path = []; }
  if (a.peek) { botPeek(a, dt); return; }
  if (a.team === 'T' && bomb.state === 'dropped' && d2(a.pos, bomb.pos) < 2.6) { bomb.state = 'carried'; bomb.carrier = a; bomb.mesh.visible = false; a.path = null; }
  if (a.delay > 0) { a.delay -= dt; botStand(a, dt, false); return; }
  const cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S);
  const lastAlive = teamAlive(a.team) === 1, alert = now - a.alertT < 6, enemySeen = now - (a.seenT || -99) < 2.5;
  // ---- objective actions (crouched). The carrier waits for the site to be cleared if it just saw an enemy (and has backup)
  if (a.team === 'T' && bomb.carrier === a && inSite(a.pos) && a.onGround) {
    if (!(enemySeen && teamAlive('T') > 1 && roundTime > 20)) { a.mode = 'hold'; a.plantT += dt; botStand(a, dt, true); if (a.plantT >= 3.2) plantBomb(a); return; }
  } else if (a.team === 'T') a.plantT = 0;
  if (a.team === 'CT' && bomb.state === 'planted' && d2(a.pos, bomb.pos) < 2.4) {
    const need = a.kit ? 5 : 10, mustGo = bomb.timer < need + 1.5 || teamAlive('T') === 0;
    if (mustGo || !enemySeen || diff === 0) { a.mode = 'hold'; a.defuseT += dt; botStand(a, dt, true); if (a.defuseT >= need) { bomb.state = 'defused'; endRound('CT', 'defuse'); } return; }
    a.defuseT = 0; // enemy around: clear first (the fight code takes over when it is seen)
  } else if (a.team === 'CT') a.defuseT = 0;
  // ---- sounds: footsteps/shots nearby pull supports and rushers in, and make CTs call the site
  if (alert && a.alertPos && !a.target && now - (a.soundT || -9) > 4 && a.alertT > (a.soundSeen || -9)) {
    a.soundSeen = a.alertT; a.soundT = now;
    if (a.team === 'CT' && diff >= 1) callout(siteNear(a.alertPos, 22));
    const d = d2(a.pos, a.alertPos);
    if ((a.role === 'Support' || a.role === 'Rusher') && d < 28 && d > 4 && bomb.carrier !== a && bomb.state !== 'planted' && diff >= 1 && Math.random() < 0.6) {
      const g = nearestWalk(Math.floor(a.alertPos.x / S), Math.floor(a.alertPos.z / S)); a.goal = g; a.path = navPath(a.pos, cellC(g[0], g[1]).setY(a.alertPos.y)) || []; a.mode = 'stealth'; a.holdT = 0;
    }
  }
  // ---- holding an angle (crouched or still), occasional peeks
  if (a.mode === 'hold' && a.holdT > 0) {
    a.holdT -= dt;
    if (alert && a.alertPos) { turnTo(a, yawTo(a.pos, a.alertPos), 4, dt); a.pitch += (0 - a.pitch) * Math.min(1, dt * 4); }
    else if (a.holdYaw != null) { turnTo(a, a.holdYaw + Math.sin(now * 0.6 + a.name.length) * (diff >= 2 ? 0.12 : 0.3), 3, dt); a.pitch += ((a.holdPitch || 0) - a.pitch) * Math.min(1, dt * 3); }
    a.peekCD -= dt;
    if (diff >= 1 && a.peekCD <= 0 && (alert || diff >= 2) && a.role !== 'Anchor') { a.peekCD = (diff >= 3 ? 4 : 6) + Math.random() * 8; a.peek = { t: 0, dir: Math.random() < 0.5 ? 1 : -1, crouched: a.crouch, wide: a.role === 'Rusher' }; }
    // supports throw their grenade at the site entrance they are about to take
    botStand(a, dt, a.holdCrouch);
    return;
  }
  // ---- choose a goal
  if (!a.path || !a.path.length) {
    let goal = null, holdFor = 0;
    if (a.team === 'T') {
      // the occasional mid-round fake: non-lurkers rotate to the other site
      if (tFakeT > 0 && roundTime < tFakeT && !a.faked && a.role !== 'Lurker' && bomb.state === 'carried') { a.faked = true; a.hold = otherSite(a.hold); a.route = Math.random() < 0.5 ? tRoute(a.hold) : []; }
      if (bomb.state === 'dropped') goal = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
      else if (bomb.state === 'planted') {
        if (inSite(a.pos) === bomb.site && a.goal) holdFor = 999;
        else if (a.role === 'Lurker' && !a.postLurk && d2(a.pos, bomb.pos) < 40) { a.postLurk = true; holdFor = 999; } // lurker watches the rotation path
        else goal = randCell(SITES[bomb.site]);
      } else if (a.role === 'Lurker' && a.lurkCell && roundTime > 30 + (a.lurkExtra || (a.lurkExtra = Math.random() * 25))) {
        if (cx === a.lurkCell[0] && cz === a.lurkCell[1]) holdFor = 2 + Math.random() * 5; else goal = a.lurkCell;
      } else if (a.route && a.route.length && roundTime > 20) {
        const wp = a.route[0];
        if (a.goal && a.goal === wp) { a.route.shift(); if (Math.random() < (a.role === 'Rusher' ? 0.1 : 0.4) && bomb.carrier !== a) holdFor = 1 + Math.random() * 4; else goal = a.route.length ? a.route[0] : randCell(SITES[a.hold]); }
        else goal = wp;
      } else if (inSite(a.pos) === a.hold && a.goal && bomb.carrier !== a) holdFor = 3 + Math.random() * 6;
      else goal = randCell(SITES[a.hold]);
    } else {
      if (bomb.state === 'planted') goal = nearestWalk(Math.floor(bomb.pos.x / S), Math.floor(bomb.pos.z / S));
      else if (a.goal && cx === a.goal[0] && cz === a.goal[1] && !a.reposition) { holdFor = (a.role === 'Anchor' ? 20 : a.role === 'Rusher' ? 8 : 10) + Math.random() * 20; a.reposition = true; }
      else {
        // after holding a while: stay a bit longer, shift to another spot on the same side, or rotate (anchors stay on their site)
        if (a.reposition) {
          a.reposition = false; const r = Math.random();
          if (r < 0.25 || a.role === 'Anchor') { holdFor = 6 + Math.random() * 14; a.reposition = true; if (a.role === 'Anchor' && Math.random() < 0.5) { holdFor = 0; a.reposition = false; } }
          else if (a.role === 'Rusher' && a.hold === 'M') a.hold = pick(['A', 'B']);
          else if (r > 0.8 && a.role !== 'Anchor') a.hold = a.hold === 'M' ? pick(['A', 'B']) : Math.random() < 0.5 ? 'M' : otherSite(a.hold);
        }
        if (!holdFor) goal = a.role === 'Lurker' ? lurkHoldSpot(a.hold) : ctSpot(a.hold);
      }
    }
    if (holdFor) {
      a.mode = 'hold'; a.holdT = holdFor; a.path = [];
      if (bomb.state === 'planted' && a.team === 'T') { a.holdYaw = yawTo(bomb.pos, a.pos) + Math.PI + (Math.random() - 0.5) * 0.6; const pa = preAimFor(a); if (pa && Math.random() < 0.6) { a.holdYaw = pa.yaw; a.holdPitch = pa.pitch; } else a.holdPitch = 0; }
      else a.holdYaw = holdYawFor(a);
      a.holdCrouch = Math.random() < (a.role === 'Anchor' ? 0.6 : 0.3) + 0.08 * diff;
      botStand(a, dt, a.holdCrouch); return;
    }
    if (goal) {
      a.goal = goal; a.path = navPath(a.pos, goalPos(goal, a.team === 'CT' && a.mode !== 'rush' ? (a.role === 'Lurker' ? 0.8 : 0.4) : a.role === 'Lurker' ? 0.5 : 0.15)) || [];
      if (!a.path.length) a.path = null, a.goal = null, a.delay = 0.5; // unreachable: pick again shortly
      // hard bots (and rushers) sometimes bunny hop on long rotations
      a.bhop = diff >= 2 && pathLen(a) > 25 && Math.random() < (a.role === 'Rusher' ? 0.6 : 0.25);
    }
  }
  // ---- grenade: supports (and some rushers) throw their HE into the site before entering
  if (a.he > 0 && a.team === 'T' && bomb.state !== 'planted' && (a.role === 'Support' || a.role === 'Rusher') && !a.nadeDone && a.hold && d2(a.pos, siteCenter(a.hold)) < 24 && d2(a.pos, siteCenter(a.hold)) > 10) {
    const sc = siteCenter(a.hold); sc.y = 1.6; if (los(eye(a), sc) || Math.random() < 0.02) { a.nadeDone = true; a.yaw = yawTo(a.pos, sc); throwHE(a); }
  }
  // ---- movement mode: rush (run, loud) or stealth (shift-walk, silent)
  let stealth = lastAlive || (a.role === 'Lurker' && bomb.state !== 'planted' && roundTime < 108) || (alert && diff >= 1 && a.role !== 'Rusher');
  if (a.team === 'T' && bomb.state !== 'planted' && a.role !== 'Lurker' && a.role !== 'Rusher' && d2(a.pos, siteCenter(a.hold)) < 21) stealth = true;
  if (a.team === 'CT' && bomb.state === 'planted' && d2(a.pos, bomb.pos) < 22) stealth = bomb.timer > 14;
  if (a.team === 'CT' && bomb.state !== 'planted' && a.goal && a.path && pathLen(a) < 9 && alert) stealth = true;
  if (a.team === 'CT' && now - ctInfo.t < 8 && ctInfo.site === a.hold && pathLen(a) > 15) stealth = false; // rotating: run
  if (lastAlive && ((a.team === 'CT' && bomb.state === 'planted' && bomb.timer < 14) || (a.team === 'T' && bomb.state !== 'planted' && roundTime < 25))) stealth = false;
  a.mode = stealth ? 'stealth' : 'rush';
  a.crouch = false; setDuck(a, false);
  if (a.path && a.path.length) followPath(a, dt);
  else botStand(a, dt, false);
}
// walk the nav path (world points with heights). v2.1: jump links (hop onto boxes/ledges when the next point is a climb) and a
// stuck ladder: hop, then side-step, then re-path, and only as a last resort move to the next point
let stuckTeleports = 0, stuckEvents = 0, botJumps = 0; const stuckLog = [];
function followPath(a, dt) {
  const q = a.path[0], tgt = new THREE.Vector3(q.x, q.y, q.z);
  if (bomb.state === 'planted' && a.path.length === 1 && a.team === 'CT') tgt.copy(bomb.pos);
  if (bomb.state === 'dropped' && a.team === 'T' && a.path.length === 1) tgt.copy(bomb.pos);
  const to = tgt.clone().sub(a.pos); to.y = 0;
  const reached = to.length() < (a.bhop ? 1.2 : 0.55) && (!q.jump || a.pos.y > q.y - STEP);
  if (reached) { a.path.shift(); return moveActor(a, ZERO, 0, dt, false); }
  to.normalize();
  // climb: jump when the next point is a box/ledge top within reach
  const climb = q.jump && a.onGround && q.y - a.pos.y > STEP && d2(a.pos, tgt) < 1.9;
  if (climb) { botJumps++; a.vel.x = to.x * Math.max(3, botSpeed(a) * 0.8); a.vel.z = to.z * Math.max(3, botSpeed(a) * 0.8); }
  if (a.sideT > 0) { a.sideT -= dt; const sd = new THREE.Vector3(-to.z * a.sideDir, 0, to.x * a.sideDir).add(to.clone().multiplyScalar(0.3)).normalize(); moveActor(a, sd, botSpeed(a), dt, false); }
  else {
    const doHop = a.bhop && a.mode === 'rush' && d2(a.pos, tgt) > 7 && !q.jump;
    if (doHop) botBhop(a, to, dt);
    else {
      turnTo(a, Math.atan2(-to.x, -to.z), 6, dt); a.pitch += (0 - a.pitch) * Math.min(1, dt * 4); moveActor(a, to, botSpeed(a), dt, climb || (a.stuckHop > 0 && a.onGround));
      // corner slide: pressed against a corner the path grazes, slip sideways toward the free side
      if (a.onGround && !climb && Math.hypot(a.vel.x, a.vel.z) < botSpeed(a) * 0.3) {
        for (const sd of [1, -1]) { const nx = a.pos.x - to.z * sd * 0.2 + to.x * 0.12, nz = a.pos.z + to.x * sd * 0.2 + to.z * 0.12; if (!world.blocked(nx, nz, a.pos.y + 0.02, BODY_H) && Math.abs(world.floorH(nx, nz, a.pos.y) - a.pos.y) < STEP) { a.pos.x -= to.z * sd * 2.2 * dt; a.pos.z += to.x * sd * 2.2 * dt; break; } }
      }
    }
  }
  a.stuckHop = Math.max(0, (a.stuckHop || 0) - dt);
  a.stuckT += dt;
  if (a.stuckT > 0.5) {
    const moved = d2(a.pos, a.lastPos); // horizontal only: a hop on the spot is not progress
    if (moved < 0.3 && a.path.length) {
      a.stuckN = (a.stuckN || 0) + 1; stuckEvents++; if (DEBUG && stuckLog.length < 400) stuckLog.push([curMap, +a.pos.x.toFixed(1), +a.pos.y.toFixed(1), +a.pos.z.toFixed(1), a.stuckN, +a.path[0].x.toFixed(1), +a.path[0].y.toFixed(1), +a.path[0].z.toFixed(1), !!a.path[0].jump]);
      if (a.stuckN === 1) a.stuckHop = 0.3; // hop (clears small lips)
      else if (a.stuckN === 2) { const np = navPath(a.pos, a.path[a.path.length - 1]); if (np && np.length) a.path = np; } // re-path from here (knocked off the old path)
      else if (a.stuckN === 3) { a.sideT = 0.45; a.sideDir = Math.random() < 0.5 ? -1 : 1; } // side-step around a corner or another bot
      else { const p = a.path[0]; a.pos.set(p.x, p.y, p.z); a.vel.set(0, 0, 0); a.path.shift(); a.stuckN = 0; stuckTeleports++; }
    } else a.stuckN = 0;
    a.lastPos.copy(a.pos); a.stuckT = 0;
  }
}
// a CT lurker prefers a raised or far corner of the hold area
function lurkHoldSpot(side) {
  const l = (MAPDEF.ctHold || []).filter((h) => h.side === side); if (!l.length) return ctSpot(side);
  let best = null, bh = -1;
  for (let i = 0; i < 6; i++) { const c = randCell(pick(l).r), h = cellH[c[1] * GW + c[0]] + Math.random() * 0.5; if (h > bh) { bh = h; best = c; } }
  return best;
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
  const r = dirOf(a.yaw - Math.PI / 2, 0).multiplyScalar(p.dir), out = p.wide ? 0.6 : 0.42;
  a.crouch = false; setDuck(a, false); a.mode = 'peek';
  if (p.t < out) moveActor(a, r, botSpeed(a), dt, false);
  else if (p.t < out + 0.7) moveActor(a, ZERO, 0, dt, false);
  else if (p.t < out * 2 + 0.7) moveActor(a, r.negate(), botSpeed(a), dt, false);
  else { a.peek = null; a.mode = 'hold'; }
}
function botFight(a, dt, D, wid, w) {
  const e = a.target, to = e.pos.clone().sub(a.pos), dist = to.length();
  a.peek = null; a.bhop = false; a.mode = 'fight'; a.holdT = Math.max(a.holdT || 0, 0);
  const wantYaw = Math.atan2(-to.x, -to.z);
  const dy = turnCapped(a, wantYaw, D.turn, D.maxTurn, dt);
  const chestP = eye(e); chestP.y -= 0.42;
  const wantPitch = Math.atan2(chestP.y - eye(a).y, Math.hypot(to.x, to.z));
  a.pitch += (wantPitch - a.pitch) * Math.min(1, dt * D.turn);
  a.react -= dt; a.pauseT -= dt; a.trackT = (a.trackT || 0) + dt;
  const am = a.ammo[wid];
  if (am && am.mag <= 0) { reload(a); if (diff === 1 && a.reloadT > 0) { a.strafeT = 0.4; a.strafeDir = Math.random() < 0.5 ? 1 : -1; } }
  const reloading = a.reloadT > 0;
  // v2.0 cover: reloading or hurt bots (Normal+) back off to a spot the enemy can't see, then re-peek
  if (!a.cover && diff >= 1 && now > (a.coverCD || 0) && dist > 4 && (reloading || (a.hp < 45 && !a.hurtCover)) && (a.role !== 'Rusher' || reloading)) {
    a.coverCD = now + 3.5; if (a.hp < 45) a.hurtCover = true;
    const c = findCover(a, e); if (c) { const p = navPath(a.pos, c); if (p && p.length && p.length < 6) a.cover = { path: p, t: now }; }
  }
  if (a.cover) {
    if (!a.cover.path.length || now - a.cover.t > 2.5) { a.cover = null; }
    else {
      const q = a.cover.path[0], tv = new THREE.Vector3(q.x - a.pos.x, 0, q.z - a.pos.z);
      if (tv.length() < 0.5) a.cover.path.shift(); else { tv.normalize(); setDuck(a, false); a.crouch = false; moveActor(a, tv, (W[wid].speed || 5.5) * 0.97, dt, false); }
      return;
    }
  }
  const mySpeed = Math.hypot(a.vel.x, a.vel.z);
  // stance and movement while fighting
  let wish = ZERO, ws = 0;
  if (diff === 0) { wish = to.clone().setY(0).normalize(); ws = botSpeed(a) * 0.6; a.crouch = false; } // easy: run and gun
  else if (diff >= 2 && a.strafeT > 0) { // hard/expert: counter-strafe (ADAD), shooting only once stopped
    a.strafeT -= dt; wish = dirOf(a.yaw - Math.PI / 2, 0).multiplyScalar(a.strafeDir); ws = (W[wid].speed || 5.5) * 0.97; a.crouch = false;
  } else if (diff === 1 && reloading && a.strafeT > 0) { a.strafeT -= dt; wish = dirOf(a.yaw - Math.PI / 2, 0).multiplyScalar(a.strafeDir); ws = (W[wid].speed || 5.5) * 0.8; }
  else { a.crouch = !!a.fightCrouch && !reloading; } // stop to shoot, crouch for long sprays/held angles
  setDuck(a, a.crouch);
  moveActor(a, wish, ws, dt, false);
  const stopped = diff === 0 || mySpeed < 2.4;
  if (a.react <= 0 && Math.abs(dy) < D.fireCone && now >= a.nextFire && !reloading && am && am.mag > 0 && a.pauseT <= 0 && stopped && W[wid].mag) {
    am.mag--; a.nextFire = now + w.rate * (wid === 'awp' ? 1.3 : 1.12); a.shots++; a.burst++;
    // aim error: wide on first sight, tightening over D.track seconds of tracking; worse while moving / vs moving targets
    const k = Math.min(1, a.trackT / D.track);
    let err = Math.max(D.errMin + (D.err0 - D.errMin) * (1 - k), D.lin * (1 + (1 - k) * 1.5) / Math.max(1, dist));
    if (mySpeed > 2.4) err *= D.moveErr;
    if (Math.hypot(e.vel.x, e.vel.z) > 2.5) err *= 1.25;
    if (!e.onGround) err *= 1.2;
    const head = Math.random() < D.hsAim;
    const o = eye(a), aimP = eye(e); aimP.y += head ? 0.03 : -0.42;
    const base = aimP.clone().sub(o).normalize();
    const by = Math.atan2(-base.x, -base.z), bp = Math.asin(Math.max(-1, Math.min(1, base.y)));
    // the shot goes where the bot is actually facing (turn lag), plus aim error and the spray climb it doesn't pull down
    const d = dirOf(by - dy + randn() * err, bp + randn() * err * 0.7 + recoilClimb(w, a.heat || 0) * D.unc);
    const muzzle = ART.botMuzzle(a.mesh) || o.clone().add(dirOf(a.yaw, 0).multiplyScalar(0.6));
    const vol = Math.max(0.08, 1 - a.pos.distanceTo(player.pos) / 70); SND.shot(w, vol);
    shootRay(a, o, d, weaponSpread(a, wid, true), wid, muzzle);
    a.heat = (a.heat || 0) + 1; a.lastShot = now;
    makeNoise(a, 45);
    // burst control: taps at range on hard, bursts otherwise
    const burstLen = a.tap ? (Math.random() < 0.4 ? 2 : 1) : dist > 20 ? 3 + Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * 6);
    if (wid !== 'awp' && W[wid].slot === 1 && a.burst >= burstLen) {
      a.burst = 0; a.pauseT = a.tap ? 0.3 + Math.random() * 0.2 : 0.22 + Math.random() * 0.18; a.shots = 0;
      if (diff >= 2 && !a.fightCrouch && dist > 5) { a.strafeT = 0.22 + Math.random() * 0.14; a.strafeDir = -a.strafeDir; }
    } else if (diff >= 3 && (W[wid].semi || W[wid].slot === 2) && !a.fightCrouch && Math.random() < 0.5) { a.strafeT = 0.18 + Math.random() * 0.1; a.strafeDir = -a.strafeDir; } // expert pistol jiggle
  }
  if (a.shots > 0 && now > a.nextFire + 0.6) a.shots = 0;
}

// ------------------------------------------------------------ HUD
let hmT = 0;
function hitMark(head, killed) { if (!settings.hitmarker) return; const el = $('hm'); el.classList.toggle('hs', !!(head || killed)); el.style.opacity = '1'; hmT = killed ? 0.35 : 0.18; }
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
  const xs = $('xh').children, L = settings.xhSize, col = XH_COLORS[settings.xhColor] || '#4f4'; const gap = settings.xhGap + Math.min(30, (Math.hypot(player.vel.x, player.vel.z) * 2 + player.shots * 2 + (player.onGround ? 0 : 10)));
  const show = id !== 'awp' && player.alive && state !== 'menu';
  [[-gap - L, -1, L, 2], [gap, -1, L, 2], [-1, -gap - L, 2, L], [-1, gap, 2, L]].forEach(([x, y, ww, hh], i) => { const s = xs[i].style; s.left = x + 'px'; s.top = y + 'px'; s.width = ww + 'px'; s.height = hh + 'px'; s.background = col; s.display = show ? 'block' : 'none'; });
  { const s = xs[4].style; s.left = '-1.5px'; s.top = '-1.5px'; s.width = '3px'; s.height = '3px'; s.background = col; s.display = show && settings.xhDot ? 'block' : 'none'; }
}
const rctx = $('radar').getContext('2d');
function drawRadar(viewer) {
  const R = 88, sc = 2.2; rctx.clearRect(0, 0, 176, 176); rctx.save();
  rctx.fillStyle = 'rgba(0,0,0,.45)'; rctx.beginPath(); rctx.arc(R, R, R - 1, 0, 7); rctx.fill();
  rctx.beginPath(); rctx.arc(R, R, R - 3, 0, 7); rctx.clip();
  rctx.translate(R, R); rctx.rotate(viewer.yaw);
  for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) if (G(x, z) !== WALL) { const hh = cellH[z * GW + x]; rctx.fillStyle = hh > 0 ? `rgba(255,232,170,${0.42 + Math.min(0.35, hh * 0.12)})` : 'rgba(225,195,130,.38)'; rctx.fillRect((x * S - viewer.pos.x) * sc, (z * S - viewer.pos.z) * sc, S * sc + 0.5, S * sc + 0.5); }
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
let physAcc = 0, takeoffUps = 0, airTipShown = false; const prevPos = new THREE.Vector3();
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); ART.resize(w, h); }
addEventListener('resize', resize); resize();
// CS-style horizontal FOV (defined at 4:3) -> vertical FOV
const vfov = (h) => 2 * Math.atan(Math.tan(h * Math.PI / 360) * 0.75) * 180 / Math.PI;
// test hooks: only with ?debug in the URL (v2.1: no longer shipped to every page)
if (DEBUG) window.__hgb = { get state() { return state; }, get player() { return player; }, get actors() { return actors; }, get fps() { return fpsVal; }, get now() { return now; }, get paused() { return paused; }, get pr() { return curPR; },
  // test hook: advance the simulation by `sec` seconds at a fixed 50 ms step without rendering
  unpause() { paused = false; $('pause').style.display = 'none'; },
  sim(sec) { if (paused) { paused = false; $('pause').style.display = 'none'; } simMode = true; try { for (let i = 0; i < Math.round(sec / 0.05); i++) frame(0, 0.05); } finally { simMode = false; last = performance.now(); } }, get realT() { return realT; }, settings, pmove, world, get bomb() { return bomb; }, give(id) { giveWeapon(player, id); if (W[id].slot === 1) player.cur = 'primary'; ART.vmDraw(); }, setCur(c) { switchTo(c); },
  get mapDef() { return MAPDEF; }, get sceneChildren() { let n = 0; scene.traverse(() => n++); return n; }, get propsCount() { return props.length; }, get curMap() { return curMap; }, get roundNo() { return roundNo; }, get score() { return score; }, G, useMap, MAPS, BOT_DMG, W, DIFF, weaponSpread, falloff, dmgAt, damage, setDiff, get diff() { return diff; }, equippedSkins, equipSkin, version: VERSION,
  inv, buyCase, awardCredits, giveWeapon, switchTo, setInspect(t) { inspectT = t; }, mkt, quickSell, listItem, cancelListing, buyListing, botListings, marketTick, equipItem, equipUid, inspectInfo, itemKey, get matchStats() { return matchStats; }, get reelBusy() { return reelBusy; }, navPath, get navInfo() { let ok = 0, e = 0, up = 0, j = 0; for (let i = 0; i < nodeOK.length; i++) { if (nodeOK[i]) { ok++; if (i >= NC) up++; } if (nodeEdge[i]) e++; for (let k = 0; k < 4; k++) if ((nodeJump[i] >> k) & 1) j++; } return { NW, NH, ok, e, layer1: up, jumps: j }; },
  navReach() { const s = nearNode(...(() => { const c = cellC(Math.floor((SPAWN.T.x0 + SPAWN.T.x1) / 2), Math.floor((SPAWN.T.z0 + SPAWN.T.z1) / 2)); return [c.x, c.z, 0]; })()); const seen = new Uint8Array(NC * NL), q = [s]; seen[s] = 1; while (q.length) { const c = q.pop(); for (let k = 0; k < 8; k++) if ((nodeEdge[c] >> k) & 1) { const j = edgeTarget(c, k); if (!seen[j]) { seen[j] = 1; q.push(j); } } } let ok = 0, r = 0, l1 = 0, l1r = 0; const miss = {}; for (let i = 0; i < NC * NL; i++) if (nodeOK[i] && nodeEdge[i]) { ok++; if (seen[i]) r++; else { const [x, z] = nodeXZ(i); const k = Math.floor(x / S) + ',' + Math.floor(z / S) + '@' + nodeH[i].toFixed(1); miss[k] = (miss[k] || 0) + 1; } if (i >= NC) { l1++; if (seen[i]) l1r++; } } return { ok, reached: r, layer1: l1, layer1Reached: l1r, miss }; },
  navCheck() { const r = {}; const sc = (k) => cellC(Math.floor((SPAWN[k].x0 + SPAWN[k].x1) / 2), Math.floor((SPAWN[k].z0 + SPAWN[k].z1) / 2)); for (const from of ['T', 'CT']) for (const to of ['A', 'B']) { const p = navPath(sc(from), siteCenter(to)); r[from + '->' + to] = p ? Math.round(p.reduce((n, q, i) => n + (i ? Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z) : 0), 0)) + 'm/maxY' + Math.max(...p.map((q) => q.y)).toFixed(1) : null; } return r; },
  get stuckTeleports() { return stuckTeleports; }, get stuckEvents() { return stuckEvents; }, get botJumps() { return botJumps; }, stuckLog, groundAt, world, ceilAt, ART, props: () => props.length, _nav: { nearNode, astar, nodeXZ, get nodeEdge() { return nodeEdge; }, get nodeOK() { return nodeOK; }, get nodeH() { return nodeH; }, siteCenter, cellC, get SPAWN() { return SPAWN; } } };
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
  if (state === 'freeze') { stateT -= dt; if (stateT <= 0) { state = 'live'; center('Go go go!', ''); if (!airTipShown && player.alive) { airTipShown = true; hint('Air strafe: jump, release W, hold A/D and turn your mouse the same way', 7); } } }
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
  } else if (state === 'post') { stateT -= dt; if (stateT <= 0) { if (matchOver) { toMenu(); document.exitPointerLock && document.exitPointerLock(); } else startRound(); } }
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
    // fixed-tick movement (frame-rate independent air strafing); the camera interpolates between ticks
    physAcc = Math.min(physAcc + dt, 0.1);
    const ws = wish.lengthSq() ? max : 0;
    while (physAcc >= TICK) {
      physAcc -= TICK; prevPos.copy(player.pos);
      const res = moveActor(player, wish, ws, TICK, jump);
      if (res.jumped) { spaceArmed = false; jumpBuf = -1; jump = !frozen && keys.Space && settings.autobhop; takeoffUps = Math.hypot(player.vel.x, player.vel.z) / U; }
      if (res.landed) landedNow = true;
    }
    const onG = player.onGround;
    // footsteps (walking with Shift and crouching are silent)
    const sp = Math.hypot(player.vel.x, player.vel.z); player.stepT -= dt;
    if (onG && sp > 3.2 && !walking && !player.ducked && player.stepT <= 0) { player.stepT = 0.36; SND.step(0.18); makeNoise(player, 22); }
    if (landedNow && !walking) { SND.land(0.2); makeNoise(player, 16); }
    if (mouseDown && !frozen && $('buy').style.display !== 'block') { const id = wpn(player); if (id === 'he' || (W[id] && W[id].semi)) { playerFire(); mouseDown = false; } else playerFire(); }
    if (player.reloadT > 0) { player.reloadT -= dt; if (player.reloadT <= 0) { const id = wpn(player), am = player.ammo[id], need = W[id].mag - am.mag, take = Math.min(need, am.res); am.mag += take; am.res -= take; updateHUD(); } }
    coolWeapon(player, dt);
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
      if (keys.KeyE && near) { player.defuseT += dt; const need = player.kit ? 5 : 10; prog = player.defuseT / need; player.vel.set(0, player.vel.y, 0); if (player.defuseT >= need && state === 'live') { bomb.state = 'defused'; player.money += 300; stats.defuses++; matchStats.defuses++; endRound('CT', 'defuse'); } } else player.defuseT = 0;
    }
    $('prog').style.display = prog > 0 ? 'block' : 'none'; $('prog').firstChild.style.width = Math.min(100, prog * 100) + '%';
  } else { $('prog').style.display = 'none'; }

  // bots
  for (const a of actors) {
    if (a.isPlayer) continue;
    if (!a.alive) { a.deadT += dt; ART.poseBot(a.mesh, a, dt); continue; }
    if (frozen) botStand(a, dt, false);
    else botThink(a, dt);
    coolWeapon(a, dt);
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
  const e = eye(viewer);
  if (viewer === player && player.alive) e.set(prevPos.x + (player.pos.x - prevPos.x) * (physAcc / TICK), e.y - player.pos.y + prevPos.y + (player.pos.y - prevPos.y) * (physAcc / TICK), prevPos.z + (player.pos.z - prevPos.z) * (physAcc / TICK));
  camera.position.copy(e);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 0.4; camera.position.y += (Math.random() - 0.5) * shake * 0.4; }
  camera.rotation.set(viewer.pitch + (viewer === player ? recoilPitch * 0.5 : 0), viewer.yaw + (viewer === player ? recoilYaw * 0.5 : 0), 0);
  const wantFov = scoped ? 20 : vfov(settings.fov); if (Math.abs(camera.fov - wantFov) > 0.01) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
  for (const a of actors) if (a.mesh) a.mesh.visible = a !== viewer;
  // viewmodel
  const spd = Math.hypot(viewer.vel.x, viewer.vel.z); vmKick = Math.max(0, vmKick - dt * 8);
  swayX *= Math.pow(0.001, dt); swayY *= Math.pow(0.001, dt);
  if (inspectT > 0) inspectT -= dt;
  { const ii = $('inspInfo'), on = inspectT > 0 && player.alive && viewer === player; if (on !== (ii.style.display === 'block')) { ii.style.display = on ? 'block' : 'none'; if (on) ii.innerHTML = inspectInfo(); } }
  const vmOn = vmVisible();
  if (vmOn) ART.vmUpdate(dt, { id: wpn(player), team: player.team, speed: spd, onGround: player.onGround, kick: vmKick, swayX, swayY, reload: player.reloadT > 0 ? 1 - player.reloadT / (W[wpn(player)].reload || 1) : -1, inspect: inspectT, time: now, landed: landedNow, ducked: player.ducked });

  // speedometer (horizontal speed in Source units/s)
  if (settings.speedo && player.alive && viewer === player) {
    const ups = Math.round(spd / U), el = $('speedo'), gain = player.onGround ? 0 : Math.round(ups - takeoffUps);
    el.style.display = 'block'; el.style.color = ups > 300 ? '#ff9a3c' : ups > 255 ? '#7dff7d' : '#ffffff';
    const txt = ups + ' u/s' + (gain ? (gain > 0 ? ' +' : ' ') + gain : '');
    if (el.textContent !== txt) el.innerHTML = ups + ' u/s' + (gain ? `<small style="color:${gain > 0 ? '#7dff7d' : '#ff7d7d'}">${gain > 0 ? '+' : ''}${gain}</small>` : '');
  }
  else $('speedo').style.display = 'none';

  // HUD ticks
  const tt = state === 'freeze' ? stateT : bomb.state === 'planted' ? 0 : Math.max(0, roundTime);
  $('clock').textContent = bomb.state === 'planted' && state === 'live' ? '💣' : `${Math.floor(tt / 60)}:${String(Math.floor(tt % 60)).padStart(2, '0')}`;
  msgT -= dt; if (msgT <= 0) { $('msg').textContent = ''; $('sub').textContent = ''; }
  hintT -= dt; if (hintT <= 0) $('hint').textContent = '';
  if (hmT > 0) { hmT -= dt; if (hmT <= 0) $('hm').style.opacity = '0'; }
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
document.querySelectorAll('[data-diff]').forEach((b) => (b.onclick = () => setDiff(+b.dataset.diff)));
document.querySelectorAll('[data-map]').forEach((b) => (b.onclick = () => setMapChoice(b.dataset.map)));
function setMapChoice(id) { settings.map = validMap(id); saveSettings(); useMap(settings.map); syncSettingsUI(); }
syncSettingsUI();
$('play').onclick = () => {
  audio(); $('menu').style.display = 'none'; document.body.classList.remove('inmenu'); closeSub(true);
  myTeam = document.querySelector('[data-team].on').dataset.team; useMap(settings.map); setupMatch(); feedItems = []; $('feed').innerHTML = '';
  ART.vmDraw(); tryLock();
};
})();
