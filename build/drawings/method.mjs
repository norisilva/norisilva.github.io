import { seededRandom } from "../../assets/js/random.js";
import { html } from "../html.mjs";
import { chunk, hexagon, polar, polyline, range, round, sample } from "./geometry.mjs";
import { luminous, svg } from "./svg.mjs";

const DRAWING_SEED = 11;
const BASE_Y = 250;
const AXIS = { from: 40, to: 680 };

const bell = ({ mean, deviation, height }) => (x) => BASE_Y - height * Math.exp(-((x - mean) ** 2) / (2 * deviation ** 2));

function measurements(curve, count, random) {
  const reach = curve.deviation * 3.2;
  return range(count, () => {
    const mean = curve.mean + (random() - 0.5) * 30;
    const height = curve.height * (0.7 + random() * 0.36);
    return polyline(sample(Math.max(AXIS.from, mean - reach), Math.min(AXIS.to, mean + reach), 16, bell({ ...curve, mean, height })));
  });
}

const strands = (tone, paths, size) => chunk(paths, size).map((group) => html`<path class="strand strand--${tone}" d="${group.join("")}"/>`);

export function hypothesisDrawing(label) {
  const random = seededRandom(DRAWING_SEED);
  const baseline = { mean: 230, deviation: 70, height: 130 };
  const kept = { mean: 475, deviation: 52, height: 190 };
  return svg({
    box: "0 0 720 268",
    label,
    body: html`${strands("cool", measurements(baseline, 12, random), 3)}
${strands("warm", measurements(kept, 15, random), 3)}
<path class="axis" d="M${AXIS.from} 251H${AXIS.to}"/>
<path class="limit" d="M350 44V262"/>
${luminous("gold", html`<path class="ray" d="${polyline(sample(300, 660, 5, bell(kept)))}"/>`)}`,
  });
}

export function architectureDrawing(label) {
  const [x, y] = [250, 134];
  const spokes = range(6, (index) => {
    const angle = (index * Math.PI) / 3 + Math.PI / 6;
    const isBlocked = index === 5;
    const source = [x + Math.cos(angle) * 165, y + Math.sin(angle) * 118];
    const target = isBlocked ? [x + Math.cos(angle) * 112, y + Math.sin(angle) * 80] : polar(x, y, 42, angle);
    return { isBlocked, source, target };
  });
  const link = ({ source, target }) => html`<path d="${polyline([source, target])}"/><circle class="dot" cx="${round(source[0])}" cy="${round(source[1])}" r="5.5"/>`;
  const blocked = spokes.find((spoke) => spoke.isBlocked);
  const [stopX, stopY] = blocked.target.map(round);
  return svg({
    box: "0 0 500 268",
    label,
    body: html`<circle class="aura aura--cool" cx="${x}" cy="${y}" r="130"/>
<circle class="aura aura--warm" cx="${x}" cy="${y}" r="52"/>
${luminous("blue", html`<path class="line--faint" d="${hexagon(x, y, 112)}"/><path d="${hexagon(x, y, 74)}"/>${spokes.filter((spoke) => !spoke.isBlocked).map(link)}`)}
${luminous("gold", html`<path class="ray" d="${hexagon(x, y, 36)}"/>`)}
${luminous("bad", html`${link(blocked)}<path class="line--strong" d="M${stopX - 9} ${stopY - 9}l18 18m0-18-18 18"/>`)}`,
  });
}
