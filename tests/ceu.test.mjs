import assert from "node:assert/strict";
import { test } from "node:test";
import { GALILEAN_MOONS, cepheidLight, chartOf, moonAt, orbitAt, starColor } from "../assets/js/astronomy.js";
import { ANDROMEDA_GALAXY, CONSTELLATIONS, ECLIPSE_1919, QUASAR_3C48 } from "../assets/js/sky-catalog.js";
import { layoutSky } from "../assets/js/sky-layout.js";
import { OPENING, SCENES, birthFront, presence, sceneAt } from "../assets/js/sky-timeline.js";
import en from "../content/en.mjs";
import pt from "../content/pt.mjs";
import { HOME, read } from "./helpers.mjs";

const DEGREE = Math.PI / 180;
const near = (value, expected, tolerance) => assert.ok(Math.abs(value - expected) <= tolerance, `${value} longe de ${expected}`);
const brightest = (stars) => stars.toSorted((one, other) => one[2] - other[2]);

function sunAt(date) {
  const days = date / 864e5 + 2440587.5 - 2451545;
  const mean = (357.528 + 0.9856003 * days) * DEGREE;
  const precession = (days / 365.25) * (50.29 / 3600);
  const longitude = (280.46 + 0.9856474 * days + 1.915 * Math.sin(mean) + 0.02 * Math.sin(2 * mean) - precession) * DEGREE;
  const tilt = 23.4393 * DEGREE;
  return [Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude)) / DEGREE, Math.asin(Math.sin(tilt) * Math.sin(longitude)) / DEGREE];
}

test("o Sol do eclipse está onde estava em Sobral, em 29 de maio de 1919", () => {
  const [ascension, declination] = sunAt(Date.UTC(1919, 4, 29, 13, 8));
  near(ECLIPSE_1919.sun[0], ascension, 0.05);
  near(ECLIPSE_1919.sun[1], declination, 0.05);
});

test("cada constelação só liga estrelas que existem, e nenhuma fica solta", () => {
  for (const [name, { stars, links }] of Object.entries(CONSTELLATIONS)) {
    const linked = new Set(links.flat());
    assert.deepEqual([...linked].sort((one, other) => one - other), stars.map((_, index) => index), name);
  }
});

test("o mapa tem o norte para cima e o leste à esquerda, como se vê no céu", () => {
  const { locate, width, height } = chartOf(CONSTELLATIONS.orion.stars);
  const [betelgeuse, rigel] = [locate([88.79, 7.41]), locate([78.63, -8.2])];
  assert.ok(betelgeuse.x < rigel.x);
  assert.ok(betelgeuse.y < rigel.y);
  assert.ok(height > width);
});

test("a galáxia fica dentro de Andrômeda e o quasar fica fora do Triângulo, a oeste", () => {
  const andromeda = chartOf(CONSTELLATIONS.andromeda.stars);
  const galaxy = andromeda.locate(ANDROMEDA_GALAXY);
  assert.ok(Math.abs(galaxy.x) < andromeda.width / 2 && Math.abs(galaxy.y) < andromeda.height / 2);
  const triangulum = chartOf(CONSTELLATIONS.triangulum.stars);
  assert.ok(triangulum.locate(QUASAR_3C48).x > triangulum.width / 2);
});

test("a cor vem da temperatura: Betelgeuse é laranja e Rigel é azul", () => {
  const [rigel, betelgeuse] = brightest(CONSTELLATIONS.orion.stars).map(([, , , index]) => starColor(index));
  assert.equal(Math.max(...betelgeuse), betelgeuse[0]);
  assert.equal(Math.max(...rigel), rigel[2]);
  assert.ok(betelgeuse[2] < 160);
  assert.ok(rigel[0] < 200);
});

test("o planeta varre áreas iguais em tempos iguais", () => {
  const orbit = { reach: 100, eccentricity: 0.58, tilt: -0.62 };
  const SLICES = 4000;
  const areaBetween = (from, to) => {
    let area = 0;
    for (let slice = 0; slice < SLICES; slice += 1) {
      const [one, other] = [slice, slice + 1].map((step) => orbitAt(orbit, from + ((to - from) * step) / SLICES));
      area += Math.abs(one.x * other.y - other.x * one.y) / 2;
    }
    return area;
  };
  const areas = [0, 1, 2, 3, 4].map((part) => areaBetween(part, part + 1));
  for (const area of areas) near(area / areas[0], 1, 0.001);
  near(Math.hypot(...Object.values(orbitAt(orbit, 0))), 42, 0.001);
  near(Math.hypot(...Object.values(orbitAt(orbit, Math.PI))), 158, 0.001);
});

test("as luas começam como Galileu as viu: duas a leste, uma a oeste e a quarta escondida junto de outra", () => {
  const places = GALILEAN_MOONS.map((moon) => moonAt(moon, 0).across);
  const seen = [...new Set(places.map((place) => place.toFixed(3)))].map(Number);
  assert.equal(places.length, 4);
  assert.equal(seen.length, 3);
  assert.equal(seen.filter((place) => place < 0).length, 2);
});

test("cada lua volta ao mesmo lugar depois do próprio período", () => {
  for (const moon of GALILEAN_MOONS) near(moonAt(moon, moon.period).across, moonAt(moon, 0).across, 1e-9);
  assert.deepEqual(GALILEAN_MOONS.map(({ period }) => period), [1.769, 3.551, 7.155, 16.689]);
});

test("a estrela de Hubble acende depressa e apaga devagar", () => {
  const steps = Array.from({ length: 101 }, (_, step) => cepheidLight(step / 100));
  const peak = steps.indexOf(Math.max(...steps));
  assert.ok(peak > 0 && peak < 40);
  near(steps[0], 0, 1e-9);
  near(steps[100], 0, 1e-9);
});

test("a abertura toca uma vez só e a volta mostra todas as cenas", () => {
  const loop = SCENES.reduce((total, { seconds }) => total + seconds, 0);
  const shown = (start, first) => {
    const names = [];
    for (let time = start; time < start + loop; time += 0.5) names.push(sceneAt(time, first).scene.name);
    return new Set(names);
  };
  for (const first of SCENES.keys()) {
    assert.equal(sceneAt(0, first).scene, OPENING);
    assert.equal(sceneAt(OPENING.seconds, first).scene, SCENES[first]);
    assert.deepEqual(shown(OPENING.seconds, first), new Set(SCENES.map(({ name }) => name)));
    assert.deepEqual(sceneAt(OPENING.seconds + loop + 3, first), sceneAt(OPENING.seconds + 3, first));
  }
});

test("toda cena nasce e termina apagada", () => {
  for (const { seconds } of [OPENING, ...SCENES]) {
    assert.equal(presence(0, seconds), 0);
    assert.equal(presence(seconds, seconds), 0);
    assert.equal(presence(seconds / 2, seconds), 1);
  }
});

test("a rede nasce do núcleo e só cresce, até ficar inteira", () => {
  const front = Array.from({ length: 60 }, (_, step) => birthFront(step / 10));
  assert.equal(front[0], 0);
  assert.equal(front.at(-1), 1);
  assert.ok(front.every((reach, index) => index === 0 || reach >= front[index - 1]));
});

test("os dois idiomas dão nome a todas as cenas, com o mesmo crédito", () => {
  const names = [OPENING, ...SCENES].map(({ name }) => name).sort();
  assert.deepEqual(Object.keys(pt.hero.sky).sort(), names);
  assert.deepEqual(Object.keys(en.hero.sky).sort(), names);
  const credits = ({ sky }) => names.map((name) => sky[name].credit);
  assert.deepEqual(credits(en.hero), credits(pt.hero));
});

const SCREENS = [
  { width: 360, rem: 16, core: { x: 259, y: 152, radius: 28.8 }, header: 80, words: { right: 324, top: 281 }, below: 336 },
  { width: 390, rem: 16, core: { x: 281, y: 152, radius: 28.8 }, header: 80, words: { right: 362, top: 281 }, below: 364 },
  { width: 390, rem: 20, core: { x: 281, y: 190, radius: 36 }, header: 100, words: { right: 358, top: 353 }, below: 364 },
  { width: 768, rem: 16, core: { x: 553, y: 152, radius: 28.8 }, header: 80, words: { right: 539, top: 281 }, below: 717 },
  { width: 1119, rem: 16, core: { x: 805.5, y: 152, radius: 28.8 }, header: 80, words: { right: 993, top: 281 }, below: 1044 },
  { width: 1120, rem: 16, core: { x: 915, y: 520, radius: 38 }, header: 80, words: { right: 599, top: 139 }, below: 772 },
  { width: 1440, rem: 16, core: { x: 1075, y: 520, radius: 38 }, header: 80, words: { right: 732, top: 139 }, below: 823 },
  { width: 1440, rem: 20, core: { x: 1164, y: 650, radius: 47.5 }, header: 100, words: { right: 766, top: 175 }, below: 971 },
  { width: 2560, rem: 16, core: { x: 1635, y: 520, radius: 38 }, header: 80, words: { right: 1292, top: 139 }, below: 1384 },
];

test("em qualquer tela a constelação cabe entre o cabeçalho, os textos e o núcleo", () => {
  for (const screen of SCREENS) {
    const { box, isWide } = layoutSky(screen);
    const place = `${screen.width} px, texto ${screen.rem}`;
    const [left, right, top, bottom] = [box.x - box.width / 2, box.x + box.width / 2, box.y - box.height / 2, box.y + box.height / 2];
    assert.ok(box.width > 7 * screen.rem && box.height > 4 * screen.rem, place);
    assert.ok(left >= (isWide ? screen.words.right : screen.rem), place);
    assert.ok(right <= (isWide ? screen.width : screen.core.x - screen.core.radius), place);
    assert.ok(top >= screen.header, place);
    assert.ok(bottom < (isWide ? screen.core.y - screen.core.radius : screen.words.top), place);
  }
});

test("a órbita e as luas não saem da tela", () => {
  for (const screen of SCREENS) {
    const { orbit, moonReach } = layoutSky(screen);
    const steps = Array.from({ length: 90 }, (_, step) => screen.core.x + orbitAt(orbit, (step / 90) * 2 * Math.PI).x);
    assert.ok(Math.max(...steps) < screen.width && Math.min(...steps) > 0, `${screen.width}`);
    assert.ok(screen.core.x + moonReach < screen.width, `${screen.width}`);
  }
});

test("debaixo do céu vem direto o título, sem linha que pareça legenda do desenho", () => {
  for (const file of Object.values(HOME)) assert.match(read(file), /<div class="hero-copy">\s*<h1 /);
});
