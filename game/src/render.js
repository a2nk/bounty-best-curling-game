import { COLORS, END_COUNT, HACK, HOUSE, ROCKS_PER_TEAM, SHEET, TEAM, VIEW } from './config.js';

const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const BUTTON = { throw: { x: 1120, y: 780, w: 260, h: 76 }, pause: { x: 1334, y: 28, w: 72, h: 54 }, help: { x: 1235, y: 28, w: 84, h: 54 }, new: { x: 1110, y: 870, w: 270, h: 46 } };
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let grainSeed = 41;
  const grain = Array.from({ length: 460 }, () => {
    grainSeed = (grainSeed * 1664525 + 1013904223) >>> 0;
    const x = grainSeed / 4294967296 * VIEW.width;
    grainSeed = (grainSeed * 1664525 + 1013904223) >>> 0;
    const y = grainSeed / 4294967296 * VIEW.height;
    return { x, y, r: 0.4 + (grainSeed % 14) / 10, a: 0.025 + (grainSeed % 30) / 1000 };
  });
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    view.x = (canvas.width - VIEW.width * view.scale) / 2;
    view.y = (canvas.height - VIEW.height * view.scale) / 2;
  }
  function rounded(x, y, w, h, r, color, stroke = null) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }
  function text(value, x, y, size, color, weight = 500, align = 'left', tracking = 0) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    if (tracking) {
      ctx.save(); ctx.translate(x, y);
      const width = ctx.measureText(value).width + tracking * (value.length - 1);
      let cursor = align === 'center' ? -width / 2 : align === 'right' ? -width : 0;
      ctx.textAlign = 'left';
      for (const char of value) { ctx.fillText(char, cursor, 0); cursor += ctx.measureText(char).width + tracking; }
      ctx.restore();
    } else ctx.fillText(value, x, y);
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function drawBackground() {
    const bg = ctx.createLinearGradient(0, 0, 1440, 960);
    bg.addColorStop(0, '#19343d'); bg.addColorStop(0.55, '#24414a'); bg.addColorStop(1, '#142b34');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    for (let i = 0; i < grain.length; i += 1) {
      ctx.fillStyle = `rgba(236,245,232,${grain[i].a})`;
      ctx.fillRect(grain[i].x, grain[i].y, grain[i].r, grain[i].r);
    }
    text('AANX CODE  /  CURLING CLUB', 32, 54, 12, '#a7c7c3', 700, 'left', 2);
    text('HOUSE & HAMMER', 32, 91, 28, COLORS.paper, 720, 'left', 0.6);
    text('The quiet game with a loud finish.', 32, 117, 13, '#adc7c4', 450);
    rounded(BUTTON.pause.x, BUTTON.pause.y, BUTTON.pause.w, BUTTON.pause.h, 15, '#31505a', '#66818a');
    text('Ⅱ', 1370, 63, 24, COLORS.paper, 700, 'center');
    rounded(BUTTON.help.x, BUTTON.help.y, BUTTON.help.w, BUTTON.help.h, 15, '#31505a', '#66818a');
    text('?  GUIDE', 1277, 62, 12, COLORS.paper, 700, 'center', 0.5);
  }
  function drawRink() {
    const { left, right, top, bottom } = SHEET;
    rounded(left - 12, top - 12, right - left + 24, bottom - top + 24, 23, '#365d66');
    const ice = ctx.createLinearGradient(left, top, right, bottom);
    ice.addColorStop(0, '#e8f4ef'); ice.addColorStop(0.5, '#d7eaf0'); ice.addColorStop(1, '#c7e1e7');
    rounded(left, top, right - left, bottom - top, 16, ice);
    ctx.save(); ctx.beginPath(); ctx.roundRect(left, top, right - left, bottom - top, 16); ctx.clip();
    for (let i = 0; i < grain.length; i += 1) {
      if (grain[i].x < left || grain[i].x > right || grain[i].y < top || grain[i].y > bottom) continue;
      ctx.fillStyle = `rgba(49,113,133,${grain[i].a * 1.5})`;
      ctx.fillRect(grain[i].x, grain[i].y, grain[i].r * 1.4, 1);
    }
    // Fine pebble and long blade marks give the sheet its own cold, used surface.
    for (let i = 0; i < 40; i += 1) {
      const y = top + 25 + i * 18;
      ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,.18)' : 'rgba(110,162,171,.12)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left + 16, y); ctx.bezierCurveTo(580, y - 3, 840, y + 4, right - 16, y); ctx.stroke();
    }
    ctx.restore();
    // Sheet centerline, back lines, hog lines and tee line.
    line(720, top + 5, 720, bottom - 5, 'rgba(93,143,155,.34)', 1);
    for (const y of [162, 322, 660, 817]) {
      line(left + 5, y, right - 5, y, y === 322 || y === 660 ? '#a84a48' : '#6e9ead', y === 322 || y === 660 ? 3 : 2);
    }
    text('HOG', right - 24, 315, 9, '#9d4c4a', 700, 'right', 1);
    text('HOG', right - 24, 653, 9, '#9d4c4a', 700, 'right', 1);
    text('BACK LINE', right - 22, 155, 8, '#5e8692', 700, 'right', 1);
    // House: familiar four rings, with the button shining through at the center.
    for (let i = HOUSE.rings.length - 1; i >= 0; i -= 1) {
      ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.rings[i], 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#f5f0e2' : i === 1 ? '#bb4540' : '#f5f0e2'; ctx.fill();
      ctx.strokeStyle = 'rgba(30,75,92,.42)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 22, 0, Math.PI * 2); ctx.fillStyle = '#327f9b'; ctx.fill();
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.button, 0, Math.PI * 2); ctx.fillStyle = '#f7f1e4'; ctx.fill();
    text('THE HOUSE', HOUSE.x, 122, 10, '#597f8a', 750, 'center', 2);
    // Hack blocks and delivery area.
    rounded(HACK.x - 31, HACK.y - 5, 62, 16, 5, '#315964');
    rounded(HACK.x - 24, HACK.y - 3, 16, 12, 4, '#a84a48');
    rounded(HACK.x + 8, HACK.y - 3, 16, 12, 4, '#a84a48');
    text('HACK', HACK.x, HACK.y + 32, 9, '#668b94', 700, 'center', 1.5);
  }
  function drawRock(rock, now) {
    if (!rock.scored) return;
    if (rock.trail?.length) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(rock.trail[0].x, rock.trail[0].y);
      for (let i = 1; i < rock.trail.length; i += 1) ctx.lineTo(rock.trail[i].x, rock.trail[i].y);
      ctx.strokeStyle = 'rgba(255,255,247,.34)'; ctx.lineWidth = 19; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,250,.48)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      for (let i = 0; i < rock.trail.length; i += 1) {
        const point = rock.trail[i];
        ctx.beginPath(); ctx.arc(point.x, point.y, 11 + i * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245,248,241,${Math.max(0.018, (point.t ?? (i / rock.trail.length)) * 0.09)})`; ctx.fill();
      }
    }
    const team = TEAM[rock.team];
    ctx.save(); ctx.translate(rock.x, rock.y);
    ctx.fillStyle = 'rgba(24,46,54,.25)'; ctx.beginPath(); ctx.ellipse(2, 6, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2);
    const shade = ctx.createLinearGradient(-12, -12, 13, 15);
    shade.addColorStop(0, team.light); shade.addColorStop(0.62, team.color); shade.addColorStop(1, team.dark);
    ctx.fillStyle = shade; ctx.fill();
    ctx.strokeStyle = '#fff9e9'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-3, -4, 3.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,231,.7)'; ctx.fill();
    ctx.beginPath(); ctx.roundRect(-8, -15, 16, 6, 3); ctx.fillStyle = team.dark; ctx.fill();
    ctx.restore();
    if (rock.moving) {
      const speed = Math.hypot(rock.vx, rock.vy);
      ctx.beginPath(); ctx.arc(rock.x, rock.y, 21 + Math.sin(now / 90) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(246,190,103,${Math.min(0.7, speed / 450)})`; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  function drawScoreboard(match) {
    rounded(30, 144, 358, 262, 20, '#f4f0e5', '#b6c8bc');
    text('CLUB MATCH', 56, 179, 11, '#6d8887', 750, 'left', 1.8);
    text(`END ${String(match.end).padStart(2, '0')}`, 362, 179, 13, '#536d72', 750, 'right', 1);
    line(54, 194, 364, 194, '#c6d6d0', 1);
    ctx.fillStyle = TEAM.player.color; ctx.beginPath(); ctx.arc(63, 231, 7, 0, Math.PI * 2); ctx.fill();
    text('AANX CLUB', 82, 236, 16, COLORS.ink, 700);
    text(String(match.scores.player), 359, 239, 30, TEAM.player.color, 760, 'right');
    ctx.fillStyle = TEAM.cpu.color; ctx.beginPath(); ctx.arc(63, 278, 7, 0, Math.PI * 2); ctx.fill();
    text('NORTH HOUSE', 82, 283, 15, COLORS.ink, 700);
    text(String(match.scores.cpu), 359, 286, 30, TEAM.cpu.color, 760, 'right');
    line(54, 303, 364, 303, '#c6d6d0', 1);
    text('END-BY-END', 56, 329, 10, '#6d8887', 750, 'left', 1.6);
    text('1   2   3   4   5   6', 56, 353, 11, '#668084', 650);
    const values = Array.from({ length: END_COUNT }, (_, i) => match.ends.find((e) => e.end === i + 1));
    for (let i = 0; i < values.length; i += 1) {
      const x = 70 + i * 49;
      if (values[i]) {
        text(values[i].player ? String(values[i].player) : '·', x, 377, 15, TEAM.player.color, 750, 'center');
        text(values[i].cpu ? String(values[i].cpu) : '·', x, 397, 15, TEAM.cpu.color, 750, 'center');
      } else {
        text('—', x, 377, 13, '#9bb0ab', 500, 'center');
        text('—', x, 397, 13, '#9bb0ab', 500, 'center');
      }
    }
    // Hammer and end state stay legible in the cover frame.
    rounded(30, 424, 358, 72, 18, '#2e5059', '#54747b');
    ctx.fillStyle = match.hammer === 'player' ? TEAM.player.color : TEAM.cpu.color;
    ctx.beginPath(); ctx.arc(66, 460, 16, 0, Math.PI * 2); ctx.fill();
    text('H', 66, 466, 15, '#fff8e9', 800, 'center');
    text('HAMMER', 94, 454, 10, '#a9c5c0', 750, 'left', 1.4);
    text(match.hammer === 'player' ? 'AANX CLUB' : 'NORTH HOUSE', 94, 475, 15, '#fff8e9', 700);
    text(match.hammer === 'player' ? 'LAST STONE' : 'LAST STONE', 360, 466, 9, '#e2c48e', 750, 'right', 1);
  }
  function drawTurn(match) {
    rounded(30, 516, 358, 143, 20, '#f4f0e5', '#b6c8bc');
    text('ON THE SHEET', 56, 548, 10, '#6d8887', 750, 'left', 1.6);
    if (match.phase === 'gameover') {
      ctx.fillStyle = '#6f8985'; ctx.beginPath(); ctx.arc(65, 584, 8, 0, Math.PI * 2); ctx.fill();
      text('Match complete', 84, 590, 18, COLORS.ink, 720);
      text('Six ends played', 56, 621, 12, '#698286', 550);
      text('The final house is on the card.', 56, 644, 12, '#698286', 550);
      return;
    }
    const current = match.phase === 'moving' ? match.lastShot?.team : match.turn;
    const color = TEAM[current || 'player'].color;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(65, 584, 8, 0, Math.PI * 2); ctx.fill();
    text(current === 'player' ? 'Your delivery' : 'North House', 84, 590, 18, COLORS.ink, 720);
    const remaining = Math.max(0, ROCKS_PER_TEAM - Math.ceil(match.throwNo / 2));
    text(`${remaining} rocks left`, 56, 621, 12, '#698286', 550);
    const hammer = match.hammer === 'player' ? 'You have last rock' : 'North House has last rock';
    text(hammer, 56, 644, 12, '#698286', 550);
  }
  function drawControlRail(match, inputState, audioMuted) {
    rounded(1040, 144, 370, 516, 22, '#f4f0e5', '#b6c8bc');
    text('SHOT PLAN', 1070, 181, 11, '#6d8887', 750, 'left', 1.8);
    text(match.phase === 'aim' ? 'Shape the delivery' : match.phase === 'moving' ? 'Stone in play' : 'Reading the house', 1070, 214, 21, COLORS.ink, 730);
    line(1070, 232, 1380, 232, '#c6d6d0', 1);
    text('WEIGHT', 1070, 266, 10, '#748c8d', 750, 'left', 1.5);
    text(match.power < 0.44 ? 'DRAW' : match.power > 0.82 ? 'TAKE-OUT' : 'CONTROL', 1380, 266, 10, TEAM.player.color, 800, 'right', 1);
    rounded(1070, 284, 310, 12, 6, '#d3e1da');
    rounded(1070, 284, 310 * match.power, 12, 6, match.power > 0.82 ? '#bc5840' : '#c99145');
    ctx.beginPath(); ctx.arc(1070 + 310 * match.power, 290, 9, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#c99145'; ctx.lineWidth = 2; ctx.stroke();
    text('soft draw', 1070, 316, 10, '#859a97', 500);
    text('firm hit', 1380, 316, 10, '#859a97', 500, 'right');
    text('CURL', 1070, 364, 10, '#748c8d', 750, 'left', 1.5);
    text(match.curl < -0.15 ? 'IN-TURN' : match.curl > 0.15 ? 'OUT-TURN' : 'STRAIGHT', 1380, 364, 10, TEAM.player.color, 800, 'right', 1);
    line(1075, 390, 1375, 390, '#c5d5ce', 3);
    for (const [x, sign] of [[1075, '−'], [1225, '0'], [1375, '+']]) {
      ctx.beginPath(); ctx.arc(x, 390, 8, 0, Math.PI * 2); ctx.fillStyle = '#f4f0e5'; ctx.fill(); ctx.strokeStyle = '#8da6a1'; ctx.lineWidth = 2; ctx.stroke();
      text(sign, x, 418, 13, '#78908e', 650, 'center');
    }
    const routeX = clamp(match.targetX, 475, 965);
    text('AIM LINE', 1070, 454, 10, '#748c8d', 750, 'left', 1.5);
    text(`${Math.round((routeX - HOUSE.x) / 10)} cm`, 1380, 454, 12, COLORS.ink, 700, 'right');
    text('Predicted finish', 1070, 498, 12, '#607a7d', 550);
    text(match.power > 0.76 ? 'Back ring / take-out' : match.power < 0.54 ? 'Front guard' : 'Button-weight draw', 1380, 498, 12, COLORS.ink, 650, 'right');
    rounded(1070, 527, 310, 1, 0, '#c6d6d0');
    text('RELEASE', 1070, 558, 10, '#748c8d', 750, 'left', 1.5);
    text('Space  ·  Enter  ·  button', 1070, 584, 13, COLORS.ink, 620);
    text('SHIFT / F to sweep once moving', 1070, 612, 12, '#668084', 550);
    const done = match.throwNo;
    text('STONES', 1070, 643, 10, '#748c8d', 750, 'left', 1.5);
    for (let i = 0; i < ROCKS_PER_TEAM * 2; i += 1) {
      ctx.beginPath(); ctx.arc(1148 + i * 16, 639, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = i < done ? i % 2 ? TEAM.player.color : TEAM.cpu.color : '#d3e1da'; ctx.fill();
    }
    // Brush indicator, weight line and end points.
    text('BRUSH', 1070, 709, 10, '#cfe0d9', 750, 'left', 1.5);
    const activity = inputState?.sweepActivity || 0;
    for (let i = 0; i < 4; i += 1) {
      rounded(1144 + i * 17, 694, 10, 21, 4, activity > i ? '#e5b35d' : '#57757a');
    }
    text(audioMuted ? 'SOUND OFF' : 'LOCAL SOUND ON  ·  M', 1380, 709, 9, '#cfe0d9', 650, 'right', 0.7);
  }
  function drawStatus(match) {
    rounded(30, 681, 358, 154, 20, '#31535b', '#54747b');
    text('CLUB NOTES', 56, 713, 10, '#a9c5c0', 750, 'left', 1.7);
    const msg = match.message || 'Read the ice.';
    const words = msg.split(' ');
    let row = '', y = 747;
    for (const word of words) {
      const next = row ? `${row} ${word}` : word;
      if (next.length > 34) { text(row, 56, y, 14, '#fff8e9', 570); y += 22; row = word; }
      else row = next;
    }
    text(row, 56, y, 14, '#fff8e9', 570);
    text('A  aim     W/S  weight     Q/E  curl', 56, 797, 10, '#b8d0ca', 550);
    text('P  pause      H  help      R  new match', 56, 817, 10, '#b8d0ca', 550);
  }
  function drawBottomButtons(match) {
    const active = match.phase === 'aim' && match.turn === 'player' && !match.paused;
    rounded(BUTTON.throw.x, BUTTON.throw.y, BUTTON.throw.w, BUTTON.throw.h, 18, active ? '#b6533c' : '#7b8e88', active ? '#d88b64' : '#a9b8ad');
    text(match.phase === 'title' ? 'PLAY THE END' : match.phase === 'gameover' ? 'NEW MATCH' : 'DELIVER STONE', BUTTON.throw.x + BUTTON.throw.w / 2, BUTTON.throw.y + 34, 15, '#fff8e9', 780, 'center', 1);
    text(active ? 'SPACE / ENTER' : match.phase === 'aim' ? 'NORTH HOUSE THINKING' : 'STONE AWAY', BUTTON.throw.x + BUTTON.throw.w / 2, BUTTON.throw.y + 55, 9, '#f4d8c0', 650, 'center', 1);
    rounded(BUTTON.new.x, BUTTON.new.y, BUTTON.new.w, BUTTON.new.h, 13, '#31535b', '#67858a');
    text('R   NEW MATCH', 1245, 899, 11, '#f3eddf', 700, 'center', 1);
  }
  function drawAim(match, now) {
    if (match.phase !== 'aim' || match.turn !== 'player') return;
    const from = { x: 720, y: 791 };
    const dx = match.targetX - from.x;
    const targetDistance = Math.hypot(dx, HOUSE.y - from.y);
    const speed = 105 + match.power * 230;
    const lineLength = Math.min(690, speed * speed / (2 * 54));
    const ex = from.x + dx / targetDistance * lineLength;
    const ey = from.y + (HOUSE.y - from.y) / targetDistance * lineLength;
    ctx.save(); ctx.setLineDash([6, 9]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(181,93,61,.64)';
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(ex, ey, 17, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(181,93,61,.75)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(ex, ey, 3, 0, Math.PI * 2); ctx.fillStyle = '#b6533c'; ctx.fill();
    const playerRocks = match.rocks.filter((r) => r.team === 'player' && r.scored).length;
    const startX = 720 + Math.sin(now / 500) * 1.4;
    ctx.beginPath(); ctx.arc(startX, 791, 15, 0, Math.PI * 2); ctx.fillStyle = TEAM.player.color; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(startX - 4, 787, 3, 0, Math.PI * 2); ctx.fillStyle = '#f4c5a6'; ctx.fill();
    text('STONE IN HAND', 720, 754, 9, '#537a83', 750, 'center', 1.5);
    // Aim target follows the actual preview point as a tactile visual cue.
    text(`ROCK ${Math.min(8, playerRocks + 1)} / 8`, 720, 850, 8, '#66858b', 700, 'center', 1);
    ctx.restore();
  }
  function drawBrush(match, inputState, now) {
    const rock = match.rocks.find((r) => r.team === 'player' && r.moving);
    if (!rock || !(inputState?.sweepHeld || match.sweeping)) return;
    for (let i = 0; i < 7; i += 1) {
      const offset = (i - 3) * 4;
      ctx.beginPath(); ctx.moveTo(rock.x - 12 + offset, rock.y + 19); ctx.lineTo(rock.x + 10 + offset, rock.y + 43);
      ctx.strokeStyle = `rgba(252,252,238,${0.18 + Math.sin(now / 30 + i) * 0.12})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(rock.x, rock.y + 31, 27, 38, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5b35d'; ctx.lineWidth = 2; ctx.stroke();
    text('SWEEP!', rock.x, rock.y + 68, 11, '#a85a40', 850, 'center', 1.5);
  }
  function drawEndsTable(match) {
    rounded(1040, 144, 370, 516, 22, '#f4f0e5', '#b6c8bc');
    text('THE CARD', 1070, 181, 11, '#6d8887', 750, 'left', 1.8);
    text('FINAL HOUSE', 1380, 181, 10, '#6d8887', 750, 'right', 1.4);
    line(1070, 198, 1380, 198, '#c6d6d0', 1);
    text('END', 1070, 227, 10, '#829794', 700);
    text('AANX', 1215, 227, 10, TEAM.player.color, 750, 'center', 1);
    text('NORTH', 1345, 227, 10, TEAM.cpu.color, 750, 'center', 1);
    for (let i = 0; i < END_COUNT; i += 1) {
      const y = 266 + i * 47;
      if (i + 1 === match.end) rounded(1064, y - 22, 314, 38, 11, '#e4e9dc');
      text(String(i + 1).padStart(2, '0'), 1070, y, 13, '#59777c', 700);
      const score = match.ends.find((e) => e.end === i + 1);
      text(score ? String(score.player) : '—', 1215, y, 15, score?.player ? TEAM.player.color : '#9daea7', 700, 'center');
      text(score ? String(score.cpu) : '—', 1345, y, 15, score?.cpu ? TEAM.cpu.color : '#9daea7', 700, 'center');
    }
    line(1070, 560, 1380, 560, '#c6d6d0', 1);
    text('TOTAL', 1070, 594, 11, '#607a7d', 750, 'left', 1);
    text(String(match.scores.player), 1215, 598, 23, TEAM.player.color, 800, 'center');
    text(String(match.scores.cpu), 1345, 598, 23, TEAM.cpu.color, 800, 'center');
    rounded(1070, 620, 310, 24, 12, '#e4e9dc');
    text(match.scores.player === match.scores.cpu ? 'Tied match — one more end?' : match.scores.player > match.scores.cpu ? 'AANX CLUB TAKES THE MATCH' : 'NORTH HOUSE TAKES THE MATCH', 1225, 637, 9, COLORS.ink, 750, 'center', 0.6);
  }
  function drawOverlay(match) {
    if (match.phase === 'title') {
      ctx.fillStyle = 'rgba(14,32,39,.63)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      rounded(328, 256, 784, 422, 28, '#f4f0e5', '#e7d8ba');
      text('AANX CODE PRESENTS', 720, 315, 11, '#748b83', 750, 'center', 2.8);
      text('HOUSE &', 720, 393, 53, COLORS.ink, 800, 'center', 2);
      text('HAMMER', 720, 452, 53, TEAM.player.color, 800, 'center', 3);
      text('A little club curling, with a lot on the line.', 720, 493, 17, '#607a7d', 550, 'center');
      text('6 ENDS  ·  8 STONES EACH  ·  YOU AGAINST NORTH HOUSE', 720, 535, 11, '#718984', 750, 'center', 1.2);
      rounded(514, 569, 412, 60, 16, TEAM.player.color);
      text('TAKE YOUR PLACE ON THE HACK', 720, 607, 14, '#fff8e9', 750, 'center', 1.4);
    } else if (match.phase === 'paused' || match.phase === 'help') {
      ctx.fillStyle = 'rgba(14,32,39,.68)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      rounded(365, 264, 710, 410, 25, '#f4f0e5', '#d2ded3');
      const help = match.phase === 'help';
      text(help ? 'READ THE ICE' : 'TIME OUT', 720, 328, 34, COLORS.ink, 800, 'center', 1.5);
      const lines = help ? ['Click the sheet to set your aim. A / D nudges your line.',
        'W / S changes weight: draw, guard, freeze or take-out.',
        'Q / E adds curl. Space delivers. Hold SHIFT or F to sweep.',
        'P pauses, H opens this card, R starts a new match, M mutes.'] :
        ['The rink will wait. Your match state is safe.',
          'A / D aim · W / S weight · Q / E curl · Space release',
          'Hold SHIFT or F while your stone is moving to sweep.'];
      lines.forEach((value, i) => text(value, 720, 405 + i * 43, 14, '#607a7d', 550, 'center'));
      text(help ? 'PRESS H OR CLICK TO RETURN' : 'PRESS P OR CLICK TO RESUME', 720, 622, 12, TEAM.player.color, 800, 'center', 1.2);
    } else if (match.phase === 'endResult' || match.phase === 'gameover') {
      ctx.fillStyle = 'rgba(14,32,39,.56)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      rounded(395, 304, 650, 310, 25, '#f4f0e5', '#d2ded3');
      const finished = match.phase === 'gameover';
      const winner = match.scores.player > match.scores.cpu ? 'AANX CLUB WINS' : match.scores.player < match.scores.cpu ? 'NORTH HOUSE WINS' : 'ALL SQUARE';
      text(finished ? winner : `END ${match.end} IS IN THE BOOK`, 720, 372, 26, finished ? TEAM.player.color : COLORS.ink, 800, 'center', 1.1);
      text(match.message, 720, 418, 15, '#617b7d', 550, 'center');
      text(`${match.scores.player}  —  ${match.scores.cpu}`, 720, 486, 48, COLORS.ink, 800, 'center');
      text('AANX CLUB                             NORTH HOUSE', 720, 523, 10, '#768e89', 700, 'center', 1);
      text(finished ? 'R  NEW MATCH' : 'NEXT END IN A MOMENT', 720, 574, 12, TEAM.player.color, 800, 'center', 1.4);
    }
  }
  function draw(match, inputState, now, muted) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#172d36'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBackground(); drawRink();
    for (const rock of match.rocks) drawRock(rock, now);
    drawAim(match, now); drawBrush(match, inputState, now);
    drawScoreboard(match); drawTurn(match); drawStatus(match);
    if (match.phase === 'gameover') drawEndsTable(match);
    else drawControlRail(match, inputState, muted);
    drawBottomButtons(match);
    if (match.paused || match.phase === 'help' || match.phase === 'title' || match.phase === 'endResult' || match.phase === 'gameover') drawOverlay(match);
    if ((inputState?.sweepHeld || match.sweeping) && match.phase === 'moving') {
      const rock = match.rocks.find((r) => r.team === 'player' && r.moving);
      if (rock) {
        for (let i = 0; i < 5; i += 1) {
          ctx.beginPath(); ctx.moveTo(rock.x - 14 + i * 6, rock.y + 20); ctx.lineTo(rock.x - 8 + i * 6, rock.y + 45);
          ctx.strokeStyle = `rgba(255,255,248,${0.36 + Math.sin(now / 34 + i) * 0.18})`; ctx.lineWidth = 3; ctx.stroke();
        }
        text('SWEEP!', rock.x, rock.y + 65, 11, '#9e533d', 850, 'center', 1);
      }
    }
  }
  resize(); window.addEventListener('resize', resize);
  return { draw };
}
