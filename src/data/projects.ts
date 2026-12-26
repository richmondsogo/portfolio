export interface Project {
  slug: string;
  name: string;
  tagline: string;
  status: "Active" | "Shipped" | "Maintenance";
  year: string;
  category: string;
  liveUrl?: string;
  repoUrl?: string;
  storeUrl?: string;
  storeLabel?: string;
  featured: boolean;
  summary: string;
  problem: string;
  architecture: string[];
  tradeoffs: string[];
  stack: string[];
}

export const PROJECTS: Project[] = [
  {
    slug: "bottom-pot",
    name: "Bottom Pot",
    tagline: "Job search across 12 ATS platforms with applicant-country eligibility checks",
    status: "Active",
    year: "2026",
    category: "Search & Data Systems",
    liveUrl: "https://bottom-pot-puce.vercel.app",
    repoUrl: "https://github.com/richmondsogo/bottom-pot",
    featured: true,
    summary:
      "Bottom Pot indexes open roles directly from company hiring boards and Nigerian RSS feeds, links straight to the employer's application page, and tells you whether your country qualifies before you burn twenty minutes on a form.",
    problem:
      "Job hunting from Nigeria means wading through remote listings that quietly require US or EU work authorization, dead reposts on aggregator boards, and forced account walls just to save a link.",
    architecture: [
      "FastAPI backend over PostgreSQL (Neon) using weighted tsvector, pg_trgm, and unaccent GIN indexes so user searches hit the index directly without live scraping.",
      "Twice-daily GitHub Actions ingestion polling 9 ATS engines (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters, Teamtailor, Personio, Pinpoint), Workday discovery, and Nigerian RSS boards.",
      "Two-tier country eligibility pipeline: fast deterministic rules run at ingest on structured ATS location fields, while a separate background worker verifies ambiguous postings with verbatim quotes.",
      "Zero-account React + TypeScript split-pane workspace with keyboard triage (j/k, s to save, / to filter), local shortlist stages, and CSV/JSON export.",
    ],
    tradeoffs: [
      "Dropped SQLite for PostgreSQL everywhere after concurrent crawler writes and full-text ranking outgrew file locking.",
      "Kept user requests strictly index-first; live HTML scraping in synchronous search paths was too brittle and slow.",
      "Leaves missing salary or work-model fields blank instead of guessing, because wrong metadata wastes more trust than empty cells.",
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "Tailwind CSS", "GitHub Actions", "Vercel"],
  },
  {
    slug: "daybreak",
    name: "Daybreak",
    tagline: "Calm IMAP reader and digest archive for Medium Daily Digest emails",
    status: "Active",
    year: "2026",
    category: "Ingestion & Editorial UI",
    liveUrl: "https://daybreak-reader.vercel.app",
    repoUrl: "https://github.com/richmondsogo/Daybreak",
    featured: true,
    summary:
      "Daybreak pulls Medium Daily Digest emails out of Gmail over IMAP, strips promotional banners and clap clutter into clean Markdown, stores everything in Turso SQLite, and serves a quiet offline-capable reader.",
    problem:
      "Good technical posts kept getting buried in noisy digest emails and paywalled web chrome. Reading them meant jumping between Gmail, slow tabs, and popups.",
    architecture: [
      "Automated GitHub Actions worker connects to Gmail over IMAP three times daily with bounded fetch concurrency and polite per-worker delays.",
      "Single-pass TreeWalker DOM extraction cleans subtitles and strips follow banners, clap counters, and boilerplate before Markdown storage.",
      "Drizzle ORM on @libsql/client runs the exact same schema against local SQLite files and Turso cloud in production, indexed by ingestedAt.",
      "Custom service worker caches the app shell, fonts, and saved articles for offline reading, paired with browser-local touch swipe actions.",
    ],
    tradeoffs: [
      "Disabled raw HTML rendering in Markdown to eliminate script injection from scraped upstream pages.",
      "Bounded sidebar queries to 500 rows with CSS content-visibility: auto so long archives scroll smoothly on mobile.",
    ],
    stack: ["TypeScript", "Next.js", "SQLite", "Turso", "Drizzle ORM", "IMAP", "Service Worker"],
  },
  {
    slug: "canji",
    name: "Canji",
    tagline: "Zero-telemetry browser extension that converts prices in place across 170+ currencies",
    status: "Shipped",
    year: "2026",
    category: "Browser Extension",
    liveUrl: "https://canji-nu.vercel.app",
    repoUrl: "https://github.com/richmondsogo/canji",
    storeUrl: "https://addons.mozilla.org/en-US/firefox/addon/canji/",
    storeLabel: "Firefox Add-ons",
    featured: true,
    summary:
      "Named after the Hausa word for change or exchange, Canji detects foreign prices on any webpage and converts them directly in place without breaking layouts or sending browsing history to a server.",
    problem:
      "Shopping on international sites from Nigeria turns every product grid into mental math or constant tab switching, and most existing converter extensions inject sloppy markup or phone home.",
    architecture: [
      "Five-layer currency detector inspects explicit symbols, JSON-LD and OpenGraph priceCurrency tags, country TLDs, site overrides, and bare dollar preferences.",
      "Original text nodes and split e-commerce fragments (like Amazon whole/fraction spans) are tracked in a local WeakMap so clicking Show original restores the DOM byte-for-byte.",
      "Three-tier anonymous exchange rate engine queries the European Central Bank first, falls back to Fawaz Currency API CDN mirrors, and ships an offline rate table.",
      "Floating on-page toolbar renders inside Shadow DOM; every surface uses native DOM APIs and React JSX with zero innerHTML.",
    ],
    tradeoffs: [
      "Kept the content script in plain minified JS (~119 KB) with zero external font downloads so pages never stutter on load.",
      "Shipped on Firefox Add-ons first with 134 unit tests and 15 Playwright E2E suites while Chrome Web Store review is queued.",
    ],
    stack: ["JavaScript", "React", "Manifest V3", "Shadow DOM", "Playwright", "Tailwind CSS"],
  },
  {
    slug: "pseudo-scribe",
    name: "Pseudo-Scribe",
    tagline: "LaTeX university lecture note compiler and pure-Markdown agent skill suite",
    status: "Active",
    year: "2026",
    category: "Applied AI & Publishing",
    repoUrl: "https://github.com/richmondsogo/pseudo-scribe-skills",
    featured: true,
    summary:
      "Started as a Python CLI that compiles a university syllabus into a Latin Modern LaTeX PDF textbook with a locked terminology registry, then evolved into a four-skill pure-Markdown suite for coding agents and web chats.",
    problem:
      "Long LLM-generated study notes drift in notation across chapters, repeat filler, and fail LaTeX compilation silently when raw text gets converted downstream.",
    architecture: [
      "Central terminology.json registry locks canonical definitions and symbols from the syllabus before Chapter 1; later chapters cannot overwrite earlier definitions.",
      "Generates LaTeX fragments directly, sanitizes unescaped percent comments and delimiter leaks, runs bounded cross-chapter QA, and compiles through three pdflatex passes.",
      "Resumable generation_state.json pipeline lets interrupted runs pick up without burning duplicate API calls.",
      "Companion pseudo-scribe-skills repo packages the workflow as single-file SKILL.md definitions with zero scripts so Claude, Gemini, Codex, and web chats accept them without execution friction.",
    ],
    tradeoffs: [
      "Batched 2 to 3 chapters inside one cached session instead of fanning out parallel subagents, cutting token overhead and keeping terminology consistent.",
      "Kept the offline Python CLI separated under tools/ so the core skills directory stays 100% inspectable Markdown.",
    ],
    stack: ["Python", "LaTeX", "pdflatex", "Markdown", "Agent Skills", "pytest"],
  },
  {
    slug: "camera-ping",
    name: "Camera Monitor",
    tagline: "Offline Windows IP camera uptime monitor built during SIWES at Krones",
    status: "Shipped",
    year: "2026",
    category: "Systems & Network Tooling",
    repoUrl: "https://github.com/richmondsogo/camera-ping",
    featured: true,
    summary:
      "Self-hosted, offline-capable Windows monitor for Hikvision IP camera fleets. Probes cameras concurrently over ICMP, tracks consecutive failure streaks, and runs locally with zero external network dependency.",
    problem:
      "Checking whether dozens of facility CCTV cameras were reachable meant manual checks across subnets on air-gapped Windows hosts.",
    architecture: [
      "Single-process FastAPI server hosting an embedded SQLite database and a prebuilt React dashboard bound strictly to 127.0.0.1:8742 with Host and Origin validation.",
      "Background thread pool executes Windows ping.exe concurrently and requires exit code 0, matching target IP, and a TTL response before marking a camera Online.",
      "Start/Stop monitoring state survives reboots and power loss; automated daily SQLite online backups rotate on a 14-day schedule.",
      "Packaged as a self-contained Windows bundle with an embedded 64-bit Python runtime and formal operator docs written to the Google Developer Documentation Style Guide.",
    ],
    tradeoffs: [
      "Explicitly refuses camera credentials and RTSP streaming; keeping scope strictly to ICMP reachability eliminated credential risk and kept deployment trivial.",
      "Tested specifically for Windows ping.exe edge cases where unreachable hosts still return exit code 0.",
    ],
    stack: ["Python", "FastAPI", "SQLite", "React", "TypeScript", "ICMP", "Windows"],
  },
  {
    slug: "nabu",
    name: "Nabu",
    tagline: "Zero-storage Telegram book search bot with SQLite FTS5 and SingleFlight deduplication",
    status: "Shipped",
    year: "2026",
    category: "Systems & Automation",
    repoUrl: "https://github.com/richmondsogo/Nabu",
    featured: true,
    summary:
      "Private, self-hosted Telegram bot for fast textbook discovery and multi-mirror link resolution. Stores only book metadata in SQLite FTS5 and never buffers or hosts binary files.",
    problem:
      "Finding CS textbooks on flaky mirrors over mobile connections meant slow HTML tables, repeated searches, and broken single-mirror links.",
    architecture: [
      "Cache-first search resolves repeat queries in under 1ms from a 12-hour SQLite search_cache and WAL-mode FTS5 virtual table.",
      "SingleFlight coordinator merges identical concurrent queries into a single upstream scrape, guarded by a global semaphore (max 4) and 750ms per-host polite delay.",
      "Mirror health tracker probes dual-fork endpoints (.li/.la/.is) and degrades gracefully to stale cache or local FTS when mirrors go down.",
      "Strict user ID allowlist and silenced HTTP client logs prevent token or query leaks.",
    ],
    tradeoffs: [
      "Builds links from MD5 hashes across three distinct mirror failure domains instead of proxying downloads through the server.",
    ],
    stack: ["Python", "SQLite FTS5", "httpx", "Telegram Bot API", "pytest"],
  },
  {
    slug: "clear-lines",
    name: "Clear Lines",
    tagline: "Offline-first Tauri v2 desktop notes app for Windows",
    status: "Shipped",
    year: "2026",
    category: "Desktop App",
    repoUrl: "https://github.com/richmondsogo/clear-lines",
    featured: false,
    summary:
      "A quiet, local-only Windows notes app built on Tauri v2 with React, TypeScript, and a small Rust backend for native window management.",
    problem:
      "Most modern notes apps open with Electron startup lag, sync spinners, and sidebar clutter when you only want a fast local scratchpad.",
    architecture: [
      "Tauri v2 shell with Rust command handlers for minimize, maximize toggle, close, and window state queries.",
      "Explicit JavaScript titlebar dragging via getCurrentWindow().startDragging() so custom window buttons stay clickable on Windows.",
      "100% local storage with instant client-side search and zero outbound network calls.",
    ],
    tradeoffs: [
      "Built custom titlebar drag logic in JS rather than nested CSS drag regions, which broke button clicks on Windows.",
    ],
    stack: ["TypeScript", "React", "Rust", "Tauri v2", "Vite"],
  },
  {
    slug: "downtown",
    name: "Downtown",
    tagline: "Peer-to-peer university campus marketplace with Django REST, Next.js, and WhatsApp",
    status: "Maintenance",
    year: "2025",
    category: "Full-Stack Web",
    liveUrl: "https://downtown-web-five.vercel.app",
    featured: false,
    summary:
      "Campus marketplace built for university students to list, browse, and buy items directly with WhatsApp as the messaging and transaction layer.",
    problem:
      "Student buying and selling lived inside chaotic WhatsApp group chats with zero search, no sold-state tracking, and buried photos.",
    architecture: [
      "Decoupled Django REST Framework API serving a React/Next.js frontend with custom JWT login, registration, and token refresh flows.",
      "PostgreSQL relational schema modeling users, categories, listings, mobile photo uploads, and sold states.",
      "Infinite-scroll feed pagination with direct WhatsApp handoff to the seller on every listing.",
    ],
    tradeoffs: [
      "Skipped building an in-app chat system and routed transactions straight to WhatsApp, where students already negotiate.",
    ],
    stack: ["Python", "Django REST", "PostgreSQL", "Next.js", "TypeScript", "JWT"],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
