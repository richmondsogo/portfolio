import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { GET as getRss } from "@/app/writing/rss.xml/route";
import { EXPERIENCE, PRESENTATIONS, SITE } from "@/config/site";
import { AMA_ITEMS } from "@/data/ama";
import { CHANGELOG_ENTRIES } from "@/data/activity";
import { PROJECTS } from "@/data/projects";
import { READING_ITEMS } from "@/data/reading";
import { STACK_ITEMS } from "@/data/stack";
import { getAllTilEntries } from "@/lib/til";
import { getAllWritingPosts } from "@/lib/writing";

const BANNED_SLOP_PATTERN =
  /\b(delve|delves|delving|tapestry|testament|vibrant|pivotal|crucial|intricate|intricacies|meticulous|meticulously|bolster|bolstered|underscore|underscores|interplay|multifaceted|foster|fostering|leverage|utilize|facilitate|encompass|paramount|groundbreaking|cutting-edge|game-changing|game-changer|transformative|revolutionize|seamless|seamlessly|supercharge|streamline|elevate|empower|empowering|unprecedented)\b/i;

describe("SEO & Discovery routes", () => {
  it("generates sitemap URLs on the canonical domain without exposing drafts", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls).toContain(SITE.url);
    expect(urls).toContain(`${SITE.url}/writing`);
    expect(urls).toContain(`${SITE.url}/projects/bottom-pot`);
    expect(urls).toContain(`${SITE.url}/writing/bottom-pot-country-eligibility`);
    expect(urls.some((u) => u.includes("nabu-singleflight-draft"))).toBe(false);
  });

  it("exposes valid robots.txt, RSS feed, and llms.txt", async () => {
    const r = robots();
    expect(r.sitemap).toBe(`${SITE.url}/sitemap.xml`);

    const rssText = await getRss().text();
    expect(rssText).toContain("<rss version=\"2.0\"");
    expect(rssText).toContain("bottom-pot-country-eligibility");
    expect(rssText).not.toContain("nabu-singleflight-draft");

    const llmsText = await getLlmsTxt().text();
    expect(llmsText).toContain("# Richmond Olorunsogo");
    expect(llmsText).toContain("Bottom Pot");
    expect(llmsText).toContain("https://x.com/richmondsogoo");
    expect(llmsText).toContain("https://www.linkedin.com/in/richmondsogo/");
    expect(llmsText).not.toContain("nabu-singleflight-draft");
  });
});

describe("Copy hygiene (zero AI slop, zero prose em dashes)", () => {
  it("has zero banned AI words or prose em dashes across site copy and published articles", () => {
    const corpus: Array<{ source: string; text: string }> = [
      { source: "site.ts", text: [SITE.headline, SITE.bio, SITE.seoDescription].join(" ") },
      ...EXPERIENCE.map((e) => ({ source: `exp:${e.org}`, text: `${e.role} ${e.summary}` })),
      ...PRESENTATIONS.map((p) => ({ source: `pres:${p.title}`, text: `${p.title} ${p.context}` })),
      ...PROJECTS.map((p) => ({
        source: `project:${p.slug}`,
        text: [p.tagline, p.summary, p.problem, ...p.architecture, ...p.tradeoffs].join(" "),
      })),
      ...STACK_ITEMS.map((s) => ({ source: `stack:${s.id}`, text: s.description })),
      ...READING_ITEMS.map((r) => ({ source: `reading:${r.id}`, text: r.note || "" })),
      ...getAllTilEntries({ includeDrafts: false }).map((t) => ({
        source: `til:${t.id}`,
        text: `${t.title} ${t.body}`,
      })),
      ...AMA_ITEMS.map((a) => ({ source: `ama:${a.id}`, text: `${a.question} ${a.answer}` })),
      ...CHANGELOG_ENTRIES.map((c) => ({ source: `act:${c.id}`, text: `${c.title} ${c.detail}` })),
    ];

    const writingDir = path.join(process.cwd(), "content", "writing");
    for (const post of getAllWritingPosts({ includeDrafts: false })) {
      const full = fs.readFileSync(path.join(writingDir, post.sourceFile), "utf8");
      corpus.push({ source: `writing:${post.slug}`, text: full });
    }

    for (const item of corpus) {
      expect(item.text, `Em dash found in ${item.source}`).not.toContain("—");
      expect(item.text, `Banned AI word found in ${item.source}`).not.toMatch(BANNED_SLOP_PATTERN);
    }
  });
});
