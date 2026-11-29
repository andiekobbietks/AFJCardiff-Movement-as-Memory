# ADR 0004 — Eventbrite-connected operations console

- Status: Proposed; implementation is gated on Eventbrite application approval and endpoint verification.
- Date: 2026-11-29
- Supersedes: the static-only future direction in ADR 0003, but not its safety warning for the current deployment.

## Context

The current AFJ site is a static GitHub Pages application. Its scanner decodes QR/barcodes but cannot securely access Eventbrite, synchronise attendees across devices or authoritatively record Eventbrite check-ins. The Eventbrite API documents server-side OAuth, event/order/attendee reads and attendee Check_in / Check_out webhooks. The public API reference reviewed does not document an attendee check-in write operation.

## Decision

Evolve the site into an AFJ-branded operations console alongside Eventbrite, not a replacement ticketing/payment platform.

- Keep Eventbrite as the source of truth for sales, ticket/attendee state, refunds, cancellations and check-ins.
- Keep the public site static and free of secrets and attendee PII.
- Add a private backend for OAuth, API access, webhook receipt, attendee lookup, reconciliation and staff-authorised operations.
- Keep AFJ staff identity and roles separate from Eventbrite account identity.
- Use Eventbrite webhooks for order and attendee changes, including check-in/check-out, and reconcile with changed-since API reads.
- Until Eventbrite confirms a supported check-in write API and it passes controlled tests, staff complete check-in in Eventbrite Organizer. AFJ mirrors the confirmed result.
- Fail closed when live verification is unavailable. Never accept a QR code solely because its payload resembles an Eventbrite barcode or URL.
- Do not use undocumented/private Organizer endpoints.

## Consequences

- A backend and private data store are required; GitHub Pages alone is insufficient.
- Eventbrite API application approval, organiser OAuth consent, correct event/order read permissions and a webhook endpoint are prerequisites.
- Webhook processing must be idempotent, resource-verified, monitored and backed by reconciliation.
- The console can provide live attendee/ticket status and reports once authorised, but full Organizer check-in parity is not promised by the public API documentation.
- The deployment backend remains a replaceable adapter. Hosting choice (managed or AFJ-controlled) is a separate decision and must not change the browser-facing API contract.

## Acceptance gates

1. Approved Eventbrite app and successful server-side OAuth.
2. Verified access to AFJ event, ticket classes, orders, attendees and barcode data.
3. Working attendee check-in/check-out webhook ingestion and reconciliation.
4. Controlled tests for refunds, cancellations, duplicates, revocations, outages and token expiry.
5. Written confirmation of a supported Eventbrite check-in write operation before AFJ advertises or enables direct check-in.
