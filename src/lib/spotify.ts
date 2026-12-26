import { sanitizeHttpsUrl } from "./utils";

export interface SpotifyTrack {
  id: string;
  song: string;
  artist: string;
  album: string;
  image?: string;
  url: string;
  playedAt: string;
  playedAtIso?: string;
  isPlaying?: boolean;
}

export interface ListeningPageResult {
  tracks: SpotifyTrack[];
  nextOffset: number | null;
  hasMore: boolean;
}

interface SpotifyTokenResponse {
  access_token?: string;
}

interface SpotifyApiImage {
  url?: string;
  width?: number;
  height?: number;
}

interface SpotifyApiTrack {
  id?: string;
  name?: string;
  artists?: Array<{ name?: string }>;
  album?: {
    name?: string;
    images?: SpotifyApiImage[];
  };
  external_urls?: { spotify?: string };
}

interface SpotifyRecentlyPlayedResponse {
  items?: Array<{
    played_at?: string;
    track?: SpotifyApiTrack;
  }>;
}

interface SpotifyCurrentlyPlayingResponse {
  is_playing?: boolean;
  item?: SpotifyApiTrack;
}

const ARCHIVE_URL =
  process.env.LISTENING_ARCHIVE_URL ||
  "https://raw.githubusercontent.com/richmondsogo/portfolio/listening-data/history.json";

function pickAlbumImage(images?: SpotifyApiImage[]): string | undefined {
  if (!images || images.length === 0) return undefined;
  const medium = images.find((img) => img.url && img.width && img.width >= 120 && img.width <= 400);
  return medium?.url || images[0]?.url;
}

function formatPlayedDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

async function getSpotifyAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as SpotifyTokenResponse;
  return data.access_token ?? null;
}

async function getArchivedTracks(): Promise<SpotifyTrack[]> {
  try {
    const res = await fetch(ARCHIVE_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (item): item is SpotifyTrack =>
          Boolean(item && typeof item === "object" && "id" in item && "song" in item)
      )
      .map((item) => ({
        ...item,
        url: sanitizeHttpsUrl(item.url, "https://open.spotify.com"),
        image: sanitizeHttpsUrl(item.image) || undefined,
      }));
  } catch {
    return [];
  }
}

async function getLiveSpotifyTracks(): Promise<{
  nowPlaying: SpotifyTrack | null;
  recent: SpotifyTrack[];
}> {
  try {
    const token = await getSpotifyAccessToken();
    if (!token) return { nowPlaying: null, recent: [] };

    const headers = { Authorization: `Bearer ${token}` };
    const [nowPlayingRes, recentRes] = await Promise.all([
      fetch("https://api.spotify.com/v1/me/player/currently-playing", {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      }),
      fetch("https://api.spotify.com/v1/me/player/recently-played?limit=50", {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      }),
    ]);

    let nowPlaying: SpotifyTrack | null = null;
    if (nowPlayingRes.status === 200) {
      const nowData = (await nowPlayingRes.json()) as SpotifyCurrentlyPlayingResponse;
      if (nowData.is_playing && nowData.item?.name) {
        const nowId = nowData.item.id || nowData.item.name;
        nowPlaying = {
          id: `now-${nowId}`,
          song: nowData.item.name,
          artist: (nowData.item.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
          album: nowData.item.album?.name ?? "",
          image: pickAlbumImage(nowData.item.album?.images),
          url: nowData.item.external_urls?.spotify ?? "https://open.spotify.com",
          playedAt: "Now playing",
          isPlaying: true,
        };
      }
    }

    const recent: SpotifyTrack[] = [];
    if (recentRes.ok) {
      const recentData = (await recentRes.json()) as SpotifyRecentlyPlayedResponse;
      for (const [idx, item] of (recentData.items ?? []).entries()) {
        const track = item.track;
        if (!track?.name) continue;
        const key = track.id || track.name;
        recent.push({
          id: `${key}-${item.played_at ?? idx}`,
          song: track.name,
          artist: (track.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
          album: track.album?.name ?? "",
          image: pickAlbumImage(track.album?.images),
          url: track.external_urls?.spotify ?? "https://open.spotify.com",
          playedAt: formatPlayedDate(item.played_at),
          playedAtIso: item.played_at,
        });
      }
    }

    return { nowPlaying, recent };
  } catch {
    return { nowPlaying: null, recent: [] };
  }
}

export async function getRecentSpotifyTracks(): Promise<SpotifyTrack[]> {
  const [{ nowPlaying, recent }, archived] = await Promise.all([
    getLiveSpotifyTracks(),
    getArchivedTracks(),
  ]);

  const byId = new Map<string, SpotifyTrack>();
  for (const track of [...recent, ...archived]) {
    if (!track.id || !track.song) continue;
    if (!byId.has(track.id)) {
      byId.set(track.id, {
        ...track,
        playedAt: track.playedAt || formatPlayedDate(track.playedAtIso),
      });
    }
  }

  const ordered = [...byId.values()].sort((a, b) => {
    const ta = a.playedAtIso ? Date.parse(a.playedAtIso) : 0;
    const tb = b.playedAtIso ? Date.parse(b.playedAtIso) : 0;
    return tb - ta;
  });

  if (nowPlaying) {
    const nowKey = nowPlaying.id.replace(/^now-/, "");
    const first = ordered[0];
    if (first && first.id.startsWith(`${nowKey}-`)) {
      return [nowPlaying, ...ordered.slice(1)];
    }
    return [nowPlaying, ...ordered];
  }

  return ordered;
}

export async function getListeningPage(
  offset = 0,
  limit = 25
): Promise<ListeningPageResult> {
  const safeOffset = Math.max(0, Math.floor(offset));
  const safeLimit = Math.min(50, Math.max(1, Math.floor(limit)));
  const all = await getRecentSpotifyTracks();
  const tracks = all.slice(safeOffset, safeOffset + safeLimit);
  const nextOffset = safeOffset + tracks.length < all.length ? safeOffset + tracks.length : null;
  return {
    tracks,
    nextOffset,
    hasMore: nextOffset !== null,
  };
}
