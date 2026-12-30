import { ReadingListView } from "@/components/ReadingListView";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent, getPageIntro, getReadingItems } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Reading List",
  description: "Books, courses, and essays Richmond Olorunsogo is reading or comes back to.",
  path: "/reading",
});

export default function ReadingPage() {
  const home = getHomeContent();
  const items = getReadingItems();
  const intro = getPageIntro("Reading List.md", {
    title: "Reading List",
    subtitle: "Books, papers, and essays I am reading or keep coming back to.",
  });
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
      <ReadingListView items={items} title={intro.title} subtitle={intro.subtitle} />
    </>
  );
}
