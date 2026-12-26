---
name: "Canji"
slug: "canji"
order: 3
tagline: "Zero-telemetry browser extension that converts prices in place across 170+ currencies"
status: "Shipped"
year: "2026"
category: "Browser Extension"
liveUrl: "https://canji-nu.vercel.app"
repoUrl: "https://github.com/richmondsogo/canji"
storeUrl: "https://addons.mozilla.org/en-US/firefox/addon/canji/"
storeLabel: "Firefox Add-ons"
featured: true
summary: "Named after the Hausa word for change or exchange, Canji detects foreign prices on any webpage and converts them directly in place without breaking layouts or sending browsing history to a server."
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

Shopping on international sites from Nigeria turns every price you encounter and want to convert into a trip to the calculator or having to open another tab, and most existing converter extensions inject sloppy markup. If you decide to change the site to **Nigeria**, you usually lose access to the products that brought you there in the first place. 

## How it works

- Five-layer currency detector inspects explicit symbols, JSON-LD and OpenGraph priceCurrency tags, country TLDs, site overrides, and bare dollar preferences.
- Original text nodes and split e-commerce fragments (like Amazon whole/fraction spans) are tracked in a local WeakMap so clicking Show original restores the DOM byte-for-byte.
- Three-tier anonymous exchange rate engine queries the European Central Bank first, falls back to Fawaz Currency API CDN mirrors, and ships an offline rate table.
- Floating on-page toolbar renders inside Shadow DOM; every surface uses native DOM APIs and React JSX with zero innerHTML.

## Tradeoffs & decisions

- Kept the content script in plain minified JS (~119 KB) with zero external font downloads so pages never stutter on load.
- Shipped on Firefox Add-ons first with 134 unit tests and 15 Playwright E2E suites while Chrome Web Store review is queued.
