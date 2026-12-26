import fs from "node:fs";
import path from "node:path";

const HISTORY_PATH = process.env.LISTENING_HISTORY_PATH || path.join(process.cwd(), "history.json");
const MAX_TRACKS = 5000;

function loadDotEnvIfNeeded() {
  if (process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_REFRESH_TOKEN) return;
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

function pickAlbumImage(images) {
  if (!Array.isArray(images) || images.length === 0) return undefined;
  const medium = images.find((img) => img?.url && img.width && img.width >= 120 && img.width <= 400);
  return medium?.url || images[0]?.url;
}

function formatPlayedDate(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

async function getAccessToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Missing SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, or SPOTIFY_REFRESH_TOKEN");
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`Spotify token request failed (${res.status})`);
  }

  const data = await res.json();
  if (!data.access_token) throw new Error("Spotify returned no access_token");
  return data.access_token;
}

async function fetchRecentTracks(token) {
  const res = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=50", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Spotify recently-played failed (${res.status})`);
  }
  const data = await res.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .map((item) => {
      const track = item?.track;
      if (!track?.name || !item?.played_at) return null;
      const trackId = track.id || track.name;
      return {
        id: `${trackId}-${item.played_at}`,
        song: track.name,
        artist: (track.artists || []).map((a) => a.name).filter(Boolean).join(", "),
        album: track.album?.name || "",
        image: pickAlbumImage(track.album?.images),
        url: track.external_urls?.spotify || "https://open.spotify.com",
        playedAt: formatPlayedDate(item.played_at),
        playedAtIso: item.played_at,
      };
    })
    .filter(Boolean);
}

function readExisting(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function main() {
  loadDotEnvIfNeeded();
  const token = await getAccessToken();
  const fresh = await fetchRecentTracks(token);
  const existing = readExisting(HISTORY_PATH);

  const byId = new Map();
  for (const item of [...fresh, ...existing]) {
    if (!item?.id || !item?.song) continue;
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const merged = [...byId.values()]
    .sort((a, b) => {
      const ta = a.playedAtIso ? Date.parse(a.playedAtIso) : 0;
      const tb = b.playedAtIso ? Date.parse(b.playedAtIso) : 0;
      return tb - ta;
    })
    .slice(0, MAX_TRACKS);

  const added = merged.length - existing.length;
  fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`Synced listening archive: ${merged.length} total (${added >= 0 ? `+${added}` : added} net)`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
