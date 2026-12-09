# Wither Storm Robot Camp

Four-player LAN browser boss battle. Mac hosts the server; players join from Android on the same Wi-Fi or hotspot.

## Run

Requires Node.js 20+.

```sh
cd multiplayer
npm ci
npm start
```

Players: `http://HOST_IP:3000/player` (choose Rank 1–4).
Admin: `http://HOST_IP:3000/minecraft-world.html?multiplayer=1&quality=low&admin=1#key=YOUR_KEY`.
The server creates a private key in `multiplayer/.admin-key` on first run. Do not publish this file.

The roster is read from Google Sheets on first start. Subsequent offline starts can use the local roster cache. See `multiplayer/sheet-roster.js` for the configured sheet. Keep the host running and all devices on the same network.

## Controls and scoring

Admin: V Star Slam, B Nether Burst, N Black Hole, L Blast Skull Bomb, M split/merge, G Giant, R Run, J hide, H fit; wheel zooms.
Players: on-screen controls, or WASD, J attack, K special, U character power, G Guard, Space jump/ascend, Shift descend.
Final score = remaining HP / 5 + normal hits + special hits × 10.

Arena: 160×160 blocks, playable coordinates ±78 around its center.
Blast Skull Bomb: 200 instanced visual skulls, 3-second warning, one 30 HP area hit within 50 horizontal blocks. Giant and Guard multipliers apply. It does not deal 200 separate hits.
Original synthesized boss music runs offline at 176 BPM; tap once to enable browser audio.

## Validate

```sh
npm --prefix multiplayer test
```

Optional browser verification scripts currently require Playwright from a sibling `cinematic-world/node_modules` installation and installed Google Chrome. Android performance should be verified on physical devices before an event.

Only runtime source, dependencies metadata, models, and sounds are published. Private admin keys, cached team data, backups and local previews are excluded.

Character power (U): 20-second independent cooldown, requires being inside a boss red ring (distance <20). Damage is 2.5× the existing super attack (150% more); accepted hits count as super hits for 10 points. First-place leaderboard rows, including ties, are highlighted red.

Admin Demo toggle freezes player and boss HP without disabling hits, cooldowns, scores, movement, hurt effects or terrain destruction. Demo stays enabled across Restart and Return to character selection until toggled off; server startup defaults to off. It does not heal or revive existing characters.

Character selection refreshes Google Sheet data about every 10 seconds while the lobby has no claimed players. Once a player claims a rank, the roster stays fixed for that round. Admin “หน้าเลือกตัวละคร” clears claims and refreshes the sheet before ranks unlock. Selection receives the same roster used by the server for team, score-tab Total Life and mobs-tab power. An offline fallback is labelled explicitly; saved-cache write failures do not replace a successful live read with old data.

Mobile performance: selection defers arena/model creation and skips rendering until joining. Touch clients disable MSAA, render at pixel ratio 0.8 and cap rendering near 30 FPS. Coop terrain batches exposed faces by tile instead of drawing complete cubes. Camera fit reuses local model bounds; score DOM only updates when displayed values change. `/roster` serves the current roster immediately while refreshing in the background in an empty lobby; forced Admin reselection still waits for refresh. Stable vendored libraries can be cached for seven days while game scripts remain no-store.
Demo status appears as a blinking blue label on Admin and player screens. Disabling Demo immediately restores normal damage and replaces the label with synchronized 3, 2, 1, 0 (one second each), then hides it. Re-enabling cancels the countdown.
Touch clients consume only the latest received game snapshot per rendered frame, apply their own authoritative position without extra interpolation, and send joystick movement immediately (plus periodic refresh). Movement and periodic snapshots use volatile transport so obsolete state cannot build up behind a slow connection; actions remain reliable. Mobile skies omit decorative shader planets/clouds and render resolution drops gradually to 0.5 if frame times remain high. Mobile hurt selection uses cached part bounds instead of skinned triangle raycasts.

AUTO Fight (Admin toggle) schedules special attacks independently of normal pursuit/skull volleys. Easy uses Star/Nether with a 22-second rest after each special; Moderate adds Black Hole with 14 seconds; Hard includes Blast Skull with 8 seconds. Each uses the normal 3-second telegraph. Manual specials defer the next automatic cast; existing special cooldown/concurrency guards still apply. Pause, hidden boss, death and no living connected players suppress auto casts. Toggle off stops new auto casts without canceling one already started. Settings persist across restart/reselection. Demo is centered in available screen space, avoids visible buttons/joystick and never intercepts pointer input.

Touch devices now default to lightweight animated voxel models (HUD: “ภาพเบา”), avoiding GLB downloads and skeletal animation on the player screen. Wings, limbs and boss tentacles still animate; the simplified silhouettes replace detailed meshes only on touch devices. Homing skulls batch up to 48 projectiles into three draw calls, and mobile terrain uses 32-block tiles. Combat rules and damage remain server-authoritative. Append `&detail=full` to opt back into detailed models on a capable touch device. Physical Android frame rate still requires device testing.
