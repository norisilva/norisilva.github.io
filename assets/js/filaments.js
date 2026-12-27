const DEGREE = Math.PI / 180;

function traits(options, random) {
  const { from, to, spread, waviness, reaching } = options;
  const reaches = random() < reaching;
  return {
    reaches,
    tone: random(),
    angle: (from + (to - from) * random()) * DEGREE,
    length: spread * (0.75 + random() * 0.7),
    swing: (random() - 0.5) * 1.1 * waviness,
    phase: random() * 9,
    amplitude: (0.05 + random() * 0.28) * waviness,
    frequency: 2 + random() * 5,
    end: reaches ? 1 : 0.25 + random() * 0.6,
  };
}

function pointAt(progress, filament, coreRadius) {
  const { angle, length, swing, phase, amplitude, frequency, end, reaches } = filament;
  const radius = coreRadius + length * (1 - progress) ** 1.25;
  const bend = swing * (1 - progress) * progress * 2 + Math.sin(progress * frequency + phase) * amplitude * (1 - progress);
  const fade = reaches ? 1 : 1 - (progress / end) ** 3;
  return {
    radius,
    x: Math.cos(angle + bend) * radius,
    y: Math.sin(angle + bend) * radius,
    warmth: progress ** 2.6,
    strength: (0.1 + 0.36 * progress) * fade,
  };
}

function createFilament(options, random) {
  const filament = traits(options, random);
  const points = Array.from({ length: options.steps + 1 }, (_, step) => pointAt((step / options.steps) * filament.end, filament, options.coreRadius));
  return { reaches: filament.reaches, tone: filament.tone, points };
}

export const createFilaments = (options, random) => Array.from({ length: options.count }, () => createFilament(options, random));
