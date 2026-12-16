// Serves the site on this computer the way Vercel does: clean addresses, the
// 404 page and the headers in vercel.json. Open pages reload when a file is saved.
//
//   npm run dev            http://localhost:3000, or the next free port
//   PORT=8080 npm run dev

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = /^(assets|css|js|services|work)(\/|$)|^[^/.][^/]*\.html$/;
const RELOAD = '/__reload';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const { headers: rules } = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

// The file for an address, or null. Only files that get deployed are served.
function findFile(address) {
  const name = path.posix.normalize(address).slice(1);
  const options = name === '' ? ['index.html'] : [name, `${name}.html`, `${name}/index.html`];
  const match = options.find((option) => SITE.test(option) && isFile(path.join(ROOT, option)));
  return match ? path.join(ROOT, match) : null;
}

// Vercel sends /services.html and /services/ to /services.
function cleanAddress(address) {
  const clean = address.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/\/+$/, '');
  return clean.replace(/^\/{2,}/, '/') || '/';
}

const open = new Set();

function serve(request, response) {
  const url = new URL(request.url, 'http://localhost');
  let address;
  try {
    address = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }

  if (address === RELOAD) {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    response.write('\n');
    open.add(response);
    request.on('close', () => open.delete(response));
    return;
  }
  if (address === `${RELOAD}.js`) {
    response.writeHead(200, { 'Content-Type': TYPES['.js'], 'Cache-Control': 'no-store' });
    response.end(`new EventSource('${RELOAD}').onmessage = () => location.reload();`);
    return;
  }

  const clean = cleanAddress(address);
  if (clean !== address) {
    response.writeHead(308, { Location: encodeURI(clean) + url.search, 'Cache-Control': 'no-store' }).end();
    return;
  }

  for (const { source, headers } of rules) {
    if (!new RegExp(`^${source}$`).test(address)) continue;
    for (const { key, value } of headers) response.setHeader(key, value);
  }
  // The live site lets browsers keep images and fonts. Here a saved change must show at once.
  response.setHeader('Cache-Control', 'no-store');

  const found = findFile(address);
  const file = found ?? path.join(ROOT, '404.html');
  const type = path.extname(file);
  response.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[type] ?? 'application/octet-stream' });
  if (type === '.html') {
    const page = fs.readFileSync(file, 'utf8');
    response.end(page.replace('</body>', `<script src="${RELOAD}.js" defer></script></body>`));
  } else {
    fs.createReadStream(file).pipe(response);
  }
}

let timer;
fs.watch(ROOT, { recursive: true }, (event, name) => {
  if (!name || !SITE.test(name.split(path.sep).join('/'))) return;
  clearTimeout(timer);
  timer = setTimeout(() => open.forEach((page) => page.write('data: reload\n\n')), 100);
});

let port = Number(process.env.PORT) || 3000;
const server = http.createServer(serve);
server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  port += 1;
  server.listen(port, 'localhost');
});
server.on('listening', () => console.log(`\n  Larkin Hale is running at http://localhost:${port}\n  Press Ctrl+C to stop.\n`));
server.listen(port, 'localhost');
