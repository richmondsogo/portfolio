import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getAllProjects, getHomeContent } from "@/lib/vault";

export const alt = "Richmond Olorunsogo - Computer Science Undergraduate & Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const home = getHomeContent();
  const topProjects = getAllProjects({ includeDrafts: false })
    .slice(0, 6)
    .map((p) => p.name)
    .join(" · ");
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
          color: "#171717",
          padding: "72px 84px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarDataUrl}
            alt={home.name}
            width={92}
            height={92}
            style={{
              borderRadius: "9999px",
              objectFit: "cover",
              border: "1px solid #e5e5e5",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
              {home.displayName}
            </span>
            <span style={{ fontSize: 22, color: "#525252", marginTop: 4 }}>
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
              color: "#171717",
            }}
          >
            Backend systems, data pipelines, and applied ML tools.
          </div>
          <div style={{ fontSize: 26, color: "#525252", lineHeight: 1.4 }}>{topProjects}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e5e5e5",
            paddingTop: "24px",
            fontSize: 22,
            color: "#737373",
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
