---
name: "Nabu"
slug: "nabu"
order: 6
tagline: "Zero-storage Telegram book search bot with SQLite FTS5 and SingleFlight deduplication"
status: "Shipped"
year: "2026"
category: "Systems & Automation"
repoUrl: "https://github.com/richmondsogo/Nabu"
featured: true
summary: "Private, self-hosted Telegram bot for fast textbook discovery and multi-mirror link resolution. Stores only book metadata in SQLite FTS5 and never buffers or hosts binary files."
stack:
  - Python
  - SQLite FTS5
  - httpx
  - Telegram Bot API
  - pytest
tags:
  - published
---

## The friction

Finding CS textbooks on flaky mirrors over mobile connections meant slow HTML tables, repeated searches, and broken single-mirror links.

## How it works

- Cache-first search resolves repeat queries in under 1ms from a 12-hour SQLite search_cache and WAL-mode FTS5 virtual table.
- SingleFlight coordinator merges identical concurrent queries into a single upstream scrape, guarded by a global semaphore (max 4) and 750ms per-host polite delay.
- Mirror health tracker probes dual-fork endpoints (.li/.la/.is) and degrades gracefully to stale cache or local FTS when mirrors go down.
- Strict user ID allowlist and silenced HTTP client logs prevent token or query leaks.

## Tradeoffs & decisions

- Builds links from MD5 hashes across three distinct mirror failure domains instead of proxying downloads through the server.
