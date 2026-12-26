import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ColophonDivider } from "@/components/ColophonDivider";
import {
  List,
  ListItem,
  ListItemLabel,
  ListItemSubLabel,
  Section,
  SectionHeading,
} from "@/components/ListComponents";
import { SocialLinks } from "@/components/SocialLinks";
import { SITE_ASSETS } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import {
  getAboutContent,
  getAllProjects,
  getHomeContent,
  getReadingItems,
} from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Background, SIWES industrial training at Krones LCS Center West Africa, Osun State University Computer Science coursework, and shipped software by Richmond Olorunsogo.",
  path: "/about",
});

function renderParagraphWithLinks(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2];
    if (href.startsWith("/")) {
      nodes.push(
        <Link key={`link-${idx}`} href={href} className="link-body">
          {label}
        </Link>
      );
    } else {
      nodes.push(
        <a
          key={`link-${idx}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="link-body"
        >
          {label}
        </a>
      );
    }
    idx += 1;
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function AboutPage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const about = getAboutContent();
  const projects = getAllProjects({ includeDrafts });
  const reading = getReadingItems();

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-16 leading-[1.6] sm:py-28">
        {/* Profile & Editorial Bio (editable from content/pages/About.md) */}
        <Section aria-label="Introduction" className="gap-6">
          <h1 className="sr-only">About {home.name}</h1>

          <Image
            src={SITE_ASSETS.avatar}
            alt={home.name}
            width={60}
            height={60}
            unoptimized
            priority
            draggable={false}
            className="mb-2 h-[60px] w-[60px] rounded-full object-cover select-none"
          />

          {about.paragraphs.map((paragraph, i) => (
            <p
              key={i}
              className="text-[19px] font-normal leading-[1.6] tracking-[-0.01em] text-secondary text-pretty sm:text-[20px]"
            >
              {renderParagraphWithLinks(paragraph)}
            </p>
          ))}

          <SocialLinks links={home.links} email={home.email} size="lg" className="pt-2" />
        </Section>

        <ColophonDivider className="-my-6" />

        {/* Work & Education */}
        <Section aria-labelledby="about-experience">
          <SectionHeading id="about-experience">Work &amp; Education</SectionHeading>
          <ul className="flex flex-col gap-7">
            {about.experience.map((item) => (
              <li key={item.org} className="flex flex-col gap-1.5">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
                  <span className="text-[18.5px] font-medium text-on-surface">{item.org}</span>
                  <span className="text-[16.5px] text-quaternary">{item.role}</span>
                  <span className="font-mono text-[13.5px] tabular-nums text-quaternary sm:ml-auto">
                    {item.period}
                  </span>
                </div>
                <p className="text-base leading-[1.6] text-secondary">{item.summary}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Projects */}
        <Section id="projects" aria-labelledby="about-projects">
          <SectionHeading id="about-projects">Projects</SectionHeading>
          <List>
            {projects.map((project) => (
              <ListItem
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel className="shrink-0">{project.name}</ListItemLabel>
                <ListItemSubLabel className="flex-1 text-[16.5px] sm:truncate">
                  {project.tagline}
                </ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>

        {/* Presentations */}
        <Section aria-labelledby="about-presentations">
          <SectionHeading id="about-presentations">Presentations</SectionHeading>
          <ul className="flex flex-col gap-5">
            {about.presentations.map((item) => (
              <li
                key={item.title}
                className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="text-[18.5px] font-medium text-on-surface underline-offset-3 hover:underline"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <span className="text-[18.5px] font-medium text-on-surface">{item.title}</span>
                  )}
                  <p className="text-[15.5px] text-quaternary">{item.context}</p>
                </div>
                <span className="shrink-0 font-mono text-[13.5px] tabular-nums text-quaternary">
                  {item.date}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Books & Papers */}
        <Section aria-labelledby="about-reading">
          <div className="flex items-baseline justify-between">
            <SectionHeading id="about-reading">Books &amp; Papers</SectionHeading>
            <Link
              href="/reading"
              className="text-sm text-tertiary underline-offset-2 transition-colors hover:text-on-surface hover:underline"
            >
              Full list
            </Link>
          </div>
          <List>
            {reading.slice(0, 8).map((item) => (
              <ListItem
                key={item.id}
                href={item.url}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel>{item.title}</ListItemLabel>
                <ListItemSubLabel className="shrink-0 text-base">{item.status}</ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>
      </main>
    </>
  );
}
