# Changelog

## v0.1.6 — 2026-11-28

- Self-hosted and preloaded Inter Tight woff2 subsets, removing the render-blocking Google Fonts stylesheet.
- Inlined the CMS config snapshot in `index.html` and kept a live-file fallback; the fetch no longer blocks first paint.
- Removed the hero reveal animation and split below-the-fold canvas/poster/stats work into separate tasks.
- Added intrinsic dimensions to the poster and crest images, eliminating CLS.
- Lighthouse performance reached a stable 100 across four full production runs; accessibility, best practices and agentic browsing also 100. SEO remains 66 because staging `noindex` is intentional.

## v0.1.5 — 2026-11-28

- Replaced the mixed-source Lighthouse table with one full four-category CLI run on the production build: 87 performance, 100 accessibility, 100 best practices, 66 SEO, 95 agentic browsing.
- Documented why staging SEO is 66: the `is-crawlable` audit fails on the intentional `noindex` meta; no other SEO audit fails.

## v0.1.4 — 2026-11-28

- Corrected the README Lighthouse table: production performance 87 (not 69), LCP 3.44 s (not 12.6 s), Best Practices 100 (not 96). Added the measured metric table, source column, and the CLS/unused-JS/INP notes.

## v0.1.3 — 2026-11-28

- Rewrote the scanner documentation as a self-contained explanation: what it is, who it is for, the four-step verdict order, a plain-language results table, and the fix needed to make it authoritative. Merged the old terse verification-flow list into it.

## v0.1.2 — 2026-11-28

- README now states the scanner's intended use and five hard limits: no live Eventbrite validation, format-only pass, sample CMS passes, per-device duplicate log, no server-side state.

## v0.1.1 — 2026-11-28

- Added `public/robots.txt`: staging blocks all crawlers with Content Signals `search=no, ai-input=no, ai-train=no`.
- Added `public/robots.public.example.txt`: launch-ready policy allowing search and AI input, disallowing AI training.
- Added `public/llms.txt`: LLM-readable event summary with links to the programme, tickets, poster and gallery.
- Added `public/sitemap.xml` with canonical URLs.
- README now records the three-step public-launch flip.

## v0.1.0 — 2026-11-28

- GitHub Pages staging deploy at `https://andiekobbietks.github.io/AFJCardiff-Movement-as-Memory/`, built from `main` by `.github/workflows/deploy-pages.yml`.
- Staging `noindex, nofollow` in `index.html`; remove before public launch on 3 December 2026.
- Relative asset paths for project-page subpath hosting; GitHub Pages cache version bumped to v2.
- High-resolution English event poster (1122×1402) on the poster wall.
