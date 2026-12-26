const UINT32_RANGE = 2 ** 32;
const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const DIGEST_DRAWS = 10_000;

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / UINT32_RANGE;
  };
}

export function digest(seed) {
  const random = seededRandom(seed);
  let hash = FNV_OFFSET;
  for (let draw = 0; draw < DIGEST_DRAWS; draw += 1) {
    hash = Math.imul(hash ^ Math.floor(random() * UINT32_RANGE), FNV_PRIME) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}
