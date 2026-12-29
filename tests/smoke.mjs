import assert from 'node:assert/strict';
import { createMatch, beginMatch, throwPlayer, updateMatch } from '../game/src/match.js';
import { launchRock, makeRock, stepPhysics } from '../game/src/physics.js';

const draw = makeRock('player', 720, 791, 1);
launchRock(draw, 720, 0.62, 0);
for (let frame = 0; frame < 1800 && draw.moving; frame += 1) stepPhysics([draw], 1 / 60, false);
assert.equal(draw.moving, false, 'a delivered stone should come naturally to rest');
assert.ok(draw.y >= 150 && draw.y <= 320, `button-weight draw stopped at y=${draw.y}`);

const striker = makeRock('player', 500, 500, 2);
striker.vx = 100;
striker.moving = true;
const target = makeRock('cpu', 530, 500, 3);
stepPhysics([striker, target], 1 / 60, false);
assert.ok(target.vx > 0, 'stone collision should transfer momentum');

const match = createMatch();
beginMatch(match);
assert.equal(match.phase, 'aiWait', 'North House opens when Aanx has the hammer');
let frames = 0;
while (match.phase !== 'gameover' && frames < 25000) {
  if (match.phase === 'aim') throwPlayer(match);
  updateMatch(match, 1 / 30, false);
  frames += 1;
}
assert.equal(match.phase, 'gameover', 'match should finish without manual state changes');
assert.equal(match.ends.length, 6, 'match should play all six ends');
assert.equal(match.totalThrows, 96, 'each team should deliver eight stones per end');
assert.deepEqual(
  match.ends.reduce((totals, end) => ({ player: totals.player + end.player, cpu: totals.cpu + end.cpu }), { player: 0, cpu: 0 }),
  match.scores,
  'end-by-end card should agree with match totals',
);
console.log(`PASS: natural draw, momentum transfer, six ends / 96 throws; final ${match.scores.player}-${match.scores.cpu}`);
