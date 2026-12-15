import { initFooter } from './modules/footer.js';
import { initHeader } from './modules/header.js';
import { initMenu } from './modules/menu.js';
import { initNav } from './modules/nav.js';

initHeader();
initNav();
initMenu();
initFooter();

/* Parts that only some pages have. Each file loads where its element exists. */
const PARTS = {
  '.hero': () => import('./modules/hero.js').then((part) => part.initHero()),
  '.work': () => import('./modules/work.js').then((part) => part.initWork()),
  '.rooms': () => import('./modules/rooms.js').then((part) => part.initRooms()),
  '.develops': () => import('./modules/develop.js').then((part) => part.initDevelop()),
  '.compare': () => import('./modules/compare.js').then((part) => part.initCompare()),
  '.map': () => import('./modules/map.js').then((part) => part.initMap()),
  '.materials': () => import('./modules/materials.js').then((part) => part.initMaterials()),
  '.brief': () => import('./modules/brief.js').then((part) => part.initBrief()),
};

for (const [selector, load] of Object.entries(PARTS)) {
  if (document.querySelector(selector)) load();
}
