import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle } from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getAllProjects, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Projects",
  description:
    "Case studies and architecture notes behind Bottom Pot, Daybreak, Canji, Pseudo-Scribe, Camera Monitor, Nabu, Clear Lines, and Downtown.",
  path: "/projects",
});

export default function ProjectsPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const projects = getAllProjects({ includeDrafts });

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Projects", path: "/projects" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 leading-[1.6] sm:py-24">
        <header className="flex flex-col gap-3">
          <PageTitle>Projects</PageTitle>
          <p className="text-[18px] leading-[1.6] text-secondary">
            Things I&apos;ve built and the notes behind them.
          </p>
        </header>

        <ol className="flex flex-col gap-10">
          {projects.map((project) => (
            <li key={project.slug} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="text-[19px] font-medium text-on-surface underline-offset-3 hover:underline"
                  >
                    {project.name}
                  </Link>
                  <span className="text-[15px] tabular-nums text-quaternary">{project.year}</span>
                </div>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex shrink-0 items-center gap-0.5 text-sm text-tertiary transition-colors hover:text-on-surface"
                  >
                    <span>Live</span>
                    <ArrowUpRight
                      weight="bold"
                      className="external-arrow h-3.5 w-3.5 text-quaternary group-hover:text-on-surface"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>

              <p className="text-[16px] leading-[1.6] text-secondary">
                <InlineMarkdown text={project.summary} />
              </p>

              <Link
                href={`/projects/${project.slug}`}
                className="w-fit text-sm text-tertiary underline-offset-3 transition-colors hover:text-on-surface hover:underline"
              >
                Read case study
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
