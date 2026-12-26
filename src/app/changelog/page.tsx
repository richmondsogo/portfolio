import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle } from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getChangelogContent, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Changelog",
  description:
    "Personal changelog of projects, shifts in direction, product thinking, and engineering work by Richmond Olorunsogo.",
  path: "/changelog",
});

export default function ChangelogPage() {
  const home = getHomeContent();
  const changelog = getChangelogContent();

  // Group entries by year while preserving file order
  const groups: Array<{ year: string; entries: typeof changelog.entries }> = [];
  for (const entry of changelog.entries) {
    const last = groups[groups.length - 1];
    if (last && last.year === entry.year) {
      last.entries.push(entry);
    } else {
      groups.push({ year: entry.year, entries: [entry] });
    }
  }

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Changelog", path: "/changelog" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-16 px-6 py-14 leading-[1.6] sm:py-24">
        {/* Intro */}
        <header className="flex max-w-2xl flex-col gap-5">
          <PageTitle>Personal Changelog</PageTitle>
          {changelog.intro.map((paragraph, idx) => (
            <p
              key={idx}
              className="text-[18px] leading-[1.62] text-secondary text-pretty sm:text-[19px]"
            >
              <InlineMarkdown text={paragraph} />
            </p>
          ))}
        </header>

        {/* Year-grouped entries */}
        {groups.map(({ year, entries }) => (
          <section key={year} aria-labelledby={`changelog-${year}`} className="flex flex-col gap-8">
            <h2
              id={`changelog-${year}`}
              className="border-b border-border-subtle pb-3 text-base font-medium tabular-nums text-tertiary"
            >
              {year}
            </h2>

            <ol className="flex flex-col gap-11">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-[150px_1fr] sm:items-baseline sm:gap-8 md:grid-cols-[175px_1fr]"
                >
                  <div className="flex flex-col gap-0.5 sm:items-end sm:text-right">
                    {entry.isoDate ? (
                      <time dateTime={entry.isoDate} className="text-[15px] text-tertiary">
                        {entry.date}
                      </time>
                    ) : (
                      <span className="text-[15px] text-tertiary">{entry.date}</span>
                    )}
                    <span className="text-[13.5px] text-quaternary">{entry.category}</span>
                  </div>

                  <div className="flex min-w-0 flex-col gap-2">
                    <h3 className="text-[19px] font-medium leading-[1.38] tracking-[-0.012em] text-on-surface">
                      {entry.title}
                    </h3>
                    <p className="text-[16px] leading-[1.65] text-secondary">
                      <InlineMarkdown text={entry.detail} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}

        {/* Closing sections (Ongoing interests, Keeping this changelog) */}
        {changelog.closing.length > 0 && (
          <footer className="flex max-w-2xl flex-col gap-10 border-t border-border-subtle pt-12">
            {changelog.closing.map((sec) => (
              <section key={sec.title} className="flex flex-col gap-3">
                <h2 className="text-base font-medium text-on-surface">{sec.title}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[16px] leading-[1.65] text-secondary">
                    <InlineMarkdown text={p} />
                  </p>
                ))}
              </section>
            ))}
          </footer>
        )}
      </main>
    </>
  );
}
