import { createFilaments } from "./filaments.js";
import { seededRandom } from "./random.js";
import { mix, onScene, paint } from "./stage.js";

const SEED = 11;
const STEPS = 48;
const TIP_RADIUS = 1.1;

function strokeFilament(context, { reaches, tone, points }, { cold, cool, warm }, strength) {
  const base = mix(cold, cool, tone);
  for (let index = 1; index < points.length; index += 1) {
    const [previous, point] = [points[index - 1], points[index]];
    context.strokeStyle = paint(mix(base, warm, point.warmth), point.strength * strength);
    context.lineWidth = reaches ? 0.7 + (index / points.length) * 0.7 : 0.7;
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.stroke();
  }
  if (!reaches) dotTip(context, points.at(-1), paint(cool, 0.5 * strength));
}

function dotTip(context, { x, y }, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, TIP_RADIUS, 0, Math.PI * 2);
  context.fill();
}

onScene((context, scene) => {
  const { scale, origin, fans, count, palette, colors } = scene;
  const random = seededRandom(SEED);
  context.setTransform(scale, 0, 0, scale, origin.x * scale, origin.y * scale);
  context.globalCompositeOperation = palette.blend;
  for (const [from, to] of fans) {
    const filaments = createFilaments({ ...scene, from, to, count: Math.round(count / fans.length), steps: STEPS }, random);
    for (const filament of filaments) strokeFilament(context, filament, colors, palette.strength);
  }
});
