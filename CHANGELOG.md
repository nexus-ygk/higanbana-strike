# Changelog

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
