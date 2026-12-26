---
title: "Publishing from Obsidian by flipping one tag"
slug: "publishing-from-obsidian-with-a-tag"
date: "2026-12-26"
summary: "How this site turns local Obsidian Markdown notes inside the repo vault into verified, statically compiled MDX pages, wikilinks, and RSS entries with zero CMS drag."
tags:
  - obsidian
  - tooling
  - published
---

One thing Brian Lovin got dead right in his writing about personal sites is that publishing friction quietly kills consistency. If posting a 400-word note means logging into a CMS dashboard, re-uploading screenshots, and re-formatting code fences twice, the draft dies in your notes folder.

So I turned the `content/` directory of this repository into a standalone Obsidian vault (`writing/`, `til/`, `assets/`, and `templates/`). Opening `content/` in Obsidian gives me only the notes that belong on the site without `node_modules` clutter, and publishing runs on one switch: **a `published` tag**.

## How the tag gate works

Every article on `/writing` and every short note on `/til` is a plain `.md` file. A note goes live when any of these are true in Obsidian:

- `tags` in Properties contains `published`
- `status` is set to `published`
- `published: true` is set in frontmatter
- An inline `#published` tag appears in the note

```yaml
---
title: "My new note"
date: "2026-12-26"
tags:
  - systems
  - published
---
```

Flip `published` back to `draft` (or remove it), and the note disappears from production builds, `/sitemap.xml`, `/llms.txt`, and `/writing/rss.xml` on the next push. While running locally with `pnpm dev`, unpublished drafts still appear with a quiet `Draft` label so I can check typography and code blocks before shipping.

## Keeping Obsidian syntax safe in production

I didn't want to write "blog Markdown" differently from "vault Markdown," and I didn't want a stray `< 50ms` or `{slug}` in a note to crash MDX in production. The preprocessor in `src/lib/obsidian.ts` handles native Obsidian syntax at build time without touching code blocks:

- **Wikilinks** like `[[bottom-pot-country-eligibility|Bottom Pot]]` resolve automatically to `/writing/bottom-pot-country-eligibility` when the target note is published, or fall back to plain text when the target is still private.
- **Callouts** (`> [!note]`, `> [!tip]`, `> [!warning]`) compile into quiet styled `<Callout />` blocks.
- **Image embeds** (`![[diagram.png]]`) paste straight into `content/assets/` in Obsidian and sync cleanly into `public/images/writing/` during `prebuild`.
- **MDX safety checks** strip Obsidian `%% comments %%` and HTML comments, escape stray curly braces and non-tag angle brackets, and run real `compileMDX` tests across every published note before Vercel promotes a deploy.

> [!tip] Verified vault-to-prod deploys
> Pushing a tag change to `main` (from Git, Obsidian Git, or `pnpm publish:vault`) runs GitHub Actions CI and Vercel's `pnpm check && pnpm build` gate. If a note has broken YAML or fails MDX compilation, the deploy aborts cleanly and the last working production site stays online untouched.

No database queries on page load, no paid headless CMS, and private drafts stay invisible until explicitly tagged `published`.
