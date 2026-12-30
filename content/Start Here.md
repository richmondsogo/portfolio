# Portfolio Vault

Open `content/` in Obsidian (**Open folder as vault → `portfolio/content`**). Almost every piece of copy on the site lives here as plain Markdown.

## Folders

- **`pages/`** — `Home.md`, `About.md`, `Changelog.md`, `Stack.md`, `Reading List.md`, `Finds.md`
- **`projects/`** — One `.md` note per project (flip `published` tag to show/hide; projects with `liveUrl` open live from Home/About/nav and still get a case study at `/projects/[slug]`)
- **`writing/`** — Essays at `/writing/[slug]` (flip `published` tag to go live)
- **`assets/`** — Pasted screenshots (`![[image.png]]` auto-syncs into `public/images/writing/` at build time)
- **`templates/`** — Starters for new articles and projects

## Publishing

- **Obsidian Git:** Press `Ctrl+P` → **Git: Commit-and-sync** (with **Limit file operations to the vault** enabled in Git plugin settings).
- **Terminal:** Run `pnpm publish:vault`.

Every push to `main` runs `pnpm check && pnpm build` in GitHub Actions and Vercel before going live. Broken YAML or MDX fails safely without taking the live site down.
