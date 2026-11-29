# Event content change workflow

## Hosting constraint

The public site is deployed to GitHub Pages. GitHub Pages serves static files; it does not provide Netlify Identity or Netlify Git Gateway. The previous admin page loaded the Netlify Identity widget while the deployment used GitHub Pages, so its login flow could not work as configured.

Do not put a GitHub personal access token, OAuth client secret, or attendee data in browser code or public repository files. A working browser CMS would require a separately operated and secured authentication/OAuth integration, with an explicit owner and maintenance plan.

## Current supported workflow

1. Edit `public/data/cms-config.json` in a feature branch using GitHub's editor or a local checkout.
2. Keep changes limited to approved public event information. Never add attendee names, ticket identifiers, contact lists, credentials, or private operational notes.
3. Open a pull request and request review from the event owner.
4. Validate JSON and review the rendered changes before merging.
5. Merge to `main`; GitHub Actions builds and deploys the static site.

The `/admin/` page links to the content file and explains this process. It intentionally does not load Sveltia CMS or Netlify Identity until a real authentication backend has been provisioned and tested.

## Ticketing boundary

Eventbrite remains the system of record for ticket inventory and entry. Ticket tier counts displayed on the website are editorial display data, not a live inventory feed. The in-page scanner is a non-authoritative fallback only, as recorded in [ADR 0003](../adr/adr-0003-door-side-scanner-no-backend.md).
