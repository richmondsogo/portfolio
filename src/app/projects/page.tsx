import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle, Section, SectionHeading } from "@/components/ListComponents";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAllProjects, getHomeContent, groupProjectsByYear } from "@/lib/vault";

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
  const grouped = groupProjectsByYear(projects);

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Projects", path: "/projects" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-16 leading-[1.6] sm:py-28">
        <header className="flex flex-col gap-3">
          <PageTitle>Projects</PageTitle>
          <p className="text-[18px] leading-[1.6] text-secondary">
            Things I&apos;ve built and the notes behind them.
          </p>
        </header>

        {grouped.map(({ year, projects: yearProjects }) => (
          <Section key={year} aria-labelledby={`projects-year-${year}`} className="gap-8">
            <SectionHeading id={`projects-year-${year}`} className="tabular-nums">
              {year}
            </SectionHeading>

            <ol className="flex flex-col gap-11">
              {yearProjects.map((project) => (
                <li key={project.slug} className="flex flex-col gap-2">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="w-fit text-[20px] font-medium tracking-[-0.015em] text-on-surface underline-offset-3 hover:underline"
                  >
                    {project.name}
                  </Link>

                  <p className="text-[16px] leading-[1.62] text-secondary">
                    <InlineMarkdown text={project.summary} />
                  </p>

                  <div className="flex items-center gap-5 pt-1 text-[14.5px]">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-tertiary underline-offset-3 transition-colors hover:text-on-surface hover:underline"
                    >
                      Case study
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-0.5 text-tertiary transition-colors hover:text-on-surface"
                      >
                        <span className="underline-offset-3 group-hover:underline">Live site</span>
                        <ArrowUpRight
                          weight="bold"
                          className="external-arrow h-3.5 w-3.5 text-quaternary group-hover:text-on-surface"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        ))}
      </main>
    </>
  );
}
