const HIT = {
  throw: { x: 1120, y: 780, w: 260, h: 76 },
  pause: { x: 1334, y: 28, w: 72, h: 54 },
  new: { x: 1110, y: 870, w: 270, h: 46 },
  help: { x: 1235, y: 28, w: 84, h: 54 },
  power: { x: 1070, y: 278, w: 310, h: 28 },
  curl: { x: 1075, y: 378, w: 300, h: 28 },
};

export function createInput(canvas, match, audio) {
  const pointer = { x: 0, y: 0, down: false, moved: false };
  const keys = new Set();
  let sweepHeld = false;
  let throwPressed = false;
  let newPressed = false;
  let pausePressed = false;
  let helpPressed = false;
  let soundPressed = false;
  let sweepActivity = 0;
  const mapPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1440, rect.height / 960);
    return { x: (event.clientX - rect.left - (rect.width - 1440 * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - 960 * scale) / 2) / scale };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = mapPoint(event);
    pointer.moved = Math.hypot(p.x - pointer.x, p.y - pointer.y) > 1.8;
    if (pointer.down && pointer.moved) sweepActivity += 1;
    pointer.x = p.x;
    pointer.y = p.y;
    if (pointer.down && match.phase === 'aim' && p.x > 430 && p.x < 1010 && p.y < 720) {
      match.targetX = Math.max(475, Math.min(965, p.x));
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = mapPoint(event);
    pointer.x = p.x; pointer.y = p.y; pointer.down = true; pointer.moved = false;
    canvas.setPointerCapture(event.pointerId);
    if (match.phase === 'help') helpPressed = true;
    else if (match.phase === 'paused') pausePressed = true;
    else if (inside(p, HIT.power)) match.power = sliderValue(p.x, HIT.power, 0.25, 1);
    else if (inside(p, HIT.curl)) match.curl = sliderValue(p.x, HIT.curl, -1, 1);
    else if (inside(p, HIT.throw) && match.phase === 'aim') throwPressed = true;
    else if (inside(p, HIT.new)) newPressed = true;
    else if (inside(p, HIT.pause)) pausePressed = true;
    else if (inside(p, HIT.help)) helpPressed = true;
    else if (p.x > 1070 && p.y < 100) soundPressed = true;
    else if (match.phase === 'title' || match.phase === 'gameover') throwPressed = true;
    else if (p.x > 430 && p.x < 1010 && p.y < 720) match.targetX = Math.max(475, Math.min(965, p.x));
  });
  canvas.addEventListener('pointerup', () => { pointer.down = false; sweepHeld = false; });
  canvas.addEventListener('pointercancel', () => { pointer.down = false; sweepHeld = false; });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    keys.add(event.code);
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') throwPressed = true;
    if (event.code === 'KeyP' || event.code === 'Escape') pausePressed = true;
    if (event.code === 'KeyH' || event.code === 'Slash') helpPressed = true;
    if (event.code === 'KeyR') newPressed = true;
    if (event.code === 'KeyM') soundPressed = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => { keys.clear(); pointer.down = false; sweepHeld = false; });

  function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
  function sliderValue(x, r, min, max) { return min + Math.max(0, Math.min(1, (x - r.x) / r.w)) * (max - min); }
  return {
    update(dt) {
      if (match.phase === 'aim') {
        if (keys.has('ArrowLeft') || keys.has('KeyA')) match.targetX -= 180 * dt;
        if (keys.has('ArrowRight') || keys.has('KeyD')) match.targetX += 180 * dt;
        match.targetX = Math.max(475, Math.min(965, match.targetX));
        if (keys.has('ArrowUp') || keys.has('KeyW')) match.power = Math.min(1, match.power + dt * 0.35);
        if (keys.has('ArrowDown') || keys.has('KeyS')) match.power = Math.max(0.25, match.power - dt * 0.35);
        if (keys.has('KeyQ')) match.curl = Math.max(-1, match.curl - dt * 0.9);
        if (keys.has('KeyE')) match.curl = Math.min(1, match.curl + dt * 0.9);
      }
      sweepHeld = keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyF') || pointer.down && pointer.moved;
      const moving = match.rocks.find((r) => r.team === 'player' && r.moving);
      if (sweepHeld && moving) {
        sweepActivity += dt * 6;
        if (pointer.down && pointer.moved) audio.brush();
      }
      pointer.moved = false;
      if (sweepActivity > 0) sweepActivity = Math.max(0, sweepActivity - dt * 3);
      const result = { throwPressed, newPressed, pausePressed, helpPressed, soundPressed, sweepHeld, sweepActivity };
      throwPressed = newPressed = pausePressed = helpPressed = soundPressed = false;
      return result;
    },
    get pointer() { return pointer; },
  };
}
