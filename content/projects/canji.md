---
name: "Canji"
slug: "canji"
order: 3
tagline: "Browser extension that converts foreign store prices right on the page"
status: "Shipped"
year: "2026"
category: "Browser Extension"
liveUrl: "https://canji-nu.vercel.app"
repoUrl: "https://github.com/richmondsogo/canji"
storeUrl: "https://addons.mozilla.org/en-US/firefox/addon/canji/"
storeLabel: "Firefox Add-ons"
featured: true
summary: "Named after the Hausa word for change. Detects prices on any storefront and converts them in place without breaking layouts or sending page data to a server."
media:
  video: "/media/projects/canji.webm"
  poster: "/media/projects/canji-poster.webp"
  caption: "Toggling between original, in-place, and side-by-side currency modes."
stack:
  - JavaScript
  - React
  - Manifest V3
  - Shadow DOM
  - Playwright
  - Tailwind CSS
tags:
  - published
---

## The friction

Shopping on international sites from Nigeria turns every price into a trip to a calculator or another tab. If you decide to change the site to **Nigeria**, you usually lose access to the products that brought you there in the first place.

## How it works

- A five-layer detector figures out which dollar a bare `$` means from symbols, page metadata, and TLDs.
- Original text nodes live in a local `WeakMap` so Show original puts the exact DOM back byte-for-byte.
- Exchange rates come from the European Central Bank first, with public CDN mirrors and an offline fallback.

## Tradeoffs & decisions

- Kept the content script at 119 KB with zero external fonts so pages never stutter on load.
- Shipped on Firefox Add-ons first backed by 134 unit tests and 15 Playwright browser checks.
