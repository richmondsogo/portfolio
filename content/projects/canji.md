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

## Why naive regex fails on real stores

Shopping on international sites from Nigeria turns every price into mental arithmetic or a new tab. Changing a store's country setting to **Nigeria** often hides the exact products you came for.

A regex looks fine on plain paragraphs, then immediately breaks on Amazon and modern React storefronts where prices are split across nested elements:

```html
<span class="a-price">
  <span class="a-price-symbol">$</span>
  <span class="a-price-whole">129<span class="a-price-decimal">.</span></span>
  <span class="a-price-fraction">99</span>
</span>
```

Rewriting those text nodes one by one mangles the layout and drops cents. Canji's scanner handles plain text prices, ranges (`$20 - $35`), European formatting (`1.299,00 €`), split multi-element containers (`.a-price-whole` / `.a-price-fraction` and `<sup>` cents), and open Shadow DOM components.

## Five-layer currency detection

A bare `$` sign could mean USD, CAD, AUD, NZD, SGD, or HKD. Rather than guessing USD on every `.ca` or `.com.au` store, Canji runs five checks in order:

| Layer | Signal checked | Example |
| --- | --- | --- |
| 1. Explicit symbols & codes | Unambiguous glyphs and ISO 4217 prefixes | `₦`, `€`, `£`, `CA$`, `AU$`, `zł`, `JPY` |
| 2. Structured page metadata | JSON-LD `priceCurrency`, OpenGraph, microdata | `product:price:currency` |
| 3. Domain and locale | ccTLD and `<html lang>` hints | `.co.uk` -> `GBP`, `.de` -> `EUR`, `.com.ng` -> `NGN` |
| 4. Per-site rule | User's locked currency pair for the hostname | `ebay.com`: `Always` (`USD -> NGN`) |
| 5. Default dollar fallback | User preference for ambiguous `$` symbols | `Which dollar is "$"?` |

## Byte-exact undo with a WeakMap

Dividing a converted price back by the exchange rate leaves rounding artifacts behind. Every time Canji edits a text node or split price container, it stores the original DOM state in a local `WeakMap` keyed by the node itself.

- Clicking **Show original** restores the exact original markup byte-for-byte.
- When an infinite-scroll grid discards offscreen cards, garbage collection cleans up the `WeakMap` entries automatically with zero memory leaks.

<CanjiDemo />

## Rates, isolation, and release discipline

- **Three-tier rate engine:** Covers 162 ISO 4217 fiat currencies and 14 cryptocurrencies. Primary rates come from the European Central Bank via Frankfurter, falling back to jsDelivr CDN and Cloudflare Pages mirrors of the Fawaz Currency API, then an offline fallback table.
- **Shadow DOM toolbar:** Host site CSS cannot warp the floating bar, and users can switch between **Replace in place**, **Beside original**, and **Replace and highlight** on the fly.
- **Lean bundle:** The minified content script is 119 KB (~433 KB packaged ZIP) with zero external fonts so pages do not stutter on load.

> [!important] Zero telemetry and zero innerHTML
> Webpage text never leaves the browser tab. There are no analytics scripts, accounts, or tracking beacons, and every UI element is created through native DOM APIs (`createElement`, `textContent`) or React JSX without a single `innerHTML` call.

Canji v2.0 is live on [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/canji/), verified by 134 unit tests, 15 Playwright browser E2E suites, and 0 `web-ext` lint errors.

[[canji-reversible-dom-prices|Read the technical breakdown]]
