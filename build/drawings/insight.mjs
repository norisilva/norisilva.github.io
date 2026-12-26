import { html } from "../html.mjs";
import { hexagon, polyline, range, sample } from "./geometry.mjs";
import { luminous, svg } from "./svg.mjs";

const SPIKE_X = 308;
const SPIKE_REACH = 28;

const metric = (x) => 80 - Math.sin((x + 128) / 31) * 5 - Math.sin((x + 128) / 11.5 + 1) * 3 - 62 * Math.exp(-(((x - SPIKE_X) / 20) ** 2));

const bar = ({ x, y, width, height = 10, tone }) => html`<rect class="bar bar--${tone}" x="${x}" y="${y}" width="${width}" height="${height}" rx="${height / 2}"/>`;

const TRACES = [
  { x: 0, y: 126, width: 410, tone: "deep" },
  { x: 22, y: 144, width: 170, tone: "cool" },
  { x: 198, y: 162, width: 196, tone: "cool" },
  { x: 244, y: 180, width: 130, tone: "warm" },
];

function logLines() {
  return range(3, (line) =>
    range(10, (index) => {
      const x = index * 43 + ((line * 13) % 31);
      const width = Math.min(16 + ((index * 7 + line * 11) % 5) * 5, 434 - x);
      return { x, y: 220 + line * 17, width, height: 7, tone: "muted" };
    }),
  )
    .flat()
    .filter(({ x, y, width }) => width > 4 && !(y === 237 && Math.abs(x + width / 2 - SPIKE_X) < 48));
}

export function observabilityDrawing(label) {
  const line = (from, to) => polyline(sample(from, to, 4, metric));
  return svg({
    box: "0 0 440 268",
    label,
    body: html`<path class="limit" d="M0 46H434"/>
${TRACES.map(bar)}
${logLines().map(bar)}
${bar({ x: SPIKE_X - 22, y: 236, width: 64, height: 8, tone: "warm" })}
${luminous("blue", html`<path d="${line(0, SPIKE_X - SPIKE_REACH)}"/><path d="${line(SPIKE_X + SPIKE_REACH, 432)}"/>`)}
${luminous("gold", html`<path d="${line(SPIKE_X - SPIKE_REACH, SPIKE_X + SPIKE_REACH)}"/><path class="line--faint" d="M${SPIKE_X} 18V256"/>`)}
${[18, 185, 240].map((y) => html`<circle class="spot" cx="${SPIKE_X}" cy="${y}" r="5.5"/>`)}`,
  });
}

export function aiDrawing(label) {
  const orbits = range(9, (index) => html`<ellipse cx="60" cy="70" rx="${50 - (index % 3) * 7}" ry="${19 + (index % 4) * 6}" transform="rotate(${index * 20} 60 70)"/>`);
  return svg({
    box: "0 0 536 224",
    label,
    body: html`${luminous("blue", html`<g class="line--thin">${orbits}</g><path d="M120 70H222m-9-8 10 8-10 8M314 70H414m-9-8 10 8-10 8"/>`)}
${luminous("gold", html`<path d="${hexagon(476, 70, 52)}"/><path class="line--pale" d="${hexagon(476, 70, 32)}"/><path d="M476 158C476 214 426 214 376 214H160C110 214 60 214 60 158m-8 10 8-10 8 10"/>`)}
<circle class="spot" cx="60" cy="70" r="6"/>
<circle class="spot spot--warm" cx="476" cy="70" r="9"/>`,
  });
}
