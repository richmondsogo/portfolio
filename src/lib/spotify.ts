import { sanitizeHttpsUrl } from "./utils";

export interface SpotifyTrack {
  id: string;
  song: string;
  artist: string;
  album: string;
  image?: string;
  imageSmall?: string;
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
  expires_in?: number;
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

interface LiveTracksResult {
  nowPlaying: SpotifyTrack | null;
  recent: SpotifyTrack[];
}

const ARCHIVE_URL =
  process.env.LISTENING_ARCHIVE_URL ||
  "https://raw.githubusercontent.com/richmondsogo/portfolio/listening-data/history.json";

const LIVE_CACHE_TTL_MS = 10_000;
const ARCHIVE_CACHE_TTL_MS = 60_000;

let cachedToken: { value: string; expiresAt: number } | null = null;
let inflightTokenPromise: Promise<string | null> | null = null;

let cachedArchive: { tracks: SpotifyTrack[]; expiresAt: number } | null = null;
let inflightArchivePromise: Promise<SpotifyTrack[]> | null = null;

let cachedLive: { data: LiveTracksResult; expiresAt: number } | null = null;
let inflightLivePromise: Promise<LiveTracksResult> | null = null;

function pickAlbumImages(images?: SpotifyApiImage[]): { image?: string; imageSmall?: string } {
  if (!images || images.length === 0) return {};
  const valid = images.filter((img): img is SpotifyApiImage & { url: string } => Boolean(img.url));
  if (valid.length === 0) return {};

  const medium = valid.find((img) => img.width && img.width >= 120 && img.width <= 400);
  const small = [...valid]
    .filter((img) => img.width && img.width >= 48 && img.width <= 128)
    .sort((a, b) => (a.width ?? 0) - (b.width ?? 0))[0];

  const image = medium?.url || valid[0]?.url;
  const imageSmall = small?.url || image;
  return { image, imageSmall };
}

function formatPlayedDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    timeZone: "Africa/Lagos",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

async function getSpotifyAccessToken(): Promise<string | null> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }
  if (inflightTokenPromise) {
    return inflightTokenPromise;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  inflightTokenPromise = (async () => {
    try {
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
      if (!data.access_token) return null;

      const ttlSeconds = Math.max(60, (data.expires_in ?? 3600) - 60);
      cachedToken = {
        value: data.access_token,
        expiresAt: Date.now() + ttlSeconds * 1000,
      };
      return data.access_token;
    } catch {
      return null;
    } finally {
      inflightTokenPromise = null;
    }
  })();

  return inflightTokenPromise;
}

async function getArchivedTracks(): Promise<SpotifyTrack[]> {
  if (cachedArchive && Date.now() < cachedArchive.expiresAt) {
    return cachedArchive.tracks;
  }
  if (inflightArchivePromise) {
    return inflightArchivePromise;
  }

  inflightArchivePromise = (async () => {
    try {
      const res = await fetch(ARCHIVE_URL, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return cachedArchive?.tracks ?? [];
      const data = (await res.json()) as unknown;
      if (!Array.isArray(data)) return cachedArchive?.tracks ?? [];
      const tracks = data
        .filter(
          (item): item is SpotifyTrack =>
            Boolean(item && typeof item === "object" && "id" in item && "song" in item)
        )
        .map((item) => ({
          ...item,
          url: sanitizeHttpsUrl(item.url, "https://open.spotify.com"),
          image: sanitizeHttpsUrl(item.image) || undefined,
          imageSmall: sanitizeHttpsUrl(item.imageSmall) || undefined,
        }));
      cachedArchive = { tracks, expiresAt: Date.now() + ARCHIVE_CACHE_TTL_MS };
      return tracks;
    } catch {
      return cachedArchive?.tracks ?? [];
    } finally {
      inflightArchivePromise = null;
    }
  })();

  return inflightArchivePromise;
}

async function getLiveSpotifyTracks(): Promise<LiveTracksResult> {
  if (cachedLive && Date.now() < cachedLive.expiresAt) {
    return cachedLive.data;
  }
  if (inflightLivePromise) {
    return inflightLivePromise;
  }

  inflightLivePromise = (async () => {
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

      if (nowPlayingRes.status === 401 || recentRes.status === 401) {
        cachedToken = null;
      }

      let nowPlaying: SpotifyTrack | null = null;
      if (nowPlayingRes.status === 200) {
        const nowData = (await nowPlayingRes.json()) as SpotifyCurrentlyPlayingResponse;
        if (nowData.is_playing && nowData.item?.name) {
          const nowId = nowData.item.id || nowData.item.name;
          const imgs = pickAlbumImages(nowData.item.album?.images);
          nowPlaying = {
            id: `now-${nowId}`,
            song: nowData.item.name,
            artist: (nowData.item.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
            album: nowData.item.album?.name ?? "",
            ...imgs,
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
          const imgs = pickAlbumImages(track.album?.images);
          recent.push({
            id: `${key}-${item.played_at ?? idx}`,
            song: track.name,
            artist: (track.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
            album: track.album?.name ?? "",
            ...imgs,
            url: track.external_urls?.spotify ?? "https://open.spotify.com",
            playedAt: formatPlayedDate(item.played_at),
            playedAtIso: item.played_at,
          });
        }
      }

      const result = { nowPlaying, recent };
      cachedLive = { data: result, expiresAt: Date.now() + LIVE_CACHE_TTL_MS };
      return result;
    } catch {
      return cachedLive?.data ?? { nowPlaying: null, recent: [] };
    } finally {
      inflightLivePromise = null;
    }
  })();

  return inflightLivePromise;
}

export async function getRecentSpotifyTracks(options?: {
  includeLive?: boolean;
}): Promise<SpotifyTrack[]> {
  const includeLive = options?.includeLive ?? true;
  const [{ nowPlaying, recent }, archived] = await Promise.all([
    includeLive
      ? getLiveSpotifyTracks()
      : Promise.resolve(cachedLive?.data ?? { nowPlaying: null, recent: [] }),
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
  // Archive pagination pages (offset > 0) avoid unnecessary live Spotify OAuth + currently-playing fetches
  const all = await getRecentSpotifyTracks({ includeLive: safeOffset === 0 });
  const tracks = all.slice(safeOffset, safeOffset + safeLimit);
  const nextOffset = safeOffset + tracks.length < all.length ? safeOffset + tracks.length : null;
  return {
    tracks,
    nextOffset,
    hasMore: nextOffset !== null,
  };
}
