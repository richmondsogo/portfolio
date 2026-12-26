import Image from "next/image";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { ColophonDivider } from "@/components/ColophonDivider";
import { SocialLinks } from "@/components/SocialLinks";
import { SITE } from "@/config/site";
import { PROJECTS } from "@/data/projects";
import {
  createPageMetadata,
  createPersonJsonLd,
  createWebSiteJsonLd,
} from "@/lib/metadata";
import { getAllWritingPosts } from "@/lib/writing";

export const metadata = createPageMetadata({
  path: "/",
  description: SITE.seoDescription,
  hasRouteOgImage: true,
});

const SITE_SECTIONS = [
  { href: "/stack", name: "Stack", description: "My daily languages, tools, and hardware" },
  { href: "/ama", name: "AMA", description: "Ask me anything about systems, ML, or fragrances" },
  { href: "/til", name: "TIL", description: "Short notes from bugs and things I learned" },
  { href: "/reading", name: "Reading List", description: "Books and papers on systems, ML, and craft" },
  { href: "/activity", name: "Activity", description: "Shipping changelog across recent builds" },
  { href: "/about", name: "About", description: "Background, SIWES at Krones, and education" },
] as const;

export default function HomePage() {
  const includeDrafts = process.env.NODE_ENV === "development";
  const recentPosts = getAllWritingPosts({ includeDrafts }).slice(0, 5);
  const personJsonLd = createPersonJsonLd();
  const webSiteJsonLd = createWebSiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, webSiteJsonLd]) }}
      />
      <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col gap-14 px-6 pb-32 pt-12 sm:px-8 sm:pt-20">
        {/* Bio Profile */}
        <section className="flex flex-col gap-6" aria-label="Profile">
          <div>
            <Link
              href="/about"
              className="inline-block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Image
                src={SITE.avatar}
                alt={SITE.name}
                width={60}
                height={60}
                unoptimized
                priority
                className="h-[60px] w-[60px] rounded-full border border-border-subtle object-cover"
              />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="text-[22px] font-semibold leading-[1.3] tracking-[-0.024em] text-on-surface">
              {SITE.displayName}
            </h1>
            <p className="max-w-[54ch] text-[16px] leading-[1.55] text-secondary">
              {SITE.bio}
            </p>
          </div>

          <SocialLinks size="md" variant="primary" />
        </section>

        <ColophonDivider className="-my-4" />

        {/* Writing */}
        <section className="flex flex-col gap-4" aria-labelledby="home-writing">
          <h2 id="home-writing">
            <Link
              href="/writing"
              className="group inline-flex items-center gap-1 text-[15px] font-normal text-secondary transition-colors hover:text-on-surface"
            >
              <span>Writing</span>
              <CaretRight
                weight="bold"
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </h2>

          <ul className="flex flex-col gap-3">
            {recentPosts.map((post) => (
              <li key={post.slug} className="leading-[1.55]">
                <Link
                  href={`/writing/${post.slug}`}
                  className="text-[16px] font-medium text-on-surface underline-offset-4 transition-colors hover:underline"
                >
                  {post.title}
                </Link>
                {!post.published && (
                  <span className="ml-2 rounded bg-surface-container px-1.5 py-0.5 text-xs text-secondary">
                    Draft
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Shipped Projects */}
        <section className="flex flex-col gap-4" aria-labelledby="home-projects">
          <h2 id="home-projects" className="text-[15px] font-normal text-secondary">
            Projects
          </h2>

          <ul className="flex flex-col gap-3">
            {PROJECTS.map((project) => (
              <li key={project.slug} className="text-[16px] leading-[1.6]">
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

        {/* Site Sections */}
        <section className="flex flex-col gap-4" aria-labelledby="home-pages">
          <h2 id="home-pages" className="text-[15px] font-normal text-secondary">
            Pages
          </h2>

          <ul className="flex flex-col gap-3">
            {SITE_SECTIONS.map((item) => (
              <li key={item.href} className="text-[16px] leading-[1.6]">
                <Link href={item.href} className="group">
                  <span className="font-medium text-on-surface underline-offset-4 group-hover:underline">
                    {item.name}
                  </span>
                  <span className="ml-2 text-[15px] text-secondary">{item.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
