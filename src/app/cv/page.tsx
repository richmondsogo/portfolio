import Link from "next/link";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle, Section, SectionHeading } from "@/components/ListComponents";
import { PrintCvButton } from "@/components/PrintCvButton";
import { SITE_URL } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAboutContent, getAllProjects, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "CV",
  description:
    "Printable resume for Richmond Olorunsogo covering experience, education, shipped software, and talks.",
  path: "/cv",
});

function displayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export default function CvPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const about = getAboutContent();
  const projects = getAllProjects({ includeDrafts });

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "CV", path: "/cv" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <main className="cv-sheet mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-14 leading-[1.6] sm:py-24 print:max-w-none print:gap-6 print:px-[16mm] print:py-[14mm]">
        {/* Header */}
        <header className="flex flex-col gap-3 border-b border-border-subtle pb-6 print:pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <PageTitle className="print:text-[24px]">{home.name}</PageTitle>
              <p className="text-[15.5px] text-secondary print:text-[13px]">
                {home.role}, {home.location}
              </p>
            </div>
            <PrintCvButton />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14.5px] text-tertiary print:text-[12px]">
            <a href={home.links.email} className="hover:text-on-surface">
              {home.email}
            </a>
            <a href={SITE_URL} className="hover:text-on-surface">
              {displayHost(SITE_URL)}
            </a>
            <a
              href={home.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-on-surface"
            >
              github.com/{home.handle}
            </a>
            <a
              href={home.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-on-surface"
            >
              linkedin.com/in/{home.handle}
            </a>
          </div>
        </header>

        {/* Summary */}
        <section aria-label="Summary">
          <p className="text-[16.5px] leading-[1.62] text-secondary print:text-[13px] print:leading-[1.5]">
            <InlineMarkdown text={home.bio} />
          </p>
        </section>

        {/* Experience & Education */}
        <Section aria-labelledby="cv-experience" className="gap-5 print:gap-3">
          <SectionHeading id="cv-experience" className="print:text-[12px] print:font-semibold">
            Experience &amp; Education
          </SectionHeading>
          <ul className="flex flex-col gap-6 print:gap-3.5">
            {about.experience.map((item) => (
              <li key={item.org} className="flex flex-col gap-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[17px] font-medium text-on-surface print:text-[13.5px]">
                      {item.org}
                    </span>
                    <span className="text-[15.5px] text-tertiary print:text-[12.5px]">
                      {item.role}
                    </span>
                  </div>
                  <span className="text-[14.5px] tabular-nums text-quaternary print:text-[12px]">
                    {item.period}, {item.location}
                  </span>
                </div>
                <p className="text-[15.5px] leading-[1.58] text-secondary print:text-[12.5px] print:leading-[1.45]">
                  {item.summary}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Shipped Software */}
        <Section aria-labelledby="cv-projects" className="gap-5 print:gap-3">
          <SectionHeading id="cv-projects" className="print:text-[12px] print:font-semibold">
            Selected Software
          </SectionHeading>
          <ul className="flex flex-col gap-5 print:gap-3">
            {projects.slice(0, 6).map((project) => (
              <li key={project.slug} className="flex flex-col gap-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-2.5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-[17px] font-medium text-on-surface underline-offset-3 hover:underline print:text-[13.5px]"
                    >
                      {project.name}
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13.5px] text-quaternary hover:text-secondary print:text-[11.5px]"
                      >
                        {displayHost(project.liveUrl)}
                      </a>
                    )}
                  </div>
                  <span className="text-[14px] tabular-nums text-quaternary print:text-[12px]">
                    {project.year}
                  </span>
                </div>
                <p className="text-[15.5px] leading-[1.58] text-secondary print:text-[12.5px] print:leading-[1.45]">
                  <InlineMarkdown text={project.summary} allowLinks={false} />
                </p>
                {project.stack.length > 0 && (
                  <p className="text-[13.5px] text-quaternary print:text-[11.5px]">
                    {project.stack.join(", ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Section>

        {/* Presentations */}
        {about.presentations.length > 0 && (
          <Section aria-labelledby="cv-presentations" className="gap-4 print:gap-2.5">
            <SectionHeading id="cv-presentations" className="print:text-[12px] print:font-semibold">
              Presentations
            </SectionHeading>
            <ul className="flex flex-col gap-3 print:gap-2">
              {about.presentations.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[15.5px] font-medium text-on-surface print:text-[12.5px]">
                      {item.title}
                    </span>
                    <span className="text-[14.5px] text-quaternary print:text-[12px]">
                      , {item.context}
                    </span>
                  </div>
                  <span className="shrink-0 text-[14px] tabular-nums text-quaternary print:text-[12px]">
                    {item.date}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </main>
    </>
  );
}
