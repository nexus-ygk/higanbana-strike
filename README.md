# Higanbana Strike

**Play it online: https://nexus-ygk.github.io/higanbana-strike/**

Higanbana Strike: a Counter-Strike: Source style browser FPS by w8eyzzz, with a PS2-era look. Bomb defusal or deathmatch against bots or with friends online (peer-to-peer, up to 10 players) on nine maps, a 10-mission story campaign, and a career mode that starts you with a cheap pistol. 36 guns with attachments, grenades, lean and aim down sights, 20 operators plus an operator creator whose body stats change how you move. Source-style bhop and air strafing, a buy menu, levels 1-40 with reward skins, daily and weekly challenges, weapon cases, skins with float and pattern, and a market for fake credits.

## Play / download
- **Online:** open the link above in Chrome, Edge or Firefox (needs WebGL). Click the game to capture the mouse.
- **Offline copy:** go to [Releases](https://github.com/nexus-ygk/higanbana-strike/releases), download the **higanbana-strike-site-vX.Y.Z.zip** asset (or Source code zip) from the latest release, unzip it and serve the folder (for example `python3 -m http.server` then open http://localhost:8000). The first load needs internet once for three.js from unpkg.

Plain static files: `index.html`, `audio.js`, `progress.js`, `net.js`, `skins.js`, `arsenal.js`, `operators.js`, `story.js`, `career.js`, `art.js`, `core.js`, `maps.js`, `game.js` (three.js r159 from unpkg, no build step; PeerJS 1.5.4 from unpkg is loaded only when you go online). All art and sound are procedural (canvas textures, code-built models, WebAudio synthesis; no image or audio files). Changes per version are in [CHANGELOG.md](CHANGELOG.md). Run the data tests with `node tests/run.js`.

## Controls
Every key below can be remapped under **Controls** (click an action, press a key; Esc cancels, Delete unbinds). These are the defaults.

| Key | Action |
|---|---|
| W A S D | Move |
| Mouse | Aim · left-click fire · right-click aim down sights, or scope on snipers (hold or toggle in Settings) |
| Space / mouse wheel | Jump (hold Space to auto-bhop) |
| Shift | Walk (silent) |
| V | Sprint (uses stamina; fitness and carried weight decide how long) |
| Z / X | Lean left / right |
| Ctrl / C | Crouch (crouch in the air to jump higher onto boxes and cars) |
| R | Reload |
| 1 / 2 / 3 / 4, Q | Primary / pistol / melee / grenade (press 4 again to cycle HE, flash, smoke, molotov), last weapon |
| T, then 1-5 | Emote: wave, salute, bow, cheer, taunt |
| F | Inspect: shows the skin's wear, float and seed (scopes the AWP / SG 553 when the mouse can't be captured) |
| B | Buy menu (in spawn, during buy time; in Deathmatch in the first 12 s after you spawn). 1-9 and 0 buy guns and armor, - buys an HE grenade, = a defuse kit |
| N / M | Quick buy: rebuy last round / auto-buy the best rifle, armour, kit and grenades you can afford (no menu needed) |
| E (hold) | Plant / defuse the bomb |
| G | Drop the bomb (if you carry it), else your primary |
| Tab | Scoreboard (shows your teammates' bot roles) |
| Esc | Pause (Settings, Controls, Inventory, Shop, Market, Stats) |
| Arrow keys | Look, when the mouse can't be captured (or hold right-click and drag) |
| Enter | Play (main menu) |

**Feel (v4.1):** the game simulates at a fixed 64 ticks and draws between ticks. Counter-strafe (tap the opposite key) to stop dead; the first shot after you stop goes where the crosshair is. Raw mouse input is on by default (Settings).

## Modes
- **Bomb Defusal**: 5v5 rounds. Ts plant the bomb at A or B, CTs stop them or defuse it. Buy each round, halftime side swap, first to 5 or 8 rounds.
- **Deathmatch** (team deathmatch): respawn 2.5 s after you die, at a spot away from enemies, with 1.5 s of spawn protection. Guns are free for 12 s after each spawn (press B) and your last pick comes back next life. First team to 25 / 40 kills, or the most kills after 5 / 8 minutes.

- **Story campaign** and **Career**: see below.

## Story campaign: Red Autumn
An original story in 3 chapters and 10 missions, each opened by an in-engine briefing cutscene (Space skips). Three difficulties: Recruit (double health that slowly comes back, enemies take turns and miss a lot), Operator, Veteran. Missions save checkpoints.

| Chapter | Mission | Map | Objective |
|---|---|---|---|
| 1 Red Lilies | Akamachi Morning | de_akamachi | Hostage rescue |
| | Ofisu Lockdown | de_ofisu | Defuse under time |
| | Last Train | de_tetsudo | Hold position |
| | The Viper | de_higanbana | Elite squad and boss |
| 2 Iron Harbour | Kurogane Night | de_kurogane (at night) | Stealth infiltration |
| | Dustline Convoy | de_dustline | Escort |
| | Minato Hostages | de_minato | Hostage rescue |
| 3 White Shrine | Mirador Palace | de_mirador | Defuse under time |
| | Mountain Road | de_yamadera | Hold position |
| | Thunder at Yamadera | de_yamadera | Boss fight |

## Career mode
You start with a Glock-18, a knife, no armour, 150 credits and an unfit body. Win matches to earn credits and climb four leagues: Back-Alley Scraps (small deathmatches), Local League, Regional Circuit and the Pro Tour (5v5 bomb defusal). Spend credits at the armory on guns, attachments, armour, helmets and grenades; train (cardio, shooting range, bulk up, cut weight); heal injuries, which carry over between matches until treated. Permadeath is optional.

**Career credits are an in-game currency only. There is no real money anywhere: credits can't be bought, and nothing is ever cashed out.**

## Operators and body stats
- **20 operators** in 4 factions. T: Akatsuki-kai (Goro "Oyabun", Ryu, Kaede, Tetsu, Mamushi) and Kurogane Ronin (Daisuke "Iron", Mika, Brand, Shinji, Old Wolf). CT: SAT Higanbana Unit (Captain Aoki, Rin, Kenji, Haruto, Doc Yuna) and Kitsune Recon (Sora, Nagi, Ghost Taro, Akemi, Bear).
- **Operator creator** (main menu > Operators): frame, build, skin tone, face, hair, beard, scars, gear per slot, colours and insignia. Some cosmetics unlock by playing (levels, story chapters, career leagues), never by paying.
- **Body stats**: height, weight and the weight of your gear (guns, armour, attachments) change move speed, jump height, sprint and fall damage. Fitness sets sprint length, weapon sway and recoil recovery. The creator shows a character sheet with the numbers. In the classic modes the effect is scaled toward neutral so matches stay fair; Career and Story use it fully.

## PS2 look
On by default: the 3D view renders at 480 lines and is scaled up with a light dither, textures are low-res and nearest-filtered, and models are low-poly with vertex colours. Settings has separate switches for 480 lines, dither / 15-bit colour, PS2 textures and shadows.

## Multiplayer (peer-to-peer)
1. Main menu > **Multiplayer**. Type your name.
2. **Host a game**. You get a room code (like `QNEX8`) and an invite link (`https://nexus-ygk.github.io/higanbana-strike/?join=QNEX8`). Send either to your friends.
3. Friends open the link (it connects on its own) or press Multiplayer, type the code and press **Join**.
4. Everyone picks a team. The host picks the map, mode, length and bot difficulty, then presses **Start match**. Bots fill the empty slots (10 players max).
- The host's browser runs the match (bots, hits, rounds) and sends updates about 20 times a second. Your own movement is predicted on your screen, other players are drawn slightly behind real time so they move smoothly.
- Names, pings (Tab scoreboard and lobby), every player's equipped skins, operator look, weapon attachments, melee weapon and emotes show for everyone.
- Friends can join a match that is already running: they take over a bot (in Bomb Defusal they spawn next round). If a friend leaves, a bot takes over. If the host leaves, the match ends for everyone with a message.
- **How it connects, honestly:** it uses the free public PeerJS broker (0.peerjs.com) to introduce the browsers, then a direct WebRTC connection between them. There is no game server and no TURN relay of our own (PeerJS's default public STUN/TURN servers are used, best-effort). Some strict networks and NATs (some school, office or mobile networks) block direct connections, and joining can fail there. Everyone needs the same game version (reload the page if the host updated).

## Levels, rewards and challenges
- Finishing a match gives XP: 100 for finishing, +150 for a win, +15 per round won, +15 per kill (12 in Deathmatch), +10 per headshot kill, +40 per plant, +50 per defuse, +75 for MVP. Quitting early gives nothing.
- **Levels 1-40.** Your level badge and XP bar are in the main menu; click it (or Rewards) to open the reward track and claim rewards: credits every level, a free case every 3rd level, and an exclusive **Level Reward** skin every 5th level (Glock-18 Ember Ribbon at 5, MP9 Paper Cranes at 10, USP-S Ukiyo Wave at 15, MAC-10 Kintsugi at 20, SG 553 Neon Torii at 25, Desert Eagle Oni Lacquer at 30, AK-47 Moonlit Lily at 35, Higanbana Crown knife at 40). Level Reward skins never drop from cases; they get a float and pattern seed like any other item.
- **Challenges:** 3 daily and 3 weekly ones (for example "Get 10 headshot kills", "Get 8 kills with SMGs", "Finish 2 online matches") give extra XP when you finish them.
- Saved in your browser (localStorage) with your inventory. Older saves keep all items and credits and start at level 1.

## Maps (pick one in the main menu)
Nine maps. Every map has A and B bomb sites, T and CT spawns with buy zones, props with collision, several height levels the bots use too, and (since v4.0) its own fog and light. In v2.1 each map got walk-under decks (catwalks and balconies with space beneath), stacked crates you can climb and half walls, so there are more angles to clear.

| Map | Theme | Height and cover |
|---|---|---|
| de_higanbana | the original lily courtyards | A balcony deck (2.4 m, walk under it), B ledge (1.2 m) with a deck above, stacked crates and half walls on both sites, cars in mid and T spawn |
| de_dustline | desert: long doors, catwalk, tunnels | A sniper catwalk deck (2.4 m), B ledge (1.6 m) with a deck above (2.8 m), stacked crates, half walls, a car on long A, a container outside long |
| de_mirador | market town: palace, window, apartments | raised A corner (1.6 m), palace balcony deck over A (2.4 m, stairs), B ledge with a deck above, stacked crates, half walls, a car in mid |
| de_kurogane | docks warehouse (A) and container yard (B) | warehouse catwalk decks (2.4 m, walk under them), container stacks with a crate climb route, loading dock, trucks, forklift, shelves, pillars |
| de_akamachi | red spider lily town | shrine courtyard on stone terraces (A), hump bridge in mid, market balcony deck over B, torii gates, lanterns, crates and half walls on the terraces |
| de_ofisu | office block under a 6 m ceiling | atrium mezzanine deck (2.8 m, walk under it), raised conference stage (A), storage crates and partitions, desks, cubicles, a parking level at T spawn |
| de_tetsudo (v3.0) | rail yard | A station platform (1.2 m) beside a freight train you can climb onto from stacked crates, B depot with a walk-under signal-box deck, 2.8 m footbridge over mid, raised hump on long A, loading dock in T spawn |
| de_yamadera (v4.0) | mountain temple | raised shrine terrace on A with two ramps, bell tower, torii gates, wooden stairs |
| de_minato (v4.0) | harbour at dusk | container yard on A with a dockmaster's office deck, raised quay on B, warehouse catwalk deck in mid, pier, a truck and a forklift |

## Bots
- **Difficulty:** Easy, Normal, Hard (default) and Expert. v2.0 Normal is about as strong as v1.4 Hard; every tier is harder than before. Difficulty sets reaction time, aim spread and how fast aim settles, headshot rate, turn speed and which tactics a bot uses. Bot guns still deal 7% less damage than yours.
- **Roles / personalities** (one each per team, rest Support): **Rusher** (enters the site first, runs and bunny hops, rarely stops), **Anchor** (holds one site and won't leave it before the plant; on T it guards the bomb), **Lurker** (slow flank of the other site on T; an off-angle, often a high spot, on CT), **Support** (trades the entry and throws an HE into the site on T; the first to rotate on CT).
- **Tactics:** pre-aim the doorway or corner enemies will come through (and react faster when you walk into it), peek and jiggle-peek, counter-strafe between bursts on Hard+, crouch-spray at range, back off to cover to reload or when hurt (Normal+), turn and move toward footsteps and gunfire, call out a site when they see you or the bomb (rotators run to it, the other site's anchor stays), hold post-plant angles, delay the plant while the site is still contested, and clear the site before defusing unless time is short.
- **v4.1 human aim:** bots flick onto a new target with a human over- or undershoot and then settle, at a capped turn speed (no snaps); recoil control, reaction and settle time scale with difficulty.
- **v4.1 utility and lean:** bots smoke, flash, molotov and frag with real throws (site executes, retakes, sounds of a push, the defuse, retreating), and hold or peek angles leaning out from cover.
- **v4.1 memory and teamwork:** they remember where they last saw or heard each enemy and pre-aim it, check corners on the way, follow their entry fragger to trade, swing to trade a teammate's death, save and force-buy as a team, and your bot teammates call out on the radio.
- **Navigation:** each map builds a 1 m waypoint graph from its collision when it loads, on two layers (on top of decks and under them), so bots path over every height level with A*. They jump onto boxes and ledges up to 1.3 m and hop, re-path or side-step when something blocks them.

## Cases, skins, market and credits (fake currency)
- **Credits** are earned at the end of every finished match: win 100 / loss 40, +10 per round won, +5 per kill, +3 per headshot kill, +15 per bomb plant, +20 per defuse, +50 if you are MVP. You start with 500. Quitting a match early earns nothing.
- **Shop:** four cases (Higanbana Case 250, Kurogane Rifle Case 350, Sidearm Case 150, Tetsudo Case 300 - new in v3.0 with the MAC-10, MP9 and SG 553). Free cases from the level track show an Open free button. Opening one plays a CS-style spinning reel and drops one item. Drop odds (shown in the shop): Consumer 42%, Industrial 26%, Mil-Spec 18%, Restricted 8.6%, Classified 3.6%, Covert 1.4%, ★ Rare Special knife 0.4%.
- **61 case items + 8 level rewards:** 56 weapon skins across all 13 guns plus 5 knife finishes in cases, all procedural patterns (camos, fades, hex grid, koi scales, torii lacquer, ruby marble, crimson threads, blood moon, higanbana bloom...).
- **Float, wear and pattern:** every item has its own float (0-1, inside a range per finish) and pattern seed (0-999). Wear: Factory New < 0.07, Minimal Wear < 0.15, Field-Tested < 0.38, Well-Worn < 0.45, Battle-Scarred above. Higher float means more scratches, fading and chipped paint on the gun. The seed moves the pattern; fades get a fade %, and a few seeds per finish are named rare patterns (Full Bloom, Golden Koi, Ruby Heart and others) that look different and are worth more.
- **Inventory:** every item is listed on its own with wear, float and seed; equip one per weapon. It shows on your first-person weapon, in the 3D preview and when you inspect (F). Bots carry finishes with their own float and seed.
- **Market:** quick sell an item at market price (minus a 5% fee), list it at your own price (sells in seconds near market, slower when you ask more, never above +12%), or buy from 24 bot listings that refresh daily. Prices depend on rarity, wear, float (low floats sell for more), rare patterns and a daily drift; each item shows a 14-day sparkline.
- Credits, inventory, market listings, stats and settings are saved in your browser (localStorage). If storage is blocked (for example in a sandboxed frame) they last until you close the page.
- **There is no real money anywhere in Higanbana Strike.** Credits are earned by playing only. Items can be sold for in-game credits only, on the in-game Market. Credits can't be bought or cashed out, and there's no trading with other players. Skins from older versions are kept; v2.0 items got a random float and seed once.

## Features
- Nine maps, Bomb Defusal or Deathmatch, offline with bots or online with friends, T or CT side, four bot difficulties with roles
- Story campaign (10 missions), Career mode, 20 operators and an operator creator with body stats, PS2 look
- Bomb plant and defuse, buy menu (pistols, SMG, shotgun, rifles, AWP, armor, HE, kit), money and loss bonus, halftime side swap
- Source movement: 100 Hz tick, bhop, air strafing, crouch jumps, speedometer
- Brighter v2.0 lighting (stronger sky fill, warmer sun, light haze, ACES tone mapping, sRGB, soft shadows) and procedural textures for concrete, brick, plaster, wood, metal, sand, asphalt and carpet
- Proportioned soldiers in team camo with plate carriers, packs, helmets and pads, walk/run/crouch/aim/death animation; detailed guns including distinct Galil and FAMAS
- Custom crosshair, hit markers, match length (first to 5 or 8) and career stats

## Weapons (36 guns)
- **Pistols:** Glock-18, USP-S, P250, Nambu-9, Five-SeveN, Tec-9, CZ75-Auto, Desert Eagle, R8 Revolver
- **SMGs:** MAC-10, MP9, MP7, UMP-45, MP5, PP-Bizon, P90
- **Shotguns:** Pump Shotgun, Sawed-Off, MAG-7, XM1014
- **Rifles:** Galil, FAMAS, G36C, Howa Type 89, AK-47, M4A1, SG 553, AUG, SCAR-H
- **Snipers:** SSG 08, Mk14 EBR, AWP, G3SG1
- **LMGs:** Negev, M249, PKM
- **Melee:** Knife, Tanto, Hatchet, Wakizashi, Kanabō. **Grenades:** HE, flashbang, smoke, molotov.
- **Attachments** (Loadout screen; what fits depends on the gun): sights (Red dot, Holographic, Prism 3x, Long scope 6x), muzzles (Suppressor, Compensator, Muzzle brake, Choke), grips (Vertical grip, Angled grip, Laser module, Bipod), magazines (Extended mag, Fast mag, Drum). Each changes real stats (aim speed, recoil, noise, damage falloff, magazine size, reload, weight).
- Every gun has its own damage, falloff, penetration, weight, reload and spray; the v3.0 guns keep their v3.0 numbers. Bullets go through wooden crates (up to 1.3 m) with less damage. Hits are counted by zone (head, torso, arms, legs) with armour.

## v4.1
A less clunky game and smarter bots: fixed 64-tick simulation with interpolated rendering, CS:GO-style counter-strafing and first-shot accuracy, raw mouse input, remappable keys, quick buy, shotgun shell reloads, crisper hit markers and camera shake, online client-side prediction with reconciliation; bots with human aim, memory, grenades, leaning, trading and team economy. Details in [CHANGELOG.md](CHANGELOG.md).

## v4.0
PS2 look, operators and the operator creator with body stats, 36 guns with attachments, four grenade types, lean and aim down sights, the Red Autumn story campaign, Career mode, de_yamadera and de_minato, emotes and online sync of operators, attachments and emotes. v3.0 saves carry over. Details in [CHANGELOG.md](CHANGELOG.md).

## v3.0
Multiplayer, levels and rewards, challenges, Deathmatch, de_tetsudo, MAC-10 / MP9 / SG 553, the Tetsudo Case, reworked animations and sound, grenade and prop physics, bullet penetration and more model detail. Details in [CHANGELOG.md](CHANGELOG.md).

## v2.1
Realistic soldier models, more height and angles on every map, float / wear / pattern seeds on skins, and a Market to sell and buy items for fake credits. Details in [CHANGELOG.md](CHANGELOG.md).

## v2.0
See [CHANGELOG.md](CHANGELOG.md) for the full list: six maps with height levels, smarter bots with roles and an Expert difficulty, credits + weapon cases + 43 skins, brighter lighting and new textures, better models.

## v1.4
- **Career stats**: a new **Stats** screen (main menu and pause menu) tracks matches, wins/losses, rounds, kills, deaths, K/D, headshot %, bombs planted/defused, most kills in a match and wins per map. Saved in your browser; a Reset button clears it.
- **Crosshair editor** in Settings: 6 colors, size, gap and an optional center dot (the gap still opens up while you move, jump and spray).
- **Hit markers**: a white X when your shot lands, red for headshots and kills (toggle in Settings).
- **Match length**: pick **First to 5** (halftime after 4 rounds) or **First to 8** (halftime after 7, as before) in the main menu or Settings.
- Fixes: keys no longer stay held after alt-tabbing (you used to keep running, spraying or planting); the game pauses when the tab is hidden in right-click-look mode; **G** with the bomb now drops only the bomb (it used to throw away your rifle too, which can't be picked back up); the scoreboard shows the map you're on instead of always "de_higanbana"; quitting to the menu clears a planted bomb, live grenades and the buy/progress bars from the menu backdrop.

## v1.3
- **Three maps, picked in the main menu** (saved in settings): **de_higanbana** (the original), and two new original layouts inspired by the clan's favourite classics. **de_dustline**: long A with long doors and a pit, short A up a catwalk from mid, mid doors, upper and lower tunnels into B, CT spawn between the sites. **de_mirador**: A ramp, palace and connector into A, top mid with a window room, short and apartments into B, market from CT spawn to B. All geometry is new and procedural (no copied assets). Every map has A/B bomb sites, T and CT spawns and buy zones, and a bot nav grid with its own waypoints and CT hold spots. Map data lives in the new `maps.js`; switching maps rebuilds the world in place.
- **Air control**: `sv_airaccelerate` raised from 12 to 100 (bhop-server feel). The 30 u/s air wishspeed cap stays, so speed still comes from strafing, not from holding W. Holding Space (auto-bhop) or the wheel jumps on the landing tick with no ground friction, so landings keep your speed. A/D plus turning the mouse the same way curves your velocity: a full 180° turn in the air takes about one second (2 jumps) at 180°/s while speeding up, and a hard flick reverses you inside a single jump. Crouched, walking and scoped air strafing now gain as fast as normal.
- **Hard bots are 10% less accurate**: Hard's aim error is 11.5% wider, so Hard bots land about 10% fewer of their shots than v1.2 Hard (measured ~28.0% → ~25.2% of shots on a standing armoured player at 8-40 m). Easy and Normal are unchanged.
- **Bot guns deal 7% less damage**: every bot weapon deals 93% of what the same weapon deals in your hands, after range falloff and armour, on every difficulty.
- **Random bots**: no fixed spawn order or routes. Every round each bot gets a different spot in its spawn, Ts pick a random style (execute, split or default), take random chokes/mid detours with random pauses, lurk at random spots and sometimes fake and rotate; CTs get a random setup (one per site, the rest anywhere), random hold spots, and reposition or rotate after random times.
- Settings key bumped to `hgb_strike_settings_v13` (adds the map); v1.2 and v1.1 settings are still read.

## v1.2
- **People, not boxes**: new smooth humanoid player/bot models built from capsules, spheres, cylinders and lathed shapes (rounded torso, neck, shoulders, elbows, gloved hands, thighs/shins, boots, vest with pouches). CTs wear a helmet with goggles; Ts wear a balaclava or a cap and shades. Team colors: CT navy/blue-grey, T tan/olive. Parts are merged and share one material per team, so a bot is about a dozen draw calls. Knees now bend the right way, and crouching folds the legs properly.
- **Smoother weapons**: every gun was rebuilt with beveled (extruded) receivers, round barrels, handguards and scopes, and curved magazines. Third-person guns, first-person viewmodels and the skin preview all use the same models. The viewmodel has padded gloves with fingers and tapered sleeves. Metal reflects a small procedural environment.
- **New weapon: Pump Shotgun** ($1200): 9 pellets, deadly up close, falls off hard past ~10 m.
- **Air strafing checked against Source**: air wishspeed capped at 30 u/s, `sv_airaccelerate` 12, no air friction, and no ground friction on a bhop landing. Player movement now runs on a fixed 100 Hz tick, so speed gains no longer depend on your frame rate, and the camera interpolates between ticks. Holding W in the air gains nothing; A/D plus turning the mouse the same way does. The speedometer shows the speed gained since takeoff (+N). A one-time tip appears on your first spawn.
- **More forgiving bots + Difficulty setting** (Easy / Normal / Hard, in the main menu and Settings, saved): a 250–450 ms reaction delay on Normal after first spotting you; aim error that starts wide and tightens over ~0.6 s of tracking; worse accuracy when they're moving or you are; headshots capped (~20% of hits on Normal); a capped turn speed (no instant 180° flicks). Bots now fire real bullets under the same spread, falloff and recoil rules as you. Hard is tuned to roughly the old v1.1 default.
- **Gun balance**: damage falls off with distance; headshots through a helmet use their own armor penetration. AK: 35 body, one-taps helmets only within ~17 m (helmetless almost anywhere). M4: a little less damage, more accurate, never one-taps a helmet. Pistols are weaker against armor. AWP: one-shots an armored body only within ~20 m. SMGs are accurate on the move but weak at range. Recoil follows a fixed pattern and resets when you pause or burst. Spread grows while moving and a lot while jumping.
- **Skins**: 12 original procedural finishes for guns plus 3 knife-only finishes, each with a rarity tier: Desert Camo, Arctic Digital, Carbon Fiber, Ocean Wave, Tiger Stripe Orange, Toxic Hazard, Sakura Pink, Neon Circuit, Redline Black, Midnight Galaxy, Gold Leaf and Higanbana Bloom; knife: Damascus Ember, Lily Fang and Obsidian Fade. Open **Skins** from the main menu or the pause menu to equip one finish per weapon, with a rotating 3D preview. Your equipped finishes show on your first-person weapon, are saved locally (and still work for the session if storage is blocked), and bots roll random finishes.
- Buy menu renumbered for the shotgun (0 = defuse kit). Settings moved to a v1.2 key; v1.1 settings are still read.

## v1.1
- Source-style bunny hopping: air strafing, hold Space or scroll wheel to jump on landing, speedometer
- Bots crouch, slow walk silently, hold angles, peek and lurk
- New textures, lighting and shadows, map dressing, weapon and player models, effects
- Settings (sensitivity, FOV, volume, auto-bhop, speedometer) and Controls screens
