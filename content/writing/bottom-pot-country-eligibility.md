---
title: "Why remote job boards kept wasting my time, so I built Bottom Pot"
slug: "bottom-pot-country-eligibility"
date: "2026-12-24"
summary: "Moving from a Playwright Google scraper to an index-first PostgreSQL job search engine that separates work style from country eligibility."
tags:
  - systems
  - databases
  - published
---

If you look for software engineering roles from Nigeria, you learn a specific kind of annoyance pretty fast.

You see "Remote" in big friendly letters on a job board. You read the whole description, tweak two lines on your CV, click apply, open the Greenhouse form, and scroll down to a single dropdown at the bottom: *Are you legally authorized to work in the United States?* Twenty minutes gone.

The first version of [Bottom Pot](https://bottom-pot-puce.vercel.app) was barely a product. It was a Playwright script throwing parameterized Google queries straight at Greenhouse, Lever, Ashby, and Workable so I could skip LinkedIn's recycled links and get fresh postings straight from the company's ATS.

That script worked fine when I was the only person running it from my terminal. The moment I put a web UI in front of it, every weak assumption fell apart at once.

## Live scraping inside a user request is a trap

Early on, hitting `/search` triggered live network calls out to job boards. Sometimes a board took four seconds; sometimes a proxy tripped; sometimes the HTML structure shifted mid-week and the search page spun forever.

Nobody waits eight seconds for a search box to return results. Even worse, running SQLite locally while targeting Postgres in production created subtle differences in locking and full-text matching.

So I ripped out live HTML scraping from the search path completely and moved the entire stack onto one database engine: PostgreSQL (Neon in production).

- Nine monitored ATS platforms (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters, Teamtailor, Personio, and Pinpoint) are polled twice daily by background GitHub Actions workers.
- Nigerian RSS boards (MyJobMag and HotNigerianJobs) ingest and hydrate in the background on the same schedule.
- User searches hit weighted `tsvector`, `pg_trgm`, and `unaccent` GIN indexes directly in Postgres.

```sql
CREATE INDEX IF NOT EXISTS jobs_title_trgm_idx
  ON jobs USING gin (title gin_trgm_ops);
```

Pairing `tsvector` with `pg_trgm` solved a quiet annoyance: `tsvector` ranks stems cleanly, while trigrams catch partial queries and typos without deploying Elasticsearch or Meilisearch.

## Separating work style from country eligibility

Most job boards mash two different questions into one filter. "Remote" only tells you whether you commute to an office; it says nothing about whether a company hires residents in Lagos, London, or Austin.

Bottom Pot splits them cleanly:

1. **Work style** stays strictly `Remote`, `Hybrid`, or `In-person`.
2. **Country eligibility** evaluates your selected country into `Open`, `Restricted`, or `Unverified`.

Fast deterministic rules run at ingest on structured ATS location fields and common restriction clauses. Ambiguous descriptions get queued for a background enricher that checks eligibility against verbatim quotes from the posting instead of guessing.

> [!note] Honest blanks beat guessed fields
> If an employer didn't publish a salary range or work model, Bottom Pot leaves that cell empty instead of inventing an estimate. A blank cell is easy to scan; a fabricated number kills trust immediately.

## The honest part I still wrestle with

Adding features to your own tool feels productive even when you haven't put it in front of enough real job seekers yet. I caught myself sketching out an MCP server and CLI before checking whether ordinary applicants actually liked the mobile search table.

So the rule right now is simple: keep the search fast, keep the eligibility labels honest, and talk to people who actually hunt for jobs every week before adding another layer.
