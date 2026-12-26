---
title: "Running @libsql/client locally and on Turso kills dual-database drift"
date: "2026-12-05"
project: "Daybreak"
initialLikes: 19
tags:
  - published
  - databases
---

Using Drizzle on `@libsql/client` meant Daybreak's local file database and production Turso instance share the exact same SQL dialect, indexes, and migration files. Adding an index on `ingested_at` and bounding sidebar reads to 500 rows kept cold loads crisp.
