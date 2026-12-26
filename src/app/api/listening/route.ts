import { NextResponse } from "next/server";
import { getRecentSpotifyTracks } from "@/lib/spotify";

export const dynamic = "force-dynamic";

/**
 * CDN-cached Spotify Listening endpoint.
 * Uses HTTP Cache-Control (s-maxage=300, stale-while-revalidate=3600) instead of
 * Next.js ISR so Vercel caches responses at the edge with ZERO ISR Writes.
 */
export async function GET() {
  const tracks = await getRecentSpotifyTracks();
  return NextResponse.json(
    { tracks },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    }
  );
}
