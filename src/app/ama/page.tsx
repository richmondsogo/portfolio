import { AmaSplitView } from "@/components/AmaSplitView";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "AMA",
  description:
    "Ask Richmond Olorunsogo anything about backend systems, Bottom Pot, SIWES at Krones, computer science coursework, or warm-weather fragrances.",
  path: "/ama",
});

export default function AmaPage() {
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "AMA", path: "/ama" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <AmaSplitView />
    </>
  );
}
