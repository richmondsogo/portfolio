# richmondsogo.vercel.app

Personal site, project archive, and technical writing home for Richmond Olorunsogo.

Live at [richmondsogo.vercel.app](https://richmondsogo.vercel.app).

![Home page in light mode](docs/assets/home-light.png)

## Why it is built this way

Every route stays purely static at the edge with zero Vercel ISR Writes (`/listening` ships as a static shell and refreshes live Spotify history through a CDN-cached `/api/listening` endpoint with `s-maxage=300`) so pages load immediately without waiting on a CMS or runtime database. Theme follows native OS light and dark preferences via CSS media queries, UI and prose use `Inter` (`subpixel-antialiased`) paired with restrained `IBM Plex Mono` for code and tabular dates, and select structural seams use Daybreak's `┼──` colophon divider and purple highlight tint.

| Dark mode | Full-screen navigation |
| --- | --- |
| ![Home page in dark mode](docs/assets/home-dark.png) | ![Navigation menu overlay](docs/assets/nav-overlay.png) |

| Technical writing | Minimal changelog |
| --- | --- |
| ![Writing article with Shiki code block](docs/assets/writing-article.png) | ![Minimal activity changelog](docs/assets/activity-light.png) |

## Built-in Obsidian vault (`content/`)

The repository's `content/` directory is a ready-to-open Obsidian vault where almost every piece of text on the site lives as plain Markdown (zero `node_modules` or source-code clutter):

- Open `content/` in Obsidian (**Open folder as vault → `portfolio/content`**)
- **`content/pages/`** — Edit static site copy directly: `Home.md` (bio, social links, section labels), `About.md` (editorial intro + work/presentations), `Changelog.md`, `AMA.md`, `Stack.md` (Markdown table), and `Reading List.md` (Markdown table)
- **`content/projects/*.md`** — One note per project (flip `published` tag to show/hide; projects with `liveUrl` link straight to the live app from the home, about, and nav lists while keeping `/projects/[slug]` for case-study notes)
- **`content/writing/*.md`** — Long-form articles rendered at `/writing/[slug]`
- **`content/til/*.md`** — Short engineering notes rendered at `/til`
- Inline Markdown (`**bold**`, `*italic*`, `` `code` ``, `==highlight==`, `~~strike~~`, `[label](url)`) renders across all vault-backed pages, projects, TILs, changelog entries, AMA answers, stack notes, and reading notes.
- **`content/assets/`** — Screenshots pasted in Obsidian (`![[diagram.png]]` auto-syncs into `public/images/writing/` during `predev` and `prebuild`)
- **`content/templates/`** — Starter templates (`New Article.md`, `New Project.md`, `New TIL.md`)

### Obsidian Git setup (push straight from Obsidian)

1. Install & enable **Git** (`obsidian-git`) in Obsidian Community Plugins.
2. Under **Settings → Git → Advanced**, leave **Repository folder within the vault** empty and toggle **ON** **Limit file operations to the vault** (Git auto-detects the parent `portfolio/.git` repo and scopes staging strictly to `content/`).
3. Run `Ctrl+P` → **Git: Commit-and-sync** whenever you edit copy or flip a `published` tag (or run `pnpm publish:vault` from your terminal).

### Tag-to-publish workflow

Flip any note live by adding `published` to its Obsidian Properties (or `status: published`, `published: true`, or inline `#published`):

```yaml
---
title: My Article Title
date: 2026-12-26
summary: One crisp sentence for SEO and OpenGraph.
tags:
  - published
  - systems
---
```

Remove `published` (or set `draft: true`) to hide a note from production, `/sitemap.xml`, and `/llms.txt`. Drafts stay visible locally during `pnpm dev` with a quiet `Draft` label.

Supported Obsidian syntax is preprocessed safely for production MDX without touching code blocks:

- `[[Page Name]]` and `[[slug|Label]]` wikilinks
- `> [!note]`, `> [!tip]`, `> [!warning]`, `> [!important]` callouts
- `==highlighted text==` marks
- `![[embedded-image.png]]` assets from `content/assets/`
- Automatic stripping of Obsidian `%% comments %%` / HTML comments and safe escaping of raw prose `<` / `{}` so everyday Markdown never crashes MDX in production

### Safe CI & auto-deploy on git push

Push changes directly from Git, Obsidian Git, or via:

```bash
pnpm publish:vault
```

Every push to `main` is gated twice before touching production:

1. **GitHub Actions** (`.github/workflows/ci.yml`) runs `pnpm check` (TypeScript, ESLint, Vitest YAML/frontmatter/slug/date/MDX-compilation/SEO/copy tests) and `pnpm build`.
2. **Vercel** (`vercel.json`) runs `pnpm check && pnpm build` before promoting a new deployment. If a note has malformed YAML or broken syntax, the deploy fails safely and the last live production version stays online.

## Live Spotify Listening on `/listening`

`/listening` displays live `currently-playing` and infinite-scroll `recently-played` tracks from Spotify Web API in a full-width album-artwork table (no personal Spotify profile link is exposed), while `/changelog` stays a dedicated minimal shipping log.

- **Zero Vercel ISR Writes:** The page builds statically (`force-static`) and loads additional batches on scroll through `/api/listening?offset=<n>&limit=25` cached at the Vercel Edge CDN (`s-maxage=300, stale-while-revalidate=3600`).
- **Growing long-term archive:** `.github/workflows/sync-listening.yml` runs `scripts/sync-listening.mjs` every 2 hours and appends newly played Spotify tracks onto an orphan `listening-data` branch (`history.json`) without touching `main`, avoiding extra Vercel rebuilds and Obsidian Git conflicts.

Configure locally in `.env.local` and run the one-time OAuth helper:

```bash
pnpm spotify:auth
```

Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` in Vercel environment variables for production.

## Architecture & SEO

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4
- **Code highlighting:** Build-time dual-theme Shiki (`github-light` / `github-dark-default`) with zero client syntax-highlighting JS
- **SEO & discovery:** Canonical metadata, dynamic `next/og` social cards (`/` and `/writing/[slug]`), JSON-LD (`Person`, `WebSite`, `BlogPosting`, `SoftwareApplication`, `BreadcrumbList`), `/sitemap.xml`, `/robots.txt`, and `/llms.txt`
- **Telemetry:** `@vercel/analytics` and `@vercel/speed-insights` enabled automatically on Vercel deployments

## Local development & lab

```bash
pnpm install
pnpm dev
```

Verification and performance checks:

```bash
pnpm check        # TypeScript, ESLint, and Vitest vault/MDX/SEO/copy suites
pnpm build        # Syncs vault assets and builds static/ISR routes
pnpm start -p 3199
pnpm lab          # Route status, asset budgets, SEO tags, and draft exclusion audit
```

See [CONTEXT.md](CONTEXT.md) for scope and [DESIGN.md](DESIGN.md) for color, typography, and motion tokens.
