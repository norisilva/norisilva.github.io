const BIRTH_DELAY = 0.5;
const BIRTH_SECONDS = 4.2;
const LABEL_OPENING_SECONDS = 1.4;
const APPEARS = Object.freeze([0.3, 1.6]);
const LEAVES_BEFORE_END = Object.freeze([1.8, 0.4]);

export const OPENING = Object.freeze({ name: "lemaitre", seconds: 8 });

export const SCENES = Object.freeze([
  { name: "taurus", seconds: 13 },
  { name: "kepler", seconds: 13 },
  { name: "orion", seconds: 12 },
  { name: "galileo", seconds: 13 },
  { name: "andromeda", seconds: 15 },
  { name: "triangulum", seconds: 11 },
  { name: "virgo", seconds: 13 },
  { name: "crux", seconds: 16 },
]);

const LOOP_SECONDS = SCENES.reduce((total, { seconds }) => total + seconds, 0);

const clamp = (value) => Math.min(1, Math.max(0, value));

export function ramp(time, from, to) {
  const progress = clamp((time - from) / (to - from));
  return progress * progress * (3 - 2 * progress);
}

export function presence(time, end, [from, to] = APPEARS) {
  const [leaving, gone] = LEAVES_BEFORE_END;
  return ramp(time, from, to) * (1 - ramp(time, end - leaving, end - gone));
}

export const labelMoment = (time, from, alpha) => ({ alpha, opening: clamp((time - from) / LABEL_OPENING_SECONDS) });

export const birthFront = (time) => 1 - (1 - clamp((time - BIRTH_DELAY) / BIRTH_SECONDS)) ** 3;

export function sceneAt(time, first) {
  if (time < OPENING.seconds) return { scene: OPENING, elapsed: time };
  let elapsed = (time - OPENING.seconds) % LOOP_SECONDS;
  let index = first;
  while (elapsed >= SCENES[index].seconds) {
    elapsed -= SCENES[index].seconds;
    index = (index + 1) % SCENES.length;
  }
  return { scene: SCENES[index], elapsed };
}
