# The Grassfield website

Five pages in French and English: home, discover, install, privacy, about. Plain files, no framework, no request to another
host. Cloudflare serves `dist/` as it is committed, from `main` (`../wrangler.jsonc`, and Deployment in `../README.md`).

| Path | What it is |
|---|---|
| `dist/` | The site, ready for a static host. Generated, except `dist/img/*.webp` and `og-*.jpg`: change the sources, then build. |
| `build.py` | The pages and every sentence of both languages (`t("français", "English")`). |
| `src/` | Style, script, and what Cloudflare reads: `_headers`, `_redirects`, `robots.txt`. |
| `assets/` | The hills and the meadow as SVG, the typeface cut down to the characters used, the photo in the pictures. |
| `tools/` | The checks, and what draws the pictures of the desktop. |

## Commands

The symbols, icons, portrait and the text of the privacy page come from a checkout of `grassfieldhq/grassfield`: the
`GRASSFIELD` variable, or the folder `grassfield` beside this repository.

```sh
pip install markdown pillow
python3 site/build.py              # writes site/dist
python3 site/build.py --preview    # and site/preview/index.html, every page in one document
npm run dev                        # serves site/dist on http://localhost:3000, like Cloudflare (PORT=3001 for another port)
npm ci && node site/tools/check.mjs  # serves site/dist like Cloudflare; checks links, widths, errors and WCAG 2.2 AA (CHROMIUM: another browser's path)
```

## The pictures of the desktop

They are **illustrations**, drawn by `tools/shoot.mjs` from the project's own typeface, symbols, icons and wallpapers, and the foot of
each page says so. To put captures in their place, keep the names (`dist/img/files-fr.webp`, `files-en.webp`, …; 2160 × 1350,
`window*` 1470 × 960 with a transparent ground), then take the sentence about illustrations out of `foot()` in `build.py`.

To draw them again: `node site/tools/art.mjs` (wallpapers), `node site/tools/shoot.mjs`, `python3 site/tools/webp.py`.

## Search engines and shared links

`build.py` writes the head of each page (its own address, the other language, the picture and text of a shared link), the structured data of the
home pages and `sitemap.xml`. `node site/tools/og.mjs` draws the picture again, after a build. The check fails when one of them is missing.

## With each version of Grassfield

- `SUM` in `build.py` is the checksum of the install script that `packages.grassfield.site` serves. The check fails when they differ.
  Read the script before copying a new one. Put the script on the host first, then change the site.
- The times on the home page (`bars` in `build.py`) come from `docs/testing/runs/` of the checkout: show the slowest or the 95 % value against the
  300 ms limit, never the median, and name the version and the conditions.
- The privacy page is `PRIVACY.md` and `PRIVACY.fr.md` of the checkout: build again when they change.

## Before the merge that puts it online

- [ ] The host still serves the install script of 1.0.0-rc13 (`eda7ef21…`), which sets Grassfield's start screen and rebuilds the boot image
      wherever Plymouth is installed. The script of rc16 to rc25 (`just render-install`) is
      `5d199ec74b044fae0d3f7874038ace2360b5e1fa55f6ded83300918b0735b46d`, and the Install page describes that one. Put it on the host with its
      `.sha256`, then change `SUM` and build.
- [ ] The earlier site had a page for security and one for legal terms. `src/_redirects` sends their addresses to Privacy and About:
      the owner decides whether one of them needs a page of its own.

## After it

- [ ] An iPhone with the phone section: the owner tried it with an Android phone (2027-01-01, all well). Then take its note out.
- [ ] A look in Firefox and Safari, and with a screen reader: the checks only run Chromium.
- [ ] `noindex` (in `build.py`), `src/robots.txt` and `X-Robots-Tag` (in `src/_headers`) stay until the owner announces Grassfield.
      Take the three out together: the check fails when one is left. Then give `https://grassfield.site/sitemap.xml` to Google Search Console.
