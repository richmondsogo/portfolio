import fs from "node:fs";
import path from "node:path";

const SOURCE_DIR = path.join(process.cwd(), "content", "assets");
const TARGET_DIR = path.join(process.cwd(), "public", "images", "writing");
const ALLOWED_EXT = /\.(png|jpe?g|webp|gif|avif|svg)$/i;

if (!fs.existsSync(SOURCE_DIR)) {
  process.exit(0);
}

fs.mkdirSync(TARGET_DIR, { recursive: true });

const sourceFiles = new Set();
for (const entry of fs.readdirSync(SOURCE_DIR, { withFileTypes: true })) {
  if (!entry.isFile() || !ALLOWED_EXT.test(entry.name)) continue;
  sourceFiles.add(entry.name);
  const src = path.join(SOURCE_DIR, entry.name);
  const dst = path.join(TARGET_DIR, entry.name);
  const srcStat = fs.statSync(src);
  const dstExists = fs.existsSync(dst);
  if (!dstExists || fs.statSync(dst).mtimeMs < srcStat.mtimeMs) {
    fs.copyFileSync(src, dst);
  }
}

for (const entry of fs.readdirSync(TARGET_DIR, { withFileTypes: true })) {
  if (!entry.isFile() || !ALLOWED_EXT.test(entry.name)) continue;
  if (!sourceFiles.has(entry.name)) {
    fs.unlinkSync(path.join(TARGET_DIR, entry.name));
  }
}
