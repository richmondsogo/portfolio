---
name: "Pseudo-Scribe"
slug: "pseudo-scribe"
order: 4
tagline: "LaTeX university lecture note compiler and pure-Markdown agent skill suite"
status: "Active"
year: "2026"
category: "Applied AI & Publishing"
repoUrl: "https://github.com/richmondsogo/pseudo-scribe-skills"
featured: true
summary: "Started as a Python CLI that compiles a university syllabus into a Latin Modern LaTeX PDF textbook with a locked terminology registry, then evolved into a four-skill pure-Markdown suite for coding agents and web chats."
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

Long LLM-generated study notes drift in notation across chapters, repeat filler, and fail LaTeX compilation silently when raw text gets converted downstream.

## How it works

- Central terminology.json registry locks canonical definitions and symbols from the syllabus before Chapter 1; later chapters cannot overwrite earlier definitions.
- Generates LaTeX fragments directly, sanitizes unescaped percent comments and delimiter leaks, runs bounded cross-chapter QA, and compiles through three pdflatex passes.
- Resumable generation_state.json pipeline lets interrupted runs pick up without burning duplicate API calls.
- Companion pseudo-scribe-skills repo packages the workflow as single-file SKILL.md definitions with zero scripts so Claude, Gemini, Codex, and web chats accept them without execution friction.

## Tradeoffs & decisions

- Batched 2 to 3 chapters inside one cached session instead of fanning out parallel subagents, cutting token overhead and keeping terminology consistent.
- Kept the offline Python CLI separated under tools/ so the core skills directory stays 100% inspectable Markdown.
