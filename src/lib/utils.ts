import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Allows only safe navigation schemes so untrusted URLs (e.g., javascript:, data:)
 * from external feeds or Markdown tables cannot execute script.
 */
export function sanitizeHref(href: string | undefined | null, fallback = ""): string {
  if (!href) return fallback;
  const trimmed = href.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:/i.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}

export function sanitizeHttpsUrl(url: string | undefined | null, fallback = ""): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  return /^https:\/\//i.test(trimmed) ? trimmed : fallback;
}
