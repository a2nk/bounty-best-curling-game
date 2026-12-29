import { END_COUNT, HOUSE, ROCKS_PER_TEAM } from './config.js';
import { distanceToButton, launchRock, makeRock, stepPhysics } from './physics.js';
import { planComputerShot, throwComputer } from './ai.js';

export function createMatch() {
  const match = {
    rocks: [], ends: [], scores: { player: 0, cpu: 0 }, end: 1, throwNo: 0,
    hammer: 'player', firstTeam: 'cpu', turn: 'cpu', phase: 'title',
    targetX: HOUSE.x, power: 0.62, curl: 0, sweeping: false, paused: false,
    endTimer: 0, aiTimer: 0, nextRockId: 1, lastShot: null, message: 'A quiet sheet. A full house ahead.',
    totalThrows: 0,
  };
  resetMatch(match);
  match.phase = 'title';
  return match;
}

export function resetMatch(match) {
  match.rocks = [];
  match.ends = [];
  match.scores = { player: 0, cpu: 0 };
  match.end = 1;
  match.throwNo = 0;
  match.hammer = 'player';
  match.firstTeam = 'cpu';
  match.turn = 'cpu';
  match.phase = 'aiWait';
  match.endTimer = 0;
  match.aiTimer = 0;
  match.nextRockId = 1;
  match.totalThrows = 0;
  match.message = 'Your end. You have the hammer.';
  match.targetX = HOUSE.x;
  match.power = 0.62;
  match.curl = 0;
  match.sweeping = false;
  match.paused = false;
  match.lastShot = null;
  beginEnd(match, 1);
}

function beginEnd(match, end) {
  match.end = end;
  match.rocks = [];
  match.throwNo = 0;
  match.firstTeam = match.hammer === 'player' ? 'cpu' : 'player';
  match.turn = match.firstTeam;
  match.phase = match.turn === 'cpu' ? 'aiWait' : 'aim';
  match.aiTimer = match.turn === 'cpu' ? 0.8 : 0;
  match.targetX = HOUSE.x;
  match.power = 0.62;
  match.curl = 0;
  match.message = match.hammer === 'player' ? 'You hold the hammer. Read the ice.' : 'North House has last rock.';
}

export function beginMatch(match) {
  resetMatch(match);
}

export function throwPlayer(match) {
  if (match.phase !== 'aim' || match.turn !== 'player') return false;
  const rock = makeRock('player', HOUSE.x, 791, match.nextRockId++);
  match.rocks.push(rock);
  launchRock(rock, match.targetX, match.power, match.curl, match.sweeping);
  match.lastShot = { team: 'player', label: 'your shot', targetX: match.targetX };
  match.totalThrows += 1;
  match.phase = 'moving';
  match.message = match.sweeping ? 'Sweeping! Faster line, a little extra glide.' : 'Stone away. Watch its curl.';
  match.sweeping = false;
  return true;
}

function scoreEnd(match) {
  const sorted = match.rocks.filter((r) => r.scored).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  const winner = sorted[0]?.team;
  let points = 0;
  if (winner) {
    for (const rock of sorted) {
      if (rock.team !== winner) break;
      if (sorted.some((other) => other.team !== winner && distanceToButton(other) < distanceToButton(rock))) break;
      points += 1;
    }
  }
  const playerPoints = winner === 'player' ? points : 0;
  const cpuPoints = winner === 'cpu' ? points : 0;
  match.scores.player += playerPoints;
  match.scores.cpu += cpuPoints;
  match.ends.push({ end: match.end, player: playerPoints, cpu: cpuPoints, hammer: match.hammer });
  if (playerPoints > 0) match.hammer = 'cpu';
  else if (cpuPoints > 0) match.hammer = 'player';
  match.message = playerPoints ? `You score ${playerPoints} ${playerPoints === 1 ? 'stone' : 'stones'}!` :
    cpuPoints ? `North House scores ${cpuPoints}.` : 'Blank end. Hammer stays put.';
  if (match.end >= END_COUNT) {
    match.phase = 'gameover';
  } else {
    match.phase = 'endResult';
  }
}

export function updateMatch(match, dt, sweepHeld) {
  if (match.paused || match.phase === 'title' || match.phase === 'gameover') return [];
  if (match.phase === 'moving') {
    const collisions = stepPhysics(match.rocks, dt, sweepHeld);
    if (!match.rocks.some((r) => r.moving)) {
      match.throwNo += 1;
      if (match.throwNo >= ROCKS_PER_TEAM * 2) {
        match.phase = 'settling';
        match.endTimer = 0.9;
        match.message = 'Last rock down. Measuring the house…';
      } else {
        match.turn = match.turn === 'player' ? 'cpu' : 'player';
        match.phase = match.turn === 'cpu' ? 'aiWait' : 'aim';
        match.aiTimer = 0.72;
        match.message = match.turn === 'player' ? 'Your stone. Pick your weight.' : 'North House is lining up.';
        match.targetX = HOUSE.x;
      }
    }
    return collisions;
  }
  if (match.phase === 'aiWait') {
    match.aiTimer -= dt;
    if (match.aiTimer <= 0) {
      const shot = planComputerShot(match);
      throwComputer(match, shot);
      match.totalThrows += 1;
      match.phase = 'moving';
      match.message = `North House: ${shot.label}.`;
    }
  } else if (match.phase === 'settling') {
    match.endTimer -= dt;
    if (match.endTimer <= 0) scoreEnd(match);
  } else if (match.phase === 'endResult') {
    match.endTimer -= dt;
    if (match.endTimer <= 0) beginEnd(match, match.end + 1);
  }
  return [];
}

export function seedScene(match, scene) {
  beginMatch(match);
  match.phase = 'aim';
  const layouts = {
    cover: [
      ['player', 701, 250], ['cpu', 736, 267], ['player', 670, 301], ['cpu', 780, 325],
      ['player', 718, 365], ['cpu', 658, 402], ['player', 784, 437], ['cpu', 724, 482],
      ['player', 682, 528], ['cpu', 760, 574], ['player', 716, 620],
    ],
    aim: [
      ['cpu', 728, 281], ['player', 765, 340], ['cpu', 672, 411], ['player', 733, 478],
      ['cpu', 698, 550], ['player', 752, 603],
    ],
    sweep: [
      ['player', 720, 245], ['cpu', 749, 270], ['player', 682, 314], ['cpu', 780, 368],
      ['player', 704, 430], ['cpu', 758, 496], ['player', 680, 552],
    ],
    scoreboard: [
      ['cpu', 707, 247], ['player', 739, 271], ['player', 672, 300], ['cpu', 773, 327],
      ['player', 722, 354], ['cpu', 661, 399], ['player', 779, 443], ['cpu', 727, 475],
      ['player', 680, 524], ['cpu', 764, 570], ['player', 715, 614], ['cpu', 682, 667],
      ['player', 754, 700], ['cpu', 714, 735], ['player', 687, 765],
    ],
  };
  match.rocks = (layouts[scene] || layouts.cover).map(([team, x, y]) => makeRock(team, x, y, match.nextRockId++));
  match.throwNo = scene === 'scoreboard' ? 14 : scene === 'cover' ? 5 : 5;
  match.end = scene === 'scoreboard' ? 6 : scene === 'aim' ? 3 : scene === 'cover' ? 4 : 2;
  match.scores = scene === 'scoreboard' ? { player: 7, cpu: 5 } :
    scene === 'cover' ? { player: 2, cpu: 2 } : { player: 2, cpu: 1 };
  match.ends = scene === 'scoreboard'
    ? [{ end: 1, player: 4, cpu: 0 }, { end: 2, player: 0, cpu: 2 }, { end: 3, player: 3, cpu: 0 }, { end: 4, player: 0, cpu: 1 }, { end: 5, player: 0, cpu: 2 }]
    : scene === 'cover'
      ? [{ end: 1, player: 2, cpu: 0 }, { end: 2, player: 0, cpu: 1 }, { end: 3, player: 0, cpu: 1 }]
      : [{ end: 1, player: 2, cpu: 0 }, { end: 2, player: 0, cpu: 1 }];
  match.hammer = 'player';
  match.firstTeam = 'cpu';
  match.turn = 'player';
  match.targetX = scene === 'aim' ? 670 : HOUSE.x + 98;
  match.power = scene === 'aim' ? 0.78 : 0.56;
  match.curl = scene === 'aim' ? -0.75 : 0.42;
  match.message = scene === 'scoreboard' ? 'End six • last stone. Every inch counts.' :
    scene === 'aim' ? 'Aim through the port. Heavy draw or a gentle tap?' : 'Read the pebble. House is crowded.';
  match.phase = scene === 'scoreboard' ? 'settling' : 'aim';
  if (scene === 'sweep') {
    const live = makeRock('player', 710, 512, match.nextRockId++);
    live.vx = 30; live.vy = -215; live.curl = 0.7; live.moving = true;
    live.trail = Array.from({ length: 20 }, (_, i) => ({ x: 710 - Math.sin(i / 5) * 12, y: 710 - i * 10, t: 1 - i / 22 }));
    match.rocks.push(live);
    match.phase = 'moving';
    match.sweeping = true;
    match.message = 'Sweep! Keep the line alive through the port.';
  } else if (scene === 'cover') {
    const rock = match.rocks[6];
    rock.trail = Array.from({ length: 28 }, (_, i) => ({ x: 783 - i * 2.1, y: 455 + i * 5, t: 1 - i / 31 }));
  }
}

export function closestTeam(match) {
  const sorted = match.rocks.filter((r) => r.scored).sort((a, b) => distanceToButton(a) - distanceToButton(b));
  return sorted[0]?.team ?? null;
}
