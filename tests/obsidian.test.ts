import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { Callout } from "@/components/mdx/Callout";
import {
  extractDisplayTags,
  isNotePublished,
  preprocessObsidianMdx,
} from "@/lib/obsidian";
import {
  getAboutContent,
  getAllProjects,
  getChangelogContent,
  getFindItems,
  getHomeContent,
  getReadingItems,
  getStackItems,
} from "@/lib/vault";
import { getAllWritingPosts, getWritingPostBySlug } from "@/lib/writing";

describe("Obsidian tag-to-publish gate", () => {
  it("publishes notes tagged `published` in YAML tags array", () => {
    expect(isNotePublished({ tags: ["systems", "published"] }, "Hello")).toBe(true);
    expect(isNotePublished({ tags: ["#Published"] }, "Hello")).toBe(true);
  });

  it("publishes notes with status: published or published: true or inline #published", () => {
    expect(isNotePublished({ status: "published" }, "Hello")).toBe(true);
    expect(isNotePublished({ published: true }, "Hello")).toBe(true);
    expect(isNotePublished({}, "Draft text\n\n#published")).toBe(true);
  });

  it("blocks drafts and ignores #published inside fenced code blocks", () => {
    expect(isNotePublished({ tags: ["systems", "draft"] }, "Hello")).toBe(false);
    expect(isNotePublished({ published: false, tags: ["published"] }, "Hello")).toBe(false);
    expect(isNotePublished({ draft: true, status: "published" }, "Hello")).toBe(false);
    expect(isNotePublished({}, "```md\n#published\n```")).toBe(false);
  });

  it("strips workflow tags from public display tags", () => {
    expect(
      extractDisplayTags({ tags: ["systems", "published", "draft"] }, "#databases #published")
    ).toEqual(["systems", "databases"]);
  });
});

describe("Obsidian MDX preprocessing & production safety", () => {
  it("transforms callouts, wikilinks, highlights, and embeds while protecting code fences", () => {
    const lookup = new Map<string, string>([
      ["bottom-pot-country-eligibility", "bottom-pot-country-eligibility"],
    ]);

    const input = [
      "#published",
      "",
      "See [[bottom-pot-country-eligibility|Bottom Pot]] and [[Private Note]].",
      "",
      "This is ==highlighted== text.",
      "",
      "![[arch diagram.png|Architecture]]",
      "",
      "> [!tip] Keep it fast",
      "> Measure real routes first.",
      "",
      "```md",
      "[[Not Transformed]] #published",
      "```",
    ].join("\n");

    const out = preprocessObsidianMdx(input, {
      slug: "sample-post",
      publishedSlugLookup: lookup,
    });

    expect(out).not.toMatch(/^#published$/m);
    expect(out).toContain("[Bottom Pot](/writing/bottom-pot-country-eligibility)");
    expect(out).toContain("and Private Note.");
    expect(out).toContain("<mark>highlighted</mark>");
    expect(out).toContain("![Architecture](/images/writing/arch%20diagram.png)");
    expect(out).toContain('<Callout type="tip" title="Keep it fast">');
    expect(out).toContain("[[Not Transformed]] #published");
  });

  it("safely compiles raw Obsidian edge cases without crashing MDX in production", async () => {
    const trickyObsidianNote = [
      "%% private obsidian comment %%",
      "<!-- raw html comment -->",
      "",
      "Keep p95 latency < 50ms and use {slug} with Vec<String> in Rust.",
      "",
      "<CanjiDemo />",
      "",
      "Autolink: <https://richmondsogo.vercel.app>",
      "",
      "Inline code keeps `{raw}` and `<T>` intact.",
      "",
      "> [!note] Safe callout",
      "> Still works when prose has <10ms or {braces}.",
    ].join("\n");

    const prepared = preprocessObsidianMdx(trickyObsidianNote, {
      slug: "edge-case",
      publishedSlugLookup: new Map(),
    });

    expect(prepared).not.toContain("private obsidian comment");
    expect(prepared).not.toContain("raw html comment");
    expect(prepared).toContain("<CanjiDemo />");
    expect(prepared).toContain("&lt; 50ms");
    expect(prepared).toContain("Vec&lt;String>");

    const compiled = await compileMDX({
      source: prepared,
      options: {
        parseFrontmatter: false,
        mdxOptions: { remarkPlugins: [remarkGfm] },
      },
      components: { Callout, CanjiDemo: () => null },
    });

    expect(compiled.content).toBeTruthy();
  });

  it("renders inline Markdown tokens across vault pages and blocks unsafe links", () => {
    const html = renderToStaticMarkup(
      React.createElement(InlineMarkdown, {
        text: "Change site to **Nigeria**, check `EXPLAIN`, ==highlight==, ~~old~~, [Daybreak](https://daybreak-reader.vercel.app), and [bad](javascript:alert(1)).",
      })
    );

    expect(html).toContain("<strong");
    expect(html).toContain(">Nigeria</strong>");
    expect(html).toContain("<code");
    expect(html).toContain(">EXPLAIN</code>");
    expect(html).toContain("<mark");
    expect(html).toContain(">highlight</mark>");
    expect(html).toContain("<del");
    expect(html).toContain(">old</del>");
    expect(html).toContain('href="https://daybreak-reader.vercel.app"');
    expect(html).not.toContain("javascript:");

    const noLinksHtml = renderToStaticMarkup(
      React.createElement(InlineMarkdown, {
        text: "See [Canji](https://canji-nu.vercel.app) for **prices**.",
        allowLinks: false,
      })
    );
    expect(noLinksHtml).not.toContain("<a ");
    expect(noLinksHtml).toContain("Canji");
    expect(noLinksHtml).toContain(">prices</strong>");
  });
});

describe("Obsidian vault integrity (pages, projects, writing, finds)", () => {
  it("excludes draft notes in production mode and includes them when includeDrafts is true", () => {
    const prodPosts = getAllWritingPosts({ includeDrafts: false });
    const devPosts = getAllWritingPosts({ includeDrafts: true });

    expect(prodPosts.length).toBeGreaterThanOrEqual(5);
    expect(prodPosts.some((p) => p.slug === "nabu-singleflight-draft")).toBe(false);
    expect(devPosts.some((p) => p.slug === "nabu-singleflight-draft")).toBe(true);
    expect(getWritingPostBySlug("nabu-singleflight-draft", { includeDrafts: false })).toBeNull();
    expect(getWritingPostBySlug("nabu-singleflight-draft", { includeDrafts: true })).not.toBeNull();
  });

  it("validates YAML frontmatter, site pages, projects, TILs, unique slugs, dates, and MDX compilation", async () => {
    const dirs = ["pages", "projects", "writing"].map((sub) =>
      path.join(process.cwd(), "content", sub)
    );

    for (const dir of dirs) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isFile() || !/\.(mdx?|MDX?)$/.test(entry.name)) continue;
        const raw = fs.readFileSync(path.join(dir, entry.name), "utf8");
        expect(() => matter(raw), `Invalid YAML frontmatter in ${entry.name}`).not.toThrow();
      }
    }

    // Validate editable site pages
    const home = getHomeContent();
    expect(home.name).toBeTruthy();
    expect(home.bio.length).toBeGreaterThan(20);
    expect(home.sections.length).toBeGreaterThanOrEqual(4);

    const about = getAboutContent();
    expect(about.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(about.experience.length).toBeGreaterThanOrEqual(2);

    const projects = getAllProjects({ includeDrafts: false });
    expect(projects.length).toBeGreaterThanOrEqual(6);
    const seenProjectSlugs = new Set<string>();
    const demoStubs = {
      Callout,
      CanjiDemo: () => null,
      CameraMonitorDemo: () => null,
      BottomPotDemo: () => null,
      DaybreakDemo: () => null,
      NabuDemo: () => null,
      PseudoScribeDemo: () => null,
    };
    for (const p of projects) {
      expect(seenProjectSlugs.has(p.slug), `Duplicate project slug: ${p.slug}`).toBe(false);
      seenProjectSlugs.add(p.slug);
      expect(p.summary, `Missing summary in ${p.sourceFile}`).toBeTruthy();
      expect(p.rawBody.trim().length, `Thin case study body in ${p.sourceFile}`).toBeGreaterThan(200);

      const compiledProject = await compileMDX({
        source: p.mdxSource,
        options: {
          parseFrontmatter: false,
          mdxOptions: { remarkPlugins: [remarkGfm] },
        },
        components: demoStubs,
      });
      expect(compiledProject.content, `MDX compile failed for ${p.sourceFile}`).toBeTruthy();
    }

    const changelog = getChangelogContent();
    expect(changelog.intro.length).toBeGreaterThanOrEqual(2);
    expect(changelog.entries.length).toBeGreaterThanOrEqual(10);
    expect(changelog.closing.length).toBeGreaterThanOrEqual(2);
    expect(getStackItems().length).toBeGreaterThanOrEqual(8);
    expect(getReadingItems().length).toBeGreaterThanOrEqual(6);

    const finds = getFindItems();
    expect(finds.length).toBeGreaterThanOrEqual(15);
    const seenFindIds = new Set<string>();
    for (const find of finds) {
      expect(seenFindIds.has(find.id), `Duplicate find id: ${find.id}`).toBe(false);
      seenFindIds.add(find.id);
      expect(find.url.startsWith("https://"), `Find URL must be https:// for ${find.name}`).toBe(true);
      expect(find.take, `Missing take for find ${find.name}`).toBeTruthy();
    }

    // Validate every published writing post compiles cleanly through MDX
    const publishedPosts = getAllWritingPosts({ includeDrafts: false });
    const seenSlugs = new Set<string>();

    for (const meta of publishedPosts) {
      expect(seenSlugs.has(meta.slug), `Duplicate writing slug: ${meta.slug}`).toBe(false);
      seenSlugs.add(meta.slug);
      expect(
        Number.isNaN(new Date(meta.date).getTime()),
        `Invalid date "${meta.date}" in ${meta.sourceFile}`
      ).toBe(false);

      const post = getWritingPostBySlug(meta.slug, { includeDrafts: false });
      expect(post, `Missing post for slug ${meta.slug}`).not.toBeNull();

      const compiled = await compileMDX({
        source: post!.mdxSource,
        options: {
          parseFrontmatter: false,
          mdxOptions: { remarkPlugins: [remarkGfm] },
        },
        components: { Callout },
      });
      expect(compiled.content, `MDX compile failed for ${meta.sourceFile}`).toBeTruthy();
    }
  });
});
