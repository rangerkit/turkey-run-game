// The world of Gobble Dash: the scrolling farm the turkey flees through.
// It owns the obstacles, the corn, the thrown knives and the muddy
// puddles; it spawns them ahead of the turkey, moves them with the
// scroll, and answers the collision questions the main loop asks.

import {
  GROUND_Y,
  PIXELS_PER_METRE,
  stageAt,
} from './config.js';
import { randomBetween, pickOne } from './random.js';

// Every obstacle kind, with the box the turkey must not touch and how a
// run is meant to survive it: 'jump' goes over, 'duck' goes under the
// knife's flight, 'slow' is a puddle that costs pace instead of a feather.
export const OBSTACLE_KINDS = {
  fence: { width: 26, height: 74, survive: 'jump' },
  haybale: { width: 84, height: 62, survive: 'jump' },
  oven: { width: 96, height: 118, survive: 'jump' },
  pumpkin: { width: 64, height: 46, survive: 'jump' },
  knife: { width: 64, height: 18, survive: 'duck' },
  puddle: { width: 120, height: 10, survive: 'slow' },
};

// Which dangers each stage of the escape throws at the turkey. The
// kitchen yard adds the oven, and knives fly in from the pumpkin patch on.
const STAGE_SPAWNS = [
  ['fence', 'haybale', 'fence', 'pumpkin'],
  ['fence', 'haybale', 'pumpkin', 'knife', 'puddle', 'fence'],
  ['oven', 'knife', 'fence', 'oven', 'puddle', 'knife', 'haybale'],
];

export function createWorld(nextRandom) {
  const obstacles = [];
  const corns = [];
  let nextSpawnAt = 700; // world x where the next obstacle appears
  let nextCornAt = 420;

  function spawnObstacle(worldX, stage) {
    const kind = pickOne(nextRandom, STAGE_SPAWNS[stage]);
    const spec = OBSTACLE_KINDS[kind];
    const obstacle = {
      kind,
      x: worldX,
      width: spec.width,
      height: spec.height,
      passed: false,
      hit: false,
    };
    if (kind === 'knife') {
      // Knives fly at turkey head height and travel faster than the scroll.
      obstacle.y = GROUND_Y - 96;
      obstacle.speed = randomBetween(nextRandom, 210, 300);
      obstacle.spin = 0;
    } else if (kind === 'puddle') {
      obstacle.y = GROUND_Y - 4;
    } else {
      obstacle.y = GROUND_Y - spec.height;
    }
    obstacles.push(obstacle);
    return obstacle;
  }

  function spawnCorn(worldX) {
    // Corn grows in little arcs of three cobs, some low, some to be jumped for.
    const high = nextRandom() < 0.45;
    for (let i = 0; i < 3; i++) {
      corns.push({
        x: worldX + i * 46,
        y: high ? GROUND_Y - 150 - Math.sin((i / 2) * Math.PI) * 26 : GROUND_Y - 52,
        taken: false,
        bob: nextRandom() * Math.PI * 2,
      });
    }
  }

  return {
    obstacles,
    corns,

    reset() {
      obstacles.length = 0;
      corns.length = 0;
      nextSpawnAt = 700;
      nextCornAt = 420;
    },

    // Advance the world: spawn ahead, drop what scrolled off the left.
    update(distancePx, viewRightWorldX) {
      const stage = stageAt(distancePx / PIXELS_PER_METRE);
      while (nextSpawnAt < viewRightWorldX + 500) {
        spawnObstacle(nextSpawnAt, stage);
        // Obstacles bunch up as the stages get meaner.
        const gapBase = stage === 0 ? 430 : stage === 1 ? 360 : 305;
        nextSpawnAt += gapBase + nextRandom() * 330;
      }
      while (nextCornAt < viewRightWorldX + 500) {
        spawnCorn(nextCornAt);
        nextCornAt += randomBetween(nextRandom, 520, 900);
      }
      for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].x + obstacles[i].width < distancePx - 500) {
          obstacles.splice(i, 1);
        }
      }
      for (let i = corns.length - 1; i >= 0; i--) {
        if (corns[i].x < distancePx - 500 || corns[i].taken) corns.splice(i, 1);
      }
    },

    // Place one specific obstacle at a screen position — used by the
    // screenshot poses and the play-test to stage a known scene.
    place(kind, worldX, yOverride) {
      const spec = OBSTACLE_KINDS[kind];
      const obstacle = {
        kind,
        x: worldX,
        width: spec.width,
        height: spec.height,
        passed: false,
        hit: false,
        y: yOverride !== undefined ? yOverride : GROUND_Y - spec.height,
      };
      if (kind === 'knife') {
        obstacle.y = yOverride !== undefined ? yOverride : GROUND_Y - 96;
        obstacle.speed = 0;
        obstacle.spin = 0;
      }
      if (kind === 'puddle') obstacle.y = GROUND_Y - 4;
      obstacles.push(obstacle);
      return obstacle;
    },

    placeCorn(worldX, y) {
      corns.push({ x: worldX, y, taken: false, bob: 0 });
    },
  };
}

// Axis-aligned overlap between the turkey's box and a thing in the world.
export function boxesOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// The turkey's collision box for a given pose. Ducking shrinks it low,
// which is exactly how a flying knife is survived.
export function turkeyBox(turkey) {
  if (turkey.ducking) {
    return { x: turkey.x + 6, y: GROUND_Y - 44, width: 96, height: 44 };
  }
  return {
    x: turkey.x + 12,
    y: turkey.y - 78,
    width: 74,
    height: 78,
  };
}
