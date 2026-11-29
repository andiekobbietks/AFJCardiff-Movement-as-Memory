# ADR 0011 — Minimise attendee data and define retention before sync

- Status: Proposed
- Date: 2026-11-29

## Context

Eventbrite attendee objects can contain names, email addresses, addresses, answers and ticket barcodes. The AFJ door workflow does not require copying every field into a second database or exposing a full attendee list to every volunteer.

## Decision

Store only the minimum fields needed for ticket matching and door operations: Eventbrite event/attendee/order/ticket-class identifiers, a minimal display name, ticket class label, refund/cancellation/check-in state, barcode match digest, source changed timestamp and sync metadata. Do not persist attendee address, phone, answers, payment details or full order payload unless a separately approved use case and retention basis exists.

Normalise barcode input and store only a keyed HMAC digest for lookup; keep the HMAC key in runtime secret storage. Never log raw barcodes, OAuth tokens or attendee PII. Apply role-based access, bounded webhook payload retention, explicit data deletion jobs and encrypted off-host backups. Door staff cannot bulk export attendee data.

AFJ must document its controller/processor roles, lawful basis, privacy notice, hosting region, subprocessors, retention period and data-subject request process before importing live attendee records. The retention period is an operational/legal decision for AFJ, not invented by the implementation.

## Consequences

- The database schema and logs are deliberately narrower than Eventbrite's full attendee schema.
- A keyed digest can be rotated only with a planned re-index from the authoritative Eventbrite data.
- Live sync remains blocked until AFJ approves the privacy and retention schedule.
