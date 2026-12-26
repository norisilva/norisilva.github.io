import { SCENE, createTerrain, project, ramp, seaShare } from "./landscape.js";
import { mix, onScene, paint } from "./stage.js";

const NEAREST = 5.6;
const FARTHEST = 62;
const HALF_VIEW = 0.86;
const COLUMNS = 560;
const COLUMNS_PER_STROKE = 4;
const LIGHT = { z: 18, reachX: 8.5, reachZ: 9 };

const terrain = createTerrain();

const lightAt = (x, z) => Math.exp(-((x / LIGHT.reachX) ** 2) - ((z - LIGHT.z) / LIGHT.reachZ) ** 2);

function ridgeAt(z) {
  return Array.from({ length: COLUMNS + 1 }, (_, column) => {
    const ground = z * HALF_VIEW * ((2 * column) / COLUMNS - 1);
    return { ...project(ground, terrain(ground, z), z), ground };
  });
}

function trace(context, points) {
  context.beginPath();
  points.forEach(({ x, y }) => context.lineTo(x, y));
}

function hideWhatIsBehind(context, ridge) {
  trace(context, [{ x: ridge[0].x, y: SCENE.height }, ...ridge, { x: ridge.at(-1).x, y: SCENE.height }]);
  context.globalCompositeOperation = "destination-out";
  context.fill();
  context.globalCompositeOperation = "source-over";
}

function strokeRidge(context, ridge, z, { colors, palette, width }) {
  const nearness = ramp(60, 8, z);
  const presence = Math.min(1, ramp(64, 48, z) * 0.7 + 0.3) * (1 - ramp(7.4, NEAREST, z) * 0.75);
  context.lineWidth = (0.6 + nearness * 0.45) * Math.max(1, SCENE.width / width);
  for (let start = 0; start < COLUMNS; start += COLUMNS_PER_STROKE) {
    const stretch = ridge.slice(start, start + COLUMNS_PER_STROKE + 1);
    const [{ ground, y }] = stretch;
    const light = lightAt(ground, z);
    const sea = seaShare(ground, z);
    const slope = Math.min(1, Math.abs(stretch.at(-1).y - y) / 7);
    const tone = mix(mix(colors.cold, colors.cool, slope * 0.5 + sea * 0.4), colors.warm, light);
    context.strokeStyle = paint(tone, (0.2 + light * 0.5 + slope * 0.32 + sea * 0.12) * presence * palette.strength);
    trace(context, stretch);
    context.stroke();
  }
}

onScene((context, scene) => {
  const scale = (scene.width / SCENE.width) * scene.scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  for (let row = 0; row < scene.rows; row += 1) {
    const z = FARTHEST * (NEAREST / FARTHEST) ** (row / (scene.rows - 1));
    const ridge = ridgeAt(z);
    hideWhatIsBehind(context, ridge);
    strokeRidge(context, ridge, z, scene);
  }
});
