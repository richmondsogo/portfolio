export interface SpotifyTrack {
  id: string;
  song: string;
  artist: string;
  album: string;
  url: string;
  playedAt: string;
  isPlaying?: boolean;
}

interface SpotifyTokenResponse {
  access_token?: string;
}

interface SpotifyApiTrack {
  id?: string;
  name?: string;
  artists?: Array<{ name?: string }>;
  album?: { name?: string };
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

function formatPlayedDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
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
      fetch("https://api.spotify.com/v1/me/player/recently-played?limit=15", {
        headers,
        next: { revalidate: 300 },
      }),
    ]);

    const tracks: SpotifyTrack[] = [];
    const seen = new Set<string>();

    if (nowPlayingRes.status === 200) {
      const nowData = (await nowPlayingRes.json()) as SpotifyCurrentlyPlayingResponse;
      if (nowData.is_playing && nowData.item?.name) {
        const key = nowData.item.id || nowData.item.name;
        seen.add(key);
        tracks.push({
          id: `now-${key}`,
          song: nowData.item.name,
          artist: (nowData.item.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
          album: nowData.item.album?.name ?? "",
          url: nowData.item.external_urls?.spotify ?? "https://open.spotify.com",
          playedAt: "Now playing",
          isPlaying: true,
        });
      }
    }

    if (recentRes.ok) {
      const recentData = (await recentRes.json()) as SpotifyRecentlyPlayedResponse;
      for (const item of recentData.items ?? []) {
        const track = item.track;
        if (!track?.name) continue;
        const key = track.id || track.name;
        if (seen.has(key)) continue;
        seen.add(key);
        tracks.push({
          id: `${key}-${item.played_at ?? tracks.length}`,
          song: track.name,
          artist: (track.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
          album: track.album?.name ?? "",
          url: track.external_urls?.spotify ?? "https://open.spotify.com",
          playedAt: formatPlayedDate(item.played_at),
        });
      }
    }

    return tracks;
  } catch {
    return [];
  }
}
