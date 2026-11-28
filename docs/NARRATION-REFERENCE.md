# Narration reference — AFJ Cardiff gallery

Verified 2026-11-28. This is a local working-tree change on top of commit `6a8a01a`.
Nothing from this document or the audio rebuild has been pushed to GitHub.

## 1. What was wrong

Every video in `docs/videos/` played only the **first few seconds** of its narration.
The full narration existed in `docs/audio/<name>.mp3`; the WebM carried a truncated copy.

Measured with ffmpeg stream-duration and decoded PCM comparison:

| Clip | Video | Old audio in WebM | Full MP3 | Cut off |
|---|---:|---:|---:|---:|
| hero-cycle | 19.44 s | 10.16 s | 19.44 s | 9.28 s |
| capacity-grid | 13.76 s | 7.84 s | 13.75 s | 5.92 s |
| stats-countup | 11.32 s | 5.72 s | 11.33 s | 5.61 s |
| tickets-stepper | 13.71 s | 8.40 s | 13.70 s | 5.31 s |

For four sampled clips the amplitude envelope of the WebM audio correlated `1.000`
with the first N seconds of the MP3. That is a prefix, not a fade or a codec problem.

Root cause, from `C:\Users\Admin\AppData\Local\Temp\opencode\ttsall.py` line 47:
the original mux used `-i video.webm -i audio.mp3 -c:v copy -c:a libopus -shortest`
with **no explicit `-map`**. ffmpeg auto-selected the pre-existing short audio track
inside the source WebM, and `-shortest` ended the output at that track's duration.

## 2. What changed

All 23 WebMs in `docs/videos/` were remuxed locally:

- video stream copied (`-c:v copy`), no re-encode, no visual change;
- audio stream explicitly mapped from the matching MP3 (`-map 1:a:0`, `-map 0:v:0`);
- re-encoded to Opus 96 kbps / 48 kHz;
- originals backed up to
  `C:\Users\Admin\AppData\Local\Temp\opencode\audio-fix-staging\originals\`.

The gallery was **not** edited. `docs/gallery.html` still references the same 23 video
filenames and the same 9 screenshot audio filenames, so page structure is unchanged.

Verification after rebuild (23/23):

- audio duration matches its MP3 within 0.02 s;
- video-minus-audio gap is 0.00–0.01 s;
- codec pair is still `vp8` + `opus`.

## 3. Voice, provider and quality probe

Narration was generated with `edge-tts` using `en-GB-SoniaNeural`, then muxed as Opus.
The Presenter SDK's own health probe was run locally:

- voice catalog: **45** entries; selected voice `en-GB-SoniaNeural` — "Sonia",
  `en-GB`, style `warm`;
- relay probe at `http://localhost:8787`: **unhealthy, fetch failed**, 46 ms.
  No relay is running on this machine. This is a local service state, not a defect
  in the recorded audio.

Measured loudness across all 55 media files (23 WebM + 32 MP3):

- integrated loudness **−18.0 to −20.0 LUFS**;
- true peak **−4.0 to −5.7 dBFS**;
- no silence greater than 0.6 s at −45 dB in any file.

Judgement: levels are consistent within 2 LU and safe from clipping, so no
normalisation pass was applied. Changing 55 files was not worth the regression risk.

## 4. Clip index

Source text below is the authoritative narration from `ttsall.py` and `imgtts.py`,
not a speech-to-text guess. Audio files are in `docs/audio/`; videos in `docs/videos/`.

### Video clips (23)

| Clip | Duration | Narration | What it proves |
|---|---:|---|---|
| hero-cycle | 19.44 s | Welcome to AFJ Cardiff. This is the hero section. The particle canvas cycles through three glyphs: AFJ zero five, zero five slash twelve, and seventeen thirty. Click the canvas to advance to the next glyph. The animation morphs particles smoothly between each state. | Hero canvas glyphs and click-to-advance |
| poster-wall | 11.54 s | The poster wall sits beside the official event poster. Press any tile in the interactive weave to cycle its colour through the poster ramp. Each tile changes independently. | Poster wall weave interaction |
| capacity-grid | 13.75 s | The capacity grid shows all two hundred and twenty seats. Reserved places are filled in batches of six when the grid scrolls into view. Use arrow keys to move the focus ring and read seat details in the tooltip. | 220 seats, keyboard access |
| stats-countup | 11.33 s | The in numbers section counts up five stats: five years of AFJ Cardiff, four programme pillars, eight evening moments, fifteen pound early bird, and twenty pound general admission. | Home-page stats and prices |
| motion-toggle | 12.00 s | The motion toggle switches all animations on or off. Click the desktop button. The label flips between motion on and motion off, and the preference is saved to local storage. | Reduced-motion control |
| tooltip-demo | 8.04 s | Hover a navigation link. After one hundred and twenty milliseconds a tooltip appears. Press Escape to hide it. | Tooltip timing and dismissal |
| schedule-filters | 13.15 s | On the schedule page, click day tabs to switch acts. Toggle track chips to filter. Click the table button to switch to table view, then back to timeline. Filters persist in local storage. | Schedule day, track and view controls |
| schedule-agenda | 9.89 s | Click add to agenda on a session to save it. Overlapping sessions show a clash warning. Open the reminders panel to set lead time and a note. | Agenda save and clash detection |
| speaker-hover | 9.53 s | On the speakers page, hover a speaker card. The portrait palette inverts via a diagonal wave sweep. Move the pointer away to revert. | Speaker portrait hover effect |
| talks-search-sort-filter | 11.16 s | On the programme page, type panel in the search box. Clear it. Toggle a type chip and a track chip. Click a column header to sort, click again to reverse. | Programme search, filter and sort |
| talks-expand-agenda | 9.22 s | Click a talk title to expand the row and read the full abstract. Click add to agenda to save it. Click the title again to collapse. | Talk row expand / collapse |
| venue-plan | 12.58 s | On the venue page, hover or click a space on the floor plan, or its room button. The selected space fills with colour and the details panel updates with name, level, seats and access features. | Floor-plan selection and detail panel |
| tickets-stepper | 13.70 s | On the tickets page, click plus and minus to adjust quantities up to four per tier. The estimated total and capacity grid selection update live. Focus the grid and use arrow keys to navigate cells. | Quantity steppers, live total, grid keys |
| tickets-eventbrite-dialog | 9.46 s | Select at least one ticket, then click how to book. A dialog shows the selected tiers and total, directing you to Eventbrite or email. | Booking dialog |
| qr-scanner-tabs | 8.69 s | Open the QR scanner dialog. Click camera scan, upload QR image, and manual test codes tabs to switch input methods. | Scanner input modes |
| qr-scanner-manual | 16.94 s | In the manual tab, type AFJ dash EB dash two zero two six dash zero zero one and submit. The result shows valid ticket with tier and holder. Then try AFJ dash USED dash two zero two six dash zero zero four for an already checked in result. | Valid and already-used ticket codes |
| qr-scanner-settings | 11.14 s | In the scanner dialog, drag the volume slider and toggle haptics on and off. The haptic note updates to reflect the state. Settings persist to local storage. | Scanner sound and haptic settings |
| reminder-panel | 9.55 s | On the schedule page, open the reminders panel. Set minutes to thirty. Type a note. Close the panel. Settings persist. | Reminder lead time and note |
| top-button | 8.40 s | Scroll down any long page. The top button appears after one viewport. Click it to scroll smoothly back to the top. | Back-to-top control |
| badge-draw | 12.24 s | On the badge page, pick a palette colour, then click cells on the sixteen by sixteen grid to draw. Type a name in the input. The preview updates and the badge is downloadable as SVG. | 16×16 badge drawing and SVG download |
| mobile-menu-touch | 8.45 s | On a mobile viewport, tap the hamburger menu. The pixel wipe plays and the menu opens. Tap close to dismiss. | Mobile menu pixel wipe |
| mobile-tickets-touch | 7.99 s | On a mobile tickets page, tap plus twice to add tickets. Then tap scan ticket QR to open the scanner dialog. | Mobile ticket stepper and scanner |
| mobile-schedule-touch | 6.26 s | On a mobile schedule page, tap Act two to switch days. Scroll down and back up. | Mobile day switching |

### Screenshot voice-overs (9)

| Clip | Duration | Narration | What it proves |
|---|---:|---|---|
| home | 17.47 s | This is the home page. It has eight sections: hero, about, in numbers, programme pillars, three-act programme, evening highlights, poster wall, and tickets. The hero canvas cycles through three glyphs. The countdown shows time until doors open. | Home-page structure |
| schedule | 12.46 s | This is the schedule page. It shows the full programme across three acts. You can filter by day and track, toggle sessions into your agenda, and switch between timeline and table views. | Schedule overview |
| speakers | 14.18 s | This is the collective page. Five speaker cards represent AFJ Cardiff, the documentary, panel talk, live performances, and fashion and hospitality. Hover a card to invert its portrait palette. | Collective page and cards |
| speaker-detail | 10.30 s | This is a speaker detail page. It shows the full bio, role, organisation, city, and track for a selected speaker, with their portrait canvas. | Speaker detail fields |
| talks | 10.25 s | This is the programme page. A searchable, sortable table of all eight sessions. Expand any row for the full abstract and an add to agenda button. | Programme table |
| venue | 11.16 s | This is the venue page. An interactive floor plan of Dance House at Wales Millennium Centre. Hover or click a space to inspect seating, level and access features. | Venue and access information |
| tickets | 15.98 s | This is the tickets page. Early Bird fifteen pounds and General Admission twenty pounds. Steppers adjust quantity up to four. The capacity grid fills as places are reserved. The FAQ accordion answers common questions. | Ticket tiers and FAQ |
| qr-scanner | 18.12 s | This is the QR ticket scanner dialog. It has camera, upload and manual tabs. Enter a code like AFJ-EB-2026-001 to verify. The result box shows valid, already checked in, or invalid with tier, holder and source. | Scanner overview and sample code |
| badge | 9.38 s | This is the badge maker. Draw a sixteen by sixteen movement emblem in the poster palette, add your name, and download as an SVG keepsake. | Badge maker overview |

The demo codes in `qr-scanner-manual` and `qr-scanner` match the live CMS snapshot in
`index.html`: `AFJ-EB-2026-001` is valid, `AFJ-USED-2026-004` is checked in.

## 5. Rebuild recipe (if narration is ever changed again)

1. Generate the MP3: `edge-tts --text "<text>" --voice en-GB-SoniaNeural --write-media docs/audio/<name>.mp3`
2. Remux with **explicit streams**:

   ```
   ffmpeg -i docs/videos/<name>.webm -i docs/audio/<name>.mp3 \
     -map 0:v:0 -map 1:a:0 -c:v copy -c:a libopus -b:a 96k -ar 48000 \
     -shortest -y docs/videos/<name>.webm
   ```

   `-map 1:a:0` is the load-bearing part. Without it ffmpeg can pick the short audio
   already inside the source WebM and cut the new narration again.

3. Check the result with the same probe before publishing.

## 6. Reproduction scripts

All under `C:\Users\Admin\AppData\Local\Temp\opencode\`:

- `probe_audio.py` → `probe_audio.json` — stream durations and gaps;
- `decode_probe.py` → `decode_probe.json` — decoded PCM length and tail silence;
- `compare_audio.py` — envelope correlation, prefix check;
- `loudness_probe.py` → `loudness_probe.json` — EBU R128 loudness and silence;
- `fix_webm_audio.py` — remux and per-file verification;
- `audio-fix-staging/report.json` — 23/23 post-fix results;
- `narration_transcripts.json` — speech-to-text cross-check (contains minor listening
  errors such as "gender" for "agenda"; use the source text in section 4 instead).

## 7. Not measured

- INP on the gallery player. TBT/FID were not collected for this audio work.
- Live GitHub Pages behaviour after these local changes. The files have not been
  pushed, so the live gallery still serves the old, truncated WebMs.
- Relay synthesis. The SDK probe found no local relay; generation used `edge-tts`
  directly, which is the same voice provider the SDK wraps.
