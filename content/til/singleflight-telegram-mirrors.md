---
title: "SingleFlight keeps repeat bursts from hammering flaky mirrors"
date: "2026-11-11"
project: "Nabu"
initialLikes: 24
tags:
  - published
  - systems
---

When two identical queries arrive before the first scrape finishes, letting the second wait on the in-flight task drops duplicate hits to zero. Pair it with a 750ms host delay and FTS5 fallback, and mirror timeouts stop breaking the bot.
