# Changelog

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
