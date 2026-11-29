# Responsive visual audit

This audit captures the AFJ site using Playwright on Chromium and WebKit at nine explicitly named viewport profiles:

- iPhone SE-sized compact phone: 375 × 667
- standard iPhone-sized phone: 390 × 844
- large iPhone-sized phone: 430 × 932
- compact Android-sized phone: 360 × 800
- large Android-sized phone: 412 × 915
- tablet portrait: 768 × 1024
- tablet landscape: 1024 × 768
- laptop: 1440 × 900
- wide desktop: 1920 × 1080

It visits Home, Schedule, Collective, Programme, Venue, Tickets and Badge Maker. Each run captures viewport WebP evidence at quality 100 and checks for horizontal overflow. Home also receives full-page captures on a standard phone and laptop.

## Run locally

```bash
npm ci
npm install --no-save --package-lock=false @playwright/test
npx playwright install chromium webkit
npx playwright test --config=playwright.visual.config.mjs
```

Open `playwright-report/index.html` for the test report. Captures and traces are written under `test-results/`.

## Interpretation

These are browser-engine and viewport emulations, not photographs from physical handsets. Chromium and WebKit provide useful independent rendering coverage; WebKit on Linux is not a claim of testing on physical iOS Safari. Device profiles model viewport, touch and pixel ratio; they do not reproduce every OEM browser, OS font rasterizer, notch, safe-area inset or hardware performance characteristic.

The audit uses free, locally executed Playwright tooling. It uploads reports only as short-lived GitHub Actions artifacts (30-day retention); no third-party visual testing service is required.

The generated WebP files are evidence, not approved visual baselines. Do not automatically replace screenshots in the README or accept visual changes from CI. Review the report first, then intentionally promote selected captures to the documentation gallery in a separate change.

This is deliberately additive and reversible: remove the workflow, config, test and this document to roll back. It does not alter the production bundle, runtime dependencies, existing tutorial videos or audio.
