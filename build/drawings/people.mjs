import { html } from "../html.mjs";
import { polar, polyline, range, round } from "./geometry.mjs";
import { flare, glowLine, orb, svg } from "./svg.mjs";

const TURN = Math.PI * 2;
const CENTER = { x: 182, y: 84 };

const line = (from, to) => polyline([from, to].map(({ x, y }) => [x, y]));

const PARENTS = [159, 205].map((x) => ({ x, y: CENTER.y, radius: 15, tone: "gold" }));
const ORBIT = { x: 134, y: 54 };
const CHILD_ANGLES = [205, 325, 80].map((degrees) => (degrees * TURN) / 360);
const onOrbit = (angle) => [CENTER.x + Math.cos(angle) * ORBIT.x, CENTER.y + Math.sin(angle) * ORBIT.y];

function child(angle) {
  const [x, y] = onOrbit(angle).map(round);
  return html`${flare({ x, y, radius: 24, tone: "cool" })}${orb({ x, y, radius: 7.5, tone: "cool" })}`;
}

const family = html`${glowLine({ id: "family-orbit", path: polyline(range(121, (index) => onOrbit((index / 120) * TURN))), tone: "cool", width: 1.3 })}
${glowLine({ id: "family-bond", path: line(...PARENTS), tone: "gold", width: 2 })}
${PARENTS.map(orb)}
${CHILD_ANGLES.map(child)}`;

const SPIRAL = { turns: 2.6, start: 0.6, core: 3, reach: 78, stretch: { x: 1.75, y: 0.92 } };
const DISCOVERIES = [0.36, 0.55, 0.7, 0.83];

function onSpiral(share) {
  const [x, y] = polar(0, 0, SPIRAL.core + SPIRAL.reach * share ** 1.25, share * SPIRAL.turns * TURN + SPIRAL.start);
  return [CENTER.x + x * SPIRAL.stretch.x, CENTER.y + y * SPIRAL.stretch.y];
}

function spiralFlare(share, radius, tone) {
  const [x, y] = onSpiral(share);
  return flare({ x, y, radius, tone });
}

const learning = html`${glowLine({ id: "learning-path", path: polyline(range(181, (index) => onSpiral(index / 180))), tone: "gold", width: 2 })}
${DISCOVERIES.map((share) => spiralFlare(share, 17, "cool"))}
${spiralFlare(1, 30, "gold")}
${flare({ ...CENTER, radius: 22, tone: "gold" })}`;

const GESTURE = { from: 28, length: 308, height: 34 };
const TREMOR = { at: 0.46, width: 0.15 };
const intendedAt = (share) => CENTER.y - Math.sin(share * TURN) * GESTURE.height;
const tremorAt = (share) => Math.exp(-(((share - TREMOR.at) / TREMOR.width) ** 2)) * (Math.sin(share * 92) * 24 + Math.sin(share * 151) * 9);
const stroke = (steps, heightAt) => polyline(range(steps + 1, (index) => [GESTURE.from + (index / steps) * GESTURE.length, heightAt(index / steps)]));

const gesture = html`${glowLine({ id: "gesture-intended", path: stroke(120, intendedAt), tone: "cool", width: 1.4, trait: "dashed" })}
${glowLine({ id: "gesture-actual", path: stroke(360, (share) => intendedAt(share) + tremorAt(share)), tone: "gold", width: 2 })}
${flare({ x: GESTURE.from, y: CENTER.y, radius: 18, tone: "gold" })}
${orb({ x: GESTURE.from + GESTURE.length, y: CENTER.y, radius: 7, tone: "gold" })}`;

const DRAWINGS = { family, learning, gesture };

export const personDrawing = (name) => svg({ box: "0 0 364 168", body: DRAWINGS[name] });

const REACH = { width: 336, height: 384 };
const VALUE_HEIGHTS = [64, 192, 320];
const SPEAKER = { x: REACH.width, y: 150 };
const STRANDS = 13;

function strand(from, spread) {
  const towards = (share) => round(SPEAKER.y + (from - SPEAKER.y) * share + spread * (6 - share * 5));
  return `M0 ${from}C${70 + Math.abs(spread) * 3} ${round(from + spread * 1.2)} 170 ${towards(0.42)} ${SPEAKER.x} ${towards(0.2)}`;
}

const strandsFrom = (from) => range(STRANDS, (index) => strand(from, index - (STRANDS - 1) / 2)).join("");

export const reachDrawing = () => html`<svg class="drawing reach" viewBox="0 0 ${REACH.width} ${REACH.height}" preserveAspectRatio="none" aria-hidden="true">
<path class="strand strand--cool" d="${VALUE_HEIGHTS.map(strandsFrom).join("")}"/>
${VALUE_HEIGHTS.map((from, index) => glowLine({ id: `reach-${index}`, path: strand(from, 0), tone: index === 1 ? "gold" : "cool", width: 1.6 }))}
</svg>`;
