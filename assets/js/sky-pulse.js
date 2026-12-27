const PULSE_SECONDS = 2.4;

export function drawPulse(brush, { core, ringReach, shore, size }, time, seconds = PULSE_SECONDS) {
  const progress = time / seconds;
  if (progress < 0 || progress >= 1) return;
  const { spark } = brush.colors;
  const spread = 1 - (1 - progress) ** 3;
  const strength = (1 - progress) ** 1.5;
  brush.halo(core, core.radius * (1.6 + spread * 5), spark, 0.55 * strength);
  for (const [reach, power] of [[1, 0.6], [0.8, 0.25]]) brush.ring(core, core.radius + spread * reach * ringReach, (2.2 - 1.4 * progress) * size, spark, power * strength, shore);
}
