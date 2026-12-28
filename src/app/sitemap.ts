import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { getAllTilEntries } from "@/lib/til";
import { getAllProjects } from "@/lib/vault";
import { getAllWritingPosts } from "@/lib/writing";

const CONTENT_DIR = path.join(process.cwd(), "content");

function fileMtime(relativeContentPath: string): Date | undefined {
  try {
    return fs.statSync(path.join(CONTENT_DIR, relativeContentPath)).mtime;
  } catch {
    return undefined;
  }
}

function latestDate(dates: Array<Date | undefined>): Date {
  let latest = 0;
  for (const d of dates) {
    if (d && !Number.isNaN(d.getTime()) && d.getTime() > latest) {
      latest = d.getTime();
    }
  }
  return latest > 0 ? new Date(latest) : new Date();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getAllProjects({ includeDrafts: false });
  const posts = getAllWritingPosts({ includeDrafts: false });
  const tils = getAllTilEntries({ includeDrafts: false });

  const latestWritingDate = latestDate(posts.map((p) => new Date(p.updated || p.date)));
  const latestProjectDate = latestDate(
    projects.map((p) => fileMtime(path.join("projects", p.sourceFile)))
  );
  const latestTilDate = latestDate(tils.map((t) => new Date(t.isoDate)));

  const staticRouteDates: Record<string, Date> = {
    "": latestDate([fileMtime(path.join("pages", "Home.md")), latestWritingDate, latestProjectDate]),
    "/about": latestDate([fileMtime(path.join("pages", "About.md"))]),
    "/projects": latestProjectDate,
    "/writing": latestWritingDate,
    "/reading": latestDate([fileMtime(path.join("pages", "Reading List.md"))]),
    "/stack": latestDate([fileMtime(path.join("pages", "Stack.md"))]),
    "/ama": latestDate([fileMtime(path.join("pages", "AMA.md"))]),
    "/til": latestTilDate,
    "/changelog": latestDate([fileMtime(path.join("pages", "Changelog.md"))]),
    "/listening": latestDate([fileMtime(path.join("pages", "Home.md"))]),
    "/contact": latestDate([fileMtime(path.join("pages", "Home.md"))]),
    "/cv": latestDate([fileMtime(path.join("pages", "About.md")), latestProjectDate]),
  };

  const staticRoutes = Object.entries(staticRouteDates).map(([route, lastModified]) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: (route === "" || route === "/writing" ? "weekly" : "monthly") as
      | "weekly"
      | "monthly",
    priority: route === "" ? 1.0 : route === "/writing" || route === "/about" ? 0.9 : 0.7,
  }));

  const projectRoutes = projects.map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified: latestDate([fileMtime(path.join("projects", project.sourceFile))]),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const writingRoutes = posts.map((post) => ({
    url: `${SITE_URL}/writing/${post.slug}`,
    lastModified: new Date(post.updated || post.date),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes];
}
