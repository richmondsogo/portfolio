import { SITE_URL } from "@/config/site";

const BASE64_RE = /^[A-Za-z0-9+/=]+$/;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

export function extractClientIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  return "local";
}

export function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const requestHost = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  let canonicalHost = "";
  try {
    canonicalHost = new URL(SITE_URL).host.toLowerCase();
  } catch {
    canonicalHost = "";
  }

  return originHost === requestHost || (Boolean(canonicalHost) && originHost === canonicalHost);
}

export function createMemoryRateLimiter(options: {
  windowMs: number;
  maxHits: number;
  maxKeys?: number;
}) {
  const buckets = new Map<string, number[]>();
  const maxKeys = options.maxKeys ?? 500;

  return {
    isLimited(ip: string, now = Date.now()): boolean {
      if (buckets.size > maxKeys) {
        for (const [key, timestamps] of buckets) {
          const fresh = timestamps.filter((ts) => now - ts < options.windowMs);
          if (fresh.length === 0) buckets.delete(key);
          else buckets.set(key, fresh);
        }
      }

      const hits = (buckets.get(ip) || []).filter((ts) => now - ts < options.windowMs);
      if (hits.length >= options.maxHits) {
        buckets.set(ip, hits);
        return true;
      }

      hits.push(now);
      buckets.set(ip, hits);
      return false;
    },
    reset() {
      buckets.clear();
    },
  };
}

/**
 * Validates that a base64 string is within the byte budget AND starts with the
 * 8-byte PNG file signature (\x89PNG\r\n\x1a\n) so arbitrary files cannot be attached.
 */
export function sanitizeBase64Png(raw: unknown, maxBytes = 420_000): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const cleaned = raw.trim();
  if (cleaned.length > Math.ceil((maxBytes * 4) / 3) || !BASE64_RE.test(cleaned)) {
    return null;
  }

  const buf = Buffer.from(cleaned, "base64");
  if (buf.length < PNG_MAGIC.length || buf.length > maxBytes) {
    return null;
  }

  for (let i = 0; i < PNG_MAGIC.length; i += 1) {
    if (buf[i] !== PNG_MAGIC[i]) return null;
  }

  return cleaned;
}
