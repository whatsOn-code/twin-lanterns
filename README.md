# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/whatsOn-code/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/whatsOn-code/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that plays offline in a
desktop browser from its own files — no network, no dependencies.

Three hand-drawn canvas scenes, seven differences hidden in each twin:

1. **Harbor Dawn** — fishing boats, a lighthouse, first light
2. **Night Market** — lanterns, stalls and one cat
3. **Observatory Hill** — a telescope above the pines

## How to play

Open `game/index.html`. Click either picture where it differs from its
twin. Found differences get a green marker on both panels; the HUD
counts how many are still hiding. Streaks earn bonus points, a miss
costs 5 seconds and 25 points, and you have 3 lantern hints per scene.
Keyboard: arrow keys move the crosshair, Enter marks, Tab switches
panel, H = hint, R = restart. Sound is synthesized with WebAudio.

`node main.ts` (Node 22) stages `game/` + `screenshots/` and writes
`dossier.json`, resolving every path from its own location so it runs
from any working directory.

MIT licensed — see `LICENSE`.
