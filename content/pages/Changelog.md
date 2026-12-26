---
title: "Personal Changelog"
intro:
  - "I'm a computer science student who likes building things, pulling apart interesting problems, and seeing where software actually helps. My attention crosses software engineering, product thinking, machine learning, reading, and visual culture."
  - "This is a record of that movement. Not a résumé, not a stream of every task. Just the occasional meaningful shift."
closing:
  - title: "Ongoing interests"
    paragraphs:
      - "Not everything needs to turn into a project. I read fiction, especially classic and demanding novels; I'm into fragrances, chess, running, volleyball, and amateur photography. I also keep coming back to the quiet details of digital products: type, spacing, color, and the gap between something that works and something that feels considered."
  - title: "Keeping this changelog"
    paragraphs:
      - "I add an entry when something genuinely moves: a product shifts direction, an idea gets sharper, I learn something worth keeping, or my curiosity pulls somewhere new. Small tasks stay in a tracker."
      - "Dates are only as exact as what I can stand behind. Ideas stay labeled as ideas, and experiments aren't dressed up as finished work."
---

## Wiring this site directly to my Obsidian vault
2026-12-26 | Building · Portfolio | 2026 | richmondsogo/portfolio

Rebuilt my personal site so almost every page lives as plain Markdown in Obsidian. Flipping a `published` tag pushes through CI straight to static edge HTML, and `/listening` archives Spotify history onto its own branch every two hours.

## Theme polarity, offline reading, and swipe haptics in Daybreak
2026-12-26 | Building · Craft | 2026 | richmondsogo/Daybreak

Shipped the Service Worker reading cache, quiet offline state, and centered mobile swipe gestures in [Daybreak](https://daybreak-reader.vercel.app) so saved digests open fast even on spotty campus data.

## A phone with fewer distractions
2026-12-25 | Exploring | 2026

I've been looking at older, inexpensive flip phones. It's not pure nostalgia. I want something that handles calls well, feels distinct, and leaves room to tinker with a lightweight interface or a few carefully chosen modern tools.

## Moving Bottom Pot to pure PostgreSQL and scheduled syncs
2026-12-24 | Engineering | 2026 | richmondsogo/bottom-pot

Ripped live HTML scraping out of `/search` and consolidated 12 ATS platforms and Nigerian boards into twice-daily GitHub Actions syncs writing straight to Postgres.

## Thinking about ownership in digital products
2026-12-23 | Product thinking | 2026

Following and hiding sources, filtering topics, searching, saving articles, and keeping your own history matter because they let people shape an information product around their own head instead of someone else's feed.

## Packaging my agent workflow into a reusable starter repo
2026-12-22 | Tooling | 2026 | richmondsogo/antigravity-project-starter-repo

Extracted my recurring engineering rules, design restraint guidelines, and skill setups into a standalone starter repo instead of copying boilerplate across projects.

## Taking light fiction seriously
2026-12-11 | Reading · Writing | 2026

Light novels made me think about the tension between readability and literary ambition. They move fast, sometimes almost too easily, and that accessibility is its own craft. Started wondering whether I could write one myself.

## Shipping Canji v2.0 live on Firefox Add-ons
2026-12-09 | Building | 2026 | richmondsogo/canji

Put [Canji](https://canji-nu.vercel.app) live on Firefox Add-ons with 170+ currencies, a Shadow DOM toolbar, byte-exact `WeakMap` undo, and 149 automated tests.

## Turning Pseudo-Scribe into pure-Markdown agent skills
2026-12-07 | Applied AI | 2026 | richmondsogo/pseudo-scribe-skills

Converted the lecture-notes workflow into four zero-script `SKILL.md` files that drop straight into Claude, Codex, Gemini, and web chats without execution friction.

## Finding Daybreak's visual voice
2026-12-06 | Design · Building | 2026 | richmondsogo/Daybreak

Explored visual directions for Daybreak. Acid Chartreuse (`#D4F23A`) against a near-black reading canvas stood out as sharp and energetic without needing a heavy design system.

## Making Bottom Pot feel like a real product
2026-11-27 | Building · Product design | 2026 | richmondsogo/bottom-pot

Bottom Pot had solid infrastructure, but it still felt like a developer tool. Studied Shiori and JEV Job Search for spacing, type, and hierarchy while keeping Bottom Pot unmistakably its own before letting beta testers in.

## Making job discovery global
2026-11-21 | Building | 2026 | richmondsogo/bottom-pot

Locked in a core product rule for Bottom Pot: stop limiting discovery to Nigerian boards. Pull opportunities globally, then stay brutally honest about where a role is based and who can actually apply. Those are two separate facts.

## Taking data integrity seriously
2026-11-13 | Engineering | 2026 | richmondsogo/bottom-pot

Caught suspected data contamination in Bottom Pot, purged synthetic Greenhouse records, and restored a clean verified dataset. A plausible-looking listing is worse than useless if people can't trust it.

## Improving the job-source pipeline
2026-11-12 | Building | 2026 | richmondsogo/bottom-pot

Merged a Lever quality-pipeline upgrade into Bottom Pot. A job search engine is only as good as the roles coming in, so source coverage and listing quality have to move together.

## Open-sourcing Camera Monitor after SIWES
2026-10-15 | Systems · Work | 2026 | richmondsogo/camera-ping

Packaged [Camera Monitor](/projects/camera-ping) as a self-contained offline Windows installer for Hikvision camera fleets during my Krones rotation, complete with embedded Python, 14-day rotating SQLite backups, and clean operator docs.

## Shipping Nabu for fast textbook lookup on Telegram
2026-10-10 | Systems | 2026 | richmondsogo/Nabu

Built [Nabu](/projects/nabu) with SQLite FTS5, SingleFlight request deduplication, and multi-mirror fallback so repeat textbook searches resolve in under 1ms on mobile.

## Starting Daybreak
2026-09-24 | Building | 2026 | richmondsogo/Daybreak

Built the first IMAP ingestion worker to pull Medium Daily Digest emails out of Gmail into clean Markdown because reading long posts inside an inbox felt awful.

## Starting Bottom Pot
2026-09-01 | Building | 2026 | richmondsogo/bottom-pot

Started with a rough Playwright script hitting Greenhouse and Ashby because "Remote" job boards kept wasting my time on US-only forms.

## Building Pseudo-Scribe v1 and Clear Lines
2026-08-14 | Building · Desktop | 2026 | richmondsogo/clear-lines

Built [Clear Lines](/projects/clear-lines), a local-only Tauri v2 + Rust scratchpad on Windows, and started [Pseudo-Scribe](/projects/pseudo-scribe) to compile university syllabi into clean LaTeX PDFs with locked notation.

## Choosing a practical SIWES placement
August | Work · Learning | 2026

Picked an industrial training placement across IT infrastructure and Supply Chain in Lagos at Krones LCS Center West Africa. Shipping for non-engineers on locked-down Windows machines taught me more discipline than side projects ever did.

## Changing my technical direction
Earlier in 2026 | Learning | 2026

Moved my career focus away from pure UI/UX toward software engineering, with machine learning and intelligent systems as the longer-term target. Python became my primary language, and I made a rule to learn fundamentals by hand instead of letting AI do the thinking for me.

## Exploring a left-hand bias HCI question
Earlier in 2026 | Research · Product thinking | 2026

Started looking at a thesis direction around left-hand bias in mainstream mobile layouts: how default thumb zones quietly make everyday interfaces worse for left-handed users, and what genuinely balanced layouts look like.

## Building Downtown for campus trading
Late 2025 | Full-Stack | 2025

Shipped [Downtown](https://downtown-web-five.vercel.app) with Django REST, PostgreSQL, and Next.js so university students could browse campus listings cleanly and close deals straight on WhatsApp.

## First backend internship at Dalinksride
Aug – Oct | Work | 2025

Worked on live backend operations and kept ICT certification exam infrastructure stable during live sittings in Lagos.
