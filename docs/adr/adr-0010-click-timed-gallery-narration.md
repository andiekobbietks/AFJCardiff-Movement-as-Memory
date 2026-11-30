# ADR 0010 — Click-timed narration for the gallery videos

- Status: Accepted (2026-11-30)
- Supersedes: narration muxed with `-shortest` and no `-map` (truncated audio) and
  fixed-length clips with no link between speech and on-screen actions.

## Context

The gallery's 23 WebMs carry TTS narration. The original mux command kept the
short audio already embedded in each recording, so every clip's narration was a
prefix of its full text (worst case ~9.3 s missing). A first rebuild restored the
full audio but kept each clip at its original length, leaving some narration
tight against the end and unrelated to the visible actions.

## Decision

- Re-record each clip at a pace that leaves room for the expanded narration.
- Split each narration into one segment per on-screen action, generate each with
  `edge-tts` (en-GB Sonia), and place it at the action's timestamp.
- Mux with `-map 0:v:0 -map 1:a:0`, video copied, audio to Opus 96 kbps at
  48 kHz, padded with silence to the video length so nothing is cut short.
- Mobile clips use a 390×844 viewport with touch ripples.
- Keep the original pixel recordings; only extend by holding the last frame where
  more time is needed.

## Consequences

- 23 clips, 14.5–32.9 s, all with full narration and no truncation.
- Narration now tracks the visible actions instead of running over them.
- Gallery file sizes rose modestly; Lighthouse impact not re-measured on these
  assets.