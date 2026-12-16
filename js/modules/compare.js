import { clamp, prefersReducedMotion } from './motion.js';

const REST = 67; // the line stops on the right third, so the room is there to be uncovered
const TAP = 6; // pixels a pointer may wander and still count as a tap

/**
 * Slides between the drawing and the finished room. Pointers drag the frame, and the
 * page keeps every up and down movement. A range input serves keyboards and screen readers.
 */
export function initCompare() {
  const frame = document.querySelector('.compare__frame');
  const input = frame.querySelector('.compare__input');
  let drag = null;
  let touched = false;

  function set(value, glide = 0) {
    const still = !glide || prefersReducedMotion();
    frame.classList.toggle('is-gliding', !still);
    frame.style.setProperty('--glide', `${glide}ms`);
    frame.style.setProperty('--at', `${value}%`);
    input.value = String(value);
    input.setAttribute('aria-valuetext', `${Math.round(100 - value)}% finished room`);
  }

  /** Where the pointer is across the frame, from 0 to 100. */
  function place(event) {
    const box = frame.getBoundingClientRect();
    return clamp((event.clientX - box.left) / box.width) * 100;
  }

  frame.addEventListener('pointerdown', (event) => {
    if (event.button || !event.isPrimary) return;
    touched = true;
    drag = { id: event.pointerId, from: event.clientX, moved: false };
  });

  frame.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.from) < TAP) return;
      drag.moved = true;
      frame.setPointerCapture(drag.id);
      frame.classList.add('is-held');
    }
    set(place(event));
  });

  frame.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.id) return;
    if (!drag.moved) set(place(event), 600);
    release();
  });

  // The browser cancels the pointer when a touch turns out to be a scroll.
  frame.addEventListener('pointercancel', release);
  frame.addEventListener('lostpointercapture', release);

  function release() {
    drag = null;
    frame.classList.remove('is-held');
  }

  input.addEventListener('input', () => {
    touched = true;
    set(Number(input.value));
  });

  if (prefersReducedMotion()) {
    set(REST);
    return;
  }

  // The page opens on the drawing, and the room fills in across it once.
  set(100);
  setTimeout(() => touched || set(REST, 1200), 450);
}
