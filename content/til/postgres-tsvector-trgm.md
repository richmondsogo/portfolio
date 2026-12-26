---
title: "Pair Postgres tsvector with pg_trgm for both ranking and typos"
date: "2026-12-21"
project: "Bottom Pot"
initialLikes: 29
tags:
  - published
  - postgres
---

`tsvector` GIN indexes rank whole words fast, then miss partial strings like `'fastap'` or hyphenated titles. Adding `pg_trgm` with `unaccent` gave instant fuzzy search without running Elasticsearch.

```sql
CREATE INDEX jobs_search_trgm_idx ON jobs USING gin (title gin_trgm_ops);
```
