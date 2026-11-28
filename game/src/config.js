// Gobble Dash — tuning constants for the whole game.
// Everything the other modules need to agree on lives here: the size of
// the stage, how fast the run starts and ends, how far freedom is, and
// where one stretch of the escape hands over to the next.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const GROUND_Y = 648; // y of the dirt track the turkey runs on

export const GRAVITY = 2600; // px per second squared, pulling jumps back down
export const JUMP_VELOCITY = -1080; // px per second, the turkey's leap
export const DOUBLE_JUMP_VELOCITY = -920; // the mid-air flap is a little weaker

export const START_SPEED = 330; // px per second when the gate bursts open
export const TOP_SPEED = 690; // px per second in the kitchen yard
export const SPEED_RAMP = 0.24; // extra px/s of pace for every metre run

export const ESCAPE_DISTANCE = 1600; // metres to the broken fence and freedom
export const PIXELS_PER_METRE = 11; // world pixels that make one HUD metre

export const START_FEATHERS = 3; // hits the turkey can take before the pot
export const FARMER_START_GAP = 300; // px of head start when the run begins
export const FARMER_MAX_GAP = 460; // the farmer never falls further behind
export const FARMER_BASE_GAIN = 7; // px per second the farmer claws back
export const STUMBLE_GAP_LOSS = 95; // px the farmer gains when the turkey trips
export const CORN_GAP_BONUS = 26; // px of breathing room per corn cob eaten

export const CORN_SCORE = 50;
export const NEAR_MISS_SCORE = 25;

// The escape crosses three stretches, each meaner than the last. The
// world module asks stageAt() which one a distance belongs to.
export const STAGES = [
  { name: 'The Farmyard', until: 520 },
  { name: 'Pumpkin Patch', until: 1080 },
  { name: 'The Kitchen Yard', until: Infinity },
];

export function stageAt(distanceMetres) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distanceMetres < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

export function stageName(distanceMetres) {
  return STAGES[stageAt(distanceMetres)].name;
}
