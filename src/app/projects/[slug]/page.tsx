import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ColophonDivider } from "@/components/ColophonDivider";
import { GitHubMark } from "@/components/Icons";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle, Section, SectionHeading } from "@/components/ListComponents";
import { ProjectMedia } from "@/components/projects/ProjectMedia";
import { SITE_URL } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAllProjects, getHomeContent, getProjectBySlug } from "@/lib/vault";

const BottomPotEligibilityDemo = dynamic(() =>
  import("@/components/projects/demos/BottomPotEligibilityDemo").then(
    (m) => m.BottomPotEligibilityDemo
  )
);
const DaybreakReaderDemo = dynamic(() =>
  import("@/components/projects/demos/DaybreakReaderDemo").then((m) => m.DaybreakReaderDemo)
);
const NabuSingleflightDemo = dynamic(() =>
  import("@/components/projects/demos/NabuSingleflightDemo").then((m) => m.NabuSingleflightDemo)
);
const PseudoScribeCompileDemo = dynamic(() =>
  import("@/components/projects/demos/PseudoScribeCompileDemo").then(
    (m) => m.PseudoScribeCompileDemo
  )
);
const CameraMonitorDemo = dynamic(() =>
  import("@/components/projects/demos/CameraMonitorDemo").then((m) => m.CameraMonitorDemo)
);
const CanjiInlineDemo = dynamic(() =>
  import("@/components/projects/demos/CanjiInlineDemo").then((m) => m.CanjiInlineDemo)
);

export function generateStaticParams() {
  const includeDrafts = process.env.NODE_ENV === "development";
  return getAllProjects({ includeDrafts }).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const includeDrafts = process.env.NODE_ENV === "development";
  const project = getProjectBySlug(slug, { includeDrafts });
  if (!project) return {};

  return createPageMetadata({
    title: project.name,
    description: `${project.name}: ${project.tagline}`,
    path: `/projects/${project.slug}`,
    hasRouteOgImage: true,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const includeDrafts = process.env.NODE_ENV === "development";
  const project = getProjectBySlug(slug, { includeDrafts });

  if (!project) notFound();

  const home = getHomeContent();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.name, path: `/projects/${project.slug}` },
  ]);

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.summary,
    applicationCategory: project.category,
    url: project.liveUrl || project.repoUrl || `${SITE_URL}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: home.name,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([breadcrumbJsonLd, softwareJsonLd]) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 sm:py-24">
        <header className="flex flex-col gap-4">
          <PageTitle>{project.name}</PageTitle>

          <div className="flex flex-wrap items-center gap-1 text-sm text-quaternary">
            <span>{project.category},</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <p className="pt-1 text-[19px] font-normal leading-[1.58] text-secondary">
            <InlineMarkdown text={project.summary} />
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable group inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
              >
                <span>Open live app</span>
                <ArrowUpRight
                  weight="bold"
                  className="external-arrow h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </a>
            )}
            {project.storeUrl && (
              <a
                href={project.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable group inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-on-surface hover:bg-surface-container"
              >
                <span>{project.storeLabel || "Install"}</span>
                <ArrowUpRight
                  weight="bold"
                  className="external-arrow h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-on-surface hover:bg-surface-container"
              >
                <GitHubMark className="h-4 w-4 shrink-0" />
                <span>Source code</span>
              </a>
            )}
          </div>
        </header>

        {project.media && <ProjectMedia media={project.media} projectName={project.name} />}

        {project.slug === "camera-ping" && (
          <Section aria-label="Interactive ICMP probe demo">
            <CameraMonitorDemo />
          </Section>
        )}

        {project.slug === "nabu" && (
          <Section aria-label="Interactive singleflight mirror demo">
            <NabuSingleflightDemo />
          </Section>
        )}

        {project.slug === "pseudo-scribe" && (
          <Section aria-label="Interactive locked-notation demo">
            <PseudoScribeCompileDemo />
          </Section>
        )}

        <Section>
          <SectionHeading>The friction</SectionHeading>
          <p className="text-[17px] leading-[1.6] text-on-surface">
            <InlineMarkdown text={project.problem} />
          </p>
        </Section>

        <Section>
          <SectionHeading>How it works</SectionHeading>
          <ul className="flex flex-col gap-3.5">
            {project.architecture.map((point) => (
              <li
                key={point}
                className="border-l-2 border-border pl-4 text-[16.5px] leading-[1.6] text-on-surface"
              >
                <InlineMarkdown text={point} />
              </li>
            ))}
          </ul>
          {project.slug === "bottom-pot" && (
            <div className="pt-2">
              <BottomPotEligibilityDemo />
            </div>
          )}
          {project.slug === "daybreak" && (
            <div className="pt-2">
              <DaybreakReaderDemo />
            </div>
          )}
          {project.slug === "canji" && (
            <div className="pt-2">
              <CanjiInlineDemo />
            </div>
          )}
        </Section>

        <Section>
          <SectionHeading>Tradeoffs</SectionHeading>
          <ul className="flex flex-col gap-3 text-[16.5px] leading-[1.6] text-secondary">
            {project.tradeoffs.map((item) => (
              <li key={item}>
                <InlineMarkdown text={item} />
              </li>
            ))}
          </ul>
        </Section>

        <Section>
          <SectionHeading>Stack</SectionHeading>
          <p className="text-[16px] leading-[1.6] text-secondary">{project.stack.join(", ")}</p>
        </Section>

        <ColophonDivider />

        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-base font-medium text-tertiary transition-colors hover:text-on-surface"
          >
            <ArrowLeft weight="bold" className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>All projects</span>
          </Link>
        </div>
      </main>
    </>
  );
}
