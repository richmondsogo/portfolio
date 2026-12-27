import dns from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { Resend, type Attachment } from "resend";
import { getHomeContent } from "@/lib/vault";

export const runtime = "nodejs";

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const TLD_RE = /\.[a-zA-Z]{2,}$/;
const PLACEHOLDER_DOMAINS = new Set(["domain.com", "email.com", "test.com", "invalid"]);
const BASE64_RE = /^[A-Za-z0-9+/=]+$/;

async function hasDeliverableDomain(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain || !TLD_RE.test(domain) || PLACEHOLDER_DOMAINS.has(domain)) {
    return false;
  }

  try {
    const mx = await Promise.race([
      dns.resolveMx(domain),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    if (mx === null) return true; // DNS timed out; don't block valid senders
    return mx.length > 0;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENODATA" || code === "ENOTFOUND") {
      try {
        const a = await Promise.race([
          dns.resolve4(domain),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1000)),
        ]);
        if (a === null) return true;
        return a.length > 0;
      } catch {
        return false;
      }
    }
    return true; // Transient DNS error
  }
}
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  return false;
}

function sanitizeHeaderName(raw: string): string {
  return raw.replace(/[\r\n"<>\\]/g, "").trim().slice(0, 60);
}

function formatLagosStamp(now = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
}

function buildFromHeader(baseFrom: string, signerName: string): string {
  const safeName = sanitizeHeaderName(signerName);
  if (!safeName) return baseFrom;
  const addrMatch = baseFrom.match(/<([^>]+)>/);
  const addr = addrMatch ? addrMatch[1].trim() : baseFrom.trim();
  return `${safeName} <${addr}>`;
}
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeBase64Png(raw: unknown, maxBytes = 420_000): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const cleaned = raw.trim();
  if (cleaned.length > Math.ceil((maxBytes * 4) / 3) || !BASE64_RE.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many notes sent recently. Please try again later or email directly." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Silent honeypot trap for bots
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, mode: "delivered" });
  }

  const subjectRaw = typeof body.subject === "string" ? body.subject.trim().slice(0, 160) : "";
  const noteRaw = typeof body.note === "string" ? body.note.trim().slice(0, 4000) : "";
  const salutationRaw =
    typeof body.salutation === "string" ? body.salutation.trim().slice(0, 40) : "";
  const signerName = typeof body.signerName === "string" ? body.signerName.trim().slice(0, 80) : "";
  const replyToRaw = typeof body.replyTo === "string" ? body.replyTo.trim().slice(0, 120) : "";
  const filename =
    typeof body.filename === "string" && /^[a-z0-9-]+\.png$/i.test(body.filename)
      ? body.filename
      : "note.png";

  if (!noteRaw) {
    return NextResponse.json({ error: "Write a short note before sending." }, { status: 400 });
  }

  if (!replyToRaw || !EMAIL_RE.test(replyToRaw) || !(await hasDeliverableDomain(replyToRaw))) {
    return NextResponse.json(
      { error: "Enter a real email address so I can reply to you." },
      { status: 400 }
    );
  }

  const signaturePng = sanitizeBase64Png(body.signaturePngBase64, 180_000);
  const postcardPng = sanitizeBase64Png(body.postcardPngBase64, 480_000);

  const home = getHomeContent();
  const toEmail = process.env.CONTACT_TO_EMAIL || home.email;
  const baseFromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio Note <onboarding@resend.dev>";
  const fromEmail = buildFromHeader(baseFromEmail, signerName);
  const subject = subjectRaw || (signerName ? `Note from ${signerName}` : "New note from your site");
  const stampLabel = formatLagosStamp();
  const senderLabel = signerName ? `${signerName} (${replyToRaw})` : replyToRaw;
  const preheader = `${noteRaw.replace(/\s+/g, " ").slice(0, 110)} — from ${senderLabel}`;
  const replyHref = `mailto:${encodeURIComponent(replyToRaw)}?subject=${encodeURIComponent(
    subject.toLowerCase().startsWith("re:") ? subject : `Re: ${subject}`
  )}`;

  const htmlParagraphs = escapeHtml(noteRaw)
    .split(/\r?\n\r?\n/)
    .map((block) => {
      const lines = block
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .join("<br />");
      return `<p style="margin:0 0 14px 0;color:#262626;font-size:15.5px;line-height:1.68;">${lines}</p>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f6f6f6;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border-collapse:separate;background-color:#ffffff;border:1px solid #e6e6e6;border-radius:14px;">
            <tr>
              <td style="padding:20px 32px;border-bottom:1px solid #efefef;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="font-size:13px;line-height:1.4;color:#525252;">
                      ${
                        signerName
                          ? `<strong style="font-weight:600;color:#171717;">${escapeHtml(signerName)}</strong><br />`
                          : ""
                      }
                      <a href="mailto:${escapeHtml(replyToRaw)}" style="color:#737373;text-decoration:none;">${escapeHtml(replyToRaw)}</a>
                    </td>
                    <td align="right" valign="top" style="font-size:12px;line-height:1.4;color:#8a8a8a;white-space:nowrap;">
                      ${escapeHtml(stampLabel)}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 24px 32px;">
                <h1 style="margin:0 0 18px 0;font-size:20px;font-weight:600;line-height:1.3;color:#111111;letter-spacing:-0.02em;">
                  ${escapeHtml(subject)}
                </h1>
                ${htmlParagraphs}
                ${
                  salutationRaw
                    ? `<p style="margin:24px 0 0 0;color:#404040;font-size:15px;line-height:1.5;">${escapeHtml(salutationRaw)}</p>`
                    : ""
                }
                ${
                  signaturePng
                    ? `<div style="margin-top:${salutationRaw ? "6px" : "22px"};">
                         <img src="cid:signature" alt="Handwritten signature" width="220" style="display:block;max-width:220px;height:auto;border:0;" />
                       </div>`
                    : ""
                }
                ${
                  signerName
                    ? `<p style="margin:${signaturePng ? "6px" : "8px"} 0 0 0;font-size:14.5px;font-weight:500;color:#262626;line-height:1.45;">${escapeHtml(signerName)}</p>`
                    : ""
                }
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;border-top:1px solid #efefef;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                  <tr>
                    <td>
                      <a href="${replyHref}" style="display:inline-block;padding:8px 14px;background-color:#171717;color:#ffffff;font-size:13px;font-weight:500;line-height:1;text-decoration:none;border-radius:7px;">
                        Reply to ${escapeHtml(signerName || replyToRaw)}
                      </a>
                    </td>
                    <td align="right" style="font-size:12px;color:#a3a3a3;">
                      richmondsogo.vercel.app
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `${subject}`,
    `From: ${senderLabel}`,
    `Date: ${stampLabel} WAT`,
    "",
    noteRaw,
    salutationRaw ? `\n${salutationRaw}` : "",
    signerName ? (salutationRaw ? signerName : `\n-- ${signerName}`) : "",
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const apiKey = process.env.RESEND_API_KEY;

  // Local dev preview mode when RESEND_API_KEY is not yet configured
  if (!apiKey) {
    if (process.env.NODE_ENV === "development") {
      const inboxDir = path.join(process.cwd(), ".tmp", "contact-inbox");
      fs.mkdirSync(inboxDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const previewHtml = signaturePng
        ? html.replace("cid:signature", `data:image/png;base64,${signaturePng}`)
        : html;
      fs.writeFileSync(path.join(inboxDir, `${stamp}.html`), previewHtml, "utf8");
      if (postcardPng) {
        fs.writeFileSync(path.join(inboxDir, `${stamp}-${filename}`), Buffer.from(postcardPng, "base64"));
      }
      return NextResponse.json({
        ok: true,
        mode: "local-preview",
        savedTo: `.tmp/contact-inbox/${stamp}.html`,
      });
    }

    return NextResponse.json(
      { error: "Direct delivery is not configured yet. Please email directly." },
      { status: 503 }
    );
  }

  const attachments: Attachment[] = [];

  if (signaturePng) {
    attachments.push({
      filename: "signature.png",
      content: signaturePng,
      contentType: "image/png",
      contentId: "signature",
    });
  }

  if (postcardPng) {
    attachments.push({
      filename,
      content: postcardPng,
      contentType: "image/png",
    });
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: replyToRaw,
      subject,
      html,
      text,
      ...(attachments.length > 0 ? { attachments } : {}),
    });

    if (error) {
      console.error("[contact] Resend send failed:", error.name, error.message);
      return NextResponse.json(
        { error: "Could not deliver right now. Try emailing directly." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, mode: "delivered", id: data?.id });
  } catch (err) {
    console.error("[contact] Resend request error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Network error while sending. Try emailing directly." },
      { status: 502 }
    );
  }
}
