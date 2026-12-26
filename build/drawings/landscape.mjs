import { SCENE, createTerrain, project, ramp } from "../../assets/js/landscape.js";
import { html } from "../html.mjs";
import { polyline, range, round, spline, straight } from "./geometry.mjs";
import { flare, glowLine, luminous, svg } from "./svg.mjs";

const CORE = project(0, 5.6, 22);
const LIFT = 0.05;
const SEA_LEVEL = -0.12;
const DECK_SMOOTHING = 10;
const TAIL_POINTS = 14;

const terrain = createTerrain();
const toPoint = ({ x, y }) => [x, y];
const onGround = (points) => points.map(([x, z]) => toPoint(project(x, terrain(x, z) + LIFT, z)));

function railDeck() {
  const track = spline([[-3.4, 19.5], [-7, 22], [-11, 23.5], [-16, 27], [-25, 34]], 12);
  const ground = track.map(([x, z]) => terrain(x, z));
  return track.map(([x, z], index) => {
    const around = ground.slice(Math.max(0, index - DECK_SMOOTHING), index + DECK_SMOOTHING + 1);
    const height = around.reduce((sum, value) => sum + value, 0) / around.length + 0.28 + ramp(0, DECK_SMOOTHING, index) * 0.25;
    return { x, z, height, ground: Math.min(height, ground[index]) };
  });
}

const flight = range(61, (step) => {
  const progress = step / 60;
  return { x: 2 + progress * 6.3, z: 19 - progress * 2.2, height: 0.4 + Math.sin(progress * Math.PI) * 4.9 };
});

const deck = railDeck();
const rail = (shiftX, shiftZ) => deck.map(({ x, z, height }) => toPoint(project(x + shiftX, height, z + shiftZ)));
const drop = ({ x, z, height, ground = terrain(x, z) }) => polyline([toPoint(project(x, height, z)), toPoint(project(x, ground, z))]);
const every = (step, items) => items.filter((_, index) => index > 0 && index % step === 0);

const LAP = [[-1.5, 8.2], [0.6, 7.75], [2.35, 8.2], [2.9, 9.4], [2, 10.3], [2.75, 11.6], [3, 13.2], [1.9, 14.4], [0.7, 13.6], [0.2, 12.2], [-0.7, 11.9], [-1, 13.2], [-1.75, 13.4], [-2, 11.6], [-1.15, 10.2], [-2, 9.2]];
const ROAD = [[-2.9, 17], [-5.4, 15.6], [-5.5, 13.4], [-7.7, 12.3], [-6.4, 10.4], [-7.2, 9.1], [-5.6, 7.7], [-5.7, 6]];
const WALK = [[-1.7, 15.6], [-2.6, 13.6], [-3.6, 12], [-3.2, 10.2], [-3.9, 8.9], [-2.9, 7.6], [-3.3, 6]];
const SHIP_LANE = [[7.3, 17.4], [9.4, 18.6], [11.4, 22], [15.6, 24.4], [21, 31], [30, 42]];
const AISLES = [[3.95, 13.6], [3.95, 11.5], [6.62, 11.5], [6.62, 9.4], [3.95, 9.4], [3.95, 7.55], [6.2, 7.55]];
const RACE_LABEL = project(0.4, 0, 10.6);

const ROUTES = [
  { name: "rail", points: rail(0, 0), width: 1.1, flares: [[0.46, 4.8], [0.78, 2.8]] },
  { name: "road", points: onGround(spline(ROAD, 12)), width: 2, flares: [[0.47, 4.6], [0.2, 3.4], [0.78, 5.2]] },
  { name: "water", points: spline(SHIP_LANE, 12).map(([x, z]) => toPoint(project(x, SEA_LEVEL, z))), width: 1.5, trait: "dashed", flares: [[0.56, 4.4], [0.8, 2.8]] },
  { name: "air", points: flight.map(({ x, z, height }) => toPoint(project(x, height, z))), width: 1.6, flares: [[0.55, 4.4], [0.24, 3]] },
  { name: "factory", points: onGround(straight(AISLES, 8)), width: 1.6, flares: [[0.835, 4.8], [0.27, 3.4], [0.55, 3.8]] },
  { name: "people", points: onGround(spline(WALK, 12)), width: 1.3, trait: "dotted", flares: [[0.9, 4.4], [0.28, 2.8], [0.62, 3]] },
  { name: "race", points: onGround(spline(LAP, 12, { closed: true })), width: 3.4, tone: "gold", closed: true, start: 84, flares: [[0.115, 7.5], [0.42, 5.4], [0.8, 4.6]] },
];

const indexAt = (points, share) => Math.floor(share * (points.length - 1));
const pathOf = ({ points, closed }) => `${polyline(points)}${closed ? "Z" : ""}`;

function tail(points, head, size) {
  const trail = points.slice(Math.max(0, head - TAIL_POINTS), head + 1);
  const side = (direction) => trail.map(([x, y], index) => {
    const [nextX, nextY] = trail[Math.min(index + 1, trail.length - 1)];
    const [lastX, lastY] = trail[Math.max(index - 1, 0)];
    const length = Math.hypot(nextX - lastX, nextY - lastY) || 1;
    const reach = (direction * size * index) / trail.length / 2;
    return [x - ((nextY - lastY) / length) * reach, y + ((nextX - lastX) / length) * reach];
  });
  return `${polyline([...side(1), ...side(-1).reverse()])}Z`;
}

const traveler = (points, tone) => ([share, size]) => {
  const head = indexAt(points, share);
  const [x, y] = points[head];
  return html`<g class="light--${tone}"><path class="tail-of-light" d="${tail(points, head, size)}"/>
${flare({ x, y, radius: size * 6, tone })}</g>`;
};

const routeLine = ({ tone = "cool", flares, ...route }) => html`${glowLine({ id: `route-${route.name}`, path: pathOf(route), tone, width: route.width, trait: route.trait })}
${flares.map(traveler(route.points, tone))}`;

function thread({ points, start = 0 }) {
  const [x, y] = points[start];
  return `M${round(CORE.x)} ${round(CORE.y)}Q${round((CORE.x + x) / 2)} ${round(CORE.y + Math.abs(x - CORE.x) * 0.02 + 20)} ${round(x)} ${round(y)}`;
}

function crate(x, z) {
  const [width, depth, height] = [0.92, 0.5, 0.27];
  const floor = terrain(x + width / 2, z + depth / 2);
  const corner = (dx, dz, dy) => toPoint(project(x + dx * width, floor + dy * height, z + dz * depth));
  const face = (name, corners) => html`<path class="${name}" d="${polyline(corners.map((place) => corner(...place)))}Z"/>`;
  return [
    face("crate-side", [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]),
    face("crate-side", [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]),
    face("crate-top", [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]),
  ];
}

const crates = [12.5, 10.25, 8.35].flatMap((z) => [4.35, 5.55, 6.75].map((x) => crate(x, z)));
const rails = [rail(-0.09, -0.13), rail(0.09, 0.17)];
const sleepers = deck.map((_, index) => polyline(rails.map((side) => side[index]))).join("");
const lowest = (points) => points.reduce((low, point) => (point[1] > low[1] ? point : low));
const spot = ([x, y]) => ({ x, y });

const firstFlare = ({ points, flares: [[share]] }) => spot(points[indexAt(points, share)]);

export const ROUTE_MARKS = Object.freeze({
  ...Object.fromEntries(ROUTES.map((route) => [route.name, firstFlare(route)])),
  race: RACE_LABEL,
  core: CORE,
  exit: spot(lowest(ROUTES.at(-1).points)),
});

export const landscapeDrawing = () =>
  svg({
    box: `0 0 ${SCENE.width} ${SCENE.height}`,
    name: "landscape-routes",
    body: html`<path class="strand strand--cool" d="${every(3, deck).map(drop).join("")}${every(3, flight).map(drop).join("")}"/>
<path class="strand strand--cool" d="${sleepers}"/>
${luminous("blue", html`<path d="${rails.map(polyline).join("")}"/>`)}
<path class="strand strand--warm" d="${ROUTES.map(thread).join("")}"/>
${crates}
<path class="track-bed" d="${pathOf(ROUTES.at(-1))}"/>
${ROUTES.map(routeLine)}`,
  });
