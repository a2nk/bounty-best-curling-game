import { HOUSE, ROCK_RADIUS, SHEET } from './config.js';

const DRAG = 54;
const CURL_FORCE = 0.09;
const REST_SPEED = 5;

export function makeRock(team, x, y, id) {
  return { team, x, y, vx: 0, vy: 0, curl: 0, id, moving: false, scored: true, trail: [] };
}

export function launchRock(rock, targetX, power, curl, sweep = false) {
  const dx = targetX - rock.x;
  const dy = HOUSE.y - rock.y;
  const length = Math.hypot(dx, dy) || 1;
  const speed = 105 + power * 230 + (sweep ? 12 : 0);
  rock.vx = dx / length * speed;
  rock.vy = dy / length * speed;
  rock.curl = curl;
  rock.moving = true;
  rock.scored = true;
  rock.trail.length = 0;
}

function collide(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const minDistance = ROCK_RADIUS * 2;
  if (distance === 0 || distance >= minDistance) return false;
  const nx = dx / distance;
  const ny = dy / distance;
  const overlap = minDistance - distance;
  a.x -= nx * overlap * 0.51;
  a.y -= ny * overlap * 0.51;
  b.x += nx * overlap * 0.49;
  b.y += ny * overlap * 0.49;
  const relative = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (relative > 0) {
    const impulse = relative * 0.88;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;
  }
  if (Math.hypot(a.vx, a.vy) > REST_SPEED) a.moving = true;
  if (Math.hypot(b.vx, b.vy) > REST_SPEED) b.moving = true;
  return true;
}

export function stepPhysics(rocks, dt, sweeping = false) {
  const collisions = [];
  for (const rock of rocks) {
    if (!rock.moving) continue;
    const speed = Math.hypot(rock.vx, rock.vy);
    if (speed <= REST_SPEED) {
      rock.vx = rock.vy = 0;
      rock.moving = false;
      continue;
    }
    const curl = rock.curl * CURL_FORCE * speed * dt;
    rock.vx += -rock.vy / speed * curl;
    rock.vy += rock.vx / speed * curl;
    const drag = Math.max(0, 1 - (DRAG - (sweeping ? 14 : 0)) * dt / Math.max(speed, 1));
    rock.vx *= drag;
    rock.vy *= drag;
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    if (sweeping) {
      rock.trail.push({ x: rock.x, y: rock.y, t: 1 });
      if (rock.trail.length > 34) rock.trail.shift();
    }
    if (rock.x < SHEET.left + 12 || rock.x > SHEET.right - 12 || rock.y < SHEET.top + 10 || rock.y > SHEET.bottom - 10) {
      rock.scored = false;
    }
  }
  for (let i = 0; i < rocks.length; i += 1) {
    const a = rocks[i];
    if (!a.scored) continue;
    for (let j = i + 1; j < rocks.length; j += 1) {
      const b = rocks[j];
      if (!b.scored) continue;
      if (collide(a, b)) collisions.push([a, b]);
    }
  }
  for (const rock of rocks) {
    if (rock.x < SHEET.left - 46 || rock.x > SHEET.right + 46 || rock.y < SHEET.top - 46 || rock.y > SHEET.bottom + 46) {
      rock.scored = false;
      rock.moving = false;
    }
  }
  return collisions;
}

export function distanceToButton(rock) {
  return Math.hypot(rock.x - HOUSE.x, rock.y - HOUSE.y);
}
