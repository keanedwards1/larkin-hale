import { prefersReducedMotion } from './motion.js';

/** The wordmark rises behind the sill the first time it is seen. */
export function initFooter() {
  const mark = document.querySelector('.footer__mark');
  if (!mark || prefersReducedMotion()) return;

  mark.classList.add('is-waiting');
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      mark.classList.remove('is-waiting');
      observer.disconnect();
    },
    { threshold: 0.3 },
  );
  observer.observe(mark);
}
