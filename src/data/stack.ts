export type Platform = "Windows" | "Web" | "CLI" | "Physical";

export interface StackItem {
  id: string;
  name: string;
  monogram: string;
  darkBadge?: boolean;
  description: string;
  platforms: Platform[];
  url: string;
  initialLikes: number;
}

export const STACK_PLATFORMS: Platform[] = ["Windows", "Web", "CLI", "Physical"];

export const STACK_ITEMS: StackItem[] = [
  {
    id: "python-fastapi",
    name: "Python & FastAPI",
    monogram: "Py",
    darkBadge: true,
    description: "Default backend stack for APIs, ATS crawlers, ML services, and network tooling",
    platforms: ["Windows", "CLI"],
    url: "https://fastapi.tiangolo.com",
    initialLikes: 64,
  },
  {
    id: "typescript-nextjs",
    name: "TypeScript & Next.js",
    monogram: "Ts",
    description: "App Router, React 19, and static edge rendering for fast web interfaces",
    platforms: ["Web"],
    url: "https://nextjs.org",
    initialLikes: 51,
  },
  {
    id: "postgresql-neon",
    name: "PostgreSQL & Neon",
    monogram: "Pg",
    description: "Production relational store with tsvector and trigram GIN full-text search",
    platforms: ["Web", "CLI"],
    url: "https://neon.tech",
    initialLikes: 48,
  },
  {
    id: "sqlite-turso",
    name: "SQLite & Turso",
    monogram: "Sq",
    description: "WAL-mode local databases, FTS5 search indexes, and low-latency edge replicas",
    platforms: ["Windows", "Web", "CLI"],
    url: "https://turso.tech",
    initialLikes: 42,
  },
  {
    id: "obsidian",
    name: "Obsidian",
    monogram: "Ob",
    darkBadge: true,
    description: "Local Markdown vault for lecture notes, system design drafts, and blog publishing",
    platforms: ["Windows"],
    url: "https://obsidian.md",
    initialLikes: 73,
  },
  {
    id: "vscode",
    name: "Visual Studio Code",
    monogram: "Vs",
    description: "Daily editor for Python, TypeScript, Rust, and Git diffs",
    platforms: ["Windows"],
    url: "https://code.visualstudio.com",
    initialLikes: 39,
  },
  {
    id: "playwright",
    name: "Playwright",
    monogram: "Pw",
    description: "Real-browser end-to-end verification, visual audits, and JS-rendered testing",
    platforms: ["CLI", "Web"],
    url: "https://playwright.dev",
    initialLikes: 35,
  },
  {
    id: "rust-tauri",
    name: "Rust & Tauri v2",
    monogram: "Rs",
    description: "Lightweight native Windows desktop apps without Electron memory overhead",
    platforms: ["Windows", "CLI"],
    url: "https://v2.tauri.app",
    initialLikes: 44,
  },
  {
    id: "scikit-pandas",
    name: "Scikit-Learn & Pandas",
    monogram: "Ml",
    description: "Tabular data cleaning, feature engineering, and applied ML prototypes",
    platforms: ["CLI"],
    url: "https://scikit-learn.org",
    initialLikes: 31,
  },
  {
    id: "powershell-git",
    name: "PowerShell & GitHub CLI",
    monogram: "Sh",
    description: "Scripting repeatable bootstrap, verification, and release workflows on Windows",
    platforms: ["Windows", "CLI"],
    url: "https://cli.github.com",
    initialLikes: 28,
  },
  {
    id: "windows-workstation",
    name: "Windows 11 Workstation",
    monogram: "Pc",
    darkBadge: true,
    description: "Primary machine for backend builds, local Postgres, and browser automation",
    platforms: ["Physical"],
    url: "https://www.microsoft.com/windows",
    initialLikes: 22,
  },
  {
    id: "iphone-11",
    name: "iPhone 11",
    monogram: "Ip",
    description: "Real-hardware mobile viewport checks, Safari touch debugging, and offline reading",
    platforms: ["Physical"],
    url: "https://www.apple.com/iphone",
    initialLikes: 19,
  },
];
