# Casement

A sample homepage for a fictional interior design studio in San Francisco. It is plain HTML, CSS and JavaScript with no build step.

## Run it

Paths start at the site root, so use a local server instead of opening the file directly:

```
npx serve .
```

## Where things are

| Path | What it holds |
|---|---|
| `index.html` | The homepage, including the traced hero drawing and the floor plan |
| `css/tokens.css` | Colours, type sizes, spacing and motion. Start here to change the look |
| `css/components/` | Button, header, menu, footer, and the credits and 404 pages |
| `css/sections/` | Hero, Work and Rooms |
| `js/modules/` | One file for each interactive part |
| `scripts/images.mjs` | Rebuilds every image from its original photograph |
| `vercel.json` | Clean URLs, caching and security headers |

## Change the hero photograph

The drawing is traced over one photograph and uses its pixel coordinates (2000 x 1334). A new photograph needs a new drawing in `index.html`, and new `792` and `1180` positions in `css/sections/hero.css`.

## Before a real launch

- Replace the stand-in photographs, the studio name and `hello@casement.example`.
- Remove `noindex` from the three HTML files and `X-Robots-Tag` from `vercel.json`.
- Give `og:image` a full address, starting with `https://`.
