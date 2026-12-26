# Design System

Quiet, typography-led personal site calibrated closely to Brian Lovin's `briOS` restraint, paired with Daybreak's purple highlight and `┼──` colophon divider.

## Surfaces & Ink

- Pure 4-tier neutral scale (no blue-tinted Slate):
  - Light: `#ffffff` canvas, `#fafafa` dim, `#f5f5f5` container, `#171717` primary ink, `#525252` secondary, `#737373` tertiary, `#a3a3a3` quaternary, `rgba(0, 0, 0, 0.11)` hairlines.
  - Dark: `#0a0a0a` canvas, `#121212` dim, `#1b1b1b` container, `rgba(255, 255, 255, 0.92)` primary ink, `rgba(255, 255, 255, 0.68)` secondary, `rgba(255, 255, 255, 0.50)` tertiary, `rgba(255, 255, 255, 0.34)` quaternary, `rgba(255, 255, 255, 0.12)` hairlines.
- Theme follows native OS preference automatically via `@media (prefers-color-scheme: dark)` with zero toggle chrome.
- Text selection and Obsidian highlights use Daybreak's purple tint (`#5c6bff1c` / `#4352eb` light, `#5c6bff26` / `#8a96ff` dark) paired with compact line heights so highlights never stretch vertically.

## Typography & Layout

- `Inter` loaded via `next/font/google` with `subpixel-antialiased`, `-0.011em` tracking, and OpenType alternates (`cv02`, `cv03`, `cv04`, `cv11`) for sharp rendering on both desktop and mobile screens (matching `briOS`).
- `IBM Plex Mono` loaded via `next/font/google` strictly for code blocks, inline code, and quiet tabular dates/years/periods (never decorative micro-labels).
- Editorial scale: `24px` semibold hero display name, calm `19–20px` regular bio and About prose, `18px` list items with quiet `text-quaternary` sub-labels, `28–38px` semibold `PageTitle` on subpages, two-column date/content rhythm on `/til`.
- Seamless sticky `56px` top bar (no bottom divider line) with `=` morphing to `×`, a stable breadcrumb trail with a subtle slash settle animation that stays unchanged when toggling the full-screen navigation overlay, and direct external links (`↗`) for deployed projects.
- Quiet editorial finish: essays use a `680px` reading measure, a whisper-quiet right-margin scroll tick ruler on desktop (`xl+`), and a muted `┼──` end-of-essay colophon (pure whitespace separates sections on Home, About, and Changelog). Zero item counters or badge noise across tables and headers.

## Motion

- Composite-only transitions (`transform`, `opacity`), `< 180ms`, `cubic-bezier(0.23, 1, 0.32, 1)`.
- Social icons rest in quiet quaternary ink and shift to brand/primary color on hover.
- Full `prefers-reduced-motion: reduce` support.
