# ADR 0004 — Lighthouse 100 on the static build

- Status: Accepted (2026-11-28)
- Supersedes: Google Fonts stylesheet and runtime CMS fetch on the critical path.

## Context

The first production Lighthouse run scored 87 performance, with LCP 3.44 s and
CLS 0.117. Diagnosis showed a render-blocking Google Fonts stylesheet, an LCP
text element waiting on a CMS fetch and a reveal animation, and a footer shift
caused by images without intrinsic size.

## Decision

- Self-host two Inter Tight woff2 subsets and preload them; remove the Google
  Fonts stylesheet.
- Inline the CMS config snapshot in `index.html` so first paint does not wait on
  `cms-config.json`. Keep a live-file fetch as a fallback for editors who change
  the JSON without rebuilding.
- Do not animate the hero copy; paint it in the first frame.
- Split below-the-fold canvas, poster-wall and stats work into separate tasks.
- Give the official poster and crest images intrinsic `width`/`height`.

## Consequences

- Four full CLI runs on the production build scored 100 performance, 100
  accessibility, 100 best practices and 100 agentic browsing. SEO stays 66
  because staging `noindex` is intentional (ADR 0002).
- Representative metrics: FCP and LCP ~1.13 s, CLS 0, TBT 44–74 ms.
- Still open: 37 KiB of unused JS in `index.html`; INP has not been measured.
- The 100 score was measured on local preview only. Live GitHub Pages runs scored
  96 and 90; see ADR 0008.
