const DEGREE = Math.PI / 180;
const FULL_TURN = Math.PI * 2;
const KEPLER_STEPS = 9;
const PLANCK_KELVIN_METERS = 0.014387769;
const RISE_SHARE = 0.22;

const EYE = Object.freeze({
  red: [[1.056, 599.8, 37.9, 31], [0.362, 442, 16, 26.7], [-0.065, 501.1, 20.4, 26.2]],
  green: [[0.821, 568.8, 46.9, 40.5], [0.286, 530.9, 16.3, 31.1]],
  blue: [[1.217, 437, 11.8, 36], [0.681, 459, 26, 13.8]],
});

const SCREEN_LIGHT = Object.freeze([
  [3.2406, -1.5372, -0.4986],
  [-0.9689, 1.8758, 0.0415],
  [0.0557, -0.204, 1.057],
]);

export const GALILEAN_MOONS = Object.freeze([
  { period: 1.769, distance: 5.9, start: -1.4 },
  { period: 3.551, distance: 9.4, start: -0.6669 },
  { period: 7.155, distance: 15, start: 1.05 },
  { period: 16.689, distance: 26.3, start: -1.35 },
]);

const toVector = ([ascension, declination]) => [Math.cos(declination * DEGREE) * Math.cos(ascension * DEGREE), Math.cos(declination * DEGREE) * Math.sin(ascension * DEGREE), Math.sin(declination * DEGREE)];

function projectionAround(positions) {
  const [x, y, z] = positions.map(toVector).reduce((sum, vector) => sum.map((part, axis) => part + vector[axis]));
  const [middle, tilt] = [Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))];
  return ([ascension, declination]) => {
    const [turn, rise] = [ascension * DEGREE - middle, declination * DEGREE];
    const stretch = 2 / (1 + Math.sin(tilt) * Math.sin(rise) + Math.cos(tilt) * Math.cos(rise) * Math.cos(turn));
    return {
      x: -stretch * Math.cos(rise) * Math.sin(turn),
      y: -stretch * (Math.cos(tilt) * Math.sin(rise) - Math.sin(tilt) * Math.cos(rise) * Math.cos(turn)),
    };
  };
}

export function chartOf(positions) {
  const project = projectionAround(positions);
  const spots = positions.map(project);
  const span = (axis) => {
    const values = spots.map((spot) => spot[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [[left, right], [top, bottom]] = [span("x"), span("y")];
  return {
    width: right - left,
    height: bottom - top,
    locate(position) {
      const { x, y } = project(position);
      return { x: x - (left + right) / 2, y: y - (top + bottom) / 2 };
    },
  };
}

const bell = (wave, [height, peak, before, after]) => height * Math.exp(-0.5 * ((wave - peak) / (wave < peak ? before : after)) ** 2);

export function starColor(colorIndex) {
  const kelvin = 4600 * (1 / (0.92 * colorIndex + 1.7) + 1 / (0.92 * colorIndex + 0.62));
  const seen = [0, 0, 0];
  for (let wave = 380; wave <= 780; wave += 5) {
    const meters = wave * 1e-9;
    const power = 1 / (meters ** 5 * (Math.exp(PLANCK_KELVIN_METERS / (meters * kelvin)) - 1));
    Object.values(EYE).forEach((bells, cone) => {
      seen[cone] += power * bells.reduce((sum, shape) => sum + bell(wave, shape), 0);
    });
  }
  const light = SCREEN_LIGHT.map((row) => Math.max(0, row.reduce((sum, weight, cone) => sum + weight * seen[cone], 0)));
  return light.map((channel) => (255 * channel) / Math.max(...light));
}

function eccentricAnomaly(mean, eccentricity) {
  let anomaly = mean;
  for (let step = 0; step < KEPLER_STEPS; step += 1) anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - mean) / (1 - eccentricity * Math.cos(anomaly));
  return anomaly;
}

export function orbitAt({ reach, eccentricity, tilt }, mean) {
  const anomaly = eccentricAnomaly(mean, eccentricity);
  const along = (eccentricity - Math.cos(anomaly)) * reach;
  const aside = -Math.sin(anomaly) * reach * Math.sqrt(1 - eccentricity ** 2);
  return { x: along * Math.cos(tilt) - aside * Math.sin(tilt), y: along * Math.sin(tilt) + aside * Math.cos(tilt) };
}

export function moonAt({ period, distance, start }, days) {
  const angle = start + (days / period) * FULL_TURN;
  return { across: Math.sin(angle) * distance, isInFront: Math.cos(angle) > 0 };
}

export const cepheidLight = (phase) => (phase < RISE_SHARE ? phase / RISE_SHARE : (1 - (phase - RISE_SHARE) / (1 - RISE_SHARE)) ** 1.35);
