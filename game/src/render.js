// All drawing for Gobble Dash: the autumn farm, the turkey, the farmer,
// the dangers, the HUD and the screens. Everything is drawn with canvas
// paths — no image files — in one warm harvest palette.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, stageAt } from './config.js';

const SKY_TOP = ['#f7b267', '#f4845f', '#8e4a5b'];
const SKY_BOTTOM = ['#fbe3b9', '#fbc4a0', '#c97b63'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, SKY_TOP[stage]);
  grad.addColorStop(1, SKY_BOTTOM[stage]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y + 4);
  // A low harvest sun.
  ctx.fillStyle = 'rgba(255, 236, 170, 0.9)';
  ctx.beginPath();
  ctx.arc(1080 - stage * 160, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 200, 0.35)';
  ctx.beginPath();
  ctx.arc(1080 - stage * 160, 120, 84, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds, slow parallax.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 - time * 12) % (VIEW_WIDTH + 240) + VIEW_WIDTH + 240) % (VIEW_WIDTH + 240) - 120;
    const cy = 62 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackdrop(ctx, stage, scrollPx) {
  // Far hills.
  ctx.fillStyle = stage === 2 ? '#7d4b57' : '#c96f4a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const wx = x + scrollPx * 0.15;
    ctx.lineTo(x, GROUND_Y - 190 - Math.sin(wx * 0.004) * 46 - Math.cos(wx * 0.0013) * 30);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (stage === 0) drawBarnRow(ctx, scrollPx);
  else if (stage === 1) drawPumpkinVines(ctx, scrollPx);
  else drawKitchenRow(ctx, scrollPx);
}

function drawBarnRow(ctx, scrollPx) {
  const spacing = 460;
  const offset = -(scrollPx * 0.45 % spacing);
  for (let x = offset - spacing; x < VIEW_WIDTH + spacing; x += spacing) {
    // A red barn silhouette with a silo.
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(x + 40, GROUND_Y - 210, 170, 150);
    ctx.beginPath();
    ctx.moveTo(x + 28, GROUND_Y - 210);
    ctx.lineTo(x + 125, GROUND_Y - 268);
    ctx.lineTo(x + 222, GROUND_Y - 210);
    ctx.closePath();
    ctx.fillStyle = '#8c2f24';
    ctx.fill();
    ctx.fillStyle = '#d8d3c3';
    ctx.fillRect(x + 236, GROUND_Y - 288, 40, 228);
    ctx.beginPath();
    ctx.arc(x + 256, GROUND_Y - 288, 20, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(x + 104, GROUND_Y - 152, 42, 92);
  }
}

function drawPumpkinVines(ctx, scrollPx) {
  const spacing = 300;
  const offset = -(scrollPx * 0.45 % spacing);
  ctx.strokeStyle = '#5d7d3a';
  ctx.lineWidth = 5;
  for (let x = offset - spacing; x < VIEW_WIDTH + spacing; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 60);
    ctx.quadraticCurveTo(x + 90, GROUND_Y - 110, x + 190, GROUND_Y - 58);
    ctx.stroke();
    // Pumpkins resting in the field.
    for (const [px, r] of [[52, 26], [150, 19]]) {
      ctx.fillStyle = '#e07b28';
      ctx.beginPath();
      ctx.ellipse(x + px, GROUND_Y - 62 - r + 14, r, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6a4a21';
      ctx.fillRect(x + px - 3, GROUND_Y - 62 - r * 1.7 + 12, 6, 9);
    }
  }
}

function drawKitchenRow(ctx, scrollPx) {
  const spacing = 520;
  const offset = -(scrollPx * 0.45 % spacing);
  for (let x = offset - spacing; x < VIEW_WIDTH + spacing; x += spacing) {
    // The farmhouse kitchen: clapboard wall, a lit window, a stove pipe.
    ctx.fillStyle = '#6e4453';
    ctx.fillRect(x + 30, GROUND_Y - 250, 300, 250);
    ctx.fillStyle = '#593643';
    ctx.fillRect(x + 16, GROUND_Y - 268, 328, 26);
    ctx.fillStyle = '#ffd873';
    ctx.fillRect(x + 84, GROUND_Y - 196, 66, 76);
    ctx.fillRect(x + 210, GROUND_Y - 196, 66, 76);
    ctx.strokeStyle = '#593643';
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 84, GROUND_Y - 196, 66, 76);
    ctx.strokeRect(x + 210, GROUND_Y - 196, 66, 76);
    ctx.fillStyle = '#4c4c55';
    ctx.fillRect(x + 300, GROUND_Y - 330, 22, 70);
    ctx.fillStyle = 'rgba(230,230,230,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + 311, GROUND_Y - 348, 15, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 322, GROUND_Y - 366, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, stage, scrollPx) {
  ctx.fillStyle = stage === 2 ? '#8a5a44' : '#9c6b43';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage === 2 ? '#a4714f' : '#b3814f';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 14);
  // Track dashes rushing past sell the speed.
  ctx.fillStyle = 'rgba(70, 44, 24, 0.35)';
  const spacing = 90;
  const offset = -(scrollPx % spacing);
  for (let x = offset; x < VIEW_WIDTH; x += spacing) {
    ctx.fillRect(x, GROUND_Y + 62, 44, 7);
    ctx.fillRect(x + 30, GROUND_Y + 112, 30, 6);
  }
  // Scattered autumn leaves.
  ctx.fillStyle = '#d98e3a';
  for (let i = 0; i < 9; i++) {
    const lx = ((i * 173 - scrollPx * 1) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
    ctx.beginPath();
    ctx.ellipse(lx, GROUND_Y + 26 + (i % 4) * 30, 8, 4, i, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTurkey(ctx, turkey, time) {
  const { x } = turkey;
  const baseY = turkey.ducking ? GROUND_Y : turkey.y;
  const bob = turkey.onGround && !turkey.ducking ? Math.sin(time * 18) * 3 : 0;
  const y = baseY + bob;
  ctx.save();
  ctx.translate(x, y);
  if (turkey.flash > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

  // Running legs (or tucked while airborne).
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const legSwing = turkey.onGround ? Math.sin(time * 18) * 16 : 8;
  if (!turkey.ducking) {
    ctx.beginPath();
    ctx.moveTo(38, -14);
    ctx.lineTo(38 + legSwing, 0);
    ctx.moveTo(58, -14);
    ctx.lineTo(58 - legSwing, 0);
    ctx.stroke();
  }

  // Tail feathers, fanned in autumn colours.
  const fan = turkey.ducking ? 0.5 : 1;
  const tailColours = ['#8c4a2f', '#c96f2e', '#e8a13a', '#a63d2f', '#7d4b2a'];
  for (let i = 0; i < 5; i++) {
    const angle = (-0.9 + i * 0.32) * fan;
    ctx.save();
    ctx.translate(16, -52);
    ctx.rotate(angle - 0.5);
    ctx.fillStyle = tailColours[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  if (turkey.ducking) ctx.ellipse(52, -26, 52, 24, 0, 0, Math.PI * 2);
  else ctx.ellipse(50, -44, 48, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.beginPath();
  if (turkey.ducking) ctx.ellipse(56, -30, 40, 17, 0, 0, Math.PI * 2);
  else ctx.ellipse(54, -48, 37, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping hard when airborne.
  const flap = turkey.onGround ? Math.sin(time * 18) * 0.15 : Math.sin(time * 26) * 0.55;
  ctx.save();
  ctx.translate(52, turkey.ducking ? -30 : -46);
  ctx.rotate(flap - 0.25);
  ctx.fillStyle = '#5d3a20';
  ctx.beginPath();
  ctx.ellipse(4, 8, 26, 12, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head, stretched forward in a panic.
  const headX = turkey.ducking ? 108 : 92;
  const headY = turkey.ducking ? -38 : -78;
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(turkey.ducking ? 88 : 76, turkey.ducking ? -30 : -52);
  ctx.quadraticCurveTo(headX - 6, headY + 16, headX, headY + 8);
  ctx.stroke();
  ctx.fillStyle = '#c09a76';
  ctx.beginPath();
  ctx.ellipse(headX, headY, 17, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b138';
  ctx.beginPath();
  ctx.moveTo(headX + 13, headY - 2);
  ctx.lineTo(headX + 30, headY + 2);
  ctx.lineTo(headX + 13, headY + 7);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c93b2e';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 12, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // One wide, worried eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 5, headY - 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241812';
  ctx.beginPath();
  ctx.arc(headX + 7, headY - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const { x, y } = farmer;
  ctx.save();
  ctx.translate(x, y);
  const stride = Math.sin(time * 11) * 15;
  // Legs in overalls.
  ctx.strokeStyle = '#3c5a78';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -58);
  ctx.lineTo(6 + stride, 0);
  ctx.moveTo(26, -58);
  ctx.lineTo(26 - stride, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(6 + stride - 4, -6, 20, 7);
  ctx.fillRect(26 - stride - 4, -6, 20, 7);
  // Overalls body.
  ctx.fillStyle = '#46688c';
  roundRect(ctx, -8, -118, 50, 64, 8);
  ctx.fill();
  // Checked shirt arms, one pumping, one reaching for the turkey.
  ctx.strokeStyle = '#b8472f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(2, -108);
  ctx.lineTo(-12, -78 + stride * 0.5);
  ctx.moveTo(34, -108);
  ctx.lineTo(62, -92 + Math.sin(time * 11) * 5);
  ctx.stroke();
  // Head with a straw hat and a determined frown.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(16, -136, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.fillRect(-8, -152, 48, 7);
  ctx.beginPath();
  ctx.ellipse(16, -152, 15, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#241812';
  ctx.fillRect(8, -140, 5, 3);
  ctx.fillRect(21, -140, 5, 3);
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(17, -122, 6, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // The carving fork in his reaching hand.
  ctx.strokeStyle = '#c9ccd4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(62, -92 + Math.sin(time * 11) * 5);
  ctx.lineTo(80, -98 + Math.sin(time * 11) * 5);
  ctx.moveTo(80, -98 + Math.sin(time * 11) * 5);
  ctx.lineTo(88, -106 + Math.sin(time * 11) * 5);
  ctx.moveTo(80, -98 + Math.sin(time * 11) * 5);
  ctx.lineTo(89, -94 + Math.sin(time * 11) * 5);
  ctx.stroke();
  ctx.restore();
}

function drawFence(ctx, o, screenX) {
  ctx.fillStyle = '#8a5a33';
  for (let i = 0; i < 3; i++) {
    const px = screenX + 2 + i * 9;
    ctx.beginPath();
    ctx.moveTo(px, o.y + o.height);
    ctx.lineTo(px, o.y + 8);
    ctx.lineTo(px + 4, o.y);
    ctx.lineTo(px + 8, o.y + 8);
    ctx.lineTo(px + 8, o.y + o.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#a06a3a';
  ctx.fillRect(screenX - 2, o.y + 16, o.width + 4, 8);
  ctx.fillRect(screenX - 2, o.y + 44, o.width + 4, 8);
}

function drawHaybale(ctx, o, screenX) {
  ctx.fillStyle = '#e3b64f';
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c1913a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2, o.y + o.height / 2, o.width / 3.4, o.height / 3.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2, o.y + o.height / 2, o.width / 7, o.height / 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawOven(ctx, o, screenX, time) {
  // A black iron range with a glowing door — the thing the turkey fears most.
  ctx.fillStyle = '#33333c';
  roundRect(ctx, screenX, o.y, o.width, o.height, 8);
  ctx.fill();
  ctx.fillStyle = '#26262e';
  ctx.fillRect(screenX - 6, o.y - 10, o.width + 12, 14);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#4c4c58';
    ctx.beginPath();
    ctx.arc(screenX + 20 + i * 28, o.y - 3, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  const flicker = 0.75 + Math.sin(time * 9 + screenX) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker + 60)}, 30, 0.95)`;
  roundRect(ctx, screenX + 14, o.y + 30, o.width - 28, 52, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 130, 0.9)';
  roundRect(ctx, screenX + 22, o.y + 52, o.width - 44, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#c9ccd4';
  ctx.fillRect(screenX + 10, o.y + 22, o.width - 20, 5);
  ctx.fillStyle = '#1d1d23';
  ctx.fillRect(screenX + 8, o.y + o.height - 12, 14, 12);
  ctx.fillRect(screenX + o.width - 22, o.y + o.height - 12, 14, 12);
}

function drawPumpkinObstacle(ctx, o, screenX) {
  ctx.fillStyle = '#e07b28';
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b95e14';
  ctx.lineWidth = 3;
  for (const f of [0.3, 0.5, 0.7]) {
    ctx.beginPath();
    ctx.ellipse(screenX + o.width * f, o.y + o.height / 2, 5, o.height / 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#6a4a21';
  ctx.fillRect(screenX + o.width / 2 - 4, o.y - 6, 8, 10);
  // A carved, grinning face.
  ctx.fillStyle = '#5d3405';
  ctx.beginPath();
  ctx.moveTo(screenX + 18, o.y + 16);
  ctx.lineTo(screenX + 28, o.y + 16);
  ctx.lineTo(screenX + 23, o.y + 24);
  ctx.closePath();
  ctx.moveTo(screenX + 38, o.y + 16);
  ctx.lineTo(screenX + 48, o.y + 16);
  ctx.lineTo(screenX + 43, o.y + 24);
  ctx.closePath();
  ctx.fill();
}

function drawKnife(ctx, o, screenX, time) {
  ctx.save();
  ctx.translate(screenX + o.width / 2, o.y + o.height / 2);
  ctx.rotate(Math.sin(time * 30 + screenX) * 0.12 - 0.06);
  // Blade.
  ctx.fillStyle = '#d7dbe2';
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(8, -8);
  ctx.quadraticCurveTo(30, -6, 34, 2);
  ctx.lineTo(8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#aeb4bf';
  ctx.fillRect(-32, -1.5, 40, 3);
  // Handle.
  ctx.fillStyle = '#6e4426';
  roundRect(ctx, -52, -5, 22, 10, 4);
  ctx.fill();
  ctx.restore();
}

function drawPuddle(ctx, o, screenX) {
  ctx.fillStyle = 'rgba(84, 118, 150, 0.85)';
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2, GROUND_Y + 8, o.width / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 220, 245, 0.7)';
  ctx.beginPath();
  ctx.ellipse(screenX + o.width / 2 - 14, GROUND_Y + 5, o.width / 4, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawObstacle(ctx, obstacle, screenX, time) {
  switch (obstacle.kind) {
    case 'fence': drawFence(ctx, obstacle, screenX); break;
    case 'haybale': drawHaybale(ctx, obstacle, screenX); break;
    case 'oven': drawOven(ctx, obstacle, screenX, time); break;
    case 'pumpkin': drawPumpkinObstacle(ctx, obstacle, screenX); break;
    case 'knife': drawKnife(ctx, obstacle, screenX, time); break;
    case 'puddle': drawPuddle(ctx, obstacle, screenX); break;
    default: break;
  }
}

export function drawCorn(ctx, corn, screenX, time) {
  const bobY = Math.sin(time * 3 + corn.bob) * 4;
  ctx.save();
  ctx.translate(screenX, corn.y + bobY);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d19a17';
  ctx.lineWidth = 1.6;
  for (let r = -12; r <= 12; r += 6) {
    ctx.beginPath();
    ctx.moveTo(-8, r);
    ctx.lineTo(8, r);
    ctx.stroke();
  }
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.ellipse(-8, 14, 10, 5, -0.7, 0, Math.PI * 2);
  ctx.ellipse(8, 14, 10, 5, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state) {
  const stage = stageAt(state.distanceM);
  drawSky(ctx, stage, state.time);
  drawBackdrop(ctx, stage, state.scrollPx);
  drawGround(ctx, stage, state.scrollPx);
  for (const corn of state.world.corns) {
    drawCorn(ctx, corn, corn.x - state.scrollPx, state.time);
  }
  for (const obstacle of state.world.obstacles) {
    drawObstacle(ctx, obstacle, obstacle.x - state.scrollPx, state.time);
  }
  drawFarmer(ctx, state.farmer, state.time);
  drawTurkey(ctx, state.turkey, state.time);
}

function featherIcon(ctx, x, y, lost) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.6);
  ctx.fillStyle = lost ? 'rgba(60, 40, 30, 0.4)' : '#e8a13a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lost ? 'rgba(60,40,30,0.4)' : '#b97a24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(0, 15);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  // Top bar: score, distance, feathers.
  ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
  roundRect(ctx, 18, 16, 560, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${Math.floor(state.score)}`, 38, 54);
  ctx.fillText(`${Math.floor(state.distanceM)} m`, 252, 54);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#ffd98c';
  ctx.fillText(`of ${ESCAPE_DISTANCE} m`, 356, 54);
  for (let i = 0; i < 3; i++) {
    featherIcon(ctx, 478 + i * 32, 44, i >= state.feathers);
  }

  // Stage banner chip.
  ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
  roundRect(ctx, VIEW_WIDTH - 308, 16, 290, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.stageName, VIEW_WIDTH - 163, 53);

  // The chase meter: how close the farmer's hands are.
  const danger = 1 - state.farmerGap / 460;
  ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
  roundRect(ctx, 18, VIEW_HEIGHT - 56, 430, 38, 10);
  ctx.fill();
  ctx.fillStyle = danger > 0.72 ? '#e0483a' : danger > 0.45 ? '#e8913a' : '#8fbf5a';
  roundRect(ctx, 128, VIEW_HEIGHT - 47, Math.max(8, 306 * (1 - danger)), 20, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 32, VIEW_HEIGHT - 30);
  if (danger > 0.72) {
    ctx.fillStyle = '#ffb3a3';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", 470, VIEW_HEIGHT - 29);
  }

  // Distance progress to the broken fence.
  ctx.fillStyle = 'rgba(43, 26, 16, 0.72)';
  roundRect(ctx, VIEW_WIDTH - 448, VIEW_HEIGHT - 56, 430, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#f2c230';
  roundRect(ctx, VIEW_WIDTH - 438, VIEW_HEIGHT - 47, 410 * Math.min(1, state.distanceM / ESCAPE_DISTANCE), 20, 8);
  ctx.fill();
  // The label sits on the bar, so it flips dark once the gold fill
  // reaches it, staying readable at the start and the end of the run.
  ctx.fillStyle = state.distanceM / ESCAPE_DISTANCE > 0.42 ? '#4a2c10' : '#ffe9bd';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM GATE', VIEW_WIDTH - 233, VIEW_HEIGHT - 62 + 32);
}

function panel(ctx, w, h) {
  ctx.fillStyle = 'rgba(43, 24, 14, 0.82)';
  roundRect(ctx, (VIEW_WIDTH - w) / 2, (VIEW_HEIGHT - h) / 2, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  roundRect(ctx, (VIEW_WIDTH - w) / 2, (VIEW_HEIGHT - h) / 2, w, h, 22);
  ctx.stroke();
}

export function drawTitleScreen(ctx, state) {
  drawScene(ctx, state);
  ctx.fillStyle = 'rgba(60, 30, 10, 0.25)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 780, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('GOBBLE DASH', VIEW_WIDTH / 2, 268);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('The Great Turkey Escape', VIEW_WIDTH / 2, 318);
  ctx.font = '23px Georgia, serif';
  ctx.fillText('Thanksgiving is coming — and you are NOT the main course.', VIEW_WIDTH / 2, 380);
  ctx.fillText('Outrun Farmer Bram, dodge his ovens and flying carving knives,', VIEW_WIDTH / 2, 416);
  ctx.fillText(`and reach the broken fence ${ESCAPE_DISTANCE} m away to win your freedom.`, VIEW_WIDTH / 2, 448);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('SPACE / CLICK — jump (twice to flap)      ↓ — duck the knives', VIEW_WIDTH / 2, 508);
  ctx.fillStyle = '#ffb3a3';
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText('Press ENTER or click to run for it!', VIEW_WIDTH / 2, 556);
}

export function drawEndScreen(ctx, state) {
  drawScene(ctx, state);
  ctx.fillStyle = state.escaped ? 'rgba(30, 60, 20, 0.3)' : 'rgba(70, 16, 8, 0.35)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, 760, 420);
  ctx.textAlign = 'center';
  if (state.escaped) {
    ctx.fillStyle = '#b7e39a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('YOU ESCAPED!', VIEW_WIDTH / 2, 282);
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Through the broken fence and into the wild woods —', VIEW_WIDTH / 2, 340);
    ctx.fillText('no oven, no carving knife, no gravy. Gobble gobble!', VIEW_WIDTH / 2, 376);
  } else {
    ctx.fillStyle = '#ffb3a3';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('CAUGHT!', VIEW_WIDTH / 2, 282);
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Farmer Bram got his hands on you at ' + Math.floor(state.distanceM) + ' m.', VIEW_WIDTH / 2, 340);
    ctx.fillText('The oven is already warm... but turkeys never give up.', VIEW_WIDTH / 2, 376);
  }
  ctx.fillStyle = '#ffd98c';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText(`Final score: ${Math.floor(state.score)}`, VIEW_WIDTH / 2, 448);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText(`Distance ${Math.floor(state.distanceM)} m  ·  Corn eaten ${state.cornEaten}  ·  Best ${Math.floor(state.bestScore)}`, VIEW_WIDTH / 2, 486);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('Press R or click to run again', VIEW_WIDTH / 2, 544);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 18, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Press P to keep running', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 44);
}
