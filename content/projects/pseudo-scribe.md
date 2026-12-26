---
name: "Pseudo-Scribe"
slug: "pseudo-scribe"
order: 4
tagline: "Syllabus-to-LaTeX lecture notes and pure-Markdown agent skills"
status: "Active"
year: "2026"
category: "Applied AI & Publishing"
repoUrl: "https://github.com/richmondsogo/pseudo-scribe-skills"
featured: true
summary: "Compiles a course outline into a Latin Modern LaTeX PDF textbook with locked notation, plus four standalone Markdown skills for coding agents."
stack:
  - Python
  - LaTeX
  - pdflatex
  - Markdown
  - Agent Skills
  - pytest
tags:
  - published
---

## The friction

Long AI study notes drift in terminology by chapter three and fail LaTeX builds silently.

## How it works

- Locks canonical definitions and symbols in a registry before chapter one so later chapters cannot contradict earlier ones.
- Generates LaTeX directly, cleans escaping bugs, and resumes interrupted runs without repeating API calls.
- Packages the workflow as zero-script `SKILL.md` files that drop straight into Claude, Codex, and Gemini.

## Tradeoffs & decisions

- Batched chapters in one session instead of fanning out subagents to cut token waste and notation drift.
- Separated the offline Python compiler under `tools/` so the skills directory stays plain inspectable Markdown.
