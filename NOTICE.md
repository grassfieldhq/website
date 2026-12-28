# Third-party and Grassfield assets

| Path | Source | Licence |
|---|---|---|
| `src/fonts/inter-latin-opsz-normal.woff2` | Inter, The Inter Project Authors, via `@fontsource-variable/inter` 5.3.0 | SIL OFL 1.1 (`src/fonts/OFL.txt`) |
| `src/fonts/fraunces-latin-opsz-normal.woff2`, `src/fonts/fraunces-latin-opsz-italic.woff2` | Fraunces, The Fraunces Project Authors, via `@fontsource-variable/fraunces` 5.3.0 | SIL OFL 1.1 (`src/fonts/OFL-Fraunces.txt`) |
| `public/icons/apps/*.svg` | Grassfield app icons (`grassfield/branding/icons/apps`) | CC-BY-SA-4.0 |
| `public/icons/symbolic/*.svg` except `grassfield-logo.svg` and `grassfield-logo-full.svg` | Grassfield symbolic icons (`grassfield/branding/icons/symbolic`) | CC-BY-SA-4.0 |
| `public/icons/symbolic/grassfield-logo.svg`, `public/icons/symbolic/grassfield-logo-full.svg`, `src/app/icon.svg` | The Grassfield mark ("Horizon", 2026-12-13; "Deux reliefs" before), from `grassfield/branding/icons/symbolic` by `scripts/brand.mjs`; the favicon in the brand green `#27723F` | All rights reserved, the owner's mark |
| `src/components/Wallpaper.tsx`, `src/components/Ridge.tsx`, `src/lib/hills.ts` (the drawing) | Grassfield wallpaper, the geometry and colours of `grassfield/ui/Grassfield/Ui/Artwork.js` and `GrassfieldArtwork.qml` | CC-BY-SA-4.0 |
| `public/shots/*` (AVIF, WebP) | Pictures of the screen of a virtual machine that runs Grassfield on Omarchy, with invented people and documents, produced by `scripts/shots.mjs` from a capture set | Grassfield project (see note) |
| `public/og.png` | Rendered from this site by `scripts/og.mjs` | Grassfield project |

This repository's own code is under the MIT licence (`LICENSE`; owner decision, 2026-12-27). It does not cover the files above, which keep
the licence of their row.

**The mark.** It belongs to the owner. Since 2026-12-27 anyone may redistribute it unmodified with Grassfield (`TRADEMARKS.md` and
`packaging/licenses/grassfield-logo.txt` in the grassfield repository).

**Captures and third-party names.** The captures show the Grassfield session with demonstration data: the people, the files, the
notifications and the figures are invented. The photographs in them are four of the product's own wallpapers, free of rights: Golden
Mist (Matt Palmer, CC0), Silver Grass (Thomas Rohlfs, CC0), River Mist (George Chernilevsky, public domain) and Starlit Hill
(Bureau of Land Management California, public domain), all via Wikimedia Commons. The captures also show the icons and names of other
programs (in the Apps panel, the Store and Files). The owner closed the legal review on 2026-12-27 (grassfield ADR-0109).
