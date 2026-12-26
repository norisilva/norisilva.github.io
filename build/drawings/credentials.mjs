import { seededRandom } from "../../assets/js/random.js";
import { html } from "../html.mjs";
import { polyline, range } from "./geometry.mjs";
import { svg } from "./svg.mjs";

const rays = (count, from, to) => html`<path class="seal-rays" d="${range(count, (index) => {
  const angle = (index * 2 * Math.PI) / count;
  const at = (radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
  return polyline([at(from), at(to)]);
}).join("")}"/>`;

export const registrySeal = () =>
  svg({
    box: "-42 -42 84 84",
    name: "seal",
    body: html`${rays(36, 34, 40)}<circle class="seal-face" r="30"/><path class="seal-check" d="M-12 1l8 8 16-17"/>`,
  });

export const awsSeal = () =>
  svg({
    box: "-72 -72 144 144",
    name: "seal seal--aws",
    body: html`${rays(60, 58, 66)}<circle class="seal-face" r="52"/><circle class="seal-ring" r="46"/><image href="/assets/img/logos/aws-light.svg" x="-33" y="-33" width="66" height="66"/>`,
  });

const BOLT_SEED = 11;
const SMALLEST_BREAK = 1.6;

function splitSegment(from, to, spread, random) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const shift = (random() - 0.5) * 2 * spread;
  return [(from[0] + to[0]) / 2 - ((to[1] - from[1]) / length) * shift, (from[1] + to[1]) / 2 + ((to[0] - from[0]) / length) * shift];
}

function lightning(from, to, spread, random) {
  let points = [from, to];
  for (let size = spread; size > SMALLEST_BREAK; size *= 0.52) {
    points = points.flatMap((point, index) => (index === 0 ? [point] : [splitSegment(points[index - 1], point, size, random), point]));
  }
  return points;
}

const BRANCHES = [
  { at: 0.3, reach: [60, 34] },
  { at: 0.55, reach: [-58, 8] },
  { at: 0.78, reach: [-40, -6] },
];

export function boltDrawing() {
  const random = seededRandom(BOLT_SEED);
  const trunk = lightning([110, 0], [0, 124], 20, random);
  const branches = BRANCHES.map(({ at, reach: [dx, dy] }) => {
    const [x, y] = trunk[Math.round(at * (trunk.length - 1))];
    return polyline(lightning([x, y], [x + dx, y + dy], 9, random));
  });
  return svg({
    box: "-60 0 240 124",
    name: "bolt",
    body: html`<g class="bolt-branches"><path class="bolt-glow" d="${branches.join("")}"/><path d="${branches.join("")}"/></g>
<path class="bolt-glow" d="${polyline(trunk)}"/>
<path class="bolt-trunk" d="${polyline(trunk)}"/>`,
  });
}
