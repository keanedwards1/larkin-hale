#!/usr/bin/env node
/*
  Rebuilds every file in assets/images from the original photographs.
  sharp is only needed here, so the site itself has no dependencies:

    npm install --no-save sharp
    node scripts/images.mjs            build what is missing
    node scripts/images.mjs --force    rebuild everything

  Crops are fractions of the original: [x, y, width, height].
*/
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'images');
const FORCE = process.argv.includes('--force');
const FULL = [0, 0, 1, 1];

const PHOTOS = {
  hero: 'photo-1774199496664-a9690967be5a',
  bernal: 'photo-1762544968153-b9b47435fefd',
  twinpeaks: 'photo-1758565810954-7c97ad680715',
  stfrancis: 'photo-1773578978637-c9771e7a9913',
  living: 'photo-1759238136818-7b00ec9e782a',
  kitchen: 'photo-1639751787355-bbc3ed1fd639',
  bedroom: 'photo-1589271243979-3153ef0dcbd7',
  bath: 'photo-1763485955497-f5ef5d178698',
};

const IMAGES = [
  { photo: 'hero', out: 'hero/hero', crop: FULL, widths: [1280, 1920, 2880] },
  { photo: 'hero', out: 'hero/hero-tall', crop: [0.32, 0, 0.54, 1], widths: [720, 1080, 1600] },
  ...['bernal', 'twinpeaks', 'stfrancis'].map((photo) => ({ photo, out: `work/${photo}`, crop: FULL, widths: [900, 1600, 2400] })),
  { photo: 'living', out: 'rooms/living', crop: [0, 0, 0.95, 1], widths: [640, 1200, 1800] },
  { photo: 'kitchen', out: 'rooms/kitchen', crop: [0.32, 0, 0.68, 0.98], widths: [640, 1200, 1800] },
  { photo: 'bedroom', out: 'rooms/bedroom', crop: FULL, widths: [640, 1200, 1800] },
  { photo: 'bath', out: 'rooms/bath', crop: FULL, widths: [640, 1200, 1800] },
];

const SWATCHES = [
  { photo: 'living', out: 'boucle', crop: [0.09, 0.4, 0.1, 0.1] },
  { photo: 'living', out: 'ash', crop: [0.43, 0.63, 0.1, 0.1] },
  { photo: 'kitchen', out: 'white-oak', crop: [0.508, 0.36, 0.055, 0.2] },
  { photo: 'kitchen', out: 'glazed-tile', crop: [0.04, 0.44, 0.12, 0.1] },
  { photo: 'bedroom', out: 'ticking', crop: [0.08, 0.39, 0.16, 0.13] },
  { photo: 'bedroom', out: 'oak', crop: [0.83, 0.47, 0.14, 0.13] },
  { photo: 'bath', out: 'travertine', crop: [0.1, 0.32, 0.13, 0.3] },
  { photo: 'bath', out: 'walnut', crop: [0.68, 0.69, 0.08, 0.09] },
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

for (const { photo, out, crop, widths } of IMAGES) {
  for (const width of widths) {
    const base = join(ROOT, `${out}-${width}`);
    if (!FORCE && existsSync(`${base}.avif`) && existsSync(`${base}.webp`)) continue;
    const image = (await cropped(photo, crop)).resize({ width });
    await write(image.clone().avif({ quality: 58, effort: 6 }), `${base}.avif`);
    await write(image.clone().webp({ quality: 78, effort: 6 }), `${base}.webp`);
  }
}

for (const { photo, out, crop } of SWATCHES) {
  const file = join(ROOT, 'swatches', `${out}.webp`);
  if (!FORCE && existsSync(file)) continue;
  await write((await cropped(photo, crop)).resize(192, 192).webp({ quality: 82 }), file);
}
