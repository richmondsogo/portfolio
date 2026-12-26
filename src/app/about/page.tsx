import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CaretRight } from "@phosphor-icons/react/dist/ssr";
import { InlineMarkdown } from "@/components/InlineMarkdown";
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
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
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
              <InlineMarkdown text={paragraph} />
            </p>
          ))}

          <SocialLinks links={home.links} email={home.email} size="lg" className="pt-2" />
        </Section>

        {/* Work & Education (clean briOS-style scannable rows) */}
        <Section aria-labelledby="about-experience">
          <SectionHeading id="about-experience">Work &amp; Education</SectionHeading>
          <List className="gap-5 sm:gap-2.5">
            {about.experience.map((item) => (
              <ListItem
                key={item.org}
                className="flex-col items-start gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 sm:contents">
                  <ListItemLabel className="shrink-0">{item.org}</ListItemLabel>
                  <ListItemSubLabel className="text-[16.5px]">{item.role}</ListItemSubLabel>
                </div>
                <ListItemSubLabel className="text-[15.5px] tabular-nums sm:ml-auto sm:shrink-0">
                  {item.period}
                </ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>

        {/* Projects */}
        <Section id="projects" aria-labelledby="about-projects">
          <Link href="/projects" className="group flex w-fit items-center gap-1">
            <SectionHeading
              id="about-projects"
              className="transition-colors group-hover:text-on-surface"
            >
              Projects
            </SectionHeading>
            <CaretRight
              weight="bold"
              className="h-4 w-4 shrink-0 text-quaternary transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-on-surface"
              aria-hidden="true"
            />
          </Link>
          <List>
            {projects.map((project) => (
              <ListItem
                key={project.slug}
                href={project.liveUrl || `/projects/${project.slug}`}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel className="inline-flex shrink-0 items-center gap-1">
                  <span>{project.name}</span>
                  {project.liveUrl && (
                    <ArrowUpRight
                      weight="bold"
                      className="h-3.5 w-3.5 text-quaternary transition-[transform,color] duration-150 group-hover/list-item:translate-x-[1.5px] group-hover/list-item:-translate-y-[1.5px] group-hover/list-item:text-on-surface"
                      aria-hidden="true"
                    />
                  )}
                </ListItemLabel>
                <ListItemSubLabel className="flex-1 text-[16.5px] sm:truncate">
                  <InlineMarkdown text={project.tagline} allowLinks={false} />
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
                      className="text-[18px] font-medium text-on-surface underline-offset-3 hover:underline"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    <span className="text-[18px] font-medium text-on-surface">{item.title}</span>
                  )}
                  <p className="text-[15.5px] text-quaternary">{item.context}</p>
                </div>
                <span className="shrink-0 text-[15px] tabular-nums text-quaternary">
                  {item.date}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Reading */}
        <Section aria-labelledby="about-reading">
          <Link href="/reading" className="group flex w-fit items-center gap-1">
            <SectionHeading
              id="about-reading"
              className="transition-colors group-hover:text-on-surface"
            >
              Reading
            </SectionHeading>
            <CaretRight
              weight="bold"
              className="h-4 w-4 shrink-0 text-quaternary transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-on-surface"
              aria-hidden="true"
            />
          </Link>
          <List>
            {reading.slice(0, 6).map((item) => (
              <ListItem
                key={item.id}
                href={item.url}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel>{item.title}</ListItemLabel>
                <ListItemSubLabel className="shrink-0 text-base">{item.authors}</ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>
      </main>
    </>
  );
}
