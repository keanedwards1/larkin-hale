import { prefersReducedMotion } from './motion.js';

/** The floor plan is a tab list. A chosen room's photograph opens out of that room. */
export function initRooms() {
  const section = document.querySelector('.rooms');
  if (!section) return;

  const plan = section.querySelector('.plan');
  const tabs = [...plan.querySelectorAll('.plan__room')];
  const views = new Map(tabs.map((tab) => [tab, section.querySelector(tab.hash)]));
  let current = tabs.find((tab) => tab.hash === `#${plan.dataset.room}`);
  let opening = null;

  section.classList.add('is-live');
  plan.querySelector('.plan__rooms').setAttribute('role', 'tablist');
  tabs.forEach((tab) => {
    const view = views.get(tab);
    tab.id = `${view.id}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', view.id);
    view.setAttribute('role', 'tabpanel');
    view.setAttribute('aria-labelledby', tab.id);
    view.hidden = tab !== current;
    mark(tab, tab === current);

    tab.addEventListener('click', (event) => {
      event.preventDefault();
      show(tab);
    });
    tab.addEventListener('keydown', (event) => {
      const next = neighbour(tab, event.key);
      if (next) {
        event.preventDefault();
        next.focus();
        show(next);
      } else if (event.key === ' ') {
        event.preventDefault();
        show(tab);
      }
    });
  });

  function neighbour(tab, key) {
    const index = tabs.indexOf(tab);
    const last = tabs.length - 1;
    if (key === 'ArrowRight' || key === 'ArrowDown') return tabs[index === last ? 0 : index + 1];
    if (key === 'ArrowLeft' || key === 'ArrowUp') return tabs[index === 0 ? last : index - 1];
    if (key === 'Home') return tabs[0];
    if (key === 'End') return tabs[last];
    return null;
  }

  function mark(tab, selected) {
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }

  async function show(tab) {
    if (tab === current) return;
    opening?.finish();

    const arriving = views.get(tab);
    const leaving = views.get(current);
    mark(current, false);
    mark(tab, true);
    current = tab;
    plan.dataset.room = arriving.id;
    arriving.hidden = false;

    if (prefersReducedMotion()) {
      leaving.hidden = true;
      return;
    }

    arriving.classList.add('is-arriving');
    leaving.classList.add('is-leaving');
    opening = openFrom(tab, arriving.querySelector('picture'));
    await opening.finished;
    arriving.classList.remove('is-arriving');
    leaving.classList.remove('is-leaving');
    leaving.hidden = views.get(current) !== leaving;
  }
}

function openFrom(tab, picture) {
  const room = tab.getBoundingClientRect();
  const frame = picture.getBoundingClientRect();
  const inset = {
    top: `${room.top - frame.top}px`,
    right: `${frame.right - room.right}px`,
    bottom: `${frame.bottom - room.bottom}px`,
    left: `${room.left - frame.left}px`,
  };
  return picture.animate([inset, { top: 0, right: 0, bottom: 0, left: 0 }], {
    duration: 760,
    easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
  });
}
