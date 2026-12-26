import { ReadingListView } from "@/components/ReadingListView";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Reading List",
  description:
    "Books and papers in distributed systems, databases, operating systems, machine learning, and classics curated by Richmond Olorunsogo.",
  path: "/reading",
});

export default function ReadingPage() {
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "Reading List", path: "/reading" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ReadingListView />
    </>
  );
}
