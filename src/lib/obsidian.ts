import { REGISTERED_MDX_COMPONENTS } from "./mdx-tags";
import { slugify } from "./utils";

export interface RawFrontmatter {
  title?: string;
  slug?: string;
  date?: string | Date;
  updated?: string | Date;
  summary?: string;
  description?: string;
  project?: string;
  initialLikes?: number;
  tags?: string[] | string;
  status?: string;
  published?: boolean;
  draft?: boolean;
  image?: string;
  syncedFromObsidian?: boolean;
  [key: string]: unknown;
}

const WORKFLOW_TAGS = new Set(["published", "publish", "draft", "wip", "private", "unlisted"]);

const ALLOWED_MDX_TAGS = new Set([
  "callout",
  "mark",
  "br",
  "hr",
  "sup",
  "sub",
  "kbd",
  "details",
  "summary",
  "a",
  "img",
  ...REGISTERED_MDX_COMPONENTS.map((name) => name.toLowerCase()),
]);

function splitOutsideCodeBlocks(markdown: string): Array<{ isCode: boolean; text: string }> {
  const segments: Array<{ isCode: boolean; text: string }> = [];
  const fenceRegex = /(```[\s\S]*?```|~~~[\s\S]*?~~~)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(markdown)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ isCode: false, text: markdown.slice(lastIndex, match.index) });
    }
    segments.push({ isCode: true, text: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < markdown.length) {
    segments.push({ isCode: false, text: markdown.slice(lastIndex) });
  }

  return segments;
}

function mapOutsideInlineCode(text: string, transform: (chunk: string) => string): string {
  const parts: string[] = [];
  const inlineCodeRegex = /(`+[^`]*?`+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineCodeRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(transform(text.slice(lastIndex, match.index)));
    }
    parts.push(match[0]);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(transform(text.slice(lastIndex)));
  }

  return parts.join("");
}

export function normalizeRawTags(rawTags: unknown): string[] {
  if (!rawTags) return [];
  const list = Array.isArray(rawTags)
    ? rawTags.map((t) => String(t))
    : typeof rawTags === "string"
      ? rawTags.split(/[,\s]+/)
      : [];

  return list
    .map((t) => t.trim().replace(/^#/, "").toLowerCase())
    .filter(Boolean);
}

export function extractInlineHashtags(markdown: string): string[] {
  const found = new Set<string>();
  for (const seg of splitOutsideCodeBlocks(markdown)) {
    if (seg.isCode) continue;
    mapOutsideInlineCode(seg.text, (chunk) => {
      const matches = chunk.matchAll(/(?:^|\s)#([a-zA-Z][a-zA-Z0-9/_-]*)/g);
      for (const m of matches) {
        found.add(m[1].toLowerCase());
      }
      return chunk;
    });
  }
  return Array.from(found);
}

/**
 * Obsidian tag-to-publish gate.
 * A note is published if:
 *   - frontmatter.published is explicitly true
 *   - OR frontmatter.status is "published" | "live"
 *   - OR frontmatter.tags / inline Obsidian hashtags contain "published" (or "#published")
 * Unless frontmatter.published === false or frontmatter.draft === true.
 */
export function isNotePublished(frontmatter: RawFrontmatter, body: string): boolean {
  if (frontmatter.published === false || frontmatter.draft === true) {
    return false;
  }

  if (frontmatter.published === true) {
    return true;
  }

  if (typeof frontmatter.status === "string") {
    const status = frontmatter.status.trim().toLowerCase();
    if (status === "published" || status === "live") return true;
    if (status === "draft" || status === "private") return false;
  }

  const fmTags = normalizeRawTags(frontmatter.tags);
  if (fmTags.includes("published") || fmTags.includes("publish")) {
    return true;
  }

  const inlineTags = extractInlineHashtags(body);
  return inlineTags.includes("published") || inlineTags.includes("publish");
}

export function extractDisplayTags(frontmatter: RawFrontmatter, body: string): string[] {
  const combined = new Set<string>([
    ...normalizeRawTags(frontmatter.tags),
    ...extractInlineHashtags(body),
  ]);

  return Array.from(combined).filter((tag) => !WORKFLOW_TAGS.has(tag));
}

function escapeJsxAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function transformCallouts(text: string): string {
  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const headerMatch = lines[i].match(
      /^>\s*\[!(note|tip|warning|important|info|caution|quote)\]([+-])?\s*(.*)$/i
    );
    if (!headerMatch) {
      out.push(lines[i]);
      i += 1;
      continue;
    }

    const rawType = headerMatch[1].toLowerCase();
    const customTitle = headerMatch[3].trim();
    const calloutBody: string[] = [];
    i += 1;

    while (i < lines.length && /^>\s?/.test(lines[i])) {
      calloutBody.push(lines[i].replace(/^>\s?/, ""));
      i += 1;
    }

    const titleAttr = customTitle ? ` title="${escapeJsxAttr(customTitle)}"` : "";
    out.push(`<Callout type="${rawType}"${titleAttr}>`);
    out.push("");
    out.push(...calloutBody);
    out.push("");
    out.push("</Callout>");
  }

  return out.join("\n");
}

/**
 * Escapes raw prose characters that can crash strict MDX 3 compilation
 * (HTML comments, Obsidian %% comments %%, stray `{...}` expressions, and
 * non-tag `<` like `TTFB < 50ms` or `Vec<String>`) while preserving valid
 * autolinks (`<https://...>`) and our safe JSX/HTML tags (`<Callout>`, `<mark>`).
 */
function sanitizeProseForMdx(chunk: string): string {
  let out = chunk;

  // Strip Obsidian comments (%% ... %%) and HTML comments (<!-- ... -->)
  out = out.replace(/%%[\s\S]*?%%/g, "");
  out = out.replace(/<!--[\s\S]*?-->/g, "");

  // Convert angle-bracket autolinks into standard Markdown links (MDX 3 rejects <https://...>)
  out = out.replace(/<(https?:\/\/[^>\s]+)>/g, "[$1]($1)");
  out = out.replace(/<mailto:([^>\s]+)>/gi, "[$1](mailto:$1)");

  // Escape curly braces in normal prose so MDX doesn't treat {slug} as JS code
  out = out.replace(/\{/g, "\\{").replace(/\}/g, "\\}");

  // Escape stray `<` that are not allowed MDX/HTML tags (never span across another `<`)
  out = out.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)?([^<>\n]*>)?/g, (full, slash, tagName, rest) => {
    if (tagName) {
      const lower = String(tagName).toLowerCase();
      if (ALLOWED_MDX_TAGS.has(lower) && rest !== undefined) {
        return full;
      }
    }
    return `&lt;${full.slice(1)}`;
  });

  return out;
}

/**
 * Converts Obsidian-flavored Markdown into production-safe MDX without touching
 * fenced code blocks or inline code spans.
 */
export function preprocessObsidianMdx(
  body: string,
  options: {
    slug: string;
    publishedSlugLookup: Map<string, string>;
    assetBasePath?: string;
  }
): string {
  const assetBase = options.assetBasePath ?? `/images/writing`;
  const segments = splitOutsideCodeBlocks(body);

  return segments
    .map((segment) => {
      if (segment.isCode) return segment.text;

      let text = segment.text;

      // Remove standalone workflow-tag lines (e.g., "#published" or "#published #systems")
      text = text.replace(/^[ \t]*(?:#(?:published|publish|draft|wip)\b[ \t]*)+$/gim, "");
      // Remove inline #published / #draft workflow tokens outside code
      text = mapOutsideInlineCode(text, (chunk) =>
        chunk.replace(/(^|\s)#(?:published|publish|draft|wip)\b/gi, "$1")
      );

      // Obsidian callouts -> <Callout />
      text = transformCallouts(text);

      // Transform embeds, wikilinks, highlights, and MDX-unsafe characters outside inline code
      text = mapOutsideInlineCode(text, (chunk) => {
        let next = chunk;

        // Obsidian image embeds: ![[image.png|Alt text]] -> ![Alt text](/images/writing/image.png)
        next = next.replace(/!\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (_match, targetRaw, altRaw) => {
          const cleanFile = String(targetRaw).trim().split("/").pop() || "";
          const alt = altRaw ? String(altRaw).trim() : cleanFile.replace(/\.[^.]+$/, "");
          return `![${alt}](${assetBase}/${encodeURIComponent(cleanFile)})`;
        });

        // Obsidian wikilinks: [[Target|Label]] or [[Target]]
        next = next.replace(/\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (_match, targetRaw, labelRaw) => {
          const target = String(targetRaw).trim().split("#")[0].trim();
          const label = labelRaw ? String(labelRaw).trim() : target;
          const normalizedKey = slugify(target);
          const resolvedSlug =
            options.publishedSlugLookup.get(target.toLowerCase()) ||
            options.publishedSlugLookup.get(normalizedKey);

          if (resolvedSlug) {
            return `[${label}](/writing/${resolvedSlug})`;
          }
          return label;
        });

        // Obsidian ==highlight== -> <mark>highlight</mark>
        next = next.replace(/==([^=\n]+)==/g, "<mark>$1</mark>");

        // Guard prose against MDX 3 crashes from raw Obsidian Markdown
        next = sanitizeProseForMdx(next);

        return next;
      });

      return text;
    })
    .join("");
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 225));
}
