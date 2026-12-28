import { InlineMarkdown } from "@/components/InlineMarkdown";
import { LikeButton } from "@/components/LikeButton";
import { PageTitle } from "@/components/ListComponents";
import { CodeBlock } from "@/components/mdx/CodeBlock";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAllTilEntries } from "@/lib/til";
import { getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "TIL",
  description:
    "Short engineering notes on Postgres, browser DOM quirks, Windows ICMP, SQLite, and Tauri.",
  path: "/til",
});

function formatFullDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-14 px-6 py-14 sm:py-24">
        <header className="flex max-w-2xl flex-col gap-3">
          <PageTitle>Today I Learned</PageTitle>
          <p className="text-[17.5px] leading-[1.6] text-secondary">
            Small engineering notes and quirks I ran into along the way.
          </p>
        </header>

        <div className="flex flex-col gap-14">
          {entries.map((entry) => (
            <article
              key={entry.id}
              id={entry.id}
              className="scroll-mt-20 grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8 md:grid-cols-[190px_1fr]"
            >
              {/* Date + Like column (matches briOS TilFeed) */}
              <div className="flex flex-col sm:items-end">
                <time dateTime={entry.isoDate} className="text-[15px] text-tertiary">
                  {formatFullDate(entry.isoDate)}
                </time>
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
                  <h2 className="text-xl font-medium leading-[1.4] tracking-[-0.014em] text-on-surface">
                    {entry.title}
                  </h2>
                  {!entry.published && (
                    <span className="rounded bg-surface-container px-2 py-0.5 text-xs text-tertiary">
                      Draft
                    </span>
                  )}
                </div>

                <p className="text-[16.5px] leading-[1.65] text-secondary">
                  <InlineMarkdown text={entry.body} />
                </p>

                {entry.code && (
                  <CodeBlock code={entry.code} lang={entry.codeLang} className="my-1" />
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
