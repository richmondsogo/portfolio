import { ColophonDivider } from "@/components/ColophonDivider";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle } from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getChangelogEntries, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Changelog",
  description:
    "Shipping changelog across Bottom Pot, Daybreak, Canji, Pseudo-Scribe, and Camera Monitor.",
  path: "/changelog",
});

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
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 sm:py-24">
        <div className="flex flex-col gap-5">
          <PageTitle>Changelog</PageTitle>
          <ColophonDivider />
        </div>

        <ol className="flex flex-col gap-9">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-tertiary">{entry.project}</span>
                <time
                  dateTime={entry.isoDate}
                  className="shrink-0 font-mono text-[13px] tabular-nums text-quaternary"
                >
                  {entry.date}
                </time>
              </div>
              <h2 className="text-lg font-medium leading-[1.45] text-on-surface">{entry.title}</h2>
              <p className="text-[15.5px] leading-[1.58] text-secondary">
                <InlineMarkdown text={entry.detail} />
              </p>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
