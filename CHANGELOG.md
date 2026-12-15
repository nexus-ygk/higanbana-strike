# Changelog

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
