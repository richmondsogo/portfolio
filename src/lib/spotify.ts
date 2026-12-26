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

function pickAlbumImage(images?: SpotifyApiImage[]): string | undefined {
  if (!images || images.length === 0) return undefined;
  // Prefer medium ~300px cover for crisp 32px/48px Retina thumbnails, fallback to first available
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
    next: { revalidate: 300 },
  });

  if (!response.ok) return null;
  const data = (await response.json()) as SpotifyTokenResponse;
  return data.access_token ?? null;
}

export async function getRecentSpotifyTracks(): Promise<SpotifyTrack[]> {
  try {
    const token = await getSpotifyAccessToken();
    if (!token) return [];

    const headers = { Authorization: `Bearer ${token}` };
    const [nowPlayingRes, recentRes] = await Promise.all([
      fetch("https://api.spotify.com/v1/me/player/currently-playing", {
        headers,
        next: { revalidate: 120 },
      }),
      fetch("https://api.spotify.com/v1/me/player/recently-played?limit=50", {
        headers,
        next: { revalidate: 300 },
      }),
    ]);

    const tracks: SpotifyTrack[] = [];
    let nowPlayingId: string | null = null;

    if (nowPlayingRes.status === 200) {
      const nowData = (await nowPlayingRes.json()) as SpotifyCurrentlyPlayingResponse;
      if (nowData.is_playing && nowData.item?.name) {
        nowPlayingId = nowData.item.id || nowData.item.name;
        tracks.push({
          id: `now-${nowPlayingId}`,
          song: nowData.item.name,
          artist: (nowData.item.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
          album: nowData.item.album?.name ?? "",
          image: pickAlbumImage(nowData.item.album?.images),
          url: nowData.item.external_urls?.spotify ?? "https://open.spotify.com",
          playedAt: "Now playing",
          isPlaying: true,
        });
      }
    }

    if (recentRes.ok) {
      const recentData = (await recentRes.json()) as SpotifyRecentlyPlayedResponse;
      for (const [idx, item] of (recentData.items ?? []).entries()) {
        const track = item.track;
        if (!track?.name) continue;
        const key = track.id || track.name;
        // Avoid duplicating the exact currently playing song at index 0
        if (idx === 0 && nowPlayingId && key === nowPlayingId) continue;
        tracks.push({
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

    return tracks;
  } catch {
    return [];
  }
}
