---
title: "Building Pseudo-Scribe: From Messy Slides to Typeset Lecture Notes"
slug: "a-friend-showed-me-what-good-notes-looked-like"
date: "2026-09-23"
summary: "Building Pseudo-Scribe before an IFT 212 exam to turn messy lecture slides into consistent LaTeX study notes."
tags:
  - programming
  - ai
  - software-engineering
  - published
---

**What it is:** a Python CLI that turns a course outline and learning outcomes into a typeset PDF of lecture notes.

**Built with:** Python, LLM APIs (DeepSeek), LaTeX. I designed the workflow, directed Codex through most of the implementation, and tested the results.

**So far:** about 550 pages across five courses during testing, for **$1.96**.

## The problem

A few weeks before an exam for IFT 212 (Computer Architecture and Organization, if you want the full, joyless title), I was doing what I’d done too many times before: trying to turn bad lecture slides into something I could actually study from.

Then a friend at another university sent me his notes. I kid you not, completely different animal. Detailed, properly structured, typeset like an actual textbook. I remember reading that PDF and thinking: what’s stopping me from making this *myself*?

## The thirteen-chapter problem

My first version was manual in the most painful sense of the word. One prompt took the course outline and a chapter number and generated the content. A second turned that into LaTeX. Then I copied the LaTeX into OpenAI’s Prism to compile it.

Thirteen times. Once for every chapter.

The output was good, which made the tedium worse. Why was I in the middle, hand-carrying text from one box to another, when computers are *far* better than us at repetitive tasks?

Then came the second problem: **consistency**. I could tell the model to keep terminology consistent, and it would nod along and then do what it *liked* by chapter five. In lecture notes, that’s a *huge* problem. A student shouldn’t have to wonder whether two slightly different definitions describe the same idea.

## Turning it into a system

I didn’t want another chatbot that could “make notes.” Every LLM can already do that, badly or spectacularly depending on the day. I wanted something narrow: feed it a course outline, get back a coherent, typeset lecture note.

So, piece by piece, the manual workflow became a pipeline:

`course outline → structure → terminology → chapter generation → QA → LaTeX → PDF`

Strip away the drama and it’s a Python script, a set of prompts in .txt files, and a workspace for each course. What makes it work is a handful of decisions.

## The decisions that mattered

**Small units, not one giant prompt.** Each chapter is generated on its own. If Chapter 7 fails, Chapters 1 to 6 are still good, and I don’t burn tokens redoing them.

**A terminology registry outside the model.** “Just remember what you said earlier” is not what one would call a sound strategy. When a term is defined, the system stores it and feeds it back whenever it comes up again. **The first definition wins.** If a later chapter tries to redefine it, the conflict gets flagged.

**Persistent state.** Wifi drops. Laptops die. Pseudo-Scribe knows which chapters are done and picks up where it left off. The model is only one part; the system around it has to hold up when something fails.

**QA as its own stage.** It catches certain classes of problems and runs enhancement passes, and diagrams got noticeably better for it. It is *not* a fact-checking oracle. You still have to read what it gives you.

**LaTeX as part of the product.** Typesetting is what made my friend’s notes feel like a textbook, so it was non-negotiable. It was also *a lot* of work: diagrams wandering off the page, broken tables of contents, wrong page numbers. I’d find what broke, have Codex fix it, and run it again.

## Picking the API

Groq was *genuinely* fast, but the rate limits made it unworkable for long runs. OpenRouter was inconsistent and occasionally glacial. Gemini kept hitting quota problems.

Eventually I paid for DeepSeek. “Free tier is for playing, paid tier is for building.” Boy, oh boy, was that *spot on*. I never hit a rate limit, and five detailed Computer Science lecture notes, averaging 110 pages, cost $1.96 in total (roughly $0.53 per million tokens).

## Directing instead of typing

I didn’t write a lot of code for Pseudo-Scribe. **I directed most of it.**

Before this, “AI coding” meant autocomplete with delusions of grandeur. This was different. I could describe a problem, hand over correct examples, lay out constraints, look at the result and point at what was broken.

The engineering calls were still mine. So was the testing, and so was pulling Codex back when it strayed. I spent my time deciding *what the software should do*.

## What’s next

It’s useful, but not finished. The codebase has patchwork to clean up, the interface is functional but not pretty, and the diagramming could be more varied. After cleanup, I’d like to turn it into a ChatGPT plugin, so you can say “make Chapter 4 more detailed” instead of starting over.

What I *won’t* do is turn it into an AI education platform. Its value is in being narrow. I want to hand it my course outline and get my lecture notes. Chikena.

Code: [Pseudo-Scribe](https://github.com/richmondsogo/pseudo-scribe)
