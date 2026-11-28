# Gobbler's Great Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/ansunchiang/turkey-run-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/ansunchiang/turkey-run-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

Gobbler's Great Escape is a top-down Thanksgiving stealth-action escape game where you play a clever turkey trying to stay off the dinner table. Outsmart a relentless farmer across three escalating stages—the Farmyard, the Barn, and the Farmhouse Kitchen—by hiding in cover, dashing over obstacles, tossing corn lures, and dodging roaring ovens and flying carving knives.

## How to Run

Start the local server:

```bash
node serve.ts
```

Then open [http://localhost:8080](http://localhost:8080) in a desktop browser.

To package the game and generate the dossier:

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Controls

- **Move:** `WASD` or Arrow keys, or hold Left Mouse Button to run toward the cursor
- **Sprint:** Hold `Shift` (faster, drains stamina, alerts the farmer with noise)
- **Flap Dash:** `Space` (short burst dash with cooldown; hops over puddles and low obstacles)
- **Hide:** Stand still inside bushes, hay piles, or barrels to vanish from the farmer's sight
- **Toss Corn Lure:** Click (quick click or Right-Click) or press `E` to throw a corn kernel and distract the farmer
- **Pause:** `P` or `Esc`
- **Mute Audio:** `M`
- **Restart (End Screen):** `R` or Click
