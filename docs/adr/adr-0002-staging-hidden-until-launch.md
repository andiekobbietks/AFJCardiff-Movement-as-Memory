# ADR 0002 — Staging stays invisible until 3 Dec 2026

- Status: Accepted (2026-11-28)
- Supersedes: sharing a public staging URL without crawler controls.

## Context

The staging URL is
`https://andiekobbietks.github.io/AFJCardiff-Movement-as-Memory/` and must be
usable for private team review without appearing in search or being used as
training input. Cloudflare AI Crawl Control cannot help: it needs a domain
proxied through Cloudflare, and `*.github.io` is not.

## Decision

- `<meta name="robots" content="noindex, nofollow">` in `index.html`, with a
  `STAGING ONLY` comment marking the line to remove at launch.
- `public/robots.txt` disallows all crawlers and carries Content Signals
  `search=no, ai-input=no, ai-train=no`.
- `public/robots.public.example.txt` holds the launch policy
  (`search=yes, ai-input=yes, ai-train=no`, sitemap reference). Launch is one file
  rename plus removal of the `noindex` meta.
- `public/llms.txt` lists eight official links; `public/sitemap.xml` lists the
  public routes.

## Consequences

- Lighthouse SEO scores 66 on staging. `is-crawlable` is the only failing SEO
  audit. Launch-state SEO has not been measured.
- Share the URL in private team chat only until 3 Dec 2026. That date is a
  decision, not a measured property of the site.
