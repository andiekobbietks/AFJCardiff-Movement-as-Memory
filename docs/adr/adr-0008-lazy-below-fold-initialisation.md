# ADR 0008 — Initialise below-fold sections on approach

- Status: Accepted (2026-11-28)
- Supersedes: ADR 0004's claim that splitting startup work into separate tasks was sufficient.

## Context

ADR 0004 recorded 100 performance from four local preview runs. Two full runs
against the deployed v0.1.6 GitHub Pages URL scored 96 and 90. The live runs had
TTFB between 150 ms and 655 ms, LCP up to 2.42 s and Total Blocking Time up to
189 ms, with one long task around 2.2 s. Local preview had TTFB 8–12 ms, so its
result did not transfer to the deployed host.

The home route still initialised every section at startup: stats, track panels,
days, speakers, the poster wall and the capacity grid. Several of those sections
are thousands of pixels below the fold. The adinkra divider was also left behind
when CMS ordering moved sections.

## Decision

- Keep the visible hero canvas on a zero-delay task.
- Register one `IntersectionObserver` with a 400 px root margin for the six
  below-fold home sections and run each section's initialiser only when it
  approaches the viewport. Disconnect the observer on route change.
- Start the canvas animation loop only after `load` plus 1.5 s.
- Reinsert the adinkra divider before the passes section after CMS reordering,
  or append it when that section is disabled.

## Consequences

- Startup no longer parses and builds DOM for sections the visitor cannot see.
- Live performance remains sensitive to GitHub Pages TTFB; a 100 score is not
  guaranteed on every run until the deployed host is re-measured after this
  change.
- The divider follows the configured section order instead of staying at its
  original position.
