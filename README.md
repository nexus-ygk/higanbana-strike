# Higanbana Strike

**Play it online: https://nexus-ygk.github.io/higanbana-strike/**

Higanbana Strike: a Counter-Strike: Source style browser FPS by w8eyzzz. 5v5 bomb defusal against bots on three maps, with Source-style bhop and air strafing, a buy menu, skins and career stats.

## Play / download
- **Online:** open the link above in Chrome, Edge or Firefox (needs WebGL). Click the game to capture the mouse.
- **Offline copy:** go to [Releases](https://github.com/nexus-ygk/higanbana-strike/releases), download **Source code (zip)** from the latest release, unzip it and serve the folder (for example `python3 -m http.server` then open http://localhost:8000). The first load needs internet once for three.js from unpkg.

Plain static files: `index.html`, `skins.js`, `art.js`, `maps.js`, `game.js` (three.js r159 from unpkg, no build step). All art is procedural. Changes per version are in [CHANGELOG.md](CHANGELOG.md).

## Features
- Three maps (de_higanbana, de_dustline, de_mirador), T or CT side, Easy / Normal / Hard bots
- Bomb plant and defuse, buy menu (pistols, SMG, shotgun, rifles, AWP, armor, HE, kit), money and loss bonus, halftime side swap
- Source movement: 100 Hz tick, bhop, air strafing, crouch jumps, speedometer
- 12 gun finishes and 3 knife finishes with a 3D preview
- Custom crosshair, hit markers, match length (first to 5 or 8) and career stats (v1.4)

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
