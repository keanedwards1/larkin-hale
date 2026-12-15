/** Solid once the page moves past the hero's top. Leaves on the way down, returns on the way up. */
export function initHeader() {
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero');
  let last = window.scrollY;

  function update() {
    const y = Math.max(0, window.scrollY);
    header.classList.toggle('is-solid', Boolean(hero) && y > 8);
    if (Math.abs(y - last) < 6) return;
    header.classList.toggle('is-away', y > last && y > header.offsetHeight);
    last = y;
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
