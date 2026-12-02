// A tiny seeded random generator (mulberry32) so the screenshot scenes
// play the same way every time, and the daily rain and weeds stay fair.

// Make a generator from any integer seed.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an integer in [min, max] from a generator.
export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick one item from a list with a generator.
export function randPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
