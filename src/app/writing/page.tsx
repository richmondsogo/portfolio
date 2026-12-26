import Link from "next/link";
import { RssSimple } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getAllWritingPosts, groupPostsByYear } from "@/lib/writing";

export const metadata = createPageMetadata({
  title: "Writing",
  description:
    "Notes on backend systems, databases, browser extensions, and tools I build. Written in Obsidian and published by tag.",
  path: "/writing",
});

export default function WritingPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const posts = getAllWritingPosts({ includeDrafts });
  const grouped = groupPostsByYear(posts);
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "Writing", path: "/writing" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-14 px-6 py-14 sm:py-16">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-[36px] font-bold leading-[1.18] tracking-[-0.03em] text-on-surface sm:text-[44px]">
              Writing
            </h1>
            <p className="text-[15px] text-secondary">
              Notes from systems I build. Drafted in Obsidian and published via tag.
            </p>
          </div>
          <Link
            href="/writing/rss.xml"
            aria-label="Subscribe via RSS"
            className="pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface-dim px-3 text-xs font-medium text-secondary hover:bg-surface-container hover:text-on-surface"
          >
            <RssSimple weight="bold" className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>RSS</span>
          </Link>
        </div>

        {grouped.map(({ year, posts: yearPosts }) => (
          <section key={year} className="flex flex-col gap-4" aria-labelledby={`year-${year}`}>
            <h2
              id={`year-${year}`}
              className="select-none text-[15px] font-normal tabular-nums text-secondary"
            >
              {year}
            </h2>
            <ul className="flex flex-col gap-4 sm:gap-2.5">
              {yearPosts.map((post) => (
                <li key={post.slug} className="flex items-baseline justify-between gap-4">
                  <Link
                    href={`/writing/${post.slug}`}
                    className="group inline-flex flex-1 items-baseline gap-2 text-[18px] font-medium leading-[1.45] tracking-[-0.015em] text-on-surface sm:text-[19px]"
                  >
                    <span className="underline-offset-4 group-hover:underline">{post.title}</span>
                    {!post.published && (
                      <span className="shrink-0 rounded bg-surface-container px-1.5 py-0.5 text-xs font-normal text-secondary">
                        Draft
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
