# House & Hammer

[![Make.fun bounty](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![Bounty rank](https://make.fun/badge/best-curling-game-20261228-2125/a2nk/bounty-best-curling-game/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![Bounty reward](https://make.fun/badge/best-curling-game-20261228-2125/a2nk/bounty-best-curling-game/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

**A small club rink, a full house, and one last stone.** House & Hammer is an original curling game by Aanx Code. Play a six-end match against North House, read the ice, and decide whether the moment calls for a quiet draw, a guard, a freeze, a raise or a satisfying take-out.

## Play

Open `game/index.html` from any static file server. With Node 22, run `node serve.ts` from the repository root and visit `http://localhost:8080`. There is no build step, download, account, or internet dependency in the game.

- Click a spot on the sheet to aim; A/D also nudge the line.
- W/S changes weight from draw to take-out. Q/E adds curl.
- Press Space, Enter, or **Deliver Stone** to throw.
- Hold Shift or F while your stone is moving to sweep; mouse movement while held brushes too.
- P pauses, H opens the controls card, R starts a new match, and M toggles locally generated sound.
- Click the weight and curl rails to set them directly. The guide and predicted shot readout stay on screen as you plan.

The match plays alternating deliveries and six ends of eight stones per team. Scoring a point hands the hammer to the other side; a blank end keeps it. The score card, current turn, rock count, hammer, and end-by-end results remain visible while you play.

## Under the hood

The game is plain static HTML, CSS, and small ES modules under `game/`. `physics.js` handles sliding, curl, friction and momentum-sharing collisions; `match.js` owns the ends, hammer and scoring; and `ai.js` chooses draws, guards and take-outs. Rendering, input and locally synthesized WebAudio each have their own module. Four screenshot scenes use the same game renderer.
