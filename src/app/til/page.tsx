import { LikeButton } from "@/components/LikeButton";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getAllTilEntries } from "@/lib/til";

export const metadata = createPageMetadata({
  title: "TIL",
  description:
    "Short engineering notes on Postgres indexing, browser DOM bugs, Windows ICMP quirks, SQLite WAL, and Tauri v2.",
  path: "/til",
});

export default function TilPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const entries = getAllTilEntries({ includeDrafts });
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "TIL", path: "/til" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-12 sm:py-14">
        <div className="flex flex-col gap-2">
          <h1 className="text-[30px] font-bold leading-[1.2] tracking-[-0.025em] text-on-surface sm:text-[34px]">
            Today I Learned
          </h1>
          <p className="text-[16px] text-secondary">
            Short, unpolished notes on database quirks, browser internals, and bugs I ran into while
            shipping software.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-border-subtle">
          {entries.map((entry) => (
            <article key={entry.id} className="flex flex-col gap-3 py-7 first:pt-2">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium text-secondary">
                  <time dateTime={entry.isoDate} className="tabular-nums">
                    {entry.date}
                  </time>
                  {entry.project && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{entry.project}</span>
                    </>
                  )}
                  {!entry.published && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="rounded bg-surface-container px-1.5 py-0.5 text-xs text-on-surface">
                        Draft
                      </span>
                    </>
                  )}
                </div>
                <LikeButton
                  storageKey={`til:${entry.id}`}
                  initialCount={entry.initialLikes}
                  maxClicks={5}
                />
              </div>

              <h2 className="text-[19px] font-semibold leading-[1.35] tracking-[-0.015em] text-on-surface">
                {entry.title}
              </h2>

              <p className="text-[15.5px] leading-[1.65] text-secondary">{entry.body}</p>

              {entry.code && (
                <pre className="overflow-x-auto rounded-md border border-border bg-surface-dim px-3.5 py-2.5 font-mono text-[13px] text-on-surface">
                  <code>{entry.code}</code>
                </pre>
              )}
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
