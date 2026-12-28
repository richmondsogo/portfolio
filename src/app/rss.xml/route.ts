import { SITE_URL } from "@/config/site";
import { getAllTilEntries } from "@/lib/til";
import { getHomeContent } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc2822(isoDate: string): string {
  const parsed = new Date(isoDate.includes("T") ? isoDate : `${isoDate}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
}

export function GET() {
  const home = getHomeContent();
  const posts = getAllWritingPosts({ includeDrafts: false });
  const tils = getAllTilEntries({ includeDrafts: false });

  type FeedItem = {
    title: string;
    link: string;
    guid: string;
    description: string;
    date: string;
    categories: string[];
  };

  const items: FeedItem[] = [
    ...posts.map((post) => ({
      title: post.title,
      link: `${SITE_URL}/writing/${post.slug}`,
      guid: `${SITE_URL}/writing/${post.slug}`,
      description: post.summary,
      date: post.date,
      categories: ["Writing", ...post.tags],
    })),
    ...tils.map((til) => ({
      title: `TIL: ${til.title}`,
      link: `${SITE_URL}/til#${til.id}`,
      guid: `${SITE_URL}/til#${til.id}`,
      description: til.body,
      date: til.isoDate,
      categories: ["TIL", ...(til.project ? [til.project] : [])],
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const lastBuildDate = items[0] ? toRfc2822(items[0].date) : new Date().toUTCString();
  const feedUrl = `${SITE_URL}/rss.xml`;

  const xmlItems = items
    .map((item) => {
      const categoriesXml = item.categories
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join("\n");
      return [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.guid)}</guid>`,
        `      <pubDate>${escapeXml(toRfc2822(item.date))}</pubDate>`,
        `      <description>${escapeXml(item.description)}</description>`,
        categoriesXml,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(home.name)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(home.seoDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${xmlItems}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
