# Third-party and Grassfield assets

| Path | Source | Licence |
|---|---|---|
| `src/fonts/inter-latin-opsz-normal.woff2` | Inter, The Inter Project Authors, via `@fontsource-variable/inter` 5.3.0 | SIL OFL 1.1 (`src/fonts/OFL.txt`) |
| `src/fonts/fraunces-latin-opsz-normal.woff2`, `src/fonts/fraunces-latin-opsz-italic.woff2` | Fraunces, The Fraunces Project Authors, via `@fontsource-variable/fraunces` 5.3.0 | SIL OFL 1.1 (`src/fonts/OFL-Fraunces.txt`) |
| `public/icons/apps/*.svg` | Grassfield app icons (`grassfield/branding/icons/apps`) | CC-BY-SA-4.0 |
| `public/icons/symbolic/*.svg` except `grassfield-logo.svg` and `grassfield-logo-full.svg` | Grassfield symbolic icons (`grassfield/branding/icons/symbolic`) | CC-BY-SA-4.0 |
| `public/icons/symbolic/grassfield-logo.svg`, `public/icons/symbolic/grassfield-logo-full.svg`, `src/app/icon.svg` | The Grassfield mark ("Horizon", 2026-12-13; "Deux reliefs" before), from `grassfield/branding/icons/symbolic` by `scripts/brand.mjs`; the favicon in the brand green `#27723F` | All rights reserved, the owner's mark |
| `src/components/Wallpaper.tsx` (the drawing) | Grassfield wallpaper, same procedure as `grassfield/ui/Grassfield/Ui/GrassfieldArtwork.qml` | CC-BY-SA-4.0 |
| `public/shots/*` (AVIF, WebP, WebM, MP4) | Captures of the Grassfield development instance, demo data, produced by `scripts/shots.mjs` from a capture set (the current set: `grassfield/docs/audits/final-1.0/screenshots/scenarios`) | Grassfield project (see note) |
| `public/og.png` | Rendered from this site by `scripts/og.mjs` | Grassfield project |

This repository's own code is under the MIT licence (`LICENSE`; owner decision, 2026-12-27). It does not cover the files above, which keep
the licence of their row.

**The mark.** It belongs to the owner. Since 2026-12-27 anyone may redistribute it unmodified with Grassfield (`TRADEMARKS.md` and
`packaging/licenses/grassfield-logo.txt` in the grassfield repository).

**Captures and third-party names.** The captures show the Grassfield session with demonstration data (files, people,
notifications and versions are made up). They also show third-party application icons and names (for example in the
Dock, the Apps view, Files and Search). The owner closed the legal review on 2026-12-27 (grassfield ADR-0109); these captures stay until
new ones of the present direction replace them.
