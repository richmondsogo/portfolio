import { NextResponse } from "next/server";
import { getListeningPage } from "@/lib/spotify";

export const dynamic = "force-dynamic";

const LIVE_PAGE_HEADERS = {
  "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=30",
  "CDN-Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
};

const ARCHIVE_PAGE_HEADERS = {
  "Cache-Control": "public, max-age=0, s-maxage=120, stale-while-revalidate=300",
  "CDN-Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
};

/**
 * Paginated, CDN-cached Spotify Listening endpoint.
 * Page 1 (offset=0) uses a tight 15s edge TTL so "Now playing" and recent tracks
 * stay near real-time with ZERO Vercel ISR Writes.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const offset = Number.parseInt(searchParams.get("offset") || "0", 10);
  const limit = Number.parseInt(searchParams.get("limit") || "25", 10);

  const safeOffset = Number.isFinite(offset) ? offset : 0;
  const page = await getListeningPage(
    safeOffset,
    Number.isFinite(limit) ? limit : 25
  );

  return NextResponse.json(page, {
    headers: safeOffset === 0 ? LIVE_PAGE_HEADERS : ARCHIVE_PAGE_HEADERS,
  });
}
