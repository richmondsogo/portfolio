import type { Metadata } from "next";
import { SITE } from "@/config/site";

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
  const resolvedTitle = title ? `${title} - ${SITE.name}` : SITE.name;
  const resolvedDescription = description || SITE.seoDescription;
  const url = `${SITE.url}${path === "/" ? "" : path}`;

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
      types: {
        "application/rss+xml": `${SITE.url}/writing/rss.xml`,
      },
    },
    openGraph: {
      title: resolvedTitle,
      description: resolvedDescription,
      url,
      siteName: SITE.name,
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
      creator: SITE.links.twitterHandle,
      ...(defaultImages ? { images: ["/opengraph-image"] } : {}),
    },
  };
}

export function createPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    alternateName: SITE.handle,
    url: SITE.url,
    image: `${SITE.url}${SITE.avatarFallback}`,
    jobTitle: "Computer Science Undergraduate & Software Engineer",
    description: SITE.seoDescription,
    email: `mailto:${SITE.email}`,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Osun State University",
    },
    sameAs: [SITE.links.github, SITE.links.twitter, SITE.links.linkedin],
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
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.seoDescription,
    author: {
      "@type": "Person",
      name: SITE.name,
      url: SITE.url,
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
  const url = `${SITE.url}/writing/${input.slug}`;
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
      name: SITE.name,
      url: SITE.url,
    },
    publisher: {
      "@type": "Person",
      name: SITE.name,
      url: SITE.url,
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
      item: `${SITE.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
