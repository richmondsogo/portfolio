import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { getAllProjects } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/projects",
    "/writing",
    "/reading",
    "/stack",
    "/ama",
    "/til",
    "/changelog",
    "/listening",
    "/contact",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date("2026-12-26"),
    changeFrequency: (route === "" || route === "/writing" ? "weekly" : "monthly") as
      | "weekly"
      | "monthly",
    priority: route === "" ? 1.0 : route === "/writing" || route === "/about" ? 0.9 : 0.7,
  }));

  const projectRoutes = getAllProjects({ includeDrafts: false }).map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified: new Date("2026-12-26"),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const writingRoutes = getAllWritingPosts({ includeDrafts: false }).map((post) => ({
    url: `${SITE_URL}/writing/${post.slug}`,
    lastModified: new Date(post.updated || post.date),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes];
}
