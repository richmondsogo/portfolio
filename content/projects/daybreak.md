---
name: "Daybreak"
slug: "daybreak"
order: 2
tagline: "Pulls Medium digests out of Gmail into a clean offline reader"
status: "Active"
year: "2026"
category: "Ingestion & Editorial UI"
liveUrl: "https://daybreak-reader.vercel.app"
repoUrl: "https://github.com/richmondsogo/Daybreak"
featured: true
summary: "Pulls Medium digests straight out of Gmail over IMAP, strips the banners and clap noise, and caches clean Markdown offline."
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

## The friction

Good posts sat unread in Gmail because Medium kept throwing sign-in walls, sticky bars, and heavy pages in the way.

## How it works

- An IMAP worker syncs new digests three times a day into Turso SQLite.
- A single-pass DOM cleaner strips boilerplate before storing plain Markdown.
- A service worker caches saved stories locally so they open fast on spotty campus data.

## Tradeoffs & decisions

- Disabled raw HTML inside Markdown so scraped markup can never execute scripts.
- Capped sidebar reads at 500 articles so long archives stay smooth on an iPhone 11.
