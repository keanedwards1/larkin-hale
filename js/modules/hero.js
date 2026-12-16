import { approach, frameLoop, prefersReducedMotion } from './motion.js';

const ENTRANCE = 3100; // matches the last animation in hero.css
const ROOM_WIDTH = 2000; // the photograph's own width, as in hero.css
const PANE = { width: 300, height: 372 };
const ARMCHAIR = { x: 860, y: 900 };
const TABLE = { x: 1230, y: 900 }; // the armchair is out of frame on a phone

/** A window pane of the drawing that rests on the furniture and follows the pointer. Off until the switch is turned on. */
export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const stage = hero.querySelector('.hero__stage');
  const sheet = hero.querySelector('.hero__sheet');
  const pane = hero.querySelector('.hero__pane');
  const toggle = hero.querySelector('.hero__switch');
  const parked = () => (hero.clientWidth < hero.clientHeight ? TABLE : ARMCHAIR);
  const now = { ...parked(), size: 0 };
  const goal = { ...now };
  let unit = 1;
  let held = false; // true while a pointer has the pane
  let on = false;

  function measure() {
    unit = stage.offsetWidth / ROOM_WIDTH;
    if (!held) Object.assign(goal, parked());
    start();
  }

  function paint() {
    const width = PANE.width * unit * now.size;
    const height = PANE.height * unit * now.size;
    const left = now.x * unit - width / 2;
    const top = now.y * unit - height / 2;
    pane.style.visibility = now.size < 0.02 ? 'hidden' : 'visible';
    pane.style.width = `${width}px`;
    pane.style.height = `${height}px`;
    pane.style.transform = `translate(${left}px, ${top}px)`;
    sheet.style.clipPath = `inset(${top}px ${stage.offsetWidth - left - width}px ${stage.offsetHeight - top - height}px ${left}px)`;
  }

  const start = frameLoop((elapsed) => {
    const still = prefersReducedMotion();
    let moving = false;
    for (const key of ['x', 'y', 'size']) {
      now[key] = still ? goal[key] : approach(now[key], goal[key], elapsed, key === 'size' ? 6 : 10);
      if (Math.abs(now[key] - goal[key]) > 0.002 * (key === 'size' ? 1 : 100)) moving = true;
      else now[key] = goal[key];
    }
    paint();
    return moving;
  });

  function moveTo(event) {
    if (!on) return;
    held = true;
    const box = stage.getBoundingClientRect();
    goal.x = (event.clientX - box.left) / unit;
    goal.y = (event.clientY - box.top) / unit;
    start();
  }

  function ready() {
    hero.classList.add('is-ready');
    toggle.addEventListener('click', () => {
      on = !on;
      toggle.setAttribute('aria-checked', on);
      goal.size = on ? 1 : 0;
      held = false;
      Object.assign(goal, parked());
      start();
    });
    measure();
    new ResizeObserver(measure).observe(stage);
    hero.addEventListener('pointermove', (event) => event.pointerType === 'mouse' && moveTo(event));
    hero.addEventListener('click', (event) => !event.target.closest('a, button') && moveTo(event));
    hero.addEventListener('pointerleave', () => {
      held = false;
      Object.assign(goal, parked());
      start();
    });
  }

  const elapsed = performance.now() - (performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? performance.now());
  if (prefersReducedMotion()) ready();
  else setTimeout(ready, Math.max(0, ENTRANCE - elapsed));
}
