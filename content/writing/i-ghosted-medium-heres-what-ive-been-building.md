---
title: "From Vibe Coding to Building BottomPot"
slug: "i-ghosted-medium-heres-what-ive-been-building"
date: "2026-04-06"
summary: "Quitting vibe coding, learning fundamentals by hand, and what I built after disappearing from Medium."
tags:
  - python
  - react
  - building
  - published
---

A few months ago, I posted on Medium for three days straight. Then I disappeared. No farewell post, no “I’ll be back.” I just stopped.

## The honest part

I was vibe coding. I had watched a video that said you don’t need to know how to code to build; just describe what you want and let AI handle it. So I did. I was building Downtown, a campus marketplace I want to make my final year project.

It got complex fast. I didn’t know what I was doing anymore, and not in the “this is hard but I’m learning” way. In the **“I don’t even know how to initialize a virtual environment”** way. I couldn’t navigate the terminal or import a library. I was building on a foundation that *didn’t exist*.

So I paused Downtown and went to learn Python.

## BottomPot

A month or two in, I had a small idea.

If you’ve applied for jobs online, you know the cycle. You find a listing on LinkedIn, click apply, and land on Ashby, Greenhouse, Lever, Workable or BambooHR. Job boards are mostly middlemen routing you to these platforms anyway. So what if I went straight to the source?

The name comes from something every Nigerian kid understands: scraping the bottom of the pot, where the real food is.

BottomPot is a Python CLI that searches Google through the Serper API, applies your filters (job title, remote preference, how far back to search) and pulls results straight from those platforms:

```text
python main.py --strategy serper --job-title "product designer" --no-remote --days-back 7
```

You get a CSV file and a JSON file. It started as a small script and grew into several working together, with configurable search strategies. It’s for developers and techies for now, but the goal is to make it useful for any job seeker.

## What’s next

BottomPot is a work in progress. Next comes a Postgres database with deduplication, to turn raw results into an actual data product. One feature at a time.

Downtown is still alive. I’ll solidify my Python, learn React properly and come back to it. I just won’t build on sand again.

## Why I’m back

Building in silence is fine. Building out loud is better. If you’ve realized you’re completely out of your depth, it doesn’t mean *stop*. It means **adjust**.

![[ghosted-medium-building.jpeg|BottomPot progress]]
