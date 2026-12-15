/** The phone menu. A modal <dialog> gives us Escape, focus containment and an inert page. */
export function initMenu() {
  const menu = document.querySelector('.menu');
  const toggle = document.querySelector('.menu-toggle--open');
  if (!menu || !toggle) return;

  const wide = window.matchMedia('(min-width: 48rem)');

  function open() {
    menu.showModal();
    document.documentElement.style.overflow = 'hidden';
    toggle.setAttribute('aria-expanded', 'true');
  }

  async function close() {
    if (!menu.open || menu.classList.contains('is-closing')) return;
    menu.classList.add('is-closing');
    const shutters = [...menu.querySelectorAll('.menu__shutter')];
    await Promise.allSettled(shutters.flatMap((shutter) => shutter.getAnimations().map((a) => a.finished)));
    menu.classList.remove('is-closing');
    menu.close();
  }

  toggle.addEventListener('click', open);
  menu.querySelector('.menu-toggle--close').addEventListener('click', close);

  menu.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  menu.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    toggle.setAttribute('aria-expanded', 'false');
  });

  // Unlock the page first, or the jump to the section has nothing to scroll.
  menu.addEventListener('click', (event) => {
    if (!event.target.closest('a[href*="#"]')) return;
    document.documentElement.style.overflow = '';
    close();
  });

  wide.addEventListener('change', () => wide.matches && menu.open && menu.close());
}
