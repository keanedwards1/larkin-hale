#!/usr/bin/env node
/*
  Rebuilds every file in assets/images from the original photographs.
  sharp is only needed here, so the site itself has no dependencies:

    npm install --no-save sharp
    node scripts/images.mjs            build what is missing
    node scripts/images.mjs --force    rebuild everything

  Crops are fractions of the original: [x, y, width, height].
*/
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'images');
const FORCE = process.argv.includes('--force');
const FULL = [0, 0, 1, 1];

const PHOTOS = {
  hero: 'photo-1774199496664-a9690967be5a',
  millvalleyKitchen: 'photo-1774200981075-a728eaaa3824',
  millvalleyGarden: 'photo-1774199616762-31d947dc7d35',
  bernal: 'photo-1762544968153-b9b47435fefd',
  bernalWindow: 'photo-1724775255163-b0f5f5241642',
  twinpeaks: 'photo-1758565810954-7c97ad680715',
  twinpeaksIsland: 'photo-1758565811438-23e44c7c65fa',
  stfrancis: 'photo-1773578978637-c9771e7a9913',
  stfrancisTable: 'photo-1761658652336-95d31ce1d806',
  pointreyes: 'photo-1793362584816-368ee6de700f',
  pointreyesEvening: 'photo-1793365637235-111e922a8568',
  pointreyesTable: 'photo-1793362584700-57e1bb2d8bbe',
  living: 'photo-1759238136818-7b00ec9e782a',
  kitchen: 'photo-1639751787355-bbc3ed1fd639',
  bedroom: 'photo-1589271243979-3153ef0dcbd7',
  bath: 'photo-1763485955497-f5ef5d178698',
  basin: 'photo-1763485956235-0f9a1217f58c',
  tourLiving: 'photo-1768511731493-d3c2aa483bb5',
  tourKitchen: 'photo-1768486637313-c7f709800444',
  tourBedroom: 'photo-1768487422639-7ba3900d0f02',
  tourBath: 'photo-1770941550709-a555ac4a69b3',
  serviceKitchen: 'photo-1738168362059-44a0b8a80b39',
  serviceFurnish: 'photo-1617228133035-2347f159e755',
  serviceChairs: 'photo-1647845500202-5d867a517685',
  office: 'photo-1765371512971-9d4da531d004',
  plans: 'photo-1599420186946-7b6fb4e297f0',
  cloth: 'photo-1770970831074-6e88b6cc260b',
  desk: 'photo-1611269154421-4e27233ac5c7',
  leather: 'photo-1778882996728-952ed23dc6f4',
  fir: 'photo-1571205086863-9d186c5cb8fb',
  slate: 'photo-1601971988253-cdb59d718f9d',
  walnut: 'photo-1736506159893-22cca29b8018',
  boucle: 'photo-1686510347470-0e36eb055a30',
  wool: 'photo-1532526674046-5b3f6d7d2ab1',
  oak: 'photo-1625496235025-d783abf061c8',
  weaving: 'photo-1643766882273-335aae5a9309',
  velvet: 'photo-1599568723850-14196ee0f991',
  travertine: 'photo-1780253460324-9d49f88c74fc',
  linen: 'photo-1619073965341-618450edd4f0',
  knit: 'photo-1634120455427-d4db69777fdc',
  samples: 'photo-1667400104764-a5fd01a919b0',
  stairs: 'photo-1724861661161-e341051aee60',
};

const LARGE = [900, 1600, 2400];
const MEDIUM = [640, 1200, 1800];
const SMALL = [640, 1200];

const IMAGES = [
  { photo: 'hero', out: 'hero/hero', crop: FULL, widths: [1280, 1920, 2880] },
  { photo: 'hero', out: 'hero/hero-tall', crop: [0.32, 0, 0.54, 1], widths: [720, 1080, 1600] },

  { photo: 'hero', out: 'work/millvalley', crop: FULL, widths: LARGE },
  { photo: 'millvalleyKitchen', out: 'work/millvalley-kitchen', crop: FULL, widths: LARGE },
  { photo: 'millvalleyGarden', out: 'work/millvalley-garden', crop: FULL, widths: MEDIUM },
  { photo: 'bernal', out: 'work/bernal', crop: FULL, widths: LARGE },
  { photo: 'bernal', out: 'work/bernal-chair', crop: [0.2, 0.28, 0.44, 0.72], widths: MEDIUM },
  { photo: 'bernalWindow', out: 'work/bernal-window', crop: FULL, widths: MEDIUM },
  { photo: 'twinpeaks', out: 'work/twinpeaks', crop: FULL, widths: LARGE },
  { photo: 'twinpeaks', out: 'work/twinpeaks-table', crop: [0.735, 0.28, 0.265, 0.6], widths: MEDIUM },
  { photo: 'twinpeaksIsland', out: 'work/twinpeaks-island', crop: FULL, widths: MEDIUM },
  { photo: 'stfrancis', out: 'work/stfrancis', crop: FULL, widths: LARGE },
  { photo: 'stfrancis', out: 'work/stfrancis-corner', crop: [0, 0.3, 0.36, 0.68], widths: MEDIUM },
  { photo: 'stfrancisTable', out: 'work/stfrancis-table', crop: FULL, widths: MEDIUM },
  { photo: 'pointreyes', out: 'work/pointreyes', crop: FULL, widths: LARGE },
  { photo: 'pointreyesEvening', out: 'work/pointreyes-evening', crop: FULL, widths: MEDIUM },
  { photo: 'pointreyesTable', out: 'work/pointreyes-table', crop: FULL, widths: MEDIUM },

  { photo: 'living', out: 'rooms/living', crop: [0, 0, 0.95, 1], widths: MEDIUM },
  { photo: 'kitchen', out: 'rooms/kitchen', crop: [0.32, 0, 0.68, 0.98], widths: MEDIUM },
  { photo: 'bedroom', out: 'rooms/bedroom', crop: FULL, widths: MEDIUM },
  { photo: 'bath', out: 'rooms/bath', crop: FULL, widths: MEDIUM },
  { photo: 'basin', out: 'rooms/basin', crop: FULL, widths: MEDIUM },

  { photo: 'tourLiving', out: 'tour/living', crop: FULL, widths: MEDIUM },
  { photo: 'tourKitchen', out: 'tour/kitchen', crop: FULL, widths: MEDIUM },
  { photo: 'tourBedroom', out: 'tour/bedroom', crop: FULL, widths: MEDIUM },
  { photo: 'tourBath', out: 'tour/bath', crop: FULL, widths: MEDIUM },

  { photo: 'serviceKitchen', out: 'services/kitchen', crop: FULL, widths: MEDIUM },
  { photo: 'serviceFurnish', out: 'services/furnish', crop: FULL, widths: MEDIUM },
  { photo: 'serviceChairs', out: 'services/chairs', crop: [0.555, 0.22, 0.4, 0.66], widths: MEDIUM },

  { photo: 'office', out: 'studio/office', crop: [0.04, 0.05, 0.86, 0.86], widths: MEDIUM },
  { photo: 'plans', out: 'studio/plans', crop: [0, 0.42, 1, 0.44], widths: LARGE },
  { photo: 'cloth', out: 'studio/cloth', crop: [0, 0.475, 0.58, 0.3625], widths: MEDIUM },
  { photo: 'desk', out: 'studio/desk', crop: [0, 0.2, 1, 0.8], widths: MEDIUM },
  { photo: 'samples', out: 'studio/samples', crop: [0, 0.24, 1, 0.62], widths: MEDIUM },
  { photo: 'stairs', out: 'studio/stairs', crop: FULL, widths: MEDIUM },

  { photo: 'leather', out: 'materials/leather', crop: FULL, widths: SMALL },
  { photo: 'fir', out: 'materials/fir', crop: FULL, widths: SMALL },
  { photo: 'slate', out: 'materials/slate', crop: FULL, widths: SMALL },
  { photo: 'walnut', out: 'materials/walnut', crop: FULL, widths: SMALL },
  { photo: 'boucle', out: 'materials/boucle', crop: FULL, widths: SMALL },
  { photo: 'wool', out: 'materials/wool', crop: FULL, widths: SMALL },
  { photo: 'oak', out: 'materials/oak', crop: FULL, widths: SMALL },
  { photo: 'weaving', out: 'materials/weaving', crop: FULL, widths: SMALL },
  { photo: 'velvet', out: 'materials/velvet', crop: FULL, widths: SMALL },
  { photo: 'travertine', out: 'materials/travertine', crop: FULL, widths: SMALL },
  { photo: 'linen', out: 'materials/linen', crop: FULL, widths: SMALL },
  { photo: 'knit', out: 'materials/knit', crop: FULL, widths: SMALL },
];

const originals = new Map();
async function original(name) {
  if (!originals.has(name)) {
    const response = await fetch(`https://images.unsplash.com/${PHOTOS[name]}?w=3200&q=92&fm=jpg`);
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    originals.set(name, Buffer.from(await response.arrayBuffer()));
  }
  return sharp(originals.get(name));
}

async function cropped(name, [x, y, w, h]) {
  const image = await original(name);
  const { width, height } = await image.metadata();
  return image.extract({
    left: Math.round(x * width),
    top: Math.round(y * height),
    width: Math.round(w * width),
    height: Math.round(h * height),
  });
}

async function write(image, file) {
  const { size } = await image.toFile(file);
  console.log(`${file.slice(ROOT.length + 1)}  ${Math.round(size / 1024)}kB`);
}

async function writePair(image, base, quality) {
  await write(image.clone().avif({ quality: quality.avif, effort: 6 }), `${base}.avif`);
  await write(image.clone().webp({ quality: quality.webp, effort: 6 }), `${base}.webp`);
}

const missing = (base) => FORCE || !existsSync(`${base}.avif`) || !existsSync(`${base}.webp`);

for (const { photo, out, crop, widths } of IMAGES) {
  mkdirSync(dirname(join(ROOT, out)), { recursive: true });
  for (const width of widths) {
    const base = join(ROOT, `${out}-${width}`);
    if (missing(base)) await writePair((await cropped(photo, crop)).resize({ width }), base, { avif: 58, webp: 78 });
  }
}
