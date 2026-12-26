import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ColophonDivider } from "@/components/ColophonDivider";
import { LikeButton } from "@/components/LikeButton";
import { MdxContent } from "@/components/mdx/MdxContent";
import { SITE } from "@/config/site";
import {
  createArticleJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/metadata";
import { formatShortDate } from "@/lib/utils";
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
    { name: SITE.name, path: "/" },
    { name: "Writing", path: "/writing" },
    { name: post.title, path: `/writing/${post.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleJsonLd, breadcrumbJsonLd]) }}
      />
      <article className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-10 px-6 py-12 sm:py-16">
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
            <time dateTime={post.date} className="tabular-nums">
              {formatShortDate(post.date)}
            </time>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.readingTimeMinutes} min read</span>
            {!post.published && (
              <>
                <span aria-hidden="true">·</span>
                <span className="rounded bg-surface-container px-2 py-0.5 text-xs text-on-surface">
                  Unpublished draft
                </span>
              </>
            )}
          </div>

          <h1 className="text-[30px] font-bold leading-[1.2] tracking-[-0.028em] text-on-surface sm:text-[36px]">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <LikeButton storageKey={`writing:${post.slug}`} initialCount={12} maxClicks={16} />
            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-surface-container px-2.5 py-0.5 text-xs font-medium text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        <MdxContent source={post.mdxSource} />

        <ColophonDivider className="mt-4" />

        {otherPosts.length > 0 && (
          <footer className="pt-2">
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-medium text-secondary">Read next</h2>
              <ul className="flex flex-col gap-2.5">
                {otherPosts.map((nextPost) => (
                  <li key={nextPost.slug}>
                    <Link
                      href={`/writing/${nextPost.slug}`}
                      className="text-[17px] font-medium text-on-surface underline-offset-4 hover:underline"
                    >
                      {nextPost.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </footer>
        )}
      </article>
    </>
  );
}
