import { NextResponse } from "next/server";
import { getListeningPage } from "@/lib/spotify";

export const dynamic = "force-dynamic";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
  "CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
};

/**
 * Paginated, CDN-cached Spotify Listening endpoint.
 * Merges live Spotify playback with the long-running listening-data archive
 * and caches slices at the Vercel Edge CDN with ZERO ISR Writes.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const offset = Number.parseInt(searchParams.get("offset") || "0", 10);
  const limit = Number.parseInt(searchParams.get("limit") || "25", 10);

  const page = await getListeningPage(
    Number.isFinite(offset) ? offset : 0,
    Number.isFinite(limit) ? limit : 25
  );

  return NextResponse.json(page, { headers: CACHE_HEADERS });
}
