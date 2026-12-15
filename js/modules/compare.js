import { prefersReducedMotion } from './motion.js';

const REST = 74; // leaves a strip of the drawing in view, so the line asks to be moved

/** Slides between the drawing and the finished room. It is a native range input underneath. */
export function initCompare() {
  const frame = document.querySelector('.compare__frame');
  const input = frame.querySelector('.compare__input');
  let frameId = 0;

  function set(value) {
    frame.style.setProperty('--at', `${value}%`);
    input.value = String(value);
    input.setAttribute('aria-valuetext', `${Math.round(value)}% finished room`);
  }

  input.addEventListener('input', () => {
    cancelAnimationFrame(frameId);
    set(Number(input.value));
  });

  if (prefersReducedMotion()) {
    set(REST);
    return;
  }

  // The page opens on the drawing, and the room fills in across it once.
  set(0);
  const begin = performance.now() + 450;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - begin) / 1700));
    set(REST * (1 - (1 - t) ** 4));
    if (t < 1) frameId = requestAnimationFrame(step);
  };
  frameId = requestAnimationFrame(step);
}
