import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { beginMatch, createMatch, resetMatch, seedScene, throwPlayer, updateMatch } from './match.js';
import { createRenderer } from './render.js';

const canvas = document.querySelector('#rink');
const announcer = document.querySelector('#announcer');
const match = createMatch();
const audio = createAudio();
const renderer = createRenderer(canvas);
const input = createInput(canvas, match, audio);
const params = new URLSearchParams(location.search);
const shotScene = params.get('shot');
let last = performance.now();
let inputState = {};
let muted = false;
let collisionCooldown = 0;
let pausedPhase = 'aim';
let helpPhase = 'aim';

if (shotScene) seedScene(match, shotScene);
function announce(value) { announcer.textContent = value; }
function processActions(actions) {
  if (actions.soundPressed) muted = audio.toggle();
  if (actions.newPressed) {
    resetMatch(match); announce('New six-end match. North House has the first stone.');
    audio.stone();
  }
  if (actions.helpPressed) {
    if (match.phase === 'help') match.phase = helpPhase;
    else if (match.phase === 'aim' || match.phase === 'moving') { helpPhase = match.phase; match.phase = 'help'; }
  }
  if (actions.pausePressed) {
    if (match.phase === 'paused') match.phase = pausedPhase;
    else if (match.phase === 'help') match.phase = helpPhase;
    else if (match.phase !== 'title' && match.phase !== 'gameover' && match.phase !== 'endResult') { pausedPhase = match.phase; match.phase = 'paused'; }
    else if (match.phase === 'title') beginMatch(match);
    else if (match.phase === 'gameover') resetMatch(match);
  }
  if (actions.throwPressed) {
    if (match.phase === 'title') beginMatch(match);
    else if (match.phase === 'gameover') resetMatch(match);
    else if (match.phase === 'paused') match.phase = pausedPhase;
    else if (match.phase === 'help') match.phase = helpPhase;
    else if (match.phase === 'aim' && throwPlayer(match)) { audio.stone(); announce(match.message); }
  }
}
function frame(now) {
  const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
  last = now;
  inputState = input.update(dt);
  if (shotScene === 'sweep') inputState.sweepHeld = true;
  processActions(inputState);
  const collisions = shotScene === 'sweep' ? [] : updateMatch(match, dt, inputState.sweepHeld);
  if (collisions.length && collisionCooldown <= 0) {
    audio.collision(); collisionCooldown = 0.13;
  }
  collisionCooldown = Math.max(0, collisionCooldown - dt);
  if (match.phase === 'endResult' || match.phase === 'gameover') announce(match.message);
  renderer.draw(match, inputState, now, muted);
  requestAnimationFrame(frame);
}
window.__houseHammer = { match, beginMatch, resetMatch, seedScene };
announce(shotScene ? `Screenshot scene: ${shotScene}` : 'House and Hammer. Click or press Space to take your place.');
requestAnimationFrame(frame);
