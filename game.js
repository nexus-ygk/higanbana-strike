// HIGANBANA STRIKE v3.0 - a Counter-Strike: Source style browser FPS. Builds its own UI.
// v3.0: sound lives in audio.js, levels/XP/challenges in progress.js, the PeerJS wrapper in net.js (all loaded before this file).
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
const VERSION = 'v3.0.0';
const DEBUG = /[?&]debug\b/.test(location.search);
const NORENDER = DEBUG && /[?&]norender\b/.test(location.search); // test hook: run the game loop without drawing (headless multiplayer tests)

// ------------------------------------------------------------ settings (storage may be blocked in a sandboxed iframe)
// v1.3 key (adds the map choice); v1.2 and v1.1 settings are still read (and migrated on the next save) so nothing is lost
const SKEY = 'hgb_strike_settings_v13', SKEY_OLDS = ['hgb_strike_settings_v12', 'hgb_strike_settings_v11'];
// v1.4 adds crosshair style (xhColor/xhSize/xhGap/xhDot), hit markers and match length (first to 5 or 8); older saves keep their values
// v3.0 adds effects/music volume, the game mode (bomb defusal or deathmatch) and the player name used online
const settings = { sens: 1.6, fov: 90, vol: 0.6, sfxVol: 1, musVol: 0.5, autobhop: true, speedo: true, diff: 2, map: 'higanbana', xhColor: 'green', xhSize: 8, xhGap: 4, xhDot: false, hitmarker: true, matchLen: 8, mode: 'bomb', name: '' };
try {
  const ls = window.localStorage, s = JSON.parse(ls.getItem(SKEY) || SKEY_OLDS.map((k) => ls.getItem(k)).find((v) => v) || '{}');
  if (s && typeof s === 'object') for (const k in settings) if (typeof s[k] === typeof settings[k]) settings[k] = s[k];
} catch (e) { /* no storage */ }
settings.diff = Math.max(0, Math.min(3, Math.round(+settings.diff || 0)));
if (settings.matchLen !== 5 && settings.matchLen !== 8) settings.matchLen = 8;
if (settings.mode !== 'dm') settings.mode = 'bomb';
settings.name = String(settings.name || '').replace(/[^\w .\-\[\]]/g, '').slice(0, 16) || 'Player' + (100 + Math.floor(Math.random() * 900));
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
const inv = { credits: 500, items: [], opened: 0, earned: 0, last: null, nextUid: 1, freeCases: {} }; // v3.0 freeCases: cases won on the level track
let storageOk = true;
try { const s = JSON.parse(window.localStorage.getItem(INV_KEY) || 'null'); if (s && typeof s === 'object') { for (const k in inv) if (typeof s[k] === typeof inv[k]) inv[k] = s[k]; if (!Array.isArray(inv.items)) inv.items = []; if (!inv.freeCases || typeof inv.freeCases !== 'object') inv.freeCases = {}; inv.items = inv.items.filter((it) => it && typeof it.w === 'string' && typeof it.f === 'string' && skinFits(it.w, it.f)); } } catch (e) { storageOk = false; }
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
#menu #play{margin-top:16px;font-size:22px;min-width:250px;min-height:54px;letter-spacing:4px}#menu #mMulti{margin-top:16px;font-size:16px;min-height:54px;letter-spacing:2px}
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

/* v3.0 */
#scope.red{background:radial-gradient(circle,transparent 0 30vh,rgba(0,0,0,.92) 31vh)}#scope.red:before,#scope.red:after{background:rgba(0,0,0,.55)}
#scope.red i{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff2a2a;box-shadow:0 0 6px #ff2a2a}
@keyframes fin{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
#feed div.new{animation:fin .25s ease-out}#feed div.died{border-color:rgba(120,0,0,.9);background:rgba(60,0,0,.55)}#feed div.me{background:rgba(70,8,8,.6)}
.lvb{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;padding:0 6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3,transparent 60%),var(--lc);color:#fff;font:bold 15px Verdana;box-shadow:0 0 0 2px #0008,0 0 12px var(--lc);text-shadow:0 1px 2px #000}
.lvb.big{min-width:64px;height:64px;font-size:28px}
#lvlBar{display:flex;align-items:center;gap:10px;margin:0 0 14px;cursor:pointer;background:rgba(0,0,0,.35);padding:6px 12px;border-radius:24px;border:1px solid rgba(200,16,46,.5)}
#lvlBar:hover{background:rgba(200,16,46,.25)}#lvlBar small{display:block;font-size:11px;color:#e8d8b8;margin-top:3px}#lvlBar .claim{color:#ffd24a;font-size:12px;animation:pulse 1.2s infinite alternate}
@keyframes pulse{from{opacity:.6}to{opacity:1}}
.xpw{min-width:220px}.xpb{height:8px;background:#2a1a14;border-radius:4px;overflow:hidden;border:1px solid #5a4428}.xpb i{display:block;height:100%;background:linear-gradient(90deg,#c8102e,#ffb000);width:0}
.xpb.big{height:14px;border-radius:7px}
#rewards{width:min(1060px,96vw);max-height:94vh;overflow:auto}
.rwhead{display:flex;gap:16px;align-items:center;margin-bottom:12px}.xpt{font-size:12px;margin-top:6px;color:#e8d8b8}
#rewards h3,#endScreen h3{color:#ffb000;font-size:14px;margin:12px 0 6px;letter-spacing:1px}#rewards h3 small{color:#b89a6a;font-weight:normal;letter-spacing:0;margin-left:8px;font-size:11px}
.chs{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ch{display:grid;grid-template-columns:1fr 110px 70px;gap:8px;align-items:center;background:#1c1612;border:1px solid #3a2c1c;border-radius:3px;padding:6px 8px;margin-bottom:4px;font-size:12px;color:#fff}
.ch small{display:block;color:#ffd24a;font-size:11px}.ch span{text-align:right;color:#e8d8b8}.ch.done{opacity:.6}.ch.done span{color:#5c5}
.track{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px}
.rw{flex:none;width:118px;background:#1c1612;border:1px solid #3a2c1c;border-radius:4px;padding:6px;font-size:11px;text-align:center;color:#e8d8b8;position:relative}
.rw .rl{color:#fff;font-weight:bold;margin-bottom:4px}.rw .rc{color:#ffd24a}.rw .rcase{margin:3px 0;padding:2px;border-left:3px solid var(--cc);background:#2a2016;color:#fff}
.rw .rsk{width:100%;height:38px;object-fit:cover;border-radius:2px;border-bottom:3px solid #2fd6a8;margin-top:3px}.rw .rname{color:#2fd6a8;font-size:10px}
.rw.ms{border-color:#2fd6a8}.rw.open{border-color:#ffd24a;box-shadow:0 0 10px rgba(255,210,74,.5)}.rw.got{opacity:.5}.rw.lock{opacity:.75}.rw .st{margin-top:4px}
.pbtn.sm{padding:4px 10px;font-size:12px;margin-top:5px}.pbtn.free{border-color:#2fd6a8;background:#0a2a20}.newtag{background:#2fd6a8;color:#000;font-size:10px;padding:2px 5px;border-radius:2px;margin-left:4px}
#endScreen{position:fixed;inset:0;background:rgba(0,0,0,.78);display:none;z-index:25;align-items:center;justify-content:center}
.endbox{background:rgba(18,14,12,.97);border:1px solid #7a5a2c;border-radius:6px;padding:18px 26px;color:#ffdca0;width:min(860px,96vw);max-height:94vh;overflow:auto}
.endbox h1{margin:0;font:48px Impact,'Arial Black',sans-serif;letter-spacing:6px;color:#fff}.endbox h1.win{color:#ffd24a}.endbox h1.loss{color:#e8102e}
.esc{margin:4px 0 6px;font-size:14px}.ecols{display:grid;grid-template-columns:1fr 1fr;gap:20px}
table.eb{border-collapse:collapse;width:100%;font-size:13px}table.eb td,table.eb th{padding:3px 6px;text-align:left;border-bottom:1px solid rgba(122,90,44,.3)}table.eb td:last-child{text-align:right}table.eb tr.me{background:rgba(200,16,46,.25)}
.elv{display:flex;align-items:center;gap:10px;margin-bottom:6px}.elv .xpb{flex:1}.elup{margin:8px 0;color:#ffd24a;font-weight:bold}
.bot{font-size:9px;background:#3a2c1c;color:#b89a6a;padding:1px 4px;border-radius:2px;vertical-align:middle}
#board tr.me td{background:rgba(200,16,46,.2)}
#mp{width:min(760px,96vw);max-height:94vh;overflow:auto}.mpcols{display:grid;grid-template-columns:1fr 1fr;gap:16px}.mpcols p{font-size:12px;color:#e8d8b8}
#mp input{background:#120d0b;color:#fff;border:1px solid #5a4428;padding:7px;font:inherit}.mpcode{font-size:16px}.mpcode b{font:bold 30px Consolas,monospace;color:#fff;letter-spacing:4px;margin:0 10px}
.mplink{font-size:11px;color:#b89a6a;margin:4px 0 10px;word-break:break-all}.mpl{margin:6px 0}.mpnote{font-size:11px;color:#b89a6a;margin-top:12px;line-height:1.5}
#mpStatus{margin-top:10px;min-height:18px;color:#ffd24a}#mpStatus.bad{color:#ff6a5a}
#menu #mMulti{border-color:#2fd6a8}
#ver{left:auto;right:16px;bottom:10px}
@media (max-height:820px){#menu h1{font-size:38px}#menu h1 b{font-size:52px;letter-spacing:9px}#menu .tag{margin:6px 0 10px}#lvlBar{margin-bottom:8px;padding:4px 10px}#menu button{min-height:32px;padding:5px 14px;font-size:14px}#menu .grp{margin:3px 0}#menu #play,#menu #mMulti{min-height:44px;margin-top:8px}#menu .difftip{margin:0 0 2px 72px}}
@media (max-width:760px){.chs,.ecols,.mpcols{grid-template-columns:1fr}}

`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.insertAdjacentHTML('beforeend', `
<canvas id="c"></canvas>
<div id="scope"><i></i></div><div id="endScreen"></div><div id="flash"></div><div id="dmg"></div>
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
<div id="pause" class="panel"><h2>PAUSED</h2><div class="row" id="resume">Resume</div><div class="row" id="pSettings">Settings</div><div class="row" id="pControls">Controls</div><div class="row" id="pSkins">Inventory</div><div class="row" id="pShop">Shop · cases</div><div class="row" id="pMarket">Market</div><div class="row" id="pStats">Stats</div><div class="row" id="quit">Quit to menu</div><div id="pauseNet" style="display:none;font-size:11px;opacity:.7;margin-top:8px;max-width:260px">Online: the match keeps running while this menu is open.</div></div>
<div id="settings" class="panel"><h2>SETTINGS</h2>
 <div class="set"><span>Mouse sensitivity</span><input type="range" id="sens" min="0.3" max="5" step="0.05"><b id="sensV"></b></div>
 <div class="set"><span>Field of view</span><input type="range" id="fov" min="75" max="100" step="1"><b id="fovV"></b></div>
 <div class="set"><span>Master volume</span><input type="range" id="vol" min="0" max="1" step="0.05"><b id="volV"></b></div>
 <div class="set"><span>Effects volume</span><input type="range" id="sfxVol" min="0" max="1" step="0.05"><b id="sfxVolV"></b></div>
 <div class="set"><span>Music volume</span><input type="range" id="musVol" min="0" max="1" step="0.05"><b id="musVolV"></b></div>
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
<div id="rewards" class="panel"><h2>LEVELS · REWARDS · CHALLENGES</h2><div id="rwBody"></div><button class="pbtn" id="rwBack">Back</button></div>
<div id="mp" class="panel"><h2>MULTIPLAYER</h2><div id="mpBody"></div><button class="pbtn" id="mpBack">Back</button></div>
<div id="skins" class="panel"><h2>INVENTORY · EQUIP SKINS</h2>
 <div class="skwrap"><div id="skTabs"></div><div class="skmain"><canvas id="skPrev" width="560" height="210"></canvas><div id="skName"></div><div id="skGrid"></div></div></div>
 <button class="pbtn" id="skBack">Back</button>
</div>
<div id="menu">
 <canvas id="lilyart" width="900" height="1000"></canvas>
 <h1>HIGANBANA <b>STRIKE</b></h1><div class="tag" id="maptag">❀ de_higanbana · 5v5 bomb defusal ❀</div>
 <div id="lvlBar"></div>
 <div class="grp"><label>Map</label>${(window.HGBMaps ? window.HGBMaps.order : ['higanbana']).map((id) => `<button data-map="${id}">${id[0].toUpperCase() + id.slice(1)}</button>`).join('')}</div>
 <div class="grp"><label>Mode</label><button data-mode="bomb">Bomb Defusal</button><button data-mode="dm">Deathmatch</button></div>
 <div class="difftip" id="modetip"></div>
 <div class="grp"><label>Team</label><button data-team="T" class="on">Terrorists</button><button data-team="CT">Counter-Terrorists</button></div>
 <div class="grp"><label>Bots</label><button data-diff="0">Easy</button><button data-diff="1">Normal</button><button data-diff="2">Hard</button><button data-diff="3">Expert</button></div>
 <div class="difftip" id="difftip"></div>
 <div class="grp"><label>Length</label><button data-len="5">First to 5</button><button data-len="8">First to 8</button></div>
 <div class="grp"><button id="play">PLAY</button><button id="mMulti">MULTIPLAYER</button><span id="mCredits"></span></div>
 <div class="sub2"><button id="mRewards">Rewards</button><button id="mShop">Shop</button><button id="mMarket">Market</button><button id="mSkins">Inventory</button><button id="mSettings">Settings</button><button id="mControls">Controls</button><button id="mStats">Stats</button></div>
 <div id="ver">${VERSION}</div>
</div>`);
const $ = (id) => document.getElementById(id);
document.body.classList.add('inmenu');

// ------------------------------------------------------------ audio
// v3.0: everything goes through HGBAudio (audio.js): per-gun shots, 3D positional sound, surface footsteps, stingers, volume buses
const AU = window.HGBAudio || new Proxy({}, { get: () => () => {} });
function audio() { if (AU.init && AU.init()) AU.setVolumes(settings.vol, settings.sfxVol, settings.musVol); }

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
  awp: { name: 'AWP', slot: 1, dmg: 110, pen: 0.93, hpen: 1, fall: [8, 50, 0.91], rate: 1.45, mag: 10, res: 30, speed: 4.8, spread: 0.0, run: 0.12, air: 0.25, spray: 0, kick: 3, recover: 3, semi: true, price: 4750, reward: 100, reload: 3.6, scope: true, sniper: true, zoom: 20, snd: [0.5, 900, 4] },
  // v3.0 new guns
  mac10: { name: 'MAC-10', slot: 1, dmg: 24, pen: 0.5, hpen: 0.5, fall: [4, 25, 0.45], rate: 0.075, mag: 30, res: 100, speed: 6.1, spread: 0.012, run: 0.016, air: 0.05, spray: 0.0019, kick: 0.5, recover: 8, price: 1050, reward: 600, team: 'T', reload: 2.6, smg: true },
  mp9: { name: 'MP9', slot: 1, dmg: 25, pen: 0.55, hpen: 0.55, fall: [5, 28, 0.5], rate: 0.075, mag: 30, res: 120, speed: 6.1, spread: 0.01, run: 0.016, air: 0.05, spray: 0.0018, kick: 0.5, recover: 8.5, price: 1250, reward: 600, team: 'CT', reload: 2.3, smg: true },
  sg553: { name: 'SG 553', slot: 1, dmg: 33, pen: 0.8, hpen: 0.78, fall: [12, 60, 0.75], rate: 0.095, mag: 30, res: 90, speed: 5.4, spread: 0.004, run: 0.09, air: 0.13, spray: 0.0034, kick: 1.0, recover: 6, price: 3000, reward: 300, reload: 2.8, scope: true, zoom: 45 },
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
  if (w.sniper) { if (!isScoped) s += 0.08; else if (sp > 1 || air) s += 0.05; } else if (w.scope && isScoped) s *= 0.8; // SG 553 zoom: a little tighter
  return s;
}
// deterministic recoil pattern: per-shot view kick for shot n (1-based) -> [pitch, yaw]
// v3.0: each automatic gun has its own spray: how hard it climbs, when it starts to swing, which way first, how wide and how fast
const SPRAY = { ak47: [1.05, 8, -1, 0.014, 0.62], m4a1: [0.95, 7, 1, 0.011, 0.55], galil: [1, 6, 1, 0.012, 0.8], famas: [0.95, 7, -1, 0.01, 0.9], sg553: [1, 7, 1, 0.012, 0.6],
  mp5: [0.9, 5, -1, 0.009, 1.1], mac10: [0.8, 4, 1, 0.014, 1.3], mp9: [0.85, 5, -1, 0.012, 1.2] };
function recoilStep(w, n, id) {
  const P = SPRAY[id || Object.keys(W).find((k) => W[k] === w)];
  if (!P) return [0.012 * w.kick * (n < 9 ? 1 : 0.3), (n > 6 ? Math.sin(n * 0.7) * 0.012 : Math.sin(n * 1.7) * 0.0015) * w.kick];
  const [up, sw, dir, amp, f] = P, climb = n < sw + 2 ? 1 : 0.28;
  const yaw = n > sw ? dir * Math.sin((n - sw) * f) * amp : dir * 0.0012 * n;
  return [0.012 * w.kick * up * climb, yaw * w.kick];
}
function recoilClimb(w, heat, id) { let p = 0; for (let n = 1; n <= Math.floor(heat); n++) p += recoilStep(w, n, id)[0]; return p; }
// v3.0: MAC-10 / MP9 and SG 553 added; HE and the kit moved to - and =
const BUY = [
  ['1', 'Pistol', (t) => t === 'T' ? 'glock' : 'usp'], ['2', 'Desert Eagle', () => 'deagle'], ['3', 'MAC-10 / MP9', (t) => t === 'T' ? 'mac10' : 'mp9'], ['4', 'MP5', () => 'mp5'], ['5', 'Pump Shotgun', () => 'pump'],
  ['6', 'Galil / FAMAS', (t) => t === 'T' ? 'galil' : 'famas'], ['7', 'AK-47 / M4A1', (t) => t === 'T' ? 'ak47' : 'm4a1'], ['8', 'SG 553 (scope)', () => 'sg553'],
  ['9', 'AWP', () => 'awp'], ['0', 'Kevlar + Helmet', () => 'armor'], ['-', 'HE Grenade', () => 'he'], ['=', 'Defuse kit (CT)', () => 'kit']
];
const BUY_KEYS = { Minus: '-', Equal: '=' };
const WIDS = Object.keys(W); // weapon index for network snapshots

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
// v3.0: every actor has an id (used online); human = the local player or another player (remote, host side) - everything else is a bot
const NAMES = { T: ['Vinny', 'Crusher', 'Ringo', 'Moe', 'Shank', 'Rock'], CT: ['Hank', 'Kurt', 'Wolf', 'Zach', 'Chet', 'Brett'] };
let actorSeq = 1;
let actors = [], player, diff = settings.diff, myTeam = 'T', score = { T: 0, CT: 0 }, roundNo = 0, lossStreak = { T: 0, CT: 0 };
let MODE = 'bomb'; // 'bomb' (bomb defusal, rounds) or 'dm' (team deathmatch with respawns)
function newActor(team, name, isPlayer, opt) {
  opt = opt || {};
  const human = !!(isPlayer || opt.remote || opt.human);
  const a = { id: opt.id || actorSeq++, team, name, isPlayer, human, remote: opt.remote || null, skins: opt.skins || null, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, hp: 100, armor: 0, helmet: false, alive: true,
    money: 800, kills: 0, deaths: 0, primary: null, secondary: team === 'T' ? 'glock' : 'usp', cur: 'secondary', ammo: {}, he: 0, kit: false,
    nextFire: 0, shots: 0, reloadT: 0, path: null, goal: null, target: null, react: 0, seenT: 0, plantT: 0, defuseT: 0, crouch: false, ducked: false, eyeH: STAND_EYE, onGround: true,
    stepT: 0, stuckT: 0, lastPos: new THREE.Vector3(), mode: 'rush', deadT: 0, walkPhase: 0, alertPos: null, alertT: -99,
    physAcc: 0, prevPos: new THREE.Vector3(), inp: null, lastSeq: 0, ping: 0, respawnT: 0, protT: 0, spawnT: 0, aimT: human ? 1 : 0, hs: 0, dmPrimary: null };
  if (!isPlayer) { a.mesh = ART.makeBot(team); if (a.skins) ART.setBotSkins(a.mesh, a.skins); }
  return a;
}
const wpn = (a) => a.cur === 'knife' ? 'knife' : a.cur === 'he' ? 'he' : a[a.cur];
function giveWeapon(a, id) {
  const w = W[id]; if (w.slot === 1) { a.primary = id; a.cur = 'primary'; } else if (w.slot === 2) { a.secondary = id; a.cur = 'secondary'; }
  a.ammo[id] = { mag: w.mag, res: w.res };
}
const byId = (id) => { for (const a of actors) if (a.id === id) return a; return null; };

// ------------------------------------------------------------ v3.0 events: presentation (sounds, feed, messages) runs through EV so the
// host and every client show the same thing. bc() runs it here and, when hosting, queues it for the clients; toActor() sends it to one player.
let evQ = []; const evTo = new Map();
function bc(type, ...args) { const h = EV[type]; if (h) h(...args); if (net && net.role === 'host') evQ.push([type, ...args]); }
function toActor(a, type, ...args) { if (!a) return; if (a.isPlayer) { if (EV[type]) EV[type](...args); } else if (a.remote && net && net.role === 'host') { if (!evTo.has(a.remote)) evTo.set(a.remote, []); evTo.get(a.remote).push([type, ...args]); } }
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const r2 = (x) => Math.round(x * 100) / 100;
const EV = {
  c: (a, b) => center(a, b || ''),
  h: (t, s) => hint(t, s || 3),
  // round start: everyone composes their own line for their side
  rs: (n, half, plan) => {
    roundNo = n; AU.roundStart();
    if (MODE === 'dm') center('Deathmatch', `${player.team === 'T' ? 'Terrorists' : 'Counter-Terrorists'} · first team to ${matchTarget} kills · respawns on · B to pick a gun after you spawn`);
    else center(half ? 'HALFTIME · sides switched' : `Round ${n}`, player.team === 'T' ? `Terrorists · press B to buy · bomb plan: ${plan}` : 'Counter-Terrorists · press B to buy · defend A and B');
  },
  go: () => { center('Go go go!', ''); if (!airTipShown && player.alive) { airTipShown = true; hint('Air strafe: jump, release W, hold A/D and turn your mouse the same way', 7); } },
  re: (winner, why) => {
    const txt = winner === 'T' ? 'Terrorists Win' : 'Counter-Terrorists Win';
    center(txt, why === 'defuse' ? 'The bomb has been defused' : why === 'bomb' ? 'Target destroyed' : why === 'time' ? 'Target saved' : 'Enemy eliminated');
    AU.roundEnd(winner === player.team);
    if (winner === player.team) { stats.roundsWon++; matchStats.roundsWon++; } else stats.roundsLost++;
  },
  kl: (kid, vid, wid, head) => {
    const k = byId(kid), v = byId(vid); if (!v) return;
    addFeed(k || v, v, wid, head);
    if (v.mesh && !v.mesh.userData.dead) { v.mesh.rotation.y = v.yaw; ART.killBot(v.mesh, k ? yawTo(k.pos, v.pos) - v.yaw : 0, head, (dx, dz) => fallRoom(v, dx, dz)); }
    if (k === player && v !== player && v.team !== player.team) { stats.kills++; matchStats.kills++; matchStats.wk[wid] = (matchStats.wk[wid] || 0) + 1; if (head) { stats.hs++; matchStats.hs++; } AU.kill(head); }
    if (v === player) { stats.deaths++; spectIdx = 0; center('You died', MODE === 'dm' ? 'Respawning...' : 'Click to spectate a teammate'); if (scoped) toggleScope(); }
  },
  pl: (pid, site, x, y, z) => { const a = byId(pid); if (a === player) { stats.plants++; matchStats.plants++; } center('Bomb has been planted', `Site ${site}`); AU.planted(v3(x, y, z)); },
  df: (pid) => { const a = byId(pid); if (a === player) { stats.defuses++; matchStats.defuses++; } AU.defused(); },
  bm: (x, y, z, big) => { const p = v3(x, y, z); AU.boom(p, big); ART.explosion(p, !!big); if (player && player.alive && p.distanceTo(player.pos) < (big ? 30 : 14)) shake = big ? 0.6 : 0.3; },
  hu: (head) => { $('dmg').style.boxShadow = 'inset 0 0 140px rgba(200,0,0,.65)'; setTimeout(() => ($('dmg').style.boxShadow = 'inset 0 0 120px rgba(200,0,0,0)'), 120); AU.hurt(head); },
  hm: (head, killed) => { head ? AU.headshot() : AU.hit(); hitMark(head, killed); },
  // a shot seen by clients: tracer, impact / blood, sound and body recoil (the shooter's own client already drew it)
  sh: (sid, wi, first, ox, oy, oz, ex, ey, ez, kind, nx, ny, nz) => {
    const a = byId(sid); if (a === player) return; const wid = WIDS[wi], o = v3(ox, oy, oz), e = v3(ex, ey, ez);
    ART.tracer(o, e, false);
    if (kind === 1) ART.impact(e, v3(nx, ny, nz), 'stone'); else if (kind === 2) ART.blood(e, e.clone().sub(o).normalize());
    if (first) { AU.shot(wid, o); if (a && a.mesh) ART.actorFire(a.mesh, wid); }
  },
  kn: (sid, x, y, z) => { const a = byId(sid); if (a === player) return; AU.knife(Math.floor(Math.random() * 3), v3(x, y, z)); if (a && a.mesh) ART.actorFire(a.mesh, 'knife'); },
  me: (winner, mvpId, sT, sCT) => { score.T = sT; score.CT = sCT; finishMatch(winner, mvpId); }
};

// ------------------------------------------------------------ round logic
let matchTarget = 8, matchStats = { kills: 0, hs: 0, plants: 0, defuses: 0, roundsWon: 0, wk: {} };
let state = 'menu', stateT = 0, roundTime = 115, bomb = null, tPlan = 'A', feedItems = [], paused = false, matchOver = false;
const FREEZE = 5, BUYTIME = 20, BOMB_T = 35;
// humans: other players (host side, online) as [{ pid, name, team, skins }]; offline it's just you and 9 bots
function setupMatch(humans, cfg) {
  actors.forEach((a) => a.mesh && ART.removeBot(a.mesh)); actors = []; actorSeq = 1;
  cfg = cfg || { mode: settings.mode, len: settings.matchLen };
  MODE = cfg.mode === 'dm' ? 'dm' : 'bomb';
  score = { T: 0, CT: 0 }; roundNo = 0; lossStreak = { T: 0, CT: 0 }; matchOver = false; matchTarget = MODE === 'dm' ? cfg.len * 5 : cfg.len; matchLenMin = cfg.len;
  player = newActor(myTeam, settings.name, true, { skins: Object.assign({}, equippedSkins) }); actors.push(player);
  for (const h of humans || []) { const a = newActor(h.team, h.name, false, { remote: h.pid, skins: h.skins }); h.actor = a; actors.push(a); }
  // fill both teams with bots up to five
  for (const t of ['T', 'CT']) { const names = NAMES[t].slice(); let n = actors.filter((a) => a.team === t).length; while (n < 5) { actors.push(newActor(t, names.shift() || 'Bot ' + n, false)); n++; } }
  actors.forEach((a) => giveWeapon(a, a.secondary));
  // v2.0 personas: every team gets one Rusher, one Anchor, one Lurker and Supports
  for (const t of ['T', 'CT']) { const r = shuffle(ROLES.slice()); actors.filter((a) => a.team === t && !a.human).forEach((a, i) => { a.persona = r[i % r.length]; a.role = a.persona; }); }
  matchStats = { kills: 0, hs: 0, plants: 0, defuses: 0, roundsWon: 0, wk: {} };
  startRound();
}
let matchLenMin = 8;
function swapSides() {
  for (const a of actors) {
    a.team = a.team === 'T' ? 'CT' : 'T'; a.money = 800; a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0;
    giveWeapon(a, a.secondary);
    if (a.mesh) { ART.removeBot(a.mesh); a.mesh = ART.makeBot(a.team); if (a.skins) ART.setBotSkins(a.mesh, a.skins); }
  }
  myTeam = player.team; const t = score.T; score.T = score.CT; score.CT = t; lossStreak = { T: 0, CT: 0 };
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
// reset the per-life state of an actor (round start or a deathmatch respawn)
function resetLife(a) {
  a.alive = true; a.hp = 100; a.vel.set(0, 0, 0); a.shots = 0; a.heat = 0; a.trackT = 0; a.lastTarget = null; a.reloadT = 0; a.plantT = 0; a.defuseT = 0; a.target = null; a.deadT = 0;
  a.crouch = false; a.ducked = false; a.eyeH = STAND_EYE; a.onGround = true; a.alertPos = null; a.alertT = -99; a.physAcc = 0; a.spawnT = now;
  if (a.mesh) { ART.resetBot(a.mesh); if (a.skins) ART.setBotSkins(a.mesh, a.skins); }
}
function placeAt(a, p) { a.pos.copy(p); a.pos.y = groundAt(a.pos.x, a.pos.z, 1.5); a.prevPos.copy(a.pos); { const mc = cellC(GW / 2, GH / 2); a.yaw = yawTo(a.pos, mc) + (Math.random() - 0.5) * 1.2; } a.pitch = 0; if (a.isPlayer) { prevPos.copy(a.pos); physAcc = 0; recoilPitch = 0; recoilYaw = 0; } }
function initBotAI(a) {
  a.faked = false; a.reposition = false; a.cover = null; a.coverCD = 0; a.hurtCover = false; a.nadeDone = false; a.postLurk = false; a.holdPitch = 0; a.stuckN = 0; a.stuckHop = 0;
  a.path = null; a.goal = null; a.mode = 'rush'; a.holdT = 0; a.holdYaw = null; a.peek = null; a.peekCD = 3 + Math.random() * 6; a.bhop = false; a.route = []; a.lurker = false; a.lurkCell = null;
}
function startRound() {
  roundNo++;
  if (MODE === 'dm') { startDM(); return; }
  const half = roundNo === matchTarget; if (half) swapSides(); // halftime after (target - 1) rounds, like MR15 for first to 8
  state = 'freeze'; stateT = FREEZE; roundTime = 115; tPlan = Math.random() < 0.5 ? 'A' : 'B';
  if (bomb && bomb.mesh) bomb.mesh.visible = false;
  bomb = { state: 'carried', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: bomb ? bomb.mesh : null, beepT: 0 };
  const ts = actors.filter((a) => a.team === 'T'); bomb.carrier = ts[Math.floor(Math.random() * ts.length)];
  // v2.0 roles: the T lurker is the Lurker persona (most rounds); CT bots hold by role: Anchors one site each, Rusher pushes mid first
  const lurkOn = Math.random() < 0.75;
  const ctBots = shuffle(actors.filter((a) => a.team === 'CT' && !a.human)), ctSides = shuffle(['A', 'B']);
  let anch = 0;
  ctBots.forEach((a) => (a.role = a.persona || a.role || 'Support'));
  ctBots.forEach((a) => { a.hold = a.role === 'Anchor' ? ctSides[anch++ % 2] : a.role === 'Rusher' ? 'M' : a.role === 'Lurker' ? pick(['A', 'B']) : pick(['A', 'B', 'M']); });
  for (const k of ['A', 'B']) if (!ctBots.some((a) => a.hold === k)) { const f = ctBots.find((a) => a.role === 'Support' || a.role === 'Lurker'); if (f) f.hold = k; }
  ctInfo = { site: null, t: -99 };
  const tStyle = pick(['exec', 'exec', 'split', 'default']);
  tFakeT = Math.random() < 0.18 ? 60 + Math.random() * 35 : -1;
  const cells = { T: spawnCells('T'), CT: spawnCells('CT') };
  ART.clearDecals();
  for (const a of shuffle(actors.slice())) {
    if (!a.alive) { a.primary = null; a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.armor = 0; a.helmet = false; a.kit = false; a.he = 0; giveWeapon(a, a.secondary); }
    resetLife(a);
    for (const id in a.ammo) a.ammo[id] = { mag: W[id].mag, res: W[id].res };
    const sc = cells[a.team].pop() || randCell(SPAWN[a.team]); placeAt(a, cellC(sc[0], sc[1]).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 0, (Math.random() - 0.5) * 1.6)));
    a.cur = a.primary ? 'primary' : 'secondary';
    if (!a.human) {
      initBotAI(a);
      botBuy(a);
      if (a.team === 'T') {
        a.role = a.persona === 'Lurker' && !lurkOn ? 'Support' : a.persona || 'Support';
        a.lurker = a.role === 'Lurker';
        a.hold = a.lurker ? otherSite(tPlan) : tStyle === 'split' ? pick(['A', 'B']) : tStyle === 'default' && Math.random() < 0.35 && a.role !== 'Rusher' ? otherSite(tPlan) : tPlan;
        if (a === bomb.carrier) a.hold = tPlan;
        a.route = a.role === 'Rusher' ? (Math.random() < 0.6 ? [] : tRoute(a.hold).slice(-1)) : tRoute(a.hold);
      } else { a.route = []; a.lurker = false; }
      a.lurkCell = a.lurker ? lurkSpot(a.hold) : null;
      a.delay = a.team === 'T' ? (a.role === 'Rusher' ? Math.random() * 0.8 : a.role === 'Support' ? 1 + Math.random() * 3 : Math.random() * 5) : (a.role === 'Rusher' ? Math.random() * 0.5 : Math.random() * 3);
    }
  }
  if (bomb.carrier) toActor(bomb.carrier, 'h', 'You have the bomb: plant it at A or B (hold E)', 5);
  updateHUD(); bc('rs', roundNo, half, tPlan);
}
// ---- v3.0 deathmatch: one long round, respawns anywhere safe, free guns for the first seconds after each spawn
function startDM() {
  state = 'freeze'; stateT = 3; roundTime = matchLenMin * 60;
  if (bomb && bomb.mesh) bomb.mesh.visible = false;
  bomb = { state: 'none', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: bomb ? bomb.mesh : null, beepT: 0 };
  ART.clearDecals(); ctInfo = { site: null, t: -99 };
  for (const a of actors) dmRespawn(a, true);
  updateHUD(); bc('rs', 1, false, '');
}
function dmSpawnPoint(a) {
  const enemies = actors.filter((e) => e.alive && e.team !== a.team && e !== a);
  let best = null, bs = -1e9;
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(Math.random() * GW), z = Math.floor(Math.random() * GH); if (!walk(x, z) || cellH[z * GW + x] > 0 || stairCells.has(z * GW + x)) continue;
    const p = cellC(x, z); p.y = groundAt(p.x, p.z, 0.5); if (world.blocked(p.x, p.z, p.y + 0.02, BODY_H)) continue;
    let md = 60; for (const e of enemies) md = Math.min(md, d2(e.pos, p));
    let sc = Math.min(md, 30) + Math.random() * 6; if (enemies.some((e) => d2(e.pos, p) < 40 && los(eye(e), p.clone().setY(p.y + 1.5)))) sc -= 40;
    if (sc > bs) { bs = sc; best = p; }
  }
  if (!best) { const c = randCell(SPAWN[a.team]); best = cellC(c[0], c[1]); }
  return best;
}
const DM_BOT_GUNS = { T: ['ak47', 'ak47', 'galil', 'mac10', 'mp5', 'sg553', 'pump', 'awp'], CT: ['m4a1', 'm4a1', 'famas', 'mp9', 'mp5', 'sg553', 'pump', 'awp'] };
function dmRespawn(a, first) {
  resetLife(a); a.armor = 100; a.helmet = true; a.he = 0; a.kit = false; a.money = 16000; a.protT = first ? 0 : 1.5;
  a.secondary = a.team === 'T' ? 'glock' : 'usp'; a.ammo = {}; giveWeapon(a, a.secondary);
  const prim = a.human ? (a.dmPrimary && (!W[a.dmPrimary].team || W[a.dmPrimary].team === a.team) ? a.dmPrimary : a.team === 'T' ? 'ak47' : 'm4a1') : pick(DM_BOT_GUNS[a.team]);
  giveWeapon(a, prim);
  placeAt(a, dmSpawnPoint(a));
  if (!a.human) { initBotAI(a); a.delay = 0.2 + Math.random() * 0.6; }
  if (a.isPlayer) { ART.vmDraw(); updateHUD(); }
}
function botBuy(a) {
  const rifle = a.team === 'T' ? 'ak47' : 'm4a1', smg = a.team === 'T' ? 'mac10' : 'mp9';
  if (!a.primary) {
    if (a.money >= 4750 + 1000 && Math.random() < 0.15) { a.money -= 4750; giveWeapon(a, 'awp'); }
    else if (a.money >= 3000 + 1000 && Math.random() < 0.12) { a.money -= 3000; giveWeapon(a, 'sg553'); }
    else if (a.money >= W[rifle].price + 650) { a.money -= W[rifle].price; giveWeapon(a, rifle); }
    else if (a.money >= 2400) { const s = a.team === 'T' ? 'galil' : 'famas'; a.money -= W[s].price; giveWeapon(a, s); }
    else if (a.money >= 1500 && Math.random() < 0.5) { const g = Math.random() < 0.5 ? 'mp5' : smg; a.money -= W[g].price; giveWeapon(a, g); }
    else if (a.money >= 1250 + 650 && Math.random() < 0.45) { a.money -= W[smg].price; giveWeapon(a, smg); }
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
  bc('re', winner, why);
  if (score[winner] >= matchTarget) endMatch(winner);
  saveStats(); updateHUD();
}
// v3.0: the match is over (either mode). Every machine shows its own end screen with its XP and credits.
function endMatch(winner) {
  matchOver = true; state = 'post'; stateT = 8;
  const mvp = [...actors].sort((a, b) => b.kills - a.kills || (a.human ? -1 : 1))[0];
  bc('me', winner, mvp ? mvp.id : -1, score.T, score.CT);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderFeed() { $('feed').innerHTML = feedItems.map((f) => `<div class="${f.cls}${f.t > 5.6 ? ' new' : ''}">${f.html}</div>`).join(''); }
// v3.0 killfeed: slides in, your kills get a red frame, your deaths a dark red one, headshots and wallbangs get icons
function addFeed(killer, victim, wid, hs) {
  const kc = killer.team === 'T' ? 't' : 'ct', vc = victim.team === 'T' ? 't' : 'ct';
  const icon = ART.icon(W[wid] ? wid : wid === 'bomb' ? 'bomb' : 'skull');
  const html = (killer !== victim ? `<span class="${kc}">${esc(killer.name)}</span>` : '') + `<img src="${icon}" alt="${esc(W[wid] ? W[wid].name : wid)}">` + (hs ? `<img class="hs" src="${ART.icon('hs')}" alt="headshot">` : '') + `<span class="${vc}">${esc(victim.name)}</span>`;
  feedItems.unshift({ html, t: 6, cls: killer.isPlayer && killer !== victim ? 'me' : victim.isPlayer ? 'died' : '' });
  feedItems = feedItems.slice(0, 6); renderFeed();
}
const BOT_DMG = 0.93;
function damage(target, dmg, pen, head, attacker, wid) {
  if (!target.alive || target.protT > 0) return;
  const w = W[wid];
  let d = dmg * (head ? (w && w.hsMul) || 4 : 1);
  if (target.armor > 0 && (!head || target.helmet)) { const p = head && w && w.hpen != null ? w.hpen : pen; const absorbed = d * (1 - p); d -= absorbed; target.armor = Math.max(0, target.armor - absorbed / 2); }
  // v1.3: bot weapons deal 7% less than the same weapon in a player's hands (after falloff + armor); the fractional HP is carried
  if (attacker && !attacker.human && W[wid]) { const acc = Math.round(d) * BOT_DMG + (target.botFrac || 0), take = Math.floor(acc + 1e-9); target.botFrac = acc - take; target.hp -= take; }
  else target.hp -= Math.round(d);
  toActor(target, 'hu', !!head);
  if (attacker && attacker.human && target !== attacker) toActor(attacker, 'hm', !!head, target.hp <= 0);
  if (!target.human && attacker && attacker !== target) { // shot bots turn to the shooter, but still need a moment to react
    const D = DIFF[diff];
    if (target.target !== attacker) { target.react = D.hitReact * (0.8 + Math.random() * 0.4); target.trackT = 0; } else target.react = Math.min(target.react, D.hitReact);
    target.target = attacker; target.alertPos = attacker.pos.clone(); target.alertT = now;
  }
  if (target.hp <= 0) kill(target, attacker, wid, head);
  if (target.isPlayer || (attacker && attacker.isPlayer)) updateHUD();
}
function kill(v, k, wid, head) {
  v.alive = false; v.hp = 0; v.deaths++; v.deadT = 0; v.crouch = false; v.respawnT = 2.5;
  if (bomb.state === 'carried' && bomb.carrier === v) dropBomb(v.pos);
  if (k && k !== v) { if (k.team !== v.team) { k.kills++; if (head) k.hs++; if (MODE === 'dm') score[k.team]++; else k.money = Math.min(16000, k.money + (W[wid] ? W[wid].reward : 300)); } else { k.kills--; if (MODE !== 'dm') k.money = Math.max(0, k.money - 3300); } }
  bc('kl', k ? k.id : v.id, v.id, wid, !!head);
  // teammates of the victim become alert around the death spot
  for (const b of actors) if (!b.human && b.alive && b.team === v.team && d2(b.pos, v.pos) < 35) { b.alertPos = k ? k.pos.clone() : v.pos.clone(); b.alertT = now; }
}
function dropBomb(p) {
  bomb.state = 'dropped'; bomb.carrier = null; bomb.pos.copy(p); bomb.pos.y = groundAt(p.x, p.z, p.y + 0.1);
  if (!bomb.mesh) bomb.mesh = ART.makeBomb();
  bomb.mesh.position.copy(bomb.pos); bomb.mesh.visible = true;
}
function plantBomb(a) {
  bomb.state = 'planted'; bomb.carrier = null; bomb.timer = BOMB_T; bomb.site = inSite(a.pos); dropBomb(a.pos); bomb.state = 'planted';
  a.money += 800; bc('pl', a.id, bomb.site, r2(bomb.pos.x), r2(bomb.pos.y), r2(bomb.pos.z));
  for (const b of actors) if (!b.human) { b.path = null; b.goal = null; b.holdT = 0; b.peek = null; }
}
function defuseBomb(a) { bomb.state = 'defused'; a.money += 300; bc('df', a.id); endRound('CT', 'defuse'); }
// a noise made at p (gunshot, running footsteps) alerts enemy bots in range
function makeNoise(src, radius) {
  for (const b of actors) if (!b.human && b.alive && b.team !== src.team && d2(b.pos, src.pos) < radius) { b.alertPos = src.pos.clone(); b.alertT = now; }
}
// v3.0: is there room for a body to fall 1.7 m this way (no wall, prop or drop-off in between)?
function fallRoom(v, dx, dz) { for (const t of [0.6, 1.1, 1.7]) { const x = v.pos.x + dx * t, z = v.pos.z + dz * t; if (world.blocked(x, z, v.pos.y + 0.25, 0.5)) return false; if (Math.abs(world.floorH(x, z, v.pos.y + 0.4) - v.pos.y) > 0.5) return false; } return true; }
// v3.0 footstep surface under an actor: decks/containers ring as metal, crates are wood, raised stone, or the map's ground
function surfaceAt(p) {
  if (p.y > 0.05) { const pr = propAt(p.x, p.z, p.y + 0.05); if (pr) return pr.kind === 'metal' || (pr.deck && pr.kind !== 'stone') ? 'metal' : pr.kind === 'crate' ? 'wood' : 'stone'; }
  const g = MAPDEF && MAPDEF.theme && MAPDEF.theme.groundTex;
  return g === 'carpet' ? 'carpet' : g === 'asphalt' || g === 'pavers' || g === 'concrete' ? 'stone' : 'dirt';
}
// v3.0 reload sounds at fixed points of each gun's reload
const RL_STAGES = { pump: [[0.18, 'shell'], [0.34, 'shell'], [0.5, 'shell'], [0.66, 'shell'], [0.92, 'pump']], pistol: [[0.15, 'out'], [0.55, 'in'], [0.8, 'slide']], awp: [[0.15, 'out'], [0.55, 'in'], [0.82, 'bolt']], rifle: [[0.18, 'out'], [0.58, 'in'], [0.8, 'bolt']] };
function rlStages(id) { return RL_STAGES[id] || (W[id] && W[id].slot === 2 ? RL_STAGES.pistol : RL_STAGES.rifle); }
// reload countdown + ammo, with the stage sounds (yours in your ears, others positional)
function weaponTick(a, dt, soundOnly) {
  if (a.reloadT <= 0) return;
  const id = wpn(a), w = W[id]; if (!w || !w.reload) { a.reloadT = 0; return; }
  const p0 = 1 - a.reloadT / w.reload; a.reloadT -= dt; const p1 = 1 - Math.max(0, a.reloadT) / w.reload;
  if (a.isPlayer || (player && d2(a.pos, player.pos) < 25)) for (const [f, part] of rlStages(id)) if (p0 < f && p1 >= f) AU.reloadPart(id, part, a.isPlayer ? null : eye(a));
  if (a.reloadT <= 0 && !soundOnly) { const am = a.ammo[id]; if (am) { const take = Math.min(w.mag - am.mag, am.res); am.mag += take; am.res -= take; } if (a.isPlayer) updateHUD(); }
}

// ------------------------------------------------------------ player input
const keys = {}; let mouseDown = false, rmb = false, locked = false, fallbackLook = false, lastSlot = 'secondary', spectIdx = 0, scoped = false;
let jumpBuf = -1, spaceArmed = false, inspectT = 0;
const panelOpen = (id) => $(id).style.display === 'block';
const isClient = () => !!(net && net.role === 'client');
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && $('reelBox').style.display === 'flex' && !reelBusy) { closeReel(); e.preventDefault(); return; }
  if (e.code === 'Escape' && $('endScreen').style.display === 'flex') { closeEnd(); e.preventDefault(); return; }
  if (e.code === 'Escape' && SUBS.some(panelOpen)) { closeSub(); e.preventDefault(); return; }
  if (state === 'menu') return;
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.code === 'Space' && !e.repeat) spaceArmed = true;
  keys[e.code] = true;
  if (e.code === 'Tab') { e.preventDefault(); showBoard(true); }
  if (e.code === 'Escape') togglePause();
  if (e.code === 'KeyB') toggleBuy();
  if ($('buy').style.display === 'block' && (/^Digit[0-9]$/.test(e.code) || BUY_KEYS[e.code])) { buy(BUY_KEYS[e.code] || e.code.slice(5)); return; }
  if (!player.alive) return;
  if (e.code === 'Digit1' && player.primary) switchTo('primary');
  if (e.code === 'Digit2') switchTo('secondary');
  if (e.code === 'Digit3') switchTo('knife');
  if (e.code === 'Digit4' && player.he > 0) switchTo('he');
  if (e.code === 'KeyQ') switchTo(lastSlot);
  if (e.code === 'KeyR') { reload(player); if (isClient()) NET.toHost({ t: 'rl' }); }
  if (e.code === 'KeyF') { if (!locked && W[wpn(player)] && W[wpn(player)].scope) toggleScope(); else if (!scoped && player.reloadT <= 0) inspectT = 2.2; }
  if (e.code === 'KeyG') { if (isClient()) { NET.toHost({ t: 'drop' }); if (!(bomb && bomb.carrier === player) && player.cur === 'primary' && player.primary) { player.primary = null; switchTo('secondary'); } } else dropFor(player); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'Tab') showBoard(false); });
// G: drop the bomb if you carry it, else your primary (v1.4 fix kept)
function dropFor(a) { if (bomb && bomb.carrier === a) dropBomb(a.pos); else if (a.cur === 'primary' && a.primary) { a.primary = null; a.cur = 'secondary'; if (a.isPlayer) switchTo('secondary'); } }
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
addEventListener('wheel', (e) => { if (state === 'menu' || paused || !player) return; if (e.target && e.target.closest && e.target.closest('.panel')) return; e.preventDefault(); jumpBuf = now + 0.06; }, { passive: false });
addEventListener('mouseup', (e) => { if (e.button === 0) { mouseDown = false; player && (player.shots = 0); } if (e.button === 2) rmb = false; });
let swayX = 0, swayY = 0;
addEventListener('mousemove', (e) => {
  if (state === 'menu' || paused || !player) return;
  if (locked || (fallbackLook && rmb)) {
    const w = W[wpn(player)], k = 0.0022 * settings.sens * (scoped ? (w && w.sniper ? 0.35 : 0.6) : 1);
    player.yaw -= e.movementX * k; player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - e.movementY * k));
    swayX += e.movementX * k; swayY += e.movementY * k;
  }
});
function tryLock() { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => enableFallback()); } catch (e) { enableFallback(); } setTimeout(() => { if (!locked) enableFallback(); }, 600); }
function enableFallback() { if (locked) return; fallbackLook = true; hint('Mouse capture is blocked here: hold right-click and drag to look, or use arrow keys. F to scope.', 6); }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (locked) fallbackLook = false; else if (state !== 'menu' && !paused && !fallbackLook) togglePause(true); });
document.addEventListener('pointerlockerror', enableFallback);
function switchTo(slot) { if (player.cur === slot) return; if (slot === 'primary' && !player.primary) return; lastSlot = player.cur; player.cur = slot; player.reloadT = 0; player.nextFire = now + 0.4; inspectT = 0; if (scoped) toggleScope(); ART.vmDraw(); AU.draw(); updateHUD(); }
function toggleScope() {
  const w = W[wpn(player)]; scoped = !scoped && !!(w && w.scope) && player.alive;
  $('scope').style.display = scoped ? 'block' : 'none'; $('scope').className = scoped && !w.sniper ? 'red' : ''; if (scoped) inspectT = 0;
}
function reload(a) { const w = wpn(a); const am = a.ammo[w]; if (!W[w] || !W[w].mag || !am || am.mag >= W[w].mag || am.res <= 0 || a.reloadT > 0) return; a.reloadT = W[w].reload; if (a.isPlayer) { inspectT = 0; if (scoped) toggleScope(); } }
function togglePause(force) { if (state === 'menu') return; paused = force === true ? true : !paused; $('pause').style.display = paused ? 'block' : 'none'; $('pauseNet').style.display = net ? 'block' : 'none'; if (!paused) closeSub(true); if (paused && document.pointerLockElement) document.exitPointerLock(); keys.Space = false; mouseDown = false; if (paused && net) releaseInput(); }
$('resume').onclick = () => { paused = false; $('pause').style.display = 'none'; if (!fallbackLook) tryLock(); };
$('quit').onclick = () => { paused = false; $('pause').style.display = 'none'; closeSub(true); if (net) mpLeave(net.role === 'host' ? 'You closed the room.' : 'You left the game.'); toMenu(); if (scoped) toggleScope(); };
// back to the main menu: v1.4 fix, a planted bomb, live grenades and the progress bar no longer stay in the menu backdrop
function toMenu() {
  state = 'menu'; $('menu').style.display = 'flex'; document.body.classList.add('inmenu'); releaseInput(); for (const n of nades) if (n.m) ART.removeObj(n.m); nades.length = 0; for (const m of netNades) ART.removeObj(m); netNades.length = 0;
  if (bomb && bomb.mesh) bomb.mesh.visible = false; $('prog').style.display = 'none'; $('buy').style.display = 'none'; feedItems = []; renderFeed(); if (scoped) toggleScope(); paused = false; $('pause').style.display = 'none';
  syncSettingsUI(); renderLevelBar(); AU.menuMusic(true);
}

// settings / controls screens (open from the main menu or the pause menu)
let subFrom = null;
const SUBS = ['settings', 'controls', 'skins', 'stats', 'shop', 'market', 'rewards', 'mp'];
function openSub(id) { AU.click(); subFrom = state === 'menu' ? 'menu' : 'pause'; $('pause').style.display = 'none'; SUBS.forEach((k) => ($(k).style.display = 'none')); $(id).style.display = 'block'; syncSettingsUI(); if (id === 'skins') openSkins(); if (id === 'stats') renderStats(); if (id === 'shop') renderShop(); if (id === 'market') renderMarket(); if (id === 'rewards') renderRewards(); if (id === 'mp') renderMp(); }
function closeSub(silent) { SUBS.forEach((k) => ($(k).style.display = 'none')); ART.previewClose(); if (!silent && subFrom === 'pause' && paused) $('pause').style.display = 'block'; subFrom = null; }
function syncSettingsUI() {
  $('sens').value = settings.sens; $('sensV').textContent = (+settings.sens).toFixed(2);
  $('fov').value = settings.fov; $('fovV').textContent = settings.fov + '°';
  $('vol').value = settings.vol; $('volV').textContent = Math.round(settings.vol * 100) + '%';
  $('sfxVol').value = settings.sfxVol; $('sfxVolV').textContent = Math.round(settings.sfxVol * 100) + '%'; $('musVol').value = settings.musVol; $('musVolV').textContent = Math.round(settings.musVol * 100) + '%';
  document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === settings.mode));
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
  $('modetip').textContent = settings.mode === 'dm' ? `Team deathmatch: respawn after 2.5 s, free guns for 12 s after each spawn · first team to ${settings.matchLen * 5} kills or ${settings.matchLen} minutes` : 'Bomb defusal: plant or defuse, buy each round, halftime side swap';
}
const DIFF_TIPS = ['Easy: slow to react, wide aim, run and gun', 'Normal: about v1.4 Hard · stops to shoot, uses cover, peeks', 'Hard: fast reactions, counter-strafes, pre-aims doorways', 'Expert: very fast and accurate, jiggle-peeks, punishes mistakes'].map((t) => t + ' · bot guns deal 7% less damage than yours');
function setDiff(d) { settings.diff = diff = Math.max(0, Math.min(3, d | 0)); saveSettings(); syncSettingsUI(); }
document.querySelectorAll('.dif').forEach((b) => (b.onclick = () => setDiff(+b.dataset.d)));

// ------------------------------------------------------------ skins / inventory (equip one finish per weapon; bots roll random ones)
const SKIN_WEAPONS = ['ak47', 'm4a1', 'galil', 'famas', 'sg553', 'awp', 'mp5', 'mac10', 'mp9', 'pump', 'glock', 'usp', 'deagle', 'knife'];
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
      <button class="pbtn" data-case="${c.id}" ${inv.credits < c.price ? 'disabled style="opacity:.4;cursor:default"' : ''}>Open for ◆ ${c.price}</button>${inv.freeCases[c.id] ? ` <button class="pbtn free" data-free="${c.id}">Open free (${inv.freeCases[c.id]})</button>` : ''}${c.isNew ? ' <span class="newtag">NEW</span>' : ''}</div>`;
  }).join('');
  $('cases').querySelectorAll('[data-case]').forEach((b) => (b.onclick = () => buyCase(b.dataset.case)));
  $('cases').querySelectorAll('[data-free]').forEach((b) => (b.onclick = () => buyCase(b.dataset.free, false, true)));
}
let reelBusy = false;
function buyCase(id, fast, free) {
  const c = SKINS && SKINS.CASES.find((x) => x.id === id); if (!c || reelBusy) return null;
  if (free) { if (!inv.freeCases[id]) return null; inv.freeCases[id]--; if (!inv.freeCases[id]) delete inv.freeCases[id]; } else { if (inv.credits < c.price) return null; inv.credits -= c.price; }
  inv.opened++; audio();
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
    AU.caseReveal(R2.order);
    $('rEquip').onclick = () => { equipItem(item.w, item.uid); closeReel(); };
    $('rAgain').onclick = () => { closeReel(); buyCase(id, false, free && inv.freeCases[id] > 0); };
    $('rClose').onclick = closeReel;
  };
  // ticking sound as cards pass the marker
  let lastIdx = -1; const tick = setInterval(() => { const tr = new DOMMatrix(getComputedStyle(reel).transform).m41; const idx = Math.floor((-tr + winW / 2) / CW); if (idx !== lastIdx) { lastIdx = idx; AU.caseTick(idx); } }, 30);
  requestAnimationFrame(() => requestAnimationFrame(() => { reel.style.transition = `transform ${dur}s cubic-bezier(.08,.62,.12,1)`; reel.style.transform = `translateX(${-end}px)`; }));
  reel.addEventListener('transitionend', done, { once: true }); setTimeout(done, dur * 1000 + 400);
  if (panelOpen('shop')) renderShop();
  return item;
}
function closeReel() { $('reelBox').style.display = 'none'; if (panelOpen('shop')) renderShop(); syncSettingsUI(); }
// credits for a finished match (quitting early earns nothing, like career stats)
function awardCredits(won, mvp) { // v3.0: shown on the end-of-match screen
  const m = matchStats, rows = [[won ? 'Match win' : 'Match played', won ? 100 : 40], ['Rounds won', 10 * m.roundsWon], ['Kills', 5 * m.kills], ['Headshot kills', 3 * m.hs], ['Bomb plants', 15 * m.plants], ['Bomb defuses', 20 * m.defuses]];
  if (mvp) rows.push(['MVP', 50]);
  const total = rows.reduce((n, r) => n + r[1], 0);
  inv.credits += total; inv.earned += total; inv.last = { total, won }; saveInv();
  return { total, rows };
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
$('vol').oninput = (e) => { settings.vol = +e.target.value; AU.setVolumes(settings.vol, settings.sfxVol, settings.musVol); syncSettingsUI(); saveSettings(); };
$('sfxVol').oninput = (e) => { settings.sfxVol = +e.target.value; AU.setVolumes(settings.vol, settings.sfxVol, settings.musVol); syncSettingsUI(); saveSettings(); };
$('musVol').oninput = (e) => { settings.musVol = +e.target.value; AU.setVolumes(settings.vol, settings.sfxVol, settings.musVol); syncSettingsUI(); saveSettings(); };
$('sfxVol').onchange = () => { audio(); AU.shot('ak47', null, true); }; $('musVol').onchange = () => { audio(); AU.roundStart(); };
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

function canBuy(a) { a = a || player; if (!a.alive) return false; if (MODE === 'dm') return now - (a.spawnT || 0) < 12; return (state === 'freeze' || (state === 'live' && 115 - roundTime < BUYTIME)) && inSpawn(a); }
function inSpawn(a) { const s = SPAWN[a.team], cx = Math.floor(a.pos.x / S), cz = Math.floor(a.pos.z / S); return cx >= s.x0 - 2 && cx <= s.x1 + 2 && cz >= s.z0 - 2 && cz <= s.z1 + 2; }
function toggleBuy(force) {
  const p = $('buy'); const show = force === false ? false : p.style.display !== 'block';
  if (show && !canBuy()) { hint(MODE === 'dm' ? 'You can pick a gun in the first 12 seconds after you spawn' : 'You can only buy in your spawn during buy time', 2); AU.click('deny'); return; }
  p.style.display = show ? 'block' : 'none'; if (show) renderBuy();
}
function renderBuy() {
  const dm = MODE === 'dm';
  $('buy').innerHTML = `<h2>${dm ? 'PICK A GUN · free in deathmatch' : `BUY MENU · $${player.money}`}</h2>` + BUY.map(([k, n, f]) => {
    const id = f(player.team); const price = id === 'armor' ? 1000 : id === 'kit' ? 200 : W[id].price;
    const ok = (dm ? id !== 'kit' && id !== 'he' : player.money >= price) && !(id === 'kit' && player.team !== 'CT');
    return `<div class="row ${ok ? '' : 'no'}" data-k="${k}"><span>${k}. ${n}</span><span>${dm ? '' : '$' + price}</span></div>`;
  }).join('') + `<div style="opacity:.6;margin-top:8px;font-size:12px">Press a number (- and = for HE and kit) or click · B to close</div>`;
  $('buy').querySelectorAll('.row').forEach((r) => (r.onclick = () => buy(r.dataset.k)));
}
function buy(k) {
  if (!canBuy()) return toggleBuy(false);
  if (isClient()) { NET.toHost({ t: 'buy', k }); AU.click('buy'); setTimeout(() => panelOpen('buy') && renderBuy(), 150); return; }
  if (buyFor(player, k)) { AU.click('buy'); ART.vmDraw(); } else AU.click('deny');
  renderBuy(); updateHUD();
}
// v3.0: buying for any player (the host runs it for everyone online). In deathmatch guns are free and remembered for the next spawn.
function buyFor(a, k) {
  if (!canBuy(a)) return false;
  const entry = BUY.find((b) => b[0] === k); if (!entry) return false; const id = entry[2](a.team), dm = MODE === 'dm';
  const pay = (n) => { if (dm) return true; if (a.money < n) return false; a.money -= n; return true; };
  if (id === 'armor') { if (pay(1000)) { a.armor = 100; a.helmet = true; return true; } }
  else if (id === 'kit') { if (a.team === 'CT' && !dm && pay(200)) { a.kit = true; return true; } }
  else if (id === 'he') { if (!dm && a.he < 1 && pay(300)) { a.he = 1; return true; } }
  else if (pay(W[id].price)) { giveWeapon(a, id); if (dm && W[id].slot === 1) a.dmPrimary = id; return true; }
  return false;
}
function showBoard(on) {
  const b = $('board'); b.style.display = on ? 'block' : 'none'; if (!on) return;
  const dm = MODE === 'dm', onl = !!net;
  const rows = (t) => actors.filter((a) => a.team === t).sort((a, b) => b.kills - a.kills).map((a) => `<tr class="${t === 'T' ? 't' : 'ct'}${a.isPlayer ? ' me' : ''}"><td>${esc(a.name)}${a.alive ? '' : ' ✝'}${!a.human ? ' <span class="bot">BOT</span>' : ''}${!a.human && a.role && a.team === player.team && !dm ? ` <span style="opacity:.55;font-size:11px">${esc(a.role)}</span>` : ''}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${a.hs || 0}</td><td>${!dm && a.team === player.team ? '$' + a.money : ''}</td>${onl ? `<td>${a.human ? (a.isPlayer && net.role === 'host' ? 'host' : (a.ping | 0) + ' ms') : ''}</td>` : ''}</tr>`).join('');
  const head = (t, n) => `<tr><th>${t} ${n}</th><th>K</th><th>D</th><th>HS</th><th>${dm ? '' : '$'}</th>${onl ? '<th>Ping</th>' : ''}</tr>`;
  b.innerHTML = `<h2>${esc(MAPDEF ? MAPDEF.name : 'de_higanbana')} · ${dm ? `Deathmatch · first to ${matchTarget} kills` : `Round ${roundNo} · first to ${matchTarget}`}${onl ? ` · online room ${esc(net.code || '')}` : ''}</h2><table>${head('Counter-Terrorists', score.CT)}${rows('CT')}${head('Terrorists', score.T)}${rows('T')}</table>`;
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
// v3.0: the local player's trigger. Host/offline: the shot is real. Online client: the shot is drawn here at once and sent to the host,
// which decides the hit (no lag compensation).
function playerFire() {
  const id = wpn(player), w = W[id];
  if (!w || now < player.nextFire || player.reloadT > 0) return;
  inspectT = 0;
  const ay = player.yaw + recoilYaw, ap = player.pitch + recoilPitch;
  if (id === 'knife' || id === 'he') {
    if (id === 'he' && player.he <= 0) return;
    if (isClient()) { player.nextFire = now + (id === 'he' ? 1 : w.rate); NET.toHost({ t: 'fire', id, ay, ap, sc: false, slot: player.cur }); if (id === 'he') { player.he--; switchTo(player.primary ? 'primary' : 'secondary'); AU.throwNade(); } else { AU.knife(0); vmKick = 0.6; ART.vmFire('knife'); } return; }
    fireWeapon(player, id, ay, ap, false); if (id === 'knife') { vmKick = 0.6; ART.vmFire('knife'); } return;
  }
  const am = player.ammo[id]; if (!am || am.mag <= 0) { AU.dry(); player.nextFire = now + 0.25; reload(player); if (isClient()) NET.toHost({ t: 'rl' }); return; }
  if (isClient()) {
    am.mag--; player.nextFire = now + w.rate; player.shots++; player.lastShot = now; player.heat = (player.heat || 0) + 1; net.lastFire = now;
    const o = eye(player), d = coneDir(dirOf(ay, ap), weaponSpread(player, id, scoped)), t = traceSolid(o, d, 150), h = hitActor(o, d, t, player), end = o.clone().addScaledVector(d, h ? h.t : t);
    ART.tracer(ART.muzzleWorld(), end, true); if (!h && hitKind !== 'none') ART.impact(end, hitN.clone(), hitKind);
    NET.toHost({ t: 'fire', id, ay, ap, sc: scoped, slot: player.cur });
  } else fireWeapon(player, id, ay, ap, scoped);
  const rp = recoilStep(w, Math.floor(player.heat || 0), id); recoilPitch += rp[0]; recoilYaw += rp[1];
  AU.shot(id, null, true); vmKick = 1; ART.vmFire(id);
  if (id === 'awp') { if (scoped) setTimeout(() => scoped && toggleScope(), 150); setTimeout(() => AU.reloadPart('awp', 'bolt'), 420); }
  if (id === 'pump') setTimeout(() => AU.reloadPart('pump', 'pump'), 220);
  updateHUD();
}
// an authoritative shot by a human (local player on host/offline, or another player on the host)
function fireWeapon(a, id, ay, ap, sc) {
  const w = W[id];
  if (id === 'he') { throwHE(a, ay, ap); return; }
  if (id === 'knife') {
    a.nextFire = now + w.rate; const o = eye(a), d = dirOf(ay, ap);
    if (a.isPlayer) AU.knife(Math.floor(Math.random() * 3)); else { AU.knife(0, o); ART.actorFire(a.mesh, 'knife'); }
    if (net && net.role === 'host') evQ.push(['kn', a.id, r2(o.x), r2(o.y), r2(o.z)]);
    const h = hitActor(o, d, 2.2, a); if (h && h.a.team !== a.team) { damage(h.a, h.head ? 40 : 55, 0.85, false, a, 'knife'); ART.blood(o.clone().addScaledVector(d, h.t), d); AU.knifeHit(o); }
    return;
  }
  const am = a.ammo[id]; if (!am || am.mag <= 0) return;
  am.mag--; a.nextFire = now + w.rate; a.shots++;
  const spread = weaponSpread(a, id, sc);
  shootRay(a, eye(a), dirOf(ay, ap), spread, id, a.isPlayer ? ART.muzzleWorld() : ART.botMuzzle(a.mesh));
  a.heat = (a.heat || 0) + 1; a.lastShot = now; makeNoise(a, 45);
  if (!a.isPlayer) { AU.shot(id, eye(a)); ART.actorFire(a.mesh, id); }
}
// the host checks a client's shot: alive, right gun, fire rate (small tolerance for jitter), ammo
function hostFire(a, m) {
  if (!a || !a.alive || state === 'menu' || state === 'freeze' || !W[m.id]) return;
  if (m.slot && m.slot !== a.cur && (m.slot !== 'primary' || a.primary) && (m.slot !== 'he' || a.he > 0)) a.cur = m.slot;
  if (wpn(a) !== m.id || now < a.nextFire - 0.06 || a.reloadT > 0) return;
  a.yaw = +m.ay || a.yaw; a.pitch = Math.max(-1.6, Math.min(1.6, +m.ap || 0));
  fireWeapon(a, m.id, +m.ay || 0, +m.ap || 0, !!m.sc);
}
// recoil/heat recover once the shooter pauses (tap / burst firing resets the pattern)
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
// v3.0 penetration: bullets go through wooden crates, crate stacks and thin wood (up to 1.3 m of it), losing damage per metre
const PEN_LOSS = { crate: 0.45 }, PEN_MAX = 1.3;
function solidAt(x, y, z) {
  if (y < 0 || y > MAP_CEIL) return 'wall'; const c = G(Math.floor(x / S), Math.floor(z / S));
  if (c === WALL && y < MAP_WALL_H + 3) return 'wall'; if (c === CRATE && y < CRATE_H) return 'crate';
  const p = y < 9.5 ? propSolid(x, z, y) : null; return p ? (p.kind === 'crate' ? 'crate' : p.kind === 'metal' ? 'metal' : 'wall') : null;
}
function shootRay(shooter, o, dir, spread, id, muzzle) {
  const w = W[id], n = w.pellets || 1; let fx = 0;
  const host = net && net.role === 'host', wi = WIDS.indexOf(id);
  for (let i = 0; i < n; i++) {
    const d = coneDir(dir, n > 1 ? spread + w.pelletSpread : spread);
    let start = o, mult = 1, travelled = 0, from = muzzle || o.clone().add(new THREE.Vector3(0, -0.12, 0)), first = true;
    for (let seg = 0; seg < 2; seg++) {
      const wall = traceSolid(start, d, 150 - travelled), kind = hitKind, nrm = hitN.clone(), h = hitActor(start, d, wall, shooter);
      const end = start.clone().addScaledVector(d, h ? h.t : wall);
      if (i < 3) { ART.tracer(from, end, shooter.isPlayer); }
      let fxk = 0;
      if (h) {
        if (fx++ < 2) { ART.blood(end, d); fxk = 2; }
        if (h.a.team !== shooter.team) {
          let head = h.head; if (head && !shooter.human) head = botHeadOk(shooter);
          if (!shooter.human) shooter.hitN = (shooter.hitN || 0) + 1;
          damage(h.a, dmgAt(w, travelled + h.t) * mult, w.pen, head, shooter, id);
        }
      } else if (kind !== 'none' && (n === 1 || i % 3 === 0)) { ART.impact(end, nrm, kind); fxk = 1; knockProps(end, d, 1); }
      if (host && i < 3) evQ.push(['sh', shooter.id, wi, i === 0 && first ? 1 : 0, r2(from.x), r2(from.y), r2(from.z), r2(end.x), r2(end.y), r2(end.z), fxk, r2(nrm.x), r2(nrm.y), r2(nrm.z)]);
      if (h || kind !== 'crate' || n > 1) break;
      // wood: find where the bullet comes out, keep going with less damage
      let th = 0; const p = end.clone(); while (th < PEN_MAX && solidAt(p.x, p.y, p.z) === 'crate') { p.addScaledVector(d, 0.05); th += 0.05; }
      if (th >= PEN_MAX || solidAt(p.x, p.y, p.z)) break;
      mult *= Math.max(0.15, 1 - PEN_LOSS.crate * th - 0.15); travelled += wall + th; start = p; from = p.clone(); first = false;
      if (shooter.isPlayer || host) ART.impact(p, d.clone(), 'crate');
    }
  }
}
// grenades
const nades = [];
function throwHE(a, ay, ap) {
  if (a.he <= 0) return; a.he--; a.nextFire = now + 1;
  const d = a.human ? dirOf(ay != null ? ay : a.yaw, (ap != null ? ap : a.pitch) + 0.15) : dirOf(a.yaw, 0.35);
  nades.push({ m: ART.makeNade(), p: eye(a), v: d.multiplyScalar(17).add(a.vel.clone().multiplyScalar(0.5)), t: 1.6, owner: a, spin: new THREE.Vector3(), bounceT: 0 });
  if (a.isPlayer) { switchTo(player.primary ? 'primary' : 'secondary'); AU.throwNade(); } else { a.cur = a.primary ? 'primary' : 'secondary'; }
}
// v3.0 grenade physics: sub-stepped, bounces off walls, props, floors and ceilings with restitution, rolls with friction, spins
function nadeSolid(x, y, z) { const c = G(Math.floor(x / S), Math.floor(z / S)); if (c === WALL) return true; if (c === CRATE && y < CRATE_H) return true; if (y > Math.min(MAP_CEIL, ceilAt(x, z, y - 0.2)) - 0.08) return true; const p = propSolid(x, z, y); return !!p; }
function updateNades(dt) {
  for (let i = nades.length - 1; i >= 0; i--) {
    const n = nades[i]; n.t -= dt; n.bounceT -= dt;
    const steps = 4, h = dt / steps;
    for (let k = 0; k < steps; k++) {
      n.v.y -= 20 * h;
      const p = n.p, np = p.clone().addScaledVector(n.v, h); let hit = false;
      if (nadeSolid(np.x, p.y, p.z)) { n.v.x *= -0.45; n.v.z *= 0.8; np.x = p.x; hit = true; }
      if (nadeSolid(np.x, p.y, np.z)) { n.v.z *= -0.45; n.v.x *= 0.8; np.z = p.z; hit = true; }
      const g = groundAt(np.x, np.z, p.y);
      if (np.y < g + 0.08) { np.y = g + 0.08; if (n.v.y < -1.5) hit = true; n.v.y = Math.abs(n.v.y) > 1.5 ? -n.v.y * 0.35 : 0; const f = Math.exp(-h * 3.5); n.v.x *= f; n.v.z *= f; n.rolling = true; } // floor: bounce, then roll with friction
      else if (nadeSolid(np.x, np.y, np.z) && n.v.y > 0) { n.v.y *= -0.3; np.y = p.y; hit = true; }
      p.copy(np);
      if (hit && n.bounceT <= 0 && n.v.length() > 2) { n.bounceT = 0.08; AU.bounce(p.clone()); }
    }
    const sp = Math.hypot(n.v.x, n.v.z);
    n.m.position.copy(n.p); n.m.rotation.x += dt * (n.rolling ? sp / 0.085 : 8); n.m.rotation.z += dt * (n.rolling ? 0 : 3);
    if (n.t <= 0) {
      ART.removeObj(n.m); nades.splice(i, 1);
      bc('bm', r2(n.p.x), r2(n.p.y), r2(n.p.z), 0); knockProps(n.p, null, 10);
      for (const a of actors) { if (!a.alive) continue; const dd = a.pos.clone().setY(a.pos.y + 1).distanceTo(n.p); if (dd < 10 && los(n.p, eye(a))) damage(a, 98 * (1 - dd / 10), 0.5, false, n.owner, 'he'); }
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
  if (MODE === 'dm' || !site || bomb.state === 'planted' || (ctInfo.site === site && now - ctInfo.t < 6)) return;
  ctInfo = { site, t: now };
  for (const b of actors) {
    if (b.human || !b.alive || b.team !== 'CT' || b.target) continue;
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
  if (MODE === 'dm') { dmRoam(a, dt); return; }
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
// v3.0 deathmatch bots: hunt sounds and enemies, roam the map's areas, short holds
function dmRoam(a, dt) {
  if (a.delay > 0) { a.delay -= dt; botStand(a, dt, false); return; }
  const alert = now - a.alertT < 6;
  if (a.mode === 'hold' && a.holdT > 0) { a.holdT -= dt; if (alert && a.alertPos) turnTo(a, yawTo(a.pos, a.alertPos), 4, dt); else if (a.holdYaw != null) turnTo(a, a.holdYaw, 3, dt); botStand(a, dt, a.holdCrouch); return; }
  if (!a.path || !a.path.length) {
    let goal = null;
    if (a.goal && Math.random() < 0.22) { a.mode = 'hold'; a.holdT = 0.8 + Math.random() * 2.2; a.holdYaw = holdYawFor(a); a.holdCrouch = Math.random() < 0.25; a.path = []; a.goal = null; botStand(a, dt, false); return; }
    if (a.alertPos && alert && Math.random() < 0.7) goal = nearestWalk(Math.floor(a.alertPos.x / S), Math.floor(a.alertPos.z / S));
    else if (Math.random() < 0.35) { const en = actors.filter((e) => e.alive && e.team !== a.team); if (en.length) { const e = en.reduce((b, x) => (d2(x.pos, a.pos) < d2(b.pos, a.pos) ? x : b)); goal = nearestWalk(Math.floor(e.pos.x / S), Math.floor(e.pos.z / S)); } }
    if (!goal) { const areas = (MAPDEF.wp || []).concat(MAPDEF.ctHold || []).map((w) => w.r).concat([SITES.A, SITES.B, SPAWN.T, SPAWN.CT]); goal = randCell(pick(areas)); }
    a.goal = goal; a.path = navPath(a.pos, goalPos(goal, 0.15)) || [];
    if (!a.path.length) { a.path = null; a.goal = null; a.delay = 0.4; }
    a.bhop = diff >= 2 && pathLen(a) > 25 && Math.random() < 0.2;
  }
  a.mode = alert && diff >= 1 && Math.random() < 0.02 ? 'stealth' : a.mode === 'stealth' && alert ? 'stealth' : 'rush';
  a.crouch = false; setDuck(a, false);
  if (a.path && a.path.length) followPath(a, dt); else botStand(a, dt, false);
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
    const d = dirOf(by - dy + randn() * err, bp + randn() * err * 0.7 + recoilClimb(w, a.heat || 0, wid) * D.unc);
    const muzzle = ART.botMuzzle(a.mesh) || o.clone().add(dirOf(a.yaw, 0).multiplyScalar(0.6));
    AU.shot(wid, o); ART.actorFire(a.mesh, wid);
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
  get net() { return net; }, get propList() { return props; }, mpHost: (...a) => mpHost(...a), mpJoin: (...a) => mpJoin(...a), mpStart: () => mpStart(), mpSetTeam: (t) => mpSetTeam(t), PG: window.HGBProgress, endMatch: (w) => endMatch(w), claimLevel: (L) => claimLevel(L), get MODE() { return MODE; }, fire: () => playerFire(), keys, get dyn() { return dyn; }, knockProps: (...a) => knockProps(...a), get nades() { return nades; }, throwHE: (...a) => throwHE(...a), switchTo: (s) => switchTo(s), surfaceAt: (p) => surfaceAt(p), get matchStatsV() { return matchStats; }, get stuckTeleports() { return stuckTeleports; }, get stuckEvents() { return stuckEvents; }, get botJumps() { return botJumps; }, stuckLog, groundAt, world, ceilAt, ART, props: () => props.length, _nav: { nearNode, astar, nodeXZ, get nodeEdge() { return nodeEdge; }, get nodeOK() { return nodeOK; }, get nodeH() { return nodeH; }, siteCenter, cellC, get SPAWN() { return SPAWN; } } };
function loop(t) {
  requestAnimationFrame(loop);
  try { frame(t); } catch (e) { const m = String(e && e.stack || e); if (m !== lastErr) { lastErr = m; console.error(e); } }
}
let simMode = false, lastErr = '';
let inputSeq = 0;
// the local player's controls this frame, as an input record (the same shape is sent to the host online)
function localInput() {
  if (keys.ArrowLeft) player.yaw += dtLast * 2.2; if (keys.ArrowRight) player.yaw -= dtLast * 2.2;
  if (keys.ArrowUp) player.pitch = Math.min(1.5, player.pitch + dtLast * 1.6); if (keys.ArrowDown) player.pitch = Math.max(-1.5, player.pitch - dtLast * 1.6);
  const buyOpen = $('buy').style.display === 'block';
  return { f: !!keys.KeyW, b: !!keys.KeyS, l: !!keys.KeyA, r: !!keys.KeyD, j: !!((keys.Space && (settings.autobhop || spaceArmed)) || now < jumpBuf), c: !!(keys.ControlLeft || keys.ControlRight || keys.KeyC),
    w: !!(keys.ShiftLeft || keys.ShiftRight), e: !!keys.KeyE && !buyOpen, sc: scoped, yaw: player.yaw, pitch: player.pitch, slot: player.cur };
}
const IDLE_IN = { f: false, b: false, l: false, r: false, j: false, c: false, w: false, e: false, sc: false, yaw: 0, pitch: 0, slot: null };
// v3.0 fall damage (Source-like): landing faster than ~580 u/s hurts, scaling up to lethal around 1100 u/s
const FALL_SAFE = 580 * U, FALL_FATAL = 1100 * U;
// one human's movement, footsteps, reload and bomb use for this frame.
// mode: 'local' (you, host/offline), 'remote' (another player, simulated by the host), 'predict' (you, online client: movement only)
function humanTick(a, inp, dt, mode) {
  const local = mode !== 'remote', auth = mode !== 'predict', frozen = state === 'freeze';
  if (!local) { a.yaw = inp.yaw; a.pitch = inp.pitch; if (inp.slot && inp.slot !== a.cur && (inp.slot !== 'primary' || a.primary) && (inp.slot !== 'he' || a.he > 0) && ['primary', 'secondary', 'knife', 'he'].indexOf(inp.slot) >= 0) { a.cur = inp.slot; a.reloadT = 0; a.nextFire = Math.max(a.nextFire, now + 0.3); } }
  const w = W[wpn(a)] || W.knife;
  a.crouch = !!inp.c; setDuck(a, a.crouch);
  const f = dirOf(a.yaw, 0), r = dirOf(a.yaw - Math.PI / 2, 0), wish = new THREE.Vector3();
  if (!frozen) { if (inp.f) wish.add(f); if (inp.b) wish.sub(f); if (inp.r) wish.add(r); if (inp.l) wish.sub(r); }
  if (wish.lengthSq()) wish.normalize();
  let max = w.speed || 6; if (inp.sc) max *= 0.6; if (inp.w) max *= 0.52; if (a.ducked) max *= 0.34;
  if (a.plantT > 0 || a.defuseT > 0) wish.set(0, 0, 0);
  let jump = !frozen && !!inp.j, landed = false, fallV = 0;
  a.physAcc = Math.min(a.physAcc + dt, 0.1);
  const ws = wish.lengthSq() ? max : 0;
  while (a.physAcc >= TICK) {
    a.physAcc -= TICK; a.prevPos.copy(a.pos); const vy = a.vel.y;
    const res = moveActor(a, wish, ws, TICK, jump);
    if (res.jumped && local) { spaceArmed = false; jumpBuf = -1; jump = !frozen && keys.Space && settings.autobhop; takeoffUps = Math.hypot(a.vel.x, a.vel.z) / U; }
    if (res.landed) { landed = true; fallV = Math.max(fallV, -vy); }
  }
  const sp = Math.hypot(a.vel.x, a.vel.z); a.stepT -= dt;
  const where = local ? null : a.pos.clone().setY(a.pos.y + 0.1);
  if (a.onGround && sp > 3.2 && !inp.w && !a.ducked && a.stepT <= 0) { a.stepT = 0.36; AU.step(surfaceAt(a.pos), where, local ? 0.32 : 0.7); if (auth) makeNoise(a, 22); }
  if (landed && fallV > 2.5) { AU.land(surfaceAt(a.pos), where, Math.min(1, 0.25 + fallV / 12)); if (auth && !inp.w) makeNoise(a, 16); }
  if (landed && auth && fallV > FALL_SAFE) { const dmg = Math.round(100 * (fallV - FALL_SAFE) / (FALL_FATAL - FALL_SAFE)); if (dmg > 0) damage(a, dmg, 1, false, null, 'fall'); } // armour doesn't help (pen 1)
  weaponTick(a, dt); coolWeapon(a, dt);
  if (auth && MODE === 'bomb') bombInteract(a, inp, dt, local);
  return { landed, fallV };
}
function bombInteract(a, inp, dt, local) {
  let prog = 0; const onG = a.onGround;
  if (a.team === 'T') {
    if (bomb.state === 'dropped' && a.pos.distanceTo(bomb.pos) < 1.4) { bomb.state = 'carried'; bomb.carrier = a; bomb.mesh.visible = false; toActor(a, 'h', 'You picked up the bomb', 2); }
    if (bomb.carrier === a) {
      const site = inSite(a.pos); if (site && state === 'live' && local) hint(`Hold E to plant at ${site}`, 0.2);
      if (inp.e && site && state === 'live' && onG) { const k0 = Math.floor(a.plantT / 0.42); a.plantT += dt; if (Math.floor(a.plantT / 0.42) > k0) AU.plantKey(k0, local ? null : a.pos); prog = a.plantT / 3.2; a.vel.set(0, a.vel.y, 0); if (a.plantT >= 3.2) plantBomb(a); } else a.plantT = 0;
    }
  } else if (bomb.state === 'planted') {
    const near = d2(a.pos, bomb.pos) < 2.2;
    if (near && local) hint(`Hold E to defuse${a.kit ? ' (kit: 5s)' : ' (10s)'}`, 0.2);
    if (inp.e && near) { const k0 = Math.floor(a.defuseT / 0.5); a.defuseT += dt; if (Math.floor(a.defuseT / 0.5) > k0) AU.defuseTick(bomb.pos); const need = a.kit ? 5 : 10; prog = a.defuseT / need; a.vel.set(0, a.vel.y, 0); if (a.defuseT >= need && state === 'live') defuseBomb(a); } else a.defuseT = 0;
  }
  if (local) { $('prog').style.display = prog > 0 ? 'block' : 'none'; $('prog').firstChild.style.width = Math.min(100, prog * 100) + '%'; }
}
// round / match state machine (host and offline)
function stateMachine(dt) {
  if (state === 'freeze') { stateT -= dt; if (stateT <= 0) { state = 'live'; bc('go'); } }
  else if (state === 'live') {
    roundTime -= dt;
    if (MODE === 'dm') { if (score.T >= matchTarget || score.CT >= matchTarget || roundTime <= 0) endMatch(score.T === score.CT ? 'draw' : score.T > score.CT ? 'T' : 'CT'); return; }
    const alive = (tm) => actors.some((a) => a.alive && a.team === tm);
    if (bomb.state === 'planted') {
      bomb.timer -= dt; bomb.beepT -= dt;
      if (bomb.beepT <= 0) { bomb.beepT = Math.max(0.12, bomb.timer / 35); AU.beep(bomb.pos); ART.bombBlink(bomb.mesh); }
      if (bomb.timer <= 0) { bomb.state = 'exploded'; bc('bm', r2(bomb.pos.x), r2(bomb.pos.y), r2(bomb.pos.z), 1); knockProps(bomb.pos, null, 22); for (const a of actors) if (a.alive && a.pos.distanceTo(bomb.pos) < 20) damage(a, 200, 1, false, null, 'bomb'); endRound('T', 'bomb'); }
      else if (!alive('CT')) endRound('T', 'elim');
    } else if (!alive('T')) endRound('CT', 'elim'); else if (!alive('CT')) endRound('T', 'elim'); else if (roundTime <= 0) endRound('CT', 'time');
  } else if (state === 'post') { stateT -= dt; if (stateT <= 0) { if (matchOver) matchDone(); else startRound(); } }
}
// after the end-of-match pause: offline back to the menu, hosting back to the lobby
function matchDone() {
  if (net && net.role === 'host') { net.started = false; toMenu(); openSub('mp'); lobbyBroadcast(); }
  else if (!net) { toMenu(); document.exitPointerLock && document.exitPointerLock(); }
}
let dtLast = 0.016;
function frame(t, simDt) {
  const pn = performance.now(); let dt = simDt || Math.min(0.05, (pn - last) / 1000); dtLast = dt;
  if (!simDt) { fpsAcc += (pn - last) / 1000; last = pn; }
  realT += dt;
  if (!simDt) fpsN++; if (!simDt && fpsAcc > 0.5) { fpsVal = Math.round(fpsN / fpsAcc); $('fps').textContent = fpsVal + ' fps' + (net && net.role === 'client' ? ` · ${net.rtt | 0} ms` : ''); fpsAcc = 0; fpsN = 0; adaptQuality(); }
  if (net) netPump(dt);
  if (state === 'menu') {
    ART.menuCamera(realT); ART.update(dt, realT, null); updateDyn(dt);
    $('speedo').style.display = 'none';
    if (!simMode && !NORENDER) ART.render(false, false); return;
  }
  if (paused && !net) { if (!NORENDER) ART.render(vmVisible(), false); return; }
  now += dt;
  if (isClient()) { clientFrame(dt); return; }
  stateMachine(dt);
  if (state === 'menu') return;
  let lr = { landed: false, fallV: 0 };
  if (player.alive) {
    lr = humanTick(player, paused ? IDLE_IN_FOR(player) : localInput(), dt, 'local');
    if (mouseDown && !paused && state !== 'freeze' && $('buy').style.display !== 'block') { const id = wpn(player); if (id === 'he' || id === 'knife' || (W[id] && W[id].semi)) { playerFire(); mouseDown = false; } else playerFire(); }
  } else $('prog').style.display = 'none';
  for (const a of actors) {
    if (a.protT > 0) a.protT -= dt;
    if (a.isPlayer) continue;
    if (a.human) { // another player (host side)
      if (a.alive) humanTick(a, a.inp || IDLE_IN_FOR(a), dt, 'remote'); else a.deadT += dt;
      ART.poseBot(a.mesh, a, dt); continue;
    }
    if (!a.alive) { a.deadT += dt; ART.poseBot(a.mesh, a, dt); continue; }
    if (state === 'freeze') botStand(a, dt, false);
    else botThink(a, dt);
    coolWeapon(a, dt); weaponTick(a, dt);
    // footsteps only while running (stealth/walking bots are silent)
    const sp = Math.hypot(a.vel.x, a.vel.z);
    a.stepT -= dt; if (a.onGround && sp > 3.3 && a.mode !== 'stealth' && !a.ducked && a.stepT <= 0) { a.stepT = 0.38; if (d2(a.pos, player.pos) < 35) AU.step(surfaceAt(a.pos), a.pos.clone().setY(a.pos.y + 0.1), a.team !== player.team ? 0.85 : 0.5); }
    ART.poseBot(a.mesh, a, dt);
    if (player.alive && a.team !== player.team && now - (a.lastSpotCheck || 0) > 0.25) { a.lastSpotCheck = now; if (los(eye(player), eye(a))) a.spottedT = now; }
  }
  if (MODE === 'dm' && state === 'live') for (const a of actors) if (!a.alive) { a.respawnT -= dt; if (a.respawnT <= 0) dmRespawn(a); }
  updateNades(dt);
  if (net && net.role === 'host') netHostTick(dt);
  presentFrame(dt, lr);
}
function IDLE_IN_FOR(a) { return Object.assign({}, IDLE_IN, { yaw: a.yaw, pitch: a.pitch, slot: a.cur }); }
// camera, viewmodel, HUD and listener (host, offline and clients)
function presentFrame(dt, lr) {
  let viewer = player;
  if (!player.alive) { const mates = actors.filter((a) => a.alive && a.team === player.team && a !== player); if (mates.length) viewer = mates[spectIdx % mates.length]; }
  const e = eye(viewer);
  if (viewer === player && player.alive) { const k = player.physAcc / TICK, pp = player.prevPos; e.set(pp.x + (player.pos.x - pp.x) * k, e.y - player.pos.y + pp.y + (player.pos.y - pp.y) * k, pp.z + (player.pos.z - pp.z) * k); }
  camera.position.copy(e);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 0.4; camera.position.y += (Math.random() - 0.5) * shake * 0.4; }
  camera.rotation.set(viewer.pitch + (viewer === player ? recoilPitch * 0.5 : 0), viewer.yaw + (viewer === player ? recoilYaw * 0.5 : 0), 0);
  { const fw = dirOf(camera.rotation.y, camera.rotation.x); AU.setListener(camera.position.x, camera.position.y, camera.position.z, fw.x, fw.y, fw.z); }
  const zw = W[wpn(player)], wantFov = scoped ? (zw && zw.zoom) || 20 : vfov(settings.fov); if (Math.abs(camera.fov - wantFov) > 0.01) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
  for (const a of actors) if (a.mesh) a.mesh.visible = a !== viewer;
  const spd = Math.hypot(viewer.vel.x, viewer.vel.z); vmKick = Math.max(0, vmKick - dt * 8);
  swayX *= Math.pow(0.001, dt); swayY *= Math.pow(0.001, dt);
  if (inspectT > 0) inspectT -= dt;
  { const ii = $('inspInfo'), on = inspectT > 0 && player.alive && viewer === player; if (on !== (ii.style.display === 'block')) { ii.style.display = on ? 'block' : 'none'; if (on) ii.innerHTML = inspectInfo(); } }
  const vmOn = vmVisible();
  if (vmOn) { const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw), strafe = (player.vel.x * cy - player.vel.z * sy) / 6;
    ART.vmUpdate(dt, { id: wpn(player), team: player.team, speed: spd, onGround: player.onGround, kick: vmKick, swayX, swayY, reload: player.reloadT > 0 ? 1 - player.reloadT / (W[wpn(player)].reload || 1) : -1, inspect: inspectT, time: now, landed: lr.landed, fallV: lr.fallV, ducked: player.ducked, strafe }); }
  if (settings.speedo && player.alive && viewer === player) {
    const ups = Math.round(spd / U), el = $('speedo'), gain = player.onGround ? 0 : Math.round(ups - takeoffUps);
    el.style.display = 'block'; el.style.color = ups > 300 ? '#ff9a3c' : ups > 255 ? '#7dff7d' : '#ffffff';
    const txt = ups + ' u/s' + (gain ? (gain > 0 ? ' +' : ' ') + gain : '');
    if (el.dataset.t !== txt) { el.dataset.t = txt; el.innerHTML = ups + ' u/s' + (gain ? `<small style="color:${gain > 0 ? '#7dff7d' : '#ff7d7d'}">${gain > 0 ? '+' : ''}${gain}</small>` : ''); }
  } else $('speedo').style.display = 'none';
  const tt = state === 'freeze' ? stateT : bomb && bomb.state === 'planted' ? 0 : Math.max(0, roundTime);
  $('clock').textContent = bomb && bomb.state === 'planted' && state === 'live' ? '💣' : `${Math.floor(tt / 60)}:${String(Math.floor(tt % 60)).padStart(2, '0')}`;
  msgT -= dt; if (msgT <= 0) { $('msg').textContent = ''; $('sub').textContent = ''; }
  hintT -= dt; if (hintT <= 0) $('hint').textContent = '';
  if (hmT > 0) { hmT -= dt; if (hmT <= 0) $('hm').style.opacity = '0'; }
  let fc = false; feedItems.forEach((f) => { if (f.t > 5.6 && f.t - dt <= 5.6) fc = true; f.t -= dt; }); if (feedItems.length && feedItems[feedItems.length - 1].t <= 0) { feedItems.pop(); fc = true; } if (fc) renderFeed();
  if ($('buy').style.display === 'block' && !canBuy()) toggleBuy(false);
  updateHUD(); if (!simMode) drawRadar(viewer);
  updateDyn(dt);
  ART.update(dt, realT, viewer);
  if (!simMode && !NORENDER) ART.render(vmOn, true);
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
function vmVisible() { return !!player && !scoped && player.alive && state !== 'menu' && actors.indexOf(player) >= 0; }

// ------------------------------------------------------------ v3.0 physical props: cans, bottles and buckets that get knocked around
// by bullets, grenades and the bomb (visual only: they never block players or bullets, so they cost almost nothing)
const dyn = [];
function spawnDyn() {
  for (const d of dyn) ART.removeObj(d.m); dyn.length = 0;
  const kinds = ['can', 'bottle', 'bucket', 'can', 'bottle', 'box'], n = 26;
  for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
    const x = Math.floor(Math.random() * GW), z = Math.floor(Math.random() * GH); if (!walk(x, z) || stairCells.has(z * GW + x)) continue;
    // prefer spots against a wall or on top of a crate/prop
    const p = cellC(x, z).add(new THREE.Vector3((Math.random() - 0.5) * 2.4, 0, (Math.random() - 0.5) * 2.4)); p.y = groundAt(p.x, p.z, 9);
    if (world.blocked(p.x, p.z, p.y + 0.05, 0.3)) continue;
    const kind = kinds[i % kinds.length], m = ART.makeDyn(kind); if (!m) return;
    m.position.copy(p); dyn.push({ m, p, v: new THREE.Vector3(), w: new THREE.Vector3(), kind, r: kind === 'bucket' ? 0.16 : kind === 'box' ? 0.18 : 0.06, rest: true }); i++;
  }
}
function knockProps(p, dir, radius) {
  for (const d of dyn) {
    const dd = d.p.distanceTo(p); if (dd > radius + 0.25) continue;
    const k = radius > 2 ? (1 - dd / (radius + 0.25)) * 14 : 5;
    const push = dir ? dir.clone().setY(0.3) : d.p.clone().sub(p).setY(0.6); push.normalize().multiplyScalar(k * (d.kind === 'bucket' || d.kind === 'box' ? 0.6 : 1));
    d.v.add(push); d.w.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20); d.rest = false;
  }
}
function updateDyn(dt) {
  for (const d of dyn) {
    if (d.rest) continue;
    const h = dt / 2;
    for (let k = 0; k < 2; k++) {
      d.v.y -= 20 * h; const np = d.p.clone().addScaledVector(d.v, h);
      if (nadeSolid(np.x, d.p.y + 0.05, d.p.z)) { d.v.x *= -0.4; np.x = d.p.x; }
      if (nadeSolid(np.x, d.p.y + 0.05, np.z)) { d.v.z *= -0.4; np.z = d.p.z; }
      const g = groundAt(np.x, np.z, d.p.y + 0.2);
      if (np.y < g) { np.y = g; d.v.y = d.v.y < -1.2 ? -d.v.y * 0.3 : 0; const f = Math.exp(-h * 6); d.v.x *= f; d.v.z *= f; d.w.multiplyScalar(Math.exp(-h * 4)); }
      d.p.copy(np);
    }
    d.m.position.copy(d.p); d.m.rotation.x += d.w.x * dt; d.m.rotation.z += d.w.z * dt; d.m.rotation.y += d.w.y * dt;
    if (d.v.lengthSq() < 0.01 && d.p.y - groundAt(d.p.x, d.p.z, d.p.y + 0.2) < 0.01) { d.rest = true; d.m.rotation.x = Math.round(d.m.rotation.x / (Math.PI / 2)) * Math.PI / 2; d.m.rotation.z = Math.round(d.m.rotation.z / (Math.PI / 2)) * Math.PI / 2; } // settle upright or on its side
  }
}

// ------------------------------------------------------------ menu
document.querySelectorAll('[data-team]').forEach((b) => (b.onclick = () => { document.querySelectorAll('[data-team]').forEach((x) => x.classList.remove('on')); b.classList.add('on'); myTeam = b.dataset.team; AU.click(); }));
document.querySelectorAll('[data-diff]').forEach((b) => (b.onclick = () => { setDiff(+b.dataset.diff); AU.click(); }));
document.querySelectorAll('[data-map]').forEach((b) => (b.onclick = () => { setMapChoice(b.dataset.map); AU.click(); }));
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { settings.mode = b.dataset.mode === 'dm' ? 'dm' : 'bomb'; saveSettings(); syncSettingsUI(); AU.click(); }));
function setMapChoice(id) { settings.map = validMap(id); saveSettings(); useMap(settings.map); syncSettingsUI(); }
// start playing (offline, or as host/client once the match begins)
function enterGame() {
  audio(); AU.menuMusic(false); $('menu').style.display = 'none'; document.body.classList.remove('inmenu'); closeSub(true); closeEnd();
  feedItems = []; $('feed').innerHTML = ''; spawnDyn(); ART.vmDraw(); tryLock();
}
$('play').onclick = () => {
  if (net) mpLeave();
  myTeam = document.querySelector('[data-team].on').dataset.team; diff = settings.diff; useMap(settings.map); setupMatch(null, { mode: settings.mode, len: settings.matchLen }); enterGame();
};
document.addEventListener('pointerdown', () => { audio(); if (state === 'menu') AU.menuMusic(true); }, { once: true });

// ------------------------------------------------------------ v3.0 levels, rewards and challenges (progress.js keeps the numbers)
const PG = window.HGBProgress;
function lvBadge(L, big) { return `<span class="lvb${big ? ' big' : ''}" style="--lc:${L >= 30 ? '#ffd24a' : L >= 20 ? '#d32ce6' : L >= 10 ? '#4b9bff' : '#c8102e'}">${L}</span>`; }
function renderLevelBar() {
  if (!PG) return; const I = PG.info(), un = PG.unclaimed().length;
  $('lvlBar').innerHTML = `${lvBadge(I.level)}<div class="xpw"><div class="xpb"><i style="width:${(I.frac * 100).toFixed(1)}%"></i></div><small>${I.max ? 'Max level' : `${I.into} / ${I.need} XP to level ${I.level + 1}`}</small></div>${un ? `<b class="claim">${un} reward${un > 1 ? 's' : ''} to claim</b>` : ''}`;
}
$('lvlBar').onclick = () => openSub('rewards');
function rewardIcons(r) {
  let h = `<div class="rc">◆ ${r.credits}</div>`;
  if (r.case) { const c = SKINS.CASES.find((x) => x.id === r.case); h += `<div class="rcase" style="--cc:${c ? c.color : '#888'}">${esc(c ? c.name : 'Case')}</div>`; }
  if (r.item) h += `<img class="rsk" src="${SKINS.swatch(r.item.f)}" alt=""><div class="rname">${esc(W[r.item.w].name)} | ${esc(r.item.name)}</div>`;
  return h;
}
function grantReward(r) {
  inv.credits += r.credits;
  if (r.case) inv.freeCases[r.case] = (inv.freeCases[r.case] || 0) + 1;
  if (r.item) { const rl = SKINS.roll(r.item.f); inv.items.push({ uid: inv.nextUid++, w: r.item.w, f: r.item.f, float: rl.float, seed: rl.seed, lvl: r.level }); }
  saveInv();
}
function claimLevel(L) { const r = PG.claim(L); if (r) { grantReward(r); AU.levelUp(); } return r; }
function renderRewards() {
  if (!PG) return; const I = PG.info(), ch = PG.challenges();
  const chRow = (c) => `<div class="ch${c.done ? ' done' : ''}"><div>${esc(c.text)}<small>+${c.xp} XP</small></div><div class="xpb"><i style="width:${Math.min(100, (c.n || 0) / c.goal * 100)}%"></i></div><span>${c.done ? '✓ done' : `${c.n || 0} / ${c.goal}`}</span></div>`;
  const hrs = Math.max(0, Math.round((ch.dayEnds - Date.now()) / 3600000));
  let track = '';
  for (let L = 2; L <= PG.MAX; L++) { const r = PG.reward(L), got = PG.state.claimed[L], open = L <= I.level && !got;
    track += `<div class="rw ${got ? 'got' : open ? 'open' : 'lock'}${r.item ? ' ms' : ''}"><div class="rl">Level ${L}</div>${rewardIcons(r)}${open ? `<button class="pbtn sm" data-claim="${L}">Claim</button>` : got ? '<div class="st">✓ Claimed</div>' : '<div class="st">🔒</div>'}</div>`; }
  $('rwBody').innerHTML = `<div class="rwhead">${lvBadge(I.level, true)}<div style="flex:1"><div class="xpb big"><i style="width:${(I.frac * 100).toFixed(1)}%"></i></div><div class="xpt">${I.max ? 'Max level reached' : `${I.into} / ${I.need} XP to level ${I.level + 1}`} · ${I.total} XP total · ${PG.state.matches} matches</div></div>${PG.unclaimed().length ? '<button class="pbtn" id="rwAll">Claim all</button>' : ''}</div>
    <div class="chs"><div><h3>Daily challenges <small>new in ${hrs} h</small></h3>${ch.daily.map(chRow).join('')}</div><div><h3>Weekly challenges <small>new every Monday</small></h3>${ch.weekly.map(chRow).join('')}</div></div>
    <h3>Reward track <small>credits every level, a free case every 3rd, an exclusive skin every 5th (only from here, never from cases)</small></h3><div class="track">${track}</div>`;
  $('rwBody').querySelectorAll('[data-claim]').forEach((b) => (b.onclick = () => { claimLevel(+b.dataset.claim); renderRewards(); renderLevelBar(); syncSettingsUI(); }));
  if ($('rwAll')) $('rwAll').onclick = () => { PG.unclaimed().forEach(claimLevel); renderRewards(); renderLevelBar(); syncSettingsUI(); };
  const first = $('rwBody').querySelector('.rw.open') || $('rwBody').querySelectorAll('.rw')[Math.max(0, I.level - 2)]; if (first) first.scrollIntoView({ block: 'nearest', inline: 'center' });
}
$('mRewards').onclick = () => openSub('rewards'); $('rwBack').onclick = () => closeSub();

// ------------------------------------------------------------ v3.0 end of match: result, scoreboard, XP gained (bar fills), level-ups, credits
function finishMatch(winner, mvpId) {
  const won = winner === player.team, draw = winner === 'draw', mvp = mvpId === player.id;
  const ms = stats.maps[curMap] || (stats.maps[curMap] = { w: 0, l: 0 });
  stats.matches++; if (won) { stats.wins++; ms.w++; } else { stats.losses++; ms.l++; } stats.bestKills = Math.max(stats.bestKills, player.kills); saveStats();
  const cr = awardCredits(won, mvp);
  const xp = PG ? PG.addMatch({ won, mode: MODE, map: curMap, online: !!net, rounds: MODE === 'dm' ? 0 : matchStats.roundsWon, kills: matchStats.kills, hs: matchStats.hs, plants: matchStats.plants, defuses: matchStats.defuses, mvp, wk: matchStats.wk }) : null;
  AU.matchEnd(won); if (xp && xp.levels.length) setTimeout(() => AU.levelUp(), 1600);
  center(draw ? 'DRAW' : won ? 'VICTORY' : 'DEFEAT', `${score.T}-${score.CT}`);
  showEnd({ won, draw, mvp, cr, xp, mvpA: byId(mvpId) });
}
function showEnd(r) {
  const el = $('endScreen'), dm = MODE === 'dm';
  const rows = [...actors].sort((a, b) => b.kills - a.kills).slice(0, 10).map((a) => `<tr class="${a.team === 'T' ? 't' : 'ct'}${a.isPlayer ? ' me' : ''}"><td>${esc(a.name)}${!a.human ? ' <span class="bot">BOT</span>' : ''}${r.mvpA === a ? ' ★' : ''}</td><td>${a.kills}</td><td>${a.deaths}</td><td>${a.hs || 0}</td></tr>`).join('');
  const x = r.xp;
  el.innerHTML = `<div class="endbox"><h1 class="${r.won ? 'win' : r.draw ? '' : 'loss'}">${r.draw ? 'DRAW' : r.won ? 'VICTORY' : 'DEFEAT'}</h1>
    <div class="esc"><span class="ct">CT ${score.CT}</span> · <span class="t">${score.T} T</span> · ${esc(MAPDEF.name)} · ${dm ? 'Deathmatch' : 'Bomb Defusal'}${net ? ' · online' : ''}${r.mvp ? ' · <b style="color:#ffd24a">you were MVP</b>' : ''}</div>
    <div class="ecols"><div><h3>Scoreboard</h3><table class="eb"><tr><th>Player</th><th>K</th><th>D</th><th>HS</th></tr>${rows}</table></div>
    <div><h3>XP <b id="exG">+0</b></h3>${x ? `<div class="elv">${lvBadge(x.before.level)}<div class="xpb big"><i id="exBar" style="width:${(x.before.frac * 100).toFixed(1)}%"></i></div><span id="exLv"></span></div>
      <table class="eb">${x.rows.map((q) => `<tr><td>${esc(q[0])}</td><td>+${q[1]}</td></tr>`).join('')}</table>
      ${x.levels.length ? `<div class="elup">Level up! ${x.levels.map((L) => `Level ${L}`).join(', ')} · ${x.levels.length} reward${x.levels.length > 1 ? 's' : ''} waiting on the reward track</div>` : ''}` : ''}
      <h3>Credits +${r.cr.total}</h3><table class="eb">${r.cr.rows.filter((q) => q[1]).map((q) => `<tr><td>${esc(q[0])}</td><td>+${q[1]}</td></tr>`).join('')}<tr><td><b>Balance</b></td><td><b>◆ ${inv.credits}</b></td></tr></table></div></div>
    <div class="ebtn"><button class="pbtn" id="endOk">Continue</button> ${x && x.levels.length ? '<button class="pbtn" id="endRw">Claim rewards</button>' : '<button class="pbtn" id="endRw">Rewards</button>'}</div>
    <div style="opacity:.6;font-size:12px;margin-top:8px">Credits are fake in-game currency. Nothing here can be bought or cashed out.</div></div>`;
  el.style.display = 'flex';
  $('endOk').onclick = () => { closeEnd(); AU.click(); }; $('endRw').onclick = () => { closeEnd(); if (state !== 'menu') { if (!net) { toMenu(); } } openSub('rewards'); };
  if (x) { // animate the XP bar through each level gained
    const t0 = performance.now(), dur = 1400 + 600 * x.levels.length, from = x.before.total, to = x.after.total;
    const step = () => { const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3), cur = from + (to - from) * e, I = PG.info(cur);
      if (!$('exBar')) return; $('exBar').style.width = (I.frac * 100).toFixed(1) + '%'; $('exG').textContent = '+' + Math.round(cur - from); $('exLv').innerHTML = `level ${I.level}`;
      const b = el.querySelector('.elv .lvb'); if (b && b.textContent !== String(I.level)) b.outerHTML = lvBadge(I.level);
      if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  renderLevelBar();
}
function closeEnd() { $('endScreen').style.display = 'none'; }

// ------------------------------------------------------------ v3.0 multiplayer: PeerJS / WebRTC, host-authoritative
// The host's browser runs the match (bots, hits, rounds) and sends snapshots ~20 times a second; clients send their inputs and
// shots, predict their own movement and draw everyone else slightly in the past (100 ms) so motion stays smooth.
const NET = window.HGBNet || null;
let net = null; const netNades = [];
const SNAP_DT = 1 / 20, INPUT_DT = 1 / 30, INTERP = 0.1, MAXP = 10;
const cleanName = (n) => String(n || '').replace(/[^\w .\-\[\]]/g, '').slice(0, 16) || 'Player';
function cleanSkins(sk) { const o = {}; if (sk && typeof sk === 'object') for (const w in sk) if (W[w] && typeof sk[w] === 'string' && SKINS && SKINS.get(sk[w]) && skinFits(w, SKINS.parseKey(sk[w]).f)) o[w] = sk[w].slice(0, 60); return o; }
function mpStatus(t, bad) { const e = $('mpStatus'); if (e) { e.textContent = t; e.className = bad ? 'bad' : ''; } }
function lobbyPlayers() {
  if (!net) return [];
  if (net.role === 'client') return net.players || [];
  const out = [{ pid: 'host', name: settings.name, team: net.myTeam, ping: 0, host: true }];
  for (const p of net.peers.values()) out.push({ pid: p.pid, name: p.name, team: p.team, ping: p.ping | 0 });
  return out;
}
function teamCount(t) { return lobbyPlayers().filter((p) => p.team === t).length; }
function renderMp() {
  const box = $('mpBody'); if (!box) return;
  const share = net && net.code ? location.origin + location.pathname + '?join=' + net.code : '';
  if (!net || !net.code) {
    box.innerHTML = `<div class="set"><span>Your name</span><input id="mpName" maxlength="16" value="${esc(settings.name)}"></div>
      <div class="mpcols"><div><h3>Host a game</h3><p>Creates a room on your computer. You get a short code and a link to send friends. Bots fill empty slots (up to 10 players).</p><button class="pbtn" id="mpHost">Host a game</button></div>
      <div><h3>Join a game</h3><p>Type the code your friend sent, or open their link.</p><input id="mpCode" maxlength="8" placeholder="CODE" value="${esc(pendingJoin || '')}" style="text-transform:uppercase;width:120px"> <button class="pbtn" id="mpJoin">Join</button></div></div>
      <div id="mpStatus"></div>
      <div class="mpnote">Online play is peer-to-peer (WebRTC). The free public PeerJS server only connects the browsers; the host's browser runs the match. Some strict networks (some school, office or mobile networks) block direct connections and joining can fail there.</div>`;
    $('mpName').oninput = (e) => { settings.name = cleanName(e.target.value); saveSettings(); };
    $('mpHost').onclick = () => mpHost(); $('mpJoin').onclick = () => mpJoin($('mpCode').value);
    return;
  }
  const host = net.role === 'host', cfg = net.cfg || {}, me = host ? 'host' : net.myPid;
  const list = lobbyPlayers().map((p) => `<tr class="${p.team === 'T' ? 't' : 'ct'}"><td>${esc(p.name)}${p.host ? ' <span class="bot">HOST</span>' : ''}${p.pid === me ? ' (you)' : ''}</td><td>${p.team === 'T' ? 'Terrorists' : 'Counter-Terrorists'}</td><td>${p.host ? '' : (p.ping | 0) + ' ms'}</td></tr>`).join('');
  const myTeamNow = host ? net.myTeam : (lobbyPlayers().find((p) => p.pid === me) || {}).team;
  const opt = (k, v, label) => `<button class="tog ${cfg[k] === v ? 'on' : ''}" ${host ? `data-cfg="${k}" data-v="${v}"` : 'disabled'}>${label}</button>`;
  box.innerHTML = `<div class="mpcode">Room code <b>${esc(net.code)}</b> <button class="pbtn sm" id="mpCopy">Copy invite link</button></div><div class="mplink">${esc(share)}</div>
    <table class="eb mpl"><tr><th>Player (${lobbyPlayers().length}/${MAXP})</th><th>Team</th><th>Ping</th></tr>${list}</table>
    <div class="set"><span>Your team</span><span style="min-width:0"><button class="tog ${myTeamNow === 'T' ? 'on' : ''}" data-mt="T">Terrorists</button><button class="tog ${myTeamNow === 'CT' ? 'on' : ''}" data-mt="CT">Counter-Terrorists</button></span></div>
    <div class="set"><span>Map${host ? '' : ' (host picks)'}</span><span style="min-width:0;display:flex;flex-wrap:wrap;gap:2px">${MAPS.order.map((id) => opt('map', id, id[0].toUpperCase() + id.slice(1))).join('')}</span></div>
    <div class="set"><span>Mode</span><span style="min-width:0">${opt('mode', 'bomb', 'Bomb Defusal')}${opt('mode', 'dm', 'Deathmatch')}</span></div>
    <div class="set"><span>Length</span><span style="min-width:0">${opt('len', 5, 'First to 5')}${opt('len', 8, 'First to 8')}</span></div>
    <div class="set"><span>Bots</span><span style="min-width:0">${opt('diff', 0, 'Easy')}${opt('diff', 1, 'Normal')}${opt('diff', 2, 'Hard')}${opt('diff', 3, 'Expert')}</span></div>
    <div id="mpStatus">${net.started ? 'Match in progress' : host ? 'Send the link, then press Start. Empty slots are filled with bots.' : 'Waiting for the host to start...'}</div>
    ${host ? `<button class="pbtn" id="mpStart">${net.started ? 'Match running' : 'Start match'}</button> ` : ''}<button class="pbtn" id="mpLeave">${host ? 'Close room' : 'Leave'}</button>
    <div class="mpnote">Peer-to-peer over WebRTC with the public PeerJS broker. No game server: if the host leaves, the match ends.</div>`;
  $('mpCopy').onclick = () => { try { navigator.clipboard.writeText(share); mpStatus('Invite link copied'); } catch (e) { mpStatus(share); } };
  box.querySelectorAll('[data-mt]').forEach((b) => (b.onclick = () => mpSetTeam(b.dataset.mt)));
  box.querySelectorAll('[data-cfg]').forEach((b) => (b.onclick = () => { const k = b.dataset.cfg; net.cfg[k] = k === 'len' || k === 'diff' ? +b.dataset.v : b.dataset.v; if (k === 'map') setMapChoice(net.cfg.map); lobbyBroadcast(); renderMp(); }));
  if ($('mpStart')) $('mpStart').onclick = () => { if (!net.started) mpStart(); };
  $('mpLeave').onclick = () => { mpLeave(); renderMp(); };
}
let pendingJoin = null;
$('mMulti').onclick = () => openSub('mp'); $('mpBack').onclick = () => closeSub();
// ---- host
async function mpHost() {
  if (!NET) return mpStatus('Networking failed to load', true);
  mpStatus('Creating a room...');
  try {
    const code = await NET.host({ msg: hostMsg, open: () => {}, close: hostPeerClosed, error: (e) => mpStatus('Network error: ' + (e && e.type || e), true) });
    net = { role: 'host', code, peers: new Map(), cfg: { map: settings.map, mode: settings.mode, len: settings.matchLen, diff: settings.diff }, started: false, myTeam: myTeam, snapT: 0, lobbyT: 0 };
    renderMp();
  } catch (e) { mpStatus(String(e && e.message || e), true); }
}
function mpSetTeam(t) {
  if (!net) return; AU.click();
  if (net.role === 'host') { if (!net.started) { net.myTeam = t; myTeam = t; lobbyBroadcast(); renderMp(); } }
  else { NET.toHost({ t: 'team', team: t }); }
}
function lobbyBroadcast() { if (!net || net.role !== 'host') return; NET.broadcast({ t: 'lobby', players: lobbyPlayers(), cfg: net.cfg, started: net.started, code: net.code }); if (panelOpen('mp')) renderMp(); }
function rosterOf() { return actors.map((a) => ({ id: a.id, name: a.name, team: a.team, bot: !a.human, skins: a.human ? a.skins : null, pid: a.isPlayer ? 'host' : a.remote })); }
function hostMsg(pid, m) {
  if (!m || typeof m !== 'object' || !net) return;
  let p = net.peers.get(pid);
  if (m.t === 'hello') {
    if (m.ver !== VERSION) { NET.send(pid, { t: 'reject', why: `Version mismatch: host has ${VERSION}, you have ${m.ver}. Reload the page.` }); NET.kick(pid); return; }
    if (net.peers.size + 1 >= MAXP) { NET.send(pid, { t: 'reject', why: 'The room is full (10 players).' }); NET.kick(pid); return; }
    const team = teamCount('T') <= teamCount('CT') ? 'T' : 'CT';
    p = { pid, name: cleanName(m.name), team, skins: cleanSkins(m.skins), ping: 0, actor: null }; net.peers.set(pid, p);
    NET.send(pid, { t: 'welcome', you: pid });
    if (net.started) hostJoinMid(p);
    lobbyBroadcast(); return;
  }
  if (!p) return;
  const a = p.actor;
  switch (m.t) {
    case 'team': if (!net.started && (m.team === 'T' || m.team === 'CT')) { p.team = m.team; lobbyBroadcast(); } break;
    case 'in': if (a && typeof m.yaw === 'number') { a.inp = { f: !!m.f, b: !!m.b, l: !!m.l, r: !!m.r, j: !!m.j, c: !!m.c, w: !!m.w, e: !!m.e, sc: !!m.sc, yaw: +m.yaw || 0, pitch: Math.max(-1.6, Math.min(1.6, +m.pitch || 0)), slot: m.slot }; a.lastSeq = m.seq | 0; } break;
    case 'fire': hostFire(a, m); break;
    case 'buy': if (a) buyFor(a, String(m.k)); break;
    case 'rl': if (a) reload(a); break;
    case 'drop': if (a) dropFor(a); break;
    case 'ping': NET.send(pid, { t: 'pong', ts: m.ts }); p.ping = Math.max(0, Math.min(999, +m.rtt || 0)); if (a) a.ping = p.ping; break;
  }
}
// a friend joins while a match runs: they take over a bot on the smaller human side
function hostJoinMid(p) {
  const hum = (t) => actors.filter((a) => a.human && a.team === t).length;
  const t = hum('T') <= hum('CT') ? 'T' : 'CT';
  const bot = actors.find((a) => !a.human && a.team === t) || actors.find((a) => !a.human);
  if (!bot) { NET.send(p.pid, { t: 'reject', why: 'No free slot' }); NET.kick(p.pid); net.peers.delete(p.pid); return; }
  bot.human = true; bot.remote = p.pid; bot.name = p.name; bot.skins = p.skins; bot.aimT = 1; bot.target = null; bot.path = null; bot.inp = null; p.team = bot.team; p.actor = bot;
  ART.setBotSkins(bot.mesh, bot.skins);
  if (MODE === 'bomb' && bot.alive) { kill(bot, null, 'skull', false); bot.deaths--; } // they spawn next round
  NET.send(p.pid, { t: 'start', cfg: net.cfg, roster: rosterOf(), you: bot.id });
  NET.broadcast({ t: 'roster', roster: rosterOf() });
  bc('c', `${p.name} joined`, 'took over a bot slot');
}
function hostPeerClosed(pid) {
  if (!net || net.role !== 'host') return; const p = net.peers.get(pid); if (!p) return; net.peers.delete(pid);
  const a = p.actor;
  if (a && net.started) { // a bot takes over their player
    a.human = false; a.remote = null; a.name = p.name + ' (bot)'; a.persona = 'Support'; a.role = 'Support'; a.aimT = 0; initBotAI(a); a.delay = 0.5; a.hold = pick(['A', 'B']); a.route = [];
    NET.broadcast({ t: 'roster', roster: rosterOf() }); bc('c', `${p.name} left`, 'a bot took their place');
  }
  lobbyBroadcast();
}
function mpStart() {
  if (!net || net.role !== 'host' || net.started) return;
  net.started = true; myTeam = net.myTeam; diff = net.cfg.diff; settings.map = net.cfg.map; useMap(net.cfg.map);
  const humans = [...net.peers.values()].map((p) => ({ pid: p.pid, name: p.name, team: p.team, skins: p.skins, ref: p }));
  setupMatch(humans, { mode: net.cfg.mode, len: net.cfg.len });
  for (const h of humans) h.ref.actor = h.actor;
  for (const p of net.peers.values()) NET.send(p.pid, { t: 'start', cfg: net.cfg, roster: rosterOf(), you: p.actor.id });
  lobbyBroadcast(); enterGame();
}
const flagsOf = (a) => (a.alive ? 1 : 0) | (a.ducked ? 2 : 0) | (a.onGround ? 4 : 0) | (a.reloadT > 0 ? 8 : 0) | (bomb && bomb.carrier === a ? 16 : 0) | (a.defuseT > 0 ? 32 : 0) | (a.plantT > 0 ? 64 : 0) | (a.inp && a.inp.sc ? 128 : 0);
const BOMBS = ['none', 'carried', 'dropped', 'planted', 'defused', 'exploded'];
function netHostTick(dt) {
  net.snapT += dt; if (net.snapT < SNAP_DT) return; net.snapT = 0;
  net.pingT = (net.pingT || 0) + SNAP_DT; const sendPing = net.pingT > 1; if (sendPing) net.pingT = 0;
  const A = actors.map((a) => { const w = wpn(a); return [a.id, a.team === 'T' ? 0 : 1, r2(a.pos.x), r2(a.pos.y), r2(a.pos.z), r2(a.yaw), r2(a.pitch), r2(a.vel.x), r2(a.vel.y), r2(a.vel.z), flagsOf(a), Math.max(0, a.hp), WIDS.indexOf(w), a.kills, a.deaths, W[w] && W[w].reload && a.reloadT > 0 ? r2(1 - a.reloadT / W[w].reload) : 0, a.hs || 0]; });
  const base = { t: 's', n: performance.now() / 1000, st: state, sT: r2(stateT), rt: r2(roundTime), sc: [score.T, score.CT], rn: roundNo, mt: matchTarget, mode: MODE,
    b: bomb ? [BOMBS.indexOf(bomb.state), r2(bomb.pos.x), r2(bomb.pos.y), r2(bomb.pos.z), r2(bomb.timer), bomb.carrier ? bomb.carrier.id : 0, bomb.site || ''] : null,
    a: A, nd: nades.map((n) => [r2(n.p.x), r2(n.p.y), r2(n.p.z)]), e: evQ };
  if (sendPing) base.pg = actors.filter((a) => a.human).map((a) => [a.id, a.isPlayer ? 0 : a.ping | 0]);
  for (const p of net.peers.values()) {
    const a = p.actor; const m = Object.assign({}, base);
    if (a) { const w = wpn(a); m.me = { ack: a.lastSeq, money: a.money, armor: Math.round(a.armor), helmet: a.helmet, kit: a.kit, he: a.he, pri: a.primary, sec: a.secondary, cur: a.cur, ammo: a.ammo[w] ? [a.ammo[w].mag, a.ammo[w].res] : null, wid: w, plant: r2(a.plantT), defuse: r2(a.defuseT) }; }
    const own = evTo.get(p.pid); if (own) m.e2 = own;
    NET.send(p.pid, m);
  }
  evQ = []; evTo.clear();
}
// ---- client
async function mpJoin(code) {
  code = NET ? NET.cleanCode(code) : ''; if (!code) return mpStatus('Type the room code first', true);
  if (!NET) return mpStatus('Networking failed to load', true);
  mpStatus('Connecting to ' + code + '...');
  try {
    const hostPid = await NET.join(code, { msg: clientMsg, close: () => clientLost('The host left the game. The match has ended.'), error: (e) => mpStatus('Network error: ' + (e && e.type || e), true) });
    net = { role: 'client', code, hostPid, players: [], cfg: null, started: false, myPid: NET.id, snaps: [], hist: new Map(), seq: 0, inT: 0, pingT: 0, rtt: 0, offset: null, lastFire: -9, lastIn: '' };
    NET.toHost({ t: 'hello', name: settings.name, skins: Object.assign({}, equippedSkins), ver: VERSION });
    renderMp(); mpStatus('Connected. Waiting for the host...');
  } catch (e) { mpStatus(String(e && e.message || e), true); }
}
function clientLost(msg) {
  if (!net || net.role !== 'client') return; const wasGame = state !== 'menu';
  net = null; NET.leave(); if (wasGame) toMenu(); openSub('mp'); renderMp(); mpStatus(msg, true); center('', '');
}
function clientMsg(pid, m) {
  if (!m || typeof m !== 'object' || !net) return;
  switch (m.t) {
    case 'welcome': net.myPid = m.you; break;
    case 'reject': { const w = m.why; net = null; NET.leave(); renderMp(); mpStatus(w, true); break; }
    case 'lobby': net.players = m.players || []; net.cfg = m.cfg; if (m.cfg && m.cfg.map && state === 'menu') setMapChoice(m.cfg.map);
      if (net.started && !m.started) { net.started = false; if (state !== 'menu') { toMenu(); openSub('mp'); } }
      if (panelOpen('mp')) renderMp(); break;
    case 'start': clientStart(m); break;
    case 'roster': clientRoster(m.roster); break;
    case 's': applySnap(m); break;
    case 'pong': net.rtt = (performance.now() - m.ts); break;
  }
}
function clientRoster(roster) {
  const keep = new Map(actors.map((a) => [a.id, a]));
  const next = [];
  for (const r of roster) {
    let a = keep.get(r.id);
    if (!a) { a = newActor(r.team, r.name, r.id === net.myId, { id: r.id, human: !r.bot, skins: r.skins }); a.puppet = a.id !== net.myId; a.buf = []; giveWeapon(a, a.secondary); }
    a.name = r.name; a.human = !r.bot; a.aimT = a.human ? 1 : 0;
    if (a.mesh && r.skins && JSON.stringify(r.skins) !== JSON.stringify(a.skins || {})) { a.skins = r.skins; ART.setBotSkins(a.mesh, r.skins); }
    keep.delete(r.id); next.push(a);
  }
  for (const a of keep.values()) if (a.mesh) ART.removeBot(a.mesh);
  actors = next; player = actors.find((a) => a.id === net.myId) || player;
}
function clientStart(m) {
  net.started = true; net.cfg = m.cfg; net.myId = m.you; net.snaps = []; net.offset = null; net.hist.clear();
  useMap(m.cfg.map); MODE = m.cfg.mode === 'dm' ? 'dm' : 'bomb'; matchLenMin = m.cfg.len; matchTarget = MODE === 'dm' ? m.cfg.len * 5 : m.cfg.len;
  actors.forEach((a) => a.mesh && ART.removeBot(a.mesh)); actors = []; player = null;
  clientRoster(m.roster);
  matchStats = { kills: 0, hs: 0, plants: 0, defuses: 0, roundsWon: 0, wk: {} }; matchOver = false;
  bomb = { state: 'none', carrier: null, pos: new THREE.Vector3(), timer: 0, mesh: bomb ? bomb.mesh : null, beepT: 0 };
  state = 'freeze'; score = { T: 0, CT: 0 };
  enterGame();
}
function applySnap(m) {
  if (!net.started || !player) return;
  const lt = performance.now() / 1000, off = m.n - lt;
  net.offset = net.offset == null ? off : Math.max(off, net.offset - 0.02);
  state = m.st; stateT = m.sT; roundTime = m.rt; score.T = m.sc[0]; score.CT = m.sc[1]; roundNo = m.rn; matchTarget = m.mt; MODE = m.mode;
  if (m.b) { const st = BOMBS[m.b[0]]; bomb.state = st; bomb.pos.set(m.b[1], m.b[2], m.b[3]); bomb.timer = m.b[4]; bomb.carrier = m.b[5] ? byId(m.b[5]) : null; bomb.site = m.b[6];
    if (!bomb.mesh && (st === 'dropped' || st === 'planted')) bomb.mesh = ART.makeBomb(); if (bomb.mesh) { bomb.mesh.visible = st === 'dropped' || st === 'planted'; bomb.mesh.position.copy(bomb.pos); } }
  for (const e of m.a) {
    const a = byId(e[0]); if (!a) continue;
    const team = e[1] ? 'CT' : 'T', fl = e[10], alive = !!(fl & 1);
    if (a.team !== team) { a.team = team; if (a.mesh) { ART.removeBot(a.mesh); a.mesh = ART.makeBot(team); if (a.skins) ART.setBotSkins(a.mesh, a.skins); } if (a === player) myTeam = team; }
    if (!a.alive && alive) { // spawned (new round or respawn)
      a.spawnT = now; if (a.mesh) { ART.resetBot(a.mesh); if (a.skins) ART.setBotSkins(a.mesh, a.skins); } a.buf = [];
      if (a === player) { a.pos.set(e[2], e[3], e[4]); a.prevPos.copy(a.pos); a.vel.set(0, 0, 0); a.yaw = e[5]; a.pitch = 0; recoilPitch = recoilYaw = 0; a.reloadT = 0; ART.vmDraw(); net.hist.clear(); }
    }
    if (a.alive && !alive && a.mesh && !a.mesh.userData.dead) ART.killBot(a.mesh, 0, false);
    a.alive = alive; a.hp = e[11]; a.kills = e[13]; a.deaths = e[14]; a.hs = e[16];
    if (a === player) continue;
    const wid = WIDS[e[12]] || 'knife';
    if (wid === 'knife' || wid === 'he') a.cur = wid; else { a.cur = 'primary'; a.primary = wid; }
    a.ducked = !!(fl & 2); a.onGround = !!(fl & 4); a.eyeH = a.ducked ? DUCK_EYE : STAND_EYE; a.flags = fl;
    a.reloadFrac = fl & 8 ? e[15] : -1;
    a.buf.push({ t: m.n, x: e[2], y: e[3], z: e[4], yaw: e[5], pitch: e[6], vx: e[7], vy: e[8], vz: e[9] }); if (a.buf.length > 30) a.buf.shift();
    if (!a.pos.lengthSq() || a.buf.length === 1) a.pos.set(e[2], e[3], e[4]);
  }
  // own private state + reconciliation
  const me = m.me, pe = m.a.find((e) => e[0] === player.id);
  if (me) {
    player.money = me.money; player.armor = me.armor; player.helmet = me.helmet; player.kit = me.kit; player.he = me.he; player.plantT = me.plant; player.defuseT = me.defuse;
    if (me.pri !== player.primary) { player.primary = me.pri; if (me.pri) { player.ammo[me.pri] = player.ammo[me.pri] || { mag: W[me.pri].mag, res: W[me.pri].res }; player.cur = 'primary'; ART.vmDraw(); } else if (player.cur === 'primary') player.cur = 'secondary'; }
    if (me.sec !== player.secondary) { player.secondary = me.sec; player.ammo[me.sec] = player.ammo[me.sec] || { mag: W[me.sec].mag, res: W[me.sec].res }; }
    if (me.ammo && me.wid === wpn(player) && now - net.lastFire > 0.4 && player.reloadT <= 0) player.ammo[me.wid] = { mag: me.ammo[0], res: me.ammo[1] };
    const h = net.hist.get(me.ack);
    if (pe && player.alive && h) {
      const ex = pe[2] - h.x, ey = pe[3] - h.y, ez = pe[4] - h.z, err = Math.hypot(ex, ey, ez), still = Math.hypot(player.vel.x, player.vel.z) < 0.3;
      if (err > 2.5) { player.pos.set(pe[2], pe[3], pe[4]); player.prevPos.copy(player.pos); player.vel.set(pe[7], pe[8], pe[9]); net.hist.clear(); net.snaps++; }
      else if (err > 0.5 || (still && err > 0.08)) { const k = still ? 0.5 : 0.25; player.pos.x += ex * k; player.pos.y += ey * k * 0.5; player.pos.z += ez * k; }
      for (const s of [...net.hist.keys()]) if (s <= me.ack) net.hist.delete(s);
    }
  }
  if (m.pg) for (const [id, pg] of m.pg) { const a = byId(id); if (a) a.ping = pg; }
  // nades
  while (netNades.length < m.nd.length) netNades.push(ART.makeNade()); while (netNades.length > m.nd.length) ART.removeObj(netNades.pop());
  m.nd.forEach((p, i) => netNades[i].position.set(p[0], p[1], p[2]));
  for (const ev of m.e || []) { const h = EV[ev[0]]; if (h) try { h(...ev.slice(1)); } catch (x) { console.error(x); } }
  for (const ev of m.e2 || []) { const h = EV[ev[0]]; if (h) try { h(...ev.slice(1)); } catch (x) { console.error(x); } }
}
function clientFrame(dt) {
  let lr = { landed: false, fallV: 0 };
  if (player.alive) {
    const inp = localInput();
    lr = humanTick(player, paused ? IDLE_IN_FOR(player) : inp, dt, 'predict');
    if (mouseDown && !paused && state !== 'freeze' && $('buy').style.display !== 'block') { const id = wpn(player); if (id === 'he' || id === 'knife' || (W[id] && W[id].semi)) { playerFire(); mouseDown = false; } else playerFire(); }
    // send inputs ~30/s, and at once when a key changes
    net.inT += dt; const sig = [inp.f, inp.b, inp.l, inp.r, inp.j, inp.c, inp.w, inp.e, inp.sc, inp.slot].join();
    if (net.inT >= INPUT_DT || sig !== net.lastIn) { net.inT = 0; net.lastIn = sig; const seq = ++net.seq; net.hist.set(seq, player.pos.clone()); if (net.hist.size > 120) net.hist.delete(net.hist.keys().next().value);
      const q = paused ? IDLE_IN_FOR(player) : inp; NET.toHost({ t: 'in', seq, f: q.f, b: q.b, l: q.l, r: q.r, j: q.j, c: q.c, w: q.w, e: q.e, sc: q.sc, yaw: r2(player.yaw * 50) / 50, pitch: r2(player.pitch * 50) / 50, slot: player.cur }); }
    // hints and the plant/defuse bar (the host decides; we only show it)
    if (MODE === 'bomb') {
      if (bomb.carrier === player) { const site = inSite(player.pos); if (site && state === 'live') hint(`Hold E to plant at ${site}`, 0.2); }
      else if (player.team === 'CT' && bomb.state === 'planted' && d2(player.pos, bomb.pos) < 2.2) hint(`Hold E to defuse${player.kit ? ' (kit: 5s)' : ' (10s)'}`, 0.2);
      const prog = player.plantT > 0 ? player.plantT / 3.2 : player.defuseT > 0 ? player.defuseT / (player.kit ? 5 : 10) : 0;
      $('prog').style.display = prog > 0 ? 'block' : 'none'; $('prog').firstChild.style.width = Math.min(100, prog * 100) + '%';
    }
  } else $('prog').style.display = 'none';
  // everyone else: drawn 100 ms in the past, between two snapshots
  const rt = performance.now() / 1000 + (net.offset || 0) - INTERP;
  for (const a of actors) {
    if (a === player || !a.buf) continue;
    const b = a.buf; let i = b.length - 1; while (i > 0 && b[i - 1].t > rt) i--;
    const s1 = b[i], s0 = b[Math.max(0, i - 1)];
    if (s1) { const k = s1.t > s0.t ? Math.max(0, Math.min(1.2, (rt - s0.t) / (s1.t - s0.t))) : 1;
      a.pos.set(s0.x + (s1.x - s0.x) * k, s0.y + (s1.y - s0.y) * k, s0.z + (s1.z - s0.z) * k); a.yaw = s0.yaw + wrapA(s1.yaw - s0.yaw) * k; a.pitch = s0.pitch + (s1.pitch - s0.pitch) * k; a.vel.set(s1.vx, s1.vy, s1.vz); }
    if (a.reloadFrac >= 0 && W[wpn(a)] && W[wpn(a)].reload) { const R = W[wpn(a)].reload, nt = (1 - a.reloadFrac) * R; if (a.reloadT <= 0 || Math.abs(nt - a.reloadT) > 0.3) a.reloadT = nt; weaponTick(a, dt, true); } else a.reloadT = 0;
    const sp = Math.hypot(a.vel.x, a.vel.z); a.stepT = (a.stepT || 0) - dt;
    if (a.alive && a.onGround && sp > 3.3 && !a.ducked && a.stepT <= 0) { a.stepT = 0.37; if (d2(a.pos, player.pos) < 35) AU.step(surfaceAt(a.pos), a.pos.clone().setY(a.pos.y + 0.1), a.team !== player.team ? 0.85 : 0.5); }
    if (a.alive && a.flags & 96) { a.keyT = (a.keyT || 0) - dt; if (a.keyT <= 0) { a.keyT = a.flags & 64 ? 0.42 : 0.5; a.flags & 64 ? AU.plantKey(Math.floor(Math.random() * 7), a.pos) : AU.defuseTick(a.pos); } }
    if (a.mesh) ART.poseBot(a.mesh, a, dt);
    if (player.alive && a.team !== player.team && now - (a.lastSpotCheck || 0) > 0.25) { a.lastSpotCheck = now; if (los(eye(player), eye(a))) a.spottedT = now; }
  }
  if (bomb.state === 'planted' && state === 'live') { bomb.timer -= dt; bomb.beepT -= dt; if (bomb.beepT <= 0) { bomb.beepT = Math.max(0.12, bomb.timer / 35); AU.beep(bomb.pos); if (bomb.mesh) ART.bombBlink(bomb.mesh); } }
  presentFrame(dt, lr);
}
// pings + housekeeping for both roles (runs every frame, also in the menu/lobby)
function netPump(dt) {
  if (net.role === 'client') { net.pingT += dt; if (net.pingT > 1) { net.pingT = 0; NET.toHost({ t: 'ping', ts: performance.now(), rtt: net.rtt | 0 }); } }
  else if (!net.started) { net.lobbyT += dt; if (net.lobbyT > 1) { net.lobbyT = 0; lobbyBroadcast(); } }
}
function mpLeave(msg) {
  if (!net) return;
  if (net.role === 'host') NET.broadcast({ t: 'lobby', players: [], cfg: net.cfg, started: false, closed: true });
  net = null; setTimeout(() => NET && NET.leave(), 150);
  if (msg) center(msg, '');
}
addEventListener('beforeunload', () => { if (net) mpLeave(); });
// a ?join=CODE link opens the multiplayer screen and connects straight away
{ const j = new URLSearchParams(location.search).get('join'); if (j && NET) { pendingJoin = NET.cleanCode(j); setTimeout(() => { openSub('mp'); mpJoin(pendingJoin); }, 300); } }
renderLevelBar();
requestAnimationFrame(loop);
})();
