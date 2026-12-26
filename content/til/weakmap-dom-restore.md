---
title: "A WeakMap lets a browser extension undo in-place price edits byte-for-byte"
date: "2026-12-09"
project: "Canji"
initialLikes: 37
tags:
  - published
  - dom
---

Trying to convert a price back using the inverse exchange rate introduces rounding drift and breaks multi-span Amazon prices. Storing each original text node and split fragment in a `WeakMap` lets "Show original" put the exact original markup back while letting garbage collection clean up removed nodes.
