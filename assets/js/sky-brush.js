import { mix, paint } from "./stage.js";

const FULL_TURN = Math.PI * 2;
const HALO_STOPS = Object.freeze([[0, 1], [0.35, 0.28], [1, 0]]);
const MIN_ALPHA = 0.004;
const CLOUD_STOPS = Object.freeze([[0, 0.78], [0.5, 0.72], [0.75, 0.42], [1, 0]]);
const LITERARY = 'italic 400 {size}px Georgia, "Times New Roman", serif';
const LINE_HEIGHT = 1.4;
const PEN_EDGE = 0.18;
const NAME_WEIGHT = 600;
const CREDIT_WEIGHT = 400;
const GRAINS = 18;
const GOLDEN_ANGLE = 2.39996;
const GOLDEN_RATIO = 0.618034;

const HANDWRITING = Object.freeze({
  N: [[0, 1], [0.05, 0], [0.55, 1], [0.6, 0.02]],
  strike: [[-0.25, 0.85], [0.85, 0.2]],
  V: [[0, 0.02], [0.28, 1], [0.6, 0]],
  A: [[0, 1], [0.3, 0], [0.6, 1], [0.5, 0.62], [0.12, 0.64]],
  R: [[0, 1], [0.03, 0], [0.45, 0.08], [0.46, 0.4], [0.05, 0.52], [0.55, 1]],
  "!": [[0.12, 0], [0.08, 0.68]],
  dot: [[0.07, 0.94], [0.09, 0.98]],
});

export function createBrush(context, { colors, family, blend }) {
  const circle = (x, y, radius) => {
    context.beginPath();
    context.arc(x, y, radius, 0, FULL_TURN);
  };

  const fade = (from, to, color, stops) => {
    const gradient = context.createLinearGradient(from.x, from.y, to.x, to.y);
    for (const [place, alpha] of stops) gradient.addColorStop(place, paint(color, alpha));
    return gradient;
  };

  const widthOf = (text, weight, size) => {
    context.font = `${weight} ${size}px ${family}`;
    return context.measureText(text).width;
  };

  const measure = (name, credit, preferredSize, room) => {
    const nameWidth = widthOf(name, NAME_WEIGHT, preferredSize) + (credit ? preferredSize * 0.6 : 0);
    const width = nameWidth + widthOf(credit, CREDIT_WEIGHT, preferredSize);
    const shrink = Math.min(1, room / (width + preferredSize * 2.2));
    return { size: preferredSize * shrink, nameWidth: nameWidth * shrink, width: width * shrink };
  };

  const write = (text, weight, size, { x, y }, color) => {
    context.font = `${weight} ${size}px ${family}`;
    context.fillStyle = color;
    context.fillText(text, x, y);
  };

  const brush = {
    colors,

    clear(scale) {
      const { width, height } = context.canvas;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, width, height);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.globalCompositeOperation = blend;
      context.lineCap = "round";
      context.lineJoin = "round";
    },

    halo({ x, y }, radius, color, alpha, stops = HALO_STOPS) {
      if (alpha < MIN_ALPHA) return;
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
      for (const [place, share] of stops) gradient.addColorStop(place, paint(color, alpha * share));
      context.fillStyle = gradient;
      circle(x, y, radius);
      context.fill();
    },

    oval(center, radius, { turn, flatness }, color, alpha, stops) {
      context.save();
      context.translate(center.x, center.y);
      context.rotate(turn);
      context.scale(1, flatness);
      brush.halo({ x: 0, y: 0 }, radius, color, alpha, stops);
      context.restore();
    },

    dot({ x, y }, radius, color, alpha) {
      if (alpha < MIN_ALPHA) return;
      context.fillStyle = paint(color, alpha);
      circle(x, y, radius);
      context.fill();
    },

    body(place, radius, alpha, color = colors.halo) {
      brush.halo(place, radius * 6, color, 0.5 * alpha);
      brush.dot(place, radius, colors.star, alpha);
    },

    cover(place, radius, alpha) {
      context.globalCompositeOperation = "source-over";
      brush.dot(place, radius, colors.shade, alpha);
      context.globalCompositeOperation = blend;
    },

    line(points, width, color, alpha) {
      if (alpha < MIN_ALPHA || points.length < 2) return;
      context.strokeStyle = paint(color, alpha);
      context.lineWidth = width;
      context.beginPath();
      for (const { x, y } of points) context.lineTo(x, y);
      context.stroke();
    },

    ray(from, to, width, color, alpha) {
      context.strokeStyle = fade(from, to, color, [[0, alpha], [1, 0]]);
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
    },

    ring(center, radius, width, color, alpha, shore = center) {
      if (alpha < MIN_ALPHA) return;
      context.strokeStyle = shore === center ? paint(color, alpha) : fade(shore, center, color, [[0, 0], [1, alpha]]);
      context.lineWidth = width;
      circle(center.x, center.y, radius);
      context.stroke();
    },

    slice(center, edge, color, alpha) {
      context.fillStyle = paint(color, alpha);
      context.beginPath();
      context.moveTo(center.x, center.y);
      for (const { x, y } of edge) context.lineTo(x, y);
      context.fill();
    },

    cloud(center, { across, down }, alpha) {
      context.globalCompositeOperation = "source-over";
      brush.oval(center, across, { turn: 0, flatness: down / across }, colors.paper, alpha, CLOUD_STOPS);
      context.globalCompositeOperation = blend;
    },

    dust(center, { across, down }, opening) {
      const spread = 1 - (1 - opening) ** 3;
      const alpha = 0.9 * (1 - opening) ** 1.3;
      brush.oval(center, across * (0.5 + 0.9 * spread), { turn: 0, flatness: (2.6 * down) / across }, colors.spark, 0.45 * alpha);
      for (let grain = 0; grain < GRAINS; grain += 1) {
        const angle = grain * GOLDEN_ANGLE;
        const reach = (0.45 + 0.95 * ((grain * GOLDEN_RATIO) % 1)) * spread;
        const place = { x: center.x + Math.cos(angle) * across * reach, y: center.y + Math.sin(angle) * down * 2.4 * reach };
        brush.halo(place, 5, colors.spark, 0.5 * alpha);
        brush.dot(place, 0.9, colors.spark, alpha);
      }
    },

    rim(center, { across, down }, opening, alpha) {
      const spread = 1 - (1 - Math.min(1, opening * 1.6)) ** 3;
      const [wide, high] = [across * spread, down * (0.4 + 0.6 * spread)];
      const [left, right] = [center.x - wide, center.x + wide].map((x) => ({ x, y: center.y }));
      const glow = (0.26 + 0.6 * (1 - opening) ** 2) * alpha;
      context.strokeStyle = fade(left, right, mix(colors.spark, colors.line, opening), [[0, glow], [0.5, 0.35 * glow], [1, glow]]);
      context.lineWidth = 1;
      context.beginPath();
      context.roundRect(left.x, center.y - high, wide * 2, high * 2, high);
      context.stroke();
    },

    label({ name, credit = "" }, { x, y, room = Infinity }, preferredSize, { alpha, opening }) {
      if (alpha < MIN_ALPHA) return;
      const { size, nameWidth, width } = measure(name, credit, preferredSize, room);
      const [left, center] = [x - width / 2, { x, y: y - size * 0.34 }];
      const box = { across: width / 2 + size * 1.1, down: size * 1.05 };
      brush.cloud(center, { across: box.across * 1.4, down: box.down * 2 }, alpha);
      brush.dust(center, box, opening);
      brush.rim(center, box, opening, alpha);
      write(name, NAME_WEIGHT, size, { x: left, y }, paint(colors.label, alpha));
      write(credit, CREDIT_WEIGHT, size, { x: left + nameWidth, y }, paint(colors.credit, alpha));
    },

    quote({ lines, credit }, { x, y, size: preferredSize, veil, room = Infinity }, { alpha, opening, written }) {
      if (alpha < MIN_ALPHA) return;
      const literary = (size) => LITERARY.replace("{size}", size);
      context.font = literary(preferredSize);
      const widths = lines.map((line) => context.measureText(line).width);
      const shrink = Math.min(1, room / Math.max(...widths));
      const [size, width] = [preferredSize * shrink, Math.max(...widths) * shrink];
      const step = size * LINE_HEIGHT;
      const center = { x, y: y + (step * lines.length) / 2 - size * 0.4 };
      const box = { across: width / 2 + size, down: (step * (lines.length + 1)) / 2 };
      brush.cloud(center, { across: box.across * 1.35, down: box.down * 1.5 }, veil * alpha);
      brush.dust(center, { across: box.across, down: box.down * 0.6 }, opening);
      context.font = literary(size);
      lines.forEach((line, index) => {
        const half = (widths[index] * shrink) / 2;
        const reached = Math.min(1, Math.max(0, written * lines.length - index)) * (1 + PEN_EDGE);
        context.fillStyle = fade({ x: x - half, y }, { x: x + half, y }, colors.label, [[Math.max(0, reached - PEN_EDGE), alpha], [Math.min(1, reached), reached > 1 ? alpha * (reached - 1) / PEN_EDGE : 0]]);
        context.fillText(line, x - half, y + index * step);
      });
      const small = size * 0.78;
      write(credit, CREDIT_WEIGHT, small, { x: x - widthOf(credit, CREDIT_WEIGHT, small) / 2, y: y + lines.length * step }, paint(colors.credit, alpha * Math.max(0, written * 4 - 3)));
    },

    scribble(letter, { x, y }, size, progress, width, alpha) {
      if (progress <= 0) return;
      const path = HANDWRITING[letter].map(([across, down]) => [x + across * size, y + down * size]);
      const written = Math.min(1, progress) * (path.length - 1);
      const whole = Math.floor(written);
      const drawn = path.slice(0, whole + 1);
      if (whole < path.length - 1) drawn.push(mix(path[whole], path[whole + 1], written - whole));
      brush.line(drawn.map(([across, down]) => ({ x: across, y: down })), width, colors.pen, alpha);
    },
  };

  return brush;
}
