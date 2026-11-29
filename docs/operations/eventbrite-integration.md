# Eventbrite integration feasibility and implementation boundary

**Status:** Technical assessment; implementation requires an Eventbrite application and organiser authorisation.
**Last reviewed:** 2026-11-29
**Event:** AFJ Cardiff, Movement as Memory, 5 December 2026

## Executive decision

Build an AFJ-branded operations console that works alongside Eventbrite. Eventbrite remains the source of truth for ticket sales, attendee records, refunds, cancellations and check-in state.

The current repository is a static GitHub Pages application. It cannot securely hold Eventbrite credentials or perform server-side OAuth. A backend service is required for OAuth, API access, webhook receipt, attendee lookup and reconciliation.

The public Eventbrite API documents attendee/order reads and attendee check-in webhooks. The public API reference reviewed for this assessment does **not** document an attendee check-in write operation. Therefore, the first release must not claim that an AFJ scanner can itself check an attendee in to Eventbrite. Until Eventbrite confirms a supported write API or grants an approved integration capability, the Eventbrite Organizer app remains the check-in action surface. AFJ can mirror the resulting check-in state through webhooks and reconciliation.

Do not call undocumented/private Organizer endpoints or reverse-engineer the Organizer app.

## What the public documentation supports

| Capability | Public documentation evidence | AFJ integration position |
|---|---|---|
| OAuth authorisation | Server-side OAuth 2.0 flow is documented | Implement in backend only |
| Retrieve event details | Event retrieval endpoint documented | Supported |
| Retrieve ticket classes | Ticket class list endpoint documented | Supported |
| Retrieve orders | Event order list, attendee expansion and changed-since filtering documented | Supported with appropriate access |
| Retrieve attendees | Event attendee list and individual attendee retrieval documented | Supported with appropriate access |
| Retrieve ticket barcodes | Attendee barcode field documented; `event.orders:read` permission is specifically relevant | Test against AFJ's actual organiser account |
| Read refund/cancellation state | Attendee fields include `refunded` and `cancelled`; order refund endpoint is documented | Display from Eventbrite, do not infer from stale cache |
| Receive order changes/refunds | Order webhooks documented | Supported |
| Receive attendee check-in/check-out changes | Attendee `Check_in` and `Check_out` webhook actions documented | Supported as a read/synchronisation feed |
| Initiate Eventbrite check-in | No public attendee check-in write endpoint found in the API reference reviewed | **Unconfirmed / blocker**. Keep Organizer as the action surface |
| Offline AFJ check-in | Cannot be made globally authoritative across disconnected devices | Do not claim; use Eventbrite's supported door procedure |

## Target architecture

1. **AFJ public site:** remains static on GitHub Pages. It contains no API key, OAuth secret, Eventbrite token or attendee export.
2. **AFJ staff identity:** separate from Eventbrite identity. Staff roles are checked by the backend. A volunteer does not need their own Eventbrite account for ordinary AFJ CMS work.
3. **Eventbrite connection:** one AFJ-owned organiser authorisation through server-side OAuth. Tokens and refresh/re-authorisation state remain in backend secrets/storage.
4. **Integration adapter:** a provider-neutral interface around Eventbrite operations so the backend can move between managed hosting and AFJ-controlled infrastructure without changing the browser contract.
5. **Private data store:** stores only the minimum attendee/barcode/status data required for check-in operations, protected by access controls and retention rules. Never put attendee data or barcodes in `public/data/cms-config.json`, static HTML, Git history or a public build.
6. **Webhook inbox:** accepts Eventbrite POST notifications at an unpublished/private URL. Treat the webhook payload as a notification, not as the complete source of truth. Validate the `api_url` host and expected resource path, retrieve the referenced resource using the stored Eventbrite token, verify it belongs to the configured event, and process idempotently.
7. **Reconciliation:** periodically retrieve changed orders/attendees using Eventbrite's `changed_since` pagination so missed or exhausted webhook deliveries do not leave the AFJ mirror stale.
8. **Door scanner:** decodes Eventbrite QR/barcodes in the browser and submits the raw decoded value to the backend over HTTPS. It must never accept a barcode because it merely looks numeric or resembles an Eventbrite URL.
9. **Check-in action:** until Eventbrite confirms a supported API write, the AFJ interface can show the verified attendee and latest Eventbrite check-in state, but staff complete the check-in in Eventbrite Organizer. The next attendee check-in webhook/reconciliation updates the AFJ console.

## Webhook handling requirements

Eventbrite documents webhooks for Event, Order, Attendee, Organizer, Ticket Class and Venue objects. Attendee actions include Check_in and Check_out; order actions include Place, Update and Refund.

Eventbrite documents retrying failed webhook deliveries every ten minutes, for up to ten additional attempts. A 2xx response is treated as success. A 410 response can automatically unsubscribe the endpoint. Therefore:

- Persist or enqueue a notification before returning 2xx.
- Make processing idempotent; duplicate webhook deliveries must not duplicate records or audit events.
- Do not return 410 for recoverable application errors.
- Monitor failed deliveries and provide a reconciliation job.
- Use an unlisted/private endpoint URL, strict request size limits and rate limiting.
- Do not trust a user-supplied `api_url`; allow only the expected Eventbrite API host and known resource paths to prevent SSRF.
- Fetch the referenced Eventbrite resource and verify the configured event ID before updating the local mirror.
- Keep a minimal audit trail of event type, resource ID, received time, processing result and actor where applicable. Avoid logging bearer tokens, full barcodes or unnecessary attendee PII.

## Scanner safety rules

The scanner must fail closed:

- If the backend is unavailable, show **Unable to verify** and direct staff to Eventbrite Organizer.
- If Eventbrite reports a refunded, cancelled, invalid or already checked-in ticket, do not offer entry.
- A format match, localStorage entry, demo CMS pass or stale cached attendee is not proof of a valid ticket.
- A local scan log must be labelled as local telemetry, not Eventbrite check-in state.
- Do not show a successful Eventbrite check-in until that state is confirmed by Eventbrite.
- Do not fall back from a failed live verification request to local/demo/format checks.

## Required configuration and access

Before live integration can be exercised, AFJ must provide the following through secure provider dashboards, not in a chat message or source file:

- An Eventbrite API application key and client secret, with the application approved by Eventbrite.
- A registered HTTPS OAuth redirect URI.
- An AFJ organiser account owner/admin to authorise the application.
- The Eventbrite event ID and the correct organiser/organisation context.
- Confirmation that the authorisation can read event orders and attendee barcode data (including the documented `event.orders:read` permission).
- A backend deployment target and secret store.
- A webhook endpoint registered for order and attendee updates, including check-in/check-out events.

Eventbrite's API key guidance says an application key is created through Account Settings / API Keys and an approval email is sent when the key is approved. Do not assume approval is instantaneous.

## Verification plan

The integration is not production-ready until all of these are exercised against an Eventbrite test event or an approved controlled event:

- OAuth authorisation, callback state validation, token storage, expiry/re-authorisation and revocation.
- Event, ticket-class, order and attendee pagination.
- Barcode visibility for the AFJ organiser's actual permission set.
- Valid, refunded, cancelled, transferred/reissued, duplicate and already checked-in tickets.
- Attendee Check_in and Check_out webhook delivery, duplicate delivery and delayed delivery.
- Webhook outage, 410 protection, retry exhaustion, reconciliation and recovery.
- Two scanners observing the same attendee while Eventbrite is the check-in authority.
- API rate limits, 401/403/404/429/5xx responses and timeouts.
- No attendee PII or secrets in public assets, Git history, browser localStorage or logs.
- Staff role separation, auditability and account offboarding.

## Documentation references

- [Eventbrite API v3 reference](https://www.eventbrite.com/platform/new/api)
- [Eventbrite App OAuth flow](https://www.eventbrite.com/platform/docs/app-oauth-flow)
- [Working with Event Orders](https://www.eventbrite.com/platform/docs/orders)
- [Using Webhooks](https://www.eventbrite.co.uk/platform/docs/webhooks)
- [Eventbrite API key approval guidance](https://www.eventbrite.com/help/en-us/articles/849962/generate-an-api-key/)
- [Eventbrite Organizer check-in guidance](https://www.eventbrite.com/help/en-hk/articles/741083/how-to-check-in-attendees-at-the-event-with-eventbrite-organizer/)

## Go-live boundary

The AFJ console may be described as **Eventbrite-connected** only after OAuth, read access, webhook processing and reconciliation pass against AFJ's actual Eventbrite account. It may be described as performing **Eventbrite check-in** only after Eventbrite confirms and AFJ successfully tests a supported write operation. Until then, Eventbrite Organizer remains the authoritative check-in tool.
