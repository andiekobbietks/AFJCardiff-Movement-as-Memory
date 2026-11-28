# ADR 0007 — Load jsQR only when the scanner needs it

- Status: Accepted (2026-11-28)
- Supersedes: the eager `import jsQR from "jsqr"` in the page head.

## Context

The landing page imported jsQR at startup even though only the door-side scanner
decodes QR frames. That added a 130 kB script (47 kB gzip) to the critical path
and contributed to startup long tasks on the live host.

## Decision

Expose `window.AFJ_LOAD_JSQR()` from a small module and call it from
`decodeQrFromCanvas()` only when no `BarcodeDetector` result is available and a
frame needs decoding. Vite emits jsQR as a separate chunk.

## Consequences

- The landing page no longer fetches or parses jsQR before first paint.
- Scanner decoding still works; the first decode may wait for the chunk.
- The scanner remains a fallback (ADR 0003), not the entry authority.
