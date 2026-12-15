const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = () => reducedQuery.matches;
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Moves `from` towards `to` at the same speed on 60 Hz and 120 Hz screens. */
export const approach = (from, to, elapsed, rate = 9) => to + (from - to) * Math.exp((-rate * elapsed) / 1000);

/**
 * Runs `draw(elapsed)` every frame until it returns false.
 * Returns a function that starts it again; calling that while it runs is harmless.
 */
export function frameLoop(draw) {
  let frame = 0;
  let last = 0;

  function tick(now) {
    const elapsed = last ? Math.min(now - last, 50) : 16;
    last = now;
    frame = draw(elapsed) === false ? 0 : requestAnimationFrame(tick);
    if (!frame) last = 0;
  }

  return () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
}
