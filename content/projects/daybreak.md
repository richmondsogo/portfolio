---
name: "Daybreak"
slug: "daybreak"
order: 2
tagline: "Quiet offline reader for curated web essays and Medium digests"
status: "Active"
year: "2026"
category: "Ingestion & Editorial UI"
liveUrl: "https://daybreak-reader.vercel.app"
repoUrl: "https://github.com/richmondsogo/Daybreak"
featured: true
summary: "Ingests 25 vetted RSS/Atom essay feeds and Gmail Medium digests into one SQLite schema, strips page chrome in a single DOM pass, and caches saved stories offline."
media:
  video: "/media/projects/daybreak.webm"
  poster: "/media/projects/daybreak-poster.webp"
  caption: "Opening a synced digest story in the quiet offline reader."
stack:
  - TypeScript
  - Next.js
  - SQLite
  - Turso
  - Drizzle ORM
  - IMAP
  - Service Worker
tags:
  - published
---

## Why it started

Every morning, Medium Daily Digest dropped five or six good posts into my Gmail, and almost none of them got read. Opening a story meant bouncing through redirects, dismissing sign-in walls, dodging sticky bars, and losing my place whenever campus data dipped.

Daybreak started as a private IMAP reader for those digests. Over time it grew into my calm reading room across **25 curated RSS/Atom essay, science, and engineering feeds** (including LessWrong, Astral Codex Ten, Works in Progress, Asimov Press, Quanta Magazine, Gwern, Dan Luu, Julia Evans, Simon Willison, Asterisk Magazine, Dynomight, Construction Physics, Experimental History, Escaping Flatland, Ben Kuhn, James Somers, Nabeel Qureshi, Linus Lee, Lilian Weng, and Maggie Appleton) alongside Gmail Medium digests.

Before a feed joins `registry.ts`, I run it through a built-in read-only CLI called `pnpm source-lab`. It auto-discovers alternate RSS/Atom links from HTML homepages, compares inline feed HTML against full-page extraction, checks paywalls, Cloudflare blocks, and staleness, and prints a `READY`, `WATCH`, or `REJECT` verdict.

## Extraction and cleaning pipeline

A GitHub Actions job runs three times a day off-peak (`05:23`, `11:23`, and `17:23 UTC`), executing both `pnpm fetch-digests` and `pnpm fetch-sources` against Turso:

- **Bounded politeness:** Both pipelines cap worker concurrency (`ARTICLE_FETCH_CONCURRENCY=3`) with per-worker delays so a sync run never hammers upstream blogs.
- **Direct-first fallback:** Medium articles try a direct fetch first and fall back to configured Freedium mirrors only when the body is paywalled or truncated.
- **Single-pass DOM cleaning:** Running five separate regex passes over scraped HTML kept leaving nested banners behind. A single-pass `TreeWalker` strips boilerplate without repeated subtree rescans, and `cleanArticleMarkdown()` runs once so the cleaned text can be reused for residual-chrome warnings.
- **Six-guard subtitle validation:** Rejects empty strings, title duplicates, `is published by` boilerplate, truncated ellipses, candidates over 200 characters, and body-opening duplicates. If a post has no clean subtitle, the UI shows nothing.
- **Image rewriting and retries:** Freedium relative paths like `/img/700/<hash>` return HTTP 403 against `medium.com`, so Daybreak rewrites them to `miro.medium.com/v2/resize:fit:1400/<hash>` and retries failed loads at 300ms and 800ms before showing a clean fallback card.

<DaybreakDemo />

## One SQLite schema and strict boundaries

Daybreak uses Drizzle ORM over `@libsql/client`. Local development hits a plain `.db` file in WAL mode; Vercel hits Turso over HTTP using the exact same SQL, indexes, and migrations.

```ts
export const DEFAULT_SIDEBAR_ARTICLE_LIMIT = 500;
```

Three small guardrails keep the app fast and safe:

1. **Bounded archive reads:** Indexing `ingested_at` (`articles_ingested_at_idx`), capping sidebar queries at 500 rows, and setting `content-visibility: auto` on rows keeps scrolling smooth on an iPhone 11.
2. **No raw HTML in Markdown:** Scraped markup can never execute scripts inside the reader.
3. **Hard env boundary:** ESLint rejects any import of `src/lib/ingest-env.ts` inside `src/app/` or `src/components/`, so Gmail credentials never touch the web bundle.

> [!tip] Test offline caches on real hardware
> Flipping Airplane Mode on an actual iPhone 11 caught Service Worker cache misses that Chrome DevTools quietly hid. Saved articles now live in a dedicated `daybreak-saved-v1` cache alongside an `/offline` fallback route, paired with swipe-to-read and swipe-to-save gestures.

[[daybreak-reading-without-noise|Read the original build write-up]]
