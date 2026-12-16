import { prefersReducedMotion } from './motion.js';

const OPEN = { duration: 1100, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'both' };
const CLOSE = { ...OPEN, duration: 700 };

/**
 * Each sample is a close-up of a material. Choosing one opens a room it was used in,
 * growing out of the sample until it fills the window.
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
    name.textContent = link.querySelector('.tile__name').textContent;
    home.href = link.href;
    home.firstElementChild.textContent = `See ${link.dataset.home}`;
    document.documentElement.style.overflow = 'hidden';
    zoom.showModal();
    fit();
    if (prefersReducedMotion()) return;
    photo.animate([startFrame(), { transform: 'none', clipPath: 'inset(0px 0px)' }], OPEN);
    photo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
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

  /** The room scaled down and cropped so that it sits exactly over its sample. */
  function startFrame() {
    const from = tile.querySelector('img').parentElement.getBoundingClientRect();
    const w = photo.offsetWidth;
    const h = photo.offsetHeight;
    const scale = Math.max(from.width / w, from.height / h);
    const cropX = (w - from.width / scale) / 2;
    const cropY = (h - from.height / scale) / 2;
    const x = from.left - stage.getBoundingClientRect().left - photo.offsetLeft - cropX * scale;
    const y = from.top - stage.getBoundingClientRect().top - photo.offsetTop - cropY * scale;
    return { transform: `translate(${x}px, ${y}px) scale(${scale})`, clipPath: `inset(${cropY}px ${cropX}px)` };
  }

  async function close() {
    if (!zoom.open || zoom.classList.contains('is-closing')) return;
    if (!prefersReducedMotion()) {
      zoom.classList.add('is-closing');
      await photo.animate([{ transform: 'none', clipPath: 'inset(0px 0px)' }, startFrame()], CLOSE).finished;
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
