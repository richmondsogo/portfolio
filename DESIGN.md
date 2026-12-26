# Design System

Quiet, typography-led personal site inspired by Brian Lovin's restraint and grounded in the Stitch Systems Editorial tokens.

## Surfaces & Ink

- Light canvas `#ffffff`, dimmed header/row tint `#f8fafc`, recessed chip container `#f1f5f9`, primary ink `#0f172a`, secondary ink `#475569`, hairlines `#e2e8f0`.
- Dark canvas `#0a0a0a`, dimmed surface `#121214`, container `#1b1b1f`, primary ink `#f4f4f5`, secondary ink `#a1a1aa`, hairlines `rgba(255, 255, 255, 0.12)`.
- Theme follows native OS preference automatically via `@media (prefers-color-scheme: dark)` with zero toggle chrome.
- Text selection and Obsidian highlights use Daybreak's purple tint (`#5c6bff1c` / `#4352eb` light, `#5c6bff26` / `#8a96ff` dark) paired with compact line heights (`1.55` to `1.58`) so highlights never stretch vertically.

## Typography & Layout

- `Inter` loaded via `next/font/google` across all UI, headings, labels, tags, and editorial copy. System monospace is reserved strictly for actual code blocks.
- Single-column editorial measures (`600px` home and activity, `576px` writing/about, `680px` articles/projects); full-width hairline tables for `/stack` and `/reading` list view; master-detail split pane (`lg:grid-cols-12`) for `/ama`.
- Structural breaks on select seams (home bio, about intro, activity tabs, article/project endings, and MDX horizontal rules) use Daybreak's `┼──` colophon divider.
- Minimal sticky `56px` top bar (`=` morphs cleanly to `×`) with an animated breadcrumb trail and a full-screen navigation overlay anchored beneath it.

## Motion

- Composite-only transitions (`transform`, `opacity`), `< 200ms`, `cubic-bezier(0.23, 1, 0.32, 1)`.
- Social icons rest in quiet neutral ink and shift to brand colors on hover.
- Full `prefers-reduced-motion: reduce` support.
