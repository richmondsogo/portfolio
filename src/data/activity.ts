export interface ChangelogEntry {
  id: string;
  date: string;
  isoDate: string;
  project: string;
  repo?: string;
  title: string;
  detail: string;
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "portfolio-launch",
    date: "Dec 26, 2026",
    isoDate: "2026-12-26",
    project: "Portfolio",
    repo: "richmondsogo/portfolio",
    title: "Launched personal site with Obsidian tag-to-publish MDX pipeline",
    detail:
      "Static Next.js 16 build with full-screen navigation overlay, Shiki code blocks, dynamic OG images, RSS, and llms.txt.",
  },
  {
    id: "daybreak-offline-sw",
    date: "Dec 25, 2026",
    isoDate: "2026-12-25",
    project: "Daybreak",
    repo: "richmondsogo/Daybreak",
    title: "Added offline Service Worker reading cache and sidebar swipe actions",
    detail:
      "Caches saved articles, app shell, and fonts locally with a clean /offline route and touch swipe controls.",
  },
  {
    id: "bottom-pot-global-feeds",
    date: "Dec 24, 2026",
    isoDate: "2026-12-24",
    project: "Bottom Pot",
    repo: "richmondsogo/bottom-pot",
    title: "Moved Nigerian boards and global feeds to scheduled Postgres ingestion",
    detail:
      "Removed live HTML scraping from /search and consolidated 12 sources into twice-daily GitHub Actions syncs.",
  },
  {
    id: "canji-v2-firefox",
    date: "Dec 09, 2026",
    isoDate: "2026-12-09",
    project: "Canji",
    repo: "richmondsogo/canji",
    title: "Shipped Canji v2.0 live on Firefox Add-ons with 170+ currencies",
    detail:
      "Added Shadow DOM on-page toolbar, 3-tier ECB/CDN rate engine, 134 unit tests, and 15 Playwright E2E suites.",
  },
  {
    id: "pseudo-scribe-skills",
    date: "Dec 07, 2026",
    isoDate: "2026-12-07",
    project: "Pseudo-Scribe Skills",
    repo: "richmondsogo/pseudo-scribe-skills",
    title: "Released four pure-Markdown agent skills for lecture notes, slides, and Anki decks",
    detail:
      "Zero-script SKILL.md format runs cleanly in Claude Code, Codex, Gemini CLI, Antigravity, and web chats.",
  },
  {
    id: "siwes-defense",
    date: "Dec 03, 2026",
    isoDate: "2026-12-03",
    project: "Krones SIWES",
    title: "Completed 3-month industrial training across IT and Supply Chain",
    detail:
      "Delivered Camera Monitor documentation and completed departmental SIWES oral defense at UNIOSUN.",
  },
  {
    id: "nabu-v1",
    date: "Nov 13, 2026",
    isoDate: "2026-11-13",
    project: "Nabu",
    repo: "richmondsogo/Nabu",
    title: "Shipped cache-first FTS5 book search and multi-mirror fallback",
    detail:
      "Added SingleFlight deduplication, polite per-host throttling, and offline FTS degraded mode.",
  },
  {
    id: "camera-ping-beta",
    date: "Oct 15, 2026",
    isoDate: "2026-10-15",
    project: "Camera Monitor",
    repo: "richmondsogo/camera-ping",
    title: "Packaged offline Windows installer bundle for facility IP camera fleets",
    detail:
      "Single-process FastAPI + embedded Python 3.12 runtime with 14-day rotating SQLite backups.",
  },
];
