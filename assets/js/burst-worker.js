import { createFilaments } from "./filaments.js";
import { seededRandom } from "./random.js";
import { birthFront } from "./sky-timeline.js";
import { mix, onScene, paint } from "./stage.js";

const SEED = 11;
const STEPS = 48;
const TIP_RADIUS = 1.1;

let frame = 0;

function dotTip(context, { x, y }, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, TIP_RADIUS, 0, Math.PI * 2);
  context.fill();
}

function createShoot({ reaches, tone, points }, { cold, cool, warm }, strength) {
  const base = mix(cold, cool, tone);
  let next = points.length - 1;

  return function growTo(context, radius) {
    if (!reaches && next === points.length - 1 && points[next].radius <= radius) dotTip(context, points[next], paint(cool, 0.5 * strength));
    for (; next > 0 && points[next].radius <= radius; next -= 1) {
      const [previous, point] = [points[next - 1], points[next]];
      context.strokeStyle = paint(mix(base, warm, point.warmth), point.strength * strength);
      context.lineWidth = reaches ? 0.7 + (next / points.length) * 0.7 : 0.7;
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    }
  };
}

function plantNetwork({ fans, count, palette, colors, ...options }) {
  const random = seededRandom(SEED);
  return fans.flatMap(([from, to]) => createFilaments({ ...options, from, to, count: Math.round(count / fans.length), steps: STEPS }, random)).map((filament) => ({ reach: filament.points[0].radius, growTo: createShoot(filament, colors, palette.strength) }));
}

onScene((context, scene) => {
  const { scale, origin, palette, isBirth } = scene;
  const network = plantNetwork(scene);
  const farthest = Math.max(...network.map(({ reach }) => reach));
  const start = performance.now();

  function grow(now) {
    const front = isBirth ? birthFront((now - start) / 1000) : 1;
    for (const { growTo } of network) growTo(context, front * farthest);
    if (front < 1) frame = requestAnimationFrame(grow);
  }

  cancelAnimationFrame(frame);
  context.setTransform(scale, 0, 0, scale, origin.x * scale, origin.y * scale);
  context.globalCompositeOperation = palette.blend;
  grow(start);
});
