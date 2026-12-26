import { StackTable } from "@/components/StackTable";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Stack",
  description:
    "Languages, databases, editors, and hardware Richmond Olorunsogo uses daily for backend engineering, data systems, and ML.",
  path: "/stack",
});

export default function StackPage() {
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "Stack", path: "/stack" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <StackTable />
    </>
  );
}
