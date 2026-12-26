import { ListeningHistory } from "@/components/ListeningHistory";
import { createBreadcrumbJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/metadata";
import { getListeningPage } from "@/lib/spotify";
import { getHomeContent } from "@/lib/vault";

// Pure static shell at build time (ZERO Vercel ISR Writes).
// ListeningHistory refreshes live page 1 and paginates infinitely via CDN-cached /api/listening.
export const dynamic = "force-static";

export const metadata = createPageMetadata({
  title: "Listening",
  description: "Music in rotation, synced from Spotify.",
  path: "/listening",
});

export default async function ListeningPage() {
  const home = getHomeContent();
  const initialPage = await getListeningPage(0, 25);
  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: home.name, path: "/" },
    { name: "Listening", path: "/listening" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <ListeningHistory
        initialTracks={initialPage.tracks}
        initialNextOffset={initialPage.nextOffset}
      />
    </>
  );
}
