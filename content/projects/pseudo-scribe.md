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

## Where long AI study notes break

Generating a single tutorial chapter with an LLM is easy. Generating a 10-chapter university course book is where the wheels fall off: by chapter three, symbol names drift, Markdown-to-LaTeX converters break on tables, unescaped `%` characters silently comment out the rest of a line, and safety refusals slip into output files. Worse, one rate limit or dropped socket forces you to pay for earlier chapters all over again.

Pseudo-Scribe v1 solved those failure modes as a Python CLI (`pdflatex` + multi-provider LLM runner across Gemini, Groq, OpenRouter, and DeepSeek).

## Locked notation and direct LaTeX compilation

Instead of trusting prompts alone to stay consistent, the pipeline enforces four mechanics in code:

- **Append-only terminology registry:** `terminology.json` is seeded from the course outline before Chapter 1. New terms discovered during writing are merged under a mutex lock, and earlier definitions are never overwritten.
- **Direct LaTeX fragments:** The writer emits LaTeX body fragments directly (`\section`, `booktabs`, `tabularx`/`longtable`, Latin Modern), skipping lossy Markdown conversion passes.
- **Resumable state and guardrails:** Progress lives in `generation_state.json`, so interrupted runs pick up without repeating API calls. Outputs are scanned for refusals, raw markdown fallbacks, delimiter leaks, and unescaped `%` before assembly.
- **Verified compilation:** `pdflatex` runs three passes to resolve cross-references and the table of contents, then checks `main.error.log` for hidden failures.

<PseudoScribeDemo />

## Pivoting to pure-Markdown single-file skills

After using the CLI, I hit a distribution wall: web apps like Gemini App, Claude App, and ChatGPT reject or strip bundled Python scripts. At the same time, testing parallel subagents per chapter burned tokens while bringing terminology drift right back.

I repackaged the workflow in `pseudo-scribe-skills` as four zero-script, single-file `SKILL.md` skills (installable via `npx skills add richmondsogo/pseudo-scribe-skills`). Batching 2 to 3 chapters per turn inside one warm prompt cache cut wasted overhead and kept notation tight, while the deterministic Python compiler stayed cleanly separated under `tools/` for offline batch builds.

| Skill | Triggers when | Output dropped in `./` |
| --- | --- | --- |
| `pseudo-scribe` | Full lecture notes or multi-format bundles | `<Slug>.pdf` (classic LaTeX layout), `.docx`, `.html`, `.md`, plus optional slides and Anki |
| `lecture-slides` | Presentation deck only | `<Slug>_Slides.pptx` (16:9 widescreen with speaker notes) |
| `study-pack` | Exam revision pack only | `<Slug>_Anki.tsv` and `<Slug>_Study_Guide.md` |
| `academic-prose` | Technical writing and math checks | Shared drafting rules, plain prose, and verified worked examples |

> [!note] Verification rule
> Worked math, checksums, and algorithm traces are checked numerically before prose is finalized, and temporary LaTeX build files are removed automatically after a clean pass.
