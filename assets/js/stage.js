const probe = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });

export function toChannels(color) {
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}

export const mix = (from, to, ratio) => from.map((channel, index) => channel + (to[index] - channel) * ratio);
export const paint = (channels, alpha) => `rgb(${channels.map(Math.round).join(" ")} / ${Math.min(1, alpha).toFixed(3)})`;

export function onScene(render) {
  let context = null;
  addEventListener("message", ({ data: { surface, scene } }) => {
    if (surface) context = surface.getContext("2d");
    if (!scene) return;
    const { width, height, scale, palette } = scene;
    context.canvas.width = Math.round(width * scale);
    context.canvas.height = Math.round(height * scale);
    render(context, { ...scene, colors: { cold: toChannels(palette.cold), cool: toChannels(palette.cool), warm: toChannels(palette.warm) } });
  });
}
