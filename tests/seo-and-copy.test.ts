import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { GET as getRssXml } from "@/app/rss.xml/route";
import sitemap from "@/app/sitemap";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import ProjectOpenGraphImage from "@/app/projects/[slug]/opengraph-image";
import ArticleOpenGraphImage from "@/app/writing/[slug]/opengraph-image";
import { SITE_URL } from "@/config/site";
import { serializeJsonLd } from "@/lib/metadata";
import { sanitizeHref, sanitizeHttpsUrl } from "@/lib/utils";
import {
  getAboutContent,
  getAllProjects,
  getChangelogContent,
  getFindItems,
  getHomeContent,
  getReadingItems,
  getStackItems,
} from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

const BANNED_SLOP_PATTERN =
  /\b(delve|delves|delving|tapestry|testament|vibrant|pivotal|crucial|intricate|intricacies|meticulous|meticulously|bolster|bolstered|underscore|underscores|interplay|multifaceted|foster|fostering|leverage|leveraged|utilize|utilized|facilitate|encompass|paramount|groundbreaking|cutting-edge|game-changing|game-changer|transformative|revolutionize|seamless|seamlessly|robust|innovative|passionate|excited|supercharge|streamline|elevate|empower|empowering|unprecedented)\b/i;

describe("SEO & Discovery routes", () => {
  it("generates sitemap URLs on the canonical domain without exposing drafts", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/writing`);
    expect(urls).toContain(`${SITE_URL}/finds`);
    expect(urls).toContain(`${SITE_URL}/cv`);
    expect(urls).toContain(`${SITE_URL}/projects/bottom-pot`);
    expect(urls).toContain(`${SITE_URL}/writing/bottom-pot-country-eligibility`);
    expect(urls).not.toContain(`${SITE_URL}/scents`);
    expect(urls).not.toContain(`${SITE_URL}/ama`);
    expect(urls).not.toContain(`${SITE_URL}/til`);
    expect(urls.some((u) => u.includes("nabu-singleflight-draft"))).toBe(false);
  });

  it("exposes valid robots.txt, llms.txt, and rss.xml without leaking drafts", async () => {
    const r = robots();
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);

    const llmsText = await getLlmsTxt().text();
    expect(llmsText).toContain("# Richmond Olorunsogo");
    expect(llmsText).toContain("Bottom Pot");
    expect(llmsText).toContain("https://x.com/richmondsogoo");
    expect(llmsText).toContain("https://www.linkedin.com/in/richmondsogo/");
    expect(llmsText).toContain(`${SITE_URL}/finds`);
    expect(llmsText).not.toContain(`${SITE_URL}/scents`);
    expect(llmsText).not.toContain(`${SITE_URL}/ama`);
    expect(llmsText).not.toContain(`${SITE_URL}/til`);
    expect(llmsText).toContain(`${SITE_URL}/rss.xml`);
    expect(llmsText).not.toContain("nabu-singleflight-draft");

    const rssRes = getRssXml();
    expect(rssRes.headers.get("content-type")).toContain("application/rss+xml");
    const rssXml = await rssRes.text();
    expect(rssXml).toContain('<rss version="2.0"');
    expect(rssXml).toContain(`${SITE_URL}/writing/bottom-pot-country-eligibility`);
    expect(rssXml).not.toContain(`${SITE_URL}/til#`);
    expect(rssXml).not.toContain("nabu-singleflight-draft");

    const draftOgRes = await ArticleOpenGraphImage({
      params: Promise.resolve({ slug: "nabu-singleflight-draft" }),
    });
    expect(draftOgRes.status).toBe(404);

    const missingProjectOgRes = await ProjectOpenGraphImage({
      params: Promise.resolve({ slug: "does-not-exist" }),
    });
    expect(missingProjectOgRes.status).toBe(404);
  });

  it("escapes JSON-LD script breakouts and rejects unsafe URL schemes", () => {
    const serialized = serializeJsonLd({ title: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");

    expect(sanitizeHref("https://richmondsogo.vercel.app")).toBe("https://richmondsogo.vercel.app");
    expect(sanitizeHref("/projects/canji")).toBe("/projects/canji");
    expect(sanitizeHref("mailto:richmondsogo@gmail.com")).toBe("mailto:richmondsogo@gmail.com");
    expect(sanitizeHref("javascript:alert(1)")).toBe("");
    expect(sanitizeHref("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(sanitizeHttpsUrl("http://insecure.example", "https://open.spotify.com")).toBe(
      "https://open.spotify.com"
    );
    expect(sanitizeHttpsUrl("https://open.spotify.com/track/123")).toBe(
      "https://open.spotify.com/track/123"
    );
  });
});

describe("Copy hygiene (zero AI slop, zero prose em dashes)", () => {
  it("has zero banned AI words or prose em dashes across vault copy and published articles", () => {
    const home = getHomeContent();
    const about = getAboutContent();

    const corpus: Array<{ source: string; text: string }> = [
      {
        source: "Home.md",
        text: [home.headline, home.bio, home.summary, home.seoDescription].join(" "),
      },
      { source: "About.md", text: about.paragraphs.join(" ") },
      ...about.experience.map((e) => ({ source: `exp:${e.org}`, text: `${e.role} ${e.summary}` })),
      ...about.presentations.map((p) => ({
        source: `pres:${p.title}`,
        text: `${p.title} ${p.context}`,
      })),
      ...getAllProjects({ includeDrafts: false }).map((p) => ({
        source: `project:${p.slug}`,
        text: [
          p.tagline,
          p.summary,
          p.media?.caption || "",
          p.problem,
          ...p.architecture,
          ...p.tradeoffs,
        ].join(" "),
      })),
      ...getStackItems().map((s) => ({ source: `stack:${s.id}`, text: s.description })),
      ...getReadingItems().map((r) => ({ source: `reading:${r.id}`, text: r.note || "" })),
      ...getFindItems().map((f) => ({
        source: `find:${f.id}`,
        text: [f.name, f.take].join(" "),
      })),
      {
        source: "changelog:intro",
        text: getChangelogContent().intro.join(" "),
      },
      ...getChangelogContent().entries.map((c) => ({
        source: `changelog:${c.id}`,
        text: `${c.title} ${c.detail}`,
      })),
      ...getChangelogContent().closing.map((s) => ({
        source: `changelog:${s.title}`,
        text: `${s.title} ${s.paragraphs.join(" ")}`,
      })),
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
