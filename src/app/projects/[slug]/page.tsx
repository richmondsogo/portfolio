import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ColophonDivider } from "@/components/ColophonDivider";
import { GitHubMark } from "@/components/Icons";
import { SITE } from "@/config/site";
import { getProjectBySlug, PROJECTS } from "@/data/projects";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return createPageMetadata({
    title: project.name,
    description: `${project.name}: ${project.tagline}`,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: project.name, path: `/projects/${project.slug}` },
  ]);

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.summary,
    applicationCategory: project.category,
    url: project.liveUrl || project.repoUrl || `${SITE.url}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: SITE.name,
      url: SITE.url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbJsonLd, softwareJsonLd]) }}
      />
      <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-10 px-6 py-12 sm:py-16">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-secondary">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
          </div>

          <h1 className="text-[32px] font-bold leading-[1.18] tracking-[-0.028em] text-on-surface sm:text-[38px]">
            {project.name}
          </h1>

          <p className="text-[17px] leading-[1.6] text-secondary">{project.summary}</p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable group inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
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
                className="pressable group inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-4 text-sm font-medium text-on-surface hover:bg-surface-container"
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
                className="pressable inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-4 text-sm font-medium text-on-surface hover:bg-surface-container"
              >
                <GitHubMark className="h-4 w-4 shrink-0" />
                <span>Source code</span>
              </a>
            )}
          </div>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-secondary">The friction</h2>
          <p className="text-[16px] leading-[1.65] text-on-surface">{project.problem}</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-secondary">How it works</h2>
          <ul className="flex flex-col gap-3">
            {project.architecture.map((point) => (
              <li
                key={point}
                className="border-l border-border pl-4 text-[15.5px] leading-[1.65] text-on-surface"
              >
                {point}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-secondary">Tradeoffs &amp; decisions</h2>
          <ul className="flex flex-col gap-2.5 text-[15.5px] leading-[1.65] text-secondary">
            {project.tradeoffs.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-secondary">Stack</h2>
          <div className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-surface-container px-2.5 py-1 text-xs font-medium text-secondary"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        <ColophonDivider />

        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors hover:text-on-surface"
          >
            <ArrowLeft weight="bold" className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Back to all projects</span>
          </Link>
        </div>
      </main>
    </>
  );
}
