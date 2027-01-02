# Grassfield website

The site of Grassfield, a desktop for Omarchy, in French and English: https://grassfield.site. Its pages, sources, pictures and checks are in
[`site/`](site/README.md): start there.

**Open to search engines** since 2 January 2027 (owner's decision). To close it again: `noindex` in `site/build.py`, `Disallow: /` in
`site/src/robots.txt` and `X-Robots-Tag: noindex` in `site/src/_headers`, the three together.

## Deployment

Cloudflare, static files only: the Workers project `website` serves `site/dist` as it is committed (`wrangler.jsonc`), with no Worker code and no
build. Cloudflare's Git integration (Workers Builds) runs `npx wrangler deploy` on every push to `main`, so **merging into `main` publishes**.

- **Branches do not publish.** The `build` line of `wrangler.jsonc` is a lock: on Cloudflare it stops every branch but `main`. The check
  "Workers Builds: website" is therefore red on a pull request, as it has always been; CI is what says whether the site is good.
- **Going back**: Workers & Pages › `website` › Deployments › the earlier version › Rollback, then revert the merge, or the next push to
  `main` publishes again.
- **The install script**: `.github/workflows/install-script.yml` compares its checksum with the one on the Install page every hour, and fails when they differ.
- **By hand**: `npx wrangler deploy` from a checkout, with `CLOUDFLARE_ACCOUNT_ID` set and a logged-in wrangler.
- **Setup, done once** (owner): the custom domains `grassfield.site` and `www.grassfield.site`, and under Settings › Builds the repository
  `grassfieldhq/website`, branch `main`, deploy command `npx wrangler deploy`, build command empty (`npm run build` does nothing, in case it is set there).

The earlier site (Next.js, until January 2027) is in the history of this repository: commit `c662c0d`.

The code of this repository is under the MIT licence (`LICENSE`). Assets and their licences: `NOTICE.md`.
