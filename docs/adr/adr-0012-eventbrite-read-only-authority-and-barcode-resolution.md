# ADR 0012 — Eventbrite remains ticket authority; resolve barcodes from attendee reads

- Status: Proposed
- Date: 2026-11-29
- Supersedes: the assumption in ADR 0003 that the static CMS registry can be used as a ticket-validity source once a URL is configured.

## Context

Eventbrite's public API reference documents paginated attendee listing by event and attendee barcode fields. Barcode values can be null when ticket delivery/permissions do not expose them; the documentation states the barcode is visible to users with `event.orders:read`. The reviewed public reference does not document a query-by-barcode endpoint or an attendee check-in write endpoint.

## Decision

Do not invent a barcode lookup endpoint. The adapter retrieves the configured event's attendee pages using an authorised Eventbrite token, checks that each page belongs to the configured event, and builds a private, short-lived lookup projection keyed by a server-side HMAC of the barcode. A scan is matched against that projection only when its sync freshness is within the explicitly configured operational threshold and the adapter has verified the required permission.

Before returning a positive verification, the service must refresh or otherwise confirm current attendee status from Eventbrite within the supported API limits. If a current authoritative check cannot be established, return `verification_unavailable`, never a cached positive. This may mean an extra paginated read or that the scanner cannot offer fast offline-style verification. Do not assume the API supports lookup by barcode.

Eventbrite remains authoritative for ticket issue, refund, cancellation and check-in. AFJ does not write check-in state through undocumented endpoints. Staff complete check-in in Eventbrite Organizer; webhooks and reconciliation update AFJ's read model.

## Consequences

- Actual barcode visibility and rate limits must be tested with AFJ's organiser account before go-live.
- A 220-attendee event is small enough to evaluate a fresh paginated attendee read, but latency and rate-limit behaviour must be measured, not assumed.
- Transfers, reissues, refund, cancellation and duplicate check-in cases require controlled tests.
- If Eventbrite cannot expose a barcode or sufficiently fresh attendee state, the scanner must direct staff to Organizer.
