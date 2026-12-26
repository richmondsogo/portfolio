import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton } from "@/components/LikeButton";
import { PageTitle } from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getAllTilEntries } from "@/lib/til";
import { getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "TIL",
  description:
    "Short engineering notes on Postgres indexing, browser DOM bugs, Windows ICMP quirks, SQLite WAL, and Tauri v2.",
  path: "/til",
});

export default function TilPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const entries = getAllTilEntries({ includeDrafts });
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "TIL", path: "/til" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-16 px-6 py-16 sm:py-24">
        <PageTitle>Today I Learned</PageTitle>

        <div className="flex flex-col gap-14">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:items-baseline sm:gap-8 md:grid-cols-[180px_1fr]"
            >
              {/* Date + Like column */}
              <div className="flex flex-col sm:items-end">
                <time
                  dateTime={entry.isoDate}
                  className="font-mono text-[13.5px] tabular-nums text-tertiary"
                >
                  {entry.date}
                </time>
                {entry.project && <span className="text-sm text-quaternary">{entry.project}</span>}
                <div className="mt-3 hidden sm:block">
                  <LikeButton
                    storageKey={`til:${entry.id}`}
                    initialCount={entry.initialLikes}
                    maxClicks={5}
                  />
                </div>
              </div>

              {/* Content column */}
              <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-medium leading-[1.45] text-on-surface">
                    {entry.title}
                  </h2>
                  {!entry.published && (
                    <span className="rounded bg-surface-container px-2 py-0.5 text-xs text-tertiary">
                      Draft
                    </span>
                  )}
                </div>

                <p className="text-[16.5px] leading-[1.6] text-secondary">
                  <InlineMarkdown text={entry.body} />
                </p>

                {entry.code && (
                  <pre className="overflow-x-auto rounded-lg border border-border bg-surface-container px-4 py-3 font-mono text-[13.5px] leading-[1.55] text-on-surface">
                    <code>{entry.code}</code>
                  </pre>
                )}

                <div className="mt-1 w-fit sm:hidden">
                  <LikeButton
                    storageKey={`til:${entry.id}`}
                    initialCount={entry.initialLikes}
                    maxClicks={5}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
