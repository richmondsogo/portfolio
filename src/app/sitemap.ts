import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { PROJECTS } from "@/data/projects";
import { getAllWritingPosts } from "@/lib/writing";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/writing",
    "/reading",
    "/stack",
    "/ama",
    "/til",
    "/activity",
  ].map((route) => ({
    url: `${SITE.url}${route}`,
    lastModified: new Date("2026-12-26"),
    changeFrequency: (route === "" || route === "/writing" ? "weekly" : "monthly") as
      | "weekly"
      | "monthly",
    priority: route === "" ? 1.0 : route === "/writing" || route === "/about" ? 0.9 : 0.7,
  }));

  const projectRoutes = PROJECTS.map((project) => ({
    url: `${SITE.url}/projects/${project.slug}`,
    lastModified: new Date("2026-12-26"),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const writingRoutes = getAllWritingPosts({ includeDrafts: false }).map((post) => ({
    url: `${SITE.url}/writing/${post.slug}`,
    lastModified: new Date(post.updated || post.date),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes];
}
