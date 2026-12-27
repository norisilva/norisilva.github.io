import { cepheidLight, chartOf, starColor } from "./astronomy.js";
import { ANDROMEDA_GALAXY, CONSTELLATIONS, ECLIPSE_1919, QUASAR_3C48 } from "./sky-catalog.js";
import { drawPulse } from "./sky-pulse.js";
import { labelMoment, presence, ramp } from "./sky-timeline.js";
import { mix } from "./stage.js";

const SHARES = Object.freeze({ triangulum: 0.64, crux: 0.7 });
const TAIL_STEPS = 26;
const TAIL_GAP = 0.009;
const CURVE = 0.14;
const LABEL_AT = 3.4;
const QUOTE_SECONDS = 3.4;
const CEPHEID_SECONDS = 2.6;
const GALAXY_TURN = (55 * Math.PI) / 180;
const SPIKES = Object.freeze([1, 3, 5, 7].map((eighth) => (eighth * Math.PI) / 4));

const distance = (one, other) => Math.hypot(one.x - other.x, one.y - other.y);
const between = (from, to, ratio) => ({ x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio });

function curveAt(from, to, ratio) {
  const elbow = { x: (from.x + to.x) / 2 + (to.y - from.y) * CURVE, y: (from.y + to.y) / 2 - (to.x - from.x) * CURVE };
  return between(between(from, elbow, ratio), between(elbow, to, ratio), ratio);
}

function placeFigure(name, { box, core }) {
  const { stars, links } = CONSTELLATIONS[name];
  const { width, height, locate } = chartOf(stars);
  const scale = Math.min(box.width / width, box.height / height) * (SHARES[name] ?? 1);
  const at = (position) => {
    const { x, y } = locate(position);
    return { x: box.x + x * scale, y: box.y + y * scale };
  };
  const points = stars.map(([ascension, declination, magnitude, colorIndex]) => ({ ...at([ascension, declination]), magnitude, tint: starColor(colorIndex) }));
  const fromCore = points.toSorted((one, other) => distance(one, core) - distance(other, core));
  const ranks = points.map((point) => fromCore.indexOf(point) / (points.length - 1));
  return { at, links, points, ranks, extent: Math.max(width, height) * scale, bottom: box.y + (height * scale) / 2 };
}

function drawSparks({ brush, layout, figure, time }) {
  const { core, size } = layout;
  const { spark } = brush.colors;
  figure.points.forEach((point, index) => {
    const flight = (time - 0.2 - figure.ranks[index] * 1.3) / 1.1;
    if (flight <= 0 || flight >= 1 + TAIL_STEPS * TAIL_GAP) return;
    const at = (progress) => curveAt(core, point, ramp(progress, 0, 1));
    for (let step = 0; step < TAIL_STEPS; step += 1) {
      const head = flight - step * TAIL_GAP;
      if (head <= TAIL_GAP || head >= 1) continue;
      const age = step / TAIL_STEPS;
      brush.line([at(head), at(head - TAIL_GAP)], (1.9 - age * 1.3) * size, spark, 0.85 * (1 - age) ** 1.6);
    }
    if (flight < 1) brush.halo(at(flight), 9 * size, spark, 0.9);
  });
}

function drawLinks({ brush, layout, figure, time }, points, light) {
  figure.links.forEach(([from, to], index) => {
    const start = 2.5 + (index / figure.links.length) * 1.3;
    const grown = ramp(time, start, start + 0.5);
    brush.line([points[from], between(points[from], points[to], grown)], 1.3 * layout.size, brush.colors.line, grown && 0.8 * Math.min(light[from], light[to]));
  });
}

function drawStars({ brush, layout, time }, points, light, warmth) {
  const { halo, star, shadeOfStars } = brush.colors;
  points.forEach((point, index) => {
    const alpha = light[index] * (0.9 + 0.1 * Math.sin(time * 2.1 + index * 1.7));
    const radius = Math.max(1.35, 3.7 - 0.55 * point.magnitude) * layout.size;
    const own = mix(point.tint, shadeOfStars.color, shadeOfStars.share);
    brush.halo(point, radius * (6.5 + (layout.isWide ? 3 * warmth : 0)), mix(halo, own, warmth), (0.5 + 0.35 * warmth) * alpha);
    brush.dot(point, radius, mix(star, own, warmth), alpha);
  });
}

function eclipse({ brush, layout, figure, time, end }) {
  const { size, sun: radius } = layout;
  const { corona, star, spark } = brush.colors;
  const alpha = presence(time, end, [3.8, 5]);
  const sun = figure.at(ECLIPSE_1919.sun);
  const pull = ramp(time, 5.6, 7.4) * (1 - ramp(time, end - 3.2, end - 2));
  const bend = (point) => {
    const away = distance(point, sun);
    return { ...point, ...between(point, sun, (-1.5 * pull * radius ** 2) / (Math.max(away, radius * 1.15) * away)) };
  };
  const draw = () => {
    brush.halo(sun, radius * 3.4, corona, 0.95 * alpha);
    brush.cover(sun, radius, alpha);
    brush.ring(sun, radius, 1.1 * size, corona, 0.9 * alpha);
    for (const [ascension, declination, magnitude] of ECLIPSE_1919.stars) {
      const place = figure.at([ascension, declination]);
      if (distance(place, sun) < radius) continue;
      brush.line([place, bend(place)], 0.9 * size, spark, 0.55 * alpha * pull);
      brush.dot(bend(place), Math.max(0.7, 2 - 0.2 * magnitude) * size, star, 0.9 * alpha);
    }
  };
  return { draw, bend };
}

function cepheid({ brush, layout, figure, time, end }) {
  const { isWide, pen, size } = layout;
  const { corona, halo, spark } = brush.colors;
  const alpha = presence(time, end, [3.6, 4.6]);
  if (!alpha) return;
  const place = figure.at(ANDROMEDA_GALAXY);
  const degree = distance(place, figure.at([ANDROMEDA_GALAXY[0], ANDROMEDA_GALAXY[1] + 1]));
  const light = cepheidLight(((time - 3.6) / CEPHEID_SECONDS) % 1);
  const letter = pen * 0.86;
  const note = isWide ? { x: place.x + 13 * size, y: place.y - pen - 6 * size } : { x: place.x - pen * 1.35, y: place.y - pen * 2.1 };
  const width = Math.max(1, 1.5 * size);
  const write = (stroke, column, from, seconds, thickness = width) => brush.scribble(stroke, { x: note.x + column * letter, y: note.y }, pen, (time - from) / seconds, thickness, alpha);

  brush.oval(place, Math.max(13.5 * size, degree * 2.4), { turn: GALAXY_TURN, flatness: 0.32 }, mix(halo, corona, 0.4), 0.75 * alpha);
  brush.body(place, (1.3 + 1.9 * light) * size, alpha * (0.45 + 0.55 * light), spark);
  brush.cloud({ x: note.x + (isWide ? 2.7 : 3.4) * letter, y: note.y + pen / 2 }, { across: 4.4 * letter, down: 1.4 * pen }, alpha * ramp(time, 4.8, 5.6));
  if (isWide) {
    write("N", 0, 5, 0.5);
    write("strike", 0, 6.1, 0.25);
  }
  ["V", "A", "R", "!"].forEach((stroke, index) => write(stroke, 1.75 + index, 6.7 + index * 0.32, 0.3));
  write("dot", 4.75, 8, 0.05, width * 1.3);
}

function quasar({ brush, layout, figure, time, end }) {
  const alpha = presence(time, end, [3.8, 5.2]);
  if (!alpha) return;
  const { spark } = brush.colors;
  const place = figure.at(QUASAR_3C48);
  const beat = 0.8 + 0.2 * Math.sin(time * 2.6);
  const reach = 26 * layout.size * alpha * beat;
  brush.body(place, 2.6 * layout.size, alpha * beat, spark);
  for (const angle of SPIKES) brush.ray(place, { x: place.x + Math.cos(angle) * reach, y: place.y + Math.sin(angle) * reach }, 1.2 * layout.size, spark, 0.9 * alpha);
}

function asteroid({ brush, layout, figure, time, end }) {
  const alpha = presence(time, end, [3, 4.4]);
  if (!alpha) return;
  const { spark } = brush.colors;
  const progress = (time - 3) / (end - 3);
  const at = (share) => ({ x: layout.box.x + (0.62 - 1.24 * share) * figure.extent, y: layout.box.y + (0.24 * share - 0.2) * figure.extent });
  brush.ray(at(progress), at(progress - 0.13), 1.5 * layout.size, spark, 0.8 * alpha);
  brush.body(at(progress), 2.7 * layout.size, alpha, spark);
}

function quote({ brush, layout, text, time, end }) {
  const { startsAt } = layout.quote;
  const alpha = presence(time, end - 0.8, [startsAt, startsAt + 0.8]);
  brush.quote(text, layout.quote, { ...labelMoment(time, startsAt, alpha), written: (time - startsAt - 0.4) / QUOTE_SECONDS });
}

function caption({ brush, layout, figure, text, time, end }) {
  const { caption: place, font } = layout;
  const alpha = ramp(time, LABEL_AT, LABEL_AT + 0.8) * (1 - ramp(time, end - 2.9, end - 2.2));
  brush.label(text, { ...place, y: figure.bottom + place.drop }, font, labelMoment(time, LABEL_AT, alpha));
}

const VISITORS = Object.freeze({ andromeda: cepheid, triangulum: quasar, virgo: asteroid });

function lightOf(ranks, time, end) {
  return ranks.map((rank) => {
    const wait = rank * 1.3;
    const leaving = end - 2.7 + rank * 1.1;
    return ramp(time, 1.1 + wait, 1.6 + wait) * (1 - ramp(time, leaving, leaving + 0.6));
  });
}

export function constellation(name) {
  let figure = null;
  let drawnFor = null;
  return ({ brush, layout, text, time, end }) => {
    if (drawnFor !== layout) [figure, drawnFor] = [placeFigure(name, layout), layout];
    const scene = { brush, layout, figure, text, time, end };
    const makesRoom = text.lines && layout.quote.isAlone;
    const light = lightOf(figure.ranks, time, makesRoom ? layout.quote.startsAt + 0.8 : end);
    const darkness = name === "taurus" ? eclipse(scene) : null;
    const points = darkness ? figure.points.map(darkness.bend) : figure.points;

    darkness?.draw();
    drawPulse(brush, layout, time);
    drawSparks(scene);
    drawLinks(scene, points, light);
    drawStars(scene, points, light, name === "orion" ? ramp(time, 4.2, 6) : 0);
    VISITORS[name]?.(scene);
    (text.lines ? quote : caption)(scene);
    return 1 - 0.6 * ramp(time, 0.3, 2.2) * (1 - ramp(time, end - 2.4, end - 0.6));
  };
}
