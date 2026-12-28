import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getAllProjects, getHomeContent, getProjectBySlug } from "@/lib/vault";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllProjects({ includeDrafts: false }).map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const includeDrafts = process.env.NODE_ENV === "development";
  const home = getHomeContent();
  const project = getProjectBySlug(slug, { includeDrafts });
  if (!project) {
    return new Response("Not found", { status: 404 });
  }

  const avatarBytes = await readFile(path.join(process.cwd(), "public", "images", "avatar.png"));
  const avatarDataUrl = `data:image/png;base64,${avatarBytes.toString("base64")}`;
  const stackLine = project.stack.slice(0, 6).join(", ");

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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarDataUrl}
              alt={home.name}
              width={64}
              height={64}
              style={{ borderRadius: "9999px", objectFit: "cover", border: "1px solid #e5e5e5" }}
            />
            <span style={{ fontSize: 26, fontWeight: 600 }}>{home.name}</span>
          </div>
          <span style={{ fontSize: 22, color: "#737373" }}>
            {project.category}, {project.year}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "1000px" }}>
          <div
            style={{
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#171717",
            }}
          >
            {project.name}
          </div>
          <div style={{ fontSize: 26, color: "#525252", lineHeight: 1.45 }}>{project.summary}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e5e5e5",
            paddingTop: "24px",
            fontSize: 21,
            color: "#737373",
          }}
        >
          <span>{stackLine || "richmondsogo.vercel.app/projects"}</span>
          <span>Projects</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
