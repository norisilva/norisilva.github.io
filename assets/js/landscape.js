import { seededRandom } from "./random.js";

export const SCENE = Object.freeze({ width: 1440, height: 860 });

const TERRAIN_SEED = 7;
const LATTICE_SIZE = 512;
const OCTAVES = 5;
const HORIZON = 250;
const FOCAL_LENGTH = 900;
const EYE_HEIGHT = 4.1;

const ease = (ratio) => ratio * ratio * (3 - 2 * ratio);
const blend = (from, to, ratio) => from + (to - from) * ratio;

export const ramp = (from, to, value) => ease(Math.min(1, Math.max(0, (value - from) / (to - from))));

export const seaShare = (x, z) => ramp(0.27, 0.36, x / z) * ramp(13.5, 16, z);

export const project = (x, y, z) => ({ x: SCENE.width / 2 + (FOCAL_LENGTH * x) / z, y: HORIZON + (FOCAL_LENGTH * (EYE_HEIGHT - y)) / z });

function createNoise(random) {
  const lattice = Array.from({ length: LATTICE_SIZE }, random);
  const at = (column, row) => lattice[(((column * 57 + row * 131) % LATTICE_SIZE) + LATTICE_SIZE) % LATTICE_SIZE];

  const smooth = (x, z) => {
    const [column, row] = [Math.floor(x), Math.floor(z)];
    const [across, along] = [ease(x - column), ease(z - row)];
    const near = blend(at(column, row), at(column + 1, row), across);
    const far = blend(at(column, row + 1), at(column + 1, row + 1), across);
    return blend(near, far, along);
  };

  return (x, z) => {
    let total = 0;
    for (let octave = 0; octave < OCTAVES; octave += 1) total += smooth(x * 2.03 ** octave, z * 2.03 ** octave) * 0.5 ** (octave + 1);
    return total;
  };
}

export function createTerrain() {
  const noise = createNoise(seededRandom(TERRAIN_SEED));
  const mountains = (x, z) => ramp(19, 40, z) * (1 - Math.abs(noise(x * 0.13 + 9, z * 0.13) * 2 - 1)) ** 1.8 * 9.5 * (0.35 + 0.65 * ramp(0.02, 0.4, Math.abs(x / z + 0.02)));
  const hillside = (x, z) => ramp(0.34, 0.8, -x / z) * ramp(8, 17, z) * noise(x * 0.32, z * 0.32 + 4) * 2.6;
  const plain = (x, z) => noise(x * 0.55, z * 0.55) * 0.22;
  const waves = (x, z) => 0.09 * Math.sin(x * 1.5 + z * 0.8) + 0.06 * Math.sin(x * 2.7 - z * 1.9) - 0.25;
  return (x, z) => blend(mountains(x, z) + hillside(x, z) + plain(x, z), waves(x, z), seaShare(x, z));
}
