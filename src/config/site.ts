export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://richmondsogo.vercel.app";

export const SITE_ASSETS = {
  avatar: "/images/avatar.webp",
  avatarFallback: "/images/avatar.png",
} as const;
