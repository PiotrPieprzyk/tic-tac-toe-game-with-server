# tic-tac-toe, explained

The case page for this project: six lenses on one system (Overview, Game flow, Domain and architecture, Data,
Infrastructure and cost, Trade-offs and testing), for recruiters and engineers. A static Next.js site, deployed on its
own with SST to `https://case.ttt.piotrpieprzyk.com`. It stays up while the game's AWS stack is paused.

It reuses the engine of the shop's case page (`src/engine/`, `src/components/`, `GraphSection`), copied, not shared.
The hero (`src/sections/Hero.tsx`) and the footer (`src/sections/About.tsx`) take props, so the next case page only
passes its own content.

| Path                          | What it is                                                                       |
|-------------------------------|----------------------------------------------------------------------------------|
| `src/data/*.ts`               | Each diagram's parts, hover text, sources, edges and layouts (1280 px and 375 px) |
| `src/data/layout.ts`          | Places boxes and routes edges into the engine's `Layout` shape                    |
| `design/diagrams.md`          | Generated, readable view of the data, checked against the code                    |
| `scripts/diagrams-md.mjs`     | Writes `design/diagrams.md` and checks every cited path exists                    |
| `src/sections/`               | `graphs.tsx` (00–04), `TradeOffs.tsx` (05), `Hero.tsx`, `About.tsx`               |
| `src/site/links.ts`           | Title, headline, URLs, lenses and the "checked at" commit, in one place           |
| `app/`                        | The page, layout (Open Graph tags), link-preview image and stylesheet             |
| `sst.config.ts`               | Deploys `out/` to S3 + CloudFront                                                 |

## Run it

```sh
cd showcase
pnpm install
pnpm dev          # http://localhost:3100
pnpm build        # static export to out/
pnpm lint && pnpm typecheck
pnpm diagrams     # regenerate design/diagrams.md, fails if a cited file is missing
```

## Changing a diagram

The shop's page draws its diagrams in design files and extracts them. This one has no design files: edit the section's
module in `src/data/`, run `pnpm dev` to look at it at both widths, then `pnpm diagrams`. When the code changes, re-read
the parts it touches, update the hover text and bump `CHECKED` in `src/site/links.ts`.

## Source links, link previews and analytics

- Cards link to their files on GitHub (`master`). Build with `NEXT_PUBLIC_REPO_URL=""` to turn the links off.
- `app/layout.tsx` sets the Open Graph and Twitter tags; `app/opengraph-image.tsx` draws the 1200×627 preview at
  build time. URLs are absolute, from `NEXT_PUBLIC_SITE_URL` (default `https://<SHOWCASE_DOMAIN>`). After a deploy,
  check the card in [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
- Analytics are PostHog Cloud EU without cookies or localStorage, on only when `NEXT_PUBLIC_POSTHOG_KEY` is set at
  build time. Clicks on `data-cta` and `data-lens` elements are sent as `cta_click` and `lens_click`.

## Deploy

Its own SST app (`ttt-showcase`), bucket and CloudFront distribution, in eu-central-1.

```sh
cp .env.example .env    # once: SHOWCASE_DOMAIN, CLOUDFLARE_API_TOKEN, CLOUDFLARE_DEFAULT_ACCOUNT_ID
pnpm exec sst install   # once
pnpm deploy:prod        # loads .env, then sst deploy --stage production
```

The production stage is protected and its resources are retained if the app is removed.
