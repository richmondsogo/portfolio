import { StackTable } from "@/components/StackTable";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent, getStackItems } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Stack",
  description:
    "Languages, databases, editors, and hardware Richmond Olorunsogo uses daily for backend engineering, data systems, and ML.",
  path: "/stack",
});

export default function StackPage() {
  const home = getHomeContent();
  const items = getStackItems();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Stack", path: "/stack" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <StackTable items={items} />
    </>
  );
}
