#!/usr/bin/env node
/**
 * Captures Retina 2x local 16:10 WebP previews for sites listed in `content/pages/Finds.md`
 * using the local Playwright Chromium installation and sharp.
 *
 * Output: public/images/finds/<slug>.webp (1200x750, Lanczos3, WebP q86)
 * Keeps animations enabled and waits for fonts + settle delay so intro loaders clear.
 * Skips any site that returns HTTP >= 400, serves a challenge/anti-bot page, or renders blank.
 *
 * Usage:
 *   pnpm capture:finds
 *   pnpm capture:finds -- --force
 *   pnpm capture:finds -- --only sebiomo --wait 3500
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import matter from "gray-matter";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const REPO_ROOT = process.cwd();
const FINDS_FILE = path.join(REPO_ROOT, "content", "pages", "Finds.md");
const OUT_DIR = path.join(REPO_ROOT, "public", "images", "finds");
const CONCURRENCY = 3;

const CHALLENGE_RE =
  /just a moment|attention required|verify you are human|checking your browser|failed to verify your browser|access denied|403 forbidden|robot check|ddos-guard|enable javascript and cookies/i;

function findPlaywright() {
  const candidates = [
    path.join(process.env.APPDATA || "", "npm", "node_modules", "playwright"),
    path.join(REPO_ROOT, "..", "bottom-pot", "node_modules", "playwright"),
  ];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) return require(candidate);
  }
  return require("playwright");
}

function findChromiumExe() {
  const base = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
  const entries = fs.existsSync(base) ? fs.readdirSync(base) : [];
  const chromeDir = entries.find((e) => e.startsWith("chromium-"));
  const chromeExe = chromeDir
    ? path.join(base, chromeDir, "chrome-win64", "chrome.exe")
    : undefined;
  return chromeExe && fs.existsSync(chromeExe) ? chromeExe : undefined;
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseMarkdownTable(markdown) {
  const lines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|") && line.endsWith("|"));

  if (lines.length < 3) return [];

  const splitRow = (line) =>
    line
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim());

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  const rows = [];

  for (let i = 2; i < lines.length; i += 1) {
    const cells = splitRow(lines[i]);
    if (cells.every((c) => !c)) continue;
    const record = {};
    headers.forEach((h, idx) => {
      record[h] = cells[idx] ?? "";
    });
    rows.push(record);
  }

  return rows;
}

async function captureOne(browser, item, { force, settleMs }) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (!force && fs.existsSync(outPath)) {
    return { slug: item.slug, status: "cached", bytes: fs.statSync(outPath).size };
  }

  let context;
  try {
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      colorScheme: "light",
    });
    const page = await context.newPage();

    const response = await page.goto(item.url, {
      waitUntil: "domcontentloaded",
      timeout: 35000,
    });
    const statusCode = response ? response.status() : 0;
    if (statusCode >= 400 || statusCode === 0) {
      return { slug: item.slug, status: "skip", reason: `http_${statusCode}` };
    }

    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    await page
      .evaluate(() =>
        Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ])
      )
      .catch(() => {});
    await page.waitForTimeout(settleMs);

    const check = await page
      .evaluate(() => ({
        title: document.title || "",
        text: (document.body?.innerText || "").slice(0, 600),
      }))
      .catch(() => ({ title: "", text: "" }));

    if (CHALLENGE_RE.test(check.title) || CHALLENGE_RE.test(check.text)) {
      return { slug: item.slug, status: "skip", reason: "challenge_page" };
    }

    const pngBuffer = await page.screenshot({ type: "png" });
    const stats = await sharp(pngBuffer).stats();
    const maxStdev = Math.max(...stats.channels.slice(0, 3).map((ch) => ch.stdev));
    if (maxStdev <= 2) {
      return { slug: item.slug, status: "skip", reason: "blank_frame" };
    }

    const info = await sharp(pngBuffer)
      .resize(1200, 750, { fit: "cover", position: "top", kernel: "lanczos3" })
      .webp({ quality: 86 })
      .toFile(outPath);

    return { slug: item.slug, status: "ok", bytes: info.size };
  } catch (err) {
    return {
      slug: item.slug,
      status: "skip",
      reason: String(err?.message || err).split("\n")[0].slice(0, 60),
    };
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyIdx = args.indexOf("--only");
  const onlySlug = onlyIdx >= 0 ? args[onlyIdx + 1] : null;
  const waitIdx = args.indexOf("--wait");
  const settleMs = waitIdx >= 0 ? Math.max(600, Number(args[waitIdx + 1]) || 1800) : 1800;

  if (!fs.existsSync(FINDS_FILE)) {
    throw new Error(`Missing ${FINDS_FILE}`);
  }

  const parsed = matter(fs.readFileSync(FINDS_FILE, "utf8"));
  const items = parseMarkdownTable(parsed.content)
    .map((row) => ({
      name: row.name || "",
      slug: slugify(row.name || ""),
      url: row.url || "",
    }))
    .filter((item) => item.name && item.slug && /^https?:\/\//i.test(item.url));

  const targets = onlySlug ? items.filter((item) => item.slug === onlySlug) : items;
  if (targets.length === 0) {
    console.log("No matching finds to capture.");
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { chromium } = findPlaywright();
  const chromeExe = findChromiumExe();
  const browser = await chromium.launch({
    headless: true,
    ...(chromeExe ? { executablePath: chromeExe } : {}),
  });

  const results = [];
  let index = 0;

  async function worker() {
    while (index < targets.length) {
      const current = targets[index];
      index += 1;
      const res = await captureOne(browser, current, { force, settleMs });
      results.push(res);
      if (res.status === "ok" || res.status === "cached") {
        console.log(`${res.status.toUpperCase().padEnd(6)} | ${res.slug.padEnd(28)} | ${String(res.bytes).padStart(7)}B`);
      } else {
        console.log(`SKIP   | ${res.slug.padEnd(28)} | ${res.reason}`);
      }
    }
  }

  try {
    const workers = Array.from({ length: Math.min(CONCURRENCY, targets.length) }, () => worker());
    await Promise.all(workers);
  } finally {
    await browser.close();
  }

  const okCount = results.filter((r) => r.status === "ok" || r.status === "cached").length;
  const skipCount = results.filter((r) => r.status === "skip").length;
  const files = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp"));
  const totalBytes = files.reduce((sum, f) => sum + fs.statSync(path.join(OUT_DIR, f)).size, 0);
  console.log(`\nDone: ${okCount} ready, ${skipCount} skipped. Folder: ${files.length} files, ${(totalBytes / (1024 * 1024)).toFixed(2)} MB.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
