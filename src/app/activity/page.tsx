import { ActivityView } from "@/components/ActivityView";
import { SITE } from "@/config/site";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getRecentSpotifyTracks } from "@/lib/spotify";

export const revalidate = 300;

export const metadata = createPageMetadata({
  title: "Activity",
  description:
    "Shipping changelog across Bottom Pot, Daybreak, Canji, Pseudo-Scribe, and Camera Monitor.",
  path: "/activity",
});

export default async function ActivityPage() {
  const tracks = await getRecentSpotifyTracks();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: SITE.name, path: "/" },
    { name: "Activity", path: "/activity" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ActivityView tracks={tracks} />
    </>
  );
}
