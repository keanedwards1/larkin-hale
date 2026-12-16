import { prefersReducedMotion } from './motion.js';

const OPEN = { duration: 1100, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'both' };
const CLOSE = { ...OPEN, duration: 700 };

/**
 * Each sample is a square cut from a photograph of a room. Choosing one lays the whole
 * photograph over it at the same scale, then pulls back until the room fits the window.
 * Without scripts a sample is a link to the home it belongs to.
 */
export function initMaterials() {
  const zoom = document.querySelector('.zoom');
  const stage = zoom.querySelector('.zoom__stage');
  const photo = zoom.querySelector('.zoom__photo');
  const name = zoom.querySelector('.zoom__name');
  const home = zoom.querySelector('.zoom__home');
  let tile = null;

  for (const link of document.querySelectorAll('.tile[data-photo]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      open(link);
    });
  }

  async function open(link) {
    tile = link;
    photo.src = link.dataset.photo;
    await photo.decode().catch(() => {});
    name.textContent = link.querySelector('span').textContent;
    home.href = link.href;
    home.firstElementChild.textContent = `See ${link.dataset.home}`;
    document.documentElement.style.overflow = 'hidden';
    zoom.showModal();
    fit();
    if (!prefersReducedMotion()) photo.animate([startFrame(), { transform: 'none', clipPath: 'inset(0)' }], OPEN);
  }

  /** The largest the whole photograph can be, centred in the stage. */
  function fit() {
    const [width, height] = tile.dataset.size.split(' ').map(Number);
    const scale = Math.min(stage.clientWidth / width, stage.clientHeight / height);
    photo.style.width = `${width * scale}px`;
    photo.style.height = `${height * scale}px`;
    photo.style.left = `${(stage.clientWidth - width * scale) / 2}px`;
    photo.style.top = `${(stage.clientHeight - height * scale) / 2}px`;
  }

  /** The photograph scaled and cut so that only the sample shows, exactly over its tile. */
  function startFrame() {
    const [left, top, width, height] = tile.dataset.cut.split(' ').map(Number);
    const from = tile.querySelector('img').getBoundingClientRect();
    const w = photo.offsetWidth;
    const h = photo.offsetHeight;
    const scale = from.width / (width * w);
    const x = from.left - stage.getBoundingClientRect().left - photo.offsetLeft - left * w * scale;
    const y = from.top - stage.getBoundingClientRect().top - photo.offsetTop - top * h * scale;
    const cut = [top, 1 - left - width, 1 - top - height, left].map((part) => `${(part * 100).toFixed(3)}%`).join(' ');
    return { transform: `translate(${x}px, ${y}px) scale(${scale})`, clipPath: `inset(${cut})` };
  }

  async function close() {
    if (!zoom.open || zoom.classList.contains('is-closing')) return;
    if (!prefersReducedMotion()) {
      zoom.classList.add('is-closing');
      await photo.animate([{ transform: 'none', clipPath: 'inset(0)' }, startFrame()], CLOSE).finished;
    }
    zoom.classList.remove('is-closing');
    zoom.close();
  }

  zoom.querySelector('.zoom__close').addEventListener('click', close);
  zoom.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  zoom.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    for (const animation of photo.getAnimations()) animation.cancel();
    photo.removeAttribute('src');
    tile.focus({ preventScroll: true });
  });
  window.addEventListener('resize', () => zoom.open && fit());
}
