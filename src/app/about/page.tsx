import Image from "next/image";
import Link from "next/link";
import { ColophonDivider } from "@/components/ColophonDivider";
import { SocialLinks } from "@/components/SocialLinks";
import { EXPERIENCE, PRESENTATIONS, SITE } from "@/config/site";
import { PROJECTS } from "@/data/projects";
import { READING_ITEMS } from "@/data/reading";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Background, SIWES industrial training at Krones LCS Center West Africa, Osun State University Computer Science coursework, and shipped software by Richmond Olorunsogo.",
  path: "/about",
});

export default function AboutPage() {
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-16 px-6 py-14 sm:py-16">
        {/* Profile & Multi-Paragraph Bio */}
        <section className="flex flex-col gap-6" aria-label="Introduction">
          <div>
            <Image
              src={SITE.avatar}
              alt={SITE.name}
              width={64}
              height={64}
              unoptimized
              priority
              className="h-16 w-16 rounded-full border border-border-subtle object-cover"
            />
          </div>

          <h1 className="sr-only">About {SITE.name}</h1>

          <div className="flex flex-col gap-5 text-[16px] leading-[1.58] text-on-surface">
            <p>
              I&apos;m a third-year computer science undergraduate at Osun State University (UNIOSUN),
              focused on backend architecture, data systems, and applied machine learning.
            </p>
            <p>
              Most of what I build starts as friction I run into myself.{" "}
              <Link
                href="/projects/bottom-pot"
                className="underline decoration-border underline-offset-4 transition-colors hover:decoration-on-surface"
              >
                Bottom Pot
              </Link>{" "}
              grew out of remote job boards wasting my time on US-only forms.{" "}
              <Link
                href="/projects/daybreak"
                className="underline decoration-border underline-offset-4 transition-colors hover:decoration-on-surface"
              >
                Daybreak
              </Link>{" "}
              came from wanting to read Medium digests offline without noise.{" "}
              <Link
                href="/projects/canji"
                className="underline decoration-border underline-offset-4 transition-colors hover:decoration-on-surface"
              >
                Canji
              </Link>{" "}
              removes constant currency math when browsing foreign storefronts.
            </p>
            <p>
              In late 2026 I completed my SIWES industrial training at Krones LCS Center West
              Africa, rotating through both IT infrastructure and Supply Chain. There I built and
              presented{" "}
              <Link
                href="/projects/camera-ping"
                className="underline decoration-border underline-offset-4 transition-colors hover:decoration-on-surface"
              >
                Camera Monitor
              </Link>{" "}
              for local IP camera fleets, provisioned ThinkPad fleets with OSDCloud, and reconciled
              SAP sales orders against purchase orders.
            </p>
            <p>
              Outside software and university coursework, I read a lot of systems books and fiction,
              keep an Obsidian vault where most of my writing starts, and have a growing interest in
              warm-weather fragrances.
            </p>
          </div>

          <SocialLinks size="md" className="pt-1" />
        </section>

        <ColophonDivider className="-my-6" />

        {/* Experience & Education */}
        <section className="flex flex-col gap-4" aria-labelledby="about-experience">
          <h2 id="about-experience" className="select-none text-sm text-secondary">
            Experience &amp; Education
          </h2>
          <ul className="flex flex-col gap-5">
            {EXPERIENCE.map((item) => (
              <li key={item.org} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[15.5px] font-medium text-on-surface">{item.org}</span>
                    <span className="text-[15px] text-secondary">{item.role}</span>
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-secondary">{item.period}</span>
                </div>
                <p className="text-sm leading-relaxed text-secondary">{item.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Projects */}
        <section id="projects" className="flex flex-col gap-4" aria-labelledby="about-projects">
          <h2 id="about-projects" className="select-none text-sm text-secondary">
            Projects
          </h2>
          <ul className="flex flex-col gap-3">
            {PROJECTS.map((project) => (
              <li key={project.slug} className="text-[15.5px] leading-[1.6]">
                <Link href={`/projects/${project.slug}`} className="group">
                  <span className="font-medium text-on-surface underline-offset-4 group-hover:underline">
                    {project.name}
                  </span>
                  <span className="ml-2 text-[15px] text-secondary">{project.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Presentations & Reviews */}
        <section className="flex flex-col gap-4" aria-labelledby="about-presentations">
          <h2 id="about-presentations" className="select-none text-sm text-secondary">
            Presentations
          </h2>
          <ul className="flex flex-col gap-3">
            {PRESENTATIONS.map((item) => (
              <li key={item.title} className="flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="text-[15.5px] font-medium text-on-surface underline-offset-4 hover:underline"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <span className="text-[15.5px] font-medium text-on-surface">{item.title}</span>
                  )}
                  <p className="text-sm text-secondary">{item.context}</p>
                </div>
                <span className="shrink-0 text-sm tabular-nums text-secondary">{item.date}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Papers & Books */}
        <section className="flex flex-col gap-4" aria-labelledby="about-reading">
          <div className="flex items-baseline justify-between">
            <h2 id="about-reading" className="select-none text-sm text-secondary">
              Books &amp; Papers
            </h2>
            <Link
              href="/reading"
              className="text-sm text-secondary underline-offset-4 hover:text-on-surface hover:underline"
            >
              Full list
            </Link>
          </div>
          <ul className="flex flex-col gap-2.5">
            {READING_ITEMS.slice(0, 8).map((item) => (
              <li key={item.id} className="flex flex-wrap items-baseline gap-x-2">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15.5px] font-medium text-on-surface underline-offset-4 hover:underline"
                >
                  {item.title}
                </a>
                <span className="text-sm text-secondary">{item.status}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
