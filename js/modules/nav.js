import { prefersReducedMotion } from './motion.js';

const OPEN_DELAY = 110; // long enough to cross the bar without opening anything
const CLOSE_DELAY = 240; // long enough to cut a corner on the way to the panel

/**
 * The wide navigation. A mouse opens panels by hovering. Keyboard and touch use the
 * button beside each link. One sheet sits behind every panel and takes its height.
 */
export function initNav() {
  const header = document.querySelector('.header');
  const items = [...document.querySelectorAll('[data-mega]')].map((element) => ({
    element,
    link: element.querySelector('.nav__link'),
    toggle: element.querySelector('.nav__toggle'),
    panel: element.querySelector('.mega'),
  }));
  if (!items.length) return;

  const shade = document.createElement('div');
  shade.className = 'mega__shade';
  header.after(shade);

  let current = null;
  let timer = 0;

  function open(item) {
    clearTimeout(timer);
    if (item === current) return;
    header.classList.add('is-armed');
    const direction = current ? Math.sign(items.indexOf(item) - items.indexOf(current)) : 0;
    const previous = current;
    current = item;

    // Place the new panel where it will slide in from before it becomes visible.
    item.element.style.setProperty('--shift', `${direction * 2.5}rem`);
    previous?.element.style.setProperty('--shift', `${direction * -2.5}rem`);
    const box = item.element.getBoundingClientRect();
    item.element.style.setProperty('--left', `${box.left}px`);
    item.element.style.setProperty('--width', `${box.width - 8}px`);
    item.panel.getBoundingClientRect();

    for (const other of items) {
      other.element.classList.toggle('is-open', other === item);
      other.toggle.setAttribute('aria-expanded', String(other === item));
    }
    header.classList.add('is-open');
    shade.classList.add('is-on');
    measure();
  }

  function close() {
    clearTimeout(timer);
    if (!current) return;
    current.element.style.setProperty('--shift', '0');
    current.element.classList.remove('is-open');
    current.toggle.setAttribute('aria-expanded', 'false');
    current = null;
    header.style.setProperty('--open', '0px');
    header.classList.remove('is-open');
    shade.classList.remove('is-on');
  }

  function measure() {
    if (current) header.style.setProperty('--open', `${current.panel.offsetHeight}px`);
  }

  function later(action, delay) {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  }

  for (const item of items) {
    const { element, link, toggle } = item;
    const isMouse = (event) => event.pointerType === 'mouse';
    for (const control of [link, toggle]) {
      control.addEventListener('pointerenter', (event) => isMouse(event) && later(() => open(item), current ? 40 : OPEN_DELAY));
    }
    element.addEventListener('pointerleave', (event) => isMouse(event) && later(close, CLOSE_DELAY));
    item.panel.addEventListener('pointerenter', () => clearTimeout(timer));
    toggle.addEventListener('click', (event) => {
      // A mouse has already opened it by hovering, so its click keeps it open.
      if (current === item && !(event.detail && matchMedia('(hover: hover)').matches)) close();
      else open(item);
    });
  }

  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !current) return;
    const { toggle } = current;
    close();
    toggle.focus();
  });
  header.addEventListener('focusout', (event) => {
    if (current && event.relatedTarget && !current.element.contains(event.relatedTarget)) close();
  });
  shade.addEventListener('pointerdown', close);
  document.addEventListener('pointerdown', (event) => !header.contains(event.target) && close());
  window.addEventListener('scroll', () => current && !current.element.matches(':hover, :focus-within') && close(), { passive: true });
  window.addEventListener('resize', measure);

  initPreview(document.querySelector('.mega__grid'));
}

/** The list of homes drives one large picture. Each new picture drops over the last. */
function initPreview(grid) {
  const shots = [...grid.querySelectorAll('.mega__stage img')];
  const links = [...grid.querySelectorAll('.mega__homes a')];
  let top = 1;
  let shown = Math.max(0, links.findIndex((link) => link.hasAttribute('aria-current')));
  shots[shown].style.zIndex = top;

  function show(index) {
    if (index === shown) return;
    const direction = index > shown ? '0 0 100% 0' : '100% 0 0 0';
    shown = index;
    top += 1;
    shots[index].style.zIndex = top;
    if (prefersReducedMotion()) return;
    shots[index].animate([{ clipPath: `inset(${direction})` }, { clipPath: 'inset(0 0 0 0)' }], {
      duration: 620,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }

  links.forEach((link, index) => {
    link.addEventListener('pointerenter', () => show(index));
    link.addEventListener('focus', () => show(index));
  });
}
