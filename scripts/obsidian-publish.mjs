#!/usr/bin/env node
/**
 * Obsidian -> Portfolio MDX Sync & Publish CLI
 *
 * Scans your Obsidian vault for Markdown notes tagged `published`
 * (via frontmatter `tags: [published]`, `status: published`, `published: true`,
 * or inline `#published`), copies referenced local images into `public/writing/<slug>/`,
 * writes normalized `.mdx` files into `content/writing/`, and removes previously synced
 * notes whose `published` tag was removed.
 *
 * Usage:
 *   pnpm sync:obsidian                     # One-time sync from OBSIDIAN_VAULT_PATH
 *   pnpm sync:obsidian -- --dry-run        # Preview changes without writing
 *   pnpm sync:obsidian -- --vault "C:\..." # Override vault path
 *   pnpm watch:obsidian                    # Watch vault and sync live while writing
 *   pnpm publish:obsidian                  # Sync, commit content/writing, and git push -> Vercel
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import matter from "gray-matter";

const REPO_ROOT = process.cwd();
const TARGET_CONTENT_DIR = path.join(REPO_ROOT, "content", "writing");
const TARGET_ASSETS_DIR = path.join(REPO_ROOT, "content", "assets");

const EXCLUDED_DIRS = new Set([
  ".obsidian",
  ".trash",
  ".git",
  "node_modules",
  "Templates",
  "Recovery Codes",
  "Config Files",
  ".smart-env",
]);

function loadDotEnvLocal() {
  for (const name of [".env.local", ".env"]) {
    const file = path.join(REPO_ROOT, name);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function slugify(input) {
  return String(input)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function normalizeTags(raw) {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw.map(String) : String(raw).split(/[,\s]+/);
  return arr.map((t) => t.trim().replace(/^#/, "").toLowerCase()).filter(Boolean);
}

function isPublished(fm, body) {
  if (fm.published === false || fm.draft === true) return false;
  if (fm.published === true) return true;
  if (typeof fm.status === "string") {
    const s = fm.status.trim().toLowerCase();
    if (s === "published" || s === "live") return true;
    if (s === "draft" || s === "private") return false;
  }
  const tags = normalizeTags(fm.tags);
  if (tags.includes("published") || tags.includes("publish")) return true;

  const strippedCode = body.replace(/```[\s\S]*?```/g, "");
  return /(?:^|\s)#(?:published|publish)\b/i.test(strippedCode);
}

function walkVault(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      walkVault(path.join(dir, entry.name), out);
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function buildAssetIndex(vaultRoot) {
  const index = new Map();
  const stack = [vaultRoot];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
        stack.push(path.join(cur, entry.name));
      } else if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(entry.name)) {
        index.set(entry.name.toLowerCase(), path.join(cur, entry.name));
      }
    }
  }
  return index;
}

function syncVault({ vaultPath, subfolder, dryRun }) {
  const scanRoot = subfolder ? path.join(vaultPath, subfolder) : vaultPath;
  if (!fs.existsSync(scanRoot)) {
    throw new Error(`Obsidian scan directory not found: ${scanRoot}`);
  }

  const assetIndex = buildAssetIndex(vaultPath);
  const files = walkVault(scanRoot);
  const syncedSlugs = new Set();
  const report = { addedOrUpdated: [], removed: [], assetsCopied: 0 };

  fs.mkdirSync(TARGET_CONTENT_DIR, { recursive: true });

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, "utf8");
    let parsed;
    try {
      parsed = matter(raw);
    } catch {
      continue;
    }

    const fm = parsed.data || {};
    if (!isPublished(fm, parsed.content)) continue;

    const baseName = path.basename(filePath, path.extname(filePath));
    const title = (typeof fm.title === "string" && fm.title.trim()) || baseName;
    const slug = slugify((typeof fm.slug === "string" && fm.slug.trim()) || baseName);
    const stat = fs.statSync(filePath);
    const date =
      typeof fm.date === "string" && fm.date.trim()
        ? fm.date.trim()
        : fm.date instanceof Date
          ? fm.date.toISOString().slice(0, 10)
          : stat.mtime.toISOString().slice(0, 10);

    const tags = Array.from(new Set([...normalizeTags(fm.tags), "published"]));
    const nextFm = {
      title,
      slug,
      date,
      ...(fm.updated ? { updated: String(fm.updated) } : {}),
      ...(fm.summary || fm.description ? { summary: String(fm.summary || fm.description) } : {}),
      tags,
      syncedFromObsidian: true,
    };

    // Copy any ![[image.ext]] assets referenced in the note
    const embedMatches = [...parsed.content.matchAll(/!\[\[([^\]|]+?)(?:\|[^\]]+)?\]\]/g)];
    for (const m of embedMatches) {
      const refName = path.basename(m[1].trim());
      const srcAsset = assetIndex.get(refName.toLowerCase());
      if (srcAsset) {
        const destFile = path.join(TARGET_ASSETS_DIR, refName);
        if (!dryRun) {
          fs.mkdirSync(TARGET_ASSETS_DIR, { recursive: true });
          fs.copyFileSync(srcAsset, destFile);
        }
        report.assetsCopied += 1;
      }
    }

    const outFile = path.join(TARGET_CONTENT_DIR, `${slug}.md`);
    const nextContent = matter.stringify(parsed.content.trimStart(), nextFm);
    syncedSlugs.add(slug);

    const prevContent = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : null;
    if (prevContent !== nextContent) {
      if (!dryRun) {
        fs.writeFileSync(outFile, nextContent, "utf8");
      }
      report.addedOrUpdated.push(slug);
    }
  }

  // Unpublish previously synced Obsidian notes whose `published` tag was removed
  for (const existing of fs.readdirSync(TARGET_CONTENT_DIR)) {
    if (!/\.(md|mdx)$/i.test(existing)) continue;
    const full = path.join(TARGET_CONTENT_DIR, existing);
    const parsed = matter(fs.readFileSync(full, "utf8"));
    if (parsed.data?.syncedFromObsidian !== true) continue;
    const existingSlug = slugify(parsed.data?.slug || path.basename(existing, path.extname(existing)));
    if (!syncedSlugs.has(existingSlug)) {
      if (!dryRun) {
        fs.unlinkSync(full);
      }
      report.removed.push(existingSlug);
    }
  }

  return report;
}

loadDotEnvLocal();

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const watch = args.includes("--watch");
const push = args.includes("--push");
const vaultFlagIdx = args.indexOf("--vault");
const defaultVault = "C:\\Users\\Richmond\\Desktop\\Lip Gloss";
const vaultPath =
  (vaultFlagIdx !== -1 && args[vaultFlagIdx + 1]) ||
  process.env.OBSIDIAN_VAULT_PATH ||
  (fs.existsSync(defaultVault) ? defaultVault : "");
const subfolder = process.env.OBSIDIAN_WRITING_SUBFOLDER || "";

if (!vaultPath) {
  console.error(
    "Set OBSIDIAN_VAULT_PATH in .env.local or pass --vault <path> to sync Obsidian notes."
  );
  process.exit(1);
}

function runOnce() {
  const res = syncVault({ vaultPath, subfolder, dryRun });
  const mode = dryRun ? "[dry-run] " : "";
  console.log(
    `${mode}Obsidian sync complete: ${res.addedOrUpdated.length} updated, ${res.removed.length} unpublished, ${res.assetsCopied} image(s) synced.`
  );
  if (res.addedOrUpdated.length) console.log("  Updated:", res.addedOrUpdated.join(", "));
  if (res.removed.length) console.log("  Unpublished:", res.removed.join(", "));
  return res;
}

if (watch) {
  console.log(`Watching Obsidian vault at ${vaultPath} for #published tag changes...`);
  runOnce();
  let timer = null;
  fs.watch(vaultPath, { recursive: true }, (_event, filename) => {
    if (!filename || !/\.(md|mdx)$/i.test(filename)) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        runOnce();
      } catch (err) {
        console.error("Sync error:", err.message);
      }
    }, 250);
  });
} else {
  const res = runOnce();
  if (push && !dryRun && (res.addedOrUpdated.length > 0 || res.removed.length > 0)) {
    execSync("node scripts/sync-vault-assets.mjs", { stdio: "inherit" });
    execSync("pnpm check", { stdio: "inherit" });
    execSync("git add content public/images/writing", { stdio: "inherit" });
    const msg = `content(writing): sync published Obsidian notes (${res.addedOrUpdated.length} updated, ${res.removed.length} removed)`;
    execSync(`git commit -m "${msg}"`, { stdio: "inherit" });
    execSync("git push", { stdio: "inherit" });
    console.log("Pushed to GitHub. Vercel will deploy automatically.");
  }
}
