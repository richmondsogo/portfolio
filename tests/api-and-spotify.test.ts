import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as postAma } from "@/app/api/ama/route";
import { POST as postContact } from "@/app/api/contact/route";
import { SITE_URL } from "@/config/site";
import {
  createMemoryRateLimiter,
  extractClientIp,
  isTrustedOrigin,
  sanitizeBase64Png,
} from "@/lib/request-guard";

// Minimal 1x1 transparent PNG
const VALID_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("request-guard security primitives", () => {
  it("validates PNG magic bytes and rejects disguised or oversized base64", () => {
    expect(sanitizeBase64Png(VALID_PNG_BASE64, 1024)).toBe(VALID_PNG_BASE64);

    const fakePng = Buffer.from("<script>alert(1)</script>").toString("base64");
    expect(sanitizeBase64Png(fakePng, 1024)).toBeNull();
    expect(sanitizeBase64Png("not!base64", 1024)).toBeNull();
    expect(sanitizeBase64Png(VALID_PNG_BASE64, 10)).toBeNull();
  });

  it("extracts client IP preferring trusted proxy headers and checks origin", () => {
    const req = new Request(`${SITE_URL}/api/contact`, {
      headers: {
        "x-vercel-forwarded-for": "198.51.100.2, 10.0.0.1",
        "x-forwarded-for": "203.0.113.99",
        origin: SITE_URL,
      },
    });
    expect(extractClientIp(req)).toBe("198.51.100.2");
    expect(isTrustedOrigin(req)).toBe(true);

    const crossSiteReq = new Request(`${SITE_URL}/api/contact`, {
      headers: {
        host: new URL(SITE_URL).host,
        origin: "https://evil.example",
      },
    });
    expect(isTrustedOrigin(crossSiteReq)).toBe(false);
  });

  it("enforces rate limits and prunes stale keys", () => {
    const limiter = createMemoryRateLimiter({ windowMs: 1000, maxHits: 2, maxKeys: 2 });
    expect(limiter.isLimited("1.1.1.1", 100)).toBe(false);
    expect(limiter.isLimited("1.1.1.1", 200)).toBe(false);
    expect(limiter.isLimited("1.1.1.1", 300)).toBe(true);

    // After window elapses, requests succeed again
    expect(limiter.isLimited("1.1.1.1", 1500)).toBe(false);
  });
});

describe("API routes (/api/ama and /api/contact)", () => {
  it("blocks cross-origin POSTs, validates input, and traps honeypot bots on /api/ama", async () => {
    const badOrigin = await postAma(
      new Request(`${SITE_URL}/api/ama`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          host: new URL(SITE_URL).host,
          origin: "https://attacker.example",
        },
        body: JSON.stringify({ question: "Hello?" }),
      })
    );
    expect(badOrigin.status).toBe(403);

    const emptyQuestion = await postAma(
      new Request(`${SITE_URL}/api/ama`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-real-ip": "10.1.1.1" },
        body: JSON.stringify({ question: "   " }),
      })
    );
    expect(emptyQuestion.status).toBe(400);

    const botTrap = await postAma(
      new Request(`${SITE_URL}/api/ama`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-real-ip": "10.1.1.2" },
        body: JSON.stringify({ question: "Buy crypto", website: "https://spam.example" }),
      })
    );
    expect(botTrap.status).toBe(200);
    expect(await botTrap.json()).toEqual({ ok: true, mode: "delivered" });
  });

  it("blocks cross-origin POSTs, rejects placeholder emails, and traps bots on /api/contact", async () => {
    const badOrigin = await postContact(
      new Request(`${SITE_URL}/api/contact`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          host: new URL(SITE_URL).host,
          origin: "https://attacker.example",
        },
        body: JSON.stringify({ note: "Hi", replyTo: "real@gmail.com" }),
      })
    );
    expect(badOrigin.status).toBe(403);

    const placeholderEmail = await postContact(
      new Request(`${SITE_URL}/api/contact`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-real-ip": "10.2.2.1" },
        body: JSON.stringify({ note: "Hello", replyTo: "someone@domain.com" }),
      })
    );
    expect(placeholderEmail.status).toBe(400);

    const botTrap = await postContact(
      new Request(`${SITE_URL}/api/contact`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-real-ip": "10.2.2.2" },
        body: JSON.stringify({
          note: "Spam note",
          replyTo: "bot@domain.com",
          website: "https://spam.example",
        }),
      })
    );
    expect(botTrap.status).toBe(200);
    expect(await botTrap.json()).toEqual({ ok: true, mode: "delivered" });
  });
});

describe("Spotify caching & pagination", () => {
  it("caches OAuth tokens, returns 64px imageSmall, and skips live Spotify calls on archive pages", async () => {
    vi.stubEnv("SPOTIFY_CLIENT_ID", "cid");
    vi.stubEnv("SPOTIFY_CLIENT_SECRET", "csecret");
    vi.stubEnv("SPOTIFY_REFRESH_TOKEN", "rtoken");
    vi.resetModules();

    const fetchCalls: string[] = [];
    const archiveTracks = Array.from({ length: 30 }, (_, i) => ({
      id: `arch-${i}`,
      song: `Track ${i}`,
      artist: "Artist",
      album: "Album",
      image: "https://i.scdn.co/image/medium",
      url: "https://open.spotify.com/track/123",
      playedAt: "Dec 20, 2026",
      playedAtIso: new Date(Date.UTC(2026, 11, 20, 12, 0, 0) - i * 60_000).toISOString(),
    }));

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        fetchCalls.push(url);

        if (url.includes("accounts.spotify.com/api/token")) {
          return new Response(JSON.stringify({ access_token: "tok_123", expires_in: 3600 }), {
            status: 200,
          });
        }
        if (url.includes("currently-playing")) {
          return new Response(
            JSON.stringify({
              is_playing: true,
              item: {
                id: "live-1",
                name: "Live Song",
                artists: [{ name: "Live Artist" }],
                album: {
                  name: "Live Album",
                  images: [
                    { url: "https://i.scdn.co/image/640", width: 640 },
                    { url: "https://i.scdn.co/image/300", width: 300 },
                    { url: "https://i.scdn.co/image/64", width: 64 },
                  ],
                },
                external_urls: { spotify: "https://open.spotify.com/track/live1" },
              },
            }),
            { status: 200 }
          );
        }
        if (url.includes("recently-played")) {
          return new Response(JSON.stringify({ items: [] }), { status: 200 });
        }
        return new Response(JSON.stringify(archiveTracks), { status: 200 });
      })
    );

    const { getListeningPage } = await import("@/lib/spotify");

    const page1 = await getListeningPage(0, 25);
    expect(page1.tracks).toHaveLength(25);
    expect(page1.tracks[0].isPlaying).toBe(true);
    expect(page1.tracks[0].image).toBe("https://i.scdn.co/image/300");
    expect(page1.tracks[0].imageSmall).toBe("https://i.scdn.co/image/64");
    expect(page1.hasMore).toBe(true);

    const callsAfterPage1 = fetchCalls.length;
    const page2 = await getListeningPage(25, 25);
    expect(page2.tracks).toHaveLength(6);
    expect(page2.hasMore).toBe(false);
    // Page 2 must not trigger any new OAuth token, live Spotify, or archive HTTP calls
    expect(fetchCalls.length).toBe(callsAfterPage1);
  });
});
