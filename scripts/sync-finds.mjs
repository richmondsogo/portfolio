#!/usr/bin/env node
/**
 * Obsidian Clippings -> content/pages/Finds.md sync helper
 *
 * Scans OBSIDIAN_VAULT_PATH/Clippings (or the vault root if no Clippings folder exists)
 * for Markdown notes tagged `#find` (via YAML `tags: [find]` or inline `#find`),
 * and appends any new canonical URLs into `content/pages/Finds.md` while keeping
 * existing hand-edited rows untouched.
 *
 * Usage:
 *   pnpm sync:finds
 *   node scripts/sync-finds.mjs --vault "C:\Users\Richmond\Desktop\Lip Gloss" --dry-run
 */

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const REPO_ROOT = process.cwd();
const TARGET_FILE = path.join(REPO_ROOT, "content", "pages", "Finds.md");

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

const FOLDER_CATEGORY_MAP = new Map([
  ["portfolios & people", "Sites"],
  ["design & inspiration", "Design"],
  ["ui components & motion", "UI & Motion"],
  ["dev tools & startups", "Tools"],
]);

const ALLOWED_CATEGORIES = new Set(["Sites", "Design", "UI & Motion", "Tools"]);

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

function normalizeTags(raw) {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw.map(String) : String(raw).split(/[,\s]+/);
  return arr.map((t) => t.trim().replace(/^#/, "").toLowerCase()).filter(Boolean);
}

function hasFindTag(fm, body) {
  const tags = normalizeTags(fm.tags);
  if (tags.includes("find") || tags.includes("finds")) return true;
  const strippedCode = body.replace(/```[\s\S]*?```/g, "");
  return /(?:^|\s)#finds?\b/i.test(strippedCode);
}

function normalizeUrl(raw) {
  try {
    const parsed = new URL(String(raw).trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    parsed.hash = "";
    return parsed.toString().replace(/\/+$/, "").toLowerCase();
  } catch {
    return "";
  }
}

function cleanCell(raw) {
  return String(raw || "")
    .replace(/\u2014/g, ", ")
    .replace(/\|/g, "/")
    .replace(/\s+/g, " ")
    .trim();
}

function walkMarkdown(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      walkMarkdown(path.join(dir, entry.name), out);
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function extractExistingUrls(markdown) {
  const urls = new Set();
  for (const line of markdown.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) continue;
    const cells = trimmed
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim());
    if (cells.length < 3) continue;
    const normalized = normalizeUrl(cells[2]);
    if (normalized) urls.add(normalized);
  }
  return urls;
}

function resolveCategory(fm, filePath) {
  if (typeof fm.category === "string") {
    const trimmed = fm.category.trim();
    if (ALLOWED_CATEGORIES.has(trimmed)) return trimmed;
  }
  const parentName = path.basename(path.dirname(filePath)).toLowerCase();
  return FOLDER_CATEGORY_MAP.get(parentName) || "Sites";
}

function main() {
  loadDotEnvLocal();
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const vaultFlagIdx = args.indexOf("--vault");
  const vaultPath =
    (vaultFlagIdx !== -1 && args[vaultFlagIdx + 1]) || process.env.OBSIDIAN_VAULT_PATH || "";

  if (!vaultPath) {
    console.error("Set OBSIDIAN_VAULT_PATH in .env.local or pass --vault <path>.");
    process.exit(1);
  }

  const clippingsDir = path.join(vaultPath, "Clippings");
  const scanRoot = fs.existsSync(clippingsDir) ? clippingsDir : vaultPath;
  if (!fs.existsSync(scanRoot)) {
    throw new Error(`Obsidian scan directory not found: ${scanRoot}`);
  }

  const existingMarkdown = fs.existsSync(TARGET_FILE)
    ? fs.readFileSync(TARGET_FILE, "utf8")
    : '---\ntitle: "Finds"\nsubtitle: "Sites, design references, UI primitives, and tools pulled from my clippings."\n---\n\n| Name | Category | URL | Take |\n| --- | --- | --- | --- |\n';
  const existingUrls = extractExistingUrls(existingMarkdown);

  const additions = [];
  for (const filePath of walkMarkdown(scanRoot)) {
    const raw = fs.readFileSync(filePath, "utf8");
    let parsed;
    try {
      parsed = matter(raw);
    } catch {
      continue;
    }

    const fm = parsed.data || {};
    if (!hasFindTag(fm, parsed.content)) continue;

    const rawUrl = fm.source || fm.url || "";
    const normalized = normalizeUrl(rawUrl);
    if (!normalized || existingUrls.has(normalized)) continue;

    const baseName = path.basename(filePath, path.extname(filePath));
    const name = cleanCell(fm.title || baseName);
    const category = resolveCategory(fm, filePath);
    const url = String(rawUrl).trim();
    const take = cleanCell(fm.take || fm.description || "Saved from clippings.");

    existingUrls.add(normalized);
    additions.push(`| ${name} | ${category} | ${url} | ${take} |`);
  }

  const mode = dryRun ? "[dry-run] " : "";
  if (additions.length === 0) {
    console.log(`${mode}Finds sync complete: 0 new entries found in ${scanRoot}.`);
    return;
  }

  if (!dryRun) {
    const prefix = existingMarkdown.endsWith("\n") ? existingMarkdown : `${existingMarkdown}\n`;
    fs.writeFileSync(TARGET_FILE, `${prefix}${additions.join("\n")}\n`, "utf8");
  }

  console.log(`${mode}Finds sync complete: ${additions.length} new entr${additions.length === 1 ? "y" : "ies"} ${dryRun ? "would be added" : "added"}.`);
  for (const row of additions) {
    console.log(" ", row);
  }
}

main();
