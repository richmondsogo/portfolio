---
name: "Bottom Pot"
slug: "bottom-pot"
order: 1
tagline: "Job search that flags hidden country restrictions before you apply"
status: "Active"
year: "2026"
category: "Search & Data Systems"
liveUrl: "https://bottom-pot-puce.vercel.app"
repoUrl: "https://github.com/richmondsogo/bottom-pot"
featured: true
summary: "Indexes open roles straight from 12 hiring platforms and tells you if your country qualifies before you burn twenty minutes on a form."
media:
  video: "/media/projects/bottom-pot.webm"
  poster: "/media/projects/bottom-pot-poster.webp"
  caption: "Searching live roles filtered by country eligibility."
stack:
  - Python
  - FastAPI
  - PostgreSQL
  - React
  - TypeScript
  - Tailwind CSS
  - GitHub Actions
  - Vercel
tags:
  - published
---

## Why it started

If you look for software roles from Nigeria, you learn a specific kind of annoyance fast. A listing says "Remote" in the headline, you adjust your CV, click through to Greenhouse, and scroll down to one dropdown at the bottom: *Are you legally authorized to work in the United States?* Twenty minutes gone.

The first version of Bottom Pot was barely an app. It was a Playwright script firing parameterized Google queries at Greenhouse, Lever, Ashby, and Workable so I could skip recycled LinkedIn links and land directly on the company's own ATS page.

## Why live scraping broke down

That script worked fine in my terminal. Putting a web UI in front of it exposed every weak assumption at once.

Hitting `/search` triggered live outbound requests to job boards. Sometimes a board took four seconds, sometimes a proxy tripped, and sometimes an HTML change mid-week left the spinner running. Running SQLite locally while targeting Postgres in production also created quiet differences in locking and full-text matching.

I ripped live HTML scraping out of `/search` and moved the whole stack onto one database engine: PostgreSQL on Neon. User queries now hit indexed rows directly while scheduled GitHub Actions workers handle ingestion in the background.

| Source tier | Platforms | Schedule / mechanism |
| --- | --- | --- |
| Monitored company ATS (9) | Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters, Teamtailor, Personio, Pinpoint | Polled twice daily (24h per-board interval) straight into Postgres |
| Enterprise ATS (1) | Workday | On-demand live discovery and page enrichment |
| Nigerian boards (2 RSS) | MyJobMag, HotNigerianJobs | Background RSS ingestion and detail hydration via `global-feeds-sync.yml` |
| Global discovery feeds | SimplifyJobs, Stapply, Himalayas direct-ATS resolver | Scheduled sync; never emits proxy links |
| Zero-credit slug discovery | Common Crawl CDX, `crt.sh`, curated seeds | Weekly `slug-discovery.yml`, capped for Neon Free Tier (`512 MB`) |

To rank exact stems while still catching partial queries and typos like `fastap` without deploying Elasticsearch or Meilisearch, search pairs weighted `tsvector` with `pg_trgm` and `unaccent` GIN indexes:

```sql
CREATE INDEX IF NOT EXISTS jobs_title_trgm_idx
  ON jobs USING gin (title gin_trgm_ops);
```

## Work style vs. country eligibility

Most job boards mash two separate questions into one tag. `Remote` only tells you whether you commute to an office. It says nothing about whether the company hires residents in Lagos, London, or Austin.

Bottom Pot splits them into two independent fields:

1. **Work style**: strictly `Remote`, `Hybrid`, or `In-person`.
2. **Country eligibility**: evaluated per applicant country as `Open`, `Restricted`, or `Unverified`.

Fast deterministic rules handle structured ATS fields and obvious residence clauses at ingest. Ambiguous descriptions go to a separate background enricher that checks eligibility against verbatim quotes from the job description instead of guessing.

<BottomPotDemo />

## Data trust and hard calls

> [!note] Honest blanks beat guessed fields
> If an employer does not publish a salary range or work model, Bottom Pot leaves that cell blank instead of inventing an estimate. A blank cell is easy to scan; a fabricated number kills trust immediately.

I learned that the hard way in November 2026, when I caught suspected data contamination, purged synthetic Greenhouse records, and restored a clean verified dataset. Looking plausible is worse than returning nothing if applicants cannot trust the link.

I also kept a zero-account split-pane workspace (`j`/`k` navigation, `s` to save, `/` to filter, private browser shortlist, CSV/JSON export) so nobody has to create a login just to bookmark a role.

Next up on the search side: exploring a tiny domain-specific preemptive query model (trained on real job-title prefixes and branching ambiguity rather than chat punctuation) to prefetch cancellable searches before Enter and cut perceived latency toward 5 ms.

The honest part I still wrestle with is shipping extra layers before checking real usage. I caught myself sketching out an MCP server and CLI before checking whether ordinary applicants actually liked the mobile search table. So the rule right now stays simple: keep search fast, keep eligibility labels honest, and put Bottom Pot in front of people hunting for jobs every week.
