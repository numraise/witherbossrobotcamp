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

Admin: P Charged Enderman ×10, V Star Slam, B Nether Burst, N Black Hole, L Blast Skull Bomb, M split/merge, G Giant, R Run, J hide, H fit; wheel zooms.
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

Admin Demo toggle freezes player and boss HP without disabling hits, cooldowns, movement, hurt effects or terrain destruction. Demo stays enabled across Restart and Return to character selection until toggled off; server startup defaults to off. It does not heal or revive existing characters.

Character selection refreshes Google Sheet data about every 10 seconds while the lobby has no claimed players. Once a player claims a rank, the roster stays fixed for that round. Admin “หน้าเลือกตัวละคร” clears claims and refreshes the sheet before ranks unlock. Selection receives the same roster used by the server for team, score-tab Total Life and mobs-tab power. An offline fallback is labelled explicitly; saved-cache write failures do not replace a successful live read with old data.

Mobile performance: selection defers arena/model creation and skips rendering until joining. Touch clients disable MSAA, render at pixel ratio 0.8 and cap rendering near 30 FPS. Coop terrain batches exposed faces by tile instead of drawing complete cubes. Camera fit reuses local model bounds; score DOM only updates when displayed values change. `/roster` serves the current roster immediately while refreshing in the background in an empty lobby; forced Admin reselection still waits for refresh. Stable vendored libraries can be cached for seven days while game scripts remain no-store.
Demo status appears as a blinking blue label on Admin and player screens. Disabling Demo immediately restores normal damage and replaces the label with synchronized 3, 2, 1, 0 (one second each), then hides it. Re-enabling cancels the countdown.
Touch clients consume only the latest received game snapshot per rendered frame, apply their own authoritative position without extra interpolation, and send joystick movement immediately (plus periodic refresh). Movement and periodic snapshots use volatile transport so obsolete state cannot build up behind a slow connection; actions remain reliable. Mobile skies omit decorative shader planets/clouds and render resolution drops gradually to 0.5 if frame times remain high. Mobile hurt selection uses cached part bounds instead of skinned triangle raycasts.

AUTO Fight (Admin toggle) schedules special attacks independently of normal pursuit/skull volleys. Easy uses Star/Nether with a 22-second rest after each special; Moderate adds Black Hole with 14 seconds; Hard includes Blast Skull with 8 seconds. Each uses the normal 3-second telegraph. Manual specials defer the next automatic cast; existing special cooldown/concurrency guards still apply. Pause, hidden boss, death and no living connected players suppress auto casts. Toggle off stops new auto casts without canceling one already started. Settings persist across restart/reselection. Demo is centered in available screen space, avoids visible buttons/joystick and never intercepts pointer input.

Touch devices default to the original textured, animated character models (HUD: “ภาพละเอียด”). Mobile materials use Lambert lighting instead of PBR and omit character shadows, preserving geometry, textures and rigs. Homing skulls remain batched into three draw calls and mobile terrain uses 32-block tiles. Append `&detail=lite` only to explicitly opt into simplified voxel silhouettes on slower devices. Physical Android performance remains device-dependent.

Admin Restart waits for every connected player's client to render the reset round and loaded player/boss models twice, then shows a shared 3-second countdown. All combat and simulation are held during this gate, including manual boss specials. Disconnected clients are not counted; an unready reconnected client cancels the pending countdown. After release, boss skulls wait another four seconds and normal/AUTO attacks five seconds. All clients must reload to Version 2026.12.09.2 or later to acknowledge readiness; the waiting notice lists unready players.

Version 2026.12.10.1: Admin Enderman summons 10 hostile Charged Endermen, each with 150 HP. The boss (including split bodies) is immune for 10 seconds, displayed with violet orbiting charge rings and a countdown. A surviving swarm prevents repeated summons. Enemies pursue at 12 blocks/sec, follow flying players vertically and strike for 8 damage every 1.1 seconds; Guard and Demo apply. While any Enderman is alive, every attack targets the nearest living Enderman anywhere in the arena; specials splash other minions within 20 blocks of that target while retaining the boss red-circle requirement. No hit damages the boss until the following attack after the last minion dies; the ten-second shield still applies if it has not expired. Minion hits do not add boss-hit leaderboard points. Pause freezes the shield and attacks, hidden boss suspends the swarm, and restart/reselection clears it. Ten enemies and their health bars use four instanced rendering batches.

Version 2026.12.10.4: Admin UpPower (O) immediately adds 1,000 boss HP, expanding max HP only if necessary. All players are immobilized and cannot act for three seconds, with a radial 48-beam burst and on-screen countdown. The persistent magenta-red boss tint overrides the low-health red tint until restart. Repeated activation is rejected during the burst or another boss special; pause preserves the remaining freeze time. The beam effect itself adds no damage. Hidden boss, finished rounds and restart readiness reject activation.

Version 2026.12.10.6: Admin-only hidden shortcut X halves current boss HP on every distinct key press (no key-repeat), then shows a three-second instanced flame effect on the boss and split bodies. No public button is displayed. This administrative override bypasses Demo/charged shields and minion targeting, adds no player score, and leaves max HP unchanged. It is rejected during readiness, lobby and finished rounds. Pause freezes the flame duration; restart clears it.

Version 2026.12.11.1: Boss starting HP scales to 3,000 per connected player (1–4 players, up to 12,000). Start/restart computes the round budget. If more players join during a round, only the extra player budget is added to current/max HP. The participant high-water mark never drops within a round, so reconnecting cannot repeatedly heal the boss. Scoring, individual damage and Sheet team stats are unchanged.

Version 2026.12.11.2: Demo attacks no longer add normal/special hit counts or competitive points. Real points earned before entering Demo remain intact. Leaving Demo resumes scoring without importing practice hits. Boss HP party scaling remains active.

Version 2026.12.11.3: Air drops spawn every 8–14 seconds near a random living connected player, fall for three seconds, and expire 30 seconds after landing (maximum six active). Probabilities: HP100 45%, HP300 25%, HP500 10%, Diamond Sword 20%. Touch within three blocks horizontally/vertically to collect, including flying catches. Health caps at max HP; full-health/dead/disconnected players cannot consume healing items. Sword immediately deals 300 boss damage, bypassing charged immunity and Enderman priority as an item effect, but Demo prevents damage. It does not grant normal/special hit score. Collection is resolved once on the server; effects and item labels are shared across clients. Pause shifts timers; restart clears items; UpPower temporarily blocks collection.

Version 2026.12.11.4: Health-drop placement uses weights favoring lower remaining HP ratios and lower current total scores. Health drops land 6–14 blocks from the chosen player; sword placement remains uniform at 8–26 blocks. Anyone may collect any item. Drop amounts, cadence and competitive attack points are unchanged; healing still affects the existing remaining-HP score bonus.
