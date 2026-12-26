import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/config/site";

export const alt = `${SITE.name} - Computer Science Undergraduate & Software Engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const avatarBytes = await readFile(path.join(process.cwd(), "public", "images", "avatar.png"));
  const avatarDataUrl = `data:image/png;base64,${avatarBytes.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          color: "#0f172a",
          padding: "72px 84px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarDataUrl}
            alt={SITE.name}
            width={92}
            height={92}
            style={{
              borderRadius: "9999px",
              objectFit: "cover",
              border: "2px solid #e2e8f0",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
              {SITE.displayName}
            </span>
            <span style={{ fontSize: 22, color: "#475569", marginTop: 4 }}>
              Osun State University · Computer Science
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              color: "#0f172a",
            }}
          >
            Backend systems, data pipelines, and applied ML tools.
          </div>
          <div style={{ fontSize: 26, color: "#475569", lineHeight: 1.4 }}>
            Bottom Pot · Daybreak · Canji · Pseudo-Scribe · Camera Monitor · Nabu
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e2e8f0",
            paddingTop: "24px",
            fontSize: 22,
            color: "#64748b",
          }}
        >
          <span>richmondsogo.vercel.app</span>
          <span>github.com/richmondsogo</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
