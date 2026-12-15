import { prefersReducedMotion } from './motion.js';

/** Choosing a home in the list, or its pin, rings the pin and shows the home. */
export function initMap() {
  const map = document.querySelector('.map');
  const links = [...map.querySelectorAll('a[data-pin]')];
  const parts = [...map.querySelectorAll('[data-pin]')];
  let current = '';

  function show(id) {
    if (id === current) return;
    current = id;
    for (const part of parts) part.classList.toggle('is-on', part.dataset.pin === id);
    if (prefersReducedMotion()) return;
    map.querySelector(`.map__photos [data-pin="${id}"]`).animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], {
      duration: 620,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }

  for (const part of parts) part.addEventListener('pointerenter', () => show(part.dataset.pin));
  for (const link of links) link.addEventListener('focus', () => show(link.dataset.pin));
  show(links[0].dataset.pin);
}
