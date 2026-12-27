export type InkPoint = { x: number; y: number; w: number };

export interface InkSegment {
  d: string;
  w: number;
  dot?: InkPoint;
}

export interface PostcardPayload {
  toEmail: string;
  subject: string;
  note: string;
  salutation?: string;
  signerName: string;
  dateLabel: string;
  strokes: InkPoint[][];
  dark?: boolean;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

export function buildInkSegments(s: InkPoint[], upto: number): InkSegment[] {
  const out: InkSegment[] = [];
  const n = Math.min(s.length, upto);
  if (n <= 0) return out;
  if (n === 1 || s.length === 1) {
    out.push({
      d: `M ${s[0].x.toFixed(1)} ${s[0].y.toFixed(1)} L ${(s[0].x + 0.2).toFixed(1)} ${(s[0].y + 0.2).toFixed(1)}`,
      w: Number(s[0].w.toFixed(2)),
      dot: s[0],
    });
    return out;
  }
  for (let i = 1; i < n; i += 1) {
    const a = s[i - 1];
    const b = s[i];
    const start = i === 1 ? a : { x: (s[i - 2].x + a.x) / 2, y: (s[i - 2].y + a.y) / 2 };
    const end = i === s.length - 1 ? b : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    out.push({
      d: `M${start.x.toFixed(1)} ${start.y.toFixed(1)}Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      w: Number(((a.w + b.w) / 2).toFixed(2)),
    });
  }
  return out;
}

function shortSlug(raw: string, maxWords = 2, maxLen = 18): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, maxWords)
    .join("-");
  return cleaned.slice(0, maxLen).replace(/-$/, "");
}

/**
 * Minimal, clean filenames:
 * e.g. `note-tunde.png`, `note-internship.png`, or `note-1227.png`
 */
export function buildPostcardFilename(subject: string, signerName: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const mm = parts.find((p) => p.type === "month")?.value ?? "01";
  const dd = parts.find((p) => p.type === "day")?.value ?? "01";

  const who = shortSlug(signerName, 1, 14);
  if (who) return `note-${who}.png`;

  const topic = shortSlug(subject, 2, 16);
  if (topic) return `note-${topic}.png`;

  return `note-${mm}${dd}.png`;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split(/\r?\n/);

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines.length < maxLines) lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines) return lines;
      } else {
        current = candidate;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) return lines;
  }

  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStrokesIntoBox(
  ctx: CanvasRenderingContext2D,
  strokes: InkPoint[][],
  boxX: number,
  baselineY: number,
  maxBoxW: number,
  maxBoxH: number,
  color: string
) {
  const allPts = strokes.flat();
  if (allPts.length === 0) return;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of allPts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  const inkW = Math.max(8, maxX - minX);
  const inkH = Math.max(8, maxY - minY);
  const uniformScale = Math.min(maxBoxW / inkW, maxBoxH / inkH, 1.0);
  const drawnH = inkH * uniformScale;
  const offsetX = boxX - minX * uniformScale;
  const offsetY = baselineY - 8 - drawnH - minY * uniformScale;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const stroke of strokes) {
    if (stroke.length === 1) {
      ctx.beginPath();
      ctx.arc(
        offsetX + stroke[0].x * uniformScale,
        offsetY + stroke[0].y * uniformScale,
        Math.max(0.85, (stroke[0].w * uniformScale) / 2),
        0,
        Math.PI * 2
      );
      ctx.fill();
      continue;
    }
    for (let i = 1; i < stroke.length; i += 1) {
      const a = stroke[i - 1];
      const b = stroke[i];
      const start = i === 1 ? a : { x: (stroke[i - 2].x + a.x) / 2, y: (stroke[i - 2].y + a.y) / 2 };
      const end = i === stroke.length - 1 ? b : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      ctx.lineWidth = Math.max(1.2, ((a.w + b.w) / 2) * uniformScale);
      ctx.beginPath();
      ctx.moveTo(offsetX + start.x * uniformScale, offsetY + start.y * uniformScale);
      ctx.quadraticCurveTo(
        offsetX + a.x * uniformScale,
        offsetY + a.y * uniformScale,
        offsetX + end.x * uniformScale,
        offsetY + end.y * uniformScale
      );
      ctx.stroke();
    }
  }
}

/**
 * Renders a tightly-proportioned, dynamic-height 2x editorial letter card matching
 * the active light (#ffffff) or dark (#0a0a0a) theme — never leaves awkward empty voids.
 */
export function renderPostcardCanvas({
  toEmail,
  subject,
  note,
  salutation,
  signerName,
  dateLabel,
  strokes,
  dark = false,
}: PostcardPayload): HTMLCanvasElement | null {
  const scale = 2;
  const outerPad = 28;
  const cardW = 640;
  const padX = 48;
  const padY = 44;
  const textMaxW = cardW - padX * 2;
  const sans = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  // First pass: measure exact wrapped line count so card height hugs content naturally
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) return null;

  mCtx.font = `600 20px ${sans}`;
  const subjectLines = subject.trim() ? wrapLines(mCtx, subject.trim(), textMaxW, 2) : [];

  mCtx.font = `400 16.5px ${sans}`;
  const bodyLines = wrapLines(mCtx, note.trim() || "Stopped by.", textMaxW, 10);

  const hasInk = strokes.some((s) => s.length > 0);
  const hasName = Boolean(signerName.trim());
  const cleanSalutation = (salutation ?? "").trim().slice(0, 40);
  const hasSalutation = Boolean(cleanSalutation);

  const headerH = 44;
  const subjectH = subjectLines.length > 0 ? subjectLines.length * 28 + 10 : 0;
  const bodyH = bodyLines.reduce((h, line) => h + (line === "" ? 14 : 27), 0);
  const salutationH = hasSalutation ? 26 : 0;
  const signGap = 32;
  const signBlockH = hasInk ? 112 : hasName ? 30 : 20;
  const nameRowH = hasName ? 26 : 14;

  const cardH = Math.max(
    300,
    padY + headerH + subjectH + bodyH + salutationH + signGap + signBlockH + nameRowH + padY - 12
  );
  const cw = cardW + outerPad * 2;
  const ch = cardH + outerPad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = cw * scale;
  canvas.height = ch * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.scale(scale, scale);

  const palette = dark
    ? {
        mat: "#050505",
        card: "#0d0d0d",
        border: "rgba(255, 255, 255, 0.11)",
        rule: "rgba(255, 255, 255, 0.08)",
        baseline: "rgba(255, 255, 255, 0.16)",
        ink: "rgba(255, 255, 255, 0.94)",
        body: "rgba(255, 255, 255, 0.76)",
        secondary: "rgba(255, 255, 255, 0.62)",
        muted: "rgba(255, 255, 255, 0.44)",
        colophon: "rgba(255, 255, 255, 0.34)",
        shadow: "rgba(0, 0, 0, 0.55)",
      }
    : {
        mat: "#f5f5f5",
        card: "#ffffff",
        border: "rgba(0, 0, 0, 0.08)",
        rule: "rgba(0, 0, 0, 0.06)",
        baseline: "rgba(0, 0, 0, 0.13)",
        ink: "#171717",
        body: "#404040",
        secondary: "#525252",
        muted: "#737373",
        colophon: "#a3a3a3",
        shadow: "rgba(0, 0, 0, 0.06)",
      };

  // Subtle studio mat behind the rounded stationery sheet
  ctx.fillStyle = palette.mat;
  ctx.fillRect(0, 0, cw, ch);

  // Soft elevation shadow + rounded stationery card
  ctx.save();
  ctx.shadowColor = palette.shadow;
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  drawRoundedRectPath(ctx, outerPad, outerPad, cardW, cardH, 16);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, outerPad + 0.5, outerPad + 0.5, cardW - 1, cardH - 1, 16);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  const left = outerPad + padX;
  const right = outerPad + cardW - padX;
  let y = outerPad + padY;

  // Top metadata row
  ctx.fillStyle = palette.muted;
  ctx.font = `400 13px ${sans}`;
  ctx.fillText(`To ${toEmail}`, left, y);
  const dateW = ctx.measureText(dateLabel).width;
  ctx.fillText(dateLabel, right - dateW, y);

  // Subtle divider under header
  y += 20;
  ctx.strokeStyle = palette.rule;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();

  y += 38;

  // Subject
  if (subjectLines.length > 0) {
    ctx.fillStyle = palette.ink;
    ctx.font = `600 20px ${sans}`;
    for (const sLine of subjectLines) {
      ctx.fillText(sLine, left, y);
      y += 28;
    }
    y += 10;
  }

  // Body
  ctx.fillStyle = palette.body;
  ctx.font = `400 16.5px ${sans}`;
  for (const bLine of bodyLines) {
    if (bLine === "") {
      y += 14;
    } else {
      ctx.fillText(bLine, left, y);
      y += 27;
    }
  }

  // Foot sign-off anchored cleanly near the bottom: salutation -> signature -> name
  const baselineY = outerPad + cardH - padY - (hasName ? 22 : 6);
  if (hasSalutation) {
    const salutationY = hasInk ? baselineY - 98 : baselineY - 22;
    ctx.fillStyle = palette.body;
    ctx.font = `400 15px ${sans}`;
    ctx.fillText(cleanSalutation, left, salutationY);
  }
  if (hasInk || hasName) {
    ctx.strokeStyle = palette.baseline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, baselineY);
    ctx.lineTo(left + 260, baselineY);
    ctx.stroke();
  }

  if (hasInk) {
    drawStrokesIntoBox(ctx, strokes, left + 2, baselineY, 252, 82, palette.ink);
  }

  if (hasName) {
    ctx.fillStyle = palette.secondary;
    ctx.font = `500 13.5px ${sans}`;
    ctx.fillText(signerName.trim().slice(0, 48), left, baselineY + 22);
  }

  ctx.fillStyle = palette.colophon;
  ctx.font = `400 12px ${sans}`;
  const colophon = "richmondsogo.vercel.app";
  ctx.fillText(colophon, right - ctx.measureText(colophon).width, baselineY + (hasName ? 22 : 4));

  return canvas;
}

/**
 * Renders just the handwritten signature on a crisp white card strip as base64 PNG
 * for embedding directly inside email HTML (universally supported by Gmail / Apple Mail).
 */
export function renderSignatureStripBase64(strokes: InkPoint[][]): string | null {
  const allPts = strokes.flat();
  if (allPts.length === 0) return null;

  const scale = 2;
  const w = 360;
  const h = 136;
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(8, h - 14);
  ctx.lineTo(w - 8, h - 14);
  ctx.stroke();

  drawStrokesIntoBox(ctx, strokes, 12, h - 14, w - 24, h - 26, "#171717");

  const dataUrl = canvas.toDataURL("image/png");
  return dataUrl.replace(/^data:image\/png;base64,/, "");
}

export function renderPostcardPngBase64(payload: PostcardPayload): string | null {
  const canvas = renderPostcardCanvas(payload);
  if (!canvas) return null;
  return canvas.toDataURL("image/png").replace(/^data:image\/png;base64,/, "");
}

export function downloadPostcardPng(payload: PostcardPayload): string | null {
  const canvas = renderPostcardCanvas(payload);
  if (!canvas) return null;
  const filename = buildPostcardFilename(payload.subject, payload.signerName);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  a.click();
  return filename;
}
