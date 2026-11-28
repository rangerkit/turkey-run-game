// Screenshot poses and the autopilot for Gobble Dash. The entry's
// screenshots are real renders of the game: each pose stages a genuine
// game state (the same objects the loop updates) and lets the normal
// renderer draw it. The autopilot plays the game for real, which is how
// the entry is play-tested end to end.

import { GROUND_Y, PIXELS_PER_METRE } from './config.js';

// Stage a deterministic scene. `screenX` positions are where things will
// appear in the 1280-wide view once the pose's scroll is applied.
export function applyShotPose(state, name) {
  const world = state.world;
  world.reset();
  state.paused = false;

  if (name === 'title') {
    state.mode = 'title';
    state.scrollPx = 0;
    state.distanceM = 0;
    state.turkey.y = GROUND_Y;
    state.farmerGap = 300;
    world.place('fence', 880);
    world.placeCorn(560, GROUND_Y - 52);
    world.placeCorn(606, GROUND_Y - 52);
    return;
  }

  if (name === 'run') {
    state.mode = 'play';
    state.scrollPx = 2400;
    state.distanceM = 218;
    state.score = 1240;
    state.cornEaten = 5;
    state.feathers = 3;
    state.farmerGap = 150;
    state.turkey.y = GROUND_Y - 120; // caught mid-leap over the fence line
    state.turkey.onGround = false;
    world.place('fence', state.scrollPx + 470);
    world.place('haybale', state.scrollPx + 900);
    world.placeCorn(state.scrollPx + 620, GROUND_Y - 170);
    world.placeCorn(state.scrollPx + 666, GROUND_Y - 186);
    world.placeCorn(state.scrollPx + 712, GROUND_Y - 170);
    return;
  }

  if (name === 'kitchen') {
    state.mode = 'play';
    state.scrollPx = 1290 * PIXELS_PER_METRE;
    state.distanceM = 1290;
    state.score = 5320;
    state.cornEaten = 14;
    state.feathers = 2;
    state.farmerGap = 105;
    state.turkey.y = GROUND_Y;
    state.turkey.ducking = true; // sliding under the flying knife
    world.place('knife', state.scrollPx + 700, GROUND_Y - 96);
    world.place('oven', state.scrollPx + 980);
    world.place('puddle', state.scrollPx + 430);
    world.placeCorn(state.scrollPx + 250, GROUND_Y - 52);
    return;
  }

  if (name === 'escaped') {
    state.mode = 'end';
    state.escaped = true;
    state.scrollPx = ESCAPE_POSE_SCROLL;
    state.distanceM = 1600;
    state.score = 8640;
    state.cornEaten = 19;
    state.feathers = 2;
    state.bestScore = Math.max(state.bestScore, 8640);
    state.farmerGap = 240;
    state.turkey.y = GROUND_Y;
    return;
  }

  if (name === 'caught') {
    state.mode = 'end';
    state.escaped = false;
    state.scrollPx = 900 * PIXELS_PER_METRE;
    state.distanceM = 900;
    state.score = 3980;
    state.cornEaten = 9;
    state.feathers = 0;
    state.farmerGap = 0;
    state.turkey.y = GROUND_Y;
    return;
  }
}

const ESCAPE_POSE_SCROLL = 1600 * PIXELS_PER_METRE;

// A simple player for the play-test: jump the solid obstacles when they
// are close, duck the knives, and otherwise keep running. It plays by the
// same rules as a person — it only decides when to jump and duck.
export function autopilotControl(state) {
  const turkeyWorldX = state.scrollPx + state.turkey.x;
  let nearest = null;
  let nearestDist = Infinity;
  for (const obstacle of state.world.obstacles) {
    if (obstacle.hit) continue;
    const dist = obstacle.x - turkeyWorldX;
    if (dist > -40 && dist < nearestDist) {
      nearest = obstacle;
      nearestDist = dist;
    }
  }
  const control = { jump: false, duck: false };
  if (!nearest) return control;
  if (nearest.kind === 'knife') {
    control.duck = nearestDist < 260 && nearestDist > -60;
  } else if (nearest.kind === 'puddle') {
    control.jump = nearestDist < state.speed * 0.34 && state.turkey.onGround;
  } else {
    control.jump = nearestDist < state.speed * 0.40 && state.turkey.onGround;
  }
  return control;
}
