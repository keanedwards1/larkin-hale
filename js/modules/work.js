import { approach, clamp, easeInOut, frameLoop, prefersReducedMotion } from './motion.js';

const FOLD = 54; // degrees the side panes stand open at the start
const STAGGER = 0.16; // how far each pane lags the one before it
const UNFOLD = 1;
const HOLD = 0.6;
const TURN = 1;

/**
 * Three panes, each a three-sided prism with one project per side.
 * Scrolling opens the bay flat, then turns the prisms to the next project.
 * Without scripts, or with reduced motion, the section stays a plain grid.
 */
export function initWork() {
  const section = document.querySelector('.work');
  if (!section || prefersReducedMotion() || !CSS.supports('transform-style', 'preserve-3d')) return;

  const pin = section.querySelector('.work__pin');
  const list = section.querySelector('.work__list');
  const projects = [...list.querySelectorAll('.project')];
  const photos = projects.map((project) => project.querySelector('picture'));
  const length = UNFOLD + HOLD + (TURN + HOLD) * (projects.length - 1);
  const restAt = (index) => UNFOLD + HOLD / 2 + index * (TURN + HOLD);

  section.classList.add('is-bay');
  const { bay, panes } = buildBay(photos);
  list.before(bay);
  projects.forEach((project, index) => addJump(project, () => jumpTo(index)));

  let shown = 0;
  let current = -1;
  let paneWidth = 0;

  const range = () => section.offsetHeight - pin.offsetHeight;
  const target = () => clamp(-section.getBoundingClientRect().top / range()) * length;

  function jumpTo(index) {
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (restAt(index) / length) * range(), behavior: 'smooth' });
  }

  function measure() {
    paneWidth = Math.floor(bay.clientWidth / 3);
    const offset = (bay.clientWidth - paneWidth * 3) / 2;
    const depth = paneWidth / (2 * Math.sqrt(3));
    panes.forEach(({ element, faces }, column) => {
      element.style.width = `${paneWidth}px`;
      element.style.left = `${offset + paneWidth * column}px`;
      faces.forEach((face, side) => {
        face.style.transform = `rotateY(${side * 120}deg) translateZ(${depth}px)`;
        const image = face.querySelector('img');
        image.style.width = `${paneWidth * 3}px`;
        image.style.left = `${-paneWidth * column}px`;
      });
    });
    paint();
  }

  function paint() {
    const open = easeInOut(clamp(shown / UNFOLD));
    const angle = (1 - open) * FOLD;
    const depth = paneWidth / (2 * Math.sqrt(3));
    bay.style.transform = `scale(${0.74 + 0.26 * open})`;

    panes.forEach(({ element, prism, faces }, column) => {
      const lean = (1 - column) * angle;
      const turned = turnsAt(shown, column);
      element.style.transform = `rotateY(${lean}deg)`;
      prism.style.transform = `translateZ(${-depth}px) rotateY(${-turned * 120}deg)`;
      faces.forEach((face, side) => {
        face.style.visibility = side && open < 1 ? 'hidden' : 'visible'; // the bay opens as three flat panes
        const facing = Math.cos(((side - turned) * 120 * Math.PI) / 180);
        face.style.setProperty('--shade', clamp(0.62 * (1 - facing) + (Math.abs(lean) / FOLD) * 0.28).toFixed(3));
      });
    });

    setCurrent(Math.round(turnsAt(shown, 1)));
    projects.forEach((project, index) => {
      const begins = index ? UNFOLD + HOLD + (index - 1) * (TURN + HOLD) + TURN / 2 : 0;
      const ends = index === projects.length - 1 ? length : UNFOLD + HOLD + index * (TURN + HOLD) + TURN / 2;
      project.style.setProperty('--on', clamp((shown - begins) / (ends - begins)).toFixed(4));
    });
  }

  /** How many thirds of a turn a pane has made at this point in the scroll. */
  function turnsAt(position, column) {
    let turns = 0;
    for (let index = 0; index < projects.length - 1; index += 1) {
      const begins = UNFOLD + HOLD + index * (TURN + HOLD) + column * STAGGER;
      turns += easeInOut(clamp((position - begins) / (TURN - 2 * STAGGER)));
    }
    return turns;
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    bay.setAttribute('aria-label', photos[index].querySelector('img').alt);
    projects.forEach((project, i) => {
      project.classList.toggle('is-current', i === index);
      project.querySelector('button').setAttribute('aria-current', String(i === index));
    });
  }

  const start = frameLoop((elapsed) => {
    const goal = target();
    shown = approach(shown, goal, elapsed, 11);
    const moving = Math.abs(goal - shown) > 0.0005;
    if (!moving) shown = goal;
    paint();
    return moving;
  });

  new ResizeObserver(measure).observe(bay);
  loadWhenNear(section, bay);
  window.addEventListener('scroll', start, { passive: true });
  start();
}

function buildBay(photos) {
  const bay = element('div', 'bay');
  bay.setAttribute('role', 'img');
  const panes = [0, 1, 2].map(() => {
    const pane = element('div', 'bay__pane');
    const prism = element('div', 'bay__prism');
    const faces = photos.map((photo) => {
      const face = element('div', 'bay__face');
      const copy = photo.cloneNode(true);
      copy.querySelector('img').alt = '';
      face.append(copy);
      return face;
    });
    prism.append(...faces);
    pane.append(prism);
    bay.append(pane);
    return { element: pane, prism, faces };
  });
  // The outer panes swing on the edges they share with the middle one.
  panes[0].element.style.transformOrigin = '100% 50%';
  panes[2].element.style.transformOrigin = '0% 50%';
  return { bay, panes };
}

/** Lazy loading cannot see faces that are turned away, so fetch them together. */
function loadWhenNear(section, bay) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      for (const image of bay.querySelectorAll('img')) image.loading = 'eager';
      observer.disconnect();
    },
    { rootMargin: '100%' },
  );
  observer.observe(section);
}

function addJump(project, onClick) {
  const name = project.querySelector('.project__name');
  const button = element('button', 'project__jump');
  button.type = 'button';
  button.textContent = name.textContent;
  button.addEventListener('click', onClick);
  name.replaceChildren(button);
}

function element(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}
