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

Hunting down CS textbooks on mobile meant waiting on slow HTML tables and clicking dead mirrors.

## How it works

- Repeat queries resolve in under 1ms from a 12-hour SQLite cache and FTS5 index.
- SingleFlight merges identical concurrent requests so bursts never hammer upstream mirrors.
- Falls back cleanly to stale cache or local FTS whenever live mirrors go down.

## Tradeoffs & decisions

- Builds direct links from MD5 hashes across separate mirrors instead of proxying downloads through the bot.
