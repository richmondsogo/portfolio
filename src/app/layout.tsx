import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { PaletteEntry, PaletteIconKey } from "@/components/CommandPalette";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL } from "@/config/site";
import { getAllProjects, getHomeContent } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-inter",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export function generateMetadata(): Metadata {
  const home = getHomeContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: home.name,
      template: `%s - ${home.name}`,
    },
    description: home.seoDescription,
    authors: [{ name: home.name, url: SITE_URL }],
    creator: home.name,
    publisher: home.name,
    keywords: [
      home.name,
      home.handle,
      "Computer Science Undergraduate",
      "Osun State University",
      "Software Engineer",
      "Backend Systems Engineer",
      "Bottom Pot",
      "Daybreak",
      "Canji",
      "Pseudo-Scribe",
      "Camera Monitor",
      "Portfolio",
    ],
    alternates: {
      canonical: SITE_URL,
      types: {
        "application/rss+xml": `${SITE_URL}/rss.xml`,
      },
    },
    openGraph: {
      title: home.name,
      description: home.seoDescription,
      url: SITE_URL,
      siteName: home.name,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: home.name,
      description: home.seoDescription,
      creator: home.links.twitterHandle,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

const SPECULATION_RULES = JSON.stringify({
  prerender: [
    {
      where: {
        and: [
          { href_matches: "/*" },
          { not: { href_matches: "/api/*" } },
          { not: { href_matches: "/listening" } },
          { not: { href_matches: "/*.xml" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
  prefetch: [
    {
      where: { href_matches: "/listening" },
      eagerness: "moderate",
    },
  ],
});

const MENU_PROJECT_SLUGS = new Set(["bottom-pot", "daybreak", "canji"]);

const PROJECT_ICON_KEYS = new Map<string, PaletteIconKey>([
  ["bottom-pot", "bottom-pot"],
  ["daybreak", "daybreak"],
  ["canji", "canji"],
  ["clear-lines", "clear-lines"],
  ["pseudo-scribe", "pseudo-scribe"],
  ["camera-ping", "camera-ping"],
  ["nabu", "nabu"],
  ["downtown", "downtown"],
]);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const allProjects = getAllProjects({ includeDrafts });
  const navProjects = allProjects
    .filter((project) => MENU_PROJECT_SLUGS.has(project.slug))
    .map(({ slug, name, liveUrl }) => ({
      slug,
      name,
      liveUrl,
    }));

  const paletteItems: PaletteEntry[] = [
    { id: "page-home", label: "Home", group: "Pages", icon: "home", href: "/" },
    { id: "page-about", label: "About", group: "Pages", icon: "about", href: "/about" },
    { id: "page-projects", label: "Projects", group: "Pages", icon: "projects", href: "/projects" },
    { id: "page-writing", label: "Writing", group: "Pages", icon: "writing", href: "/writing" },
    { id: "page-stack", label: "Stack", group: "Pages", icon: "stack", href: "/stack" },
    { id: "page-reading", label: "Reading List", group: "Pages", icon: "reading", href: "/reading" },
    { id: "page-finds", label: "Finds", group: "Pages", icon: "finds", href: "/finds", keywords: "bookmarks links inspiration sites tools" },
    { id: "page-changelog", label: "Changelog", group: "Pages", icon: "changelog", href: "/changelog" },
    { id: "page-listening", label: "Listening", group: "Pages", icon: "listening", href: "/listening" },
    { id: "page-contact", label: "Contact", group: "Pages", icon: "contact", href: "/contact" },
    { id: "page-cv", label: "CV / Resume", group: "Pages", icon: "cv", href: "/cv", keywords: "resume pdf print" },
    ...allProjects.map((project) => ({
      id: `project-${project.slug}`,
      label: project.name,
      group: "Projects" as const,
      icon: PROJECT_ICON_KEYS.get(project.slug) ?? ("project" as const),
      href: `/projects/${project.slug}`,
      keywords: `${project.category} ${project.tagline} ${project.stack.join(" ")}`,
    })),
    ...getAllWritingPosts({ includeDrafts }).map((post) => ({
      id: `writing-${post.slug}`,
      label: post.title,
      group: "Writing" as const,
      icon: "article" as const,
      href: `/writing/${post.slug}`,
      keywords: post.tags.join(" "),
    })),
  ];

  return (
    <html
      lang="en"
      className={`${inter.variable} ${ibmPlexMono.variable} subpixel-antialiased dark:antialiased`}
    >
      <head>
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }}
        />
      </head>
      <body>
        <SiteShell
          siteName={home.name}
          email={home.email}
          links={home.links}
          projects={navProjects}
          paletteItems={paletteItems}
        >
          {children}
        </SiteShell>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
