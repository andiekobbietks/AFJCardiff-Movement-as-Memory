# Changelog

## v0.2.0 — 2026-11-28

- Replaced the audio track in all 23 gallery WebMs. The old mux kept each source video's short audio and cut narration early; the worst clip lost 9.28 s.
- Video streams were copied unchanged. Gallery markup, filenames and screenshot voice-overs were not touched.
- Verified 23/23 clips: audio matches its MP3 within 0.02 s, video/audio gap 0.00–0.01 s, vp8+opus retained.
- Added [`docs/NARRATION-REFERENCE.md`](docs/NARRATION-REFERENCE.md) with the root cause, rebuild recipe, SDK voice probe, measured loudness and the source narration for all 32 clips.

## v0.1.9 — 2026-11-28

- Render the footer only when it approaches the viewport, removing its layout work from startup (ADR 0009).
- Added ADR 0009 and corrected the README with all eight live v0.1.8 Lighthouse results.
- Four of five local production runs scored 100 performance.
- Five live Pages runs scored 99, 100, 100, 99 and 97. CLS was 0 on all five; one TBT spike of 190 ms remains.

## v0.1.8 — 2026-11-28

- Load jsQR on demand for the door-side scanner instead of on every page load (ADR 0007).
- Initialise below-fold home sections only when an `IntersectionObserver` brings them within 400 px of the viewport (ADR 0008).
- Keep the adinkra divider before the passes section after CMS-driven reordering.
- Corrected the Lighthouse record: deployed v0.1.7 scored 95, 100 and 98 in three live runs; local preview is not a substitute for the Pages host.
- Added ADR 0007 and ADR 0008; ADR 0004 now points forward to ADR 0008 instead of being edited with later decisions.
- Four of five final local production runs scored 100 performance.

## v0.1.7 — 2026-11-28

- Corrected the Lighthouse report: the 100 score was measured on local preview; deployed v0.1.6 scored 96 and 90 in two live runs.
- Changed `font-display` from `swap` to `optional` to stop late font arrival shifting the footer (ADR 0006).
- Added `loading="lazy"` to the below-fold crest and poster images.
- Staggered below-fold initialisation and delayed the hero canvas animation until 1.5 s after load. Local TBT improved, but a live run still measured 189 ms.
- Added a root `/gallery.html` redirect so the URL published in the README resolves to `/docs/gallery.html`.
- Five consecutive local production Lighthouse runs scored 100 performance.

## v0.1.6 — 2026-11-28

- Self-hosted and preloaded Inter Tight woff2 subsets, removing the render-blocking Google Fonts stylesheet.
- Inlined the CMS config snapshot in `index.html` and kept a live-file fallback; the fetch no longer blocks first paint.
- Removed the hero reveal animation and split below-the-fold canvas/poster/stats work into separate tasks.
- Added intrinsic dimensions to the poster and crest images, eliminating CLS.
- Local production preview scored 100 in four runs. Later live Pages runs exposed font-swap CLS and startup TBT, so this claim did not hold on the deployed host. SEO remains 66 because staging `noindex` is intentional.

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
