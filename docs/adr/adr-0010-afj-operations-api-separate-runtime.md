# ADR 0010 — Run the AFJ operations API as a separate service

- Status: Proposed
- Date: 2026-11-29
- Supersedes: ADR 0003 only for the future authenticated operations service; its static-site safety boundary remains in force.

## Context

The public site is a static Vite application deployed to GitHub Pages. It cannot safely hold Eventbrite credentials, perform confidential OAuth token exchange, or provide a trusted central database. Mixing a long-running API runtime into the static build would create deployment coupling and risk publishing secrets or attendee data.

## Decision

Keep the public website static. Implement the operations API as a separately built, separately deployed service with its own runtime, database migrations, health checks, release process and secret configuration. The browser contract is HTTPS at `api.afjcardiff.com`; the hostname is a planned origin, not yet provisioned.

The API is a modular monolith initially, not a fleet of microservices. Keep clear internal modules for identity/authorisation, Eventbrite integration, ticket verification, webhook ingestion, reconciliation and audit. Use a portable container image and PostgreSQL. Do not expose the database publicly.

The only intentionally unauthenticated business route is the Eventbrite webhook ingress. It must validate and fetch the referenced Eventbrite resource before changing state. All staff operations require server-side authentication and role checks.

## Consequences

- API deployment and static website deployment can be released independently.
- GitHub Pages remains useful if the API host is unavailable; door staff use Eventbrite Organizer.
- A separate API host, database, TLS, monitoring, backups and operational ownership are required.
- Portability does not provide high availability. A single VM remains a single point of failure.
- No production-readiness claim is valid until deployment, live integration and restore tests pass.
