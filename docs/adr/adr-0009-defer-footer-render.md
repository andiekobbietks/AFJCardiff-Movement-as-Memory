# ADR 0009 — Render the footer on scroll approach

- Status: Accepted (2026-11-28)
- Supersedes: ADR 0004's startup rendering of all chrome, including the footer.

## Context

`initChrome()` filled the footer with a bitmap logo, four data-driven columns and
a 96-cell staircase SVG on every page load. The footer sits more than 4,000 px
below the fold on mobile, so that work happened before the visitor could see it.
A deployed Lighthouse run recorded CLS 0.117 attributed to `footer#site-footer`,
and the footer's layout work contributed to variable Total Blocking Time.

## Decision

Move the footer markup into `renderFooter()`. On init, attach passive `scroll`
and `resize` listeners that call it once the footer top comes within 800 px of
the viewport bottom, then remove the listeners. The footer stays empty during
first paint and fills in before it becomes visible.

## Consequences

- Footer layout no longer competes with hero paint or counts toward startup TBT.
- The footer has no content until the visitor scrolls near it; a fast jump to the
  page bottom still renders it before it is seen.
- The footer renders on every route because the listener is installed once in
  `init()`, not per route mount.
