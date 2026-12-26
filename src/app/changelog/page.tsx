import { InlineMarkdown } from "@/components/InlineMarkdown";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getChangelogEntries, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Changelog",
  description:
    "Shipping log across Bottom Pot, Daybreak, Canji, Pseudo-Scribe, and Camera Monitor.",
  path: "/changelog",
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

export default function ChangelogPage() {
  const home = getHomeContent();
  const entries = getChangelogEntries();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Changelog", path: "/changelog" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-12 sm:py-20">
        <h1 className="sr-only">Changelog</h1>

        <ol className="flex flex-col gap-12">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="grid grid-cols-1 gap-1.5 sm:grid-cols-[160px_1fr] sm:items-baseline sm:gap-8 md:grid-cols-[190px_1fr]"
            >
              <time
                dateTime={entry.isoDate}
                className="text-[15px] text-tertiary sm:text-right"
              >
                {formatFullDate(entry.isoDate)}
              </time>

              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h2 className="text-[19px] font-medium leading-[1.4] tracking-[-0.012em] text-on-surface">
                    {entry.title}
                  </h2>
                  <span className="text-[15px] text-quaternary">{entry.project}</span>
                </div>
                <p className="text-[16px] leading-[1.6] text-secondary">
                  <InlineMarkdown text={entry.detail} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
