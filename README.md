# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rangerkit/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rangerkit/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash is an original browser runner in vanilla JavaScript and Canvas — no libraries, no build step, no network. You are a turkey, and Thanksgiving is coming. Farmer Bram has the oven warming and the carving knife sharpened; your only hope is the broken fence 1,600 m from the farmhouse door. Run for it.

## The escape

1. **The Farmyard** — burst out of the barn yard, hopping split-rail fences, hay bales and pumpkins while Bram warms up behind you.
2. **Pumpkin Patch** — mud puddles drag at your feet and let the farmer close in, and the first carving knives come whistling at your head. Duck!
3. **The Kitchen Yard** — glowing iron ovens block the path under the farmhouse windows, knives fly thick and fast, and the pace is at its quickest. The broken fence is just ahead.

You have **three feathers**: clip a fence, an oven or a knife and you lose one and stumble — and every stumble lets Bram grab back ground. His hands end the run if the chase meter empties, or the moment your last feather goes. Eat **corn** to buy breathing room and points, clear obstacles cleanly for near-miss bonuses, and reach the gate to win your freedom.

## Controls

| Input | Action |
| --- | --- |
| Space / W / ↑ / click | Jump — press again mid-air to flap (double jump) |
| S / ↓ (hold) | Duck under the flying carving knives |
| P or Esc | Pause |
| M | Mute / unmute the sound |
| Enter or click | Start from the title screen |
| R | Restart from the end screens |

All sound is synthesised live with WebAudio — gobbles, whistling knives, corn chimes and the escape fanfare. No audio files, nothing loaded from the network.

## Run it

Serve the `game/` folder with any static server, for example:

```
node serve.ts            # then open http://localhost:8080
```

or `python3 -m http.server --directory game`. Then open `game/index.html` through that server in a desktop browser and press Enter to run for it.

Screenshot poses for the entry's screenshots live behind query parameters: `?shot=title`, `?shot=run`, `?shot=kitchen`, `?shot=escaped` and `?shot=caught` each stage a deterministic scene (see `shots.json`), and `?auto=1` lets the built-in autopilot play a real run end to end.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/src/config.js` — tuning: speeds, distances, the three stages
- `game/src/random.js` — the seeded generator behind the obstacle layout
- `game/src/input.js` — keyboard and mouse, with queued edge presses
- `game/src/audio.js` — WebAudio-synthesised gobbles, whistles and chimes
- `game/src/world.js` — obstacle and corn spawning, collisions, the turkey's box
- `game/src/render.js` — the autumn farm, turkey, farmer, HUD and screens
- `game/src/main.js` — state machine, physics, the chase, scoring
- `game/src/shots.js` — screenshot poses and the autopilot play-tester
- `main.ts` — the hand-in program; `serve.ts` — a tiny local dev server

Licensed under the MIT License (see `LICENSE`).
