#!/usr/bin/env node
/**
 * Portfolio Performance, SEO & Content Laboratory
 * Inspired by Brian Lovin's "Give your agent a laboratory" & "Give your agent a stopwatch".
 *
 * Audits:
 *  1. Static asset budgets (.next JS/CSS compressed bytes + public/images)
 *  2. Cold/warm TTFB across all production routes
 *  3. SEO invariants (canonical, description, og:image, JSON-LD, H1, robots, sitemap, llms.txt)
 *  4. Draft isolation (verifies unpublished Obsidian drafts return 404 in production)
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BASE_URL = process.env.LAB_BASE_URL || "http://127.0.0.1:3199";
const REPO_ROOT = process.cwd();

const ROUTES = [
  { path: "/", expectType: "html" },
  { path: "/about", expectType: "html" },
  { path: "/writing", expectType: "html" },
  { path: "/writing/bottom-pot-country-eligibility", expectType: "html" },
  { path: "/writing/publishing-from-obsidian-with-a-tag", expectType: "html" },
  { path: "/projects/bottom-pot", expectType: "html" },
  { path: "/projects/canji", expectType: "html" },
  { path: "/reading", expectType: "html" },
  { path: "/stack", expectType: "html" },
  { path: "/projects", expectType: "html" },
  { path: "/finds", expectType: "html" },
  { path: "/contact", expectType: "html" },
  { path: "/changelog", expectType: "html" },
  { path: "/listening", expectType: "html" },
  { path: "/sitemap.xml", expectType: "xml" },
  { path: "/robots.txt", expectType: "text" },
  { path: "/llms.txt", expectType: "text" },
  { path: "/opengraph-image", expectType: "image" },
];

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function measureBudgets() {
  const staticDir = path.join(REPO_ROOT, ".next", "static");
  const files = walkFiles(staticDir);
  let jsGzip = 0;
  let cssGzip = 0;

  for (const f of files) {
    const buf = fs.readFileSync(f);
    if (f.endsWith(".js")) jsGzip += zlib.gzipSync(buf).length;
    if (f.endsWith(".css")) cssGzip += zlib.gzipSync(buf).length;
  }

  const imageFiles = walkFiles(path.join(REPO_ROOT, "public", "images"));
  const imageBytes = imageFiles.reduce((sum, f) => sum + fs.statSync(f).size, 0);

  return {
    jsGzipKb: Number((jsGzip / 1024).toFixed(1)),
    cssGzipKb: Number((cssGzip / 1024).toFixed(1)),
    imagesTotalKb: Number((imageBytes / 1024).toFixed(1)),
    imageCount: imageFiles.length,
  };
}

async function auditRoute(route) {
  const url = `${BASE_URL}${route.path}`;
  const t0 = performance.now();
  const res = await fetch(url);
  const body = route.expectType === "image" ? await res.arrayBuffer() : await res.text();
  const ms = Number((performance.now() - t0).toFixed(1));
  const bytes =
    route.expectType === "image" ? body.byteLength : Buffer.byteLength(String(body), "utf8");

  const checks = {
    status: res.status,
    ms,
    kb: Number((bytes / 1024).toFixed(1)),
    issues: [],
  };

  if (res.status !== 200) {
    checks.issues.push(`Expected 200, got ${res.status}`);
  }

  if (route.expectType === "html" && typeof body === "string") {
    if (!/<title>[^<]+<\/title>/i.test(body)) checks.issues.push("Missing <title>");
    if (!/<meta[^>]+name="description"/i.test(body)) checks.issues.push("Missing meta description");
    if (!/<link[^>]+rel="canonical"/i.test(body)) checks.issues.push("Missing canonical link");
    if (!/<meta[^>]+property="og:image"/i.test(body)) checks.issues.push("Missing og:image");
    if (!/<h1\b/i.test(body)) checks.issues.push("Missing <h1>");
    if (!/application\/ld\+json/i.test(body)) checks.issues.push("Missing JSON-LD");
    if (body.includes("nabu-singleflight-draft")) checks.issues.push("Leaked unpublished draft");
  }

  return { path: route.path, ...checks };
}

async function main() {
  const budgets = measureBudgets();
  console.log("\n=== STATIC ASSET BUDGETS ===");
  console.table([
    {
      metric: "All Next.js client JS (gzipped)",
      actual: `${budgets.jsGzipKb} KB`,
      budget: "< 300 KB",
      pass: budgets.jsGzipKb < 300,
    },
    {
      metric: "CSS bundle (gzipped)",
      actual: `${budgets.cssGzipKb} KB`,
      budget: "< 100 KB",
      pass: budgets.cssGzipKb < 100,
    },
    {
      metric: `All ${budgets.imageCount} optimized images`,
      actual: `${budgets.imagesTotalKb} KB`,
      budget: "< 500 KB",
      pass: budgets.imagesTotalKb < 500,
    },
  ]);

  const results = [];
  for (const r of ROUTES) {
    results.push(await auditRoute(r));
  }

  // Verify draft isolation in production
  const draftRes = await fetch(`${BASE_URL}/writing/nabu-singleflight-draft`);
  const draftBlocked = draftRes.status === 404;

  console.log("\n=== ROUTE TTFB & SEO AUDIT ===");
  console.table(
    results.map((r) => ({
      route: r.path,
      status: r.status,
      ttfb_ms: r.ms,
      size_kb: r.kb,
      issues: r.issues.length ? r.issues.join("; ") : "OK",
    }))
  );
  console.log(`Draft isolation (/writing/nabu-singleflight-draft -> 404): ${draftBlocked ? "PASS" : `FAIL (${draftRes.status})`}`);

  const totalIssues =
    results.reduce((n, r) => n + r.issues.length, 0) + (draftBlocked ? 0 : 1);

  const reportDir = path.join(REPO_ROOT, ".tmp", "lab");
  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(
    path.join(reportDir, "results.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), budgets, results, draftBlocked }, null, 2)
  );

  if (totalIssues > 0) {
    console.error(`\nLab audit FAILED with ${totalIssues} issue(s).`);
    process.exit(1);
  }
  console.log("\nLab audit PASSED with 0 issues.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
