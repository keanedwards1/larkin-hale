# Larkin Hale

A sample site for a fictional interior design studio in San Francisco. It is plain HTML, CSS and JavaScript with no build step and no dependencies.

## Run it

```
npm run dev
```

Then open http://localhost:3000. There is nothing to install. You need Node 20 or later.

It follows `vercel.json`, so addresses, headers and the 404 page work as they do on the live site. Open pages reload when you save a file.

Opening a file directly won't work, because paths start at the site root. VS Code's Live Server shows the homepage, but links such as `/services` fail there because it doesn't support clean addresses.

## Pages

| Address | File |
|---|---|
| `/` | `index.html` |
| `/work` | `work/index.html` |
| `/work/mill-valley` and five more homes | `work/*.html` |
| `/services` | `services/index.html` |
| `/services/whole-homes` and two more services | `services/*.html` |
| `/studio` | `studio.html` |
| `/materials` | `materials.html` |
| `/contact` | `contact.html` |
| `/privacy`, `/credits` | `privacy.html`, `credits.html` |
| Anything else | `404.html` |

## Change the header, menu or footer

Every page carries its own copy, so any server can send it as it is. The originals are in `partials/`. Edit those, then copy them into every page:

```
node scripts/sync.mjs
```

`node scripts/sync.mjs --check` changes nothing and fails if a page is out of date. The command also marks the current page in the navigation.

To add a page, copy an existing one, keep its `<!-- partial:... -->` marks, and run the command.

## Where things are

| Path | What it holds |
|---|---|
| `css/tokens.css` | Colors, type sizes, spacing and motion. Start here to change the look |
| `css/components/` | Parts used on more than one page |
| `css/sections/` | Parts that belong to one page |
| `js/main.js` | Loads each script only where its part of the page exists |
| `js/modules/` | One file for each interactive part |
| `scripts/dev.mjs` | Runs the site on your computer |
| `scripts/images.mjs` | Builds photos and material samples |
| `vercel.json` | Clean addresses, caching and security headers |

## Images

```
npm install --no-save sharp
node scripts/images.mjs
```

The script builds only the files that are missing, and downloads a photograph only when it needs it. To rebuild one image after changing its crop, delete that image and run the script again. `--force` rebuilds everything.

Three things depend on exact positions:

- Each file in `assets/drawings/` is traced by hand over that home's main photograph. If you change the photograph or its crop, trace it again.
- The homepage drawing is traced by hand over one photograph, 2000 x 1334. A new photograph needs a new drawing in `index.html`, and new `792` and `1180` positions in `css/sections/hero.css`.
- Each material sample is a square cut from a room. If you change a `cut` in `scripts/images.mjs`, change the matching `data-cut` in `materials.html`.

## Before a real launch

- Replace the stand-in photographs, the project stories, the studio name and `hello@larkinhale.example`.
- Connect the email signup to a mailing list in `js/modules/signup.js`, and update `privacy.html` to match. Until then it sends nothing and says so.
- Remove `noindex` from `partials/head.html` and `X-Robots-Tag` from `vercel.json`, then run `node scripts/sync.mjs`.
- Give each `og:image` a full address, starting with `https://`, and add a `sitemap.xml`.
