# Portfolio Context

Personal portfolio, built-in Obsidian vault (`content/`), and technical writing hub for Richmond Olorunsogo (`richmondsogo.vercel.app`).

## Goals

- Present real shipped engineering work (`Bottom Pot`, `Daybreak`, `Canji`, `Pseudo-Scribe`, `Camera Monitor`, `Nabu`, `Clear Lines`, `Downtown`) with honest architecture notes and direct links.
- Treat `content/` inside this repository as a full Obsidian vault (`pages/`, `projects/`, `writing/`, `til/`, `assets/`, `templates/`) where almost all site copy is editable in plain Markdown and pushing to `main` (via Obsidian Git or CLI) triggers CI checks (`pnpm check && pnpm build`) and safely deploys static HTML to Vercel.
- Show live Spotify `currently-playing` and `recently-played` listening history on `/listening` via Spotify Web API without exposing a personal Spotify profile link.
- Ship fast static edge pages with complete SEO metadata (dynamic OpenGraph cards, JSON-LD, sitemap, robots, `llms.txt`) and first-party Vercel Analytics + Speed Insights.

## Non-Goals

- No user accounts, comment databases, or third-party tracking pixels.
- Unpublished draft notes inside `content/writing/` and `content/til/` remain excluded from production routes, feeds, and sitemaps unless explicitly tagged `published`.
