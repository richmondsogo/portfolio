---
title: "SingleFlight deduplication keeps repeat bursts from hammering flaky upstream mirrors"
date: "2026-11-11"
project: "Nabu"
initialLikes: 24
tags:
  - published
  - systems
---

When two identical queries arrive before the first scrape finishes, letting the second coroutine await the first in-flight task cuts duplicate requests to zero. Pair it with a 750ms per-host delay and SQLite FTS5 fallback, and mirror timeouts stop breaking the bot.
