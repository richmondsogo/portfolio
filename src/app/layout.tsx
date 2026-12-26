import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL } from "@/config/site";
import { getAllProjects, getHomeContent } from "@/lib/vault";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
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
      "Backend Systems Engineer",
      "Machine Learning Engineer",
      "Bottom Pot",
      "Daybreak",
      "Canji",
      "Pseudo-Scribe",
      "Camera Monitor",
      "Portfolio",
    ],
    alternates: {
      canonical: SITE_URL,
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
          { not: { href_matches: "/*.xml" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const navProjects = getAllProjects({ includeDrafts }).map(({ slug, name }) => ({ slug, name }));

  return (
    <html lang="en" className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}>
      <head>
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }}
        />
      </head>
      <body className="antialiased">
        <SiteShell
          siteName={home.name}
          email={home.email}
          links={home.links}
          projects={navProjects}
        >
          {children}
        </SiteShell>
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
