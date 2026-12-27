import {
  List,
  ListItem,
  ListItemLabel,
  PageTitle,
  Section,
  SectionHeading,
} from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent } from "@/lib/vault";
import { getAllWritingPosts, groupPostsByYear } from "@/lib/writing";

export const metadata = createPageMetadata({
  title: "Writing",
  description:
    "Notes on backend systems, databases, browser extensions, and tools I build. Written in Obsidian and published by tag.",
  path: "/writing",
});

export default function WritingPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const posts = getAllWritingPosts({ includeDrafts });
  const grouped = groupPostsByYear(posts);
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Writing", path: "/writing" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-16 px-6 py-16 leading-[1.6] sm:py-24">
        <Section>
          <PageTitle>Writing</PageTitle>
        </Section>

        {grouped.map(({ year, posts: yearPosts }) => (
          <Section key={year} aria-labelledby={`year-${year}`}>
            <SectionHeading id={`year-${year}`} className="tabular-nums">
              {year}
            </SectionHeading>
            <List>
              {yearPosts.map((post) => (
                <ListItem key={post.slug} href={`/writing/${post.slug}`}>
                  <ListItemLabel>{post.title}</ListItemLabel>
                  {!post.published && (
                    <span className="shrink-0 rounded-[4px] bg-surface-container px-2 py-0.5 text-xs font-normal text-tertiary">
                      Draft
                    </span>
                  )}
                </ListItem>
              ))}
            </List>
          </Section>
        ))}

        <p className="pt-2 text-[15px] text-tertiary">
          Want an RSS feed?{" "}
          <a href={home.links.email} className="link-body text-secondary">
            Send me an email
          </a>
          .
        </p>
      </main>
    </>
  );
}
