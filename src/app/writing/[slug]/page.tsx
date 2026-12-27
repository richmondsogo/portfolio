import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ColophonDivider } from "@/components/ColophonDivider";
import { LikeButton } from "@/components/LikeButton";
import { List, ListItem, ListItemLabel, PageTitle } from "@/components/ListComponents";
import { MdxContent } from "@/components/mdx/MdxContent";
import { ReadingRuler } from "@/components/ReadingRuler";
import {
  createArticleJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/metadata";
import { formatShortDate } from "@/lib/utils";
import { getHomeContent } from "@/lib/vault";
import { getAllWritingPosts, getWritingPostBySlug } from "@/lib/writing";

export function generateStaticParams() {
  const includeDrafts = process.env.NODE_ENV === "development";
  return getAllWritingPosts({ includeDrafts }).map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const includeDrafts = process.env.NODE_ENV === "development";
  const post = getWritingPostBySlug(slug, { includeDrafts });

  if (!post) return {};

  return createPageMetadata({
    title: post.title,
    description: post.summary,
    path: `/writing/${post.slug}`,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated || post.date,
    hasRouteOgImage: true,
  });
}

export default async function WritingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const includeDrafts = process.env.NODE_ENV === "development";
  const post = getWritingPostBySlug(slug, { includeDrafts });

  if (!post) notFound();

  const home = getHomeContent();
  const otherPosts = getAllWritingPosts({ includeDrafts })
    .filter((p) => p.slug !== post.slug)
    .slice(0, 4);

  const articleJsonLd = createArticleJsonLd({
    title: post.title,
    description: post.summary,
    slug: post.slug,
    datePublished: post.date,
    dateModified: post.updated,
    tags: post.tags,
  });

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Writing", path: "/writing" },
    { name: post.title, path: `/writing/${post.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([articleJsonLd, breadcrumbJsonLd]) }}
      />
      <ReadingRuler />
      <main className="flex flex-1 flex-col">
        <article className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12 md:px-8 lg:py-16 xl:py-20">
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-tertiary">
            <time dateTime={post.date} className="tabular-nums">
              {formatShortDate(post.date)}
            </time>
            {!post.published && (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded bg-surface-container px-2 py-0.5 text-xs text-on-surface">
                  Draft
                </span>
              </>
            )}
          </div>

          <PageTitle>{post.title}</PageTitle>

          <div className="w-fit pt-1">
            <LikeButton storageKey={`writing:${post.slug}`} initialCount={12} maxClicks={16} />
          </div>
        </header>

        <MdxContent source={post.mdxSource} />

        <ColophonDivider className="mt-4" />

        {otherPosts.length > 0 && (
          <footer className="flex flex-col gap-4 pt-2">
            <h2 className="text-base font-normal text-tertiary select-none">Read next</h2>
            <List>
              {otherPosts.map((nextPost) => (
                <ListItem key={nextPost.slug} href={`/writing/${nextPost.slug}`}>
                  <ListItemLabel>{nextPost.title}</ListItemLabel>
                </ListItem>
              ))}
            </List>
          </footer>
        )}
        </article>
      </main>
    </>
  );
}
