import { AmaSplitView } from "@/components/AmaSplitView";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getAmaItems, getHomeContent } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "AMA",
  description:
    "Ask Richmond Olorunsogo anything about backend systems, Bottom Pot, SIWES at Krones, computer science coursework, or warm-weather fragrances.",
  path: "/ama",
});

export default function AmaPage() {
  const home = getHomeContent();
  const items = getAmaItems();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "AMA", path: "/ama" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <AmaSplitView items={items} email={home.email} />
    </>
  );
}
