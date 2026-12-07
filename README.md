# higanbana-strike

Higanbana Strike: a Counter-Strike: Source style browser FPS by w8eyzzz

Plain static files: `index.html`, `skins.js`, `art.js`, `game.js` (three.js r159 from unpkg, no build step). All art is procedural.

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
