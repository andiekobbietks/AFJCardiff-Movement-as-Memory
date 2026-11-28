# ADR 0006 — Use `font-display: optional` for the self-hosted font

- Status: Accepted (2026-11-28)
- Supersedes: the `font-display: swap` choice recorded in ADR 0004.

## Context

Live Lighthouse runs on GitHub Pages showed CLS between 0 and 0.175 even though
local preview runs showed 0. The `cls-culprits-insight` named the footer and both
self-hosted Inter Tight woff2 files as the cause: `swap` replaced the fallback
font after first paint, changing text metrics and shifting the footer.

## Decision

Use `font-display: optional` for both preloaded woff2 subsets. Keep the preloads:
when the font arrives before first paint it is used, and when it does not, the
fallback stays for that navigation instead of swapping and shifting layout.

## Consequences

- Late font arrival no longer causes a layout shift.
- On a cold, slow connection the first paint can use the fallback font; the
  Inter Tight face appears on later navigations from cache.
- This is a stability trade-off, not a claim that the web font always renders.
