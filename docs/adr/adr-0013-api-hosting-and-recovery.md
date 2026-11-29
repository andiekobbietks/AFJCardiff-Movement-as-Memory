# ADR 0013 — Deploy the API portably with tested recovery

- Status: Proposed
- Date: 2026-11-29

## Context

AFJ wants to avoid accidental dependence on a single managed identity or hosting provider. Elestio BYOVM is a candidate, but an operator-managed VM introduces patching, backup, monitoring and incident-response responsibilities. Moving providers without tested restore is not resilience.

## Decision

Package the API as a stateless container and PostgreSQL as a separately managed stateful service. Keep database credentials, Eventbrite credentials, OIDC configuration and HMAC keys in runtime secret injection. Keep migrations and infrastructure/deployment configuration versioned. Never commit real secrets or production attendee data.

The database must not be publicly reachable. Require TLS at ingress, restrictive CORS, health checks, resource limits, security updates, encrypted off-host backups and a documented restore procedure. Run restore drills and record measured recovery time and data-loss window before claiming RTO/RPO.

The first deployment may use Elestio BYOVM only if AFJ accepts responsibility for VM hardening, OS/database patching, monitoring, backup storage, restore drills and incident response. A managed PostgreSQL option is preferred if it materially reduces operational risk without locking the application into provider-specific APIs.

## Consequences

- Hosting remains a deployment decision; the API contract and container must not depend on a specific provider.
- Single-VM deployment is a single point of failure and must not be described as highly available.
- DNS, TLS, backups, restore and monitoring require external configuration and evidence before production sign-off.
