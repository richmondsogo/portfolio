import { EXPERIENCE, SITE } from "@/config/site";
import { PROJECTS } from "@/data/projects";
import { getAllWritingPosts } from "@/lib/writing";

export const dynamic = "force-static";

export function GET() {
  const posts = getAllWritingPosts({ includeDrafts: false });

  const lines: string[] = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.bio}`,
    "",
    `- Website: ${SITE.url}`,
    `- GitHub: ${SITE.links.github}`,
    `- X / Twitter: ${SITE.links.twitter}`,
    `- LinkedIn: ${SITE.links.linkedin}`,
    `- Email: ${SITE.email}`,
    `- RSS: ${SITE.url}/writing/rss.xml`,
    "",
    "## Experience & Education",
    ...EXPERIENCE.map((e) => `- ${e.org} (${e.role}, ${e.period}): ${e.summary}`),
    "",
    "## Projects",
    ...PROJECTS.map((p) => {
      const links = [
        `${SITE.url}/projects/${p.slug}`,
        p.liveUrl ? `live: ${p.liveUrl}` : null,
        p.repoUrl ? `code: ${p.repoUrl}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `- [${p.name}](${SITE.url}/projects/${p.slug}): ${p.tagline} (${links})`;
    }),
    "",
    "## Writing",
    ...posts.map((p) => `- [${p.title}](${SITE.url}/writing/${p.slug}) (${p.date}): ${p.summary}`),
    "",
    "## Sections",
    `- [About](${SITE.url}/about)`,
    `- [Writing](${SITE.url}/writing)`,
    `- [Reading List](${SITE.url}/reading)`,
    `- [Stack](${SITE.url}/stack)`,
    `- [AMA](${SITE.url}/ama)`,
    `- [TIL](${SITE.url}/til)`,
    `- [Activity](${SITE.url}/activity)`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
