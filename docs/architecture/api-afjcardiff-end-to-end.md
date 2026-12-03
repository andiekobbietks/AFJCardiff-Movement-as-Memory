# api.afjcardiff.com — end-to-end service design

- Status: target architecture / implementation specification
- Date: 2026-11-29
- Public client: existing AFJ Cardiff static Vite site on GitHub Pages
- API origin (planned): https://api.afjcardiff.com
- Event: Movement as Memory, 5 December 2026

## 1. Purpose and authority

This service is the private application backend for AFJ staff operations. It is not a replacement for Eventbrite checkout or Eventbrite Organizer.

**Authority boundaries**
- Eventbrite is authoritative for orders, ticket issuance, attendee identity, refunds, cancellations, transfers/reissues and check-in state.
- AFJ identity is authoritative only for access to the AFJ operations console and its roles.
- The AFJ database is a protected operational read model, webhook inbox and audit store. It is not allowed to silently override Eventbrite.
- The browser is an untrusted client. It never receives Eventbrite client secrets, access/refresh tokens, database credentials or bulk attendee exports.
- Until Eventbrite confirms and AFJ tests a supported check-in write API, the final check-in action happens in Eventbrite Organizer. AFJ displays/mirrors the confirmed result.

## 2. Logical architecture

```text
AFJ public site (GitHub Pages)
  ├── public event information / ticket purchase link → Eventbrite checkout
  └── staff operations UI (authenticated)
          │ HTTPS + short-lived AFJ session
          ▼
https://api.afjcardiff.com  [AFJ API]
  ├── Identity & RBAC ─────── AFJ identity provider
  ├── Ticket service ──────── Eventbrite adapter (OAuth/API)
  ├── Webhook receiver ───── Eventbrite → durable inbox → worker
  ├── Reconciliation worker ─ Eventbrite changed-since reads
  ├── Audit service
  └── PostgreSQL (private network; encrypted backups)
          │
          ├── secret manager / deployment secrets
          ├── monitoring + alerting
          └── backup + restore target

Eventbrite Organizer remains the check-in action surface until a supported
write API is explicitly confirmed and tested.
```

The webhook receiver must be publicly reachable over HTTPS for Eventbrite delivery. “Private backend” means protected data, authenticated staff routes, server-side secrets and restricted database access; it does not mean that every endpoint can be placed behind a VPN. Only the minimum webhook ingress and health endpoints are public.

## 3. Recommended first deployment

Use one small TypeScript/Node.js API service and PostgreSQL. Keep the browser contract and database migrations portable. Do not deploy both a separate Supabase stack and a second custom backend for the first release.

Two viable hosting profiles:
1. **Managed-first:** managed PostgreSQL and identity, with the API deployed as a small service. Lowest operational burden.
2. **AFJ-controlled VM:** API and PostgreSQL on an AFJ-controlled Elestio BYOVM/VM, with private database binding, firewall, automated encrypted off-host backups and documented restore. This offers control but makes patching, monitoring and recovery AFJ responsibilities.

Keep the application container stateless. PostgreSQL is not exposed publicly. Store secrets in the host's secret facility/environment injection, never in Git, frontend build variables or CMS JSON. The API must be movable to another host from a versioned container build, migrations and environment-variable inventory.

Do not create DNS records until the host, TLS termination and health check are selected. At launch, point `api.afjcardiff.com` to the chosen HTTPS ingress and verify certificate renewal and CORS.

## 4. Identity and staff roles

AFJ staff login is separate from Eventbrite OAuth.

- Use individual named staff identities. A shared mailbox such as `marketing@afjcardiff.com` may receive invitations or notifications but should not become a shared login.
- Roles: `owner`, `admin`, `door_staff`, `read_only`.
- `owner`: connection setup, staff administration, retention and export approvals.
- `admin`: event operations, staff assignment and reports.
- `door_staff`: minimum attendee lookup/verification view; no bulk export, integration secrets or staff administration.
- `read_only`: reports with PII minimised.
- Deny by default; check permissions on every API request, not only by hiding UI controls.
- Require MFA for owner/admin accounts where the identity provider supports it. Revoke access promptly when a volunteer leaves.
- Keep an immutable actor, action, target ID and timestamp audit record for privileged operations. Never log passwords, tokens or full QR/barcode values.

A staff member does not need their own Eventbrite account merely to use AFJ's staff console. An AFJ organiser owner authorises the Eventbrite integration once; the backend uses that organiser grant for approved reads.

## 5. Eventbrite connection lifecycle

1. Owner starts OAuth from the authenticated AFJ console.
2. API creates a cryptographically random, single-use, expiring `state` value and redirects to Eventbrite.
3. Callback validates state, exchanges the code server-side and stores tokens encrypted in the deployment secret store or dedicated encrypted credential store.
4. API fetches the configured event and validates organiser/event context and required read permissions.
5. Owner sees connection status and last successful sync, not token contents.
6. Token expiry/revocation produces a degraded status and re-authorisation prompt. Do not fall back to demo data.
7. Disconnect revokes/deletes credentials where supported, stops sync and records the action.

Never accept an event ID, organiser ID or Eventbrite API URL from an unauthorised browser as a trust anchor. Configure the event ID server-side after owner verification.

## 6. Ticket verification flow

1. Door staff signs in and opens the scanner. The camera decoder runs in the browser.
2. Browser sends the decoded QR/barcode value over HTTPS to `POST /v1/tickets/verify`; it does not store the value in localStorage or analytics.
3. API authenticates the staff member, checks the `door_staff` permission and applies rate limits.
4. Eventbrite adapter resolves the code against the configured event using authorised API reads. If barcode lookup is unavailable under the organiser's actual permission set, verification is unavailable; do not guess from barcode shape.
5. API checks current refund/cancel/attendee/check-in state. A stale local mirror alone cannot approve entry.
6. Response is one of `valid_not_checked_in`, `already_checked_in`, `refunded`, `cancelled`, `invalid`, or `verification_unavailable`.
7. For `valid_not_checked_in`, show the attendee/ticket details permitted to door staff and explicitly instruct staff to complete the check-in in Eventbrite Organizer.
8. AFJ receives the subsequent attendee check-in webhook or reconciliation result and updates its mirror.
9. If Eventbrite or the API is unavailable, fail closed: show “Unable to verify — use Eventbrite Organizer / organiser fallback procedure”. Do not accept a cached or demo record.

The scanner must not call a local “check in” endpoint that marks the person admitted while Eventbrite remains unchecked. If a future approved write capability is proven, add it as a separately versioned operation with idempotency, concurrency controls and an explicit acceptance gate.

## 7. Webhook and reconciliation flow

- Public ingress: `POST /v1/webhooks/eventbrite`. It is the only business endpoint intentionally unauthenticated by AFJ staff session.
- Validate payload shape and size. Do not trust arbitrary `api_url` values: enforce HTTPS, the documented Eventbrite API host and expected resource path; block redirects to other hosts and private IP ranges.
- Treat the webhook as a notification. Fetch the referenced resource with the stored Eventbrite token and confirm it belongs to the configured organiser/event.
- Persist the raw minimum necessary notification metadata to a durable inbox with a unique deduplication key before returning 2xx. Do not persist full attendee payloads unnecessarily.
- A worker processes inbox records idempotently, updates the attendee/order projection and appends a minimal audit event.
- Do not return 410 for recoverable failures. Return a retryable failure when persistence itself fails; alert on repeated failures.
- Reconciliation periodically requests changed orders/attendees from Eventbrite, paginates, and repairs missed webhook updates. Record sync cursor/time and last successful run.
- Dead-letter exhausted events for operator review; replay must be safe and idempotent.

Do not assume Eventbrite signs webhook requests unless its current documentation and the AFJ app configuration explicitly establish a verifiable signature scheme. Resource re-fetch and event/organiser validation are mandatory regardless.

## 8. Data model (minimum viable)

| Entity | Purpose | Sensitive fields / controls |
|---|---|---|
| staff_users | provider subject, display name, status | no password storage; identity provider owns credentials |
| staff_roles | user-to-role assignment | owner-only writes; audit all changes |
| event_config | fixed Eventbrite event/organiser identifiers | owner-managed; never browser-authoritative |
| attendee_projection | Eventbrite attendee ID, order ID, ticket class, minimal display fields, status, checked-in state, updated time | encrypted storage, row-level service access, retention limit |
| barcode_lookup | keyed HMAC of normalised barcode for matching, not plaintext | secret HMAC key; no barcode in logs or exports |
| webhook_inbox | event/action/resource ID, received time, dedupe key, processing state | minimal payload; bounded retention |
| sync_runs | cursor, start/end, counts, result | operational metadata |
| audit_events | actor, action, target ID, outcome, timestamp | append-only permissions; no secrets/barcodes |
| integration_credentials | encrypted OAuth credentials or secret references | secret manager; never ordinary application logs |

Use stable Eventbrite IDs as external identifiers. Add migrations, indexes for attendee/order lookup, unique constraints for deduplication and explicit retention/deletion jobs. Avoid copying attendee addresses, phone numbers or unnecessary profile data.

## 9. API contract

The initial contract is in [api-openapi.yaml](./api-openapi.yaml). Main routes:

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health/live` | public, minimal | process liveness only |
| GET | `/health/ready` | public, minimal | readiness without leaking dependency detail |
| GET | `/v1/me` | staff | identity and effective roles |
| GET | `/v1/connection/eventbrite` | owner/admin | connection status, event label, sync freshness |
| GET | `/v1/events/current` | staff | configured event summary |
| POST | `/v1/tickets/verify` | door_staff+ | live ticket verification; never commits check-in |
| GET | `/v1/sync/status` | admin+ | last sync and backlog counts |
| POST | `/v1/webhooks/eventbrite` | Eventbrite ingress | durable notification receipt |
| POST | `/v1/admin/sync` | owner/admin | request a rate-limited reconciliation run |
| POST | `/v1/admin/eventbrite/connect` | owner | begin OAuth |
| GET | `/v1/oauth/eventbrite/callback` | OAuth state | complete OAuth |

All staff routes require a validated session/JWT with issuer, audience, expiry and signature checks. Apply role checks server-side. Use restrictive CORS for the exact AFJ site origin(s), CSRF protection for cookie sessions, secure cookies, TLS, request-size limits and rate limiting. Do not use wildcard CORS with credentials.

## 10. Failure modes and operator fallback

| Failure | API behaviour | Door/operator action |
|---|---|---|
| API unreachable | scanner shows unavailable; no local pass | use Eventbrite Organizer |
| Eventbrite 401/403 | mark integration degraded; no approval | owner re-authorises/checks permissions |
| Eventbrite 429/5xx/timeout | bounded retry for background work; live scan unavailable | use Organizer / venue contingency |
| webhook duplicate | deduplicate; return success after durable receipt | none |
| webhook lost/delayed | reconciliation repairs mirror | use Organizer for current state |
| database unavailable | readiness fails; no verification | Organizer fallback |
| staff identity provider outage | no new staff session | pre-agreed authorised Organizer access |
| host/VM loss | restore to alternate host from infrastructure config and backups | Eventbrite Organizer remains operational |

A single VM/provider is still a potential outage point. Portability is not high availability. Resilience requires off-host encrypted backups, restore drills, a tested alternate deployment procedure, DNS/TLS recovery notes, monitoring and an Eventbrite-only door fallback.

## 11. Security, privacy and operational controls

- HTTPS everywhere; HSTS after domain/TLS validation.
- PostgreSQL reachable only from API/worker private network.
- Secrets injected at runtime and rotated; no secrets in GitHub Actions logs or frontend `VITE_*` variables.
- Dependency and container scanning; pinned/controlled releases; least-privilege deployment identity.
- Validate and normalise input; parameterised SQL; output encoding; secure headers.
- Rate limit login, verification and webhook ingress separately.
- Keep PII out of application logs, error traces, analytics, CSV exports and browser storage.
- No bulk attendee export for door_staff. Exports require explicit admin permission and audit.
- Define retention and deletion with AFJ as data controller; document processor/subprocessor and hosting region.
- Back up encrypted PostgreSQL off-host; test restore and point-in-time recovery if supported.
- Alert on API health, OAuth failure, webhook backlog, sync age, database storage and backup failure.
- Provide incident runbook, owner contacts and manual door procedure.

## 12. Delivery sequence and acceptance gates

**Phase 0 — prerequisites**
- Confirm AFJ domain/DNS control and hosting target.
- Obtain Eventbrite app approval, organiser authorisation, event ID and actual barcode read permission.
- Confirm privacy notice, lawful basis, retention and staff access list.

**Phase 1 — foundation**
- API container, health endpoints, configuration validation, PostgreSQL migrations, structured redacted logs, CI tests.
- Domain, TLS, restrictive CORS, secret injection, backups and monitoring.

**Phase 2 — identity**
- Individual staff identities, MFA for privileged roles, RBAC tests, invitation/offboarding and audit.

**Phase 3 — Eventbrite read integration**
- OAuth state/PKCE where supported by Eventbrite's flow, token lifecycle, event/ticket/order/attendee pagination, barcode resolution and rate-limit handling.
- Controlled tests with AFJ organiser permissions.

**Phase 4 — operational sync**
- Webhook durable inbox, idempotent worker, resource verification, reconciliation, dead-letter/replay and observability.

**Phase 5 — scanner**
- Replace all demo/local acceptance paths with authenticated live API verification.
- Cross-device tests, concurrency, duplicate/refund/cancel/transfer tests, unavailable-state UI and Organizer fallback drill.

**Go-live acceptance:** automated unit/integration/contract/security tests pass; staging integration passes against an approved controlled Eventbrite event; two-device tests prove no false acceptance; backup restore is demonstrated; webhook outage/replay and reconciliation are exercised; AFJ owner signs off staff roles, privacy/retention and door runbook.

**Explicitly not claimed yet:** api.afjcardiff.com exists; DNS/TLS is configured; a backend is deployed; OAuth is approved; AFJ attendee data is synced; direct Eventbrite check-in is supported; production readiness is achieved. Each requires evidence from deployment and controlled tests.
