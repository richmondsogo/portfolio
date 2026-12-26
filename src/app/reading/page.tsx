import { ReadingListView } from "@/components/ReadingListView";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent, getReadingItems } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Reading List",
  description: "Books, courses, and essays Richmond Olorunsogo is reading or comes back to.",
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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <ReadingListView items={items} />
    </>
  );
}
