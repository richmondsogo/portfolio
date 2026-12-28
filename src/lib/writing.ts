import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import {
  estimateReadingTimeMinutes,
  extractDisplayTags,
  isNotePublished,
  preprocessObsidianMdx,
  type RawFrontmatter,
} from "./obsidian";
import { slugify } from "./utils";

const CONTENT_DIR = path.join(process.cwd(), "content", "writing");

export interface WritingPostMeta {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  summary: string;
  tags: string[];
  readingTimeMinutes: number;
  published: boolean;
  image?: string;
  sourceFile: string;
}

export interface WritingPost extends WritingPostMeta {
  rawBody: string;
  mdxSource: string;
}

const readAllRawFiles = cache(function readAllRawFiles(): Array<{
  filename: string;
  frontmatter: RawFrontmatter;
  body: string;
}> {
  if (!fs.existsSync(CONTENT_DIR)) return [];

  const entries = fs.readdirSync(CONTENT_DIR, { withFileTypes: true });
  const results: Array<{ filename: string; frontmatter: RawFrontmatter; body: string }> = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!/\.(mdx?|MDX?)$/.test(entry.name)) continue;
    if (entry.name.startsWith("_")) continue;

    const fullPath = path.join(CONTENT_DIR, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = matter(raw);
    results.push({
      filename: entry.name,
      frontmatter: (parsed.data || {}) as RawFrontmatter,
      body: parsed.content,
    });
  }

  return results;
});

function extractFirstParagraph(body: string): string {
  const stripped = body
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^#+\s.*$/gm, "")
    .replace(/^>\s?.*$/gm, "")
    .replace(/^[ \t]*#[a-zA-Z0-9/_-]+[ \t]*$/gm, "")
    .trim();

  const firstPara = stripped.split(/\r?\n\r?\n/)[0] || "";
  return firstPara
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, t, l) => l || t)
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

function buildMeta(
  filename: string,
  frontmatter: RawFrontmatter,
  body: string
): WritingPostMeta {
  const baseName = filename.replace(/\.(mdx?|MDX?)$/, "");
  const title =
    typeof frontmatter.title === "string" && frontmatter.title.trim()
      ? frontmatter.title.trim()
      : baseName.replace(/[-_]+/g, " ");
  const slug =
    typeof frontmatter.slug === "string" && frontmatter.slug.trim()
      ? slugify(frontmatter.slug)
      : slugify(baseName);

  const date =
    typeof frontmatter.date === "string" && frontmatter.date.trim()
      ? frontmatter.date.trim()
      : frontmatter.date instanceof Date
        ? frontmatter.date.toISOString().slice(0, 10)
        : "2026-12-01";

  const updated =
    typeof frontmatter.updated === "string" && frontmatter.updated.trim()
      ? frontmatter.updated.trim()
      : frontmatter.updated instanceof Date
        ? frontmatter.updated.toISOString().slice(0, 10)
        : undefined;

  const summary =
    (typeof frontmatter.summary === "string" && frontmatter.summary.trim()) ||
    (typeof frontmatter.description === "string" && frontmatter.description.trim()) ||
    extractFirstParagraph(body);

  return {
    slug,
    title,
    date,
    updated,
    summary,
    tags: extractDisplayTags(frontmatter, body),
    readingTimeMinutes: estimateReadingTimeMinutes(body),
    published: isNotePublished(frontmatter, body),
    image: typeof frontmatter.image === "string" ? frontmatter.image : undefined,
    sourceFile: filename,
  };
}

const loadAllWritingPosts = cache(function loadAllWritingPosts(
  includeDrafts: boolean
): WritingPostMeta[] {
  const rawFiles = readAllRawFiles();

  return rawFiles
    .map(({ filename, frontmatter, body }) => buildMeta(filename, frontmatter, body))
    .filter((post) => includeDrafts || post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
});

export function getAllWritingPosts(options?: {
  includeDrafts?: boolean;
}): WritingPostMeta[] {
  return loadAllWritingPosts(options?.includeDrafts ?? false);
}

const loadWritingPostBySlug = cache(function loadWritingPostBySlug(
  slug: string,
  includeDrafts: boolean
): WritingPost | null {
  const rawFiles = readAllRawFiles();

  const publishedLookup = new Map<string, string>();
  for (const file of rawFiles) {
    const meta = buildMeta(file.filename, file.frontmatter, file.body);
    if (meta.published || includeDrafts) {
      publishedLookup.set(meta.slug, meta.slug);
      publishedLookup.set(meta.title.toLowerCase(), meta.slug);
      publishedLookup.set(slugify(meta.title), meta.slug);
    }
  }

  for (const file of rawFiles) {
    const meta = buildMeta(file.filename, file.frontmatter, file.body);
    if (meta.slug !== slug) continue;
    if (!includeDrafts && !meta.published) return null;

    const mdxSource = preprocessObsidianMdx(file.body, {
      slug: meta.slug,
      publishedSlugLookup: publishedLookup,
    });

    return {
      ...meta,
      rawBody: file.body,
      mdxSource,
    };
  }

  return null;
});

export function getWritingPostBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): WritingPost | null {
  return loadWritingPostBySlug(slug, options?.includeDrafts ?? false);
}

export function groupPostsByYear(posts: WritingPostMeta[]): Array<{ year: string; posts: WritingPostMeta[] }> {
  const map = new Map<string, WritingPostMeta[]>();

  for (const post of posts) {
    const parsedYear = new Date(post.date).getUTCFullYear();
    const year = Number.isNaN(parsedYear) ? "2026" : String(parsedYear);
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }

  return Array.from(map.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, yearPosts]) => ({ year, posts: yearPosts }));
}
