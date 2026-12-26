---
title: "A WeakMap undoes in-place price edits byte-for-byte"
date: "2026-12-09"
project: "Canji"
initialLikes: 37
tags:
  - published
  - dom
---

Dividing back by the exchange rate leaves rounding drift and mangles split Amazon price spans. Storing original nodes in a `WeakMap` lets Show original put the exact DOM back while garbage collection cleans up scrolled-away items.
