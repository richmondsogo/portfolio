import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { isNotePublished, type RawFrontmatter } from "./obsidian";
import { formatShortDate, slugify } from "./utils";

const TIL_DIR = path.join(process.cwd(), "content", "til");

export interface TilEntry {
  id: string;
  date: string;
  isoDate: string;
  title: string;
  project?: string;
  body: string;
  code?: string;
  codeLang?: string;
  initialLikes: number;
  published: boolean;
  sourceFile: string;
}

function splitBodyAndCode(rawBody: string): { body: string; code?: string; codeLang?: string } {
  const codeMatch = rawBody.match(/```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/);
  const codeLang = codeMatch?.[1]?.trim() || undefined;
  const code = codeMatch ? codeMatch[2].trim() : undefined;
  const body = rawBody
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^[ \t]*(?:#(?:published|publish|draft|wip)\b[ \t]*)+$/gim, "")
    .replace(/%%[\s\S]*?%%/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  return { body, code, codeLang };
}

const loadAllTilEntries = cache(function loadAllTilEntries(includeDrafts: boolean): TilEntry[] {
  if (!fs.existsSync(TIL_DIR)) return [];

  const files = fs.readdirSync(TIL_DIR, { withFileTypes: true });
  const entries: TilEntry[] = [];

  for (const entry of files) {
    if (!entry.isFile()) continue;
    if (!/\.(mdx?|MDX?)$/.test(entry.name)) continue;
    if (entry.name.startsWith("_")) continue;

    const fullPath = path.join(TIL_DIR, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = matter(raw);
    const fm = (parsed.data || {}) as RawFrontmatter;
    const published = isNotePublished(fm, parsed.content);
    if (!includeDrafts && !published) continue;

    const baseName = entry.name.replace(/\.(mdx?|MDX?)$/, "");
    const isoDate =
      typeof fm.date === "string" && fm.date.trim()
        ? fm.date.trim()
        : fm.date instanceof Date
          ? fm.date.toISOString().slice(0, 10)
          : "2026-12-01";

    const title =
      typeof fm.title === "string" && fm.title.trim()
        ? fm.title.trim()
        : baseName.replace(/[-_]+/g, " ");

    const { body, code, codeLang } = splitBodyAndCode(parsed.content);

    entries.push({
      id: typeof fm.slug === "string" && fm.slug.trim() ? slugify(fm.slug) : slugify(baseName),
      isoDate,
      date: formatShortDate(isoDate),
      title,
      project: typeof fm.project === "string" && fm.project.trim() ? fm.project.trim() : undefined,
      body,
      code,
      codeLang,
      initialLikes: typeof fm.initialLikes === "number" ? fm.initialLikes : 12,
      published,
      sourceFile: entry.name,
    });
  }

  return entries.sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());
});

export function getAllTilEntries(options?: { includeDrafts?: boolean }): TilEntry[] {
  return loadAllTilEntries(options?.includeDrafts ?? false);
}
