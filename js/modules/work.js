import { approach, clamp, easeInOut, frameLoop, prefersReducedMotion } from './motion.js';
import { copyPicture, loadWhenNear } from './pictures.js';

const FOLD = 54; // degrees the side panes stand open at the start
const UNFOLD = 1; // these three are lengths of scroll, in the same unit
const HOLD = 0.55;
const SWEEP = 1;
const DRIFT = 22; // how far, in percent, each photograph travels as it is uncovered

/**
 * Scrolling opens the first home like a brochure. Each later photograph
 * then slides in over the one before.
 * Without scripts, or with reduced motion, the section stays a plain grid.
 */
export function initWork() {
  const section = document.querySelector('.work');
  if (!section || prefersReducedMotion()) return;

  const pin = section.querySelector('.work__pin');
  const list = section.querySelector('.work__list');
  const projects = [...list.querySelectorAll('.project')];
  const links = projects.map((project) => project.querySelector('.project__name a'));
  const length = UNFOLD + HOLD + (SWEEP + HOLD) * (projects.length - 1);
  const sweepStart = (index) => UNFOLD + HOLD + (index - 1) * (SWEEP + HOLD);
  const restAt = (index) => (index ? sweepStart(index) + SWEEP + HOLD / 2 : UNFOLD + HOLD / 2);

  section.classList.add('is-live');
  const { bay, panes, sheets } = buildBay(projects);
  list.before(bay);

  let shown = 0;
  let current = -1;

  const range = () => section.offsetHeight - pin.offsetHeight;
  const target = () => clamp(-section.getBoundingClientRect().top / range()) * length;

  function measure() {
    const width = bay.clientWidth / 3;
    panes.forEach((pane, column) => {
      // Whole pixels, so no hairline shows between the panes.
      const left = Math.round(width * column);
      pane.style.left = `${left}px`;
      pane.style.width = `${Math.round(width * (column + 1)) - left}px`;
      const image = pane.querySelector('img');
      image.style.width = `${bay.clientWidth}px`;
      image.style.left = `${-left}px`;
    });
    paint();
  }

  function paint() {
    const open = easeInOut(clamp(shown / UNFOLD));
    bay.style.transform = open < 1 ? `scale(${0.74 + 0.26 * open})` : 'none';
    panes.forEach((pane, column) => {
      const lean = (1 - column) * (1 - open) * FOLD;
      pane.style.transform = lean ? `rotateY(${lean}deg)` : 'none';
      pane.style.setProperty('--shade', ((Math.abs(lean) / FOLD) * 0.28).toFixed(3));
    });

    let now = 0;
    sheets.forEach((sheet, position) => {
      const index = position + 1;
      const part = easeInOut(clamp((shown - sweepStart(index)) / SWEEP));
      sheet.style.visibility = part ? 'visible' : 'hidden';
      sheet.style.clipPath = `inset(0 0 0 ${((1 - part) * 100).toFixed(3)}%)`;
      sheet.firstChild.style.transform = part < 1 ? `translateX(${((1 - part) * DRIFT).toFixed(3)}%)` : 'none';
      if (part > 0.5) now = index;
    });

    setCurrent(now);
    projects.forEach((project, index) => {
      const begins = index ? sweepStart(index) + SWEEP / 3 : 0;
      const ends = index === projects.length - 1 ? length : sweepStart(index + 1) + SWEEP / 3;
      project.style.setProperty('--on', clamp((shown - begins) / (ends - begins)).toFixed(4));
    });
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    bay.href = links[index].href;
    projects.forEach((project, i) => project.classList.toggle('is-current', i === index));
  }

  const start = frameLoop((elapsed) => {
    const goal = target();
    shown = approach(shown, goal, elapsed, 11);
    const moving = Math.abs(goal - shown) > 0.0005;
    if (!moving) shown = goal;
    paint();
    return moving;
  });

  // Tabbing to a home's name brings that home up.
  links.forEach((link, index) =>
    link.addEventListener('focus', () => {
      if (!link.matches(':focus-visible')) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (restAt(index) / length) * range(), behavior: 'smooth' });
    }),
  );

  new ResizeObserver(measure).observe(bay);
  loadWhenNear(section, bay);
  window.addEventListener('scroll', start, { passive: true });
  start();
}

/** The picture is one large link to the current home. The names below are the real links. */
function buildBay(projects) {
  const bay = element('a', 'bay');
  bay.tabIndex = -1;
  bay.setAttribute('aria-hidden', 'true');

  const photos = projects.map((project) => project.querySelector('picture'));
  const panes = [0, 1, 2].map(() => {
    const pane = element('div', 'bay__pane');
    pane.append(copyPicture(photos[0]));
    return pane;
  });
  // The outer panes swing on the edges they share with the middle one.
  panes[0].style.transformOrigin = '100% 50%';
  panes[2].style.transformOrigin = '0% 50%';

  const sheets = photos.slice(1).map((picture) => {
    const sheet = element('div', 'bay__sheet');
    sheet.append(copyPicture(picture));
    return sheet;
  });

  bay.append(...panes, ...sheets);
  return { bay, panes, sheets };
}

function element(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}
