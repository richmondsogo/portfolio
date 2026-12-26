---
name: "Daybreak"
slug: "daybreak"
order: 2
tagline: "Calm IMAP reader and digest archive for Medium Daily Digest emails"
status: "Active"
year: "2026"
category: "Ingestion & Editorial UI"
liveUrl: "https://daybreak-reader.vercel.app"
repoUrl: "https://github.com/richmondsogo/Daybreak"
featured: true
summary: "Daybreak pulls Medium Daily Digest emails out of Gmail over IMAP, strips promotional banners and clap clutter into clean Markdown, stores everything in Turso SQLite, and serves a quiet offline-capable reader."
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

## The friction

Good technical posts kept getting buried in noisy digest emails and paywalled web chrome. Reading them meant jumping between Gmail, slow tabs, and popups.

## How it works

- Automated GitHub Actions worker connects to Gmail over IMAP three times daily with bounded fetch concurrency and polite per-worker delays.
- Single-pass TreeWalker DOM extraction cleans subtitles and strips follow banners, clap counters, and boilerplate before Markdown storage.
- Drizzle ORM on @libsql/client runs the exact same schema against local SQLite files and Turso cloud in production, indexed by ingestedAt.
- Custom service worker caches the app shell, fonts, and saved articles for offline reading, paired with browser-local touch swipe actions.

## Tradeoffs & decisions

- Disabled raw HTML rendering in Markdown to eliminate script injection from scraped upstream pages.
- Bounded sidebar queries to 500 rows with CSS content-visibility: auto so long archives scroll smoothly on mobile.
