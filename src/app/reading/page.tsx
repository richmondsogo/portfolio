import { ReadingListView } from "@/components/ReadingListView";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getHomeContent, getReadingItems } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Reading List",
  description:
    "Books and papers in distributed systems, databases, operating systems, machine learning, and classics curated by Richmond Olorunsogo.",
  path: "/reading",
});

export default function ReadingPage() {
  const home = getHomeContent();
  const items = getReadingItems();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Reading List", path: "/reading" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ReadingListView items={items} />
    </>
  );
}
