import { html } from "../html.mjs";
import { range, round } from "./geometry.mjs";
import { svg } from "./svg.mjs";

const BOX = { width: 1040, height: 244 };
const GROUND = 232;
const LOWEST_ARC = 26;
const ARC_STEP = 40;

export function cyclesDrawing(count) {
  const column = BOX.width / count;
  const ends = range(count, (index) => round(column * (index + 0.5)));
  const arc = (end, index) => html`<path class="cycle-arc" d="M0 ${GROUND}A${round(end / 2)} ${LOWEST_ARC + index * ARC_STEP} 0 0 1 ${end} ${GROUND}Z"/>`;
  return svg({
    box: `0 0 ${BOX.width} ${BOX.height}`,
    name: "cycle-arcs",
    body: html`${ends.map(arc).reverse()}
<path class="cycle-ground" d="M0 ${GROUND}H${BOX.width}"/>
${ends.map((end) => html`<circle class="cycle-end" cx="${end}" cy="${GROUND}" r="5"/>`)}`,
  });
}
