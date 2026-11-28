# ADR 0003 — QR scanner is a door-side fallback, not an authority

- Status: Accepted (2026-11-28)
- Supersedes: treating a scanner verdict as ticket validation.

## Context

The site is static with no backend service. Eventbrite Organizer on the door
device is the entry authority. The in-page scanner is useful for a walkthrough
and as a fallback when the Organizer app is unavailable, but it cannot check a
ticket against Eventbrite: `scanner.verifyEndpoint` is empty in
`public/data/cms-config.json`, so there is no validation service to call.

## Decision

Keep the scanner as a demo/fallback. Its verdict order is:

1. External API, only if `verifyEndpoint` is configured.
2. Local `afj5.checkins` duplicate check.
3. CMS `passes` registry from `cms-config.json`.
4. Shape check: `AFJ-`/`EB-`/`EVT-`/`WMC-` prefixes, Eventbrite URL, 10–24 digit
   barcode, or JSON.

Document the limits in the README with a plain-language results table. To make
the scanner authoritative, provide a verification endpoint and set
`scanner.verifyEndpoint` in the CMS config.

## Consequences

- A "valid" result from steps 2–4 is a format or local-state check, not proof of
  a paid ticket.
- No server component is added to this repo. Eventbrite Organizer remains the
  decision-maker at the door.
