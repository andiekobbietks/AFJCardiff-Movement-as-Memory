# ADR 0001 — Publish through GitHub Pages Actions

- Status: Accepted (2026-11-28)
- Supersedes: Pages source set to `/docs`; the stalled Netlify deploy.

## Context

The site is a Vite multi-page build with a single-page home view. Netlify was the
original host but is stalled on operational credits, so it cannot be relied on for
a launch. GitHub Pages was configured to serve `/docs`, which does not contain the
built site; requests returned 404.

## Decision

Build and deploy to GitHub Pages with a workflow
(`.github/workflows/deploy-pages.yml`). Add `public/.nojekyll`, use relative asset
paths (`./manifest.json`, `./assets/...`, `./sw.js`, `./admin/`), and set the
manifest `start_url` to `"./"`.

The Pages API accepts `build_type: workflow` through `PUT`; `PATCH` returned 404.

## Consequences

- A push to `main` builds and publishes `dist/` automatically. The workflow has
  been green on every push since v0.1.0.
- Assets resolve at a project subpath (`/AFJCardiff-Movement-as-Memory/`) as well
  as at a custom domain.
- Known annotation only: the pinned actions target Node.js 20, now forced to run
  on Node.js 24 on GitHub runners. No functional failure observed.
