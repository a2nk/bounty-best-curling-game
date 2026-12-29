import { HACK, HOUSE } from './config.js';
import { distanceToButton, launchRock, makeRock } from './physics.js';

function closestRocks(rocks) {
  return rocks.filter((r) => r.scored).sort((a, b) => distanceToButton(a) - distanceToButton(b));
}

export function planComputerShot(match) {
  const sorted = closestRocks(match.rocks);
  const own = sorted.find((r) => r.team === 'cpu');
  const enemy = sorted.find((r) => r.team === 'player');
  let targetX = HOUSE.x + (Math.random() - 0.5) * 15;
  let power = 0.59;
  let curl = Math.random() < 0.5 ? -0.22 : 0.22;
  let label = 'draw to the button';
  if (enemy && (!own || distanceToButton(enemy) < distanceToButton(own) + 10)) {
    targetX = HACK.x + (enemy.x - HACK.x) * (HACK.y - HOUSE.y) / (HACK.y - enemy.y);
    const distance = Math.hypot(enemy.x - HACK.x, enemy.y - HACK.y);
    const desiredSpeed = Math.sqrt(2 * 54 * distance) + 15;
    power = Math.max(0.28, Math.min(0.83, (desiredSpeed - 105) / 230));
    label = 'take-out attempt';
  } else if (own && distanceToButton(own) < 70 && Math.random() < 0.58) {
    targetX = own.x + (Math.random() - 0.5) * 48;
    power = 0.48;
    label = 'guard the counting stone';
  } else {
    targetX += (Math.random() - 0.5) * 70;
  }
  return { targetX, power, curl, label };
}

export function throwComputer(match, shot) {
  const rock = makeRock('cpu', HOUSE.x + (Math.random() - 0.5) * 12, 791, match.nextRockId++);
  match.rocks.push(rock);
  launchRock(rock, shot.targetX, shot.power, shot.curl);
  rock.vx += (Math.random() - 0.5) * 9;
  rock.vy *= 0.99;
  match.lastShot = { team: 'cpu', label: shot.label, targetX: shot.targetX };
  return rock;
}
