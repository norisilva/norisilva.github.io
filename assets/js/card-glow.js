export function followPointerOnCards() {
  if (!matchMedia("(hover: hover)").matches) return;
  let lastMove = null;
  let frame = 0;

  const moveGlow = () => {
    frame = 0;
    const card = lastMove.target instanceof Element ? lastMove.target.closest(".card") : null;
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${lastMove.clientX - box.left}px`);
    card.style.setProperty("--my", `${lastMove.clientY - box.top}px`);
  };

  addEventListener(
    "pointermove",
    (event) => {
      lastMove = event;
      frame ||= requestAnimationFrame(moveGlow);
    },
    { passive: true },
  );
}
