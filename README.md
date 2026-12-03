# AFJ Cardiff — Movement as Memory

> In celebration of its 5th Anniversary, **AFJ Cardiff** presents the exclusive premiere of **"Movement as Memory"** — an original documentary on Afro dance beyond the trends — plus panel talk, food & drinks, live performances, and a fashion show at **Dance House | Tŷ Dawns, Wales Millennium Centre, Cardiff**.

- **Date:** Saturday 5 December 2026
- **Doors:** 16:45 · **Programme:** 17:30–20:30 (GMT)
- **Venue:** Dance House | Tŷ Dawns, Wales Millennium Centre, Pierhead St, Cardiff CF10 4PH
- **Tickets:** Early Bird £15 · General Admission £20 (via Eventbrite, organiser: AFJ Cardiff)
- **Capacity:** 220

---

## What this repo is

A single-page, zero-backend event site plus an on-the-door **QR ticket scanner** and a reviewed GitHub pull-request workflow for editing event, programme, speakers and ticket display data. It is a Vite MPA (multi-page app) built from the Google AI Studio template, shipped as one self-contained `index.html` (all CSS and JS inlined) with a Vite dev server and a static build output.

Architecture decisions and the practices they replace are recorded in [`docs/adr/`](docs/adr/).

The Eventbrite-connected operations design, public API capability assessment and check-in limitations are documented in [`docs/operations/eventbrite-integration.md`](docs/operations/eventbrite-integration.md).

## Hosting

The `/admin/` route is an editing guide, not a live CMS login. GitHub Pages does not provide Netlify Identity or Git Gateway; do not configure a public static page with a private GitHub token. Content changes are proposed through GitHub branches and pull requests, then deployed after review.

- **Staging (link-only):** https://andiekobbietks.github.io/AFJCardiff-Movement-as-Memory/
- Every push to `main` builds `dist/` and deploys it through `.github/workflows/deploy-pages.yml`. GitHub Pages source is set to **GitHub Actions**, not `/docs`.
- The staging page carries `<meta name="robots" content="noindex, nofollow">` in `index.html`. It keeps the page out of Google, but anyone with the URL can still open it — share only in the private team chat.
- Crawler policy: `public/robots.txt` blocks all crawlers and sends Content Signals `search=no, ai-input=no, ai-train=no`. `public/llms.txt` is an LLM-readable summary of the event, ready for launch. Cloudflare AI Crawl Control is not used: it needs a domain proxied through Cloudflare, and this site is on `*.github.io`.
- **Public launch (3 Dec 2026):** (1) delete the `STAGING ONLY` comment and the `noindex` meta tag from `index.html`; (2) replace `public/robots.txt` with the contents of `public/robots.public.example.txt` (`search=yes, ai-input=yes, ai-train=no`); (3) push to `main`.
- `robots.txt` and Content Signals express preferences — they do not technically block scrapers that ignore them. Enforcing a block requires edge rules (Cloudflare AI Crawl Control / WAF) on a proxied domain.
- Netlify is not used: production deploys there are paused on operational credits.

## Features

- **8-section landing page** — hero particle canvas, about, in-numbers countdown, four programme pillars, three-act programme, evening highlights, official poster wall, ticket capacity grid.
- **Six routed views** — Home, Schedule, Collective (speakers), Programme (talks), Venue, Tickets + Badge maker.
- **Agenda builder** — add sessions to a personal agenda, clash detection, localStorage persistence.
- **Capacity grid** — 220-cell SVG grid visualising sold vs. available places, with keyboard navigation and tooltips.
- **QR ticket scanner** — camera (BarcodeDetector + jsQR fallback), image upload, manual entry; verification against CMS pass registry + AFJ/Eventbrite formats; duplicate-scan detection; haptics, audio cues, CSV export, daily scan summary.
- **Agenda reminders** — browser notifications + in-app banner, configurable lead time and note.
- **Badge maker** — draw a 16×16 movement emblem in the poster palette and download as SVG.
- **Motion system** — respects `prefers-reduced-motion`, user toggle, pixel-wipe route transitions, pointer trail.
- **Content editing:** `/admin/` explains the reviewed GitHub pull-request workflow. A browser CMS is intentionally not enabled on GitHub Pages because Netlify Identity/Git Gateway are not configured.
- **Accessibility** — semantic landmarks, focus-visible outlines, keyboard navigation on grids/maps, reduced-motion support, ARIA live regions.

## Tech stack

| Layer | Choice |
|---|---|
| Bundler | Vite 8 (MPA mode, `appType: 'mpa'`) |
| Language | TypeScript (type-check only, `tsc --noEmit`) |
| Runtime | Vanilla JS (no framework) in a single `index.html` |
| QR decode | `jsqr` + native `BarcodeDetector` |
| Content management | Reviewed GitHub pull requests against `public/data/cms-config.json`; no browser CMS backend is deployed |
| Fonts | Inter Tight (Google Fonts) |
| Package manager | npm (bun.lock also present) |

Dependencies: `@google/genai`, `jsqr`, `vite`. Dev: `typescript`, `@types/node`.

## Getting started

```bash
git clone https://github.com/andiekobbietks/AFJCardiff-Movement-as-Memory.git
cd AFJCardiff-Movement-as-Memory
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build        # outputs to dist/
npm run preview      # preview the build
npm run lint         # tsc --noEmit
```

> The `predev`/`prebuild` scripts guard `node_modules/.bin`; on Windows (cmd/PowerShell) the `[ -d ... ]` test is a no-op failure but `npm install` still runs and is harmless.

## Project structure

```
.
├── index.html              # The whole app: styles + data + logic (single file)
├── index.css               # (empty — styles live in index.html)
├── metadata.json           # AI Studio project metadata
├── package.json
├── tsconfig.json
├── vite.config.ts          # MPA discovery, importmap sync, static asset copy
├── public/
│   ├── admin/              # Sveltia CMS entry + config
│   ├── assets/aistudio/    # Banner/poster images
│   ├── data/               # cms-config.json (runtime-hydrated)
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # PWA service worker (offline cache)
│   └── favicon.ico         # Favicon
└── docs/
    ├── screenshots/       # User-journey screenshots (this README)
    ├── videos/            # Interaction-pattern WebMs with TTS audio (this README)
    ├── audio/             # TTS narration MP3s (edge-tts, en-GB Sonia)
    └── gallery.html       # Playable gallery (Plyr, GitHub Pages)
```

## Routes

Hash-based routing (`#/...`):

| Route | View |
|---|---|
| `#/` | Home — 8 sections |
| `#/schedule` | Full programme timeline (filterable by day/track) |
| `#/speakers` | Collective — five pillars, portraits, hover swap |
| `#/speakers/:id` | Speaker detail |
| `#/talks` | Programme table — search, sort, expandable rows |
| `#/talks/:id` | Talk detail (deep-linked row) |
| `#/venue` | Interactive floor plan + access info |
| `#/tickets` | Ticket tiers, capacity grid, FAQ, QR scanner dialog |
| `#/badge` | Badge maker |

## User journeys (screenshots)

Each journey is collapsible. Screenshots are viewport captures (1440×900) of the running dev build.

<details>
<summary><strong>1. Home — hero, about, numbers, pillars, programme, poster wall, tickets</strong></summary>

![Home](docs/screenshots/home.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/home.mp3" controls></audio>

The hero particle canvas cycles through three glyphs (AFJ05 / 05/12 / 17:30). Below: about, in-numbers countdown to doors, four programme pillars, three-act programme, evening highlights, official poster with Eventbrite QR, and the 220-cell capacity grid with "Book tickets" CTA.

</details>

<details>
<summary><strong>2. Schedule — full programme timeline</strong></summary>

![Schedule](docs/screenshots/schedule.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/schedule.mp3" controls></audio>

Filterable by day (three acts) and track; toggle sessions into a personal agenda with clash detection. Agenda persists in localStorage and feeds the reminder engine.

</details>

<details>
<summary><strong>3. Collective (speakers) — five pillars</strong></summary>

![Collective](docs/screenshots/speakers.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/speakers.mp3" controls></audio>

Five speaker cards (AFJ Cardiff, documentary, panel, live performances, fashion & hospitality) with procedurally rendered 32×32 portrait canvases that assemble on scroll and invert on hover.

</details>

<details>
<summary><strong>4. Speaker detail</strong></summary>

![Speaker detail](docs/screenshots/speaker-detail.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/speaker-detail.mp3" controls></audio>

Deep-linked speaker view with bio, track, and full portrait.

</details>

<details>
<summary><strong>5. Programme (talks) — searchable, sortable table</strong></summary>

![Programme](docs/screenshots/talks.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/talks.mp3" controls></audio>

Search by title/pillar/keyword, filter by type and track, sort by column, expand any row for the full abstract and "add to agenda" action.

</details>

<details>
<summary><strong>6. Venue — interactive floor plan</strong></summary>

![Venue](docs/screenshots/venue.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/venue.mp3" controls></audio>

SVG floor plan of Dance House | Tŷ Dawns (Dance House, Runway Prep, Quiet lounge, Check-In, WMC Foyer). Hover/focus/click a space to inspect seating, level and access features. Getting-there and access lists below.

</details>

<details>
<summary><strong>7. Tickets — tiers, capacity grid, FAQ</strong></summary>

![Tickets](docs/screenshots/tickets.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/tickets.mp3" controls></audio>

Early Bird £15 and General Admission £20 steppers (max 4 each), live estimated total, 220-cell capacity grid that fills as places are reserved, "How to book (Eventbrite)" dialog, and the FAQ accordion.

</details>

<details>
<summary><strong>8. QR ticket scanner dialog</strong></summary>

![QR scanner](docs/screenshots/qr-scanner.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/qr-scanner.mp3" controls></audio>

Camera (BarcodeDetector + jsQR fallback), image upload, and manual/test-code tabs. Result box shows valid / already-checked-in / invalid with tier, holder, source. Includes volume slider, haptics toggle, scan history, CSV export, and daily scan summary by tier.

</details>

<details>
<summary><strong>9. Badge maker</strong></summary>

![Badge](docs/screenshots/badge.png)

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/badge.mp3" controls></audio>

Draw a 16×16 movement emblem in the poster palette, add a name, download as SVG keepsake.

</details>

## Responsive device coverage (automated)\n\nThe repository includes a reversible Playwright visual audit for Chromium and WebKit. It captures Home, Schedule, Collective, Programme, Venue, Tickets and Badge Maker at nine phone, tablet, laptop and desktop viewport profiles, checks horizontal overflow, and produces high-quality WebP evidence. The audit runs in GitHub Actions and publishes a 30-day report artifact; it does not alter the production bundle or replace the hand-recorded interaction tutorials. These are emulated browser profiles, not physical-device certification. See [the viewport matrix and run instructions](docs/visual-audit/README.md) and [the audit workflow](.github/workflows/responsive-visual-audit.yml).\n\n## Interaction patterns (video)

Short WebM captures of every key interaction, recorded from the dev build with a visible cursor (desktop) or touch ripples (mobile). Each is collapsible, with a step-by-step operating procedure. **All 23 WebMs now include synchronized TTS narration audio** (edge-tts, en-GB Sonia voice) muxed directly into the video.

### Home

<details>
<summary><strong>Hero canvas — cycle glyphs on click</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/hero-cycle.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/hero-cycle.mp3" controls></audio>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/hero-cycle.mp3" controls></audio>

**Goal:** Cycle the hero particle canvas through its three glyphs.
**Preconditions:** Home route loaded, motion on.
**Steps:** Click the hero canvas. Repeat. Each click advances AFJ05 → 05/12 → 17:30.
**Expected:** Particles morph to the next glyph with a 900 ms ease; caption updates.
**Notes:** With motion off, the canvas is static (no morph).

</details>

<details>
<summary><strong>Poster wall — press a tile to cycle colours</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/poster-wall.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/poster-wall.mp3" controls></audio>

**Goal:** Recolour a poster-wall tile.
**Preconditions:** Home route, poster section visible.
**Steps:** Click any tile in the interactive weave beside the official poster.
**Expected:** Tile colour cycles through the poster ramp; neighbours are unaffected.
**Notes:** Purely cosmetic; no state persisted.

</details>

<details>
<summary><strong>Capacity grid — fill animation + keyboard navigation</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/capacity-grid.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/capacity-grid.mp3" controls></audio>

**Goal:** Watch the 220-cell grid fill and navigate it by keyboard.
**Preconditions:** Home or Tickets route, grid in viewport.
**Steps:** Scroll so the grid is 30% visible; the reserved cells fill in batches of 6. Then focus the grid and press ArrowRight/ArrowDown.
**Expected:** Sold cells paint in their tier colour; focus ring moves; tooltip shows seat info.
**Notes:** With motion off, the grid paints instantly.

</details>

<details>
<summary><strong>Stats — count-up on scroll</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/stats-countup.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/stats-countup.mp3" controls></audio>

**Goal:** Trigger the animated count-up of the five stat glyphs.
**Preconditions:** Home route, stats row 50% visible, motion on.
**Steps:** Scroll to the in-numbers section.
**Expected:** Each stat counts from 0 to its value over ~1.2 s, staggered by index.
**Notes:** Does not re-run once shown.

</details>

<details>
<summary><strong>Motion toggle — on/off</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/motion-toggle.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/motion-toggle.mp3" controls></audio>

**Goal:** Toggle site-wide motion and persist the choice.
**Preconditions:** Any route.
**Steps:** Click the desktop motion button (or mobile). Click again to restore.
**Expected:** All animations pause/resume; preference saved to localStorage (`afj5.motion`); button label flips (Motion: on/off).
**Notes:** Respects `prefers-reduced-motion` on first load.

</details>

<details>
<summary><strong>Tooltip — hover hint</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/tooltip-demo.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/tooltip-demo.mp3" controls></audio>

**Goal:** Show the floating tooltip on hover.
**Preconditions:** Desktop pointer (fine pointer media query).
**Steps:** Hover a nav link or capacity cell.
**Expected:** Tooltip appears after 120 ms, positioned to avoid viewport edges.
**Notes:** Esc hides it.

</details>

### Schedule

<details>
<summary><strong>Schedule — day/track filters + view toggle</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/schedule-filters.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/schedule-filters.mp3" controls></audio>

**Goal:** Filter the programme by day and track and switch views.
**Preconditions:** Schedule route.
**Steps:** Click day tabs (Act 01/02/03), toggle track chips, click (Table) then (Timeline).
**Expected:** Session list re-filters instantly; view persists to localStorage (`afj5.filters`).
**Notes:** Agenda-only filter available via the agenda button.

</details>

<details>
<summary><strong>Schedule — add to agenda + reminders panel</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/schedule-agenda.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/schedule-agenda.mp3" controls></audio>

**Goal:** Toggle a session into the personal agenda and open the reminders panel.
**Preconditions:** Schedule route.
**Steps:** Click (Add to agenda) on a session; open the reminders panel; set lead time and note; close.
**Expected:** Agenda persists (`afj5.agenda`); clash detection flags overlapping sessions; reminders panel saves to `afj5.reminders`.
**Notes:** Reminders need browser notification permission.

</details>

### Collective (speakers)

<details>
<summary><strong>Speaker portrait — hover palette swap</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/speaker-hover.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/speaker-hover.mp3" controls></audio>

**Goal:** Invert a speaker portrait palette on hover.
**Preconditions:** Speakers route, motion on, hover-capable pointer.
**Steps:** Hover a speaker card; move away.
**Expected:** Portrait colours swap via a diagonal wave sweep (~360 ms); reverts on leave.
**Notes:** With motion off, swap is instant.

</details>

### Programme (talks)

<details>
<summary><strong>Talks — search, sort, type/track filters</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/talks-search-sort-filter.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/talks-search-sort-filter.mp3" controls></audio>

**Goal:** Search, filter and sort the programme table.
**Preconditions:** Talks route.
**Steps:** Type "panel" in search; clear; toggle a type chip; toggle a track chip; click a column header to sort; click again to reverse.
**Expected:** Rows filter live; sort indicator flips; count updates.
**Notes:** Search normalises diacritics.

</details>

<details>
<summary><strong>Talks — expand row + add to agenda</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/talks-expand-agenda.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/talks-expand-agenda.mp3" controls></audio>

**Goal:** Expand a talk row and add it to the agenda.
**Preconditions:** Talks route.
**Steps:** Click a talk title to expand; click (Add to agenda); click the title again to collapse.
**Expected:** Abstract + speakers shown; agenda state toggles and persists.
**Notes:** Deep-link via `#/talks/:id` scrolls to the row.

</details>

### Venue

<details>
<summary><strong>Venue plan — hover/click spaces</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/venue-plan.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/venue-plan.mp3" controls></audio>

**Goal:** Inspect a space on the floor plan.
**Preconditions:** Venue route.
**Steps:** Hover or click a space (or its room button); press Enter/Space on a focused space.
**Expected:** Selected space fills with its tier colour; details panel updates (name, level, seats, features).
**Notes:** Keyboard-accessible (Tab + Enter/Space).

</details>

### Tickets

<details>
<summary><strong>Tickets — quantity steppers + total + capacity keyboard</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/tickets-stepper.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/tickets-stepper.mp3" controls></audio>

**Goal:** Adjust ticket quantities and navigate the capacity grid.
**Preconditions:** Tickets route.
**Steps:** Click +/− steppers (max 4 per tier); watch estimated total and grid selection update; focus the grid and use arrow keys.
**Expected:** Total recomputes; selected overlay animates; capacity grid focus ring moves with tooltip.
**Notes:** Steppers disable at 0 or max.

</details>

<details>
<summary><strong>Tickets — "How to book" Eventbrite dialog</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/tickets-eventbrite-dialog.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/tickets-eventbrite-dialog.mp3" controls></audio>

**Goal:** Open the booking hand-off dialog.
**Preconditions:** At least one ticket selected.
**Steps:** Click (How to book (Eventbrite)).
**Expected:** Modal shows selected tiers/total and directs to Eventbrite (organiser: AFJ Cardiff) or email.
**Notes:** Button is disabled when quantity is 0.

</details>

<details>
<summary><strong>QR scanner — camera/upload/manual tabs</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/qr-scanner-tabs.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/qr-scanner-tabs.mp3" controls></audio>

**Goal:** Switch QR input methods.
**Preconditions:** Tickets route, scanner dialog open.
**Steps:** Click (Camera scan), (Upload QR image), (Manual / Test codes) tabs.
**Expected:** Corresponding panel shows; camera initialises (secure context required).
**Notes:** Camera needs HTTPS/localhost + permission.

</details>

<details>
<summary><strong>QR scanner — manual code verification</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/qr-scanner-manual.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/qr-scanner-manual.mp3" controls></audio>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/qr-scanner-manual.mp3" controls></audio>

**Goal:** Verify a ticket code manually.
**Preconditions:** Scanner dialog open, Manual tab active.
**Steps:** Enter `AFJ-EB-2026-001` → submit (valid). Then enter `AFJ-USED-2026-004` → submit (already checked in).
**Expected:** Result box shows tier, holder, source and status; audio cue + haptic (valid); daily summary increments.
**Notes:** Also accepts Eventbrite URLs, barcodes, JSON payloads.

</details>

<details>
<summary><strong>QR scanner — volume and haptics settings</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/qr-scanner-settings.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/qr-scanner-settings.mp3" controls></audio>

**Goal:** Adjust scan audio volume and haptics.
**Preconditions:** Scanner dialog open.
**Steps:** Drag/arrow the volume slider; toggle (Haptics: on/off).
**Expected:** Volume label updates; haptic note reflects state; settings persist to localStorage.
**Notes:** Haptics require `navigator.vibrate` support.

</details>

### Reminders & navigation

<details>
<summary><strong>Reminder panel — configure lead time and note</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/reminder-panel.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/reminder-panel.mp3" controls></audio>

**Goal:** Configure agenda reminder lead time and note.
**Preconditions:** Schedule route.
**Steps:** Open reminders panel; set minutes (1–180); type a note; close.
**Expected:** Settings persist (`afj5.reminders`); armed sessions list updates.
**Notes:** Requires notification permission for OS-level alerts.

</details>

<details>
<summary><strong>Top button — scroll to top</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/top-button.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/top-button.mp3" controls></audio>

**Goal:** Scroll back to the top.
**Preconditions:** Any long page, scrolled down.
**Steps:** Click the (Top) button (appears after one viewport of scroll).
**Expected:** Smooth scroll to top (or instant if motion off).
**Notes:** Button surface colour adapts to the section in view.

</details>

### Badge maker

<details>
<summary><strong>Badge — draw, name, preview</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/badge-draw.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/badge-draw.mp3" controls></audio>

**Goal:** Draw an emblem and set a name.
**Preconditions:** Badge route.
**Steps:** Pick a palette colour; click cells on the 16×16 grid; type a name in the input.
**Expected:** Grid updates; preview reflects changes; downloadable as SVG.
**Notes:** Grid persists to localStorage (`afj5.badge`).

</details>

### Mobile (touch)

<details>
<summary><strong>Mobile menu — touch open/close</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/mobile-menu-touch.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/mobile-menu-touch.mp3" controls></audio>

**Goal:** Open and close the mobile menu by touch.
**Preconditions:** Mobile viewport (≤767 px).
**Steps:** Tap the hamburger; tap close (or a link).
**Expected:** Pixel-wipe plays; menu opens/closes; focus moves to close button.
**Notes:** Body scroll locked while open.

</details>

<details>
<summary><strong>Mobile tickets — touch steppers and QR scanner</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/mobile-tickets-touch.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/mobile-tickets-touch.mp3" controls></audio>

**Goal:** Adjust quantities and open the scanner on touch.
**Preconditions:** Mobile viewport, Tickets route.
**Steps:** Tap + twice; tap (Scan ticket QR).
**Expected:** Quantity and total update; scanner dialog opens with touch-friendly tabs.
**Notes:** Steppers are 44 px minimum touch targets.

</details>

<details>
<summary><strong>Mobile schedule — touch day switch and scroll</strong></summary>

<video src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/videos/mobile-schedule-touch.webm" controls width="100%"></video>

**Narration (TTS, en-GB Sonia):** <audio src="https://raw.githubusercontent.com/andiekobbietks/AFJCardiff-Movement-as-Memory/main/docs/audio/mobile-schedule-touch.mp3" controls></audio>

**Goal:** Switch days and scroll the programme on touch.
**Preconditions:** Mobile viewport, Schedule route.
**Steps:** Tap Act 02 tab; scroll down and back up.
**Expected:** Session list updates; scroll is smooth (motion on).
**Notes:** Agenda toggle available per session.

</details>

## Ticketing & capacity

- **Early Bird** — £15, 80 allocation, 64 sold (16 left).
- **General Admission** — £20, 140 allocation, 98 sold (42 left).
- Capacity 220 total; `DATA.meta.capacity` drives the grid.
- Official checkout happens on Eventbrite (organiser: AFJ Cardiff); this site previews tiers and links out. The "How to book" dialog generates an Eventbrite hand-off message.

## QR scanner: what it does and what it can't

**Short version:** this is a door-side fallback and demo. Eventbrite (organiser: AFJ Cardiff) is the system of record for who paid and who entered; the Eventbrite Organizer app is the authoritative check-in tool on 5 Dec.

### What it is

A code checker built into the Tickets view. It reads a ticket with the phone camera (`BarcodeDetector`, or `jsQR` as fallback), from an uploaded QR image, or from a typed code. It returns one of three verdicts — valid, already checked in, invalid — and records accepted scans in that browser. It can export those records as CSV. It has no server and no Eventbrite account.

### What it is for

- Backup at the door if the Organizer app or mobile signal is unavailable: any phone with this page open can still read a QR and keep a tally.
- A local count by tier (Early Bird / General Admission / Collective Guest / Eventbrite Pass) for the organiser's CSV handover.
- A demo of the entry flow for reviewers.

### How it decides a verdict, in order

1. **External API, only if configured.** If `scanner.verifyEndpoint` in `public/data/cms-config.json` is set, the code is POSTed there as `{ code, raw, event }` and that service's `status` is used. This is the only step that can consult an external system. The field is **empty as shipped**, so this step never runs.
2. **Repeat scan on this device.** The code is checked against `afj5.checkins` in this browser's `localStorage`. A match returns "already checked in".
3. **Sample pass registry.** Four codes in `cms-config.json` are checked: `AFJ-EB-2026-001`, `AFJ-GA-2026-002`, `AFJ-VIP-2026-003`, `AFJ-USED-2026-004`. They carry demo names and statuses; they are not real ticket holders.
4. **Shape check.** If nothing matched, the code is accepted when it starts with `AFJ-`, `EB-`, `EVT-` or `WMC-`, looks like an Eventbrite URL, is a 10–24 digit barcode, or is a JSON payload. Nothing in this step asks Eventbrite whether the ticket was sold or used.

### What that means at the door

| Scan | Result you see | What it actually proves |
|---|---|---|
| Real, unused Eventbrite QR | Valid | The code has a recognised shape. Confirm in the Organizer app before admitting. |
| Typed `AFJ-ANYTHING-123` | Valid | Only that it starts with `AFJ-`. No sale, payment or identity check happened. |
| Same code twice on one phone | Already checked in | That this browser saw it before. |
| Same code on two different phones | Valid on both | Nothing is shared between devices. |
| Wrong shape, not in the sample registry | Invalid | Only that it failed the shape check. |

Accepted scans feed a per-device daily summary (unique tickets, by tier), capped at 50 records, and can be exported as CSV. Clearing site data or switching browser removes them — export first.

### How to make it authoritative

Set `scanner.verifyEndpoint` to a backend that settles each code against Eventbrite and returns `{ status: "valid" | "checked_in" | "invalid", tier, holder }`. Once that endpoint exists, step 1 runs and its answer takes precedence over the local checks. Until then: **use Eventbrite Organizer as the entry authority and treat this scanner as a secondary tally.**

## Content management

The `/admin/` route is an editing guide, not a live CMS login. GitHub Pages is static hosting and does not provide Netlify Identity or Git Gateway. Do not configure a public static page with a private GitHub token.

Edit approved public event information in `public/data/cms-config.json` on a feature branch, open a pull request, review the rendered changes, and merge only after validation. Keep attendee names, ticket identifiers, contact lists, credentials and private operational notes out of public files.

A browser CMS remains disabled until a separately operated and secured OAuth integration has been provisioned and tested. The current supported editing process is documented in [the content change workflow](docs/content-change-workflow.md).

## Configuration

`.env.example`:

```
GEMINI_API_KEY=
```

The `@google/genai` dependency is present but the shipped app does not call it; the key is a template leftover. The scanner's optional verification endpoint is set in the CMS (`scanner.verifyEndpoint`) or in the in-app settings dialog.

## Accessibility & motion

- `prefers-reduced-motion: reduce` disables animations and instant-renders.
- User motion toggle persisted to `localStorage` (`afj5.motion`).
- Focus-visible 3px outlines; keyboard navigation on capacity grid and venue plan; ARIA live regions for countdown and scan results.
- Reduced-motion also pauses haptics/audio cues appropriately.

## Browser support

Modern evergreen browsers. Camera scanning requires a secure context (HTTPS or localhost) and `getUserMedia`. `BarcodeDetector` is used where available, falling back to `jsQR`. Audio cues use Web Audio; haptics use `navigator.vibrate` where supported.

## PWA & compatibility

### PWA status: ready (installable)
- `public/manifest.json` — name, short_name, icons, theme colour, standalone display.
- `public/sw.js` — service worker with offline precache + network-first fetch.
- Registered in `index.html` on load; favicon provided (`public/favicon.ico`).
- Installable to home screen on Android Chrome and iOS Safari (iOS 16.4+).

### Lighthouse audit (13.6.0, 2026-11-28)

Full CLI runs with mobile emulation, simulated slow 4G and 4× CPU slowdown. Lighthouse 13.6.0.

**Final local preview:** 4 of 5 runs scored **100 performance**; the fifth scored 98 (TBT 167 ms). Representative report: `afj-lighthouse-lazyfooter4.json` in the audit workspace.

| Category | Score |
|---|---|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 66 |
| Agentic Browsing | 100 |

Representative metrics:

| Metric | Value |
|---|---|
| First Contentful Paint | ~1.11 s |
| Largest Contentful Paint | ~1.11 s |
| Cumulative Layout Shift | 0 |
| Total Blocking Time | 58–83 ms on the 100 runs |
| Speed Index | ~1.11 s |
| Time to Interactive | ~1.47 s |

**Deployed-host results, not 100 on every run:** v0.1.6 scored 96 and 90. The 90 run had CLS 0.175: `cls-culprits-insight` named the footer and both self-hosted fonts, because `font-display: swap` replaced the fallback after first paint. The 96 run had TBT 159 ms and LCP 2.42 s. After the v0.1.7 fixes, three live runs scored 95, 100 and 98: LCP 2.35 s / 1.25 s / 2.20 s, TBT 189 / 74 / 37 ms, CLS 0 / 0 / 0.058. Eight runs against v0.1.8 scored 99, 100, 95, 95, 100, 98, 97 and 100; TBT ranged 65–239 ms and one run had CLS 0.117 from the footer. After ADR 0009, five runs against v0.1.9 scored 99, 100, 100, 99 and 97: CLS was 0 on all five, TBT 42–190 ms (one spike), LCP 1.25–2.00 s. GitHub Pages TTFB ranged from 43 ms to 655 ms; local preview was 8–12 ms. The 100 is reachable on the deployed URL but is not yet repeatable on demand.

**Why SEO is 66:** `is-crawlable` is the only failing SEO audit. It fails because the staging page carries `<meta name="robots" content="noindex, nofollow">`, which is intended until public launch on 3 Dec. Launch-state SEO was not measured.

**What changed to reach 100 locally:**
- Self-hosted the two Inter Tight woff2 subsets and preloaded them; removed the render-blocking Google Fonts stylesheet.
- Changed `font-display` from `swap` to `optional` so a late font load cannot shift the footer (ADR 0006).
- Inlined the CMS config snapshot into `index.html` so first paint no longer waits on `cms-config.json`; the live file is still fetched as a fallback for editors who change it without a rebuild.
- Removed the reveal animation from the hero copy so the LCP text paints in the first frame.
- Initialise below-fold sections only as they approach the viewport, render the footer on scroll approach (ADR 0009), delay the canvas animation loop until 1.5 s after load, and keep the adinkra divider in its configured position after CMS reordering.
- Loaded jsQR on demand for the scanner instead of on every page load (ADR 0007).
- Added intrinsic dimensions to the official poster and crest images; added `loading="lazy"` to both.
- Earlier fixes: `/favicon.ico` 404 → favicon added; `label-content-name-mismatch` on 4 track-panel buttons → removed `aria-label`.

**Remaining opportunities (non-blocking):** 37 KiB of unused JS in `index.html`. INP was not measured — Total Blocking Time and max potential FID are proxies, not INP. Earlier dev-server (`:3000`) runs scored 65 and 69; Vite's HMR client inflates those results.

### UK mobile adoption (StatCounter, Oct 2026)
- **iOS 50.1% / Android 49.9%** of UK mobile web traffic.
- **Apple 50.1%**, Samsung 33.8% (vendor share). Motorola 4.1%, Xiaomi 3.6%, Google 3.4%.
- 91% of UK adults (16+) use a smartphone; 20% of online adults are smartphone-only.
- Average 4 h 30 min/day online, 77% on smartphone.

### Tested viewports (cursor on desktop, touch ripples on mobile)
- Desktop: 1440×900 (cursor-driven).
- Mobile: 390×844 (touch-driven, matches iPhone 14/15 viewport).
- All 23 interaction videos recorded in both modes where relevant (mobile-menu-touch, mobile-tickets-touch, mobile-schedule-touch).

### Compatibility notes
- **iOS Safari:** Web Speech API not supported (read-aloud falls back to no-op); `BarcodeDetector` not supported (jsQR fallback used); camera scanning works (iOS 11+); service worker + manifest supported (iOS 16.4+ for install).
- **Android Chrome:** full PWA support, Web Speech API works, BarcodeDetector supported.
- **Edge/Chrome/Firefox (desktop):** full support for all features.

### Google tooling used
- **Lighthouse 13.6.0** (Google) — performance, accessibility, best-practices, SEO audit via CLI (`npx lighthouse`).
- **PageSpeed Insights** (web.dev) — recommended for production URL testing.

## Gallery (GitHub Pages)

A playable gallery of all 23 interaction videos (with TTS narration) and 9 screenshot explainers, powered by [Plyr](https://github.com/sampotts/plyr) (29.8k ⭐, MIT, CDN — no build step).

- **Live:** https://andiekobbietks.github.io/AFJCardiff-Movement-as-Memory/gallery.html — root URL redirects to the built file at `/docs/gallery.html`
- **Source:** `docs/gallery.html`; root redirect from `public/gallery.html`
- **Narration:** [`docs/NARRATION-REFERENCE.md`](docs/NARRATION-REFERENCE.md) records the source text and purpose of all 32 clips, plus the audio fix applied in v0.2.0.
- Uses Plyr via CDN for audio/video playback. Works locally (open the file) or on GitHub Pages.

No license file present in the repository; all rights reserved by AFJ Cardiff unless stated otherwise. Contact `afjcardiff@gmail.com` for press, partnerships, or accessibility requests.

---

_Screenshots captured from the dev build (`npm run dev`, port 3000) on 2026-11-28._

## AFJ operations API architecture

The end-to-end target design for the planned `api.afjcardiff.com` service, including identity, Eventbrite OAuth, QR verification, webhook processing, reconciliation, data model, security, failure handling and deployment gates, is documented in [`docs/architecture/api-afjcardiff-end-to-end.md`](docs/architecture/api-afjcardiff-end-to-end.md). The machine-readable API contract is [`docs/architecture/api-openapi.yaml`](docs/architecture/api-openapi.yaml). These are specifications, not evidence that the API hostname or backend has been deployed.
