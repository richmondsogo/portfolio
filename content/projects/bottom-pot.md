---
name: "Bottom Pot"
slug: "bottom-pot"
order: 1
tagline: "Job search across 12 ATS platforms with applicant-country eligibility checks"
status: "Active"
year: "2026"
category: "Search & Data Systems"
liveUrl: "https://bottom-pot-puce.vercel.app"
repoUrl: "https://github.com/richmondsogo/bottom-pot"
featured: true
summary: "Bottom Pot indexes open roles directly from company hiring boards and Nigerian RSS feeds, links straight to the employer's application page, and tells you whether your country qualifies before you burn twenty minutes on a form."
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

## The friction

Job hunting from Nigeria means wading through remote listings that quietly require US or EU work authorization, dead reposts on aggregator boards, and forced account walls just to save a link.

## How it works

- FastAPI backend over PostgreSQL (Neon) using weighted tsvector, pg_trgm, and unaccent GIN indexes so user searches hit the index directly without live scraping.
- Twice-daily GitHub Actions ingestion polling 9 ATS engines (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters, Teamtailor, Personio, Pinpoint), Workday discovery, and Nigerian RSS boards.
- Two-tier country eligibility pipeline: fast deterministic rules run at ingest on structured ATS location fields, while a separate background worker verifies ambiguous postings with verbatim quotes.
- Zero-account React + TypeScript split-pane workspace with keyboard triage (j/k, s to save, / to filter), local shortlist stages, and CSV/JSON export.

## Tradeoffs & decisions

- Dropped SQLite for PostgreSQL everywhere after concurrent crawler writes and full-text ranking outgrew file locking.
- Kept user requests strictly index-first; live HTML scraping in synchronous search paths was too brittle and slow.
- Leaves missing salary or work-model fields blank instead of guessing, because wrong metadata wastes more trust than empty cells.
