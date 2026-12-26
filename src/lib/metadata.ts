import type { Metadata } from "next";
import { SITE_ASSETS, SITE_URL } from "@/config/site";
import { getHomeContent } from "@/lib/vault";

/**
 * Safely serializes JSON-LD for inline `<script type="application/ld+json">` tags
 * by escaping `<` so literal `</script>` inside content can never break out of the script element.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function createPageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  hasRouteOgImage = false,
}: {
  title?: string;
  description?: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  hasRouteOgImage?: boolean;
}): Metadata {
  const home = getHomeContent();
  const resolvedTitle = title ? `${title} - ${home.name}` : home.name;
  const resolvedDescription = description || home.seoDescription;
  const url = `${SITE_URL}${path === "/" ? "" : path}`;

  const defaultImages = hasRouteOgImage
    ? undefined
    : [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: resolvedTitle,
        },
      ];

  return {
    ...(title ? { title } : {}),
    description: resolvedDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url,
      siteName: home.name,
      locale: "en_US",
      type,
      ...(defaultImages ? { images: defaultImages } : {}),
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      creator: home.links.twitterHandle,
      ...(defaultImages ? { images: ["/opengraph-image"] } : {}),
    },
  };
}

export function createPersonJsonLd() {
  const home = getHomeContent();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: home.name,
    alternateName: home.handle,
    url: SITE_URL,
    image: `${SITE_URL}${SITE_ASSETS.avatarFallback}`,
    jobTitle: "Computer Science Undergraduate & Software Engineer",
    description: home.seoDescription,
    email: `mailto:${home.email}`,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Osun State University",
    },
    sameAs: [home.links.github, home.links.twitter, home.links.linkedin],
    knowsAbout: [
      "Backend Systems",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "TypeScript",
      "Next.js",
      "Machine Learning",
      "Data Pipelines",
      "Browser Extensions",
    ],
  };
}

export function createWebSiteJsonLd() {
  const home = getHomeContent();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: home.name,
    url: SITE_URL,
    description: home.seoDescription,
    author: {
      "@type": "Person",
      name: home.name,
      url: SITE_URL,
    },
  };
}

export function createArticleJsonLd(input: {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
  dateModified?: string;
  tags?: string[];
}) {
  const home = getHomeContent();
  const url = `${SITE_URL}/writing/${input.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    keywords: input.tags?.join(", "),
    author: {
      "@type": "Person",
      name: home.name,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: home.name,
      url: SITE_URL,
    },
  };
}

export function createBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
