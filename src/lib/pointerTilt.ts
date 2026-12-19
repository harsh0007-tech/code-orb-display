import type { PointerEvent } from "react";

export function handlePointerTiltMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;

  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;

  card.style.setProperty("--tilt-x", `${-vertical * 5}deg`);
  card.style.setProperty("--tilt-y", `${horizontal * 5}deg`);
}

export function resetPointerTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--tilt-x", "0deg");
  event.currentTarget.style.setProperty("--tilt-y", "0deg");
}