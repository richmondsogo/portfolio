# Portfolio Vault

Open this `content/` folder in Obsidian (`Open folder as vault -> portfolio/content`). Only content that belongs on the site lives here — no `node_modules` or app source clutter.

## Folders

- **`writing/`** — Long-form articles rendered at `/writing/[slug]`.
- **`til/`** — Short engineering notes rendered at `/til`.
- **`assets/`** — Screenshots and diagrams pasted into Obsidian (`![[diagram.png]]` auto-syncs into `public/images/writing/` at build time).
- **`templates/`** — Starter templates (`New Article` and `New TIL`) wired to Obsidian's Templates core plugin.

## Publishing with a tag

Add `published` to `tags` in Properties (or set `status: published`, `published: true`, or write `#published` in the note):

```yaml
---
title: "My note title"
date: "2026-12-26"
summary: "One crisp sentence for RSS and OpenGraph."
tags:
  - systems
  - published
---
```

- Removing `published` (or setting `draft: true`) hides the note from production, `/sitemap.xml`, `/writing/rss.xml`, and `/llms.txt` on the next push.
- While running `pnpm dev` locally, drafts stay visible with a `Draft` label so you can preview them before publishing.

## Safe publishing & checks

Push changes from Git (or Obsidian Git, or run `pnpm publish:vault` in the repo root):

1. **GitHub Actions CI** runs TypeScript, ESLint, full Obsidian frontmatter & MDX compilation tests, SEO checks, and a full `next build`.
2. **Vercel** runs `pnpm check && pnpm build` before promoting to `richmondsogo.vercel.app`. If a note has broken syntax or invalid YAML, the deploy fails safely and the last live production site stays up untouched.
