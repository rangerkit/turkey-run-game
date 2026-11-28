// Gobble Dash — The Great Turkey Escape. You are the turkey. Farmer Bram
// wants you for Thanksgiving dinner; the broken fence 1,600 m away is
// freedom. This module is the game itself: the state machine (title,
// run, caught or escaped), the turkey's physics, the farmer's chase, and
// the scoring. Drawing lives in render.js, dangers in world.js.

import {
  VIEW_WIDTH,
  VIEW_HEIGHT,
  GROUND_Y,
  GRAVITY,
  JUMP_VELOCITY,
  DOUBLE_JUMP_VELOCITY,
  START_SPEED,
  TOP_SPEED,
  SPEED_RAMP,
  ESCAPE_DISTANCE,
  PIXELS_PER_METRE,
  START_FEATHERS,
  FARMER_START_GAP,
  FARMER_MAX_GAP,
  FARMER_BASE_GAIN,
  STUMBLE_GAP_LOSS,
  CORN_GAP_BONUS,
  CORN_SCORE,
  NEAR_MISS_SCORE,
  stageName,
} from './config.js';
import { makeRandom } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, boxesOverlap, turkeyBox } from './world.js';
import {
  drawScene,
  drawHud,
  drawTitleScreen,
  drawEndScreen,
  drawPaused,
} from './render.js';
import { applyShotPose, autopilotControl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 20261127);
const world = createWorld(makeRandom(seed));
const input = createInput();
const audio = createAudio();
input.attach(window);

const state = {
  mode: 'title',
  paused: false,
  autoplay: params.get('auto') === '1',
  time: 0,
  scrollPx: 0,
  distanceM: 0,
  speed: START_SPEED,
  score: 0,
  bestScore: 0,
  cornEaten: 0,
  feathers: START_FEATHERS,
  farmerGap: FARMER_START_GAP,
  escaped: false,
  endAt: 0,
  stageName: stageName(0),
  world,
  turkey: {
    x: 300,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    ducking: false,
    jumpsUsed: 0,
    flash: 0,
  },
  farmer: { x: 40, y: GROUND_Y },
};

// Exposed for the play-test harness: the test drives the real game and
// reads this state back to prove a run reaches its end screens.
window.__gobble = state;

try {
  state.bestScore = Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0;
} catch {
  state.bestScore = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem('gobble-dash-best', String(Math.floor(state.bestScore)));
  } catch {
    // A private window may refuse storage; the best score is a nicety.
  }
}

function startRun() {
  world.reset();
  state.mode = 'play';
  state.paused = false;
  state.scrollPx = 0;
  state.distanceM = 0;
  state.speed = START_SPEED;
  state.score = 0;
  state.cornEaten = 0;
  state.feathers = START_FEATHERS;
  state.farmerGap = FARMER_START_GAP;
  state.escaped = false;
  state.turkey.y = GROUND_Y;
  state.turkey.vy = 0;
  state.turkey.onGround = true;
  state.turkey.ducking = false;
  state.turkey.jumpsUsed = 0;
  state.turkey.flash = 0;
  audio.gobble();
}

function endRun(escaped) {
  state.mode = 'end';
  state.escaped = escaped;
  state.endAt = state.time;
  state.bestScore = Math.max(state.bestScore, state.score);
  saveBest();
  if (escaped) audio.fanfare();
  else audio.caught();
  document.title = `GOBBLE-END ${escaped ? 'escaped' : 'caught'} score=${Math.floor(state.score)} distance=${Math.floor(state.distanceM)} corn=${state.cornEaten}`;
}

function doJump() {
  const turkey = state.turkey;
  if (state.mode !== 'play' || state.paused) return;
  if (turkey.onGround) {
    turkey.vy = JUMP_VELOCITY;
    turkey.onGround = false;
    turkey.jumpsUsed = 1;
    turkey.ducking = false;
    audio.jump();
  } else if (turkey.jumpsUsed < 2) {
    turkey.vy = DOUBLE_JUMP_VELOCITY;
    turkey.jumpsUsed = 2;
    audio.doubleJump();
  }
}

function handlePresses() {
  let action;
  while ((action = input.takePress()) !== null) {
    audio.unlock();
    if (action === 'mute') {
      audio.toggleMute();
    } else if (action === 'pause' && state.mode === 'play') {
      state.paused = !state.paused;
    } else if (state.mode === 'title' && (action === 'confirm' || action === 'jump')) {
      startRun();
    } else if (state.mode === 'end' && state.time - state.endAt > 0.6) {
      if (action === 'restart' || action === 'confirm') startRun();
    } else if (action === 'jump') {
      doJump();
    }
  }
}

function updateTurkey(dt, wantDuck) {
  const turkey = state.turkey;
  turkey.ducking = wantDuck && turkey.onGround;
  if (!turkey.onGround) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.jumpsUsed = 0;
    }
  }
  if (turkey.flash > 0) turkey.flash -= dt;
}

function updatePlay(dt) {
  const turkey = state.turkey;

  // Decide this frame's controls: a person, or the autopilot play-test.
  let wantJump = false;
  let wantDuck = input.held.duck;
  if (state.autoplay) {
    const control = autopilotControl(state);
    wantJump = control.jump;
    wantDuck = control.duck;
  }
  if (wantJump) doJump();
  updateTurkey(dt, wantDuck);

  // Pace: the run quickens the further it gets.
  state.speed = Math.min(TOP_SPEED, START_SPEED + state.distanceM * SPEED_RAMP);

  // Puddles drag at the turkey's feet before the scroll is applied.
  const tbox = turkeyBox(turkey);
  tbox.x += state.scrollPx;
  let inPuddle = false;
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'puddle' && boxesOverlap(tbox, obstacle)) inPuddle = true;
  }
  const pace = inPuddle && turkey.onGround ? 0.55 : 1;

  const travel = state.speed * pace * dt;
  state.scrollPx += travel;
  state.distanceM = state.scrollPx / PIXELS_PER_METRE;
  state.score += (travel / PIXELS_PER_METRE) * 2;
  state.stageName = stageName(state.distanceM);

  // The farmer never stops: he claws back ground slowly, faster when the
  // turkey is splashing through mud, and the turkey buys room by running
  // clean and eating corn (handled in the collision pass).
  let gain = FARMER_BASE_GAIN + state.distanceM * 0.012;
  if (inPuddle && turkey.onGround) gain += 52;
  state.farmerGap = Math.max(0, Math.min(FARMER_MAX_GAP, state.farmerGap - gain * dt));
  state.farmer.x = turkey.x - 118 - state.farmerGap * 0.55;

  world.update(state.scrollPx, state.scrollPx + VIEW_WIDTH);

  // Knives fly toward the turkey faster than the world scrolls.
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'knife') {
      obstacle.x -= (obstacle.speed || 0) * dt;
      obstacle.spin = (obstacle.spin || 0) + dt * 9;
      if (obstacle.speed > 0 && !obstacle.warned && obstacle.x - state.scrollPx < VIEW_WIDTH) {
        obstacle.warned = true;
        audio.whistle();
      }
    }
  }

  collide(tbox);

  if (state.farmerGap <= 0) endRun(false);
  else if (state.distanceM >= ESCAPE_DISTANCE) endRun(true);
}

function collide(tbox) {
  const turkey = state.turkey;
  const freshBox = turkeyBox(turkey);
  freshBox.x += state.scrollPx;

  for (const corn of world.corns) {
    if (corn.taken) continue;
    const cornBox = { x: corn.x - 14, y: corn.y - 24, width: 28, height: 48 };
    if (boxesOverlap(freshBox, cornBox)) {
      corn.taken = true;
      state.cornEaten += 1;
      state.score += CORN_SCORE;
      state.farmerGap = Math.min(FARMER_MAX_GAP, state.farmerGap + CORN_GAP_BONUS);
      audio.corn();
    }
  }

  for (const obstacle of world.obstacles) {
    const right = obstacle.x + obstacle.width;
    if (!obstacle.passed && right < state.scrollPx + turkey.x) {
      obstacle.passed = true;
      if (!obstacle.hit && obstacle.kind !== 'puddle') state.score += NEAR_MISS_SCORE;
    }
    if (obstacle.kind === 'puddle' || obstacle.hit) continue;
    if (turkey.flash > 0) continue;
    if (boxesOverlap(freshBox, obstacle)) {
      obstacle.hit = true;
      state.feathers -= 1;
      state.farmerGap = Math.max(0, state.farmerGap - STUMBLE_GAP_LOSS);
      turkey.flash = 1.4;
      audio.thud();
      if (state.feathers <= 0) {
        endRun(false);
        return;
      }
    }
  }
}

function render() {
  if (state.mode === 'title') {
    drawTitleScreen(ctx, state);
    return;
  }
  drawScene(ctx, state);
  if (state.mode === 'play') drawHud(ctx, state);
  if (state.mode === 'end') drawEndScreen(ctx, state);
  if (state.paused) drawPaused(ctx);
}

// Screenshot poses: ?shot=title|run|kitchen|escaped|caught stage a real
// state for the renderer; ?auto=1 plays a real run with the autopilot.
const shotName = params.get('shot');
if (shotName) applyShotPose(state, shotName);
if (state.autoplay && !shotName) startRun();

let lastTimestamp = 0;
function frame(timestamp) {
  const dt = Math.min(0.033, lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016);
  lastTimestamp = timestamp;
  state.time += dt;
  handlePresses();
  if (state.mode === 'play' && !state.paused) updatePlay(dt);
  render();
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
