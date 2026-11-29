# Door check-in operating procedure

## System of record

**Eventbrite Organizer is the entry authority.** Use the official Eventbrite Organizer app/device to look up and check in each attendee. Follow the organiser's Eventbrite account procedures for refunds, cancellations, ticket transfers and duplicate scans.

## Website scanner boundary

The in-page scanner is a secondary tally and troubleshooting aid only. It is served from a static website and has no configured verification endpoint. Its local browser storage cannot synchronise check-ins with other devices. A result labelled valid can be a local/demo/format match and is not proof of payment, ticket validity, refund state or transfer status.

The scanner now displays this warning in its dialog. Do not admit someone solely because the website scanner displays a positive result.

## Website capacity display

The ticket capacity graphic is generated from manually maintained content in `public/data/cms-config.json`. It is not connected to Eventbrite inventory and can become stale. The page now labels it as a snapshot and directs visitors to Eventbrite for current availability.

## Before doors open

- Confirm the correct event and organiser account in Eventbrite Organizer.
- Ensure each door device is signed in and can reach the Eventbrite service.
- Agree who handles exceptions, refunds, transfers and duplicate scans.
- Keep the Eventbrite check-in device charged and have an organiser-controlled fallback device.
- Do not export, email, or store attendee lists outside approved organiser systems.
- Treat the website scanner's CSV as a non-authoritative local tally, not the attendee register.
