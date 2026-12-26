import { seededRandom } from "../../assets/js/random.js";
import { html } from "../html.mjs";
import { range, round } from "./geometry.mjs";
import { beamStrokes, svg } from "./svg.mjs";

const SCENERY_SEED = 29;
const WISP_BOX = { width: 900, height: 1000 };
const ROW_HEIGHT = 150;
const FIRST_ROW = 11;
const ROW_SWAYS = [9, 24, 24, 10, -10, -24, -24];

function beamX(y) {
  const position = Math.min(Math.max((y - FIRST_ROW) / ROW_HEIGHT, 0), ROW_SWAYS.length - 1);
  const row = Math.min(Math.floor(position), ROW_SWAYS.length - 2);
  const progress = (1 - Math.cos((position - row) * Math.PI)) / 2;
  return WISP_BOX.width / 2 + ROW_SWAYS[row] + (ROW_SWAYS[row + 1] - ROW_SWAYS[row]) * progress;
}

function wisp(random) {
  const side = random() < 0.5 ? -1 : 1;
  const y = random() * 780;
  const length = side * (90 + random() * 330);
  const drop = 120 + random() * 100;
  return `M${round(beamX(y))} ${round(y)}c0 ${round(drop / 2)} ${round(length * 0.6)} ${round(drop * 0.4)} ${round(length)} ${round(drop)}`;
}

export function wispsDrawing() {
  const random = seededRandom(SCENERY_SEED);
  return svg({
    box: `0 0 ${WISP_BOX.width} ${WISP_BOX.height}`,
    name: "wisps",
    body: html`<defs><linearGradient id="wisp-fade" gradientUnits="userSpaceOnUse" x1="0" x2="${WISP_BOX.width}" y1="0" y2="0"><stop class="wisp-end" offset="0"/><stop class="wisp-heart" offset="0.5"/><stop class="wisp-end" offset="1"/></linearGradient></defs>
${range(4, () => html`<path d="${range(16, () => wisp(random)).join("")}"/>`)}`,
  });
}

const FORK_PATHS = [-1, 1].map((side) => `M450 0C450 120 ${450 + side * 90} 100 ${450 + side * 160} 180M${450 + side * 160} 320C${450 + side * 70} 400 450 430 450 580`).join("");

function forkThreads(random) {
  return [-1, 1].flatMap((side) =>
    range(22, () => {
      const start = 240 + (random() - 0.5) * 150;
      const sway = (random() - 0.5) * 90;
      return `M${450 + side * 150} ${round(start)}C${round(450 + side * (60 + sway * 0.3))} ${round(340 + sway)} ${round(450 + side * random() * 30)} 440 450 580`;
    }),
  );
}

export function forkDrawing() {
  const threads = forkThreads(seededRandom(SCENERY_SEED));
  return svg({
    box: "0 0 900 580",
    name: "fork",
    body: html`<defs><path id="fork-ray" d="${FORK_PATHS}"/></defs>
<path class="strand strand--cool" d="${threads.slice(0, 22).join("")}"/>
<path class="strand strand--cool" d="${threads.slice(22).join("")}"/>
${beamStrokes("fork-ray")}`,
  });
}
