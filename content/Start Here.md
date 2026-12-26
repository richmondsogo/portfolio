# Portfolio Vault

Open this `content/` folder in Obsidian (**Open folder as vault → `portfolio/content`**). Almost every piece of copy on the website lives here as plain Markdown — no `node_modules` or app code clutter.

## Folders

- **`pages/`** — Edit all static site text directly:
  - `Home.md` — Bio paragraph, display name, SEO description, social links, and Home section descriptions.
  - `About.md` — Full About page prose (with standard Markdown links) plus Work & Presentations in Properties.
  - `Changelog.md` — Shipping updates on `/changelog` (`## Title`, then `YYYY-MM-DD | Project | repo`, then description).
  - `AMA.md` — Q&As on `/ama` (`## Question?`, then `YYYY-MM-DD | 18 likes`, then answer).
  - `Stack.md` — Daily tools and hardware in a visual Obsidian Markdown table.
  - `Reading List.md` — Books and papers in a visual Obsidian Markdown table.
- **`projects/`** — One `.md` note per project. Flip `tags` between `draft` and `published` to show or hide a project.
- **`writing/`** — Long-form essays rendered at `/writing/[slug]`. Flip `published` tag to go live.
- **`til/`** — Short engineering notes rendered at `/til`. Flip `published` tag to go live.
- **`assets/`** — Screenshots pasted into Obsidian (`![[diagram.png]]` auto-syncs into `public/images/writing/` at build time).
- **`templates/`** — Starter templates (`New Article`, `New Project`, `New TIL`).

## Publishing with Obsidian Git (or CLI)

### Option 1: Directly inside Obsidian (Obsidian Git plugin)
1. In Obsidian: **Settings → Community Plugins → Browse → install & enable `Git`** (`obsidian-git`).
2. In **Settings → Git → Advanced**:
   - Leave **Repository folder within the vault** empty (`No folder selected`) and **Custom Git directory path** at `.git` (Git automatically finds the parent `portfolio/.git` repo).
   - Toggle **ON**: **Limit file operations to the vault** (scopes staging/commits strictly to `content/`).
3. Press `Ctrl+P` → **Git: Commit-and-sync** whenever you finish editing or flip a `published` tag.

### Option 2: From your terminal
Run `pnpm publish:vault` inside `C:\Users\Richmond\Desktop\Codebase\portfolio` — it runs all checks locally first, then commits and pushes `content/`.

## Why edits cannot break production

Every push to `main` (whether from Obsidian Git or CLI) passes two strict gates:
1. **GitHub Actions CI** validates all YAML frontmatter, Markdown tables, project fields, dates, slugs, full `compileMDX` compilation, SEO routes, and `next build`.
2. **Vercel** runs `pnpm check && pnpm build` before promoting to `richmondsogo.vercel.app`. If any file has malformed syntax, the deploy aborts safely and the previous live site stays online untouched.
