# Architecture decision records

These records cover the AFJ Cardiff "Movement as Memory" site in
`AFJCardiff-Movement-as-Memory`. `presenter-sdk` is a separate, private repo and is
only mentioned where a decision affects it.

| ADR | Title | Status | Supersedes |
|---|---|---|---|
| [0001](adr-0001-github-pages-actions.md) | Publish through GitHub Pages Actions | Accepted | `/docs` Pages source and the stalled Netlify deploy |
| [0002](adr-0002-staging-hidden-until-launch.md) | Staging stays invisible until 3 Dec 2026 | Accepted | Sharing a public staging URL without crawler controls |
| [0003](adr-0003-door-side-scanner-no-backend.md) | QR scanner is a door-side fallback, not an authority | Accepted | Treating scanner verdicts as ticket validation |
| [0004](adr-0004-performance-budget-static-site.md) | Lighthouse 100 on the static build | Accepted | Google Fonts stylesheet and runtime CMS fetch on the critical path |
| [0005](adr-0005-presenter-sdk-private.md) | Presenter SDK stays private, no npm publish | Accepted | Any implicit plan to publish `productTsPresenterSdk` |
| [0006](adr-0006-font-display-optional.md) | Use `font-display: optional` for the self-hosted font | Accepted | `font-display: swap` in ADR 0004 |
| [0007](adr-0007-lazy-jsqr.md) | Load jsQR only when the scanner needs it | Accepted | Eager jsQR import in the page head |
| [0008](adr-0008-lazy-below-fold-initialisation.md) | Initialise below-fold sections on approach | Accepted | ADR 0004's startup-splitting decision |
| [0009](adr-0009-defer-footer-render.md) | Render the footer on scroll approach | Accepted | ADR 0004's startup footer rendering |
| [0010](adr-0010-click-timed-gallery-narration.md) | Click-timed narration for the gallery videos | Accepted | Truncated audio and fixed-length clips with no action link |
An ADR is not changed in place. If a decision changes, write a new numbered record
that names the one it supersedes.
