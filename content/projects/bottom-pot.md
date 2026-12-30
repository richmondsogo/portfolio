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

## The friction

Job boards plaster "Remote" on roles that quietly require US or EU work authorization. You usually only find out at the last dropdown of the form.

## How it works

- Twice-daily workers pull open roles from 9 ATS platforms and Nigerian boards into Postgres.
- Searches hit weighted full-text and trigram indexes directly, never live scrapes.
- Country eligibility runs deterministic rules first, then verifies edge cases against verbatim quotes from the listing.

## Tradeoffs & decisions

- Dropped SQLite early once concurrent crawls and full-text ranking needed real Postgres.
- Missing salaries stay blank instead of guessed. Wrong numbers burn more trust than empty cells.
