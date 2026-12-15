# Twin Pictures — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/k1439/best-spot-the-difference-game/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/k1439/best-spot-the-difference-game/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two near-identical pictures sit side by side — but the twin has quietly
changed a handful of details. Find every difference before the clock runs
out!

## Levels

1. **Lantern Workshop** — a cosy workshop at dusk: lanterns, a cat with a
   bow, a ticking clock and 7 sneaky changes.
2. **Seaside Market** — salt air and bright stalls, with 8 changes hiding
   among gulls, sails, oranges and one small crab.
3. **Garden Observatory** — a starlit garden with a telescope, an owl and
   8 changes blinking in the dark.

## How to play

- **Click** either picture where the two differ. A correct find rings both
  panels, bursts into sparks and builds your combo multiplier.
- A wrong click shakes the panel, breaks the combo and costs 5 seconds
  and 25 points — guessing wildly is expensive.
- The big gold counter always shows how many differences are left, with
  progress pips, score, combo and a draining time bar beside it.
- **Hint** (limited per level, with a cooldown) rings one hiding spot in
  gold for 50 points.
- Clearing a level pays a time bonus and awards up to three stars; your
  total score carries across all three levels.

### Keyboard

| Key | Action |
| --- | --- |
| Arrow keys | Move the hunting ring (Shift = bigger steps) |
| Enter | Check the spot under the ring |
| H | Hint |
| Space | Pause / resume |
| R | Restart the level |
| 1–3 | Jump to a level |
| M | Mute / unmute |

All artwork is painted in code on canvas and every sound is synthesized
with WebAudio, so the game runs fully offline from its own files.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, for example:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

To build the hand-in bundle (copies `game/` and `screenshots/` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell and HUD
- `game/src/scenes.js` — the three painted scenes and their differences
- `game/src/game.js` — game flow, guessing, hints, timer and scoring
- `game/src/audio.js` — synthesized sound effects
- `game/src/style.css` — layout, markers and overlays
- `main.ts` — hand-in program that writes the dossier
- `screenshots/` — screenshots of the game in play

Entered in the make.fun competition
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).
