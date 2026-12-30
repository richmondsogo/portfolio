import { FindsView } from "@/components/FindsView";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getFindItems, getHomeContent, getPageIntro } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Finds",
  description:
    "Curated sites, design references, UI primitives, and tools saved by Richmond Olorunsogo.",
  path: "/finds",
});

export default function FindsPage() {
  const home = getHomeContent();
  const items = getFindItems();
  const intro = getPageIntro("Finds.md", {
    title: "Finds",
    subtitle: "Sites, design references, UI primitives, and tools pulled from my clippings.",
  });
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Finds", path: "/finds" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <FindsView items={items} title={intro.title} subtitle={intro.subtitle} />
    </>
  );
}
