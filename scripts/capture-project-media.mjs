#!/usr/bin/env node
/**
 * Records clean, silent, lightweight WebM (VP9) usage loops + WebP poster frames
 * with a natural visible pointer cursor (curved Bezier glides, hover beats, click pulse)
 * using Playwright Chromium + Playwright's bundled ffmpeg + sharp.
 *
 * Output: public/media/projects/<slug>.webm and <slug>-poster.webp
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const REPO_ROOT = process.cwd();
const OUT_DIR = path.join(REPO_ROOT, "public", "media", "projects");
const TMP_DIR = path.join(os.tmpdir(), "portfolio-media-capture");

function findPlaywright() {
  const candidates = [
    path.join(process.env.APPDATA || "", "npm", "node_modules", "playwright"),
    path.join(REPO_ROOT, "..", "bottom-pot", "node_modules", "playwright"),
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return require(p);
  }
  return require("playwright");
}

function findChromiumAndFfmpeg() {
  const base = path.join(process.env.LOCALAPPDATA || "", "ms-playwright");
  const entries = fs.existsSync(base) ? fs.readdirSync(base) : [];
  const chromeDir = entries.find((e) => e.startsWith("chromium-"));
  const ffmpegDir = entries.find((e) => e.startsWith("ffmpeg-"));

  const chromeExe = chromeDir
    ? path.join(base, chromeDir, "chrome-win64", "chrome.exe")
    : undefined;
  const ffmpegExe = ffmpegDir
    ? path.join(base, ffmpegDir, "ffmpeg-win64.exe")
    : undefined;

  return {
    chromeExe: chromeExe && fs.existsSync(chromeExe) ? chromeExe : undefined,
    ffmpegExe: ffmpegExe && fs.existsSync(ffmpegExe) ? ffmpegExe : undefined,
  };
}

/**
 * Injects a crisp macOS-style vector pointer cursor + subtle click ring into every navigation.
 */
const CURSOR_INIT_SCRIPT = `
(() => {
  if (window.__humanCursorInstalled) return;
  window.__humanCursorInstalled = true;

  function mount() {
    if (document.getElementById("__demo_cursor")) return;
    const style = document.createElement("style");
    style.textContent = \`
      #__demo_cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        pointer-events: none;
        z-index: 2147483647;
        transform: translate3d(-60px, -60px, 0);
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.28));
        transition: opacity 180ms ease;
      }
      #__demo_cursor svg {
        display: block;
        width: 22px;
        height: 22px;
        transform-origin: 2px 2px;
        transition: transform 90ms ease-out;
      }
      #__demo_cursor.clicking svg {
        transform: scale(0.88);
      }
      .__demo_ripple {
        position: fixed;
        width: 26px;
        height: 26px;
        margin: -13px 0 0 -13px;
        border-radius: 9999px;
        border: 2px solid rgba(23, 23, 23, 0.45);
        pointer-events: none;
        z-index: 2147483646;
        animation: __demo_ring 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes __demo_ring {
        0% { opacity: 0.85; transform: scale(0.45); }
        100% { opacity: 0; transform: scale(1.65); }
      }
    \`;
    document.head.appendChild(style);

    const el = document.createElement("div");
    el.id = "__demo_cursor";
    el.innerHTML = \`
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 2.5L4.5 19.2L8.9 15.1L12.1 21.5L14.5 20.3L11.4 14.1L17.4 14.1L4.5 2.5Z"
              fill="#111111" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>
    \`;
    document.body.appendChild(el);

    window.addEventListener("mousemove", (e) => {
      el.style.transform = \`translate3d(\${e.clientX}px, \${e.clientY}px, 0)\`;
    }, { passive: true, capture: true });

    window.addEventListener("mousedown", (e) => {
      el.classList.add("clicking");
      const r = document.createElement("div");
      r.className = "__demo_ripple";
      r.style.left = e.clientX + "px";
      r.style.top = e.clientY + "px";
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 450);
    }, { passive: true, capture: true });

    window.addEventListener("mouseup", () => {
      el.classList.remove("clicking");
    }, { passive: true, capture: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
`;

function createHumanDriver(page) {
  let cx = 640;
  let cy = 320;

  async function moveTo(tx, ty, durationMs = 480) {
    const sx = cx;
    const sy = cy;
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(14, Math.min(40, Math.round(durationMs / 16)));
    // Slight organic arc offset perpendicular to the straight path
    const arc = Math.min(48, dist * 0.14) * (dx >= 0 ? -1 : 1);
    const cpx = (sx + tx) / 2 + (-dy / Math.max(1, dist)) * arc;
    const cpy = (sy + ty) / 2 + (dx / Math.max(1, dist)) * arc;

    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      // Ease in-out quint-like curve for human deceleration
      const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const inv = 1 - k;
      const x = inv * inv * sx + 2 * inv * k * cpx + k * k * tx;
      const y = inv * inv * sy + 2 * inv * k * cpy + k * k * ty;
      await page.mouse.move(x, y);
      await page.waitForTimeout(Math.round(durationMs / steps));
    }
    cx = tx;
    cy = ty;
  }

  async function clickLocator(locator, { pauseBefore = 180, pauseAfter = 240 } = {}) {
    const box = await locator.boundingBox();
    if (!box) return false;
    const tx = box.x + box.width * 0.48;
    const ty = box.y + box.height * 0.52;
    await moveTo(tx, ty, 520);
    await page.waitForTimeout(pauseBefore);
    await page.mouse.down();
    await page.waitForTimeout(65);
    await page.mouse.up();
    await page.waitForTimeout(pauseAfter);
    return true;
  }

  async function humanType(text) {
    for (const ch of text) {
      await page.keyboard.type(ch);
      const jitter = ch === " " ? 110 : 48 + Math.floor(Math.random() * 44);
      await page.waitForTimeout(jitter);
    }
  }

  async function humanScroll(totalDeltaY, steps = 24) {
    for (let i = 0; i < steps; i += 1) {
      const t = (i + 0.5) / steps;
      const weight = Math.sin(t * Math.PI); // Smooth bell-shaped scroll velocity
      const dy = (totalDeltaY / steps) * (0.45 + weight * 0.85);
      await page.mouse.wheel(0, dy);
      await page.waitForTimeout(34);
    }
  }

  return { moveTo, clickLocator, humanType, humanScroll };
}

const SCENARIOS = [
  {
    slug: "bottom-pot",
    url: "https://bottom-pot-puce.vercel.app",
    async run(page, human) {
      await human.moveTo(680, 260, 260);
      await page.waitForTimeout(450);

      const kw = page.locator("#keywords-input");
      if (await kw.isVisible()) {
        await human.clickLocator(kw, { pauseBefore: 160, pauseAfter: 160 });
        await human.humanType("Engineer");
        await page.waitForTimeout(260);
      }

      const country = page.locator("#form-applicant-country-select");
      if (await country.isVisible()) {
        const box = await country.boundingBox();
        if (box) await human.moveTo(box.x + box.width * 0.5, box.y + box.height * 0.5, 420);
        const ngOpt = await country.locator("option").evaluateAll((opts) => {
          const found = opts.find((o) => /nigeria|^NG$/i.test(o.textContent || o.value));
          return found ? found.value : null;
        });
        if (ngOpt) {
          await page.waitForTimeout(160);
          await country.selectOption(ngOpt);
          await page.waitForTimeout(280);
        }
      }

      const searchBtn = page.getByRole("button", { name: /search jobs/i }).first();
      if (await searchBtn.isVisible()) {
        await human.clickLocator(searchBtn, { pauseBefore: 180, pauseAfter: 500 });
      }

      // Wait until the live search spinner finishes and full rows populate
      await page
        .waitForFunction(
          () => !document.body.innerText.includes("Searching for matching jobs"),
          { timeout: 12000 }
        )
        .catch(() => {});
      await page.waitForTimeout(700);

      await human.moveTo(560, 440, 400);
      await human.humanScroll(680, 32);
      await page.waitForTimeout(950);
    },
  },
  {
    slug: "daybreak",
    url: "https://daybreak-reader.vercel.app",
    async run(page, human) {
      await human.moveTo(520, 260, 250);
      await page.waitForTimeout(450);

      const articleLinks = page.locator('a[href^="/read/"]');
      const count = await articleLinks.count();
      const target = count > 1 ? articleLinks.nth(1) : articleLinks.first();
      if (await target.isVisible()) {
        await human.clickLocator(target, { pauseBefore: 240, pauseAfter: 400 });
        await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(650);
        await human.moveTo(740, 340, 460);
        await human.humanScroll(520, 28);
        await page.waitForTimeout(950);
      }
    },
  },
  {
    slug: "canji",
    url: "https://canji-nu.vercel.app",
    async run(page, human) {
      await human.moveTo(660, 300, 240);
      await page.waitForTimeout(450);
      await human.humanScroll(430, 22);
      await page.waitForTimeout(450);

      const originalBtn = page.getByRole("button", { name: /^original$/i }).first();
      const convertedBtn = page.getByRole("button", { name: /^converted$/i }).first();
      const besideBtn = page.getByRole("button", { name: /beside original/i }).first();
      const replaceBtn = page.getByRole("button", { name: /replace in place/i }).first();

      if (await originalBtn.isVisible()) {
        await human.clickLocator(originalBtn, { pauseBefore: 180, pauseAfter: 720 });
      }
      if (await convertedBtn.isVisible()) {
        await human.clickLocator(convertedBtn, { pauseBefore: 180, pauseAfter: 780 });
      }
      if (await besideBtn.isVisible()) {
        await human.clickLocator(besideBtn, { pauseBefore: 180, pauseAfter: 780 });
      }
      if (await replaceBtn.isVisible()) {
        await human.clickLocator(replaceBtn, { pauseBefore: 180, pauseAfter: 700 });
      }
    },
  },
];

async function main() {
  const { chromium } = findPlaywright();
  const { chromeExe, ffmpegExe } = findChromiumAndFfmpeg();

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    ...(chromeExe ? { executablePath: chromeExe } : {}),
  });

  const onlyIdx = process.argv.indexOf("--only");
  const onlySlug = onlyIdx >= 0 ? process.argv[onlyIdx + 1] : null;
  const activeScenarios = onlySlug
    ? SCENARIOS.filter((s) => s.slug === onlySlug)
    : SCENARIOS;

  try {
    for (const scenario of activeScenarios) {
      const slugDir = path.join(TMP_DIR, scenario.slug);
      fs.mkdirSync(slugDir, { recursive: true });

      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        recordVideo: {
          dir: slugDir,
          size: { width: 1280, height: 800 },
        },
      });
      await context.addInitScript(CURSOR_INIT_SCRIPT);

      const page = await context.newPage();
      const startTs = Date.now();
      await page.goto(scenario.url, { waitUntil: "domcontentloaded", timeout: 25000 }).catch(() => {});
      await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
      await page.waitForTimeout(550);
      const loadedOffsetSec = Math.max(0.2, (Date.now() - startTs) / 1000);

      // Capture crisp 2x poster right after load
      const posterPng = path.join(slugDir, "poster.png");
      await page.screenshot({ path: posterPng });

      const human = createHumanDriver(page);
      await scenario.run(page, human);

      const videoHandle = page.video();
      await context.close();
      const rawVideoPath = await videoHandle.path();

      const outPoster = path.join(OUT_DIR, `${scenario.slug}-poster.webp`);
      await sharp(posterPng).resize(1280, 800).webp({ quality: 92 }).toFile(outPoster);

      const outVideo = path.join(OUT_DIR, `${scenario.slug}.webm`);
      if (ffmpegExe) {
        execFileSync(
          ffmpegExe,
          [
            "-y",
            "-ss",
            loadedOffsetSec.toFixed(2),
            "-i",
            rawVideoPath,
            "-vf",
            "scale=1280:800:flags=lanczos",
            "-c:v",
            "libvpx-vp9",
            "-crf",
            "18",
            "-b:v",
            "0",
            "-deadline",
            "good",
            "-cpu-used",
            "2",
            "-pix_fmt",
            "yuv420p",
            "-an",
            outVideo,
          ],
          { stdio: "pipe" }
        );
      } else {
        fs.copyFileSync(rawVideoPath, outVideo);
      }

      const vKb = (fs.statSync(outVideo).size / 1024).toFixed(1);
      const pKb = (fs.statSync(outPoster).size / 1024).toFixed(1);

      // Also emit an H.264 MP4 fallback for Safari/iOS WebViews when full system ffmpeg is installed
      const outMp4 = path.join(OUT_DIR, `${scenario.slug}.mp4`);
      let mp4Note = "";
      try {
        execFileSync(
          "ffmpeg",
          [
            "-y",
            "-i",
            outVideo,
            "-c:v",
            "libx264",
            "-profile:v",
            "main",
            "-level",
            "4.0",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-crf",
            "22",
            "-preset",
            "slow",
            "-an",
            outMp4,
          ],
          { stdio: "pipe" }
        );
        mp4Note = `, mp4=${(fs.statSync(outMp4).size / 1024).toFixed(1)}KB`;
      } catch {
        // System ffmpeg with libx264 not installed; WebM + poster remain ready.
      }

      console.log(
        `Captured ${scenario.slug}: video=${vKb}KB${mp4Note}, poster=${pKb}KB (trimmed ${loadedOffsetSec.toFixed(2)}s)`
      );
    }
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
