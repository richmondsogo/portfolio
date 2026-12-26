---
title: "Building Daybreak so I could read my own inbox in peace"
slug: "daybreak-reading-without-noise"
date: "2026-12-22"
summary: "How I wired Gmail IMAP, a single-pass DOM cleaner, Turso SQLite, and a Service Worker into a calm private reader."
tags:
  - systems
  - web
  - published
---

Every morning, Medium Daily Digest dropped five or six interesting engineering posts into my Gmail. Almost none of them got read.

Opening an article from Gmail meant bouncing through redirect links, dismissing sign-in sheets, dodging sticky follow bars, and losing my place whenever my connection dipped on campus. I wanted the articles stripped down to plain ink on a quiet page, available offline, with zero popups fighting for my cursor.

So I built [Daybreak](https://daybreak-reader.vercel.app).

## Keeping ingestion completely out of the web app

Just like in [[bottom-pot-country-eligibility|Bottom Pot]], the web app never scrapes upstream pages when I open a tab.

A GitHub Actions job runs three times a day off-peak (05:23, 11:23, and 17:23 UTC). It connects to Gmail over IMAP with `ImapflowClient`, pulls new digest emails inside a bounded lookback window, extracts story URLs, and fetches articles with a hard concurrency cap of three workers and polite per-worker delays.

For member-only stories that block direct fetches, the worker falls back to configured mirror endpoints before converting the cleaned article into Markdown.

## Cleaning HTML in a single pass

Scraped article markup is messy. Follow recommendations, clap counters, image zoom prompts, and newsletter banners hide inside nested containers. Running five separate regex passes over raw HTML always left weird edge cases behind.

Switching to a single-pass `TreeWalker` over the parsed DOM made subtitle extraction and boilerplate stripping fast and predictable. More importantly, the Markdown renderer explicitly disables raw HTML passthrough, so stray scripts or untrusted tags from upstream pages can never execute inside my reader.

## One SQLite schema from local disk to Turso

Daybreak uses Drizzle ORM over `@libsql/client`. That means local development talks to a plain `.db` file on my Windows machine, while Vercel talks to Turso over HTTP using the exact same schema and migration files.

```ts
export const DEFAULT_SIDEBAR_ARTICLE_LIMIT = 500;
```

Two small changes made the archive feel twice as fast on my iPhone 11: indexing `ingestedAt` for reverse-chronological reads and adding `content-visibility: auto` on sidebar rows so the browser skips layout work for offscreen entries.

> [!tip] Test offline mode on a real phone, not just DevTools
> Flipping Airplane Mode on an actual phone caught cache misses in my Service Worker that Chrome's offline checkbox quietly masked.

Now saved articles open instantly on bad data, swipe right toggles read state, and my digest actually gets read instead of rotting in Promotions.
