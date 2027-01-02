import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ColophonDivider } from "@/components/ColophonDivider";
import { GitHubMark } from "@/components/Icons";
import { InlineMarkdown } from "@/components/InlineMarkdown";
import { PageTitle, Section, SectionHeading } from "@/components/ListComponents";
import { MdxContent } from "@/components/mdx/MdxContent";
import { ProjectMedia } from "@/components/projects/ProjectMedia";
import { ReadingRuler } from "@/components/ReadingRuler";
import { SITE_URL } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAllProjects, getHomeContent, getProjectBySlug } from "@/lib/vault";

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
      <ReadingRuler />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 sm:py-24">
        <header className="flex flex-col gap-4">
          <PageTitle>{project.name}</PageTitle>

          <div className="flex flex-wrap items-center gap-1 text-sm text-quaternary">
            <span>{project.category},</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <p className="type-lead pt-1 text-secondary">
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

        <MdxContent source={project.mdxSource} />

        <Section>
          <SectionHeading>Stack</SectionHeading>
          <p className="type-body text-secondary">{project.stack.join(", ")}</p>
        </Section>

        <ColophonDivider fullBleed className="mt-12 mb-4" />

        <div className="pb-8">
          <Link
            href="/projects"
            className="type-body inline-flex items-center gap-1.5 font-medium text-tertiary transition-colors hover:text-on-surface"
          >
            <ArrowLeft weight="bold" className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>All projects</span>
          </Link>
        </div>
      </main>
    </>
  );
}
