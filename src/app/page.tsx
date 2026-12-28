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
import { SiteFooter } from "@/components/SiteFooter";
import { SocialLinks } from "@/components/SocialLinks";
import { SITE_ASSETS } from "@/config/site";
import {
  createPageMetadata,
  createPersonJsonLd,
  createWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/metadata";
import { getAllProjects, getHomeContent } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

export function generateMetadata() {
  const home = getHomeContent();
  return createPageMetadata({
    path: "/",
    description: home.seoDescription,
    hasRouteOgImage: true,
  });
}

export default function HomePage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const projects = getAllProjects({ includeDrafts });
  const recentPosts = getAllWritingPosts({ includeDrafts }).slice(0, 5);
  const personJsonLd = createPersonJsonLd();
  const webSiteJsonLd = createWebSiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([personJsonLd, webSiteJsonLd]) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-16 px-6 py-16 leading-[1.6] sm:py-28">
        {/* Hero */}
        <Section aria-label="Profile" className="gap-0">
          <Link
            href="/about"
            aria-label={`About ${home.name}`}
            className="mb-8 inline-block w-fit rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Image
              src={SITE_ASSETS.avatar}
              alt={home.name}
              width={60}
              height={60}
              unoptimized
              priority
              draggable={false}
              className="h-[60px] w-[60px] rounded-full object-cover select-none"
            />
          </Link>

          <h1 className="text-[24px] font-semibold leading-[1.3] tracking-[-0.024em] text-on-surface">
            {home.displayName}
          </h1>

          <p className="mt-3 text-[19px] font-normal leading-[1.58] tracking-[-0.01em] text-secondary text-pretty sm:text-[20px]">
            <InlineMarkdown text={home.bio} />
          </p>

          <SocialLinks links={home.links} email={home.email} size="lg" className="mt-8" />
        </Section>

        {/* Currently */}
        {home.currently.length > 0 && (
          <Section aria-labelledby="home-currently">
            <div className="flex items-baseline justify-between gap-4">
              <SectionHeading id="home-currently">Currently</SectionHeading>
              {home.currentlyUpdated && (
                <span className="text-sm tabular-nums text-quaternary">
                  {home.currentlyUpdated}
                </span>
              )}
            </div>

            <ul className="flex flex-col gap-2.5 text-[17px] leading-[1.6] text-secondary">
              {home.currently.map((line) => (
                <li key={line} className="text-pretty">
                  <InlineMarkdown text={line} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Writing */}
        <Section aria-labelledby="home-writing">
          <Link href="/writing" className="group flex w-fit items-center gap-1">
            <SectionHeading
              id="home-writing"
              className="transition-colors group-hover:text-on-surface"
            >
              Writing
            </SectionHeading>
            <CaretRight
              weight="bold"
              className="h-4 w-4 shrink-0 text-quaternary transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-on-surface"
              aria-hidden="true"
            />
          </Link>

          <List>
            {recentPosts.map((post) => (
              <ListItem key={post.slug} href={`/writing/${post.slug}`}>
                <ListItemLabel>{post.title}</ListItemLabel>
                {!post.published && (
                  <span className="shrink-0 rounded bg-surface-container px-2 py-0.5 text-xs font-normal text-tertiary">
                    Draft
                  </span>
                )}
              </ListItem>
            ))}
          </List>
        </Section>

        {/* Shipped Projects */}
        <Section aria-labelledby="home-projects">
          <Link href="/projects" className="group flex w-fit items-center gap-1">
            <SectionHeading
              id="home-projects"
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

        {/* Pages */}
        <Section aria-labelledby="home-pages">
          <SectionHeading id="home-pages">Pages</SectionHeading>

          <List>
            {home.sections.map((item) => (
              <ListItem
                key={item.href}
                href={item.href}
                className="flex-col items-start gap-0 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <ListItemLabel className="shrink-0">{item.name}</ListItemLabel>
                <ListItemSubLabel className="flex-1 text-[16.5px] sm:truncate">
                  {item.description}
                </ListItemSubLabel>
              </ListItem>
            ))}
          </List>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
