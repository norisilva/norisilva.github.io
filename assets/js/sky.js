import { MAX_SCALE } from "./painter.js";
import { isMotionReduced, onPreferencesChange } from "./preferences.js";
import { CONSTELLATIONS } from "./sky-catalog.js";
import { createBrush } from "./sky-brush.js";
import { constellation } from "./sky-constellations.js";
import { galileo, kepler, lemaitre } from "./sky-giants.js";
import { layoutSky } from "./sky-layout.js";
import { SCENES, sceneAt } from "./sky-timeline.js";
import { mix, toChannels } from "./stage.js";

const LONGEST_FRAME = 0.1;

const drawings = { ...Object.fromEntries(Object.keys(CONSTELLATIONS).map((name) => [name, constellation(name)])), lemaitre, kepler, galileo };

const brightness = (channels) => channels.reduce((sum, channel) => sum + channel, 0);

function readColors(canvas) {
  const read = (name) => {
    canvas.style.color = `var(${name})`;
    const channels = toChannels(getComputedStyle(canvas).color);
    canvas.style.color = "";
    return channels;
  };
  const [ink, paper, spark, halo, pale] = ["--ink", "--bg", "--filament-warm", "--cool", "--cool-pale"].map(read);
  const isDark = brightness(paper) < brightness(ink);
  return {
    label: ink,
    credit: read("--accent-text"),
    pen: read("--bad"),
    paper,
    spark,
    halo,
    line: halo,
    star: mix(pale, ink, 0.5),
    corona: mix(spark, paper, isDark ? 0 : 0.2),
    shade: isDark ? paper : ink,
    shadeOfStars: { color: ink, share: isDark ? 0 : 0.5 },
  };
}

function textEdges(elements) {
  const range = document.createRange();
  return elements.flatMap((element) => {
    range.selectNodeContents(element);
    return [...range.getClientRects()];
  });
}

function readScreen(canvas) {
  const hero = canvas.parentElement;
  const area = canvas.getBoundingClientRect();
  const heart = hero.querySelector("[data-core]").getBoundingClientRect();
  const words = textEdges([...hero.querySelectorAll(".hero-copy > :is(h1, p)")]);
  return {
    width: area.width,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    header: document.querySelector("header").offsetHeight,
    core: { x: heart.left + heart.width / 2 - area.left, y: heart.top + heart.height / 2 - area.top, radius: heart.width / 2 },
    words: { right: Math.max(...words.map(({ right }) => right)) - area.left, top: Math.min(...words.map(({ top }) => top)) - area.top },
    below: Math.max(...textEdges([hero.querySelector(".facts")]).map(({ right }) => right)) - area.left,
  };
}

export function createSky(canvas) {
  const context = canvas.getContext("2d");
  const names = JSON.parse(canvas.dataset.sky);
  let brush = null;
  let layout = null;
  let scale = 1;

  return {
    prepare() {
      const { width, height } = canvas.getBoundingClientRect();
      const style = getComputedStyle(canvas);
      scale = Math.min(devicePixelRatio, MAX_SCALE);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      layout = layoutSky(readScreen(canvas));
      brush = createBrush(context, { colors: readColors(canvas), family: style.fontFamily, blend: style.getPropertyValue("--filament-blend").trim() });
    },

    draw(time, first) {
      const { scene, elapsed } = sceneAt(time, first);
      brush.clear(scale);
      return drawings[scene.name]({ brush, layout, text: names[scene.name], time: elapsed, end: scene.seconds });
    },

    clear: () => brush.clear(scale),
  };
}

export async function startSky(canvas) {
  const network = canvas.parentElement.querySelector("[data-burst]");
  const sky = createSky(canvas);
  const first = Math.floor(Math.random() * SCENES.length);
  let time = 0;
  let before = 0;
  let frame = 0;
  let isVisible = false;

  function step(now) {
    time += Math.min(LONGEST_FRAME, (now - (before || now)) / 1000);
    before = now;
    network.style.opacity = sky.draw(time, first);
    frame = requestAnimationFrame(step);
  }

  function rest() {
    sky.clear();
    network.style.opacity = 1;
  }

  function update() {
    cancelAnimationFrame(frame);
    before = 0;
    if (isMotionReduced()) rest();
    else if (isVisible) step(performance.now());
  }

  function refresh() {
    sky.prepare();
    update();
  }

  await document.fonts.ready;
  sky.prepare();
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([{ isIntersecting }]) => {
    isVisible = isIntersecting;
    update();
  }).observe(canvas);
  onPreferencesChange(refresh);
}
