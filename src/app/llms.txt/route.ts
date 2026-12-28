import { SITE_URL } from "@/config/site";
import { getAboutContent, getAllProjects, getHomeContent } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

export const dynamic = "force-static";

export function GET() {
  const home = getHomeContent();
  const about = getAboutContent();
  const projects = getAllProjects({ includeDrafts: false });
  const posts = getAllWritingPosts({ includeDrafts: false });

  const lines: string[] = [
    `# ${home.name}`,
    "",
    `> ${home.summary}`,
    "",
    `- Website: ${SITE_URL}`,
    `- RSS: ${SITE_URL}/rss.xml`,
    `- GitHub: ${home.links.github}`,
    `- X / Twitter: ${home.links.twitter}`,
    `- LinkedIn: ${home.links.linkedin}`,
    `- Email: ${home.email}`,
    "",
    "## Experience & Education",
    ...about.experience.map((e) => `- ${e.org} (${e.role}, ${e.period}): ${e.summary}`),
    "",
    "## Projects",
    ...projects.map((p) => {
      const links = [
        `${SITE_URL}/projects/${p.slug}`,
        p.liveUrl ? `live: ${p.liveUrl}` : null,
        p.repoUrl ? `code: ${p.repoUrl}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `- [${p.name}](${SITE_URL}/projects/${p.slug}): ${p.tagline} (${links})`;
    }),
    "",
    "## Writing",
    ...posts.map((p) => `- [${p.title}](${SITE_URL}/writing/${p.slug}) (${p.date}): ${p.summary}`),
    "",
    "## Sections",
    `- [About](${SITE_URL}/about)`,
    `- [Projects](${SITE_URL}/projects)`,
    `- [Writing](${SITE_URL}/writing)`,
    `- [Reading List](${SITE_URL}/reading)`,
    `- [Stack](${SITE_URL}/stack)`,
    `- [AMA](${SITE_URL}/ama)`,
    `- [TIL](${SITE_URL}/til)`,
    `- [Changelog](${SITE_URL}/changelog)`,
    `- [Listening](${SITE_URL}/listening)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [CV](${SITE_URL}/cv)`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
