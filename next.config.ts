import os from "node:os";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const devLanHosts = isDev
  ? Array.from(
      new Set(
        Object.values(os.networkInterfaces())
          .flat()
          .filter(
            (iface): iface is os.NetworkInterfaceInfo =>
              Boolean(iface && iface.family === "IPv4" && !iface.internal)
          )
          .map((iface) => iface.address)
      )
    )
  : [];

const nextConfig: NextConfig = {
  ...(devLanHosts.length > 0 ? { allowedDevOrigins: devLanHosts } : {}),
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.scdn.co",
      },
    ],
  },
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      {
        source: "/writing/bottom-pot-country-eligibility",
        destination: "/projects/bottom-pot",
        permanent: true,
      },
      {
        source: "/writing/daybreak-reading-without-noise",
        destination: "/projects/daybreak",
        permanent: true,
      },
      {
        source: "/writing/canji-reversible-dom-prices",
        destination: "/projects/canji",
        permanent: true,
      },
      {
        source: "/writing/camera-ping-windows-icmp",
        destination: "/projects/camera-ping",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(!isDev
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]
            : []),
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://i.scdn.co",
              "font-src 'self' data:",
              "media-src 'self'",
              `connect-src 'self'${isDev ? " ws: wss:" : ""} https://vitals.vercel-insights.com https://va.vercel-scripts.com`,
              "base-uri 'self'",
              "object-src 'none'",
              "frame-ancestors 'none'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value:
              process.env.NODE_ENV === "development"
                ? "no-cache"
                : "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/media/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value:
              process.env.NODE_ENV === "development"
                ? "no-cache"
                : "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
