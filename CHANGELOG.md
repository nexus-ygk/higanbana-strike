# Changelog

## v4.1.0 (2026-12-19)
Feel and bots: a less clunky game and smarter, more human bots.
### Changed: feel
- **Fixed 64-tick simulation with interpolated rendering.** Rounds, players, bots and grenades all step at a fixed 64 Hz (like a CS server); the camera and every character are drawn between the last two ticks, so motion is smooth at any frame rate and the game plays the same at 30, 60 or 144 fps.
- **Movement** uses CS:GO ground values (friction 5.2, stop speed 80, accelerate 5.5): counter-strafing (tap the opposite key) stops you in under 0.1 s, and the **first shot after you stop is accurate** (about 0.15x the gun's base spread). Air strafing, bhop and crouch-jumps work as before. You now stay on the ground walking down stairs (no more airborne spread or camera hop on each step), the camera eases up steps instead of popping, and you still step up and slide along walls.
- **Mouse:** raw input (pointer lock with OS acceleration off, where the browser supports it; on by default, switch in Settings), no smoothing, and the occasional huge jump some browsers send right after capture is ignored. A click on a semi-auto gun slightly early now fires as soon as the gun is ready instead of being lost.
- **Weapons:** recoil patterns are deterministic and recover after you stop firing (pattern maths moved to `core.js` and unit-tested); spread still grows with movement and air time. Draw time depends on the gun (pistols 0.3 s, rifles 0.45 s, snipers and LMGs ~0.65 s). Shotguns load shell by shell and firing interrupts the reload. Hit markers are bigger, and turn red on kills.
- **Camera shake:** a short spring kick when you're hit (your aim moves less than before), and smooth shake from blasts instead of random jitter. Viewmodel bob fades in and out instead of popping on stairs and landings.
- **Keybinds:** every action can be remapped (Controls screen: click an action, press a key; Esc cancels, Delete unbinds; a key already in use moves to the new action). Saved with your settings.
- **Quick buy:** N rebuys last round's purchases, M auto-buys the best rifle, armour, kit and grenades you can afford, without opening the buy menu. **Enter** starts a match from the main menu.
- **Online:** client-side prediction with reconciliation. Your client sends its movement as numbered fixed-tick commands; the host runs exactly those ticks and reports where you ended up; your client rewinds to that and replays the commands the host hasn't seen yet, smoothing any small difference over a few frames. Other players are still drawn 100 ms in the past, between snapshots.
- **Performance:** characters are posed once per rendered frame instead of once per simulation step, and the collision checks no longer allocate on every call.
### Changed: bots
- **Human aim:** on a new target a bot flicks with an over- or undershoot, then settles; its turn speed is capped, so it never snaps. Reaction time, flick error, settle time and recoil control all scale with difficulty, and Easy, Normal, Hard and Expert are now clearly apart (Expert settles a 70 degree flick in about 0.2 s, Easy takes about a second and often overshoots).
- **Moving and shooting:** bots counter-strafe to a stop before firing rifles, strafe between bursts on Hard and Expert, and run-and-gun with SMGs, pistols and shotguns up close.
- **Memory and hearing:** bots remember where they last saw or heard each enemy, pre-aim that spot while holding or moving, and check corners on their path. They now hear other bots' running footsteps as well as yours and gunfire.
- **Utility:** bots buy and throw smokes, flashes, molotovs and HEs with real lobs: Ts smoke the CT angles and flash the site on an execute, burn or frag the bomb when they hear a defuse; CTs molly and frag where they hear a push, flash before re-peeking and flash the site on a retake; a losing bot smokes itself off and falls back. A bot that throws a flash looks away from it.
- **Lean:** bots hold angles leaning out from cover and lean-peek corners (Normal and up).
- **Teamwork:** supports follow their entry fragger close enough to trade, the nearest teammates swing to trade a kill, and bots on your team call out on the radio (top left): enemies spotted, grenades out, hurt, trading.
- **Economy:** teams save together on eco rounds, force on the last rounds, and buy armour and utility on pistol rounds; each role buys its own grenades.
- **Navigation:** a bot knocked off a deck or box re-plans from the floor instead of grinding the wall; a bot that can't reach a raised point picks a new goal before the old last-resort teleport. Bots step out of fires and wait for a molotov on their path to burn out unless time is short.
- Applies to bomb defusal, deathmatch, career and the campaign (campaign enemies also flash or frag where they last heard you).
### Fixed
- Spawning inside a prop: a spawn cell under a container (seen on de_tetsudo) moved the player or bot to the nearest free floor instead of trapping it.
### Tests
- `node tests/run.js`: 56 checks (14 new): movement determinism, identical ticks at 60/144/jittery frame rates, acceleration cap, counter-strafe vs release, air-strafe gain, stair step-up / box block / wall slide, staying grounded down stairs, first-shot accuracy, deterministic recoil and recovery, bot aim (no snaps, flick-then-settle, harder is faster, human over/undershoot), grenade lobs landing on target, keybind cleaning.
- Headless: bot-vs-bot bomb matches on all 9 maps (4 min each, Hard), a campaign mission, a deathmatch, career, online host + client (prediction drift after stopping under 1 mm), the keybind/quick-buy UI, and v3 save migration, with no console errors.
### Known limits
- Bots still can't throw lineups over walls they can't see past (they need a clear first 2.5 m), and can't use ladders (there are none).
- The last-resort unstuck teleport is still there. In the final 9-map bot-vs-bot run (4 simulated minutes per map, 9 bots each) no bot needed it; before the spawn fix de_tetsudo needed it 1-2 times per run.
- Online prediction covers movement; shots are still decided by the host without lag compensation.
- Raw mouse input needs a browser with `unadjustedMovement` pointer lock (Chrome/Edge); others fall back to normal input.

## v4.0.0 (2026-12-18)
### Added
- **PS2 look**, on by default: the 3D view renders at 480 lines and is scaled up with a light ordered dither, textures are low-res and nearest-filtered, and operators and guns are low-poly with vertex colours. Separate switches in Settings (480 lines, dither, low-res textures, shadows) turn each part off.
- **Operators.** 20 ready-made operators in 4 factions: Akatsuki-kai (Goro "Oyabun", Ryu, Kaede, Tetsu, Mamushi) and Kurogane Ronin (Daisuke "Iron", Mika, Brand, Shinji, Old Wolf) on T; SAT Higanbana Unit (Captain Aoki, Rin, Kenji, Haruto, Doc Yuna) and Kitsune Recon (Sora, Nagi, Ghost Taro, Akemi, Bear) on CT.
- **Operator creator**: frame, build, skin tone, face, hair and hair colour, beard, scars, gear per slot, colours and insignia. Some cosmetics unlock by playing (levels, story chapters, career leagues), never with money. **Body stats matter:** height, weight and the weight of the gear you carry change move speed, jump height, sprint and fall damage; fitness changes how long you can sprint, weapon sway and recoil recovery. A character sheet shows the numbers. In the classic modes the effect is scaled toward neutral so matches stay fair.
- **36 guns** (up from 13): pistols Glock-18, USP-S, P250, Nambu-9, Five-SeveN, Tec-9, CZ75-Auto, Desert Eagle, R8 Revolver; SMGs MAC-10, MP9, MP7, UMP-45, MP5, PP-Bizon, P90; shotguns Pump Shotgun, Sawed-Off, MAG-7, XM1014; rifles Galil, FAMAS, G36C, Howa Type 89, AK-47, M4A1, SG 553, AUG, SCAR-H; snipers SSG 08, Mk14 EBR, AWP, G3SG1; LMGs Negev, M249, PKM. Every gun has its own damage, falloff, penetration, weight, reload and spray. The v3.0 guns keep their exact v3.0 combat numbers.
- **Melee**: Knife, Tanto, Hatchet, Wakizashi, Kanabō.
- **Attachments** in 4 slots, each changing real stats and shown on the model: sights (Red dot, Holographic, Prism 3x, Long scope 6x), muzzles (Suppressor, Compensator, Muzzle brake, Choke), grips (Vertical grip, Angled grip, Laser module, Bipod), magazines (Extended mag, Fast mag, Drum). Which ones fit depends on the gun class. Set them in Loadout.
- **Grenades**: HE, flashbang, smoke and molotov (4 cycles through the ones you carry).
- **Lean and aim down sights**: Z / X lean, right-click aims down sights (hold or toggle in Settings), V sprints. Hit zones (head, torso, arms, legs) with armour.
- **Story campaign "Red Autumn"** (original plot), 3 chapters and 10 missions with in-engine briefing cutscenes, three difficulties (Recruit, Operator, Veteran) and checkpoints. Chapter 1 *Red Lilies*: Akamachi Morning (hostage rescue), Ofisu Lockdown (defuse under time), Last Train (hold position), The Viper (elite squad and boss). Chapter 2 *Iron Harbour*: Kurogane Night (stealth infiltration, played at night), Dustline Convoy (escort), Minato Hostages (hostage rescue). Chapter 3 *White Shrine*: Mirador Palace (defuse under time), Mountain Road (hold position), Thunder at Yamadera (boss fight).
- **Career mode**: start with a Glock-18, the knife, no armour, 150 credits and an unfit body, then climb four leagues (Back-Alley Scraps, Local League, Regional Circuit, Pro Tour). Win matches for credits, buy guns, attachments, armour and helmets at the armory, train (cardio, shooting range, bulk, cut weight), heal injuries that carry over between matches, and optionally play with permadeath. **Career credits are in-game only: there is no real money, nothing can be bought with money, and nothing is ever cashed out.**
- **Two new maps**, 9 in total: **de_yamadera** (mountain temple: shrine terrace, bell tower) and **de_minato** (harbour at dusk: container yard, warehouse catwalk). Every map now has its own fog, sun, sky and fill light.
- **Emotes**: T then 1-5 (wave, salute, bow, cheer, taunt), seen in third person.
- **Online sync**: in multiplayer your operator's look, your weapon attachments, melee weapon, pistol choice and emotes show for everyone.
### Changed
- Weapon numbers moved to `arsenal.js`, operators to `operators.js`, the campaign to `story.js`, career rules to `career.js`; all four are plain data plus small pure functions that the Node tests load.
- Missions can set their own lighting; Kurogane Night now plays under moonlight with a starry sky instead of daylight.
### Fixed / carried over
- **v3.0 saves carry over**: settings, stats, credits, every skin with its float and seed, equipped skins, level and XP are kept. Story and career progress start fresh in their own save slots.
### Tests
- `node tests/run.js`: 42 checks on the arsenal, attachments, operators and body stats, maps (incl. flood fill from spawns to both sites on the new maps), story data, career economy and save/load.
### Known limits
- Bots don't use every v4 feature: they don't lean, and the only grenade they throw is the HE (Support bots in the classic modes, some story enemies).
- Career, story, operators and levels are stored in your browser (localStorage), not on a server.
- Online play still depends on the public PeerJS broker and direct WebRTC connections (see v3.0 limits).
- The PS2 look is a post-process and asset style, not an emulation of the PS2's hardware.

## v3.0.0 (2026-12-17)
### Added
- **Multiplayer (peer-to-peer).** Main menu > Multiplayer. Host a game to get a 5-letter room code and an invite link (`?join=CODE`); friends join from the link or by typing the code. Up to 10 players, bots fill the empty slots, each player picks a team, the host picks map, mode, length and bot difficulty. Works in Bomb Defusal and Deathmatch. The host's browser runs the match; clients send their inputs and shots, predict their own movement and see everyone else smoothly interpolated (100 ms behind). Names, pings (scoreboard and lobby) and every player's equipped skins sync. A friend can join a running match and takes over a bot (in Bomb Defusal they spawn next round). If a client leaves, a bot takes their place; if the host leaves, everyone gets a message and goes back to the menu.
- **Levels 1-40 with a reward track.** XP for every finished match: 100 for finishing, +150 for a win, +15 per round won, +15 per kill (12 in Deathmatch), +10 per headshot kill, +40 per plant, +50 per defuse, +75 MVP. Every level gives credits; every 3rd level a free case; every 5th level an exclusive **Level Reward** skin that can't drop from cases (Glock-18 Ember Ribbon, MP9 Paper Cranes, USP-S Ukiyo Wave, MAC-10 Kintsugi, SG 553 Neon Torii, Desert Eagle Oni Lacquer, AK-47 Moonlit Lily, and the Higanbana Crown knife at level 40). Reward skins get a float and seed like every other item. Level badge and XP bar in the main menu; Rewards screen with the whole track (claimed / ready / locked) and Claim all.
- **Daily and weekly challenges** (3 each, the same for everyone on a given day/week) that give XP, such as "Get 10 headshot kills", "Get 8 kills with SMGs", "Be MVP 4 times", "Finish 2 online matches".
- **End-of-match screen**: victory/defeat, scoreboard with headshots, XP breakdown with an animated XP bar and level-ups, credits earned.
- **Deathmatch mode** (team deathmatch): respawn after 2.5 s at a spot away from enemies, 1.5 s spawn protection, free guns for 12 s after each spawn (your last pick is remembered), first team to 25 or 40 kills or 5 / 8 minutes.
- **New map de_tetsudo** (rail yard): A is a 1.2 m station platform next to a freight train you can climb from stacked crates, B is a depot with a walk-under signal-box deck, a 2.8 m footbridge crosses mid, a raised hump on long A, a loading dock in T spawn.
- **New weapons**: MAC-10 (T, $1050), MP9 (CT, $1250) and SG 553 (both teams, $3000, right-click zoom with a red-dot sight). Each has its own model, sound, spray pattern and skins.
- **New case**: Tetsudo Case (300 credits) with MAC-10, MP9 and SG 553 skins and 6 new finishes (Signal Green, Rail Rust, Night Express, Lantern Glow, Steam Dragon, Shinkansen).
- **Physics**: grenades bounce off walls, props, floors and ceilings, then roll and slow down; 26 cans, bottles, buckets and boxes per map get knocked around by bullets, grenades and the bomb (visual only); bullets go through wooden crates up to 1.3 m thick with less damage; Source-like fall damage (only from big drops, above about 5 m); each automatic gun has its own spray pattern.
- **Sound** (all synthesized): per-gun shots with a crack, body, low thump and an echo tail; far shots are quieter and duller and you can hear direction (3D HRTF audio) for shots, footsteps, reloads, the bomb and explosions; footsteps by surface (stone/concrete, metal decks and containers, wooden crates, dirt, carpet); reload sounds (mag out, mag in, bolt/slide, shotgun shells and pump); AWP bolt and pump after each shot; headshot ding, hit and kill sounds; bomb keypad, planted, defuse clicks and defused sounds; round start/end and match end stingers; a quiet menu theme; UI clicks; case tick and a reveal chime by rarity; level-up chime. **Master, Effects and Music volume** in Settings.
### Changed
- **Animations (third person)**: walk/run/crouch/idle blend by speed, legs follow the move direction (strafing and backpedalling), the upper body bends with the look pitch, recoil kicks the shoulders, weapon switch and reload animations (gun tilts, the magazine drops out, the support hand goes to the pouch and back), jump tuck and landing dip, idle breathing and glances. Deaths: four fall styles (back/forward, spin to the side, knees then face down, limp headshot drop) that check for walls and drop-offs so bodies don't fold into walls.
- **Animations (first person)**: spring-based sway and strafe lean, figure-8 bob, landing dip that scales with the fall, per-gun recoil, draw with a slight overshoot, visible magazine swap and charging handle on reloads, shell-by-shell shotgun reload, AWP bolt cycle and pump action, three knife swings (slash, backhand, stab), separate inspect animations for rifles, pistols and the knife.
- **Models**: lighter, flatter knee pads with a rim and straps; extra detail on the AK-47 (mag ribs, gas tube, sling swivel), M4A1 (rail slots, front sight), MP5 (rear drum sight, handguard grooves), pump shotgun (side shell holder), AWP (cheek rest, muzzle brake), pistols (accessory rail, hammer); magazines, the AWP bolt and the pump fore-end are separate parts. Map walls got stone window sills and lintels, drainpipes and lit wall lamps.
- Buy menu: 1 pistol, 2 Desert Eagle, 3 MAC-10/MP9, 4 MP5, 5 pump, 6 Galil/FAMAS, 7 AK-47/M4A1, 8 SG 553, 9 AWP, 0 armor, - HE grenade, = defuse kit.
- Killfeed: new entries slide in; your kills get a red frame, your deaths a dark red one; headshot icon kept.
- Scoreboard shows headshots, BOT tags, and pings online.
- Your name (Multiplayer screen) is used offline too.
### Fixed
- v2.1 saves carry over: credits, items, floats/seeds and equipped skins are kept, and you start at level 1.
- The main menu fits on 720p screens.
### Known limits
- Online play uses the free public PeerJS broker (0.peerjs.com) to introduce the browsers, then direct WebRTC connections. There is no game server and no TURN server of our own (PeerJS's default public STUN/TURN servers are used, best-effort). Some strict networks and NATs (some school, office and mobile networks) block direct connections, and joining can fail there.
- The host's browser runs the match: if the host's computer is slow or the host leaves, everyone is affected. There is no lag compensation, so with high ping you need to lead targets a little. Your own movement is predicted and gently corrected; with a lot of packet loss you may see small snaps.
- Levels, XP, challenges and credits are stored in your browser only (localStorage), not on a server.
- Cans, bottles and boxes are visual only (they don't block bullets or players). Death falls are animated with a wall check, not a full ragdoll.
- None of the maps have ladders or long drops, so fall damage rarely happens.

## v2.1.0 (2026-12-15)
### Added
- **Market** (main menu and pause menu), fake credits only. Quick sell any item at its market price minus a 5% fee, list an item at your own asking price (it sells within a few seconds near market, slower the higher you ask, never above +12%), cancel a listing, or buy from 24 bot listings that change every day. Each item shows a 14-day price sparkline and today's change. Saved in `hgb_strike_market_v21`.
- **Float, wear and pattern seed on every item.** Float is 0-1 inside a range per finish (fades and polished knives only come clean; camos can't be Factory New). Wear tiers: Factory New < 0.07, Minimal Wear < 0.15, Field-Tested < 0.38, Well-Worn < 0.45, Battle-Scarred. Wear shows on the texture: scratches, grime, faded colour and paint chipped to bare metal, all scaling with float.
- **Pattern seeds (0-999)** change where the pattern sits on the gun (offset, rotation, random placement). Fades get a fade % (80-100%). A few seeds per finish are named rare patterns that look different and sell for more: Full Bloom (Higanbana Bloom, Lily Fang), Golden Koi, Ruby Heart, Max Orange, Eclipse, Ember Core, Blackout Teeth, Overclock, Supernova, Full Fade; plus a 1-in-300 "Rare roll" on any finish.
- **Market prices** come from rarity, finish, weapon, wear and float (low floats under 0.01 sell for up to 2x), rare patterns and fade %, with a daily drift that's the same for everyone on a given date.
- Float, wear and seed show in the inventory, the case reveal, the market and on screen while you inspect (F).
- **Distinct Galil and FAMAS models**: Galil with a top rail, ribbed handguard, near-straight mag, skeleton folding stock and tall front sight; FAMAS as a bullpup with the long carry handle, magazine behind the grip and folded bipod.
- **More height and angles on every map**: walk-under catwalks and balconies (decks), stairs, stacked crates you can climb, half walls. de_ofisu now has a 6 m ceiling over the whole block.
### Changed
- **New soldier models.** Lofted bodies with real proportions instead of capsules: shaped torso and shoulders, plate carrier with mag pouches, radio and cummerbund, T assault pack, CT FAST-style helmet with headset and glasses, balaclava or cap, shades and beard on T, faces with brows and eyes, cargo pockets, holster, knee and elbow pads, gloves with fingers, laced boots. Team camo is a painted fabric texture with a weave bump. New walk, run, crouch, aim and death animation.
- First-person sleeves use the same team camo as the third-person models.
- Inventory lists every item separately (each keeps its own float and seed) and you equip a specific item.
- Bots carry skins with their own float and seed.
- Bots path on two levels (on top of and under decks), jump onto boxes and ledges up to 1.3 m, and hop, re-path or side-step when blocked.
- Bullets and line of sight pass under decks; you bump your head on low ceilings.
- Better crates, drums, cars, trucks and deck trim.
- The debug hook (`window.__hgb`) only exists with `?debug` in the URL.
### Fixed
- v2.0 saves are migrated once: every old item gets a random float and seed and is saved, and your equipped skins stay equipped.
### Known limits
- Market buyers and sellers are simulated. There is no trading between players and nothing leaves your browser.
- Prices only change once a day; the sparkline is computed, not recorded.
- Wear is painted across the whole texture; it isn't tied to the edges of each gun part.
- Bots can still get briefly stuck on a few tight props; they hop or re-path after a moment.

## v2.0.0 (2026-12-15)
### Added
- **Three new maps** (six in total): **de_kurogane** (docks warehouse with 2.4 m catwalks, container yard, loading dock, trucks), **de_akamachi** (red spider lily town: shrine on stone terraces, hump bridge, market balcony, torii gates, lanterns, sakura) and **de_ofisu** (office block: atrium mezzanine, conference stage, desks, cubicles, parking level). Maps are drawn as ASCII grids in `maps.js`, with raised floors, stairs and props.
- **Height levels on every map**: solid raised floors and terraces, stairs, catwalks with railings, and props you can stand on (cars, containers, crate stacks). The three older maps gained a balcony or ledge per site plus cars/containers. Bullets and line of sight now collide with all props.
- **Props with collision**: containers, cars, trucks, a forklift, pillars, crate stacks, pallets, shelves, stone lanterns, market stalls, vending machines, carts, desks, cubicles, sofas and planters. All map props are merged per material (a few draw calls per map).
- **Bot navigation graph** per map: a 1 m waypoint lattice built from the collision world (climbs one step at a time, drops from ledges), A* pathing with string-pulling, stuck recovery (hop, then skip ahead).
- **Bot roles / personalities**: Rusher, Anchor, Lurker, Support on both sides, shown on the scoreboard for your team.
- **Bot tactics**: pre-aiming doorways (faster reactions on held angles), counter-strafing, jiggle peeks, cover when reloading or hurt, reacting to footsteps and gunfire, CT callouts and rotations when a site or the bomb is spotted, support HE grenades, contested-plant and clear-before-defuse logic.
- **Expert difficulty**. Every difficulty is harder than in v1.4 (new Normal is about old Hard); Hard is the new default for new players.
- **Credits, Shop and weapon cases** (fake in-game currency, no real money): credits for each finished match (win/loss, rounds, kills, headshots, plants, defuses, MVP), three cases with shown odds, a CS-style spinning reel, rarities from Consumer to Covert plus rare knives.
- **43 items**: 38 weapon skins across all 10 guns and 5 knife finishes; 10 new gun finishes and 2 new knife finishes (procedural).
- **Inventory**: equip owned skins per weapon (replaces the free-for-all skin picker); finishes you had equipped in v1.2-v1.4 are kept. Saved in `hgb_strike_inv_v20` (falls back to memory if storage is blocked).
- New textures: brick, concrete, asphalt, stone pavers, carpet, Japanese plaster with timber frames, office drywall, metal grate, corrugated steel, planks, stone blocks. Torii gates replace stone arches on de_akamachi.
- Models: plate carriers, collar, team-colour chest stripe and armbands, radio antenna; running bots lean into the run and bounce. Guns got extra detail (AK cleaning rod and sights, M4 vents and flash hider, pistol slide serrations).
### Changed
- Brighter lighting: stronger hemisphere and ambient fill, warmer and stronger sun, lighter fog, higher exposure, softer shadow bias.
- Radar shades raised floors lighter.
### Kept
- Career stats, crosshair editor, hit markers, match length, settings migration and all v1.4 fixes.

## v1.4.0 (2026-12-15)
### Added
- Career stats screen (main menu and pause menu): matches, wins/losses, rounds, kills, deaths, K/D, headshot %, plants/defuses, best match, wins per map. Stored locally (`hgb_strike_stats_v14`), with a reset button.
- Crosshair editor: color (green, red, cyan, yellow, white, pink), size, gap, center dot.
- Hit markers (white on hit, red on headshot or kill), toggle in Settings.
- Match length setting: first to 5 (halftime after 4) or first to 8 (halftime after 7).
- Page description meta tag and a no-JavaScript message.
### Fixed
- Held keys and mouse buttons are released when the window loses focus; the game pauses when the tab is hidden.
- `G` while carrying the bomb drops only the bomb instead of also deleting your primary weapon.
- Scoreboard title used a hard-coded map name and win target.
- Quitting to the menu (or a match ending) left a planted bomb, live grenades and HUD bars visible in the menu.
### Changed
- New settings keys are added to the existing v1.3 save, so older settings carry over.

## v1.3
Three maps, bhop-server air control, random bot behaviour, bot accuracy and damage tuning. See README.

## v1.2
Humanoid models, rebuilt weapons, pump shotgun, Source air strafing checks, difficulty setting, gun balance, skins.

## v1.1
Bunny hopping, smarter bots, new art, settings and controls screens.
