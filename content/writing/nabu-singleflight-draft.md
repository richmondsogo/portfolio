---
title: "SingleFlight deduplication and FTS5 fallback in Nabu"
slug: "nabu-singleflight-draft"
date: "2026-12-26"
summary: "Draft technical walkthrough of how Nabu collapses concurrent upstream scrapes and degrades gracefully to local SQLite FTS5."
tags:
  - systems
  - draft
---

This note is intentionally tagged `draft` so you can test the Obsidian tag-to-publish gate.

Flip `draft` to `published` in the YAML properties above, run a build (or refresh in `pnpm dev`), and this article immediately appears on `/writing`, `/writing/rss.xml`, `/sitemap.xml`, and `/llms.txt`.

## Notes to finish before publishing

- Walk through `src/concurrency.py` (`SingleFlight` + `HostRateLimiter` at 750ms per mirror).
- Explain why `libgen.li`, `libgen.la`, and `libgen.is` sit on separate failure domains.
- Show the degraded fallback ladder: fresh cache -> upstream single-flight -> stale cache -> local SQLite `FTS5`.
