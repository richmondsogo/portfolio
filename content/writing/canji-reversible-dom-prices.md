---
title: "How Canji converts prices on Amazon without breaking the page"
slug: "canji-reversible-dom-prices"
date: "2026-12-10"
summary: "Five-layer currency detection, WeakMap DOM restoration, Shadow DOM toolbar isolation, and zero telemetry inside a 119 KB content script."
tags:
  - extensions
  - javascript
  - published
---

Shopping on foreign websites from Nigeria turns ordinary browsing into constant mental arithmetic. You see `€249.00` or `$39.99`, open a new tab, search USD to NGN, wonder if that `$` is Canadian or Australian, and lose your place in the cart.

I built [Canji](https://canji-nu.vercel.app) (from the Hausa word *canji*, meaning change or exchange) to fix that annoyance without turning my browser into a laggy tracking billboard.

## Why naive regex replacement breaks real stores

If you only test a price converter on plain text paragraphs, a simple regex looks like it works. The minute you open Amazon or a modern React storefront, prices aren't single text nodes anymore.

They look like this:

```html
<span class="a-price">
  <span class="a-price-symbol">$</span>
  <span class="a-price-whole">129<span class="a-price-decimal">.</span></span>
  <span class="a-price-fraction">99</span>
</span>
```

If you rewrite individual text nodes independently, you get mangled strings or lose the cents completely. Canji's page scanner detects both plain text prices (including ranges like `$20 - $35` and European decimals like `1.299,00 €`) and split multi-element containers before converting the assembled numeric value.

## Byte-exact undo with a WeakMap

One rule I refused to compromise on: clicking **Show original** has to restore the page identically, not divide the converted amount back by the exchange rate and leave rounding artifacts behind.

Every time Canji modifies a text node or split price container, it stores the original DOM state in a local `WeakMap` keyed by the node itself.

- Clicking **Show original** restores the exact original markup byte-for-byte.
- When an infinite-scroll storefront removes old product cards from the DOM, the `WeakMap` releases them automatically with zero memory leaks.

## Figuring out which dollar `$` means

A bare `$` sign could be USD, CAD, AUD, NZD, SGD, or HKD. Guessing USD blindly gets annoying on `.ca` or `.com.au` stores. Canji runs a five-layer detector in order:

1. Unambiguous symbols and ISO 4217 codes (`₦`, `€`, `£`, `CA$`, `AU$`, `JPY`).
2. Page structured metadata (`JSON-LD priceCurrency`, OpenGraph `og:price:currency`, and microdata).
3. Top-level domain and `<html lang>` hints (`.co.uk`, `.de`, `.com.ng`, `.co.jp`).
4. Your per-site override if you locked a domain in the popup.
5. Your chosen default dollar setting.

> [!important] Zero telemetry and zero innerHTML
> Webpage text never leaves the browser tab. The floating toolbar mounts inside Shadow DOM so host CSS can't distort it, and every UI element is created through native DOM APIs or React JSX without a single `innerHTML` call.

Exchange rates come from the European Central Bank via Frankfurter first, falling back to two public CDN mirrors and an offline fallback table across 170+ currencies. Canji v2.0 is live on [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/canji/) backed by 134 unit tests and 15 Playwright browser suites.
