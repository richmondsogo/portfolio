---
title: "One SQLite dialect locally and on Turso kills dual-database drift"
date: "2026-12-05"
project: "Daybreak"
initialLikes: 19
tags:
  - published
  - databases
---

Drizzle on `@libsql/client` lets Daybreak talk to a local file in dev and Turso in production with the exact same SQL, indexes, and migrations. Indexing `ingested_at` and capping sidebar reads at 500 rows kept cold loads fast.
