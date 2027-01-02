---
name: "Nabu"
slug: "nabu"
order: 6
tagline: "Private Telegram bot for fast textbook search across mirrors"
status: "Shipped"
year: "2026"
category: "Systems & Automation"
repoUrl: "https://github.com/richmondsogo/Nabu"
featured: true
summary: "Resolves textbook links across three mirror domains from a local SQLite FTS5 index without storing or proxying files."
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

Hunting down CS textbooks on mobile meant waiting on slow HTML mirror tables, hitting timeouts, and running into regional DNS blocks. At the same time, downloading, buffering, or proxying large PDF and EPUB binaries on a personal server was out of scope.

Nabu keeps discovery and delivery completely separate: metadata and search state live in a local SQLite database with `FTS5`, while book files download directly in the user's browser.

## Cache-first search and degraded fallback ladder

Every query walks through four ordered steps so repeat searches return fast and mirror outages degrade honestly instead of crashing:

| Step | Layer | Behavior |
| --- | --- | --- |
| 1 | `search_cache` (12h TTL) | Exact repeat queries return in under 1 ms (empty queries cache 5 min) |
| 2 | SingleFlight upstream scrape | Coalesces identical concurrent requests behind `MAX_UPSTREAM=4`, `POLITE_DELAY_MS=750`, and a per-user token bucket (`5.0` burst, `0.5/s` refill) |
| 3 | Stale cache fallback | Serves prior cached hits with a clear degraded notice if mirrors time out |
| 4 | Local SQLite `FTS5` | Searches the offline catalog directly when every mirror is unreachable |

<NabuDemo />

## Independent failure domains and quiet security

When a user taps a result button, Nabu constructs direct download links from the book's MD5 hash across up to three mirror endpoints spanning separate operators: `libgen.li` (`li-fork`), Cloudflare-fronted `libgen.la`, and the independent `libgen.is` backend. Temporary direct keys expire after a few minutes, so tapping the card again refreshes the link with zero server file overhead.

- **Strict whitelist:** Every command and callback checks `TELEGRAM_ALLOWED_USER_IDS` and drops unauthorized users without leaking state.
- **Silent HTTP logs:** `httpx` and `httpcore` loggers stay clamped to `WARNING` so Telegram bot tokens and private search queries never appear in console logs.
- **Clean shutdown:** `SIGINT` and `SIGTERM` cancel active health probes and in-flight single-flight tasks before closing SQLite handles.

A separate v2 rewrite (`Nabu`) further splits Telegram handlers, local catalog search, an async database-backed job queue, SHA-256 verification, and content-addressed storage behind a pluggable `SourceProvider` interface. All unit tests run offline via `httpx.MockTransport` and recorded HTML fixtures.
