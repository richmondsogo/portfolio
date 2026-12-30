import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { isNotePublished, type RawFrontmatter } from "./obsidian";
import {
  FIND_CATEGORIES,
  READING_TOPICS,
  STACK_PLATFORMS,
  type AboutContent,
  type ChangelogContent,
  type ChangelogEntry,
  type ChangelogNoteSection,
  type ExperienceItem,
  type FindCategory,
  type FindItem,
  type HomeContent,
  type HomeSectionLink,
  type Platform,
  type PresentationItem,
  type Project,
  type ProjectMediaItem,
  type ReadingItem,
  type ReadingStatus,
  type ReadingTopic,
  type StackItem,
} from "./types";
import { slugify } from "./utils";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");
const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

function readMarkdownFile(filePath: string): { data: Record<string, unknown>; content: string } {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  return {
    data: (parsed.data || {}) as Record<string, unknown>,
    content: parsed.content.trim(),
  };
}

function parseHeadingSections(markdown: string): Array<{ heading: string; body: string }> {
  const sections: Array<{ heading: string; body: string }> = [];
  const lines = markdown.split(/\r?\n/);
  let currentHeading: string | null = null;
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      if (currentHeading !== null) {
        sections.push({ heading: currentHeading, body: buffer.join("\n").trim() });
      }
      currentHeading = match[1].trim();
      buffer = [];
    } else if (currentHeading !== null) {
      buffer.push(line);
    }
  }

  if (currentHeading !== null) {
    sections.push({ heading: currentHeading, body: buffer.join("\n").trim() });
  }

  return sections;
}

function parseBulletList(sectionBody: string): string[] {
  return sectionBody
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean);
}

function parseMarkdownTable(markdown: string): Array<Record<string, string>> {
  const lines = markdown
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"));

  if (lines.length < 3) return [];

  const splitRow = (line: string): string[] =>
    line
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim());

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  const rows: Array<Record<string, string>> = [];

  for (let i = 2; i < lines.length; i += 1) {
    const cells = splitRow(lines[i]);
    if (cells.every((c) => !c)) continue;
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = cells[idx] ?? "";
    });
    rows.push(record);
  }

  return rows;
}

export const getPageIntro = cache(function getPageIntro(
  filename: string,
  fallback: { title: string; subtitle?: string }
): { title: string; subtitle?: string } {
  const filePath = path.join(PAGES_DIR, filename);
  if (!fs.existsSync(filePath)) return fallback;
  const { data, content } = readMarkdownFile(filePath);
  const title =
    typeof data.title === "string" && data.title.trim() ? data.title.trim() : fallback.title;
  const subtitleFromFm =
    typeof data.subtitle === "string" && data.subtitle.trim() ? data.subtitle.trim() : undefined;
  const trimmedBody = content.trim();
  const subtitleFromBody =
    trimmedBody && !trimmedBody.startsWith("|")
      ? trimmedBody.replace(/\r?\n+/g, " ").trim() || undefined
      : undefined;
  return {
    title,
    subtitle: subtitleFromFm || subtitleFromBody || fallback.subtitle,
  };
});

export const getHomeContent = cache(function getHomeContent(): HomeContent {
  const { data, content } = readMarkdownFile(path.join(PAGES_DIR, "Home.md"));
  const linksRaw = (data.links || {}) as Record<string, unknown>;
  const email = String(data.email || "richmondsogo@gmail.com").trim();
  const sectionsRaw = Array.isArray(data.sections) ? data.sections : [];

  const sections: HomeSectionLink[] = sectionsRaw
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        href: String(obj.href || "").trim(),
        name: String(obj.name || "").trim(),
        description: String(obj.description || "").trim(),
      };
    })
    .filter((s) => s.href && s.name);

  const bio = content.replace(/\r?\n+/g, " ").trim();
  const summary =
    typeof data.summary === "string" && data.summary.trim()
      ? data.summary.trim()
      : bio;

  return {
    name: String(data.name || "Richmond Olorunsogo").trim(),
    displayName: String(data.displayName || "Richmond Olorunsogo.").trim(),
    handle: String(data.handle || "richmondsogo").trim(),
    email,
    location: String(data.location || "Lagos & Osogbo, Nigeria").trim(),
    role: String(data.role || "Computer Science Undergraduate").trim(),
    headline: String(data.headline || "").trim(),
    bio,
    summary,
    seoDescription: String(data.seoDescription || "").trim(),
    links: {
      github: String(linksRaw.github || "https://github.com/richmondsogo").trim(),
      twitter: String(linksRaw.twitter || "https://x.com/richmondsogoo").trim(),
      twitterHandle: String(linksRaw.twitterHandle || "@richmondsogoo").trim(),
      linkedin: String(linksRaw.linkedin || "https://www.linkedin.com/in/richmondsogo/").trim(),
      email: `mailto:${email}`,
    },
    sections,
  };
});

export const getAboutContent = cache(function getAboutContent(): AboutContent {
  const { data, content } = readMarkdownFile(path.join(PAGES_DIR, "About.md"));

  const paragraphs = content
    .split(/\r?\n\r?\n+/)
    .map((p) => p.replace(/\r?\n/g, " ").trim())
    .filter(Boolean);

  const experience: ExperienceItem[] = (Array.isArray(data.experience) ? data.experience : [])
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        org: String(obj.org || "").trim(),
        role: String(obj.role || "").trim(),
        period: String(obj.period || "").trim(),
        location: String(obj.location || "").trim(),
        summary: String(obj.summary || "").trim(),
      };
    })
    .filter((e) => e.org && e.role);

  const presentations: PresentationItem[] = (
    Array.isArray(data.presentations) ? data.presentations : []
  )
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      const href = typeof obj.href === "string" && obj.href.trim() ? obj.href.trim() : undefined;
      return {
        title: String(obj.title || "").trim(),
        context: String(obj.context || "").trim(),
        date: String(obj.date || "").trim(),
        ...(href ? { href } : {}),
      };
    })
    .filter((p) => p.title);

  return { paragraphs, experience, presentations };
});

const loadAllProjects = cache(function loadAllProjects(includeDrafts: boolean): Project[] {
  if (!fs.existsSync(PROJECTS_DIR)) return [];

  const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
  const projects: Project[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !/\.(mdx?|MDX?)$/.test(entry.name) || entry.name.startsWith("_")) {
      continue;
    }

    const { data, content } = readMarkdownFile(path.join(PROJECTS_DIR, entry.name));
    const fm = data as RawFrontmatter;
    const published = isNotePublished(fm, content);
    if (!includeDrafts && !published) continue;

    const baseName = entry.name.replace(/\.(mdx?|MDX?)$/, "");
    const slug =
      typeof fm.slug === "string" && fm.slug.trim() ? slugify(fm.slug) : slugify(baseName);
    const sections = parseHeadingSections(content);

    const findSection = (prefix: string) =>
      sections.find((s) => s.heading.toLowerCase().startsWith(prefix))?.body || "";

    const rawStatus = String(data.status || "Shipped").trim();
    const status: Project["status"] =
      rawStatus === "Active" || rawStatus === "Shipped" || rawStatus === "Maintenance"
        ? rawStatus
        : "Shipped";

    const stack = Array.isArray(data.stack)
      ? data.stack.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const optionalStr = (v: unknown) =>
      typeof v === "string" && v.trim() ? v.trim() : undefined;

    const rawMedia =
      data.media && typeof data.media === "object" && !Array.isArray(data.media)
        ? (data.media as Record<string, unknown>)
        : undefined;
    const rawVideo = rawMedia ? optionalStr(rawMedia.video) : undefined;
    const explicitMp4 = rawMedia ? optionalStr(rawMedia.videoMp4) : undefined;
    const inferredMp4 =
      !explicitMp4 &&
      rawVideo &&
      rawVideo.startsWith("/") &&
      rawVideo.endsWith(".webm") &&
      fs.existsSync(path.join(process.cwd(), "public", rawVideo.replace(/\.webm$/, ".mp4")))
        ? rawVideo.replace(/\.webm$/, ".mp4")
        : undefined;
    const media: ProjectMediaItem | undefined = rawMedia
      ? {
          video: rawVideo,
          videoMp4: explicitMp4 || inferredMp4,
          poster: optionalStr(rawMedia.poster),
          caption: optionalStr(rawMedia.caption),
        }
      : undefined;
    const hasMedia = Boolean(media && (media.video || media.poster));

    projects.push({
      slug,
      name: String(data.name || baseName).trim(),
      order: typeof data.order === "number" ? data.order : 99,
      tagline: String(data.tagline || "").trim(),
      status,
      year: String(data.year || "2026").trim(),
      category: String(data.category || "Software").trim(),
      liveUrl: optionalStr(data.liveUrl),
      repoUrl: optionalStr(data.repoUrl),
      storeUrl: optionalStr(data.storeUrl),
      storeLabel: optionalStr(data.storeLabel),
      featured: Boolean(data.featured),
      published,
      summary: String(data.summary || "").trim(),
      ...(hasMedia ? { media } : {}),
      problem: findSection("the friction").replace(/\r?\n+/g, " ").trim(),
      architecture: parseBulletList(findSection("how it works")),
      tradeoffs: parseBulletList(findSection("tradeoffs")),
      stack,
      sourceFile: entry.name,
    });
  }

  return projects.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
});

export function getAllProjects(options?: { includeDrafts?: boolean }): Project[] {
  return loadAllProjects(options?.includeDrafts ?? false);
}

export function groupProjectsByYear(
  projects: Project[]
): Array<{ year: string; projects: Project[] }> {
  const byYear = new Map<string, Project[]>();
  for (const project of projects) {
    const year = project.year || "Archive";
    const list = byYear.get(year) ?? [];
    list.push(project);
    byYear.set(year, list);
  }
  return Array.from(byYear.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, yearProjects]) => ({ year, projects: yearProjects }));
}

export function getProjectBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): Project | undefined {
  return getAllProjects(options).find((p) => p.slug === slug);
}

export const getChangelogContent = cache(function getChangelogContent(): ChangelogContent {
  const { data, content } = readMarkdownFile(path.join(PAGES_DIR, "Changelog.md"));
  const sections = parseHeadingSections(content);

  // Prose before the first `## ` heading becomes the intro paragraphs (editable right in Markdown)
  const firstHeadingMatch = content.match(/^##\s+/m);
  const preamble = firstHeadingMatch
    ? content.slice(0, firstHeadingMatch.index).trim()
    : content.trim();

  const bodyIntro = preamble
    .split(/\r?\n\r?\n+/)
    .map((p) => p.replace(/\r?\n/g, " ").trim())
    .filter((p) => p && !/^---+$/.test(p));

  const frontmatterIntro: string[] = Array.isArray(data.intro)
    ? data.intro.map((p) => String(p).trim()).filter(Boolean)
    : [];

  const intro = bodyIntro.length > 0 ? bodyIntro : frontmatterIntro;

  const frontmatterClosing: ChangelogNoteSection[] = Array.isArray(data.closing)
    ? data.closing
        .map((item) => {
          const obj = (item || {}) as Record<string, unknown>;
          const rawParagraphs = Array.isArray(obj.paragraphs)
            ? obj.paragraphs
            : typeof obj.body === "string"
              ? [obj.body]
              : [];
          return {
            title: String(obj.title || "").trim(),
            paragraphs: rawParagraphs.map((p) => String(p).trim()).filter(Boolean),
          };
        })
        .filter((s) => s.title && s.paragraphs.length > 0)
    : [];

  const entries: ChangelogEntry[] = [];
  const bodyClosing: ChangelogNoteSection[] = [];

  for (const [idx, sec] of sections.entries()) {
    const cleanedBody = sec.body.replace(/(?:^|\r?\n)---+(?=\r?\n|$)/g, "").trim();
    const lines = cleanedBody.split(/\r?\n/);
    const metaLine = (lines[0] || "").trim();

    // Any `## ` section without a `Date | Category` metadata line is a plain closing prose section
    if (!metaLine.includes("|")) {
      const paragraphs = cleanedBody
        .split(/\r?\n\r?\n+/)
        .map((p) => p.replace(/\r?\n/g, " ").trim())
        .filter(Boolean);
      if (paragraphs.length > 0) {
        bodyClosing.push({ title: sec.heading, paragraphs });
      }
      continue;
    }

    const parts = metaLine.split("|").map((p) => p.trim());
    const rawDate = parts[0] || "2026";
    const category = parts[1] || "Update";
    const explicitYear = parts[2] || "";
    const repo = parts[3] || undefined;

    const isIso = /^\d{4}-\d{2}-\d{2}$/.test(rawDate);
    const inferredYear =
      explicitYear ||
      (rawDate.match(/\b(20\d{2})\b/)?.[1] ?? "2026");

    const dateLabel = isIso
      ? new Date(`${rawDate}T00:00:00Z`).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })
      : rawDate;

    const detail = lines
      .slice(1)
      .join("\n")
      .trim()
      .replace(/\r?\n+/g, " ");

    entries.push({
      id: `${slugify(sec.heading).slice(0, 40)}-${idx}`,
      year: inferredYear,
      date: dateLabel,
      ...(isIso ? { isoDate: rawDate } : {}),
      category,
      ...(repo ? { repo } : {}),
      title: sec.heading,
      detail,
    });
  }

  const closing = bodyClosing.length > 0 ? bodyClosing : frontmatterClosing;
  return { intro, entries, closing };
});

export function getChangelogEntries(): ChangelogEntry[] {
  return getChangelogContent().entries;
}

export const getFindItems = cache(function getFindItems(): FindItem[] {
  const filePath = path.join(PAGES_DIR, "Finds.md");
  if (!fs.existsSync(filePath)) return [];
  const { content } = readMarkdownFile(filePath);
  const rows = parseMarkdownTable(content);
  const allowedCategories = new Set<string>(FIND_CATEGORIES);

  return rows
    .map((row) => {
      const name = row.name || "";
      const id = slugify(name);
      const rawCategory = (row.category || "").trim();
      const category: FindCategory = allowedCategories.has(rawCategory)
        ? (rawCategory as FindCategory)
        : "Sites";
      const previewPath = path.join(process.cwd(), "public", "images", "finds", `${id}.webp`);
      const preview = fs.existsSync(previewPath) ? `/images/finds/${id}.webp` : undefined;

      return {
        id,
        name,
        category,
        url: row.url || "",
        take: row.take || "",
        ...(preview ? { preview } : {}),
      };
    })
    .filter((item) => item.name && item.url);
});

export const getStackItems = cache(function getStackItems(): StackItem[] {
  const { content } = readMarkdownFile(path.join(PAGES_DIR, "Stack.md"));
  const rows = parseMarkdownTable(content);
  const allowedPlatforms = new Set<string>(STACK_PLATFORMS);

  return rows
    .map((row) => {
      const name = row.name || "";
      const platforms = (row.platforms || "")
        .split(",")
        .map((p) => p.trim())
        .filter((p): p is Platform => allowedPlatforms.has(p));

      return {
        id: slugify(name),
        name,
        monogram: row.monogram || name.slice(0, 2),
        ...(row.icon ? { icon: row.icon } : {}),
        darkBadge: /^(yes|true|1)$/i.test(row.dark || ""),
        description: row.description || "",
        platforms,
        url: row.url || "",
        initialLikes: Number(row.likes || "12") || 12,
      };
    })
    .filter((item) => item.name);
});

export const getReadingItems = cache(function getReadingItems(): ReadingItem[] {
  const { content } = readMarkdownFile(path.join(PAGES_DIR, "Reading List.md"));
  const rows = parseMarkdownTable(content);
  const allowedTopics = new Set<string>(READING_TOPICS);
  const allowedStatuses = new Set<ReadingStatus>([
    "Read",
    "Reading",
    "Queued",
    "Implemented",
    "Reference",
  ]);

  return rows
    .map((row) => {
      const title = row.title || "";
      const topic: ReadingTopic = allowedTopics.has(row.topic || "")
        ? (row.topic as ReadingTopic)
        : "Literature";
      const status: ReadingStatus = allowedStatuses.has((row.status || "") as ReadingStatus)
        ? (row.status as ReadingStatus)
        : "Read";
      const kind: ReadingItem["kind"] = /^paper$/i.test(row.kind || "") ? "Paper" : "Book";

      return {
        id: slugify(title),
        title,
        authors: row.authors || "",
        topic,
        status,
        url: row.url || "",
        kind,
        ...(row.cover ? { cover: row.cover } : {}),
        ...(row.note ? { note: row.note } : {}),
      };
    })
    .filter((item) => item.title);
});
