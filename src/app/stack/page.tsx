import { StackTable } from "@/components/StackTable";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getHomeContent, getPageIntro, getStackItems } from "@/lib/vault";

export const metadata = createPageMetadata({
  title: "Stack",
  description:
    "Languages, databases, editors, and hardware Richmond Olorunsogo uses daily for backend engineering and data systems.",
  path: "/stack",
});

export default function StackPage() {
  const home = getHomeContent();
  const items = getStackItems();
  const intro = getPageIntro("Stack.md", {
    title: "Stack",
    subtitle:
      "The real languages, CLI tools, dependencies, and everyday hardware I actually use. No studio desk fantasy, just what survived daily builds.",
  });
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
      <StackTable items={items} title={intro.title} subtitle={intro.subtitle} />
    </>
  );
}
