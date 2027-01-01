# The Grassfield website

Five pages in French and English: home, discover, install, privacy, about. Plain files, no framework, no request to another
host. Cloudflare serves `dist/` as it is committed, from `main` (`../wrangler.jsonc`, and Deployment in `../README.md`).

| Path | What it is |
|---|---|
| `dist/` | The site, ready for a static host. Generated, except `dist/img/*.webp`: change the sources, then build. |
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
npm ci && node site/tools/check.mjs  # serves site/dist like Cloudflare; checks links, widths, errors and WCAG 2.2 AA (CHROMIUM: another browser's path)
```

## The pictures of the desktop

They are **illustrations**, drawn by `tools/shoot.mjs` from the project's own typeface, symbols, icons and wallpapers, and the foot of
each page says so. To put captures in their place, keep the names (`dist/img/files-fr.webp`, `files-en.webp`, …; 2160 × 1350,
`window*` 1470 × 960 with a transparent ground), then take the sentence about illustrations out of `foot()` in `build.py`.

To draw them again: `node site/tools/art.mjs` (wallpapers), `node site/tools/shoot.mjs`, `python3 site/tools/webp.py`.

## With each version of Grassfield

- `SUM` in `build.py` is the checksum of the install script that `packages.grassfield.site` serves (today's: 1.0.0-rc24). The check
  fails when they differ. Read the script before copying a new one.
- The times on the home page (`bars` in `build.py`) come from `docs/testing/runs/` of the checkout: show the slowest or the 95 % value against the
  300 ms limit, never the median, and name the version and the conditions.
- The privacy page is `PRIVACY.md` and `PRIVACY.fr.md` of the checkout: build again when they change.

## Before the merge that puts it online

- [ ] José and a part of Search are described as they are in 1.0.0-rc25: publish that version first, or change the text. A new version
      changes the install script: `SUM` follows.
- [ ] The earlier site had a page for security and one for legal terms. `src/_redirects` sends their addresses to Privacy and About:
      the owner decides whether one of them needs a page of its own.

## After it

- [ ] An iPhone with the phone section: the owner tried it with an Android phone (2027-01-01, all well). Then take its note out.
- [ ] A look in Firefox and Safari, and with a screen reader: the checks only run Chromium.
- [ ] The earlier site's sources, and the CI job `check` with them: the owner says when.
- [ ] `noindex` (in `build.py`), `src/robots.txt` and `X-Robots-Tag` (in `src/_headers`) stay until the owner announces Grassfield.
