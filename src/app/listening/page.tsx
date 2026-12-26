import { ListeningHistory } from "@/components/ListeningHistory";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/metadata";
import { getRecentSpotifyTracks } from "@/lib/spotify";
import { getHomeContent } from "@/lib/vault";

export const revalidate = 300;

export const metadata = createPageMetadata({
  title: "Listening",
  description: "My listening history, synced from Spotify.",
  path: "/listening",
});

export default async function ListeningPage() {
  const home = getHomeContent();
  const tracks = await getRecentSpotifyTracks();
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Listening", path: "/listening" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ListeningHistory tracks={tracks} />
    </>
  );
}
