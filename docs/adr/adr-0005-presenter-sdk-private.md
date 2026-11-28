# ADR 0005 — Presenter SDK stays private, no npm publish

- Status: Accepted (2026-11-28)
- Supersedes: any implicit plan to publish `productTsPresenterSdk`.

## Context

`productTsPresenterSdk` lives in a separate private repo, `presenter-sdk`. It is
not part of the AFJ Cardiff event site and has not been reviewed for public
release. Publishing it would create an external API that would then need
versioning and support.

## Decision

Keep `productTsPresenterSdk` private. Do not publish to npm, and do not make the
repo public, without an explicit go-ahead. The AFJ site remains a consumer-facing
static build with no SDK dependency.

## Consequences

- No package name, version or public changelog is committed for the SDK.
- An open-core split, if wanted later, needs its own ADR that supersedes this one.
- The wrong flyer still present in `presenter-sdk/assets/afj-poster.png` is left
  alone until the user decides what to put there.
