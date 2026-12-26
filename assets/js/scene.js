export const shownScene = (figure) => getComputedStyle(figure).getPropertyValue("--scene").trim();

export function reloadScene(video) {
  const { currentTime } = video;
  video.load();
  if (currentTime > 0) video.currentTime = currentTime;
}

export function dressScene(figure, theme) {
  const { talk } = figure.dataset;
  const video = figure.querySelector("video");
  const source = figure.querySelector("source");
  if (source.getAttribute("src") === source.dataset[theme]) return undefined;
  source.setAttribute("src", source.dataset[theme]);
  if (talk === "idle") return undefined;
  reloadScene(video);
  return talk === "playing" ? video.play() : undefined;
}
