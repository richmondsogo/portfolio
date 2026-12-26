---
title: "Pairing Postgres tsvector with pg_trgm fixes both exact ranking and typo tolerance"
date: "2026-12-21"
project: "Bottom Pot"
initialLikes: 29
tags:
  - published
  - postgres
---

Weighted `tsvector` GIN indexes handle stemming and relevance fast, but they miss partial fragments like `'fastap'` or hyphenated job titles. Adding `pg_trgm` alongside `unaccent` gave instant prefix and fuzzy matches without running a separate search server.

```sql
CREATE INDEX jobs_search_trgm_idx ON jobs USING gin (title gin_trgm_ops);
```
