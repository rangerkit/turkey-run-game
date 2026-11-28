// A tiny seeded random number generator (mulberry32). The run's obstacle
// layout comes from one seed, so a screenshot pose or a test run can ask
// for exactly the same farmyard every time.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBetween(nextRandom, low, high) {
  return low + nextRandom() * (high - low);
}

export function randomInt(nextRandom, low, high) {
  return Math.floor(randomBetween(nextRandom, low, high + 1));
}

export function pickOne(nextRandom, list) {
  return list[Math.floor(nextRandom() * list.length) % list.length];
}
