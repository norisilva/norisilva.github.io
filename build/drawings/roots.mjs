import { html } from "../html.mjs";
import { polyline } from "./geometry.mjs";
import { glowLine, orb, svg } from "./svg.mjs";

const STAGE = { width: 400, height: 220 };
const HEART = { x: STAGE.width / 2, y: STAGE.height / 2 };
const TRUNK = { entering: 84, leaving: 130, width: 2.2 };
const MEETING = { x: 308, y: HEART.y };
const TEACHER = { x: 150, y: HEART.y };
const LABEL_GAP = { x: 30, y: 6 };

const SOURCES = [
  { x: 128, y: 32, tone: "gold" },
  { x: 128, y: HEART.y, tone: "gold" },
  { x: 128, y: 188, tone: "cool" },
];
const LEARNERS = [
  { x: 318, y: 26, tone: "gold" },
  { x: 352, y: 68, tone: "cool" },
  { x: 366, y: 112, tone: "gold" },
  { x: 350, y: 156, tone: "cool" },
  { x: 314, y: 196, tone: "gold" },
];

function wave(from, to) {
  const middle = (from.x + to.x) / 2;
  return `M${from.x} ${from.y}C${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`;
}

const trunk = (id, path) => glowLine({ id: `roots-${id}`, path, tone: "gold", width: TRUNK.width });

const source = ({ x, y, tone }, label) => html`${orb({ x, y, radius: 12, tone })}
<text class="roots-label" x="${x - LABEL_GAP.x}" y="${y + LABEL_GAP.y}">${label}</text>`;

const inspiration = (labels) => html`${SOURCES.map((place, index) => glowLine({ id: `roots-source-${index}`, path: wave(place, MEETING), tone: place.tone, width: 1.8 }))}
${trunk("out", wave(MEETING, { x: STAGE.width, y: TRUNK.entering }))}
${SOURCES.map((place, index) => source(place, labels[index]))}`;

const bracket = (side) => polyline([[HEART.x + side * 46, HEART.y - 46], [HEART.x + side * 88, HEART.y], [HEART.x + side * 46, HEART.y + 46]]);

const drive = () => html`${trunk("through", `${wave({ x: 0, y: TRUNK.entering }, HEART)}${wave(HEART, { x: STAGE.width, y: TRUNK.leaving })}`)}
${glowLine({ id: "roots-open", path: bracket(-1), tone: "cool", width: 2.6 })}
${glowLine({ id: "roots-close", path: bracket(1), tone: "cool", width: 2.6 })}
${orb({ ...HEART, radius: 15, tone: "gold" })}`;

const legacy = () => html`${trunk("in", wave({ x: 0, y: TRUNK.leaving }, TEACHER))}
${LEARNERS.map((learner, index) => glowLine({ id: `roots-learner-${index}`, path: wave(TEACHER, learner), tone: learner.tone, width: 1.4 }))}
${LEARNERS.map((learner) => orb({ ...learner, radius: 7 }))}
${orb({ ...TEACHER, radius: 15, tone: "gold" })}`;

const DRAWINGS = { inspiration, drive, legacy };

export const rootsDrawing = ({ drawing, labels }) => svg({ box: `0 0 ${STAGE.width} ${STAGE.height}`, label: labels?.join(", "), body: DRAWINGS[drawing](labels) });
