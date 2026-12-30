---
title: "MDX & Interactivity Guide"
draft: true
---

# MDX & Interactivity Guide

This note starts with an underscore (`_`), so the site skips it completely. It will never appear on `/writing`, RSS, or the sitemap. Keep it pinned here in `content/writing/` as your cheat sheet whenever you want to add structure or interactive React pieces to an essay.

Every `.md` file in `content/writing/` already compiles through MDX. You do not need to rename files to `.mdx`.

## 1. What works right now in plain `.md` (no code needed)

- **Tables and fenced code blocks:** standard Markdown tables and ` ```ts ` blocks work out of the box with Shiki syntax highlighting and a copy button.
- **Obsidian callouts:** use `> [!note]`, `tip`, `warning`, `important`, `info`, `caution`, or `quote` with an optional title:

```md
> [!tip] Keep it simple
> Start with plain prose, then add a widget only if it explains something faster.
```

- **Highlights:** `==highlighted text==` turns into `<mark>highlighted text</mark>`.
- **Wikilinks:** `[[some-published-slug|Link Text]]` links to another published essay; unpublished targets fall back to plain text.
- **Images from `content/assets/`:** paste screenshots as `![[shot.png|Alt text]]`. Build and dev scripts copy them into `public/images/writing/` automatically.
- **Native HTML helpers:** `<details><summary>Open me</summary>Hidden text</details>`, `<kbd>Ctrl</kbd>`, `<sup>2</sup>`, `<sub>i</sub>`.
- **Private notes:** `%% hidden note %%` gets stripped before the page builds.

## 2. Existing interactive widgets you can drop into any essay

Put any of these on its own line with a blank line above and below it. Obsidian will show the raw tag; `pnpm dev` and the live site render the real widget.

- `<CanjiDemo />`
- `<BottomPotDemo />`
- `<DaybreakDemo />`
- `<CameraMonitorDemo />`
- `<NabuDemo />`
- `<PseudoScribeDemo />`

Example:

```md
Here is how the converter updates prices without touching a server:

<CanjiDemo />

Notice how the original text nodes restore cleanly when toggled off.
```

## 3. Adding a brand-new interactive component (3 steps)

### Step 1: Create the React component

Create a `"use client"` file under `src/components/mdx/MyWidget.tsx`. Match the site's monochrome Tailwind tokens (`border-border-subtle`, `bg-surface-dim`, `text-on-surface`, `text-secondary`):

```tsx
"use client";

import { useState } from "react";

export function MyWidget({ label = "Tap to toggle" }: { label?: string }) {
  const [on, setOn] = useState(false);

  return (
    <div className="my-6 rounded-[10px] border border-border-subtle bg-surface-dim p-4">
      <button
        type="button"
        onClick={() => setOn((prev) => !prev)}
        className="rounded-[6px] border border-border bg-surface px-3 py-1.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
      >
        {label}: {on ? "On" : "Off"}
      </button>
      <p className="mt-2 text-sm text-secondary">
        {on ? "State is live inside this essay." : "Zero extra JS ships on posts without this tag."}
      </p>
    </div>
  );
}
```

### Step 2: Register it in two files

1. Add the tag name to `REGISTERED_MDX_COMPONENTS` in `src/lib/mdx-tags.ts` so the Obsidian sanitizer does not escape `<MyWidget />` into plain text:

```ts
export const REGISTERED_MDX_COMPONENTS = [
  "CanjiDemo",
  "CameraMonitorDemo",
  "BottomPotDemo",
  "DaybreakDemo",
  "NabuDemo",
  "PseudoScribeDemo",
  "MyWidget",
] as const;
```

2. Lazy-load it inside `OPTIONAL_DEMO_COMPONENTS` in `src/components/mdx/MdxContent.tsx` (lazy loading keeps plain prose essays completely free of widget JavaScript):

```ts
const MyWidget = dynamic(() =>
  import("@/components/mdx/MyWidget").then((m) => m.MyWidget)
);
```

Then add `MyWidget` to the `OPTIONAL_DEMO_COMPONENTS` object.

### Step 3: Use it, preview it, and ship it

1. Place `<MyWidget label="Try it" />` on its own line in your essay (keep `draft` in `tags` while testing).
2. Run `pnpm dev` and check the post on localhost.
3. Run `pnpm check` to confirm types, lint, and MDX compilation pass.
4. Commit and push with normal `git` (Obsidian Git only commits `content/`, so new files in `src/` need a normal git push).

## 4. Three gotchas to remember

1. **Always add blank lines** above and below `<YourComponent />` so MDX parses it as a standalone block instead of inline text inside a paragraph.
2. **Pass props as strings** (`label="Try it"`), not `{curlyBraces}`. The Obsidian sanitizer escapes `{...}` in prose so writing about objects or template strings never crashes the build.
3. **Code changes in `src/` need normal git**, not just Obsidian Git. Pure prose edits in `content/` still publish fine through Obsidian Git or `pnpm publish:vault`.
