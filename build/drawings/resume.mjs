import { html } from "../html.mjs";
import { range, round } from "./geometry.mjs";

const GATHERED = 74;
const MEETING = { x: 761, y: 172 };
const HALO_LAYERS = 16;
const BEYOND_ANY_SHEET = 4000;
const PER_BUNDLE = 5;
const TURN = 46;
const NODE = { x: 33, halo: 9, radius: 3.6 };
const DROP = 131;

const noise = (seed) => Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;

const drawing = ({ name, box, body, stretch = false }) =>
  html`<svg class="drawing ${name}"${box && html` viewBox="${box}"`}${stretch && html` preserveAspectRatio="none"`} aria-hidden="true">${body}</svg>`;

function gatheredThread(index) {
  const share = index / (GATHERED - 1);
  const chance = noise(index + 1);
  const start = 470 + share * 330;
  const tone = share > 0.62 && chance > 0.45 ? "warm" : chance > 0.5 ? "cool" : "cold";
  const bright = chance > 0.82;
  const path = `M${round(start)} -12C${round(start + 16)} ${round(74 + chance * 46 - share * 24)} ${round(700 + share * 54)} ${round(66 + chance * 34)} ${round(MEETING.x + (share - 0.5) * 5)} ${MEETING.y}`;
  return html`<path class="thread--${tone}" d="${path}" stroke-width="${bright ? 1.5 : 0.75}" stroke-opacity="${bright ? 0.95 : round(0.34 + chance * 0.4)}"/>`;
}

const glow = html`<g class="beam-halo">${range(HALO_LAYERS, (layer) => html`<use href="#way" stroke-width="${round(48 - layer * 2.7)}" stroke-opacity="${(0.012 + layer * 0.0035).toFixed(4)}"/>`)}</g>
<use class="beam-edge" href="#way"/>
<use class="beam-core" href="#way"/>`;

export const careerPath = () => drawing({
  name: "career-path",
  body: html`<defs>
<radialGradient id="spark"><stop class="spark-heart" offset="0"/><stop class="spark-middle" offset="0.12"/><stop class="spark-edge" offset="0.45"/><stop class="spark-rim" offset="1"/></radialGradient>
<path id="way" d="M${MEETING.x} ${MEETING.y}V247Q761 277 731 277H84Q54 277 54 307V${BEYOND_ANY_SHEET}"/>
</defs>
<g class="threads">${range(GATHERED, gatheredThread)}</g>
<circle cx="${MEETING.x}" cy="${MEETING.y}" r="78" fill="url(#spark)"/>
${glow}`,
});

const strandX = (bundle, strand) => round(12 + bundle * 3.4 + strand * 1.1);

const strands = (bundle, pathOf) => range(PER_BUNDLE, (strand) => html`<path class="${strand === 2 ? "strand strand--main" : "strand"}" d="${pathOf(strandX(bundle, strand), (strand - 2) * 5)}"/>`);

const turnInto = (x, spread, end) => `V${end - TURN}C${x} ${end - 14 + spread} ${x + 3} ${end} ${NODE.x} ${end}`;

const node = (y) => html`<circle class="node-halo" cx="${NODE.x}" cy="${y}" r="${NODE.halo}"/><circle class="node" cx="${NODE.x}" cy="${y}" r="${NODE.radius}"/>`;

const later = (from, total) => range(total - from, (offset) => from + offset);

function drop(total) {
  const leave = (x) => `M49 0C31 0 ${x} 8 ${x} 34`;
  return drawing({
    name: "drop",
    box: `0 0 72 ${DROP}`,
    body: [later(1, total).map((bundle) => strands(bundle, (x) => `${leave(x)}V${DROP}`)), strands(0, (x, spread) => leave(x) + turnInto(x, spread, DROP)), node(DROP)],
  });
}

function descent(index, total) {
  const next = index + 1;
  return [
    drawing({ name: "run", box: "0 0 46 1", stretch: true, body: later(next, total).map((bundle) => strands(bundle, (x) => `M${x} 0V1`)) }),
    drawing({
      name: "turn",
      box: `0 0 46 ${TURN}`,
      body: [later(next + 1, total).map((bundle) => strands(bundle, (x) => `M${x} 0V${TURN}`)), strands(next, (x, spread) => `M${x} 0${turnInto(x, spread, TURN)}`), node(TURN)],
    }),
  ];
}

export const bundles = (index, total) => [index === 0 && drop(total), index < total - 1 && descent(index, total)].filter(Boolean);
