import { onPreferencesChange } from "./preferences.js";

export const WIDE_SCREEN = 1120;

export const MAX_SCALE = 1.5;
const RESIZE_DELAY_MS = 120;

const isSupported = () => "OffscreenCanvas" in window && "transferControlToOffscreen" in HTMLCanvasElement.prototype;

function readPalette(canvas) {
  const style = getComputedStyle(canvas);
  const read = (name) => style.getPropertyValue(name).trim();
  return { cold: read("--filament-cold"), cool: read("--filament-cool"), warm: read("--filament-warm"), blend: read("--filament-blend"), strength: Number(read("--filament-strength")) };
}

function readScene(canvas, describe, isFirst) {
  const area = canvas.getBoundingClientRect();
  return { ...describe(canvas, area, isFirst), width: area.width, height: area.height, scale: Math.min(devicePixelRatio, MAX_SCALE), palette: readPalette(canvas) };
}

function startPainting(canvas, workerUrl, describe) {
  const worker = new Worker(workerUrl, { type: "module" });
  const surface = canvas.transferControlToOffscreen();
  let timer = 0;
  let isFirst = true;

  const paint = () => {
    worker.postMessage({ scene: readScene(canvas, describe, isFirst) });
    isFirst = false;
  };
  const paintLater = () => {
    clearTimeout(timer);
    timer = setTimeout(paint, RESIZE_DELAY_MS);
  };

  worker.postMessage({ surface }, [surface]);
  new ResizeObserver(paintLater).observe(canvas);
  onPreferencesChange(paintLater);
}

export function paintWhenNear(canvases, workerUrl, describe) {
  if (!isSupported()) return;
  const nearby = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        nearby.unobserve(target);
        startPainting(target, workerUrl, describe);
      }
    },
    { rootMargin: "50%" },
  );
  for (const canvas of canvases) nearby.observe(canvas);
}
